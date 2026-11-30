import { defineConfig, devices } from '@playwright/test';

/**
 * E2E trên bản build tĩnh (`astro preview`). P2: Chromium máy tính 1366 + điện thoại 360. Firefox/WebKit và máy tính
 * bảng 768 thêm vào ma trận CI ở P3 (PLAN "Ngân sách chất lượng").
 */
const CONG = 4329;
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${CONG}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'may-tinh-1366', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 } } },
    {
      name: 'dien-thoai-360',
      use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true },
    },
  ],
  webServer: {
    command: `npx astro preview --port ${CONG} --ignore-lock`,
    url: `http://localhost:${CONG}/`,
    reuseExistingServer: !process.env['CI'],
    timeout: 60_000,
  },
});
