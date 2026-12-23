/** Trang /guestbook/: đọc lời đã duyệt, nhận lời mới qua WebSocket, gửi lời kèm Turnstile. Chữ của khách chỉ qua textContent. */
import type { LoiLuuBut, TinTrucTiep } from '../chung/luu-but';
import { SU_KIEN_TIN } from './bo-dem';

interface Turnstile {
  render(o: HTMLElement, tuyChon: Record<string, unknown>): string;
  reset(id: string): void;
  getResponse(id: string): string | undefined;
}
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

interface TrangLoi {
  data: LoiLuuBut[];
  meta: { has_more: boolean; next_cursor: number | null };
}

const lay = <T extends HTMLElement>(chon: string): T => {
  const e = document.querySelector<T>(chon);
  if (!e) throw new Error(`Thiếu ${chon}`);
  return e;
};

/** `HH:mm DD/MM/YYYY` theo giờ Việt Nam. */
export function chuThoiDiem(luc: number): string {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(luc)
      .map((x) => [x.type, x.value]),
  );
  return `${p['hour']}:${p['minute']} ${p['day']}/${p['month']}/${p['year']}`;
}

const LOI_GUI: Record<string, string> = {
  html: 'Lời lưu bút chỉ nhận chữ thường, không nhận mã HTML.',
  'lien-ket': 'Lời lưu bút không nhận liên kết hay địa chỉ website.',
  'tho-tuc': 'Lời lưu bút có từ không phù hợp. Bạn sửa lại giúp nhé.',
  'qua-dai': 'Lời lưu bút quá dài, tối đa 500 ký tự.',
  'qua-nhieu-loi': 'Bạn đã gửi 3 lời trong một giờ. Hãy quay lại sau.',
  'qua-nhieu-yeu-cau': 'Bạn thao tác quá nhanh. Hãy thử lại sau một phút.',
  turnstile: 'Chưa xác minh được bạn là người thật. Hãy đợi ô kiểm tra xong rồi gửi lại.',
  'tam-dong': 'Sổ lưu bút đang tạm đóng, chưa nhận lời mới.',
};

export function chuLoi(ma: string, lyDo = ''): string {
  return LOI_GUI[lyDo] ?? LOI_GUI[ma] ?? 'Chưa gửi được. Hãy kiểm tra tên, lời nhắn rồi thử lại.';
}

export function ganSoLuuBut(): void {
  const ds = lay<HTMLOListElement>('[data-ds-loi]');
  const mau = lay<HTMLTemplateElement>('[data-mau-loi]');
  const trong = lay('[data-trong]');
  const them = lay<HTMLButtonElement>('[data-xem-them]');
  const co = lay<HTMLSelectElement>('[data-co-trang]');
  const trangThai = lay('[data-trang-thai]');
  let conTro: number | null = null;
  let luotTai = 0;

  const taoDong = (l: LoiLuuBut): HTMLElement => {
    const li = (mau.content.cloneNode(true) as DocumentFragment).firstElementChild as HTMLElement;
    li.dataset['id'] = String(l.id);
    li.querySelector('[data-ten]')!.textContent = l.name;
    li.querySelector('[data-loi]')!.textContent = l.message;
    const t = li.querySelector('time')!;
    t.dateTime = new Date(l.created_at).toISOString();
    t.textContent = chuThoiDiem(l.created_at);
    return li;
  };
  const tim = (id: number): Element | null => ds.querySelector(`[data-id="${id}"]`);
  const xetTrong = (): void => {
    trong.hidden = ds.childElementCount > 0;
  };

  const tai = async (tuDau: boolean): Promise<void> => {
    const luot = ++luotTai;
    const url = new URL('/api/guestbook', location.href);
    url.searchParams.set('page_size', co.value);
    if (!tuDau && conTro) url.searchParams.set('cursor', String(conTro));
    them.disabled = true;
    try {
      const tl = await fetch(url);
      if (!tl.ok) throw new Error(String(tl.status));
      const { data, meta } = (await tl.json()) as TrangLoi;
      if (luot !== luotTai) return;
      if (tuDau) ds.replaceChildren();
      for (const l of data) if (!tim(l.id)) ds.append(taoDong(l));
      conTro = meta.next_cursor;
      them.hidden = !meta.has_more;
      trangThai.textContent = data.length ? `Đang hiển thị ${ds.childElementCount} lời lưu bút` : '';
      trong.textContent = 'Chưa có lời lưu bút nào. Bạn viết lời đầu tiên nhé!';
      xetTrong();
    } catch {
      if (luot !== luotTai) return;
      trong.textContent = 'Chưa tải được sổ lưu bút. Kiểm tra kết nối mạng rồi tải lại trang.';
      xetTrong();
    } finally {
      them.disabled = false;
    }
  };
  them.addEventListener('click', () => void tai(false));
  co.addEventListener('change', () => void tai(true));
  document.addEventListener(SU_KIEN_TIN, (e) => {
    const tin = (e as CustomEvent<TinTrucTiep>).detail;
    if (tin.type === 'entry' && !tim(tin.entry.id)) {
      // Lời cũ vừa được duyệt có thể không phải lời mới nhất: chèn đúng thứ tự id giảm dần.
      const sau = Array.from(ds.children).find((d) => Number((d as HTMLElement).dataset['id']) < tin.entry.id);
      ds.insertBefore(taoDong(tin.entry), sau ?? null);
      xetTrong();
    } else if (tin.type === 'removed') {
      tim(tin.id)?.remove();
      xetTrong();
    }
  });
  void tai(true);
  ganBieuMau();
}

function ganBieuMau(): void {
  const bieu = lay<HTMLFormElement>('[data-bieu-luu-but]');
  const nut = lay<HTMLButtonElement>('[data-gui]');
  const oKiem = lay('[data-turnstile]');
  const bao = lay('[data-bao]');
  const conLai = lay('[data-con-lai]');
  const loi = bieu.elements.namedItem('message') as HTMLTextAreaElement;
  const ten = bieu.elements.namedItem('name') as HTMLInputElement;
  let idO: string | undefined;
  let daNap = false;

  const dem = (): void => {
    conLai.textContent = `Còn ${loi.maxLength - loi.value.length} ký tự`;
  };
  loi.addEventListener('input', dem);

  /** Chỉ gọi Turnstile (bên thứ ba) khi khách thật sự bắt đầu viết. */
  const nap = async (): Promise<void> => {
    if (daNap) return;
    daNap = true;
    const ch = await fetch('/api/config').then(
      (t) => (t.ok ? (t.json() as Promise<{ turnstile_site_key: string | null }>) : undefined),
      () => undefined,
    );
    if (!ch) {
      // Lỗi tạm thời (mạng, quá nhiều yêu cầu): cho thử lại ở lần chạm ô nhập kế tiếp.
      daNap = false;
      bao.textContent = 'Chưa kết nối được sổ lưu bút. Hãy thử lại sau một phút.';
      return;
    }
    if (!ch.turnstile_site_key) {
      bao.textContent = LOI_GUI['tam-dong']!;
      nut.disabled = true;
      return;
    }
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.addEventListener('load', () => {
      idO = window.turnstile?.render(oKiem, { sitekey: ch.turnstile_site_key, action: 'luu-but', language: 'vi', theme: 'light' });
    });
    s.addEventListener('error', () => {
      daNap = false;
      bao.textContent = 'Chưa tải được ô kiểm tra người thật. Kiểm tra kết nối mạng hoặc tiện ích chặn quảng cáo rồi thử lại.';
    });
    document.head.append(s);
  };
  bieu.addEventListener('focusin', () => void nap());

  bieu.addEventListener('submit', (e) => {
    e.preventDefault();
    const ma = idO === undefined ? undefined : window.turnstile?.getResponse(idO);
    if (!ma) {
      void nap();
      bao.textContent = LOI_GUI['turnstile']!;
      return;
    }
    nut.disabled = true;
    bao.textContent = 'Đang gửi...';
    void fetch('/api/guestbook', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: ten.value, message: loi.value, turnstile_token: ma }),
    })
      .then(async (tl) => {
        if (tl.ok) {
          bieu.reset();
          dem();
          bao.textContent = 'Đã nhận lời của bạn. Lời sẽ hiện sau khi được duyệt. Cảm ơn bạn!';
          return;
        }
        const l = (await tl.json().catch(() => ({}))) as { error?: string; reason?: string };
        bao.textContent = chuLoi(l.error ?? '', l.reason);
      })
      .catch(() => {
        bao.textContent = 'Mất kết nối. Lời của bạn chưa được gửi, hãy thử lại.';
      })
      .finally(() => {
        nut.disabled = false;
        // Mã Turnstile chỉ dùng được một lần.
        if (idO !== undefined) window.turnstile?.reset(idO);
      });
  });
}
