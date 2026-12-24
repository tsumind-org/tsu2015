import { expect, test } from '@playwright/test';

test('bộ đếm hiện số người đang xem qua WebSocket thật', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-bo-dem]')).toHaveClass(/co-so/);
  await expect(page.locator('[data-online]')).toHaveText(/^[1-9]\d*$/);
});

test('sổ lưu bút là trang đọc, không có biểu mẫu nhận dữ liệu', async ({ page }) => {
  await page.goto('/guestbook/');
  await expect(page.getByRole('main').locator('textarea, input, form')).toHaveCount(0);
  await expect(page.getByRole('main').getByRole('link', { name: 'contact@tsumind.com' })).toBeVisible();
});
