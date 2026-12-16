/* DROVJ Live. Where ValueJet aircraft are right now, and what they have flown.
   Live positions come straight from public ADS-B aggregators (by registration). History comes from the
   "tracker" branch, written every 10 minutes by .github/workflows/track.yml. Config lives in data/data.js (tracking).
   Everything here is observed, never announced: a flight only counts if a receiver saw the aircraft. */
(() => {
"use strict";
const LV = window.DROVJ_LIVE = {};
let X = null; // app context: {ic, rerender, data}
const S = {live: null, liveAt: 0, liveErr: false, liveSrc: "", hist: null, histAt: 0, histErr: false, loading: false, period: "7d", timer: 0, where: null};
try { const p = localStorage.getItem("drovj.live.period"); if (p) S.period = JSON.parse(p); } catch {}

const MIN = 60e3, TYPES = {B738: "Boeing 737-800", CRJ9: "CRJ900", CRJX: "CRJ1000", CRJ7: "CRJ700", CRJ2: "CRJ200"};
const PERIODS = [["today", "Today"], ["7d", "7 days"], ["30d", "30 days"], ["qtd", "Quarter"], ["all", "All"]];
const PROV = [
  {n: "adsb.lol", base: "https://api.adsb.lol/v2", reg: "/reg/"},
  {n: "airplanes.live", base: "https://api.airplanes.live/v2", reg: "/reg/"},
  {n: "adsb.fi", base: "https://opendata.adsb.fi/api/v2", reg: "/registration/"}
];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const nf = n => Number(n).toLocaleString("en-GB");
const ic = (n, c = "") => X ? X.ic(n, c) : "";
const cfg = () => (X && X.data().tracking) || null;
const LAGOS = new Intl.DateTimeFormat("en-CA", {timeZone: "Africa/Lagos"});
const HM = new Intl.DateTimeFormat("en-GB", {hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos"});
const dayKey = t => LAGOS.format(new Date(t));
const ts = k => { const [y, m, d] = k.split("-").map(Number); return Date.UTC(y, m - 1, d); };
const addDays = (k, n) => LAGOS.format(new Date(ts(k) + n * 864e5 + 12 * 36e5)).replace(/^(\d{4}-\d{2}-\d{2}).*/, "$1");
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayLabel = k => { const t = dayKey(Date.now()); if (k === t) return "Today"; if (k === addDays(t, -1)) return "Yesterday"; const d = new Date(ts(k)); return `${WD[d.getUTCDay()]} ${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; };
const shortDay = k => { const d = new Date(ts(k)); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; };
const hm = t => HM.format(new Date(t));
const dur = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`;
const durShort = m => m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
const ago = t => { const m = Math.max(0, Math.round((Date.now() - t) / MIN)); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 48 * 60 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };
const rad = d => d * Math.PI / 180;
const km = (a, b) => { const x = Math.sin(rad(b[0] - a[0]) / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
const flightNo = c => { const m = /^FVJ0*(\d{1,4})[A-Z]?$/.exec(c || ""); return m ? "VK" + m[1] : (c || null); };
const ap = c => (cfg().airports.find(a => a.c === c) || {n: c, c});
const apName = c => ap(c).n;
const nearestAp = (pos, max = 400) => { let b = null, bd = Infinity; for (const a of cfg().airports) { const d = km(pos, [a.lat, a.lon]); if (d < bd) { bd = d; b = a; } } return b && bd <= max ? {a: b, d: bd} : null; };
const level = a => a == null ? "" : a >= 18000 ? "FL" + String(Math.round(a / 100)).padStart(3, "0") : nf(Math.round(a / 100) * 100) + " ft";

/* ---------- Fetching ---------- */
async function getJSON(url, ms) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, {signal: c.signal, cache: "no-store"}); if (!r.ok) throw new Error(r.status); return await r.json(); }
  finally { clearTimeout(t); }
}
function norm(ac) {
  if (!ac || typeof ac.lat !== "number" || typeof ac.lon !== "number") return null;
  const seen = typeof ac.seen_pos === "number" ? ac.seen_pos : typeof ac.seen === "number" ? ac.seen : 0;
  if (seen > 120) return null;
  const alt = typeof ac.alt_baro === "number" ? ac.alt_baro : null, gs = typeof ac.gs === "number" ? Math.round(ac.gs) : null;
  const air = ac.alt_baro !== "ground" && alt != null && (gs == null ? alt > 1500 : gs >= 60);
  return {hex: String(ac.hex || "").toUpperCase(), reg: ac.r || null, type: ac.t || null, flt: String(ac.flight || "").trim() || null,
    lat: ac.lat, lon: ac.lon, alt, gs, trk: typeof ac.track === "number" ? Math.round(ac.track) : null, air, t: Date.now() - seen * 1000};
}
const watchRegs = () => {
  const T = cfg(), f = (X.data().dials || {}).fleet || {}, set = new Set(T.watch.map(w => w.reg));
  [...(f.inService || []), ...(f.pipeline || [])].forEach(x => x.reg && set.add(x.reg));
  if (S.hist) Object.keys(S.hist.aircraft || {}).forEach(k => /^5N-/.test(k) && set.add(k));
  return [...set];
};
async function loadLive() {
  const regs = watchRegs().join(",");
  for (const p of PROV) {
    try {
      const j = await getJSON(p.base + p.reg + regs, 7000), list = Array.isArray(j.ac) ? j.ac : Array.isArray(j.aircraft) ? j.aircraft : [];
      S.live = list.map(norm).filter(Boolean); S.liveAt = Date.now(); S.liveErr = false; S.liveSrc = p.n; return;
    } catch {}
  }
  S.liveErr = true;
}
async function loadHist() {
  const url = cfg().history;
  if (!url) { S.histErr = true; return; }
  try { S.hist = await getJSON(url + "?v=" + Math.floor(Date.now() / 300000), 9000); S.histAt = Date.now(); S.histErr = false; }
  catch { S.histErr = true; }
}
async function load(force) {
  if (S.loading || !cfg()) return;
  const needLive = force || Date.now() - S.liveAt > 25e3, needHist = force || Date.now() - S.histAt > 4.5 * MIN;
  if (!needLive && !needHist) return;
  S.loading = true; paint();
  try { await Promise.all([needLive && loadLive(), needHist && loadHist()]); } finally { S.loading = false; }
  paint();
}

/* ---------- Model ---------- */
function records() {
  const T = cfg(), H = S.hist, map = new Map();
  const get = (key, reg) => { if (!map.has(key)) map.set(key, {key, reg: reg || key, hex: null, type: null, note: "", obs: null, snap: null, seen: 0}); return map.get(key); };
  T.watch.forEach(w => { const r = get(w.reg, w.reg); r.type = w.type; r.note = w.note || ""; });
  if (H) {
    Object.entries(H.aircraft || {}).forEach(([k, a]) => { const r = get(k, k); r.hex = a.hex; r.type = a.t || r.type; r.seen = Date.parse(a.seen) || 0; });
    Object.entries(H.now || {}).forEach(([k, n]) => { const r = get(k, k); r.snap = n; r.seen = Math.max(r.seen, Date.parse(n.t) || 0); });
  }
  (S.live || []).forEach(o => { const key = o.reg || (H && H.hexmap && H.hexmap[o.hex]) || o.hex, r = get(key, o.reg || key); r.obs = o; r.hex = o.hex; r.type = o.type || r.type; r.seen = Math.max(r.seen, o.t); });
  const flights = H ? H.flights : [];
  return [...map.values()].map(r => {
    const pos = r.obs || (S.liveErr && r.snap && Date.now() - Date.parse(r.snap.t) < 25 * MIN ? {...r.snap, t: Date.parse(r.snap.t)} : null);
    let st = "unseen";
    if (pos) st = pos.air ? "air" : "ground"; else if (r.seen) st = "quiet";
    const open = flights.slice().reverse().find(f => f.x && f.r === r.key);
    return {...r, pos, st, open, label: TYPES[r.type] || r.type || ""};
  });
}
const ORDER = {air: 0, ground: 1, quiet: 2, unseen: 3};

function periodStart(p, today, sinceK) {
  let from = p === "today" ? today : p === "7d" ? addDays(today, -6) : p === "30d" ? addDays(today, -29)
    : p === "qtd" ? `${today.slice(0, 4)}-${String(Math.floor((+today.slice(5, 7) - 1) / 3) * 3 + 1).padStart(2, "0")}-01` : sinceK;
  return from < sinceK ? sinceK : from;
}
function stats(p) {
  const H = S.hist; if (!H) return null;
  const today = dayKey(Date.now()), sinceK = dayKey(Date.parse(H.since)), from = periodStart(p, today, sinceK);
  const days = []; for (let k = from; k <= today; k = addDays(k, 1)) days.push({k, f: 0, m: 0});
  const idx = new Map(days.map((d, i) => [d.k, i])), by = new Map(), routes = new Map();
  const add = (key, k, f, m) => { const i = idx.get(k); if (i == null) return; days[i].f += f; days[i].m += m; const a = by.get(key) || {f: 0, m: 0, last: ""}; a.f += f; a.m += m; if (k > a.last) a.last = k; by.set(key, a); };
  Object.entries(H.daily || {}).forEach(([k, o]) => Object.entries(o).forEach(([key, [f, m]]) => add(key, k, f, m)));
  (H.flights || []).forEach(f => {
    const k = dayKey(Date.parse(f.s));
    if (f.x) add(f.r, k, 1, Math.max(0, Math.round((Date.parse(f.e) - Date.parse(f.s)) / MIN)));
    if (f.o && f.d && idx.has(k)) { const rk = f.o + ">" + f.d; routes.set(rk, (routes.get(rk) || 0) + 1); }
  });
  const f = days.reduce((a, d) => a + d.f, 0), m = days.reduce((a, d) => a + d.m, 0), busiest = days.reduce((b, d) => d.f > (b ? b.f : 0) ? d : b, null);
  return {days, from, today, sinceK, f, m, by, routes, busiest, active: [...by.values()].filter(a => a.f).length,
    short: p !== "today" && p !== "all" && from > periodStart(p, today, "0000-00-00")};
}

/* ---------- Radar, a schematic with no basemap ---------- */
function radar(recs) {
  const T = cfg(), W = 360, pts = [];
  const show = recs.filter(r => r.pos && (r.st === "air" || r.st === "ground"));
  T.airports.filter(a => T.hubs.includes(a.c)).forEach(a => pts.push([a.lat, a.lon]));
  show.forEach(r => pts.push([r.pos.lat, r.pos.lon]));
  let la0 = Math.min(...pts.map(p => p[0])) - .7, la1 = Math.max(...pts.map(p => p[0])) + .7, lo0 = Math.min(...pts.map(p => p[1])) - .7, lo1 = Math.max(...pts.map(p => p[1])) + .7;
  const k = Math.cos(rad((la0 + la1) / 2));
  let sx = (lo1 - lo0) * k, sy = la1 - la0, scale = W / sx, H = Math.round(sy * scale);
  if (H > 300) { scale = 300 / sy; H = 300; const nw = sx * scale, pad = (W - nw) / 2 / scale / k; lo0 -= pad; lo1 += pad; sx = (lo1 - lo0) * k; }
  if (H < 190) { const need = (190 / scale - sy) / 2; la0 -= need; la1 += need; sy = la1 - la0; H = 190; }
  const X_ = lo => (lo - lo0) * k * scale, Y_ = la => H - (la - la0) * scale;
  const step = Math.max(sx, sy) > 14 ? 5 : Math.max(sx, sy) > 7 ? 2 : 1;
  let grid = "";
  for (let g = Math.ceil(la0 / step) * step; g <= la1; g += step) grid += `<line class="rd-g" x1="0" x2="${W}" y1="${Y_(g).toFixed(1)}" y2="${Y_(g).toFixed(1)}"/><text class="rd-t" x="4" y="${(Y_(g) - 3).toFixed(1)}">${g}°N</text>`;
  for (let g = Math.ceil(lo0 / step) * step; g <= lo1; g += step) grid += `<line class="rd-g" y1="0" y2="${H}" x1="${X_(g).toFixed(1)}" x2="${X_(g).toFixed(1)}"/><text class="rd-t" x="${(X_(g) + 3).toFixed(1)}" y="${H - 4}">${g}°${g < 0 ? "W" : "E"}</text>`.replace(/-/g, "");
  const inb = a => a.lat > la0 && a.lat < la1 && a.lon > lo0 && a.lon < lo1;
  const aps = T.airports.filter(inb).map(a => { const hub = T.hubs.includes(a.c), x = X_(a.lon), y = Y_(a.lat);
    const used = show.some(r => Math.hypot(X_(r.pos.lon) - x, Y_(r.pos.lat) - y) < 16);
    return `<circle class="rd-a${hub ? " hub" : ""}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${hub ? 3.4 : 1.8}"/>${hub || used ? `<text class="rd-l${hub ? " hub" : ""}" x="${(x + 6).toFixed(1)}" y="${(y + 3.5).toFixed(1)}">${a.c}</text>` : ""}`; }).join("");
  const planes = show.map(r => { const x = X_(r.pos.lon), y = Y_(r.pos.lat), air = r.st === "air";
    return `<g class="rd-p ${air ? "air" : "gnd"}" data-lv="focus" data-k="${esc(r.key)}" tabindex="0" role="button" aria-label="${esc(r.reg)}, ${air ? "airborne" : "on the ground"}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
      ${air ? `<circle r="15" class="rd-h"/><g transform="rotate(${r.pos.trk ?? 0}) scale(.95)"><path d="M0-9 2.4-2.5 9 1.8v2.4L2.6 2.4 2 6.8 4.2 8.6V10L0 9-4.2 10V8.6L-2 6.8-2.6 2.4-9 4.2V1.8L-2.4-2.5Z"/></g>` : `<circle r="5" class="rd-gr"/>`}
      <text class="rd-r" y="${air ? 24 : 15}" text-anchor="middle">${esc(r.reg.replace(/^5N-/, ""))}</text></g>`; }).join("");
  return `<svg class="radar" viewBox="0 0 ${W} ${H}" role="group" aria-label="Schematic map of tracked aircraft. Airports are shown for orientation only.">${grid}${aps}${planes}</svg>`;
}

/* ---------- Pieces ---------- */
function spark(key) {
  const H = S.hist; if (!H) return "";
  const today = dayKey(Date.now()), vals = []; let max = 0;
  for (let i = 13; i >= 0; i--) { const k = addDays(today, -i), c = (H.daily[k] || {})[key]; const v = c ? c[0] : 0; vals.push(v); if (v > max) max = v; }
  if (!max) return `<span class="sp none">No flights seen in 14 days</span>`;
  return `<span class="sp" role="img" aria-label="Flights seen per day, last 14 days">${vals.map(v => `<i style="height:${v ? Math.max(14, v / max * 100) : 4}%" class="${v ? "on" : ""}"></i>`).join("")}</span>`;
}
const chipFor = r => r.st === "air" ? `<span class="chip acc lvlive"><i></i>Airborne</span>` : r.st === "ground" ? `<span class="chip">On the ground</span>`
  : r.st === "quiet" ? `<span class="chip plain">Last seen ${esc(ago(r.seen))}</span>` : `<span class="chip plain">Not seen yet</span>`;
function acCard(r, st) {
  const p = r.pos, flt = p && p.flt ? flightNo(p.flt) : null, c = st && st.by.get(r.key), today = S.hist && (S.hist.daily[dayKey(Date.now())] || {})[r.key];
  let where = "";
  if (p) {
    const n = nearestAp([p.lat, p.lon]);
    where = r.st === "ground" ? (n && n.d < 8 ? `At ${apName(n.a.c)} (${n.a.c})` : n ? `${Math.round(n.d)} km from ${apName(n.a.c)}` : "On the ground")
      : `${flt ? esc(flt) + ", " : ""}${r.open && r.open.o ? `from ${esc(apName(r.open.o))}, ` : ""}${n ? `${Math.round(n.d)} km from ${esc(apName(n.a.c))}` : "in flight"}`;
  }
  const tele = p && r.st === "air" ? `<dl class="tele"><div><dt>Level</dt><dd>${esc(level(p.alt))}</dd></div><div><dt>Speed</dt><dd>${p.gs != null ? p.gs + " kt" : "n/a"}</dd></div><div><dt>Heading</dt><dd>${p.trk != null ? String(p.trk).padStart(3, "0") + "°" : "n/a"}</dd></div></dl>` : "";
  const seenLine = p ? `<p class="lw">${where}</p>` : r.seen ? `<p class="lw">Last seen ${esc(hm(r.seen))} Lagos time, ${esc(ago(r.seen))}</p>` : "";
  const hex = r.hex ? r.hex.toLowerCase() : "";
  return `<li class="lvac" id="lv-${esc(r.key)}" data-st="${r.st}">
    <div class="top"><div><b class="reg">${esc(r.reg)}</b><span class="ty">${esc(r.label)}${r.note ? `, ${esc(r.note)}` : ""}</span></div>${chipFor(r)}</div>
    ${seenLine}${tele}
    <div class="foot"><div class="sc">${spark(r.key)}<span class="cn">${today ? `Today ${today[0]} ${today[0] === 1 ? "flight" : "flights"}, ${durShort(today[1])}` : "None today"}</span></div>
      <span class="lk"><a href="https://www.flightradar24.com/data/aircraft/${esc(r.reg.toLowerCase())}" target="_blank" rel="noopener">History${ic("ext")}</a>${hex ? `<a href="https://globe.adsbexchange.com/?icao=${esc(hex)}" target="_blank" rel="noopener">Map${ic("ext")}</a>` : ""}</span></div></li>`;
}
function tiles(recs) {
  const air = recs.filter(r => r.st === "air").length, gnd = recs.filter(r => r.st === "ground").length, t = stats("today");
  const tile = (k, v, u, s) => `<div class="tile lvt"><span class="k">${k}</span><span class="v num">${v}${u ? `<small>${u}</small>` : ""}</span><span class="s">${s}</span></div>`;
  const live = !S.liveErr && S.liveAt;
  return `<section class="pulse" aria-label="Fleet right now">
    ${tile("Airborne now", live || (S.hist && recs.some(r => r.pos)) ? air : "n/a", "", air === 1 ? "aircraft in the air" : "aircraft in the air")}
    ${tile("On the ground", live || (S.hist && recs.some(r => r.pos)) ? gnd : "n/a", "", "seen at an airport")}
    ${tile("Flights today", t ? t.f : "n/a", "", "seen so far, Lagos time")}
    ${tile("Airborne today", t ? durShort(t.m) : "n/a", "", "observed airtime")}
  </section>`;
}
function chart(st) {
  let cols = st.days;
  if (cols.length > 62) { const w = []; for (let i = 0; i < cols.length; i += 7) { const s = cols.slice(i, i + 7); w.push({k: s[0].k, f: s.reduce((a, d) => a + d.f, 0), m: 0, wk: true}); } cols = w; }
  const max = Math.max(1, ...cols.map(c => c.f)), today = st.today;
  return `<div class="lvchart" role="img" aria-label="Flights seen per ${cols[0] && cols[0].wk ? "week" : "day"}, ${st.f} in total"><span class="mx">${max}</span><div class="cols">${cols.map(c => `<i class="${c.k === today ? "now" : ""}" style="height:${c.f ? Math.max(6, c.f / max * 100) : 2}%" title="${esc(shortDay(c.k))}: ${c.f}"></i>`).join("")}</div>
    <div class="ax"><span>${esc(shortDay(cols[0].k))}</span><span>${cols.length > 1 ? esc(cols[0].wk ? "weekly" : "Today") : ""}</span></div></div>`;
}
function statsBlock(recs) {
  const H = S.hist;
  if (!H) return `<div class="card empty"><b>${S.histErr ? "Flight history is not available" : "Loading flight history"}</b>${S.histErr ? "It builds up once the tracker has been switched on and has run for a day. Live positions above still work." : "One moment."}</div>`;
  const st = stats(S.period), seg = `<div class="segwrap"><div class="seg" role="group" aria-label="Period">${PERIODS.map(([k, l]) => `<button type="button" data-lv="period" data-v="${k}" aria-pressed="${S.period === k}">${l}</button>`).join("")}</div></div>`;
  const since = `Tracking since ${shortDay(st.sinceK)}`;
  const perAc = st.active ? (st.f / st.active / Math.max(1, st.days.length)).toFixed(1) : "0";
  const rank = [...st.by.entries()].filter(([, a]) => a.f).sort((a, b) => b[1].f - a[1].f), max = rank.length ? rank[0][1].f : 1;
  const rows = rank.map(([k, a]) => { const r = recs.find(x => x.key === k) || {reg: k, label: ""}; return `<li><span class="n"><b>${esc(r.reg)}</b><small>${esc(r.label)}</small></span><span class="t"><i style="width:${Math.max(4, a.f / max * 100)}%"></i></span><span class="v">${a.f}<small>${durShort(a.m)}</small></span></li>`; }).join("");
  const rt = [...st.routes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const tile = (k, v, s) => `<div class="tile lvt"><span class="k">${k}</span><span class="v num">${v}</span><span class="s">${s}</span></div>`;
  return `${seg}
    <div class="lvsum">${tile("Flights seen", nf(st.f), st.busiest && st.f ? `Busiest ${esc(dayLabel(st.busiest.k))}, ${st.busiest.f}` : "None yet")}
      ${tile("Airborne hours", (st.m / 60).toFixed(st.m >= 6000 ? 0 : 1), "observed airtime")}
      ${tile("Aircraft flying", st.active, `${recs.filter(r => r.st !== "unseen" || r.seen).length} ever seen`)}
      ${tile("Flights per aircraft", perAc, "per day, flying aircraft")}</div>
    ${st.f ? `<div class="card lvc">${chart(st)}</div>` : ""}
    <p class="lvnote">${esc(since)}${st.short ? ", so this shows fewer days than the period" : ""}. Counts are aircraft a receiver saw, a floor and not a total.</p>
    <div class="lvpair">${rows ? `<div class="card lvrank"><h3>By aircraft</h3><ul>${rows}</ul></div>` : ""}
    ${rt.length ? `<div class="card lvrank rt"><h3>Routes seen</h3><ul>${rt.map(([k, n]) => { const [o, d] = k.split(">"); return `<li><span class="n"><b>${esc(apName(o))} to ${esc(apName(d))}</b></span><span class="v">${n}</span></li>`; }).join("")}</ul></div>` : ""}</div>`;
}
function recentBlock(recs) {
  const H = S.hist; if (!H || !H.flights.length) return "";
  const fl = H.flights.slice().sort((a, b) => b.s.localeCompare(a.s)).slice(0, 10);
  const reg = k => (recs.find(r => r.key === k) || {reg: k}).reg;
  let last = "";
  const items = fl.map(f => { const k = dayKey(Date.parse(f.s)), head = k !== last ? `<li class="dh">${esc(dayLabel(k))}</li>` : ""; last = k;
    const route = f.o && f.d ? `${esc(f.o)} to ${esc(f.d)}` : f.o ? `From ${esc(f.o)}` : f.d ? `To ${esc(f.d)}` : "Route not seen";
    const mins = f.x ? Math.round((Date.parse(f.e) - Date.parse(f.s)) / MIN) : f.m;
    return `${head}<li><span class="tm">${esc(hm(Date.parse(f.s)))}</span><span class="rt"><b>${esc(f.f || reg(f.r))}</b>${f.f ? `<small>${esc(reg(f.r))}</small>` : ""}</span><span class="rr">${route}</span><span class="du">${f.x ? "In the air" : esc(durShort(mins || 0))}</span></li>`; }).join("");
  return `<section class="sec"><header><h2>Recent flights</h2></header><div class="card lvrecent"><ul>${items}</ul></div></section>`;
}

/* ---------- Page ---------- */
function body() {
  const T = cfg();
  if (!T) return `<div class="card empty"><b>Live tracking is not set up</b>Add a tracking block to data/data.js.</div>`;
  const recs = records().sort((a, b) => ORDER[a.st] - ORDER[b.st] || b.seen - a.seen || a.reg.localeCompare(b.reg));
  const visible = recs.filter(r => r.st !== "unseen"), unseen = recs.filter(r => r.st === "unseen");
  const pos = recs.some(r => r.pos), st = stats(S.period);
  const dead = S.liveErr && !S.hist && !S.loading;
  const map = pos ? `<div class="card lvmap">${radar(recs)}<p class="mapkey"><span><i class="a"></i>Airborne</span><span><i class="g"></i>On the ground</span><span class="mapnote">Airports for orientation, not a map</span></p></div>` : "";
  const list = visible.length ? `<ul class="lvlist">${visible.map(r => acCard(r, st)).join("")}</ul>` : dead ? "" : `<div class="card empty"><b>${S.loading ? "Checking the fleet" : "No aircraft on ADS-B right now"}</b>${S.loading ? "One moment." : "Coverage over Nigeria is patchy, so an aircraft on the ground at a quiet airport may simply not be seen."}</div>`;
  const deadCard = dead ? `<div class="card empty"><b>Live positions are not reachable</b>The public flight data services did not answer. Check the connection and refresh.</div>` : "";
  const un = unseen.length && !dead ? `<details class="notes lvun"><summary>${ic("chevron")}Watched, not seen yet (${unseen.length})</summary><ul>${unseen.map(r => `<li><b>${esc(r.reg)}</b> ${esc(r.label)}${r.note ? `, ${esc(r.note)}` : ""}</li>`).join("")}</ul><p>${esc(T.note)}</p></details>` : "";
  return `<div id="lvroot">
    ${tiles(recs)}
    <section class="sec"><header><h2>Fleet now</h2></header>${deadCard}<div class="lvnow">${map}<div class="lvcol">${list}${un}</div></div></section>
    <section class="sec"><header><h2>What it has flown</h2></header>${statsBlock(recs)}</section>
    ${recentBlock(recs)}
  </div>`;
}
function stampHtml() {
  const recs = records(), pos = recs.some(r => r.pos);
  const status = S.loading && !S.liveAt && !S.hist ? "Checking the fleet" : S.liveErr
    ? (S.hist && pos ? `Live feed unreachable, showing the log from ${hm(Date.parse(S.hist.updated))}` : "Live feed unreachable")
    : S.liveAt ? `Live, updated ${hm(S.liveAt)}` : "Checking the fleet";
  return `<div class="stamp"><span class="when ${S.liveErr ? "old" : ""}"><i></i>${esc(status)}</span><button type="button" class="iconbtn${S.loading ? " spin" : ""}" data-lv="refresh" aria-label="Refresh live positions">${ic("refresh")}</button></div>`;
}
LV.stamp = () => `<div id="lvstamp">${stampHtml()}</div>`;
LV.page = () => body();

/* the compact card on Today */
function cardHtml() {
  if (!cfg()) return "";
  const recs = records(), air = recs.filter(r => r.st === "air").length, t = stats("today"), ok = (S.liveAt && !S.liveErr) || (S.hist && recs.some(r => r.pos));
  const main = !ok ? (S.loading || !S.liveAt && !S.liveErr ? "Checking the fleet" : "Live fleet view") : air ? `${air} ${air === 1 ? "aircraft" : "aircraft"} airborne now` : "No aircraft airborne now";
  const sub = t => t ? `${t.f} ${t.f === 1 ? "flight" : "flights"} seen today${t.m ? `, ${durShort(t.m)} in the air` : ""}` : (ok ? "Open Live for positions" : "Open Live for positions and flight totals");
  return `<a class="lvcard${air ? " on" : ""}" href="#live"><span class="ico">${ic("plane")}</span><span class="tx"><b>${esc(main)}</b><span>${esc(sub(t))}</span></span><span class="go">${ic("chevron")}</span></a>`;
}
LV.card = () => `<div id="lvcard">${cardHtml()}</div>`;
LV.brief = () => { const recs = records(); if (!(S.liveAt && !S.liveErr)) return null; const air = recs.filter(r => r.st === "air").length, g = recs.filter(r => r.st === "ground").length, t = stats("today");
  return `Fleet on ADS-B at ${hm(S.liveAt)}: ${air} airborne, ${g} on the ground.${t ? ` ${t.f} ${t.f === 1 ? "flight" : "flights"} seen today.` : ""}`; };

/* ---------- Painting and lifecycle ---------- */
function paint() {
  const root = document.getElementById("lvroot"), card = document.getElementById("lvcard"), st = document.getElementById("lvstamp");
  if (st) st.innerHTML = stampHtml();
  if (root) {
    const keep = document.querySelector(".lvac.hl") && document.querySelector(".lvac.hl").id, open = document.querySelector(".lvun") && document.querySelector(".lvun").open;
    root.outerHTML = body();
    if (open) { const d = document.querySelector(".lvun"); d && (d.open = true); }
    if (keep) { const e = document.getElementById(keep); e && e.classList.add("hl"); }
  }
  if (card) card.innerHTML = cardHtml();
}
function clear() { if (S.timer) { clearInterval(S.timer); S.timer = 0; } }
LV.attach = ctx => { X = ctx; };
LV.enter = where => {
  clear(); S.where = where; load(false);
  if (where === "live") S.timer = setInterval(() => { if (document.visibilityState === "visible" && document.getElementById("lvroot")) load(false); }, 30e3);
};
LV.leave = clear;
LV.visible = () => { if (S.where && document.visibilityState === "visible") load(false); };

document.addEventListener("click", e => {
  const el = e.target.closest("[data-lv]"); if (!el) return;
  const a = el.dataset.lv;
  if (a === "refresh") { load(true); }
  else if (a === "period") { S.period = el.dataset.v; try { localStorage.setItem("drovj.live.period", JSON.stringify(S.period)); } catch {} paint(); }
  else if (a === "focus") { const c = document.getElementById("lv-" + el.dataset.k); if (c) { document.querySelectorAll(".lvac.hl").forEach(x => x.classList.remove("hl")); c.classList.add("hl"); c.scrollIntoView({block: "center", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"}); } }
});
document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-lv=focus]")) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", {bubbles: true})); } });
})();
