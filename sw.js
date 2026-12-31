const CACHE_NAME = "find-it-shell-play-remember-1";
const APP_SHELL = [
  "/",
  "/index.html",
  "/css/app.css?v=challenge-packs-1",
  "/js/config.js",
  "/js/session.js",
  "/js/invitations.js",
  "/js/api.js?v=play-host-1",
  "/js/app.js?v=play-remember-1",
  "/js/game.js?v=play-host-1",
  "/js/challenges.js?v=host-controls-1",
  "/js/photos.js",
  "/js/voting.js?v=host-controls-1",
  "/js/results.js?v=host-controls-2",
  "/js/pwa.js",
  "/privacy.html",
  "/manifest.webmanifest",
  "/icons/find-it-192.png",
  "/icons/find-it-512.png",
  "/file_000000007b7482439f203e4e18c18fa5.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const requestUrl = new URL(event.request.url);
  if (event.request.method !== "GET" || requestUrl.origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {
    event.respondWith(fetch(event.request).catch(() => caches.match("/index.html")));
    return;
  }

  if (requestUrl.pathname.startsWith("/js/") || requestUrl.pathname.startsWith("/css/") || requestUrl.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        const update = fetch(event.request).then((response) => {
          if (response.ok) caches.open(CACHE_NAME).then((cache) => cache.put(event.request, response.clone()));
          return response;
        });
        return cached || update;
      })
    );
  }
});
