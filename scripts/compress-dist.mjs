// Пост-обработка dist: gzip + brotli для текстовых ассетов (js, css, html, svg, json).
// Статические хосты (GitHub Pages, Cloudflare Pages и т.п.) отдают .gz/.br-версии файла,
// если они лежат рядом с оригиналом и браузер прислал Accept-Encoding.
// Бинарные форматы (woff2, png, jpg, ico) уже сжаты — их пропускаем.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, brotliCompressSync } from 'node:zlib';

const DIST = join(process.cwd(), 'dist');
const COMPRESSIBLE = /\.(js|css|html|svg|json|webmanifest|xml)$/i;

let count = 0;

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(path);
      continue;
    }
    if (!COMPRESSIBLE.test(entry.name)) continue;
    const data = readFileSync(path);
    writeFileSync(`${path}.gz`, gzipSync(data, { level: 9 }));
    writeFileSync(`${path}.br`, brotliCompressSync(data));
    count++;
  }
}

walk(DIST);
console.log(`scripts/compress-dist: сжато ${count} файл(.а) -> .gz + .br`);