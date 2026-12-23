/** Trang /search/: tải chỉ mục một lần rồi lọc ngay khi gõ. Địa chỉ giữ `?q=` để chia sẻ và lùi trang. */
import { tim, type KetQuaTim, type MucTim } from '../chung/tim-kiem';

function taoTrich({ trich, to }: KetQuaTim): DocumentFragment {
  const ra = document.createDocumentFragment();
  let o = 0;
  for (const [a, b] of to) {
    const m = document.createElement('mark');
    m.textContent = trich.slice(a, b);
    ra.append(trich.slice(o, a), m);
    o = b;
  }
  ra.append(trich.slice(o));
  return ra;
}

export function ganTim(): void {
  const o = document.querySelector<HTMLInputElement>('[data-tim]');
  const ds = document.querySelector<HTMLOListElement>('[data-ket-qua]');
  const bao = document.querySelector<HTMLElement>('[data-tim-bao]');
  if (!o || !ds || !bao) return;
  let chiMuc: Promise<MucTim[]> | undefined;
  const nap = (): Promise<MucTim[]> =>
    (chiMuc ??= fetch('/search-index.json').then((t) => {
      if (!t.ok) throw new Error(String(t.status));
      return t.json() as Promise<MucTim[]>;
    }));

  const ve = async (): Promise<void> => {
    const q = o.value.trim();
    const u = new URL(location.href);
    if (q) u.searchParams.set('q', q);
    else u.searchParams.delete('q');
    history.replaceState(null, '', u);
    if (!q) {
      ds.replaceChildren();
      bao.textContent = 'Gõ có dấu hay không dấu đều được.';
      return;
    }
    let muc: MucTim[];
    try {
      muc = await nap();
    } catch {
      chiMuc = undefined;
      bao.textContent = 'Chưa tải được dữ liệu tìm kiếm. Kiểm tra kết nối mạng rồi gõ lại.';
      return;
    }
    if (q !== o.value.trim()) return;
    const kq = tim(muc, q);
    ds.replaceChildren(
      ...kq.map((k) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = k.muc.u;
        a.textContent = k.muc.t;
        const p = document.createElement('p');
        p.append(taoTrich(k));
        li.append(a, p);
        return li;
      }),
    );
    bao.textContent = kq.length ? `Có ${kq.length} trang khớp.` : `Không có trang nào khớp "${q}". Thử ít từ hơn.`;
  };

  o.value = new URL(location.href).searchParams.get('q') ?? '';
  o.addEventListener('input', () => void ve());
  o.addEventListener('focus', () => void nap().catch(() => (chiMuc = undefined)), { once: true });
  o.form?.addEventListener('submit', (e) => {
    e.preventDefault();
    void ve();
  });
  void ve();
}
