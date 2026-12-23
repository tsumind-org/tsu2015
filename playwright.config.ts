import { defineConfig, devices } from '@playwright/test';

/**
 * E2E chạy trên Worker thật (`wrangler dev --local`) để đo cả header, CSP và API, không chỉ tệp tĩnh.
 * WebKit cần thư viện hệ thống (`npx playwright install-deps webkit`): luôn chạy ở CI, ở máy bật bằng PW_WEBKIT=1.
 */
const CONG = 4329;
const ci = !!process.env['CI'];
const coWebkit = ci || process.env['PW_WEBKIT'] === '1';
const maytinh = { width: 1366, height: 768 };

const chinh = ['may-tinh-1366', 'may-tinh-bang-768', 'dien-thoai-360'];

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: ci ? 4 : 6,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  reporter: ci ? [['list'], ['html', { open: 'never' }]] : 'dot',
  use: {
    baseURL: `http://localhost:${CONG}`,
    trace: 'retain-on-failure',
    serviceWorkers: 'block',
  },
  projects: [
    { name: 'may-tinh-1366', use: { ...devices['Desktop Chrome'], viewport: maytinh } },
    { name: 'may-tinh-bang-768', use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 }, hasTouch: true } },
    {
      name: 'dien-thoai-360',
      use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true },
    },
    {
      name: 'do-khung-hinh',
      testMatch: 'khung-hinh.do.ts',
      dependencies: chinh,
      use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true },
    },
    { name: 'firefox-1366', use: { ...devices['Desktop Firefox'], viewport: maytinh } },
    // WebKit áp `upgrade-insecure-requests` cho cả localhost nên chặn hết tài nguyên http; CSP đã đo ở Chromium, Firefox.
    ...(coWebkit
      ? [
          { name: 'webkit-1366', use: { ...devices['Desktop Safari'], viewport: maytinh, bypassCSP: true } },
          { name: 'webkit-360', use: { ...devices['iPhone 13'], viewport: { width: 360, height: 740 }, bypassCSP: true } },
        ]
      : []),
  ],
  webServer: {
    command: 'node scripts/cau-hinh-e2e.mjs && npx wrangler d1 migrations apply DB --local && npm run preview -- --config wrangler.e2e.json',
    url: `http://localhost:${CONG}/`,
    reuseExistingServer: !ci,
    timeout: 60_000,
  },
});
