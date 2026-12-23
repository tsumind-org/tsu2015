/** Trang quản trị: bốn mục, dữ liệu dựng bằng DOM (không innerHTML). Máy chủ là nơi kiểm quyền và nội dung. */
import { chuThoiDiem } from '../../chung/thoi-diem';
import { dungVanBan } from '../../truc-tiep/dung-van-ban';
import { taoBang, tao, so, type Meta } from './bang';

const lay = <T extends HTMLElement>(c: string): T => document.querySelector<T>(c)!;
const vung = lay('[data-vung]');
const bao = lay('[data-bao]');

const CHU_LOI: Record<string, string> = {
  'khong-co-quyen': 'Tài khoản này không có quyền quản trị.',
  'chua-cau-hinh': 'Trang quản trị chưa được cấu hình.',
  'khong-kiem-duoc-the': 'Chưa kiểm được phiên đăng nhập. Hãy thử lại sau ít phút.',
  'qua-nhieu-yeu-cau': 'Bạn thao tác quá nhanh. Hãy thử lại sau một phút.',
  'khong-tim-thay': 'Mục này không còn nữa. Hãy tải lại danh sách.',
  'noi-dung': 'Nội dung trống hoặc quá dài.',
  'qua-dai': 'Dữ liệu quá lớn. Ảnh tối đa 5 MB.',
  'sai-kieu': 'Chỉ nhận ảnh JPEG, PNG, WebP hoặc AVIF.',
  'anh-sai': 'Tệp này không phải ảnh hợp lệ, hoặc là AVIF còn chứa thông tin chụp. Hãy lưu lại thành JPEG hay WebP.',
};
const CAN_XAC_NHAN = 'can-xac-nhan-lai';

class LoiApi extends Error {
  constructor(readonly ma: string) {
    super(CHU_LOI[ma] ?? 'Chưa thực hiện được. Hãy tải lại trang rồi thử lại.');
  }
}

async function goi<T>(duong: string, tuyChon: RequestInit = {}): Promise<T> {
  const nhay = duong.startsWith('/api/sensitive/');
  let tl: Response;
  try {
    // Access chuyển hướng sang trang đăng nhập khi hết phiên: `manual` biến việc đó thành phản hồi mờ thay vì lỗi mạng.
    tl = await fetch(duong, { ...tuyChon, redirect: 'manual', headers: { 'x-tsu2015-admin': '1', ...tuyChon.headers } });
  } catch {
    throw new Error('Mất kết nối. Hãy kiểm tra mạng rồi thử lại.');
  }
  if (tl.type === 'opaqueredirect') {
    if (nhay) throw new LoiApi(CAN_XAC_NHAN);
    throw new Error('Phiên đăng nhập đã hết. Hãy tải lại trang.');
  }
  const than = (await tl.json().catch(() => ({}))) as { error?: string };
  if (tl.ok) return than as T;
  throw new LoiApi(nhay && tl.status === 403 && than.error !== 'khong-co-quyen' ? CAN_XAC_NHAN : (than.error ?? ''));
}

const goiJson = <T>(duong: string, method: string, than: unknown): Promise<T> =>
  goi<T>(duong, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(than) });

function baoLoi(e: unknown): void {
  if (e instanceof LoiApi && e.ma === CAN_XAC_NHAN) {
    bao.replaceChildren(
      'Thao tác xoá cần đăng nhập lại. ',
      tao('a', { href: '/api/sensitive/session', target: '_blank', rel: 'noopener' }, 'Mở trang xác nhận'),
      ', rồi quay lại đây và xoá lần nữa.',
    );
    return;
  }
  bao.textContent = e instanceof Error ? e.message : 'Chưa thực hiện được.';
}

/** Chạy một thao tác: khoá nút trong lúc chờ, báo kết quả. */
async function lam(nut: HTMLButtonElement, viec: () => Promise<unknown>, xong: string): Promise<boolean> {
  nut.disabled = true;
  bao.textContent = 'Đang thực hiện...';
  try {
    await viec();
    bao.textContent = xong;
    return true;
  } catch (e) {
    baoLoi(e);
    return false;
  } finally {
    nut.disabled = false;
  }
}

const nut = (chu: string, lop: string, bam: (b: HTMLButtonElement) => void): HTMLButtonElement => {
  const b = tao('button', { type: 'button', ...(lop ? { class: lop } : {}) }, chu);
  b.addEventListener('click', () => bam(b));
  return b;
};

/** Hỏi lý do xoá; trả undefined nếu huỷ. */
function hoiXoa(gi: string): Promise<string | undefined> {
  const hop = lay<HTMLDialogElement>('[data-hop-xoa]');
  const bieu = hop.querySelector('form')!;
  const o = bieu.elements.namedItem('reason') as HTMLInputElement;
  lay('[data-xoa-gi]').textContent = `${gi} sẽ bị xoá và không khôi phục được.`;
  bieu.reset();
  hop.returnValue = '';
  hop.showModal();
  return new Promise((xong) => {
    lay('[data-huy]').onclick = () => hop.close('');
    hop.onclose = () => xong(hop.returnValue !== 'xoa' || !o.value.trim() ? undefined : o.value.trim());
  });
}

async function xoa(b: HTMLButtonElement, gi: string, duong: string, tai: () => Promise<void>): Promise<void> {
  const reason = await hoiXoa(gi);
  if (reason === undefined) return;
  if (await lam(b, () => goiJson(duong, 'DELETE', { reason }), 'Đã xoá.')) await tai();
}

type Trang<D> = { data: D[]; meta: Meta };

function mucLuuBut(): void {
  interface Loi {
    id: number;
    name: string;
    message: string;
    status: string;
    created_at: number;
  }
  const loc = tao(
    'select',
    {},
    tao('option', { value: 'pending' }, 'Chờ duyệt'),
    tao('option', { value: 'approved' }, 'Đã duyệt'),
    tao('option', { value: 'hidden' }, 'Đã ẩn'),
  );
  loc.value = new URL(location.href).searchParams.get('status') ?? 'pending';
  if (!loc.value) loc.value = 'pending';
  const doi = (b: HTMLButtonElement, d: Loi, status: string, xong: string): void =>
    void lam(b, () => goiJson(`/api/guestbook/${d.id}`, 'PATCH', { status }), xong).then((ok) => (ok ? bang.tai() : undefined));
  const bang = taoBang<Loi>({
    ma: 'luu-but',
    nhan: 'Bảng lời lưu bút',
    trong: 'Không có lời lưu bút nào ở mục này.',
    tai: (p) => {
      p.set('status', loc.value);
      return goi<Trang<Loi>>(`/api/guestbook?${p}`);
    },
    cot: [
      { ten: 'Gửi lúc', lop: 'gio', o: (d) => chuThoiDiem(d.created_at) },
      { ten: 'Tên', o: (d) => d.name },
      { ten: 'Lời', lop: 'rong', o: (d) => d.message },
      {
        ten: 'Thao tác',
        o: (d) => [
          tao(
            'div',
            { class: 'nut-hang' },
            ...(d.status === 'duyet' ? [] : [nut('Duyệt', 'chinh', (b) => doi(b, d, 'approved', 'Đã duyệt. Lời đang hiện ở sổ lưu bút.'))]),
            ...(d.status === 'an' ? [] : [nut('Ẩn', '', (b) => doi(b, d, 'hidden', 'Đã ẩn. Lời ẩn tự xoá sau 30 ngày.'))]),
            nut('Xoá', 'nguy', (b) => void xoa(b, `Lời của "${d.name}"`, `/api/sensitive/guestbook/${d.id}`, bang.tai)),
          ),
        ],
      },
    ],
  });
  loc.addEventListener('change', () => {
    const u = new URL(location.href);
    u.searchParams.set('status', loc.value);
    history.replaceState(null, '', u);
    void bang.tai(true);
  });
  vung.replaceChildren(tao('div', { class: 'thanh' }, tao('h2', {}, 'Lời lưu bút'), tao('label', {}, 'Trạng thái ', loc)), bang.goc);
  void bang.tai();
}

function mucThongBao(): void {
  interface Tin {
    id: number;
    title: string;
    body: string;
    published: number;
    updated_at: number;
  }
  let dangSua: number | undefined;
  const tieuDe = tao('input', { required: '', maxlength: '120' });
  const noiDung = tao('textarea', { required: '', maxlength: '4000', rows: '8' });
  const congBo = tao('input', { type: 'checkbox' });
  const xem = tao('div', { class: 'xem-truoc', role: 'region', 'aria-label': 'Xem trước' });
  const luu = tao('button', { type: 'submit', class: 'chinh' }, 'Lưu thông báo');
  const tenBieu = tao('h3', {}, 'Viết thông báo mới');
  const veXem = (): void => xem.replaceChildren(noiDung.value.trim() ? dungVanBan(noiDung.value) : 'Phần xem trước hiện ở đây.');
  const datLai = (d?: Tin): void => {
    dangSua = d?.id;
    tieuDe.value = d?.title ?? '';
    noiDung.value = d?.body ?? '';
    congBo.checked = Boolean(d?.published);
    tenBieu.textContent = d ? 'Sửa thông báo' : 'Viết thông báo mới';
    veXem();
    if (d) tieuDe.focus();
  };
  noiDung.addEventListener('input', veXem);
  const bieu = tao(
    'form',
    { class: 'bieu' },
    tenBieu,
    tao('label', {}, 'Tiêu đề', tieuDe),
    tao('label', {}, 'Nội dung', noiDung),
    tao('p', {}, 'Định dạng: **đậm**, *nghiêng*, [chữ](https://...), ![mô tả](/media/...). Cách đoạn bằng một dòng trống.'),
    xem,
    tao('label', { class: 'hang' }, congBo, 'Hiện ở trang chủ'),
    tao('p', { class: 'nut-hang' }, luu, nut('Bỏ qua', '', () => datLai())),
  );
  bieu.addEventListener('submit', (e) => {
    e.preventDefault();
    const than = { title: tieuDe.value, body: noiDung.value, published: congBo.checked };
    const viec = dangSua === undefined ? () => goiJson('/api/notices', 'POST', than) : () => goiJson(`/api/notices/${dangSua}`, 'PUT', than);
    void lam(luu, viec, 'Đã lưu thông báo.').then((ok) => {
      if (!ok) return;
      datLai();
      return bang.tai();
    });
  });
  const bang = taoBang<Tin>({
    ma: 'thong-bao',
    nhan: 'Bảng thông báo',
    trong: 'Chưa có thông báo nào.',
    tai: (p) => goi<Trang<Tin>>(`/api/notices?${p}`),
    cot: [
      { ten: 'Sửa lúc', lop: 'gio', o: (d) => chuThoiDiem(d.updated_at) },
      { ten: 'Tiêu đề', lop: 'rong', o: (d) => d.title },
      { ten: 'Trạng thái', o: (d) => (d.published ? 'Đang hiện' : 'Bản nháp') },
      {
        ten: 'Thao tác',
        o: (d) =>
          tao(
            'div',
            { class: 'nut-hang' },
            nut('Sửa', '', () => datLai(d)),
            nut('Xoá', 'nguy', (b) => void xoa(b, `Thông báo "${d.title}"`, `/api/sensitive/notices/${d.id}`, bang.tai)),
          ),
      },
    ],
  });
  datLai();
  vung.replaceChildren(tao('h2', {}, 'Thông báo'), bieu, bang.goc);
  void bang.tai();
}

function mucAnh(): void {
  interface Anh {
    name: string;
    bytes: number;
    alt: string;
    created_at: number;
  }
  const tep = tao('input', { type: 'file', required: '', accept: 'image/jpeg,image/png,image/webp,image/avif' });
  const moTa = tao('input', { required: '', maxlength: '200' });
  const gui = tao('button', { type: 'submit', class: 'chinh' }, 'Tải ảnh lên');
  const bieu = tao(
    'form',
    { class: 'bieu' },
    tao('label', {}, 'Ảnh (JPEG, PNG, WebP, AVIF, tối đa 5 MB)', tep),
    tao('label', {}, 'Mô tả ảnh cho người không nhìn thấy', moTa),
    tao('p', { class: 'nut-hang' }, gui),
  );
  bieu.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = tep.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      baoLoi(new LoiApi('qua-dai'));
      return;
    }
    void lam(
      gui,
      () => goi(`/api/media?${new URLSearchParams({ alt: moTa.value })}`, { method: 'POST', headers: { 'content-type': f.type }, body: f }),
      'Đã tải ảnh lên. Thông tin chụp và vị trí trong ảnh đã được xoá.',
    ).then((ok) => {
      if (!ok) return;
      bieu.reset();
      return bang.tai(true);
    });
  });
  const bang = taoBang<Anh>({
    ma: 'anh',
    nhan: 'Bảng ảnh',
    trong: 'Chưa có ảnh nào.',
    tai: (p) => goi<Trang<Anh>>(`/api/media?${p}`),
    cot: [
      { ten: 'Ảnh', o: (d) => tao('img', { src: `/media/${d.name}`, alt: d.alt, loading: 'lazy' }) },
      { ten: 'Mô tả', lop: 'rong', o: (d) => d.alt },
      { ten: 'Cỡ', lop: 'gio', o: (d) => `${so(Math.ceil(d.bytes / 1024))} KB` },
      { ten: 'Tải lên lúc', lop: 'gio', o: (d) => chuThoiDiem(d.created_at) },
      {
        ten: 'Thao tác',
        o: (d) =>
          tao(
            'div',
            { class: 'nut-hang' },
            nut('Chép mã chèn', '', (b) => void lam(b, () => navigator.clipboard.writeText(`![${d.alt.replace(/[[\]]/g, '')}](/media/${d.name})`), 'Đã chép. Dán vào nội dung thông báo.')),
            nut('Xoá', 'nguy', (b) => void xoa(b, `Ảnh "${d.alt}"`, `/api/sensitive/media/${d.name}`, bang.tai)),
          ),
      },
    ],
  });
  vung.replaceChildren(tao('h2', {}, 'Thư viện ảnh'), bieu, bang.goc);
  void bang.tai();
}

const TEN_VIEC: Record<string, string> = {
  'duyet-loi': 'Duyệt lời',
  'an-loi': 'Ẩn lời',
  'xoa-loi': 'Xoá lời',
  'tao-thong-bao': 'Tạo thông báo',
  'sua-thong-bao': 'Sửa thông báo',
  'xoa-thong-bao': 'Xoá thông báo',
  'tai-anh': 'Tải ảnh',
  'xoa-anh': 'Xoá ảnh',
};

function mucNhatKy(): void {
  interface Dong {
    id: number;
    at: number;
    actor: string;
    action: string;
    target: string;
    detail: string;
  }
  const bang = taoBang<Dong>({
    ma: 'nhat-ky',
    nhan: 'Bảng nhật ký',
    trong: 'Chưa có thao tác nào.',
    tai: (p) => goi<Trang<Dong>>(`/api/audit?${p}`),
    cot: [
      { ten: 'Lúc', lop: 'gio', o: (d) => chuThoiDiem(d.at) },
      { ten: 'Người làm', o: (d) => d.actor },
      { ten: 'Việc', o: (d) => TEN_VIEC[d.action] ?? d.action },
      { ten: 'Đối tượng', o: (d) => d.target },
      { ten: 'Chi tiết', lop: 'rong', o: (d) => d.detail },
    ],
  });
  const kiem = nut('Kiểm toàn vẹn', '', (b) => {
    let chu = '';
    void lam(
      b,
      async () => {
        const k = await goi<{ ok: boolean; count: number; broken_id: number | null }>('/api/audit/verify');
        chu = k.ok ? `Nhật ký nguyên vẹn, ${so(k.count)} dòng.` : `NHẬT KÝ BỊ SỬA: chuỗi gãy ở dòng ${k.broken_id}.`;
      },
      '',
    ).then((ok) => {
      if (ok) bao.textContent = chu;
    });
  });
  vung.replaceChildren(tao('div', { class: 'thanh' }, tao('h2', {}, 'Nhật ký'), kiem), bang.goc);
  void bang.tai();
}

const MUC: Record<string, () => void> = { guestbook: mucLuuBut, notices: mucThongBao, media: mucAnh, audit: mucNhatKy };
const tab = new URL(location.href).searchParams.get('tab') ?? '';
const hienTai = Object.hasOwn(MUC, tab) ? tab : 'guestbook';
for (const a of document.querySelectorAll<HTMLAnchorElement>('.menu a')) {
  if (new URL(a.href).searchParams.get('tab') === hienTai) a.setAttribute('aria-current', 'page');
}
MUC[hienTai]!();
void goi<{ email: string }>('/api/me').then((d) => {
  lay('[data-toi]').textContent = `Đăng nhập: ${d.email}`;
}, baoLoi);
