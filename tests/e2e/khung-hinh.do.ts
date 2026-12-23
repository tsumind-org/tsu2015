import { expect, test } from '@playwright/test';

// Đo hiệu năng chạy MỘT MÌNH sau mọi ca khác (project `do-khung-hinh`): chạy chung thì tranh CPU làm sai số đo.
const SAO = '#noi-dung canvas[data-hieu-ung="sao-roi"]';

test('khung hình: không tác vụ nào > 50 ms khi CPU chậm 4 lần', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await page.goto('/effects/');
  await page.locator(SAO).scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const dai = await page.evaluate(
    () =>
      new Promise<number>((xong) => {
        let so = 0;
        new PerformanceObserver((ds) => {
          so += ds.getEntries().length;
        }).observe({ type: 'longtask' });
        setTimeout(() => xong(so), 2500);
      }),
  );
  expect(dai).toBe(0);
});
