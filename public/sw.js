const CACHE_NAME = 'wikipc-v1';
const ASSET_CACHE = 'wikipc-assets-v1';
const ONE_DAY = 24 * 60 * 60 * 1000;

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(ASSET_CACHE).then((cache) => cache.addAll(['/']))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== ASSET_CACHE)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  const isHTML = request.mode === 'navigate' || request.destination === 'document';
  const isAsset = url.pathname.startsWith('/assets/') || url.pathname.match(/\.(js|css|woff2?|png|svg|jpg|jpeg|webp)$/i);

  if (isHTML) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then((r) => r || caches.match('/')))
    );
    return;
  }

  if (isAsset) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) {
          const cacheTime = cached.headers.get('sw-cached-at');
          if (cacheTime) {
            const age = Date.now() - parseInt(cacheTime, 10);
            if (age < ONE_DAY) {
              return cached;
            }
          }
        }

        return fetch(request)
          .then((response) => {
            if (response.ok) {
              const headers = new Headers(response.headers);
              headers.set('sw-cached-at', String(Date.now()));
              const cached = new Response(response.clone().body, {
                status: response.status,
                statusText: response.statusText,
                headers,
              });
              caches.open(ASSET_CACHE).then((cache) => cache.put(request, cached));
              return response;
            }
            return response;
          })
          .catch(() => cached || Response.error());
      })
    );
    return;
  }
});
