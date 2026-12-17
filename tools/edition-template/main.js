// Change route-XX to this week's route file.
import route from '../data/routes/route-XX.js';
import { durationSeconds, formatDuration, formatPace } from '../data/lib/run.js';

document.querySelector('[data-main]').innerHTML = `
  <p>${route.name} · ${route.distanceKm} km · ${formatDuration(durationSeconds(route))} · ${formatPace(route.paceSecPerKm)}/km · ${route.avgHeartRate} bpm</p>
  <p>${route.observation}</p>`;
