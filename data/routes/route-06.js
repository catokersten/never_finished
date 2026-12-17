// ─────────────────────────────────────────────────────────────
//  ROUTE 06 · Sunday 6 December 2026
//  Used by: edition-06 (the page is a map)
// ─────────────────────────────────────────────────────────────
//  ⚠ Illustrative estimates — see route-01.js for the notes.
//  Every observation is pinned to the map by its `km`: the
//  edition walks along `coordinates` to find where that is.
//  Photos with a `km` open at that spot on the map.

export default {
  id: 'route-06',
  date: '2026-12-06',
  startTime: '09:40',
  name: 'The long way round the water',
  summary: 'A clockwise-ish loop of the old city, following water wherever possible: Coupure, Lieve, Leie, Schelde, Visserij.',

  distanceKm: 12.97,
  paceSecPerKm: 348,      // 5:48 — drizzle, long run, no hurry
  avgHeartRate: 150,
  maxHeartRate: 166,
  elevationGainM: 18,     // nine bridges
  cadenceSpm: 168,
  turns: { left: 7, right: 11 },
  weather: { tempC: 4, sky: 'drizzle', wind: 'light northerly' },

  observation:
    'Ghent is a city drawn by its water. If you follow the canals and rivers you get the whole map in one run, and you cross nine bridges doing it.',

  observations: [
    { km: 1.4, place: 'Sint-Pietersstation', text: 'Drizzle and departure boards. Nobody looks up from their phone, including me, checking my pace.' },
    { km: 2.4, place: 'Bijloke', text: 'The STAM’s glass box reflects the old abbey. Seven centuries in one window.', photo: '06-01-bijloke.jpg' },
    { km: 4.2, place: 'Brugse Poort', text: 'End of the Coupure. The only place on this run where the water stops being straight.' },
    { km: 5.0, place: 'Rabot', text: 'A sluice with two towers, like a castle that forgot what it was guarding.', photo: '06-02-rabot.jpg' },
    { km: 6.0, place: 'Gravensteen', text: 'Wet stone smells like a cellar. Even from the street.', photo: '06-03-gravensteen.jpg' },
    { km: 6.3, place: 'Graslei', text: 'Umbrellas instead of tourists. Same facades in the puddles, upside down.' },
    { km: 7.7, place: 'Portus Ganda', text: 'Leie and Schelde meet here. I can’t see the seam in the water.', photo: '06-04-portus-ganda.jpg' },
    { km: 9.7, place: 'Muinkpark', text: 'Halfway down the Visserij the drizzle stops. The coots don’t notice.', photo: '06-05-muinkpark.jpg' },
    { km: 11.9, place: 'Sint-Pietersplein', text: 'Square so big it makes its own weather. A gust from nowhere.' },
  ],

  coordinates: [
    [51.0336, 3.7263], [51.033, 3.7255], [51.0322, 3.722], [51.033, 3.7175], [51.0345, 3.713],
    [51.0366, 3.711], [51.0395, 3.712], [51.0425, 3.7128], [51.0455, 3.714], [51.048, 3.7148],
    [51.05, 3.7155], [51.052, 3.7122], [51.054, 3.709], [51.056, 3.706], [51.0578, 3.7035],
    [51.06, 3.706], [51.0625, 3.7105], [51.0612, 3.714], [51.0595, 3.7162], [51.058, 3.7185],
    [51.0573, 3.7207], [51.0562, 3.72], [51.055, 3.7199], [51.0547, 3.7212], [51.0556, 3.7213],
    [51.0572, 3.7212], [51.058, 3.7225], [51.0575, 3.7245], [51.0566, 3.7262], [51.0572, 3.729],
    [51.0585, 3.731], [51.0575, 3.7335], [51.0548, 3.7345], [51.052, 3.736], [51.0495, 3.7385],
    [51.047, 3.742], [51.045, 3.7455], [51.0432, 3.7465], [51.0425, 3.744], [51.0442, 3.7418],
    [51.046, 3.739], [51.0478, 3.736], [51.048, 3.73], [51.0465, 3.7292], [51.044, 3.728],
    [51.0425, 3.7262], [51.041, 3.7266], [51.0386, 3.7269], [51.0362, 3.7266], [51.0336, 3.7263],
  ],
};
