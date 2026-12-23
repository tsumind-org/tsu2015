import { DurableObject } from 'cloudflare:workers';
import type { LoiLuuBut, TinTrucTiep } from '../chung/luu-but';
import { NGAY_MS } from './bam-ip';
import type { CauLenh, Dong } from './kho';
import { nangCap } from './luoc-do';
import type { Env } from './moi-truong';

export const TOI_DA_MOI_IP = 12;
const TOI_DA_TONG = 5000;
const GOP_MS = 100;
/** Lời đã ẩn được xoá hẳn sau 30 ngày (nêu ở /privacy/). */
export const GIU_LOI_AN_MS = 30 * NGAY_MS;

/**
 * Một phòng cho cả website: giữ dữ liệu trong SQLite của chính nó (gọi qua kho.ts), đếm người đang xem theo trang và phát tin. WebSocket Hibernation nên phòng ngủ khi không có
 * tin. Alarm thay cron để dọn dữ liệu hết hạn (tài khoản đã dùng hết số cron miễn phí).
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

  /** Chạy các lệnh trong một giao dịch. Chỉ Worker có binding PHONG gọi được. */
  chayLenh(ds: CauLenh[]): Dong[][] {
    return this.ctx.storage.transactionSync(() => ds.map(({ sql, ts }) => this.ctx.storage.sql.exec<Dong>(sql, ...ts).toArray()));
  }

  dem(): number {
    return this.dangMo().length;
  }

  phatLoi(entry: LoiLuuBut): void {
    for (const w of this.dangMo()) this.gui(w, { type: 'entry', entry });
  }

  goLoi(id: number): void {
    for (const w of this.dangMo()) this.gui(w, { type: 'removed', id });
  }

  /** Bảo đảm có một lượt dọn trong vòng 24 giờ tới. */
  async henDon(): Promise<void> {
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now() + NGAY_MS);
  }

  override async alarm(): Promise<void> {
    const nay = Date.now();
    const { sql } = this.ctx.storage;
    sql.exec('DELETE FROM gioi_han WHERE tao_luc < ?', nay - NGAY_MS);
    sql.exec("DELETE FROM luu_but WHERE trang_thai = 'an' AND doi_luc < ?", nay - GIU_LOI_AN_MS);
    const con = sql
      .exec<{ so: number }>("SELECT (SELECT count(*) FROM gioi_han) + (SELECT count(*) FROM luu_but WHERE trang_thai = 'an') AS so")
      .one().so;
    if (con) await this.ctx.storage.setAlarm(nay + NGAY_MS / 24);
  }
}
