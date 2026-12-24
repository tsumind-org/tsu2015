/** Tìm kiếm không dấu (SEARCH_AND_FILTER.md mục 4, 5). Trường chuẩn hoá tính sẵn lúc dựng, giữ nguyên độ dài để tô sáng đúng chỗ. */
export interface MucTim {
  /** Đường dẫn, tiêu đề, mô tả, thân bài. */
  u: string;
  t: string;
  d: string;
  b: string;
  /** Tiêu đề và thân bài đã bỏ dấu, chữ thường. */
  tn: string;
  bn: string;
}

export interface KetQuaTim {
  muc: MucTim;
  diem: number;
  /** Các đoạn cần tô sáng trong `trich`. */
  trich: string;
  to: [number, number][];
}

/** Bỏ dấu và viết thường TỪNG ký tự để vị trí trong chuỗi mới trùng vị trí trong chuỗi NFC gốc. */
export function boDau(chu: string): string {
  let ra = '';
  for (const k of chu.normalize('NFC')) {
    const t = k.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace('đ', 'd');
    ra += t.length === k.length ? t : k;
  }
  return ra;
}

const tachTu = (chu: string): string[] => chu.split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Khoảng cách sửa chữ có trần; vượt trần trả `tran + 1`. */
export function lechChu(a: string, b: string, tran: number): number {
  if (Math.abs(a.length - b.length) > tran) return tran + 1;
  let truoc = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const nay = [i];
    for (let j = 1; j <= b.length; j++) {
      nay[j] = Math.min(truoc[j]! + 1, nay[j - 1]! + 1, truoc[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    if (Math.min(...nay) > tran) return tran + 1;
    truoc = nay;
  }
  return Math.min(truoc[b.length]!, tran + 1);
}

/** Từ gần giống nhất trong các mục, dùng khi từ gõ không có ở đâu. */
function suaTu(tu: string, tuDien: ReadonlySet<string>): string | undefined {
  if (tu.length < 4) return undefined;
  const tran = tu.length >= 8 ? 2 : 1;
  let tot: string | undefined;
  let gan = tran + 1;
  for (const t of tuDien) {
    const k = lechChu(tu, t, gan - 1);
    if (k < gan) {
      gan = k;
      tot = t;
    }
  }
  return tot;
}

const RONG_TRICH = 160;

function trichDoan(m: MucTim, tu: readonly string[]): Pick<KetQuaTim, 'trich' | 'to'> {
  const cum = tu.join(' ');
  let o = m.bn.indexOf(cum);
  if (o < 0) o = Math.min(...tu.map((t) => m.bn.indexOf(t)).filter((i) => i >= 0));
  if (!Number.isFinite(o)) return { trich: m.d, to: [] };
  let dau = Math.max(0, o - 50);
  if (dau > 0) dau = m.b.indexOf(' ', dau) + 1 || dau;
  if (dau > o) dau = o;
  let cuoi = Math.min(m.b.length, dau + RONG_TRICH);
  if (cuoi < m.b.length) cuoi = Math.max(m.b.lastIndexOf(' ', cuoi), o + 1);
  const truoc = dau > 0 ? '...' : '';
  const than = m.bn.slice(dau, cuoi);
  const to: [number, number][] = [];
  for (const t of than.includes(cum) ? [cum] : tu) {
    for (let i = than.indexOf(t); i >= 0; i = than.indexOf(t, i + t.length)) to.push([i + truoc.length, i + t.length + truoc.length]);
  }
  // Từ gõ lồng nhau ("nui", "nu") cho đoạn chồng nhau: giữ đoạn dài, bỏ đoạn đè lên, nếu không chữ hiện lặp.
  to.sort((x, y) => x[0] - y[0] || y[1] - x[1]);
  const roi: [number, number][] = [];
  for (const v of to) if (v[0] >= (roi.at(-1)?.[1] ?? 0)) roi.push(v);
  return { trich: truoc + m.b.slice(dau, cuoi) + (cuoi < m.b.length ? '...' : ''), to: roi };
}

/** Tìm mọi mục chứa đủ các từ. Khớp cả dấu xếp trên khớp bỏ dấu; tiêu đề xếp trên thân bài. */
export function tim(muc: readonly MucTim[], cauHoi: string): KetQuaTim[] {
  const goc = tachTu(cauHoi.normalize('NFC').toLowerCase()).slice(0, 8);
  if (goc.length === 0) return [];
  let tu = goc.map(boDau);
  const co = (t: string): boolean => muc.some((m) => m.tn.includes(t) || m.bn.includes(t));
  if (!tu.every(co)) {
    const tuDien = new Set(muc.flatMap((m) => tachTu(`${m.tn} ${m.bn}`)));
    tu = tu.map((t) => (co(t) ? t : (suaTu(t, tuDien) ?? t)));
  }
  const cum = tu.join(' ');
  const cumDau = goc.join(' ');
  const ra: KetQuaTim[] = [];
  for (const m of muc) {
    if (!tu.every((t) => m.tn.includes(t) || m.bn.includes(t))) continue;
    const t = m.t.toLowerCase();
    const b = m.b.toLowerCase();
    let diem = 0;
    if (m.tn.includes(cum)) diem += 40;
    if (m.bn.includes(cum)) diem += 15;
    if (t.includes(cumDau)) diem += 20;
    if (b.includes(cumDau)) diem += 10;
    for (const x of tu) {
      if (m.tn.includes(x)) diem += 8;
      diem += Math.min(m.bn.split(x).length - 1, 5);
    }
    ra.push({ muc: m, diem, ...trichDoan(m, tu) });
  }
  return ra.sort((x, y) => y.diem - x.diem || x.muc.u.localeCompare(y.muc.u));
}
