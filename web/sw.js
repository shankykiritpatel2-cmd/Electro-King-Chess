const CACHE_NAME = 'electro-king-v223';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './info-pages.css',
  './about.html',
  './contact.html',
  './terms.html',
  './privacy.html',
  './firebase-service.js',
  './game.js',
  './stockfish.js',
  './stockfish.wasm',
  './manifest.json',
  './assets/icon_192.png',
  './assets/icon_512.png',
  './assets/neon-knight.png',
  './assets/launchericon-48x48.png',
  './assets/launchericon-72x72.png',
  './assets/launchericon-96x96.png',
  './assets/launchericon-144x144.png',
  './assets/launchericon-192x192.png',
  './assets/launchericon-512x512.png'
];

// Install Event - cache core assets
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Service Worker: Caching assets...');
      return cache.addAll(ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Activate Event - clean old caches immediately
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('Service Worker: Clearing old cache...', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event - Network First bypassing HTTP cache for core code/HTML with safe Cache Fallback
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) {
    return;
  }
  const urlPath = new URL(e.request.url).pathname;
  const isCodeOrHtml = urlPath.endsWith('/') || /\.(html|js|css|json)$/i.test(urlPath);
  const netReq = isCodeOrHtml ? new Request(e.request, { cache: 'no-store' }) : e.request;
  e.respondWith(
    fetch(netReq).then((response) => {
      if (response && response.status === 200) {
        const responseClone = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(e.request, responseClone);
        });
      }
      return response;
    }).catch(() => {
      return caches.match(e.request, { ignoreSearch: true }).then((cached) => {
        return cached || new Response('', { status: 503, statusText: 'Offline' });
      });
    })
  );
});
