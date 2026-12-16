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
const fresh = (f, p) => { if (!f || !isDate(f.date) || !["reading", "checked"].includes(f.kind)) err(`${p}.fresh needs date and kind (reading or checked)`); };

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
warn.forEach(w => console.warn("warning: " + w));
if (errs.length) { console.error(`${errs.length} problem(s):\n- ` + errs.join("\n- ")); process.exit(1); }
console.log(`data.js ok. updated ${D.meta.updated}, ${D.news.length} news, ${D.log.length} log, ${D.team.length} team, ${g.length} terms.`);
