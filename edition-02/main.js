// ─────────────────────────────────────────────────────────────
//  EDITION 02 · PHOTOGRAPHS DETERMINE THE LAYOUT
//  measure → decide → place. No fixed grid anywhere.
// ─────────────────────────────────────────────────────────────

import route from '../data/routes/route-02.js';
import { durationSeconds, formatDuration, formatPace, parseDate } from '../data/lib/run.js';

const PHOTO_DIR = '../assets/photos/edition-02/';
const sheet = document.querySelector('[data-sheet]');
const NUMBER_WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];

// ── 1. load ──────────────────────────────────────────────────
function load(photo) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve({ ...photo, img, ratio: img.naturalWidth / img.naturalHeight });
    img.onerror = () => { console.warn(`Photo not found: ${PHOTO_DIR}${photo.file}`); resolve(null); };
    img.src = PHOTO_DIR + photo.file;
  });
}

// ── 2. measure ───────────────────────────────────────────────
function measure(p) {
  const w = 48, h = Math.max(1, Math.round(48 / p.ratio));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(p.img, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h).data;
  let r = 0, g = 0, b = 0, lum = 0, sat = 0, edges = 0;
  const bins = new Map();
  const L = new Float32Array(w * h);
  for (let i = 0, px = 0; i < d.length; i += 4, px++) {
    const R = d[i], G = d[i + 1], B = d[i + 2];
    r += R; g += G; b += B;
    const l = (0.2126 * R + 0.7152 * G + 0.0722 * B) / 255;
    L[px] = l; lum += l;
    const mx = Math.max(R, G, B), mn = Math.min(R, G, B);
    const s = mx === 0 ? 0 : (mx - mn) / mx;
    sat += s;
    // colourful pixels count more when deciding the dominant colour
    const key = ((R >> 5) << 6) | ((G >> 5) << 3) | (B >> 5);
    const bin = bins.get(key) || { n: 0, r: 0, g: 0, b: 0 };
    const wgt = 0.2 + s;
    bin.n += wgt; bin.r += R * wgt; bin.g += G * wgt; bin.b += B * wgt;
    bins.set(key, bin);
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w - 1; x++) edges += Math.abs(L[y * w + x] - L[y * w + x + 1]);
  const n = w * h;
  let best = null;
  for (const bin of bins.values()) if (!best || bin.n > best.n) best = bin;
  return {
    ...p,
    avg: [r / n, g / n, b / n],
    dominant: [best.r / best.n, best.g / best.n, best.b / best.n],
    luminance: lum / n,
    saturation: sat / n,
    busyness: edges / n,
  };
}

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const rgb = (c, a = 1) => `rgb(${c.map((v) => Math.round(v)).join(' ')} / ${a})`;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const lumOf = (c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;

// ── 3. decide ────────────────────────────────────────────────
// what each photo *is*, compared with the others
function classify(photos) {
  const mean = [0, 1, 2].map((i) => photos.reduce((a, p) => a + p.avg[i], 0) / photos.length);
  const far = Math.max(...photos.map((p) => dist(p.avg, mean))) || 1;
  photos.forEach((p) => {
    p.standout = dist(p.avg, mean) / far;          // 0…1
    p.kind = p.ratio > 1.9 ? 'panorama' : p.ratio < 0.85 ? 'portrait' : p.ratio > 1.15 ? 'landscape' : 'square';
    p.hang = p.luminance > 0.45 ? 'top' : 'bottom';
  });
  return photos;
}

// where each photo goes, for a given width
function decide(photos, width) {

  // Rule 1: fewer photos → taller rows. N photos share ~2.6 screens.
  const N = photos.length;
  const vh = window.innerHeight;
  const targetH = Math.max(160, Math.min(vh * 0.9, (vh * 2.6) / Math.sqrt(N) * (width < 700 ? 0.55 : 1)));

  // Rule 5: gaps from colour difference between neighbours
  const gapBetween = (a, b) => Math.round((dist(a.dominant, b.dominant) / 441) * Math.min(width * 0.12, 160));

  const rows = [];
  let row = [];
  const flush = () => { if (row.length) rows.push(row); row = []; };
  const rowWidth = (items, h) => items.reduce((a, p) => a + p.ratio * h * (1 + p.standout), 0);

  for (const p of photos) {
    if (p.kind === 'panorama') { flush(); rows.push([p]); continue; } // Rule 2
    row.push(p);
    if (rowWidth(row, targetH) >= width) flush();
  }
  flush();

  // fit every row to the full width — unless that would make it far
  // taller than the others. Then it keeps its height, and slides to
  // the point of the route where the photo was taken (Rule: where).
  const maxH = targetH * 1.3;
  return rows.map((items) => {
    const gaps = items.slice(1).map((p, i) => gapBetween(items[i], p));
    const free = width - gaps.reduce((a, g) => a + g, 0);
    const weights = items.map((p) => p.ratio * (1 + p.standout));
    const total = weights.reduce((a, w) => a + w, 0);
    let scale = free / total;
    const isPano = items[0].kind === 'panorama';
    const capped = !isPano && scale * Math.max(...items.map((p) => 1 + p.standout)) > maxH;
    if (capped) scale = maxH / Math.max(...items.map((p) => 1 + p.standout));
    const leftover = free - total * scale;
    const where = items.reduce((a, p) => a + p.km, 0) / items.length / route.distanceKm;
    return {
      items: items.map((p, i) => ({ p, w: weights[i] * scale, h: (weights[i] * scale) / p.ratio, gapBefore: i ? gaps[i - 1] : Math.round(leftover * where) })),
      gapAfter: 0,
      capped,
    };
  }).map((r, i, all) => {
    // vertical space after a row = colour difference to the next row's first photo
    const next = all[i + 1];
    r.gapAfter = next ? 24 + gapBetween(r.items[r.items.length - 1].p, next.items[0].p) : 0;
    return r;
  });
}

// ── 4. place ─────────────────────────────────────────────────
function place(rows, photos) {
  sheet.innerHTML = '';
  rows.forEach((r) => {
    const rowEl = document.createElement('div');
    rowEl.className = `row${r.capped ? ' row--capped' : ''}`;
    rowEl.style.marginBottom = `${r.gapAfter}px`;
    r.items.forEach(({ p, w, h, gapBefore }) => {
      const fig = document.createElement('figure');
      fig.className = `photo photo--${p.kind} photo--hang-${p.hang}`;
      fig.style.width = `${w}px`;
      fig.style.marginLeft = `${gapBefore}px`;
      const textCol = lumOf(p.dominant) > 0.55 ? mix(p.dominant, [0, 0, 0], 0.55) : p.dominant;
      fig.style.setProperty('--tone', rgb(p.dominant));
      fig.style.setProperty('--tone-text', rgb(textCol));
      fig.dataset.index = photos.indexOf(p);
      p.img.alt = p.caption;
      p.img.width = Math.round(w);
      p.img.height = Math.round(h);
      p.img.style.height = `${h}px`;
      const cap = document.createElement('figcaption');
      cap.innerHTML = `<span class="photo__km">km ${p.km.toFixed(1)}</span> ${p.caption}`;
      fig.append(p.img, cap);
      rowEl.append(fig);
    });
    sheet.append(rowEl);
  });
  watchColour(photos);
}

// Rule 6: the surroundings take the colour of the photo in view
let observer;
function watchColour(photos) {
  observer?.disconnect();
  const root = document.documentElement;
  const mean = [0, 1, 2].map((i) => photos.reduce((a, p) => a + p.dominant[i], 0) / photos.length);
  const setTone = (c) => {
    const bg = mix(c, [236, 234, 228], 0.62);
    root.style.setProperty('--bg', rgb(bg));
    root.style.setProperty('--ink', lumOf(bg) > 0.5 ? '#151413' : '#f4f1ea');
    root.style.setProperty('--accent', rgb(lumOf(c) > 0.55 ? mix(c, [0, 0, 0], 0.5) : c));
  };
  setTone(mean);
  observer = new IntersectionObserver((entries) => {
    const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) setTone(photos[visible.target.dataset.index].dominant);
    // each photo develops its colour the first time it is seen
    entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('is-seen'); });
  }, { threshold: [0, 0.4, 0.7], rootMargin: '-25% 0px -25% 0px' });
  sheet.querySelectorAll('.photo').forEach((f) => observer.observe(f));
}

function table(photos) {
  const rows = photos.map((p) => `
    <tr>
      <td>${p.file}</td>
      <td>${p.img.naturalWidth}×${p.img.naturalHeight}</td>
      <td>${p.ratio.toFixed(2)} · ${p.kind}</td>
      <td><span class="chip" style="background:${rgb(p.dominant)}"></span>${rgb(p.dominant).replace('rgb', '').replace(' / 1', '')}</td>
      <td>${Math.round(p.luminance * 100)}% · hangs ${p.hang === 'top' ? 'from the top' : 'on the bottom'}</td>
      <td>${Math.round(p.standout * 100)}%</td>
    </tr>`).join('');
  document.querySelector('[data-table]').innerHTML = `
    <thead><tr><th>photo</th><th>pixels</th><th>shape</th><th>dominant colour</th><th>brightness</th><th>stands out</th></tr></thead>
    <tbody>${rows}</tbody>`;
}

// ── go ───────────────────────────────────────────────────────
const date = parseDate(route.date);
document.querySelector('[data-meta]').innerHTML =
  `${date.weekday} ${date.d} ${date.month} ${date.y}, ${route.startTime} · <i>${route.name}</i> · ${route.distanceKm.toFixed(2)} km in ${formatDuration(durationSeconds(route))} · ${formatPace(route.paceSecPerKm)}/km · ${route.avgHeartRate} bpm · ${route.turns.left} left, ${route.turns.right} right · +${route.elevationGainM} m<br>${route.observation}`;

const photos = classify((await Promise.all(route.photos.map(load))).filter(Boolean).map(measure));
const n = photos.length;
document.querySelector('[data-title]').textContent = `${NUMBER_WORDS[n] || n} ${n === 1 ? 'thing' : 'things'} worth stopping for`;
document.querySelector('[data-rule-count]').textContent =
  `There are ${n} photographs, so every row is about ${Math.round(260 / Math.sqrt(n))}% of a screen tall. Add photos and the rows shrink and the page grows; remove some and the rest get bigger.`;
table(photos);

let lastWidth = 0;
function build() {
  const cs = getComputedStyle(sheet);
  const width = Math.floor(sheet.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
  if (Math.abs(width - lastWidth) < 2) return;
  lastWidth = width;
  place(decide(photos, width), photos);
}
build();
new ResizeObserver(() => requestAnimationFrame(build)).observe(sheet);
