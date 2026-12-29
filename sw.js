// IDKDO — service worker : l'appli s'ouvre instantanément depuis le cache.
// Quand une nouvelle version est publiée (VERSION change), elle est téléchargée
// en arrière-plan et la page se recharge automatiquement dessus.
const VERSION = 'idkdo-v11';
const FILES = ['./', './index.html', './manifest.json', './logo.png'];

self.addEventListener('install', e => {
  // cache: 'reload' = toujours télécharger la dernière version publiée
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  // Seulement les fichiers de l'appli (pas les appels au Google Sheet)
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.open(VERSION).then(async cache => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const network = fetch(req)
        .then(res => { if (res.ok) cache.put(req, res.clone()); return res; })
        .catch(() => cached);
      return cached || network;
    })
  );
});
