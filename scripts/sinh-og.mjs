/** Vẽ ảnh chia sẻ 1200x630 cho cổng và từng website vào `public/og/`. Chạy tay khi đổi thiết kế: `npm run sinh-og`. */
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const PHONG = ['latin', 'latin-ext', 'vietnamese'].map((b) => {
  const du = readFileSync(`node_modules/@fontsource/dancing-script/files/dancing-script-${b}-700-normal.woff2`).toString('base64');
  return `url(data:font/woff2;base64,${du})`;
});
const TRANG = {
  cong: ['Tsu 2015', 'Bảo tàng số các website làm năm 2015', '#00ffff', '#000099', '#ffffcc'],
  'nui-cam': ['Cáp treo Núi Cấm', 'Website đồ án nhóm, 2015', '#00ffff', '#000099', '#b6d7a8'],
  '20-11': ['Kỷ niệm 20/11', 'Website bài kiểm tra, 2015', '#ff99ff', '#990033', '#ffffcc'],
  thk5: ['Núi Cấm THK5', 'Website giờ thực hành, 2015', '#0000ff', '#fafafa', '#00ff99'],
};
mkdirSync('public/og', { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const [ten, [tieuDe, phu, nen, chu, than]] of Object.entries(TRANG)) {
  await p.setContent(`<!doctype html><style>
    ${PHONG.map((u, i) => `@font-face{font-family:P${i};src:${u}}`).join('')}
    body{margin:0;height:630px;display:grid;grid-template-rows:330px 1fr;font:bold 44px 'Times New Roman',Tinos,serif;text-align:center;color:#111;background:${than};border:14px double #111;box-sizing:border-box}
    h1{margin:0;display:grid;place-content:center;font:700 128px P0,P1,P2;color:${chu};background:${nen}}
    p{margin:auto}</style><h1>${tieuDe}</h1><p>${phu}<br>2015.tsumind.com</p>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `public/og/${ten}.png` });
}
await b.close();
