/** Điểm vào JavaScript của mọi trang: nút Tắt hiệu ứng, ô sao nổi và nạp hiệu ứng khi trang có dùng. */
import { ganBoDem } from '../truc-tiep/bo-dem';
import { dangKyNgoaiTuyen } from '../truc-tiep/ngoai-tuyen';
import { ganThongBao } from '../truc-tiep/thong-bao';
import { dangTat, datTat, docTat } from './nen';

const BO: Record<string, () => Promise<{ gan(el: never): void }>> = {
  'sao-roi': () => import('./sao-roi'),
  'hoa-roi': () => import('./hoa-roi'),
  'dong-ho': () => import('./dong-ho'),
  'trinh-chieu': () => import('./trinh-chieu'),
};

datTat(docTat());
ganBoDem();
ganThongBao();
dangKyNgoaiTuyen();

// Phím / đưa con trỏ vào ô tìm, trừ khi đang gõ ở ô khác.
document.addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
  if ((e.target as Element | null)?.closest('input, textarea, select, [contenteditable]')) return;
  const o = document.querySelector<HTMLInputElement>('[data-o-tim]');
  if (!o) return;
  e.preventDefault();
  o.focus();
});

const nut = document.querySelector<HTMLButtonElement>('[data-nut-hieu-ung]');
if (nut) {
  const ve = (): void => nut.setAttribute('aria-pressed', String(dangTat()));
  ve();
  nut.hidden = false;
  nut.addEventListener('click', () => {
    datTat(!dangTat());
    ve();
  });
}

/** Ô sao nổi góc phải dưới (Sao1.swf): nút ẩn/mở như bản 2015. */
const oNoi = document.querySelector<HTMLElement>('[data-o-noi]');
const nutAn = oNoi?.querySelector<HTMLButtonElement>('button');
nutAn?.addEventListener('click', () => {
  const an = oNoi!.classList.toggle('dang-an');
  nutAn.setAttribute('aria-expanded', String(!an));
  nutAn.textContent = an ? 'Mở' : 'Ẩn';
});

for (const el of document.querySelectorAll<HTMLElement>('[data-hieu-ung]')) {
  const nap = BO[el.dataset['hieuUng'] ?? ''];
  if (!nap) continue;
  // Chỉ tải mã khi phần tử sắp vào màn hình.
  const mat = new IntersectionObserver(
    (ds) => {
      if (!ds.some((d) => d.isIntersecting)) return;
      mat.disconnect();
      void nap().then((m) => m.gan(el as never));
    },
    { rootMargin: '200px' },
  );
  mat.observe(el);
}
