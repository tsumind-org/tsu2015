/**
 * So bố cục với bản gốc 2015 ở máy tính 1366: mở tệp `legacy/goc/*.html` (chỉ có trên máy chủ dự án, gitignore - CI
 * tự bỏ qua) với mọi yêu cầu mạng bên ngoài bị chặn, đo khung bảng và các hàng chính, so với vùng `data-vung` của bản
 * mới. Ảnh chụp hai bản đính kèm báo cáo để soát bằng mắt.
 */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

const GOC = resolve('legacy/goc');

interface CaSo {
  ten: string;
  tep: string;
  moi: string;
  rongBang: number;
  /** Chỉ số hàng `<tr>` của bảng ngoài cùng trong bản gốc -> vùng tương ứng ở bản mới. */
  hang: { tr: number; vung: string }[];
}

const CA: CaSo[] = [
  {
    ten: 'Núi Cấm',
    tep: 'TrangChu.html',
    moi: '/nui-cam/',
    rongBang: 1050,
    hang: [
      { tr: 0, vung: 'tieu-de' },
      { tr: 1, vung: 'banner' },
    ],
  },
  { ten: '20/11', tep: 'Su-KTlan2/TrangChu.html', moi: '/20-11/', rongBang: 1100, hang: [{ tr: 0, vung: 'tieu-de' }] },
  {
    ten: 'THK5',
    tep: 'THK5/index/TrangChu.html',
    moi: '/thk5/',
    rongBang: 1200,
    hang: [
      { tr: 0, vung: 'tieu-de' },
      { tr: 1, vung: 'menu' },
    ],
  },
];

async function chanMangNgoai(page: Page): Promise<void> {
  await page.route(/^(?!file:)/, (r) => r.abort());
}

test.describe('so bố cục với bản 2015', () => {
  test.skip(!existsSync(GOC), 'không có legacy/goc (chỉ có trên máy chủ dự án)');
  test.beforeEach(({ browserName }, info) => {
    test.skip(info.project.name !== 'may-tinh-1366' || browserName !== 'chromium', 'chỉ so ở máy tính 1366');
  });

  for (const ca of CA) {
    test(ca.ten, async ({ page, browser }, info) => {
      const trangGoc = await browser.newPage({ viewport: { width: 1366, height: 768 } });
      await chanMangNgoai(trangGoc);
      await trangGoc.goto(pathToFileURL(resolve(GOC, ca.tep)).href, { waitUntil: 'load' });
      const goc = await trangGoc.evaluate(() => {
        const bang = document.querySelector('body > table') ?? document.querySelector('table');
        if (!bang) throw new Error('không thấy bảng');
        const r = bang.getBoundingClientRect();
        const hang = [...bang.querySelectorAll(':scope > tbody > tr, :scope > tr')].map((tr) => tr.getBoundingClientRect().height);
        return { rong: r.width, giua: r.left + r.width / 2, hang };
      });
      await info.attach(`ban-2015-${ca.ten}.png`, { body: await trangGoc.screenshot({ fullPage: true }), contentType: 'image/png' });
      await trangGoc.close();

      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(ca.moi);
      const moi = await page.evaluate((vung) => {
        const bang = document.querySelector('[data-vung="bang"]')!.getBoundingClientRect();
        const cao = vung.map((v) => document.querySelector(`[data-vung="${v}"]`)!.getBoundingClientRect().height);
        return { rong: bang.width, giua: bang.left + bang.width / 2, cao };
      }, ca.hang.map((h) => h.vung));
      await info.attach(`ban-moi-${ca.ten}.png`, { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });

      expect(goc.rong).toBeCloseTo(ca.rongBang, -1);
      // Bảng mới: cùng bề rộng (cho phép co 4% khi có cột quảng cáo + thanh cuộn) và cùng trục giữa.
      expect(moi.rong).toBeGreaterThanOrEqual(ca.rongBang * 0.96);
      expect(moi.rong).toBeLessThanOrEqual(ca.rongBang + 2);
      expect(Math.abs(moi.giua - goc.giua)).toBeLessThanOrEqual(24);
      ca.hang.forEach((h, i) => {
        const caoGoc = goc.hang[h.tr]!;
        expect(Math.abs(moi.cao[i]! - caoGoc), `hàng ${h.vung}: gốc ${caoGoc}px, mới ${moi.cao[i]}px`).toBeLessThanOrEqual(
          Math.max(14, caoGoc * 0.1),
        );
      });
    });
  }
});
