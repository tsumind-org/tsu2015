/** Nền chung của mọi hiệu ứng: khi nào được chạy, vòng lặp khung hình, khung vẽ theo mật độ điểm ảnh. */

const TEN_LUU = 'tsu2015-hieu-ung';
const SU_KIEN = 'tsu2015:hieu-ung';

/** Bộ nhớ trình duyệt có thể bị chặn (chế độ riêng tư): khi đó lựa chọn chỉ có hiệu lực trong trang. */
export function docTat(): boolean {
  try {
    return localStorage.getItem(TEN_LUU) === 'tat';
  } catch {
    return false;
  }
}

export function datTat(tat: boolean): void {
  try {
    if (tat) localStorage.setItem(TEN_LUU, 'tat');
    else localStorage.removeItem(TEN_LUU);
  } catch {
    // không lưu được thì thôi
  }
  document.documentElement.toggleAttribute('data-tat-hieu-ung', tat);
  document.dispatchEvent(new Event(SU_KIEN));
}

export function dangTat(): boolean {
  return document.documentElement.hasAttribute('data-tat-hieu-ung');
}

const itChuyenDong = matchMedia('(prefers-reduced-motion: reduce)');

export function duocChay(): boolean {
  return !itChuyenDong.matches && !dangTat();
}

export interface VongLap {
  /** `dt` tính bằng giây, chặn trên 0,1 để tab vừa mở lại không nhảy cóc. */
  khung(dt: number): void;
  /** Vẽ một khung tĩnh khi hiệu ứng bị tắt. */
  tinh(): void;
}

/** Chạy vòng lặp chỉ khi phần tử trong màn hình, tab đang mở và người dùng cho phép chuyển động. */
export function chayKhiThay(phanTu: Element, vong: VongLap): void {
  let id = 0;
  let truoc = 0;
  let thay = false;
  const buoc = (t: number): void => {
    id = requestAnimationFrame(buoc);
    vong.khung(Math.min(Math.max(t - truoc, 0) / 1000, 0.1));
    truoc = t;
  };
  const xet = (): void => {
    const nen = thay && !document.hidden && duocChay();
    if (nen && id === 0) {
      truoc = performance.now();
      id = requestAnimationFrame(buoc);
    } else if (!nen && id !== 0) {
      cancelAnimationFrame(id);
      id = 0;
    }
    if (!duocChay()) vong.tinh();
  };
  new IntersectionObserver((ds) => {
    thay = ds.at(-1)?.isIntersecting ?? false;
    xet();
  }).observe(phanTu);
  document.addEventListener('visibilitychange', xet);
  document.addEventListener(SU_KIEN, xet);
  itChuyenDong.addEventListener('change', xet);
}

export interface Ve {
  but: CanvasRenderingContext2D;
  rong: number;
  cao: number;
}

/** Khung vẽ theo cỡ hiển thị thật, mật độ tối đa 2 để điện thoại 3x không phải tô gấp đôi số điểm. */
export function moKhungVe(canvas: HTMLCanvasElement, khiDoiCo: () => void): Ve | undefined {
  const but = canvas.getContext('2d');
  if (!but) return undefined;
  const ve: Ve = { but, rong: canvas.clientWidth, cao: canvas.clientHeight };
  new ResizeObserver(() => {
    const mat = Math.min(devicePixelRatio || 1, 2);
    ve.rong = canvas.clientWidth;
    ve.cao = canvas.clientHeight;
    canvas.width = Math.round(ve.rong * mat);
    canvas.height = Math.round(ve.cao * mat);
    but.setTransform(mat, 0, 0, mat, 0, 0);
    khiDoiCo();
  }).observe(canvas);
  return ve;
}

/** Màu lấy từ token CSS (tokens.css là nguồn duy nhất của mã màu). */
export function mau(ten: readonly string[]): string[] {
  const kieu = getComputedStyle(document.documentElement);
  return ten.map((t) => kieu.getPropertyValue(t).trim());
}
