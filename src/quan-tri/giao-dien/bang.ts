/** Bảng bản ghi theo DATA_TABLE.md: bộ chọn góc dưới trái, tóm tắt giữa, phân trang phải, trạng thái nằm trên URL. */
import { MOC_TRANG, mocTrang } from '../../chung/moc-trang';

export interface Meta {
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export type O = string | Node;
export interface Cot<D> {
  ten: string;
  lop?: string;
  o(d: D): O | O[];
}

export const so = (n: number): string => n.toLocaleString('vi-VN');

export function tao<K extends keyof HTMLElementTagNameMap>(the: K, thuocTinh: Record<string, string> = {}, ...con: O[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(the);
  for (const [k, v] of Object.entries(thuocTinh)) e.setAttribute(k, v);
  e.append(...con);
  return e;
}

/** Các ô phân trang, tối đa 7; 0 là dấu "...". */
export function oTrang(trang: number, tong: number): number[] {
  if (tong <= 7) return Array.from({ length: tong }, (_, i) => i + 1);
  if (trang <= 4) return [1, 2, 3, 4, 5, 0, tong];
  if (trang >= tong - 3) return [1, 0, tong - 4, tong - 3, tong - 2, tong - 1, tong];
  return [1, 0, trang - 1, trang, trang + 1, 0, tong];
}

export function tomTat({ total, page, page_size, total_pages }: Meta): string {
  if (total === 0) return '';
  if (total_pages === 1) return `${so(total)} mục`;
  const dau = (page - 1) * page_size + 1;
  return `${so(dau)}-${so(Math.min(dau + page_size - 1, total))} / ${so(total)}`;
}

/** Trang mới khi đổi mốc: giữ bản ghi đầu tiên đang nhìn thấy. */
export const trangSauDoiMoc = (trang: number, mocCu: number, mocMoi: number): number => Math.floor(((trang - 1) * mocCu) / mocMoi) + 1;

const doiUrl = (p: Record<string, string>): void => {
  const u = new URL(location.href);
  for (const [k, v] of Object.entries(p)) u.searchParams.set(k, v);
  history.replaceState(null, '', u);
};

function docMoc(ma: string): number {
  const url = new URL(location.href).searchParams.get('page_size');
  if (url) return mocTrang(url);
  try {
    return mocTrang(localStorage.getItem(`tsumind.pagesize.${ma}`) ?? undefined);
  } catch {
    return 10;
  }
}

export interface TuyChon<D> {
  ma: string;
  nhan: string;
  cot: Cot<D>[];
  trong: string;
  tai(thamSo: URLSearchParams): Promise<{ data: D[]; meta: Meta }>;
}

export function taoBang<D>(t: TuyChon<D>): { goc: HTMLElement; tai(veTrangDau?: boolean): Promise<void> } {
  let moc = docMoc(t.ma);
  let trang = Math.max(1, Math.floor(Number(new URL(location.href).searchParams.get('page'))) || 1);
  let luot = 0;

  const than = tao('tbody');
  const cuon = tao(
    'div',
    { class: 'cuon', tabindex: '0', role: 'region', 'aria-label': t.nhan },
    tao('table', {}, tao('thead', {}, tao('tr', {}, ...t.cot.map((c) => tao('th', { scope: 'col' }, c.ten)))), than),
  );
  const trong = tao('p', { class: 'trong' }, 'Đang tải...');
  const chon = tao('select', { 'aria-label': 'Số bản ghi mỗi trang' }, ...MOC_TRANG.map((m) => tao('option', { value: String(m) }, String(m))));
  chon.value = String(moc);
  const tom = tao('span');
  const nav = tao('nav', { 'aria-label': 'Phân trang' });
  const goc = tao('div', { class: 'khung' }, cuon, trong, tao('div', { class: 'chan' }, tao('span', {}, chon, ' / trang'), tom, nav));

  const den = (p: number): void => {
    trang = p;
    void tai();
  };
  const vePhanTrang = (m: Meta): void => {
    const nut = (chu: string, nhan: string, p: number, tat: boolean): HTMLButtonElement => {
      const b = tao('button', { type: 'button', class: 'o-trang', 'aria-label': nhan }, chu);
      b.disabled = tat;
      b.addEventListener('click', () => den(p));
      return b;
    };
    nav.replaceChildren(
      nut('<', 'Trang trước', m.page - 1, m.page <= 1),
      ...oTrang(m.page, m.total_pages).map((p) => {
        if (p === 0) return tao('span', { class: 'o-so' }, '...');
        const b = nut(so(p), `Trang ${p}`, p, false);
        b.classList.add('o-so');
        if (p === m.page) b.setAttribute('aria-current', 'page');
        return b;
      }),
      nut('>', 'Trang sau', m.page + 1, m.page >= m.total_pages),
    );
  };

  async function tai(veTrangDau = false): Promise<void> {
    if (veTrangDau) trang = 1;
    const l = ++luot;
    const coTieuDiem = document.activeElement === chon;
    chon.disabled = true;
    cuon.classList.add('dang-tai');
    try {
      const { data, meta } = await t.tai(new URLSearchParams({ page: String(trang), page_size: String(moc) }));
      if (l !== luot) return;
      // Xoá hết dòng của trang cuối: lùi về trang cuối còn dữ liệu.
      if (data.length === 0 && meta.total > 0 && trang > meta.total_pages) return den(meta.total_pages);
      than.replaceChildren(
        ...data.map((d) =>
          tao('tr', {}, ...t.cot.map((c) => tao('td', c.lop ? { class: c.lop } : {}, ...[c.o(d)].flat()))),
        ),
      );
      doiUrl({ page: String(meta.page), page_size: String(meta.page_size) });
      trong.textContent = t.trong;
      trong.hidden = data.length > 0;
      cuon.hidden = data.length === 0;
      tom.textContent = tomTat(meta);
      vePhanTrang(meta);
      chon.disabled = meta.total === 0;
      if (coTieuDiem) chon.focus();
    } catch (e) {
      if (l !== luot) return;
      cuon.hidden = than.childElementCount === 0;
      trong.hidden = false;
      const lai = tao('button', { type: 'button' }, 'Tải lại');
      lai.addEventListener('click', () => void tai());
      trong.replaceChildren(e instanceof Error ? e.message : 'Chưa tải được dữ liệu.', ' ', lai);
      chon.disabled = false;
    } finally {
      if (l === luot) cuon.classList.remove('dang-tai');
    }
  }

  chon.addEventListener('change', () => {
    const moi = mocTrang(chon.value);
    trang = trangSauDoiMoc(trang, moc, moi);
    moc = moi;
    try {
      localStorage.setItem(`tsumind.pagesize.${t.ma}`, String(moc));
    } catch {
      // Trình duyệt chặn lưu: chỉ mất phần ghi nhớ.
    }
    void tai();
  });
  tom.setAttribute('aria-live', 'polite');
  return { goc, tai };
}
