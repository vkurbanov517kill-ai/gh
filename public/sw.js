const CACHE_NAME = 'wikipc-v3';
const ASSET_CACHE = 'wikipc-assets-v3';
const ONE_DAY = 24 * 60 * 60 * 1000;

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(ASSET_CACHE).then((cache) => cache.addAll(['./'])));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME && key !== ASSET_CACHE).map((key) => caches.delete(key))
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
  const isViteAsset = url.pathname.includes('/assets/');
  const isAsset = isViteAsset || url.pathname.match(/\.(js|css|woff2?|png|svg|jpg|jpeg|webp)$/i);

  if (isHTML) {
    // Network-first HTML with cache fallback for offline.
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then((r) => r || caches.match('./')))
    );
    return;
  }

  if (isViteAsset) {
    // Content-hashed files are immutable: cache forever, never revalidate.
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response.ok) {
              const cachedResponse = new Response(response.clone().body, {
                status: response.status,
                statusText: response.statusText,
                headers: new Headers(response.headers),
              });
              caches.open(ASSET_CACHE).then((cache) => cache.put(request, cachedResponse));
            }
            return response;
          })
          .catch(() => Response.error());
      })
    );
    return;
  }

  if (isAsset) {
    // Unkeyed assets: network-first with 1-day cache window.
    event.respondWith(
      caches.match(request).then((cached) => {
        const cacheTime = cached && cached.headers.get('sw-cached-at');
        if (cached && cacheTime && Date.now() - parseInt(cacheTime, 10) < ONE_DAY) {
          return cached;
        }
        return fetch(request)
          .then((response) => {
            if (response.ok) {
              const headers = new Headers(response.headers);
              headers.set('sw-cached-at', String(Date.now()));
              const cachedResponse = new Response(response.clone().body, {
                status: response.status,
                statusText: response.statusText,
                headers,
              });
              caches.open(ASSET_CACHE).then((cache) => cache.put(request, cachedResponse));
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
