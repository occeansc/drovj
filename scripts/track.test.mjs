// Run: node --test scripts/
import test from "node:test";
import assert from "node:assert/strict";
import { material, blank, applyPoll, normalise, prune, collect, flightNo, nearest, lagosDay, loadConfig, shouldWrite } from "./track.mjs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const cfg = loadConfig(join(dirname(fileURLToPath(import.meta.url)), ".."));
const T0 = Date.parse("2026-12-16T08:00:00Z"), m = n => T0 + n * 60e3;
const ac = (o = {}) => ({ hex: "064378", r: "5N-CGA", t: "B738", flight: "FVJ0206 ", lat: 6.58, lon: 3.32, alt_baro: "ground", gs: 5, seen_pos: 1, ...o });
const air = (lat, lon, o = {}) => ac({ lat, lon, alt_baro: 31000, gs: 430, track: 45, ...o });

test("flight numbers from callsigns", () => {
  assert.equal(flightNo("FVJ0206"), "VK206");
  assert.equal(flightNo("FVJ12"), "VK12");
  assert.equal(flightNo("N123AB"), "N123AB");
});

test("stale or position-less readings are dropped", () => {
  assert.equal(normalise({ hex: "1", lat: 1 }, T0), null);
  assert.equal(normalise(ac({ seen_pos: 300 }), T0), null);
  assert.equal(normalise(ac({ hex: "~123" }), T0), null);
  assert.equal(normalise(ac(), T0).air, false);
  assert.equal(normalise(air(7, 4), T0).air, true);
  assert.equal(normalise(ac({ alt_baro: 800, gs: 30 }), T0).air, false, "taxiing is not flying");
});

test("a Lagos to Abuja flight is logged with route and minutes", () => {
  const S = blank(T0);
  const feed = (n, a) => applyPoll(S, [normalise(a, m(n))], m(n), cfg);
  feed(0, ac());                                 // on the ground at Lagos
  feed(10, air(7.2, 4.0));                       // airborne
  feed(20, air(8.1, 5.5));
  feed(30, air(8.9, 7.0, { alt_baro: 5000 }));
  assert.equal(S.flights.length, 1);
  assert.equal(S.flights[0].o, "LOS");
  feed(45, ac({ lat: 9.0068, lon: 7.2632 }));    // parked at Abuja
  const f = S.flights[0];
  assert.equal(f.x, undefined);
  assert.equal(f.d, "ABV");
  assert.equal(f.f, "VK206");
  assert.equal(f.m, 20);
  assert.deepEqual(S.daily["2026-12-16"]["5N-CGA"], [1, 20]);
});

test("an open flight with no news for 30 minutes is closed, near an airport", () => {
  const S = blank(T0);
  applyPoll(S, [normalise(air(8.7, 6.9, { alt_baro: 3000 }), m(0))], m(0), cfg);
  applyPoll(S, [normalise(air(8.9, 7.1, { alt_baro: 2000 }), m(5))], m(5), cfg);
  assert.equal(S.flights[0].x, 1);
  applyPoll(S, [], m(20), cfg);
  assert.equal(S.flights[0].x, 1, "still open at 15 minutes of silence");
  applyPoll(S, [], m(40), cfg);
  assert.equal(S.flights[0].x, undefined);
  assert.equal(S.flights[0].d, "ABV");
});

test("a single low blip is not a flight", () => {
  const S = blank(T0);
  applyPoll(S, [normalise(air(6.58, 3.32, { alt_baro: 600, gs: 90 }), m(0))], m(0), cfg);
  applyPoll(S, [], m(40), cfg);
  assert.equal(S.flights.length, 0);
  assert.deepEqual(S.daily, {});
});

test("midnight is Lagos midnight", () => {
  assert.equal(lagosDay(Date.parse("2026-12-16T22:59:00Z")), "2026-12-16");
  assert.equal(lagosDay(Date.parse("2026-12-16T23:01:00Z")), "2026-12-17");
});

test("prune keeps daily totals, drops old flights", () => {
  const S = blank(T0);
  S.flights.push({ r: "a", s: "2026-01-01T00:00:00Z", e: "2026-01-01T01:00:00Z", n: 3, a: 1, m: 60 });
  S.daily["2026-01-01"] = { a: [1, 60] };
  prune(S, T0);
  assert.equal(S.flights.length, 0);
  assert.ok(S.daily["2026-01-01"]);
});

test("collect falls back to the next aggregator and finds FVJ aircraft by callsign", async () => {
  const calls = [];
  const fetchFn = async url => {
    calls.push(url);
    if (url.includes("adsb.lol")) return { ok: false, status: 503 };
    return { ok: true, json: async () => ({ ac: [air(7, 4, { hex: "AAAAAA", r: "5N-NEW", flight: "FVJ0111 " }), air(7, 4, { hex: "BBBBBB", r: "5N-XYZ", flight: "ABC123 " })] }) };
  };
  const r = await collect(cfg, blank(T0), T0, fetchFn, async () => {});
  assert.equal(r.src, "airplanes.live");
  assert.deepEqual(r.obs.map(o => o.reg), ["5N-NEW"]);
  assert.ok(calls.some(u => u.includes("/reg/5N-CFZ")));
});

test("nearest airport helper", () => {
  assert.equal(nearest(cfg.airports, [6.58, 3.32], 8), "LOS");
  assert.equal(nearest(cfg.airports, [0, 0], 8), null);
});

test("a quiet first run still creates the file, later quiet runs do not", () => {
  const now = Date.now(), S = blank(now);
  const h = material(S);
  assert.equal(shouldWrite(h, h, Date.parse(S.updated), now, false), true);
  assert.equal(shouldWrite(h, h, now - 10 * 60000, now, true), false);
  assert.equal(shouldWrite(h, h, now - 56 * 60000, now, true), true);
  assert.equal(shouldWrite(h, h + "x", now, now, true), true);
});
