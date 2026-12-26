// Serves the game from the cache so it opens offline, and refreshes the copy in the background.
// A new upload therefore shows up the second time the app is opened.
const PREFIX = 'cue-table-', CACHE = PREFIX + 'v1';
const FILES = ['./', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'fonts/figtree-latin-400-normal.woff2', 'fonts/figtree-latin-600-normal.woff2',
  'fonts/figtree-latin-700-normal.woff2', 'fonts/yeseva-one-latin-400-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(key);
    const fresh = fetch(e.request, {cache: 'no-cache'}).then(r => {
      if (r.ok && !r.redirected) return c.put(key, r.clone()).then(() => r);
      return r;
    });
    if (!hit) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return hit;
  }));
});
