/**
 * Trích nội dung 13 trang gốc 2015 (chạy 1 lần, P1).
 *
 *   npm run trich
 *
 * Đọc `legacy/goc/**\/*.html` (UTF-8, CRLF), bỏ quảng cáo/script/nhúng ngoài/biểu mẫu, chuyển ô nội dung chính
 * sang Markdown NHÁP và kiểm kê tài nguyên (ảnh, Flash, nhạc, iframe, liên kết ngoài) từng trang.
 *
 * Kết quả ghi vào `.cache/trich/` (gitignore) - KHÔNG ghi thẳng `src/content/`: bản nháp còn nguyên văn bên thứ ba
 * (thơ, lời bài hát, bài báo) và thông tin cá nhân. `src/content/trang/**` là bản đã biên tập pháp lý từ bản nháp,
 * theo quyết định từng mục trong `docs/CONTENT_MAP.md` (PLAN Q4-Q6).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { parse, type DefaultTreeAdapterMap } from 'parse5';

type Node = DefaultTreeAdapterMap['childNode'] | DefaultTreeAdapterMap['document'];
type HTMLElement = DefaultTreeAdapterMap['element'] | DefaultTreeAdapterMap['document'];

const conCua = (n: Node): Node[] => ('childNodes' in n ? (n.childNodes as Node[]) : []);
const laPhanTu = (n: Node): n is DefaultTreeAdapterMap['element'] => 'tagName' in n;
export const thuocTinh = (n: Node, ten: string): string | undefined =>
  laPhanTu(n) ? n.attrs.find((a) => a.name === ten)?.value : undefined;
function tatCa(n: Node, dk: (x: DefaultTreeAdapterMap['element']) => boolean, ra: DefaultTreeAdapterMap['element'][] = []) {
  for (const c of conCua(n)) {
    if (laPhanTu(c) && dk(c)) ra.push(c);
    tatCa(c, dk, ra);
  }
  return ra;
}
const theTen = (ten: string) => (x: DefaultTreeAdapterMap['element']) => x.tagName === ten;
function vanBan(n: Node): string {
  if (n.nodeName === '#text') return (n as DefaultTreeAdapterMap['textNode']).value;
  return conCua(n).map(vanBan).join('');
}

const GOC = 'legacy/goc';
const RA = '.cache/trich';

interface TrangNguon {
  site: 'nui-cam' | '20-11' | 'thk5';
  tep: string;
  slug: string;
  /** Bộ chọn ô nội dung chính. */
  oNoiDung: (root: HTMLElement) => HTMLElement | null;
}

const oCoChuThich = (chuThich: string) => (root: HTMLElement) => {
  for (const tr of tatCa(root, theTen('tr'))) {
    const coChuThich = tr.childNodes.some(
      (c) => c.nodeName === '#comment' && (c as DefaultTreeAdapterMap['commentNode']).data.replace(/-/g, '') === chuThich,
    );
    if (coChuThich) return tatCa(tr, theTen('td'))[0] ?? null;
  }
  return null;
};
const oGiuaRowspan = (root: HTMLElement) => tatCa(root, (x) => x.tagName === 'td' && thuocTinh(x, 'rowspan') !== undefined)[0] ?? null;
/** THK5: hàng ND có 3 ô (cột trái giới thiệu, ô chính nền #FFFFCC, cột phải trống) - lấy ô chính. */
const oChinhThk5 = (root: HTMLElement) =>
  tatCa(root, (x) => x.tagName === 'td' && thuocTinh(x, 'bgcolor')?.toUpperCase() === '#FFFFCC')[0] ?? null;
const oBody = (root: HTMLElement) => tatCa(root, theTen('body'))[0] ?? null;

export const TRANG: TrangNguon[] = [
  { site: 'nui-cam', tep: 'TrangChu.html', slug: 'trang-chu', oNoiDung: oCoChuThich('ND') },
  { site: 'nui-cam', tep: 'GioiThieu.html', slug: 'gioi-thieu', oNoiDung: oCoChuThich('ND') },
  { site: 'nui-cam', tep: 'HoTro.html', slug: 'ho-tro', oNoiDung: oCoChuThich('ND') },
  { site: 'nui-cam', tep: 'TinTuc.html', slug: 'tin-tuc', oNoiDung: oCoChuThich('ND') },
  { site: '20-11', tep: 'Su-KTlan2/TrangChu.html', slug: 'trang-chu', oNoiDung: oGiuaRowspan },
  { site: '20-11', tep: 'Su-KTlan2/LoiTriAn.html', slug: 'loi-tri-an', oNoiDung: oGiuaRowspan },
  { site: '20-11', tep: 'Su-KTlan2/YNghia.html', slug: 'y-nghia', oNoiDung: oGiuaRowspan },
  { site: '20-11', tep: 'Su-KTlan2/DangKy.html', slug: 'dang-ky', oNoiDung: oBody },
  { site: 'thk5', tep: 'THK5/index/TrangChu.html', slug: 'trang-chu', oNoiDung: oChinhThk5 },
  { site: 'thk5', tep: 'THK5/index/GioiThieu.html', slug: 'gioi-thieu', oNoiDung: oChinhThk5 },
  { site: 'thk5', tep: 'THK5/index/ViTriTenNui.html', slug: 'vi-tri-ten-nui', oNoiDung: oChinhThk5 },
  { site: 'thk5', tep: 'THK5/index/TimHieuDanhThang.html', slug: 'danh-thang', oNoiDung: oChinhThk5 },
  { site: 'thk5', tep: 'THK5/index/TinTuc.html', slug: 'tin-tuc', oNoiDung: oChinhThk5 },
];

/** Thẻ bị bỏ cả nội dung: quảng cáo, script, nhúng ngoài, biểu mẫu (Q3, Q4). */
const BO_HAN = new Set(['script', 'style', 'iframe', 'embed', 'object', 'bgsound', 'input', 'textarea', 'select', 'form']);

export interface KiemKe {
  anh: string[];
  flash: string[];
  nhac: string[];
  iframe: string[];
  lienKetNgoai: string[];
}

function chuanHoaKhoangTrang(s: string): string {
  return s.replace(/ /g, ' ').replace(/[ \t\r\n]+/g, ' ');
}

export function sangMarkdown(node: Node, tepTrang: string): string {
  if (node.nodeName === '#text') return chuanHoaKhoangTrang((node as DefaultTreeAdapterMap['textNode']).value);
  if (!laPhanTu(node)) return conCua(node).map((c) => sangMarkdown(c, tepTrang)).join('');
  const el = node;
  const the = el.tagName;
  if (BO_HAN.has(the)) return '';
  const con = () => conCua(el).map((c) => sangMarkdown(c, tepTrang)).join('');
  switch (the) {
    case 'br':
      return '\n';
    case 'p':
    case 'div':
    case 'tr':
      return `\n\n${con().trim()}\n\n`;
    case 'h1':
    case 'h2':
    case 'h3':
    case 'h4':
      return `\n\n${'#'.repeat(Number(the[1]) + 1)} ${con().trim()}\n\n`;
    case 'b':
    case 'strong': {
      const t = con().trim();
      return t ? `**${t}**` : '';
    }
    case 'i':
    case 'em': {
      const t = con().trim();
      return t ? `_${t}_` : '';
    }
    case 'hr':
      return '\n\n---\n\n';
    case 'img': {
      const src = thuocTinh(el, 'src') ?? '';
      return `\n\n![${thuocTinh(el, 'title') ?? ''}](${posix.join(posix.dirname(tepTrang), src)})\n\n`;
    }
    case 'a': {
      const href = thuocTinh(el, 'href') ?? '';
      const t = con().trim();
      if (!href || href === '#' || /^\s*(?:javascript|data|vbscript):/i.test(href)) return t;
      return `[${t}](${href})`;
    }
    default:
      return con();
  }
}

export function kiemKe(root: HTMLElement, tepTrang: string): KiemKe {
  const tuongDoi = (src: string) =>
    /^https?:/i.test(src) ? src : posix.normalize(posix.join(posix.dirname(tepTrang), src));
  const kk: KiemKe = { anh: [], flash: [], nhac: [], iframe: [], lienKetNgoai: [] };
  for (const el of tatCa(root, theTen('img'))) kk.anh.push(tuongDoi(thuocTinh(el, 'src') ?? ''));
  for (const el of tatCa(root, (x) => thuocTinh(x, 'background') !== undefined))
    kk.anh.push(tuongDoi(thuocTinh(el, 'background') ?? ''));
  for (const el of tatCa(root, theTen('embed'))) kk.flash.push(tuongDoi(thuocTinh(el, 'src') ?? ''));
  for (const el of tatCa(root, theTen('bgsound'))) kk.nhac.push(tuongDoi(thuocTinh(el, 'src') ?? ''));
  for (const el of tatCa(root, theTen('iframe'))) kk.iframe.push((thuocTinh(el, 'src') ?? '').slice(0, 60));
  for (const el of tatCa(root, theTen('a'))) {
    const h = thuocTinh(el, 'href') ?? '';
    if (/^https?:/i.test(h)) kk.lienKetNgoai.push(h);
  }
  for (const k of Object.keys(kk) as (keyof KiemKe)[]) kk[k] = [...new Set(kk[k])].sort();
  return kk;
}

export function donMarkdown(md: string): string {
  return md
    .split('\n')
    .map((d) => d.trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^[;\s]+/, '')
    .trim();
}

function chay(): void {
  mkdirSync(RA, { recursive: true });
  const tongHop: Record<string, KiemKe & { title: string; thieu: string[] }> = {};
  for (const t of TRANG) {
    const html = readFileSync(join(GOC, t.tep), 'utf8').replace(/\r\n?/g, '\n');
    const root = parse(html);
    const o = t.oNoiDung(root);
    if (!o) throw new Error(`Không tìm thấy ô nội dung: ${t.tep}`);
    const tieuDe = tatCa(root, theTen('title'))[0];
    const title = tieuDe ? vanBan(tieuDe).trim() : '';
    const md = donMarkdown(sangMarkdown(o, t.tep));
    const kk = kiemKe(root, t.tep);
    const thieu = kk.anh.filter((a) => !/^https?:/.test(a) && !existsSync(join(GOC, a)));
    tongHop[`${t.site}/${t.slug}`] = { title, ...kk, thieu };
    const dich = join(RA, t.site, `${t.slug}.md`);
    mkdirSync(dirname(dich), { recursive: true });
    writeFileSync(dich, `<!-- nháp từ ${t.tep} - CHƯA biên tập pháp lý, KHÔNG commit -->\n# ${title}\n\n${md}\n`);
  }
  writeFileSync(join(RA, 'kiem-ke.json'), `${JSON.stringify(tongHop, null, 2)}\n`);
  console.log(`Đã trích ${TRANG.length} trang -> ${RA}/ (nháp) + ${RA}/kiem-ke.json`);
}

if (import.meta.url === `file://${process.argv[1]}`) chay();
