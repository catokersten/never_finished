// ─────────────────────────────────────────────────────────────
//  EDITION 01 · TEXT ONLY, EXACTLY ONE SCREEN
//  1. fill the poster with route-01's numbers and words
//  2. size every piece of text to the largest size that fits its
//     grid cell — again whenever the screen changes shape
// ─────────────────────────────────────────────────────────────

import route from '../data/routes/route-01.js';
import { START } from '../data/start.js';
import { durationSeconds, formatDuration, formatPace, addToClock, findTurns, parseDate } from '../data/lib/run.js';

const $ = (s) => document.querySelector(s);
const date = parseDate(route.date);
const seconds = durationSeconds(route);
const turns = findTurns(route.coordinates);

// ── content ──────────────────────────────────────────────────
$('[data-head]').textContent =
  ` · № 01 · ${date.weekday} ${date.d} ${date.month} ${date.y} · ${route.startTime} → ${addToClock(route.startTime, seconds)} · ${route.weather.tempC}°C, ${route.weather.sky}`;
$('[data-dist]').textContent = route.distanceKm.toFixed(2);
$('[data-time]').textContent = formatDuration(seconds);
$('[data-pace]').textContent = formatPace(route.paceSecPerKm);
$('[data-hr]').textContent = route.avgHeartRate;
$('[data-climb]').innerHTML = `+${route.elevationGainM}<span class="unit-small">m</span>`;

const L = turns.filter((t) => t.side === 'L').length;
const R = turns.length - L;
$('[data-turns-label]').textContent = `turns, in the order they came · ${L} left (thin) · ${R} right (heavy)`;
$('[data-turns]').innerHTML = turns.map((t) => `<span class="${t.side === 'L' ? 'l' : 'r'}">${t.side}</span>`).join(' ');

$('[data-obs]').textContent = `“${route.observation}”`;
const via = [...new Set(route.observations.map((o) => o.place))];
$('[data-route]').textContent = `${START.address.replace('Ottergemsesteenweg', 'Ottergemsestwg')} → ${via.join(' → ')} → back again`;

// ── fitting ──────────────────────────────────────────────────
const poster = $('[data-poster]');

function available(el) {
  const cell = el.parentElement;
  const cs = getComputedStyle(cell);
  let w = cell.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  let h = cell.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const label = cell.querySelector('.label');
  if (label && getComputedStyle(label).position !== 'absolute') h -= label.offsetHeight;
  if (label && getComputedStyle(label).position === 'absolute') h -= label.offsetHeight * 1.1;
  return { w, h };
}

// single line: measure once at 100px, scale linearly
function fitLine(el) {
  const { w, h } = available(el);
  el.style.fontSize = '100px';
  el.style.width = 'max-content';
  const r = el.getBoundingClientRect();
  const size = Math.max(4, Math.floor(100 * Math.min(w / r.width, h / r.height) * 0.985 * 10) / 10);
  el.style.fontSize = `${size}px`;
}

// wrapped paragraph: binary search the biggest size that fits
function fitWrap(el) {
  const { w, h } = available(el);
  el.style.width = `${w}px`;
  let lo = 4, hi = 400;
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2;
    el.style.fontSize = `${mid}px`;
    if (el.scrollHeight <= h && el.scrollWidth <= w) lo = mid; else hi = mid;
  }
  el.style.fontSize = `${Math.floor(lo * 10) / 10}px`;
}

function fitAll() {
  poster.querySelectorAll('[data-fit]').forEach((el) => (el.classList.contains('fit--wrap') ? fitWrap(el) : fitLine(el)));
  poster.classList.add('is-set');
}

let frame = 0;
const refit = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(fitAll); };

// wait for the typefaces, because their widths decide everything
Promise.all([
  document.fonts.load('900 100px Shoulders'),
  document.fonts.load('200 100px Shoulders'),
  document.fonts.load('400 16px "Plex Mono"'),
  document.fonts.load('italic 400 16px "Plex Mono"'),
  document.fonts.load('600 16px "Plex Mono"'),
]).finally(fitAll);

new ResizeObserver(refit).observe(poster);
window.addEventListener('orientationchange', refit);
