/**
 * Triển khai lên Cloudflare. Chạy lại nhiều lần vẫn an toàn: tài nguyên đã có thì dùng lại, không xoá gì.
 *
 *   npm run trien-khai -- --thu          # chỉ đóng gói thử, không cần đăng nhập, không gửi gì đi
 *   npm run trien-khai                   # triển khai đúng commit của origin/main
 *
 * Quyền lấy từ biến CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID (docs/HA_TANG.md mục 1). Script không in giá trị bí mật nào.
 */
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';

const THU = process.argv.includes('--thu');
const MIEN = '2015.tsumind.com';

const dung = (chu) => {
  console.error(`trien-khai: ${chu}`);
  process.exit(1);
};
const wrangler = (ds, tuyChon = {}) => execFileSync('npx', ['wrangler', ...ds], { encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'], ...tuyChon });
const wranglerHien = (ds) => execFileSync('npx', ['wrangler', ...ds], { stdio: 'inherit' });

const tenBiMat = (tep) => new Set(JSON.parse(wrangler(['secret', 'list', '--config', tep, '--format', 'json'])).map((b) => b.name));

async function nghiemThu() {
  const loi = [];
  for (let lan = 1; lan <= 10; lan++) {
    loi.length = 0;
    try {
      const trang = await fetch(`https://${MIEN}/`, { signal: AbortSignal.timeout(10_000) });
      if (trang.status !== 200) loi.push(`trang chủ ${trang.status}`);
      if (!trang.headers.get('content-security-policy')?.includes('require-trusted-types-for')) loi.push('thiếu CSP');
      const ban = await (await fetch(`https://${MIEN}/.well-known/tsudev/site.json`, { cache: 'no-store' })).json();
      const dayNay = JSON.parse(readFileSync('dist/.well-known/tsudev/site.json', 'utf8'));
      if (ban.commit !== dayNay.commit) loi.push('bản đang chạy chưa phải bản vừa dựng');
      const api = await fetch(`https://${MIEN}/api/stats`);
      if (!api.ok) loi.push(`/api/stats ${api.status}`);
    } catch (e) {
      loi.push(e.message);
    }
    if (loi.length === 0) return console.log(`trien-khai: https://${MIEN} đang chạy đúng bản vừa dựng`);
    await new Promise((r) => setTimeout(r, 6000));
  }
  dung(`nghiệm thu chưa đạt sau 1 phút: ${loi.join('; ')}`);
}

const NGUON = 'wrangler.jsonc';
if (THU) {
  wranglerHien(['deploy', '--config', NGUON, '--dry-run', '--outdir', '.wrangler/thu']);
  process.exit(0);
}

if (execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim()) dung('còn thay đổi chưa commit');
execFileSync('git', ['fetch', '-q', 'origin', 'main']);
const commit = (ten) => execFileSync('git', ['rev-parse', ten], { encoding: 'utf8' }).trim();
if (commit('HEAD') !== commit('origin/main')) dung('chỉ triển khai đúng commit của origin/main');

execFileSync('npm', ['run', 'build'], { stdio: 'inherit' });
wranglerHien(['deploy', '--config', NGUON]);
if (!tenBiMat(NGUON).has('BI_MAT_BAM')) {
  wrangler(['secret', 'put', 'BI_MAT_BAM', '--config', NGUON], { input: randomBytes(32).toString('base64url') });
  console.log('trien-khai: đã sinh BI_MAT_BAM ngẫu nhiên và gửi thẳng lên Cloudflare, không lưu ở máy');
}
await nghiemThu();
