/** Quy tắc nội dung sổ lưu bút, dùng chung cho máy chủ và giao diện. Máy chủ luôn là nơi quyết định. */
import { z } from 'zod';

export const TEN_TOI_DA = 40;
export const LOI_TOI_DA = 500;

/** Ký tự điều khiển, vô hình và đảo chiều: dùng để giấu chữ hoặc làm rối giao diện. Xuống dòng được giữ. */
const VO_HINH = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u00AD\u200B-\u200F\u2028-\u202E\u2060-\u206F\uFEFF]/g;
const HTML = /<\s*[a-z!/?]/i;
const LIEN_KET =
  /(?:https?|ftp):|www\.|\b[a-z0-9-]+\.(?:com|net|org|vn|info|io|xyz|top|club|site|online|shop|store|link|me|cc|ru|cn|biz|app|dev|gg|ly)\b/i;
/** So nguyên từ, có dấu: bỏ dấu sẽ bắt nhầm từ thường ("các", "lớn"). */
const THO_TUC = new Set(['địt', 'đụ', 'đéo', 'lồn', 'cặc', 'buồi', 'đĩ', 'đmm', 'đkm', 'dkm', 'vcl', 'vkl', 'clgt', 'fuck', 'shit', 'bitch']);

export function chuanHoa(chu: string): string {
  return chu
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(VO_HINH, '')
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export type LoiNoiDung = 'html' | 'lien-ket' | 'tho-tuc';

export function kiemNoiDung(chu: string): LoiNoiDung | undefined {
  if (HTML.test(chu)) return 'html';
  if (LIEN_KET.test(chu)) return 'lien-ket';
  if (chu.toLowerCase().split(/[^\p{L}\p{N}]+/u).some((t) => THO_TUC.has(t))) return 'tho-tuc';
  return undefined;
}

const o = (toiDa: number) =>
  z
    .string()
    .max(toiDa * 4)
    .transform(chuanHoa)
    .pipe(z.string().min(1).max(toiDa))
    .superRefine((chu, ngu) => {
      const loi = kiemNoiDung(chu);
      if (loi) ngu.addIssue({ code: 'custom', message: loi });
    });

export const mauGui = z.strictObject({
  name: o(TEN_TOI_DA).refine((t) => !t.includes('\n'), 'xuong-dong'),
  message: o(LOI_TOI_DA),
  turnstile_token: z.string().min(1).max(2048),
});

export interface LoiLuuBut {
  id: number;
  name: string;
  message: string;
  created_at: number;
}

export type TinTrucTiep =
  | { type: 'online'; total: number; page: number }
  | { type: 'entry'; entry: LoiLuuBut }
  | { type: 'removed'; id: number };

export const MOC_TRANG = [10, 20, 50, 100, 200] as const;

/** Quy về mốc hợp lệ gần nhất không lớn hơn (DATA_TABLE.md mục 8.1). */
export function mocTrang(giaTri: string | undefined): number {
  const n = Number(giaTri);
  return MOC_TRANG.findLast((m) => m <= n) ?? 10;
}
