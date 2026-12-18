# DROVJ

> Running this repo or the daily refresh? Start with [HANDOFF-MUSE.md](HANDOFF-MUSE.md).

Daily Read on ValueJet. A briefing tool, built from public sources. It runs as a static site and installs on an iPhone like an app.

The first page, **Today**, holds only what changes: the read, the four key numbers, what is coming up, open questions, the latest news, a "Beyond Nigeria" feed of global and African items, and a term of the day. Everything static lives under **Reference**.

## Pages

| Page | What it holds |
| --- | --- |
| Today | The read, key numbers, a live fleet line, new since your last visit, coming up, open questions, latest news, term of the day, Keep learning, Brief me |
| Live | Today as flight strips by corridor with an aircraft-in-the-air curve, the timetable list with Seen marks, an hour by weekday departure heatmap, a route network map, and a period ledger (today, week, month, quarter, year) |
| Dials | Jet A1 price, flight delays, fleet and routes, competitors, plus industry context for Global and Africa, each with a one-line summary |
| Updates | News, People (only when there are entries), the data log, Saved items |
| Search | One search over news, log, fleet, routes, dials, live and the glossary, with ready answers. Open it from the magnifier at the top of any page, or the Search button on Today |
| Reference | The 49-term glossary (word for word), the Aviation Crash Course (with self-check questions, links into the dials, and a short route) and About |

## Put it online (Vercel)

The site is deployed from the `main` branch on Vercel, which also runs the `api/live.js` function the Live tab needs. Push to `main` and it updates within a minute. Static hosting alone (for example GitHub Pages) shows the app but not live positions, because `/api/live` would not exist. Every path in the app is relative.

## Install on iPhone

1. Open the site in **Safari**.
2. Tap Share, then **Add to Home Screen**, then **Add**.

DROVJ opens full screen with its own icon and splash screen, and works offline from the last data it loaded. The app checks for new data when it opens, when you return to it, and every 30 minutes. The refresh button checks on demand.

## Update the data each day

All content is in `data/data.js`. Edit it, then commit and push. Open apps pick the change up on their next check.

Things to touch on a normal day:

- `meta.updated` (today's date) and `meta.read` (the one paragraph on Today).
- Any dial whose number changed. Set its `fresh.date` to the date of the reading, and `kind` to `reading` or `checked`.
- Every news item carries a `scope`: `firm` (ValueJet), `nigeria`, `africa` or `global`. The validator warns when a tier has gone 30 days without news.
- `dials.industry` for the global and Africa figures (IATA, AFRAA and similar). Each stat is a figure quoted from its source, with the source linked.
- New items in `news`, `team` or `log`. Give each an `added` date (today). That is what drives "New since your last visit".
- `watch.dates` for dated events and `watch.open` for open questions. Remove items when they resolve.

Check the file before you push:

```
node scripts/validate-data.mjs
```

A GitHub Action runs the same check on every push that touches `data/`.

House rules the validator enforces: valid dates, http(s) links, known route statuses, and no em or en dashes in the copy. The glossary is kept word for word.

## When you change code

Installed apps fetch code and data network-first (3 second timeout, then the saved copy), so deploys need no version bump. Offline still works from the last saved copy.

## Files

```
index.html            the app shell
assets/app.css        styles (light and dark)
assets/app.js         the app
assets/fonts/         Source Serif 4 and Inter (OFL licence)
data/data.js          all content
manifest.webmanifest  install details
sw.js                 offline support
icons/, splash/       app icon and iPhone launch screens
scripts/              data validator, fleet tracker and its tests
data/course.js        Crash Course text (loaded when needed)
data/quiz.js          Crash Course self-check questions
assets/live.js        the Live page (data, state, timetable list)
assets/liveviz.js     Live charts: flight strips, heatmap, route network, period ledger
.github/workflows/    validate.yml (checks) and track.yml (fleet log every 10 minutes)
vercel.json           stops Vercel deploying the tracker branch
```

Tests: `node scripts/validate-data.mjs` and `node --test scripts/track.test.mjs`.

No build step, no dependencies. To try it locally: `python3 -m http.server` in this folder, then open `http://localhost:8000`.


## Navigation details

- The Today paragraph shows a lead with Read more.
- Each tab remembers its scroll position; tapping the active tab returns to the top.
- On phones, pull down at the top of any page to refresh.
- A new version is applied the next time the app is opened.

## Live

Live positions come from public ADS-B aggregators by aircraft registration (adsb.lol first, then airplanes.live and adsb.fi), asked server-side by `api/live.js` because those services send no CORS headers for the browser. Day, week, month and quarter totals come from a log that `.github/workflows/track.yml` writes every 10 minutes to the `tracker` branch. Setup is in [HANDOFF-MUSE.md](HANDOFF-MUSE.md), section "Live tracker".

Headlines come from public news RSS feeds, collected every hour or so by `scripts/wire.mjs` into `wire.json` on the same `tracker` branch and shown in Updates and on Today. Muse reviews them daily and promotes the important ones into the curated news (HANDOFF-MUSE.md, section "Headlines").

Live is built on the timetable in `data/data.js` (`schedule`), which Muse re-reads weekly (HANDOFF-MUSE.md, "Live timetable"). Scheduled flights are always labelled scheduled. ADS-B adds a Seen mark and positions only where a receiver saw the aircraft, which is rare over Nigeria. `scripts/probe.mjs` (Actions, "Probe flight data coverage") checks what each free source can see.

Live charts are drawn only from `schedule`, `tracking.airports`, `dials.fleet` and `dials.delays`. Month, quarter and year figures are the current weekly timetable repeated, not a count of past flights, and each is labelled "at the current timetable". There is no delay by time of day chart because no such data exists.

Everything on Live that is marked seen is observed, never announced. A flight is counted only when a receiver saw the aircraft, so totals are a floor and not a count of every flight.
