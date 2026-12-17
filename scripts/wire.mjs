// DROVJ headlines. Run by .github/workflows/track.yml on every poll, but it only fetches when the
// last run is more than 45 minutes old. It reads publisher headlines from public news RSS feeds
// (queries in data/data.js, block "wire") and keeps a small rolling list for the Headlines tab.
// Only the headline, the publisher name, the link and the time are stored. Nothing is summarised,
// ranked as true or verified: these are what publishers printed, kept apart from the curated news.
//
// Usage: node scripts/wire.mjs path/to/wire.json
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const MIN = 60e3, DAY = 864e5;
const UA = "Mozilla/5.0 (compatible; DROVJ-headlines/1.0)";
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
export const decode = s => String(s ?? "")
  .replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1")
  .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e.toLowerCase()] ?? m))
  .replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const tag = (x, n) => { const m = new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, "i").exec(x); return m ? decode(m[1]) : ""; };

/* RSS 2.0 (Google News, Bing News) to [{t, s, u, d}] */
export function parseRss(xml) {
  const out = [];
  for (const m of String(xml).matchAll(/<item[\s>][\s\S]*?<\/item>/gi)) {
    const it = m[0];
    let t = tag(it, "title"), s = tag(it, "source") || tag(it, "News:Source"), u = tag(it, "link");
    const d = Date.parse(tag(it, "pubDate"));
    if (!t || !u || !Number.isFinite(d)) continue;
    if (s && t.endsWith(" - " + s)) t = t.slice(0, -s.length - 3).trim();
    else if (!s) { const k = t.lastIndexOf(" - "); if (k > 20) { s = t.slice(k + 3).trim(); t = t.slice(0, k).trim(); } }
    try { const b = new URL(u); if (/bing\.com$/.test(b.hostname) && b.searchParams.get("url")) u = b.searchParams.get("url"); } catch { continue; }
    if (!/^https?:\/\//.test(u)) continue;
    out.push({ t, s: s || "Unknown", u, d });
  }
  return out;
}

export const feedUrls = (f, hl = "en-NG", gl = "NG") => [
  `https://news.google.com/rss/search?q=${encodeURIComponent(f.q + " when:" + (f.days || 7) + "d")}&hl=${hl}&gl=${gl}&ceid=${gl}:en`,
  `https://www.bing.com/news/search?q=${encodeURIComponent(f.q)}&format=rss&mkt=en-NG`
];

const norm = t => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().slice(0, 64);
const SRC_RANK = ["ValueJet", "Aviation Week", "FlightGlobal", "ch-aviation", "Reuters", "BusinessDay", "TheCable", "Punch", "Leadership", "Guardian", "Premium Times", "Nairametrics", "Skift", "Simple Flying"];

export const blank = nowMs => ({ v: 1, updated: new Date(nowMs).toISOString().replace(/\.\d+Z$/, "Z"), items: [], feeds: {} });

/* Merge fresh items into the kept list: filter, tag the tier, dedupe, trim to the window */
export function merge(S, fresh, cfg, nowMs) {
  const keepDays = cfg.keepDays || 21, cap = cfg.cap || 150;
  const firm = cfg.firmPattern ? new RegExp(cfg.firmPattern, "i") : null;
  const seen = new Map();
  const put = it => {
    if (it.d > nowMs + DAY || nowMs - it.d > keepDays * DAY) return;
    const k = norm(it.t); if (k.length < 12) return;
    const old = seen.get(k);
    if (!old) seen.set(k, it);
    else {
      const better = (SRC_RANK.indexOf(it.s) + 1 || 99) < (SRC_RANK.indexOf(old.s) + 1 || 99);
      seen.set(k, better ? { ...it, d: Math.min(it.d, old.d) } : { ...old, d: Math.min(it.d, old.d) });
    }
  };
  S.items.forEach(put);
  for (const it of fresh) {
    const f = it.f; if (f.must && !new RegExp(f.must, "i").test(it.t)) continue;
    if (f.not && new RegExp(f.not, "i").test(it.t)) continue;
    put({ t: it.t, s: it.s, u: it.u, d: it.d, k: firm && firm.test(it.t) ? "firm" : f.tier });
  }
  S.items = [...seen.values()].sort((a, b) => b.d - a.d).slice(0, cap);
  return S;
}

async function get(url, ms = 12000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal, headers: { "user-agent": UA, accept: "application/rss+xml, application/xml, text/xml" } }); if (!r.ok) throw new Error("HTTP " + r.status); return await r.text(); }
  finally { clearTimeout(t); }
}

/* Fetch every feed, trying the next provider when one fails. Returns {items, status} */
export async function collect(cfg, nowMs, fetchText = get) {
  const items = [], status = {};
  for (const f of cfg.feeds) {
    let ok = false, n = 0, why = "";
    for (const url of feedUrls(f, cfg.hl, cfg.gl)) {
      try {
        const list = parseRss(await fetchText(url));
        if (!list.length) { why = "empty"; continue; }
        list.forEach(x => items.push({ ...x, f })); n = list.length; ok = true; break;
      } catch (e) { why = String(e.message || e).slice(0, 40); }
    }
    status[f.id] = ok ? { ok: 1, n, at: Math.round(nowMs / 1000) } : { ok: 0, why };
  }
  return { items, status };
}

export function loadConfig(root) {
  const ctx = { window: {} };
  vm.runInNewContext(readFileSync(join(root, "data", "data.js"), "utf8"), ctx);
  return ctx.window.DROVJ_DATA.wire;
}

async function main(file) {
  const root = join(dirname(fileURLToPath(import.meta.url)), ".."), cfg = loadConfig(root), now = Date.now();
  if (!cfg || !Array.isArray(cfg.feeds)) { console.log("No wire config in data.js. Skipping."); return; }
  const existed = existsSync(file) && readFileSync(file, "utf8").trim().length > 0;
  const S = existed ? JSON.parse(readFileSync(file, "utf8")) : blank(now);
  const last = Date.parse(S.updated) || 0;
  if (existed && now - last < (cfg.everyMin || 45) * MIN) { console.log(`Headlines are ${Math.round((now - last) / MIN)} min old. Not fetching.`); return; }
  const { items, status } = await collect(cfg, now);
  const good = Object.values(status).filter(s => s.ok).length;
  console.log(`${good} of ${cfg.feeds.length} feeds answered, ${items.length} headlines read.`);
  Object.entries(status).forEach(([k, s]) => { if (!s.ok) console.log(`  ${k}: ${s.why}`); });
  if (!good) { console.log("No feed answered. Keeping the last list."); if (existed) return; }
  merge(S, items, cfg, now);
  S.feeds = status; S.updated = new Date(now).toISOString().replace(/\.\d+Z$/, "Z");
  writeFileSync(file, JSON.stringify(S));
  console.log(`Wrote ${file}, ${S.items.length} headlines kept.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (!process.argv[2]) { console.error("Usage: node scripts/wire.mjs wire.json"); process.exit(1); }
  main(process.argv[2]).catch(e => { console.error(e); process.exit(1); });
}
