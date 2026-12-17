// ─────────────────────────────────────────────────────────────
//  EDITION 06 · THE PAGE IS A MAP
//  latitude/longitude → pixels. That one function lays out the page.
// ─────────────────────────────────────────────────────────────

import route from '../data/routes/route-06.js';
import { START } from '../data/start.js';
import { WATER, PARKS, PONDS, PLACES } from '../data/ghent.js';
import { durationSeconds, formatDuration, formatPace, parseDate, makeProjection, findTurns, bearing, haversine, pathLengthKm, clockAtKm } from '../data/lib/run.js';

const PHOTO_DIR = '../assets/photos/edition-06/';
const q = (s) => document.querySelector(s);
const date = parseDate(route.date);
const total = durationSeconds(route);

// ── the scale of the page: pixels per metre ──────────────────
const PX_PER_M = innerWidth < 700 ? 0.5 : 0.56;
const MARGIN = 900; // metres of city around the route
const metres = makeProjection(START.lat, START.lon);
const all = route.coordinates.map(metres);
const minX = Math.min(...all.map((p) => p[0])) - MARGIN, maxX = Math.max(...all.map((p) => p[0])) + MARGIN;
const minY = Math.min(...all.map((p) => p[1])) - MARGIN, maxY = Math.max(...all.map((p) => p[1])) + MARGIN;
const W = (maxX - minX) * PX_PER_M, H = (maxY - minY) * PX_PER_M;

/** THE layout function: where on the page is this place? */
const place = ([lat, lon]) => {
  const [x, y] = metres([lat, lon]);
  return [(x - minX) * PX_PER_M, (y - minY) * PX_PER_M];
};
/** …and back: which place is under this pixel? */
const unplace = (px, py) => {
  const kx = 111320 * Math.cos((START.lat * Math.PI) / 180);
  return [START.lat - (py / PX_PER_M + minY) / 110574, START.lon + (px / PX_PER_M + minX) / kx];
};

const sheet = q('[data-sheet]');
sheet.style.width = `${W}px`;
sheet.style.height = `${H}px`;
const svg = q('[data-svg]');
svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
svg.setAttribute('width', W);
svg.setAttribute('height', H);
const labels = q('[data-labels]');
const path = (pts, close = false) => pts.map(place).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('') + (close ? 'Z' : '');

let s = '';

// graticule: real lines of latitude and longitude, every 0.005°
const [lat0, lon0] = unplace(0, H), [lat1, lon1] = unplace(W, 0);
for (let la = Math.ceil(lat0 / 0.005) * 0.005; la < lat1; la += 0.005) {
  const [, y] = place([la, lon0]);
  s += `<line class="grat" x1="0" x2="${W}" y1="${y}" y2="${y}"/><text class="grat__t" x="8" y="${y - 6}">${la.toFixed(3)}° N</text>`;
}
for (let lo = Math.ceil(lon0 / 0.005) * 0.005; lo < lon1; lo += 0.005) {
  const [x] = place([lat0, lo]);
  s += `<line class="grat" y1="0" y2="${H}" x1="${x}" x2="${x}"/><text class="grat__t" x="${x + 6}" y="${H - 10}">${lo.toFixed(3)}° E</text>`;
}

PARKS.forEach((p) => { s += `<path class="park" d="${path(p.points, true)}"/>`; });
PONDS.forEach((p) => { s += `<path class="pond" d="${path(p.points, true)}"/>`; });
WATER.forEach((w) => {
  s += `<path class="water" id="w-${w.name}" d="${path(w.points)}" style="stroke-width:${w.width * 11 * PX_PER_M}"/>`;
  s += `<text class="water__t"><textPath href="#w-${w.name}" startOffset="35%">${w.name}</textPath></text>`;
});

// the route: shadow, line, then direction arrows every 400 m
s += `<path class="route route--shadow" d="${path(route.coordinates)}"/>`;
s += `<path class="route" d="${path(route.coordinates)}"/>`;

const scale = route.distanceKm / pathLengthKm(route.coordinates);
const cum = [0];
for (let i = 1; i < route.coordinates.length; i++) cum.push(cum[i - 1] + (haversine(route.coordinates[i - 1], route.coordinates[i]) / 1000) * scale);
const at = (km) => {
  const c = route.coordinates;
  for (let i = 1; i < c.length; i++) if (cum[i] >= km) {
    const t = (km - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    return { p: [c[i - 1][0] + (c[i][0] - c[i - 1][0]) * t, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * t], b: bearing(c[i - 1], c[i]) };
  }
  return { p: c[c.length - 1], b: 0 };
};
for (let km = 0.2; km < route.distanceKm; km += 0.4) {
  const { p, b } = at(km);
  const [x, y] = place(p);
  s += `<path class="arrow" d="M-9,6 L0,-9 L9,6 Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${b.toFixed(0)})"/>`;
}
for (let km = 1; km < route.distanceKm; km++) {
  const [x, y] = place(at(km).p);
  s += `<circle class="kmtick" cx="${x}" cy="${y}" r="13"/><text class="kmtick__t" x="${x}" y="${y + 4.5}">${km}</text>`;
}

// turns, found in the geometry of the line itself
const turns = findTurns(route.coordinates);
turns.forEach((t) => {
  const [x, y] = place(route.coordinates[t.index]);
  const ox = t.side === 'L' ? -22 : 22;
  s += `<text class="turn turn--${t.side}" x="${x + ox}" y="${y - 16}">${t.side === 'L' ? '↰' : '↱'}</text>`;
});
svg.innerHTML = s;

// ── HTML labels, positioned by coordinate ───────────────────
const put = (el, latlon, cls = '') => {
  const [x, y] = place(latlon);
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  if (cls) el.className = cls;
  labels.append(el);
  return el;
};

PLACES.forEach((p) => {
  const [x, y] = place([p.lat, p.lon]);
  if (x < 0 || y < 0 || x > W || y > H) return;
  const el = document.createElement('span');
  el.textContent = p.name;
  put(el, [p.lat, p.lon], `place place--${p.type}`);
});

const door = document.createElement('div');
door.innerHTML = `<b>131</b><span>Ottergemsesteenweg 131<br>start · finish<br>${route.startTime} → ${clockAtKm(route, route.distanceKm)}</span>`;
put(door, [START.lat, START.lon], 'door');

// observation pins: click to open what happened there
const card = q('[data-card]');
let openPin = null;
route.observations.forEach((o, i) => {
  const { p } = at(o.km);
  const pin = document.createElement('button');
  pin.type = 'button';
  pin.innerHTML = `<span class="pin__n">${String(i + 1).padStart(2, '0')}</span><span class="pin__place">${o.place}</span>`;
  pin.setAttribute('aria-label', `Note ${i + 1}: ${o.place}, km ${o.km}`);
  put(pin, p, `pin${o.photo ? ' pin--photo' : ''}`);
  pin.addEventListener('click', () => {
    if (openPin === pin) { closeCard(); return; }
    openPin?.classList.remove('is-open');
    openPin = pin;
    pin.classList.add('is-open');
    const [x, y] = place(p);
    card.hidden = false;
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
    card.innerHTML = `
      ${o.photo ? `<img src="${PHOTO_DIR}${o.photo}" alt="${o.place}">` : ''}
      <p class="card__meta">km ${o.km.toFixed(1)} · ${clockAtKm(route, o.km)} · ${p[0].toFixed(4)}° N ${p[1].toFixed(4)}° E</p>
      <p class="card__place">${o.place}</p>
      <p class="card__text">${o.text}</p>
      <button type="button" class="card__close" aria-label="Close">×</button>`;
    card.querySelector('.card__close').addEventListener('click', closeCard);
    labels.append(card);
  });
});
function closeCard() { card.hidden = true; openPin?.classList.remove('is-open'); openPin = null; }

// the title block also lives on the map — in the north-west corner
q('[data-summary]').innerHTML = `${date.weekday} ${date.d} ${date.month} ${date.y}, ${route.startTime}. <i>${route.name}.</i> ${route.summary}<br>
  <b>${route.distanceKm.toFixed(2)} km</b> · ${formatDuration(total)} · ${formatPace(route.paceSecPerKm)}/km · ${route.avgHeartRate} bpm · +${route.elevationGainM} m ·
  <b>${turns.filter((t) => t.side === 'L').length}</b> ↰ left, <b>${turns.filter((t) => t.side === 'R').length}</b> ↱ right<br>
  <span class="muted">${route.observations.length} notes are pinned where they happened. Scroll or drag in any direction. Route traced by hand; positions approximate.</span>`;

// ── instruments ──────────────────────────────────────────────
q('[data-scale] span').style.width = `${500 * PX_PER_M}px`;
const readout = q('[data-readout]');
function updateReadout() {
  const cx = scrollX + innerWidth / 2, cy = scrollY + innerHeight / 2;
  const [la, lo] = unplace(cx, cy);
  const d = haversine([la, lo], [START.lat, START.lon]);
  let nearest = null, nd = Infinity;
  PLACES.forEach((p) => { const dd = haversine([la, lo], [p.lat, p.lon]); if (dd < nd) { nd = dd; nearest = p; } });
  readout.innerHTML = `centre of your screen<br><b>${la.toFixed(4)}° N · ${lo.toFixed(4)}° E</b><br>${(d / 1000).toFixed(2)} km from the door${nearest && nd < 400 ? `<br>near ${nearest.name}` : ''}`;
}
addEventListener('scroll', () => requestAnimationFrame(updateReadout), { passive: true });

const goHome = (smooth = true) => {
  const [x, y] = place([START.lat, START.lon]);
  // put the door a little below-left of centre so the route (north) is in view
  window.scrollTo({ left: x - innerWidth * 0.45, top: y - innerHeight * 0.7, behavior: smooth ? 'smooth' : 'auto' });
};
q('[data-home]').addEventListener('click', () => goHome(true));

// drag to pan with a mouse (touch already scrolls natively)
let drag = null;
sheet.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse' || e.target.closest('button, a, .card')) return;
  drag = { x: e.clientX, y: e.clientY, sx: scrollX, sy: scrollY };
  document.body.classList.add('is-dragging');
});
addEventListener('pointermove', (e) => { if (drag) window.scrollTo(drag.sx - (e.clientX - drag.x), drag.sy - (e.clientY - drag.y)); });
addEventListener('pointerup', () => { drag = null; document.body.classList.remove('is-dragging'); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCard(); });

// on a phone the title block folds away: tap it to open
q('.title h1').addEventListener('click', () => q('.title').classList.toggle('is-open'));

goHome(false);
updateReadout();
