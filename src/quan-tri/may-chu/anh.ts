/**
 * Nhận ảnh tải lên: xác định loại bằng byte đầu tệp (không tin Content-Type hay tên tệp) và bỏ siêu dữ liệu (EXIF, GPS, XMP,
 * chú thích, dữ liệu nối đuôi). Tệp sai cấu trúc bị từ chối. AVIF không viết lại được an toàn nên còn siêu dữ liệu là từ chối.
 */
export const BYTE_ANH_TOI_DA = 5 * 1024 * 1024;

export type LoaiAnh = 'jpg' | 'png' | 'webp' | 'avif';
export const KIEU: Record<LoaiAnh, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif' };

export class AnhSai extends Error {}

const chu = (b: Uint8Array, tu: number, dai: number): string => String.fromCharCode(...b.subarray(tu, tu + dai));
const xem = (b: Uint8Array): DataView => new DataView(b.buffer, b.byteOffset, b.byteLength);

function noi(manh: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const ra = new Uint8Array(manh.reduce((t, m) => t + m.length, 0));
  let o = 0;
  for (const m of manh) {
    ra.set(m, o);
    o += m.length;
  }
  return ra;
}

export function lamSachAnh(b: Uint8Array): { loai: LoaiAnh; duLieu: Uint8Array<ArrayBuffer> } {
  try {
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { loai: 'jpg', duLieu: jpeg(b) };
    if (chu(b, 0, 8) === '\x89PNG\r\n\x1a\n') return { loai: 'png', duLieu: png(b) };
    if (chu(b, 0, 4) === 'RIFF' && chu(b, 8, 4) === 'WEBP') return { loai: 'webp', duLieu: webp(b) };
    if (chu(b, 4, 8) === 'ftypavif') return { loai: 'avif', duLieu: avif(b) };
  } catch (e) {
    if (e instanceof RangeError) throw new AnhSai('hong');
    throw e;
  }
  throw new AnhSai('loai');
}

/** Giá trị hướng chụp (1 tới 8) trong khối EXIF; giữ lại để ảnh điện thoại không bị xoay sai sau khi bỏ EXIF. */
function docHuong(k: Uint8Array): number {
  const v = xem(k);
  const goc = 6;
  const nho = chu(k, goc, 2) === 'II';
  const ifd = goc + v.getUint32(goc + 4, nho);
  const so = v.getUint16(ifd, nho);
  for (let i = 0; i < so; i++) {
    const o = ifd + 2 + i * 12;
    if (v.getUint16(o, nho) === 0x0112) return v.getUint16(o + 8, nho);
  }
  return 1;
}

/** APP1 tối thiểu chỉ có một thẻ: hướng chụp. */
const exifHuong = (h: number): Uint8Array =>
  Uint8Array.from([0xff, 0xe1, 0, 34, 0x45, 0x78, 0x69, 0x66, 0, 0, 0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, h, 0, 0, 0, 0, 0, 0]);

function jpeg(b: Uint8Array): Uint8Array<ArrayBuffer> {
  const v = xem(b);
  const giu: Uint8Array[] = [b.subarray(0, 2)];
  let huong = 1;
  let o = 2;
  let coAnh = false;
  for (;;) {
    if (v.getUint8(o) !== 0xff) throw new AnhSai('hong');
    const m = v.getUint8(o + 1);
    if (m === 0xff) {
      o++;
      continue;
    }
    if (m === 0xd9) {
      if (!coAnh) throw new AnhSai('hong');
      giu.push(b.subarray(o, o + 2));
      break; // Mọi thứ sau EOI (ảnh thu nhỏ, dữ liệu giấu) bị bỏ.
    }
    const dai = v.getUint16(o + 2);
    const cuoi = o + 2 + dai;
    if (dai < 2 || cuoi > b.length) throw new AnhSai('hong');
    const khoi = b.subarray(o, cuoi);
    if (m === 0xe1 && chu(khoi, 4, 6) === 'Exif\0\0') {
      try {
        huong = docHuong(khoi.subarray(4));
      } catch {
        huong = 1;
      }
    }
    const laIcc = m === 0xe2 && chu(khoi, 4, 12) === 'ICC_PROFILE\0';
    const laAdobe = m === 0xee && chu(khoi, 4, 5) === 'Adobe';
    const boQua = m === 0xfe || (m >= 0xe0 && m <= 0xef && !laIcc && !laAdobe);
    if (!boQua) giu.push(khoi);
    o = cuoi;
    if (m === 0xda) {
      coAnh = true;
      const tu = o;
      while (!(v.getUint8(o) === 0xff && v.getUint8(o + 1) !== 0 && !(v.getUint8(o + 1) >= 0xd0 && v.getUint8(o + 1) <= 0xd7))) o++;
      giu.push(b.subarray(tu, o));
    }
  }
  if (huong >= 2 && huong <= 8) giu.splice(1, 0, exifHuong(huong));
  return noi(giu);
}

const PNG_GIU = new Set(['IHDR', 'PLTE', 'IDAT', 'IEND', 'tRNS', 'gAMA', 'cHRM', 'sRGB', 'iCCP', 'sBIT', 'bKGD', 'pHYs', 'acTL', 'fcTL', 'fdAT']);

function png(b: Uint8Array): Uint8Array<ArrayBuffer> {
  const v = xem(b);
  const giu: Uint8Array[] = [b.subarray(0, 8)];
  if (chu(b, 12, 4) !== 'IHDR') throw new AnhSai('hong');
  let o = 8;
  for (;;) {
    const cuoi = o + 12 + v.getUint32(o);
    const ten = chu(b, o + 4, 4);
    if (cuoi > b.length) throw new AnhSai('hong');
    if (PNG_GIU.has(ten)) giu.push(b.subarray(o, cuoi));
    if (ten === 'IEND') return noi(giu);
    o = cuoi;
  }
}

const WEBP_GIU = new Set(['VP8 ', 'VP8L', 'VP8X', 'ALPH', 'ANIM', 'ANMF', 'ICCP']);

function webp(b: Uint8Array): Uint8Array<ArrayBuffer> {
  const v = xem(b);
  const het = 8 + v.getUint32(4, true);
  if (het > b.length) throw new AnhSai('hong');
  const giu: Uint8Array[] = [b.slice(0, 12)];
  let coAnh = false;
  for (let o = 12; o + 8 <= het; ) {
    const ten = chu(b, o, 4);
    const dai = v.getUint32(o + 4, true);
    const cuoi = o + 8 + dai + (dai % 2);
    if (cuoi > het) throw new AnhSai('hong');
    if (WEBP_GIU.has(ten)) {
      const khoi = b.slice(o, cuoi);
      if (ten === 'VP8X') khoi[8] = khoi[8]! & ~0x0c; // tắt cờ "có EXIF", "có XMP"
      if (ten !== 'VP8X' && ten !== 'ICCP') coAnh = true;
      giu.push(khoi);
    }
    o = cuoi;
  }
  if (!coAnh) throw new AnhSai('hong');
  const ra = noi(giu);
  xem(ra).setUint32(4, ra.length - 8, true);
  return ra;
}

function avif(b: Uint8Array): Uint8Array<ArrayBuffer> {
  const v = xem(b);
  let coMeta = false;
  for (let o = 0; o < b.length; ) {
    const dai = v.getUint32(o);
    const ten = chu(b, o + 4, 4);
    if (dai < 8 || o + dai > b.length || !['ftyp', 'meta', 'mdat'].includes(ten)) throw new AnhSai('hong');
    if (ten === 'meta') {
      coMeta = true;
      const than = new TextDecoder('latin1').decode(b.subarray(o, o + dai));
      if (/Exif|mime|uri |uuid/.test(than)) throw new AnhSai('sieu-du-lieu');
    }
    o += dai;
  }
  if (!coMeta) throw new AnhSai('hong');
  return b.slice();
}
