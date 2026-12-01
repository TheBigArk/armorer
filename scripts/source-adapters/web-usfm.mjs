import { readFile } from 'node:fs/promises';
import { inflateRawSync } from 'node:zlib';

const USFM_TO_CANON = {
  GEN: 'genesis', EXO: 'exodus', LEV: 'leviticus', NUM: 'numbers',
  DEU: 'deuteronomy', JOS: 'joshua', JDG: 'judges', RUT: 'ruth',
  '1SA': '1-samuel', '2SA': '2-samuel', '1KI': '1-kings',
  '2KI': '2-kings', '1CH': '1-chronicles', '2CH': '2-chronicles',
  EZR: 'ezra', NEH: 'nehemiah', EST: 'esther', JOB: 'job',
  PSA: 'psalms', PRO: 'proverbs', ECC: 'ecclesiastes',
  SNG: 'song-of-solomon', ISA: 'isaiah', JER: 'jeremiah',
  LAM: 'lamentations', EZK: 'ezekiel', DAN: 'daniel',
  HOS: 'hosea', JOL: 'joel', AMO: 'amos', OBA: 'obadiah',
  JON: 'jonah', MIC: 'micah', NAM: 'nahum', HAB: 'habakkuk',
  ZEP: 'zephaniah', HAG: 'haggai', ZEC: 'zechariah',
  MAL: 'malachi', MAT: 'matthew', MRK: 'mark', LUK: 'luke',
  JHN: 'john', ACT: 'acts', ROM: 'romans', '1CO': '1-corinthians',
  '2CO': '2-corinthians', GAL: 'galatians', EPH: 'ephesians',
  PHP: 'philippians', COL: 'colossians', '1TH': '1-thessalonians',
  '2TH': '2-thessalonians', '1TI': '1-timothy',
  '2TI': '2-timothy', TIT: 'titus', PHM: 'philemon',
  HEB: 'hebrews', JAS: 'james', '1PE': '1-peter',
  '2PE': '2-peter', '1JN': '1-john', '2JN': '2-john',
  '3JN': '3-john', JUD: 'jude', REV: 'revelation'
};

function extractZipTextFiles(bytes) {
  const end = bytes.length - 22;
  let eocd = -1;
  for (let i = end; i >= Math.max(0, end - 65535); i -= 1) {
    if (bytes.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd === -1) throw new Error('WEB archive has no ZIP central directory');

  const count = bytes.readUInt16LE(eocd + 10);
  let offset = bytes.readUInt32LE(eocd + 16);
  const files = [];

  for (let i = 0; i < count; i += 1) {
    if (bytes.readUInt32LE(offset) !== 0x02014b50) {
      throw new Error('WEB archive contains an invalid ZIP entry');
    }
    const method = bytes.readUInt16LE(offset + 10);
    const compressedSize = bytes.readUInt32LE(offset + 20);
    const uncompressedSize = bytes.readUInt32LE(offset + 24);
    const nameLength = bytes.readUInt16LE(offset + 28);
    const extraLength = bytes.readUInt16LE(offset + 30);
    const commentLength = bytes.readUInt16LE(offset + 32);
    const localOffset = bytes.readUInt32LE(offset + 42);
    const name = bytes.toString('utf8', offset + 46, offset + 46 + nameLength);
    offset += 46 + nameLength + extraLength + commentLength;

    if (!/\.usfm$/i.test(name) && !/\.sfm$/i.test(name)) continue;
    if (uncompressedSize > 4_000_000) throw new Error('WEB USFM file exceeds safety limit');
    if (bytes.readUInt32LE(localOffset) !== 0x04034b50) {
      throw new Error('WEB archive contains an invalid local ZIP entry');
    }
    const localNameLength = bytes.readUInt16LE(localOffset + 26);
    const localExtraLength = bytes.readUInt16LE(localOffset + 28);
    const start = localOffset + 30 + localNameLength + localExtraLength;
    const compressed = bytes.subarray(start, start + compressedSize);
    const decoded = method === 0 ? compressed : method === 8 ? inflateRawSync(compressed) : null;
    if (!decoded || decoded.length !== uncompressedSize) {
      throw new Error('Unsupported or invalid WEB ZIP compression for ' + name);
    }
    files.push(decoded.toString('utf8'));
  }

  return files;
}

export function removeUsfmMarkup(raw) {
  return raw
    .replace(/\|(?:strong|lemma|morph|x-[a-z0-9_-]+)="[^"]*"/gi, '')
    .replace(/\\\+?w\*/g, '')
    .replace(/\+w\*/g, '')
    .replace(/\\(?:f|fe|x)\b[\s\S]*?\\(?:f|fe|x)\*/g, ' ')
    .replace(/\\(?:fig)\b[\s\S]*?\\fig\*/g, ' ')
    .replace(/\\w\s+([^|\\]+)\|[^\\]*?\\w\*/g, '$1')
    .replace(/\\(?:zaln-s|k-s)\b[^\\]*?\\\*/g, ' ')
    .replace(/\\(?:add|nd|wj|qt|bk|it|bd|sc|em|sup|tl|pn|sig|sls|no)\*?/g, ' ')
    .replace(/\\[a-zA-Z0-9+_-]+\*?(?:\s+|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseUsfmBook(usfm, allowedBooks) {
  const id = usfm.match(/(?:^|\n)\\id\s+([1-3]?[A-Z]{2,3})\b/i)?.[1]?.toUpperCase();
  const bookId = id && USFM_TO_CANON[id];
  if (!bookId || !allowedBooks.has(bookId)) return null;

  const verses = [];
  let chapter = 0;
  let current = null;

  const flush = () => {
    if (!current) return;
    const text = removeUsfmMarkup(current.parts.join(' '));
    // Some WEB chapters retain an unnumbered/omitted verse marker (e.g. Luke 17:36).
    // Do not invent text or make a chapter fail for an intentionally empty verse.
    if (!text) { current = null; return; }
    verses.push({ bookId, chapter: current.chapter, number: current.number, html: escapeHtml(text), text });
    current = null;
  };

  const lines = usfm.replace(/\r\n?/g, '\n').split('\n');
  for (const rawLine of lines) {
    const line = rawLine.trim();
    const chapterMatch = line.match(/^\\c\s+(\d+)\b/);
    if (chapterMatch) {
      flush();
      chapter = Number(chapterMatch[1]);
      continue;
    }
    const verseMatch = line.match(/^\\v\s+(\d+)(?:-\d+)?\s*(.*)$/);
    if (verseMatch) {
      flush();
      if (!chapter) throw new Error('WEB verse appears before chapter in ' + bookId);
      current = { chapter, number: Number(verseMatch[1]), parts: [verseMatch[2]] };
      continue;
    }
    if (current && !/^\\(?:id|h|toc\d?|mt\d?|s\d?|cl|d|r|sp|rem|ide|usfm)\b/.test(line)) {
      current.parts.push(line);
    }
  }
  flush();

  if (!verses.length) throw new Error('No WEB verses found for ' + bookId);
  return { bookId, verses };
}

function escapeHtml(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

export function parseWebUsfmFiles(contents, canon) {
  const allowed = new Set(canon.books.map((book) => book.id));
  const parsed = new Map();
  for (const content of contents) {
    const book = parseUsfmBook(content, allowed);
    if (!book) continue;
    if (parsed.has(book.bookId)) throw new Error('Duplicate WEB book: ' + book.bookId);
    parsed.set(book.bookId, book.verses);
  }

  const missing = canon.books.filter((book) => !parsed.has(book.id));
  if (missing.length) {
    throw new Error('WEB source missing Bible books: ' + missing.map((book) => book.title).join(', '));
  }
  return canon.books.flatMap((book) => parsed.get(book.id));
}

export async function loadTranslationSource({ source, canon, root }) {
  let archive;
  if (source.archiveFile) {
    const { resolve } = await import('node:path');
    archive = await readFile(resolve(root, source.archiveFile));
  } else if (source.archiveUrl) {
    const response = await fetch(source.archiveUrl);
    if (!response.ok) throw new Error('WEB archive download failed (' + response.status + ')');
    archive = Buffer.from(await response.arrayBuffer());
  } else {
    throw new Error('WEB source needs archiveFile or archiveUrl');
  }
  return parseWebUsfmFiles(extractZipTextFiles(archive), canon);
}
