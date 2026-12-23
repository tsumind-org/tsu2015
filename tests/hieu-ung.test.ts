import { describe, expect, it } from 'vitest';
import { chuGio, chuNgay } from '../src/hieu-ung/dong-ho';
import { dinhSao, roi, taoSao } from '../src/hieu-ung/sao';

describe('sao rơi', () => {
  it('thông số nằm trong khoảng của CODE SAO RƠI.txt', () => {
    for (const n of [0, 0.5, 0.999999]) {
      const s = taoSao(500, 4, () => n);
      expect(s.tiLe).toBeGreaterThanOrEqual(0.1);
      expect(s.tiLe).toBeLessThanOrEqual(0.69);
      expect(s.tocDo).toBeGreaterThanOrEqual(1);
      expect(s.tocDo).toBeLessThan(4);
      expect(s.mau).toBeLessThan(4);
    }
  });
  it('rơi theo thời gian thật, không theo số khung hình; chạm đáy quay lại đỉnh', () => {
    const a = { x: 1, y: 0, tiLe: 1, tocDo: 2, mau: 0 };
    const b = { ...a };
    roi(a, 0.1, 100, 300);
    roi(b, 0.05, 100, 300);
    roi(b, 0.05, 100, 300);
    expect(a.y).toBeCloseTo(b.y, 6);
    const day = { ...a, y: 321 };
    roi(day, 0.01, 100, 300, () => 0.5);
    expect([day.x, day.y]).toEqual([50, -20]);
  });
  it('sao năm cánh có 10 đỉnh, đỉnh đầu hướng lên', () => {
    const d = dinhSao(10);
    expect(d).toHaveLength(10);
    expect(d[0]![1]).toBeCloseTo(-10, 6);
  });
});

describe('đồng hồ số', () => {
  it('định dạng như DongHoSo.fla', () => {
    const d = new Date(2015, 10, 9, 7, 5, 3);
    expect(chuNgay(d)).toBe('Thứ Hai, 09/11/2015');
    expect(chuGio(d)).toBe('07:05:03');
    expect(chuNgay(new Date(2015, 10, 8))).toBe('Chủ nhật, 08/11/2015');
  });
});
