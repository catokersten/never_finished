// ─────────────────────────────────────────────────────────────
//  ROUTE 05 · Sunday 29 November 2026
//  Used by: edition-05 (the page is one day)
// ─────────────────────────────────────────────────────────────
//  ⚠ Illustrative estimates — see route-01.js for the notes.
//  `day` = what happened around the run, at clock times.
//  Run observations use `km`; the edition turns km into a clock
//  time using startTime + km × pace, so they land at the right
//  moment of the day automatically.
//  Sunrise and sunset are calculated, not typed in.

export default {
  id: 'route-05',
  date: '2026-11-29',
  startTime: '10:12',
  name: 'Low sun on the Visserij',
  summary: 'East through the Zuid, along the Visserij to the Muinkpark, north to Portus Ganda, back through the centre.',

  distanceKm: 9.86,
  paceSecPerKm: 335,      // 5:35
  avgHeartRate: 153,
  maxHeartRate: 168,
  elevationGainM: 15,
  cadenceSpm: 170,
  turns: { left: 10, right: 5 },
  weather: { tempC: 5, sky: 'clear, low sun', wind: 'light easterly' },

  observation:
    'At the end of November the sun never climbs higher than the roofs. The whole run was in long shadows, even at eleven in the morning.',

  day: [
    { time: '00:20', text: 'The route exists before I run it. For now it is just streets with the lights on.' },
    { time: '03:40', text: 'Ottergemsesteenweg, 03:40. A delivery van, then nothing for eleven minutes.' },
    { time: '07:15', text: 'Alarm. Curtains open on the dark. The sun is still an hour away.' },
    { time: '09:30', text: 'Porridge, one coffee. Not two — two means stopping halfway.' },
    { time: '10:04', text: 'Laces. The watch searches for satellites over the rooftops.' },
    { time: '11:40', text: 'Shower. The legs keep running a little after the rest of me has stopped.' },
    { time: '13:10', text: 'Lunch with the route open on my phone, zooming into the parts I don’t remember.' },
    { time: '15:20', text: 'The sun is already behind the station. In November, afternoon is a short word.' },
    { time: '18:05', text: 'Upload. The run becomes a line, and the line looks calmer than it felt.' },
    { time: '21:30', text: 'Legs up on the sofa. Still smelling the Visserij somehow.' },
    { time: '23:30', text: 'Tomorrow’s route already exists. I just haven’t run it yet.' },
  ],

  observations: [
    { km: 1.1, place: 'Sint-Pietersplein', text: 'Empty and enormous. One skateboarder, practising the same trick.' },
    { km: 2.1, place: 'Visserij', text: 'Wet leaves and somebody’s breakfast, drifting off a houseboat.' },
    { km: 3.3, place: 'Muinkpark', text: 'Low sun straight down the water. Running blind for two hundred metres.' },
    { km: 5.3, place: 'Portus Ganda', text: 'Where the Leie meets the Schelde. Boats asleep in the marina.' },
    { km: 6.0, place: 'Vrijdagmarkt', text: 'Market stalls going up. I am in the way of a man carrying a table.' },
    { km: 8.6, place: 'Citadelpark', text: 'The shadows of the trees are longer than the trees. It is not even noon.' },
  ],

  photos: [
    { file: '05-01-visserij-sun.jpg', km: 3.3, caption: 'Visserij, into the sun.' },
    { file: '05-02-portus-ganda.jpg', km: 5.3, caption: 'Portus Ganda, boats asleep.' },
    { file: '05-03-long-shadows.jpg', km: 8.6, caption: 'Citadelpark, 11:00, shadows already at full length.' },
  ],

  coordinates: [
    [51.0336, 3.7263], [51.0362, 3.7266], [51.0386, 3.7269], [51.041, 3.7266], [51.0425, 3.7262],
    [51.044, 3.728], [51.0465, 3.7292], [51.048, 3.73], [51.0492, 3.7325], [51.0478, 3.736],
    [51.046, 3.739], [51.0442, 3.7418], [51.0425, 3.744], [51.0432, 3.7465], [51.045, 3.7455],
    [51.047, 3.742], [51.0495, 3.7385], [51.052, 3.736], [51.0548, 3.7345], [51.0575, 3.7335],
    [51.0585, 3.731], [51.0572, 3.729], [51.0566, 3.7262], [51.0548, 3.7256], [51.0529, 3.7269],
    [51.0505, 3.729], [51.048, 3.73], [51.044, 3.728], [51.0412, 3.7268], [51.04, 3.7245],
    [51.0403, 3.7215], [51.039, 3.7195], [51.0372, 3.7205], [51.037, 3.7228], [51.0381, 3.725],
    [51.0386, 3.7269], [51.0362, 3.7266], [51.0336, 3.7263],
  ],
};
