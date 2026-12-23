/**
 * Cổng tương phản token (P2) - đo các cặp chữ/nền mà giao diện thật sinh ra (DESIGN_SYSTEM.md mục 1.1).
 * Chữ thường >= 4.5:1; vòng tiêu điểm, ranh giới điều khiển >= 3:1. axe trong Playwright đo lại trên trang thật.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export type CapMau = readonly [chu: string, nen: string, nguong: number, ghiChu: string];

export const CAP: readonly CapMau[] = [
  ['--mau-chu', '--mau-nen-kem', 4.5, 'chữ thường trên nền kem'],
  ['--mau-lien-ket', '--mau-nen-kem', 4.5, 'liên kết'],
  ['--mau-lien-ket-da-xem', '--mau-nen-kem', 4.5, 'liên kết đã xem'],
  ['--mau-ghi-chu', '--mau-nen-kem', 4.5, 'chú thích, nguồn'],
  ['--mau-tieu-diem', '--mau-nen-kem', 3, 'vòng tiêu điểm'],
  ['--mau-tieu-diem', '--nc-nen-tieu-de', 3, 'vòng tiêu điểm trên cyan'],
  ['--mau-tieu-diem', '--nh-nen-menu', 3, 'vòng tiêu điểm trên hồng'],
  ['--mau-tieu-diem', '--t5-nen-cot-trai', 3, 'vòng tiêu điểm trên xanh lá'],
  ['--mau-chu', '--mau-o-giu-cho', 4.5, 'chữ trong ô giữ chỗ'],
  ['--nc-chu-tieu-de', '--nc-nen-tieu-de', 4.5, 'Núi Cấm tiêu đề'],
  ['--nc-chu-chay', '--mau-nen-kem', 4.5, 'Núi Cấm chữ chạy'],
  ['--mau-lien-ket', '--nc-nen-cot-phai', 4.5, 'Núi Cấm liên kết cột phải'],
  ['--mau-chu', '--nc-nen-cot-phai', 4.5, 'Núi Cấm chữ cột phải'],
  ['--mau-chu-trang', '--nc-nen-logo', 4.5, 'Núi Cấm ô logo'],
  ['--nc-chan-trang', '--mau-nen-kem', 4.5, 'Núi Cấm chân trang'],
  ['--nc-chan-trang-phu', '--mau-nen-kem', 4.5, 'Núi Cấm chân trang phụ'],
  ['--nc-qc-chu', '--nc-qc-nen-1', 4.5, 'quảng cáo giả lập'],
  ['--nc-qc-chu', '--nc-qc-nen-2', 4.5, 'quảng cáo giả lập'],
  ['--mau-chu', '--nc-banner-2', 4.5, 'chữ trên nền banner'],
  ['--nh-chu', '--mau-nen-kem', 4.5, '20/11 chữ đỏ'],
  ['--nh-tieu-de', '--mau-nen-kem', 4.5, '20/11 tiêu đề cam'],
  ['--nh-chu-xanh', '--mau-nen-kem', 4.5, '20/11 chữ xanh'],
  ['--mau-lien-ket', '--nh-nen-menu', 4.5, '20/11 menu hồng'],
  ['--mau-chu-trang', '--nh-nen-anh', 4.5, '20/11 chữ trên ô ảnh'],
  ['--nh-muc', '--nh-giay', 4.5, '20/11 chữ trong minh hoạ'],
  ['--mau-chu-trang', '--t5-nen-menu', 4.5, 'THK5 menu'],
  ['--t5-chu-cot-trai', '--t5-nen-cot-trai', 4.5, 'THK5 cột trái'],
  ['--mau-chu', '--t5-nen-chan-trang', 4.5, 'THK5 chân trang'],
  ['--mau-lien-ket', '--t5-nen-chan-trang', 4.5, 'THK5 liên kết chân trang'],
  ['--mau-chu', '--t5-nen-bang', 4.5, 'THK5 nền bảng'],
  ['--mau-chu-trang', '--t5-nen-cot-phai', 3, 'THK5 cột phải (chữ lớn)'],
  ['--mau-chu', '--cong-nen-the', 4.5, 'cổng thẻ site'],
  ['--mau-lien-ket', '--cong-nen-the', 4.5, 'cổng liên kết thẻ'],
  ['--cong-vien-the', '--cong-nen-the', 4.5, 'cổng tiêu đề thẻ'],
  ['--mau-chu', '--cong-nen-moc', 4.5, 'cổng mốc thời gian'],
  ['--nc-sao-1', '--nc-nen-logo', 4.5, 'bộ đếm, đồng hồ số'],
  ['--mau-chu', '--nh-hoa-2', 4.5, 'nút ảnh đang chọn, chữ tô sáng khi tìm'],
  ['--mau-chu', '--nh-giay', 4.5, 'ô nhập sổ lưu bút'],
  ['--mau-chu', '--nc-nen-tieu-de', 4.5, 'nút Gửi'],
  ['--mau-ghi-chu', '--cong-nen-the', 4.5, 'chú thích trên thẻ'],
];

export function docToken(css: string): Map<string, string> {
  const m = new Map<string, string>();
  for (const [, ten, gt] of css.matchAll(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g)) m.set(ten!, gt!.toLowerCase());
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
  const token = docToken(css);
  const loi: string[] = [];
  for (const [chu, nen, nguong, ghiChu] of CAP) {
    const a = token.get(chu);
    const b = token.get(nen);
    if (!a || !b) {
      loi.push(`Thiếu token ${!a ? chu : nen} (${ghiChu})`);
      continue;
    }
    const r = tiLe(a, b);
    if (r < nguong) loi.push(`${chu} trên ${nen}: ${r.toFixed(2)}:1 < ${nguong}:1 (${ghiChu})`);
  }
  for (const [ten, gt] of token) {
    if (gt === '#000000' || gt === '#ffffff') loi.push(`${ten} dùng đen/trắng tuyệt đối ${gt}`);
  }
  return loi;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const loi = kiemTuongPhan(readFileSync('src/styles/tokens.css', 'utf8'));
  if (loi.length) {
    console.error(`kiem-tuong-phan: ${loi.length} lỗi\n- ${loi.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`kiem-tuong-phan: ${CAP.length} cặp đạt ngưỡng`);
}
