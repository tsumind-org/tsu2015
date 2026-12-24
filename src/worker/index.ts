/** Điểm vào Worker: API `/api/...` cho bộ đếm truy cập. Tệp tĩnh do Workers Static Assets phục vụ trực tiếp. */
import { Hono } from 'hono';
import { bamIp } from './bam-ip';
import type { Env } from './moi-truong';
import { CSP_API, TIEU_DE_CHUNG } from './tieu-de';

export { PhongTrucTiep } from './phong-truc-tiep';

const GIO_MS = 3_600_000;
const TRANG = /^\/(?:[a-z0-9-]+\/){0,3}$/;

/** Một phòng duy nhất cho cả website. */
const phong = (env: Env) => env.PHONG.getByName('chinh', { locationHint: 'apac' });
const app = new Hono<{ Bindings: Env; Variables: { ip: string } }>();
/** Ngày theo giờ Việt Nam (UTC+7), dùng cho bộ đếm lượt xem. */
const ngayVn = (luc: number): string => new Date(luc + 7 * GIO_MS).toISOString().slice(0, 10);

app.use(async (c, next) => {
  await next();
  if (c.res.status === 101) return;
  for (const [ten, giaTri] of Object.entries(TIEU_DE_CHUNG)) c.header(ten, giaTri);
  c.header('Content-Security-Policy', CSP_API);
  if (!c.res.headers.has('Cache-Control')) c.header('Cache-Control', 'no-store');
});

app.use('/api/*', async (c, next) => {
  const ip = c.req.header('cf-connecting-ip') ?? 'khong-ro';
  c.set('ip', ip);
  const { success } = await c.env.GIOI_HAN_API.limit({ key: ip });
  if (!success) return c.json({ error: 'qua-nhieu-yeu-cau' }, 429, { 'Retry-After': '60' });
  return next();
});

app.get('/api/health', (c) => c.json({ ok: true }));

app.get('/api/stats', async (c) => c.json(await phong(c.env).thongKe(ngayVn(Date.now()))));

app.get('/api/live', async (c) => {
  if (c.req.header('upgrade')?.toLowerCase() !== 'websocket') return c.json({ error: 'can-websocket' }, 426);
  const url = new URL(c.req.url);
  if (c.req.header('origin') !== url.origin) return c.json({ error: 'sai-nguon' }, 403);
  const trang = c.req.query('page') ?? '';
  // Chỉ đếm trang có thật, để không ai bơm được dòng lạ vào bảng lượt xem.
  if (!TRANG.test(trang) || !(await c.env.ASSETS.fetch(new Request(url.origin + trang, { method: 'HEAD' }))).ok) {
    return c.json({ error: 'trang-sai' }, 400);
  }
  const nay = Date.now();
  // Chưa có bí mật thì không ghi gì liên quan IP: dùng số ngẫu nhiên, bỏ giới hạn theo IP.
  const bam = c.env.BI_MAT_BAM ? await bamIp(c.env.BI_MAT_BAM, c.var.ip, nay) : crypto.randomUUID();
  const dich = new URL('https://phong/');
  dich.searchParams.set('bam', bam);
  dich.searchParams.set('trang', trang);
  const tl = await phong(c.env).fetch(new Request(dich, { headers: { upgrade: 'websocket' } }));
  if (tl.status === 101 && c.req.query('count') === '1') {
    c.executionCtx.waitUntil(Promise.resolve(phong(c.env).demLuot(ngayVn(nay), trang)));
  }
  return tl;
});

app.notFound((c) => c.json({ error: 'khong-tim-thay' }, 404));
app.onError((loi, c) => {
  console.error(JSON.stringify({ loi: loi.message, duong: new URL(c.req.url).pathname }));
  return c.json({ error: 'loi-may-chu' }, 500);
});

export default app;
