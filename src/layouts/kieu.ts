import type { AnhKhung, AnhMo, MucMenu, Site, Trang } from '../lib/du-lieu';

/** Props chung route `[site]/[...duongDan]` truyền cho layout từng site. */
export interface PropsSite {
  trang: Trang;
  site: Site;
  menu: MucMenu[];
  hienTai: string;
  /** Ảnh khung của trang (không gồm ảnh đã chèn trong thân bài). */
  anh: AnhKhung[];
  banner: AnhKhung[];
  ghiCong: AnhMo[];
  chuChay?: string | undefined;
  coH1: boolean;
}
