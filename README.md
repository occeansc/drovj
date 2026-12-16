# DROVJ

> Running this repo or the daily refresh? Start with [HANDOFF-MUSE.md](HANDOFF-MUSE.md).

Daily Read on ValueJet. A private daily briefing for the team, built from public sources. It runs as a static site and installs on an iPhone like an app.

The first page, **Today**, holds only what changes: the read, the four key numbers, what is coming up, open questions, the latest news, a "Beyond Nigeria" feed of global and African items, and a term of the day. Everything static lives under **Reference**.

## Pages

| Page | What it holds |
| --- | --- |
| Today | The read, key numbers, new since your last visit, coming up, open questions, latest news, term of the day, Brief me |
| Dials | Jet A1 price, flight delays, fleet and routes, competitors, plus industry context for Global and Africa, each with a one-line summary |
| Updates | News, People (only when there are entries), the data log, Saved items |
| Search | One search over news, log, fleet, routes, dials and the glossary, with ready answers |
| Reference | The 49-term glossary (word for word) and About (how to read it, sources, install steps) |

## Put it online (GitHub Pages)

1. Create a **private** repository and push this folder to the `main` branch.
2. In the repository, open Settings, then Pages. Set Source to "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Wait a minute. The site is at `https://<your-account>.github.io/<repository>/`.

Private repositories can publish Pages on paid GitHub plans. On a free plan the repository has to be public, so check what your team is comfortable with before pushing. Every path in the app is relative, so it works under any sub-path.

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
scripts/              data validator
```

No build step, no dependencies. To try it locally: `python3 -m http.server` in this folder, then open `http://localhost:8000`.


## Navigation details

- The Today paragraph shows a lead with Read more.
- Each tab remembers its scroll position; tapping the active tab returns to the top.
- On phones, pull down at the top of any page to refresh.
- A new version is applied the next time the app is opened.
