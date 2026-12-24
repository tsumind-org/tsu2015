/** Kiểm thử ngẫu nhiên (fuzz theo tính chất) cho các hàm đọc dữ liệu lạ: câu tìm kiếm, HTML, tệp ảnh, dữ liệu nhúng. */
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { conSieuDuLieu, nhanDangDinhDang, xoaSieuDuLieu } from '../scripts/lib/sieu-du-lieu.ts';
import { chuTrongHtml } from '../scripts/sinh-tim-kiem.ts';
import { boDau, lechChu, tim, type MucTim } from '../src/chung/tim-kiem.ts';
import { jsonAnToan } from '../src/lib/du-lieu-cau-truc.ts';

// fc.assert trả Promise: thiếu await thì ca hỏng vẫn bị tính là đạt.
const LUOT = { numRuns: 1000 };
const chu = fc.oneof(
  fc.string({ unit: 'binary' }),
  fc.string({ unit: fc.constantFrom(...'aàảãáạăâeêđĐoôơuưƯıİß 0-.,"<>&/\u0301\u0323\u00a0') }),
);
const muc = fc.record({ t: chu, b: chu }).map(({ t, b }): MucTim => {
  const [tt, bb] = [t.normalize('NFC'), b.normalize('NFC')];
  return { u: '/a/', t: tt, d: 'mô tả', b: bb, tn: boDau(tt), bn: boDau(bb) };
});

describe('tìm kiếm với chữ bất kỳ', () => {
  it('bỏ dấu giữ nguyên độ dài chuỗi NFC, để tô sáng đúng chỗ', async () => {
    await fc.assert(
      fc.property(chu, (s) => {
        expect(boDau(s)).toHaveLength(s.normalize('NFC').length);
      }),
      LUOT,
    );
  });

  it('không ném lỗi; đoạn tô sáng nằm trong trích đoạn, tăng dần, không chồng nhau', async () => {
    await fc.assert(
      fc.property(fc.array(muc, { maxLength: 5 }), chu, (ds, q) => {
        for (const k of tim(ds, q)) {
          expect(ds).toContain(k.muc);
          let truoc = 0;
          for (const [a, b] of k.to) {
            expect(a).toBeGreaterThanOrEqual(truoc);
            expect(b).toBeGreaterThan(a);
            expect(b).toBeLessThanOrEqual(k.trich.length);
            truoc = b;
          }
        }
      }),
      LUOT,
    );
  });

  it('khoảng cách sửa chữ đối xứng, bằng 0 khi và chỉ khi trùng, không vượt trần quá 1', async () => {
    await fc.assert(
      fc.property(chu, chu, fc.nat(3), (a, b, tran) => {
        const k = lechChu(a, b, tran);
        expect(k).toBe(lechChu(b, a, tran));
        expect(k === 0).toBe(a === b);
        expect(k).toBeLessThanOrEqual(tran + 1);
      }),
      LUOT,
    );
  });
});

it('chữ trong HTML: không ném lỗi, không để lọt nội dung script', async () => {
  await fc.assert(
    fc.property(chu, chu, (a, b) => {
      expect(typeof chuTrongHtml(a)).toBe('string');
      expect(chuTrongHtml(`<p>x</p><script>${b.replaceAll('<', '')}MA_BI_MAT</script>`)).toBe('x');
    }),
    LUOT,
  );
});

it('dữ liệu nhúng trong trang: không có dấu <, đọc lại đúng nguyên bản', async () => {
  await fc.assert(
    fc.property(fc.dictionary(chu, chu), (o) => {
      const s = jsonAnToan(o);
      expect(s).not.toContain('<');
      expect(JSON.parse(s)).toEqual(JSON.parse(JSON.stringify(o)));
    }),
    LUOT,
  );
});

describe('tệp ảnh có byte bất kỳ', () => {
  const DAU = {
    jpeg: [0xff, 0xd8, 0xff],
    png: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    gif: [...'GIF89a'].map((c) => c.charCodeAt(0)),
  };
  // Đoạn JPEG đúng khuôn để đi sâu hơn phần kiểm ký hiệu đầu tệp.
  const doanJpeg = fc
    .tuple(fc.constantFrom(0xe0, 0xe1, 0xe2, 0xed, 0xfe, 0xdb), fc.uint8Array({ maxLength: 40 }))
    .map(([m, d]) => [0xff, m, 0, d.length + 2, ...d]);

  it('hoặc báo tệp hỏng, hoặc trả tệp cùng định dạng, không dài hơn và không còn siêu dữ liệu', async () => {
    const tep = fc.oneof(
      ...Object.values(DAU).map((d) => fc.uint8Array({ maxLength: 200 }).map((b) => Uint8Array.from([...d, ...b]))),
      fc.array(doanJpeg, { maxLength: 6 }).map((ds) => Uint8Array.from([0xff, 0xd8, ...ds.flat(), 0xff, 0xd9])),
    );
    await fc.assert(
      fc.property(tep, (b) => {
        let kq;
        try {
          kq = xoaSieuDuLieu(b);
        } catch (loi) {
          expect(String(loi)).toMatch(/hỏng|không hỗ trợ/);
          return;
        }
        expect(nhanDangDinhDang(kq.du_lieu)).toBe(nhanDangDinhDang(b));
        expect(kq.du_lieu.length).toBeLessThanOrEqual(b.length);
        expect(conSieuDuLieu(kq.du_lieu)).toEqual([]);
      }),
      LUOT,
    );
  });
});
