/** CSP của giao diện quản trị: không tài nguyên bên thứ ba, không cho tạo chính sách Trusted Types nào. */
export const CSP_QUAN_TRI = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "require-trusted-types-for 'script'",
  "trusted-types 'none'",
].join('; ');
