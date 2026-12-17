// ─────────────────────────────────────────────────────────────
//  EDITION 04 · SOUND
//  Generates the sound of a moment from its numbers, with the
//  Web Audio API. Nothing is pre-recorded: footsteps are scheduled
//  at the real cadence, breaths at the real steps-per-breath, and
//  the place adds its own layer (wind, traffic, birds, oars…).
//  If a moment has a `file`, that recording is played instead.
// ─────────────────────────────────────────────────────────────

export class RunSound {
  constructor() {
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.9;
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 4;
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    this.master.connect(comp).connect(this.analyser).connect(this.ctx.destination);
    this.noise = this.#makeNoise();
    this.brown = this.#makeNoise(true);
    this.stopFns = [];
  }

  #makeNoise(brown = false) {
    const len = this.ctx.sampleRate * 3;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return buf;
  }

  #src(buffer = this.noise, loop = true) {
    const s = this.ctx.createBufferSource();
    s.buffer = buffer;
    s.loop = loop;
    s.loopStart = Math.random();
    return s;
  }

  #pan(v) {
    const p = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : this.ctx.createGain();
    if (p.pan) p.pan.value = v;
    return p;
  }

  /** Play one moment for `dur` seconds. Returns a promise that resolves when it ends. */
  play(moment, dur = 9) {
    this.stop();
    const fileUrl = moment.fileUrl;
    if (fileUrl) return this.#playFile(fileUrl, dur, moment);
    return this.#playRecipe(moment.recipe, dur);
  }

  #playFile(url, dur, moment) {
    return new Promise((resolve) => {
      const audio = new Audio(url);
      audio.crossOrigin = 'anonymous';
      const node = this.ctx.createMediaElementSource(audio);
      node.connect(this.master);
      let done = false;
      const finish = () => { if (done) return; done = true; audio.pause(); resolve(); };
      audio.addEventListener('ended', finish);
      audio.addEventListener('error', () => {
        // recording missing → fall back to the generated sound
        console.warn(`Recording not found: ${url}. Playing the generated sound instead.`);
        done = true;
        this.#playRecipe(moment.recipe, dur).then(resolve);
      });
      audio.play().catch(() => {});
      const t = setTimeout(finish, Math.max(dur, 4) * 1000 + 6000);
      this.stopFns.push(() => { clearTimeout(t); finish(); });
    });
  }

  #playRecipe(r, dur) {
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.05;
    const end = t0 + dur;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0, t0);
    bus.gain.linearRampToValueAtTime(1, t0 + 0.6);
    bus.gain.setValueAtTime(1, end - 1.2);
    bus.gain.linearRampToValueAtTime(0, end);
    let out = bus;

    // an underpass: everything goes through a short, hard reverb
    if (r.echo) {
      const conv = ctx.createConvolver();
      const len = ctx.sampleRate * 1.6;
      const ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = ir.getChannelData(c);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
      conv.buffer = ir;
      const wet = ctx.createGain(); wet.gain.value = r.echo * 0.9;
      const dry = ctx.createGain(); dry.gain.value = 0.7;
      const mixIn = ctx.createGain();
      mixIn.connect(conv).connect(wet).connect(bus);
      mixIn.connect(dry).connect(bus);
      out = mixIn;
    }
    bus.connect(this.master);
    const sources = [];
    const keep = (s) => { sources.push(s); return s; };

    // ── footsteps at the real cadence ──
    if (r.steps) {
      const interval = 60 / r.steps;
      let n = 0;
      for (let t = t0 + 0.2; t < end; t += interval * (1 + (Math.random() - 0.5) * 0.03), n++) {
        const s = keep(this.#src(this.noise, false));
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = r.gravel ? 2600 + Math.random() * 900 : 170 + Math.random() * 40;
        bp.Q.value = r.gravel ? 0.9 : 1.4;
        const g = ctx.createGain();
        const peak = r.gravel ? 0.5 : 1.25;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(peak, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, t + (r.gravel ? 0.13 : 0.085));
        const p = this.#pan(n % 2 ? 0.18 : -0.18);
        s.connect(bp).connect(g).connect(p).connect(out);
        // a little click of the sole on top
        if (!r.gravel) {
          const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3200;
          const g2 = ctx.createGain();
          g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(0.12, t + 0.004); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
          s.connect(hp).connect(g2).connect(p);
        }
        s.start(t, Math.random() * 2, 0.2);
      }
    }

    // ── breathing: in for N steps, out for N steps ──
    if (r.breath) {
      const spm = r.steps || 150;
      let half = (r.breath * 60) / spm; // one inhale (or exhale)
      for (let t = t0 + 0.3; t < end;) {
        if (r.cooldown) half *= 1.09; // breathing slows down after the watch stops
        for (const phase of ['in', 'out']) {
          const s = keep(this.#src());
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = phase === 'in' ? 1500 : 900;
          bp.Q.value = 0.8;
          const g = ctx.createGain();
          const lvl = (phase === 'in' ? 0.16 : 0.24) * (r.breath <= 2 ? 1.5 : 1);
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(lvl, t + half * 0.35);
          g.gain.linearRampToValueAtTime(0.0001, t + half * 0.95);
          s.connect(bp).connect(g).connect(out);
          s.start(t);
          s.stop(t + half);
          t += half;
        }
      }
    }

    // ── wind: filtered noise that swells and drops ──
    if (r.wind) {
      const s = keep(this.#src());
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 500 + r.wind * 500;
      lp.Q.value = 2 + r.wind * 4;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.23;
      const lfoAmt = ctx.createGain(); lfoAmt.gain.value = 300 * r.wind + 60;
      lfo.connect(lfoAmt).connect(lp.frequency);
      const g = ctx.createGain();
      g.gain.value = 0.55 * r.wind;
      const lfo2 = ctx.createOscillator(); lfo2.frequency.value = 0.11;
      const amt2 = ctx.createGain(); amt2.gain.value = 0.35 * r.wind;
      lfo2.connect(amt2).connect(g.gain);
      s.connect(lp).connect(g).connect(out);
      s.start(t0); lfo.start(t0); lfo2.start(t0);
      sources.push(lfo, lfo2);
    }

    // ── traffic: a low rumble with cars passing left to right ──
    if (r.traffic) {
      const s = keep(this.#src(this.brown));
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
      const g = ctx.createGain(); g.gain.value = 0.5 * r.traffic;
      s.connect(lp).connect(g).connect(out);
      s.start(t0);
      for (let t = t0 + 0.4 + Math.random(); t < end - 1; t += 1.6 + Math.random() * 2.6) {
        const c = keep(this.#src(this.brown));
        const f = ctx.createBiquadFilter(); f.type = 'lowpass';
        f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(1300, t + 1.1); f.frequency.linearRampToValueAtTime(350, t + 2.4);
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(0, t); cg.gain.linearRampToValueAtTime(0.9 * r.traffic, t + 1.1); cg.gain.linearRampToValueAtTime(0, t + 2.4);
        const p = this.#pan(0);
        if (p.pan) { const dir = Math.random() > 0.5 ? 1 : -1; p.pan.setValueAtTime(-0.8 * dir, t); p.pan.linearRampToValueAtTime(0.8 * dir, t + 2.4); }
        c.connect(f).connect(cg).connect(p).connect(out);
        c.start(t); c.stop(t + 2.5);
      }
    }

    // ── birds: chirps, and the odd coot ──
    if (r.birds) {
      for (let t = t0 + 0.5; t < end - 0.5; t += 0.25 + Math.random() * 1.1) {
        const o = keep(ctx.createOscillator());
        o.type = 'sine';
        const f = 2600 + Math.random() * 2200;
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * (0.7 + Math.random() * 0.6), t + 0.09);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06 * r.birds, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        const p = this.#pan(Math.random() * 1.6 - 0.8);
        o.connect(g).connect(p).connect(out);
        o.start(t); o.stop(t + 0.14);
        if (Math.random() < 0.12) { // coot: a short nasal "kowk"
          const c = keep(ctx.createOscillator());
          c.type = 'square'; c.frequency.setValueAtTime(620, t + 0.3); c.frequency.linearRampToValueAtTime(540, t + 0.42);
          const cf = ctx.createBiquadFilter(); cf.type = 'bandpass'; cf.frequency.value = 1100; cf.Q.value = 3;
          const cg = ctx.createGain(); cg.gain.setValueAtTime(0, t + 0.3); cg.gain.linearRampToValueAtTime(0.07, t + 0.32); cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.44);
          c.connect(cf).connect(cg).connect(p);
          c.start(t + 0.3); c.stop(t + 0.46);
        }
      }
    }

    // ── oars: a rowing eight, ~34 strokes a minute ──
    if (r.oars) {
      for (let t = t0 + 0.8; t < end - 0.5; t += 60 / 34) {
        const s = keep(this.#src(this.noise, false));
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.7;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.35 * r.oars, t + 0.05); g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
        const p = this.#pan(-0.5);
        s.connect(bp).connect(g).connect(p).connect(out);
        s.start(t, Math.random(), 0.6);
        const o = keep(ctx.createOscillator()); // the thunk of the oarlock
        o.frequency.setValueAtTime(140, t + 0.6); o.frequency.exponentialRampToValueAtTime(70, t + 0.7);
        const og = ctx.createGain(); og.gain.setValueAtTime(0.0001, t + 0.6); og.gain.linearRampToValueAtTime(0.25 * r.oars, t + 0.61); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
        o.connect(og).connect(p); o.start(t + 0.6); o.stop(t + 0.8);
      }
    }

    // ── station chime: three notes ──
    if (r.chime) {
      [659.3, 523.3, 784].forEach((f, i) => this.#bellTone(f, t0 + 1.4 + i * 0.55, 1.6, 0.16, out, [1, 2, 3], sources));
    }
    // ── a church bell, somewhere ──
    if (r.bell) {
      for (let i = 0; i < 3; i++) this.#bellTone(196, t0 + 1 + i * 2.4, 3.5, 0.2, out, [0.5, 1, 1.19, 1.5, 2, 2.74, 3.76], sources);
    }
    // ── bicycle bells ──
    if (r.bikes) {
      for (let t = t0 + 0.7; t < end - 1; t += 1.6 + Math.random() * 2) {
        for (let k = 0; k < 2; k++) this.#bellTone(3100 + Math.random() * 400, t + k * 0.13, 0.5, 0.06, out, [1, 1.42], sources, Math.random() * 1.4 - 0.7);
      }
    }

    this.stopFns.push(() => {
      const now = ctx.currentTime;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setValueAtTime(bus.gain.value, now);
      bus.gain.linearRampToValueAtTime(0, now + 0.15);
      setTimeout(() => sources.forEach((s) => { try { s.stop(); } catch { /* already stopped */ } }), 250);
    });

    return new Promise((resolve) => {
      const id = setTimeout(resolve, dur * 1000 + 100);
      this.stopFns.push(() => { clearTimeout(id); resolve(); });
    });
  }

  #bellTone(freq, t, decay, level, out, partials, sources, pan = 0) {
    const ctx = this.ctx;
    const p = this.#pan(pan);
    p.connect(out);
    partials.forEach((m, i) => {
      const o = ctx.createOscillator();
      o.frequency.value = freq * m;
      const g = ctx.createGain();
      const l = level / (i + 1);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(l, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + decay / (1 + i * 0.3));
      o.connect(g).connect(p);
      o.start(t); o.stop(t + decay + 0.1);
      sources.push(o);
    });
  }

  stop() {
    const fns = this.stopFns;
    this.stopFns = [];
    fns.forEach((f) => f());
  }
}
