const CACHE_NAME = 'vung-finance-5.0.0-202612220052';
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./assets/AllocationTab-Cvzfnf6H.js",
  "./assets/CommandPalette-BeookVyU.js",
  "./assets/DebtSheet-D54RjNNC.js",
  "./assets/GrowthTab-XNPaH8At.js",
  "./assets/HealthDiagnosisSheet-Dig8HOc-.js",
  "./assets/HousingLabSheet-BwXshHUa.js",
  "./assets/KnowledgeDetailSheets-BwhU9YhW.js",
  "./assets/LedgerSheet-BWadzXAl.js",
  "./assets/OnboardingSheet-CUHsPGN4.js",
  "./assets/PlaybookTab-D9VQM1JG.js",
  "./assets/SecondarySheets-BCs5Uz0K.js",
  "./assets/SettingsSheet-XYRT2Rwn.js",
  "./assets/SubscriptionsSheet-BbPs3U7I.js",
  "./assets/SurvivalSheet-h3f8mD27.js",
  "./assets/TaxAndOfferSheet-DjoOleSL.js",
  "./assets/icons-CnroOBkq.js",
  "./assets/index-DT2XsNHO.css",
  "./assets/index-D_bStdha.js",
  "./assets/knowledge-content-Vc6ZudTN.js",
  "./assets/react-vendor-CrowJ5J7.js",
  "./assets/taxVn2026-CLdbUKYQ.js"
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
