import { describe, expect, it } from 'vitest';
import { chuTrongHtml, docTrang } from '../scripts/sinh-tim-kiem';
import { boDau, lechChu, tim, type MucTim } from '../src/chung/tim-kiem';
import { duLieuCauTruc, jsonAnToan } from '../src/lib/du-lieu-cau-truc';

const muc = (u: string, t: string, b: string): MucTim => ({ u, t, d: 'mô tả', b, tn: boDau(t), bn: boDau(b) });
const DS = [
  muc('/a/', 'Giới thiệu', 'Khu du lịch Núi Cấm ở An Giang, có đường cáp treo.'),
  muc('/b/', 'Núi Cấm', 'Trang chủ website.'),
  muc('/c/', 'Thư viện', 'Thu viên bi nằm cạnh đèn đỏ.'),
];
const ra = (q: string): string[] => tim(DS, q).map((k) => k.muc.u);

describe('tìm kiếm', () => {
  it('không dấu, có dấu, hoa thường, đ và d', () => {
    expect(ra('nui cam')).toEqual(['/b/', '/a/']);
    expect(ra('NÚI CẤM')).toEqual(['/b/', '/a/']);
    expect(ra('duong cap treo')).toEqual(['/a/']);
    expect(ra('đường')).toEqual(['/a/']);
    expect(ra('khongco')).toEqual([]);
    expect(ra('  ')).toEqual([]);
  });

  it('khớp cả dấu xếp trên khớp bỏ dấu', () => {
    const ds = [muc('/x/', 'A', 'thu vien'), muc('/y/', 'A', 'thư viện')];
    expect(tim(ds, 'thư viện').map((k) => k.muc.u)).toEqual(['/y/', '/x/']);
    expect(tim(ds, 'thu vien').map((k) => k.muc.u)).toEqual(['/x/', '/y/']);
  });

  it('từ gõ lồng nhau không làm đoạn tô sáng chồng nhau', () => {
    const [k] = tim([muc('/x/', 'A', 'aa')], 'aa a');
    expect(k!.to).toEqual([[0, 2]]);
  });

  it('khoảng cách sửa chữ vượt trần thì trả trần cộng một', () => {
    expect(lechChu('abcde', 'xy', 3)).toBe(4);
    expect(lechChu('xy', 'abcde', 3)).toBe(4);
  });

  it('chấp nhận gõ sai một ký tự ở từ dài', () => {
    expect(ra('websitw')).toEqual(['/b/']);
    expect(lechChu('abc', 'abd', 1)).toBe(1);
    expect(lechChu('abc', 'xyz', 1)).toBe(2);
  });

  it('tô sáng đúng chỗ dù chữ gốc có dấu', () => {
    const [k] = tim(DS.slice(0, 1), 'nui cam');
    expect(k!.to.map(([a, b]) => k!.trich.slice(a, b))).toEqual(['Núi Cấm']);
    const dai = muc('/d/', 'D', `${'chữ '.repeat(60)}Núi Cấm ${'chữ '.repeat(60)}`);
    const [d] = tim([dai], 'nui cam');
    expect(d!.to.map(([a, b]) => d!.trich.slice(a, b))).toEqual(['Núi Cấm']);
    expect(d!.trich.length).toBeLessThan(180);
  });

  it('bỏ dấu giữ nguyên độ dài', () => {
    for (const c of ['Đường lên Núi Cấm', 'Ưu tư\u0323', 'ẞß ŉ', '😀 ấ']) expect(boDau(c)).toHaveLength(c.normalize('NFC').length);
  });
});

describe('chỉ mục và dữ liệu có cấu trúc', () => {
  it('lấy chữ trong main, bỏ script và thực thể', () => {
    expect(chuTrongHtml('<p>A &amp; B</p><script>x</script><b>C</b>D')).toBe('A & B CD');
    const html = '<title>T - Tsu 2015</title><meta name="description" content="M"><main id="x"><p>Núi</p></main>';
    expect(docTrang('/t/', html)).toMatchObject({ u: '/t/', t: 'T', d: 'M', b: 'Núi', bn: 'nui' });
    expect(docTrang('/t/', '<meta name="robots" content="noindex" />')).toBeUndefined();
  });

  it('đúng loại theo trang; JSON không đóng được thẻ script', () => {
    const loai = (d: string) => duLieuCauTruc('https://2015.tsumind.com', d, 'T', 'M').map((o) => (o as { '@type': string })['@type']);
    expect(loai('/')).toEqual(['WebSite']);
    expect(loai('/nui-cam/tin-tuc/')).toEqual(['BreadcrumbList', 'CreativeWork']);
    expect(loai('/effects/')).toEqual(['BreadcrumbList']);
    expect(jsonAnToan({ a: '</script>' })).not.toContain('</script>');
  });
});
