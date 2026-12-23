/**
 * Định danh tạm của người gửi để giới hạn tần suất: HMAC(IP) với bí mật dẫn xuất riêng cho từng ngày (UTC). Hết ngày thì
 * không ai, kể cả người giữ bí mật gốc, nối được hai ngày với nhau từ dữ liệu đã lưu. IP thô không bao giờ được ghi.
 */
const ma = new TextEncoder();
export const NGAY_MS = 86_400_000;

async function hmac(biMat: BufferSource, chu: string): Promise<ArrayBuffer> {
  const k = await crypto.subtle.importKey('raw', biMat, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return crypto.subtle.sign('HMAC', k, ma.encode(chu));
}

export async function bamIp(biMat: string, ip: string, luc: number): Promise<string> {
  const ngay = new Date(luc).toISOString().slice(0, 10);
  const bam = new Uint8Array(await hmac(await hmac(ma.encode(biMat), ngay), ip));
  return Array.from(bam, (b) => b.toString(16).padStart(2, '0')).join('');
}
