import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CAP, docToken, kiemTuongPhan, tiLe } from '../scripts/kiem-tuong-phan.ts';
import { kiemGiaoDien, kiemTep } from '../scripts/kiem-giao-dien.ts';
import remarkNgatDongTho from '../src/lib/remark-ngat-dong-tho.mjs';
import rehypeAnh, { RONG_ANH_MARKDOWN } from '../src/lib/rehype-anh.mjs';

const css = readFileSync('src/styles/tokens.css', 'utf8');

describe('tương phản token', () => {
  it('công thức WCAG: đen/trắng = 21, trùng màu = 1', () => {
    expect(tiLe('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(tiLe('#ffffcc', '#ffffcc')).toBe(1);
  });
  it('mọi cặp chữ/nền đạt ngưỡng', () => {
    expect(kiemTuongPhan(css)).toEqual([]);
    expect(CAP.length).toBeGreaterThan(30);
  });
  it('bắt được màu bản gốc 2015 không đạt (cam #FF6600 trên kem)', () => {
    const hong = css.replace(/--nh-tieu-de:\s*#[0-9a-f]{6}/i, '--nh-tieu-de: #ff6600');
    expect(kiemTuongPhan(hong).some((l) => l.includes('--nh-tieu-de'))).toBe(true);
  });
  it('cấm đen/trắng tuyệt đối', () => {
    expect(kiemTuongPhan(css + '\n:root { --x: #ffffff; }').some((l) => l.includes('tuyệt đối'))).toBe(true);
    expect(docToken(css).get('--mau-nen-kem')).toBe('#ffffcc');
  });
});

describe('cổng giao diện', () => {
  it('src hiện tại sạch', () => {
    expect(kiemGiaoDien()).toEqual([]);
  });
  it('bắt mã màu trong <style>, thuộc tính fill và style nội tuyến', () => {
    expect(kiemTep('a.astro', '<style>\n.a { color: #fff; }\n</style>')).toHaveLength(1);
    expect(kiemTep('a.css', '.a { background: rgb(0 0 0); }')).toHaveLength(1);
    expect(kiemTep('a.astro', '<rect fill="#ff0000" />')).toHaveLength(1);
    expect(kiemTep('a.astro', '<div style="width:1px"></div>')).toHaveLength(1);
    expect(kiemTep('a.astro', '<a href="#noi-dung">x</a>\n<style>\n.a { color: var(--mau-chu); }\n</style>')).toEqual([]);
  });
});

describe('plugin Markdown', () => {
  it('remark: xuống dòng trong blockquote thành break, ngoài thì giữ', () => {
    const cay = {
      type: 'root',
      children: [
        { type: 'blockquote', children: [{ type: 'paragraph', children: [{ type: 'text', value: 'câu 1\ncâu 2' }] }] },
        { type: 'paragraph', children: [{ type: 'text', value: 'a\nb' }] },
      ],
    };
    remarkNgatDongTho()(cay);
    const trich = (cay.children[0] as { children: { children: { type: string }[] }[] }).children[0]!.children;
    expect(trich.map((n) => n.type)).toEqual(['text', 'break', 'text']);
    expect((cay.children[1] as { children: { value: string }[] }).children[0]!.value).toBe('a\nb');
  });
  it('rehype: ảnh Markdown nhận cỡ mặc định, ảnh có width giữ nguyên', () => {
    const anh = { type: 'element', tagName: 'img', properties: { src: 'x.jpg' } as Record<string, unknown> };
    const anhCo = { type: 'element', tagName: 'img', properties: { src: 'y.jpg', width: 120 } as Record<string, unknown> };
    rehypeAnh()({ type: 'root', children: [anh, anhCo] });
    expect(anh.properties['width']).toBe(RONG_ANH_MARKDOWN);
    expect(anh.properties['densities']).toEqual([1, 2]);
    expect(anhCo.properties['width']).toBe(120);
  });
});
