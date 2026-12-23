/** Điểm vào Worker công khai: API `/api/...`. Tệp tĩnh do Workers Static Assets phục vụ trực tiếp. */
import { Hono } from 'hono';
import { CSP_API, TIEU_DE_CHUNG } from './tieu-de';

const app = new Hono();

app.use(async (c, next) => {
  await next();
  for (const [ten, giaTri] of Object.entries(TIEU_DE_CHUNG)) c.header(ten, giaTri);
  c.header('Content-Security-Policy', CSP_API);
  if (!c.res.headers.has('Cache-Control')) c.header('Cache-Control', 'no-store');
});
app.get('/api/health', (c) => c.json({ ok: true }));
app.notFound((c) => c.json({ loi: 'khong-tim-thay' }, 404));

export default app;
