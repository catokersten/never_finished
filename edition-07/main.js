// ─────────────────────────────────────────────────────────────
//  EDITION 07 · TIME CHANGES THE PAGE
//  The visitor's local time chooses the phase, the content, the
//  layout, the colours and the shape of the letters.
// ─────────────────────────────────────────────────────────────

import route from '../data/routes/route-07.js';
import { START } from '../data/start.js';
import { durationSeconds, formatDuration, formatPace, parseDate, makeProjection, pointAtWatchKm, clockAtKm, findTurns, addToClock } from '../data/lib/run.js';

const page = document.querySelector('[data-page]');
const date = parseDate(route.date);
const total = durationSeconds(route);
const turns = findTurns(route.coordinates);
const notes = route.observations.map((o, i) => ({ ...o, n: i + 1 }));
const pad = (n) => String(n).padStart(2, '0');
const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
const runStart = toMin(route.startTime), runEnd = runStart + total / 60;

// ── time ─────────────────────────────────────────────────────
function now() {
  const d = new Date();
  const param = new URLSearchParams(location.search).get('time');
  if (param && /^\d{1,2}:\d{2}$/.test(param)) { const [h, m] = param.split(':').map(Number); d.setHours(h, m, 0, 0); }
  return d;
}
const phaseOf = (h) => (h >= 5 && h < 9 ? 'dawn' : h >= 9 && h < 17 ? 'day' : h >= 17 && h < 22 ? 'evening' : 'night');
const dayOfYear = (d) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86400000);

// the rule of chance: same hour → same choice, for everyone, everywhere
function chosen(d, pool) {
  const k = dayOfYear(d) * 24 + d.getHours();
  return pool[k % pool.length];
}

// ── the route as an SVG, in any colour ───────────────────────
const project = makeProjection(START.lat, START.lon);
const pts = route.coordinates.map(project);
const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
const P = 160;
const viewBox = [Math.min(...xs) - P, Math.min(...ys) - P, Math.max(...xs) - Math.min(...xs) + 2 * P, Math.max(...ys) - Math.min(...ys) + 2 * P].join(' ');
const dRoute = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
function routeSvg({ cls = '', labels = false, upTo = null, me = null } = {}) {
  const marks = labels ? notes.map((o) => {
    const [x, y] = project(pointAtWatchKm(route, o.km));
    return `<g class="mark"><circle cx="${x}" cy="${y}" r="34"/><text x="${x}" y="${y + 12}">${o.n}</text></g>`;
  }).join('') : '';
  const meDot = me !== null ? (() => { const [x, y] = project(pointAtWatchKm(route, me)); return `<circle class="me" cx="${x}" cy="${y}" r="46"/>`; })() : '';
  return `<svg class="route ${cls}" viewBox="${viewBox}" role="img" aria-label="The route of 13 December">
    <path class="route__line" d="${dRoute}" pathLength="1000" ${upTo !== null ? `style="stroke-dasharray:1000;stroke-dashoffset:${1000 - upTo * 1000}"` : ''}/>
    <rect class="route__door" x="-36" y="-36" width="72" height="72"/>${marks}${meDot}</svg>`;
}

const L = turns.filter((t) => t.side === 'L').length, R = turns.length - L;
const STATS = [
  ['distance', `${route.distanceKm.toFixed(2)} km`],
  ['time', formatDuration(total)],
  ['pace', `${formatPace(route.paceSecPerKm)} /km`],
  ['heart', `${route.avgHeartRate} bpm`],
  ['climb', `+${route.elevationGainM} m`],
  ['turns', `${L} left, ${R} right`],
];
const header = (extra = '') => `<header class="bar"><a href="../">← Never Finished</a><span>Edition 07 · Time changes the page</span>${extra}</header>`;
const rules = (d, phase) => `<footer class="rules">
  <p><b>It is ${pad(d.getHours())}:${pad(d.getMinutes())} where you are.</b> This page is in its <b>${phase}</b> form. 05:00 dawn · 09:00 day · 17:00 evening · 22:00 night. You can't switch; you can only come back later.</p>
  <p><b>Rule of chance.</b> Each hour one note is chosen: (day of the year × 24 + hour) modulo the number of notes this phase allows. Everyone who opens the page in the same hour sees the same choice.</p>
  <p class="rules__note">Route traced by hand along real streets; numbers are illustrative estimates.</p>
</footer>`;

// ── four pages ───────────────────────────────────────────────
function dawn(d) {
  const early = notes.filter((o) => o.km < 2);
  const pick = chosen(d, early);
  return `${header()}
  <section class="dawn">
    <p class="dawn__kicker">${date.weekday} ${date.d} ${date.month} · it hasn't happened yet</p>
    <h1 class="dawn__title">The door,<br>and the first<br>two kilometres.</h1>
    <p class="dawn__door">${START.address}<br>${START.postcode} ${START.city}<br>${route.startTime}</p>
    ${routeSvg({ cls: 'route--plan', upTo: 2 / route.distanceKm })}
    <p class="dawn__note"><span>km ${pick.km.toFixed(1)}</span> ${pick.text}</p>
    <p class="dawn__rest">The rest of the route is still dark. It will be drawn at 09:00.</p>
  </section>${rules(d, 'dawn')}`;
}

function day(d) {
  const pick = chosen(d, notes);
  const min = d.getHours() * 60 + d.getMinutes();
  const live = min >= runStart && min <= runEnd;
  const liveKm = live ? ((min - runStart) * 60) / route.paceSecPerKm : null;
  return `${header()}
  <section class="day">
    <div class="day__head">
      <p class="day__kicker">${date.weekday} ${date.d} ${date.month} ${date.y} · ${route.startTime}–${addToClock(route.startTime, total)} · ${route.weather.tempC}°C, ${route.weather.sky}</p>
      <h1 class="day__title">${route.name}</h1>
      <p class="day__summary">${route.summary}</p>
    </div>
    <div class="day__map">${routeSvg({ labels: true, me: liveKm })}
      ${live ? `<p class="day__live">Right now, at ${pad(d.getHours())}:${pad(d.getMinutes())}, on ${date.d} ${date.month} I was at km ${liveKm.toFixed(2)}. The orange dot.</p>` : ''}
    </div>
    <dl class="day__stats">${STATS.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <blockquote class="day__pick"><span>chosen this hour · note ${pick.n}</span>${pick.text}</blockquote>
    <ol class="day__notes">${notes.map((o) => `<li class="${o === pick ? 'is-picked' : ''}"><b>${o.n}</b><span class="km">km ${o.km.toFixed(1)} · ${clockAtKm(route, o.km)}</span><span class="pl">${o.place}</span><span class="tx">${o.text}</span></li>`).join('')}</ol>
    <p class="day__obs">${route.observation}</p>
  </section>${rules(d, 'day')}`;
}

function evening(d) {
  const pick = chosen(d, notes.filter((o) => o.weight >= 2));
  const back = [...notes].reverse();
  return `${header()}
  <section class="evening">
    <div class="evening__side">
      ${routeSvg({ cls: 'route--small' })}
      <p class="evening__sentence">On ${date.weekday} ${date.d} ${date.month} I ran ${route.distanceKm.toFixed(2)} km in ${formatDuration(total)}, at ${formatPace(route.paceSecPerKm)} a kilometre, heart at ${route.avgHeartRate}. I turned right ${R} times and left ${L === 0 ? 'not once' : `${L} times`}.</p>
    </div>
    <div class="evening__main">
      <p class="evening__kicker">Looking back, from the end</p>
      <h1 class="evening__title">${pick.text}</h1>
      <ol class="evening__list">${back.map((o) => `<li><span>${clockAtKm(route, o.km)} · ${o.place}</span>${o.text}</li>`).join('')}</ol>
    </div>
  </section>${rules(d, 'evening')}`;
}

function night(d) {
  const pick = chosen(d, notes.filter((o) => o.weight === 3));
  const stat = STATS[d.getHours() % 4];
  const wake = new Date(d); wake.setHours(5, 0, 0, 0); if (wake <= d) wake.setDate(wake.getDate() + 1);
  const mins = Math.round((wake - d) / 60000);
  return `<section class="night">
    <a class="night__back" href="../">←</a>
    ${routeSvg({ cls: 'route--night' })}
    <p class="night__stat"><span>${stat[0]}</span>${stat[1]}</p>
    <p class="night__note">${pick.text}</p>
    <p class="night__wake">Edition 07 is asleep. The rest returns at 05:00, in ${Math.floor(mins / 60)} h ${pad(mins % 60)} min.</p>
  </section>`;
}

const RENDER = { dawn, day, evening, night };

// ── letterforms follow the clock, minute by minute ───────────
function morph(d) {
  const min = d.getHours() * 60 + d.getMinutes();
  const light = Math.max(0, Math.sin(((min - 300) / 1080) * Math.PI)); // 05:00 → 0, 14:00 → 1, 23:00 → 0
  const root = document.documentElement.style;
  root.setProperty('--wght', Math.round(250 + light * 600));
  root.setProperty('--soft', Math.round(100 - light * 100));
  root.setProperty('--wonk', light > 0.6 ? 1 : 0);
  root.setProperty('--opsz', Math.round(24 + light * 120));
}

let current = null;
function tick() {
  const d = now();
  const phase = phaseOf(d.getHours());
  morph(d);
  const key = `${phase}-${d.getHours()}`; // re-render each hour: the chosen note changes
  if (key !== current) {
    current = key;
    document.body.className = `is-${phase}`;
    page.innerHTML = RENDER[phase](d);
  } else {
    const t = document.querySelector('.rules b');
    if (t) t.textContent = `It is ${pad(d.getHours())}:${pad(d.getMinutes())} where you are.`;
    const live = document.querySelector('.day__live');
    if (phase === 'day' && (live || (d.getHours() * 60 + d.getMinutes() >= runStart && d.getHours() * 60 + d.getMinutes() <= runEnd))) page.innerHTML = RENDER.day(d);
  }
}
tick();
setInterval(tick, 30000);
