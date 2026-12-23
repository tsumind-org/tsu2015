import { chayKhiThay } from './nen';

/** data.xml 2015: trễ cố định 2 giây + 0,5 giây cho mỗi từ của chú thích. */
const TRE_CO_DINH = 2;
const TRE_MOI_TU = 0.5;

export function thoiGianXem(chuThich: string): number {
  return TRE_CO_DINH + TRE_MOI_TU * chuThich.trim().split(/\s+/).filter(Boolean).length;
}

/** Banner trình chiếu: ảnh mờ dần, nút số chọn ảnh, tự chạy, nút Dừng (WCAG 2.2.2). Không có JS thì hiện ảnh đầu. */
export function gan(khung: HTMLElement): void {
  const canh = Array.from(khung.querySelectorAll<HTMLElement>('[data-canh]'));
  const nut = Array.from(khung.querySelectorAll<HTMLButtonElement>('[data-so-canh]'));
  const dung = khung.querySelector<HTMLButtonElement>('[data-dung]');
  const thanh = khung.querySelector<HTMLProgressElement>('progress');
  let hien = 0;
  let daXem = 0;
  let tuDung = false;

  const chon = (i: number): void => {
    hien = i;
    daXem = 0;
    canh.forEach((c, k) => {
      c.classList.toggle('dang-hien', k === i);
      c.toggleAttribute('inert', k !== i);
    });
    nut.forEach((n, k) => n.setAttribute('aria-pressed', String(k === i)));
  };
  nut.forEach((n, i) => n.addEventListener('click', () => chon(i)));
  dung?.addEventListener('click', () => {
    tuDung = !tuDung;
    dung.setAttribute('aria-pressed', String(tuDung));
  });
  chon(0);
  khung.classList.add('co-js');

  chayKhiThay(khung, {
    khung(dt) {
      if (tuDung || khung.matches(':hover') || khung.contains(document.activeElement)) return;
      daXem += dt;
      const can = thoiGianXem(canh[hien]?.textContent ?? '');
      if (thanh) thanh.value = Math.min(daXem / can, 1);
      if (daXem >= can) chon((hien + 1) % canh.length);
    },
    tinh() {
      if (thanh) thanh.value = 0;
    },
  });
}
