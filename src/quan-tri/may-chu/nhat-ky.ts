import type { KetQua, Kho, Lenh } from '../../worker/kho';

/** Nhật ký kiểm toán chỉ-thêm có chuỗi băm. Dòng nhật ký và thay đổi nằm chung một giao dịch: không có cái này thì không có cái kia. */
export const BAM_GOC = '0'.repeat(64);
const SO_LAN_THU = 5;
const CO_LO = 500;

export interface ViecGhi {
  ai: string;
  viec: string;
  doiTuong: string;
  chiTiet: Record<string, unknown>;
}

interface Dong {
  id: number;
  luc: number;
  ai: string;
  viec: string;
  doi_tuong: string;
  chi_tiet: string;
  bam_truoc: string;
  bam: string;
}

async function tinhBam(d: Omit<Dong, 'id' | 'bam'>): Promise<string> {
  const chu = JSON.stringify([d.bam_truoc, d.luc, d.ai, d.viec, d.doi_tuong, d.chi_tiet]);
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(chu));
  return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
}

/** Chạy các lệnh thay đổi kèm một dòng nhật ký trong cùng giao dịch. Trả kết quả của các lệnh thay đổi. */
export async function ghiKemNhatKy(db: Kho, lenh: Lenh[], v: ViecGhi): Promise<KetQua[]> {
  for (let lan = 1; ; lan++) {
    const truoc = await db.prepare('SELECT bam FROM nhat_ky ORDER BY id DESC LIMIT 1').first<string>('bam');
    const d = {
      luc: Date.now(),
      ai: v.ai,
      viec: v.viec,
      doi_tuong: v.doiTuong,
      chi_tiet: JSON.stringify(v.chiTiet),
      bam_truoc: truoc ?? BAM_GOC,
    };
    const them = db
      .prepare('INSERT INTO nhat_ky (luc, ai, viec, doi_tuong, chi_tiet, bam_truoc, bam) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(d.luc, d.ai, d.viec, d.doi_tuong, d.chi_tiet, d.bam_truoc, await tinhBam(d));
    try {
      return (await db.batch([them, ...lenh])).slice(1);
    } catch (e) {
      // Hai thao tác cùng lúc nối vào một mắt xích: cả giao dịch đã bị huỷ, đọc lại mắt xích cuối rồi thử lại.
      if (lan >= SO_LAN_THU || !String(e).includes('nhat_ky.bam')) throw e;
    }
  }
}

/** Kiểm cả chuỗi từ dòng đầu. Trả id dòng gãy đầu tiên, nếu có. */
export async function kiemChuoi(db: Kho): Promise<{ ok: boolean; count: number; broken_id: number | null }> {
  let truoc = BAM_GOC;
  let id = 0;
  let so = 0;
  for (;;) {
    const { results } = await db.prepare('SELECT * FROM nhat_ky WHERE id > ? ORDER BY id LIMIT ?').bind(id, CO_LO).all<Dong>();
    for (const d of results) {
      if (d.bam_truoc !== truoc || (await tinhBam(d)) !== d.bam) return { ok: false, count: so, broken_id: d.id };
      truoc = d.bam;
      id = d.id;
      so++;
    }
    if (results.length < CO_LO) return { ok: true, count: so, broken_id: null };
  }
}
