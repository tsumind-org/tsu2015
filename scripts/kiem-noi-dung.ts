/**
 * Cổng kiểm nội dung (P1) - chạy trong `npm run check` và Vitest.
 *
 * Astro content layer chỉ GHI LOG khi `reference()` gãy (không làm lệnh thất bại), nên cổng này kiểm lại chặt:
 *  1. Mọi id tham chiếu (site.menu/banner, trang.anh, anh-goc.thayBang, hieu-ung.trang) tồn tại.
 *  2. Ảnh trong thân Markdown trỏ tới tệp có thật, là ảnh của `anh-mo`, và trang có khai báo ảnh gốc được thay bằng nó.
 *  3. Pháp lý (PLAN Q4-Q6): không còn từ cấm trong `src/` + `public/`; không còn ảnh/nhạc/Flash bên thứ ba trong repo.
 *  4. Đủ 13 trang gốc; khi có `legacy/goc/` (máy chủ dự án) thì 100% ảnh gốc phải có trong `anh-goc.json`.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { parse as parseYaml } from 'yaml';

export const GOC = 'legacy/goc';
const SRC_CONTENT = 'src/content';

/** Từ cấm (PLAN P1 nghiệm thu) - so khớp không phân biệt hoa thường. */
export const TU_CAM = ['khoa', 'vietdesigner', 'violet', 'photobucket'];
/** Đầu mối bắt buộc công khai ở trang pháp lý và security.txt. Mọi email khác vẫn bị cấm. */
const HOP_THU_VAI_TRO = /\b(?:privacy|contact|security)@tsumind\.com\b/g;
/** Đuôi tệp KHÔNG được có trong repo (Flash, nhạc, tài liệu bài kiểm tra, phông gốc không rõ quyền). */
const DUOI_CAM = ['.swf', '.fla', '.mp3', '.doc', '.ttf'];

interface Trang {
  id: string;
  duLieu: Record<string, unknown>;
  than: string;
  tep: string;
}

const docJson = <T>(tep: string): T => JSON.parse(readFileSync(join(SRC_CONTENT, tep), 'utf8')) as T;

function duyet(thuMuc: string, ra: string[] = []): string[] {
  if (!existsSync(thuMuc)) return ra;
  for (const ten of readdirSync(thuMuc)) {
    const p = join(thuMuc, ten);
    if (statSync(p).isDirectory()) duyet(p, ra);
    else ra.push(p);
  }
  return ra;
}

export function docTrang(): Trang[] {
  const goc = join(SRC_CONTENT, 'trang');
  return duyet(goc)
    .filter((p) => p.endsWith('.md'))
    .map((tep) => {
      const raw = readFileSync(tep, 'utf8');
      const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw);
      if (!m) throw new Error(`Thiếu frontmatter: ${tep}`);
      return {
        id: relative(goc, tep).replace(/\\/g, '/').replace(/\.md$/, ''),
        duLieu: parseYaml(m[1]!) as Record<string, unknown>,
        than: m[2]!,
        tep,
      };
    });
}

export function kiemNoiDung(): string[] {
  const loi: string[] = [];
  const trang = docTrang();
  const idTrang = new Set(trang.map((t) => t.id));
  const anhGoc = docJson<{ id: string; tepGoc: string; quyetDinh: string; thayBang?: string }[]>('anh-goc.json');
  const anhMo = docJson<{ id: string; tep: string }[]>('anh-mo.json');
  const site = docJson<{ id: string; menu: { trang?: string }[]; banner?: string[] }[]>('site.json');
  const hieuUng = docJson<{ id: string; trang: string[] }[]>('hieu-ung.json');
  const idAnhGoc = new Map(anhGoc.map((a) => [a.id, a]));
  const idAnhMo = new Map(anhMo.map((a) => [a.id, a]));

  // 1. Tham chiếu.
  for (const s of site) {
    for (const m of s.menu) if (m.trang && !idTrang.has(m.trang)) loi.push(`site ${s.id}: menu trỏ trang không có "${m.trang}"`);
    for (const b of s.banner ?? []) if (!idAnhGoc.has(b)) loi.push(`site ${s.id}: banner trỏ ảnh không có "${b}"`);
  }
  for (const h of hieuUng) for (const t of h.trang) if (!idTrang.has(t)) loi.push(`hieu-ung ${h.id}: trỏ trang không có "${t}"`);
  for (const a of anhGoc) {
    if (a.thayBang && !idAnhMo.has(a.thayBang)) loi.push(`anh-goc ${a.id}: thayBang không có "${a.thayBang}"`);
  }
  for (const m of anhMo) {
    if (!existsSync(resolve(SRC_CONTENT, m.tep))) loi.push(`anh-mo ${m.id}: thiếu tệp ${m.tep}`);
  }

  // 2. Ảnh trong thân trang.
  const tepAnhMo = new Map(anhMo.map((m) => [resolve(SRC_CONTENT, m.tep), m.id]));
  for (const t of trang) {
    const anhKhai = (t.duLieu['anh'] as string[] | undefined) ?? [];
    for (const a of anhKhai) if (!idAnhGoc.has(a)) loi.push(`trang ${t.id}: ảnh không có trong anh-goc "${a}"`);
    const thayHopLe = new Set(anhKhai.map((a) => idAnhGoc.get(a)?.thayBang).filter(Boolean));
    for (const [, duongDan] of t.than.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
      const tuyetDoi = resolve(dirname(t.tep), duongDan!);
      const idMo = tepAnhMo.get(tuyetDoi);
      if (!existsSync(tuyetDoi)) loi.push(`trang ${t.id}: ảnh không tồn tại ${duongDan}`);
      else if (!idMo) loi.push(`trang ${t.id}: ảnh ${duongDan} không thuộc anh-mo (thiếu ghi nguồn/giấy phép)`);
      else if (!thayHopLe.has(idMo)) loi.push(`trang ${t.id}: dùng ${idMo} nhưng không khai ảnh gốc nào được thay bằng nó`);
    }
    if (/<(script|iframe|embed|object|form|input|marquee|font)\b/i.test(t.than)) {
      loi.push(`trang ${t.id}: còn thẻ HTML 2015 bị cấm trong thân`);
    }
  }

  // 3. Pháp lý.
  for (const tep of [...duyet('src'), ...duyet('public')]) {
    const lower = tep.toLowerCase();
    if (DUOI_CAM.some((d) => lower.endsWith(d))) loi.push(`tệp bị cấm trong repo: ${tep}`);
    if (!/\.(md|json|ts|astro|css|html|mjs|js|txt|svg)$/.test(lower)) continue;
    const nd = readFileSync(tep, 'utf8').toLowerCase();
    for (const tu of TU_CAM) if (nd.includes(tu)) loi.push(`từ cấm "${tu}" trong ${tep}`);
    // Dữ liệu cá nhân (PLAN Q5): email, số điện thoại VN 10-11 số. Mã nguồn .ts được miễn (không chứa dữ liệu).
    if (!lower.endsWith('.ts')) {
      if (/[a-z0-9._%+-]+@[a-z0-9-]+\.[a-z]{2,}/.test(nd.replace(HOP_THU_VAI_TRO, ''))) loi.push(`có địa chỉ email trong ${tep}`);
      if (/(?<![\d.,])(?:\+84|0)\d{9,10}(?![\d.,])/.test(nd)) loi.push(`có số điện thoại trong ${tep}`);
    }
  }

  // 4. Độ phủ.
  if (trang.length !== 13) loi.push(`cần đúng 13 trang gốc, đang có ${trang.length}`);
  const tepGocTrang = new Set(trang.map((t) => t.duLieu['tepGoc']));
  if (tepGocTrang.size !== trang.length) loi.push('có 2 trang cùng tepGoc');
  if (existsSync(GOC)) {
    const daKiemKe = new Set(anhGoc.map((a) => a.tepGoc));
    for (const tep of duyet(GOC)) {
      const rel = relative(GOC, tep).replace(/\\/g, '/');
      if (/\.(jpe?g|png|gif)$/i.test(rel) && !daKiemKe.has(rel)) loi.push(`ảnh gốc chưa kiểm kê: ${rel}`);
      if (/\.html$/i.test(rel) && !tepGocTrang.has(rel)) loi.push(`trang gốc chưa có nội dung: ${rel}`);
    }
  }
  return loi;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const loi = kiemNoiDung();
  if (loi.length > 0) {
    for (const l of loi) console.error(`LỖI: ${l}`);
    console.error(`${loi.length} lỗi nội dung.`);
    process.exit(1);
  }
  console.log('Nội dung đạt: tham chiếu, ảnh, pháp lý, độ phủ.');
}
