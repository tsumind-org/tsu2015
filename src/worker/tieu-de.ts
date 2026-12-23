/** Header bảo mật (ADR-0001 mục 5). Tệp tĩnh nhận qua `dist/_headers` (scripts/sinh-headers.ts), API nhận ở Worker. */
export const TIEU_DE_CHUNG: Readonly<Record<string, string>> = {
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Permissions-Policy':
    'accelerometer=(), autoplay=(), bluetooth=(), camera=(), display-capture=(), encrypted-media=(), geolocation=(), gyroscope=(), hid=(), magnetometer=(), microphone=(), midi=(), payment=(), publickey-credentials-get=(), serial=(), usb=(), xr-spatial-tracking=()',
};

/** CSP cho phản hồi JSON/ảnh: không tài nguyên nào được nạp. */
export const CSP_API = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";

// Không dùng upgrade-insecure-requests: mọi nguồn đều là 'self', và WebKit nâng cả http://localhost nên không kiểm thử được.
const CHUNG = [
  "default-src 'none'",
  "img-src 'self' data:",
  "style-src 'self'",
  "font-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'self'",
];
const KET_NOI = "connect-src 'self' wss://2015.tsumind.com";

/** CSP mọi trang tĩnh: chỉ script cùng nguồn, không nội tuyến, bật Trusted Types. */
export const CSP_TRANG = [
  ...CHUNG,
  "script-src 'self'",
  KET_NOI,
  "require-trusted-types-for 'script'",
  'trusted-types tsu2015',
].join('; ');

/** CSP riêng `/guestbook/`: thêm Turnstile (bên thứ ba, không cam kết chạy dưới Trusted Types nên trang này không bật). */
export const CSP_LUU_BUT = [
  ...CHUNG,
  "script-src 'self' https://challenges.cloudflare.com",
  'frame-src https://challenges.cloudflare.com',
  KET_NOI,
].join('; ');
