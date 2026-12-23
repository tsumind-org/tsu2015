// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import rehypeAnh from './src/lib/rehype-anh.mjs';
import remarkNgatDongTho from './src/lib/remark-ngat-dong-tho.mjs';

// P2: site tĩnh, 0 JavaScript; CSS luôn là tệp ngoài (CSP không 'unsafe-inline' ở P3/P8). Workers ở P3/P5.
export default defineConfig({
  site: 'https://2015.tsumind.com',
  output: 'static',
  trailingSlash: 'ignore',
  // Mặc định 'jsx' của Astro 7 nuốt dấu cách khi xuống dòng trước thẻ ("tới<a>"): dùng kiểu nén giữ khoảng trắng.
  compressHTML: true,
  build: {
    format: 'directory',
    inlineStylesheets: 'never',
  },
  markdown: {
    processor: unified({
      // Quy ước chỉ dùng gạch "-": không cho đổi "--" thành gạch dài.
      smartypants: { dashes: false },
      remarkPlugins: [remarkNgatDongTho], rehypePlugins: [rehypeAnh],
    }),
  },
  // Script luôn là tệp ngoài để CSP không cần băm hay 'unsafe-inline'.
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
});
