/* Offline režim průvodce: soubory se uloží do telefonu při první návštěvě. */
const VERZE = 'claude-pruvodce-v1';
const SOUBORY = [
  './',
  'index.html',
  'manifest.webmanifest',
  'Claude_pruvodce.pdf',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERZE).then(c => c.addAll(SOUBORY)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(klice => Promise.all(klice.filter(k => k !== VERZE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Nejdřív síť (aby se načetla nová verze), bez internetu uložená kopie. */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(odp => {
        if (odp.ok && new URL(e.request.url).origin === location.origin) {
          const kopie = odp.clone();
          caches.open(VERZE).then(c => c.put(e.request, kopie));
        }
        return odp;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
