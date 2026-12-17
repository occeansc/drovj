// DROVJ fleet tracker. Run by .github/workflows/track.yml every 10 minutes.
// It asks public ADS-B aggregators where ValueJet aircraft are, and keeps a compact log of flights seen,
// so the app can show day, week, month and quarter totals. Nothing here is official ValueJet data:
// a flight is only logged when an ADS-B receiver saw the aircraft, so totals are a floor, not a count.
//
// Usage: node scripts/track.mjs path/to/flights.json
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const MIN = 60e3;
const LAGOS = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" });
export const lagosDay = t => LAGOS.format(new Date(t));
const iso = t => new Date(t).toISOString().replace(/\.\d+Z$/, "Z");
const rad = d => d * Math.PI / 180;

export function km(a, b) {
  const x = Math.sin(rad(b[0] - a[0]) / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
}
export function nearest(airports, pos, maxKm) {
  let best = null, bd = Infinity;
  for (const a of airports) { const d = km(pos, [a.lat, a.lon]); if (d < bd) { bd = d; best = a; } }
  return best && bd <= maxKm ? best.c : null;
}
export const flightNo = c => {
  const m = /^FVJ0*(\d{1,4})[A-Z]?$/.exec(c || "");
  return m ? "VK" + m[1] : (c || null);
};

/* ADS-B Exchange v2 aircraft object to a small observation, or null when it has no fresh position */
export function normalise(ac, nowMs) {
  if (!ac || typeof ac.lat !== "number" || typeof ac.lon !== "number") return null;
  const hex = String(ac.hex || "").toUpperCase();
  if (!hex || hex.startsWith("~")) return null;
  const seen = typeof ac.seen_pos === "number" ? ac.seen_pos : typeof ac.seen === "number" ? ac.seen : 0;
  if (seen > 120) return null;
  const alt = typeof ac.alt_baro === "number" ? ac.alt_baro : null;
  const gs = typeof ac.gs === "number" ? ac.gs : null;
  const ground = ac.alt_baro === "ground";
  const air = !ground && alt != null && (gs == null ? alt > 1500 : gs >= 60);
  return {
    hex, reg: ac.r || null, type: ac.t || null, flt: String(ac.flight || "").trim() || null,
    lat: +ac.lat.toFixed(4), lon: +ac.lon.toFixed(4), alt, gs: gs == null ? null : Math.round(gs),
    trk: typeof ac.track === "number" ? Math.round(ac.track) : null, air, t: nowMs - seen * 1000
  };
}

export const blank = nowMs => ({ v: 1, since: iso(nowMs), updated: iso(nowMs), polls: 0, ok: 0, src: null,
  aircraft: {}, hexmap: {}, now: {}, ground: {}, flights: [], daily: {} });

const openOf = (S, key) => {
  for (let i = S.flights.length - 1, n = 0; i >= 0 && n < 300; i--, n++) if (S.flights[i].x && S.flights[i].r === key) return S.flights[i];
  return null;
};

function close(S, f, cfg, dest) {
  delete f.x;
  const mins = Math.max(0, Math.round((Date.parse(f.e) - Date.parse(f.s)) / MIN));
  if (f.n < 2 && (f.a || 0) < 3000) { S.flights.splice(S.flights.indexOf(f), 1); return; } // a ghost, one low blip
  f.m = mins;
  if (dest) f.d = dest;
  else if (f.p1 && (f.l ?? 99999) < 6000) f.d = nearest(cfg.airports, f.p1, 40) || undefined; // last seen low and close to an airport
  if (f.d === undefined) delete f.d;
  const day = lagosDay(Date.parse(f.s)), d = (S.daily[day] ||= {}), cell = (d[f.r] ||= [0, 0]);
  cell[0] += 1; cell[1] += mins;
  delete f.l;
}

/* Merge one poll into the state. `obs` holds only ValueJet aircraft. */
export function applyPoll(S, obs, nowMs, cfg) {
  const seenKeys = new Set();
  for (const o of obs) {
    const key = o.reg || S.hexmap[o.hex] || o.hex;
    seenKeys.add(key);
    const A = (S.aircraft[key] ||= { hex: o.hex, t: o.type || null, first: iso(o.t) });
    A.hex = o.hex; if (o.type) A.t = o.type; A.seen = iso(o.t);
    if (o.reg) S.hexmap[o.hex] = key;
    const prev = S.now[key];
    if (prev && Date.parse(prev.t) > o.t) continue; // an older reading than we already hold
    S.now[key] = { t: iso(o.t), air: o.air, lat: o.lat, lon: o.lon, alt: o.alt, gs: o.gs, trk: o.trk, flt: o.flt };
    let f = openOf(S, key);
    if (o.air) {
      if (!f) {
        const g = S.ground[key];
        let from = g ? nearest(cfg.airports, [g.lat, g.lon], 8) : null;
        if (!from && o.alt != null && o.alt < 4000 && (o.gs || 0) < 260) from = nearest(cfg.airports, [o.lat, o.lon], 30); // just departed
        f = { r: key, s: iso(o.t), e: iso(o.t), f: flightNo(o.flt), p0: [o.lat, o.lon], p1: [o.lat, o.lon], a: o.alt || 0, n: 1, x: 1 };
        if (from) f.o = from;
        S.flights.push(f);
      } else {
        f.e = iso(o.t); f.p1 = [o.lat, o.lon]; f.n += 1; f.l = o.alt;
        if ((o.alt || 0) > f.a) f.a = o.alt;
        if (!f.f && o.flt) f.f = flightNo(o.flt);
      }
    } else {
      S.ground[key] = { t: iso(o.t), lat: o.lat, lon: o.lon };
      if (f) {
        const gap = (o.t - Date.parse(f.e)) / MIN;
        close(S, f, cfg, gap <= 90 ? nearest(cfg.airports, [o.lat, o.lon], 8) : null);
      }
    }
  }
  // aircraft not seen this poll: an open flight with no news for 30 minutes is over
  for (const f of [...S.flights]) {
    if (f.x && !seenKeys.has(f.r) && nowMs - Date.parse(f.e) > 30 * MIN) close(S, f, cfg, null);
  }
  return S;
}

export function prune(S, nowMs) {
  const cut = nowMs - 120 * 864e5;
  S.flights = S.flights.filter(f => f.x || Date.parse(f.s) >= cut);
  const dcut = lagosDay(nowMs - 800 * 864e5);
  for (const k of Object.keys(S.daily)) if (k < dcut) delete S.daily[k];
}

// What counts as a change worth a commit: not timestamps or live positions
export const material = S => JSON.stringify([
  Object.entries(S.aircraft).map(([k, a]) => [k, a.hex, a.t]), S.flights, S.daily,
  Object.entries(S.now).map(([k, n]) => [k, n.air])
]);

/* ---------- Network ---------- */
const PROVIDERS = [
  { name: "adsb.lol", base: "https://api.adsb.lol/v2", reg: r => `/reg/${r}`, point: (a, b, n) => `/point/${a}/${b}/${n}` },
  { name: "airplanes.live", base: "https://api.airplanes.live/v2", reg: r => `/reg/${r}`, point: (a, b, n) => `/point/${a}/${b}/${n}` },
  { name: "adsb.fi", base: "https://opendata.adsb.fi/api/v2", reg: r => `/registration/${r}`, point: (a, b, n) => `/lat/${a}/lon/${b}/dist/${n}` }
];
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getJSON(url, fetchFn) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
  try {
    const r = await fetchFn(url, { signal: c.signal, headers: { "user-agent": "drovj-tracker (github.com/occeansc/drovj)" } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const j = await r.json();
    return Array.isArray(j.ac) ? j.ac : Array.isArray(j.aircraft) ? j.aircraft : [];
  } finally { clearTimeout(t); }
}

export async function collect(cfg, S, nowMs, fetchFn = fetch, wait = sleep) {
  const T = cfg.tracking, known = new Set([...T.watch.map(w => w.reg), ...Object.keys(S.aircraft).filter(k => /^5N-/.test(k))]);
  const fleetRegs = (cfg.dials?.fleet ? [...(cfg.dials.fleet.inService || []), ...(cfg.dials.fleet.pipeline || [])] : []).map(x => x.reg).filter(Boolean);
  fleetRegs.forEach(r => known.add(r));
  const hexKnown = new Set(Object.values(S.aircraft).map(a => a.hex));
  const queries = [p => p.reg([...known].join(","))].concat(T.areas.map(([a, b, n]) => p => p.point(a, b, n)));
  const found = new Map(); let ok = 0, src = null;
  for (let i = 0; i < queries.length; i++) {
    for (const p of (src ? [PROVIDERS.find(x => x.name === src), ...PROVIDERS.filter(x => x.name !== src)] : PROVIDERS)) {
      try {
        const list = await getJSON(p.base + queries[i](p), fetchFn);
        ok++; src = p.name;
        for (const ac of list) {
          const o = normalise(ac, nowMs);
          if (!o) continue;
          const mine = (o.flt && o.flt.startsWith(T.callsign)) || (o.reg && known.has(o.reg)) || hexKnown.has(o.hex);
          if (mine && !found.has(o.hex)) found.set(o.hex, o);
        }
        break;
      } catch (e) { console.warn(`${p.name}: ${e.message}`); }
    }
    if (i < queries.length - 1) await wait(1200);
  }
  return { obs: [...found.values()], ok, src };
}

export function loadConfig(root) {
  const ctx = { window: {} };
  vm.runInNewContext(readFileSync(join(root, "data", "data.js"), "utf8"), ctx);
  const D = ctx.window.DROVJ_DATA;
  return { tracking: D.tracking, airports: D.tracking.airports, dials: D.dials };
}

// Write when something material changed, when the file is more than 55 minutes old,
// or when there is no file yet (a quiet first run must still create it).
export const shouldWrite = (before, after, prevUpdated, now, existed) =>
  !existed || before !== after || now - prevUpdated >= 55 * MIN;

async function main(file) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const cfg = loadConfig(root), now = Date.now();
  const existed = existsSync(file) && readFileSync(file, "utf8").trim().length > 0;
  const S = existed ? JSON.parse(readFileSync(file, "utf8")) : blank(now);
  const before = createHash("sha1").update(material(S)).digest("hex"), prevUpdated = Date.parse(S.updated) || 0;
  const { obs, ok, src } = await collect(cfg, S, now);
  if (!ok) { console.log("No aggregator answered. Nothing written."); return; }
  S.polls += 1; S.ok += 1; S.src = src;
  applyPoll(S, obs, now, cfg); prune(S, now);
  const after = createHash("sha1").update(material(S)).digest("hex");
  console.log(`${obs.length} ValueJet aircraft seen via ${src}, ${S.flights.filter(f => f.x).length} flights open, ${S.flights.length} logged.`);
  if (!shouldWrite(before, after, prevUpdated, now, existed)) { console.log("No material change. Not writing."); return; }
  S.updated = iso(now);
  writeFileSync(file, JSON.stringify(S));
  console.log("Wrote", file);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (!process.argv[2]) { console.error("Usage: node scripts/track.mjs flights.json"); process.exit(1); }
  main(process.argv[2]).catch(e => { console.error(e); process.exit(1); });
}
