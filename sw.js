/**
 * sw.js — Local Code-Only Offline & Repeat-Visit Cache (Zero external URLs or media files).
 * Pre-caches HTML, CSS, Three.js, and procedural 3D/Web-Audio scripts on the user's device
 * so subsequent visits launch immediately without network latency.
 */
const CACHE_NAME = "santa-404-express-v6";
const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./three.min.js",
  "./src/audio3d.js",
  "./src/world3d.js",
  "./src/sleigh3d.js",
  "./src/santa3d.js",
  "./src/main3d.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS)).catch(() => {})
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
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchFresh = fetch(event.request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || fetchFresh;
    })
  );
});
