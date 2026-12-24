/** Điểm vào JavaScript của mọi trang: chế độ Sáng/Tối, nút Tắt hiệu ứng, phím tắt tìm và nạp hiệu ứng khi trang có dùng. */
import { ganCheDo } from '../giao-dien/che-do';
import { ganBoDem } from '../truc-tiep/bo-dem';
import { dangKyNgoaiTuyen } from '../truc-tiep/ngoai-tuyen';
import { dangTat, datTat, docTat } from './nen';

const BO: Record<string, () => Promise<{ gan(el: never): void }>> = {
  'sao-roi': () => import('./sao-roi'),
  'hoa-roi': () => import('./hoa-roi'),
  'dong-ho': () => import('./dong-ho'),
  'trinh-chieu': () => import('./trinh-chieu'),
};

datTat(docTat());
ganCheDo();
ganBoDem();
dangKyNgoaiTuyen();

// Phím / đưa con trỏ vào ô tìm, trừ khi đang gõ ở ô khác.
document.addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
  if ((e.target as Element | null)?.closest('input, textarea, select, [contenteditable]')) return;
  const o = document.querySelector<HTMLInputElement>('[data-o-tim]');
  if (!o) return;
  e.preventDefault();
  // Màn hẹp: ô tìm nằm trong menu đang đóng.
  if (o.offsetParent === null) o.closest<HTMLElement>('[popover]')?.showPopover();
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
