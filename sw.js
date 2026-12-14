"use strict";

const CACHE = "gh-live-test-v07";

const FILES = [
  "./index.html",
  "./manifest.webmanifest",
  "./css/style.css",
  "./css/components.css",
  "./css/mobile.css",
  "./css/polish.css",
  "./js/app.js",
  "./js/community.js",
  "./js/navigation.js",
  "./js/pwa.js",
  "./assets/logo/Gronne-Hjerter-original.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(FILES))
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key =>
          key.startsWith("gh-live-test-") &&
          key !== CACHE
        ).map(key => caches.delete(key))
      )
    )
  );
});

self.addEventListener("fetch", event => {
  if (
    event.request.method !== "GET" ||
    new URL(event.request.url).origin !== self.location.origin ||
    !event.request.url.startsWith(self.registration.scope)
  ) return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() =>
        caches.match("./index.html")
      )
    );
    return;
  }

  event.respondWith(
    fetch(event.request).catch(() =>
      caches.match(event.request)
    )
  );
});
