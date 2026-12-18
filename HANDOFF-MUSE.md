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
4. **Date everything honestly, and update checked dates every refresh.** `fresh.date` is the date of the reading; if a number is old, leave its reading age old. Separately, every daily refresh must set `fresh.checked` to today on every reading dial reviewed (fuel, delays, industry) and `fresh.date` to today on every `checked` dial reviewed (fleet, routes, competitors), even when nothing changed. Also update `meta.baseline` and any "at/as of <date>" text in `watch.open` for items rechecked. Never leave a stale checked date in the data after a check; reading age and checked date are different facts. Display rule (Isaac, 17 Dec 2026): checked dates stay in the data and are not shown on dial cards or section headers, because the Today hero stamp already says when the last check happened. Cards show only a reading's age where it matters (for example fuel "7 days old", delays "3 months old").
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


## Live tracker (set up once, then it runs itself)

What it is: the Live tab shows which ValueJet aircraft are in the air now, and flights seen today, this week, month and quarter. Live positions are fetched server-side by `api/live.js` (a Vercel function) from public ADS-B services, because they send no CORS headers and the browser cannot read them directly. The browser asks `/api/live?regs=...`; the function tries adsb.lol, airplanes.live, then adsb.fi, and returns only watched registrations and FVJ-callsign aircraft. The service worker must never cache `/api/`. The totals come from a small log (`flights.json`) that a GitHub Action writes to a branch called `tracker` every 10 minutes (`.github/workflows/track.yml`, logic in `scripts/track.mjs`).

Set up, once:
1. GitHub, repository Settings, Actions, General, Workflow permissions: choose "Read and write permissions".
2. Actions tab, choose "Track fleet", then "Run workflow". Confirm a `tracker` branch appears with a `flights.json` file. The first run now always writes the file, even when no aircraft are flying. If no branch appears, open the run log: the line "No aggregator answered" means the flight data services were unreachable from GitHub that time, and the next run retries.
3. Vercel: `vercel.json` in this repo switches off deployments for the `tracker` branch, so the 10 minute log never triggers a build. Check the Vercel dashboard shows no deployments from `tracker` after a few runs. If it does, add the branch to the project's ignored branches.
4. Open the Live tab. The first day or two will show short totals; it says "Tracking since" the date the log started.

Looking after it:
- Aircraft to watch live in `tracking.watch` in `data/data.js` (registration and ICAO type code such as B738, CRJ9, CRJX, CRJ7). Registrations in `dials.fleet` are added automatically. The tracker also adds any aircraft seen using the FVJ callsign, so a new aircraft appears once it flies. The seed list came from public registers and is a place to look, not a statement that each aircraft is flying. Remove registrations that are confirmed sold or gone.
- Add airports to `tracking.airports` (code, name, latitude, longitude) when a new destination opens. They label the radar and decide route estimates.
- Counts are a floor. Receivers over Nigeria are patchy, so some flights are never seen. Do not quote Live totals as ValueJet's flight count. Say "flights seen on ADS-B".
- If GitHub pauses scheduled workflows after a long quiet spell, re-enable them from the Actions tab.
- Tests: `node --test scripts/track.test.mjs`. `node scripts/validate-data.mjs` checks the tracking block.

## Wording in data

The visible app copy avoids "private", "team" and "we". Keep that in `data/data.js` log and news text too. One existing log line ("No team items found") should be reworded, for example "No people items found", the next time the log is edited.

## Appearance

The app follows the phone's light or dark setting by default. Reference, About has an Appearance switch (Auto, Light, Dark) saved on the device under `drovj-theme`. Theme variables are in `assets/app.css`, with a small script in `index.html` that applies the saved choice before first paint.

## Live design (assets/liveviz.js)

Live sections, top to bottom: Today at a glance (flight strips per corridor, aircraft-in-the-air curve, block hours per in-service aircraft), Today (next flights list), Week rhythm (departures by hour and weekday), Network (route arcs sized by weekly flights), Period ledger (flights and block hours elapsed and remaining, plus the August NCAA figure against the timetable). Everything is derived from `schedule`, `tracking.airports`, `dials.fleet.inService` and `dials.delays`, so keeping the timetable current keeps every chart current. Colour code: solid teal is seen on ADS-B, dashed or hatched amber is scheduled, grey is done. Wording rule for all copy: no "private", "team" or "we", no disclaimers beyond the plain labels. The service worker is v33 and `assets/liveviz.js` is in its core list; bump VERSION when this file changes.

## Live timetable (Muse keeps it current)

Free ADS-B networks see almost no aircraft over Nigeria, so Live is built on the timetable and ADS-B is laid over it. The timetable is the `schedule` block in `data/data.js`: `checked` (date of the last read), `source` (plain words, shown on the page), and `flights`, each `{ "f": "VK200", "o": "LOS", "d": "ABV", "t": ["06:45", "08:00"], "days": "123456", "x": { "6": ["08:00", "09:15"] } }`. Times are Lagos time. `days` are digits, 1 Monday to 7 Sunday. `t` is the usual departure and arrival; `x` lists days with different times (a Monday or Saturday pattern is common). Airport codes must exist in `tracking.airports`.

Weekly job (Monday is best, add to the daily refresh on that day):
1. Read this week's times for each flight number in a public flight status listing for the airline (a flight tracker page per flight number shows Monday to Sunday), and compare with `schedule.flights`. Change times, days and `x` where they differ. Remove flights no longer scheduled, add new ones.
2. Set `schedule.checked` to the day you read it. The validator warns when it is more than 21 days old and the page shows the age.
3. Never fill a gap by guessing. A missing flight is better than a wrong time. Each time on the page is labelled scheduled.

Known gaps in the 17 Dec 2026 seed: Accra and Banjul flights (VK110, VK1100, VK1101), any Jos or Calabar afternoon return (VK611) and the short Lagos to Gateway (GWI) legs of VK203 are not included. VK201 days (Monday to Friday) come from an older listing and its 09:00 departure from a departure board, so confirm both. The Monday times differ from Tuesday to Friday on several flights because the schedule changed on 15 December.

What Live shows from this: flights scheduled today, which are inside their departure and arrival window ("In flight by timetable", dashed amber), and what is still to depart. When a receiver saw a flight, the same row turns solid teal and says Seen with the observed times. Nothing scheduled is ever shown as a tracked position.

Better data later: run "Probe flight data coverage" in the Actions tab at a busy hour (10:00 Lagos). It prints what each free source sees over Lagos, Abuja, Port Harcourt and Kano. If a source shows ValueJet aircraft, add it to the provider list in `api/live.js` and `scripts/track.mjs`. If every source shows zero, the timetable stays the spine.

## Headlines (automatic, with Muse as the editor)

The Updates tab has a Headlines view, and Today has a Headlines card. They fill by themselves: `scripts/wire.mjs` runs inside the Track fleet workflow, reads public news RSS feeds (queries in the `wire` block of `data/data.js`) at most every 45 minutes, and writes `wire.json` to the `tracker` branch. Only headline, publisher, link and time are kept, for 21 days, newest first. They are labelled as publishers' headlines and are not checked. The curated News stays the checked read.

Muse's job here, part of the daily refresh (step 1 of section 3):
1. Open `https://raw.githubusercontent.com/occeansc/drovj/tracker/wire.json` (or the Headlines tab) and scan what arrived since the last update, ValueJet items first.
2. Promote what matters into `news` in `data/data.js` with a sentence of context, the source and the date, the same as any other news item. Headlines that are already covered need no action.
3. Check feed health: in `wire.json`, `feeds` shows `ok: 1` or `ok: 0` with a reason for each query. A feed at `ok: 0` for a day means the query or provider needs attention. Edit the query in `data/data.js`, run `node scripts/validate-data.mjs`, and push.
4. Tune the queries when noise creeps in: `must` (the headline has to match) and `not` (drop if it matches) are patterns per feed, and `firmPattern` marks anything naming ValueJet as the ValueJet tier whatever feed found it.

If the Headlines tab says "not available yet", the Track fleet workflow has not written `wire.json`. Run it once from the Actions tab and read the "Headlines" step log: it prints how many feeds answered. If Google News refuses GitHub's servers the script falls back to Bing News automatically.

## Crash Course quiz

`data/quiz.js` holds two self-check questions per section (`window.DROVJ_QUIZ`, keyed by section id, options `o`, correct index `a`, explanation `why`). Questions are conceptual so monthly figure refreshes do not break them. When you change what a section says, re-read its two questions. The validator checks shape and that every key is a real section id.

## Course text to double check

A review pass flagged these in `data/course.js`. They have not been checked against sources yet, so treat each as a question and not a finding.
- 3.2 says "three fleet types", while 3.4 lists CRJ700, CRJ900, CRJ1000 and the 737-800.
- 3.4: the August baseline already counts one 737-800, yet 5N-CFZ is described as entering service in October.
- 4.5 mentions "the KWAM1 episode", which 3.9 does not name.
- 1.1: IATA is said to have halved the profit forecast, then "cut again" to 21.6 billion dollars. Half of 41 billion is about 20.5.
- 2.2: 14 active of about 150 registered is about 9 percent, and the text says near 7.
- 1.9: 300 million dollars at 2.10 dollars a passenger implies about 143 million passengers, against 113 million stated.
- 3.1 says ValueJet opened a West African regional network, while 3.5 and 3.9 say Cotonou and Malabo are suspended or dropped.
- 2.6 and 4.1 give different Jet A1 peaks (2,700 to 3,300 against near 2,900), and 2.6 mentions Dangote at 1,650 in May.
- 2.6: "only six of 54 charges" are visible to passengers, but about eight are then listed.
- 1.9: "Ethiopian's rivals" reads oddly. 4.2 says United Nigeria signed for six 737-800s, and 3.4 gives no number.
