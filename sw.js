// Lets the app open without a signal. Updates win whenever there is one. Weather itself is never kept here.
const CACHE = "weather-app-2", FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-512.png", "leaflet.js", "leaflet.css"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("weather-app-") && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), saved = await cache.match(e.request, { ignoreSearch: true });
    const live = fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!saved) return live;
    // On a weak signal, don't wait more than 3 seconds.
    return Promise.race([live.catch(() => saved), new Promise(r => setTimeout(() => r(saved), 3000))]);
  })());
});
