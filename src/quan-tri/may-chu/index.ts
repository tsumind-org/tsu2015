/** Worker quản trị (ADR-0004): tách hẳn Worker công khai, chạy trước mọi tệp tĩnh, đứng sau Cloudflare Access. */
import { Hono, type Context } from 'hono';
import { z } from 'zod';
import { chuanHoa, type LoiLuuBut } from '../../chung/luu-but';
import { mocTrang } from '../../chung/moc-trang';
import { kho, phong } from '../../worker/kho';
import { CSP_API, TIEU_DE_CHUNG } from '../../worker/tieu-de';
import { CSP_QUAN_TRI } from '../csp';
import { AnhSai, BYTE_ANH_TOI_DA, KIEU, lamSachAnh } from './anh';
import type { EnvQuanTri } from './moi-truong';
import { ghiKemNhatKy, kiemChuoi } from './nhat-ky';
import { xacThuc } from './xac-thuc';

type Bien = { Bindings: EnvQuanTri; Variables: { email: string } };
type C = Context<Bien>;

/** Đường nhạy (xoá) đòi JWT của ứng dụng Access thứ hai, đăng nhập trong 15 phút gần nhất. */
export const DUONG_NHAY = '/api/sensitive/';
/** Header riêng: biểu mẫu và liên kết từ website khác không gửi được. */
export const HEADER_GHI = 'x-tsu2015-admin';
const JSON_TOI_DA = 32 * 1024;

const app = new Hono<Bien>();

app.use(async (c, next) => {
  await next();
  const laHtml = c.res.headers.get('content-type')?.startsWith('text/html');
  // Phản hồi của ASSETS có header bất biến nên tạo bản sao trước khi đặt.
  c.res = new Response(c.res.body, c.res);
  for (const [ten, giaTri] of Object.entries(TIEU_DE_CHUNG)) c.res.headers.set(ten, giaTri);
  c.res.headers.set('Content-Security-Policy', laHtml ? CSP_QUAN_TRI : CSP_API);
  c.res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  c.res.headers.set('Referrer-Policy', 'no-referrer');
  c.res.headers.set('Cache-Control', 'no-store');
});

app.use(async (c, next) => {
  const duong = new URL(c.req.url).pathname;
  const kq = await xacThuc(c.env, c.req.header('cf-access-jwt-assertion'), duong.startsWith(DUONG_NHAY));
  if ('ma' in kq) return c.json({ error: kq.loi }, kq.ma);
  c.set('email', kq.email);
  if (!(await c.env.GIOI_HAN.limit({ key: kq.email })).success) return c.json({ error: 'qua-nhieu-yeu-cau' }, 429, { 'Retry-After': '60' });

  if (c.req.method !== 'GET' && c.req.method !== 'HEAD') {
    const nguon = new URL(c.req.url).origin;
    const site = c.req.header('sec-fetch-site');
    if (c.req.header('origin') !== nguon || (site && site !== 'same-origin') || c.req.header(HEADER_GHI) !== '1') {
      return c.json({ error: 'sai-nguon' }, 403);
    }
  }
  return next();
});

async function docJson<T extends z.ZodType>(c: C, mau: T): Promise<z.infer<T> | Response> {
  if (!/^application\/json\b/i.test(c.req.header('content-type') ?? '')) return c.json({ error: 'sai-kieu' }, 415);
  const than = await c.req.text();
  if (than.length > JSON_TOI_DA) return c.json({ error: 'qua-dai' }, 413);
  let tho: unknown;
  try {
    tho = JSON.parse(than);
  } catch {
    return c.json({ error: 'json-sai' }, 400);
  }
  const kq = mau.safeParse(tho);
  return kq.success ? kq.data : c.json({ error: 'noi-dung', field: String(kq.error.issues[0]?.path[0] ?? '') }, 422);
}

const vanBan = (toiDa: number) => z.string().max(toiDa * 2).transform(chuanHoa).pipe(z.string().min(1).max(toiDa));
const mauLyDo = z.strictObject({ reason: vanBan(200) });
const mauThongBao = z.strictObject({ title: vanBan(120), body: vanBan(4000), published: z.boolean() });
const TRANG_THAI = { pending: 'cho', approved: 'duyet', hidden: 'an' } as const;
type TrangThai = keyof typeof TRANG_THAI;
const laTrangThai = (t: string | undefined): t is TrangThai => t !== undefined && Object.hasOwn(TRANG_THAI, t);

/** Danh sách phân trang theo DATA_TABLE.md mục 8. `bang`, `cot`, `loc` là chuỗi cố định trong mã, không nhận từ yêu cầu. */
async function danhSach(c: C, cot: string, bang: string, sap: string, loc = '', thamSo: (string | number)[] = []): Promise<Response> {
  const co = mocTrang(c.req.query('page_size'));
  if (co >= 100 && !(await c.env.GIOI_HAN_LON.limit({ key: c.var.email })).success) {
    return c.json({ error: 'qua-nhieu-yeu-cau' }, 429, { 'Retry-After': '60' });
  }
  const p = Number(c.req.query('page') ?? 1);
  const trang = Number.isSafeInteger(p) && p >= 1 && p <= 1_000_000 ? p : 1;
  const [dem, dong] = await kho(c.env).batch<Record<string, unknown>>([
    kho(c.env).prepare(`SELECT count(*) AS so FROM ${bang} ${loc}`).bind(...thamSo),
    kho(c.env).prepare(`SELECT ${cot} FROM ${bang} ${loc} ORDER BY ${sap} LIMIT ? OFFSET ?`).bind(...thamSo, co, (trang - 1) * co),
  ]);
  const total = Number(dem!.results[0]!['so']);
  return c.json({ data: dong!.results, meta: { total, page: trang, page_size: co, total_pages: Math.ceil(total / co) } });
}

app.get('/healthz', (c) => c.json({ ok: true }));
app.get('/api/me', (c) => c.json({ email: c.var.email }));

// Lời lưu bút -------------------------------------------------------------------------------------------------------

app.get('/api/guestbook', (c) => {
  const t = c.req.query('status');
  const tt = laTrangThai(t) ? t : 'pending';
  return danhSach(c, 'id, ten AS name, loi AS message, trang_thai AS status, tao_luc AS created_at', 'luu_but', 'id DESC', 'WHERE trang_thai = ?', [
    TRANG_THAI[tt],
  ]);
});

const layLoi = (c: C, id: number) =>
  kho(c.env).prepare('SELECT id, ten AS name, loi AS message, tao_luc AS created_at, trang_thai AS status FROM luu_but WHERE id = ?')
    .bind(id)
    .first<LoiLuuBut & { status: string }>();

app.patch('/api/guestbook/:id{[0-9]{1,15}}', async (c) => {
  const d = await docJson(c, z.strictObject({ status: z.enum(['approved', 'hidden']) }));
  if (d instanceof Response) return d;
  const loi = await layLoi(c, Number(c.req.param('id')));
  if (!loi) return c.json({ error: 'khong-tim-thay' }, 404);
  const moi = TRANG_THAI[d.status];
  if (loi.status === moi) return c.json({ ok: true });
  await ghiKemNhatKy(
    kho(c.env),
    [kho(c.env).prepare('UPDATE luu_but SET trang_thai = ?, doi_luc = ? WHERE id = ?').bind(moi, Date.now(), loi.id)],
    { ai: c.var.email, viec: d.status === 'approved' ? 'duyet-loi' : 'an-loi', doiTuong: `luu_but/${loi.id}`, chiTiet: { tu: loi.status, sang: moi } },
  );
  const { status: _, ...entry } = loi;
  c.executionCtx.waitUntil(
    (async () => {
      if (moi === 'duyet') return phong(c.env).phatLoi(entry);
      await phong(c.env).goLoi(loi.id);
      return phong(c.env).henDon();
    })(),
  );
  return c.json({ ok: true });
});

app.delete('/api/sensitive/guestbook/:id{[0-9]{1,15}}', async (c) => {
  const d = await docJson(c, mauLyDo);
  if (d instanceof Response) return d;
  const loi = await layLoi(c, Number(c.req.param('id')));
  if (!loi) return c.json({ error: 'khong-tim-thay' }, 404);
  // Không chép nội dung lời vào nhật ký: đã xoá là xoá hẳn (quyền xoá dữ liệu cá nhân).
  await ghiKemNhatKy(kho(c.env), [kho(c.env).prepare('DELETE FROM luu_but WHERE id = ?').bind(loi.id)], {
    ai: c.var.email,
    viec: 'xoa-loi',
    doiTuong: `luu_but/${loi.id}`,
    chiTiet: { ly_do: d.reason },
  });
  c.executionCtx.waitUntil(Promise.resolve(phong(c.env).goLoi(loi.id)));
  return c.json({ ok: true });
});

// Thông báo ---------------------------------------------------------------------------------------------------------

app.get('/api/notices', (c) =>
  danhSach(c, 'id, tieu_de AS title, noi_dung AS body, cong_bo AS published, sua_luc AS updated_at', 'thong_bao', 'id DESC'),
);

app.post('/api/notices', async (c) => {
  const d = await docJson(c, mauThongBao);
  if (d instanceof Response) return d;
  const nay = Date.now();
  const [kq] = await ghiKemNhatKy(
    kho(c.env),
    [
      kho(c.env).prepare('INSERT INTO thong_bao (tieu_de, noi_dung, cong_bo, tao_luc, sua_luc) VALUES (?, ?, ?, ?, ?) RETURNING id').bind(
        d.title,
        d.body,
        Number(d.published),
        nay,
        nay,
      ),
    ],
    { ai: c.var.email, viec: 'tao-thong-bao', doiTuong: 'thong_bao', chiTiet: { tieu_de: d.title, cong_bo: d.published } },
  );
  return c.json({ id: (kq!.results[0] as { id: number }).id }, 201);
});

const coThongBao = (c: C, id: string) =>
  kho(c.env).prepare('SELECT tieu_de, cong_bo FROM thong_bao WHERE id = ?').bind(Number(id)).first<{ tieu_de: string; cong_bo: number }>();

app.put('/api/notices/:id{[0-9]{1,15}}', async (c) => {
  const d = await docJson(c, mauThongBao);
  if (d instanceof Response) return d;
  const id = c.req.param('id');
  const cu = await coThongBao(c, id);
  if (!cu) return c.json({ error: 'khong-tim-thay' }, 404);
  await ghiKemNhatKy(
    kho(c.env),
    [
      kho(c.env).prepare('UPDATE thong_bao SET tieu_de = ?, noi_dung = ?, cong_bo = ?, sua_luc = ? WHERE id = ?').bind(
        d.title,
        d.body,
        Number(d.published),
        Date.now(),
        Number(id),
      ),
    ],
    { ai: c.var.email, viec: 'sua-thong-bao', doiTuong: `thong_bao/${id}`, chiTiet: { truoc: cu, sau: { tieu_de: d.title, cong_bo: Number(d.published) } } },
  );
  return c.json({ ok: true });
});

app.delete('/api/sensitive/notices/:id{[0-9]{1,15}}', async (c) => {
  const d = await docJson(c, mauLyDo);
  if (d instanceof Response) return d;
  const id = c.req.param('id');
  const cu = await coThongBao(c, id);
  if (!cu) return c.json({ error: 'khong-tim-thay' }, 404);
  await ghiKemNhatKy(kho(c.env), [kho(c.env).prepare('DELETE FROM thong_bao WHERE id = ?').bind(Number(id))], {
    ai: c.var.email,
    viec: 'xoa-thong-bao',
    doiTuong: `thong_bao/${id}`,
    chiTiet: { ly_do: d.reason, tieu_de: cu.tieu_de },
  });
  return c.json({ ok: true });
});

// Thư viện ảnh ------------------------------------------------------------------------------------------------------

app.get('/api/media', (c) => danhSach(c, 'ten AS name, loai AS type, byte AS bytes, mo_ta AS alt, tao_luc AS created_at', 'anh', 'tao_luc DESC, ten'));

app.post('/api/media', async (c) => {
  if (!/^image\/(jpeg|png|webp|avif)$/i.test(c.req.header('content-type') ?? '')) return c.json({ error: 'sai-kieu' }, 415);
  const moTa = vanBan(200).safeParse(c.req.query('alt') ?? '');
  if (!moTa.success) return c.json({ error: 'noi-dung', field: 'alt' }, 422);
  if (Number(c.req.header('content-length') ?? 0) > BYTE_ANH_TOI_DA) return c.json({ error: 'qua-dai' }, 413);
  const than = new Uint8Array(await c.req.arrayBuffer());
  if (than.length > BYTE_ANH_TOI_DA) return c.json({ error: 'qua-dai' }, 413);
  let kq;
  try {
    kq = lamSachAnh(than);
  } catch (e) {
    if (e instanceof AnhSai) return c.json({ error: 'anh-sai', reason: e.message }, 422);
    throw e;
  }
  const ten = `${crypto.randomUUID().replaceAll('-', '')}.${kq.loai}`;
  await c.env.KHO_ANH.put(ten, kq.duLieu, { httpMetadata: { contentType: KIEU[kq.loai] } });
  try {
    await ghiKemNhatKy(
      kho(c.env),
      [
        kho(c.env).prepare('INSERT INTO anh (ten, loai, byte, mo_ta, tao_luc) VALUES (?, ?, ?, ?, ?)').bind(
          ten,
          KIEU[kq.loai],
          kq.duLieu.length,
          moTa.data,
          Date.now(),
        ),
      ],
      { ai: c.var.email, viec: 'tai-anh', doiTuong: `anh/${ten}`, chiTiet: { byte: kq.duLieu.length, mo_ta: moTa.data } },
    );
  } catch (e) {
    await c.env.KHO_ANH.delete(ten);
    throw e;
  }
  return c.json({ name: ten }, 201);
});

const TEN_ANH = ':ten{[a-f0-9]{32}\\.(?:jpg|png|webp|avif)}';

app.get(`/media/${TEN_ANH}`, async (c) => {
  const tep = await c.env.KHO_ANH.get(c.req.param('ten'));
  if (!tep) return c.json({ error: 'khong-tim-thay' }, 404);
  return new Response(tep.body, { headers: { 'Content-Type': tep.httpMetadata?.contentType ?? 'application/octet-stream' } });
});

app.delete(`/api/sensitive/media/${TEN_ANH}`, async (c) => {
  const d = await docJson(c, mauLyDo);
  if (d instanceof Response) return d;
  const ten = c.req.param('ten');
  const cu = await kho(c.env).prepare('SELECT mo_ta FROM anh WHERE ten = ?').bind(ten).first<string>('mo_ta');
  if (cu === null) return c.json({ error: 'khong-tim-thay' }, 404);
  await c.env.KHO_ANH.delete(ten);
  await ghiKemNhatKy(kho(c.env), [kho(c.env).prepare('DELETE FROM anh WHERE ten = ?').bind(ten)], {
    ai: c.var.email,
    viec: 'xoa-anh',
    doiTuong: `anh/${ten}`,
    chiTiet: { ly_do: d.reason, mo_ta: cu },
  });
  return c.json({ ok: true });
});

// Nhật ký -----------------------------------------------------------------------------------------------------------

app.get('/api/audit', (c) => danhSach(c, 'id, luc AS at, ai AS actor, viec AS action, doi_tuong AS target, chi_tiet AS detail', 'nhat_ky', 'id DESC'));
app.get('/api/audit/verify', async (c) => c.json(await kiemChuoi(kho(c.env))));

/** Mở trong tab mới để Access đòi đăng nhập lại; tới được đây nghĩa là phiên 15 phút đã sẵn sàng. */
app.get('/api/sensitive/session', (c) => c.text('Đã xác nhận. Bạn có thể đóng tab này và làm tiếp trong 15 phút.'));

app.all('/api/*', (c) => c.json({ error: 'khong-tim-thay' }, 404));
app.get('*', (c) => c.env.ASSETS.fetch(c.req.raw));
app.notFound((c) => c.json({ error: 'khong-tim-thay' }, 404));
app.onError((loi, c) => {
  console.error(JSON.stringify({ loi: loi.message, duong: new URL(c.req.url).pathname }));
  return c.json({ error: 'loi-may-chu' }, 500);
});

export default app;
