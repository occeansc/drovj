/* DROVJ Live visuals. Pure builders: they take plain data from live.js and return HTML or SVG strings.
   Everything here is drawn from the timetable, so it is amber (scheduled) and never teal (seen).
   Teal appears only where live.js passes in a flight or route that ADS-B receivers actually saw. */
(() => {
"use strict";
const VZ = window.DROVJ_LIVEVIZ = {};
const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], WDL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const dur = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, "0")} min` : ""}`;
const blockTxt = m => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`;
const pairKey = (a, b) => [a, b].sort().join("-");
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- 1. Flight strips: one lane per corridor, time across, aircraft in the air on top ---------- */
VZ.strips = (c, rows, selF) => {
  if (!rows.length) return "";
  const W = 360, L = 66, R = 10, curveH = 44, gapTop = 20, lane = 22, axisH = 20;
  const h0 = Math.floor(Math.min(...rows.map(r => r.dep)) / 60), h1 = Math.ceil(Math.max(...rows.map(r => r.arr)) / 60);
  const span = Math.max(1, h1 - h0), x = m => L + (m / 60 - h0) / span * (W - L - R);
  /* lanes by corridor, in order of first departure; overlapping flights in one corridor get their own track */
  const lanes = new Map();
  rows.forEach(r => { const k = pairKey(r.o, r.d); if (!lanes.has(k)) lanes.set(k, {k, a: k.split("-")[0], b: k.split("-")[1], tracks: [], first: r.dep}); lanes.get(k).tracks.push(r); });
  const L2 = [...lanes.values()].sort((p, q) => p.first - q.first).map(l => {
    const tr = []; l.tracks.sort((a, b) => a.dep - b.dep).forEach(r => { let i = tr.findIndex(t => t[t.length - 1].arr <= r.dep - 5); if (i < 0) { tr.push([]); i = tr.length - 1; } tr[i].push(r); });
    return {...l, tr};
  });
  const lanesH = L2.reduce((s, l) => s + l.tr.length * lane + 6, 0), H = curveH + gapTop + lanesH + axisH + 4;
  /* aircraft in the air by timetable, every 5 minutes */
  const pts = []; let peak = 0, peakAt = 0;
  for (let m = h0 * 60; m <= h1 * 60; m += 5) { const n = rows.filter(r => r.dep <= m && m < r.arr).length; pts.push([m, n]); if (n > peak) { peak = n; peakAt = m; } }
  const cy = n => gapTop + curveH - (peak ? n / peak * (curveH - 8) : 0);
  let d = `M ${x(pts[0][0]).toFixed(1)} ${gapTop + curveH}`;
  pts.forEach(([m, n], i) => { const px = x(m).toFixed(1); if (i) d += ` L ${px} ${cy(pts[i - 1][1]).toFixed(1)}`; d += ` L ${px} ${cy(n).toFixed(1)}`; });
  d += ` L ${x(pts[pts.length - 1][0]).toFixed(1)} ${gapTop + curveH} Z`;
  let y = gapTop + curveH + 8, svg = "";
  const grid = [], ticks = [];
  for (let h = h0; h <= h1; h += 2) { const gx = x(h * 60).toFixed(1); grid.push(`<line class="vz-g" x1="${gx}" x2="${gx}" y1="${gapTop}" y2="${H - axisH}"/>`); ticks.push(`<text class="vz-t" x="${gx}" y="${H - 5}" text-anchor="middle">${String(h).padStart(2, "0")}</text>`); }
  L2.forEach(l => {
    const lh = l.tr.length * lane, mid = y + lh / 2 + 3.5;
    svg += `<text class="vz-l" x="0" y="${mid.toFixed(1)}">${c.esc(l.a)}</text><path class="vz-ar" d="M 25 ${(mid - 3.5).toFixed(1)} h 13 m -13 0 l 3 -2.6 m -3 2.6 l 3 2.6 m 10 -2.6 l -3 2.6 m 3 -2.6 l -3 -2.6"/><text class="vz-l" x="42" y="${mid.toFixed(1)}">${c.esc(l.b)}</text>`;
    l.tr.forEach((t, ti) => t.forEach(r => {
      const x0 = x(r.dep), x1 = x(r.arr), by = y + ti * lane + 3, bh = lane - 8, right = r.o === l.a, tip = Math.min(5, (x1 - x0) / 3);
      const poly = (right ? [[x0, by], [x1 - tip, by], [x1, by + bh / 2], [x1 - tip, by + bh], [x0, by + bh]] : [[x0 + tip, by], [x1, by], [x1, by + bh], [x0 + tip, by + bh], [x0, by + bh / 2]]).map(q => q.map(n => n.toFixed(1)).join(",")).join(" ");
      const lab = `${r.f}, ${c.apName(r.o)} to ${c.apName(r.d)}, scheduled ${c.hhmm(r.dep)} to ${c.hhmm(r.arr)}${r.seen ? ", seen on ADS-B" : ""}`;
      svg += `<g class="vb ${r.st}${r.f === selF ? " sel" : ""}" data-lv="sf" data-f="${c.esc(r.f)}" tabindex="0" role="button" aria-label="${c.esc(lab)}"><rect class="hit" x="${(Math.min(x0, x1) - 2).toFixed(1)}" y="${(by - 3).toFixed(1)}" width="${(x1 - x0 + 4).toFixed(1)}" height="${bh + 6}"/><polygon points="${poly}"/></g>`;
    }));
    y += lh + 6;
  });
  const nowX = c.now >= h0 * 60 && c.now <= h1 * 60 ? x(c.now) : null;
  const now = nowX == null ? "" : `<line class="vz-now" x1="${nowX.toFixed(1)}" x2="${nowX.toFixed(1)}" y1="${gapTop - 4}" y2="${H - axisH}"/><g class="vz-nowl"><rect x="${(clamp(nowX, 20, W - 20) - 17).toFixed(1)}" y="0" width="34" height="14" rx="7"/><text x="${clamp(nowX, 20, W - 20).toFixed(1)}" y="10.3" text-anchor="middle">${c.hhmm(c.now)}</text></g>`;
  const peakTxt = peak ? `<circle class="vz-pkd" cx="${x(peakAt).toFixed(1)}" cy="${cy(peak).toFixed(1)}" r="3.2"/>` : "";
  const blockMin = rows.reduce((s, r) => s + (r.arr - r.dep), 0), fleet = c.inService || 0;
  const stats = `<div class="vzstats"><div><b>${peak}</b><span>most in the air at once</span></div><div><b>${Math.floor(blockMin / 60)} h ${String(blockMin % 60).padStart(2, "0")}</b><span>block time scheduled</span></div>${fleet ? `<div><b>${(blockMin / 60 / fleet).toFixed(1)} h</b><span>per aircraft, ${fleet} in service</span></div>` : ""}</div>`;
  const sel = rows.find(r => r.f === selF) || rows.find(r => r.st !== "done" && r.st !== "seen") || rows[rows.length - 1];
  const detail = `<p class="vzdet" aria-live="polite"><b>${c.esc(sel.f)}</b> ${c.esc(c.apName(sel.o))} to ${c.esc(c.apName(sel.d))}, scheduled ${c.hhmm(sel.dep)} to ${c.hhmm(sel.arr)}, ${dur(sel.arr - sel.dep)}.${sel.seen && !sel.seen.air ? ` <span class="vzseen">Seen ${c.esc(c.hm(sel.seen.from))} to ${c.esc(c.hm(sel.seen.to))}.</span>` : sel.seen ? ` <span class="vzseen">In the air now on ADS-B.</span>` : ""}</p>`;
  return `<div class="card vzcard">${stats}<svg class="vz" viewBox="0 0 ${W} ${H}" role="group" aria-label="Today's flights by corridor and time"><defs><pattern id="vzh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line class="vz-hl" x1="0" y1="0" x2="0" y2="6"/></pattern></defs>${grid.join("")}<path class="vz-cv" d="${d}"/>${peakTxt}${svg}${ticks.join("")}${now}</svg>${detail}</div>`;
};

/* ---------- 2. Week rhythm: departures per hour and weekday ---------- */
VZ.heat = (c, sel) => {
  const week = c.weekDays(c.today), plans = week.map(k => c.plan(k));
  const all = plans.flat(); if (!all.length) return "";
  const h0 = Math.floor(Math.min(...all.map(r => r.dep)) / 60), h1 = Math.floor(Math.max(...all.map(r => r.dep)) / 60);
  const cnt = (d, h) => plans[d].filter(r => Math.floor(r.dep / 60) === h);
  let max = 1; for (let d = 0; d < 7; d++) for (let h = h0; h <= h1; h++) max = Math.max(max, cnt(d, h).length);
  const ti = week.indexOf(c.today), nowH = Math.floor(c.now / 60);
  const def = (() => { if (sel) return sel; const up = ti >= 0 ? plans[ti].find(r => r.dep >= c.now) : null; return {d: ti >= 0 ? ti : 0, h: up ? Math.floor(up.dep / 60) : h0}; })();
  const head = `<tr><th scope="col" class="corner"><span class="sr">Hour</span></th>${week.map((k, i) => `<th scope="col" class="${i === ti ? "now" : ""}"><span>${WD[i]}</span><small>${plans[i].length || "none"}</small></th>`).join("")}</tr>`;
  let body = "";
  for (let h = h0; h <= h1; h++) {
    body += `<tr class="${h === nowH && ti >= 0 ? "nowrow" : ""}"><th scope="row">${String(h).padStart(2, "0")}</th>${week.map((k, d) => { const n = cnt(d, h).length;
      if (!n) return `<td class="z"><span class="sr">${WDL[d]} ${h}:00, no departures</span></td>`;
      const on = def.d === d && def.h === h;
      return `<td><button type="button" class="hc${on ? " sel" : ""}${d === ti ? " today" : ""}" style="--a:${(0.18 + 0.82 * n / max).toFixed(2)}" data-lv="hc" data-d="${d}" data-h="${h}" aria-label="${WDL[d]} ${String(h).padStart(2, "0")}:00 hour, ${n} ${n === 1 ? "departure" : "departures"}" aria-pressed="${on}">${n}</button></td>`; }).join("")}</tr>`;
  }
  const flights = cnt(def.d, def.h).sort((a, b) => a.dep - b.dep);
  const detail = `<div class="vzdet vzlist" aria-live="polite"><b>${WDL[def.d]}, ${String(def.h).padStart(2, "0")}:00 hour</b>${flights.length ? `<ul>${flights.map(r => `<li><span class="tm">${c.hhmm(r.dep)}</span><b>${c.esc(r.f)}</b><span>${c.esc(c.apName(r.o))} to ${c.esc(c.apName(r.d))}</span></li>`).join("")}</ul>` : `<p>No departures in this hour.</p>`}</div>`;
  const total = plans.reduce((s, p) => s + p.length, 0);
  return {total, html: `<div class="card vzcard"><div class="vzscroll"><table class="heat"><caption class="sr">Scheduled departures by hour and weekday</caption><thead>${head}</thead><tbody>${body}</tbody></table></div>${detail}</div>`};
};

/* ---------- 3. Network: arcs between airports, weight is flights this week ---------- */
VZ.arcs = (c, selK) => {
  const week = c.weekDays(c.today), pairs = new Map(), dep = new Map();
  week.forEach(k => c.plan(k).forEach(r => { const pk = pairKey(r.o, r.d), p = pairs.get(pk) || {k: pk, n: 0, min: 0}; p.n++; p.min += r.arr - r.dep; pairs.set(pk, p); dep.set(r.o, (dep.get(r.o) || 0) + 1); }));
  if (!pairs.size) return "";
  const codes = [...new Set([...pairs.keys()].flatMap(k => k.split("-")))], ap = codes.map(code => (c.airports || []).find(a => a.c === code)).filter(Boolean);
  if (ap.length < 3) return "";
  const W = 360, H = 300, pad = 38, lon = ap.map(a => a.lon), lat = ap.map(a => a.lat);
  const dLon = Math.max(.5, Math.max(...lon) - Math.min(...lon)), dLat = Math.max(.5, Math.max(...lat) - Math.min(...lat));
  const sc = Math.min((W - 2 * pad) / dLon, (H - 2 * pad) / dLat), ox = (W - dLon * sc) / 2, oy = (H - dLat * sc) / 2;
  const N = ap.map(a => ({c: a.c, name: a.n, x: ox + (a.lon - Math.min(...lon)) * sc, y: oy + (Math.max(...lat) - a.lat) * sc, d: dep.get(a.c) || 0}));
  /* keep neighbours readable: nudge nodes closer than 52px apart */
  for (let it = 0; it < 80; it++) for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
    const dx = N[j].x - N[i].x, dy = N[j].y - N[i].y, dd = Math.hypot(dx, dy) || .01;
    if (dd < 52) { const f = (52 - dd) / 2 / dd; N[i].x -= dx * f; N[i].y -= dy * f; N[j].x += dx * f; N[j].y += dy * f; }
    N[i].x = clamp(N[i].x, pad, W - pad); N[i].y = clamp(N[i].y, pad, H - pad - 14);
  }
  const at = code => N.find(n => n.c === code), maxN = Math.max(...[...pairs.values()].map(p => p.n)), maxD = Math.max(1, ...N.map(n => n.d));
  const list = [...pairs.values()].sort((a, b) => a.n - b.n), best = [...pairs.values()].sort((a, b) => b.n - a.n)[0], sel = selK && (pairs.get(selK) || codes.includes(selK)) ? selK : best.k;
  let arcs = "";
  list.forEach(p => {
    const [a, b] = p.k.split("-").map(at), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const bend = Math.min(46, len * .22) * (p.k.charCodeAt(0) % 2 ? 1 : -1), cx = mx - dy / len * bend, cy = my + dx / len * bend, path = `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    const w = 2.5 + p.n / maxN * 9, on = sel === p.k || sel === a.c || sel === b.c, seen = c.seenRoutes && c.seenRoutes.has(p.k);
    arcs += `<g class="va${sel === p.k ? " sel" : on ? " rel" : ""}" data-lv="rt" data-k="${p.k}" tabindex="0" role="button" aria-label="${c.esc(c.apName(a.c))} and ${c.esc(c.apName(b.c))}, ${p.n} flights this week"><path class="hit" d="${path}"/><path class="arc" d="${path}" style="stroke-width:${w.toFixed(1)}px"/>${seen ? `<path class="seen" d="${path}"/>` : ""}</g>`;
  });
  const nodes = N.map(n => {
    const r = 5 + Math.sqrt(n.d / maxD) * 6, below = n.y < H - 44, ly = below ? n.y + r + 12 : n.y - r - 15;
    return `<g class="vn${sel === n.c ? " sel" : ""}" data-lv="rt" data-k="${n.c}" tabindex="0" role="button" aria-label="${c.esc(n.name)}, ${n.d} departures this week"><circle class="ring" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${(r + 3).toFixed(1)}"/><circle cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${r.toFixed(1)}"/><text class="c" x="${n.x.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle">${c.esc(n.c)}</text><text class="n" x="${n.x.toFixed(1)}" y="${(ly + (below ? 11 : -0)).toFixed(1)}" text-anchor="middle" ${below ? "" : 'dy="12"'}>${c.esc(n.name)}</text></g>`;
  }).join("");
  let detail;
  if (pairs.has(sel)) { const p = pairs.get(sel), [a, b] = sel.split("-"); detail = `<b>${c.esc(c.apName(a))} and ${c.esc(c.apName(b))}</b> ${p.n} flights this week, both directions, ${blockTxt(p.min)} of block time.`; }
  else { const out = list.filter(p => p.k.split("-").includes(sel)); detail = `<b>${c.esc(c.apName(sel))}</b> ${dep.get(sel) || 0} departures this week to ${out.length} ${out.length === 1 ? "airport" : "airports"}.`; }
  const total = [...pairs.values()].reduce((s, p) => s + p.n, 0);
  return {total, html: `<div class="card vzcard"><svg class="vz vznet" viewBox="0 0 ${W} ${H}" role="group" aria-label="Network map, arc width is flights this week"><rect class="vz-bg" x="0" y="0" width="${W}" height="${H}" rx="14"/>${arcs}${nodes}</svg><p class="vzdet" aria-live="polite">${detail}</p></div>`};
};

/* ---------- 4. Ledger: each period split into done and still to run, by timetable ---------- */
VZ.ledger = (c) => {
  const today = c.today, d = new Date(c.ts(today)), y = d.getUTCFullYear(), mo = d.getUTCMonth(), p2 = n => String(n).padStart(2, "0");
  const key = (yy, mm, dd) => `${yy}-${p2(mm + 1)}-${p2(dd)}`, last = (yy, mm) => new Date(Date.UTC(yy, mm + 1, 0)).getUTCDate();
  const qs = Math.floor(mo / 3) * 3, wk = c.weekDays(today);
  const periods = [["Today", today, today], ["This week", wk[0], wk[6]], ["This month", key(y, mo, 1), key(y, mo, last(y, mo))], ["This quarter", key(y, qs, 1), key(y, qs + 2, last(y, qs + 2))], ["This year", key(y, 0, 1), key(y, 11, 31)]];
  const run = (from, to) => { let n = 0, m = 0, dn = 0, dm = 0; for (let k = from; k <= to; k = c.addDays(k, 1)) for (const r of c.plan(k)) { const len = r.arr - r.dep; n++; m += len; if (k < today || (k === today && r.arr <= c.now)) { dn++; dm += len; } } return {n, m, dn, dm}; };
  const rows = periods.map(([l, f, t]) => ({l, ...run(f, t)}));
  const body = rows.map(r => { const done = r.n ? r.dn / r.n * 100 : 0;
    return `<li><div class="vzlh"><b>${c.esc(r.l)}</b><span class="num">${c.nf(r.n)} flights</span><span class="num mut">${c.nf(Math.round(r.m / 60))} block hours</span></div>
      <div class="vzbar" role="img" aria-label="${c.nf(r.dn)} of ${c.nf(r.n)} flights done by timetable"><i style="width:${done.toFixed(1)}%"></i></div></li>`; }).join("");
  /* reality check against the last NCAA table, when its month can be read */
  let cal = "";
  const dl = c.delays || {}, focus = (dl.rows || []).find(r => r.focus), pm = /^([A-Za-z]+) (\d{4})$/.exec(dl.period || "");
  if (focus && focus.flights && pm) {
    const mi = new Date(`1 ${pm[1]} ${pm[2]} UTC`).getUTCMonth(), yy = +pm[2];
    if (Number.isFinite(mi)) { const t = run(key(yy, mi, 1), key(yy, mi, last(yy, mi))).n, top = Math.max(focus.flights, t);
      cal = `<div class="vzcal"><h3>${c.esc(dl.period)} against the timetable</h3>
        <div class="vzcmp"><span>NCAA reported</span><div class="vzbar r"><i style="width:${(focus.flights / top * 100).toFixed(0)}%"></i></div><b class="num">${c.nf(focus.flights)}</b></div>
        <div class="vzcmp"><span>Timetable</span><div class="vzbar"><i class="h" style="width:${(t / top * 100).toFixed(0)}%"></i></div><b class="num">${c.nf(t)}</b></div>
        ${focus.delayedPct ? `<p class="vznote">At ${focus.delayedPct}% delayed, about ${c.nf(Math.round(rows[1].n * focus.delayedPct / 100))} of this week's ${c.nf(rows[1].n)} departures would run late.</p>` : ""}</div>`; }
  }
  return `<div class="card vzcard"><ul class="vzled">${body}</ul>${cal}</div>`;
};
})();
