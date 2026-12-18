/* DROVJ Live. Today's ValueJet timetable, with what ADS-B receivers have actually seen laid over it.
   The timetable (data/data.js, schedule) is the spine and is always labelled as scheduled. ADS-B adds positions and
   "seen" marks only when a receiver saw the aircraft, which over Nigeria is often never. A scheduled flight is never shown as tracked.
   Where ValueJet aircraft are right now, and what they have flown.
   Live positions come from public ADS-B aggregators via /api/live (they send no CORS headers,
   so the browser cannot read them directly). History comes from the
   "tracker" branch, written every 10 minutes by .github/workflows/track.yml. Config lives in data/data.js (tracking).
   Everything here is observed, never announced: a flight only counts if a receiver saw the aircraft. */
(() => {
"use strict";
const LV = window.DROVJ_LIVE = {};
let X = null; // app context: {ic, rerender, data}
const S = {early: false, lastMin: -1, live: null, liveAt: 0, liveErr: false, liveSrc: "", hist: null, histAt: 0, histErr: false, loading: false, period: "7d", timer: 0, where: null};
try { const p = localStorage.getItem("drovj.live.period"); if (p) S.period = JSON.parse(p); } catch {}

const MIN = 60e3, TYPES = {B738: "Boeing 737-800", CRJ9: "CRJ900", CRJX: "CRJ1000", CRJ7: "CRJ700", CRJ2: "CRJ200"};
const PERIODS = [["today", "Today"], ["7d", "7 days"], ["30d", "30 days"], ["qtd", "Quarter"], ["all", "All"]];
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

/* ---------- Timetable ---------- */
const sched = () => (X && X.data().schedule) || null;
const dow = k => { const d = new Date(ts(k)).getUTCDay(); return d === 0 ? 7 : d; };
const mm = t => +t.slice(0, 2) * 60 + +t.slice(3);
const hhmm = m => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
const nowMin = () => { const [h, m] = HM.format(new Date()).split(":").map(Number); return (h % 24) * 60 + m; };
const inTxt = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`;
function plan(k) {
  const sc = sched(); if (!sc) return [];
  const d = dow(k);
  return sc.flights.filter(f => f.days.includes(String(d))).map(f => { const t = (f.x && f.x[d]) || f.t; return {f: f.f, o: f.o, d: f.d, dep: mm(t[0]), arr: mm(t[1])}; })
    .sort((a, b) => a.dep - b.dep || a.f.localeCompare(b.f));
}
function weekDays(today) { const start = addDays(today, 1 - dow(today)); return Array.from({length: 7}, (_, i) => addDays(start, i)); }
/* What receivers saw for one scheduled flight today: a closed or open log entry, or the aircraft in the air now */
function seenFor(fl, today) {
  const H = S.hist, hit = H ? H.flights.filter(x => x.f === fl.f && dayKey(Date.parse(x.s)) === today).sort((a, b) => b.s.localeCompare(a.s))[0] : null;
  const live = (S.live || []).find(o => o.air && o.flt && flightNo(o.flt) === fl.f);
  if (live) return {air: true, at: live.t, from: hit ? Date.parse(hit.s) : null, reg: live.reg};
  if (hit) return hit.x ? {air: true, at: Date.parse(S.hist.updated), from: Date.parse(hit.s), reg: hit.r} : {air: false, from: Date.parse(hit.s), to: Date.parse(hit.e), reg: hit.r};
  return null;
}
function board() {
  const today = dayKey(Date.now()), rows = plan(today), now = nowMin();
  const list = rows.map(r => {
    const seen = seenFor(r, today);
    const st = seen ? (seen.air ? "air" : "seen") : now < r.dep ? "up" : now < r.arr ? "win" : "done";
    return {...r, st, seen};
  });
  return {today, now, list, n: list.length, win: list.filter(r => r.st === "win").length, air: list.filter(r => r.st === "air").length, up: list.filter(r => r.st === "up").length,
    done: list.filter(r => r.st === "done" || r.st === "seen").length, seenN: list.filter(r => r.seen).length};
}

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
  try {
    const j = await getJSON("/api/live?regs=" + encodeURIComponent(watchRegs().join(",")), 15000);
    S.live = (Array.isArray(j.ac) ? j.ac : []).map(norm).filter(Boolean);
    S.liveAt = Date.now(); S.liveErr = false; S.liveSrc = j.src || "";
  } catch { S.liveErr = true; }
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
const chipSched = r => {
  if (r.st === "air") return `<span class="chip acc lvlive"><i></i>In the air, seen ${esc(ago(r.seen.at))}</span>`;
  if (r.st === "seen") return `<span class="chip acc">Seen ${esc(hm(r.seen.from))} to ${esc(hm(r.seen.to))}</span>`;
  if (r.st === "win") return `<span class="chip dash">In flight by timetable</span>`;
  if (r.st === "up") { const m = r.dep - nowMin(); return m <= 90 ? `<span class="chip plain">In ${esc(inTxt(m))}</span>` : ""; }
  return "";
};
function ttRow(r) {
  const pct = r.st === "win" ? Math.max(4, Math.min(96, (nowMin() - r.dep) / (r.arr - r.dep) * 100)) : 0, chip = chipSched(r);
  return `<li class="tt ${r.st}"><span class="tm"><b>${hhmm(r.dep)}</b><small>${hhmm(r.arr)}</small></span>
    <span class="tr"><span class="rw"><b>${esc(r.f)}</b><span>${esc(apName(r.o))} to ${esc(apName(r.d))}</span></span>${chip ? `<span class="ts">${chip}</span>` : ""}${r.st === "win" ? `<i class="pg" style="--p:${pct.toFixed(0)}%"></i>` : ""}</span></li>`;
}
function boardHtml() {
  const B = board(), sc = sched();
  if (!B.n) {
    let next = "";
    for (let i = 1; i <= 7 && !next; i++) { const k = addDays(B.today, i), p = plan(k); if (p.length) next = `Next departure ${dayLabel(k)} at ${hhmm(p[0].dep)}, ${p[0].f}.`; }
    return `<div class="card empty"><b>No flights are scheduled today</b>${esc(next)}</div>`;
  }
  const earlier = B.list.filter(r => r.st === "done" || r.st === "seen"), later = B.list.filter(r => !(r.st === "done" || r.st === "seen"));
  const hide = earlier.length > 3 && !S.early ? earlier.slice(0, earlier.length - 3) : [];
  const shownEarlier = earlier.filter(r => !hide.includes(r));
  const toggle = earlier.length > 3 ? `<li class="ttmore"><button type="button" data-lv="early">${S.early ? "Hide earlier flights" : `Show ${hide.length} earlier ${hide.length === 1 ? "flight" : "flights"}`}</button></li>` : "";
  const nowLine = later.length ? `<li class="nowline" aria-label="Now"><span>${esc(hhmm(B.now))}</span></li>` : "";
  return `<div class="card ttcard"><ul class="ttl">${toggle}${shownEarlier.map(ttRow).join("")}${nowLine}${later.map(ttRow).join("")}</ul></div>`;
}
function weekHtml() {
  const today = dayKey(Date.now()), days = weekDays(today), counts = days.map(k => plan(k).length), max = Math.max(1, ...counts), total = counts.reduce((a, b) => a + b, 0);
  if (!total) return "";
  return `<section class="sec"><header><h2>This week</h2><span class="hcount">${nf(total)} scheduled</span></header><div class="card lvweek"><div class="wk" role="img" aria-label="Scheduled flights per day: ${days.map((k, i) => `${dayLabel(k)} ${counts[i]}`).join(", ")}">${days.map((k, i) => `<div class="d${k === today ? " now" : ""}"><span class="c">${counts[i]}</span><span class="b"><i style="height:${counts[i] ? Math.max(8, counts[i] / max * 100) : 3}%"></i></span><span class="l">${WD[new Date(ts(k)).getUTCDay()]}</span></div>`).join("")}</div></div></section>`;
}

function reconHtml() {
  const today = dayKey(Date.now());
  const count = (from, to) => { let n=0, mins=0; for (let k=from; k<=to; k=addDays(k,1)) { const pl=plan(k); n+=pl.length; mins+=pl.reduce((a,r)=>a+(r.arr-r.dep),0); } return {n, hrs: Math.round(mins/60)}; };
  const d = new Date(ts(today)), y=d.getUTCFullYear(), mo=d.getUTCMonth();
  const fmt=(yy,mm,dd)=>`${yy}-${String(mm+1).padStart(2,"0")}-${String(dd).padStart(2,"0")}`;
  const monthEnd = fmt(y,mo,new Date(Date.UTC(y,mo+1,0)).getUTCDate());
  const qStart = Math.floor(mo/3)*3, qEnd = fmt(y,qStart+2,new Date(Date.UTC(y,qStart+3,0)).getUTCDate());
  const wk = weekDays(today);
  const rows = [["Today",count(today,today)],["This week",count(wk[0],wk[6])],["This month",count(fmt(y,mo,1),monthEnd)],["This quarter",count(fmt(y,qStart,1),qEnd)],["This year",count(fmt(y,0,1),fmt(y,11,31))]];
  const routes = {}; plan(today).concat(wk.flatMap(k=>plan(k))).forEach(r=>{ const key=r.o+" to "+r.d; routes[key]=(routes[key]||0)+1; });
  const top = Object.entries(routes).sort((a,b)=>b[1]-a[1]).slice(0,6), rmax = top.length?top[0][1]:1;
  const dl=(X.data().delays||{}), delayPct=((dl.rows||[]).find(r=>r.focus)||{}).delayedPct||0, delayPeriod=dl.period||"last NCAA table";
  const tile=(k,v,s)=>`<div class="tile lvt"><span class="k">${k}</span><span class="v num">${v}</span><span class="s">${s}</span></div>`;
  return `<section class="sec"><header><h2>By timetable</h2><span class="hcount">reconstructed</span></header>
  <div class="lvsum">${rows.map(([k,r])=>tile(k,nf(r.n),nf(r.hrs)+" block hours")).join("")}</div>
  <div class="card lvrank rt"><h3>Busiest routes this week</h3><ul>${top.map(([k,n])=>`<li><span class="n"><b>${esc(k)}</b></span><span class="t"><i style="width:${Math.max(4,n/rmax*100)}%"></i></span><span class="v">${n}</span></li>`).join("")}</ul></div>
  <p class="lvnote">Scheduled flights reconstructed from the timetable, not ADS-B sightings. At the last NCAA reading, ${delayPct}% of Nigerian domestic flights were delayed in ${esc(delayPeriod)}, which applied to this week implies about ${Math.round(rows[1][1].n*delayPct/100)} delayed departures. An estimate, updated when NCAA publishes.</p></section>`;
}
function sourceLine() {
  const sc = sched(); if (!sc) return "";
  const age = Math.floor((Date.now() - Date.parse(sc.checked)) / 864e5);
  return `<p class="lvsrc">Times are scheduled, in Lagos time. Source: ${esc(sc.source)}, checked ${esc(shortDay(sc.checked))}${age > 21 ? `, <span class="oldtxt">${age} days ago</span>` : ""}. Flights marked seen were picked up by ADS-B receivers, which cover little of Nigeria, so many flights are never seen.</p>`;
}
function tilesSched(B) {
  const t = (v, k) => `<div class="lvq"><span class="v num">${v}</span><span class="k">${k}</span></div>`;
  return `<section class="lvsum2" aria-label="Today by timetable">${t(B.n, "Scheduled today")}${t(B.win, "In flight by timetable")}${t(B.up, "Still to depart")}${t(B.seenN, "Seen on ADS-B")}</section>`;
}
function body() {
  const T = cfg();
  if (!T) return `<div class="card empty"><b>Live tracking is not set up</b>Add a tracking block to data/data.js.</div>`;
  const recs = records().sort((a, b) => ORDER[a.st] - ORDER[b.st] || b.seen - a.seen || a.reg.localeCompare(b.reg));
  const visible = recs.filter(r => r.st !== "unseen"), pos = recs.some(r => r.pos), st = stats(S.period), H = S.hist;
  const hasHist = H && ((H.flights || []).length || Object.keys(H.daily || {}).length);
  const B = sched() ? board() : null;
  const map = pos ? `<div class="card lvmap">${radar(recs)}<p class="mapkey"><span><i class="a"></i>Airborne</span><span><i class="g"></i>On the ground</span><span class="mapnote">Airports for orientation, not a map</span></p></div>` : "";
  const list = visible.length ? `<ul class="lvlist">${visible.map(r => acCard(r, st)).join("")}</ul>` : "";
  const seenSec = visible.length ? `<section class="sec"><header><h2>Aircraft on ADS-B</h2></header><div class="lvnow">${map}<div class="lvcol">${list}</div></div></section>` : "";
  const hist = hasHist ? `<section class="sec"><header><h2>Seen on ADS-B</h2></header>${statsBlock(recs)}</section>${recentBlock(recs)}` : "";
  return `<div id="lvroot">
    ${B ? tilesSched(B) : tiles(recs)}
    ${B ? `<section class="sec"><header><h2>Today</h2></header>${boardHtml()}</section>${weekHtml()}${reconHtml()}` : ""}
    ${seenSec}${hist}${sourceLine()}
  </div>`;
}
function stampHtml() {
  const status = S.liveErr ? "ADS-B feed unreachable, timetable only" : S.liveAt ? `ADS-B checked ${hm(S.liveAt)}` : "Checking ADS-B";
  return `<div class="stamp"><span class="when ${S.liveErr ? "old" : ""}"><i></i>${esc(status)}</span><button type="button" class="iconbtn${S.loading ? " spin" : ""}" data-lv="refresh" aria-label="Refresh">${ic("refresh")}</button></div>`;
}
LV.stamp = () => `<div id="lvstamp">${stampHtml()}</div>`;
LV.page = () => body();

/* the compact card on Today */
function cardHtml() {
  if (!cfg()) return "";
  if (!sched()) return `<a class="lvcard" href="#live"><span class="ico">${ic("plane")}</span><span class="tx"><b>Live fleet view</b><span>Open Live</span></span><span class="go">${ic("chevron")}</span></a>`;
  const B = board(), air = B.list.filter(r => r.st === "air").length;
  const main = !B.n ? "No flights scheduled today" : `${B.n} flights scheduled today`;
  const sub = !B.n ? "Open Live for the week" : B.win || B.up ? `${B.win ? `${B.win} in flight by timetable, ` : ""}${B.up} still to depart${B.seenN ? `, ${B.seenN} seen on ADS-B` : ""}` : `All departed by timetable${B.seenN ? `, ${B.seenN} seen on ADS-B` : ""}`;
  return `<a class="lvcard${air ? " on" : ""}" href="#live"><span class="ico">${ic("plane")}</span><span class="tx"><b>${esc(main)}</b><span>${esc(sub)}</span></span><span class="go">${ic("chevron")}</span></a>`;
}
LV.card = () => `<div id="lvcard">${cardHtml()}</div>`;
LV.brief = () => { if (!sched()) return null; const B = board(); if (!B.n) return null;
  return `Timetable today: ${B.n} flights scheduled, ${B.win} in flight by timetable, ${B.up} still to depart.${B.seenN ? ` ${B.seenN} seen on ADS-B.` : ""}`; };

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
  S.timer = setInterval(() => {
    if (document.visibilityState !== "visible") return;
    if (where === "live" && document.getElementById("lvroot")) load(false);
    const m = nowMin(); if (m !== S.lastMin) { S.lastMin = m; paint(); }
  }, 30e3);
};
LV.leave = clear;
LV.visible = () => { if (S.where && document.visibilityState === "visible") load(false); };

document.addEventListener("click", e => {
  const el = e.target.closest("[data-lv]"); if (!el) return;
  const a = el.dataset.lv;
  if (a === "refresh") { load(true); }
  else if (a === "early") { S.early = !S.early; paint(); }
  else if (a === "period") { S.period = el.dataset.v; try { localStorage.setItem("drovj.live.period", JSON.stringify(S.period)); } catch {} paint(); }
  else if (a === "focus") { const c = document.getElementById("lv-" + el.dataset.k); if (c) { document.querySelectorAll(".lvac.hl").forEach(x => x.classList.remove("hl")); c.classList.add("hl"); c.scrollIntoView({block: "center", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"}); } }
});
document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-lv=focus]")) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", {bubbles: true})); } });
})();
