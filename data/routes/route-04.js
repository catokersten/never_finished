// ─────────────────────────────────────────────────────────────
//  ROUTE 04 · Sunday 22 November 2026
//  Used by: edition-04 (the click must mean something)
// ─────────────────────────────────────────────────────────────
//  ⚠ Illustrative estimates — see route-01.js for the notes.
//
//  SOUNDS: each moment has a `recipe` that the edition turns into
//  sound in the browser (footsteps at the real cadence, breathing,
//  wind, birds, bells…). When you have your own recordings, put
//  them in assets/audio/edition-04/ and fill in `file`, e.g.
//  file: '04-03-watersportbaan.mp3'. A recording always wins over
//  the generated sound.
//  `loudnessDb` is an estimate of how loud the place was.

export default {
  id: 'route-04',
  date: '2026-11-22',
  startTime: '10:05',
  name: 'Into the wind, back with it',
  summary: 'Out to the Watersportbaan, a lap of the Blaarmeersen lake, and back along the water.',

  distanceKm: 12.48,
  paceSecPerKm: 340,      // 5:40
  avgHeartRate: 152,
  maxHeartRate: 169,
  elevationGainM: 6,      // flat — two bridges and a ramp
  cadenceSpm: 171,
  turns: { left: 3, right: 7 },
  weather: { tempC: 8, sky: 'broken cloud', wind: 'south-west, 30 km/h' },

  observation:
    'The Watersportbaan is 2.2 km of dead-straight water with nothing to stop the wind. You hear the run before you understand it.',

  sounds: [
    {
      km: 0.2, place: 'Ottergemsesteenweg', paceSec: 352, hr: 128, loudnessDb: 68, file: null,
      recipe: { steps: 166, breath: 4, traffic: 0.9, wind: 0.1 },
      reveal: 'Warm-up. The steenweg is the loudest street of every run, and I am always at my slowest here — but that is the first kilometre, not the buses.',
    },
    {
      km: 1.4, place: 'Under Sint-Pietersstation', paceSec: 338, hr: 141, loudnessDb: 64, file: null,
      recipe: { steps: 172, breath: 4, echo: 0.8, chime: 1 },
      reveal: 'Under the tracks my footsteps come back twice. Hearing yourself makes you quicker: 172 steps a minute here, against 166 on the steenweg.',
    },
    {
      km: 3.0, place: 'Watersportbaan, east end', paceSec: 336, hr: 149, loudnessDb: 52, file: null,
      recipe: { steps: 171, breath: 3, oars: 1, wind: 0.3 },
      reveal: 'A rowing eight passes. Their stroke rate is about a fifth of my cadence, and they are still half as fast again as me.',
    },
    {
      km: 4.4, place: 'Watersportbaan, headwind', paceSec: 371, hr: 162, loudnessDb: 74, file: null,
      recipe: { steps: 168, breath: 2, wind: 1 },
      reveal: 'South-west wind straight down the water. Breathing drops from three steps per breath to two. Slowest kilometre of the run, and the loudest.',
    },
    {
      km: 5.9, place: 'Blaarmeersen lake', paceSec: 342, hr: 155, loudnessDb: 49, file: null,
      recipe: { steps: 170, breath: 3, gravel: 1, birds: 1, wind: 0.25 },
      reveal: 'Gravel instead of tarmac, coots instead of cars. Heart rate settles by seven beats in under a kilometre.',
    },
    {
      km: 7.6, place: 'Watersportbaan, tailwind', paceSec: 312, hr: 157, loudnessDb: 38, file: null,
      recipe: { steps: 178, breath: 3, wind: 0.04 },
      reveal: 'Tailwind. The air moves at your speed, so you stop hearing it. Fastest kilometre of the run, and the quietest.',
    },
    {
      km: 10.6, place: 'Bijloke', paceSec: 339, hr: 154, loudnessDb: 61, file: null,
      recipe: { steps: 171, breath: 3, bikes: 1, bell: 1, traffic: 0.2 },
      reveal: 'Back in the city. Every cyclist on the Bijlokekaai rings at me, and a church bell somewhere answers them.',
    },
    {
      km: 12.48, place: 'Ottergemsesteenweg 131', paceSec: 346, hr: 166, loudnessDb: 45, file: null,
      recipe: { steps: 0, breath: 1.6, cooldown: 1, traffic: 0.25 },
      reveal: 'Watch stopped. Seventy minutes of noise and what is left is breathing, slowing down.',
    },
  ],

  coordinates: [
    [51.0336, 3.7263], [51.033, 3.7255], [51.0322, 3.722], [51.033, 3.7175], [51.0345, 3.713],
    [51.0366, 3.711], [51.038, 3.708], [51.04, 3.704], [51.042, 3.701], [51.0445, 3.699],
    [51.0468, 3.6972], [51.0462, 3.69], [51.0456, 3.682], [51.045, 3.674], [51.0446, 3.667],
    [51.045, 3.661], [51.047, 3.6585], [51.0492, 3.66], [51.0498, 3.665], [51.0485, 3.669],
    [51.0462, 3.668], [51.0459, 3.674], [51.0465, 3.682], [51.0471, 3.69], [51.0477, 3.6975],
    [51.047, 3.704], [51.0458, 3.71], [51.0455, 3.714], [51.044, 3.7175], [51.042, 3.7195],
    [51.0403, 3.7215], [51.04, 3.7245], [51.0386, 3.7269], [51.0362, 3.7266], [51.0336, 3.7263],
  ],
};
