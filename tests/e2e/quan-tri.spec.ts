import { existsSync, readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page, type Route } from '@playwright/test';
import { CSP_QUAN_TRI } from '../../src/quan-tri/csp';

/** Giao diện quản trị chạy với tệp dựng thật và CSP thật, API giả lập. Xác thực và API thật được kiểm ở tests-worker/quan-tri/. */
const GOC = 'http://localhost:4329/quan-tri-gia-lap';
const KIEU: Record<string, string> = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css' };

interface Lenh {
  method: string;
  duong: string;
  than: unknown;
}

async function mo(page: Page, tab: string, api: (duong: URL, r: Route) => Promise<void> | undefined): Promise<{ lenh: Lenh[]; loi: string[] }> {
  const lenh: Lenh[] = [];
  const loi: string[] = [];
  page.on('pageerror', (e) => loi.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('403')) loi.push(m.text());
  });
  await page.route('**/*', async (r) => {
    const url = new URL(r.request().url());
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/media/')) {
      const method = r.request().method();
      if (method !== 'GET') lenh.push({ method, duong: url.pathname, than: r.request().postDataJSON() });
      const kq = api(url, r);
      if (kq) return kq;
      if (url.pathname === '/api/me') return r.fulfill({ json: { email: 'quan-tri@vi-du.test' } });
      return r.fulfill({ json: { data: [], meta: { total: 0, page: 1, page_size: 10, total_pages: 0 } } });
    }
    const ten = url.pathname === '/quan-tri-gia-lap' ? 'index.html' : url.pathname.slice(1);
    const tep = `dist-quan-tri/${ten}`;
    if (!existsSync(tep)) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({
      body: readFileSync(tep),
      headers: { 'content-type': KIEU[ten.split('.').at(-1)!]!, 'content-security-policy': CSP_QUAN_TRI },
    });
  });
  await page.goto(`${GOC}?tab=${tab}`);
  await expect(page.getByText('Đăng nhập: quan-tri@vi-du.test')).toBeVisible();
  return { lenh, loi };
}

const LOI = { id: 5, name: '<b>Bạn</b>', message: '<img src=x onerror=alert(1)>', status: 'cho', created_at: 1_798_045_500_000 };

test('duyệt lời, HTML của khách chỉ là chữ, axe 0 lỗi', async ({ page }) => {
  const { lenh, loi } = await mo(page, 'guestbook', (u, r) => {
    if (u.pathname === '/api/guestbook') return r.fulfill({ json: { data: [LOI], meta: { total: 128, page: 1, page_size: 10, total_pages: 13 } } });
    if (r.request().method() === 'PATCH') return r.fulfill({ json: { ok: true } });
    return undefined;
  });
  await expect(page.getByRole('cell', { name: '<img src=x onerror=alert(1)>' })).toBeVisible();
  await expect(page.getByText('1-10 / 128')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Trang sau' })).toBeInViewport({ ratio: 1 });
  const kq = await new AxeBuilder({ page }).setLegacyMode(true).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
  expect(kq.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  await page.getByRole('button', { name: 'Duyệt' }).click();
  await expect(page.getByText('Đã duyệt. Lời đang hiện')).toBeVisible();
  expect(lenh).toEqual([{ method: 'PATCH', duong: '/api/guestbook/5', than: { status: 'approved' } }]);
  expect(loi).toEqual([]);
});

test('xoá đòi lý do; hết phiên 15 phút thì chỉ đường xác nhận lại', async ({ page }) => {
  const { lenh } = await mo(page, 'guestbook', (u, r) => {
    if (u.pathname === '/api/guestbook') return r.fulfill({ json: { data: [LOI], meta: { total: 1, page: 1, page_size: 10, total_pages: 1 } } });
    if (r.request().method() === 'DELETE') return r.fulfill({ status: 403, json: { error: 'the-sai' } });
    return undefined;
  });
  const xoa = page.getByRole('cell').getByRole('button', { name: 'Xoá' });
  await xoa.click();
  await page.getByRole('button', { name: 'Để lại' }).click();
  expect(lenh).toEqual([]);
  await xoa.click();
  await page.getByLabel('Lý do').fill('Người gửi yêu cầu');
  await page.getByRole('dialog').getByRole('button', { name: 'Xoá' }).click();
  await expect(page.getByRole('link', { name: 'Mở trang xác nhận' })).toHaveAttribute('href', '/api/sensitive/session');
  expect(lenh).toEqual([{ method: 'DELETE', duong: '/api/sensitive/guestbook/5', than: { reason: 'Người gửi yêu cầu' } }]);
});

test('soạn thông báo có xem trước', async ({ page }) => {
  const { lenh, loi } = await mo(page, 'notices', (_, r) => (r.request().method() === 'POST' ? r.fulfill({ status: 201, json: { id: 1 } }) : undefined));
  await page.getByLabel('Tiêu đề').fill('Khai trương');
  await page.getByLabel('Nội dung').fill('Chào **bạn cũ**');
  await expect(page.getByRole('region', { name: 'Xem trước' }).locator('strong')).toHaveText('bạn cũ');
  await page.getByLabel('Hiện ở trang chủ').check();
  await page.getByRole('button', { name: 'Lưu thông báo' }).click();
  await expect(page.getByText('Đã lưu thông báo.')).toBeVisible();
  expect(lenh[0]?.than).toEqual({ title: 'Khai trương', body: 'Chào **bạn cũ**', published: true });
  expect(loi).toEqual([]);
});

test('đổi số bản ghi giữ vị trí đang xem và ghi vào URL', async ({ page }) => {
  await mo(page, 'audit&page=3&page_size=20', (u, r) => {
    if (u.pathname !== '/api/audit') return undefined;
    const co = Number(u.searchParams.get('page_size'));
    const p = Number(u.searchParams.get('page'));
    const data = [{ id: 1, at: 1_798_045_500_000, actor: 'a', action: 'duyet-loi', target: 't', detail: '{}' }];
    return r.fulfill({ json: { data, meta: { total: 128, page: p, page_size: co, total_pages: Math.ceil(128 / co) } } });
  });
  await expect(page.getByText('41-60 / 128')).toBeVisible();
  await page.getByLabel('Số bản ghi mỗi trang').focus();
  await page.getByLabel('Số bản ghi mỗi trang').selectOption('10');
  await expect(page.getByText('41-50 / 128')).toBeVisible();
  await expect(page).toHaveURL(/page=5&page_size=10/);
  await expect(page.getByLabel('Số bản ghi mỗi trang')).toBeFocused();
});
