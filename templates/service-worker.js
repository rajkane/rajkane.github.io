const CACHE_NAME = __CACHE_NAME__;
const ASSETS = __ASSETS__;
const ASSET_PATHS = new Set(ASSETS);
const CACHE_PREFIX = "dtorac-offline-";

self.addEventListener("install", (event) => {
    event.waitUntil(caches.open(CACHE_NAME).then((cache) =>
        cache.addAll(ASSETS.map((url) => new Request(url, { cache: "reload" })))
    ));
});

self.addEventListener("activate", (event) => {
    event.waitUntil(caches.keys().then((keys) => Promise.all(
        keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
    )));
});

self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") return;
    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin) return;
    const pathname = url.pathname.endsWith("/index.html")
        ? url.pathname.slice(0, -"index.html".length)
        : url.pathname;
    if (!ASSET_PATHS.has(pathname)) return;
    event.respondWith(caches.open(CACHE_NAME).then((cache) =>
        cache.match(pathname).then((response) => response || fetch(event.request))
    ));
});
