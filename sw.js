// sw.js - Service Worker Tauhid Masa Ummul Qura
const CACHE_NAME = 'ummul-qura-pwa-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './css/base/variables.css',
  './css/layout/container.css',
  './css/layout/grid.css',
  './css/components/card.css',
  './css/components/modal.css',
  './js/engine/config.js',
  './js/engine/math-astro.js',
  './js/engine/tawaf-time.js',
  './js/engine/praytime-uq.js',
  './js/engine/geo-locator.js',
  './js/ui/storage.js',
  './js/ui/renderer.js',
  './js/ui/settings-modal.js',
  './js/ui/location-ui.js',
  './js/wakelock.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Jangan cache panggilan API geocoding luaran
  if (event.request.url.startsWith('http') && !event.request.url.includes(self.location.origin)) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
