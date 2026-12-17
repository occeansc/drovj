import test from "node:test";
import assert from "node:assert/strict";
import { parseRss, merge, collect, blank, feedUrls, decode } from "./wire.mjs";
import { loadConfig } from "./wire.mjs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const NOW = Date.parse("2026-12-17T10:00:00Z");
const rfc = ms => new Date(ms).toUTCString();
const google = items => `<?xml version="1.0"?><rss><channel>${items.map(i => `<item><title>${i.t}</title><link>${i.u}</link><pubDate>${rfc(i.d)}</pubDate><source url="https://x.example">${i.s}</source></item>`).join("")}</channel></rss>`;
const bing = `<rss><channel><item><title>Airline adds Abuja flights</title><link>http://www.bing.com/news/apiclick.aspx?ref=FexRss&amp;url=https%3a%2f%2fexample.com%2fa%3fx%3d1&amp;c=1</link><pubDate>${rfc(NOW - 3600e3)}</pubDate><News:Source>Example Daily</News:Source></item></channel></rss>`;

test("decodes entities and CDATA", () => {
  assert.equal(decode("<![CDATA[Tom &amp; Jerry &#39;fly&#39;]]>"), "Tom & Jerry 'fly'");
});
test("Google style items drop the publisher suffix from the title", () => {
  const r = parseRss(google([{ t: "ValueJet adds a route - BusinessDay", u: "https://news.google.com/rss/articles/abc", s: "BusinessDay", d: NOW - 7200e3 }]));
  assert.equal(r.length, 1); assert.equal(r[0].t, "ValueJet adds a route"); assert.equal(r[0].s, "BusinessDay");
});
test("Bing style items give the real article address", () => {
  const r = parseRss(bing);
  assert.equal(r[0].u, "https://example.com/a?x=1"); assert.equal(r[0].s, "Example Daily");
});
test("items without a date or link are ignored", () => {
  assert.equal(parseRss("<rss><item><title>x</title></item></rss>").length, 0);
});
const cfg = { keepDays: 21, cap: 150, firmPattern: "value\\s?jet|cally air" };
test("merge tags the firm tier from the headline, filters and dedupes", () => {
  const fN = { tier: "nigeria" }, fF = { tier: "firm", must: "value\\s?jet" };
  const fresh = [
    { t: "ValueJet starts Owerri flights", s: "Punch", u: "https://a.example/1", d: NOW - 3600e3, f: fN },
    { t: "ValueJet starts Owerri flights", s: "FlightGlobal", u: "https://b.example/1", d: NOW - 7200e3, f: fN },
    { t: "Value Jet shoes sale in Texas", s: "Local", u: "https://c.example/1", d: NOW - 100e3, f: { tier: "firm", must: "airline" } },
    { t: "Old story that should expire", s: "Punch", u: "https://a.example/2", d: NOW - 40 * 864e5, f: fN },
    { t: "NCAA publishes traffic table", s: "BusinessDay", u: "https://a.example/3", d: NOW - 5 * 3600e3, f: fN }
  ];
  const S = merge(blank(NOW), fresh, cfg, NOW);
  assert.equal(S.items.length, 2);
  assert.equal(S.items[0].k, "firm"); assert.equal(S.items[0].s, "FlightGlobal"); assert.equal(S.items[0].d, NOW - 7200e3);
  assert.equal(S.items[1].k, "nigeria");
});
test("a second merge keeps earlier items that fell out of the feeds", () => {
  const S = merge(blank(NOW), [{ t: "Earlier headline about fares", s: "Punch", u: "https://a.example/9", d: NOW - 86400e3, f: { tier: "nigeria" } }], cfg, NOW);
  merge(S, [], cfg, NOW + 3600e3);
  assert.equal(S.items.length, 1);
});
test("collect falls back to Bing when Google fails, and reports a dead feed", async () => {
  const fetchText = async url => { if (url.includes("news.google")) throw new Error("HTTP 429"); if (url.includes("q=dead")) throw new Error("HTTP 500"); return bing; };
  const { items, status } = await collect({ feeds: [{ id: "a", tier: "nigeria", q: "x" }, { id: "b", tier: "africa", q: "dead" }] }, NOW, fetchText);
  assert.equal(items.length, 1); assert.equal(status.a.ok, 1); assert.equal(status.b.ok, 0);
});
test("feed urls ask for the window", () => assert.match(feedUrls({ q: "ValueJet", days: 14 })[0], /when%3A14d/));
test("config in data.js is usable", () => {
  const c = loadConfig(join(dirname(fileURLToPath(import.meta.url)), ".."));
  assert.ok(c.feeds.length >= 4); c.feeds.forEach(f => assert.ok(f.id && f.tier && f.q));
});
