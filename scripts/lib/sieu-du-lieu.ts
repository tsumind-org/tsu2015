/**
 * Xoá siêu dữ liệu ảnh KHÔNG giải mã lại (không mất chất lượng).
 *
 * - JPEG: bỏ APP1 (EXIF, XMP), APP3-APP13 (IPTC/Photoshop...), APP15, COM. Giữ APP0 (JFIF),
 *   APP2 (ICC - màu), APP14 (Adobe - cần cho JPEG CMYK/YCCK).
 * - PNG: bỏ tEXt, zTXt, iTXt, eXIf, tIME.
 * - GIF: bỏ khối chú thích (0x21 0xFE).
 *
 * Không dùng exiftool/ImageMagick để chạy được trên CI và máy không cài sẵn công cụ.
 */

export type DinhDang = 'jpeg' | 'png' | 'gif';

export interface KetQuaXoa {
  dinhDang: DinhDang;
  /** Tên các khối đã bỏ, ví dụ `APP1`, `COM`, `tEXt`. */
  daBo: string[];
  du_lieu: Uint8Array;
}

const PNG_KY_HIEU = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const PNG_CHUNK_BO = new Set(['tEXt', 'zTXt', 'iTXt', 'eXIf', 'tIME']);
const JPEG_APP_GIU = new Set([0xe0, 0xe2, 0xee]);

export function nhanDangDinhDang(b: Uint8Array): DinhDang | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg';
  if (b.length >= 8 && PNG_KY_HIEU.every((v, i) => b[i] === v)) return 'png';
  if (b.length >= 6) {
    const dau = String.fromCharCode(...b.subarray(0, 6));
    if (dau === 'GIF87a' || dau === 'GIF89a') return 'gif';
  }
  return null;
}

function xoaJpeg(b: Uint8Array): KetQuaXoa {
  const ra: number[] = [0xff, 0xd8];
  const daBo: string[] = [];
  let i = 2;
  while (i < b.length) {
    if (b[i] !== 0xff) throw new Error(`JPEG hỏng: thiếu marker tại byte ${i}`);
    // Bỏ qua byte đệm 0xFF liên tiếp.
    while (b[i + 1] === 0xff) i++;
    const marker = b[i + 1];
    if (marker === undefined) throw new Error('JPEG hỏng: kết thúc giữa marker');
    // SOS: phần còn lại là dữ liệu ảnh nén (đến EOI) - chép nguyên.
    if (marker === 0xda) {
      for (let k = i; k < b.length; k++) ra.push(b[k]!);
      break;
    }
    // Marker không có độ dài (RSTn, TEM, EOI).
    if ((marker >= 0xd0 && marker <= 0xd7) || marker === 0x01 || marker === 0xd9) {
      ra.push(0xff, marker);
      i += 2;
      continue;
    }
    const doDai = (b[i + 2]! << 8) | b[i + 3]!;
    const ketThuc = i + 2 + doDai;
    if (doDai < 2 || ketThuc > b.length) throw new Error(`JPEG hỏng: độ dài đoạn sai tại byte ${i}`);
    const laApp = marker >= 0xe0 && marker <= 0xef;
    const bo = (laApp && !JPEG_APP_GIU.has(marker)) || marker === 0xfe;
    if (bo) {
      daBo.push(marker === 0xfe ? 'COM' : `APP${marker - 0xe0}`);
    } else {
      for (let k = i; k < ketThuc; k++) ra.push(b[k]!);
    }
    i = ketThuc;
  }
  return { dinhDang: 'jpeg', daBo, du_lieu: Uint8Array.from(ra) };
}

function xoaPng(b: Uint8Array): KetQuaXoa {
  const phan: Uint8Array[] = [b.subarray(0, 8)];
  const daBo: string[] = [];
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let i = 8;
  while (i < b.length) {
    if (i + 12 > b.length) throw new Error(`PNG hỏng: chunk cụt tại byte ${i}`);
    const doDai = dv.getUint32(i);
    const loai = String.fromCharCode(...b.subarray(i + 4, i + 8));
    const ketThuc = i + 12 + doDai;
    if (ketThuc > b.length) throw new Error(`PNG hỏng: chunk ${loai} vượt quá tệp`);
    if (PNG_CHUNK_BO.has(loai)) daBo.push(loai);
    else phan.push(b.subarray(i, ketThuc));
    i = ketThuc;
    if (loai === 'IEND') break;
  }
  return { dinhDang: 'png', daBo, du_lieu: ghep(phan) };
}

function boQuaKhoiCon(b: Uint8Array, i: number): number {
  // Chuỗi khối con: [độ dài][dữ liệu]... kết thúc bằng 0.
  while (i < b.length) {
    const n = b[i]!;
    i += 1;
    if (n === 0) return i;
    i += n;
  }
  throw new Error('GIF hỏng: khối con không kết thúc');
}

function xoaGif(b: Uint8Array): KetQuaXoa {
  const phan: Uint8Array[] = [];
  const daBo: string[] = [];
  let i = 13;
  const coBangMau = (b[10]! & 0x80) !== 0;
  if (coBangMau) i += 3 * (1 << ((b[10]! & 0x07) + 1));
  phan.push(b.subarray(0, i));
  while (i < b.length) {
    const nhan = b[i]!;
    if (nhan === 0x3b) {
      phan.push(b.subarray(i, i + 1));
      break;
    }
    const batDau = i;
    if (nhan === 0x21) {
      const loai = b[i + 1]!;
      const ketThuc = boQuaKhoiCon(b, i + 2);
      if (loai === 0xfe) daBo.push('Comment');
      else phan.push(b.subarray(batDau, ketThuc));
      i = ketThuc;
    } else if (nhan === 0x2c) {
      let j = i + 10;
      const flag = b[i + 9]!;
      if (flag & 0x80) j += 3 * (1 << ((flag & 0x07) + 1));
      j += 1; // LZW min code size
      const ketThuc = boQuaKhoiCon(b, j);
      phan.push(b.subarray(batDau, ketThuc));
      i = ketThuc;
    } else {
      throw new Error(`GIF hỏng: nhãn khối lạ 0x${nhan.toString(16)} tại byte ${i}`);
    }
  }
  return { dinhDang: 'gif', daBo, du_lieu: ghep(phan) };
}

function ghep(phan: Uint8Array[]): Uint8Array {
  const tong = phan.reduce((s, p) => s + p.length, 0);
  const ra = new Uint8Array(tong);
  let o = 0;
  for (const p of phan) {
    ra.set(p, o);
    o += p.length;
  }
  return ra;
}

export function xoaSieuDuLieu(b: Uint8Array): KetQuaXoa {
  const dd = nhanDangDinhDang(b);
  if (dd === 'jpeg') return xoaJpeg(b);
  if (dd === 'png') return xoaPng(b);
  if (dd === 'gif') return xoaGif(b);
  throw new Error('Định dạng ảnh không hỗ trợ (chỉ JPEG/PNG/GIF)');
}

/** Ảnh còn siêu dữ liệu cần xoá không (dùng cho cổng kiểm). */
export function conSieuDuLieu(b: Uint8Array): string[] {
  return xoaSieuDuLieu(b).daBo;
}
