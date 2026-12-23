/**
 * Service worker. scripts/sinh-tim-kiem.ts thay hai hằng dưới bằng băm bản dựng và danh sách tệp rồi ghi ra dist/sw.js.
 * Trang: mạng trước, bộ đệm khi mất mạng. Tệp có băm: bộ đệm trước. /api và /media: không bao giờ đụng tới.
 */
const BAN = '__BAN__';
const TEP = ['__TEP__'];

const KHO = `tsu2015-${BAN}`;
const CHO_MANG_MS = 4000;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(KHO)
      .then((k) => k.addAll(TEP.map((t) => new Request(t, { cache: 'no-cache' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ds) => Promise.all(ds.filter((t) => t.startsWith('tsu2015-') && t !== KHO).map((t) => caches.delete(t))))
      .then(() => self.clients.claim()),
  );
});

async function giu(yeuCau, tl) {
  if (tl.ok && tl.type === 'basic' && !tl.redirected) await (await caches.open(KHO)).put(yeuCau, tl.clone());
  return tl;
}

async function trang(yeuCau) {
  try {
    return await giu(yeuCau, await fetch(yeuCau, { signal: AbortSignal.timeout(CHO_MANG_MS) }));
  } catch {
    return (
      (await caches.match(yeuCau, { ignoreSearch: true, cacheName: KHO })) ??
      (await caches.match('/offline/', { cacheName: KHO })) ??
      Response.error()
    );
  }
}

async function tep(yeuCau) {
  return (await caches.match(yeuCau, { cacheName: KHO })) ?? giu(yeuCau, await fetch(yeuCau));
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (/^\/(?:api|media|\.well-known)\//.test(url.pathname)) return;
  if (e.request.mode === 'navigate') e.respondWith(trang(e.request));
  else if (url.pathname.startsWith('/_astro/') || TEP.includes(url.pathname)) e.respondWith(tep(e.request));
});
