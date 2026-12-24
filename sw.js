// WikiPC service worker v5 — офлайн-оболочка + пре-кэш + кэш фида цен.
const VERSION = 'v5';
const SHELL_CACHE = `wikipc-shell-${VERSION}`;
const ASSET_CACHE = `wikipc-assets-${VERSION}`;
const ONE_DAY = 24 * 60 * 60 * 1000;

// Пре-кэш: сама страница-оболочка, офлайн-страница и favicon.
// og-image.png НЕ пре-кэшируем: он нужен только соц. краулерам (og:/twitter:),
// на сайте не отображается, и его 52 KB не должны качаться при первом визите.
// Хэш-ассеты (/assets/*) кэшируются лениво при первом запросе (см. fetch).
const PRECACHE = ['./', './offline.html', './favicon.svg'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(PRECACHE))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== ASSET_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isHTML = request.mode === 'navigate' || request.destination === 'document';
  const isViteAsset = url.pathname.includes('/assets/');
  const isFeed = url.pathname.endsWith('/prices.json');
  const isAsset =
    isViteAsset || url.pathname.match(/\.(js|css|woff2?|png|svg|jpg|jpeg|webp)$/i);

  // HTML-навигация: сеть → кэш оболочки → офлайн-страница.
  if (isHTML) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then((r) => r || caches.match('./'))
            .then((r) => r || caches.match('./offline.html'))
        )
    );
    return;
  }

  // Хэш-ассеты неизменяемы: кэш навсегда, без ревалидации.
  if (isViteAsset) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok) {
            const cachedResponse = new Response(response.clone().body, {
              status: response.status,
              statusText: response.statusText,
              headers: new Headers(response.headers),
            });
            caches.open(ASSET_CACHE).then((cache) => cache.put(request, cachedResponse));
          }
          return response;
        });
      })
    );
    return;
  }

  // Фид цен: сеть в приоритете, при офлайне — последний кэш.
  if (isFeed) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(ASSET_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then((r) => r || Response.error()))
    );
    return;
  }

  // Прочие ассеты: сеть → кэш с окном в 1 сутки.
  if (isAsset) {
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
            }
            return response;
          })
          .catch(() => cached || Response.error());
      })
    );
  }
});
