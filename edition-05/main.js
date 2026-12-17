// ─────────────────────────────────────────────────────────────
//  EDITION 05 · THE PAGE IS ONE DAY
//  scroll position → minute of the day → everything else.
// ─────────────────────────────────────────────────────────────

import route from '../data/routes/route-05.js';
import { START } from '../data/start.js';
import { durationSeconds, formatDuration, formatPace, parseDate, makeProjection, pathLengthKm, pointAtWatchKm, clockAtKm } from '../data/lib/run.js';
import { sunPosition, sunriseSunset, minutesToClock } from '../data/lib/sun.js';

const PHOTO_DIR = '../assets/photos/edition-05/';
const UTC_OFFSET = 1; // Belgium in winter
const [Y, M, D] = route.date.split('-').map(Number);
const date = parseDate(route.date);
const q = (s) => document.querySelector(s);
const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

const runStart = toMin(route.startTime);
const runSeconds = durationSeconds(route);
const runEnd = runStart + runSeconds / 60;
const { rise, set } = sunriseSunset(Y, M, D, START.lat, START.lon, UTC_OFFSET);

q('[data-date]').textContent = `${date.weekday} ${date.d} ${date.month} ${date.y} · Ghent`;
q('[data-sunline]').textContent = `sunrise ${minutesToClock(rise)} · sunset ${minutesToClock(set)} · ${Math.round((set - rise) / 60 * 10) / 10} hours of light`;

// ── the events of the day ────────────────────────────────────
const events = [
  ...route.day.map((e) => ({ min: toMin(e.time), clock: e.time, text: e.text })),
  { min: rise, clock: minutesToClock(rise), text: 'Sunrise. Calculated, not seen: the station is in the way.', kind: 'sun' },
  { min: set, clock: minutesToClock(set), text: `Sunset, ${Math.floor((set - rise) / 60)} hours and ${(set - rise) % 60} minutes after it came up.`, kind: 'sun' },
  { min: runStart, clock: route.startTime, text: `Start. ${route.name}. ${route.distanceKm.toFixed(2)} km ahead, though I don't know that yet.`, kind: 'run' },
  { min: runEnd, clock: minutesToClock(runEnd), text: `Stop. ${route.distanceKm.toFixed(2)} km in ${formatDuration(runSeconds)}, ${formatPace(route.paceSecPerKm)} per km, ${route.avgHeartRate} bpm on average. ${route.observation}`, kind: 'run' },
  ...route.observations.map((o) => {
    const photo = route.photos.find((p) => Math.abs(p.km - o.km) < 0.05);
    return { min: runStart + (o.km * route.paceSecPerKm) / 60, clock: clockAtKm(route, o.km), text: `<b>km ${o.km.toFixed(1)} · ${o.place}.</b> ${o.text}`, kind: 'run', photo };
  }),
].sort((a, b) => a.min - b.min);

const eventsEl = q('[data-events]');
events.forEach((e) => {
  const div = document.createElement('article');
  div.className = `event event--${e.kind || 'day'}`;
  div.innerHTML = `${e.photo ? `<img src="${PHOTO_DIR}${e.photo.file}" alt="${e.photo.caption}">` : ''}<p class="event__clock">${e.clock}</p><p class="event__text">${e.text}</p>`;
  e.el = div;
  eventsEl.append(div);
});

// ── hours ────────────────────────────────────────────────────
const hoursEl = q('[data-hours]');
for (let h = 0; h <= 24; h += 1) {
  const a = document.createElement('a');
  a.href = `#${h}`;
  a.textContent = String(h).padStart(2, '0');
  a.addEventListener('click', (ev) => { ev.preventDefault(); scrollToMinute(h * 60); });
  hoursEl.append(a);
}
const maxScroll = () => document.documentElement.scrollHeight - innerHeight;
const scrollToMinute = (min) => window.scrollTo({ top: (min / 1439) * maxScroll(), behavior: 'smooth' });

// ── the city: a few recognisable towers and a row of houses ──
const city = q('[data-city]');
const windows = [];
(() => {
  let svg = '';
  let x = 0;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const towers = {
    260: `<rect x="230" y="40" width="70" height="260"/><rect x="243" y="18" width="44" height="24"/><rect x="258" y="0" width="14" height="20"/>`, // Boekentoren
    820: `<path d="M800 300V90h90v210z M796 90l4-26h8v26z M882 90l4-26h4v26z M845 64l0-18h4v18z"/>`, // Sint-Baafs
    1010: `<path d="M985 300V110h60v190z M992 110l23-90 23 90z M1013 20v-20h4v20z"/>`, // Belfort
    1150: `<path d="M1120 300V150h60v150z M1118 150l32-110 32 110z"/>`, // Sint-Niklaas
  };
  while (x < 1600) {
    const w = 46 + Math.floor(rnd() * 50);
    const h = 70 + Math.floor(rnd() * 80);
    svg += `<path d="M${x} 300V${300 - h}l${w / 2} -${18 + rnd() * 16} ${w / 2} ${18 + rnd() * 16}V300z"/>`;
    for (let wy = 300 - h + 14; wy < 290; wy += 22) {
      for (let wx = x + 8; wx < x + w - 12; wx += 16) {
        if (rnd() < 0.55) windows.push({ x: wx, y: wy, on: 360 + rnd() * 200, off: 1080 + rnd() * 330, early: rnd() < 0.18 });
      }
    }
    x += w + 2;
  }
  svg = `<g class="city__houses">${svg}</g><g class="city__towers">${Object.values(towers).join('')}</g><g class="city__windows">${windows.map((w, i) => `<rect x="${w.x}" y="${w.y}" width="7" height="10" data-w="${i}"/>`).join('')}</g>`;
  city.innerHTML = svg;
})();
const windowEls = [...city.querySelectorAll('.city__windows rect')];

// ── the route map ────────────────────────────────────────────
const map = q('[data-map]');
const project = makeProjection(START.lat, START.lon);
const pts = route.coordinates.map(project);
const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
const pad = 150;
map.setAttribute('viewBox', [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + pad * 2, Math.max(...ys) - Math.min(...ys) + pad * 2].join(' '));
const dRoute = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
map.innerHTML = `<path class="map__future" d="${dRoute}"/><path class="map__done" d="${dRoute}" pathLength="1000"/><circle class="map__door" r="40" cx="0" cy="0"/><circle class="map__me" r="55" cx="0" cy="0"/>`;
const done = map.querySelector('.map__done');
const me = map.querySelector('.map__me');
const stats = q('[data-stats]');

// ── colour of the sky for a sun altitude ─────────────────────
const SKY = [
  [-90, [3, 5, 12], [8, 10, 20]],
  [-18, [4, 6, 14], [12, 14, 28]],
  [-12, [9, 13, 34], [30, 32, 66]],
  [-6, [24, 34, 80], [118, 82, 112]],
  [-2, [56, 76, 140], [232, 140, 108]],
  [2, [96, 132, 190], [248, 188, 138]],
  [7, [124, 166, 214], [236, 212, 178]],
  [20, [142, 186, 230], [222, 230, 234]],
];
function skyAt(alt) {
  for (let i = 1; i < SKY.length; i++) {
    if (alt <= SKY[i][0]) {
      const [a0, z0, h0] = SKY[i - 1], [a1, z1, h1] = SKY[i];
      const t = (alt - a0) / (a1 - a0);
      return { zenith: z0.map((v, k) => v + (z1[k] - v) * t), horizon: h0.map((v, k) => v + (h1[k] - v) * t) };
    }
  }
  return { zenith: SKY[SKY.length - 1][1], horizon: SKY[SKY.length - 1][2] };
}
const rgb = (c) => `rgb(${c.map(Math.round).join(' ')})`;

// people in the street, by time of day (Sunday: a slow morning)
function activity(min) {
  const g = (mu, sd, a) => a * Math.exp(-((min - mu) ** 2) / (2 * sd * sd));
  return Math.min(1, 0.03 + g(600, 90, 0.45) + g(870, 150, 0.85) + g(1050, 70, 0.5) + g(1230, 60, 0.18));
}

// ── canvases ─────────────────────────────────────────────────
const sky = q('[data-sky]'), skyCtx = sky.getContext('2d');
const street = q('[data-street]'), stCtx = street.getContext('2d');
const stars = Array.from({ length: 160 }, () => ({ x: Math.random(), y: Math.random() * 0.68, s: Math.random() * 1.4 + 0.3 }));
const walkers = Array.from({ length: 70 }, (_, i) => ({ x: Math.random(), v: (0.0006 + Math.random() * 0.0025) * (i % 2 ? 1 : -1), lane: Math.random(), bike: Math.random() < 0.6, thresh: Math.random() }));
function resize() {
  for (const c of [sky, street]) { c.width = c.clientWidth * devicePixelRatio; c.height = c.clientHeight * devicePixelRatio; }
}
resize();
addEventListener('resize', () => { resize(); draw(true); });

// ── one frame ────────────────────────────────────────────────
let lastMinute = -1;
let minute = 0;

function draw(force = false) {
  const f = Math.max(0, Math.min(1, scrollY / (maxScroll() || 1)));
  minute = f * 1439;
  const sun = sunPosition(Y, M, D, minute, START.lat, START.lon, UTC_OFFSET);
  const { zenith, horizon } = skyAt(sun.altitude);
  const dark = Math.max(0, Math.min(1, (-sun.altitude - 1) / 11)); // 0 day … 1 night

  // sky gradient
  const W = sky.width, H = sky.height;
  const grd = skyCtx.createLinearGradient(0, 0, 0, H * 0.82);
  grd.addColorStop(0, rgb(zenith));
  grd.addColorStop(1, rgb(horizon));
  skyCtx.fillStyle = grd;
  skyCtx.fillRect(0, 0, W, H);
  if (dark > 0.2) {
    skyCtx.fillStyle = `rgb(255 255 255 / ${(dark - 0.2) * 0.9})`;
    for (const s of stars) skyCtx.fillRect(s.x * W, s.y * H, s.s * devicePixelRatio, s.s * devicePixelRatio);
  }

  // the sun: azimuth → left/right, altitude → up/down
  const sunEl = q('[data-sun]');
  const sx = ((sun.azimuth - 90) / 180) * 100;
  const sy = 74 - sun.altitude * 2.6;
  sunEl.style.transform = `translate(${sx}vw, ${sy}vh)`;
  sunEl.style.opacity = sun.altitude > -3 ? 1 : 0;
  sunEl.style.setProperty('--glow', sun.altitude < 6 ? '#ffb070' : '#fff6dc');

  // ink colour follows the sky
  const lum = (0.2126 * zenith[0] + 0.7152 * zenith[1] + 0.0722 * zenith[2]) / 255;
  document.body.style.setProperty('--ink', lum > 0.42 ? '#14161c' : '#f2ede2');
  document.body.style.setProperty('--city', rgb(zenith.map((v) => v * 0.28)));
  document.body.style.setProperty('--window', `rgb(255 205 120 / ${0.25 + dark * 0.75})`);

  // street life
  const S = street.width, SH = street.height;
  stCtx.clearRect(0, 0, S, SH);
  const act = activity(minute);
  stCtx.fillStyle = lum > 0.42 ? 'rgb(20 22 28 / .8)' : 'rgb(255 236 200 / .85)';
  for (const w of walkers) {
    if (w.thresh > act) continue;
    w.x = (w.x + w.v + 1) % 1;
    const y = SH * (0.3 + w.lane * 0.5);
    if (w.bike) stCtx.fillRect(w.x * S, y, 10 * devicePixelRatio, 3 * devicePixelRatio);
    else stCtx.fillRect(w.x * S, y - 4 * devicePixelRatio, 2.5 * devicePixelRatio, 7 * devicePixelRatio);
  }

  const whole = Math.floor(minute);
  if (whole !== lastMinute || force) {
    lastMinute = whole;
    perMinute(whole, dark, act);
  }
}

function perMinute(min, dark, act) {
  q('[data-time]').textContent = minutesToClock(min);
  // width of the clock face follows how busy the street is
  q('[data-time]').style.fontVariationSettings = `'wdth' ${Math.round(75 + act * 37.5)}, 'wght' ${Math.round(200 + (1 - dark) * 500)}`;

  // lit windows: on in the dark, if someone is home and awake
  windowEls.forEach((el, i) => {
    const w = windows[i];
    const awake = (min > w.on && min < w.off) || (w.early && min > 300 && min < 480);
    el.classList.toggle('is-lit', awake && dark > 0.15);
  });

  // events: only the current moment, and the one before it fading out
  let current = -1;
  events.forEach((e, i) => { if (e.min - 8 <= min) current = i; });
  events.forEach((e, i) => {
    const age = min - e.min;
    let o = 0;
    if (i === current && age < 150) o = age < 0 ? (age + 8) / 8 : 1;
    if (i === current - 1 && age < 120 && min - events[current].min < 10) o = 0.35;
    e.el.style.opacity = o.toFixed(2);
    e.el.style.display = o <= 0 ? 'none' : '';
    e.el.classList.toggle('is-now', i === current);
  });

  // hours
  [...hoursEl.children].forEach((a, h) => a.classList.toggle('is-now', h === Math.floor(min / 60)));

  // the run
  const runEl = q('[data-run]');
  const t = (min - runStart) / (runEnd - runStart);
  runEl.dataset.state = t < 0 ? 'before' : t > 1 ? 'after' : 'during';
  const p = Math.max(0, Math.min(1, t));
  const km = p * route.distanceKm;
  done.style.strokeDashoffset = `${1000 - p * 1000}`;
  const [mx, my] = project(pointAtWatchKm(route, km));
  me.setAttribute('cx', mx); me.setAttribute('cy', my);
  if (t < 0) {
    const until = runStart - min;
    stats.innerHTML = `<div><dt>run</dt><dd>in ${Math.floor(until / 60)}h ${String(Math.round(until % 60)).padStart(2, '0')}</dd></div><div><dt>route</dt><dd>${route.distanceKm.toFixed(1)} km</dd></div>`;
  } else {
    const elapsed = Math.min(runSeconds, (min - runStart) * 60);
    stats.innerHTML = `
      <div><dt>km</dt><dd>${km.toFixed(2)}</dd></div>
      <div><dt>time</dt><dd>${formatDuration(elapsed)}</dd></div>
      <div><dt>pace</dt><dd>${formatPace(route.paceSecPerKm)}</dd></div>
      <div><dt>bpm</dt><dd>${t > 1 ? `${route.avgHeartRate} avg` : Math.round(120 + (route.avgHeartRate + 4 - 120) * Math.min(1, p * 6))}</dd></div>`;
  }

  q('[data-hint]').style.opacity = min < 40 ? 1 : 0;
}

let ticking = false;
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { draw(); ticking = false; }); } }, { passive: true });
// the street keeps moving even when you stop scrolling
(function loop() { draw(); setTimeout(() => requestAnimationFrame(loop), 50); })();

// arrive at the start of the day; #hh in the address jumps to an hour
const hash = parseInt(location.hash.slice(1), 10);
if (!Number.isNaN(hash)) requestAnimationFrame(() => window.scrollTo(0, (hash * 60 / 1439) * maxScroll()));
draw(true);
