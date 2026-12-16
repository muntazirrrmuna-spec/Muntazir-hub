/* =====================================================
   sw.js - SERVICE WORKER
   A service worker is a small script that runs in the background.
   Here it saves (caches) all app files on the phone, so the app
   opens even with NO internet.
   ===================================================== */

// Name of our cache. IMPORTANT: when you change index.html later,
// change this version (v1 -> v2) so phones download the new files.
const CACHE_NAME = "study-hub-v1";

// All files that must work offline
const FILES_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

/* ---------- INSTALL: runs once when the service worker is first added ---------- */
// Download and save all the files above into the cache.
self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();   // activate the new version immediately
});

/* ---------- ACTIVATE: runs after install ---------- */
// Delete old caches from earlier versions to free up space.
self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(
        names.filter(function (n) { return n !== CACHE_NAME; })
             .map(function (n) { return caches.delete(n); })
      );
    })
  );
  self.clients.claim();
});

/* ---------- FETCH: runs every time the app asks for a file ---------- */
// Strategy "cache first": use the saved copy if we have it,
// otherwise get it from the internet (and keep a copy for next time).
self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;   // only handle normal page/file requests

  event.respondWith(
    caches.match(event.request).then(function (cached) {
      if (cached) return cached;                 // found offline copy

      return fetch(event.request).then(function (response) {
        // save a copy of the new file for later
        const copy = response.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put(event.request, copy); });
        return response;
      }).catch(function () {
        // offline and not cached: fall back to the main page
        return caches.match("./index.html");
      });
    })
  );
});
