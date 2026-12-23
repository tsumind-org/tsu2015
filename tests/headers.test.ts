import { describe, expect, it } from 'vitest';
import { kiemNoiTuyen, noiDungHeaders } from '../scripts/sinh-headers.ts';
import { CSP_LUU_BUT, CSP_TRANG } from '../src/worker/tieu-de.ts';

describe('header bảo mật', () => {
  it('CSP không có unsafe-*, trang thường không cho nguồn ngoài', () => {
    for (const csp of [CSP_TRANG, CSP_LUU_BUT]) {
      expect(csp).not.toContain('unsafe');
      expect(csp).toContain("default-src 'none'");
      expect(csp).toContain("frame-ancestors 'none'");
    }
    expect(CSP_TRANG).not.toContain('https:');
    expect(CSP_TRANG).toContain("require-trusted-types-for 'script'");
  });

  it('dòng _headers dưới giới hạn 2000 ký tự của Cloudflare', () => {
    const dong = noiDungHeaders().split('\n');
    expect(Math.max(...dong.map((d) => d.length))).toBeLessThan(2000);
    expect(dong).toContain('  ! Content-Security-Policy');
  });

  it('bắt chữ dính vào liên kết do nén HTML', () => {
    expect(kiemNoiTuyen('<p>gửi tới<a href="/x/">đây</a></p>')).toHaveLength(1);
    expect(kiemNoiTuyen('<p>gửi tới <a href="/x/">đây</a>.</p>')).toEqual([]);
    expect(kiemNoiTuyen('<p>theo <a href="/x/">giấy phép</a>\n, qua</p>')).toHaveLength(1);
  });

  it('bắt mã nội tuyến, cho qua script ngoài và JSON-LD', () => {
    expect(kiemNoiTuyen('<script>a()</script>')).toHaveLength(1);
    expect(kiemNoiTuyen('<p style="x">')).toHaveLength(1);
    expect(kiemNoiTuyen('<p onclick="x()">')).toHaveLength(1);
    expect(kiemNoiTuyen('<script type="module" src="/a.js"></script><script type="application/ld+json">{}</script>')).toEqual([]);
  });
});
