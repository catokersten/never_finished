// ─────────────────────────────────────────────────────────────
//  ALL AT ONCE · the combined edition
//  1. chain every edition's run into one continuous distance
//  2. build one chapter per edition (chapters.js)
//  3. scroll position → kilometre → map, sky, clock, progress
//  4. a finale where all runs happen at the same time
// ─────────────────────────────────────────────────────────────

import { EDITIONS } from '../data/editions.js';
import { START } from '../data/start.js';
import { WATER, PARKS, PONDS } from '../data/ghent.js';
import { durationSeconds, formatDuration, formatPace, parseDate, makeProjection, pointAtWatchKm, findTurns } from '../data/lib/run.js';
import { sunPosition, minutesToClock } from '../data/lib/sun.js';
import { buildChapter } from './chapters.js';

const q = (s, root = document) => root.querySelector(s);
const pad = (n) => String(n).padStart(2, '0');
const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

// ── time helpers ─────────────────────────────────────────────
function now() {
  const d = new Date();
  const p = new URLSearchParams(location.search).get('time');
  if (p && /^\d{1,2}:\d{2}$/.test(p)) { const [h, m] = p.split(':').map(Number); d.setHours(h, m, 0, 0); }
  return d;
}
/** Belgian UTC offset on a date: +2 from the last Sunday of March to the last Sunday of October. */
function utcOffset(y, m, d) {
  const lastSunday = (month) => { const t = new Date(Date.UTC(y, month, 0)); return t.getUTCDate() - t.getUTCDay(); };
  const day = Date.UTC(y, m - 1, d);
  return day >= Date.UTC(y, 2, lastSunday(3)) && day < Date.UTC(y, 9, lastSunday(10)) ? 2 : 1;
}

// the same sky colours as edition 05, as a function of the sun's altitude
const SKY = [
  [-90, [3, 5, 12], [8, 10, 20]], [-18, [4, 6, 14], [12, 14, 28]], [-12, [9, 13, 34], [30, 32, 66]],
  [-6, [24, 34, 80], [118, 82, 112]], [-2, [56, 76, 140], [232, 140, 108]], [2, [96, 132, 190], [248, 188, 138]],
  [7, [124, 166, 214], [236, 212, 178]], [20, [142, 186, 230], [222, 230, 234]],
];
function skyAt(alt) {
  for (let i = 1; i < SKY.length; i++) if (alt <= SKY[i][0]) {
    const [a0, z0, h0] = SKY[i - 1], [a1, z1, h1] = SKY[i];
    const t = (alt - a0) / (a1 - a0);
    return { zenith: z0.map((v, k) => v + (z1[k] - v) * t), horizon: h0.map((v, k) => v + (h1[k] - v) * t) };
  }
  return { zenith: SKY[SKY.length - 1][1], horizon: SKY[SKY.length - 1][2] };
}
const rgb = (c) => `rgb(${c.map(Math.round).join(' ')})`;
const skyCss = (alt) => { const s = skyAt(alt); return rgb(s.zenith.map((v, i) => (v + s.horizon[i]) / 2)); };

// ── 1. the combined run ──────────────────────────────────────
const COLOURS = { 1: 'var(--panel-ink)', 2: '#c98a45', 3: '#1b3cff', 4: '#ff5a1f', 5: '#f2c14e', 6: '#ff2f86', 7: '#b04b86' };
let acc = 0, accSec = 0;
const runs = EDITIONS.map((ed) => {
  const r = ed.route;
  const c = { ed, route: r, start: acc, startSec: accSec, sec: durationSeconds(r), colour: COLOURS[ed.number] || `hsl(${(ed.number * 47) % 360} 80% 55%)` };
  acc += r.distanceKm;
  accSec += c.sec;
  return c;
});
const TOTAL_KM = acc, TOTAL_SEC = accSec;

// ── 2. chapters ──────────────────────────────────────────────
const kit = { now, utcOffset, skyCss, relayout: () => scheduleMeasure() };
const chaptersEl = q('[data-chapters]');
runs.forEach((run, i) => {
  const { ed, route: r } = run;
  const built = buildChapter(ed, kit);
  run.built = built;
  const d = parseDate(r.date);
  const lastKm = Math.max(0, ...[...(r.observations || []), ...(r.moments || []), ...(r.sounds || [])].map((o) => o.km));
  const sec = document.createElement('section');
  sec.className = `ch ch--${pad(ed.number)}${built.phase ? ` ch--phase-${built.phase}` : ''}`;
  sec.id = `edition-${pad(ed.number)}`;
  sec.dataset.index = i;
  sec.style.setProperty('--route', run.colour);
  sec.innerHTML = `
    <header class="ch__head">
      <p class="ch__no">Edition ${pad(ed.number)} · ${d.weekday} ${d.d} ${d.month} ${d.y} · ${r.startTime} · km ${run.start.toFixed(1)} of the whole</p>
      <h2 class="ch__title">${ed.focus}</h2>
      <p class="ch__name">${r.name}</p>
    </header>
    <div class="ch__sig">${built.sig}</div>
    <div class="ch__notes">${built.notes}</div>
    <footer class="ch__foot" style="--gap:${Math.max(0.3, r.distanceKm - lastKm).toFixed(2)}">
      <p class="ch__stats">${r.distanceKm.toFixed(2)} km · ${formatDuration(run.sec)} · ${formatPace(r.paceSecPerKm)}/km · ${r.avgHeartRate} bpm · +${r.elevationGainM} m · back at the door</p>
      <p class="ch__links">
        <button type="button" class="ch__peek" data-peek-ed="${i}">look inside edition ${pad(ed.number)} here</button>
        <a href="../${ed.path}">open it on its own →</a>
      </p>
    </footer>`;
  chaptersEl.append(sec);
  run.el = sec;
  built.mount?.(sec, kit);
});

// intro
const today = now();
const lifted = Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000) % EDITIONS.length;
q('[data-lede]').innerHTML = `${runs.length} Sundays, one front door — <b>${START.address}</b>. Run back to back, they make one run of <b>${TOTAL_KM.toFixed(1)} km</b> and <b>${formatDuration(TOTAL_SEC)}</b>. Scrolling is running: the map, the sky and the clock follow the kilometre you are reading, and every week keeps its own look and its own experiment.`;
q('[data-now]').textContent = `It is ${pad(today.getHours())}:${pad(today.getMinutes())} where you are. Lifted out today, by the same rule as the archive: edition ${pad(EDITIONS[lifted].number)}.`;
q('[data-index]').innerHTML = runs.map((r, i) => `<li${i === lifted ? ' class="is-lifted"' : ''}><a href="#edition-${pad(r.ed.number)}" style="--route:${r.colour}"><b>${pad(r.ed.number)}</b> ${r.ed.focus}<span>${r.route.distanceKm.toFixed(1)} km</span></a></li>`).join('') + `<li><a href="#all"><b>∞</b> All at once<span>${TOTAL_KM.toFixed(1)} km</span></a></li>`;

// ── 3a. the shared map ───────────────────────────────────────
const project = makeProjection(START.lat, START.lon);
const all = runs.flatMap((r) => r.route.coordinates.map(project));
const P = 350;
const frame = { x: Math.min(...all.map((p) => p[0])) - P, y: Math.min(...all.map((p) => p[1])) - P };
frame.w = Math.max(...all.map((p) => p[0])) + P - frame.x;
frame.h = Math.max(...all.map((p) => p[1])) + P - frame.y;
const map = q('[data-map]');
map.setAttribute('viewBox', `${frame.x} ${frame.y} ${frame.w} ${frame.h}`);
const dOf = (pts) => pts.map(project).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
map.innerHTML = `
  <g class="m__parks">${PARKS.map((p) => `<path d="${dOf(p.points)}Z"/>`).join('')}${PONDS.map((p) => `<path class="m__pond" d="${dOf(p.points)}Z"/>`).join('')}</g>
  <g class="m__water">${WATER.map((w) => `<path d="${dOf(w.points)}" style="stroke-width:${w.width * 14}"/>`).join('')}</g>
  <g class="m__ghosts">${runs.map((r) => `<path d="${dOf(r.route.coordinates)}"/>`).join('')}</g>
  <g class="m__routes">${runs.map((r, i) => `<path data-route="${i}" d="${dOf(r.route.coordinates)}" pathLength="1" style="stroke:${r.colour}"/>`).join('')}</g>
  <g class="m__pins" data-pins></g>
  <g class="m__racers" data-racers></g>
  <rect class="m__door" x="-55" y="-55" width="110" height="110"/>
  <circle class="m__me" data-me r="70" cx="0" cy="0"/>`;
const routePaths = [...map.querySelectorAll('[data-route]')];
const me = q('[data-me]');
const pinsEl = q('[data-pins]');

let pinsFor = -1;
function showPins(i) {
  if (i === pinsFor) return;
  pinsFor = i;
  pinsEl.innerHTML = '';
  if (i < 0 || i >= runs.length) return;
  const run = runs[i];
  run.el.querySelectorAll('.note[data-km]').forEach((note) => {
    const km = Number(note.dataset.km);
    const [x, y] = project(pointAtWatchKm(run.route, km));
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', `m__pin${run.ed.number === 6 ? ' m__pin--big' : ''}`);
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', `Go to note ${note.dataset.n}, km ${km}`);
    g.innerHTML = `<circle cx="${x}" cy="${y}" r="${run.ed.number === 6 ? 95 : 60}" style="fill:${run.colour}"/><text x="${x}" y="${y + (run.ed.number === 6 ? 32 : 22)}">${note.dataset.n}</text>`;
    const go = () => window.scrollTo({ top: note.getBoundingClientRect().top + scrollY - readingLine() + 4, behavior: 'smooth' });
    g.addEventListener('click', go);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    pinsEl.append(g);
  });
}

// ── 3b. the progress bar: one segment per edition ────────────
q('[data-bar]').innerHTML = runs.map((r, i) => `<a href="#edition-${pad(r.ed.number)}" style="flex:${r.route.distanceKm};--route:${r.colour}" data-seg="${i}" title="Edition ${pad(r.ed.number)} · ${r.route.distanceKm.toFixed(1)} km"><span></span><i>${pad(r.ed.number)}</i></a>`).join('');
const segs = [...document.querySelectorAll('[data-seg]')];

// ── 3c. scroll → kilometre ───────────────────────────────────
const narrow = () => matchMedia('(max-width: 820px)').matches;
const readingLine = () => (narrow() ? innerHeight * 0.42 + (innerHeight * 0.58) * 0.35 : innerHeight * 0.45);
let anchors = [];
const yOf = (el) => el.getBoundingClientRect().top + scrollY;

function measure() {
  anchors = [];
  runs.forEach((run) => {
    const el = run.el;
    anchors.push({ y: yOf(q('.ch__head', el)), km: run.start });
    const sig = q('.ch__sig', el);
    anchors.push({ y: yOf(sig) + sig.offsetHeight, km: run.start });
    el.querySelectorAll('.note[data-km]').forEach((n) => anchors.push({ y: yOf(n), km: run.start + Number(n.dataset.km) }));
    anchors.push({ y: yOf(q('.ch__foot', el)), km: run.start + run.route.distanceKm });
  });
  anchors.push({ y: yOf(q('[data-finale]')), km: TOTAL_KM });
  anchors.sort((a, b) => a.y - b.y);
  let max = 0;
  anchors.forEach((a) => { max = Math.max(max, a.km); a.km = max; });
  update();
}
let measureFrame = 0;
function scheduleMeasure() { cancelAnimationFrame(measureFrame); measureFrame = requestAnimationFrame(measure); }

function kmAtScroll() {
  const y = scrollY + readingLine();
  if (!anchors.length || y < anchors[0].y) return null; // still in the introduction
  for (let i = 1; i < anchors.length; i++) {
    if (y <= anchors[i].y) {
      const a = anchors[i - 1], b = anchors[i];
      return a.km + (b.km - a.km) * ((y - a.y) / Math.max(1, b.y - a.y));
    }
  }
  return TOTAL_KM;
}

// ── 3d. drawing ──────────────────────────────────────────────
const sky = q('[data-sky]'), skyCtx = sky.getContext('2d');
function sizeSky() { sky.width = sky.clientWidth; sky.height = sky.clientHeight; }
sizeSky();

let lastSkyKey = '';
function paintSky(y, m, d, minute) {
  const key = `${y}-${m}-${d}-${Math.round(minute)}`;
  if (key === lastSkyKey) return;
  lastSkyKey = key;
  const sun = sunPosition(y, m, d, minute, START.lat, START.lon, utcOffset(y, m, d));
  const { zenith, horizon } = skyAt(sun.altitude);
  const g = skyCtx.createLinearGradient(0, 0, 0, sky.height);
  g.addColorStop(0, rgb(zenith));
  g.addColorStop(1, rgb(horizon));
  skyCtx.fillStyle = g;
  skyCtx.fillRect(0, 0, sky.width, sky.height);
  // the sun itself, if it is up: left = east, right = west
  if (sun.altitude > -2) {
    const sx = ((sun.azimuth - 90) / 180) * sky.width, sy = sky.height * (0.92 - sun.altitude / 40);
    const r = Math.min(sky.width, sky.height) * 0.05;
    const glow = skyCtx.createRadialGradient(sx, sy, 0, sx, sy, r * 4);
    glow.addColorStop(0, sun.altitude < 6 ? 'rgb(255 190 120 / .95)' : 'rgb(255 248 225 / .95)');
    glow.addColorStop(0.25, 'rgb(255 230 190 / .45)');
    glow.addColorStop(1, 'rgb(255 230 190 / 0)');
    skyCtx.fillStyle = glow;
    skyCtx.fillRect(0, 0, sky.width, sky.height);
  }
  const lum = (0.2126 * zenith[0] + 0.7152 * zenith[1] + 0.0722 * zenith[2]) / 255;
  document.body.style.setProperty('--panel-ink', lum > 0.42 ? '#121418' : '#f2eee4');
  document.body.style.setProperty('--panel-soft', lum > 0.42 ? 'rgb(18 20 24 / .28)' : 'rgb(242 238 228 / .22)');
}

let racing = false;
function update() {
  if (racing) return;
  const km = kmAtScroll();
  const hudDate = q('[data-hud-date]'), hudClock = q('[data-hud-clock]'), hudLine = q('[data-hud-line]');

  if (km === null) {
    // introduction: the visitor's own day and time
    const t = now();
    paintSky(t.getFullYear(), t.getMonth() + 1, t.getDate(), t.getHours() * 60 + t.getMinutes());
    hudDate.textContent = 'today, where you are';
    hudClock.textContent = `${pad(t.getHours())}:${pad(t.getMinutes())}`;
    hudLine.textContent = `${runs.length} runs waiting at the door`;
    routePaths.forEach((p) => { p.style.strokeDashoffset = 1; });
    me.style.opacity = 0;
    showPins(-1);
    setProgress(0, -1);
    document.body.dataset.active = 'intro';
    return;
  }

  if (km >= TOTAL_KM - 1e-6 && q('[data-finale]').getBoundingClientRect().top < readingLine()) {
    const t = now();
    paintSky(t.getFullYear(), t.getMonth() + 1, t.getDate(), t.getHours() * 60 + t.getMinutes());
    routePaths.forEach((p) => { p.style.strokeDashoffset = 0; });
    me.style.opacity = 0;
    showPins(-1);
    hudDate.textContent = `all ${runs.length} at once · today`;
    hudClock.textContent = `${pad(t.getHours())}:${pad(t.getMinutes())}`;
    hudLine.textContent = `${TOTAL_KM.toFixed(2)} km · ${formatDuration(TOTAL_SEC)}`;
    setProgress(TOTAL_KM, runs.length);
    document.body.dataset.active = 'all';
    return;
  }

  let i = runs.findIndex((r) => km < r.start + r.route.distanceKm - 1e-9);
  if (i < 0) i = runs.length - 1;
  const run = runs[i], r = run.route;
  const local = Math.max(0, Math.min(r.distanceKm, km - run.start));
  const p = local / r.distanceKm;

  routePaths.forEach((path, j) => { path.style.strokeDashoffset = j < i ? 0 : j > i ? 1 : 1 - p; });
  routePaths.forEach((path, j) => path.classList.toggle('is-active', j === i));
  const [x, y] = project(pointAtWatchKm(r, local));
  me.setAttribute('cx', x); me.setAttribute('cy', y);
  me.style.fill = run.colour;
  me.style.opacity = 1;
  showPins(i);

  const [Y, M, D] = r.date.split('-').map(Number);
  const minute = toMin(r.startTime) + (local * r.paceSecPerKm) / 60;
  paintSky(Y, M, D, minute);
  const dd = parseDate(r.date);
  hudDate.textContent = `edition ${pad(run.ed.number)} · ${dd.weekday} ${dd.d} ${dd.month}`;
  hudClock.textContent = minutesToClock(minute);
  hudLine.textContent = `km ${local.toFixed(2)} of ${r.distanceKm.toFixed(2)} · ${formatPace(r.paceSecPerKm)}/km · ${r.avgHeartRate} bpm`;
  setProgress(km, i);
  document.body.dataset.active = run.ed.number;
}

function setProgress(km, active) {
  segs.forEach((s, j) => {
    const r = runs[j];
    const f = Math.max(0, Math.min(1, (km - r.start) / r.route.distanceKm));
    s.firstElementChild.style.transform = `scaleX(${f})`;
    s.classList.toggle('is-active', j === active);
  });
  const sec = runs.reduce((a, r) => a + Math.max(0, Math.min(r.route.distanceKm, km - r.start)) * r.route.paceSecPerKm, 0);
  q('[data-total-line]').innerHTML = `<b>${km.toFixed(2)}</b> of ${TOTAL_KM.toFixed(2)} km · ${formatDuration(sec)} run so far`;
}

let ticking = false;
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; update(); }); } }, { passive: true });
addEventListener('resize', () => { sizeSky(); lastSkyKey = ''; scheduleMeasure(); });
new ResizeObserver(scheduleMeasure).observe(q('[data-column]'));
document.fonts.ready.then(scheduleMeasure);
addEventListener('load', scheduleMeasure);

// ── look inside an original edition, untouched ───────────────
const peek = q('[data-peek]'), frameEl = q('[data-peek-frame]');
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-peek-ed]');
  if (!b) return;
  const ed = runs[Number(b.dataset.peekEd)].ed;
  q('[data-peek-title]').textContent = `Edition ${pad(ed.number)} · ${ed.focus} — the original, exactly as it is`;
  q('[data-peek-open]').href = `../${ed.path}`;
  frameEl.src = `../${ed.path}`;
  peek.showModal();
});
const closePeek = () => { peek.close(); };
q('[data-peek-close]').addEventListener('click', closePeek);
peek.addEventListener('close', () => { frameEl.src = 'about:blank'; }); // stops any sound inside

// ── 4. the finale: every run at once ─────────────────────────
const finale = q('[data-finale]');
finale.id = 'all';
const steps = runs.reduce((a, r) => a + (r.route.cadenceSpm || 170) * (r.sec / 60), 0);
const turnsAll = runs.reduce((a, r) => { const t = findTurns(r.route.coordinates); a.L += t.filter((x) => x.side === 'L').length; a.R += t.filter((x) => x.side === 'R').length; return a; }, { L: 0, R: 0 });
const avgHr = runs.reduce((a, r) => a + r.route.avgHeartRate * r.sec, 0) / TOTAL_SEC;
const climb = runs.reduce((a, r) => a + r.route.elevationGainM, 0);
finale.innerHTML = `
  <p class="finale__kicker">∞ · All at once</p>
  <h2 class="finale__title">${runs.length} Sundays,<br>one run.</h2>
  <dl class="finale__poster">
    <div class="is-big"><dt>kilometres</dt><dd>${TOTAL_KM.toFixed(2)}</dd></div>
    <div><dt>running time</dt><dd>${formatDuration(TOTAL_SEC)}</dd></div>
    <div><dt>average pace</dt><dd>${formatPace(TOTAL_SEC / TOTAL_KM)}</dd></div>
    <div><dt>average heart</dt><dd>${Math.round(avgHr)}</dd></div>
    <div><dt>climbed</dt><dd>+${climb} m</dd></div>
    <div><dt>turns</dt><dd>${turnsAll.L} L · ${turnsAll.R} R</dd></div>
    <div><dt>steps, about</dt><dd>${Math.round(steps / 1000)}k</dd></div>
  </dl>
  <p class="finale__text">Every route is on the map now, from the same door. Press below and they all start at once: each dot runs its own route at its own pace (one real hour = twelve seconds), and each has its own footsteps at its own cadence. The short weeks come home first.</p>
  <button type="button" class="finale__race" data-race>Run all ${runs.length} at once</button>
  <ol class="finale__legend">${runs.map((r) => `<li style="--route:${r.colour}"><span></span><a href="../${r.ed.path}">${pad(r.ed.number)} · ${r.ed.focus}</a><i data-finish="${r.ed.number}"></i></li>`).join('')}</ol>
  <p class="finale__back"><a href="../">← back to the archive</a> · <a href="#">↑ back to the door</a></p>`;

const racers = q('[data-racers]');
let audio = null;
q('[data-race]').addEventListener('click', () => {
  if (racing) return;
  racing = true;
  document.body.classList.add('is-racing');
  routePaths.forEach((p) => { p.style.strokeDashoffset = 0; });
  me.style.opacity = 0;
  racers.innerHTML = runs.map((r) => `<circle r="80" style="fill:${r.colour}"/>`).join('');
  const dots = [...racers.children];
  finale.querySelectorAll('[data-finish]').forEach((f) => { f.textContent = ''; });
  const SCALE = 12 / 3600; // seconds of animation per real second
  const longest = Math.max(...runs.map((r) => r.sec)) * SCALE;

  // footsteps: one track per run, each at its own cadence and pitch
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  const noise = audio.createBuffer(1, audio.sampleRate * 0.2, audio.sampleRate);
  noise.getChannelData(0).forEach((_, k, arr) => { arr[k] = Math.random() * 2 - 1; });
  const out = audio.createGain(); out.gain.value = 0.55; out.connect(audio.destination);
  const t0 = audio.currentTime + 0.1;
  runs.forEach((r, j) => {
    const interval = 60 / (r.route.cadenceSpm || 170);
    const pan = audio.createStereoPanner(); pan.pan.value = runs.length > 1 ? -0.85 + (1.7 * j) / (runs.length - 1) : 0;
    pan.connect(out);
    for (let t = t0; t < t0 + r.sec * SCALE; t += interval) {
      const s = audio.createBufferSource(); s.buffer = noise;
      const bp = audio.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 140 + j * 55; bp.Q.value = 3;
      const g = audio.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.7, t + 0.006); g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      s.connect(bp).connect(g).connect(pan);
      s.start(t, 0, 0.1);
    }
  });

  const begin = performance.now();
  const frameRace = (tNow) => {
    const el = (tNow - begin) / 1000;
    runs.forEach((r, j) => {
      const f = Math.min(1, el / (r.sec * SCALE));
      const [x, y] = project(pointAtWatchKm(r.route, f * r.route.distanceKm));
      dots[j].setAttribute('cx', x); dots[j].setAttribute('cy', y);
      if (f >= 1) { const fin = finale.querySelector(`[data-finish="${r.ed.number}"]`); if (!fin.textContent) fin.textContent = `home after ${formatDuration(r.sec)}`; }
    });
    const realSec = Math.min(el / SCALE, Math.max(...runs.map((r) => r.sec)));
    q('[data-hud-clock]').textContent = formatDuration(realSec);
    q('[data-hud-date]').textContent = `all ${runs.length} at once · elapsed`;
    if (el < longest + 0.5) requestAnimationFrame(frameRace);
    else { racing = false; document.body.classList.remove('is-racing'); racers.innerHTML = ''; update(); }
  };
  requestAnimationFrame(frameRace);
});

measure();
