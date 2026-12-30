/* =========================================================
   My Work — Service Worker (Offline-First + Future Web Push)
   ========================================================= */

const CACHE_NAME = 'my-work-cache-v1.0.4';

const APP_SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.ico',
  '/favicon.svg',
  '/css/themes.css',
  '/css/animations.css',
  '/css/styles.css',
  '/assets/icons/logo.svg',
  '/assets/icons/logo-horizontal.svg',
  '/assets/icons/favicon.svg',
  '/assets/icons/favicon-32.png',
  '/assets/icons/icon-192.png',
  '/assets/icons/icon-512.png',
  '/assets/icons/apple-touch-icon.png',
  '/js/app.js',
  '/js/router.js',
  '/js/database.js',
  '/js/storage.js',
  '/js/task-manager.js',
  '/js/reminder-engine.js',
  '/js/notification-manager.js',
  '/js/theme-manager.js',
  '/js/pwa-manager.js',
  '/js/utils.js',
  '/components/icons.js',
  '/components/sidebar.js',
  '/components/navbar.js',
  '/components/bottom-nav.js',
  '/components/task-card.js',
  '/components/task-form.js',
  '/components/modal.js',
  '/components/toast.js',
  '/components/skeleton.js',
  '/components/notification-panel.js',
  '/pages/dashboard.js',
  '/pages/tasks.js',
  '/pages/task-details.js',
  '/pages/pending.js',
  '/pages/running.js',
  '/pages/completed.js',
  '/pages/overdue.js',
  '/pages/notifications.js',
  '/pages/settings.js',
  '/pages/not-found.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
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
  if (url.pathname.startsWith('/api/')) return;

  // SPA navigation requests: network first, fall back to cached index.html
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', clone));
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Static assets: cache first, update in background
  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const clone = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return networkRes;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});

// Future Level 2: Web Push event handler (requires backend push server)
self.addEventListener('push', (event) => {
  let payload = {
    title: 'My Work রিমাইন্ডার',
    body: 'আপনার কিছু অসমাপ্ত কাজ রয়েছে। একবার দেখে নিন।',
    url: '/notifications'
  };

  if (event.data) {
    try {
      payload = { ...payload, ...event.data.json() };
    } catch {
      payload.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/assets/icons/icon-192.png',
      badge: '/assets/icons/favicon-32.png',
      lang: 'bn-BD',
      data: { url: payload.url || '/' }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          if ('navigate' in client) client.navigate(targetUrl);
          return;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
