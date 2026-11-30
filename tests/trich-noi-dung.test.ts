import { parse } from 'parse5';
import { describe, expect, it } from 'vitest';
import { donMarkdown, kiemKe, sangMarkdown } from '../scripts/trich-noi-dung.ts';

const md = (html: string) => {
  const doc = parse(`<body>${html}</body>`);
  return donMarkdown(sangMarkdown(doc, 'TrangChu.html'));
};

describe('sangMarkdown', () => {
  it('chuyển thẻ định dạng 2015 sang Markdown', () => {
    expect(md('<b>Đậm</b> và <i>nghiêng</i><br>dòng 2')).toBe('**Đậm** và _nghiêng_\ndòng 2');
    expect(md('<h1>Tiêu đề</h1>')).toBe('## Tiêu đề');
    expect(md('<font color="#0000FF">Chữ xanh</font>')).toBe('Chữ xanh');
  });

  it('bỏ hẳn script, iframe, embed, biểu mẫu và nhạc nền', () => {
    const ra = md(
      '<script>alert(1)</script><iframe src="https://x"></iframe><embed src="a.swf"><bgsound src="n.mp3">' +
        '<form><input value="bí mật"><textarea>abc</textarea></form>Giữ lại',
    );
    expect(ra).toBe('Giữ lại');
  });

  it('bỏ liên kết rỗng/javascript nhưng giữ chữ', () => {
    expect(md('<a href="javascript:hide()">Ẩn</a> <a href="#">Mục</a>')).toBe('Ẩn Mục');
  });
});

describe('kiemKe', () => {
  it('liệt kê ảnh, Flash, nhạc, iframe, liên kết ngoài (không trùng)', () => {
    const doc = parse(
      '<body><img src="image/a.jpg"><img src="image/a.jpg"><table><tr><td background="image/n.jpg"></td></tr></table>' +
        '<embed src="data/x.swf"><bgsound src="nhac/b.mp3"><iframe src="https://maps.example/embed"></iframe>' +
        '<a href="https://example.com">x</a><a href="TrangChu.html">y</a></body>',
    );
    const kk = kiemKe(doc, 'Su-KTlan2/TrangChu.html');
    expect(kk.anh).toEqual(['Su-KTlan2/image/a.jpg', 'Su-KTlan2/image/n.jpg']);
    expect(kk.flash).toEqual(['Su-KTlan2/data/x.swf']);
    expect(kk.nhac).toEqual(['Su-KTlan2/nhac/b.mp3']);
    expect(kk.iframe).toHaveLength(1);
    expect(kk.lienKetNgoai).toEqual(['https://example.com']);
  });
});
