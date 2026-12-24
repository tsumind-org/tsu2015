import { expect, test } from '@playwright/test';

test('gõ "nui cam" ra trang Núi Cấm, dưới 50 ms mỗi lần gõ', async ({ page }) => {
  await page.goto('/search/');
  const o = page.getByRole('searchbox', { name: 'Từ cần tìm' });
  await o.fill('nui cam');
  const ds = page.locator('[data-ket-qua] li');
  await expect(ds.first()).toBeVisible();
  await expect(page.locator('[data-ket-qua] mark').first()).toHaveText(/Núi Cấm/i);
  await expect(page).toHaveURL(/\?q=nui\+cam$/);
  const ms = await page.evaluate(async () => {
    const i = document.querySelector<HTMLInputElement>('[data-tim]')!;
    const kq = document.querySelector('[data-ket-qua]')!;
    const lan: number[] = [];
    for (const q of ['cap treo', 'thay co', 'an giang', 'nui cam', 'hoa']) {
      const t = performance.now();
      const xong = new Promise((r) => new MutationObserver((_, m) => (m.disconnect(), r(0))).observe(kq, { childList: true }));
      i.value = q;
      i.dispatchEvent(new Event('input'));
      await xong;
      lan.push(performance.now() - t);
    }
    return lan.sort((a, b) => a - b)[2]!;
  });
  expect(ms).toBeLessThan(50);
});

test('phím / đưa con trỏ vào ô tìm ở menu, Enter mở trang kết quả', async ({ page }) => {
  await page.goto('/thk5/');
  await page.waitForLoadState('load');
  await page.keyboard.press('/');
  await expect(page.getByRole('searchbox')).toBeFocused();
  await page.keyboard.type('cap treo');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/search\/\?q=cap(\+|%20)treo$/);
  await expect(page.locator('[data-ket-qua] li').first()).toBeVisible();
});

test('tệp cho máy tìm kiếm', async ({ request }) => {
  const sm = await (await request.get('/sitemap.xml')).text();
  expect(sm).toContain('<loc>https://2015.tsumind.com/nui-cam/</loc>');
  expect(sm).not.toMatch(/offline|404/);
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://2015.tsumind.com/sitemap.xml');
  expect((await request.get('/og/cong.jpg')).headers()['content-type']).toBe('image/jpeg');
  const mf = (await (await request.get('/manifest.webmanifest')).json()) as { icons: { src: string }[] };
  for (const i of mf.icons) expect((await request.get(i.src)).status(), i.src).toBe(200);
});

test('danh tính bản dựng và security.txt', async ({ request }) => {
  expect(await (await request.get('/.well-known/tsudev/site.json')).json()).toMatchObject({ product: 'tsu2015', commit: expect.stringMatching(/^[0-9a-f]{40}$/) });
  expect(await (await request.get('/.well-known/security.txt')).text()).toContain('Contact: mailto:security@tsumind.com');
});

test.describe('mất mạng', () => {
  test.use({ serviceWorkers: 'allow' });

  test('trang vẫn mở được, /api không vào bộ đệm', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'Playwright chỉ giả lập mất mạng cho service worker ở Chromium');
    const loi: string[] = [];
    page.on('console', (m) => {
      if (/Trusted|Content Security/.test(m.text())) loi.push(m.text());
    });
    await page.goto('/');
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) await new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', r));
    });
    await page.goto('/nui-cam/');
    await context.setOffline(true);
    await page.goto('/thk5/gioi-thieu/');
    await expect(page.locator('main')).toBeVisible();
    await page.goto('/khong-co-trang-nay/');
    await expect(page.getByRole('heading', { name: 'Máy của bạn đang không có mạng' })).toBeVisible();
    const kho = await page.evaluate(async () => {
      const ra: string[] = [];
      for (const k of await caches.keys()) for (const y of await (await caches.open(k)).keys()) ra.push(new URL(y.url).pathname);
      return ra;
    });
    expect(kho.filter((d) => d.startsWith('/api'))).toEqual([]);
    expect(loi).toEqual([]);
  });
});
