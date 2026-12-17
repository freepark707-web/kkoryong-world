// Kkoryong World Service Worker (v23 — Offline-First PWA Cache!)
const CACHE_NAME = "kkoryong-world-v32";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=32",
  "./data.js?v=27",
  "./sprites3d.js?v=30",
  "./tracing.js?v=27",
  "./storybook.js?v=27",
  "./adventure.js?v=28",
  "./music.js?v=31",
  "./app.js?v=32",
  "./manifest.json",
  "./assets/sprites3d/manifest.json?v=30",
  "./assets/gwiryeong.png?v=19",
  "./assets/kkoryong.png?v=19",
  "./assets/ttungryong.png?v=19",
  "./assets/naryong.png?v=19",
  "./assets/bg_magic_stage_portrait.jpg",
  "./assets/bg_magic_stage.jpg",
  "./assets/prop_tiara_3d.png",
  "./assets/prop_wand_3d.png",
  "./assets/sprite_heart_egg.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML/JS/CSS so updates always land fresh; cache-first for heavy assets/audio!
  const isCode = /\.(html|js|css)(\?|$)/i.test(url.pathname) || url.pathname.endsWith("/");
  if (isCode) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((m) => m || caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
