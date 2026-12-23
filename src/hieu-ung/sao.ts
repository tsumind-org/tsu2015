/** Logic thuần của "Sao rơi" (CODE SAO RƠI.txt): 100 sao, tỉ lệ random(60)+10, tốc độ Math.random()*3+1, tạo mỗi 100 ms. */

export const SO_SAO = 100;
export const CHU_KY_TAO_MS = 100;
/** Bản Flash dịch sao mỗi khung hình; phim chạy 24 khung/giây. */
export const KHUNG_FLASH = 24;
const LE = 20;

export interface Sao {
  x: number;
  y: number;
  tiLe: number;
  tocDo: number;
  mau: number;
}

export function taoSao(rong: number, soMau: number, ngau: () => number = Math.random): Sao {
  return {
    x: ngau() * rong,
    y: -LE,
    tiLe: (Math.floor(ngau() * 60) + 10) / 100,
    tocDo: ngau() * 3 + 1,
    mau: Math.floor(ngau() * soMau),
  };
}

/** Rơi một nhịp; sao chạm đáy quay lại đỉnh ở vị trí mới. */
export function roi(s: Sao, dt: number, rong: number, cao: number, ngau: () => number = Math.random): void {
  s.y += s.tocDo * KHUNG_FLASH * dt;
  if (s.y > cao + LE) {
    s.y = -LE;
    s.x = ngau() * rong;
  }
}

/** Đỉnh của sao năm cánh quanh gốc toạ độ, xen kẽ bán kính ngoài và trong. */
export function dinhSao(banKinh: number): [number, number][] {
  return Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? banKinh : banKinh * 0.42;
    const goc = (Math.PI / 5) * i - Math.PI / 2;
    return [Math.cos(goc) * r, Math.sin(goc) * r];
  });
}
