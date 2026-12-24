import { SELF, env, runDurableObjectAlarm, runInDurableObject } from 'cloudflare:test';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { TinTrucTiep } from '../src/chung/tin';
import { bamIp } from '../src/worker/bam-ip';
import { LUOC_DO, nangCap } from '../src/worker/luoc-do';
import { TOI_DA_MOI_IP } from '../src/worker/phong-truc-tiep';

const GOC = 'https://2015.tsumind.com';
const phong = () => env.PHONG.getByName('chinh');
const sql = (cau: string) => runInDurableObject(phong(), (_, ctx) => ctx.storage.sql.exec(cau).toArray());
const soDong = async (bang: string) => (await sql(`SELECT count(*) AS so FROM ${bang}`))[0]!['so'];

beforeEach(async () => {
  for (const b of ['luu_but', 'gioi_han', 'luot_xem']) await sql(`DELETE FROM ${b}`);
});

describe('giới hạn tần suất', () => {
  it('quá 120 yêu cầu mỗi phút từ một IP thì trả 429, IP khác vẫn dùng được', async () => {
    const goi = (ip: string) => SELF.fetch(`${GOC}/api/health`, { headers: { 'cf-connecting-ip': ip } }).then((t) => t.status);
    const kq: number[] = [];
    for (let i = 0; i < 260; i++) kq.push(await goi('192.0.2.99'));
    expect(kq.slice(0, 120).every((s) => s === 200)).toBe(true);
    expect(kq).toContain(429);
    expect(await goi('192.0.2.100')).toBe(200);
  });
});

describe('không còn đường nhận dữ liệu của khách', () => {
  it.each(['/api/guestbook', '/api/notices', '/api/config', '/media/x.png'])('%s không tồn tại', async (d) => {
    expect((await SELF.fetch(GOC + d, { method: 'POST', body: '{}' })).ok).toBe(false);
    expect((await SELF.fetch(GOC + d)).status).toBe(404);
  });

  it('phản hồi API có header bảo mật', async () => {
    const tl = await SELF.fetch(`${GOC}/api/stats`);
    expect(tl.headers.get('content-security-policy')).toContain("default-src 'none'");
    expect(tl.headers.get('x-content-type-options')).toBe('nosniff');
    expect(tl.headers.get('cache-control')).toBe('no-store');
  });
});

async function noi(trang: string, ip = '203.0.113.7', them = ''): Promise<{ ws: WebSocket; tin: TinTrucTiep[] }> {
  const tl = await SELF.fetch(`${GOC}/api/live?page=${encodeURIComponent(trang)}${them}`, {
    headers: { upgrade: 'websocket', origin: GOC, 'cf-connecting-ip': ip },
  });
  expect(tl.status).toBe(101);
  const ws = tl.webSocket!;
  const tin: TinTrucTiep[] = [];
  ws.addEventListener('message', (e) => {
    tin.push(JSON.parse(e.data as string) as TinTrucTiep);
  });
  ws.accept();
  return { ws, tin };
}

describe('trực tiếp', () => {
  it('đếm người theo trang, đếm lại khi rời, cộng lượt xem', async () => {
    const a = await noi('/nui-cam/', '203.0.113.7', '&count=1');
    const b = await noi('/');
    await vi.waitFor(() => expect(a.tin.at(-1)).toEqual({ type: 'online', total: 2, page: 1 }));

    b.ws.close();
    await vi.waitFor(() => expect(a.tin.at(-1)).toEqual({ type: 'online', total: 1, page: 1 }));
    await vi.waitFor(async () => {
      expect(await (await SELF.fetch(`${GOC}/api/stats`)).json()).toMatchObject({ total: 1, today: 1 });
    });
    a.ws.close();
  });

  it('chặn nguồn lạ, trang không có thật, yêu cầu thường', async () => {
    const goi = (duong: string, h: Record<string, string>) => SELF.fetch(GOC + duong, { headers: h }).then((t) => t.status);
    const ws = { upgrade: 'websocket' };
    expect(await goi('/api/live?page=/', { ...ws, origin: 'https://ke-xau.test' })).toBe(403);
    expect(await goi('/api/live?page=/khong-co/', { ...ws, origin: GOC })).toBe(400);
    expect(await goi('/api/live?page=//ke-xau.test/', { ...ws, origin: GOC })).toBe(400);
    expect(await goi('/api/live?page=/', { origin: GOC })).toBe(426);
    expect(await soDong('luot_xem')).toBe(0);
  });

  it('giới hạn số kết nối mỗi IP', async () => {
    const ds = [];
    for (let i = 0; i < TOI_DA_MOI_IP; i++) ds.push(await noi('/', '192.0.2.50'));
    const them = await SELF.fetch(`${GOC}/api/live?page=/`, {
      headers: { upgrade: 'websocket', origin: GOC, 'cf-connecting-ip': '192.0.2.50' },
    });
    expect(them.status).toBe(429);
    ds.forEach((k) => k.ws.close());
  });
});

describe('dữ liệu', () => {
  it('nâng từ bản 2 lên bản 3 xoá lời gửi qua biểu mẫu cũ, giữ lượt xem', async () => {
    await sql('DELETE FROM phien_ban WHERE so > 2');
    await sql("INSERT INTO luu_but (ten, loi, tao_luc, doi_luc) VALUES ('a', 'x', 1, 1)");
    await sql("INSERT INTO luot_xem VALUES ('2026-12-24', '/', 5)");
    await runInDurableObject(phong(), (_, ctx) => nangCap(ctx.storage));
    expect(await soDong('luu_but')).toBe(0);
    expect(await sql('SELECT so FROM luot_xem')).toEqual([{ so: 5 }]);
    expect(await soDong('phien_ban')).toBe(LUOC_DO.length);
  });

  it('chạy nâng cấp lần nữa thì không làm gì', async () => {
    await sql("INSERT INTO luot_xem VALUES ('2026-12-24', '/', 5)");
    await runInDurableObject(phong(), (_, ctx) => nangCap(ctx.storage));
    expect(await soDong('phien_ban')).toBe(LUOC_DO.length);
    expect(await soDong('luot_xem')).toBe(1);
  });

  it('lượt dọn cuối xoá mã băm IP còn sót, không đụng lượt xem', async () => {
    await sql("INSERT INTO gioi_han VALUES ('m', 1)");
    await sql("INSERT INTO luot_xem VALUES ('2026-12-24', '/', 5)");
    await runInDurableObject(phong(), (_, ctx) => ctx.storage.setAlarm(Date.now() + 60_000));
    expect(await runDurableObjectAlarm(phong())).toBe(true);
    expect(await soDong('gioi_han')).toBe(0);
    expect(await soDong('luot_xem')).toBe(1);
  });

  it('mã băm IP đổi theo ngày', async () => {
    const [a, b, c] = await Promise.all([bamIp('x', '1.1.1.1', 0), bamIp('x', '1.1.1.1', 1000), bamIp('x', '1.1.1.1', 86_400_000)]);
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(a).toMatch(/^[0-9a-f]{64}$/);
  });
});
