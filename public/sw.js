const CACHE_NAME = 'crypto-vault-cache-v1';
const OFFLINE_URL = '/offline';

const PRECACHE_ASSETS = [
  OFFLINE_URL,
  '/favicon.ico',
  '/favicon.svg',
  '/site.webmanifest',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/maskable-icon.png'
];

// Exclusion lists for paths that must never be cached under any circumstances (sensitive data / auth / dynamic live stream APIs)
const CACHE_EXCLUSIONS = [
  '/api/auth',
  '/api/login',
  '/api/register',
  '/api/logout',
  '/api/csrf',
  '/api/user',
  '/api/mining',
  '/api/achievements',
  '/api/market',
  '/api/webhooks',
  '/_next/data',
  '/admin',
  '/dashboard'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Pre-caching offline fallback and core assets');
      return cache.addAll(PRECACHE_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('[Service Worker] Deleting obsolete cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // 1. Only intercept same-origin or explicit static assets (e.g. fonts) and only handle GET requests
  if (request.method !== 'GET') {
    return;
  }

  // 2. Security exclusion check: check if the route matches any excluded path
  const isExcluded = CACHE_EXCLUSIONS.some(excludePath => url.pathname.startsWith(excludePath));
  if (isExcluded) {
    return;
  }

  // 3. For navigation requests (loading an HTML page)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Put the fetched page into cache dynamically for offline use (only if successful)
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, copy);
            });
          }
          return response;
        })
        .catch(() => {
          // If network fails, try to load the page from the cache, or fallback to offline page
          return caches.match(request).then((cachedResponse) => {
            if (cachedResponse) {
              return cachedResponse;
            }
            return caches.match(OFFLINE_URL);
          });
        })
    );
    return;
  }

  // 4. For static assets (JS, CSS, images, webmanifest, fonts)
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        // Return cached version immediately and let network update it in the background if it is a Next resource (stale-while-revalidate)
        if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/') || url.pathname.startsWith('/images/')) {
          fetch(request).then((response) => {
            if (response.ok) {
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(request, response);
              });
            }
          }).catch(() => { /* ignore background sync errors */ });
        }
        return cachedResponse;
      }

      // If not in cache, fetch it from network and cache it if it is a safe static resource
      return fetch(request).then((response) => {
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }

        const shouldCache =
          url.pathname.startsWith('/_next/static/') ||
          url.pathname.startsWith('/icons/') ||
          url.pathname.startsWith('/images/') ||
          url.pathname === '/site.webmanifest' ||
          url.pathname.endsWith('.woff2') ||
          url.pathname.endsWith('.css') ||
          url.pathname.endsWith('.js');

        if (shouldCache) {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseToCache);
          });
        }

        return response;
      }).catch((err) => {
        // Return offline assets or fallback gracefully
        if (request.destination === 'image') {
          return caches.match('/favicon.svg');
        }
        throw err;
      });
    })
  );
});
