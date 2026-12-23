import type { TinTrucTiep } from '../chung/luu-but';

const CHO_DAU_MS = 1000;
const CHO_TOI_DA_MS = 60_000;
const AN_LAU_MS = 5 * 60_000;
const NHIP_MS = 50_000;

/** Thời gian chờ trước lần nối lại thứ `lan` (từ 0): nhân đôi, có ngẫu nhiên để các tab không dồn về cùng lúc. */
export function choNoiLai(lan: number, ngau: () => number = Math.random): number {
  return Math.min(CHO_DAU_MS * 2 ** lan, CHO_TOI_DA_MS) * (0.5 + ngau() / 2);
}

/** Giữ một WebSocket tới `/api/live`: tự nối lại, ngắt khi tab ẩn quá 5 phút, nối lại khi tab được mở. */
export function noiTrucTiep(nhan: (tin: TinTrucTiep) => void): void {
  let ws: WebSocket | undefined;
  let lan = 0;
  let daDem = false;
  let hen: ReturnType<typeof setTimeout> | undefined;
  let henAn: ReturnType<typeof setTimeout> | undefined;

  const mo = (): void => {
    clearTimeout(hen);
    if (ws || !navigator.onLine) return;
    const url = new URL('/api/live', location.href);
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    url.searchParams.set('page', location.pathname);
    if (!daDem) url.searchParams.set('count', '1');
    const k = new WebSocket(url);
    ws = k;
    const nhip = setInterval(() => {
      if (k.readyState === WebSocket.OPEN) k.send('ping');
    }, NHIP_MS);
    k.addEventListener('open', () => {
      lan = 0;
      daDem = true;
    });
    k.addEventListener('message', (e) => {
      if (e.data !== 'pong') nhan(JSON.parse(String(e.data)) as TinTrucTiep);
    });
    k.addEventListener('close', () => {
      clearInterval(nhip);
      if (ws !== k) return;
      ws = undefined;
      if (!document.hidden) hen = setTimeout(mo, choNoiLai(lan++));
    });
  };
  const dong = (): void => {
    const k = ws;
    ws = undefined;
    clearTimeout(hen);
    k?.close();
  };

  document.addEventListener('visibilitychange', () => {
    clearTimeout(henAn);
    if (document.hidden) henAn = setTimeout(dong, AN_LAU_MS);
    else mo();
  });
  // Đóng khi rời trang để trình duyệt giữ được trang trong bộ đệm lùi/tới; mở lại khi quay về.
  addEventListener('pagehide', dong);
  addEventListener('pageshow', (e) => {
    if (e.persisted) mo();
  });
  addEventListener('online', mo);
  mo();
}
