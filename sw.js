/* MomCare Korea prototype — offline service worker (app shell + local PNG assets only).
   No external hosts are cached or contacted. All URLs are relative to this app's folder.
   v2 (2027-01-01): cache version bumped for the 5-language birth & childcare benefits card.
   v3 (2027-01-01): cache version bumped for the 4 growing-up childcare benefit cards (ages 0-12).
   v4 (2027-01-01): cache version bumped for the compact benefits summary + 17-region selector.
   v5 (2027-01-01): cache version bumped for the 5-tab bottom-nav layout (가이드·병원·카드·혜택·준비) with phone directory + prep timeline/visa/checklist. */
const CACHE_NAME = 'momcare-offline-v5';
const PRECACHE = [
  './',
  './index.html',
  './manifest.json',
  './assets/momcare_icon.png',
  './assets/week04_seed.png',
  './assets/week06_blueberry.png',
  './assets/week08_raspberry.png',
  './assets/week12_lime.png',
  './assets/week16_avocado.png',
  './assets/week20_banana.png',
  './assets/week24_corn.png',
  './assets/week28_eggplant.png',
  './assets/week32_squash.png',
  './assets/week38_watermelon.png',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true })
      .then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        }).catch(() => caches.match('./index.html'));
      })
  );
});
