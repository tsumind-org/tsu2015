import { DurableObject } from 'cloudflare:workers';
import type { TinTrucTiep } from '../chung/tin';
import { nangCap } from './luoc-do';
import type { Env } from './moi-truong';

export const TOI_DA_MOI_IP = 12;
const TOI_DA_TONG = 5000;
const GOP_MS = 100;

/**
 * Một phòng cho cả website: giữ số lượt xem trong SQLite của chính nó, đếm người đang xem theo trang và báo cho các tab. Dùng
 * WebSocket Hibernation nên phòng ngủ khi không có tin.
 */
export class PhongTrucTiep extends DurableObject<Env> {
  private hen: ReturnType<typeof setTimeout> | undefined;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    nangCap(ctx.storage);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  private dangMo(the?: string): WebSocket[] {
    return this.ctx.getWebSockets(the).filter((w) => w.readyState === WebSocket.OPEN);
  }

  override async fetch(yeuCau: Request): Promise<Response> {
    const url = new URL(yeuCau.url);
    const bam = url.searchParams.get('bam') ?? '';
    const trang = url.searchParams.get('trang') ?? '/';
    if (this.dangMo(`ip:${bam}`).length >= TOI_DA_MOI_IP) return new Response(null, { status: 429 });
    if (this.dangMo().length >= TOI_DA_TONG) return new Response(null, { status: 503 });
    const [khach, chu] = Object.values(new WebSocketPair()) as [WebSocket, WebSocket];
    this.ctx.acceptWebSocket(chu, [`ip:${bam}`]);
    chu.serializeAttachment(trang);
    this.baoSoNguoi();
    return new Response(null, { status: 101, webSocket: khach });
  }

  /** Khách không có gì để gửi ngoài "ping" (đã tự đáp ở trên). */
  override webSocketMessage(ws: WebSocket): void {
    ws.close(1008, 'chi-nhan');
  }

  override webSocketClose(): void {
    this.baoSoNguoi();
  }

  override webSocketError(): void {
    this.baoSoNguoi();
  }

  /** Gộp các lượt vào/ra sát nhau thành một lần phát. */
  private baoSoNguoi(): void {
    this.hen ??= setTimeout(() => {
      this.hen = undefined;
      const ds = this.dangMo();
      const theoTrang = new Map<string, number>();
      for (const w of ds) {
        const t = w.deserializeAttachment() as string;
        theoTrang.set(t, (theoTrang.get(t) ?? 0) + 1);
      }
      for (const w of ds) {
        this.gui(w, { type: 'online', total: ds.length, page: theoTrang.get(w.deserializeAttachment() as string) ?? 0 });
      }
    }, GOP_MS);
  }

  private gui(w: WebSocket, tin: TinTrucTiep): void {
    try {
      w.send(JSON.stringify(tin));
    } catch {
      // kết nối vừa đứt: webSocketClose sẽ báo lại số người
    }
  }

  thongKe(homNay: string): { total: number; today: number; online: number } {
    const dem = this.ctx.storage.sql
      .exec<{ total: number; today: number }>(
        'SELECT coalesce(sum(so), 0) AS total, coalesce(sum(CASE WHEN ngay = ? THEN so END), 0) AS today FROM luot_xem',
        homNay,
      )
      .one();
    return { ...dem, online: this.dangMo().length };
  }

  demLuot(ngay: string, trang: string): void {
    this.ctx.storage.sql.exec(
      'INSERT INTO luot_xem (ngay, trang, so) VALUES (?, ?, 1) ON CONFLICT (ngay, trang) DO UPDATE SET so = so + 1',
      ngay,
      trang,
    );
  }

  /** Lượt dọn đã hẹn từ thời sổ lưu bút còn nhận lời: xoá mã băm IP còn sót rồi thôi, không hẹn lại (ADR-0007). */
  override alarm(): void {
    this.ctx.storage.sql.exec('DELETE FROM gioi_han');
  }
}
