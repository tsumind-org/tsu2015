import type { PhongTrucTiep } from '../../worker/phong-truc-tiep';

export interface EnvQuanTri {
  ASSETS: Fetcher;
  DB: D1Database;
  KHO_ANH: R2Bucket;
  PHONG: DurableObjectNamespace<PhongTrucTiep>;
  GIOI_HAN: RateLimit;
  /** Trần riêng cho trang từ 100 bản ghi (DATA_TABLE.md mục 8.4). */
  GIOI_HAN_LON: RateLimit;
  /** Miền nhóm Zero Trust, dạng `ten.cloudflareaccess.com`. */
  ACCESS_NHOM?: string;
  /** AUD của ứng dụng Access phủ cả tên miền. */
  ACCESS_AUD?: string;
  /** AUD của ứng dụng Access thứ hai, phủ `/api/sensitive/`, phiên 15 phút. */
  ACCESS_AUD_NHAY?: string;
  /** Bí mật (wrangler secret put): danh sách email được phép, cách nhau bằng dấu phẩy. */
  EMAIL_QUAN_TRI?: string;
}
