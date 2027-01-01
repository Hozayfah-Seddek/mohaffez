// Offline-first cache for Mohaffez Web App (caches app shell, Qur'an JSON, fonts, assets)
const CACHE_NAME = 'mohaffez-v6-2';
const PRECACHE = [
  './',
  './index.html',
  './data/quran.json',
  './data/reciters.json',
  './data/i18n.json',
  './assets/border-corner.bmp',
  './assets/border-edge.bmp',
  './assets/bg-tile.png',
  './assets/lateef-regular.ttf',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
    ).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Only cache same-origin app files; let external audio streams go straight to network
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req).then((cached) =>
      cached || fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      }),
    ),
  );
});
