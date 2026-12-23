import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

/** Test tích hợp chạy trong workerd thật với D1, Durable Object, R2 cục bộ. Cần `dist/` (chạy `npm run build` trước). */
export default defineConfig(async () => {
  const migrations = await readD1Migrations('./migrations');
  return {
    plugins: [
      cloudflareTest({
        wrangler: { configPath: './wrangler.jsonc' },
        miniflare: {
          bindings: {
            TEST_MIGRATIONS: migrations,
            TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
            TURNSTILE_SECRET: 'gia-tri-gia-cho-kiem-thu',
            BI_MAT_BAM: 'gia-tri-gia-cho-kiem-thu-du-32-ky-tu',
          },
        },
      }),
    ],
    test: { include: ['tests-worker/**/*.test.ts'], setupFiles: ['./tests-worker/chuan-bi.ts'] },
  };
});
