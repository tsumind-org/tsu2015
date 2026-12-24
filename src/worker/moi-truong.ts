import type { PhongTrucTiep } from './phong-truc-tiep';

export interface Env {
  ASSETS: Fetcher;
  PHONG: DurableObjectNamespace<PhongTrucTiep>;
  GIOI_HAN_API: RateLimit;
  /** Bí mật (wrangler secret put), từ 32 ký tự ngẫu nhiên. */
  BI_MAT_BAM?: string;
}
