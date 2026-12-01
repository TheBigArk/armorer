import { readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const dist = resolve('dist');
const dynamicVersions = ['ylt', 'dby', 'wbt', 'drb', 'gnv', 'rv', 'bsb'];
const rules = [
  '# Cloudflare Pages rewrites for translation readers without prerendered chapters.',
  '# Static assets and files take precedence over rewrite rules.',
];
for (const id of dynamicVersions) {
  rules.push(`/${id}/:book/:chapter/ /${id}/index.html 200`);
  rules.push(`/${id}/:book/ /${id}/index.html 200`);
}
await writeFile(resolve(dist, '_redirects'), rules.join('\n') + '\n');

async function countFiles(path) {
  let total = 0;
  for (const entry of await readdir(path, { withFileTypes: true })) {
    total += entry.isDirectory() ? await countFiles(resolve(path, entry.name)) : 1;
  }
  return total;
}
const count = await countFiles(dist);
if (count > 20000) throw new Error(`Cloudflare Pages limit exceeded: ${count} files (maximum 20000)`);
console.log(`Cloudflare Pages output verified: ${count} files (limit 20000).`);
