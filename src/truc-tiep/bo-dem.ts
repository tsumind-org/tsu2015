/** Bộ đếm truy cập kiểu 2015 ở chân mọi trang. */
import { noiTrucTiep } from './ket-noi';

const so = (n: number): string => String(n).padStart(6, '0');

export function ganBoDem(): void {
  const o = document.querySelector<HTMLElement>('[data-bo-dem]');
  if (!o) return;
  const dat = (ten: string, chu: string): void => {
    const e = o.querySelector(`[data-${ten}]`);
    if (e) e.textContent = chu;
  };
  void fetch('/api/stats')
    .then((t) => (t.ok ? (t.json() as Promise<{ total: number; online: number }>) : Promise.reject(new Error(String(t.status)))))
    .then((d) => {
      dat('tong', so(d.total));
      dat('online', String(Math.max(d.online, 1)));
      o.classList.add('co-so');
    })
    .catch(() => {
      // Ngoại tuyến hoặc máy chủ bận: bộ đếm giữ trạng thái ẩn, trang vẫn đọc được bình thường.
    });
  noiTrucTiep((tin) => {
    dat('online', String(tin.total));
    o.classList.add('co-so');
  });
}
