"use strict";
const FILES = { flights: "flights.json", wire: "wire.json" };
module.exports = async (req, res) => {
  const name = FILES[String((req.query && req.query.f) || "")];
  if (!name) { res.status(400).json({ error: "unknown file" }); return; }
  try {
    const r = await fetch("https://raw.githubusercontent.com/occeansc/drovj/tracker/" + name, { headers: { "user-agent": "drovj (drovj.vercel.app)" } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const j = await r.json();
    res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
    res.status(200).json(j);
  } catch {
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ error: "history unavailable" });
  }
};
