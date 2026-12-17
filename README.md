# Never Finished
### A weekly running route through Ghent

An experimental digital journal. Every week I run a different route from the
same front door, **Ottergemsesteenweg 131, 9000 Gent**, and every week the run
becomes a new web edition that tests one property of the web.

**One subject. Seven different web experiences. One ever-growing archive.**

| # | Edition | What the web is doing |
|---|---|---|
| 01 | Text only, exactly one screen | Every word is sized by code to fill its grid cell exactly, on any screen. No images, no scroll. |
| 02 | Photographs determine the layout | Photos are measured (shape, colour, brightness, how much they stand out) and the page is built from those numbers. |
| 03 | Mobile and desktop, two readings | Phone: one moment per screen, dark, sequential, with my pulse. Desktop: map, chart and log, linked together. |
| 04 | The click must mean something | You only see *when*. Each click plays the sound of that moment, generated from the run data, and only then reveals where and why. |
| 05 | The page is one day | Top = 00:00, bottom = 23:59. The sky is calculated from the sun's real position over Ghent at every scrolled minute. |
| 06 | The page is a map | The whole page is Ghent at a fixed scale; every element sits at its own latitude/longitude. |
| 07 | Time changes the page | Your local clock picks one of four different pages, a rule of chance picks a note every hour, and the letterforms change by the minute. |

**All at once** (`/combined/`) puts every edition together as one run. The
seven Sundays are chained back to back into one 64.3 km run from the same
door, and scrolling is running: a shared map of Ghent, a sky calculated for
each run's real date and time, and a clock follow the kilometre you are
reading. Each chapter keeps its own edition's typefaces, colours and
experiment, and can open the original edition untouched. The finale runs all
seven routes at once, at their real relative speeds.

The **overview** (the home page) follows the clock too. By day it's a ledger,
at dawn and in the evening a tally of numbers, and at night just the routes
drawn on top of each other from the front door.

---

## Folder structure

```
never-finished/
├── index.html                ← the overview (home page)
├── overview/                 ← the overview's own CSS and JavaScript
│   ├── overview.css
│   └── overview.js
│
├── edition-01/               ← one folder per edition, fully independent
│   ├── index.html
│   ├── style.css
│   └── main.js
├── edition-02/ … edition-07/ (same three files; 04 also has sound.js)
│
├── combined/                 ← "All at once": every edition as one run
│   ├── index.html
│   ├── style.css             ← each chapter dressed as its own edition
│   ├── main.js               ← scroll → kilometre → map, sky, clock, finale
│   └── chapters.js           ← one small builder per edition
│
├── data/                     ← ALL running data lives here
│   ├── start.js              ← the front door (address + coordinates)
│   ├── editions.js           ← the list of editions (the overview reads this)
│   ├── ghent.js              ← simple map data: water, parks, landmarks
│   ├── routes/
│   │   ├── route-01.js       ← one file per week: stats, route, notes, photos
│   │   └── … route-07.js
│   └── lib/
│       ├── run.js            ← maths: duration from pace, distances, turns
│       └── sun.js            ← sun position, sunrise and sunset
│
├── assets/
│   ├── photos/edition-02/    ← photos (placeholders for now)
│   ├── photos/edition-05/
│   ├── photos/edition-06/
│   ├── audio/edition-04/     ← your sound recordings (optional)
│   └── fonts/                ← self-hosted typefaces (all open source)
│
├── tools/
│   ├── check-data.js         ← checks that your numbers add up
│   ├── gpx-to-coordinates.html ← turns a GPX export into route coordinates
│   └── edition-template/     ← a bare starting point for a new week
│
├── package.json              ← only two shortcuts: npm run check / npm run serve
└── .nojekyll                 ← tells GitHub Pages to serve files as they are
```

No build step, no frameworks, no dependencies. Plain HTML, CSS and JavaScript
modules, so GitHub Pages serves the folder exactly as it is.

---

## 1. Where each edition is stored

Each edition is a folder at the top level: `edition-01/` to `edition-07/`.
The folder name is also its web address: `…/edition-03/`.

## 2. Which files to open to edit one edition

Open the edition's folder. Every edition has the same three files:

- `index.html`: the structure (and a comment at the top explaining the idea)
- `style.css`: the look: fonts, colours, layout
- `main.js`: the behaviour: it reads the route data and builds the page

Editing these never affects another edition.

## 3. Where to add your own photographs

Put them in `assets/photos/edition-02/` (or `-05/`, `-06/`).
Every image there now is a generated **placeholder** (it says so in the corner).

- Easiest: give your photo **exactly the same file name** as a placeholder and overwrite it.
- Or add new files and list them in the route file (`data/routes/route-02.js` → `photos`).

Edition 02 measures whatever you give it. Add or remove photos, use any
proportions, and the layout rebuilds itself. See `assets/photos/README.md`.

Sounds for edition 04: see `assets/audio/edition-04/README.md`. Until you add
recordings, the page generates the sounds itself.

## 4. Where to change statistics and route information

Everything about a run is in **one file per week**: `data/routes/route-01.js` etc.

```js
distanceKm: 6.71,       // watch distance
paceSecPerKm: 337,      // 5:37 min/km → write minutes × 60 + seconds
avgHeartRate: 149,
elevationGainM: 14,
turns: { left: 6, right: 11 },
observation: '…',       // the main sentence
observations: [ { km: 1.4, place: 'Citadelpark', text: '…' } ],
coordinates: [ [51.0336, 3.7263], … ],   // [latitude, longitude]
```

**Running time is never typed in.** It is always calculated as distance × pace,
so it can't contradict the other numbers.

After editing, check that everything still adds up:

```bash
npm run check
```

It tells you, per route, the calculated time, whether the route starts and
ends at the door, whether the turn counts match the line, and whether the
per-km splits (edition 03) average out to the pace.

**About the data.** The seven routes are realistic but *illustrative*. The
coordinates are hand-traced along real Ghent streets (accurate to roughly
50–100 m), not GPS recordings, and the statistics are believable estimates for
a steady ~5:30/km runner. To use your real runs, export a GPX file from your
watch or app and open `tools/gpx-to-coordinates.html` in your local preview.
It gives you a `coordinates` block and the real distance to paste in. The
front door's coordinates are in `data/start.js`; check them against a map app
and correct them if needed.

## 5. How to preview the website locally

The pages use JavaScript modules, which browsers only load from a web server,
so double-clicking `index.html` **won't** work. Two easy options:

**Option A: VS Code extension (easiest)**
1. In VS Code, open the Extensions panel (the four-squares icon on the left).
2. Search for **Live Server** (by Ritwick Dey) and install it.
3. Right-click `index.html` → **Open with Live Server**. Your browser opens the site and reloads whenever you save.

**Option B: terminal**
1. In VS Code: menu **Terminal → New Terminal**.
2. Type `python3 -m http.server 8000` (on Windows maybe `python -m http.server 8000`) and press Enter.
3. Open <http://localhost:8000> in your browser. Stop the server with `Ctrl + C`.

## 6. How to reach the overview and each edition

- Overview: `http://localhost:8000/`
- An edition: `http://localhost:8000/edition-04/`

**Testing the time-based pages.** The overview and edition 07 follow your
clock. To see another time without waiting, add `?time=` to the address:

- `http://localhost:8000/?time=23:30`: the overview at night
- `http://localhost:8000/edition-07/?time=06:15`: edition 07 at dawn

This is a developer preview only. Nothing on the page offers it to visitors.

## 7. How to commit and push changes to GitHub

A *commit* is a saved snapshot of your project; *pushing* sends it to GitHub.

**With the VS Code buttons**
1. Click the **Source Control** icon on the left (three dots joined by lines).
2. You'll see the changed files. Hover over "Changes" and click **+** to stage all of them.
3. Type a short message at the top, e.g. `Add edition 08`.
4. Click **Commit**, then **Sync Changes** (or **Push**).

**With the terminal**
```bash
git add .
git commit -m "Add edition 08"
git push
```

## 8. How to publish with GitHub Pages

Do this once:
1. On github.com, open your repository → **Settings** → **Pages** (left menu).
2. Under *Build and deployment*, set **Source** to **Deploy from a branch**.
3. Choose branch **main** and folder **/ (root)**, then **Save**.
4. Wait a minute or two. Every later push republishes the site automatically.

All links in the site are relative (`../`, `edition-01/`), so they work at the
GitHub Pages address without any changes.

## 9. How to find the live website

After publishing, the address appears at the top of **Settings → Pages**
("Your site is live at …"). It looks like:

```
https://<your-username>.github.io/<repository-name>/
https://<your-username>.github.io/<repository-name>/edition-01/
```

The **Actions** tab of your repository shows each publish and whether it worked.

## The combined edition ("All at once")

- Address: `…/combined/` (also linked from the overview).
- It reads the same `data/editions.js` and route files as everything else, so
  **a new week joins it automatically**. It shows up as a new chapter with its
  route, numbers and notes, and on the shared map.
- If you want the new week to bring its own signature experiment into the
  combined run, add a small builder for it in `combined/chapters.js` (look at
  `ch07` as an example, and register it in `BUILDERS`). Without one, the
  `generic` builder is used, which works fine.
- It never changes the edition folders. It reuses their data, fonts and photos,
  and edition 04's sound engine (`edition-04/sound.js`), and it shows each
  original edition as it is in a window ("look inside") or on its own page.
- Its map colour for a new edition is picked automatically; to choose one, add
  it to `COLOURS` at the top of `combined/main.js`.
- `?time=23:30` works here too (for chapter 07 and the intro).

## 10. How to add a new edition next week

Old editions never change. You only **add**:

1. **Data.** Copy `data/routes/route-07.js` to `data/routes/route-08.js` and fill in the new run (date, distance, pace, heart rate, notes, coordinates).
2. **Page.** Copy `tools/edition-template/` to the project root and rename it `edition-08/`. In its `main.js`, change `route-XX` to `route-08`. Then design the edition however you like.
3. **Archive.** Open `data/editions.js` and add one import line and one entry:
   ```js
   import route08 from './routes/route-08.js';
   // …
   { number: 8, path: 'edition-08/', focus: 'Your focus here', property: 'what the web does', route: route08 },
   ```
4. Run `npm run check`, preview locally, then commit and push.

The overview builds itself from `data/editions.js`. Its ledger, tally and
night map have no fixed number of slots, so they keep working at 100 editions
and beyond. A few house rules keep old editions untouched:

- Editions import their own route file directly, never another week's.
- Treat `data/lib/` and `data/ghent.js` as *append-only*: add new things, don't change existing ones.
- Editions link only back to the overview, never "next/previous", so an old edition never needs updating when a new one appears.

---

## Notes

- **Fonts** (all SIL Open Font License, self-hosted in `assets/fonts/`): Big Shoulders Display, IBM Plex Mono, Instrument Serif & Sans, Newsreader, JetBrains Mono, Syne, DM Mono, EB Garamond, Martian Mono, Archivo, Fraunces, Bricolage Grotesque, Fragment Mono.
- **Sound** (edition 04) only starts after a click, as browsers require.
- **Browsers**: current Chrome, Safari, Firefox and Edge, on desktop and phone.
