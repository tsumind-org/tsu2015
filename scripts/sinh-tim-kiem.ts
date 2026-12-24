/** Sau `astro build`: đọc các trang trong `dist/` rồi ghi search-index.json, sitemap.xml và sw.js. */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { boDau, type MucTim } from '../src/chung/tim-kiem.ts';
import { parseFragment, type DefaultTreeAdapterMap } from 'parse5';

const GOC = 'https://2015.tsumind.com';
const THUC_THE: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

const giaiMa = (s: string): string =>
  s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, (ca, hex, so, ten) =>
    hex ? String.fromCodePoint(parseInt(hex, 16)) : so ? String.fromCodePoint(Number(so)) : (THUC_THE[String(ten).toLowerCase()] ?? ca),
  );

type Nut = DefaultTreeAdapterMap['childNode'];
const BO_QUA = new Set(['script', 'style', 'template', 'noscript', 'svg', 'select', 'button']);
const KHOI = new Set(
  'p div li h1 h2 h3 h4 h5 h6 br td th tr section article figure figcaption ul ol table label'.split(' '),
);

/** Chữ đọc được trong một mảnh HTML. Thẻ khối thành dấu cách để chữ hai khối không dính nhau. */
export function chuTrongHtml(html: string): string {
  const doc = (n: Nut): string => {
    if (n.nodeName === '#text' && 'value' in n) return n.value;
    if (!('tagName' in n)) return '';
    if (BO_QUA.has(n.tagName)) return ' ';
    const con = n.childNodes.map(doc).join('');
    return KHOI.has(n.tagName) ? ` ${con} ` : con;
  };
  return parseFragment(html).childNodes.map(doc).join('').normalize('NFC').replace(/\s+/g, ' ').trim();
}

const thuocTinh = (html: string, mau: RegExp): string => giaiMa(mau.exec(html)?.[1] ?? '').normalize('NFC');

export function docTrang(duong: string, html: string): MucTim | undefined {
  if (/<meta name="robots" content="noindex/.test(html)) return undefined;
  const than = /<main\b[^>]*>([\s\S]*?)<\/main>/.exec(html)?.[1];
  if (!than) throw new Error(`${duong}: thiếu <main>`);
  const t = thuocTinh(html, /<title>([^<]*)<\/title>/).replace(/ - Tsu 2015$/, '');
  const b = chuTrongHtml(than);
  return { u: duong, t, d: thuocTinh(html, /<meta name="description" content="([^"]*)"/), b, tn: boDau(t), bn: boDau(b) };
}

function chinh(): void {
  const tep = readdirSync('dist', { recursive: true, encoding: 'utf8' }).map((t) => t.replaceAll('\\', '/'));
  const html = tep.filter((t) => t === 'index.html' || t.endsWith('/index.html')).sort();
  const muc: MucTim[] = [];
  for (const t of html) {
    const m = docTrang(`/${t.replace(/index\.html$/, '')}`, readFileSync(join('dist', t), 'utf8'));
    if (m) muc.push(m);
  }
  const json = JSON.stringify(muc.filter((m) => m.u !== '/search/'));
  writeFileSync('dist/search-index.json', json);
  writeFileSync(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${muc
      .map((m) => `  <url><loc>${GOC}${m.u}</loc></url>`)
      .join('\n')}\n</urlset>\n`,
  );

  // Lưu sẵn mọi trang, CSS, JS, phông chính. Ảnh chỉ lưu khi đã xem.
  const luuSan = [
    ...html.map((t) => `/${t.replace(/index\.html$/, '')}`),
    ...tep.filter((t) => /^_astro\/.*\.(css|js)$/.test(t) || /^_astro\/be-vietnam-pro-(latin|vietnamese)-(400|700)-.*\.woff2$/.test(t)).map((t) => `/${t}`),
    '/search-index.json',
    '/manifest.webmanifest',
    '/che-do.js',
    '/icon-192.png',
  ].sort();
  const bam = createHash('sha256');
  for (const t of luuSan) bam.update(t).update(readFileSync(join('dist', t.endsWith('/') ? `${t}index.html` : t)));
  const nguon = readFileSync('src/ngoai-tuyen/sw.js', 'utf8');
  bam.update(nguon);
  const sw = nguon.replace("'__BAN__'", JSON.stringify(bam.digest('hex').slice(0, 12))).replace("['__TEP__']", JSON.stringify(luuSan));
  if (sw.includes('__BAN__') || sw.includes('__TEP__')) throw new Error('sw.js: chưa thay hết chỗ giữ');
  writeFileSync('dist/sw.js', sw);
  console.log(`sinh-tim-kiem: ${muc.length} trang, chỉ mục ${Math.round(json.length / 1024)} KB, lưu sẵn ${luuSan.length} tệp`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) chinh();
