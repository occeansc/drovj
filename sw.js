/* DROVJ service worker. Bump VERSION when shipping new code files. */
const VERSION = "drovj-v11";
const CORE = ["./", "index.html", "assets/app.css", "assets/app.js", "assets/fonts/source-serif-4.woff2", "assets/fonts/inter.woff2",
  "data/data.js", "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const networkFirst = async (req, fallbackKey) => {
  const c = await caches.open(VERSION);
  try { const r = await fetch(req); if (r.ok) c.put(fallbackKey || req, r.clone()); return r; }
  catch { return (await c.match(fallbackKey || req, {ignoreSearch: true})) || Response.error(); }
};
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.endsWith("/data/data.js")) { e.respondWith(networkFirst(req, new Request(url.origin + url.pathname))); return; }
  if (req.mode === "navigate") { e.respondWith(networkFirst(req, "index.html")); return; }
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(req, {ignoreSearch: true});
    const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
