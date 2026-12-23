/* ============================================================
   sw.js — Service Worker
   Loyiha fayllarini keshlaydi -> birinchi ochilishdan keyin
   internetsiz ham to'liq ishlaydi.

   MUHIM: fayllarni o'zgartirgandan keyin CACHE nomidagi raqamni
   oshiring, aks holda brauzer eski nusxani ko'rsatadi.
   ============================================================ */

const CACHE = 'ishora-v15';

const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/app.js',
  './js/i18n.js',
  './js/vocabulary.js',
  './js/recognizer.js',
  './js/storage.js',
  './js/keyboard.js',
  './js/builtin.js',
  './js/handicons.js',
  './js/uzsl.js',
  './js/lugat.js',
  './js/lugatnet.js',
  './js/lugat.txt',
  './signs/posters.jpg',
  './icons/icon.svg',
  './fonts/bricolage-grotesque-latin-wght-normal.woff2',
  './fonts/bricolage-grotesque-latin-ext-wght-normal.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './vendor/mediapipe/hands.js',
  './vendor/mediapipe/hands.binarypb',
  './vendor/mediapipe/hands_solution_packed_assets.data',
  './vendor/mediapipe/hands_solution_packed_assets_loader.js',
  './vendor/mediapipe/hands_solution_simd_wasm_bin.js',
  './vendor/mediapipe/hands_solution_simd_wasm_bin.wasm',
  './vendor/mediapipe/hands_solution_simd_wasm_bin.data',
  './vendor/mediapipe/hands_solution_wasm_bin.js',
  './vendor/mediapipe/hands_solution_wasm_bin.wasm',
  './vendor/mediapipe/hand_landmark_full.tflite',
  './vendor/mediapipe/hand_landmark_lite.tflite',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      // Bitta fayl yuklanmasa ham o'rnatish to'xtab qolmasin
      await Promise.all(
        CORE.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => {
            /* o'tkazib yuboriladi */
          })
        )
      );
      self.skipWaiting();
    })
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  /* CDN'dan kelgan UzSL kutubxonalarini ham keshlaymiz — shunda
     birinchi yuklanishdan keyin bu rejim ham oflayn ishlaydi. */
  if (url.origin !== location.origin) {
    if (url.hostname === 'cdn.jsdelivr.net') {
      e.respondWith(
        caches.match(req).then(
          (hit) =>
            hit ||
            fetch(req).then((res) => {
              if (res && (res.status === 200 || res.type === 'opaque')) {
                const copy = res.clone();
                caches.open(CACHE).then((c) => c.put(req, copy));
              }
              return res;
            })
        )
      );
    }
    return;
  }

  /* Ikki xil strategiya.

     1) Kod va sahifa (html, css, js) — AVVAL TARMOQ.
        Sabab: yangi versiya chiqqanda foydalanuvchi uni darhol ko'rishi
        kerak. Avval keshdan berilsa, odam eski dizaynni ko'rib turadi va
        brauzer keshini qo'lda tozalashga majbur bo'ladi.
        Tarmoq bo'lmasa — keshdan beriladi, ya'ni oflayn ishlash saqlanadi.

     2) Og'ir va o'zgarmas fayllar (model, shriftlar, ikonkalar) —
        AVVAL KESH. Ular deyarli hech qachon o'zgarmaydi va 24 MB
        bo'lgani uchun har safar tarmoqdan tortib o'tirish ma'nosiz. */

  const isAsset = /\/(vendor|fonts|icons|models|signs)\//.test(url.pathname);

  if (isAsset) {
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res && res.status === 200 && res.type === 'basic') {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(req, copy));
            }
            return res;
          })
      )
    );
    return;
  }

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
