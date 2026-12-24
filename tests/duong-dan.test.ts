import { describe, expect, it } from 'vitest';
import {
  coTieuDeCap1,
  danhSachChuyenHuong,
  duongDanGoc,
  duongDanTrang,
  noiDungRedirects,
  giuCum,
} from '../src/lib/duong-dan.ts';
import { docTrang } from '../scripts/kiem-noi-dung.ts';

describe('duongDanTrang', () => {
  it('trang chủ site và trang con', () => {
    expect(duongDanTrang('nui-cam', '')).toBe('/nui-cam/');
    expect(duongDanTrang('20-11', 'loi-tri-an')).toBe('/20-11/loi-tri-an/');
  });
  it('đường dẫn gốc luôn bắt đầu bằng một dấu /', () => {
    expect(duongDanGoc('Su-KTlan2/TrangChu.html')).toBe('/Su-KTlan2/TrangChu.html');
    expect(duongDanGoc('/TrangChu.html')).toBe('/TrangChu.html');
  });
});

describe('danhSachChuyenHuong', () => {
  const trang = docTrang().map((t) => ({
    site: String(t.duLieu['site']),
    duongDan: String(t.duLieu['duongDan'] ?? ''),
    tepGoc: String(t.duLieu['tepGoc']),
  }));
  const ds = danhSachChuyenHuong(trang);

  it('mỗi trang gốc có chuyển hướng 301 (kèm bản chữ thường)', () => {
    expect(ds).toContainEqual({ tu: '/TrangChu.html', den: '/nui-cam/' });
    expect(ds).toContainEqual({ tu: '/trangchu.html', den: '/nui-cam/' });
    expect(ds).toContainEqual({ tu: '/THK5/index/TimHieuDanhThang.html', den: '/thk5/danh-thang/' });
    expect(ds).toContainEqual({ tu: '/Su-KTlan2/DangKy.html', den: '/20-11/dang-ky/' });
    expect(new Set(ds.map((m) => m.tu)).size).toBe(ds.length);
    expect(ds.length).toBe(26);
  });

  it('báo lỗi khi hai trang trùng tệp gốc nhưng khác đích', () => {
    expect(() =>
      danhSachChuyenHuong([
        { site: 'a', duongDan: '', tepGoc: 'X.html' },
        { site: 'b', duongDan: '', tepGoc: 'X.html' },
      ]),
    ).toThrow(/trùng/);
  });

  it('định dạng _redirects đúng 3 cột, có dòng chú thích', () => {
    const noiDung = noiDungRedirects(ds);
    const dong = noiDung.trim().split('\n');
    expect(dong[0]).toMatch(/^# /);
    for (const d of dong.slice(1)) expect(d).toMatch(/^\/\S+ \/[a-z0-9/-]+\/ 301$/);
  });
});

describe('coTieuDeCap1', () => {
  it('nhận biết tiêu đề cấp 1', () => {
    expect(coTieuDeCap1('# KHU DU LỊCH\n')).toBe(true);
    expect(coTieuDeCap1('## Lịch sử\n')).toBe(false);
    expect(coTieuDeCap1('```\n# không phải\n```\n')).toBe(false);
  });
});

describe('route của 13 trang gốc', () => {
  it('danh sách route E2E khớp đúng content collection (không thiếu trang nào khi kiểm axe/cuộn ngang)', async () => {
    const { TRANG_GOC } = await import('./e2e/tuyen.ts');
    const tuContent = docTrang()
      .map((t) => duongDanTrang(String(t.duLieu['site']), String(t.duLieu['duongDan'] ?? '')))
      .sort();
    expect([...TRANG_GOC].sort()).toEqual(tuContent);
    expect(tuContent).toHaveLength(13);
  });
});

describe('giuCum', () => {
  it('chỉ thay dấu cách bên trong cụm', () => {
    expect(giuCum('Khu du lịch Cáp treo Núi Cấm')).toBe('Khu\u00a0du\u00a0lịch Cáp\u00a0treo Núi\u00a0Cấm');
    expect(giuCum('Tin tức')).toBe('Tin tức');
  });
});
