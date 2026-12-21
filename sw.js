const CACHE_NAME = 'vung-finance-4.3.0-202612211212';
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon.svg",
  "./icons/icon-192.png",
  "./icons/apple-touch-icon.png",
  "./assets/DebtSheet-CIS_yu2k.js",
  "./assets/GrowthTab-BSvEruxp.js",
  "./assets/HealthDiagnosisSheet-1twkmuGF.js",
  "./assets/HousingLabSheet-xwhPrqTx.js",
  "./assets/LedgerSheet-DsKodugP.js",
  "./assets/OnboardingSheet-wux8AHNQ.js",
  "./assets/PlaybookTab-31wqvaW5.js",
  "./assets/SettingsSheet-Cw2scdEd.js",
  "./assets/SubscriptionsSheet-DFJkIsah.js",
  "./assets/SurvivalSheet-VpenWQu8.js",
  "./assets/TaxAndOfferSheet-CLEfHRUn.js",
  "./assets/index-1_JpPSZU.css",
  "./assets/index-CTaHhPPz.js",
  "./assets/taxVn2026-IjokC69v.js",
  "./assets/vendor-BmBQcqBJ.js"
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
