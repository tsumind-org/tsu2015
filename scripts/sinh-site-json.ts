/** Ghi `dist/.well-known/tsudev/site.json` (danh tính bản dựng) và kiểm `security.txt` còn hạn. */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const NGAY_MS = 86_400_000;
const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };
const commit = process.env['GITHUB_SHA'] ?? execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
mkdirSync('dist/.well-known/tsudev', { recursive: true });
writeFileSync(
  'dist/.well-known/tsudev/site.json',
  `${JSON.stringify({ product: 'tsu2015', version, commit, built_at: new Date().toISOString() })}\n`,
);

const han = /^Expires: (.+)$/m.exec(readFileSync('dist/.well-known/security.txt', 'utf8'))?.[1];
const con = (Date.parse(han ?? '') - Date.now()) / NGAY_MS;
if (!(con > 30 && con <= 366)) {
  console.error(`security.txt: Expires còn ${Math.round(con)} ngày, cần từ 30 tới 366. Sửa public/.well-known/security.txt`);
  process.exit(1);
}
console.log(`sinh-site-json: tsu2015 ${version} ${commit.slice(0, 7)}, security.txt còn ${Math.round(con)} ngày`);
