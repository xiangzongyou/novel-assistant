// 先用网络上的最新版；网络慢（3 秒没回应）或断网时，用上次存下的版本。字体和图标不常变，先用存下的。只处理本应用自己的文件。
const CACHE = 'novel-v19', FILES = ['./', 'index.html', 'manifest.json', 'serif.woff2', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'no-cache'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('novel-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const saved = () => caches.open(CACHE).then(c => c.match(e.request, {ignoreSearch: true}));
  const fresh = fetch(e.request, {cache: 'no-cache'}).then(async r => { if (r.ok) { const k = r.clone(), c = await caches.open(CACHE); await c.put(e.request, k); } return r; });
  e.waitUntil(fresh.catch(() => {}));
  if (/\.(woff2|png)$/.test(new URL(e.request.url).pathname)) { e.respondWith(saved().then(r => r || fresh)); return; }
  const slow = new Promise(ok => setTimeout(ok, 3000)).then(saved);
  e.respondWith(Promise.race([fresh, slow.then(r => r || fresh)]).catch(() => saved().then(r => r || caches.match('index.html'))));
});
