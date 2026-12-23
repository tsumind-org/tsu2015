/**
 * Định dạng tối giản cho Thông báo: đoạn văn, **đậm**, *nghiêng*, [chữ](https://...), ![mô tả](/media/...).
 * Kết quả là cây dữ liệu, giao diện dựng bằng DOM (không innerHTML) nên không có đường chèn HTML.
 */
export type Manh =
  | { loai: 'chu' | 'dam' | 'nghieng'; chu: string }
  | { loai: 'lien-ket'; chu: string; href: string }
  | { loai: 'anh'; chu: string; src: string };

const MAU =
  /\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|!\[([^\]\n]*)\]\((\/media\/[a-f0-9]{32}\.(?:jpg|png|webp|avif))\)|\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g;

export function tachDoan(vanBan: string): Manh[][] {
  return vanBan
    .replace(/\r\n?/g, '\n')
    .split(/\n{2,}/)
    .map((d) => d.trim())
    .filter(Boolean)
    .map(tachManh);
}

function tachManh(doan: string): Manh[] {
  const ra: Manh[] = [];
  let tu = 0;
  for (const m of doan.matchAll(MAU)) {
    if (m.index > tu) ra.push({ loai: 'chu', chu: doan.slice(tu, m.index) });
    if (m[1] !== undefined) ra.push({ loai: 'dam', chu: m[1] });
    else if (m[2] !== undefined) ra.push({ loai: 'nghieng', chu: m[2] });
    else if (m[4] !== undefined) ra.push({ loai: 'anh', chu: m[3] ?? '', src: m[4] });
    else ra.push({ loai: 'lien-ket', chu: m[5]!, href: m[6]! });
    tu = m.index + m[0].length;
  }
  if (tu < doan.length) ra.push({ loai: 'chu', chu: doan.slice(tu) });
  return ra;
}
