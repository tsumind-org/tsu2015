import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

/** Giả lập Turnstile và API gửi để ca kiểm không phụ thuộc mạng ngoài. Máy chủ thật được kiểm ở tests-worker/. */
async function giaLap(page: Page, phanHoi: { status: number; json: unknown }): Promise<unknown[]> {
  const daGui: unknown[] = [];
  await page.route('https://challenges.cloudflare.com/**', (r) =>
    r.fulfill({
      contentType: 'text/javascript',
      body: "window.turnstile={render:function(){return 'o'},reset:function(){},getResponse:function(){return 'ma-thu'}};",
    }),
  );
  await page.route('**/api/guestbook', async (r) => {
    if (r.request().method() !== 'POST') return r.fallback();
    daGui.push(r.request().postDataJSON());
    return r.fulfill({ status: phanHoi.status, json: phanHoi.json });
  });
  return daGui;
}

async function viet(page: Page): Promise<void> {
  const napXong = page.waitForResponse('https://challenges.cloudflare.com/**');
  await page.getByLabel('Tên hiển thị').fill('Bạn cũ');
  await napXong;
  await page.getByLabel('Lời lưu bút').fill('Nhớ lớp mình');
  await expect(page.getByText('Còn 488 ký tự')).toBeVisible();
  await page.waitForFunction(() => 'turnstile' in window);
  await page.getByRole('button', { name: 'Gửi' }).click();
}

test('gửi lời thành công thì báo chờ duyệt và xoá ô nhập', async ({ page }) => {
  const daGui = await giaLap(page, { status: 202, json: { status: 'cho-duyet' } });
  await page.goto('/guestbook/');
  await viet(page);
  await expect(page.getByText('Lời sẽ hiện sau khi được duyệt')).toBeVisible();
  await expect(page.getByLabel('Lời lưu bút')).toHaveValue('');
  expect(daGui).toEqual([{ name: 'Bạn cũ', message: 'Nhớ lớp mình', turnstile_token: 'ma-thu' }]);
});

test('bị từ chối thì nêu lý do và giữ nguyên lời đã viết', async ({ page }) => {
  await giaLap(page, { status: 422, json: { error: 'noi-dung', reason: 'lien-ket' } });
  await page.goto('/guestbook/');
  await viet(page);
  await expect(page.getByText('không nhận liên kết')).toBeVisible();
  await expect(page.getByLabel('Lời lưu bút')).toHaveValue('Nhớ lớp mình');
});

test('lỗi tạm thời khi mở form không khoá nút Gửi', async ({ page }) => {
  await page.route('**/api/config', (r) => r.fulfill({ status: 429, json: { error: 'qua-nhieu-yeu-cau' } }));
  await page.goto('/guestbook/');
  await page.getByLabel('Tên hiển thị').click();
  await expect(page.getByText('Hãy thử lại sau một phút')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Gửi' })).toBeEnabled();
});

test('lời đã duyệt hiện như chữ thường, HTML không chạy', async ({ page }) => {
  await page.route('**/api/guestbook?*', (r) =>
    r.fulfill({
      json: {
        data: [{ id: 7, name: '<b>A</b>', message: '<img src=x onerror=alert(1)>', created_at: 1_798_045_500_000 }],
        meta: { page_size: 10, has_more: false, next_cursor: null },
      },
    }),
  );
  await page.goto('/guestbook/');
  const loi = page.locator('[data-ds-loi] li');
  await expect(loi).toHaveCount(1);
  await expect(loi).toContainText('<img src=x onerror=alert(1)>');
  await expect(loi.locator('img, b')).toHaveCount(0);
});

test('bộ đếm hiện số người đang xem qua WebSocket thật', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-bo-dem]')).toHaveClass(/co-so/);
  await expect(page.locator('[data-online]')).toHaveText(/^[1-9]\d*$/);
});
