// Coverage probe. Run from GitHub (Actions, "Probe flight data coverage", Run workflow) because the public flight data
// services answer GitHub's servers. It asks each free source what it can see over Nigeria right now and prints a table,
// so a source is judged on real answers and not on its description. Nothing is written or changed.
// A source that returns zero aircraft over Lagos, Abuja and Port Harcourt at a busy hour (06:00 to 18:00 Lagos) is not a solution.
const UA = { "user-agent": "Mozilla/5.0 (compatible; DROVJ-probe/1.0)", accept: "application/json" };
const POINTS = [["Lagos", 6.6, 3.3], ["Abuja", 9.0, 7.3], ["Port Harcourt", 4.9, 7.0], ["Kano", 12.0, 8.5]];
async function get(url, ms = 12000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal, headers: UA }); if (!r.ok) return { err: "HTTP " + r.status }; return { j: await r.json() }; }
  catch (e) { return { err: String(e.message || e).slice(0, 40) }; } finally { clearTimeout(t); }
}
const readsb = base => async (lat, lon) => { const r = await get(`${base}/v2/point/${lat}/${lon}/250`); return r.err ? r : { n: (r.j.ac || []).length, fvj: (r.j.ac || []).filter(a => /^FVJ/.test((a.flight || "").trim())).length }; };
const SOURCES = {
  "adsb.lol": readsb("https://api.adsb.lol"),
  "airplanes.live": readsb("https://api.airplanes.live"),
  "adsb.fi": readsb("https://opendata.adsb.fi/api"),
  "adsb.one": readsb("https://api.adsb.one"),
  "opensky": async (lat, lon) => { const d = 2.2, r = await get(`https://opensky-network.org/api/states/all?lamin=${lat - d}&lomin=${lon - d}&lamax=${lat + d}&lomax=${lon + d}`); return r.err ? r : { n: (r.j.states || []).length, fvj: (r.j.states || []).filter(s => /^FVJ/.test((s[1] || "").trim())).length }; }
};
console.log(`Probe at ${new Date().toISOString()} (Lagos is UTC+1)\n`);
const rows = [];
for (const [name, fn] of Object.entries(SOURCES)) {
  const cells = [];
  for (const [place, lat, lon] of POINTS) { const r = await fn(lat, lon); cells.push(r.err ? `${place}: ${r.err}` : `${place}: ${r.n} aircraft, ${r.fvj} ValueJet`); }
  rows.push([name, ...cells]);
}
rows.forEach(r => console.log(r[0].padEnd(16) + r.slice(1).join("   ")));
console.log("\nRead the table at a busy hour. All zeros means no free receiver coverage over Nigeria from that source.");
