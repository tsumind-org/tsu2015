/**
 * Đo Lighthouse (di động, 4G mô phỏng) trên `wrangler dev --local`, so với ngân sách trong docs/PLAN.md.
 * Dùng: node scripts/do-lighthouse.mjs [đường-dẫn ...]. Biến LH_GOC đổi máy chủ đích (vd. production).
 */
import { execFileSync, spawn } from 'node:child_process';
import { chromium } from '@playwright/test';
import lighthouse from 'lighthouse';

const CONG = 4330;
const CONG_CHROME = 9333;
const goc = process.env.LH_GOC ?? `http://localhost:${CONG}`;
const trang = process.argv.length > 2 ? process.argv.slice(2) : ['/', '/nui-cam/', '/20-11/', '/thk5/'];
const NGUONG = { performance: 0.98, accessibility: 1, 'best-practices': 1, seo: 1 };
const NGAN_SACH_BYTE = 400 * 1024;

async function cho(url) {
  for (let i = 0; i < 100; i++) {
    if (await fetch(url).then((r) => r.ok, () => false)) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Máy chủ không lên: ${url}`);
}

// Trạng thái riêng: bộ đếm giới hạn tần suất nằm trên đĩa, dùng chung với Playwright vừa chạy xong thì API trả 429.
const WRANGLER = 'node_modules/wrangler/bin/wrangler.js';
const TRANG_THAI = ['--persist-to', '.wrangler/lighthouse'];
if (!process.env.LH_GOC) {
  execFileSync(process.execPath, [WRANGLER, 'd1', 'migrations', 'apply', 'DB', '--local', ...TRANG_THAI], { stdio: 'ignore' });
}
const mayChu = process.env.LH_GOC
  ? undefined
  : spawn(process.execPath, [WRANGLER, 'dev', '--local', '--port', String(CONG), '--show-interactive-dev-session=false', ...TRANG_THAI], {
      stdio: 'ignore',
    });
const trinhDuyet = await chromium.launch({ args: [`--remote-debugging-port=${CONG_CHROME}`] });
let hong = 0;
try {
  await cho(`${goc}/`);
  // API phải chạy được trước khi đo, nếu không điểm sẽ phản ánh lỗi môi trường.
  await cho(`${goc}/api/stats`);
  for (const t of trang) {
    const kq = await lighthouse(goc + t, { port: CONG_CHROME, output: 'json', logLevel: 'error' });
    const { categories, audits } = kq.lhr;
    const diem = Object.fromEntries(Object.keys(NGUONG).map((k) => [k, categories[k].score]));
    const byte = audits['total-byte-weight'].numericValue;
    const cls = audits['cumulative-layout-shift'].numericValue;
    const loi = Object.entries(NGUONG)
      .filter(([k, n]) => diem[k] < n)
      .map(([k]) => k);
    if (byte > NGAN_SACH_BYTE) loi.push('dung-luong');
    if (Number(cls.toFixed(2)) > 0) loi.push('cls');
    console.log(
      `${loi.length ? 'HỎNG' : 'ĐẠT '} ${t} ${Object.values(diem).map((d) => Math.round(d * 100)).join('/')}` +
        ` LCP ${Math.round(audits['largest-contentful-paint'].numericValue)}ms CLS ${cls.toFixed(3)}` +
        ` TBT ${Math.round(audits['total-blocking-time'].numericValue)}ms ${Math.round(byte / 1024)}KB`,
    );
    if (loi.length) {
      hong++;
      const nhom = loi.filter((l) => l in categories).flatMap((l) => categories[l].auditRefs);
      for (const { id, weight } of nhom) {
        const a = audits[id];
        if (weight > 0 && a.score !== null && a.score < 0.9) {
          console.log(`     - ${id}: ${a.displayValue ?? a.title}`);
          for (const m of a.details?.items ?? []) if (m.description) console.log(`       ${m.source}: ${m.description}`);
        }
      }
    }
  }
} finally {
  await trinhDuyet.close();
  if (mayChu && mayChu.exitCode === null) {
    // SIGINT để wrangler tự tắt workerd con; giết thẳng sẽ để lại cổng bị chiếm.
    const xong = new Promise((r) => mayChu.once('exit', r));
    mayChu.kill('SIGINT');
    await xong;
  }
}
process.exit(hong ? 1 : 0);
