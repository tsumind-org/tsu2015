/** Danh sách route P2: 13 trang gốc + cổng + Về đồ án. */
export const TRANG_GOC = [
  '/nui-cam/',
  '/nui-cam/gioi-thieu/',
  '/nui-cam/ho-tro/',
  '/nui-cam/tin-tuc/',
  '/20-11/',
  '/20-11/y-nghia/',
  '/20-11/loi-tri-an/',
  '/20-11/dang-ky/',
  '/thk5/',
  '/thk5/gioi-thieu/',
  '/thk5/vi-tri-ten-nui/',
  '/thk5/danh-thang/',
  '/thk5/tin-tuc/',
] as const;

export const TAT_CA = ['/', '/ve-do-an/', '/effects/', '/guestbook/', '/search/', '/privacy/', '/terms/', ...TRANG_GOC] as const;
