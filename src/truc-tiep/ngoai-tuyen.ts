/** Đăng ký service worker sau khi trang tải xong. Trusted Types chỉ cho đúng một địa chỉ script. */
interface ChinhSach {
  createScriptURL(url: string): string;
}
interface XuongChinhSach {
  createPolicy(ten: string, luat: ChinhSach): ChinhSach;
}

const TEP = '/sw.js';

export function dangKyNgoaiTuyen(): void {
  if (!('serviceWorker' in navigator)) return;
  const luat: ChinhSach = {
    createScriptURL(url) {
      if (url !== TEP) throw new TypeError(`Không cho nạp ${url}`);
      return url;
    },
  };
  const xuong = (window as unknown as { trustedTypes?: XuongChinhSach }).trustedTypes;
  const diaChi = (xuong?.createPolicy('tsu2015', luat) ?? luat).createScriptURL(TEP);
  const dangKy = (): void => {
    navigator.serviceWorker.register(diaChi).catch(() => {
      // Chế độ riêng tư hoặc trình duyệt chặn: website vẫn chạy khi có mạng.
    });
  };
  if (document.readyState === 'complete') dangKy();
  else addEventListener('load', dangKy, { once: true });
}
