/**
 * Triển khai lên Cloudflare. Chạy lại nhiều lần vẫn an toàn: tài nguyên đã có thì dùng lại, không xoá gì.
 *
 *   npm run trien-khai -- --thu          # chỉ đóng gói thử, không cần đăng nhập, không gửi gì đi
 *   npm run trien-khai                   # Worker công khai
 *   npm run trien-khai -- --quan-tri     # Worker quản trị (tạo hai ứng dụng Access trước, docs/HA_TANG.md mục 3)
 *
 * Quyền lấy từ biến CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID (docs/HA_TANG.md mục 1). Script không in giá trị bí mật nào.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import ts from 'typescript';

const THU = process.argv.includes('--thu');
const QUAN_TRI = process.argv.includes('--quan-tri');
const MIEN = '2015.tsumind.com';

const dung = (chu) => {
  console.error(`trien-khai: ${chu}`);
  process.exit(1);
};
const wrangler = (ds, tuyChon = {}) => execFileSync('npx', ['wrangler', ...ds], { encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'], ...tuyChon });
const wranglerHien = (ds) => execFileSync('npx', ['wrangler', ...ds], { stdio: 'inherit' });

function docCauHinh(tep) {
  const { config, error } = ts.parseConfigFileTextToJson(tep, readFileSync(tep, 'utf8'));
  if (error) dung(`${tep} hỏng: ${error.messageText}`);
  return config;
}

function baoDamR2(ten) {
  if (spawnSync('npx', ['wrangler', 'r2', 'bucket', 'info', ten], { stdio: 'ignore' }).status !== 0) {
    wranglerHien(['r2', 'bucket', 'create', ten, '--location', 'apac']);
  }
}

/** Tìm widget Turnstile của website, chưa có thì tạo. Trả về undefined khi token không có quyền Turnstile. */
async function layTurnstile() {
  const { CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_ACCOUNT_ID: tk } = process.env;
  if (!token || !tk) return undefined;
  const goi = async (duong, than) => {
    const tl = await fetch(`https://api.cloudflare.com/client/v4/accounts/${tk}/challenges/widgets${duong}`, {
      method: than ? 'POST' : 'GET',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      ...(than && { body: JSON.stringify(than) }),
      signal: AbortSignal.timeout(15_000),
    });
    if (tl.status === 401 || tl.status === 403) return undefined;
    const kq = await tl.json().catch(() => undefined);
    // Chỉ in mã lỗi: thân trả về có thể chứa secret của widget.
    if (!tl.ok || !kq?.success) dung(`Turnstile trả ${tl.status}, mã lỗi ${(kq?.errors ?? []).map((e) => e.code).join(', ')}`);
    return kq.result;
  };
  const ds = await goi('?per_page=1000');
  if (!ds) return undefined;
  const co = ds.find((w) => w.name === 'tsu2015' && w.domains.some((d) => d === MIEN));
  return co ? goi(`/${co.sitekey}`) : goi('', { name: 'tsu2015', domains: [MIEN], mode: 'managed' });
}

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

/**
 * Khách không có thẻ phải bị Access chặn ngay ở biên, đường xoá phải do ứng dụng thứ hai chặn. Tên miền chỉ có sau khi triển
 * khai nên kiểm ở đây; trong lúc chờ, Worker vẫn tự từ chối mọi yêu cầu thiếu JWT.
 */
async function nghiemThuQuanTri({ QUAN_TRI_MIEN, ACCESS_NHOM, ACCESS_AUD, ACCESS_AUD_NHAY }) {
  const loi = [];
  for (let lan = 1; lan <= 15; lan++) {
    loi.length = 0;
    for (const [duong, aud] of [['/', ACCESS_AUD], ['/api/me', ACCESS_AUD], ['/api/sensitive/session', ACCESS_AUD_NHAY]]) {
      const tl = await fetch(`https://${QUAN_TRI_MIEN}${duong}`, { redirect: 'manual', signal: AbortSignal.timeout(10_000) }).catch(() => undefined);
      const toi = tl?.headers.get('location') ?? '';
      if (!toi.startsWith(`https://${ACCESS_NHOM}/`)) loi.push(`${duong} chưa bị Access chặn (${tl?.status ?? 'không kết nối được'})`);
      else if (!toi.includes(aud)) loi.push(`${duong} không do đúng ứng dụng Access chặn`);
    }
    if (loi.length === 0) return console.log('trien-khai: trang quản trị nằm sau đúng hai ứng dụng Access');
    await new Promise((r) => setTimeout(r, 6000));
  }
  dung(`trang quản trị chưa đạt: ${loi.join('; ')}`);
}

const nguon = QUAN_TRI ? 'wrangler.quan-tri.jsonc' : 'wrangler.jsonc';
if (THU) {
  wranglerHien(['deploy', '--config', nguon, '--dry-run', '--outdir', '.wrangler/thu']);
  process.exit(0);
}

if (execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim()) dung('còn thay đổi chưa commit');
execFileSync('git', ['fetch', '-q', 'origin', 'main']);
const commit = (ten) => execFileSync('git', ['rev-parse', ten], { encoding: 'utf8' }).trim();
if (commit('HEAD') !== commit('origin/main')) dung('chỉ triển khai đúng commit của origin/main');

const cauHinh = docCauHinh(nguon);
let turnstile;
if (QUAN_TRI) {
  const { QUAN_TRI_MIEN, ACCESS_NHOM, ACCESS_AUD, ACCESS_AUD_NHAY } = process.env;
  if (!QUAN_TRI_MIEN || !ACCESS_NHOM || !ACCESS_AUD || !ACCESS_AUD_NHAY) {
    dung('cần đặt QUAN_TRI_MIEN, ACCESS_NHOM, ACCESS_AUD, ACCESS_AUD_NHAY (docs/HA_TANG.md mục 3)');
  }
  if (!/^[a-z0-9-]+\.tsumind\.com$/.test(QUAN_TRI_MIEN) || QUAN_TRI_MIEN === MIEN) dung('QUAN_TRI_MIEN phải là tên miền con riêng của tsumind.com');
  if (ACCESS_AUD === ACCESS_AUD_NHAY) dung('ACCESS_AUD và ACCESS_AUD_NHAY phải là hai ứng dụng Access khác nhau');
  if (!/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(ACCESS_NHOM)) dung('ACCESS_NHOM phải có dạng ten.cloudflareaccess.com');
  const jwks = await fetch(`https://${ACCESS_NHOM}/cdn-cgi/access/certs`, { signal: AbortSignal.timeout(10_000) }).catch(() => undefined);
  if (!jwks?.ok) dung('ACCESS_NHOM sai: không tải được khoá công khai của nhóm Access');
  cauHinh.vars = { ACCESS_NHOM, ACCESS_AUD, ACCESS_AUD_NHAY };
  cauHinh.routes = [{ pattern: QUAN_TRI_MIEN, custom_domain: true }];
} else {
  turnstile = await layTurnstile();
  cauHinh.vars.TURNSTILE_SITE_KEY = turnstile?.sitekey ?? process.env.TURNSTILE_SITE_KEY ?? '';
}

execFileSync('npm', ['run', 'build'], { stdio: 'inherit' });
baoDamR2(cauHinh.r2_buckets[0].bucket_name);
const tep = QUAN_TRI ? 'wrangler.trien-khai-quan-tri.json' : 'wrangler.trien-khai.json';
writeFileSync(tep, `${JSON.stringify(cauHinh, null, 2)}\n`);

wranglerHien(['deploy', '--config', tep]);

const biMat = tenBiMat(tep);
if (QUAN_TRI) {
  const email = process.env.EMAIL_QUAN_TRI?.trim();
  if (email) {
    wrangler(['secret', 'put', 'EMAIL_QUAN_TRI', '--config', tep], { input: email });
    console.log('trien-khai: đã đặt danh sách email quản trị');
  } else if (!biMat.has('EMAIL_QUAN_TRI')) console.log(`CÒN THIẾU: npx wrangler secret put EMAIL_QUAN_TRI --config ${tep} (chưa có thì trang trả 503)`);
  await nghiemThuQuanTri(process.env);
} else {
  if (!biMat.has('BI_MAT_BAM')) {
    wrangler(['secret', 'put', 'BI_MAT_BAM', '--config', tep], { input: randomBytes(32).toString('base64url') });
    console.log('trien-khai: đã sinh BI_MAT_BAM ngẫu nhiên và gửi thẳng lên Cloudflare, không lưu ở máy');
  }
  if (turnstile?.secret) {
    wrangler(['secret', 'put', 'TURNSTILE_SECRET', '--config', tep], { input: turnstile.secret });
    biMat.add('TURNSTILE_SECRET');
    console.log('trien-khai: đã nối Turnstile');
  }
  if (!biMat.has('TURNSTILE_SECRET') || !cauHinh.vars.TURNSTILE_SITE_KEY) {
    console.log('CÒN THIẾU Turnstile: sổ lưu bút đang chỉ đọc (docs/HA_TANG.md mục 2)');
  }
  await nghiemThu();
}
