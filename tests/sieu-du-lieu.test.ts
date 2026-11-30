import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { conSieuDuLieu, nhanDangDinhDang, xoaSieuDuLieu } from '../scripts/lib/sieu-du-lieu.ts';

const doan = (marker: number, noiDung: number[]) => {
  const n = noiDung.length + 2;
  return [0xff, marker, n >> 8, n & 0xff, ...noiDung];
};
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));

function taoJpeg(): Uint8Array {
  return Uint8Array.from([
    0xff, 0xd8,
    ...doan(0xe0, ascii('JFIF\0\x01\x02')),
    ...doan(0xe1, ascii('Exif\0\0GPS-toa-do-bi-mat')),
    ...doan(0xe2, ascii('ICC_PROFILE\0')),
    ...doan(0xed, ascii('Photoshop 3.0\0')),
    ...doan(0xfe, ascii('chu thich')),
    ...doan(0xdb, [0, ...Array<number>(64).fill(1)]),
    ...doan(0xda, [1, 1, 0, 0, 0x3f, 0]),
    0x12, 0x34, 0xff, 0x00, 0x56,
    0xff, 0xd9,
  ]);
}

function chunkPng(loai: string, data: number[]): number[] {
  const n = data.length;
  return [n >>> 24, (n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff, ...ascii(loai), ...data, 0, 0, 0, 0];
}

function taoPng(): Uint8Array {
  return Uint8Array.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ...chunkPng('IHDR', Array<number>(13).fill(0)),
    ...chunkPng('tEXt', ascii('Author\0ten nguoi')),
    ...chunkPng('eXIf', ascii('MM')),
    ...chunkPng('IDAT', [1, 2, 3]),
    ...chunkPng('IEND', []),
  ]);
}

function taoGif(): Uint8Array {
  return Uint8Array.from([
    ...ascii('GIF89a'), 1, 0, 1, 0, 0x80, 0, 0,
    0, 0, 0, 255, 255, 255,
    0x21, 0xfe, 3, ...ascii('abc'), 0,
    0x21, 0xf9, 4, 0, 0, 0, 0, 0,
    0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 0x4c, 0x01, 0,
    0x3b,
  ]);
}

describe('xoaSieuDuLieu', () => {
  it('JPEG: bỏ APP1/APP13/COM, giữ JFIF, ICC, bảng lượng tử và dữ liệu ảnh nguyên vẹn', () => {
    const goc = taoJpeg();
    const kq = xoaSieuDuLieu(goc);
    expect(kq.daBo).toEqual(['APP1', 'APP13', 'COM']);
    const s = String.fromCharCode(...kq.du_lieu);
    expect(s).not.toContain('GPS-toa-do');
    expect(s).toContain('JFIF');
    expect(s).toContain('ICC_PROFILE');
    const sos = (b: Uint8Array) => b.subarray(b.findIndex((v, i) => v === 0xff && b[i + 1] === 0xda));
    expect(Array.from(sos(kq.du_lieu))).toEqual(Array.from(sos(goc)));
    expect(conSieuDuLieu(kq.du_lieu)).toEqual([]);
  });

  it('PNG: bỏ tEXt và eXIf, giữ IHDR/IDAT/IEND', () => {
    const kq = xoaSieuDuLieu(taoPng());
    expect(kq.daBo).toEqual(['tEXt', 'eXIf']);
    const s = String.fromCharCode(...kq.du_lieu);
    expect(s).not.toContain('ten nguoi');
    for (const c of ['IHDR', 'IDAT', 'IEND']) expect(s).toContain(c);
  });

  it('GIF: bỏ khối chú thích, giữ khối điều khiển đồ hoạ và ảnh', () => {
    const goc = taoGif();
    const kq = xoaSieuDuLieu(goc);
    expect(kq.daBo).toEqual(['Comment']);
    expect(kq.du_lieu.length).toBe(goc.length - 7);
    expect(kq.du_lieu.at(-1)).toBe(0x3b);
  });

  it('từ chối định dạng lạ', () => {
    expect(nhanDangDinhDang(Uint8Array.from([1, 2, 3]))).toBeNull();
    expect(() => xoaSieuDuLieu(Uint8Array.from(ascii('<svg>')))).toThrow();
  });

  it('mọi ảnh trong src/assets đã sạch siêu dữ liệu', () => {
    const duyet = (d: string): string[] =>
      readdirSync(d).flatMap((t) => (statSync(join(d, t)).isDirectory() ? duyet(join(d, t)) : [join(d, t)]));
    const anh = duyet('src/assets').filter((p) => /\.(jpe?g|png|gif)$/i.test(p));
    expect(anh.length).toBeGreaterThan(0);
    for (const p of anh) expect(conSieuDuLieu(readFileSync(p)), p).toEqual([]);
  });
});
