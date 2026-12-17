// ─────────────────────────────────────────────────────────────
//  ROUTE 01 · Sunday 1 November 2026
//  Used by: edition-01 (text only, exactly one screen)
// ─────────────────────────────────────────────────────────────
//  ⚠ Illustrative estimates. Coordinates are hand-traced along
//  real streets, not a GPS recording. Replace them with your own
//  export (see tools/gpx-to-coordinates.html) whenever you like.
//  Running time is NOT stored: it is calculated as
//  distanceKm × paceSecPerKm (see data/lib/run.js).

export default {
  id: 'route-01',
  date: '2026-11-01',
  startTime: '07:48',
  name: 'Twice round the fog',
  summary: 'Two laps of Citadelpark, up past the Boekentoren, home along the station.',

  distanceKm: 6.71,       // watch distance
  paceSecPerKm: 337,      // 5:37 min/km
  avgHeartRate: 149,      // bpm
  maxHeartRate: 163,
  elevationGainM: 14,     // the Citadelpark slopes, twice
  cadenceSpm: 170,
  turns: { left: 6, right: 11 }, // counted from the traced line (≥35°)
  weather: { tempC: 6, sky: 'fog', wind: 'still' },

  observation:
    'The fog had swallowed the top of the Boekentoren. For two laps the park belonged to me, a heron and one man walking a very old dog.',

  observations: [
    { km: 0.6, place: 'Heuvelpoort', text: 'Traffic lights changing for nobody.' },
    { km: 1.4, place: 'Citadelpark', text: 'Heron on the pond rail. It did not move on lap one or lap two.' },
    { km: 4.1, place: 'Boekentoren', text: 'The tower stopped at the fourth floor. The rest was fog.' },
    { km: 5.3, place: 'Sint-Pietersstation', text: 'A train pulling out, nearly empty, lights still on.' },
  ],

  coordinates: [
    [51.0336, 3.7263], [51.0362, 3.7266], [51.0386, 3.7269], [51.0381, 3.725], [51.037, 3.7228],
    [51.0372, 3.7205], [51.039, 3.7195], [51.0403, 3.7215], [51.04, 3.7245], [51.0388, 3.7262],
    [51.0381, 3.725], [51.037, 3.7228], [51.0372, 3.7205], [51.039, 3.7195], [51.0403, 3.7215],
    [51.04, 3.7245], [51.0388, 3.7262], [51.041, 3.7266], [51.0425, 3.7262], [51.0446, 3.7252],
    [51.0452, 3.7228], [51.043, 3.72], [51.0405, 3.7175], [51.038, 3.714], [51.0366, 3.711],
    [51.0345, 3.713], [51.033, 3.7175], [51.0322, 3.722], [51.033, 3.7255], [51.0336, 3.7263],
  ],
};
