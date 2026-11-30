/**
 * Đọc content collections cho layout/trang (phụ thuộc Astro). Logic thuần nằm ở `duong-dan.ts` để Vitest kiểm.
 */
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { anhTrongThan, duongDanTrang, tenTep } from './duong-dan';

export type Trang = CollectionEntry<'trang'>;
export type Site = CollectionEntry<'site'>;
export type AnhMo = CollectionEntry<'anh-mo'>;
export type SiteId = Site['id'];

/** Ảnh khung đã phân giải: ảnh mở có giấy phép, hoặc minh hoạ tự vẽ (ô đúng kích thước gốc). */
export type AnhKhung =
  | { loai: 'mo'; id: string; anh: AnhMo; alt: string; rong?: number | undefined; cao?: number | undefined }
  | { loai: 'tu-lam'; id: string; kieu: string; alt: string; rong: number; cao: number };

export interface MucMenu {
  nhan: string;
  href?: string | undefined;
}

export async function trangCuaSite(site: string): Promise<Trang[]> {
  return (await getCollection('trang', (t) => t.data.site === site)).sort((a, b) => a.data.order - b.data.order);
}

export async function laySite(id: string): Promise<Site> {
  const s = await getEntry('site', id);
  if (!s) throw new Error(`Không có site ${id}`);
  return s;
}

export async function menuSite(site: Site): Promise<MucMenu[]> {
  return Promise.all(
    site.data.menu.map(async (m) => {
      if (!m.trang) return { nhan: m.nhan };
      const t = await getEntry(m.trang);
      if (!t) throw new Error(`Menu ${site.id} trỏ trang không tồn tại: ${m.trang.id}`);
      return { nhan: m.nhan, href: duongDanTrang(t.data.site, t.data.duongDan) };
    }),
  );
}

/** Phân giải danh sách id `anh-goc` -> ảnh khung; bỏ ảnh "gỡ" và (tuỳ chọn) ảnh mở đã có trong thân bài. */
export async function anhKhung(ids: readonly { id: string }[], boQuaTep: readonly string[] = []): Promise<AnhKhung[]> {
  const ra: AnhKhung[] = [];
  const daCo = new Set(boQuaTep);
  for (const { id } of ids) {
    const g = await getEntry('anh-goc', id);
    if (!g) throw new Error(`Không có anh-goc ${id}`);
    if (g.data.quyetDinh === 'go') continue;
    if (g.data.thayBang) {
      const m = await getEntry(g.data.thayBang);
      if (!m) throw new Error(`Không có anh-mo ${g.data.thayBang.id}`);
      const tep = goTenBam(tenTep(m.data.tep.src.split('?')[0]!));
      if (daCo.has(tep)) continue;
      daCo.add(tep);
      ra.push({ loai: 'mo', id, anh: m, alt: m.data.alt, rong: g.data.rong, cao: g.data.cao });
    } else if (g.data.thayTuLam) {
      ra.push({
        loai: 'tu-lam',
        id,
        kieu: g.data.thayTuLam,
        alt: g.data.alt ?? '',
        rong: g.data.rong ?? 220,
        cao: g.data.cao ?? 200,
      });
    }
  }
  return ra;
}

/** Bỏ hậu tố băm Astro thêm vào tên tệp khi build (`x.Ab12_cd.jpg` -> `x.jpg`). */
export function goTenBam(tep: string): string {
  return tep.replace(/\.[A-Za-z0-9_-]{6,}(\.[a-z]+)$/, '$1');
}

/** Ảnh mở dùng trong thân Markdown của trang (theo tên tệp). */
export async function anhMoTrongThan(trang: Trang): Promise<AnhMo[]> {
  const tep = anhTrongThan(trang.body ?? '');
  const tatCa = await getCollection('anh-mo');
  return tep
    .map((t) => tatCa.find((a) => goTenBam(tenTep(a.data.tep.src.split('?')[0]!)) === t))
    .filter((a): a is AnhMo => a !== undefined);
}

/** Toàn bộ ảnh mở xuất hiện trên một trang (thân + khung + banner), không trùng - để ghi công CC BY/BY-SA. */
export function gopAnhGhiCong(...nhom: readonly (readonly (AnhMo | AnhKhung)[])[]): AnhMo[] {
  const ra = new Map<string, AnhMo>();
  for (const ds of nhom) {
    for (const a of ds) {
      if ('loai' in a) {
        if (a.loai === 'mo') ra.set(a.anh.id, a.anh);
      } else ra.set(a.id, a);
    }
  }
  return [...ra.values()];
}
