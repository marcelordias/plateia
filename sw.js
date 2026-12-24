// Cada pasta da app tem versões independentes, mesmo no mesmo domínio.
const ROOT = self.registration.scope;
const PREFIX = 'plateia:' + encodeURIComponent(ROOT) + ':';
const CACHE = PREFIX + '0.2.2-45347a2e0e';
const ICON = new URL('icon.png', ROOT).href;
const INDEX = new URL('index.html', ROOT).href;

self.addEventListener('install', (event) => {
  // O index inclui CSS, fonte, worker e motor. O próprio sw.js é gerido pelo browser.
  const files = [ROOT, ICON].map((url) => new Request(url, { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(files)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});

// A página pede a troca de versão apenas no arranque.
self.addEventListener('message', (event) => {
  if (event.data === 'activate') event.waitUntil(self.skipWaiting());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  const page = request.mode === 'navigate' && (url.href === ROOT || url.href === INDEX);
  if (!page && request.url !== ICON) return;
  event.respondWith(caches.match(page ? ROOT : ICON, { cacheName: CACHE }).then((hit) => hit || fetch(request)));
});
