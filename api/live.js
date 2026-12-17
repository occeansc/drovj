// DROVJ Live proxy. The public ADS-B services send no CORS headers, so the browser
// cannot read them from drovj.vercel.app. This function asks them server-side and
// returns only ValueJet aircraft: watched registrations, plus anything flying with
// the FVJ callsign over Nigeria and the Accra corridor.
"use strict";

const CALLSIGN = "FVJ";
const AREAS = [[6.6, 3.3, 250], [9, 7.3, 250], [4.9, 8.3, 200], [12, 8.5, 160], [5.6, -0.2, 200]];
const PROVIDERS = [
  { name: "adsb.lol", base: "https://api.adsb.lol/v2", reg: r => `/reg/${r}`, point: (a, b, n) => `/point/${a}/${b}/${n}` },
  { name: "airplanes.live", base: "https://api.airplanes.live/v2", reg: r => `/reg/${r}`, point: (a, b, n) => `/point/${a}/${b}/${n}` },
  { name: "adsb.fi", base: "https://opendata.adsb.fi/api/v2", reg: r => `/registration/${r}`, point: (a, b, n) => `/lat/${a}/lon/${b}/dist/${n}` }
];
const FIELDS = ["hex", "r", "t", "flight", "lat", "lon", "alt_baro", "gs", "track", "seen_pos", "seen"];

async function getJSON(url) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 6000);
  try {
    const r = await fetch(url, { signal: c.signal, headers: { "user-agent": "drovj-live (drovj.vercel.app)" } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const j = await r.json();
    return Array.isArray(j.ac) ? j.ac : Array.isArray(j.aircraft) ? j.aircraft : [];
  } finally { clearTimeout(t); }
}

async function viaProvider(p, regs, known) {
  const queries = [p.reg(regs.join(","))].concat(AREAS.map(([a, b, n]) => p.point(a, b, n)));
  const settled = await Promise.allSettled(queries.map(q => getJSON(p.base + q)));
  if (settled[0].status !== "fulfilled") throw settled[0].reason; // registration query is the core ask
  const found = new Map();
  for (const s of settled) {
    if (s.status !== "fulfilled") continue;
    for (const ac of s.value) {
      if (!ac || typeof ac.lat !== "number" || typeof ac.lon !== "number" || !ac.hex) continue;
      const flt = String(ac.flight || "").trim();
      if (!known.has(ac.r) && !flt.startsWith(CALLSIGN)) continue;
      if (!found.has(ac.hex)) {
        const o = {};
        for (const f of FIELDS) if (ac[f] !== undefined) o[f] = ac[f];
        found.set(ac.hex, o);
      }
    }
  }
  return [...found.values()];
}

module.exports = async (req, res) => {
  const raw = String((req.query && req.query.regs) || "");
  const regs = [...new Set(raw.split(",").map(s => s.trim().toUpperCase()).filter(s => /^5N-[A-Z0-9]{3}$/.test(s)))].slice(0, 30);
  if (!regs.length) { res.status(400).json({ error: "regs required" }); return; }
  const known = new Set(regs);
  for (const p of PROVIDERS) {
    try {
      const ac = await viaProvider(p, regs, known);
      res.setHeader("Cache-Control", "public, s-maxage=15, stale-while-revalidate=30");
      res.status(200).json({ ac, src: p.name, at: new Date().toISOString() });
      return;
    } catch { /* next provider */ }
  }
  res.setHeader("Cache-Control", "no-store");
  res.status(502).json({ error: "No ADS-B service answered" });
};
