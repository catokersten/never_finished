# Sounds for edition 04

Edition 04 can play your own field recordings. Until you add them, it
**generates each sound in the browser** from the run data (footsteps at the
real cadence, breathing, wind, birds, bells, oars…), so the page works
without any files.

To use a recording:

1. Record ~10–20 seconds on your phone at that spot (mp3 or m4a).
2. Put the file in this folder, e.g. `04-03-watersportbaan.mp3`.
3. Open `data/routes/route-04.js` and set `file: '04-03-watersportbaan.mp3'`
   on the matching moment (it currently says `file: null`).

Suggested names, in route order:

| moment | place | suggested file |
|---|---|---|
| 1 | Ottergemsesteenweg | `04-01-steenweg.mp3` |
| 2 | Under Sint-Pietersstation | `04-02-underpass.mp3` |
| 3 | Watersportbaan, east end | `04-03-watersportbaan.mp3` |
| 4 | Watersportbaan, headwind | `04-04-headwind.mp3` |
| 5 | Blaarmeersen lake | `04-05-blaarmeersen.mp3` |
| 6 | Watersportbaan, tailwind | `04-06-tailwind.mp3` |
| 7 | Bijloke | `04-07-bijloke.mp3` |
| 8 | Ottergemsesteenweg 131 | `04-08-home.mp3` |

Keep files small (under ~1 MB each) so the page stays quick on GitHub Pages.
