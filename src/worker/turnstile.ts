import { z } from 'zod';
import type { Env } from './moi-truong';

export const HANH_DONG = 'luu-but';
const phanHoi = z.object({ success: z.boolean(), hostname: z.string().optional(), action: z.string().optional() });

/** Xác minh Turnstile phía máy chủ. Lỗi mạng hay phản hồi lạ đều tính là không đạt. */
export async function kiemTurnstile(env: Env, ma: string): Promise<boolean> {
  if (!env.TURNSTILE_SECRET) return false;
  try {
    const tl = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: ma }),
      signal: AbortSignal.timeout(5000),
    });
    const kq = phanHoi.safeParse(await tl.json());
    if (!kq.success || !kq.data.success) return false;
    return !env.TURNSTILE_HOST || (kq.data.hostname === env.TURNSTILE_HOST && kq.data.action === HANH_DONG);
  } catch {
    return false;
  }
}
