// Пост-обработка dist: gzip для текстовых ассетов (js, css, html, svg, json).
// GitHub Pages отдаёт .gz-версии файла, если они лежат рядом с оригиналом и
// браузер прислал Accept-Encoding: gzip. Brotli (.br) Pages НЕ отдаёт
// (проверено эмпирически), поэтому .br не генерируем — это мёртвый вес.
// Бинарные форматы (woff2, png, jpg, ico) уже сжаты — их пропускаем.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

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
    count++;
  }
}

// Инъекция preload кириллического Inter: fetch шрифта стартует параллельно с
// CSS (font-display: swap уже стоит), первый экран в кириллице раньше. Вес не меняется.
const FONT_RE = /^inter-cyrillic-wght-normal[.-][A-Za-z0-9]+\.woff2$/;
const HTML = join(DIST, 'index.html');
if (existsSync(HTML)) {
  const font = readdirSync(join(DIST, 'assets')).find((f) => FONT_RE.test(f));
  const html = readFileSync(HTML, 'utf8');
  if (font && !html.includes('rel="preload"')) {
    const link = `    <link rel="preload" href="/gh/assets/${font}" as="font" type="font/woff2" crossorigin />\n  `;
    writeFileSync(HTML, html.replace('</head>', link + '</head>'));
    console.log(`scripts/compress-dist: preload -> ${font}`);
  }
}

walk(DIST);
console.log(`scripts/compress-dist: сжато ${count} файл(.а) -> .gz`);
