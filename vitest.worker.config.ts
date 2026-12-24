import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

/** Test tích hợp chạy trong workerd thật với Durable Object cục bộ. Cần `dist/` (chạy `npm run build` trước). */
export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: './wrangler.jsonc' },
      miniflare: { bindings: { BI_MAT_BAM: 'gia-tri-gia-cho-kiem-thu-du-32-ky-tu' } },
    }),
  ],
  test: { include: ['tests-worker/*.test.ts'] },
});
