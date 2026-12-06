// Service worker: network-first. 항상 서버의 최신 파일을 먼저 받고(cache:'no-cache'),
// 오프라인일 때만 저장해 둔 사본을 쓴다. 이 앱 접두사(PREFIX) 캐시만 정리한다.
const PREFIX = 'sink-merge-';
const CACHE = PREFIX + 'v1';
const CORE = ['./', 'index.html', 'src/data.js', 'src/game.js', 'src/install.js', 'src/mobile-fixes.js', 'vendor/matter.min.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'no-cache' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // navigate 요청은 init 을 붙여 다시 만들 수 없어서 URL 로 받는다
  const net = req.mode === 'navigate'
    ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
    : fetch(req, { cache: 'no-cache' });
  e.respondWith(net.then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then(hit => hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined))
    .then(hit => hit || Response.error())));
});
