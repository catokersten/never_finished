// ─────────────────────────────────────────────────────────────
//  EDITION 03 · TWO READINGS
//  Builds both readings from route-03. CSS shows one of them.
// ─────────────────────────────────────────────────────────────

import route from '../data/routes/route-03.js';
import { WATER, PARKS } from '../data/ghent.js';
import { durationSeconds, formatDuration, formatPace, parseDate, clockAtKm, makeProjection, pathLengthKm, haversine, findTurns, addToClock } from '../data/lib/run.js';

const date = parseDate(route.date);
const total = durationSeconds(route);
const splits = route.splits.map((s, i) => ({ ...s, from: i ? route.splits[i - 1].km : 0, i }));
const splitAt = (km) => splits.find((s) => km <= s.km + 1e-9) || splits[splits.length - 1];
const turns = findTurns(route.coordinates);

// ═════════════════════════════════════════════════════════════
//  MOBILE — the walk: one moment per screen
// ═════════════════════════════════════════════════════════════
function hrColour(hr) {
  // 135 bpm: frost blue-black … 170 bpm: ember
  const t = Math.max(0, Math.min(1, (hr - 135) / 35));
  const cold = [17, 27, 38], warm = [74, 24, 18];
  return `rgb(${cold.map((c, i) => Math.round(c + (warm[i] - c) * t)).join(' ')})`;
}

function buildWalk() {
  const walk = document.querySelector('[data-walk]');
  const progress = (km) => `<div class="walk__progress" aria-hidden="true"><span style="width:${((km / route.distanceKm) * 100).toFixed(1)}%"></span></div>`;
  const pulse = (hr) => `<span class="walk__pulse" style="--beat:${(60 / hr).toFixed(3)}s" aria-label="${hr} beats per minute"></span>`;

  const screens = [];
  screens.push(`
    <section class="walk__screen walk__screen--intro" style="--bg:${hrColour(120)}">
      ${progress(0)}
      <a class="walk__back" href="../">← Never Finished</a>
      <p class="walk__kicker">Edition 03 · ${date.weekday} ${date.d} ${date.month} · ${route.startTime}<br>${route.weather.tempC}°C · ${route.weather.sky}</p>
      <h1 class="walk__title">${route.name}</h1>
      <p class="walk__lede">${route.moments.length} moments, one kilometre apart, more or less. Keep scrolling, the way you keep running.</p>
      <p class="walk__hint">${pulse(route.avgHeartRate)} ↓</p>
    </section>`);

  route.moments.forEach((m, n) => {
    const s = splitAt(m.km);
    screens.push(`
      <section class="walk__screen" style="--bg:${hrColour(s.hr)}">
        ${progress(m.km)}
        <p class="walk__clock">${clockAtKm(route, m.km)}</p>
        <p class="walk__km"><span>km</span>${m.km.toFixed(1)}</p>
        <p class="walk__place">${m.place}</p>
        <p class="walk__text">${m.text}</p>
        <p class="walk__body">${pulse(s.hr)} <span>${s.hr}</span> bpm · ${formatPace(s.pace)} /km <span class="walk__count">${n + 1}/${route.moments.length}</span></p>
      </section>`);
  });

  screens.push(`
    <section class="walk__screen walk__screen--end" style="--bg:${hrColour(route.maxHeartRate)}">
      ${progress(route.distanceKm)}
      <p class="walk__clock">${addToClock(route.startTime, total)}</p>
      <p class="walk__km"><span>km</span>${route.distanceKm.toFixed(2)}</p>
      <dl class="walk__totals">
        <div><dt>time</dt><dd>${formatDuration(total)}</dd></div>
        <div><dt>pace</dt><dd>${formatPace(route.paceSecPerKm)}</dd></div>
        <div><dt>heart</dt><dd>${route.avgHeartRate}</dd></div>
        <div><dt>climb</dt><dd>+${route.elevationGainM} m</dd></div>
        <div><dt>turns</dt><dd>${turns.filter((t) => t.side === 'L').length}L · ${turns.filter((t) => t.side === 'R').length}R</dd></div>
      </dl>
      <p class="walk__text walk__text--small">${route.observation}</p>
      <p class="walk__later">Later, on a bigger screen, this same run turns into a map and a chart.</p>
      <a class="walk__back walk__back--end" href="../">← back to the archive</a>
    </section>`);

  walk.innerHTML = screens.join('');
}

// ═════════════════════════════════════════════════════════════
//  DESKTOP — the desk: a linked instrument
// ═════════════════════════════════════════════════════════════
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  parent?.append(e);
  return e;
};

// cumulative watch-km at every point of the traced line
const cum = (() => {
  const scale = route.distanceKm / pathLengthKm(route.coordinates);
  const c = [0];
  for (let i = 1; i < route.coordinates.length; i++) c.push(c[i - 1] + (haversine(route.coordinates[i - 1], route.coordinates[i]) / 1000) * scale);
  return c;
})();

function pointAtKmScaled(km) {
  const co = route.coordinates;
  for (let i = 1; i < co.length; i++) {
    if (cum[i] >= km) {
      const t = (km - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
      return [co[i - 1][0] + (co[i][0] - co[i - 1][0]) * t, co[i - 1][1] + (co[i][1] - co[i - 1][1]) * t];
    }
  }
  return co[co.length - 1];
}

// the traced line cut into pieces, one per watch-kilometre
function lineByKm() {
  return splits.map((s) => [pointAtKmScaled(s.from), ...route.coordinates.filter((_, i) => cum[i] > s.from && cum[i] < s.km), pointAtKmScaled(s.km)]);
}

function weighted(a, b, key) {
  let sum = 0, len = 0;
  for (const s of splits) {
    const lo = Math.max(a, s.from), hi = Math.min(b, s.km);
    if (hi > lo) { sum += s[key] * (hi - lo); len += hi - lo; }
  }
  return sum / len;
}

function buildDesk() {
  const q = (s) => document.querySelector(s);
  q('[data-desk-date]').textContent = `${date.weekday} ${date.d} ${date.month} ${date.y} · ${route.startTime}–${addToClock(route.startTime, total)}`;
  q('[data-desk-title]').textContent = route.name;
  q('[data-desk-summary]').textContent = `${route.summary} ${route.observation}`;

  const L = turns.filter((t) => t.side === 'L').length;
  const totals = [
    ['distance', route.distanceKm.toFixed(2), 'km'],
    ['time', formatDuration(total), 'h:m:s'],
    ['pace', formatPace(route.paceSecPerKm), 'min/km'],
    ['heart', route.avgHeartRate, `bpm avg · ${route.maxHeartRate} max`],
    ['climb', `+${route.elevationGainM}`, 'm'],
    ['turns', `${L} / ${turns.length - L}`, 'left / right'],
    ['cadence', route.cadenceSpm, 'steps/min'],
    ['air', `${route.weather.tempC}°`, route.weather.sky],
  ];
  q('[data-desk-totals]').innerHTML = totals.map(([k, v, u]) => `<div><dt>${k}</dt><dd>${v}</dd><small>${u}</small></div>`).join('');

  // ── map ──
  const project = makeProjection(route.coordinates[0][0], route.coordinates[0][1]);
  const pts = route.coordinates.map(project);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const pad = 220;
  const vb = [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + pad * 2, Math.max(...ys) - Math.min(...ys) + pad * 2];
  const map = q('[data-map]');
  map.setAttribute('viewBox', vb.join(' '));
  const d = (coords) => coords.map(project).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');

  // graticule every 250 m
  const grid = el('g', { class: 'map__grid' }, map);
  for (let x = Math.ceil(vb[0] / 250) * 250; x < vb[0] + vb[2]; x += 250) el('line', { x1: x, x2: x, y1: vb[1], y2: vb[1] + vb[3] }, grid);
  for (let y = Math.ceil(vb[1] / 250) * 250; y < vb[1] + vb[3]; y += 250) el('line', { y1: y, y2: y, x1: vb[0], x2: vb[0] + vb[2] }, grid);
  PARKS.forEach((p) => el('path', { d: d(p.points) + 'Z', class: 'map__park' }, map));
  WATER.forEach((w) => {
    el('path', { d: d(w.points), class: 'map__water', 'stroke-width': w.width * 9 }, map);
  });
  const segs = el('g', { class: 'map__route' }, map);
  lineByKm().forEach((piece, i) => el('path', { d: d(piece), 'data-km': i, class: 'map__seg' }, segs));
  // km ticks
  splits.slice(0, -1).forEach((s) => {
    const [x, y] = project(pointAtKmScaled(s.km));
    el('circle', { cx: x, cy: y, r: 22, class: 'map__tick', 'data-km': s.i }, map);
    const t = el('text', { x: x + 34, y: y + 12, class: 'map__ticklabel', 'data-km': s.i }, map);
    t.textContent = s.km;
  });
  route.moments.forEach((m, n) => {
    const [x, y] = project(pointAtKmScaled(m.km));
    const g = el('g', { class: 'map__note', 'data-km': splitAt(m.km).i }, map);
    el('circle', { cx: x, cy: y, r: 46 }, g);
    const t = el('text', { x, y: y + 15 }, g);
    t.textContent = n + 1;
  });
  el('rect', { x: -40, y: -40, width: 80, height: 80, class: 'map__door' }, map);
  const label = el('text', { x: 70, y: 20, class: 'map__doorlabel' }, map);
  label.textContent = 'Ottergemsesteenweg 131';
  // scale bar: 500 m
  const sx = vb[0] + 120, sy = vb[1] + vb[3] - 110;
  el('line', { x1: sx, x2: sx + 500, y1: sy, y2: sy, class: 'map__scale' }, map);
  const st = el('text', { x: sx, y: sy - 24, class: 'map__ticklabel' }, map);
  st.textContent = '500 m';

  // ── chart ──
  const chart = q('[data-chart]');
  const W = 1000, H = 360, top = 30, bottom = 300;
  const paces = splits.map((s) => s.pace), hrs = splits.map((s) => s.hr);
  const pMin = Math.min(...paces) - 6, pMax = Math.max(...paces) + 4;
  const hMin = Math.min(...hrs) - 4, hMax = Math.max(...hrs) + 4;
  const xAt = (km) => (km / route.distanceKm) * W;
  const yPace = (p) => bottom - ((pMax - p) / (pMax - pMin)) * (bottom - top);
  const yHr = (h) => bottom - ((h - hMin) / (hMax - hMin)) * (bottom - top);
  for (let p = Math.ceil(pMin / 5) * 5; p <= pMax; p += 5) {
    el('line', { x1: 0, x2: W, y1: yPace(p), y2: yPace(p), class: 'chart__grid' }, chart);
  }
  splits.forEach((s) => {
    el('rect', { x: xAt(s.from) + 2, width: xAt(s.km) - xAt(s.from) - 4, y: yPace(s.pace), height: bottom - yPace(s.pace), class: 'chart__bar', 'data-km': s.i }, chart);
    const t = el('text', { x: (xAt(s.from) + xAt(s.km)) / 2, y: bottom + 26, class: 'chart__label', 'data-km': s.i }, chart);
    t.textContent = s.i === splits.length - 1 ? `+${(s.km - s.from).toFixed(2)}` : `km ${s.km}`;
    const v = el('text', { x: (xAt(s.from) + xAt(s.km)) / 2, y: yPace(s.pace) - 8, class: 'chart__value', 'data-km': s.i }, chart);
    v.textContent = formatPace(s.pace);
  });
  const avgY = yPace(route.paceSecPerKm);
  el('line', { x1: 0, x2: W, y1: avgY, y2: avgY, class: 'chart__avg' }, chart);
  const hrPath = splits.map((s, i) => `${i ? 'L' : 'M'}${((xAt(s.from) + xAt(s.km)) / 2).toFixed(1)},${yHr(s.hr).toFixed(1)}`).join('');
  el('path', { d: hrPath, class: 'chart__hr' }, chart);
  splits.forEach((s) => {
    el('circle', { cx: (xAt(s.from) + xAt(s.km)) / 2, cy: yHr(s.hr), r: 5, class: 'chart__hrdot', 'data-km': s.i }, chart);
  });
  route.moments.forEach((m, n) => {
    const t = el('text', { x: xAt(m.km), y: 18, class: 'chart__note', 'data-km': splitAt(m.km).i }, chart);
    t.textContent = n + 1;
  });

  // ── mirror: the out-and-back comparison ──
  const turn = route.moments.find((m) => /Brugse Poort/.test(m.place))?.km ?? route.distanceKm / 2;
  const startCanal = route.moments.find((m) => /Coupure/.test(m.place))?.km ?? turn - 1;
  const len = turn - startCanal;
  const outP = weighted(startCanal, turn, 'pace'), backP = weighted(turn, turn + len, 'pace');
  const outH = weighted(startCanal, turn, 'hr'), backH = weighted(turn, turn + len, 'hr');
  q('[data-mirror]').innerHTML = `
    <h2>Mirror</h2>
    <p>The same ${len.toFixed(1)} km of canal, run twice — out along one bank, back along the other.</p>
    <table>
      <tr><th></th><th>out · km ${startCanal.toFixed(1)}–${turn.toFixed(1)}</th><th>back · km ${turn.toFixed(1)}–${(turn + len).toFixed(1)}</th><th>difference</th></tr>
      <tr><td>pace</td><td>${formatPace(outP)}</td><td>${formatPace(backP)}</td><td>${(backP - outP).toFixed(1)} s/km</td></tr>
      <tr><td>heart</td><td>${outH.toFixed(0)}</td><td>${backH.toFixed(0)}</td><td>${(backH - outH > 0 ? '+' : '') + (backH - outH).toFixed(0)} bpm</td></tr>
    </table>
    <p class="desk__note">${backP < outP ? 'Faster on the way back, for a few beats more. Knowing where the end is changes the legs.' : 'Slower on the way back. The canal was longer than it looked.'}</p>`;

  // ── log ──
  q('[data-log]').innerHTML = `
    <thead><tr><th>#</th><th>km</th><th>clock</th><th>place</th><th>note</th><th>split</th><th>bpm</th></tr></thead>
    <tbody>${route.moments.map((m, n) => {
      const s = splitAt(m.km);
      return `<tr data-km="${s.i}"><td>${n + 1}</td><td>${m.km.toFixed(1)}</td><td>${clockAtKm(route, m.km)}</td><td>${m.place}</td><td>${m.text}</td><td>${formatPace(s.pace)}</td><td>${s.hr}</td></tr>`;
    }).join('')}</tbody>`;

  // ── linking: hover a kilometre anywhere, light it up everywhere ──
  const readout = q('[data-readout]');
  const desk = q('[data-desk]');
  const idle = `Hover a bar, a piece of the route or a line of the log.`;
  readout.textContent = idle;
  const highlight = (i) => {
    desk.querySelectorAll('.is-hl').forEach((n) => n.classList.remove('is-hl'));
    desk.classList.toggle('has-hl', i !== null);
    if (i === null) { readout.textContent = idle; return; }
    desk.querySelectorAll(`[data-km="${i}"]`).forEach((n) => n.classList.add('is-hl'));
    const s = splits[i];
    const notes = route.moments.map((m, n) => ({ ...m, n: n + 1 })).filter((m) => splitAt(m.km).i === i);
    readout.innerHTML = `<b>km ${s.from}–${s.km}</b> · ${formatPace(s.pace)}/km (${s.pace - route.paceSecPerKm >= 0 ? '+' : ''}${s.pace - route.paceSecPerKm} s vs average) · ${s.hr} bpm · ${clockAtKm(route, s.from)}–${clockAtKm(route, s.km)}${notes.map((m) => `<br><i>${m.n}. ${m.place}:</i> ${m.text}`).join('')}`;
  };
  desk.addEventListener('mouseover', (e) => {
    const t = e.target.closest('[data-km]');
    highlight(t ? Number(t.dataset.km) : null);
  });
  desk.addEventListener('mouseleave', () => highlight(null));
}

buildWalk();
buildDesk();
