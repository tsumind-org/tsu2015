import { describe, expect, it } from 'vitest';
import { docTrang, kiemNoiDung } from '../scripts/kiem-noi-dung.ts';

describe('cổng kiểm nội dung', () => {
  it('không có lỗi tham chiếu, ảnh, pháp lý, độ phủ', () => {
    expect(kiemNoiDung()).toEqual([]);
  });

  it('đủ 13 trang: nui-cam 4, 20-11 4, thk5 5; mỗi site có đúng 1 trang chủ', () => {
    const trang = docTrang();
    const dem = (s: string) => trang.filter((t) => t.duLieu['site'] === s);
    expect(dem('nui-cam')).toHaveLength(4);
    expect(dem('20-11')).toHaveLength(4);
    expect(dem('thk5')).toHaveLength(5);
    for (const s of ['nui-cam', '20-11', 'thk5']) {
      expect(dem(s).filter((t) => t.duLieu['duongDan'] === '')).toHaveLength(1);
    }
  });
});
