// MyFit service worker. Keeps the app shell and static files so it opens offline.
// Progress lives in localStorage, so there is no data to sync.
const VERSION = 'myfit-v1';
const SHELL = ['/', '/icons/icon-192.png', '/icons/icon-512.png', '/logo/myfit-symbol.svg', '/logo/myfit-wordmark.svg', '/logo/myfit-pose.webp'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // video is streamed in ranges, so leave it to the network
  if (req.headers.has('range') || req.destination === 'video' || req.destination === 'audio') return;

  // pages: network first, fall back to the saved copy when offline
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put('/', copy)); return res; })
        .catch(() => caches.match('/'))
    );
    return;
  }

  // everything else same-origin: saved copy first, refreshed in the background
  event.respondWith(
    caches.match(req).then((hit) => {
      const fresh = fetch(req).then((res) => {
        if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => hit);
      return hit || fresh;
    })
  );
});
