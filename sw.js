const CACHE = 'tracker-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/css/style.css',
  '/css/dark.css',
  '/js/app.js',
  '/js/prayers.js',
  '/js/habits.js',
  '/js/sport.js',
  '/js/stats.js',
  '/js/storage.js',
  '/manifest.json'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow('/'));
});
