'use strict';

// Root-level placement gives the service worker the whole site scope.
// shortcut: runtime cache only, so the first visit is not available offline.
const CACHE_PREFIX = 'bingo-';
const CACHE = `${CACHE_PREFIX}v1`;

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(networkFirst(request));
});

async function networkFirst(request) {
  let cache = null;
  try {
    cache = await caches.open(CACHE);
  } catch (error) {
    // Cache storage unavailable (private mode, quota): keep serving from the network.
  }
  try {
    // no-cache: revalidate with the server so a deploy never mixes fresh HTML with stale CSS or JS.
    const response = await fetch(request, { cache: 'no-cache' });
    // A failed cache write must not hide a good network response.
    if (cache && response.status === 200) await cache.put(request, response.clone()).catch(() => {});
    return response;
  } catch (error) {
    if (cache) {
      const cached = await cache.match(request, { ignoreSearch: request.mode === 'navigate' });
      if (cached) return cached;
    }
    throw error;
  }
}
