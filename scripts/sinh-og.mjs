/** Vẽ ảnh chia sẻ 1200x630 cho trang cổng và từng đồ án vào `public/og/`. Chạy tay khi đổi thiết kế: `npm run sinh-og`. */
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const nhung = (tep, loai) => `data:${loai};base64,${readFileSync(tep).toString('base64')}`;
const PHONG = [400, 700].flatMap((dam) =>
  [
    ['latin', 'U+0000-00FF'],
    ['vietnamese', 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9'],
  ].map(
    ([bo, vung]) =>
      `@font-face{font-family:P;font-weight:${dam};unicode-range:${vung};src:url(${nhung(`node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-${bo}-${dam}-normal.woff2`, 'font/woff2')})}`,
  ),
);
const anh = (ten) => `background-image:url(${nhung(`src/assets/goc/nui-cam/${ten}.jpg`, 'image/jpeg')})`;
const TRANG = {
  cong: ['Tsu 2015', 'Ba website đồ án năm 2015', '#5440a4', anh('phong-canh-nui-cam')],
  'nui-cam': ['Khu du lịch Cáp treo Núi Cấm', 'Đồ án nhóm, 2015', '#0a6549', anh('nui-cam-toan-canh')],
  '20-11': ['Kỷ niệm ngày Nhà giáo Việt Nam', 'Bài kiểm tra, 2015', '#a81345', 'background:#8a1140;color:#ffb3c8', '20/11'],
  thk5: ['Khu du lịch Núi Cấm', 'Giờ thực hành lớp THK5, 2015', '#1f43c8', anh('chua-phat-lon')],
};
mkdirSync('public/og', { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const [ten, [tieuDe, phu, nhan, nen, so = '']] of Object.entries(TRANG)) {
  await p.setContent(`<!doctype html><style>${PHONG.join('')}
    body{margin:0;height:630px;display:grid;grid-template-columns:600px 600px;font-family:P;color:#14181f;background:#f3f5f8}
    div{display:flex;flex-direction:column;justify-content:space-between;padding:64px 40px 64px 64px}
    b{font-size:30px;color:${nhan}}h1{margin:0;font-size:${tieuDe.length > 10 ? 66 : 112}px;line-height:1.16;letter-spacing:-.04em;text-wrap:balance}
    p{margin:0;font-size:28px;color:#47525f}i{display:grid;place-content:center;font:700 200px P;letter-spacing:-.06em;background-size:cover;background-position:50% 60%;${nen}}</style>
    <div><b>${phu}</b><h1>${tieuDe.replace('Cáp treo', 'Cáp\u00a0treo')}</h1><p>2015.tsumind.com</p></div><i>${so}</i>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `public/og/${ten}.jpg`, type: 'jpeg', quality: 82 });
}
await b.close();
