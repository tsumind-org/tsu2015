/** Điểm vào Worker công khai: API `/api/...` và ảnh `/media/...`. Tệp tĩnh do Workers Static Assets phục vụ trực tiếp. */
import { Hono } from 'hono';
import { mauGui, type LoiLuuBut } from '../chung/luu-but';
import { mocTrang } from '../chung/moc-trang';
import { NGAY_MS, bamIp } from './bam-ip';
import type { Env } from './moi-truong';
import { CSP_API, TIEU_DE_CHUNG } from './tieu-de';
import { kiemTurnstile } from './turnstile';

export { PhongTrucTiep } from './phong-truc-tiep';

const LOI_MOI_GIO = 3;
const GIO_MS = 3_600_000;
const BYTE_TOI_DA = 2048;
const TRANG = /^\/(?:[a-z0-9-]+\/){0,3}$/;

const app = new Hono<{ Bindings: Env; Variables: { ip: string } }>();
const phong = (env: Env) => env.PHONG.getByName('chinh', { locationHint: 'apac' });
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

const nhanLoi = (env: Env): boolean =>
  Boolean(env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET && env.BI_MAT_BAM && env.BI_MAT_BAM.length >= 32);

app.get('/api/config', (c) => c.json({ turnstile_site_key: nhanLoi(c.env) ? c.env.TURNSTILE_SITE_KEY : null }));

app.get('/api/guestbook', async (c) => {
  const co = mocTrang(c.req.query('page_size'));
  const tu = Number(c.req.query('cursor') ?? Number.MAX_SAFE_INTEGER);
  if (!Number.isSafeInteger(tu) || tu < 1) return c.json({ error: 'con-tro-sai' }, 400);
  const { results } = await c.env.DB.prepare(
    "SELECT id, ten AS name, loi AS message, tao_luc AS created_at FROM luu_but WHERE trang_thai = 'duyet' AND id < ? ORDER BY id DESC LIMIT ?",
  )
    .bind(tu, co + 1)
    .all<LoiLuuBut>();
  const data = results.slice(0, co);
  const conNua = results.length > co;
  return c.json({ data, meta: { page_size: co, has_more: conNua, next_cursor: conNua ? data.at(-1)!.id : null } });
});

app.post('/api/guestbook', async (c) => {
  if (c.req.header('origin') !== new URL(c.req.url).origin) return c.json({ error: 'sai-nguon' }, 403);
  if (!/^application\/json\b/i.test(c.req.header('content-type') ?? '')) return c.json({ error: 'sai-kieu' }, 415);
  if (Number(c.req.header('content-length') ?? 0) > BYTE_TOI_DA * 2) return c.json({ error: 'qua-dai' }, 413);
  if (!nhanLoi(c.env)) return c.json({ error: 'tam-dong' }, 503);

  const than = await c.req.arrayBuffer();
  let tho: unknown;
  try {
    tho = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(than));
  } catch {
    return c.json({ error: 'json-sai' }, 400);
  }
  // Mã Turnstile dài tới 2048 ký tự nên giới hạn 2 KB áp cho phần nội dung, không tính mã.
  const doDaiMa = typeof tho === 'object' && tho && 'turnstile_token' in tho ? String(tho.turnstile_token).length : 0;
  if (than.byteLength - doDaiMa > BYTE_TOI_DA) return c.json({ error: 'qua-dai' }, 413);
  const kq = mauGui.safeParse(tho);
  if (!kq.success) {
    const loi = kq.error.issues[0];
    return c.json({ error: 'noi-dung', field: String(loi?.path[0] ?? ''), reason: loi?.message ?? '' }, 422);
  }

  const nay = Date.now();
  const biMat = c.env.BI_MAT_BAM!;
  // Tính cả mã của hôm qua để nửa đêm không đặt lại hạn mức.
  const [bam, bamTruoc] = await Promise.all([bamIp(biMat, c.var.ip, nay), bamIp(biMat, c.var.ip, nay - GIO_MS)]);
  const daGui = await c.env.DB.prepare('SELECT count(*) AS so FROM gioi_han WHERE bam IN (?, ?) AND tao_luc > ?')
    .bind(bam, bamTruoc, nay - GIO_MS)
    .first<number>('so');
  if ((daGui ?? 0) >= LOI_MOI_GIO) return c.json({ error: 'qua-nhieu-loi' }, 429, { 'Retry-After': '3600' });
  if (!(await kiemTurnstile(c.env, kq.data.turnstile_token))) return c.json({ error: 'turnstile' }, 403);

  await c.env.DB.batch([
    c.env.DB.prepare('INSERT INTO gioi_han (bam, tao_luc) VALUES (?, ?)').bind(bam, nay),
    c.env.DB.prepare('DELETE FROM gioi_han WHERE tao_luc < ?').bind(nay - NGAY_MS),
    c.env.DB.prepare('INSERT INTO luu_but (ten, loi, tao_luc, doi_luc) VALUES (?, ?, ?, ?)').bind(
      kq.data.name,
      kq.data.message,
      nay,
      nay,
    ),
  ]);
  c.executionCtx.waitUntil(phong(c.env).henDon());
  return c.json({ status: 'cho-duyet' }, 202);
});

app.get('/api/stats', async (c) => {
  const [dem, online] = await Promise.all([
    c.env.DB.prepare('SELECT coalesce(sum(so), 0) AS total, coalesce(sum(CASE WHEN ngay = ? THEN so END), 0) AS today FROM luot_xem')
      .bind(ngayVn(Date.now()))
      .first<{ total: number; today: number }>(),
    phong(c.env).dem(),
  ]);
  return c.json({ total: dem?.total ?? 0, today: dem?.today ?? 0, online });
});

app.get('/api/notices', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT id, tieu_de AS title, noi_dung AS body, sua_luc AS updated_at FROM thong_bao WHERE cong_bo = 1 ORDER BY sua_luc DESC LIMIT 5',
  ).all();
  return c.json({ data: results }, 200, { 'Cache-Control': 'public, max-age=60' });
});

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
    c.executionCtx.waitUntil(
      c.env.DB.prepare('INSERT INTO luot_xem (ngay, trang, so) VALUES (?, ?, 1) ON CONFLICT (ngay, trang) DO UPDATE SET so = so + 1')
        .bind(ngayVn(nay), trang)
        .run(),
    );
  }
  return tl;
});

app.get('/media/:ten{[a-f0-9]{32}\\.(?:jpg|png|webp|avif)}', async (c) => {
  const tep = await c.env.KHO_ANH.get(c.req.param('ten'));
  if (!tep) return c.json({ error: 'khong-tim-thay' }, 404);
  return new Response(tep.body, {
    headers: {
      'Content-Type': tep.httpMetadata?.contentType ?? 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
      ETag: tep.httpEtag,
    },
  });
});

app.notFound((c) => c.json({ error: 'khong-tim-thay' }, 404));
app.onError((loi, c) => {
  console.error(JSON.stringify({ loi: loi.message, duong: new URL(c.req.url).pathname }));
  return c.json({ error: 'loi-may-chu' }, 500);
});

export default app;
