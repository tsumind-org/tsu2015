import { describe, expect, it } from 'vitest';
import { chuanHoa, kiemNoiDung } from '../src/chung/luu-but';
import { mocTrang } from '../src/chung/moc-trang';
import { tachDoan } from '../src/chung/van-ban';
import { choNoiLai } from '../src/truc-tiep/ket-noi';
import { chuThoiDiem } from '../src/chung/thoi-diem';
import { chuLoi } from '../src/truc-tiep/so-luu-but';

describe('nội dung lưu bút', () => {
  it('chuẩn hoá NFC, khoảng trắng, xuống dòng và ký tự vô hình', () => {
    expect(chuanHoa('  Nhớ\u0301  \t bạn\u200b \r\n\r\n\r\n\r\n cũ\u202e ')).toBe('Nhớ\u0301 bạn\n\ncũ'.normalize('NFC'));
  });

  it('không bắt nhầm câu tiếng Việt bình thường', () => {
    for (const c of ['Các bạn lớn cả rồi!', 'Điểm 9 < 10 nhé', 'Hẹn gặp lại.Nhớ nhiều', 'Tôi yêu 3 trang web này :)']) {
      expect(kiemNoiDung(c), c).toBeUndefined();
    }
  });

  it('quy số bản ghi về mốc gần nhất không lớn hơn', () => {
    expect([undefined, 'abc', '-1', '10', '49', '50', '9999'].map(mocTrang)).toEqual([10, 10, 10, 10, 20, 50, 200]);
  });
});

describe('văn bản thông báo', () => {
  it('tách đậm, nghiêng, liên kết https và ảnh trong kho', () => {
    const anh = `/media/${'a'.repeat(32)}.webp`;
    expect(tachDoan(`Chào **bạn** *cũ*\n\nXem [đây](https://vi-du.test/a) ![Núi](${anh})`)).toEqual([
      [
        { loai: 'chu', chu: 'Chào ' },
        { loai: 'dam', chu: 'bạn' },
        { loai: 'chu', chu: ' ' },
        { loai: 'nghieng', chu: 'cũ' },
      ],
      [
        { loai: 'chu', chu: 'Xem ' },
        { loai: 'lien-ket', chu: 'đây', href: 'https://vi-du.test/a' },
        { loai: 'chu', chu: ' ' },
        { loai: 'anh', chu: 'Núi', src: anh },
      ],
    ]);
  });

  it('javascript:, http: và ảnh ngoài chỉ là chữ thường', () => {
    for (const c of ['[a](javascript:alert(1))', '[a](http://x.test)', '<img src=x onerror=alert(1)>']) {
      expect(tachDoan(c).flat().every((m) => m.loai === 'chu'), c).toBe(true);
    }
  });
});

describe('kết nối và chữ hiển thị', () => {
  it('chờ nối lại tăng dần và có trần 60 giây', () => {
    expect([0, 1, 2, 10].map((n) => choNoiLai(n, () => 1))).toEqual([1000, 2000, 4000, 60_000]);
    expect(choNoiLai(0, () => 0)).toBe(500);
  });

  it('thời điểm theo giờ Việt Nam, lỗi có câu tiếng Việt', () => {
    expect(chuThoiDiem(Date.UTC(2026, 11, 23, 17, 5))).toBe('00:05 24/12/2026');
    expect(chuLoi('noi-dung', 'html')).toContain('HTML');
    expect(chuLoi('la')).toContain('Chưa gửi được');
  });
});
