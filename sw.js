/* 서비스 워커: 온라인이면 늘 새 판을 받아 저장해 두고(브라우저나 서버가 붙들고 있던 예전 것을 쓰지 않는다), 오프라인이면 저장해 둔 것으로 연다 */
const CACHE = 'samgukji-d207a4512c';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const page = e.request.mode === 'navigate' || u.pathname.endsWith('/index.html');
  /* 게임 본문은 주소 뒤에 시각을 붙여 받는다: 예전에 받아 둔 것이 십 분쯤 그대로 쓰이는 일을 막는다 */
  const net = page ? fetch(u.origin + u.pathname + '?v=' + Date.now(), { cache: 'no-store' }).then(r => (r.redirected ? fetch(e.request) : r)) : fetch(e.request);
  e.respondWith(net.then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
