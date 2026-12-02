// offline support. The game page is network-first (online = always the newest version,
// offline = the cached copy); icons and Google Fonts are cache-first.
const CACHE = 'chainsaw-blood-1.45.0';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
// cache: 'reload' skips the browser's HTTP cache so a new version never stores an old page
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(u => fetch(new Request(u, { cache: 'reload' })).then(r => { if (r.ok) return c.put(u, r); }))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const put = (req, res) => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); };
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url), page = req.mode === 'navigate' || (u.origin === self.location.origin && /\/(index\.html)?$/.test(u.pathname));
  if (page) { e.respondWith(fetch(new Request(req.url, { cache: 'no-store' })).then(res => { if (res.ok) put('./index.html', res); return res; })
      .catch(() => caches.match('./index.html').then(h => h || caches.match('./')))); return; }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok && (u.origin === self.location.origin || req.url.includes('fonts.g'))) put(req, res);
    return res; }).catch(() => caches.match('./index.html'))));
});
