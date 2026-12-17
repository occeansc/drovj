/* DROVJ Headlines. Publisher headlines about ValueJet, Nigeria, Africa and global aviation,
   collected automatically by scripts/wire.mjs and read from the "tracker" branch (wire.json).
   They sit beside the curated News: nothing here is checked or summarised, it is what publishers ran. */
(() => {
"use strict";
const WR = window.DROVJ_WIRE = {};
let X = null; // {ic, data}
const S = {wire: null, at: 0, err: false, loading: false, tier: "all", seen: 0, open: false, all: false};
try { S.seen = JSON.parse(localStorage.getItem("drovj.wire.seen") || "0") || 0; } catch {}

const TIERS = {firm: "ValueJet", nigeria: "Nigeria", africa: "Africa", global: "Global"};
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const safe = u => /^https?:\/\//i.test(u || "") ? u : "#";
const ic = (n, c = "") => X ? X.ic(n, c) : "";
const cfg = () => (X && X.data().wire) || null;
const MIN = 60e3, DAY = 864e5;
const LAGOS = new Intl.DateTimeFormat("en-CA", {timeZone: "Africa/Lagos"});
const dayKey = t => LAGOS.format(new Date(t));
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayLabel = t => {
  const k = dayKey(t), now = Date.now();
  if (k === dayKey(now)) return "Today"; if (k === dayKey(now - DAY)) return "Yesterday";
  const d = new Date(t + 36e5); return `${WD[d.getUTCDay()]} ${d.getUTCDate()} ${MON[d.getUTCMonth()]}`;
};
const ago = t => { const m = Math.max(0, Math.round((Date.now() - t) / MIN)); return m < 2 ? "just now" : m < 60 ? `${m} min ago` : m < 48 * 60 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };

const items = () => (S.wire && Array.isArray(S.wire.items) ? S.wire.items : []).filter(i => i && i.t && /^https?:\/\//i.test(i.u || ""));
const updatedAt = () => S.wire ? Date.parse(S.wire.updated) || 0 : 0;
const isNew = i => S.seen > 0 && i.d > S.seen;

async function load(force) {
  const c = cfg(); if (!c || !c.history || S.loading) return;
  if (!force && S.wire && Date.now() - S.at < 5 * MIN) return;
  S.loading = true; paint();
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(c.history + "?v=" + Math.floor(Date.now() / 300000), {signal: ctl.signal, cache: "no-store"});
    if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    if (!j || !Array.isArray(j.items)) throw new Error("shape");
    S.wire = j; S.at = Date.now(); S.err = false;
  } catch { S.err = true; }
  finally { clearTimeout(to); S.loading = false; paint(); }
}

function row(i) {
  return `<li class="${isNew(i) ? "new" : ""}"><div class="nb">
    <div class="meta"><b>${esc(i.s)}</b><span class="when">${esc(ago(i.d))}</span>${i.k ? `<span class="tag sc">${esc(TIERS[i.k] || i.k)}</span>` : ""}</div>
    <a class="hlink" href="${esc(safe(i.u))}" target="_blank" rel="noopener noreferrer">${esc(i.t)}</a>
  </div></li>`;
}

function statusLine() {
  const u = updatedAt();
  if (S.loading && !S.wire) return "Checking for headlines";
  if (S.err && !S.wire) return "";
  if (!u) return "";
  const stale = Date.now() - u > 4 * 60 * MIN;
  return `<span class="${stale ? "oldtxt" : ""}">Checked ${esc(ago(u))}</span>`;
}

function listHtml() {
  if (!S.wire) {
    if (S.loading) return `<div class="card wirecard"><ul class="nl">${"<li><div class='nb'><div class='skl s1'></div><div class='skl s2'></div></div></li>".repeat(4)}</ul></div>`;
    return `<div class="card empty"><b>Headlines are not available yet</b>They appear after the next tracker run, then refresh every hour or so. <button type="button" class="txt" data-wr="refresh">Try again</button></div>`;
  }
  const all = items(), c = cfg() || {};
  const tiers = Object.keys(TIERS).filter(k => all.some(i => i.k === k));
  if (S.tier !== "all" && !tiers.includes(S.tier)) S.tier = "all";
  const cnt = k => k === "all" ? all.length : all.filter(i => i.k === k).length;
  const list = all.filter(i => S.tier === "all" || i.k === S.tier);
  const chips = tiers.length > 1 ? `<div class="chips wrapchips">${["all", ...tiers].map(k => `<button type="button" data-wr="tier" data-v="${k}" aria-pressed="${S.tier === k}">${k === "all" ? "All" : TIERS[k]}<span class="n">${cnt(k)}</span></button>`).join("")}</div>` : "";
  if (!all.length) {
    const f = S.wire.feeds || {}, n = Object.values(f).filter(x => x.ok).length;
    return `<div class="card empty"><b>${n ? "No headlines in the last three weeks" : "The news feeds did not answer"}</b>${n ? "New ones appear here as publishers run them." : "The next run tries again. Nothing is lost."}</div>`;
  }
  const cap = 25, shown = S.all ? list : list.slice(0, cap);
  let html = "", cur = "";
  shown.forEach(i => { const l = dayLabel(i.d); if (l !== cur) { cur = l; html += `</ul><div class="monthh">${esc(l)}</div><ul class="nl">`; } html += row(i); });
  html = `<ul class="nl">${html}</ul>`.replace('<ul class="nl"></ul>', "");
  const more = list.length > cap ? `<div class="showmore"><button type="button" data-wr="all">${S.all ? "Show fewer" : `Show ${list.length - cap} older`}</button></div>` : "";
  return chips + `<div class="card wirecard">${html}${more}</div>`;
}

WR.badge = () => { const n = items().filter(isNew).length; return n; };
WR.count = () => items().length;

WR.page = () => `<p class="wirenote">Headlines as publishers ran them, gathered automatically. The News tab is the checked read. <span id="wirestat">${statusLine()}</span> <button type="button" class="iconbtn sm" data-wr="refresh" aria-label="Check for headlines">${ic("refresh")}</button></p><div id="wirelist">${listHtml()}</div>`;

WR.card = () => {
  const c = cfg(); if (!c) return "";
  return `<section class="sec o2" id="wiresec" ${items().length ? "" : "hidden"}><header><h2>Headlines</h2><a class="more" href="#wire">All headlines</a></header><div id="wiretoday">${todayHtml()}</div></section>`;
};
function todayHtml() {
  const now = Date.now(), all = items().filter(i => now - i.d < 4 * DAY);
  const pick = all.slice().sort((a, b) => ((b.k === "firm" && now - b.d < 3 * DAY ? 1 : 0) - (a.k === "firm" && now - a.d < 3 * DAY ? 1 : 0)) || b.d - a.d).slice(0, 4);
  return pick.length ? `<div class="card wirecard"><ul class="nl">${pick.map(row).join("")}</ul></div>` : "";
}

function paint() {
  const l = document.getElementById("wirelist"); if (l) l.innerHTML = listHtml();
  const s = document.getElementById("wirestat"); if (s) s.innerHTML = statusLine();
  const t = document.getElementById("wiretoday"); if (t) { t.innerHTML = todayHtml(); const sec = document.getElementById("wiresec"); if (sec) sec.hidden = !t.innerHTML; }
  const n = document.querySelector(".seg button[data-v=wire] .n"); if (n) n.textContent = items().length || "";
  const dot = document.querySelector(".seg button[data-v=wire] .nd"); if (dot) dot.hidden = !WR.badge() || S.open;
}

WR.attach = ctx => { X = ctx; };
WR.enter = where => {
  load(false);
  S.open = where === "wire";
  if (S.open) { const top = items()[0]; const t = top ? Math.max(top.d, S.seen) : Date.now(); S.pendingSeen = t; }
};
WR.leave = () => { if (S.pendingSeen) { S.seen = S.pendingSeen; S.pendingSeen = 0; try { localStorage.setItem("drovj.wire.seen", JSON.stringify(S.seen)); } catch {} } S.open = false; };
WR.visible = () => { if (document.getElementById("wirelist") || document.getElementById("wiretoday")) load(false); };

document.addEventListener("click", e => {
  const el = e.target.closest("[data-wr]"); if (!el) return;
  const a = el.dataset.wr;
  if (a === "refresh") load(true);
  else if (a === "tier") { S.tier = el.dataset.v; S.all = false; paint(); }
  else if (a === "all") { S.all = !S.all; paint(); }
});
})();
