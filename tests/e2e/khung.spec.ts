import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { TAT_CA } from './tuyen';

/** Lý do thay, gỡ nội dung chỉ ghi ở `docs/CONTENT_MAP.md`. */
const GHI_CHU_NOI_BO = /không rõ quyền|lược bỏ|PLAN Q\d|ADR-\d|bản 2015 (?:chép|có|ghi|tự phát)|đã thay bằng|nay chỉ giữ/i;

for (const duongDan of TAT_CA) {
  test(`${duongDan}: 1 h1, không mã nội tuyến, không cuộn ngang, ảnh có cỡ, không lỗi CSP, axe 0 lỗi`, async ({ page }) => {
    const loi: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') loi.push(m.text());
    });
    page.on('pageerror', (e) => loi.push(e.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const tl = await page.goto(duongDan);
    expect(tl?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
    await expect(page.locator('main#noi-dung')).toHaveCount(1);
    expect(await page.locator('script:not([src]):not([type="application/ld+json"])').count()).toBe(0);
    expect.soft(await page.locator('body').innerText(), 'ghi chú xử lý nội bộ không được hiện cho người đọc').not.toMatch(GHI_CHU_NOI_BO);
    const tran = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect.soft(tran, 'trang không được cuộn ngang').toBeLessThanOrEqual(0);
    const thieu = await page.$$eval('img', (ds) =>
      ds.filter((i) => !i.getAttribute('width') || !i.getAttribute('height') || i.getAttribute('alt') === null).map((i) => i.src),
    );
    expect.soft(thieu, 'ảnh thiếu width/height/alt (CLS)').toEqual([]);
    const kq = await new AxeBuilder({ page }).setLegacyMode(true).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
    expect.soft(kq.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    expect(loi, 'lỗi console/CSP').toEqual([]);
  });
}

test('404: có lối về ba đồ án', async ({ page }) => {
  const tl = await page.goto('/khong-co-trang-nay/');
  expect(tl?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Không tìm thấy trang này');
  await expect(page.locator('main a[href="/thk5/"]')).toBeVisible();
  const kq = await new AxeBuilder({ page }).setLegacyMode(true).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(kq.violations).toEqual([]);
});

test('thanh trang của đồ án: đủ trang, đánh dấu trang hiện tại', async ({ page }) => {
  await page.goto('/thk5/gioi-thieu/');
  const thanh = page.getByRole('navigation', { name: 'Các trang của THK5' });
  await expect(thanh.getByRole('link')).toHaveText(['Trang chủ', 'Giới thiệu', 'Tìm hiểu nguồn gốc', 'Tìm hiểu danh thắng', 'Tin tức']);
  await expect(thanh.getByRole('link', { name: 'Giới thiệu' })).toHaveAttribute('aria-current', 'page');
});

test('menu chính: nằm ngang ở màn rộng, mở bằng nút ở màn hẹp', async ({ page }) => {
  await page.goto('/');
  const lienKet = page.getByRole('navigation', { name: 'Menu chính' }).getByRole('link', { name: 'Hiệu ứng' });
  if ((page.viewportSize()?.width ?? 0) < 1024) {
    await expect(lienKet).toBeHidden();
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.keyboard.press('Escape');
    await expect(lienKet).toBeHidden();
    await page.getByRole('button', { name: 'Menu' }).click();
  }
  await lienKet.click();
  await expect(page).toHaveURL(/\/effects\/$/);
});

test('chế độ Sáng, Tối, Hệ thống: đổi ngay, giữ sau khi tải lại, chữ vẫn đủ tương phản', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  const than = page.locator('body');
  await page.goto('/');
  const sang = await than.evaluate((e) => getComputedStyle(e).backgroundColor);
  await page.getByText('Tối', { exact: true }).click();
  await expect(than).not.toHaveCSS('background-color', sang);
  const toi = await than.evaluate((e) => getComputedStyle(e).backgroundColor);
  for (const duongDan of ['/', '/20-11/dang-ky/', '/effects/', '/ve-do-an/', '/search/?q=nui+cam']) {
    await page.goto(duongDan);
    await expect(than).toHaveCSS('background-color', toi);
    const kq = await new AxeBuilder({ page }).setLegacyMode(true).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect.soft(kq.violations.map((v) => `${duongDan} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  }
  await page.getByText('Hệ thống', { exact: true }).click();
  await expect(than).toHaveCSS('background-color', sang);
});

test('biểu mẫu trưng bày: không có <form>, mọi ô bị vô hiệu', async ({ page }) => {
  for (const duongDan of ['/20-11/dang-ky/', '/nui-cam/ho-tro/']) {
    await page.goto(duongDan);
    await expect(page.locator('form:not([role=search])')).toHaveCount(0);
    await expect(page.locator('fieldset[disabled]')).toHaveCount(1);
    for (const o of await page.locator('input, select, textarea, button').all()) {
      if (await o.evaluate((e) => e.closest('fieldset[disabled]') !== null)) await expect(o).toBeDisabled();
    }
  }
});

test('chữ chạy: có ô dừng, chạy khi bình thường, đứng yên khi giảm chuyển động', async ({ page }) => {
  await page.goto('/effects/');
  const chu = page.locator('.chu-chay__chu');
  expect(await chu.evaluate((e) => getComputedStyle(e).animationName)).not.toBe('none');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'chữ chạy không được làm trang tràn ngang').toBeLessThanOrEqual(0);
  await page.getByLabel('Dừng chữ chạy').check();
  expect(await chu.evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  expect(await chu.evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
});
