// ─────────────────────────────────────────────────────────────
//  ROUTE 02 · Sunday 8 November 2026
//  Used by: edition-02 (photographs determine the layout)
// ─────────────────────────────────────────────────────────────
//  ⚠ Illustrative estimates — see route-01.js for the notes.
//
//  PHOTOS: put your images in assets/photos/edition-02/ and list
//  them below, in the order you passed them on the route.
//  Any number, any proportions — the edition measures every image
//  and builds its layout from what it finds. Just change `file`.

export default {
  id: 'route-02',
  date: '2026-11-08',
  startTime: '09:15',
  name: 'Through the postcard',
  summary: 'North through the student quarter to the Graslei, round the Gravensteen and back via Sint-Baafs.',

  distanceKm: 7.86,
  paceSecPerKm: 344,      // 5:44 — cobbles and tourists
  avgHeartRate: 151,
  maxHeartRate: 167,
  elevationGainM: 12,     // bridges
  cadenceSpm: 168,
  turns: { left: 7, right: 8 },
  weather: { tempC: 9, sky: 'overcast', wind: 'light westerly' },

  observation:
    'The old centre is built for walking slowly. I ran through it anyway, and counted nine things worth stopping for.',

  observations: [
    { km: 0.9, place: 'Overpoortstraat', text: 'Saturday night, still standing on the windowsills.' },
    { km: 2.0, place: 'Kouter', text: 'The Sunday flower market setting up. Buckets before flowers.' },
    { km: 2.6, place: 'Graslei', text: 'Tourists photographing the facades. I photographed the tourists.' },
    { km: 3.5, place: 'Gravensteen', text: 'The stone is darker at running height.' },
    { km: 4.0, place: 'Vrijdagmarkt', text: 'Pigeons on Jacob van Artevelde, as usual.' },
  ],

  photos: [
    { file: '02-01-bakery-window.jpg', km: 0.1, caption: 'Bakery window, Ottergemsesteenweg. Still steamed up.' },
    { file: '02-02-overpoort-bottles.jpg', km: 0.9, caption: 'Overpoort, Sunday 09:21. Bottles in a row, waiting for a bus.' },
    { file: '02-03-boekentoren.jpg', km: 1.2, caption: 'Boekentoren from directly below.' },
    { file: '02-04-kouter-flowers.jpg', km: 2.0, caption: 'Kouter flower market, half set up.' },
    { file: '02-05-graslei-panorama.jpg', km: 2.6, caption: 'Graslei and Korenlei, both banks at once.' },
    { file: '02-06-three-towers.jpg', km: 2.7, caption: 'From Sint-Michielsbrug: three towers in a line.' },
    { file: '02-07-gravensteen-wall.jpg', km: 3.5, caption: 'Gravensteen wall, at the height of a running hand.' },
    { file: '02-08-vrijdagmarkt.jpg', km: 4.0, caption: 'Vrijdagmarkt. Forty pigeons, one statue.' },
    { file: '02-09-citadelpark-pond.jpg', km: 6.9, caption: 'Citadelpark pond. Leaves, mostly.' },
  ],

  coordinates: [
    [51.0336, 3.7263], [51.0362, 3.7266], [51.0386, 3.7269], [51.041, 3.7266], [51.0425, 3.7262],
    [51.0467, 3.7262], [51.049, 3.725], [51.0503, 3.724], [51.052, 3.7222], [51.054, 3.7218],
    [51.0547, 3.7212], [51.0543, 3.7196], [51.055, 3.7199], [51.0562, 3.72], [51.056, 3.7211],
    [51.0548, 3.7211], [51.0556, 3.7213], [51.0572, 3.7212], [51.058, 3.7225], [51.0575, 3.7245],
    [51.0566, 3.7262], [51.0548, 3.7256], [51.0537, 3.7247], [51.0529, 3.7269], [51.0505, 3.729],
    [51.048, 3.73], [51.0465, 3.7292], [51.044, 3.728], [51.0412, 3.7268], [51.0398, 3.7246],
    [51.0403, 3.7215], [51.039, 3.7195], [51.0372, 3.7205], [51.037, 3.7228], [51.0386, 3.7269],
    [51.0362, 3.7266], [51.0336, 3.7263],
  ],
};
