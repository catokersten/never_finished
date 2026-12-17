// ─────────────────────────────────────────────────────────────
//  ROUTE 07 · Sunday 13 December 2026
//  Used by: edition-07 (time changes the page)
// ─────────────────────────────────────────────────────────────
//  ⚠ Illustrative estimates — see route-01.js for the notes.
//  A short, quick run at dusk: started at 16:05 and finished
//  seconds before sunset. Each observation has a `weight` (1–3):
//  how important it is. At night the edition only shows the
//  heaviest ones.

export default {
  id: 'route-07',
  date: '2026-12-13',
  startTime: '16:05',
  name: 'Racing the sunset',
  summary: 'South along the steenweg to the stadium, round it, and home past De Sterre and the Krijgslaan as the light went.',

  distanceKm: 6.02,
  paceSecPerKm: 326,      // 5:26 — cold, short, quick
  avgHeartRate: 157,
  maxHeartRate: 174,
  elevationGainM: 21,     // the ring-road overpass, twice
  cadenceSpm: 173,
  turns: { left: 0, right: 4 },
  weather: { tempC: 3, sky: 'clear, going dark', wind: 'still' },

  observation:
    'Sunset was at 16:38. I left at 16:05 to see whether a whole run could fit inside the last of the light. It could, just.',

  observations: [
    { km: 0.5, weight: 1, place: 'Ottergemsesteenweg', text: 'Streetlights flicker on one by one, as if they are following me south.' },
    { km: 1.5, weight: 2, place: 'UZ Gent', text: 'Hospital windows already lit. Hundreds of people having a much longer day than me.' },
    { km: 2.3, weight: 3, place: 'Planet Group Arena', text: 'The stadium is empty and switched on. A giant lamp in a car park.' },
    { km: 3.4, weight: 1, place: 'Corneel Heymanslaan', text: 'Tram bell. Someone running for it, faster than I am.' },
    { km: 4.4, weight: 2, place: 'De Sterre', text: 'Campus deserted. One lit office on the third floor, one silhouette in it.' },
    { km: 5.4, weight: 3, place: 'Krijgslaan', text: 'The sky goes from orange to ink in the time it takes to run one kilometre.' },
    { km: 6.0, weight: 3, place: 'Ottergemsesteenweg 131', text: 'Watch stopped at 16:37:43. Sunset at 16:38. Seventeen seconds to spare.' },
  ],

  coordinates: [
    [51.0336, 3.7263], [51.03, 3.7268], [51.0262, 3.7264], [51.0238, 3.727], [51.0212, 3.7285],
    [51.019, 3.7302], [51.0172, 3.7322], [51.016, 3.7352], [51.0148, 3.7338], [51.0152, 3.7312],
    [51.017, 3.73], [51.02, 3.7255], [51.0222, 3.7215], [51.0242, 3.7172], [51.0262, 3.7125],
    [51.0285, 3.7135], [51.031, 3.716], [51.0322, 3.72], [51.033, 3.724], [51.0336, 3.7263],
  ],
};
