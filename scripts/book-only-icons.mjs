// Rasterize the approved book-only SVG into PWA and Apple icons with Node's
// standard library. The source vector is the sole logo artwork used here.
import { readFile } from 'node:fs/promises';
import { deflateSync } from 'node:zlib';
import { resolve } from 'node:path';

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const name = Buffer.from(type, 'ascii');
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, checksum]);
}

function getContours(svg) {
  const data = svg.match(/<path[^>]*d="([^"]+)"/)?.[1];
  if (!data) throw new Error('Book-only SVG path is missing');
  const contours = data.match(/M[^Z]+Z/g) ?? [];
  if (contours.length < 2) throw new Error('Book-only SVG contours are missing');
  return contours.map(segment => {
    const points = [...segment.matchAll(/(-?\d+),(-?\d+)/g)]
      .map(([, x, y]) => [Number(x), Number(y)]);
    if (points.length < 3) throw new Error('Invalid logo polygon');
    return points;
  });
}

function encodePng(width, height, rgb) {
  const scanlines = Buffer.alloc(height * (width * 3 + 1));
  for (let y = 0; y < height; y += 1) {
    rgb.copy(scanlines, y * (width * 3 + 1) + 1, y * width * 3, (y + 1) * width * 3);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 2;
  return Buffer.concat([
    Buffer.from([137,80,78,71,13,10,26,10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(scanlines, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

export async function makeBookIcon(size) {
  const svg = await readFile(resolve('src/img/book_only.svg'), 'utf8');
  const contours = getContours(svg);
  const rgb = Buffer.alloc(size * size * 3);
  const background = [33, 37, 41];
  const visibleWidth = size * 0.88;
  const scale = visibleWidth / 620;
  const offsetX = (size - visibleWidth) / 2;
  const offsetY = (size - 209 * scale) / 2;

  for (let y = 0; y < size; y += 1) {
    const coverage = new Float64Array(size);
    for (const sample of [0.25, 0.75]) {
      const sourceY = (y + sample - offsetY) / scale;
      const intersections = [];
      for (const polygon of contours) {
        for (let i = 0; i < polygon.length; i += 1) {
          const [x0, y0] = polygon[i];
          const [x1, y1] = polygon[(i + 1) % polygon.length];
          if ((y0 <= sourceY && sourceY < y1) || (y1 <= sourceY && sourceY < y0)) {
            intersections.push(offsetX + scale * (x0 + (sourceY - y0) * (x1 - x0) / (y1 - y0)));
          }
        }
      }
      intersections.sort((a, b) => a - b);
      for (let i = 0; i + 1 < intersections.length; i += 2) {
        const left = Math.max(0, intersections[i]);
        const right = Math.min(size, intersections[i + 1]);
        if (right <= left) continue;
        for (let x = Math.floor(left); x < Math.ceil(right); x += 1) {
          const fraction = Math.max(0, Math.min(x + 1, right) - Math.max(x, left));
          if (x >= 0 && x < size) coverage[x] += fraction / 2;
        }
      }
    }
    for (let x = 0; x < size; x += 1) {
      const alpha = Math.min(1, coverage[x]);
      const offset = (y * size + x) * 3;
      for (let color = 0; color < 3; color += 1) {
        rgb[offset + color] = Math.round(background[color] * (1 - alpha) + 255 * alpha);
      }
    }
  }
  return encodePng(size, size, rgb);
}
