// IndoLingo Service Worker - Network-Fresh PWA Worker (v14)
// Clears legacy caches on activation and never caches HTML/JS/CSS bundles across deploys.

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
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
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) {
    return;
  }

  // Bypass HTTP cache on document navigations so Vercel updates reflect immediately
  if (req.mode === 'navigate' || req.destination === 'document' || req.url.endsWith('.html')) {
    event.respondWith(
      fetch(req.url, { cache: 'no-store', credentials: 'same-origin' })
    );
  }
});
