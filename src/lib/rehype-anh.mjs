/**
 * Plugin rehype: đặt cỡ hiển thị mặc định cho ảnh trong thân Markdown để Astro sinh nhiều cỡ ảnh, trình duyệt chọn cỡ vừa
 * màn hình. Chạy TRƯỚC rehype ảnh nội bộ của Astro, vốn chuyển mọi thuộc tính của thẻ <img> sang getImage().
 */
export const RONG_ANH_MARKDOWN = 900;
const CO_ANH = [400, 720, 900, 1280];
/** Mức nén chung: nhìn không khác bản nén nhẹ (ngân sách 400 KB/trang). */
export const CHAT_LUONG_ANH = 40;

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
        n.properties.widths = CO_ANH;
        n.properties.sizes = '(max-width: 58rem) calc(100vw - 2rem), 56rem';
        n.properties.quality = CHAT_LUONG_ANH;
        n.properties.format = 'avif'; // mọi trình duyệt còn được hỗ trợ năm 2026 đều đọc AVIF
      }
    });
  };
}
