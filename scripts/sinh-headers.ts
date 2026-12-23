/**
 * Sau `astro build`: kiểm không còn script/style nội tuyến rồi ghi `dist/_headers` (CSP + header bảo mật + bộ đệm).
 * CSP cấm nội tuyến, nên một thẻ <script> nội tuyến lọt vào bản dựng là lỗi, không phải thứ để băm cho qua.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CSP_LUU_BUT, CSP_TRANG, TIEU_DE_CHUNG } from '../src/worker/tieu-de.ts';

/** Lỗi nội tuyến trong một trang HTML. Khối dữ liệu JSON-LD không phải mã chạy nên được phép. */
export function kiemNoiTuyen(html: string): string[] {
  const loi: string[] = [];
  for (const m of html.matchAll(/<script\b([^>]*)>/gi)) {
    const tt = m[1]!;
    if (/\bsrc\s*=/.test(tt) || /type\s*=\s*["']?application\/ld\+json/.test(tt)) continue;
    loi.push(`script nội tuyến: ${m[0]}`);
  }
  if (html.includes('\u2014')) loi.push('gạch dài U+2014 (quy ước chỉ dùng "-")');
  const dinh = /[\p{L}:,;.]<(?:a|strong|em|code)\b[^>]*>|<\/(?:a|strong|em|code)>\p{L}/u.exec(html);
  if (dinh) loi.push(`chữ dính vào thẻ, thiếu dấu cách: ${dinh[0]}`);
  const thua = /<\/(?:a|strong|em|code|span)>\s+[,.;:)]/u.exec(html);
  if (thua) loi.push(`thừa dấu cách trước dấu câu: ${JSON.stringify(thua[0])}`);
  if (/<style\b/i.test(html)) loi.push('thẻ <style> nội tuyến');
  if (/<[a-z][^>]*\sstyle\s*=/i.test(html)) loi.push('thuộc tính style');
  if (/<[a-z][^>]*\son[a-z]+\s*=/i.test(html)) loi.push('thuộc tính sự kiện on...');
  return loi;
}

export function noiDungHeaders(): string {
  const chung = Object.entries(TIEU_DE_CHUNG).map(([k, v]) => `  ${k}: ${v}`);
  return [
    '# SINH TỰ ĐỘNG bởi scripts/sinh-headers.ts - KHÔNG sửa tay.',
    '/*',
    ...chung,
    `  Content-Security-Policy: ${CSP_TRANG}`,
    '/guestbook/*',
    '  ! Content-Security-Policy',
    `  Content-Security-Policy: ${CSP_LUU_BUT}`,
    '/_astro/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '/sw.js',
    '  Cache-Control: no-cache',
    '',
  ].join('\n');
}

export function trangHtml(goc: string): string[] {
  return (readdirSync(goc, { recursive: true }) as string[]).filter((t) => t.endsWith('.html')).map((t) => join(goc, t));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const loi = trangHtml('dist').flatMap((t) => kiemNoiTuyen(readFileSync(t, 'utf8')).map((l) => `${t}: ${l}`));
  if (loi.length > 0) {
    console.error(loi.join('\n'));
    process.exit(1);
  }
  writeFileSync('dist/_headers', noiDungHeaders());
  console.log('sinh-headers: đã ghi dist/_headers, không có mã nội tuyến');
}
