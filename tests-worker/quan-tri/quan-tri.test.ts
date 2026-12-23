import { SELF, env as envChung } from 'cloudflare:test';
import { SignJWT, exportJWK, generateKeyPair } from 'jose';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { AnhSai, lamSachAnh } from '../../src/quan-tri/may-chu/anh';
import type { EnvQuanTri } from '../../src/quan-tri/may-chu/moi-truong';
import { xacThuc } from '../../src/quan-tri/may-chu/xac-thuc';
import { kho } from '../../src/worker/kho';

const env = envChung as unknown as EnvQuanTri;
const DB = kho(env);
const GOC = 'https://quan-tri.vi-du.test';
const NHOM = 'nhom-thu.cloudflareaccess.com';
const EMAIL = 'quan-tri@vi-du.test';

let khoaRieng: CryptoKey;
let khoaLa: CryptoKey;
let jwks: unknown;
beforeAll(async () => {
  const k = await generateKeyPair('RS256');
  khoaRieng = k.privateKey;
  khoaLa = (await generateKeyPair('RS256')).privateKey;
  jwks = { keys: [{ ...(await exportJWK(k.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' }] };
});
beforeEach(() => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (dich) => {
    expect(String(dich instanceof Request ? dich.url : dich)).toBe(`https://${NHOM}/cdn-cgi/access/certs`);
    return Response.json(jwks);
  });
});
afterEach(() => vi.restoreAllMocks());

interface TuyChonThe {
  aud?: string;
  iss?: string;
  email?: string;
  tuoi?: number;
  han?: number;
  khoa?: CryptoKey;
}
function the({ aud = 'aud-chinh', iss = `https://${NHOM}`, email = EMAIL, tuoi = 10, han = 3600, khoa = khoaRieng }: TuyChonThe = {}): Promise<string> {
  const nay = Math.floor(Date.now() / 1000);
  return new SignJWT(email ? { email } : {})
    .setProtectedHeader({ alg: 'RS256', kid: 'k1' })
    .setAudience(aud)
    .setIssuer(iss)
    .setIssuedAt(nay - tuoi)
    .setExpirationTime(nay + han)
    .sign(khoa);
}

async function goi(duong: string, method = 'GET', than?: unknown, tieuDe: Record<string, string> = {}): Promise<Response> {
  const jwt = await the({ aud: duong.startsWith('/api/sensitive/') ? 'aud-nhay' : 'aud-chinh' });
  const ghi = method === 'GET' ? {} : { origin: GOC, 'x-tsu2015-admin': '1' };
  const nhiPhan = than instanceof Uint8Array;
  return SELF.fetch(GOC + duong, {
    method,
    headers: { 'cf-access-jwt-assertion': jwt, ...ghi, ...(than && !nhiPhan ? { 'content-type': 'application/json' } : {}), ...tieuDe },
    ...(than ? { body: nhiPhan ? (than as Uint8Array<ArrayBuffer>) : JSON.stringify(than) } : {}),
  });
}

const themLoi = async (trangThai = 'cho'): Promise<number> =>
  (await DB.prepare("INSERT INTO luu_but (ten, loi, trang_thai, tao_luc, doi_luc) VALUES ('Bạn', 'Chào', ?, 1, 1) RETURNING id").bind(trangThai).first<number>('id'))!;

describe('xác thực', () => {
  it('không có thẻ thì mọi đường đều 403, kể cả tệp tĩnh', async () => {
    for (const d of ['/', '/index.html', '/app.js', '/api/me', '/api/audit', '/media/x', '/healthz']) {
      expect((await SELF.fetch(GOC + d)).status, d).toBe(403);
    }
  });

  it.each<[string, TuyChonThe]>([
    ['sai aud', { aud: 'website-khac' }],
    ['sai iss', { iss: 'https://ke-xau.cloudflareaccess.com' }],
    ['hết hạn', { tuoi: 7200, han: -60 }],
    ['ký bằng khoá khác', {}],
    ['email ngoài danh sách', { email: 'la@vi-du.test' }],
    ['không có email (service token)', { email: '' }],
    ['phát hành ở tương lai', { tuoi: -600 }],
  ])('%s: 403', async (ten, t) => {
    const jwt = await the(ten === 'ký bằng khoá khác' ? { khoa: khoaLa } : t);
    expect(await xacThuc(env, jwt, false)).toMatchObject({ ma: 403 });
  });

  it('thẻ alg none và thẻ rác: 403', async () => {
    const b = (o: unknown) => btoa(JSON.stringify(o)).replace(/=+$/, '');
    const none = `${b({ alg: 'none' })}.${b({ email: EMAIL, aud: 'aud-chinh', iss: `https://${NHOM}`, exp: 9e9, iat: 1 })}.`;
    expect(await xacThuc(env, none, false)).toMatchObject({ ma: 403 });
    expect(await xacThuc(env, 'rac', false)).toMatchObject({ ma: 403 });
  });

  it('thiếu cấu hình hoặc không tải được khoá thì đóng 503', async () => {
    const jwt = await the();
    for (const thieu of [{ ACCESS_AUD: '' }, { ACCESS_NHOM: '' }, { EMAIL_QUAN_TRI: ' , ' }, { ACCESS_NHOM: 'ke-xau.test' }]) {
      expect(await xacThuc({ ...env, ...thieu }, jwt, false)).toMatchObject({ ma: 503 });
    }
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('mất mạng'));
    expect(await xacThuc({ ...env, ACCESS_NHOM: 'nhom-khac.cloudflareaccess.com' }, jwt, false)).toMatchObject({ ma: 503 });
  });

  it('đường nhạy: thẻ thường hoặc quá 15 phút bị từ chối, thẻ mới thì được', async () => {
    expect(await xacThuc(env, await the(), true)).toMatchObject({ ma: 403 });
    expect(await xacThuc(env, await the({ aud: 'aud-nhay', tuoi: 16 * 60 }), true)).toEqual({ ma: 403, loi: 'can-xac-nhan-lai' });
    expect(await xacThuc(env, await the({ aud: 'aud-nhay' }), true)).toEqual({ email: EMAIL });
    const id = await themLoi();
    const tl = await goi(`/api/guestbook/${id}`, 'DELETE', { reason: 'x' });
    expect(tl.status).toBe(404);
  });

  it('thẻ đúng: trang mở được, có CSP chặt, noindex, no-store', async () => {
    const tl = await goi('/');
    expect(tl.status).toBe(200);
    expect(await tl.text()).toContain('Quản trị Tsu 2015');
    expect(tl.headers.get('content-security-policy')).toContain("require-trusted-types-for 'script'");
    expect(tl.headers.get('x-robots-tag')).toContain('noindex');
    expect(tl.headers.get('cache-control')).toBe('no-store');
  });

  it('chống yêu cầu giả từ website khác', async () => {
    const id = await themLoi();
    const sua = (h: Record<string, string>) => goi(`/api/guestbook/${id}`, 'PATCH', { status: 'approved' }, h).then((t) => t.status);
    expect(await sua({ origin: 'https://ke-xau.test' })).toBe(403);
    expect(await sua({ 'sec-fetch-site': 'cross-site' })).toBe(403);
    expect(await sua({ 'x-tsu2015-admin': '' })).toBe(403);
    expect(await sua({ 'content-type': 'application/x-www-form-urlencoded' })).toBe(415);
    expect(await DB.prepare('SELECT trang_thai FROM luu_but WHERE id = ?').bind(id).first('trang_thai')).toBe('cho');
  });
});

describe('lời lưu bút', () => {
  it('duyệt, ẩn, xoá; mỗi việc một dòng nhật ký; xoá không chép lời vào nhật ký', async () => {
    const id = await themLoi();
    expect((await goi(`/api/guestbook/${id}`, 'PATCH', { status: 'approved' })).status).toBe(200);
    const ds = await (await goi('/api/guestbook?status=approved')).json<{ data: { id: number }[]; meta: unknown }>();
    expect(ds.data.map((d) => d.id)).toContain(id);
    expect(ds.meta).toMatchObject({ page: 1, page_size: 10, total_pages: 1 });
    expect((await goi(`/api/guestbook/${id}`, 'PATCH', { status: 'hidden' })).status).toBe(200);
    expect((await goi(`/api/sensitive/guestbook/${id}`, 'DELETE', {})).status).toBe(422);
    expect((await goi(`/api/sensitive/guestbook/${id}`, 'DELETE', { reason: 'Người gửi yêu cầu' })).status).toBe(200);
    expect(await DB.prepare('SELECT count(*) AS so FROM luu_but WHERE id = ?').bind(id).first('so')).toBe(0);
    const nk = (await DB.prepare('SELECT viec, ai, chi_tiet FROM nhat_ky WHERE doi_tuong = ? ORDER BY id').bind(`luu_but/${id}`).all()).results;
    expect(nk.map((d) => d['viec'])).toEqual(['duyet-loi', 'an-loi', 'xoa-loi']);
    expect(nk.every((d) => d['ai'] === EMAIL)).toBe(true);
    expect(JSON.stringify(nk)).not.toContain('Chào');
  });
});

describe('nhật ký', () => {
  it('chuỗi băm liền mạch khi nhiều thao tác cùng lúc', async () => {
    const ids = await Promise.all(Array.from({ length: 4 }, () => themLoi()));
    const kq = await Promise.all(ids.map((id) => goi(`/api/guestbook/${id}`, 'PATCH', { status: 'approved' })));
    expect(kq.map((t) => t.status)).toEqual([200, 200, 200, 200]);
    expect(await (await goi('/api/audit/verify')).json()).toMatchObject({ ok: true, broken_id: null });
  });

  it('CSDL chặn sửa, xoá; nếu gỡ chặn để sửa thì bộ kiểm phát hiện', async () => {
    await goi(`/api/guestbook/${await themLoi()}`, 'PATCH', { status: 'approved' });
    await expect(DB.prepare("UPDATE nhat_ky SET ai = 'x'").run()).rejects.toThrow('nhat_ky chi them');
    await expect(DB.prepare('DELETE FROM nhat_ky').run()).rejects.toThrow('nhat_ky chi them');
    await DB.prepare('DROP TRIGGER nhat_ky_cam_sua').run();
    await DB.prepare("UPDATE nhat_ky SET ai = 'ke-xau' WHERE id = (SELECT max(id) FROM nhat_ky)").run();
    expect(await (await goi('/api/audit/verify')).json()).toMatchObject({ ok: false });
  });
});

describe('thông báo', () => {
  it('tạo, sửa, xoá; nội dung trống hoặc trường lạ bị từ chối', async () => {
    const tl = await goi('/api/notices', 'POST', { title: 'Chào', body: '**Xin** chào', published: true });
    expect(tl.status).toBe(201);
    const { id } = await tl.json<{ id: number }>();
    expect((await goi(`/api/notices/${id}`, 'PUT', { title: 'Mới', body: 'B', published: false })).status).toBe(200);
    expect(await DB.prepare('SELECT tieu_de, cong_bo FROM thong_bao WHERE id = ?').bind(id).first()).toEqual({ tieu_de: 'Mới', cong_bo: 0 });
    expect((await goi('/api/notices', 'POST', { title: ' ', body: 'B', published: true })).status).toBe(422);
    expect((await goi('/api/notices', 'POST', { title: 'A', body: 'B', published: true, la: 1 })).status).toBe(422);
    expect((await goi(`/api/sensitive/notices/${id}`, 'DELETE', { reason: 'Cũ' })).status).toBe(200);
    expect((await goi(`/api/notices/${id}`, 'PUT', { title: 'Mới', body: 'B', published: false })).status).toBe(404);
  });
});

// Ảnh mẫu dựng bằng tay, đủ cấu trúc để bộ làm sạch đi hết đường.
const ma = new TextEncoder();
const byte = (...m: (number[] | string | Uint8Array)[]): Uint8Array =>
  Uint8Array.from(m.flatMap((x) => (typeof x === 'string' ? Array.from(x, (c) => c.charCodeAt(0)) : Array.from(x))));
const doan = (m: number, than: Uint8Array): Uint8Array => byte([0xff, m, (than.length + 2) >> 8, (than.length + 2) & 255], than);
const exif = (huong: number): Uint8Array =>
  doan(0xe1, byte('Exif\0\0II*\0', [8, 0, 0, 0, 1, 0, 0x12, 1, 3, 0, 1, 0, 0, 0, huong, 0, 0, 0, 0, 0, 0, 0], 'GPS-BI-MAT'));
const jpeg = (huong = 1): Uint8Array =>
  byte([0xff, 0xd8], exif(huong), doan(0xfe, ma.encode('chu thich')), doan(0xdb, byte([0, 1, 2])), doan(0xda, byte([1, 2])), [1, 0xff, 0, 2, 0xff, 0xd0, 3, 0xff, 0xd9], 'DUOI-GIAU');
const khoiPng = (ten: string, than: string): Uint8Array => byte([0, 0, 0, than.length], ten, than, 'crc!');
const chuRa = (b: Uint8Array): string => new TextDecoder('latin1').decode(b);

describe('làm sạch ảnh', () => {
  it('JPEG: bỏ EXIF, GPS, chú thích, dữ liệu nối đuôi; giữ hướng chụp', () => {
    const kq = lamSachAnh(jpeg(6));
    expect(kq.loai).toBe('jpg');
    const s = chuRa(kq.duLieu);
    for (const c of ['GPS-BI-MAT', 'chu thich', 'DUOI-GIAU']) expect(s).not.toContain(c);
    expect(s).toContain('Exif');
    expect(chuRa(lamSachAnh(jpeg(1)).duLieu)).not.toContain('Exif');
    expect(lamSachAnh(kq.duLieu).duLieu).toEqual(kq.duLieu);
  });

  it('PNG: bỏ khối chữ và EXIF', () => {
    const p = byte('\x89PNG\r\n\x1a\n', khoiPng('IHDR', '1234567890123'), khoiPng('tEXt', 'Author'), khoiPng('eXIf', 'GPS'), khoiPng('IDAT', 'xx'), khoiPng('IEND', ''), 'DUOI');
    const s = chuRa(lamSachAnh(p).duLieu);
    expect(s).toContain('IDAT');
    for (const c of ['Author', 'GPS', 'DUOI']) expect(s).not.toContain(c);
  });

  it('WebP: bỏ EXIF, XMP và tắt cờ', () => {
    const k = (ten: string, than: number[]) => byte(ten, [than.length, 0, 0, 0], than);
    const than = byte('WEBP', k('VP8X', [0x0c, 0, 0, 0, 0, 0, 0, 0, 0, 0]), k('VP8 ', [1, 2]), k('EXIF', [9, 9]), k('XMP ', [8, 8]));
    const kq = lamSachAnh(byte('RIFF', [than.length, 0, 0, 0], than)).duLieu;
    expect(chuRa(kq)).not.toMatch(/EXIF|XMP/);
    expect(kq[20]).toBe(0);
    expect(new DataView(kq.buffer).getUint32(4, true)).toBe(kq.length - 8);
  });

  it('AVIF còn siêu dữ liệu, tệp cụt, tệp giả ảnh đều bị từ chối', () => {
    const hop = (ten: string, than: string) => byte([0, 0, 0, than.length + 8], ten, than);
    const avif = (meta: string) => byte(hop('ftyp', 'avif0000'), hop('meta', meta), hop('mdat', 'xx'));
    expect(lamSachAnh(avif('av01')).loai).toBe('avif');
    expect(() => lamSachAnh(avif('infeExif'))).toThrow(AnhSai);
    expect(() => lamSachAnh(jpeg().subarray(0, 60))).toThrow(AnhSai);
    expect(() => lamSachAnh(ma.encode('<svg onload=alert(1)>'))).toThrow(AnhSai);
    expect(() => lamSachAnh(new Uint8Array(0))).toThrow(AnhSai);
  });
});

describe('thư viện ảnh', () => {
  const tai = (b: Uint8Array, kieu = 'image/jpeg', alt = 'Núi') => goi(`/api/media?alt=${encodeURIComponent(alt)}`, 'POST', b, { 'content-type': kieu });

  it('tải lên, xem, xoá; loại tệp suy từ nội dung', async () => {
    const tl = await tai(jpeg(), 'image/png');
    expect(tl.status).toBe(201);
    const { name } = await tl.json<{ name: string }>();
    expect(name).toMatch(/^[a-f0-9]{32}\.jpg$/);
    const anh = await goi(`/media/${name}`);
    expect(anh.headers.get('content-type')).toBe('image/jpeg');
    expect(chuRa(new Uint8Array(await anh.arrayBuffer()))).not.toContain('GPS');
    expect((await goi(`/api/sensitive/media/${name}`, 'DELETE', { reason: 'Thử' })).status).toBe(200);
    expect(await env.KHO_ANH.head(name)).toBeNull();
  });

  it('từ chối sai kiểu, thiếu mô tả, quá 5 MB, tệp giả ảnh', async () => {
    expect((await tai(jpeg(), 'image/svg+xml')).status).toBe(415);
    expect((await tai(jpeg(), 'image/jpeg', ' ')).status).toBe(422);
    expect((await tai(new Uint8Array(5 * 1024 * 1024 + 1))).status).toBe(413);
    expect((await tai(ma.encode('GIF89a'))).status).toBe(422);
    expect((await env.KHO_ANH.list()).objects).toHaveLength(0);
  });
});
