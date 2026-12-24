/**
 * Content collections của Tsu 2015 (P1). Đối chiếu từng mục với `docs/CONTENT_MAP.md`.
 *
 * Quan hệ chặt bằng `reference()` - id sai là lỗi build:
 *   site.menu[]        -> trang
 *   site.banner[]      -> anh-goc
 *   trang.anh[]        -> anh-goc
 *   anh-goc.thayBang   -> anh-mo        (ảnh giấy phép mở thay ảnh 2015 không rõ quyền)
 *   hieu-ung.trang[]   -> trang
 */
import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const SITE = ['nui-cam', '20-11', 'thk5'] as const;
const siteId = z.enum(SITE);

/** Slug tiếng Việt không dấu, kebab-case. */
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug phải là kebab-case không dấu');

/** Ghi nguồn cho trích dẫn/văn bản/ảnh bên thứ ba. */
const nguon = z.object({
  ten: z.string().min(1),
  url: z.url({ protocol: /^https$/ }).optional(),
  tacGia: z.string().min(1).optional(),
  giayPhep: z.string().min(1).optional(),
  giayPhepUrl: z.url({ protocol: /^https$/ }).optional(),
  ghiChu: z.string().optional(),
});

const quyetDinh = z.enum(['giu', 'thay', 'go']);

const trang = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/trang' }),
  schema: z.object({
    site: siteId,
    /** Đoạn cuối đường dẫn (rỗng = trang chủ site). Không đặt tên `slug`: glob loader sẽ lấy làm id. */
    duongDan: z.union([slug, z.literal('')]),
    title: z.string().min(1),
    /** Tiêu đề `<title>` nguyên bản 2015 (trưng bày ở /ve-do-an). */
    titleGoc: z.string(),
    order: z.number().int().min(1),
    tepGoc: z.string().regex(/\.html$/),
    moTa: z.string().min(20).max(180),
    anh: z.array(reference('anh-goc')).default([]),
    nguon: z.array(nguon).default([]),
    /** Cột giới thiệu bên trái (site THK5). */
    cotTrai: z.string().optional(),
    /** Dòng chữ chạy (marquee) của trang, nếu có. */
    chuChay: z.string().optional(),
    /** Trang có biểu mẫu 2015 chỉ trưng bày (không thu dữ liệu - PLAN Q3). */
    bieuMauTrungBay: z.boolean().default(false),
    capNhatGoc: z.string().optional(),
  }),
});

const anhMo = defineCollection({
  loader: file('src/content/anh-mo.json'),
  schema: ({ image }) =>
    z.object({
      tep: image(),
      alt: z.string().min(5),
      rong: z.number().int().positive(),
      cao: z.number().int().positive(),
      nguon: nguon.extend({ url: z.url({ protocol: /^https$/ }), giayPhep: z.string(), tacGia: z.string() }),
    }),
});

const anhGoc = defineCollection({
  loader: file('src/content/anh-goc.json'),
  schema: z
    .object({
      site: z.union([siteId, z.literal('chung')]),
      /** Đường dẫn trong `legacy/goc/` (chỉ để đối chiếu, tệp gốc KHÔNG vào repo). */
      tepGoc: z.string().min(1),
      rong: z.number().int().positive().optional(),
      cao: z.number().int().positive().optional(),
      quyetDinh,
      lyDo: z.string().min(10),
      thayBang: reference('anh-mo').optional(),
      /** Thay bằng minh hoạ tự làm ở Phase sau (SVG/CSS) khi chưa có ảnh mở phù hợp. */
      thayTuLam: z.string().optional(),
      alt: z.string().optional(),
    })
    .refine((a) => a.quyetDinh !== 'thay' || a.thayBang !== undefined || a.thayTuLam !== undefined, {
      message: 'quyetDinh "thay" phải có thayBang hoặc thayTuLam',
    }),
});

const site = defineCollection({
  loader: file('src/content/site.json'),
  schema: z.object({
    ten: z.string(),
    tenGoc: z.string(),
    duongDan: z.string().regex(/^\/[a-z0-9-]+\/$/),
    thuMucGoc: z.string(),
    mauNen: z.string().regex(/^#[0-9A-F]{6}$/),
    menu: z.array(
      z.object({
        nhan: z.string(),
        /** Mục menu 2015 không có trang (href="#") - hiển thị nhưng không bấm được. */
        trang: reference('trang').optional(),
      }),
    ),
    /** Ảnh dùng chung ở khung (banner chạy, nền tiêu đề) của mọi trang trong site. */
    banner: z.array(reference('anh-goc')).default([]),
    chanTrang: z.string(),
    nguon: z.array(nguon).default([]),
  }),
});

const hieuUng = defineCollection({
  loader: file('src/content/hieu-ung.json'),
  schema: z.object({
    ten: z.string(),
    tepGoc: z.array(z.string()).min(1),
    quyetDinh,
    lyDo: z.string().min(10),
    /** Cách làm lại ở P4. */
    thayBang: z.enum(['canvas', 'css', 'svg', 'khong']),
    trang: z.array(reference('trang')).default([]),
    /** Hiệu ứng không gắn trang nào ở 2015 - chỉ trưng bày trong /ve-do-an. */
    trungBay: z.boolean().default(false),
    thongSo: z.record(z.string(), z.union([z.number(), z.string(), z.boolean()])).default({}),
  }),
});

/** Sổ lưu bút: thêm lời bằng cách sửa `luu-but.json` rồi triển khai (ADR-0007). */
const luuBut = defineCollection({
  loader: file('src/content/luu-but.json'),
  schema: z.object({
    ten: z.string().min(1).max(40),
    loi: z.string().min(1).max(500),
    ngay: z.iso.date(),
  }),
});

export const collections = { trang, 'anh-mo': anhMo, 'anh-goc': anhGoc, site, 'hieu-ung': hieuUng, 'luu-but': luuBut };
