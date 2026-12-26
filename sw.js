// Aumentare il numero di versione quando cambiano i file dell'app.
const PREFIX = 'benessere-pwa-' + self.registration.scope + '-';
const CACHE = PREFIX + 'v1';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'].map(p => new URL(p, self.registration.scope).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      if (!response.ok) throw new Error('Pagina non disponibile');
      if (ASSETS.includes(request.url)) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE).then(cache => Promise.all([cache.put(ASSETS[0], copy.clone()), cache.put(ASSETS[1], copy)])));
      }
      return response;
    }).catch(async () => (await caches.match(ASSETS[1])) || Response.error()));
  } else if (ASSETS.includes(request.url)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(request)) || fetch(request)));
  }
});
