// ─────────────────────────────────────────────────────────────
//  ALL AT ONCE · CHAPTERS
//  One builder per edition. Each one brings that edition's
//  signature into the combined run, in a compact form:
//    sig    → HTML shown at the start of the chapter
//    notes  → HTML for the notes, spaced by kilometre (data-km)
//    mount  → wires up the interaction once the HTML is in the page
//  A future edition without its own builder gets `generic`, so the
//  combined run grows by itself when data/editions.js grows.
// ─────────────────────────────────────────────────────────────

import { RunSound } from '../edition-04/sound.js'; // edition 04's own sound engine, reused as is
import { durationSeconds, formatDuration, formatPace, findTurns, clockAtKm } from '../data/lib/run.js';
import { sunPosition, sunriseSunset, minutesToClock } from '../data/lib/sun.js';
import { START } from '../data/start.js';

const pad = (n) => String(n).padStart(2, '0');

/** Notes spaced by the distance between them: 1 km ≈ var(--km-space) of scrolling. */
export function notesHtml(items, render, cls = '') {
  let prev = 0;
  return items.map((o, i) => {
    const gap = Math.max(0, o.km - prev);
    prev = o.km;
    return `<article class="note ${cls}" data-km="${o.km}" data-n="${i + 1}" style="--gap:${gap.toFixed(2)}">${render(o, i)}</article>`;
  }).join('');
}

const defaultNote = (o) => `<p class="note__meta">km ${o.km.toFixed(1)}${o.place ? ` · ${o.place}` : ''}</p><p class="note__text">${o.text}</p>`;

// ── 01 · text only ───────────────────────────────────────────
function ch01({ route }) {
  const t = findTurns(route.coordinates);
  return {
    sig: `
      <div class="poster" data-poster aria-label="The run as a typographic poster">
        <p class="poster__dist" data-fit>${route.distanceKm.toFixed(2)}</p>
        <p class="poster__unit" data-fit>kilometres</p>
        <p class="poster__stat" data-fit><span>time</span>${formatDuration(durationSeconds(route))}</p>
        <p class="poster__stat" data-fit><span>pace</span>${formatPace(route.paceSecPerKm)}</p>
        <p class="poster__stat" data-fit><span>bpm</span>${route.avgHeartRate}</p>
        <p class="poster__stat" data-fit><span>climb</span>+${route.elevationGainM}</p>
        <p class="poster__turns" data-fit>${t.map((x) => `<b class="${x.side}">${x.side}</b>`).join('')}</p>
        <p class="poster__obs" data-fit-wrap>“${route.observation}”</p>
      </div>`,
    notes: notesHtml(route.observations, defaultNote),
    mount(section, kit) {
      const poster = section.querySelector('[data-poster]');
      const fit = () => {
        poster.querySelectorAll('[data-fit]').forEach((el) => {
          el.style.fontSize = '100px';
          el.style.width = 'max-content';
          const w = poster.clientWidth * (parseFloat(getComputedStyle(el).getPropertyValue('--share')) || 1);
          const label = el.querySelector('span');
          const own = el.getBoundingClientRect().width - (label ? label.getBoundingClientRect().width : 0);
          const s = Math.min(w / own, 6);
          el.style.fontSize = `${Math.floor(100 * s * 0.98)}px`;
          el.style.width = '';
        });
        poster.querySelectorAll('[data-fit-wrap]').forEach((el) => { el.style.fontSize = `${Math.max(14, poster.clientWidth / 26)}px`; });
        kit.relayout();
      };
      document.fonts.ready.then(fit);
      new ResizeObserver(() => requestAnimationFrame(fit)).observe(poster);
    },
  };
}

// ── 02 · photographs determine the layout ────────────────────
function ch02({ route }) {
  return {
    sig: `<p class="sig__lede">${route.photos.length} photographs. The page measured each one — shape, colour, brightness — and these rows are what the numbers decided.</p><div class="strip" data-strip></div>`,
    notes: notesHtml(route.observations, defaultNote),
    async mount(section, kit) {
      const strip = section.querySelector('[data-strip]');
      const loaded = await Promise.all(route.photos.map((p) => new Promise((res) => {
        const img = new Image();
        img.onload = () => res({ ...p, img, ratio: img.naturalWidth / img.naturalHeight });
        img.onerror = () => res(null);
        img.src = `../assets/photos/edition-02/${p.file}`;
      })));
      const photos = loaded.filter(Boolean).map((p) => {
        const c = document.createElement('canvas'); c.width = 24; c.height = 24;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(p.img, 0, 0, 24, 24);
        const d = ctx.getImageData(0, 0, 24, 24).data;
        let r = 0, g = 0, b = 0;
        for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
        const n = d.length / 4;
        const avg = [r / n, g / n, b / n];
        return { ...p, avg, lum: (0.2126 * avg[0] + 0.7152 * avg[1] + 0.0722 * avg[2]) / 255 };
      });
      if (!photos.length) return;
      const mean = [0, 1, 2].map((i) => photos.reduce((a, p) => a + p.avg[i], 0) / photos.length);
      const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      const far = Math.max(...photos.map((p) => dist(p.avg, mean))) || 1;
      photos.forEach((p) => { p.standout = dist(p.avg, mean) / far; });
      // the chapter takes on the colour of its photographs
      const tint = mean.map((v) => Math.round(v + (236 - v) * 0.55));
      section.style.setProperty('--bg', `rgb(${tint.join(' ')})`);

      const layout = () => {
        const W = strip.clientWidth;
        const target = Math.max(110, W / 3.2);
        strip.innerHTML = '';
        let row = [];
        const flush = () => {
          if (!row.length) return;
          const gaps = row.slice(1).map((p, i) => Math.round((dist(row[i].avg, p.avg) / 441) * 60));
          const weights = row.map((p) => p.ratio * (1 + p.standout));
          const scale = Math.min((W - gaps.reduce((a, g) => a + g, 0)) / weights.reduce((a, w) => a + w, 0), target * 1.25);
          const el = document.createElement('div');
          el.className = 'strip__row';
          row.forEach((p, i) => {
            const im = p.img.cloneNode();
            im.alt = p.caption;
            im.title = `km ${p.km} · ${p.caption}`;
            im.style.width = `${weights[i] * scale}px`;
            im.style.marginLeft = i ? `${gaps[i - 1]}px` : '0';
            im.style.alignSelf = p.lum > 0.45 ? 'flex-start' : 'flex-end';
            el.append(im);
          });
          strip.append(el);
          row = [];
        };
        for (const p of photos) {
          if (p.ratio > 1.9) { flush(); row = [p]; flush(); continue; }
          row.push(p);
          if (row.reduce((a, q) => a + q.ratio * target * (1 + q.standout), 0) >= W) flush();
        }
        flush();
        kit.relayout();
      };
      layout();
      let w = strip.clientWidth;
      new ResizeObserver(() => { if (Math.abs(strip.clientWidth - w) > 2) { w = strip.clientWidth; layout(); } }).observe(strip);
    },
  };
}

// ── 03 · two readings ────────────────────────────────────────
function ch03({ route }) {
  const s = route.splits;
  const maxP = Math.max(...s.map((x) => x.pace)) + 4, minP = Math.min(...s.map((x) => x.pace)) - 6;
  let from = 0;
  const bars = s.map((x) => {
    const x0 = (from / route.distanceKm) * 600, x1 = (x.km / route.distanceKm) * 600;
    from = x.km;
    const h = ((maxP - x.pace) / (maxP - minP)) * 150;
    return `<rect x="${x0 + 2}" y="${170 - h}" width="${x1 - x0 - 4}" height="${h}"/><text x="${(x0 + x1) / 2}" y="${164 - h}">${formatPace(x.pace)}</text>`;
  }).join('');
  let f2 = 0;
  const hr = s.map((x, i) => { const cx = ((f2 + x.km) / 2 / route.distanceKm) * 600; f2 = x.km; return `${i ? 'L' : 'M'}${cx.toFixed(1)},${(170 - ((x.hr - 130) / 40) * 150).toFixed(1)}`; }).join('');
  return {
    sig: `
      <div class="sig03">
        <div class="sig03__desk">
          <p class="sig__lede">Read at a desk: the run as an instrument — pace per kilometre (bars) against heart rate (line).</p>
          <svg viewBox="0 0 600 190" class="sig03__chart" role="img" aria-label="Pace and heart rate per kilometre">${bars}<path d="${hr}"/></svg>
        </div>
        <div class="sig03__walk">
          <p class="sig__lede">Read on the move: one moment at a time. Keep scrolling, the way you keep running.</p>
        </div>
      </div>`,
    notes: notesHtml(route.moments, (o) => `<p class="note__km"><span>km</span>${o.km.toFixed(1)}</p><p class="note__meta">${clockAtKm(route, o.km)} · ${o.place}</p><p class="note__text">${o.text}</p>`),
  };
}

// ── 04 · the click must mean something ───────────────────────
function ch04({ route }) {
  const hms = (sec) => [Math.floor(sec / 3600), Math.floor((sec % 3600) / 60), sec % 60].map(pad).join(':');
  return {
    sig: `<p class="sig__lede sig04__lede">You can see <b>when</b>. You have to hear <b>where</b>. Each time below is a sound from the run. Press it.</p><p class="sig04__count" data-count>0 of ${route.sounds.length} heard</p>`,
    notes: notesHtml(route.sounds, (o) => `
      <button type="button" class="hear"><span class="hear__time">${hms(Math.round(o.km * route.paceSecPerKm))}</span><span class="hear__do">listen</span></button>
      <div class="hear__reveal" data-reveal></div>`, 'note--sound'),
    mount(section, kit) {
      let sound = null, playing = null;
      const heard = new Set();
      const notes = [...section.querySelectorAll('.note--sound')];
      notes.forEach((note, i) => {
        const m = { ...route.sounds[i], fileUrl: route.sounds[i].file ? `../assets/audio/edition-04/${route.sounds[i].file}` : null };
        const btn = note.querySelector('.hear');
        btn.addEventListener('click', async () => {
          sound ??= new RunSound();
          if (sound.ctx.state === 'suspended') await sound.ctx.resume();
          if (playing === i) { sound.stop(); return; }
          playing = i;
          document.body.classList.add('is-listening');
          notes.forEach((n) => n.classList.toggle('is-playing', n === note));
          btn.querySelector('.hear__do').textContent = 'listening… press to stop';
          await sound.play(m, 9);
          if (playing !== i) return;
          playing = null;
          document.body.classList.remove('is-listening');
          note.classList.remove('is-playing');
          btn.querySelector('.hear__do').textContent = 'listen again';
          const diff = m.paceSec - route.paceSecPerKm;
          note.querySelector('[data-reveal]').innerHTML = `
            <p class="note__meta">km ${m.km.toFixed(1)} · ${clockAtKm(route, m.km)} · ~${m.loudnessDb} dB</p>
            <p class="hear__place">${m.place}</p>
            <p class="note__meta">${formatPace(m.paceSec)}/km (${Math.abs(diff)} s ${diff > 0 ? 'slower' : 'faster'} than average) · ${m.hr} bpm</p>
            <p class="note__text">${m.reveal}</p>`;
          heard.add(i);
          section.querySelector('[data-count]').textContent = heard.size < route.sounds.length
            ? `${heard.size} of ${route.sounds.length} heard`
            : `All ${heard.size} heard: the loudest moment was the slowest, the quietest the fastest. You heard the effort before you saw it.`;
          kit.relayout();
        });
      });
    },
  };
}

// ── 05 · the page is one day ─────────────────────────────────
function ch05({ route }, kit) {
  const [Y, M, D] = route.date.split('-').map(Number);
  const off = kit.utcOffset(Y, M, D);
  const { rise, set } = sunriseSunset(Y, M, D, START.lat, START.lon, off);
  const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const start = toMin(route.startTime), end = start + durationSeconds(route) / 60;
  const cells = Array.from({ length: 72 }, (_, i) => {
    const min = i * 20 + 10;
    const { altitude } = sunPosition(Y, M, D, min, START.lat, START.lon, off);
    return `<span style="background:${kit.skyCss(altitude)}"></span>`;
  }).join('');
  const pct = (m) => `${((m / 1440) * 100).toFixed(2)}%`;
  return {
    sig: `
      <p class="sig__lede">That Sunday, as one bar: each slice is twenty minutes of sky above Ghent, calculated from the sun. The run is the bright notch.</p>
      <div class="daystrip">
        <div class="daystrip__sky">${cells}</div>
        <span class="daystrip__run" style="left:${pct(start)};width:${pct(end - start)}"></span>
        <span class="daystrip__mark" style="left:${pct(rise)}">sunrise ${minutesToClock(rise)}</span>
        <span class="daystrip__mark daystrip__mark--set" style="left:${pct(set)}">sunset ${minutesToClock(set)}</span>
        <span class="daystrip__h" style="left:0">00</span><span class="daystrip__h" style="left:50%">12</span><span class="daystrip__h" style="right:0">24</span>
      </div>
      <ol class="diary">${route.day.map((d) => `<li><span>${d.time}</span>${d.text}</li>`).join('')}</ol>`,
    notes: notesHtml(route.observations, (o) => {
      const photo = route.photos.find((p) => Math.abs(p.km - o.km) < 0.05);
      return `${photo ? `<img class="note__img" src="../assets/photos/edition-05/${photo.file}" alt="${photo.caption}" loading="lazy">` : ''}<p class="note__meta">${clockAtKm(route, o.km)} · km ${o.km.toFixed(1)} · ${o.place}</p><p class="note__text">${o.text}</p>`;
    }),
  };
}

// ── 06 · the page is a map ───────────────────────────────────
function ch06({ route }) {
  return {
    sig: `<p class="sig__lede">From here, the map is the page. Every note below is pinned where it happened — the pins in the map are buttons. Press one and the page runs to it.</p>`,
    notes: notesHtml(route.observations, (o, i) => `
      ${o.photo ? `<img class="note__img" src="../assets/photos/edition-06/${o.photo}" alt="${o.place}" loading="lazy">` : ''}
      <p class="note__pin">${pad(i + 1)}</p><p class="note__meta">km ${o.km.toFixed(1)} · ${o.place}</p><p class="note__text">${o.text}</p>`),
  };
}

// ── 07 · time changes the page ───────────────────────────────
function ch07({ route }, kit) {
  const d = kit.now();
  const h = d.getHours();
  const phase = h >= 5 && h < 9 ? 'dawn' : h >= 9 && h < 17 ? 'day' : h >= 17 && h < 22 ? 'evening' : 'night';
  const doy = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86400000);
  const pool = phase === 'night' ? route.observations.filter((o) => o.weight === 3)
    : phase === 'evening' ? route.observations.filter((o) => o.weight >= 2)
      : phase === 'dawn' ? route.observations.filter((o) => o.km < 2) : route.observations;
  const chosen = pool[(doy * 24 + h) % pool.length];
  const shows = (o) => phase === 'day' || phase === 'evening' || (phase === 'dawn' && o.km < 2) || (phase === 'night' && o.weight === 3);
  const say = {
    dawn: 'It is early where you are, so this week is only a plan: the door and the first two kilometres. The rest is still dark.',
    day: 'It is daytime where you are, so this week shows everything.',
    evening: 'It is evening where you are: the week is told looking back, from what mattered most.',
    night: 'It is night where you are. Most of this week is asleep; only the three notes that mattered most are awake.',
  }[phase];
  document.documentElement.style.setProperty('--phase-07', phase);
  return {
    phase,
    sig: `<p class="sig__lede">${say}</p><p class="sig07__rule">It is ${pad(h)}:${pad(d.getMinutes())}. Chosen this hour, by rule — (day of the year × 24 + hour) mod ${pool.length}:</p><p class="sig07__chosen">${chosen.text}</p>`,
    notes: notesHtml(route.observations, (o) => shows(o)
      ? `<p class="note__meta">${clockAtKm(route, o.km)} · km ${o.km.toFixed(1)} · ${o.place}</p><p class="note__text${o === chosen ? ' is-chosen' : ''}">${o.text}</p>`
      : `<p class="note__meta">${clockAtKm(route, o.km)} · km ${o.km.toFixed(1)}</p><p class="note__text note__text--asleep">· · ·</p>`),
  };
}

// ── any future edition ───────────────────────────────────────
function generic({ route }) {
  const items = route.observations || route.moments || [];
  return {
    sig: `<p class="sig__lede">${route.summary || ''}</p>`,
    notes: notesHtml(items, defaultNote),
  };
}

const BUILDERS = { 1: ch01, 2: ch02, 3: ch03, 4: ch04, 5: ch05, 6: ch06, 7: ch07 };
export function buildChapter(ed, kit) {
  return (BUILDERS[ed.number] || generic)({ route: ed.route, ed }, kit);
}
