/**
 * Plugin rehype: đặt cỡ hiển thị mặc định cho ảnh trong thân Markdown (bố cục 2015 dùng ảnh rộng 300-400px), để
 * Astro sinh ảnh nhỏ + srcset 1x/2x thay vì xuất nguyên ảnh 1280px. Chạy TRƯỚC rehype ảnh nội bộ của Astro, vốn
 * chuyển mọi thuộc tính của thẻ <img> sang getImage().
 */
export const RONG_ANH_MARKDOWN = 400;
/** Mức nén chung: ảnh 2x hiển thị ở nửa kích thước nên mức này nhìn không khác bản nén nhẹ (ngân sách 400 KB/trang). */
export const CHAT_LUONG_ANH = 45;

/** @param {any} node @param {(n: any) => void} f */
function duyet(node, f) {
  f(node);
  if (Array.isArray(node.children)) for (const c of node.children) duyet(c, f);
}

export default function rehypeAnh() {
  /** @param {any} cay */
  return (cay) => {
    duyet(cay, (n) => {
      if (n.type === 'element' && n.tagName === 'img' && n.properties && n.properties.width === undefined) {
        n.properties.width = RONG_ANH_MARKDOWN;
        n.properties.densities = [1, 2];
        n.properties.quality = CHAT_LUONG_ANH;
        n.properties.format = 'avif'; // mọi trình duyệt còn được hỗ trợ năm 2026 đều đọc AVIF
      }
    });
  };
}
