/* DROVJ, Daily Read on ValueJet. Vanilla JS, no build step. Data lives in data/data.js. */
(() => {
"use strict";

let DATA = window.DROVJ_DATA;
if (!DATA) { document.body.innerHTML = '<p style="padding:24px;font:16px system-ui">Data file missing. Check data/data.js.</p>'; return; }

/* ---------- Helpers ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safe = u => /^https?:\/\//i.test(u || "") ? u : "#";
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
const nf = n => Number(n).toLocaleString("en-GB");
const plural = (n, w, p) => `${nf(n)} ${n === 1 ? w : (p || w + "s")}`;
const ic = (n, c = "") => `<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const LIVE = window.DROVJ_LIVE || null;
if (LIVE) LIVE.attach({ic, data: () => DATA});
const WIRE = window.DROVJ_WIRE || null;
if (WIRE) WIRE.attach({ic, data: () => DATA});
const ordinal = n => { const s = ["th","st","nd","rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
const view = $("#view");

/* ---------- Dates, always Lagos time ---------- */
const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MONL = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const WD = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const WDL = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const ts = s => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
const todayKey = () => new Intl.DateTimeFormat("en-CA", {timeZone: "Africa/Lagos"}).format(new Date());
const dd = s => new Date(ts(s));
const fmt = s => `${dd(s).getUTCDate()} ${MON[dd(s).getUTCMonth()]} ${dd(s).getUTCFullYear()}`;
const fmtShort = s => `${dd(s).getUTCDate()} ${MON[dd(s).getUTCMonth()]}`;
const monthName = k => `${MONL[+k.slice(5, 7) - 1]} ${k.slice(0, 4)}`;
const since = s => Math.round((ts(todayKey()) - ts(s)) / 864e5);
const rel = n => n <= 0 ? "today" : n === 1 ? "yesterday" : n < 45 ? `${n} days ago` : `${Math.round(n / 30.4)} months ago`;
const inDays = n => n === 0 ? "today" : n === 1 ? "tomorrow" : n < 0 ? `${-n} ${-n === 1 ? "day" : "days"} ago` : n <= 60 ? `in ${n} days` : `in about ${Math.round(n / 30.4)} months`;
function ageText(f) {
  /* Checked dates stay in the data; the hero stamp already says when the last check happened.
     Cards show only a reading's age, where that age is itself information. */
  if (f.kind === "checked") return "";
  const n = since(f.date);
  return n <= 0 ? "Reading from today" : n === 1 ? "1 day old" : n < 45 ? `${n} days old` : `${Math.round(n / 30.4)} months old`;
}
function monthRel(key) {
  const c = dd(todayKey()), t = dd(key), d = (t.getUTCFullYear() * 12 + t.getUTCMonth()) - (c.getUTCFullYear() * 12 + c.getUTCMonth());
  return d <= 0 ? "this month" : d === 1 ? "next month" : `in ${d} months`;
}
const isOld = f => f.kind !== "checked" && since(f.date) > 45;
const ageChip = f => { const t = ageText(f); return t ? `<span class="age${isOld(f) ? " old" : ""}">${esc(t)}</span>` : ""; };

/* ---------- Persistent state, safe if storage is blocked ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
let prevSeen = store.get("drovj.seen", null);
store.set("drovj.seen", DATA.meta.updated);
let saved = new Set(store.get("drovj.saved", []));
const persistSaved = () => store.set("drovj.saved", [...saved]);

const state = {readOpen: false, scope: "all", upd: "wire", ref: "glossary", courseSec: null, courseQ: "", courseHl: "", newsAll: false, logSec: "all", logAll: false, q: "", gq: "", gg: "all", sub: "fleet", more: {}, checked: null, offline: !navigator.onLine};

/* ---------- Data accessors ---------- */
let D, G, gMap, aliasRe, aliasMap, SEARCH;
function bind() {
  D = DATA.dials; G = DATA.glossary || [];
  gMap = new Map(G.map(g => [g.term, g]));
  aliasMap = new Map();
  const add = (a, t) => { a = a.trim(); if (a.length >= 3 && a !== "ValueJet" && !aliasMap.has(a)) aliasMap.set(a, t); };
  G.forEach(g => {
    add(g.term, g.term);
    add(g.term.replace(/\s*\(.*\)\s*$/, ""), g.term);
    const p = g.term.match(/\(([^)]+)\)/); if (p && /^[A-Z0-9]{2,}$/.test(p[1])) add(p[1], g.term);
    g.term.replace(/\s*\(.*\)\s*$/, "").split(/,\s*|\s+and\s+/).forEach(x => add(x, g.term));
  });
  const keys = [...aliasMap.keys()].sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  aliasRe = keys.length ? new RegExp("(^|[^\\w-])(" + keys.join("|") + ")(?![\\w-])", "g") : null;
  SEARCH = buildIndex();
}
/* Make glossary terms in a text tappable, first mention only */
function linkTerms(text) {
  const t = esc(text);
  if (!aliasRe) return t;
  const used = new Set();
  return t.replace(aliasRe, (m, pre, a) => {
    const key = aliasMap.get(a.replace(/&#39;/g, "'"));
    if (!key || used.has(key)) return m;
    used.add(key);
    return `${pre}<button type="button" class="term" data-act="term" data-term="${esc(key)}">${a}</button>`;
  });
}
const term = (key, label) => gMap.has(key) ? `<button type="button" class="term" data-act="term" data-term="${esc(key)}">${esc(label || key)}</button>` : esc(label || key);
const xref = html => html.replace(/\bDial ([1-5])\b/g, '<a class="xref" href="#dial-$1">Dial $1</a>');
const srcLink = s => s ? `<a href="${esc(safe(s.url))}" target="_blank" rel="noopener noreferrer">${esc(s.name)}${ic("ext")}</a>` : "";

/* ---------- New since last visit ---------- */
const isNew = it => !!prevSeen && !!it.added && it.added > prevSeen;
const SCOPES = {firm: "ValueJet", nigeria: "Nigeria", africa: "Africa", global: "Global"};
const SECNAME = {industry: "Industry context", fuel: "Fuel", delays: "Delays", fleet: "Fleet and routes", competitors: "Competitors", news: "News", team: "People"};
function newItems() {
  const out = [];
  (DATA.news || []).forEach(e => isNew(e) && out.push({...e, kind: "news"}));
  (DATA.team || []).forEach(e => isNew(e) && out.push({...e, kind: "team"}));
  (DATA.log || []).forEach(e => isNew(e) && e.section !== "news" && out.push({...e, kind: "log"}));
  return out.sort((a, b) => b.date.localeCompare(a.date));
}

/* ---------- Derived figures ---------- */
const fleetCount = () => D.fleet.inService.reduce((a, r) => a + r.qty, 0);
const delayRows = () => D.delays.rows;
const vj = () => delayRows().find(r => r.focus), nat = () => delayRows().find(r => r.ref);
const delayRank = () => delayRows().filter(r => !r.ref).sort((a, b) => a.delayedPct - b.delayedPct).findIndex(r => r.focus) + 1;
const vpDays = () => -since(D.competitors.vpass.deadline);
const fuelDelta = () => {
  const f = D.fuel, past = f.series.find(s => s.kind === "hollow"), peak = f.series.find(s => s.kind === "claim");
  const pct = (a, b) => Math.round((a - b) / b * 100);
  return {past, peak, vsPast: past ? pct(f.lagos, past.value) : null, vsPeak: peak ? pct(f.lagos, peak.value) : null};
};
const marketRank = () => (D.competitors.market.rows.find(r => r.focus) || {}).rank;

function shorts() {
  const f = D.fuel, fd = fuelDelta(), dl = D.delays, v = vj(), n = nat(), fl = D.fleet, c = D.competitors, m = c.market;
  const part = x => x != null ? `${x > 0 ? "up" : "down"} ${Math.abs(x)}%` : "";
  const fuel = `NGN ${nf(f.lagos)} a litre in Lagos${fd.vsPast != null ? `, ${part(fd.vsPast)} on ${fd.past.label}` : ""}${fd.vsPeak != null ? ` and ${Math.abs(fd.vsPeak)}% ${fd.vsPeak < 0 ? "below" : "above"} the May peak` : ""}.`;
  const gap = Math.round((n.delayedPct - v.delayedPct) * 10) / 10, rk = delayRank();
  const delays = `${v.delayedPct}% of flights delayed in ${dl.period}, ${rk === 1 ? "the lowest of the big three" : `${ordinal(rk)} of the big three`} and ${Math.abs(gap)} points ${gap >= 0 ? "under" : "over"} the national average.`;
  const arr = fl.pipeline.filter(p => p.status === "arrived"), abr = fl.pipeline.filter(p => p.status === "abroad");
  const bits = [];
  if (arr.length) bits.push(`${arr.map(p => p.reg).join(" and ")} ${arr.length > 1 ? "have" : "has"} arrived but ${arr.length > 1 ? "are" : "is"} not flying yet`);
  if (abr.length) bits.push(`${abr.map(p => p.reg).join(" and ")} ${abr.length > 1 ? "are" : "is"} secured but still abroad`);
  const fleet = `${fleetCount()} aircraft in service${bits.length ? `. ${bits.join(", and ")}` : ""}.`;
  const comp = `${ordinal(marketRank())} of ${m.carriers} carriers on domestic flights in ${m.period}, about ${m.rows.find(r => r.focus).sharePct}%. V-Pass deadline ${vpDays() < 0 ? `passed ${-vpDays()} days ago` : vpDays() === 0 ? "is today" : `is in ${vpDays()} days`}.`;
  return {fuel, delays, fleet, comp, ind: (D.industry || {}).short || ""};
}

/* ---------- Ready answers (Brief me) ---------- */
function briefItems() {
  const f = D.fuel, fd = fuelDelta(), dl = D.delays, fl = D.fleet, r = D.routes.items, c = D.competitors, m = c.market, a = c.accra, vp = c.vpass;
  const list = arr => arr.length > 1 ? arr.slice(0, -1).join(", ") + " and " + arr[arr.length - 1] : arr.join("");
  const rows = dl.rows.filter(x => !x.focus && !x.ref).map(x => `${x.delayedPct}% for ${x.name}`);
  const n = nat(), v = vj();
  const types = fl.inService.map(x => `${x.qty} ${x.type}`);
  const pipe = fl.pipeline.map(p => p.status === "arrived" ? `${p.reg} has arrived and is not flying yet` : `${p.reg} is secured, still abroad`);
  const names = s => r.filter(i => i.status === s).map(i => i.name);
  const dom = r.filter(i => i.status === "operating" && i.scope === "domestic").map(i => i.name), reg = r.filter(i => i.status === "operating" && i.scope === "regional").map(i => i.name);
  const out = [];
  out.push({k: "fuel jet a1 price cost naira litre liquidity", q: "What is fuel doing?",
    a: `Jet A1 is NGN ${nf(f.lagos)} a litre in Lagos and NGN ${nf(f.inland[0])} to ${nf(f.inland[1])} inland (${fmt(f.fresh.date)}).${fd.vsPast != null ? ` That is ${fd.vsPast >= 0 ? "up" : "down"} ${Math.abs(fd.vsPast)}% on ${fd.past.label}'s NGN ${nf(fd.past.value)}` : ""}${fd.vsPeak != null ? ` and ${Math.abs(fd.vsPeak)}% ${fd.vsPeak < 0 ? "below" : "above"} the May peak of NGN ${nf(fd.peak.value)}` : ""}. Fuel is ${f.costShare[0]} to ${f.costShare[1]}% of operating costs. ${f.warning.text}`});
  out.push({k: "delay delays ncaa late punctual cancellation cancellations on-time", q: "How are delays?",
    a: `In ${dl.period}, ${v.delayedPct}% of ValueJet flights were delayed, against ${list(rows)}. The national average was ${n.delayedPct}%. ${delayRank() === 1 ? "That is the lowest of the big three. " : ""}${dl.notes[0] || ""}`.trim()});
  out.push({k: "fleet aircraft plane planes 737 crj boeing induction registration seats", q: "What is the fleet?",
    a: `${fleetCount()} aircraft in service: ${list(types)}. ${pipe.length ? pipe.map(s => s[0].toUpperCase() + s.slice(1)).join(". ") + "." : ""}`.trim()});
  out.push({k: "route routes airport airports destination destinations fly flying accra banjul " + r.map(i => i.name.toLowerCase()).join(" "), q: "Where does ValueJet fly?",
    a: `Domestic: ${list(dom)}. Regional: ${list(reg)}.${names("suspended").length ? ` Suspended: ${list(names("suspended"))}.` : ""}${names("announced").length ? ` Announced, not launched: ${list(names("announced"))}.` : ""}${names("unverified").length ? ` Awaiting verification: ${list(names("unverified"))}.` : ""}`});
  const lead = m.rows.filter(x => !x.focus).map(x => `${x.name} (${nf(x.flights)} flights)`);
  const accra = a.rows.map(x => x.weekly != null ? `${x.name} about ${x.weekly} a week` : `${x.name} ${String(x.text).toLowerCase()}`);
  out.push({k: "competitor competitors rival rivals market share air peace united nigeria accra cally gateway state", q: "How does ValueJet compare?",
    a: `${ordinal(marketRank())} of ${m.carriers} carriers on domestic flights in ${m.period}, about ${m.rows.find(x => x.focus).sharePct}%, behind ${list(lead)}. On Lagos to Accra: ${list(accra)}.`});
  const d = vpDays();
  out.push({k: "v-pass vpass nin boarding verification deadline", q: "What is V-Pass?",
    a: `${vp.text} ${vp.then} ${d > 0 ? `That is ${plural(d, "day")} away.` : d === 0 ? "The deadline is today." : `The deadline passed ${plural(-d, "day")} ago.`}`});
  const lb = LIVE && LIVE.brief();
  if (lb) out.push({k: "live aircraft airborne flying flights today positions tracking ads-b where planes", q: "Where are the aircraft?", a: lb});
  if (D.industry) out.push({k: "global africa industry world continent iata afraa saatm profit outlook beyond nigeria", q: "What is happening beyond Nigeria?",
    a: `Global: ${D.industry.global.brief || ""} Africa: ${D.industry.africa.brief || ""}`.trim()});
  return out;
}

/* ---------- Search index ---------- */
function buildIndex() {
  const idx = [], r = D.routes.items;
  const SECT = SECNAME;
  const sh = shorts();
  [["fuel", "Dial 1", "Jet A1 price", sh.fuel, 1], ["delays", "Dial 2", "Flight delays", sh.delays, 2], ["fleet", "Dial 3", "Fleet and routes", sh.fleet, 3], ["competitors", "Dial 4", "Competitor moves", sh.comp, 4]]
    .concat(D.industry ? [["industry", "Dial 5", "Industry context", sh.ind, 5]] : []).forEach(([k, no, t, s, n]) => idx.push({type: "Dials", title: `${no}, ${t}`, text: s, href: `#dial-${n}`, extra: {fuel: "fuel jet a1 price naira", delays: "delays delayed ncaa on-time", fleet: "fleet aircraft routes airports", competitors: "competitors market share accra v-pass", industry: "global africa industry iata afraa profit saatm continent world"}[k]}));
  const w = DATA.watch || {};
  (w.dates || []).forEach(x => idx.push({type: "Coming up", title: x.title, text: x.text, href: `#dial-${x.dial || 1}`}));
  (w.open || []).forEach(x => idx.push({type: "Awaiting verification", title: x.title, text: x.text, href: `#dial-${x.dial || 1}`}));
  D.fleet.inService.forEach(x => idx.push({type: "Fleet", title: `${x.type}${x.reg ? " " + x.reg : ""}${x.qty > 1 ? " x" + x.qty : ""}`, text: `In service. ${x.seats} seats${x.qty > 1 ? " each" : ""}. ${x.note || ""}`, href: "#fleet"}));
  D.fleet.pipeline.forEach(x => idx.push({type: "Fleet", title: `${x.type} ${x.reg}`, text: `${x.status === "arrived" ? "Arrived, not in service" : "Secured abroad"}. ${x.note} ${x.flag || ""}`, href: "#fleet"}));
  const stat = {operating: "Operating", unverified: "Awaiting verification", suspended: "Suspended", announced: "Announced, not launched", dropped: "Dropped", target: "Longer-term target"};
  r.forEach(x => idx.push({type: "Routes", title: x.name, text: `${stat[x.status] || x.status}${x.scope ? ", " + x.scope : ""}. ${x.note || ""}`, href: "#routes", url: x.url}));
  (DATA.news || []).forEach(x => idx.push({type: "News", title: x.source, text: x.text, date: x.date, url: x.url, extra: SCOPES[x.scope] || ""}));
  (DATA.team || []).forEach(x => idx.push({type: "People", title: x.name || x.source || "Team", text: x.text, date: x.date, url: x.url}));
  (DATA.log || []).forEach(x => idx.push({type: "Log", title: SECT[x.section] || x.section, text: x.text, date: x.date, url: x.url}));
  G.forEach(g => idx.push({type: "Glossary", title: g.term, text: g.definition, term: g.term}));
  idx.push({type: "Fleet", title: "Live aircraft positions and flights flown", text: "Which ValueJet aircraft are in the air now, and flights seen today, this week, month and quarter.", href: "#live", extra: "live tracking ads-b flightradar airborne flown hours radar map"});
  idx.forEach(i => i.hay = (i.title + " " + i.text + " " + (i.extra || "")).toLowerCase());
  return idx;
}
const GROUP_ORDER = ["Dials", "Coming up", "Awaiting verification", "News", "People", "Fleet", "Routes", "Log", "Glossary"];
function runSearch(q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return {groups: [], answers: []};
  const hits = SEARCH.filter(i => words.every(w => i.hay.includes(w)));
  const score = i => (words.every(w => i.title.toLowerCase().includes(w)) ? 0 : 1);
  const groups = GROUP_ORDER.map(t => {
    const items = hits.filter(i => i.type === t).sort((a, b) => score(a) - score(b) || (b.date || "").localeCompare(a.date || ""));
    return {type: t, items};
  }).filter(g => g.items.length);
  const answers = briefItems().filter(b => words.every(w => b.k.split(/\s+/).some(t => t.startsWith(w))));
  return {groups, answers};
}
function hl(text, words) {
  const t = esc(text);
  if (!words.length) return t;
  const re = new RegExp("(" + words.map(w => esc(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi");
  return t.replace(re, "<mark>$1</mark>");
}

/* ---------- Components ---------- */
const star = key => `<button type="button" class="star" data-act="star" data-key="${esc(key)}" aria-pressed="${saved.has(key)}" aria-label="Save">${ic("star")}</button>`;
const newsKey = e => "news:" + (e.url || e.text);
const teamKey = e => "team:" + (e.url || e.text);
const termKey = t => "term:" + t;
const byDate = (a, b, arr) => b.date.localeCompare(a.date) || arr.indexOf(b) - arr.indexOf(a);

function newsRow(e, kind) {
  const n = since(e.date), h = host(e.url);
  const k = kind === "team" ? teamKey(e) : newsKey(e);
  return `<li class="${isNew(e) ? "new" : ""}"><div class="nb">
    <div class="meta"><b>${esc(e.name || e.source || "")}</b>${e.via ? `<span class="via">via ${esc(e.via)}</span>` : ""}<span class="when">${esc(rel(n))}</span>${e.scope ? `<span class="tag sc">${esc(SCOPES[e.scope] || e.scope)}</span>` : ""}${e.social ? '<span class="tag">Social</span>' : ""}</div>
    <p class="txt">${linkTerms(e.text)}</p>
    ${e.url ? `<a class="go" href="${esc(safe(e.url))}" target="_blank" rel="noopener noreferrer">${esc(h || "Open")}${ic("ext")}</a>` : ""}
  </div>${star(k)}</li>`;
}
function monthList(items, cap, key, rowFn) {
  const sorted = items.slice().sort((a, b) => byDate(a, b, items));
  const shown = state[key] ? sorted : sorted.slice(0, cap);
  let html = "", cur = "";
  shown.forEach(e => {
    const mk = e.date.slice(0, 7);
    if (mk !== cur) { cur = mk; html += `</ul><div class="monthh">${esc(monthName(mk))}</div><ul class="nl">`; }
    html += rowFn(e);
  });
  html = `<ul class="nl">${html}</ul>`.replace('<ul class="nl"></ul>', "");
  const more = sorted.length > cap ? `<div class="showmore"><button type="button" data-act="more" data-k="${key}">${state[key] ? "Show fewer" : `Show ${sorted.length - cap} older`}</button></div>` : "";
  return `<div class="card">${html}${more}</div>`;
}

/* bars */
function bars(rows, max) {
  return `<ul class="bars">` + rows.map(r => {
    const w = r.range ? (r.range[1] - r.range[0]) / max * 100 : r.value / max * 100;
    const l = r.range ? r.range[0] / max * 100 : 0;
    return `<li class="br ${r.kind || "solid"}"><div class="bl"><span class="bn">${esc(r.label)}</span>${r.sub ? `<span class="bs">${r.sub}</span>` : ""}</div>
      <div class="bt"><i class="bf" style="left:${l}%;width:${w}%"></i>${r.tick != null ? `<i class="tick" style="left:${r.tick / max * 100}%"></i>` : ""}</div>
      <div class="bv">${r.display}</div></li>`;
  }).join("") + `</ul>`;
}
const notes = arr => arr && arr.length ? `<details class="notes"><summary>${ic("chevron")}Notes</summary><ul>${arr.map(n => `<li>${esc(n)}</li>`).join("")}</ul></details>` : "";

/* ---------- Dial cards ---------- */
function dialHead(n, title, sub, fresh) {
  return `<header class="dh"><span class="dno" aria-hidden="true">${n}</span><div><h2 id="h-${n}">${title}</h2><p class="sub">${sub}</p></div>${ageChip(fresh)}</header>`;
}
function dial1() {
  const f = D.fuel, fd = fuelDelta(), S = shorts();
  const max = Math.ceil(Math.max(...f.series.map(s => s.value || s.range[1])) / 500) * 500;
  const rows = f.series.map(s => ({label: s.label, sub: esc(s.sub || ""), kind: s.kind, value: s.value, range: s.range, display: s.range ? `${nf(s.range[0])}<small>to ${nf(s.range[1])}</small>` : nf(s.value)}));
  const dl = (x, w) => x == null ? "" : `<span class="delta ${x > 0 ? "up" : "down"}">${ic(x > 0 ? "up" : "down")}${x > 0 ? "Up" : "Down"} ${Math.abs(x)}% on ${w}</span>`;
  return `<article class="dial card" id="dial-1" aria-labelledby="h-1">
    ${dialHead(1, `${term("Jet A1")} price`, "Naira per litre", f.fresh)}
    <p class="short">${esc(S.fuel)}</p>
    <div class="pair"><div><small>Lagos</small><span class="big num">${nf(f.lagos)}</span></div><div class="alt"><small>Inland</small><span class="v num">${nf(f.inland[0])} to ${nf(f.inland[1])}</span></div></div>
    <div class="trend">${dl(fd.vsPast, fd.past ? esc(fd.past.label) : "")}${dl(fd.vsPeak, "May peak")}</div>
    ${bars(rows, max)}
    <div class="keyline" aria-hidden="true"><span><i class="k-solid"></i>Reading</span><span><i class="k-hollow"></i>Operators' figure</span><span><i class="k-claim"></i>Peak</span></div>
    <div class="facts"><div class="fact"><div class="v">${f.costShare[0]} to ${f.costShare[1]}%</div><p>of operating costs is fuel, by operators' figures.</p></div>
      <div class="fact warn"><div class="v">${esc(fmt(f.warning.date))}</div><p>${esc(f.warning.text)}</p></div></div>
    ${notes(f.notes)}
    <p class="dmeta"><span>Reading <b>${esc(fmt(f.fresh.date))}</b></span><span>${srcLink(f.source)}</span></p></article>`;
}
function dial2() {
  const f = D.delays, v = vj(), n = nat(), S = shorts();
  const rows = f.rows.slice().sort((a, b) => a.delayedPct - b.delayedPct).map(r => ({
    label: r.name, kind: r.focus ? "solid" : r.ref ? "ref" : "muted", value: r.delayedPct, tick: r.ref ? null : n.delayedPct,
    sub: `${nf(r.flights)} flights${r.cancellations != null ? `, ${plural(r.cancellations, "cancellation")}` : ""}`, display: `${r.delayedPct}<small>%</small>`}));
  return `<article class="dial card" id="dial-2" aria-labelledby="h-2">
    ${dialHead(2, "Flight delays", `${term("NCAA")} figures, ${esc(f.period)}`, f.fresh)}
    <p class="short">${esc(S.delays)}</p>
    <div class="hero"><span class="big num">${v.delayedPct}<sup>%</sup></span><span class="per">of ValueJet flights delayed</span></div>
    ${bars(rows, 100)}
    <div class="keyline" aria-hidden="true"><span><i class="k-solid"></i>ValueJet</span><span><i class="k-ref"></i>National average</span></div>
    ${notes(f.notes)}
    <p class="dmeta"><span>Period <b>${esc(f.period)}</b></span><span>Published <b>${esc(fmt(f.published))}</b></span><span>${srcLink(f.source)}</span></p></article>`;
}
const pip = k => `<span class="pip ${k}">${ic("plane")}</span>`;
function fleetPanel() {
  const f = D.fleet, n = fleetCount();
  const arr = f.pipeline.filter(p => p.status === "arrived"), abr = f.pipeline.filter(p => p.status === "abroad");
  const label = `${n} in service, ${arr.length} arrived awaiting entry into service, ${abr.length} secured abroad`;
  const row = r => `<li><div class="t">${esc(r.type)}${r.qty > 1 ? `<span class="q">x${r.qty}</span>` : ""}${r.reg ? `<span class="reg">${esc(r.reg)}</span>` : ""}</div>
    <div class="s">${r.seats ? `${r.seats} seats${r.qty > 1 ? " each" : ""}` : ""}</div>${r.note ? `<div class="n">${esc(r.note)}</div>` : ""}</li>`;
  const pr = r => `<li><div class="t">${esc(r.type)}<span class="reg">${esc(r.reg)}</span></div><div class="st">${r.status === "arrived" ? `<span class="chip dash">${ic("clock")}Arrived, not flying yet</span>` : `<span class="chip dash">${ic("globe")}Secured abroad</span>`}</div>
    <div class="n">${esc(r.note)}</div>${r.flag ? `<div class="n">${term("Induction", r.flag)}</div>` : ""}</li>`;
  return `<div class="hero"><span class="big num">${n}</span><span class="per">aircraft in service</span></div>
    <div class="pips" role="img" aria-label="${label}">${pip("on").repeat(n)}${arr.map(() => pip("half")).join("")}${abr.map(() => pip("off")).join("")}</div>
    <div class="pipkey" aria-hidden="true"><span><i class="on"></i>In service</span><span><i class="half"></i>Arrived, not flying</span><span><i class="off"></i>Secured abroad</span></div>
    <ul class="rows">${f.inService.map(row).join("")}</ul>
    ${f.pipeline.length ? `<div class="gap"><h3>Not in service yet</h3><ul class="rows">${f.pipeline.map(pr).join("")}</ul></div>` : ""}`;
}
function routesPanel() {
  const items = D.routes.items, by = (s, sc) => items.filter(i => i.status === s && (i.scope || "regional") === sc);
  const dom = by("operating", "domestic"), reg = by("operating", "regional");
  const pill = (i, cls, icon) => `<li class="pill ${cls}">${icon ? ic(icon) : ""}${esc(i.name)}</li>`;
  const lines = (arr, cls, icon) => arr.length ? `<ul class="pills">${arr.map(i => pill(i, cls, icon)).join("")}</ul>` : "";
  const rn = dom.filter(i => i.note).map(i => `<b>${esc(i.name)}.</b> ${esc(i.note)}${i.url ? ` <a href="${esc(safe(i.url))}" target="_blank" rel="noopener noreferrer">Source${ic("ext")}</a>` : ""}`);
  const rl = arr => arr.length ? `<ul class="rl">${arr.map(i => `<li><b>${esc(i.name)}</b><span>${esc(i.note || "")}</span></li>`).join("")}</ul>` : "";
  const grp = (cls, icon, label, sub, body) => body ? `<div class="grp"><h3 class="glabel ${cls}">${ic(icon)}${label}${sub ? `<span class="gsub">${sub}</span>` : ""}</h3>${body}</div>` : "";
  return `<div class="hero"><span class="big num">${dom.length}</span><span class="per">domestic airports and ${reg.length} regional routes operating</span></div>
    <h3 class="scopeh">Domestic</h3>
    ${grp("ok", "check", "Operating now", "", lines(dom, "op") + (rn.length ? `<p class="rnote">${rn.join("<br>")}</p>` : ""))}
    ${grp("hold", "q", "Awaiting verification", "", lines(by("unverified", "domestic"), "un", "q"))}
    ${grp("bad", "pause", "Suspended", "", rl(by("suspended", "domestic")))}
    ${grp("hold", "info", "Announced, not launched", "", lines(by("announced", "domestic"), "an"))}
    <h3 class="scopeh">Regional</h3>
    ${grp("ok", "check", "Operating now", "", rl(reg))}
    ${grp("hold", "q", "Awaiting verification", "", lines(by("unverified", "regional"), "un", "q"))}
    ${grp("bad", "pause", "Suspended", "", rl(by("suspended", "regional")))}
    ${grp("hold", "info", "Announced, not launched", "", lines(by("announced", "regional"), "an"))}
    ${grp("plain", "x", "Dropped", "", lines(by("dropped", "regional"), "dr"))}
    ${grp("plain", "target", "Longer-term targets", "", lines(by("target", "regional"), "tg"))}`;
}
function dial3() {
  const f = D.fleet, S = shorts();
  return `<article class="dial card" id="dial-3" aria-labelledby="h-3">
    ${dialHead(3, "Fleet and routes", "Real today against announced", f.fresh)}
    <p class="short">${esc(S.fleet)}</p>
    <div class="keyrow"><span class="chip ok">${ic("check")}Solid: real today</span><span class="chip dash">${ic("clock")}Dashed: not yet</span></div>
    <div class="swrap"><div class="seg" role="group" aria-label="Fleet or routes"><button type="button" data-act="sub" data-v="fleet" aria-pressed="${state.sub === "fleet"}">Fleet</button><button type="button" data-act="sub" data-v="routes" aria-pressed="${state.sub === "routes"}">Routes</button></div></div>
    <div id="fr">${state.sub === "fleet" ? fleetPanel() : routesPanel()}</div>
    <p class="dmeta"><span>${srcLink(f.source)}</span></p></article>`;
}
function dial4() {
  const f = D.competitors, m = f.market, a = f.accra, S = shorts(), vp = f.vpass, d = vpDays();
  const mrows = m.rows.map(r => {
    const pct = r.flights ? Math.round(r.flights / m.total * 1000) / 10 : r.sharePct;
    return {label: r.name, kind: r.focus ? "solid" : "muted", value: pct, sub: r.flights ? `${nf(r.flights)} flights` : `Third of ${m.carriers} carriers`, display: `${r.flights ? "" : "About "}${pct}<small>%</small>`};
  });
  const arows = a.rows.filter(r => r.weekly != null).map(r => ({label: r.name, kind: "muted", value: r.weekly, sub: r.note, display: `${r.weekly}<small>a week</small>`}));
  const vjA = a.rows.find(r => r.text);
  return `<article class="dial card" id="dial-4" aria-labelledby="h-4">
    ${dialHead(4, "Competitor moves", "Capacity, state airlines, Lagos to Accra", f.fresh)}
    <p class="short">${esc(S.comp)}</p>
    <section class="blk"><h3>Domestic flights, ${esc(m.period)}</h3><p class="lead">Share of ${nf(m.total)} flights across ${m.carriers} carriers.</p>${bars(mrows, 30)}</section>
    <section class="blk"><h3>Lagos to Accra</h3><p class="lead">About ${a.total} nonstop departures a week.</p>${bars(arows, a.total)}
      ${vjA ? `<ul class="bars"><li class="br solid"><div class="bl"><span class="bn">${esc(vjA.name)}</span><span class="bs">Daily since 30 Mar 2026</span></div><div class="bv">${esc(vjA.text)}</div></li></ul>` : ""}</section>
    <section class="blk"><h3>${term("State airline", "State airlines")}</h3><div class="state">${f.state.map(s => `<div class="sc"><h4>${esc(s.name)}</h4><p class="own">${esc(s.owner)}</p><p>${esc(s.text)}</p>${s.term ? `<p>${term(s.term, "In the glossary")}</p>` : ""}</div>`).join("")}</div></section>
    <section class="blk"><h3>${term("V-Pass")} deadline</h3><div class="vp ${d < 0 ? "done" : ""}"><div class="cd"><span class="big num">${Math.abs(d)}</span><span>${d < 0 ? (d === -1 ? "day since the deadline" : "days since the deadline") : d === 1 ? "day to the deadline" : "days to the deadline"}</span></div>
      <p>${esc(vp.text)}</p><p>${esc(vp.then)}</p></div><p class="dmeta"><span>Deadline <b>${esc(fmt(vp.deadline))}</b></span><span>${srcLink(vp.source)}</span></p></section>
    </article>`;
}

function dial5() {
  const f = D.industry; if (!f) return "";
  const tier = t => `<section class="tier"><h3><span class="tag sc">${esc(t.label)}</span><span class="sub">${esc(t.asOf)}</span></h3>
    <div class="stats">${t.stats.map(x => `<div class="stat"><div class="v num">${esc(x.value)}</div><p class="l">${esc(x.label)}</p><p>${esc(x.sub || "")}</p>${x.url ? `<p><a href="${esc(safe(x.url))}" target="_blank" rel="noopener noreferrer">${esc(x.via || host(x.url))}${ic("ext")}</a></p>` : ""}</div>`).join("")}</div>
    <p class="dmeta"><span>${srcLink(t.source)}</span></p></section>`;
  return `<article class="dial card wide" id="dial-5" aria-labelledby="h-5">
    ${dialHead(5, "Industry context", "Global and Africa, beyond Nigeria and ValueJet", f.fresh)}
    <p class="short">${esc(f.short)}</p><div class="tiers">${tier(f.global)}${tier(f.africa)}</div></article>`;
}

/* ---------- Page shells ---------- */
const shareBtn = `<button type="button" class="iconbtn bandshare" data-act="share" aria-label="Share">${ic("share")}</button>`;
const band = (title, lede) => `<header class="band"><div class="wrap">${shareBtn}<a class="iconbtn bandsearch" href="#search" aria-label="Search">${ic("search")}</a><h1>${esc(title)}</h1>${lede ? `<p class="lede">${esc(lede)}</p>` : ""}</div></header>`;
const shell = (b, body) => `<div class="page-in">${b}<div class="wrap">${body}</div></div>`;

/* ---------- Today ---------- */
function comingUp() {
  const w = (DATA.watch || {}).dates || [];
  return w.map(x => {
    const key = x.date || (x.month + "-15"), n = -since(key);
    return {...x, key, n, monthOnly: !x.date};
  }).filter(x => x.n >= -7).sort((a, b) => a.n - b.n);
}
/* The read: the first sentences lead, the rest opens on request */
function readParts(text) {
  const sents = String(text || "").trim().replace(/([.!?])\s+(?=[A-Z0-9])/g, "$1\u0001").split("\u0001").filter(Boolean);
  let lead = "", i = 0;
  while (i < sents.length && (i < 2 || lead.length < 150) && (lead + " " + sents[i]).length < 330) { lead += (lead ? " " : "") + sents[i]; i++; }
  if (!lead && sents.length) { lead = sents[0]; i = 1; }
  return {lead, rest: sents.slice(i).join(" ")};
}
function today() {
  const t = todayKey(), dt = dd(t), u = DATA.meta.updated, un = since(u), nn = newItems();
  const stale = un > 2;
  const stamp = `<div class="stamp"><span class="when ${stale ? "old" : ""}"><i></i>${state.offline ? "Offline, showing saved data" : un <= 0 ? "Updated today" : un === 1 ? "Updated yesterday" : `Last updated ${un} days ago`}</span>
    <button type="button" class="iconbtn" data-act="refresh" aria-label="Check for updates">${ic("refresh")}</button></div>`;
  const S = shorts(), fd = fuelDelta(), v = vj(), n = nat(), gap = Math.round((n.delayedPct - v.delayedPct) * 10) / 10;
  const arr = D.fleet.pipeline.filter(p => p.status === "arrived").length;
  const tile = (href, k, val, unit, sub, fresh) => { const age = ageText(fresh); return `<a class="tile" href="${href}"><span class="k">${k}</span><span class="v num">${val}${unit ? `<small>${unit}</small>` : ""}</span><span class="s">${sub}</span>${age ? `<span class="f ${isOld(fresh) ? "old" : ""}">${ic("clock")}${esc(age)}</span>` : ""}</a>`; };
  const pulse = `<section class="pulse" aria-label="Key numbers">
    ${tile("#dial-1", "Jet A1, Lagos", nf(D.fuel.lagos), "NGN a litre", `Inland ${nf(D.fuel.inland[0])} to ${nf(D.fuel.inland[1])}`, D.fuel.fresh)}
    ${tile("#dial-2", "Flights delayed", v.delayedPct, "%", `${Math.abs(gap)} points ${gap >= 0 ? "under" : "over"} the national average`, D.delays.fresh)}
    ${tile("#dial-3", "In service", fleetCount(), "aircraft", arr ? `${arr} arrived, not flying yet` : "Fleet is all flying", D.fleet.fresh)}
    ${tile("#dial-4", "Domestic share", `${ordinal(marketRank())}`, `of ${D.competitors.market.carriers}`, `About ${D.competitors.market.rows.find(r => r.focus).sharePct}% of flights`, D.competitors.fresh)}
  </section>`;
  const newCard = nn.length ? `<section class="fresh" aria-label="New since your last visit"><header><h2>New since last visit<span class="cnt">${nn.length}</span></h2><button type="button" class="txt" data-act="seen">Mark as read</button></header>
    <ul>${nn.slice(0, 3).map(e => `<li><span class="tag">${esc(e.kind === "news" ? "News" : e.kind === "team" ? "People" : SECNAME[e.section] || "Log")}</span><span class="clamp">${linkTerms(e.text)}</span></li>`).join("")}</ul>
    <p class="fmore"><a href="#updates">${nn.length > 3 ? `See all ${nn.length} in Updates` : "Open Updates"}</a></p></section>` : "";
  const up = comingUp();
  const upHtml = up.length ? `<section class="sec o1"><header><h2>Coming up</h2></header><div class="card tl"><ul>${up.map(x => {
    const d = dd(x.key), cls = x.n >= 0 && x.n <= 30 ? "soon" : x.n < 0 ? "past" : "";
    return `<li><a class="row" href="#dial-${x.dial || 1}"><span class="d ${x.monthOnly ? "hold" : ""}"><b>${x.monthOnly ? MON[d.getUTCMonth()] : d.getUTCDate()}</b><span>${x.monthOnly ? d.getUTCFullYear() : MON[d.getUTCMonth()]}</span></span>
      <span class="tb"><span class="in ${cls}">${esc(x.monthOnly ? monthRel(x.key) : inDays(x.n))}</span><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></span></a></li>`;
  }).join("")}</ul></div></section>` : "";
  const oq = ((DATA.watch || {}).open || []);
  const oqHtml = oq.length ? `<section class="sec o4"><header><h2>Awaiting verification</h2></header><div class="card oq"><ul>${(state.more.oq ? oq : oq.slice(0, 3)).map(x => `<li><a href="#dial-${x.dial || 1}"><span class="q">${ic("q")}</span><span><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></span><span class="go">${ic("chevron")}</span></a></li>`).join("")}</ul>${oq.length > 3 ? `<div class="showmore"><button type="button" data-act="smore" data-k="oq">${state.more.oq ? "Show fewer" : `Show all ${oq.length}`}</button></div>` : ""}</div></section>` : "";
  const news = (DATA.news || []).filter(e => e.scope !== "global" && e.scope !== "africa").sort((a, b) => byDate(a, b, DATA.news)).slice(0, 3);
  const newsHtml = news.length ? `<section class="sec o2"><header><h2>Latest news</h2><a class="more" href="#news">All news</a></header><div class="card"><ul class="nl">${news.map(e => newsRow(e, "news")).join("")}</ul></div></section>` : "";
  const people = (DATA.team || []).slice().sort((a, b) => byDate(a, b, DATA.team)).slice(0, 3);
  const peopleHtml = people.length ? `<section class="sec o2"><header><h2>People</h2><a class="more" href="#people">All</a></header><div class="card"><ul class="nl">${people.map(e => newsRow(e, "team")).join("")}</ul></div></section>` : "";
  const out = (DATA.news || []).filter(e => e.scope === "global" || e.scope === "africa").sort((a, b) => byDate(a, b, DATA.news)).slice(0, 3);
  const outHtml = out.length ? `<section class="sec o3"><header><h2>Beyond Nigeria</h2><a class="more" href="#dial-5">Industry context</a></header><div class="card"><ul class="nl">${out.map(e => newsRow(e, "news")).join("")}</ul></div></section>` : "";
  const g = G.length ? G[Math.floor(ts(t) / 864e5) % G.length] : null;
  const totd = g ? `<section class="sec o5"><header><h2>Term of the day</h2></header><div class="card totd"><h3>${esc(g.term)}</h3><p>${xref(esc(g.definition))}</p>
    <div class="row"><a href="#glossary">Open the glossary</a>${star(termKey(g.term))}</div></div></section>` : "";
  const learn = `<section class="sec o6"><header><h2>Keep learning</h2><a class="more" href="#course">Crash Course</a></header><div id="lrnbody">${learnBody()}</div></section>`;
  return `<div class="page-in"><header class="band today"><div class="wrap">${stamp}<h1 class="sr">Today</h1>
    <div class="band-grid"><div class="date"><span class="wd">${WDL[dt.getUTCDay()]}</span><span class="dm">${dt.getUTCDate()} ${MONL[dt.getUTCMonth()]}</span></div>
    ${(() => { const r = readParts(DATA.meta.read); return `<div class="read"><p>${esc(r.lead)}${r.rest ? `<span class="rest" ${state.readOpen ? "" : "hidden"}> ${esc(r.rest)}</span>` : ""}</p>${r.rest ? `<button type="button" class="readbtn" data-act="readmore" aria-expanded="${!!state.readOpen}">${state.readOpen ? "Show less" : "Read more"}</button>` : ""}</div>`; })()}</div>
    <div class="actions"><button type="button" class="btn primary" data-act="brief">${ic("sparkle")}Brief me</button><a class="btn ghost" href="#search">${ic("search")}Search</a><button type="button" class="btn ghost" data-act="share">${ic("share")}Share</button></div></div></header>
    <div class="wrap">${pulse}${LIVE ? LIVE.card() : ""}${newCard}<div class="today-cols"><div class="colA">${upHtml}${newsHtml}${WIRE ? WIRE.card() : ""}${peopleHtml}${totd}</div><div class="colB">${outHtml}${oqHtml}${learn}</div></div></div></div>`;
}

/* ---------- Dials ---------- */
function dialsPage() {
  return shell(band("Dials", "ValueJet and Nigeria in four dials, with the global and African backdrop."),
    `<div class="chips wrapchips chiprow"><a href="#dial-1">Fuel</a><a href="#dial-2">Delays</a><a href="#dial-3">Fleet and routes</a><a href="#dial-4">Competitors</a>${D.industry ? '<a href="#dial-5">Industry context</a>' : ""}</div>
    <div class="dials">${dial1()}${dial2()}${dial3()}${dial4()}${dial5()}</div>`);
}

/* ---------- Updates ---------- */
function updatesPage() {
  const hasTeam = (DATA.team || []).length > 0, nSaved = saved.size;
  if (state.upd === "people" && !hasTeam) state.upd = "news";
  const hasWire = !!(WIRE && DATA.wire);
  if (state.upd === "wire" && !hasWire) state.upd = "news";
  const tabs = [...(hasWire ? [["wire", "Headlines", WIRE.count()]] : []), ["news", "News", (DATA.news || []).length], ...(hasTeam ? [["people", "People", DATA.team.length]] : []), ["log", "Log", (DATA.log || []).length], ["saved", "Saved", nSaved]];
  const seg = `<div class="segwrap"><div class="seg" role="group" aria-label="Updates">${tabs.map(([k, l, c]) => `<button type="button" data-act="upd" data-v="${k}" aria-pressed="${state.upd === k}">${l}${c ? `<span class="n">${c}</span>` : ""}${k === "wire" ? `<i class="nd" ${WIRE.badge() && state.upd !== "wire" ? "" : "hidden"}></i>` : ""}</button>`).join("")}</div></div>`;
  let body = "";
  if (state.upd === "news") {
    const n = DATA.news || [];
    const scs = Object.keys(SCOPES).filter(k => n.some(e => e.scope === k)), cnt = k => k === "all" ? n.length : n.filter(e => e.scope === k).length;
    if (!scs.includes(state.scope)) state.scope = "all";
    const fl = n.filter(e => state.scope === "all" || e.scope === state.scope);
    const chips = scs.length ? `<div class="chips wrapchips">${["all", ...Object.keys(SCOPES)].filter(k => k === "all" || scs.includes(k)).map(k => `<button type="button" data-act="scope" data-v="${k}" aria-pressed="${state.scope === k}">${k === "all" ? "All" : SCOPES[k]}<span class="n">${cnt(k)}</span></button>`).join("")}</div>` : "";
    body = n.length ? chips + monthList(fl, 8, "newsAll", e => newsRow(e, "news")) : `<div class="card empty"><b>No news yet</b>New items appear here as they are logged.</div>`;
  } else if (state.upd === "wire") {
    body = WIRE.page();
  } else if (state.upd === "people") {
    body = monthList(DATA.team, 8, "teamAll", e => newsRow(e, "team"));
  } else if (state.upd === "log") {
    const log = DATA.log || [], secs = ["all", ...new Set(log.map(l => l.section))];
    const cnt = k => k === "all" ? log.length : log.filter(l => l.section === k).length;
    const items = log.filter(l => state.logSec === "all" || l.section === state.logSec);
    const row = e => `<li class="${isNew(e) ? "new" : ""}"><div class="nb"><div class="meta"><b>${esc(SECNAME[e.section] || e.section)}</b><span>${esc(fmtShort(e.date))}</span></div><p class="txt">${linkTerms(e.text)}</p>${e.url ? `<a class="go" href="${esc(safe(e.url))}" target="_blank" rel="noopener noreferrer">${esc(e.source || host(e.url))}${ic("ext")}</a>` : ""}</div></li>`;
    body = `<div class="chips wrapchips">${secs.map(k => `<button type="button" data-act="logsec" data-v="${k}" aria-pressed="${state.logSec === k}">${k === "all" ? "All" : esc(SECNAME[k] || k)}<span class="n">${cnt(k)}</span></button>`).join("")}</div>` + monthList(items, 14, "logAll", row);
  } else {
    body = savedList();
  }
  return shell(band("Updates", "Headlines, news, people and the log."), seg + `<div id="ulist">${body}</div>`);
}
function savedList() {
  const news = (DATA.news || []).filter(e => saved.has(newsKey(e))), team = (DATA.team || []).filter(e => saved.has(teamKey(e))), terms = G.filter(g => saved.has(termKey(g.term)));
  if (!news.length && !team.length && !terms.length) return `<div class="card empty"><b>Nothing saved yet</b>Tap the star on news, people or glossary terms to keep them here.</div>`;
  const sec = (t, inner) => `<div class="gl"><h2>${t}</h2><div class="card">${inner}</div></div>`;
  return (news.length ? `<h2 class="sr">News</h2><div class="card"><ul class="nl">${news.map(e => newsRow(e, "news")).join("")}</ul></div>` : "") +
    (team.length ? sec("People", `<ul class="nl">${team.map(e => newsRow(e, "team")).join("")}</ul>`) : "") +
    (terms.length ? sec("Terms", terms.map(glEntry).join("")) : "");
}

/* ---------- Search ---------- */
function searchPage() {
  return `<div class="page-in"><header class="band"><div class="wrap"><h1>Search</h1><div class="searchbox">${ic("search")}<input id="q" type="search" inputmode="search" enterkeyhint="search" placeholder="Search everything" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(state.q)}" aria-label="Search everything"><button type="button" class="iconbtn clear" data-act="clearq" aria-label="Clear" ${state.q ? "" : "hidden"}>${ic("x")}</button></div></div></header>
    <div class="wrap res" id="results">${resultsHtml()}</div></div>`;
}
function resultsHtml() {
  const q = state.q.trim();
  if (!q) return `<div class="hints"><h2>Try</h2><div class="chips">${["fuel", "delays", "737", "Accra", "V-Pass", "wet lease", "NCAA", "Asaba"].map(h => `<button type="button" data-act="hint" data-v="${esc(h)}">${esc(h)}</button>`).join("")}</div>
    <p class="sub" style="margin-top:14px">Searches news, people, the log, fleet, routes, dials and all ${G.length} glossary terms.</p></div>`;
  const words = q.toLowerCase().split(/\s+/).filter(Boolean), {groups, answers} = runSearch(q);
  if (!groups.length && !answers.length) return `<div class="empty"><b>No matches for "${esc(q)}"</b>Check the spelling or try a shorter word.</div>`;
  const ans = answers.map(a => `<section class="answer"><h2>${esc(a.q)}</h2><p>${esc(a.a)}</p></section>`).join("");
  const grp = groups.map(g => {
    const cap = 6, all = state.more["s" + g.type], shown = all ? g.items : g.items.slice(0, cap);
    const li = shown.map(i => {
      const inner = `<b>${hl(i.title, words)}</b><span>${hl(i.type === "Glossary" ? i.text.slice(0, 150) + (i.text.length > 150 ? "..." : "") : i.text, words)}</span>${i.date ? `<small>${esc(fmt(i.date))}</small>` : ""}`;
      if (i.term) return `<li><button type="button" class="hit" data-act="term" data-term="${esc(i.term)}">${inner}</button></li>`;
      if (i.href) return `<li><a class="hit" href="${i.href}">${inner}</a></li>`;
      if (i.url) return `<li><a class="hit" href="${esc(safe(i.url))}" target="_blank" rel="noopener noreferrer">${inner}</a></li>`;
      return `<li><a class="hit" href="#updates">${inner}</a></li>`;
    }).join("");
    return `<h2>${esc(g.type)}<small>${g.items.length}</small></h2><div class="card"><ul>${li}</ul>${g.items.length > cap ? `<div class="showmore"><button type="button" data-act="smore" data-k="s${esc(g.type)}">${all ? "Show fewer" : `Show all ${g.items.length}`}</button></div>` : ""}</div>`;
  }).join("");
  return ans + grp;
}

/* ---------- Reference ---------- */
function glEntry(g) {
  return `<div class="entry" id="g-${esc(g.term.replace(/\W+/g, "-").toLowerCase())}"><div class="eb"><dl style="margin:0"><dt>${esc(g.term)}</dt><dd>${xref(esc(g.definition))}</dd></dl></div>${star(termKey(g.term))}</div>`;
}
function glossaryBody() {
  const words = state.gq.toLowerCase().split(/\s+/).filter(Boolean);
  const hit = g => words.every(w => (g.term + " " + g.definition).toLowerCase().includes(w));
  const matched = G.filter(hit), cnt = k => matched.filter(g => k === "all" || g.group === k).length;
  const show = matched.filter(g => state.gg === "all" || g.group === state.gg);
  const grp = (k, title) => { const a = show.filter(g => g.group === k); return a.length ? `<h2>${title}<small>${a.length}</small></h2><div class="card">${a.map(glEntry).join("")}</div>` : ""; };
  const chips = [["all", "All"], ["industry", "Industry"], ["valuejet", "ValueJet"]].map(([k, l]) => `<button type="button" data-act="gg" data-v="${k}" aria-pressed="${state.gg === k}">${l}<span class="n">${cnt(k)}</span></button>`).join("");
  return {chips, list: show.length ? grp("industry", "Industry terms") + grp("valuejet", "ValueJet terms") : `<div class="empty"><b>No terms match "${esc(state.gq)}"</b>Try a shorter word.</div>`};
}

/* ---------- Crash Course, lazy loaded ----------
   Content: data/course.js (window.DROVJ_COURSE), loaded only when the tab opens.
   Structure is the monthly refresh contract: {updated, title, subtitle, intro, parts}. */
let courseCache = null, courseAlias = null, lastTermBtn = null;
const courseRead = () => new Set(store.get("drovj-course-read", []));
const courseBookmarks = () => new Set(store.get("drovj-course-bookmarks", []));
const courseFont = () => ["s", "m", "l"].includes(store.get("drovj-course-font", "m")) ? store.get("drovj-course-font", "m") : "m";
const cWords = s => s.paras.join(" ").replace(/[#*|]/g, " ").split(/\s+/).filter(Boolean).length;
const cMins = s => Math.max(1, Math.round(cWords(s) / 200));
const cTitle = s => s.title.replace(/^\d+\.\d+\s+/, "");
const cNum = s => (s.title.match(/^\d+\.\d+/) || [""])[0];
function courseAll(C) {
  if (courseCache && courseCache.src === C) return courseCache.all;
  const all = [];
  C.parts.forEach((p, pi) => p.sections.forEach(s => all.push({...s, part: p, partIdx: pi, idx: all.length, words: cWords(s), mins: cMins(s)})));
  courseCache = {src: C, all};
  return all;
}
/* Glossary matching for the course: longest alias first, case-insensitive,
   acronyms exact case, first mention per section, never inside links or headings. */
function buildCourseAlias() {
  const map = new Map();
  const add = (a, t) => { a = String(a || "").trim(); if (a.length >= 3 && a.toLowerCase() !== "valuejet" && !map.has(a.toLowerCase())) map.set(a.toLowerCase(), {alias: a, term: t}); };
  G.forEach(g => {
    add(g.term, g.term);
    add(g.term.replace(/\s*\(.*\)\s*$/, ""), g.term);
    const p = g.term.match(/\(([^)]+)\)/); if (p) add(p[1], g.term);
    g.term.replace(/\s*\(.*\)\s*$/, "").split(/,\s*|\s+and\s+/).forEach(x => add(x, g.term));
  });
  [["ancillary", "Ancillary revenue"], ["ancillaries", "Ancillary revenue"],
   ["air operator certificate", "AOC (Air Operator Certificate)"],
   ["on-time performance", "OTP (on-time performance)"],
   ["minimum equipment list", "MEL (minimum equipment list)"],
   ["fare bundle", "Fare bundles (ValueLite)"], ["ValueLite", "Fare bundles (ValueLite)"],
   ["ACMI", "Wet lease (ACMI)"], ["BASA", "Bilateral (BASA)"],
   ["ASK", "ASK and RPK"], ["RPK", "ASK and RPK"], ["RASK", "RASK and CASK"], ["CASK", "RASK and CASK"],
   ["CRJ900", "CRJ900 and CRJ1000"], ["CRJ1000", "CRJ900 and CRJ1000"],
   ["Cally Air", "Cally Air operation"], ["Hahn Air", "Hahn Air interline"]]
    .forEach(([a, t]) => { if (gMap.has(t)) add(a, t); });
  const keys = [...map.values()].sort((a, b) => b.alias.length - a.alias.length)
    .map(x => x.alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return {map, re: new RegExp("(^|[^A-Za-z0-9-])(" + keys.join("|") + ")(e?s)?(?![A-Za-z0-9-])", "gi")};
}
function linkCourseTerms(escaped, used) {
  if (!courseAlias) courseAlias = buildCourseAlias();
  const {map, re} = courseAlias;
  re.lastIndex = 0;
  return escaped.replace(re, (m, pre, core, plural) => {
    const hit = map.get(core.toLowerCase());
    if (!hit) return m;
    const a = hit.alias;
    if (a.length <= 6 && a === a.toUpperCase() && /[A-Z]/.test(a) && core !== a) return m; /* acronyms exact case */
    if (plural && /s$/i.test(a)) return m;
    if (used.has(hit.term)) return m;
    used.add(hit.term);
    return `${pre}<button type="button" class="term cterm" data-act="term" data-term="${esc(hit.term)}" aria-haspopup="dialog">${core}${plural || ""}</button>`;
  });
}
function mdInline(s, used) {
  const parts = String(s).split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|\[[^\]]+\]\(https?:[^)]+\))/g);
  return parts.map(p => {
    if (!p) return "";
    const link = p.match(/^\[([^\]]+)\]\((https?:[^)]+)\)$/);
    if (link) return `<a href="${esc(safe(link[2]))}" target="_blank" rel="noopener noreferrer">${esc(link[1])}${ic("ext")}</a>`;
    if (p.startsWith("**") && p.endsWith("**")) return `<b>${used ? linkCourseTerms(esc(p.slice(2, -2)), used) : esc(p.slice(2, -2))}</b>`;
    if (p.startsWith("*") && p.endsWith("*") && p.length > 2) return `<i>${used ? linkCourseTerms(esc(p.slice(1, -1)), used) : esc(p.slice(1, -1))}</i>`;
    return used ? linkCourseTerms(esc(p), used) : esc(p);
  }).join("");
}
function mdBlock(p, used) {
  const lines = p.split("\n").filter(l => l.trim());
  if (p.startsWith("## ")) return `<h3 class="courseh">${mdInline(p.slice(3))}</h3>`;
  if (lines.length > 1 && lines.every(l => l.trim().startsWith("|"))) {
    const rows = lines.filter(l => !/^\|[\s:|-]+\|$/.test(l.trim())).map(l => l.trim().replace(/^\||\|$/g, "").split("|").map(c => c.trim()));
    return `<div class="ctable"><table>${rows.map((r, i) => `<tr>${r.map(c => i === 0 ? `<th>${mdInline(c, used)}</th>` : `<td>${mdInline(c, used)}</td>`).join("")}</tr>`).join("")}</table></div>`;
  }
  if (lines.every(l => /^\s*[-*] /.test(l))) return `<ul class="clist">${lines.map(l => `<li>${mdInline(l.replace(/^\s*[-*] /, ""), used)}</li>`).join("")}</ul>`;
  if (lines.every(l => /^\s*\d+\. /.test(l))) return `<ol class="clist cnum">${lines.map(l => `<li>${mdInline(l.replace(/^\s*\d+\. /, ""), used)}</li>`).join("")}</ol>`;
  return `<p>${mdInline(lines.join(" "), used)}</p>`;
}
const cPlain = s => s.paras.join(" ").replace(/[#*|]/g, " ").replace(/\s+/g, " ");
function cFigures(sec) {
  const text = cPlain(sec), out = [], seen = new Set();
  const re = /\b(?:NGN\s*)?\d[\d,]*(?:\.\d+)?\s*(?:percent|billion|million|trillion)(?:\s+dollars)?\b|\bNGN\s*[\d,]+\b/gi;
  let m;
  while ((m = re.exec(text)) && out.length < 3) {
    const v = m[0].replace(/\s+/g, " ").trim(), k = v.toLowerCase();
    if (!seen.has(k)) { seen.add(k); out.push(v); }
  }
  return out;
}
function cRow(s, read, marks) {
  const done = read.has(s.id), marked = marks.has(s.id);
  return `<li class="crow${done ? " done" : ""}">
    <button type="button" class="crow-main" data-act="coursesec" data-v="${esc(s.id)}">
      <span class="ctick ${done ? "done" : ""}" aria-hidden="true">${done ? ic("check") : `<span>${esc(cNum(s) || String(s.idx + 1))}</span>`}</span>
      <span class="crow-t"><span class="ctitle">${esc(cTitle(s))}</span>
      <span class="crow-m">${s.mins} min read${done ? ", read" : ""}</span></span>
      ${ic("chevron")}
    </button>
    <button type="button" class="cbm${marked ? " on" : ""}" data-act="coursebm" data-v="${esc(s.id)}" aria-pressed="${marked}" aria-label="${marked ? "Remove bookmark from" : "Bookmark"} ${esc(cTitle(s))}">${ic("star")}</button>
  </li>`;
}
function courseContents(C, all, read, marks) {
  return C.parts.map((p, pi) => {
    const secs = all.filter(s => s.partIdx === pi);
    const done = secs.filter(s => read.has(s.id)).length;
    const mins = secs.reduce((a, s) => a + s.mins, 0);
    const pct = secs.length ? Math.round(done / secs.length * 100) : 0;
    const label = p.title.split(":")[0], name = p.title.includes(":") ? p.title.split(":").slice(1).join(":").trim() : p.title;
    return `<section class="cpart card">
      <header class="cpart-h">
        <span class="cpart-n" aria-hidden="true">${pi + 1}</span>
        <div class="cpart-t"><p class="ckick">${esc(label)}</p><h3>${esc(name)}</h3>
        <p class="cpart-m">${secs.length} sections, about ${mins} min${done ? `, ${done} read` : ""}</p></div>
        <span class="cpart-p num">${pct}%</span>
      </header>
      <div class="cprog slim" role="img" aria-label="${done} of ${secs.length} sections read in ${esc(name)}"><i style="width:${pct}%"></i></div>
      <ul class="ctoc">${secs.map(s => cRow(s, read, marks)).join("")}</ul>
    </section>`;
  }).join("");
}
function courseSearchResults(C, all, read, marks, q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = all.filter(s => words.every(w => (s.title + " " + cPlain(s)).toLowerCase().includes(w)));
  if (!hits.length) return `<div class="card empty"><b>No matches in the course</b>Try a shorter word, for example fuel, lease or delays.</div>`;
  const hl = t => {
    let out = esc(t);
    words.forEach(w => { out = out.replace(new RegExp("(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"), "<mark>$1</mark>"); });
    return out;
  };
  return `<p class="cres-n">${hits.length} ${hits.length === 1 ? "section" : "sections"} match</p>` + hits.map(s => {
    const text = cPlain(s), at = Math.max(0, text.toLowerCase().indexOf(words[0]));
    const snip = (at > 70 ? "..." : "") + text.slice(Math.max(0, at - 70), at + 150).trim() + "...";
    return `<article class="card cres">
      <p class="ckick">${esc(s.part.title.split(":")[0])}${cNum(s) ? `, section ${esc(cNum(s))}` : ""}, ${s.mins} min</p>
      <button type="button" class="cres-t" data-act="coursesec" data-v="${esc(s.id)}">${hl(cTitle(s))}</button>
      <p class="cres-s">${hl(snip)}</p>
    </article>`;
  }).join("");
}
function courseHome(C, all, read, marks) {
  const done = all.filter(s => read.has(s.id)).length;
  const totalMins = all.reduce((a, s) => a + s.mins, 0);
  const pct = all.length ? Math.round(done / all.length * 100) : 0;
  const lastId = store.get("drovj-course-last", null);
  const last = all.find(s => s.id === lastId);
  const nextUnread = all.find(s => !read.has(s.id));
  const cont = last && !read.has(last.id) ? last : (nextUnread || last || all[0]);
  const circ = 2 * Math.PI * 30;
  const five = (C.intro.find(p => /^\s*1\.\s/.test(p)) || "").split("\n").filter(l => /^\s*\d+\.\s/.test(l)).map(l => l.replace(/^\s*\d+\.\s*/, ""));
  const about = C.intro.find(p => !p.startsWith("##") && !/^\s*1\.\s/.test(p)) || "";
  const marked = all.filter(s => marks.has(s.id));
  return `<div class="course-home">
    <section class="chero">
      <div class="chero-in">
        <h2>${esc(C.title)}</h2>
        <p class="chero-sub">${esc(C.subtitle)}</p>
        <div class="chero-meta">
          <span>${all.length} sections</span><span>About ${totalMins} min in total</span>
          <span>Updated ${esc(fmt(C.updated))}</span>
        </div>
        <div class="chero-act">
          <button type="button" class="btn primary" data-act="coursesec" data-v="${esc(cont.id)}">${done ? "Continue reading" : "Start reading"}${ic("chevron")}</button>
          <span class="chero-next">${done === all.length ? "Course complete. Revisit any section." : `Next: ${esc(cNum(cont) ? cNum(cont) + " " : "")}${esc(cTitle(cont))}`}</span>
        </div>
      </div>
      <div class="cring" role="img" aria-label="${done} of ${all.length} sections read, ${pct} percent">
        <svg viewBox="0 0 72 72" aria-hidden="true"><circle class="cring-bg" cx="36" cy="36" r="30"/><circle class="cring-fg" cx="36" cy="36" r="30" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${(circ * (1 - pct / 100)).toFixed(1)}"/></svg>
        <span class="cring-v num">${pct}%</span><span class="cring-l">${done}/${all.length} read</span>
      </div>
      <span class="chero-plane" aria-hidden="true">${ic("plane")}</span>
    </section>
    <div class="fbox csearch">${ic("search")}<input id="cq" type="search" placeholder="Search the course" value="${esc(state.courseQ)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Search the course">
      <button type="button" class="iconbtn clear" data-act="courseclearq" aria-label="Clear course search" ${state.courseQ ? "" : "hidden"}>${ic("x")}</button></div>
    <div id="cbody">${state.courseQ.trim() ? courseSearchResults(C, all, read, marks, state.courseQ.trim()) : courseHomeBody(C, all, read, marks, marked, five, about)}
    </div>
  </div>`;
}
function courseHomeBody(C, all, read, marks, marked, five, about) {
  return `
      ${marked.length ? `<section class="cmarks"><h3 class="chead">${ic("star")} Bookmarked</h3><div class="card"><ul class="ctoc">${marked.map(s => cRow(s, read, marks)).join("")}</ul></div></section>` : ""}
      ${five.length ? `<section class="cfive card"><h3>The whole subject in five sentences</h3>
        <ol>${five.map(f => `<li>${mdInline(f, new Set())}</li>`).join("")}</ol>
</section>` : ""}
      ${courseRoute(all, read, marks)}
      ${courseContents(C, all, read, marks)}
`;
}
function courseReading(C, all, sec, read, marks) {
  const idx = sec.idx, prev = all[idx - 1], next = all[idx + 1];
  const used = new Set();
  const figs = cFigures(sec);
  const font = courseFont(), marked = marks.has(sec.id), done = read.has(sec.id);
  const partName = sec.part.title.includes(":") ? sec.part.title.split(":").slice(1).join(":").trim() : sec.part.title;
  const navCard = (s, label, cls) => s ? `<button type="button" class="cnav ${cls}" data-act="coursesec" data-v="${esc(s.id)}">
      <span class="cnav-l">${label}</span><span class="cnav-t">${esc(cNum(s) ? cNum(s) + " " : "")}${esc(cTitle(s))}</span>
      <span class="cnav-m">${s.mins} min read</span></button>` : `<span class="cnav empty"></span>`;
  return `<div class="creadbar" aria-hidden="true"><i id="creadfill"></i></div>
  <article class="course-read" data-font="${font}" data-sec="${esc(sec.id)}">
    <div class="ctool">
      <button type="button" class="cback" data-act="courseback">${ic("chevron")}Contents</button>
      <div class="ctool-r">
        <div class="cfont" role="group" aria-label="Text size">
          ${[["s", "S"], ["m", "M"], ["l", "L"]].map(([v, l]) => `<button type="button" data-act="coursefont" data-v="${v}" aria-pressed="${font === v}" aria-label="Text size ${l}">${l}</button>`).join("")}
        </div>
        <button type="button" class="cbm big${marked ? " on" : ""}" data-act="coursebm" data-v="${esc(sec.id)}" aria-pressed="${marked}" aria-label="${marked ? "Remove bookmark" : "Bookmark this section"}">${ic("star")}</button>
      </div>
    </div>
    <header class="cread-h">
      <p class="ckick">${esc(sec.part.title.split(":")[0])}, ${esc(partName)}${cNum(sec) ? `, section ${esc(cNum(sec))}` : ""}</p>
      <h2>${esc(cTitle(sec))}</h2>
      <p class="cread-m">${sec.mins} min read, section ${idx + 1} of ${all.length}${done ? ", read" : ""}</p>
      ${figs.length >= 2 ? `<div class="cfigs" aria-label="Key figures in this section">${figs.map(f => `<span>${esc(f)}</span>`).join("")}</div>` : ""}
    </header>
    <div class="cbody-text">${sec.paras.map(p => mdBlock(p, used)).join("")}</div>
    ${quizBlock(sec.id)}${courseLinksBlock(sec.id)}
    <footer class="cread-f">
      <button type="button" class="btn ${done ? "ghost" : "primary"} cmark" data-act="coursemark" data-v="${esc(sec.id)}" aria-pressed="${done}">${ic("check")}${done ? "Read" : "Mark as read"}</button>
      <nav class="cnavs" aria-label="Course sections">${navCard(prev, "Previous", "prev")}${navCard(next, "Next", "next")}</nav>
    </footer>
  </article>`;
}
/* ---------- Crash Course extras: links into the app, self-check quizzes, a short route ---------- */
const COURSE_LINKS = {
  "1.1": [["Industry context", "#dial-5"]], "1.2": [["Jet A1 price", "#dial-1"]], "1.6": [["Fleet and routes", "#dial-3"]],
  "1.8": [["Jet A1 price", "#dial-1"], ["Industry context", "#dial-5"]], "1.9": [["Industry context", "#dial-5"]],
  "2.1": [["Competitors", "#dial-4"]], "2.2": [["Competitors", "#dial-4"]], "2.3": [["Competitors", "#dial-4"]], "2.4": [["Competitors", "#dial-4"]],
  "2.6": [["Jet A1 price", "#dial-1"]], "2.9": [["Routes", "#routes"]],
  "3.4": [["Fleet and routes", "#dial-3"], ["Live aircraft", "#live"]], "3.5": [["Routes", "#routes"]], "3.6": [["Live aircraft", "#live"]],
  "3.7": [["Competitors", "#dial-4"], ["Delays", "#dial-2"]], "3.9": [["Awaiting verification", "#today"]],
  "4.1": [["Jet A1 price", "#dial-1"]], "4.2": [["Fleet and routes", "#dial-3"]], "4.4": [["Routes", "#routes"]],
  "4.7": [["Delays", "#dial-2"], ["Live flights", "#live"]]
};
const COURSE_PATH = ["1.2", "1.3", "2.6", "3.1", "3.4", "4.8"];
function loadScriptOnce(src, flag, done) {
  const q = (window[flag + "Cbs"] ||= []);
  done && q.push(done);
  if (window[flag + "Loading"]) return;
  window[flag + "Loading"] = true;
  const s = document.createElement("script");
  s.src = src + "?v=" + Date.now();
  const fin = ok => { window[flag + "Loading"] = false; const cbs = q.splice(0); cbs.forEach(f => f(ok)); };
  s.onload = () => fin(true); s.onerror = () => fin(false);
  document.head.appendChild(s);
}
const quizStore = () => store.get("drovj-course-quiz", {});
function quizBlock(id) {
  const Q = window.DROVJ_QUIZ && window.DROVJ_QUIZ[id];
  if (!Q || !Q.length) return "";
  const ans = quizStore()[id] || [], answered = Q.filter((q, i) => ans[i] != null).length, got = Q.filter((q, i) => ans[i] === q.a).length;
  return `<section class="cquiz" data-id="${esc(id)}" aria-label="Check yourself">
    <header><h3>Check yourself</h3><span class="cq-s">${answered === Q.length ? `${got} of ${Q.length} right` : `${Q.length} questions`}</span></header>
    ${Q.map((q, i) => { const sel = ans[i], done = sel != null;
      return `<div class="cqq"><p class="cqt">${esc(q.q)}</p><div class="cqo" role="group" aria-label="Answers">${q.o.map((o, j) =>
        `<button type="button" class="cqopt${done ? (j === q.a ? " right" : j === sel ? " wrong" : "") : ""}" data-act="quizans" data-id="${esc(id)}" data-q="${i}" data-v="${j}" ${done ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>
        ${done ? `<p class="cqw ${sel === q.a ? "ok" : "no"}"><b>${sel === q.a ? "Right." : "Not quite."}</b> ${esc(q.why)}</p>` : ""}</div>`; }).join("")}
    ${answered ? `<button type="button" class="txt cqreset" data-act="quizreset" data-id="${esc(id)}">Try again</button>` : ""}</section>`;
}
function courseLinksBlock(id) {
  const l = COURSE_LINKS[id];
  return l ? `<aside class="clinks" aria-label="In the app today"><h3>In the app today</h3><div class="chips wrapchips">${l.map(([t, h]) => `<a href="${h}">${esc(t)}${ic("chevron")}</a>`).join("")}</div></aside>` : "";
}
function courseRoute(all, read, marks) {
  const secs = COURSE_PATH.map(id => all.find(s => s.id === id)).filter(Boolean);
  if (secs.length < 3) return "";
  const mins = secs.reduce((a, s) => a + s.mins, 0), left = secs.filter(s => !read.has(s.id)).length;
  return `<section class="croute card"><header><h3>If you have ${mins} minutes</h3><p>${left ? `${secs.length} sections that carry the whole argument.` : "You have read all of these."}</p></header><ul class="ctoc">${secs.map(s => cRow(s, read, marks)).join("")}</ul></section>`;
}
/* the card on Today */
function learnBody() {
  const C = window.DROVJ_COURSE, read = courseRead();
  if (!C) return `<button type="button" class="lrn" data-act="learnnext" data-v=""><span class="lring"><b>${read.size || ""}</b></span><span class="tx"><b>Aviation Crash Course</b><span>${read.size ? `${read.size} sections read. Pick up where you left off.` : "How the industry works, from global economics to ValueJet."}</span></span><span class="go">${ic("chevron")}</span></button>`;
  const all = courseAll(C), done = all.filter(s => read.has(s.id)).length, pct = Math.round(done / all.length * 100);
  const last = all.find(s => s.id === store.get("drovj-course-last", null)), next = (last && !read.has(last.id)) ? last : (all.find(s => !read.has(s.id)) || null);
  const circ = 2 * Math.PI * 15;
  const ring = `<span class="lring" role="img" aria-label="${done} of ${all.length} sections read"><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="bg" cx="18" cy="18" r="15"/><circle class="fg" cx="18" cy="18" r="15" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${(circ * (1 - pct / 100)).toFixed(1)}"/></svg><b class="num">${pct}%</b></span>`;
  return `<button type="button" class="lrn" data-act="learnnext" data-v="${next ? esc(next.id) : ""}">${ring}<span class="tx"><b>${next ? `${esc(cNum(next) ? cNum(next) + " " : "")}${esc(cTitle(next))}` : "Course complete"}</b><span>${next ? `${done ? `${done} of ${all.length} read` : "Start here"}, ${next.mins} min` : "Revisit any section from Reference."}</span></span><span class="go">${ic("chevron")}</span></button>`;
}
function paintLearn() { const el = $("#lrnbody"); if (el) el.innerHTML = learnBody(); }
function warmCourse() {
  if (window.DROVJ_COURSE || window.courseLoading) return;
  const go = () => loadScriptOnce("data/course.js", "course", ok => { if (ok) paintLearn(); });
  "requestIdleCallback" in window ? requestIdleCallback(go, {timeout: 4000}) : setTimeout(go, 1500);
}

function courseBody() {
  const C = window.DROVJ_COURSE;
  if (!C) {
    loadScriptOnce("data/course.js", "course", ok => {
      if (ok) { if (state.ref === "course" && route.page === "reference") render(true); }
      else { const el = $(".course-loading"); if (el) el.innerHTML = "<b>Could not load the course</b>Check your connection and reopen this tab."; }
    });
    return `<div class="card empty course-loading"><b>Aviation Crash Course</b>Loading the course.</div>`;
  }
  const all = courseAll(C), read = courseRead(), marks = courseBookmarks();
  if (state.courseSec && !window.DROVJ_QUIZ) loadScriptOnce("data/quiz.js", "quiz", ok => { if (ok && state.courseSec && state.ref === "course") { const sec = $(".course-read"); if (sec && !$(".cquiz")) sec.querySelector(".cbody-text").insertAdjacentHTML("afterend", quizBlock(state.courseSec)); } });
  if (state.courseSec) {
    const sec = all.find(s => s.id === state.courseSec);
    if (sec) return courseReading(C, all, sec, read, marks);
    state.courseSec = null;
  }
  return courseHome(C, all, read, marks);
}
function openCourseSection(id) {
  state.courseSec = id;
  store.set("drovj-course-last", id);
  render(false);
  const C = window.DROVJ_COURSE, sec = C && courseAll(C).find(s => s.id === id);
  if (sec) document.title = `${cTitle(sec)}, Crash Course, DROVJ`;
  const q = state.courseHl;
  requestAnimationFrame(() => {
    if (q) {
      const art = $(".course-read");
      if (art) {
        const walker = document.createTreeWalker(art, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          const at = node.nodeValue.toLowerCase().indexOf(q.toLowerCase());
          if (at >= 0 && node.parentElement.closest(".cbody-text")) {
            const range = document.createRange();
            range.setStart(node, at); range.setEnd(node, at + q.length);
            const mark = document.createElement("mark");
            mark.className = "cflash";
            try { range.surroundContents(mark); mark.scrollIntoView({block: "center"}); } catch {}
            break;
          }
        }
      }
      state.courseHl = "";
    } else {
      const pos = store.get("drovj-course-pos", {})[id];
      if (pos > 0.02 && pos < 0.98) {
        const max = document.documentElement.scrollHeight - innerHeight;
        window.scrollTo({top: Math.round(max * pos), behavior: "instant"});
      } else window.scrollTo({top: 0, behavior: "instant"});
    }
    updateCourseProgress();
  });
}
let courseScrollTick = false;
function updateCourseProgress() {
  courseScrollTick = false;
  const art = $(".course-read"), fill = $("#creadfill");
  if (!art || !fill) return;
  const r = art.getBoundingClientRect();
  const total = Math.max(1, r.height - innerHeight * 0.7);
  const pct = Math.min(1, Math.max(0, -r.top / total));
  fill.style.width = (pct * 100).toFixed(1) + "%";
  const id = art.dataset.sec;
  if (pct > 0.02) {
    const pos = store.get("drovj-course-pos", {});
    pos[id] = Math.round(pct * 100) / 100;
    store.set("drovj-course-pos", pos);
  }
  if (pct >= 0.88) {
    const read = courseRead();
    if (!read.has(id)) {
      read.add(id);
      store.set("drovj-course-read", [...read]);
      const btn = $(".cmark");
      if (btn) { btn.className = "btn ghost cmark"; btn.setAttribute("aria-pressed", "true"); btn.innerHTML = `${ic("check")}Read`; }
    }
  }
}
window.addEventListener("scroll", () => {
  if (!courseScrollTick && $(".course-read")) { courseScrollTick = true; requestAnimationFrame(updateCourseProgress); }
}, {passive: true});


function referencePage() {
  const seg = `<div class="segwrap"><div class="seg" role="group" aria-label="Reference"><button type="button" data-act="ref" data-v="glossary" aria-pressed="${state.ref === "glossary"}">Glossary</button><button type="button" data-act="ref" data-v="course" aria-pressed="${state.ref === "course"}">Crash Course</button><button type="button" data-act="ref" data-v="about" aria-pressed="${state.ref === "about"}">About</button></div></div>`;
  let body;
  if (state.ref === "glossary") {
    const g = glossaryBody();
    body = `<div class="fbox">${ic("search")}<input id="gq" type="search" placeholder="Filter ${G.length} terms" value="${esc(state.gq)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Filter glossary"></div>
      <div class="chips" id="gchips">${g.chips}</div><div class="gl" id="glist">${g.list}</div>`;
  } else if (state.ref === "course") {
    body = courseBody();
    if (state.courseSec && window.DROVJ_COURSE) return `<div class="page-in course-page"><div class="wrap">${body}</div></div>`;
  }
  else body = aboutBody();
  return shell(band("Reference", state.ref === "glossary" ? "Industry and ValueJet terms." : state.ref === "course" ? "Aviation Crash Course, refreshed monthly." : "How to read it, sources and installing."), seg + body);
}
const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
function aboutBody() {
  const srcs = new Map(), add = s => { if (s && s.url && !srcs.has(s.name)) srcs.set(s.name, s.url); };
  add(D.fuel.source); add(D.delays.source); add(D.fleet.source); add(D.competitors.vpass.source);
  (DATA.news || []).forEach(e => { if (e.url && !srcs.has(e.source)) srcs.set(e.source, e.url); });
  const install = standalone() ? "" : `<section class="card"><h2>Install on iPhone</h2><ol class="steps">
      <li><span>Open this page in <b>Safari</b>.</span></li>
      <li><span>Tap the Share button ${ic("share")} in the toolbar.</span></li>
      <li><span>Choose <b>Add to Home Screen</b> ${ic("plus")}.</span></li>
      <li><span>Tap <b>Add</b>. DROVJ opens full screen like an app and works offline.</span></li></ol></section>`;
  const n = (DATA.news || []).length;
  return `<div class="about">
    <section class="card"><h2>How to read it</h2><ul class="keys">
      <li><span class="chip ok">${ic("check")}Solid</span><span>Real today: flying, operating or published.</span></li>
      <li><span class="chip dash">${ic("clock")}Dashed</span><span>Announced or not confirmed yet. Not operating yet.</span></li>
      <li><span class="age old">3 months old</span><span>Readings older than 45 days are flagged. Every number shows its age.</span></li>
      <li><span class="chip acc">${ic("star")}Saved</span><span>Stars keep news, people and terms in Updates, on this device.</span></li></ul></section>
    <section class="card"><h2>Appearance</h2><p>Match the phone, or choose a theme.</p><div class="seg themeseg" role="group" aria-label="Appearance">${[["auto", "Auto"], ["light", "Light"], ["dark", "Dark"]].map(([k, l]) => `<button type="button" data-act="theme" data-v="${k}" aria-pressed="${themePref() === k}">${l}</button>`).join("")}</div></section>
    <section class="card"><h2>Data</h2><dl class="kv"><dt>Updated</dt><dd>${esc(fmt(DATA.meta.updated))}</dd><dt>Coverage</dt><dd>${esc(DATA.meta.baseline || "")}</dd><dt>News items</dt><dd>${n}</dd>
      <dt>Checked</dt><dd id="chk">${state.checked ? esc(state.checked) : "On open"}</dd></dl>
      <div class="actions" style="margin-top:14px"><button type="button" class="btn ghost" data-act="refresh">${ic("refresh")}Check for updates</button></div></section>
    <section class="card"><h2>Sources</h2><p style="margin-bottom:12px">Public sources only. Links open in a new tab.</p><div class="srcs">${[...srcs].map(([n, u]) => `<a href="${esc(safe(u))}" target="_blank" rel="noopener noreferrer">${esc(n)}${ic("ext")}</a>`).join("")}</div></section>
    ${install}
    <section class="card"><h2>DROVJ</h2><p>Daily Read on ValueJet. A briefing tool, built from public sources. Not affiliated with ValueJet.</p><p class="sub">Version ${esc(String(DATA.meta.schema || 2))}.0</p></section></div>`;
}

/* ---------- Sheet, toast ---------- */
const sheet = $("#sheet");
function openSheet({title, sub, body, foot}) {
  sheet.innerHTML = `<div class="grab"></div><div class="sh"><div style="flex:1;min-width:0"><h2>${esc(title)}</h2>${sub || ""}</div><button type="button" class="iconbtn" data-act="close" aria-label="Close">${ic("x")}</button></div><div class="sb">${body}</div><div class="sf">${foot || ""}</div>`;
  if (!sheet.open) sheet.showModal ? sheet.showModal() : sheet.setAttribute("open", "");
  $(".sb", sheet).scrollTop = 0;
}
const closeSheet = () => { if (sheet.open) sheet.close ? sheet.close() : sheet.removeAttribute("open"); };
function openTerm(key) {
  const g = gMap.get(key); if (!g) return;
  const onRef = route.page === "reference" && state.ref === "glossary";
  const inCourse = route.page === "reference" && state.ref === "course";
  openSheet({title: g.term, sub: `<span class="chip ${g.group === "valuejet" ? "acc" : ""}" style="margin-top:6px">${g.group === "valuejet" ? "ValueJet term" : "Industry term"}</span>`, body: `<p>${xref(esc(g.definition))}</p>`,
    foot: `<button type="button" class="btn ghost" data-act="star" data-key="${esc(termKey(g.term))}" aria-pressed="${saved.has(termKey(g.term))}" data-label="1">${ic("star")}<span>${saved.has(termKey(g.term)) ? "Saved" : "Save"}</span></button>
      ${inCourse ? `<button type="button" class="btn primary" data-act="close">Back to reading</button>` : onRef ? "" : `<button type="button" class="btn ghost" data-act="toglossary" data-term="${esc(g.term)}">Open in glossary</button>`}`});
}
sheet.addEventListener("close", () => { if (lastTermBtn && document.contains(lastTermBtn)) { lastTermBtn.focus({preventScroll: true}); lastTermBtn = null; } });
function openBrief() {
  const items = briefItems(), d = todayKey();
  openSheet({title: "Brief me", sub: `<p class="sub">${esc(WDL[dd(d).getUTCDay()])} ${esc(fmt(d))}. Ready answers from today's data.</p>`,
    body: items.map(i => `<div class="qa"><h3>${esc(i.q)}</h3><p>${esc(i.a)}</p></div>`).join(""),
    foot: `<button type="button" class="btn primary" data-act="copybrief">${ic("copy")}Copy all</button><button type="button" class="btn ghost" data-act="close">Close</button>`});
}
let toastT;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2200);
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {}
  try { const ta = document.createElement("textarea"); ta.value = text; ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select(); const ok = document.execCommand("copy"); ta.remove(); return ok; } catch { return false; }
}

/* ---------- Router ---------- */
let route = {page: "today"};
function parseRoute() {
  const h = decodeURIComponent((location.hash || "").replace(/^#/, ""));
  if (/^dial-[1-5]$/.test(h)) return {page: "dials", anchor: h};
  if (h === "fleet" || h === "routes") { state.sub = h; return {page: "dials", anchor: "dial-3"}; }
  if (h === "dials") return {page: "dials"};
  if (["news", "wire", "people", "log", "saved"].includes(h)) { state.upd = h; return {page: "updates"}; }
  if (h === "updates") return {page: "updates"};
  if (h === "search") return {page: "search"};
  if (h === "live") return {page: "live"};
  if (h === "glossary" || h === "about" || h === "course") { state.ref = h; return {page: "reference"}; }
  if (h === "reference") return {page: "reference"};
  return {page: "today"};
}
const NAV = [["today", "Today", "pulse"], ["live", "Live", "live"], ["dials", "Dials", "gauge"], ["updates", "Updates", "news"], ["reference", "Reference", "book"]];
function livePage() {
  return `<div class="page-in"><header class="band today livehead"><div class="wrap">${shareBtn}${LIVE ? LIVE.stamp() : ""}<h1>Live</h1></div></header><div class="wrap">${LIVE ? LIVE.page() : ""}</div></div>`;
}
const PAGES = {today, live: livePage, dials: dialsPage, updates: updatesPage, search: searchPage, reference: referencePage};
function paintNav() {
  const dot = newItems().length > 0;
  $$("[data-nav]").forEach(a => {
    if (a.dataset.nav === route.page) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    const d = $(".dot", a); if (d) d.hidden = !(a.dataset.nav === "updates" && dot);
  });
}
function paintRail() {
  const el = $("#railstatus"); if (!el) return;
  const un = since(DATA.meta.updated);
  el.innerHTML = `<div class="row"><span>Data ${un <= 0 ? "updated today" : un === 1 ? "updated yesterday" : `updated ${un} days ago`}</span></div>
    <div class="row"><span class="${state.offline ? "off" : "on"}">${state.offline ? "Offline" : "Online"}</span><button type="button" data-act="refresh">${ic("refresh")}Refresh</button></div>`;
}
const TITLES = {today: "Today", live: "Live", dials: "Dials", updates: "Updates", search: "Search", reference: "Reference"};
let lastPage = null;
const scrollMem = {};
function render(keep) {
  const prevRoute = route && route.page;
  if (prevRoute && lastPage) scrollMem[lastPage] = window.scrollY;
  route = parseRoute();
  const y = window.scrollY;
  view.innerHTML = PAGES[route.page]();
  document.body.dataset.page = route.page;
  document.title = route.page === "today" ? "DROVJ, Daily Read on ValueJet" : `${TITLES[route.page]}, DROVJ`;
  paintNav(); paintRail(); reveal(); segCues(true); const fp=$("#floatpage"); if(fp) fp.textContent=TITLES[route.page];
  if (route.anchor) { const el = document.getElementById(route.anchor); el && requestAnimationFrame(() => el.scrollIntoView({block: "start"})); }
  else if (keep && lastPage === route.page) window.scrollTo(0, y);
  else if (!keep && lastPage && lastPage !== route.page && scrollMem[route.page] > 0 && route.page !== "search") window.scrollTo({top: scrollMem[route.page], behavior: "instant"});
  else window.scrollTo({top: 0, behavior: "instant"});
  if (!keep && lastPage !== route.page) view.focus({preventScroll: true});
  lastPage = route.page;
  updateFloat(); updateCourseProgress();
  if (route.page === "today") warmCourse();
  if (LIVE) { if (route.page === "live" || route.page === "today") LIVE.enter(route.page); else LIVE.leave(); }
  if (WIRE) { if (route.page === "updates" && state.upd === "wire") WIRE.enter("wire"); else { WIRE.leave(); if (route.page === "today" || route.page === "updates") WIRE.enter(route.page); } }
  if (route.page === "search") { const q = $("#q"); if (q) q.focus({preventScroll:true}); }
}
function nav(name) {
  if (("#" + name) === location.hash || (!location.hash && name === "today")) { window.scrollTo({top: 0, behavior: "smooth"}); return; }
  location.replace("#" + name);
}
window.addEventListener("hashchange", () => render(false));
document.addEventListener("click", e => {
  const a = e.target.closest('a[href="#search"]');
  if (!a) return;
  if (route.page === "search") { const q = $("#q"); if (q) q.focus({preventScroll:true}); return; }
  /* render synchronously inside the tap so iOS raises the keyboard at once */
  e.preventDefault();
  history.replaceState(null, "", "#search");
  render(false);
  const q = $("#q"); if (q) q.focus({preventScroll:true});
});

/* bars grow once as they scroll into view */
let io;
function reveal() {
  const els = $$(".br");
  if (!els.length || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  document.documentElement.classList.add("js-reveal");
  io && io.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {threshold: .2});
  els.forEach(el => io.observe(el));
}
window.addEventListener("beforeprint", () => $$(".br").forEach(e => e.classList.add("in")));

/* ---------- Scrollable segmented controls: edge fades and active tab in view ---------- */
function segCue(s) {
  const l = s.scrollLeft > 2, r = s.scrollLeft + s.clientWidth < s.scrollWidth - 2;
  s.classList.toggle("fl", l); s.classList.toggle("fr", r);
}
function segCues(focusActive) {
  $$(".seg").forEach(s => {
    if (focusActive) { const a = $("[aria-pressed=true]", s); if (a && s.scrollWidth > s.clientWidth) s.scrollLeft = Math.max(0, a.offsetLeft - 24); }
    segCue(s);
  });
}
document.addEventListener("scroll", e => { if (e.target.classList && e.target.classList.contains("seg")) segCue(e.target); }, true);
window.addEventListener("resize", () => segCues(false));

/* ---------- Theme ---------- */
function themePref() { try { const t = localStorage.getItem("drovj-theme"); return t === "light" || t === "dark" ? t : "auto"; } catch (e) { return "auto"; } }
function applyTheme(v) {
  const r = document.documentElement;
  try { v === "auto" ? localStorage.removeItem("drovj-theme") : localStorage.setItem("drovj-theme", v); } catch (e) {}
  v === "auto" ? r.removeAttribute("data-theme") : r.setAttribute("data-theme", v);
}

/* ---------- Refresh ---------- */
let refreshing = false, lastCheck = Date.now();
function loadData() {
  return new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "data/data.js?v=" + Date.now();
    s.onload = () => { s.remove(); res(); };
    s.onerror = () => { s.remove(); rej(new Error("load")); };
    document.head.appendChild(s);
  });
}
async function refresh(manual) {
  if (window.DROVJ_STATIC) { manual && toast("You are up to date"); return; }
  if (refreshing) return;
  if (!navigator.onLine) { state.offline = true; paintRail(); manual && toast("Offline. Showing saved data."); return; }
  refreshing = true; $$('[data-act="refresh"]').forEach(b => b.classList.add("spin"));
  const prev = window.DROVJ_DATA, before = JSON.stringify(prev);
  try { await loadData(); } catch { window.DROVJ_DATA = prev; manual && toast("Could not check. Showing saved data."); }
  refreshing = false; lastCheck = Date.now();
  state.checked = new Intl.DateTimeFormat("en-GB", {hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos"}).format(new Date()) + " Lagos time";
  const nd = window.DROVJ_DATA;
  if (nd && JSON.stringify(nd) !== before) { DATA = nd; store.set("drovj.seen", DATA.meta.updated); bind(); render(true); toast("Updated"); }
  else { window.DROVJ_DATA = prev; $$('[data-act="refresh"]').forEach(b => b.classList.remove("spin")); manual && toast("You are up to date"); const c = $("#chk"); if (c) c.textContent = state.checked; }
}
window.addEventListener("online", () => { state.offline = false; paintRail(); render(true); refresh(false); });
window.addEventListener("offline", () => { state.offline = true; paintRail(); render(true); });
let lastDay = todayKey();
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  if (todayKey() !== lastDay) { lastDay = todayKey(); render(true); }
  if (Date.now() - lastCheck > 10 * 60 * 1000) refresh(false);
  if (LIVE) LIVE.visible();
  if (WIRE) WIRE.visible();
});
setInterval(() => refresh(false), 30 * 60 * 1000);

/* ---------- Events ---------- */
function setStar(key, on) {
  on ? saved.add(key) : saved.delete(key); persistSaved();
  $$(`[data-act="star"]`).filter(b => b.dataset.key === key).forEach(b => { b.setAttribute("aria-pressed", on); const sp = $("span", b); if (sp && b.dataset.label) sp.textContent = on ? "Saved" : "Save"; });
}
document.addEventListener("click", async e => {
  const a = e.target.closest("a[href^='#']");
  if (a && a.getAttribute("href") === "#search") return; /* search handler above already rendered and focused */
  if (a && !e.target.closest("[data-act]")) { e.preventDefault(); closeSheet(); nav(a.getAttribute("href").slice(1)); return; }
  const el = e.target.closest("[data-act]");
  if (!el) { if (e.target === sheet) closeSheet(); return; }
  const act = el.dataset.act, v = el.dataset.v;
  switch (act) {
    case "close": closeSheet(); break;
    case "term": lastTermBtn = el; openTerm(el.dataset.term); break;
    case "toglossary": { closeSheet(); state.gq = ""; state.gg = "all"; const k = el.dataset.term; state.ref = "glossary"; nav("glossary");
      setTimeout(() => { const t = document.getElementById("g-" + k.replace(/\W+/g, "-").toLowerCase()); if (t) { t.scrollIntoView({block: "center"}); t.animate([{background: "var(--accent-soft)"}, {background: "transparent"}], {duration: 1600}); } }, 60); break; }
    case "share": { const url = location.origin + location.pathname + location.hash; const data = {title: "DROVJ, Daily Read on ValueJet", text: "DROVJ, Daily Read on ValueJet", url};
      if (navigator.share) { try { await navigator.share(data); } catch (e) { if (e.name !== "AbortError") toast(await copyText(url) ? "Link copied" : "Could not share"); } }
      else toast(await copyText(url) ? "Link copied" : "Could not copy"); break; }
    case "brief": openBrief(); break;
    case "copybrief": { const d = todayKey(); const txt = `DROVJ brief, ${WDL[dd(d).getUTCDay()]} ${fmt(d)}\n\n` + briefItems().map(i => `${i.q}\n${i.a}`).join("\n\n"); toast(await copyText(txt) ? "Copied" : "Could not copy"); break; }
    case "refresh": refresh(true); break;
    case "seen": prevSeen = DATA.meta.updated; render(true); break;
    case "star": { const on = el.getAttribute("aria-pressed") !== "true"; setStar(el.dataset.key, on); if (route.page === "updates" && state.upd === "saved") render(true); else if (route.page === "updates") $$(".seg button[data-v=saved] .n").forEach(n => n.textContent = saved.size || ""); break; }
    case "more": state[el.dataset.k] = !state[el.dataset.k]; render(true); break;
    case "smore": state.more[el.dataset.k] = !state.more[el.dataset.k]; if (el.dataset.k === "oq") render(true); else $("#results").innerHTML = resultsHtml(); break;
    case "upd": state.upd = v; history.replaceState(null, "", "#updates"); render(true); segCues(true); break;
    case "readmore": { state.readOpen = !state.readOpen; const r = $(".read .rest"); if (r) r.hidden = !state.readOpen; el.textContent = state.readOpen ? "Show less" : "Read more"; el.setAttribute("aria-expanded", state.readOpen); break; }
    case "scope": state.scope = v; state.newsAll = false; render(true); break;
    case "logsec": state.logSec = v; state.logAll = false; render(true); break;
    case "coursesec": state.courseHl = state.courseQ.trim().split(/\s+/)[0] || ""; openCourseSection(v); break;
    case "courseback": state.courseSec = null; state.courseHl = ""; render(false); break;
    case "theme": applyTheme(v); $$("[data-act=theme]").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v)); break;
    case "coursefont": store.set("drovj-course-font", v); { const art = $(".course-read"); if (art) art.dataset.font = v; $$("[data-act=coursefont]").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v)); } break;
    case "coursebm": { const marks = courseBookmarks(); marks.has(v) ? marks.delete(v) : marks.add(v); store.set("drovj-course-bookmarks", [...marks]);
      $$(`[data-act="coursebm"][data-v="${v}"]`).forEach(b => { b.classList.toggle("on", marks.has(v)); b.setAttribute("aria-pressed", marks.has(v)); });
      toast(marks.has(v) ? "Bookmarked" : "Bookmark removed"); break; }
    case "quizans": { const st = quizStore(), i = +el.dataset.q; (st[el.dataset.id] ||= [])[i] = +v; store.set("drovj-course-quiz", st);
      const box = el.closest(".cquiz"); if (box) { const y = window.scrollY; box.outerHTML = quizBlock(el.dataset.id); window.scrollTo(0, y); } break; }
    case "quizreset": { const st = quizStore(); delete st[el.dataset.id]; store.set("drovj-course-quiz", st); const box = el.closest(".cquiz"); if (box) box.outerHTML = quizBlock(el.dataset.id); break; }
    case "learnnext": state.ref = "course"; state.courseSec = v || null; if (v) store.set("drovj-course-last", v); nav("course"); break;
    case "coursemark": { const read = courseRead(); read.has(v) ? read.delete(v) : read.add(v); store.set("drovj-course-read", [...read]);
      el.className = `btn ${read.has(v) ? "ghost" : "primary"} cmark`; el.setAttribute("aria-pressed", read.has(v));
      el.innerHTML = `${ic("check")}${read.has(v) ? "Read" : "Mark as read"}`; break; }
    case "courseclearq": state.courseQ = ""; { const i = $("#cq"); if (i) { i.value = ""; i.focus(); } const C = window.DROVJ_COURSE; if (C) { render(true); const i2 = $("#cq"); if (i2) i2.focus(); } } break;
    case "ref": state.ref = v; history.replaceState(null, "", v === "course" ? "#course" : "#reference"); render(false); break;
    case "gg": state.gg = v; { const g = glossaryBody(); $("#gchips").innerHTML = g.chips; $("#glist").innerHTML = g.list; } break;
    case "sub": state.sub = v; history.replaceState(null, "", "#dials"); $$("[data-act=sub]").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v)); $("#fr").innerHTML = v === "fleet" ? fleetPanel() : routesPanel(); break;
    case "hint": { state.q = v; const i = $("#q"); i.value = v; $("#results").innerHTML = resultsHtml(); $(".clear").hidden = false; i.focus(); break; }
    case "clearq": { state.q = ""; const i = $("#q"); i.value = ""; $("#results").innerHTML = resultsHtml(); el.hidden = true; i.focus(); break; }
  }
});
document.addEventListener("input", e => {
  if (e.target.id === "q") { state.q = e.target.value; state.more = {}; $("#results").innerHTML = resultsHtml(); $(".clear").hidden = !state.q; }
  else if (e.target.id === "gq") { state.gq = e.target.value; const g = glossaryBody(); $("#gchips").innerHTML = g.chips; $("#glist").innerHTML = g.list; }
  else if (e.target.id === "cq") { state.courseQ = e.target.value; const C = window.DROVJ_COURSE; const clear = $(".csearch .clear"); if (clear) clear.hidden = !state.courseQ;
    if (C) { const all = courseAll(C), read = courseRead(), marks = courseBookmarks();
      if (state.courseQ.trim()) $("#cbody").innerHTML = courseSearchResults(C, all, read, marks, state.courseQ.trim());
      else { render(true); const i2 = $("#cq"); if (i2) i2.focus(); } } }
});
document.addEventListener("keydown", e => {
  if (e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !e.metaKey && !e.ctrlKey) { e.preventDefault(); nav("search"); setTimeout(() => $("#q") && $("#q").focus(), 30); }
});

/* ---------- Floating pane and pull to refresh ---------- */
const fpane = $("#floatpane");
let fpTick = false;
function updateFloat() {
  fpTick = false; if (!fpane) return;
  const on = window.scrollY > 240;
  fpane.classList.toggle("show", on); fpane.setAttribute("aria-hidden", on ? "false" : "true");
  $$("a,button", fpane).forEach(x => x.tabIndex = on ? 0 : -1);
}
window.addEventListener("scroll", () => { if (!fpTick) { fpTick = true; requestAnimationFrame(updateFloat); } }, {passive: true});
const ft = $("#floattop"); ft && ft.addEventListener("click", () => window.scrollTo({top: 0, behavior: "smooth"}));
(() => {
  const ptr = $("#ptr"); if (!ptr) return;
  let y0 = null, dy = 0;
  const reset = () => { ptr.classList.remove("pulling"); ptr.style.opacity = ""; ptr.style.transform = ""; y0 = null; dy = 0; };
  window.addEventListener("touchstart", e => { y0 = (window.scrollY <= 0 && e.touches.length === 1 && !sheet.open && !refreshing) ? e.touches[0].clientY : null; dy = 0; }, {passive: true});
  window.addEventListener("touchmove", e => {
    if (y0 == null) return;
    dy = e.touches[0].clientY - y0;
    if (dy > 8 && window.scrollY <= 0) { const p = Math.min(dy, 120); ptr.classList.add("pulling"); ptr.style.opacity = Math.min(1, p / 60); ptr.style.transform = `translate(-50%,${p * .5}px) rotate(${p * 3}deg)`; }
    else if (dy <= 8) reset();
  }, {passive: true});
  window.addEventListener("touchend", () => { const go = y0 != null && dy > 90; reset(); if (go) refresh(true); }, {passive: true});
  window.addEventListener("touchcancel", reset, {passive: true});
})();

/* ---------- Boot ---------- */
bind();
render(false);
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && !window.DROVJ_STATIC) {
  const had = !!navigator.serviceWorker.controller;
  let reg = null, upgraded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (had) upgraded = true; });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    if (upgraded) location.reload(); else reg && reg.update().catch(() => {});
  });
  window.addEventListener("load", () => { try { navigator.serviceWorker.register("sw.js").then(r => { reg = r; }).catch(() => {}); } catch {} });
}
window.DROVJ_APP = {refresh, render, state, get data() { return DATA; }};
})();
