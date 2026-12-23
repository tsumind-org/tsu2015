import { SELF, env, runDurableObjectAlarm } from 'cloudflare:test';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { TinTrucTiep } from '../src/chung/luu-but';
import { bamIp } from '../src/worker/bam-ip';
import { TOI_DA_MOI_IP } from '../src/worker/phong-truc-tiep';
import { kho } from '../src/worker/kho';

const DB = kho(env);

const GOC = 'https://2015.tsumind.com';
const HOP_LE = { name: 'Bạn cũ THK5', message: 'Nhớ giờ thực hành năm ấy!', turnstile_token: 'ma' };

function gui(than: unknown, tieuDe: Record<string, string> = {}, ip = '203.0.113.7'): Promise<Response> {
  return SELF.fetch(`${GOC}/api/guestbook`, {
    method: 'POST',
    headers: { origin: GOC, 'content-type': 'application/json', 'cf-connecting-ip': ip, ...tieuDe },
    body: typeof than === 'string' ? than : JSON.stringify(than),
  });
}

const soDong = (bang: 'luu_but' | 'gioi_han' | 'luot_xem') => DB.prepare(`SELECT count(*) AS so FROM ${bang}`).first<number>('so');
const phong = () => env.PHONG.getByName('chinh');

let turnstile: { success: boolean; hostname?: string; action?: string };
beforeEach(async () => {
  turnstile = { success: true, hostname: '2015.tsumind.com', action: 'luu-but' };
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (dich) => {
    expect(String(dich)).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify');
    return Response.json(turnstile);
  });
  await DB.batch(['luu_but', 'gioi_han', 'luot_xem'].map((b) => DB.prepare(`DELETE FROM ${b}`)));
});
afterEach(() => vi.restoreAllMocks());

describe('gửi lời lưu bút', () => {
  it('lời hợp lệ vào hàng chờ và chưa hiện công khai', async () => {
    expect((await gui(HOP_LE)).status).toBe(202);
    expect(await DB.prepare('SELECT ten, loi, trang_thai FROM luu_but').first()).toEqual({
      ten: HOP_LE.name,
      loi: HOP_LE.message,
      trang_thai: 'cho',
    });
    const ds = await (await SELF.fetch(`${GOC}/api/guestbook`)).json();
    expect(ds).toEqual({ data: [], meta: { page_size: 10, has_more: false, next_cursor: null } });
  });

  it('tối đa 3 lời mỗi giờ mỗi IP; IP khác không bị ảnh hưởng', async () => {
    for (let i = 0; i < 3; i++) expect((await gui(HOP_LE)).status).toBe(202);
    const tl = await gui(HOP_LE);
    expect(tl.status).toBe(429);
    expect(tl.headers.get('retry-after')).toBe('3600');
    expect((await gui(HOP_LE, {}, '203.0.113.8')).status).toBe(202);
  });

  it('không lưu IP thô ở bất kỳ bảng nào', async () => {
    await gui(HOP_LE, {}, '198.51.100.23');
    const tatCa = await Promise.all(['luu_but', 'gioi_han', 'luot_xem'].map((b) => DB.prepare(`SELECT * FROM ${b}`).all()));
    expect(JSON.stringify(tatCa.map((t) => t.results))).not.toContain('198.51.100.23');
    expect(await soDong('gioi_han')).toBe(1);
  });

  it.each([
    ['HTML', { ...HOP_LE, message: 'chào <b>bạn</b>' }, 'html'],
    ['thẻ script', { ...HOP_LE, message: '< script>alert(1)</script>' }, 'html'],
    ['liên kết', { ...HOP_LE, message: 'xem https://vi-du.test' }, 'lien-ket'],
    ['tên miền trần', { ...HOP_LE, name: 'shop-re.xyz' }, 'lien-ket'],
    ['liên kết giấu bằng ký tự vô hình', { ...HOP_LE, message: 'xem www\u200b.vidu' }, 'lien-ket'],
    ['từ thô tục', { ...HOP_LE, message: 'ĐMM' }, 'tho-tuc'],
  ])('từ chối %s', async (_, than, lyDo) => {
    const tl = await gui(than);
    expect(tl.status).toBe(422);
    expect(await tl.json()).toMatchObject({ error: 'noi-dung', reason: lyDo });
    expect(await soDong('luu_but')).toBe(0);
  });

  it('từ chối quá dài, trống, trường lạ, JSON hỏng, sai kiểu, sai nguồn', async () => {
    expect((await gui({ ...HOP_LE, message: 'a'.repeat(501) })).status).toBe(422);
    expect((await gui({ ...HOP_LE, name: ' \u200b ' })).status).toBe(422);
    expect((await gui({ ...HOP_LE, trang_thai: 'duyet' })).status).toBe(422);
    expect((await gui({ ...HOP_LE, message: 'ă'.repeat(1500) })).status).toBe(413);
    expect((await gui('{')).status).toBe(400);
    expect((await gui(HOP_LE, { 'content-type': 'text/plain' })).status).toBe(415);
    expect((await gui(HOP_LE, { origin: 'https://ke-xau.test' })).status).toBe(403);
    expect(await soDong('luu_but')).toBe(0);
  });

  it('Turnstile hỏng, hoặc mã lấy từ website khác, đều bị từ chối', async () => {
    turnstile = { success: false };
    expect((await gui(HOP_LE)).status).toBe(403);
    turnstile = { success: true, hostname: 'ke-xau.test', action: 'luu-but' };
    expect((await gui(HOP_LE)).status).toBe(403);
    expect(await soDong('luu_but')).toBe(0);
  });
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

describe('đọc sổ', () => {
  it('chỉ trả lời đã duyệt, phân trang con trỏ, số bản ghi quy về mốc chuẩn', async () => {
    const them = DB.prepare('INSERT INTO luu_but (ten, loi, trang_thai, tao_luc, doi_luc) VALUES (?, ?, ?, 1, 1)');
    await DB.batch([
      ...Array.from({ length: 12 }, (_, i) => them.bind(`n${i}`, 'x', 'duyet')),
      them.bind('cho', 'x', 'cho'),
      them.bind('an', 'x', 'an'),
    ]);
    type Trang = { data: { id: number; name: string }[]; meta: { next_cursor: number; has_more: boolean; page_size: number } };
    const t1 = await (await SELF.fetch(`${GOC}/api/guestbook?page_size=15`)).json<Trang>();
    expect(t1.meta).toMatchObject({ page_size: 10, has_more: true });
    const t2 = await (await SELF.fetch(`${GOC}/api/guestbook?cursor=${t1.meta.next_cursor}`)).json<Trang>();
    const ten = [...t1.data, ...t2.data].map((d) => d.name);
    expect(ten).toEqual(Array.from({ length: 12 }, (_, i) => `n${11 - i}`));
    expect(t2.meta.has_more).toBe(false);
    expect((await SELF.fetch(`${GOC}/api/guestbook?cursor=abc`)).status).toBe(400);
  });

  it('phản hồi có header bảo mật', async () => {
    const tl = await SELF.fetch(`${GOC}/api/guestbook`);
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
  it('đếm người theo trang, phát lời mới duyệt tới mọi kết nối < 300 ms, đếm lại khi rời', async () => {
    const a = await noi('/nui-cam/', '203.0.113.7', '&count=1');
    const b = await noi('/');
    await vi.waitFor(() => expect(a.tin.at(-1)).toEqual({ type: 'online', total: 2, page: 1 }));

    const entry = { id: 1, name: 'A', message: 'B', created_at: 1 };
    const luc = Date.now();
    await phong().phatLoi(entry);
    await vi.waitFor(() => {
      for (const k of [a, b]) expect(k.tin).toContainEqual({ type: 'entry', entry });
    });
    expect(Date.now() - luc).toBeLessThan(300);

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

describe('dọn dữ liệu', () => {
  it('alarm xoá mã băm quá 24 giờ và lời ẩn quá 30 ngày, giữ phần còn lại', async () => {
    const nay = Date.now();
    const ngay = 86_400_000;
    await DB.batch([
      DB.prepare('INSERT INTO gioi_han VALUES (?, ?), (?, ?)').bind('cu', nay - ngay - 1, 'moi', nay),
      DB.prepare("INSERT INTO luu_but (ten, loi, trang_thai, tao_luc, doi_luc) VALUES ('a','x','an',1,?), ('b','x','an',1,?), ('c','x','duyet',1,1)")
        .bind(nay - 31 * ngay, nay),
    ]);
    await phong().henDon();
    expect(await runDurableObjectAlarm(phong())).toBe(true);
    expect((await DB.prepare('SELECT bam FROM gioi_han').all()).results).toEqual([{ bam: 'moi' }]);
    expect((await DB.prepare('SELECT ten FROM luu_but ORDER BY ten').all()).results).toEqual([{ ten: 'b' }, { ten: 'c' }]);
  });

  it('mã băm IP đổi theo ngày', async () => {
    const [a, b, c] = await Promise.all([bamIp('x', '1.1.1.1', 0), bamIp('x', '1.1.1.1', 1000), bamIp('x', '1.1.1.1', 86_400_000)]);
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(a).toMatch(/^[0-9a-f]{64}$/);
  });
});
