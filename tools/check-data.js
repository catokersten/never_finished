// ─────────────────────────────────────────────────────────────
//  DATA CHECK — run with:  npm run check
//  Makes sure every route still adds up after you edit it:
//  durations, split averages, turn counts, distances.
//  Needs Node.js, nothing else.
// ─────────────────────────────────────────────────────────────
import { EDITIONS } from '../data/editions.js';
import { START } from '../data/start.js';
import { durationSeconds, formatDuration, formatPace, pathLengthKm, findTurns, addToClock, haversine } from '../data/lib/run.js';

let problems = 0;
const warn = (msg) => { problems++; console.log('  ⚠ ' + msg); };

for (const ed of EDITIONS) {
  const r = ed.route;
  console.log(`\nEdition ${String(ed.number).padStart(2, '0')} · ${r.id} · ${r.date} · “${r.name}”`);
  const dur = durationSeconds(r);
  console.log(`  ${r.distanceKm} km at ${formatPace(r.paceSecPerKm)}/km = ${formatDuration(dur)} (finished ${addToClock(r.startTime, dur)})`);

  const first = r.coordinates[0], last = r.coordinates[r.coordinates.length - 1];
  const door = [START.lat, START.lon];
  if (haversine(first, door) > 80) warn(`route starts ${Math.round(haversine(first, door))} m from the door (data/start.js)`);
  if (haversine(last, door) > 80) warn(`route ends ${Math.round(haversine(last, door))} m from the door`);

  const traced = pathLengthKm(r.coordinates);
  const ratio = r.distanceKm / traced;
  console.log(`  traced line ${traced.toFixed(2)} km → watch/traced ratio ${ratio.toFixed(3)}`);
  if (ratio < 0.98 || ratio > 1.12) warn('watch distance and traced line differ by more than expected (0.98–1.12)');

  const turns = findTurns(r.coordinates);
  const L = turns.filter((t) => t.side === 'L').length, R = turns.filter((t) => t.side === 'R').length;
  console.log(`  turns from the line: ${L} left, ${R} right`);
  if (r.turns && (r.turns.left !== L || r.turns.right !== R)) warn(`turns in data (${r.turns.left}L/${r.turns.right}R) differ from the line (${L}L/${R}R)`);

  if (r.avgHeartRate < 110 || r.avgHeartRate > 185) warn('average heart rate looks unrealistic');
  if (r.paceSecPerKm < 240 || r.paceSecPerKm > 480) warn('pace looks unrealistic for this runner');

  if (r.splits) {
    let total = 0, prevKm = 0;
    for (const s of r.splits) { total += (s.km - prevKm) * s.pace; prevKm = s.km; }
    const avg = total / r.distanceKm;
    console.log(`  splits average ${formatPace(avg)}/km`);
    if (Math.abs(avg - r.paceSecPerKm) > 1.5) warn(`split average (${avg.toFixed(1)}s) ≠ paceSecPerKm (${r.paceSecPerKm}s)`);
    if (Math.abs(prevKm - r.distanceKm) > 0.001) warn('last split should end at distanceKm');
  }
  for (const list of [r.observations, r.moments, r.sounds, r.photos]) {
    for (const o of list || []) if (o.km !== undefined && (o.km < 0 || o.km > r.distanceKm)) warn(`item at km ${o.km} is outside the route`);
  }
}
console.log(problems ? `\n${problems} thing(s) to look at.` : '\nEverything adds up.');
