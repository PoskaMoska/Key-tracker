const SHELL_CACHE = 'key-tracker-shell-v19';
const API_CACHE = 'key-tracker-api-v1';

const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-1024.png',
  '/badge-96.png',
  '/styles.css',
  '/css/01-base.css',
  '/css/02-components.css',
  '/css/03-panels.css',
  '/css/04-media-part1.css',
  '/css/05-modals-history.css',
  '/css/06-zones.css',
  '/css/07-modals-dark.css',
  '/css/08-media-part2.css',
  '/css/09-utilities.css',
  '/app.js',
  '/js/voice/text-cleaner.js',
  '/js/voice/fuzzy-matcher.js',
  '/js/voice/number-parser.js',
  '/js/voice/voice-input.js',
  '/js/zone-access/search.js',
  '/js/tkd-houses.json',
  '/js/zone-boundaries.json',
];

const CACHEABLE_API_PATHS = [
  '/api/whoami',
  '/api/zone-access/full',
  '/api/zone-access',
  '/api/zones',
  '/api/state',
  '/api/people',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => Promise.all(
        SHELL_ASSETS.map((assetUrl) =>
          fetch(assetUrl, { cache: 'no-cache' })
            .then((res) => (res && res.ok ? cache.put(assetUrl, res) : null))
            .catch(() => {})
        )
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  let removedOldShellCache = false;
  event.waitUntil(
    caches.keys()
      .then((keys) => {
        const obsolete = keys.filter((k) => k !== SHELL_CACHE && k !== API_CACHE);
        removedOldShellCache = obsolete.some((k) => k.startsWith('key-tracker-shell-'));
        return Promise.all(obsolete.map((k) => caches.delete(k)));
      })
      .then(() => clients.claim())
      .then(() => {
        if (!removedOldShellCache) return;
        return clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
          clientList.forEach((client) => {
            try {
              client.postMessage({ type: 'SW_UPDATED', cache: SHELL_CACHE });
            } catch (_) {}
          });
        });
      })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!req || req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.pathname === '/api/events' || url.pathname === '/sw.js') return; // Never intercept SSE stream or SW script

  // Read-only APIs: Network-first with offline cache fallback
  if (url.origin === self.location.origin && CACHEABLE_API_PATHS.includes(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(API_CACHE).then((cache) => cache.put(url.pathname, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.open(API_CACHE).then((cache) => cache.match(url.pathname))
          .then((cached) => cached || new Response(JSON.stringify({ offline: true }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' },
          }))
        )
    );
    return;
  }

  // HTML navigation: Network-first with offline fallback
  // Static assets (JS, CSS, JSON, icons): Stale-While-Revalidate for instant cold start & resume
  if (url.origin === self.location.origin && !url.pathname.startsWith('/api/')) {
    const isHtmlNav = req.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('.html');
    if (isHtmlNav) {
      event.respondWith(
        fetch(req, { cache: 'no-cache' })
          .then((res) => {
            if (res && res.ok) {
              const clone = res.clone();
              caches.open(SHELL_CACHE).then((cache) => cache.put(req, clone)).catch(() => {});
            }
            return res;
          })
          .catch(() => caches.match(req, { ignoreSearch: true })
            .then((cached) => cached || caches.match('/index.html'))
          )
      );
      return;
    }

    event.respondWith(
      caches.open(SHELL_CACHE).then((cache) =>
        cache.match(req, { ignoreSearch: true }).then((cached) => {
          const networkUpdate = fetch(req)
            .then((res) => {
              if (res && res.ok) {
                cache.put(req, res.clone()).catch(() => {});
              }
              return res;
            })
            .catch(() => cached);
          if (cached) {
            event.waitUntil(networkUpdate);
            return cached;
          }
          return networkUpdate;
        })
      )
    );
  }
});

function getDeviceLang() {
  const lang = String((self.navigator && self.navigator.language) || 'uk').toLowerCase();
  if (lang.startsWith('uk')) return 'uk';
  if (lang.startsWith('ru')) return 'ru';
  return 'en';
}

function pluralSlavic(n, one, few, many) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

function formatLocalizedNotification(data) {
  const lang = getDeviceLang();

  if (data && data.type === 'unreturned-keys' && Array.isArray(data.bundles)) {
    const count = Number(data.count) || data.bundles.length;
    const zoneWord = lang === 'en' ? 'Zone' : 'Зона';
    const listText = data.bundles
      .map((b) => (b && b.zone ? `${zoneWord} ${b.zone} · ${b.range}` : (b && b.range) || String(b)))
      .join(', ');

    if (lang === 'ru') {
      const word = pluralSlavic(count, 'связка', 'связки', 'связок');
      return {
        title: 'Напоминание: верни ключи',
        body: `У тебя до сих пор ${count} ${word} (${listText}). Не забудь вернуть до конца дня.`,
        openLabel: 'Открыть мои ключи',
      };
    }

    if (lang === 'en') {
      const word = count === 1 ? 'key bundle' : 'key bundles';
      return {
        title: 'Reminder: return keys',
        body: `You still have ${count} ${word} (${listText}). Don't forget to return before the end of the day.`,
        openLabel: 'Open my keys',
      };
    }

    const word = pluralSlavic(count, "зв'язка", "зв'язки", "зв'язок");
    return {
      title: 'Нагадування: поверни ключі',
      body: `У тебе досі ${count} ${word} (${listText}). Не забудь повернути до кінця дня.`,
      openLabel: 'Відкрити мої ключі',
    };
  }

  return {
    title: (data && data.title) || 'Ключи и доступ',
    body: (data && data.body) || '',
    openLabel: lang === 'ru' ? 'Открыть' : (lang === 'en' ? 'Open' : 'Відкрити'),
  };
}

self.addEventListener('push', (event) => {
  let data = { title: 'Ключи и доступ', body: '' };

  try {
    if (event.data) {
      data = event.data.json();
    }
  } catch (e) {
    data.body = event.data ? event.data.text() : '';
  }

  const localized = formatLocalizedNotification(data);
  const options = {
    body: localized.body,
    icon: '/icon-192.png',
    badge: '/badge-96.png',
    tag: (data && data.tag) || 'unreturned-keys',
    renotify: true,
    vibrate: [200, 100, 200],
    requireInteraction: true,
    data: { url: (data && data.url) || '/?mykeys=1' },
    actions: [
      { action: 'open-my-keys', title: localized.openLabel },
    ],
  };

  event.waitUntil(
    self.registration.showNotification(localized.title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification && event.notification.data && event.notification.data.url) || '/?mykeys=1';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url && 'focus' in client) {
          try {
            client.postMessage({ type: 'OPEN_MY_KEYS' });
          } catch (e) {}
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
