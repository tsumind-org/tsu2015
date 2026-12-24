/** Bộ chọn Sáng / Tối / Hệ thống ở chân trang. `public/che-do.js` đặt lại lựa chọn trước khi trang vẽ. */
const TEN_LUU = 'tsu2015-che-do';

function luu(gia: string): void {
  try {
    if (gia === 'he-thong') localStorage.removeItem(TEN_LUU);
    else localStorage.setItem(TEN_LUU, gia);
  } catch {
    // Không lưu được thì lựa chọn chỉ có hiệu lực trong trang.
  }
}

export function ganCheDo(): void {
  const bo = document.querySelector<HTMLFieldSetElement>('[data-che-do-chon]');
  if (!bo) return;
  const goc = document.documentElement;
  const hien = goc.getAttribute('data-che-do') ?? 'he-thong';
  for (const o of bo.querySelectorAll<HTMLInputElement>('input')) {
    o.checked = o.value === hien;
    o.addEventListener('change', () => {
      if (o.value === 'he-thong') goc.removeAttribute('data-che-do');
      else goc.setAttribute('data-che-do', o.value);
      luu(o.value);
    });
  }
  bo.classList.add('co-js');
}
