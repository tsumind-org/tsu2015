import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

/** Test tích hợp chạy trong workerd thật với D1, Durable Object, R2 cục bộ. Cần `dist/` (chạy `npm run build` trước). */
export default defineConfig(async () => {
  const TEST_MIGRATIONS = await readD1Migrations('./migrations');
  return {
    test: {
      projects: [
        {
          plugins: [
            cloudflareTest({
              wrangler: { configPath: './wrangler.jsonc' },
              miniflare: {
                bindings: {
                  TEST_MIGRATIONS,
                  TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
                  TURNSTILE_SECRET: 'gia-tri-gia-cho-kiem-thu',
                  BI_MAT_BAM: 'gia-tri-gia-cho-kiem-thu-du-32-ky-tu',
                },
              },
            }),
          ],
          test: { name: 'cong-khai', include: ['tests-worker/*.test.ts'], setupFiles: ['./tests-worker/chuan-bi.ts'] },
        },
        {
          plugins: [
            cloudflareTest({
              main: './tests-worker/quan-tri/vao.ts',
              wrangler: { configPath: './wrangler.quan-tri.jsonc' },
              miniflare: {
                durableObjects: { PHONG: { className: 'PhongTrucTiep', useSQLite: true } },
                bindings: {
                  TEST_MIGRATIONS,
                  ACCESS_NHOM: 'nhom-thu.cloudflareaccess.com',
                  ACCESS_AUD: 'aud-chinh',
                  ACCESS_AUD_NHAY: 'aud-nhay',
                  EMAIL_QUAN_TRI: 'quan-tri@vi-du.test, thu-hai@vi-du.test',
                },
              },
            }),
          ],
          test: { name: 'quan-tri', include: ['tests-worker/quan-tri/*.test.ts'], setupFiles: ['./tests-worker/chuan-bi.ts'] },
        },
      ],
    },
  };
});
