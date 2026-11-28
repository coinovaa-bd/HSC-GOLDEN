const CACHE = 'hsc-golden-v1';
const FILES = [
  './',
  './index.html',
  './questions.js',
  './manifest.webmanifest'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(FILES))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys
        .filter(key => key !== CACHE)
        .map(key => caches.delete(key))
    ))
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method === 'GET') {
    event.respondWith(
      caches.match(event.request).then(response => {
        return response || fetch(event.request)
          .then(networkResponse => {
            const copy = networkResponse.clone();
            caches.open(CACHE).then(cache => {
              cache.put(event.request, copy);
            });
            return networkResponse;
          })
          .catch(() => caches.match('./index.html'));
      })
    );
  }
});
