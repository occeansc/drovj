# Handoff notes for Muse

DROVJ (Daily Read on ValueJet) is a static web app. Muse owns two jobs: create the GitHub repository, then refresh the data every day. Nothing else needs to change day to day. There is no build step and no server.

Handoff state: data last updated 2026-12-16. The app was tested in a desktop browser, on simulated phone screens, offline and with changing data. It has **not** been tested on a real iPhone or on live GitHub Pages yet. Do those two checks first (section 2).

## 1. Create the repository

1. Create a repository named `drovj` (any name works, all paths are relative). Unzip this package and push its contents to the root of the `main` branch. `.nojekyll` and `.github/` must come along, so include hidden files.
2. Settings, Pages, Source "Deploy from a branch", branch `main`, folder `/ (root)`. The site appears at `https://<account>.github.io/drovj/` within a minute or two.
3. Visibility: private repositories can publish Pages only on paid GitHub plans. On a free plan the repo has to be public. The content is public-source briefing material, but confirm with the owner before choosing. Do not pick public without asking.
4. Confirm the "Validate data" Action ran green on the first push.

## 2. Check it works (once)

- Open the live URL on desktop. All five pages load, no console errors, fonts render (serif headings).
- On an iPhone in Safari: Share, Add to Home Screen. The icon is an airplane. It opens full screen, the top status bar sits on a dark band, the bottom tab bar clears the home indicator. Turn on airplane mode and reopen: it should still show the last data.
- If anything fails, report it. Do not patch the code without telling the owner.

## 3. The daily refresh

All content lives in `data/data.js`. Edit only that file on a normal day. Total time target: 20 to 30 minutes.

### Steps

1. Scan the sources in section 4. Capture only what is new since the last update.
2. Edit `data/data.js` (what to touch is in section 5).
3. Run `node scripts/validate-data.mjs`. It must print `data.js ok`. Fix every error. Read every warning.
4. Open the site locally (`python3 -m http.server`, then http://localhost:8000) and look at Today and Dials. Check the numbers against the sources one more time.
5. Commit and push to `main`. Message format: `Daily update 2026-12-17`. Open apps pick up the change within 30 minutes, or immediately on refresh.

### What to touch each day

- `meta.updated`: today's date, `YYYY-MM-DD`.
- `meta.read`: the one paragraph at the top of Today. Rewrite it so it is true today. Three to five sentences: what moved in fuel, delays, fleet or routes, competitors, and the wider industry. It must match the dials.
- Any dial whose number changed. Update the figure and set that dial's `fresh.date` to the date of the **reading** (not the date you typed it) and `fresh.kind` to `reading` (a published number) or `checked` (you looked and confirmed the state).
- `news`: add each new item (fields in section 6). Every item needs `scope`, `added` (today) and a working `url`.
- `log`: one line for each material change you made today, newest first not required (the app sorts).
- `watch.dates`: dated events with a countdown. Add new ones, delete past ones after about a week.
- `watch.open`: open questions. Remove an item when it resolves, add new unverified items. Say what is unknown.
- `team`: people updates, when there are any. The People tab appears automatically once the list is not empty.

### What not to touch

- The `glossary` array. It is word for word and the owner controls it.
- Any file other than `data/data.js`, unless the owner asks. If you must change code (`index.html`, `assets/`, `manifest.webmanifest`, icons), installed apps pick the change up on their next open (code and data are fetched network-first, so no version bump is needed).

## 4. Where to look, by tier

Check each tier daily. The validator warns when a tier goes 30 days with no news, but aim for something fresh every week at each level.

**ValueJet (scope `firm`)**
- ValueJet official channels (Instagram, website, press).
- NewsAero, Leadership and BusinessDay aviation sections for fleet, routes and operations.
- Flight tracking and fleet registers for registrations 5N-CFZ, 5N-CFY, 5N-CGA.

**Nigeria (scope `nigeria`)**
- NCAA statistics and releases (delays and cancellations tables, notices). Watch for the September to November table, still unpublished at handoff.
- Federal Ministry of Aviation announcements, V-Pass and NIN boarding rules.
- FAAN, NAMA, NiMet notices that affect operations.
- Jet A1 price: Leadership, BusinessDay, Punch, operator statements. Record the price and the date it was quoted.
- Competitors: Air Peace, United Nigeria, Overland, Aero Contractors, Ibom Air, Cally Air, Gateway Air.

**Africa (scope `africa`)**
- AFRAA (afraa.org): assembly outputs, quarterly traffic and routes reports.
- IATA Africa and Middle East commentary and monthly passenger demand releases by region.
- SAATM progress and signatory count.
- Airline and route news from major African carriers when it affects the Nigerian market, especially Accra, Banjul, Libreville, Abidjan, Monrovia, Cotonou, Douala and Malabo.

**Global (scope `global`)**
- IATA press room: monthly passenger demand, the June and December industry outlooks, the fuel monitor.
- Boeing and Airbus delivery and supply chain news that affects the 737 and CRJ fleets and lessors.
- Fuel and geopolitics that move jet fuel prices.

Update `dials.industry` only when a new outlook or report is released (IATA twice a year, AFRAA assemblies and quarterly reports). Quote the figure exactly as published, link the source, and set `fresh.date` to the publication date.

## 5. Standards (these are not optional)

1. **No invented figures.** Every number comes from a source. A number you calculate from sourced numbers is allowed (for example a percentage change), calculated exactly. If you cannot source it, leave it out or put it in `watch.open` as unverified.
2. **Public sources only.** Do not use leaked, private or internal material.
3. **Actual versus announced.** Never present a promise, a claim or an unverified report as fact. Use the right status: routes are `operating`, `unverified`, `suspended`, `announced`, `dropped` or `target`. Aircraft are in `inService` only when they are flying commercially. Arrived but not flying, or still abroad, belongs in `pipeline`.
4. **Date everything honestly.** `fresh.date` is the date of the reading. If a number is old, leave it old. The app flags readings older than 45 days on its own. Do not refresh a date without a new reading.
5. **Conflicts between sources.** Say so in the dial `notes` and keep the more conservative figure. Prefer the primary source (regulator, company, IATA) over a re-report.
6. **Copyright.** Write news items in your own words, one sentence. Do not paste headlines or paragraphs. Always link the source.
7. **House style.** Plain, short sentences. No em dashes or en dashes anywhere (use "to" for ranges). No middle dots. No hype words. No boilerplate disclaimers.
8. **Private individuals.** Do not add personal information about private people. Named executives only as they appear in public company or press material.

## 6. Data formats

Keep `data/data.js` as `window.DROVJ_DATA = { ... };`. Strings in double quotes, no trailing commas, no comments inside the object.

News item (all fields required):

```json
{"date": "2026-12-16", "scope": "nigeria", "source": "BusinessDay", "url": "https://...", "added": "2026-12-16", "text": "One sentence in your own words."}
```

`scope` is one of `firm`, `nigeria`, `africa`, `global`. Optional extras: `"via": "1stafrika.com"` (when the link is a republished copy) and `"social": true` (for social media posts).

Log item:

```json
{"date": "2026-12-16", "section": "fuel", "added": "2026-12-16", "text": "What changed.", "source": "Leadership", "url": "https://..."}
```

`section` is one of `fuel`, `delays`, `fleet`, `competitors`, `industry`, `news`, `team`. `source` and `url` are optional but preferred.

Team item (shows a People tab and a section on Today):

```json
{"date": "2026-12-16", "name": "Name or team", "text": "What happened.", "added": "2026-12-16", "url": "https://..."}
```

Watch item with a date, or a month when the day is unknown:

```json
{"date": "2026-12-31", "title": "V-Pass integration deadline", "text": "One sentence.", "dial": 4}
{"month": "2027-03", "title": "Airline liquidity warning", "text": "One sentence.", "dial": 1}
```

Open question:

```json
{"title": "5N-CFY entry into service", "text": "What is known and what is not.", "dial": 3}
```

`dial` is 1 Jet A1, 2 delays, 3 fleet and routes, 4 competitors, 5 industry context. It controls where the item links.

Fuel reading: update `dials.fuel.lagos`, `inland` (low and high), the `series` entry for today, `fresh`, and the warning if it changed. Delays: when NCAA publishes a new table, replace `rows`, `period`, `published` and `fresh`, and update the notes that say the next table was not found. Fleet and routes: edit the lists, never delete history from `log`.

## 7. How the app uses the dates

- **New since your last visit** on Today compares each item's `added` date to the user's last visit. A wrong `added` date means items show as new again or never show. Always set it to the day you added the item.
- **Coming up** shows `watch.dates` from 7 days ago onward, with a live countdown.
- The reading age on each tile comes from `fresh.date`.

## 8. If something breaks

- Validator error: fix the line it names. Do not push with errors.
- Page is blank after a push: the file probably has a syntax error. Run `node scripts/validate-data.mjs`, or `node --check data/data.js`. Revert the last commit if you cannot fix it fast.
- Users do not see an update: they get it on the next open or within 30 minutes. Pull to refresh does not exist, use the refresh button on Today. The service worker serves the last good data if the network fails.
- Wrong data went live: fix and push again. If the problem is serious, revert the commit first, then fix.
- Do not delete `.nojekyll` or the `icons/` and `splash/` folders. iPhone installs depend on them.

## 9. Handoff checklist

- [ ] Repo created, Pages live, Action green
- [ ] iPhone install tested by the owner, airplane icon shows, works offline
- [ ] First daily refresh done and pushed
- [ ] Owner has the live link and knows to add it from Safari
- [ ] Open questions in `watch.open` reviewed, anything resolvable resolved with sources

At handoff the open questions were: 5N-CFY entry into service, 5N-CGA delivery, Kano and Yola status, the Libreville, Abidjan and Monrovia launches, the NCAA September to November table, and the third CRJ1000.

Questions about scope or standards go to the owner. When the sources disagree, say so in the data rather than choosing silently.


## Writing `meta.read`

Today shows only the first two or more sentences of `meta.read` (about 330 characters), and the rest sits behind "Read more". Put the key message in the first two sentences, keep the whole paragraph under about 420 characters, and write plain sentences ending in a full stop.

## Crash Course (Reference tab)

The Aviation Crash Course lives in `data/course.js` as `window.DROVJ_COURSE = {updated, title, subtitle, intro:[paragraphs], parts:[{title, sections:[{id, title, paras:[...]}]}]}`. It is lazy-loaded only when the Crash Course tab opens, so daily load is unaffected. The reading experience (hero, progress, search, bookmarks, font size, in-place glossary sheets) is code in `assets/app.js` and `assets/app.css`; glossary terms are matched from the glossary in `data/data.js` at render time, first mention per section, so definitions always match the glossary and the glossary itself stays word for word.

Monthly refresh (1st of the month): edit only `data/course.js`, keep the structure above exactly, update `updated`, validate with `node --check data/course.js` and `node scripts/validate-data.mjs`, push only that file. Section ids and titles drive read progress and bookmarks on devices, so keep existing ids stable when editing text.

## Refresh pipeline verification (16 Dec 2026)
Pipeline: cron, push helper/token, Vercel deploy, page fetch, service worker. Data and code are network-first with no-store in sw.js (v13), course.js loads cache-busted. After every push, fetch the live data file (https://drovj.vercel.app/data/data.js or data/course.js) and confirm the updated date matches what was pushed before reporting success. Never assume a push is visible.
