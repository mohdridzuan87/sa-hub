// SA Hub: cache shell (rangkaian dahulu, cache bila offline). Alat dalam iframe urus cache masing-masing.
// cache "reload"/"no-cache": jangan guna salinan lama cache HTTP pelayar (GitHub Pages max-age 600 s), supaya
// kemas kini sampai sebaik app dibuka semula (8 Dec 2026: drive.js lama tersangkut).
const C = "sa-hub-v16";
const SHELL = ["./", "index.html", "app.css", "app.js", "config.js", "drive.js", "account.js", "manifest.webmanifest", "icons/icon-192.png", "icons/apple-touch-icon.png", "img/toyota-logo.svg", "img/hero-corolla-cross.webp"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.pathname.startsWith(new URL("./", location).pathname)) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
