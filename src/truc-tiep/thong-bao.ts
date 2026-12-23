import { dungVanBan } from './dung-van-ban';

/** Khối "Thông báo" ở trang cổng: chỉ hiện khi quản trị đã công bố ít nhất một thông báo. */
export function ganThongBao(): void {
  const o = document.querySelector<HTMLElement>('[data-thong-bao]');
  if (!o) return;
  void fetch('/api/notices')
    .then((t) => (t.ok ? (t.json() as Promise<{ data: { title: string; body: string }[] }>) : { data: [] }))
    .then(({ data }) => {
      if (data.length === 0) return;
      for (const b of data) {
        const muc = document.createElement('article');
        const h = document.createElement('h3');
        h.textContent = b.title;
        muc.append(h, dungVanBan(b.body));
        o.append(muc);
      }
      o.hidden = false;
    })
    .catch(() => {
      // Không tải được thì khối vẫn ẩn.
    });
}
