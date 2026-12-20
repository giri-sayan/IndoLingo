// IndoLingo Service Worker - Network-Fresh Offline-Capable PWA Worker (v18)
// - HTML navigations: network-first (no-store so Vercel deploys reflect immediately), offline shell fallback
// - Immutable /assets/* bundles: cache-first for instant app launch
// - /audio/* neural MP3 clips: cache-first (bounded to 250 clips) so practiced audio plays offline

const CACHE_VERSION = 'v18';
const STATIC_CACHE = `indolingo-static-${CACHE_VERSION}`;
const PAGES_CACHE = `indolingo-pages-${CACHE_VERSION}`;
const ASSETS_CACHE = `indolingo-assets-${CACHE_VERSION}`;
const AUDIO_CACHE = `indolingo-audio-${CACHE_VERSION}`;
const ACTIVE_CACHES = new Set([STATIC_CACHE, PAGES_CACHE, ASSETS_CACHE, AUDIO_CACHE]);
const MAX_AUDIO_ENTRIES = 250;

const PRECACHE_URLS = [
  '/manifest.webmanifest',
  '/tiger-logo.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
];

async function trimCache(cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxEntries) {
      const overflow = keys.length - maxEntries;
      await Promise.all(keys.slice(0, overflow).map((k) => cache.delete(k)));
    }
  } catch {}
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => !ACTIVE_CACHES.has(key)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 1. HTML navigations: network-first so updates reflect immediately, cached shell fallback when offline
  if (req.mode === 'navigate' || req.destination === 'document' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(req.url, { cache: 'no-store', credentials: 'same-origin' })
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(PAGES_CACHE).then((c) => c.put('/', copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.open(PAGES_CACHE).then((c) => c.match('/')))
    );
    return;
  }

  // 2. Immutable hashed JS/CSS assets: cache-first
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.open(ASSETS_CACHE).then((cache) =>
        cache.match(req).then((hit) => {
          if (hit) return hit;
          return fetch(req).then((res) => {
            if (res.ok) cache.put(req, res.clone()).catch(() => {});
            return res;
          });
        })
      )
    );
    return;
  }

  // 3. Neural MP3 audio clips: cache-first with bounded LRU-style trimming for offline replay
  if (url.pathname.startsWith('/audio/') && url.pathname.endsWith('.mp3')) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then((cache) =>
        cache.match(req).then((hit) => {
          if (hit) return hit;
          return fetch(req).then((res) => {
            if (res.ok) {
              cache.put(req, res.clone())
                .then(() => trimCache(AUDIO_CACHE, MAX_AUDIO_ENTRIES))
                .catch(() => {});
            }
            return res;
          });
        })
      )
    );
    return;
  }

  // 4. Icons / manifest / static SVG
  if (url.pathname.startsWith('/icons/') || url.pathname === '/manifest.webmanifest' || url.pathname.endsWith('.svg')) {
    event.respondWith(
      caches.open(STATIC_CACHE).then((cache) =>
        cache.match(req).then((hit) => hit || fetch(req).then((res) => {
          if (res.ok) cache.put(req, res.clone()).catch(() => {});
          return res;
        }))
      )
    );
  }
});
