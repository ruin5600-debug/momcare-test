/* 한누리맘 (HanNuri Mom) — offline service worker (app shell + local PNG assets only).
   No external hosts are cached or contacted. All URLs are relative to this app's folder.
   v2 (2027-01-01): cache version bumped for the 5-language birth & childcare benefits card.
   v3 (2027-01-01): cache version bumped for the 4 growing-up childcare benefit cards (ages 0-12).
   v4 (2027-01-01): cache version bumped for the compact benefits summary + 17-region selector.
   v5 (2027-01-01): cache version bumped for the 5-tab bottom-nav layout (가이드·병원·카드·혜택·준비) with phone directory + prep timeline/visa/checklist.
   v6 (2027-01-01): brand rename 한누리맘 + plain-language cards + clinical week math.
   v1.0.0 (2027-01-01): clean production release — cache name moved to 'hannurimom-offline-v1'.
     - cache isolation: activate deletes ONLY this app's old caches (prefixes 'momcare-' / 'hannurimom-');
       other apps on the same origin (e.g. kiip-study-*) are never touched.
     - fetch returns the HTML offline fallback ONLY for navigate / HTML requests; images, JSON, CSS and JS never get HTML back. */
const CACHE_PREFIXES = ['momcare-', 'hannurimom-'];
const CACHE_NAME = 'hannurimom-offline-v1';
const PRECACHE = [
  './',
  './index.html',
  './manifest.json',
  './privacy.html',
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
      .then((keys) => Promise.all(
        keys
          .filter((k) => CACHE_PREFIXES.some((p) => k.indexOf(p) === 0) && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

function isHtmlRequest(req) {
  if (req.mode === 'navigate' || req.destination === 'document') return true;
  const accept = req.headers.get('accept') || '';
  return accept.indexOf('text/html') !== -1;
}

function cacheFirst(req) {
  return caches.match(req, { ignoreSearch: true }).then((hit) => {
    if (hit) return hit;
    return fetch(req).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
      }
      return res;
    });
  });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (isHtmlRequest(req)) {
    /* HTML navigation: cached shell first; offline fallback is the cached HTML shell ONLY. */
    event.respondWith(
      cacheFirst(req).catch(() => caches.match('./index.html').then((hit) => hit || caches.match('./')))
    );
    return;
  }

  /* Images, JSON, CSS, JS: cache-first, network second. No HTML fallback here —
     an offline miss rejects like a normal network error instead of returning HTML for a PNG. */
  event.respondWith(cacheFirst(req));
});
