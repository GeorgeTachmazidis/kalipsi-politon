// public/sw.js
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // This service worker does nothing but ensure PWA installation works
  // on some Android versions/browsers that require one.
  // It simply passes requests through.
  event.respondWith(fetch(event.request));
});
