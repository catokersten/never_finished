// ─────────────────────────────────────────────────────────────
//  SUN — where the sun is above Ghent at a given moment.
//  Low-precision solar position (good to about a minute / half a
//  degree), plenty for colouring a page. No dependencies.
// ─────────────────────────────────────────────────────────────

const RAD = Math.PI / 180;

/** Day of year, 1–366. */
function dayOfYear(y, m, d) {
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 86400000);
}

/**
 * Sun altitude (degrees above horizon) and azimuth (0 = north,
 * 90 = east) for a date, a local clock time in minutes after
 * midnight, a place, and a UTC offset in hours (Belgium: 1 in
 * winter, 2 in summer).
 */
export function sunPosition(y, m, d, minutes, lat, lon, utcOffset) {
  const n = dayOfYear(y, m, d);
  const g = (2 * Math.PI / 365) * (n - 1 + (minutes / 60 - 12) / 24);
  const eqTime = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const trueSolarTime = minutes + eqTime + 4 * lon - 60 * utcOffset;
  const ha = (trueSolarTime / 4 - 180) * RAD;
  const latR = lat * RAD;
  const cosZen = Math.sin(latR) * Math.sin(decl) + Math.cos(latR) * Math.cos(decl) * Math.cos(ha);
  const zen = Math.acos(Math.max(-1, Math.min(1, cosZen)));
  let az = Math.acos(Math.max(-1, Math.min(1, (Math.sin(latR) * Math.cos(zen) - Math.sin(decl)) / (Math.cos(latR) * Math.sin(zen))))) / RAD;
  az = ha > 0 ? (az + 180) % 360 : (540 - az) % 360;
  return { altitude: 90 - zen / RAD, azimuth: az };
}

/** Minutes after midnight when the sun crosses −0.833° (sunrise / sunset). */
export function sunriseSunset(y, m, d, lat, lon, utcOffset) {
  let rise = null, set = null;
  let prev = sunPosition(y, m, d, 0, lat, lon, utcOffset).altitude;
  for (let t = 1; t <= 1440; t++) {
    const a = sunPosition(y, m, d, t, lat, lon, utcOffset).altitude;
    if (prev < -0.833 && a >= -0.833) rise = t;
    if (prev >= -0.833 && a < -0.833) set = t;
    prev = a;
  }
  return { rise, set };
}

/** 503 → "08:23" */
export function minutesToClock(min) {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
