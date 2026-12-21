/* Gravité rotative — service worker minimal.
   Rôle : permettre l'installation en PWA (app plein écran, sans la
   navigation par balayage de Chrome) et un démarrage hors-ligne de base.
   Stratégie : réseau d'abord pour la page (toujours la dernière version),
   cache en repli hors-ligne. */
var CACHE = "gravite-rotative-v1";
var FICHIERS = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(FICHIERS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (cles) {
      return Promise.all(cles.map(function (cle) {
        return cle === CACHE ? null : caches.delete(cle);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(function (reponse) {
      var copie = reponse.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copie); });
      return reponse;
    }).catch(function () {
      return caches.match(e.request).then(function (enCache) {
        return enCache || caches.match("./index.html");
      });
    })
  );
});
