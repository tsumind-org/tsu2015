import { describe, expect, it } from 'vitest';
import { oTrang, tomTat, trangSauDoiMoc } from '../src/quan-tri/giao-dien/bang';

describe('bảng quản trị (DATA_TABLE.md)', () => {
  it('tối đa 7 ô phân trang, luôn có trang đầu, cuối và hiện tại', () => {
    expect(oTrang(1, 3)).toEqual([1, 2, 3]);
    expect(oTrang(6, 13)).toEqual([1, 0, 5, 6, 7, 0, 13]);
    for (let p = 1; p <= 13; p++) {
      const o = oTrang(p, 13);
      expect(o).toHaveLength(7);
      expect(o).toEqual(expect.arrayContaining([1, p, 13]));
    }
  });

  it('dòng tóm tắt', () => {
    const m = (total: number, page: number) => tomTat({ total, page, page_size: 10, total_pages: Math.ceil(total / 10) });
    expect([m(0, 1), m(8, 1), m(128, 1), m(128, 13), m(1128, 2)]).toEqual(['', '8 mục', '1-10 / 128', '121-128 / 128', '11-20 / 1.128']);
  });

  it('đổi mốc giữ bản ghi đầu tiên đang thấy', () => {
    expect(trangSauDoiMoc(35, 10, 50)).toBe(7);
    expect(trangSauDoiMoc(2, 50, 10)).toBe(6);
  });
});
