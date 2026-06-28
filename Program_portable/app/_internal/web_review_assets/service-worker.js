const CACHE_NAME = __CACHE_NAME__;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(event.request);
    if (cached) return cached;
    try {
      return await fetch(event.request);
    } catch (error) {
      if (event.request.mode === "navigate") {
        const fallback = await cache.match(
          new URL("./index.html", self.registration.scope)
        );
        if (fallback) return fallback;
      }
      return new Response(
        "Band Review neni dostupny offline. Nejprve pouzijte Stahnout do telefonu.",
        { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }
      );
    }
  })());
});
