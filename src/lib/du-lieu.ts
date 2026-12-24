/**
 * Đọc content collections cho layout/trang (phụ thuộc Astro). Logic thuần nằm ở `duong-dan.ts` để Vitest kiểm.
 */
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Trang = CollectionEntry<'trang'>;
export type Site = CollectionEntry<'site'>;
export type AnhMo = CollectionEntry<'anh-mo'>;

/** Thứ tự đồ án ở mọi nơi trên website. */
export const THU_TU_SITE = ['nui-cam', '20-11', 'thk5'] as const;

export async function trangCuaSite(site: string): Promise<Trang[]> {
  return (await getCollection('trang', (t) => t.data.site === site)).sort((a, b) => a.data.order - b.data.order);
}

export async function laySite(id: string): Promise<Site> {
  const s = await getEntry('site', id);
  if (!s) throw new Error(`Không có site ${id}`);
  return s;
}

export async function layAnhMo(id: string): Promise<AnhMo> {
  const a = await getEntry('anh-mo', id);
  if (!a) throw new Error(`Không có anh-mo ${id}`);
  return a;
}
