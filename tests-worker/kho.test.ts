import { env, runInDurableObject } from 'cloudflare:test';
import { expect, it } from 'vitest';
import { kho } from '../src/worker/kho';
import { LUOC_DO, nangCap } from '../src/worker/luoc-do';

const DB = kho(env);

it('một lệnh hỏng thì huỷ cả lô', async () => {
  const them = DB.prepare('INSERT INTO luot_xem (ngay, trang, so) VALUES (?, ?, 1)');
  await expect(DB.batch([them.bind('2026-01-01', '/a/'), them.bind('2026-01-01', '/a/')])).rejects.toThrow('UNIQUE');
  expect(await DB.prepare("SELECT count(*) AS so FROM luot_xem WHERE trang = '/a/'").first('so')).toBe(0);
});

it('first trả null khi không có dòng, all trả mảng rỗng', async () => {
  const l = DB.prepare('SELECT ten FROM luu_but WHERE id = ?').bind(-1);
  expect(await l.first()).toBeNull();
  expect(await l.first('ten')).toBeNull();
  expect((await l.all()).results).toEqual([]);
});

it('nâng cấp chạy lại không đổi gì và không mất dữ liệu', async () => {
  await DB.prepare("INSERT INTO luot_xem (ngay, trang, so) VALUES ('2026-01-02', '/', 7)").run();
  await runInDurableObject(env.PHONG.getByName('chinh'), (_, ctx) => nangCap(ctx.storage));
  expect(await DB.prepare('SELECT count(*) AS so FROM phien_ban').first('so')).toBe(LUOC_DO.length);
  expect(await DB.prepare("SELECT so FROM luot_xem WHERE ngay = '2026-01-02'").first('so')).toBe(7);
});
