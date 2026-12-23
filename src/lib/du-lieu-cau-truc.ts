/** Dữ liệu có cấu trúc schema.org cho mỗi trang. Không nêu tên người: tác giả duy nhất là TsuMIND (PLAN Q5). */
const TEN_SITE: Record<string, string> = { 'nui-cam': 'Cáp treo Núi Cấm', '20-11': 'Kỷ niệm 20/11', thk5: 'Núi Cấm THK5' };
const TAC_GIA = { '@type': 'Organization', name: 'TsuMIND', url: 'https://tsumind.com' };

export function duLieuCauTruc(goc: string, duong: string, tieuDe: string, moTa: string): object[] {
  const url = new URL(duong, goc).href;
  const cong = `${goc.replace(/\/$/, '')}/`;
  if (duong === '/') {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Tsu 2015',
        url: cong,
        description: moTa,
        inLanguage: 'vi',
        publisher: TAC_GIA,
        potentialAction: { '@type': 'SearchAction', target: `${cong}search/?q={q}`, 'query-input': 'required name=q' },
      },
    ];
  }
  const site = duong.split('/')[1] ?? '';
  const tenSite = TEN_SITE[site];
  const nhanh: { name: string; item: string }[] = [{ name: 'Tsu 2015', item: cong }];
  if (tenSite && duong !== `/${site}/`) nhanh.push({ name: tenSite, item: `${cong}${site}/` });
  nhanh.push({ name: tieuDe, item: url });
  const ra: object[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: nhanh.map((n, i) => ({ '@type': 'ListItem', position: i + 1, ...n })),
    },
  ];
  if (tenSite) {
    ra.push({
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: tieuDe,
      description: moTa,
      url,
      inLanguage: 'vi',
      dateCreated: '2015',
      creator: TAC_GIA,
      isPartOf: { '@type': 'WebSite', name: 'Tsu 2015', url: cong },
    });
  }
  return ra;
}

/** Chuỗi JSON an toàn để đặt trong <script type="application/ld+json">. */
export const jsonAnToan = (o: object): string => JSON.stringify(o).replaceAll('<', '\\u003c');
