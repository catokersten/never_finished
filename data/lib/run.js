// ─────────────────────────────────────────────────────────────
//  RUN MATHS — small, dependency-free helpers.
//  Editions import these so statistics are always *derived*
//  (duration = distance × pace) instead of typed in twice.
//  Treat this file as append-only: add new helpers, but don't
//  change the behaviour of existing ones, or old editions change.
// ─────────────────────────────────────────────────────────────

/** Total running time in seconds, calculated from distance and pace. */
export function durationSeconds(route) {
  return Math.round(route.distanceKm * route.paceSecPerKm);
}

/** 337 → "5:37" */
export function formatPace(secPerKm) {
  const m = Math.floor(secPerKm / 60);
  const s = Math.round(secPerKm % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** 2164 → "36:04", 3951 → "1:05:51" */
export function formatDuration(totalSeconds) {
  const t = Math.round(totalSeconds);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const mm = String(m).padStart(h ? 2 : 1, '0');
  const ss = String(s).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** "07:48" + seconds → "08:24" (clock time after a duration) */
export function addToClock(hhmm, seconds) {
  const [h, m] = hhmm.split(':').map(Number);
  const total = h * 60 + m + Math.round(seconds / 60);
  const hh = Math.floor(total / 60) % 24;
  const mm = total % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/** Date helpers that never depend on the visitor's time zone. */
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function parseDate(iso) {
  const [y, mo, d] = iso.split('-').map(Number);
  return { y, mo, d, weekday: WEEKDAYS[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()], month: MONTHS[mo - 1] };
}

/** Distance in metres between two [lat, lon] points. */
export function haversine(a, b) {
  const R = 6371000;
  const toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Length of a polyline of [lat, lon] points, in km. */
export function pathLengthKm(coords) {
  let d = 0;
  for (let i = 1; i < coords.length; i++) d += haversine(coords[i - 1], coords[i]);
  return d / 1000;
}

/** Compass bearing (0 = north, 90 = east) from a to b, in degrees. */
export function bearing(a, b) {
  const toRad = (x) => (x * Math.PI) / 180;
  const y = Math.sin(toRad(b[1] - a[1])) * Math.cos(toRad(b[0]));
  const x = Math.cos(toRad(a[0])) * Math.sin(toRad(b[0])) - Math.sin(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.cos(toRad(b[1] - a[1]));
  return (Math.atan2(y, x) * 180) / Math.PI;
}

/**
 * Find left and right turns in a route by looking at how much the
 * direction changes at every corner. Anything sharper than
 * `threshold` degrees counts as a turn.
 * Returns [{ index, side: 'L' | 'R', angle, km }]
 */
export function findTurns(coords, threshold = 35) {
  const turns = [];
  let km = 0;
  for (let i = 1; i < coords.length - 1; i++) {
    km += haversine(coords[i - 1], coords[i]) / 1000;
    const b1 = bearing(coords[i - 1], coords[i]);
    const b2 = bearing(coords[i], coords[i + 1]);
    let delta = b2 - b1;
    while (delta > 180) delta -= 360;
    while (delta < -180) delta += 360;
    if (Math.abs(delta) >= threshold) {
      turns.push({ index: i, side: delta > 0 ? 'R' : 'L', angle: Math.round(delta), km: +km.toFixed(2) });
    }
  }
  return turns;
}

/** Point at a given distance (km) along the route → [lat, lon]. */
export function pointAtKm(coords, targetKm) {
  let acc = 0;
  for (let i = 1; i < coords.length; i++) {
    const seg = haversine(coords[i - 1], coords[i]) / 1000;
    if (acc + seg >= targetKm) {
      const t = seg === 0 ? 0 : (targetKm - acc) / seg;
      return [coords[i - 1][0] + (coords[i][0] - coords[i - 1][0]) * t, coords[i - 1][1] + (coords[i][1] - coords[i - 1][1]) * t];
    }
    acc += seg;
  }
  return coords[coords.length - 1];
}

/**
 * Simple flat projection for a city-sized area.
 * Returns a function [lat, lon] → [x, y] in metres from the origin
 * (x grows east, y grows south, like screen coordinates).
 */
export function makeProjection(originLat, originLon) {
  const kx = 111320 * Math.cos((originLat * Math.PI) / 180);
  const ky = 110574;
  return ([lat, lon]) => [(lon - originLon) * kx, (originLat - lat) * ky];
}

/** Bounding box of [lat, lon] points. */
export function bounds(coords) {
  let minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity;
  for (const [la, lo] of coords) {
    minLat = Math.min(minLat, la); maxLat = Math.max(maxLat, la);
    minLon = Math.min(minLon, lo); maxLon = Math.max(maxLon, lo);
  }
  return { minLat, maxLat, minLon, maxLon };
}

/**
 * The watch distance (route.distanceKm) is a bit longer than the
 * hand-traced line, because the line cuts corners. This converts a
 * watch kilometre ("at km 4.2") into a position on the line.
 */
export function pointAtWatchKm(route, km) {
  const traced = pathLengthKm(route.coordinates);
  return pointAtKm(route.coordinates, (km / route.distanceKm) * traced);
}

/** Clock time ("10:47") at a given watch kilometre. */
export function clockAtKm(route, km) {
  return addToClock(route.startTime, km * route.paceSecPerKm);
}
