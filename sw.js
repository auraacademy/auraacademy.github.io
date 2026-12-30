/* Aura Academy service worker — halka precache.
   Shudhu shell: index + logo.svg + hero.svg.
   Bodo icon (512/maskable/apple) ar APK precache-e nai.
   Index network-first: notun version thakle sathe sathe pabe,
   Home click version-check logic ager motoi kaj korbe.
   Note: Space test-e eta register hoy na (offline shudhu APK);
   real site-e publish-er permission pele index-er pashe bosbe. */
var CACHE = "aura-shell-v223";
/* BASE: sw.js root-e thakleo, assets/-e thakleo site root bujhbe.
   Real site-e register korte hole file-ta index-er pashe (root-e)
   rakhte hobe, na hole scope assets/ hoye index control pabe na. */
var BASE = new URL("./", self.location.href).href;
var SHELL = [BASE + "index.html", BASE + "logo.svg", BASE + "hero.svg"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return; /* Supabase/font network-ei */
  if (e.request.mode === "navigate" || /index\.html$/.test(url.pathname)) {
    e.respondWith(fetch(e.request).then(function (r) {
      var copy = r.clone();
      caches.open(CACHE).then(function (c) { c.put(BASE + "index.html", copy); });
      return r;
    }).catch(function () { return caches.match(BASE + "index.html"); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function (hit) {
    return hit || fetch(e.request).then(function (r) {
      if (r.ok && /\.(webp|png|jpg|jpeg|svg)$/i.test(url.pathname)) {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return r;
    });
  }));
});
