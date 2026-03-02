@@ -20,51 +20,51 @@ A progressive web app for **Boots Pharmacy pharmacists** to manage shifts, manda
| **Timetable OCR** | Upload rota photo → auto-scan → tap shift time to set |
| **Shift History** | All completed shifts stored locally with full details |
| **Offline Ready** | Full offline support via Service Worker |

---

## 📱 Install on iPhone

1. Open `index.html` URL in **Safari** (not Chrome)
2. Tap the **Share** button (box with arrow)
3. Tap **Add to Home Screen**
4. Tap **Add** — icon appears on your home screen
5. Open from home screen — runs as a standalone app ✅

---

## 🗂 File Structure

```
bootsrx/
├── index.html          ← Main PWA entry point
├── manifest.json       ← PWA manifest (name, icons, display)
├── sw.js               ← Service worker (offline caching)
├── css/
│   └── style.css       ← All styles (variables, flip card, animations)
├── js/
├── JS/
│   ├── state.js        ← State management + localStorage
│   ├── timer.js        ← 8hr countdown, alarm polling, vibration
│   ├── checklist.js    ← Task list render + interactions
│   ├── timetable.js    ← OCR upload + manual entry
│   ├── ui.js           ← All UI rendering, nav, settings, summary
│   └── app.js          ← Entry point, SW registration, global fns
└── icons/
    ├── icon-72.png     ← PWA icons (all sizes)
    ├── icon-96.png
    ├── icon-128.png
    ├── icon-144.png
    ├── icon-152.png
    ├── icon-192.png
    ├── icon-384.png
    └── icon-512.png
```

---

## 🚀 Deploy on GitHub Pages

1. Create a new GitHub repo (e.g. `bootsrx`)
2. Upload **all files** keeping the folder structure
3. Go to **Settings → Pages**
4. Set Source: **Deploy from a branch**, branch: `main`, folder: `/ (root)`
index.html
index.html
+6
-6

sw.js
sw.js
+7
-7

/* BootsRx Service Worker v2.0 */
const CACHE = 'bootsrx-v2';
const CACHE = 'bootsrx-v3';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/state.js',
  './js/ui.js',
  './js/timer.js',
  './js/checklist.js',
  './js/timetable.js',
  './JS/app.js',
  './JS/state.js',
  './JS/ui.js',
  './JS/timer.js',
  './JS/checklist.js',
  './JS/timetable.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  'https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600;700&display=swap'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, {mode:'no-cors'}))))
    .catch(() => {}) // don't fail install on font cache miss
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => clients.claim())
  );
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        if (res && res.status === 200 && res.type !== 'opaque') {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      }).catch(() => {
        // Offline fallback
        if (e.request.destination === 'document') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
