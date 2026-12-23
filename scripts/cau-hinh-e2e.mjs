/**
 * Sinh `wrangler.e2e.json` từ `wrangler.jsonc`, chỉ nâng giới hạn tần suất: mọi trình duyệt của Playwright dùng chung một
 * IP nên chạm trần 120 yêu cầu/phút. Giới hạn thật được kiểm ở tests-worker/. Tệp sinh ra không bao giờ dùng để triển khai.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import ts from 'typescript';

const { config, error } = ts.parseConfigFileTextToJson('wrangler.jsonc', readFileSync('wrangler.jsonc', 'utf8'));
if (error) throw new Error(String(error.messageText));
for (const g of config.ratelimits) g.simple.limit = 100_000;
delete config.routes;
writeFileSync('wrangler.e2e.json', `${JSON.stringify(config, null, 2)}\n`);
