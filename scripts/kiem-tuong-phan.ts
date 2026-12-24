/**
 * Cổng tương phản token (P2) - đo các cặp chữ/nền mà giao diện thật sinh ra (DESIGN_SYSTEM.md mục 1.1).
 * Chữ thường >= 4.5:1; vòng tiêu điểm, ranh giới điều khiển >= 3:1. axe trong Playwright đo lại trên trang thật.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export type CapMau = readonly [chu: string, nen: string, nguong: number, ghiChu: string];

const NEN = ['--nen', '--nen-noi', '--nen-chim'];
const NHAN = ['--nhan-chung', '--nhan-nui-cam', '--nhan-20-11', '--nhan-thk5'];

export const CAP: readonly CapMau[] = [
  ...NEN.flatMap((n): CapMau[] => [
    ['--chu', n, 10, 'chữ chính'],
    ['--chu-phu', n, 4.5, 'chữ phụ'],
    ['--vien-dk', n, 3, 'viền ô nhập, nút'],
    ...NHAN.map((m): CapMau => [m, n, 4.5, 'liên kết, nhãn, vòng tiêu điểm']),
  ]),
  ...NHAN.map((m): CapMau => ['--chu-tren-nhan', m, 4.5, 'chữ trên nút chính']),
  ['--dem-chu', '--dam-20-11', 4.5, 'ô 20/11'],
  ['--dam-20-11-so', '--dam-20-11', 4.5, 'số 20/11, nhãn'],
  ['--dem-chu', '--dem', 4.5, 'chữ trên nền đêm'],
  ['--dem-vien', '--dem', 3, 'viền nút trình chiếu'],
  ['--sao-1', '--dem', 4.5, 'đồng hồ, chữ động'],
  ['--sao-2', '--dem', 4.5, 'chữ động, nút đang chọn, chữ tô sáng khi tìm'],
];

export type CheDo = 'sang' | 'toi';

/** Giá trị thô của token ở một chế độ: `#hex` dùng chung, hoặc vế tương ứng của `light-dark(#hex, #hex)`. */
export function docToken(css: string, cheDo: CheDo): Map<string, string> {
  const m = new Map<string, string>();
  const mau = /(--[a-z0-9-]+)\s*:\s*(?:(#[0-9a-f]{6})|light-dark\((#[0-9a-f]{6}), (#[0-9a-f]{6})\))\s*;/gi;
  for (const [, ten, chung, sang, toi] of css.matchAll(mau)) m.set(ten!, (chung ?? (cheDo === 'sang' ? sang : toi))!.toLowerCase());
  return m;
}

function doSang(hex: string): number {
  const kenh = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = kenh.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function tiLe(a: string, b: string): number {
  const [l1, l2] = [doSang(a), doSang(b)].sort((x, y) => y - x) as [number, number];
  return (l1 + 0.05) / (l2 + 0.05);
}

export function kiemTuongPhan(css: string): string[] {
  const loi: string[] = [];
  for (const cheDo of ['sang', 'toi'] as const) {
    const token = docToken(css, cheDo);
    for (const [chu, nen, nguong, ghiChu] of CAP) {
      const a = token.get(chu);
      const b = token.get(nen);
      if (!a || !b) {
        loi.push(`Thiếu token ${!a ? chu : nen} (${ghiChu})`);
        continue;
      }
      const r = tiLe(a, b);
      if (r < nguong) loi.push(`[${cheDo}] ${chu} trên ${nen}: ${r.toFixed(2)}:1 < ${nguong}:1 (${ghiChu})`);
    }
    for (const [ten, gt] of token) {
      if (gt === '#000000' || gt === '#ffffff') loi.push(`[${cheDo}] ${ten} dùng đen/trắng tuyệt đối ${gt}`);
    }
  }
  return loi;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const loi = kiemTuongPhan(readFileSync('src/styles/tokens.css', 'utf8'));
  if (loi.length) {
    console.error(`kiem-tuong-phan: ${loi.length} lỗi\n- ${loi.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`kiem-tuong-phan: ${CAP.length} cặp đạt ngưỡng ở cả hai chế độ`);
}
