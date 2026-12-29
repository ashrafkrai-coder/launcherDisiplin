// Network-first app shell; preserve offline access and update installed PWAs.
const CACHE = "portal-v7-circular";
const ASSETS = ["./", "./index.html", "./apps.js", "./manifest.json",
  "./icons/icon.svg", "./icons/icon-192.png", "./icons/icon-512.png",
  "./icons/maskable-192.png", "./icons/maskable-512.png",
  "./icons/apple-touch-icon.png", "./icons/favicon-32.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("portal-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    try {
      const response = await fetch(e.request);
      if (response.ok) {
        const cache = await caches.open(CACHE);
        await cache.put(e.request, response.clone()).catch(() => {});
      }
      return response;
    } catch {
      const existing = await caches.match(e.request, {ignoreSearch:true});
      if (existing) return existing;
      return e.request.mode === "navigate" ? (await caches.match("./index.html") || Response.error()) : Response.error();
    }
  })());
});
