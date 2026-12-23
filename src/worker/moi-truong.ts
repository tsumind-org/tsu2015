import type { PhongTrucTiep } from './phong-truc-tiep';

export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  KHO_ANH: R2Bucket;
  PHONG: DurableObjectNamespace<PhongTrucTiep>;
  GIOI_HAN_API: RateLimit;
  /** Tên miền Turnstile phải trả về; để trống chỉ ở máy phát triển (bộ thử của Cloudflare trả tên miền giả). */
  TURNSTILE_HOST?: string;
  /** Công khai. Chưa đặt thì sổ lưu bút chỉ đọc. */
  TURNSTILE_SITE_KEY?: string;
  /** Bí mật (wrangler secret put). */
  TURNSTILE_SECRET?: string;
  /** Bí mật (wrangler secret put), từ 32 ký tự ngẫu nhiên. */
  BI_MAT_BAM?: string;
}
