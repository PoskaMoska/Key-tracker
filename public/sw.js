self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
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
