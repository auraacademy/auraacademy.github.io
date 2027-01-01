/* Aura Academy service worker — halka precache.
   Shudhu shell: index + logo.webp + hero.webp.
   Bodo icon (512/maskable/apple) ar APK precache-e nai.
   Index network-first: notun version thakle sathe sathe pabe,
   Home click version-check logic ager motoi kaj korbe.
   Note: Space test-e eta register hoy na (offline shudhu APK);
   real site-e publish-er permission pele index-er pashe bosbe. */
var CACHE = "aura-shell-v32";
/* BASE: sw.js root-e thakleo, assets/-e thakleo site root bujhbe.
   Real site-e register korte hole file-ta index-er pashe (root-e)
   rakhte hobe, na hole scope assets/ hoye index control pabe na. */
/* GitHub live-e sw.js root-e, logo.png/hero.webp-o root-e;
   Space-e shob assets/-e. Dui jaygatei jeta ache setai cache hobe,
   ekta 404 hole install atke jabe na. */
var IN_ASSETS = /\/assets\/sw\.js$/.test(self.location.pathname);
var BASE = new URL(IN_ASSETS ? "../" : "./", self.location.href).href;
/* Speed: boro logo.png precache-e nai — page load-e logo
   emnitei ashe, tokhon runtime cache-e joma hoye jay, tai
   offline-eo logo thakbe; first load-e extra boro download
   ar hobe na. */
var SHELL = [BASE + "index.html",
  BASE + "assets/logo.webp?v=20270101logoT",
  BASE + "hero.webp", BASE + "assets/hero.webp",
  BASE + "icon-192.png?v=20270101logoT", BASE + "assets/icon-192.png?v=20270101logoT"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) {
      return c.add(u).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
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

/* Admin notification: shudhu Admin Dashboard theke
   notification chalu korlei ei worker register hoy,
   sadharon visitor-er browser-e noy. Click korle app
   samne asbe ar thik Admin tab-e jabe; app bondho
   thakle Admin page khulbe. */
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var d = e.notification.data || {};
  var url = d.url || (BASE + "index.html#admin");
  e.waitUntil(clients.matchAll({
      type: "window", includeUncontrolled: true })
    .then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (c.url && c.url.indexOf(BASE) === 0) {
          if (c.postMessage) c.postMessage({
            type: "aura-admin-notif",
            tab: d.tab || "dashboard" });
          return c.focus();
        }
      }
      return clients.openWindow(url);
    }));
});
/* Push server (Supabase Edge Function "aura-push") theke
   notification: app puropuri bondho thakleo phone-e
   sound shoho asbe, app-e dhukte hobe na. App samne
   khola thakle alada notification na dekhiye page-ke
   sathe sathe check korte bola hoy (toast + sound page
   thekei asbe, double hobe na); test push (force)
   samne thakleo dekhabe. */
self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) {}
  var icon = (IN_ASSETS ? BASE + "assets/" : BASE) +
    "icon-192.png?v=20270101logoT";
  var show = function () {
    return self.registration.showNotification(
      d.title || "🔔 Aura Academy", {
        body: d.body || "নতুন রিকোয়েস্ট এসেছে",
        icon: icon, badge: icon,
        tag: d.tag || "aura-push",
        silent: false, renotify: true,
        vibrate: [180, 80, 180],
        data: { tab: d.tab || "dashboard",
          url: BASE + "index.html#admin" }
      });
  };
  if (d.force) { e.waitUntil(show()); return; }
  e.waitUntil(clients.matchAll({
      type: "window", includeUncontrolled: true })
    .then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (c.visibilityState === "visible" &&
            c.url && c.url.indexOf(BASE) === 0) {
          if (c.postMessage) c.postMessage({
            type: "aura-push", tab: d.tab || "dashboard" });
          return null;
        }
      }
      return show();
    }).catch(function () { return show(); }));
});
