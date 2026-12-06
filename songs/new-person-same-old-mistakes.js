/* New Person, Same Old Mistakes: Tame Impala (Currents, 2015) · trip level 4
 *
 * The walker meets the "new" version of himself, a figure made of shifting
 * colour. No calm breaks: intensity is tied to the position in the whole song
 * (G = 0 at the first second, 1 at the last), so every moment is trippier than
 * the one before. Starts nearly still, ends in a supernova.
 *
 *   mirror          a dark room, one swinging bulb; his reflection lags behind
 *   step through    the new him walks out; an endless corridor of mirrors
 *   shedding        his pixels flake off one by one, neon underneath
 *   same old        déjà vu: the rainy street from reel 1, three timelines at once
 *   metamorphosis   a heart made of tiny walkers, old turning new, kaleidoscoped
 *   new person      hyper-tunnel, giant colour-being dancing, old self absorbed,
 *                   rotating kaleidoscope, feedback echoes, strobe, supernova
 *
 * Scene lengths add up to the track's 6:03. Boundaries are approximate.
 */
(() => {
  const { PX, kit } = VibeReels;
  const { W, H, rect, circle, sprite, clamp, smooth, hash, rng, ramp } = PX;
  const { TAU, STAND, WALK, DANCE_UP, DANCE_SIDE, HEART,
    skyGrad, glow, spriteBuf, rotSprite, makeHalf, drawPlasma, mirror,
    makeFx, waveRows, kaleido, echo } = kit;

  const F = {
    ink: '#05030f', night: '#0e0a24', deep: '#1c1240', cream: '#fff6e0',
    skin: '#ffb08a', hair: '#7a3b2e', navy: '#1f4f8a', jacket: '#5ee6d0',
    dim: '#2e2648', mid: '#5c5478', haze: '#9a90b0',   // neutral mid-tones so soft glows stay soft
  };
  const R = ['#2b0f54', '#5b1a8b', '#a1129b', '#e6007e', '#ff3d3d', '#ff8a00', '#ffd000', '#c6ff00',
    '#5dff6b', '#00f5c8', '#00c2ff', '#2f7dff', '#6a4dff', '#9b2fff', '#d42fff', '#ff2fd0'];
  const rc = i => R[((Math.floor(i) % 16) + 16) % 16];
  const WHEEL = ramp(R.concat([R[0]]));
  const FIG = { h: F.hair, s: F.skin, j: F.jacket, p: F.navy, b: F.cream };
  const NEW = k => ({ h: rc(k), s: rc(k + 3), j: rc(k + 6), p: rc(k + 9), b: F.cream });
  const BPS = 2;   // beats per second used for time-shifted copies (≈120 bpm)

  // whole-song escalation
  const G = e => clamp(e.t / e.total, 0, 1);
  // colour-cycle phase: speed grows linearly over the song (integrated, so no jumps)
  const cycAt = e => Math.floor(e.t * 0.5 + 14 * e.t * e.t / (2 * e.total));
  const chromaAt = e => Math.round(G(e) * 3) + (e.kick > 0.75 ? 1 : 0);

  const scenes = [];

  // 1 ── MIRROR ───────────────────────────────────────────────────────────
  scenes.push({
    caption: 'mirror', dur: 45, cycle: cycAt, chroma: chromaAt,
    enter(c, e) { e.S.hist = []; },
    draw(c, e) {
      const S = e.S, t = e.t, lt = e.lt, p = e.p;
      skyGrad(c, [F.ink, F.night, F.deep], 0, 140);
      rect(c, 0, 140, W, 40, F.night); rect(c, 0, 140, W, 1, F.deep);

      // one bare bulb, swinging
      const sw = Math.sin(t * 0.9) * 0.14;
      const bx = 110 + Math.sin(sw) * 52, by = Math.cos(sw) * 52;
      c.strokeStyle = F.deep; c.lineWidth = 1;
      c.beginPath(); c.moveTo(110.5, 0); c.lineTo(bx, by); c.stroke();
      glow(c, bx, by, 46 + e.kick * 4, F.cream, 0.07);
      glow(c, bx, by, 20, F.cream, 0.16);
      circle(c, bx, by + 2, 3, F.cream);
      c.globalAlpha = 0.1; c.fillStyle = F.cream;
      c.beginPath(); c.ellipse(bx, 150, 60, 8, 0, 0, TAU); c.fill(); c.globalAlpha = 1;

      // the mirror
      const mx = 196, my = 40, mw = 60, mh = 100;
      rect(c, mx - 4, my - 4, mw + 8, mh + 8, F.hair);
      const g = c.createLinearGradient(mx, my, mx + mw, my + mh);
      g.addColorStop(0, F.deep); g.addColorStop(1, F.night);
      c.fillStyle = g; c.fillRect(mx, my, mw, mh);

      // he walks in and stops in front of it
      const x = Math.min(150, -20 + lt * 14);
      const walking = x < 150;
      const f = Math.floor(e.beat * 2) % 4;
      S.hist.push({ x, f: walking ? f : -1, t: lt });
      if (S.hist.length > 200) S.hist.shift();
      let d = S.hist[0];
      for (let k = S.hist.length - 1; k >= 0; k--) if (S.hist[k].t <= lt - 0.6) { d = S.hist[k]; break; }

      // the reflection: a beat late, and slowly turning into someone else
      const rx = 2 * mx - d.x - 16;
      const turning = hash(Math.floor(t * 6), 3) < 0.03 + smooth(clamp((p - 0.35) / 0.5, 0, 1));
      c.save(); c.beginPath(); c.rect(mx, my, mw, mh); c.clip();
      sprite(c, d.f >= 0 ? WALK[d.f] : STAND, turning ? NEW(t * 3) : FIG, rx, 110, 2, true);
      c.globalAlpha = 0.12; rect(c, mx, my, 14, mh, F.cream); c.globalAlpha = 1;   // glass sheen
      c.restore();
      // the glass starts to ripple
      if (p > 0.5) {
        const amp = (p - 0.5) * 10;
        for (let y = my; y < my + mh; y += 2) {
          const dx = Math.round(Math.sin(y * 0.15 + t * 3) * amp);
          if (dx) c.drawImage(c.canvas, mx, y, mw, 2, mx + dx, y, mw, 2);
        }
      }

      sprite(c, walking ? WALK[f] : STAND, FIG, x, 110, 2);

      // polished floor reflection
      c.globalAlpha = 0.18;
      for (let sy = 0; sy < 30; sy += 2) c.drawImage(c.canvas, 0, 138 - sy, W, 2, 0, 141 + sy, W, 2);
      c.globalAlpha = 1;
    },
  });

  // 2 ── STEP THROUGH ─────────────────────────────────────────────────────
  scenes.push({
    caption: 'step through', dur: 55, cycle: cycAt, chroma: chromaAt,
    enter(c, e) { e.S.fx = makeFx(); e.S.travel = 0; },
    draw(c, e) {
      const S = e.S, t = e.t, g = G(e);
      S.travel += (0.35 + g * 1.4 + e.kick * 0.3) * e.dt;
      rect(c, 0, 0, W, H, F.ink);
      // droste: last frame, shrunk into the far end of the corridor
      if (S.fx.hasPrev) {
        const s = 0.42;
        c.globalAlpha = 0.92; c.drawImage(S.fx.pc, 160 - W * s / 2, 84 - H * s / 2, W * s, H * s); c.globalAlpha = 1;
      }
      // mirror frames rushing past
      for (let k = 9; k >= 0; k--) {
        const z = k + 1 - (S.travel % 1);
        const sc = 1.7 / z, w = W * sc, h = H * sc;
        c.strokeStyle = rc(k + Math.floor(S.travel) * 1); c.lineWidth = Math.max(1, 3 / z);
        c.strokeRect(Math.round(160 - w / 2) + 0.5, Math.round(84 - h / 2) + 0.5, Math.round(w), Math.round(h));
      }
      c.strokeStyle = F.deep; c.lineWidth = 1;
      for (const [x2, y2] of [[0, H], [W, H], [0, 0], [W, 0]]) { c.beginPath(); c.moveTo(160, 84); c.lineTo(x2, y2); c.stroke(); }

      // old him and new him, side by side
      const f = Math.floor(e.beat * 2) % 4;
      sprite(c, WALK[f], FIG, 118, 122, 2);
      c.globalAlpha = smooth(clamp(e.lt / 8, 0, 1));
      sprite(c, WALK[(f + 2) % 4], NEW(t * 2), 172, 122 + (1 - c.globalAlpha) * -40, 2);
      c.globalAlpha = 1;

      waveRows(c, g * 7, 0.08, t * 2);
      echo(c, S.fx, 1.03, 0, 0.1 + g * 0.2);
    },
  });

  // 3 ── SHEDDING ─────────────────────────────────────────────────────────
  scenes.push({
    caption: 'shedding', dur: 60, cycle: cycAt, chroma: chromaAt,
    enter(c, e) {
      const r = rng(19), cells = [];
      STAND.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') cells.push({ i, j, key: ch, at: 0.05 + r() * 0.85, shed: false }); }));
      Object.assign(e.S, { cells, flakes: [], fx: makeFx() });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, g = G(e);
      // melting stripes
      for (let x = 0; x < W; x += 2) {
        const off = Math.sin(x * 0.025 + t * 0.8) * (10 + g * 30) + Math.sin(x * 0.07 - t * 1.7) * g * 12;
        for (let b = -2; b < 15; b++) rect(c, x, b * 14 + off + (t * 10) % 14, 2, 14, rc(b + Math.floor(x / 64)));
      }
      c.globalAlpha = 0.4; rect(c, 0, 0, W, H, F.ink); c.globalAlpha = 1;

      // him, big, coming apart pixel by pixel
      const s = 6, x0 = 160 - 24, y0 = 46 + Math.round(Math.sin(e.beat * Math.PI / 2) * 2);
      glow(c, 160, 92, 60 + e.kick * 8, rc(t * 3), 0.12 + g * 0.15);
      for (const cl of S.cells) {
        const gone = cl.at < p;
        if (gone && !cl.shed) {
          cl.shed = true;
          S.flakes.push({ x: x0 + cl.i * s, y: y0 + cl.j * s, vx: (Math.random() - 0.5) * 50, vy: -15 - Math.random() * 35, col: FIG[cl.key], life: 2 });
        }
        rect(c, x0 + cl.i * s, y0 + cl.j * s, s, s, gone ? rc(cl.i + cl.j + t * 4) : FIG[cl.key]);
      }
      S.flakes = S.flakes.filter(f => f.life > 0);
      for (const f of S.flakes) {
        f.life -= e.dt * 0.7; f.x += f.vx * e.dt; f.y += f.vy * e.dt; f.vy += 6 * e.dt;
        const sz = Math.max(1, s * f.life / 2);
        rect(c, f.x, f.y, sz, sz, f.col);
      }
      echo(c, S.fx, 1.02 + g * 0.02, 0.01, 0.08 + g * 0.2);
    },
  });

  // 4 ── SAME OLD ─────────────────────────────────────────────────────────
  scenes.push({
    caption: 'same old', dur: 60, cycle: cycAt, chroma: chromaAt,
    enter(c, e) {
      const r = rng(61), blds = [];
      for (let x = 0; x < 480; ) { const w = 18 + (r() * 22 | 0); blds.push({ x, w, h: 30 + (r() * 60 | 0), id: blds.length }); x += w + 2; }
      const [sc, sx] = PX.mk(W, H);
      Object.assign(e.S, { blds, sc, sx, fx: makeFx() });
    },
    draw(c, e) {
      const S = e.S, t = e.t, g = G(e), p = e.p;
      // ghost = a later timeline: no sky or ground, only lights and the walker
      const street = (x, tt, beat, tint, ghost) => {
        if (ghost) x.clearRect(0, 0, W, H);
        else skyGrad(x, [F.ink, F.night, F.dim], 0, 140);
        const scroll = beat * 12;
        for (const b of S.blds) {
          const bx = ((b.x - scroll) % 480 + 480) % 480 - 80;
          if (bx > W) continue;
          if (!ghost) rect(x, bx, 140 - b.h, b.w, b.h, F.deep);
          for (let wy = 140 - b.h + 4; wy < 136; wy += 6) for (let wx = 2; wx < b.w - 3; wx += 5) {
            const hv = hash(b.id * 13 + wx, wy);
            if (hv < 0.18) rect(x, bx + wx, wy, 2, 3, hv < 0.07 ? F.cream : rc(b.id + hv * 40));
          }
        }
        for (let i = 0; i < 4; i++) {
          const lx = ((i * 120 - scroll) % 480 + 480) % 480 - 40;
          rect(x, lx, 100, 1, 40, F.deep);
          glow(x, lx, 100, 9 + e.kick * 3, F.cream, 0.3);
        }
        if (!ghost) { rect(x, 0, 140, W, 40, F.night); rect(x, 0, 140, W, 1, tint); }
        sprite(x, WALK[((Math.floor(beat * 2) % 4) + 4) % 4], ghost ? NEW(tt * 3) : FIG, 112, 110, 2);
        x.fillStyle = F.cream;
        for (let k = 0; k < 60; k++) {
          const rx = ((hash(k) * W * 1.3 - tt * 40) % (W * 1.3) + W * 1.3) % (W * 1.3);
          const ry = (hash(k, 1) * H + tt * 160) % H;
          x.fillRect(rx | 0, ry | 0, 1, 3);
        }
      };
      // three timelines of the same walk, each a little behind and a different colour
      const copies = 1 + Math.min(2, Math.floor(1 + p * 2.5));
      for (let k = 0; k < copies; k++) {
        const delay = k * (0.35 + g * 0.5);
        S.sx.globalCompositeOperation = 'source-over';
        street(S.sx, t - delay, e.beat - delay * BPS, rc(k * 5 + t), k > 0);
        if (k === 0) c.drawImage(S.sc, 0, 0);
        else {
          c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.7;
          c.drawImage(S.sc, Math.round(Math.sin(t * 0.7 + k * 2) * (10 + 24 * g)), Math.round(Math.cos(t * 0.5 + k) * 6 * g));
          c.restore();
        }
      }
      waveRows(c, 2 + g * 6 + e.bass * 3, 0.06, t * 2.5);
      mirror(c, clamp((p - 0.5) / 0.4, 0, 1) * 0.85, 'h');
      echo(c, S.fx, 1.015, 0, 0.08 + g * 0.08);
    },
  });

  // 5 ── METAMORPHOSIS ────────────────────────────────────────────────────
  scenes.push({
    caption: 'metamorphosis', dur: 70, cycle: cycAt, chroma: chromaAt,
    enter(c, e) { Object.assign(e.S, { P: makeHalf(), fx: makeFx() }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, g = G(e), bi = Math.floor(e.beat);
      drawPlasma(S.P, t, WHEEL, { folds: 6 + 2 * Math.floor(p * 3), spin: 0.3 + g * 0.3, zoom: 1.4 - p * 0.6, pull: e.kick * 3, shift: 0.08 });
      c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);
      c.globalAlpha = 0.3; rect(c, 0, 0, W, H, F.ink); c.globalAlpha = 1;
      glow(c, 160, 86, 70, F.ink, 0.55);

      // a heart made of tiny walkers, old ones turning new
      c.save();
      c.translate(160, 92); c.rotate(Math.sin(t * 0.5) * 0.15 * (1 + g)); const ps = 1 + e.kick * 0.06; c.scale(ps, ps);
      HEART.forEach((row, j) => [...row].forEach((ch, i) => {
        if (ch === '.') return;
        const isNew = hash(i, j, 7) < 0.15 + p;
        sprite(c, WALK[(bi + i + j) % 4], isNew ? NEW(i + j + t * 3) : FIG, -54 + i * 12, -72 + j * 18, 1);
      }));
      c.restore();

      kaleido(c, S.fx, 8, t * 0.2, clamp((p - 0.55) / 0.4, 0, 1) * 0.6, t * 0.1);
      echo(c, S.fx, 1.03, 0.02, 0.1 + g * 0.12);
    },
  });

  // 6 ── NEW PERSON ───────────────────────────────────────────────────────
  scenes.push({
    caption: 'new person', dur: 73, cycle: cycAt,
    chroma: e => 2 + Math.round(e.p * 2) + (e.kick > 0.6 ? 1 : 0),
    shake: e => (e.p > 0.4 && e.kick > 0.7 ? 1 + Math.round(e.p * 2) : 0),
    enter(c, e) { Object.assign(e.S, { half: makeHalf(), fx: makeFx(), fig: spriteBuf(), travel: 0 }); },
    draw(c, e) {
      const S = e.S, p = e.p, t = e.t, d = S.half.img.data, bi = Math.floor(e.beat);
      S.travel += (2 + p * 5 + e.kick) * e.dt;
      const folds = 8 + 2 * Math.floor(p * 4), seg = TAU / folds;

      // hyper-tunnel × kaleidoscope plasma
      for (let y = 0; y < 90; y++) {
        const dy = (y - 45) / 45;
        for (let x = 0; x < 160; x++) {
          const dx = (x - 80) / 45;
          const r = Math.sqrt(dx * dx + dy * dy) + 1e-4;
          let a = Math.atan2(dy, dx) + S.travel * 0.15;
          a = ((a % seg) + seg) % seg; const fa = Math.abs(a - seg / 2);
          const u = 1.4 / (r + 0.03) + S.travel;
          const val = Math.sin(u * 1.7) + Math.sin(fa * 6 + u * 0.5 - t * 2) + Math.sin(r * 9 - t * 3 - e.kick * 3);
          const k = ((val * 0.16 + u * 0.05 + t * 0.12) % 1 + 1) % 1;
          const pi = (k * 255 | 0) * 3, i = (y * 160 + x) * 4;
          const fog = Math.min(1, r * 1.6), gl = (1 - fog) * (1 - fog);
          d[i] = WHEEL[pi] * fog + 255 * gl; d[i + 1] = WHEEL[pi + 1] * fog + 246 * gl; d[i + 2] = WHEEL[pi + 2] * fog + 224 * gl; d[i + 3] = 255;
        }
      }
      S.half.sx.putImageData(S.half.img, 0, 0);
      c.drawImage(S.half.sc, 0, 0, 160, 90, 0, 0, W, H);

      // light rays
      c.globalCompositeOperation = 'lighter';
      const nr = 12 + Math.floor(p * 12);
      for (let k = 0; k < nr; k++) {
        const a = t * 0.5 + k * TAU / nr, w = 0.05;
        c.globalAlpha = 0.1 + e.kick * 0.1; c.fillStyle = rc(k * 3 + t * 4);
        c.beginPath(); c.moveTo(160, 92);
        c.lineTo(160 + Math.cos(a - w) * 320, 92 + Math.sin(a - w) * 320);
        c.lineTo(160 + Math.cos(a + w) * 320, 92 + Math.sin(a + w) * 320); c.fill();
      }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';

      // rings of hearts and walkers
      for (let j = 0; j < 3; j++) {
        const cnt = 8 + j * 2, rr = 46 + j * 24 + e.kick * 8, dir = j % 2 ? -1 : 1;
        for (let k = 0; k < cnt; k++) {
          const a = k / cnt * TAU + t * 0.6 * dir * (1 + p);
          const x = 160 + Math.cos(a) * rr * 1.45, y = 92 + Math.sin(a) * rr;
          if (j === 1) sprite(c, WALK[(bi + k) % 4], NEW(k * 2 + t * 4), x - 4, y - 8, 1);
          else sprite(c, HEART, { h: rc(k + t * 5), w: F.cream }, x - 4.5, y - 4, 1);
        }
      }

      // the old him spirals in and is absorbed
      const oa = t * 1.5, orr = 70 * (1 - smooth(p)) + 8;
      if (p < 0.92) rotSprite(c, S.fig, WALK[bi % 4], FIG, 160 + Math.cos(oa) * orr * 1.4, 92 + Math.sin(oa) * orr, 2 * (1 - p * 0.7), oa);

      // the new person: huge, dancing, made of colour
      const sc = 4 + Math.round(p * 2);
      glow(c, 160, 92, 44 + e.kick * 12, F.cream, 0.15 + 0.2 * p);
      sprite(c, bi % 2 ? DANCE_SIDE : DANCE_UP, NEW(t * 4), 160 - 4 * sc, 92 - 8 * sc - Math.round(e.kick * 4), sc, bi % 4 === 3);

      // everything turns up
      waveRows(c, 2 + p * 10, 0.05, t * 3);
      kaleido(c, S.fx, 8 + 4 * Math.floor(p * 2.99), -t * 0.3, 0.35 + 0.65 * smooth(p), t * 0.2);
      echo(c, S.fx, 1.04 + p * 0.04, 0.03 * (1 + p), 0.25 + p * 0.3);
      if (!e.calm && e.bp < 0.08 && p > 0.3) { c.globalAlpha = 0.15 + p * 0.25; rect(c, 0, 0, W, H, F.cream); c.globalAlpha = 1; }

      // supernova
      const nova = smooth(clamp((e.lt - (e.dur - 9)) / 5, 0, 1));
      if (nova > 0) glow(c, 160, 92, nova * 260, F.cream, nova * 0.92);
    },
  });

  VibeReels.register({
    slug: 'new-person-same-old-mistakes',
    title: 'New Person, Same Old Mistakes',
    artist: 'Tame Impala',
    album: 'Currents (2015)',
    spotify: 'https://open.spotify.com/track/52ojopYMUzeNcudsoz7O9D',
    bpm: 120,   // approximate; press T to tap the real tempo in
    trip: 4,
    cover: 300,
    accent: '#c6ff00',
    blurb: 'A dark room, a mirror, a reflection that lags behind. Then the new you walks out, the old one sheds away, and it all ends in a supernova.',
    dither: 30,
    groove: [1, 0, .4, 0, .8, 0, .5, .3, 1, 0, .4, 0, .8, .3, .6, .4],
    palette: Object.values(F).concat(R),
    cycleFrom: Object.keys(F).length,
    scenes,
  });
})();
