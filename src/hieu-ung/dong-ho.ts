const THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const hai = (n: number): string => String(n).padStart(2, '0');

/** Định dạng của DongHoSo.fla: "Thứ <thứ>, ngày/tháng/năm giờ:phút:giây". */
export function chuNgay(d: Date): string {
  return `${THU[d.getDay()]}, ${hai(d.getDate())}/${hai(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export function chuGio(d: Date): string {
  return `${hai(d.getHours())}:${hai(d.getMinutes())}:${hai(d.getSeconds())}`;
}

export function gan(khung: HTMLElement): void {
  const ngay = khung.querySelector('[data-ngay]');
  const gio = khung.querySelector('[data-gio]');
  if (!ngay || !gio) return;
  const capNhat = (): void => {
    const d = new Date();
    if (!document.hidden) {
      ngay.textContent = chuNgay(d);
      gio.textContent = chuGio(d);
    }
    // Hẹn đúng đầu giây kế tiếp để số không lệch dần như setInterval.
    setTimeout(capNhat, 1000 - (d.getTime() % 1000));
  };
  capNhat();
}
