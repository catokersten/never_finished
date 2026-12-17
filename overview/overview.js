// ─────────────────────────────────────────────────────────────
//  OVERVIEW — the index of the archive.
//  Built entirely from data/editions.js, so it grows by itself.
//
//  It follows the visitor's local clock (like edition 07):
//    05:00–07:59  dawn     → TALLY   (numbers, ascending, cold)
//    08:00–17:59  day      → LEDGER  (every edition, every detail)
//    18:00–21:59  evening  → TALLY   (numbers, descending, warm)
//    22:00–04:59  night    → BUNDLE  (only the routes, drawn on top
//                                     of each other from the door)
//  Chance, by rule: each day one edition is lifted out —
//    days since 1 Jan 1970 (local date) modulo number of editions.
//
//  Preview another time while developing:  index.html?time=23:30
// ─────────────────────────────────────────────────────────────

import { EDITIONS } from '../data/editions.js';
import { START } from '../data/start.js';
import { WATER } from '../data/ghent.js';
import { durationSeconds, formatDuration, formatPace, makeProjection, parseDate } from '../data/lib/run.js';

const archiveEl = document.querySelector('[data-archive]');
const clockEl = document.querySelector('[data-clockline]');
const colophonEl = document.querySelector('[data-colophon]');

// ── time ─────────────────────────────────────────────────────
function now() {
  const param = new URLSearchParams(location.search).get('time');
  const d = new Date();
  if (param && /^\d{1,2}:\d{2}$/.test(param)) {
    const [h, m] = param.split(':').map(Number);
    d.setHours(h, m, 0, 0);
  }
  return d;
}

function phaseOf(date) {
  const h = date.getHours();
  if (h >= 5 && h < 8) return 'dawn';
  if (h >= 8 && h < 18) return 'day';
  if (h >= 18 && h < 22) return 'evening';
  return 'night';
}

const ARRANGEMENT = { dawn: 'tally', day: 'ledger', evening: 'tally', night: 'bundle' };
const NEXT = {
  dawn: ['08:00', 'the ledger'],
  day: ['18:00', 'a tally of numbers'],
  evening: ['22:00', 'a bundle of routes'],
  night: ['05:00', 'a tally of numbers'],
};
const DESCRIPTION = {
  dawn: 'Early. The index is only a count of weeks so far, read from the first one.',
  day: 'Daytime. The index is a ledger: every edition with all its numbers.',
  evening: 'Evening. The index is a tally, read backwards from this week.',
  night: 'Night. The index shows only where the runs went, all at once, from the same front door.',
};

function featuredIndex(date) {
  const localDays = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())) / 86400000);
  return localDays % EDITIONS.length;
}

const pad = (n) => String(n).padStart(2, '0');
const hhmm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

// ── shared geometry: every route in one frame, centred on the door
const project = makeProjection(START.lat, START.lon);
const allPoints = EDITIONS.flatMap((e) => e.route.coordinates.map(project));
const frame = (() => {
  const xs = allPoints.map((p) => p[0]), ys = allPoints.map((p) => p[1]);
  const pad = 250;
  return { x: Math.min(...xs) - pad, y: Math.min(...ys) - pad, w: Math.max(...xs) - Math.min(...xs) + pad * 2, h: Math.max(...ys) - Math.min(...ys) + pad * 2 };
})();
const pathD = (coords) => coords.map(project).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
const svgNS = 'http://www.w3.org/2000/svg';

function farthestPoint(coords) {
  let best = [0, 0], dist = -1;
  for (const p of coords.map(project)) {
    const d = Math.hypot(p[0], p[1]);
    if (d > dist) { dist = d; best = p; }
  }
  return best;
}

function stats(route) {
  return {
    km: route.distanceKm.toFixed(2),
    time: formatDuration(durationSeconds(route)),
    pace: formatPace(route.paceSecPerKm),
    bpm: route.avgHeartRate,
  };
}

function dateLabel(iso) {
  const d = parseDate(iso);
  return `${d.weekday.slice(0, 3)} ${d.d} ${d.month.slice(0, 3)} ${d.y}`;
}

// ── LEDGER (day) ─────────────────────────────────────────────
function renderLedger(featured) {
  const maxKm = Math.max(...EDITIONS.map((e) => e.route.distanceKm));
  const rows = [...EDITIONS].reverse().map((ed) => {
    const r = ed.route, s = stats(r);
    const isFeatured = EDITIONS.indexOf(ed) === featured;
    return `
      <a class="ledger__row${isFeatured ? ' is-featured' : ''}" href="${ed.path}">
        <span class="ledger__no">${pad(ed.number)}</span>
        <span class="ledger__focus">${ed.focus}${isFeatured ? '<em class="ledger__pick">lifted out today</em>' : ''}</span>
        <span class="ledger__meta">
          <span>${dateLabel(r.date)} · ${r.startTime}</span>
          <span class="ledger__name">${r.name}</span>
          <span>${s.km} km · ${s.time} · ${s.pace}/km · ${s.bpm} bpm</span>
          <span class="ledger__prop">${ed.property}</span>
        </span>
        <svg class="ledger__trace" viewBox="${frame.x} ${frame.y} ${frame.w} ${frame.h}" aria-hidden="true">
          <path class="ledger__all" d="${EDITIONS.map((e) => pathD(e.route.coordinates)).join('')}"/>
          <path class="ledger__route" d="${pathD(r.coordinates)}" pathLength="1"/>
          <circle cx="0" cy="0" r="90"/>
        </svg>
        <span class="ledger__ruler" style="--share:${(r.distanceKm / maxKm).toFixed(3)}" aria-hidden="true"></span>
      </a>`;
  }).join('');
  return `<section class="ledger" aria-label="All editions, newest first">${rows}</section>`;
}

// ── TALLY (dawn and evening) ─────────────────────────────────
function renderTally(featured, phase) {
  const kms = EDITIONS.map((e) => e.route.distanceKm);
  const paces = EDITIONS.map((e) => e.route.paceSecPerKm);
  const lerp = (v, a, b, lo, hi) => (b === a ? (lo + hi) / 2 : lo + ((v - a) / (b - a)) * (hi - lo));
  const order = phase === 'evening' ? [...EDITIONS].reverse() : EDITIONS;
  const items = order.map((ed) => {
    const r = ed.route;
    const wght = Math.round(lerp(r.distanceKm, Math.min(...kms), Math.max(...kms), 220, 800));
    // faster pace → narrower, more compressed numeral
    const wdth = Math.round(lerp(r.paceSecPerKm, Math.min(...paces), Math.max(...paces), 75, 100));
    const isFeatured = EDITIONS.indexOf(ed) === featured;
    return `<a class="tally__n${isFeatured ? ' is-featured' : ''}" href="${ed.path}"
      style="font-variation-settings:'wght' ${wght},'wdth' ${wdth},'opsz' 96"
      data-caption="${pad(ed.number)} — ${ed.focus}. ${r.name}, ${r.distanceKm.toFixed(2)} km at ${formatPace(r.paceSecPerKm)}/km.">
      <span class="visually-hidden">Edition </span>${pad(ed.number)}<span class="visually-hidden">: ${ed.focus}</span></a>`;
  }).join(' ');
  const f = EDITIONS[featured];
  return `
    <section class="tally" aria-label="All editions as numbers">
      <p class="tally__legend">Weight of each number = distance. Width = pace (narrower is faster).</p>
      <div class="tally__numbers">${items}</div>
      <p class="tally__caption" data-caption-out>${pad(f.number)} — ${f.focus}. Lifted out today.</p>
    </section>`;
}

// ── BUNDLE (night) ───────────────────────────────────────────
function renderBundle(featured) {
  const water = WATER.map((w) => `<path class="bundle__water" d="${pathD(w.points)}" style="stroke-width:${w.width * 14}"/>`).join('');
  const routes = EDITIONS.map((ed, i) => {
    const r = ed.route;
    const [lx, ly] = farthestPoint(r.coordinates);
    return `
      <a class="bundle__route${i === featured ? ' is-featured' : ''}" href="${ed.path}"
         data-caption="${pad(ed.number)} — ${ed.focus} · ${r.name} · ${r.distanceKm.toFixed(2)} km">
        <title>Edition ${pad(ed.number)}: ${ed.focus}</title>
        <path class="bundle__hit" d="${pathD(r.coordinates)}"/>
        <path class="bundle__line" d="${pathD(r.coordinates)}" pathLength="1" style="--i:${i}"/>
        <text class="bundle__label" x="${lx.toFixed(0)}" y="${ly.toFixed(0)}" dy="-60">${pad(ed.number)}</text>
      </a>`;
  }).join('');
  const list = EDITIONS.map((ed, i) => `<li${i === featured ? ' class="is-featured"' : ''}><a href="${ed.path}">${pad(ed.number)}</a></li>`).join('');
  return `
    <section class="bundle" aria-label="All routes drawn on top of each other">
      <div class="bundle__scroller" data-scroller><svg class="bundle__map" viewBox="${frame.x} ${frame.y} ${frame.w} ${frame.h}" preserveAspectRatio="xMidYMid meet">
        <g>${water}</g>
        <g>${routes}</g>
        <circle class="bundle__door" cx="0" cy="0" r="70"/>
        <circle class="bundle__door-ring" cx="0" cy="0" r="70"/>
      </svg></div>
      <p class="bundle__caption" data-caption-out>All ${EDITIONS.length} routes, from one front door. Hover or tap a line.</p>
      <ol class="bundle__list">${list}</ol>
    </section>`;
}

// ── page ─────────────────────────────────────────────────────
let currentPhase = null;

function render() {
  const t = now();
  const phase = phaseOf(t);
  const featured = featuredIndex(t);
  const [nextTime, nextName] = NEXT[phase];

  clockEl.innerHTML = `<span class="clockline__time">${hhmm(t)}</span> where you are. ${DESCRIPTION[phase]} <span class="clockline__next">At ${nextTime} it becomes ${nextName}.</span>`;

  if (phase === currentPhase) return; // only rebuild when the arrangement changes
  currentPhase = phase;
  document.body.className = `is-${phase} arrangement-${ARRANGEMENT[phase]}`;

  archiveEl.innerHTML =
    ARRANGEMENT[phase] === 'ledger' ? renderLedger(featured) :
    ARRANGEMENT[phase] === 'tally' ? renderTally(featured, phase) :
    renderBundle(featured);

  wireCaptions();
  // start the swipeable night map centred on the front door
  const sc = archiveEl.querySelector('[data-scroller]');
  if (sc) sc.scrollLeft = ((0 - frame.x) / frame.w) * sc.scrollWidth - sc.clientWidth / 2;

  const f = EDITIONS[featured];
  colophonEl.innerHTML = `
    <p><strong>${EDITIONS.length} editions</strong> so far, one per week, ${dateLabel(EDITIONS[0].route.date)} – ${dateLabel(EDITIONS[EDITIONS.length - 1].route.date)}.
    Total ${EDITIONS.reduce((a, e) => a + e.route.distanceKm, 0).toFixed(1)} km.</p>
    <p><strong>Rule of chance.</strong> Each day one edition is lifted out of the archive: the number of days since 1 January 1970 (your local date), modulo ${EDITIONS.length}. Today that is № ${pad(f.number)}.</p>
    <p><strong>Rule of time.</strong> This page reads your clock. 05:00 tally · 08:00 ledger · 18:00 tally, reversed · 22:00 routes only.</p>
    <p class="colophon__note">Routes hand-traced along real streets; statistics are illustrative estimates.</p>`;
}

function wireCaptions() {
  const out = archiveEl.querySelector('[data-caption-out]');
  if (!out) return;
  const initial = out.textContent;
  archiveEl.querySelectorAll('[data-caption]').forEach((el) => {
    const show = () => { out.textContent = el.dataset.caption; };
    el.addEventListener('mouseenter', show);
    el.addEventListener('focus', show);
    el.addEventListener('mouseleave', () => { out.textContent = initial; });
  });
}

document.querySelector('[data-start-address]').textContent = `${START.address}, ${START.postcode} ${START.city}`;
render();
document.body.classList.remove('is-loading');
// check the clock every 20 seconds; rebuild only when the hour crosses a boundary
setInterval(render, 20000);
