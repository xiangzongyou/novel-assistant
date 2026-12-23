// 装过一次以后，直接打开存在手机里的版本，不等网络；同时在后台取最新版，下次打开时生效。只处理本应用自己的文件。
const CACHE = 'novel-v21', FILES = ['./', 'index.html', 'manifest.json', 'serif.woff2', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'no-cache'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('novel-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const saved = () => caches.open(CACHE).then(c => c.match(e.request, {ignoreSearch: true}));
  const fresh = fetch(e.request, {cache: 'no-cache'}).then(async r => { if (r.ok) { const k = r.clone(), c = await caches.open(CACHE); await c.put(e.request, k); } return r; });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(saved().then(r => r || fresh).catch(() => caches.match('index.html')));
});
