const CACHE_NAME = 'vung-finance-3.0.0-202612210853';
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon.svg",
  "./icons/icon-192.png",
  "./icons/apple-touch-icon.png",
  "./assets/index-BwZY4DAU.js",
  "./assets/index-_0LYADzo.css"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        CORE_ASSETS.map((asset) =>
          cache.add(new Request(asset, { cache: 'reload' })).catch(() => undefined)
        )
      )
    )
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('vung-finance-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache sw.js or version.json so updates are detected immediately.
  if (url.pathname.endsWith('/sw.js') || url.pathname.endsWith('/version.json')) {
    event.respondWith(fetch(request, { cache: 'no-store' }));
    return;
  }

  // Network-first for HTML navigations and manifest.
  if (request.mode === 'navigate' || url.pathname.endsWith('/manifest.webmanifest')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            const targetKey = request.mode === 'navigate' ? './index.html' : './manifest.webmanifest';
            caches.open(CACHE_NAME).then((cache) => cache.put(targetKey, copy));
          }
          return response;
        })
        .catch(() =>
          caches
            .match(request.mode === 'navigate' ? './index.html' : './manifest.webmanifest')
            .then((r) => r || Response.error())
        )
    );
    return;
  }

  // Stale-while-revalidate for static assets & icons.
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached || Response.error());
      return cached || networkFetch;
    })
  );
});
