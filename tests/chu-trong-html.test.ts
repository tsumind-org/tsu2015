import { expect, it } from 'vitest';
import { chuTrongHtml } from '../scripts/sinh-tim-kiem.ts';

it('chuTrongHtml: tách khối, giải mã, bỏ script và SVG lồng nhau', () => {
  expect(chuTrongHtml('<p>Núi&nbsp;Cấm</p><p>An <b>Giang</b> &amp; Bảy Núi</p>')).toBe('Núi Cấm An Giang & Bảy Núi');
  expect(chuTrongHtml('a<svg><svg></svg><text>♪</text></svg>b')).toBe('a b');
  expect(chuTrongHtml('x<script>alert(1)</script >y<!-- z -->')).toBe('x y');
});
