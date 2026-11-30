/* Mahjong Garden PWA service worker – v7 */
const CACHE_NAME = 'mahjong-garden-v9';
const APP_FILES = ['./', './index.html', './mahjong_garden_demo.html', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/areas/gate.svg', './icons/areas/pond.svg', './icons/areas/bamboo.svg', './icons/areas/pavilion.svg'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(APP_FILES.map(async file => { try { await cache.add(file); } catch (e) { /* optional asset */ } }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('mahjong-garden-') && k !== CACHE_NAME).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  const isPage = event.request.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/');
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (isPage) {
      try {
        const fresh = await fetch(event.request, { cache: 'no-store' });
        if (fresh && fresh.ok) cache.put(event.request, fresh.clone());
        return fresh;
      } catch (e) {
        return (await cache.match(event.request)) || (await cache.match('./index.html')) || Response.error();
      }
    }
    const cached = await cache.match(event.request);
    if (cached) return cached;
    try { const response = await fetch(event.request); if (response && response.ok) cache.put(event.request, response.clone()); return response; }
    catch (e) { return Response.error(); }
  })());
});
