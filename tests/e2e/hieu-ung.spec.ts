import { expect, test, type Page } from '@playwright/test';

/** Tổng điểm ảnh có màu và mã băm thô của canvas, để biết đã vẽ và có đang chuyển động không. */
function doCanvas(page: Page, chon: string): Promise<{ so: number; bam: number }> {
  return page.locator(chon).evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    let so = 0;
    let bam = 0;
    for (let i = 3; i < d.length; i += 4) {
      if (d[i]! > 0) {
        so++;
        bam = (bam * 31 + i) % 1_000_000_007;
      }
    }
    return { so, bam };
  });
}

const SAO = '#noi-dung canvas[data-hieu-ung="sao-roi"]';

test('sao rơi: chạy khi cho phép, dừng khi bấm Tắt hiệu ứng, nhớ sau khi tải lại', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/effects/');
  await page.locator(SAO).scrollIntoViewIfNeeded();
  await expect.poll(async () => (await doCanvas(page, SAO)).so).toBeGreaterThan(0);
  const a = await doCanvas(page, SAO);
  await expect.poll(async () => (await doCanvas(page, SAO)).bam).not.toBe(a.bam);

  const nut = page.getByRole('button', { name: 'Tắt hiệu ứng' });
  await nut.click();
  await expect(nut).toHaveAttribute('aria-pressed', 'true');
  const b = await doCanvas(page, SAO);
  await page.waitForTimeout(300);
  expect((await doCanvas(page, SAO)).bam).toBe(b.bam);

  await page.reload();
  await expect(page.getByRole('button', { name: 'Tắt hiệu ứng' })).toHaveAttribute('aria-pressed', 'true');
  expect(await page.locator('.hu-logo img').evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
});

test('mã hiệu ứng tải chậm không làm trang đổi chiều cao', async ({ page }) => {
  let mo = (): void => {};
  const cho = new Promise<void>((xong) => (mo = xong));
  await page.route(/_astro\/trinh-chieu/, async (r) => {
    await cho;
    await r.continue();
  });
  const cao = () => page.evaluate(() => document.documentElement.scrollHeight);
  await page.goto('/effects/');
  const khung = page.getByRole('group', { name: 'Banner trình chiếu', includeHidden: true });
  await khung.scrollIntoViewIfNeeded();
  await expect(khung).not.toHaveClass(/co-js/);
  const truoc = await cao();
  mo();
  await expect(khung).toHaveClass(/co-js/);
  expect(await cao()).toBe(truoc);
});

test('giảm chuyển động: canvas có hình tĩnh, không chuyển động', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/effects/');
  await page.locator(SAO).scrollIntoViewIfNeeded();
  await expect.poll(async () => (await doCanvas(page, SAO)).so).toBeGreaterThan(0);
  await page.waitForTimeout(200);
  const a = await doCanvas(page, SAO);
  await page.waitForTimeout(300);
  expect((await doCanvas(page, SAO)).bam).toBe(a.bam);
});

test('hoa rơi: rê con trỏ thì có hoa; đồng hồ chạy', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/effects/');
  const o = page.locator('canvas[data-hieu-ung="hoa-roi"]');
  await o.scrollIntoViewIfNeeded();
  await expect(async () => {
    await o.hover({ position: { x: 60, y: 60 } });
    await o.hover({ position: { x: 120, y: 90 } });
    expect(Number(await o.getAttribute('data-so-hoa'))).toBeGreaterThan(0);
  }).toPass();
  await page.locator('[data-gio]').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-gio]')).toHaveText(/^\d\d:\d\d:\d\d$/);
});

test('banner trình chiếu: nút số chọn ảnh, ảnh ẩn không nhận tiêu điểm', async ({ page }) => {
  await page.goto('/effects/');
  const khung = page.getByRole('group', { name: 'Banner trình chiếu' });
  await khung.scrollIntoViewIfNeeded();
  await khung.getByRole('button', { name: 'Ảnh 3' }).click();
  await expect(khung.locator('[data-canh]').nth(2)).toHaveClass(/dang-hien/);
  await expect(khung.locator('[data-canh][inert]')).toHaveCount(3);
  await khung.getByRole('button', { name: 'Dừng' }).click();
  await expect(khung.getByRole('button', { name: 'Dừng' })).toHaveAttribute('aria-pressed', 'true');
});

test('ô sao nổi Núi Cấm: ẩn, mở được ở màn rộng', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1000, 'ô nổi chỉ hiện ở màn rộng');
  await page.goto('/nui-cam/');
  const o = page.getByRole('complementary', { name: 'Ô sao lấp lánh 2015' });
  await expect(o.getByRole('link')).toBeVisible();
  await o.getByRole('button', { name: 'Ẩn' }).click();
  await expect(o.getByRole('link')).toBeHidden();
  await o.getByRole('button', { name: 'Mở' }).click();
  await expect(o.getByRole('link')).toBeVisible();
});
