/* DROVJ service worker.
   Code and data: network first (3 s), falling back to the saved copy, so a push to GitHub shows up on the next open
   without anyone bumping a version. Fonts, icons and launch screens: saved copy first. */
const VERSION = "drovj-v41";
const CORE = ["./", "index.html", "assets/app.css?v=3.3.11", "assets/app.js?v=3.3.11", "assets/live.js?v=3.3.11", "assets/liveviz.js?v=3.3.11", "assets/wire.js?v=3.3.11", "assets/fonts/source-serif-4.woff2", "assets/fonts/inter.woff2",
  "data/data.js", "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png"];
const STATIC = /\.(?:woff2|png|svg)$/;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, {cache: "reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const withTimeout = (p, ms) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error("timeout")), ms); p.then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); }); });

async function networkFirst(req, key) {
  const c = await caches.open(VERSION);
  try {
    const r = await withTimeout(fetch(req, {cache: "no-store"}), 5000);
    if (r.ok) c.put(key, r.clone());
    return r;
  } catch {
    return (await c.match(key, {ignoreSearch: true})) || Response.error();
  }
}
async function cacheFirst(req) {
  const c = await caches.open(VERSION);
  const hit = await c.match(req, {ignoreSearch: true});
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) c.put(req, r.clone());
  return r;
}
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  if (req.mode === "navigate") { e.respondWith(networkFirst(req, "index.html")); return; }
  if (STATIC.test(url.pathname)) { e.respondWith(cacheFirst(req)); return; }
  e.respondWith(networkFirst(req, new Request(url.origin + url.pathname)));
});
