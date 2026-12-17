// ─────────────────────────────────────────────────────────────
//  ROUTE 03 · Sunday 15 November 2026
//  Used by: edition-03 (mobile and desktop, two readings)
// ─────────────────────────────────────────────────────────────
//  ⚠ Illustrative estimates — see route-01.js for the notes.
//  `splits` = one entry per kilometre (the last one is the
//  leftover 0.41 km). Their distance-weighted average equals
//  paceSecPerKm; run `npm run check` after editing.

export default {
  id: 'route-03',
  date: '2026-11-15',
  startTime: '08:30',
  name: 'Coupure, out and back',
  summary: 'West to the station, north past the Bijloke, up one bank of the Coupure and down the other.',

  distanceKm: 8.41,
  paceSecPerKm: 331,      // 5:31
  avgHeartRate: 154,
  maxHeartRate: 171,
  elevationGainM: 8,
  cadenceSpm: 172,
  turns: { left: 4, right: 6 },
  weather: { tempC: 2, sky: 'clear, first frost', wind: 'still' },

  observation:
    'A canal is the only straight line in this city. You run up one side looking at the other, then you run back and look at where you were.',

  // per-kilometre data: pace (s/km), heart rate (bpm)
  splits: [
    { km: 1, pace: 338, hr: 139 },
    { km: 2, pace: 334, hr: 148 },
    { km: 3, pace: 329, hr: 153 },
    { km: 4, pace: 333, hr: 155 },
    { km: 5, pace: 327, hr: 157 },
    { km: 6, pace: 324, hr: 158 },
    { km: 7, pace: 328, hr: 157 },
    { km: 8, pace: 330, hr: 160 },
    { km: 8.41, pace: 343, hr: 166 },
  ],

  // one small moment per kilometre — both readings use them
  moments: [
    { km: 0.3, place: 'Ottergemsesteenweg', text: 'Frost on the car roofs, none on the bike saddles. Somebody had already ridden to work.' },
    { km: 1.4, place: 'Sint-Pietersstation', text: 'The station clock and my watch disagree by forty seconds. I believe the station.' },
    { km: 2.4, place: 'Bijloke', text: 'The old hospital walls hold the cold. Two degrees colder in their shadow, at least on my arms.' },
    { km: 3.1, place: 'Coupure Links', text: 'Start of the straight. Plane trees, houseboats, one man shaving on a deck.' },
    { km: 4.2, place: 'Brugse Poort', text: 'The canal ends at a bridge and so does the first half. Turn. Same water, other bank.' },
    { km: 5.0, place: 'Coupure Rechts', text: 'From this side the houseboat man is gone. A cup steams where he stood.' },
    { km: 6.1, place: 'Lindenlei', text: 'Fastest kilometre of the morning. Nothing happened. That is probably why.' },
    { km: 7.2, place: 'Citadelpark', text: 'Ice on the pond edge, thin as a contact lens.' },
    { km: 8.2, place: 'Ottergemsesteenweg', text: 'The frost on the car roofs has gone. Fifty minutes was enough for the sun.' },
  ],

  coordinates: [
    [51.0336, 3.7263], [51.033, 3.7255], [51.0322, 3.722], [51.033, 3.7175], [51.0345, 3.713],
    [51.0366, 3.711], [51.0395, 3.712], [51.0425, 3.7128], [51.0455, 3.714], [51.048, 3.7148],
    [51.05, 3.7155], [51.052, 3.7122], [51.054, 3.709], [51.056, 3.706], [51.0578, 3.7035],
    [51.0582, 3.7045], [51.0563, 3.7072], [51.0543, 3.7103], [51.0523, 3.7135], [51.0505, 3.7165],
    [51.049, 3.7185], [51.0465, 3.72], [51.044, 3.7215], [51.0403, 3.7215], [51.039, 3.7195],
    [51.0372, 3.7205], [51.037, 3.7228], [51.0386, 3.7269], [51.0362, 3.7266], [51.0336, 3.7263],
  ],
};
