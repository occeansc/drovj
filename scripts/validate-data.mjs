// Checks data/data.js before it ships. Run: node scripts/validate-data.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const file = join(dirname(fileURLToPath(import.meta.url)), "..", "data", "data.js");
const ctx = { window: {} };
try { vm.runInNewContext(readFileSync(file, "utf8"), ctx, { filename: "data.js" }); }
catch (e) { console.error("data.js does not parse:", e.message); process.exit(1); }
const D = ctx.window.DROVJ_DATA;
const errs = [];
const err = m => errs.push(m);
const isDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));
const isMonth = s => typeof s === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
const isUrl = s => typeof s === "string" && /^https?:\/\/\S+$/.test(s);
const str = s => typeof s === "string" && s.trim().length > 0;
const fresh = (f, p) => { if (!f || !isDate(f.date) || !["reading", "checked"].includes(f.kind) || (f.checked !== undefined && !isDate(f.checked))) err(`${p}.fresh needs date and kind (reading or checked), checked must be a date if present`); };

if (!D) { console.error("window.DROVJ_DATA is missing"); process.exit(1); }
if (!isDate(D.meta?.updated)) err("meta.updated must be YYYY-MM-DD");
if (!str(D.meta?.read)) err("meta.read (the one paragraph on Today) is required");
if (str(D.meta?.read) && D.meta.read.length > 520) console.warn(`warning: meta.read is ${D.meta.read.length} characters; keep it near 420 and put the key message in the first two sentences`);
const d = D.dials || {};
for (const k of ["fuel", "delays", "fleet", "routes", "competitors"]) if (!d[k]) err(`dials.${k} is missing`);
if (d.fuel) { fresh(d.fuel.fresh, "fuel"); if (typeof d.fuel.lagos !== "number") err("fuel.lagos must be a number"); if (!Array.isArray(d.fuel.inland) || d.fuel.inland.length !== 2) err("fuel.inland must be [low, high]"); }
if (d.delays) { fresh(d.delays.fresh, "delays"); const r = d.delays.rows || []; if (!r.some(x => x.focus)) err("delays.rows needs a focus row"); if (!r.some(x => x.ref)) err("delays.rows needs a ref row"); r.forEach(x => { if (typeof x.delayedPct !== "number") err(`delays row ${x.name} needs delayedPct`); }); }
if (d.fleet) { fresh(d.fleet.fresh, "fleet"); (d.fleet.inService || []).forEach(x => { if (!Number.isInteger(x.qty)) err(`fleet.inService ${x.type} needs integer qty`); }); }
if (d.routes) { fresh(d.routes.fresh, "routes"); const ok = ["operating", "unverified", "suspended", "announced", "dropped", "target"]; (d.routes.items || []).forEach(x => { if (!ok.includes(x.status)) err(`route ${x.name}: status must be one of ${ok.join(", ")}`); if (x.status === "operating" && !["domestic", "regional"].includes(x.scope)) err(`route ${x.name}: operating routes need scope`); }); }
if (d.competitors) { fresh(d.competitors.fresh, "competitors"); if (!d.competitors.market?.rows?.some(x => x.focus)) err("competitors.market needs a focus row"); if (!isDate(d.competitors.vpass?.deadline)) err("competitors.vpass.deadline must be a date"); }

if (d.industry) { fresh(d.industry.fresh, "industry"); for (const t of ["global", "africa"]) { const x = d.industry[t]; if (!x || !str(x.label) || !str(x.brief) || !isUrl(x.source?.url) || !(x.stats || []).length) err(`industry.${t} needs label, brief, source and stats`); (x?.stats || []).forEach((s, i) => { if (!str(s.value) || !str(s.label)) err(`industry.${t}.stats[${i}] needs value and label`); }); } }
// Coverage: each tier should have recent news. Warn, do not fail.
const warn = [];
const lists = { news: ["date", "scope", "source", "url", "text", "added"], team: ["date", "text", "added"], log: ["date", "section", "text", "added"] };
const sections = ["fuel", "delays", "fleet", "competitors", "industry", "news", "team"];
const scopes = ["firm", "nigeria", "africa", "global"];
for (const [k, req] of Object.entries(lists)) {
  if (!Array.isArray(D[k])) { err(`${k} must be an array`); continue; }
  D[k].forEach((e, i) => {
    for (const r of req) if (!str(e[r])) err(`${k}[${i}] is missing ${r}`);
    if (e.date && !isDate(e.date)) err(`${k}[${i}].date must be YYYY-MM-DD`);
    if (e.added && !isDate(e.added)) err(`${k}[${i}].added must be YYYY-MM-DD`);
    if (e.url && !isUrl(e.url)) err(`${k}[${i}].url must be http(s)`);
    if (k === "news" && e.scope && !scopes.includes(e.scope)) err(`news[${i}].scope must be one of ${scopes.join(", ")}`);
    if (k === "log" && e.section && !sections.includes(e.section)) err(`log[${i}].section must be one of ${sections.join(", ")}`);
  });
}
(D.watch?.dates || []).forEach((x, i) => { if (!(isDate(x.date) || isMonth(x.month))) err(`watch.dates[${i}] needs date or month`); if (!str(x.title) || !str(x.text)) err(`watch.dates[${i}] needs title and text`); });
(D.watch?.open || []).forEach((x, i) => { if (!str(x.title) || !str(x.text)) err(`watch.open[${i}] needs title and text`); });

const g = D.glossary || [], seen = new Set();
if (g.length < 1) err("glossary is empty");
g.forEach((x, i) => { if (!str(x.term) || !str(x.definition) || !["industry", "valuejet"].includes(x.group)) err(`glossary[${i}] needs term, definition, group`); if (seen.has(x.term)) err(`duplicate glossary term ${x.term}`); seen.add(x.term); });

// House style: no em or en dashes in the copy people read (the glossary is kept word for word)
const walk = (v, p) => { if (typeof v === "string") { if (/[–—]/.test(v)) err(`dash in ${p}: ${v.slice(0, 50)}`); } else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) if (p !== "" || k !== "glossary") walk(x, `${p}${p ? "." : ""}${k}`); };
walk(D, "");

for (const sc of scopes) { const newest = (D.news || []).filter(e => e.scope === sc).map(e => e.date).sort().pop(); const age = newest ? Math.round((Date.parse(D.meta.updated) - Date.parse(newest)) / 864e5) : null; if (age === null) warn.push(`no ${sc} news at all`); else if (age > 30) warn.push(`${sc} news is ${age} days old`); }

// Headlines feed config (read by scripts/wire.mjs and the app)
const W = D.wire;
if (W) {
  if (!isUrl(W.history)) err("wire.history must be the raw URL of wire.json on the tracker branch");
  if (!Array.isArray(W.feeds) || !W.feeds.length) err("wire.feeds needs at least one feed");
  const ids = new Set();
  (W.feeds || []).forEach((f, i) => {
    if (!str(f.id) || ids.has(f.id)) err(`wire.feeds[${i}] needs a unique id`); ids.add(f.id);
    if (!["firm", "nigeria", "africa", "global"].includes(f.tier)) err(`wire.feeds[${i}].tier must be firm, nigeria, africa or global`);
    if (!str(f.q)) err(`wire.feeds[${i}] needs a search query q`);
    for (const k of ["must", "not"]) if (f[k]) { try { new RegExp(f[k], "i"); } catch { err(`wire.feeds[${i}].${k} is not a valid pattern`); } }
  });
  if (W.firmPattern) { try { new RegExp(W.firmPattern, "i"); } catch { err("wire.firmPattern is not a valid pattern"); } }
}

// Timetable (read by the Live tab). Times are Lagos time. Days run 1 (Monday) to 7 (Sunday).
const SCH = D.schedule;
if (SCH) {
  const hhmm = t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t || ""), mins = t => +t.slice(0, 2) * 60 + +t.slice(3);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(SCH.checked || "")) err("schedule.checked must be a date such as 2026-12-17");
  else { const age = Math.floor((Date.now() - Date.parse(SCH.checked)) / 864e5); if (age > 21) warn.push(`schedule was checked ${age} days ago; re-read the timetable and update schedule.checked`); }
  if (!str(SCH.source)) err("schedule.source is required, in plain words");
  const known = new Set(((D.tracking || {}).airports || []).map(a => a.c)), seen = new Set();
  if (!Array.isArray(SCH.flights) || !SCH.flights.length) err("schedule.flights needs at least one flight");
  (SCH.flights || []).forEach((f, i) => {
    const w = `schedule.flights[${i}] (${f.f})`;
    if (!/^VK\d{2,4}$/.test(f.f || "")) err(`${w}: f must look like VK200`);
    if (!known.has(f.o) || !known.has(f.d) || f.o === f.d) err(`${w}: o and d must be different airport codes from tracking.airports`);
    if (!Array.isArray(f.t) || !hhmm(f.t[0]) || !hhmm(f.t[1]) || mins(f.t[1]) <= mins(f.t[0])) err(`${w}: t must be [departure, arrival] as HH:MM, arrival after departure`);
    if (!/^[1-7]{1,7}$/.test(f.days || "") || new Set(f.days).size !== f.days.length) err(`${w}: days must be digits 1 to 7, each once, for example 12345`);
    Object.entries(f.x || {}).forEach(([k, v]) => { if (!(f.days || "").includes(k) || !Array.isArray(v) || !hhmm(v[0]) || !hhmm(v[1]) || mins(v[1]) <= mins(v[0])) err(`${w}: x[${k}] must be a day the flight operates and [departure, arrival]`); });
    const key = f.f + f.o + f.d; if (seen.has(key)) err(`${w}: listed twice`); seen.add(key);
  });
}

// Live tracking config (read by the app and by scripts/track.mjs)
const T = D.tracking;
if (!T) err("tracking block is missing (see HANDOFF-MUSE.md, Live tracker)");
else {
  if (!isUrl(T.history)) err("tracking.history must be the raw URL of flights.json on the tracker branch");
  if (!str(T.callsign)) err("tracking.callsign is required, for example FVJ");
  const regs = new Set();
  (T.watch || []).forEach((w, i) => { if (!/^5N-[A-Z0-9]{3}$/.test(w.reg || "")) err(`tracking.watch[${i}].reg must look like 5N-CFZ`); if (regs.has(w.reg)) err(`tracking.watch has ${w.reg} twice`); regs.add(w.reg); if (!str(w.type)) err(`tracking.watch[${i}] needs a type code such as B738 or CRJ9`); });
  if (!(T.areas || []).length || !T.areas.every(a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite))) err("tracking.areas must be a list of [lat, lon, radius in nautical miles], radius up to 250");
  else if (T.areas.some(a => a[2] > 250)) err("tracking.areas radius cannot exceed 250 nautical miles");
  const codes = new Set();
  (T.airports || []).forEach((a, i) => { if (!/^[A-Z]{3}$/.test(a.c || "") || !str(a.n) || !Number.isFinite(a.lat) || !Number.isFinite(a.lon)) err(`tracking.airports[${i}] needs c (3 letters), n, lat, lon`); codes.add(a.c); });
  (T.hubs || []).forEach(h => { if (!codes.has(h)) err(`tracking.hubs ${h} is not in tracking.airports`); });
}

// Crash Course quiz (optional): keys must be real section ids, shapes must be right
try {
  const cctx = { window: {} };
  vm.runInNewContext(readFileSync(join(dirname(file), "course.js"), "utf8"), cctx);
  const ids = new Set(cctx.window.DROVJ_COURSE.parts.flatMap(p => p.sections.map(x => x.id)));
  const qctx = { window: {} };
  vm.runInNewContext(readFileSync(join(dirname(file), "quiz.js"), "utf8"), qctx);
  const Q = qctx.window.DROVJ_QUIZ || {};
  for (const [id, list] of Object.entries(Q)) {
    if (!ids.has(id)) err(`quiz.js has questions for ${id}, which is not a section in course.js`);
    list.forEach((q, i) => {
      const at = `quiz ${id} question ${i + 1}`;
      if (!str(q.q) || !str(q.why)) err(`${at} needs q and why`);
      if (!Array.isArray(q.o) || q.o.length !== 3 || new Set(q.o).size !== 3) err(`${at} needs 3 different options`);
      if (![0, 1, 2].includes(q.a)) err(`${at} needs a as 0, 1 or 2`);
      if (/[–—·]/.test(JSON.stringify(q))) err(`${at} contains a dash or middle dot`);
    });
  }
  const missing = [...ids].filter(id => id !== "sources" && !Q[id]);
  if (missing.length) warn.push(`no quiz questions for sections ${missing.join(", ")}`);
} catch (e) { if (e.code !== "ENOENT") err("quiz.js or course.js could not be read: " + e.message); }
warn.forEach(w => console.warn("warning: " + w));
if (errs.length) { console.error(`${errs.length} problem(s):\n- ` + errs.join("\n- ")); process.exit(1); }
console.log(`data.js ok. updated ${D.meta.updated}, ${D.news.length} news, ${D.log.length} log, ${D.team.length} team, ${g.length} terms.`);
