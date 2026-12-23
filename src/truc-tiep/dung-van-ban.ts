import { tachDoan } from '../chung/van-ban';

/** Dựng DOM từ văn bản. Liên kết ngoài luôn `noopener`. */
export function dungVanBan(vanBan: string): DocumentFragment {
  const ra = document.createDocumentFragment();
  for (const doan of tachDoan(vanBan)) {
    const p = document.createElement('p');
    for (const m of doan) {
      if (m.loai === 'chu') {
        p.append(m.chu);
      } else if (m.loai === 'anh') {
        const i = document.createElement('img');
        i.src = m.src;
        i.alt = m.chu;
        i.loading = 'lazy';
        p.append(i);
      } else {
        const e = document.createElement(m.loai === 'dam' ? 'strong' : m.loai === 'nghieng' ? 'em' : 'a');
        e.textContent = m.chu;
        if (m.loai === 'lien-ket') {
          e.setAttribute('href', m.href);
          e.setAttribute('rel', 'noopener noreferrer external');
        }
        p.append(e);
      }
    }
    ra.append(p);
  }
  return ra;
}
