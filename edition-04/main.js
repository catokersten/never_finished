// ─────────────────────────────────────────────────────────────
//  EDITION 04 · THE CLICK MUST MEAN SOMETHING
//  The page starts with timestamps only. The rest is written into
//  the page by a click — it does not exist before that.
// ─────────────────────────────────────────────────────────────

import route from '../data/routes/route-04.js';
import { durationSeconds, formatDuration, formatPace, parseDate, clockAtKm } from '../data/lib/run.js';
import { RunSound } from './sound.js';

const AUDIO_DIR = '../assets/audio/edition-04/';
const total = durationSeconds(route);
const date = parseDate(route.date);
const q = (s) => document.querySelector(s);

const moments = route.sounds.map((m, i) => ({
  ...m,
  n: i + 1,
  elapsed: Math.min(total, Math.round(m.km * route.paceSecPerKm)),
  fileUrl: m.file ? AUDIO_DIR + m.file : null,
}));

const hms = (s) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return [h, m, sec].map((v) => String(v).padStart(2, '0')).join(':');
};

q('[data-date]').textContent = `${date.weekday} ${date.d} ${date.month} ${date.y}`;
q('[data-intro]').textContent = `${moments.length} moments from a run of ${formatDuration(total)}. All you can see is when each one happened. Where I was, how hard I was working, and what was going on around me only appear once you have listened.`;
q('.head__sound').textContent = 'Sound on. Nothing plays until you press a moment. Press again to stop.';

// ── the tape: one button per moment, spaced by real time ─────
const tape = q('[data-tape]');
const PX_PER_MIN = window.matchMedia('(max-width: 760px)').matches ? 5 : 8;
moments.forEach((m, i) => {
  const gapMin = (m.elapsed - (i ? moments[i - 1].elapsed : 0)) / 60;
  const li = document.createElement('li');
  li.className = 'moment';
  li.style.marginTop = `${Math.round(gapMin * PX_PER_MIN)}px`;
  li.innerHTML = `
    <button class="moment__button" type="button" aria-expanded="false">
      <span class="moment__time">${hms(m.elapsed)}</span>
      <span class="moment__action">listen</span>
    </button>
    <canvas class="moment__wave" aria-hidden="true"></canvas>
    <div class="moment__reveal"></div>`;
  li.querySelector('button').addEventListener('click', () => toggle(m, li));
  tape.append(li);
});
if (moments[moments.length - 1].elapsed < total) {
const end = document.createElement('li');
end.className = 'moment moment--end';
end.style.marginTop = `${Math.round(((total - moments[moments.length - 1].elapsed) / 60) * PX_PER_MIN)}px`;
end.innerHTML = `<span class="moment__time">${hms(total)}</span> <span class="moment__stop">watch stopped</span>`;
tape.append(end);
}

// ── listening ────────────────────────────────────────────────
let sound = null;
let playing = null;
const heard = new Set();

async function toggle(m, li) {
  sound ??= new RunSound(); // the audio engine is only created after a click
  if (sound.ctx.state === 'suspended') await sound.ctx.resume();

  if (playing && playing.m === m) { sound.stop(); return; } // second press: stop now
  if (playing) sound.stop();

  playing = { m, li };
  document.body.classList.add('is-listening');
  document.querySelectorAll('.moment.is-playing').forEach((x) => x.classList.remove('is-playing'));
  li.classList.add('is-playing');
  li.querySelector('.moment__action').textContent = 'listening… (press to stop)';
  drawWave(li.querySelector('canvas'));

  await sound.play(m, 9);

  if (playing?.m !== m) return; // another moment took over
  playing = null;
  li.classList.remove('is-playing');
  document.body.classList.remove('is-listening');
  li.querySelector('.moment__action').textContent = 'listen again';
  reveal(m, li);
}

function drawWave(canvas) {
  const ctx = canvas.getContext('2d');
  const buf = new Uint8Array(sound.analyser.fftSize);
  const loop = () => {
    if (!canvas.closest('.is-playing')) { ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
    const w = (canvas.width = canvas.clientWidth * devicePixelRatio);
    const h = (canvas.height = canvas.clientHeight * devicePixelRatio);
    sound.analyser.getByteTimeDomainData(buf);
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1.5 * devicePixelRatio;
    ctx.strokeStyle = getComputedStyle(canvas).color;
    ctx.beginPath();
    for (let i = 0; i < buf.length; i++) {
      const x = (i / buf.length) * w;
      const y = h / 2 + ((buf[i] - 128) / 128) * h * 1.6;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    requestAnimationFrame(loop);
  };
  loop();
}

// ── what the sound was made of, said in words ────────────────
function decode(r) {
  const lines = [];
  if (r.steps) lines.push(`footsteps, ${r.steps} a minute`);
  else lines.push('no footsteps: stopped');
  if (r.breath) lines.push(r.cooldown ? 'breathing, slowing down' : `breathing in for ${r.breath} steps, out for ${r.breath}`);
  if (r.wind) lines.push(r.wind > 0.8 ? 'a wall of wind' : r.wind > 0.2 ? 'wind' : 'almost no wind');
  if (r.traffic) lines.push(r.traffic > 0.5 ? 'traffic, close' : 'traffic, far off');
  if (r.echo) lines.push('my own steps, echoing');
  if (r.chime) lines.push('a station announcement chime');
  if (r.oars) lines.push('oars, about 34 strokes a minute');
  if (r.gravel) lines.push('gravel underfoot');
  if (r.birds) lines.push('coots and small birds');
  if (r.bikes) lines.push('bicycle bells');
  if (r.bell) lines.push('a church bell');
  return lines;
}

function reveal(m, li) {
  heard.add(m.n);
  li.classList.add('is-heard');
  li.querySelector('button').setAttribute('aria-expanded', 'true');
  const box = li.querySelector('.moment__reveal');
  const diff = m.paceSec - route.paceSecPerKm;
  box.innerHTML = `
    <p class="r__place">${m.place}</p>
    <p class="r__where">km ${m.km.toFixed(1)} · ${clockAtKm(route, m.km)} · about ${m.loudnessDb} dB around me</p>
    <ul class="r__heard">${decode(m.recipe).map((l) => `<li>${l}</li>`).join('')}</ul>
    <p class="r__effort"><b>${formatPace(m.paceSec)}</b>/km <span>${diff === 0 ? 'on average' : `${Math.abs(diff)} s ${diff > 0 ? 'slower' : 'faster'} than average`}</span> · <b>${m.hr}</b> bpm</p>
    <p class="r__text">${m.reveal}</p>`;
  updatePlot();
}

// ── the chart that only listening can fill ───────────────────
const plot = q('[data-plot]');
const X = (db) => 50 + ((db - 30) / 50) * 330;
const paceLo = 300, paceHi = 380;
const Y = (p) => 20 + ((p - paceLo) / (paceHi - paceLo)) * 250;

function axes() {
  plot.innerHTML = `
    <line x1="50" y1="270" x2="385" y2="270" class="plot__axis"/>
    <line x1="50" y1="20" x2="50" y2="270" class="plot__axis"/>
    <text x="50" y="290" class="plot__label">30 dB</text>
    <text x="385" y="290" class="plot__label" text-anchor="end">80 dB</text>
    <text x="217" y="312" class="plot__label" text-anchor="middle">louder around me →</text>
    <text x="42" y="${Y(300) + 4}" class="plot__label" text-anchor="end">5:00</text>
    <text x="42" y="${Y(360) + 4}" class="plot__label" text-anchor="end">6:00</text>
    <text x="14" y="140" class="plot__label" transform="rotate(-90 14 140)" text-anchor="middle">← faster · pace · slower →</text>`;
}

function pearson(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
  return { r: sxy / Math.sqrt(sxx * syy), slope: sxy / sxx, mx, my };
}

function updatePlot() {
  axes();
  const done = moments.filter((m) => heard.has(m.n));
  const xs = done.map((m) => m.loudnessDb), ys = done.map((m) => m.paceSec);
  const NS = 'http://www.w3.org/2000/svg';
  if (done.length >= 3) {
    const { slope, mx, my } = pearson(xs, ys);
    const x1 = 32, x2 = 80;
    const line = document.createElementNS(NS, 'line');
    Object.entries({ x1: X(x1), x2: X(x2), y1: Y(my + slope * (x1 - mx)), y2: Y(my + slope * (x2 - mx)), class: 'plot__trend' }).forEach(([k, v]) => line.setAttribute(k, v));
    plot.append(line);
  }
  done.forEach((m) => {
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = `<circle cx="${X(m.loudnessDb)}" cy="${Y(m.paceSec)}" r="11" class="plot__dot"/><text x="${X(m.loudnessDb)}" y="${Y(m.paceSec) + 4}" class="plot__n" text-anchor="middle">${m.n}</text>`;
    plot.append(g);
  });

  const out = q('[data-conclusion]');
  q('[data-count]').textContent = `${done.length} of ${moments.length} heard`;
  if (done.length < 3) {
    out.textContent = done.length === 1 ? 'One sound is just a sound. Keep listening.' : 'Two sounds could be a coincidence. One more.';
    return;
  }
  const { r } = pearson(xs, ys);
  const dir = r > 0 ? 'slower' : 'faster';
  if (done.length < moments.length) {
    out.textContent = `So far: the louder it was around me, the ${dir} I ran (r = ${r.toFixed(2)} from ${done.length} sounds). ${moments.length - done.length} left to hear.`;
    return;
  }
  const quiet = [...moments].sort((a, b) => a.loudnessDb - b.loudnessDb)[0];
  const loud = [...moments].sort((a, b) => b.loudnessDb - a.loudnessDb)[0];
  const fast = [...moments].sort((a, b) => a.paceSec - b.paceSec)[0];
  const slow = [...moments].sort((a, b) => b.paceSec - a.paceSec)[0];
  out.innerHTML = `All ${moments.length} heard. <b>The louder it was around me, the ${dir} I ran</b> (r = ${r.toFixed(2)}).
    The quietest moment — ${quiet.place}, about ${quiet.loudnessDb} dB — ${quiet === fast ? 'was also the fastest' : `ran at ${formatPace(quiet.paceSec)}`};
    the loudest — ${loud.place}, about ${loud.loudnessDb} dB — ${loud === slow ? 'was also the slowest' : `ran at ${formatPace(loud.paceSec)}`}.
    The noise didn't slow me down: the wind did, and the first kilometre did. But you could hear the effort before you could see it.`;
  document.body.classList.add('is-complete');
}

axes();
q('[data-count]').textContent = `0 of ${moments.length} heard`;
q('[data-foot]').innerHTML = `
  <p><b>${route.name}.</b> ${route.summary} ${route.distanceKm.toFixed(2)} km · ${formatDuration(total)} · ${formatPace(route.paceSecPerKm)}/km · ${route.avgHeartRate} bpm average · +${route.elevationGainM} m · ${route.turns.left} left and ${route.turns.right} right turns · wind ${route.weather.wind}.</p>
  <p>Every sound on this page is generated from the run's own numbers: footsteps at the cadence I ran at that moment, breathing at that moment's steps-per-breath, and a layer for the place. Loudness values are estimates. Recordings can replace them: see <code>assets/audio/edition-04/</code>.</p>`;
