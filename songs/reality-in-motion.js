/* Reality In Motion: Tame Impala (Currents, 2015) · trip level 4
 *
 * A train ride where the world outside stops behaving. Waiting on a night
 * platform, a window seat with the land streaking past, a tunnel of twisting
 * light, then the track lifts off into a wave through a plasma sky, and the
 * train pulls into a station made of rings in space. No lyrics on screen.
 *
 * Intensity rises the whole way (G = t / total):
 *   platform      a night station; lamps hum; the train slides in
 *   window seat   three windows of landscape rushing by, faster, more colourful
 *   tunnel        rings of light rushing at you, twisting into a spiral
 *   motion        the hills tilt, the track becomes a wave, the train rides it
 *   arrival       from the roof of the train, giant gates of light in space,
 *                 a flash with every one
 *
 * Scene lengths add up to the track's 4:12. Boundaries are approximate.
 */
(() => {
  const { PX, kit } = VibeReels;
  const { W, H, rect, circle, sprite, clamp, smooth, hash, rng, ramp } = PX;
  const { TAU, STAND, SIT, DANCE_UP, DANCE_SIDE, makeStars, drawStars, glow,
    makeHalf, drawPlasma, makeFx, waveRows, kaleido, echo } = kit;

  const F = {
    ink: '#05070d', night: '#0c1224', deep: '#18213f', dim: '#2c3a63', steel: '#7f8aa8', cream: '#f2f6ff',
    lamp: '#ffd27a', skin: '#ffb08a', hair: '#7a3b2e', jacket: '#5ee6d0', navy: '#1f4f8a', red: '#e8475a',
  };
  // electric motion wheel (cycles)
  const R = ['#1f3cff', '#2f7bff', '#2fb8ff', '#2fe8e0', '#3ff0a0', '#8af05a', '#d8f04a', '#ffe04a',
    '#ffb03a', '#ff7a3a', '#ff4a6a', '#ff4ab8', '#d04aff', '#9a4aff', '#6a4aff', '#3a4ae8'];
  const N = R.length;
  const rc = i => R[((Math.floor(i) % N) + N) % N];
  const WHEEL = ramp(R.concat([R[0]]));
  const DUSK = ramp([F.night, F.deep, F.dim, F.deep, F.night, F.dim, F.deep, F.night]);
  const mixRamp = (A, B, f) => A.map((v, i) => v + (B[i] - v) * f);
  const FIG = { h: F.hair, s: F.skin, j: F.jacket, p: F.navy, b: F.cream };
  const GLOW = k => ({ h: rc(k), s: rc(k + 3), j: rc(k + 6), p: rc(k + 9), b: F.cream });

  const G = e => clamp(e.t / e.total, 0, 1);
  const I = e => 0.15 + 0.85 * G(e);
  const cycAt = e => Math.floor(e.t * 0.4 + 11 * e.total * Math.pow(Math.max(0, G(e) - 0.3), 2));
  const chromaAt = e => Math.round(G(e) * 3) + (e.kick > 0.85 && G(e) > 0.3 ? 1 : 0);
  function halo(c, x, y, r) { for (let k = r; k >= r * 0.5; k -= 6) glow(c, x, y, k, F.ink, 0.2); }

  // one carriage, side-on, its origin at the bottom-left of the body
  function carriage(c, w, h, stripe, lit) {
    rect(c, 0, -h, w, h, F.cream);
    rect(c, 0, -h, w, 3, F.steel);
    rect(c, 0, -h * 0.32, w, 3, stripe);
    for (let x = 6; x < w - 10; x += 14) rect(c, x, -h * 0.78, 10, h * 0.32, lit ? F.lamp : F.night);
    rect(c, 3, 0, 8, 3, F.ink); rect(c, w - 11, 0, 8, 3, F.ink);
    circle(c, 7, 3, 3, F.dim); circle(c, w - 7, 3, 3, F.dim);
  }

  const scenes = [];

  // 1 ── PLATFORM ─────────────────────────────────────────────────────────
  scenes.push({
    caption: 'platform', dur: 40, cycle: cycAt, chroma: chromaAt,
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), stars: makeStars(70, 5, 70) }); },
    draw(c, e) {
      const S = e.S, t = e.t, lt = e.lt, i = I(e), k = e.kick;
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, F.ink); g.addColorStop(0.7, F.night); g.addColorStop(1, F.deep);
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      drawStars(c, S.stars, t, F.cream, lt > 20 ? rc(t) : F.dim);
      // distant city
      for (let x = 0; x < W; x += 18) rect(c, x, 70 + hash(x) * 30, 16, 60, F.deep);
      for (let x = 2; x < W; x += 6) if (hash(x, 9) < 0.3) rect(c, x, 80 + hash(x, 2) * 40, 1, 2, F.lamp);
      // the tracks
      rect(c, 0, 126, W, 4, F.dim); rect(c, 0, 128, W, 1, F.steel);
      // the train sliding in from the left
      const arrive = smooth(clamp((lt - 30) / 9, 0, 1));
      if (lt > 26) {
        const head = -360 + arrive * 360 + 300;
        // headlight beam reaching ahead along the track
        c.globalAlpha = 0.22 * clamp((lt - 26) / 4, 0, 1); c.fillStyle = F.cream;
        c.beginPath(); c.moveTo(head, 116); c.lineTo(head + 140, 100); c.lineTo(head + 140, 132); c.fill(); c.globalAlpha = 1;
        for (let j = 0; j < 4; j++) { c.save(); c.translate(head - (j + 1) * 92, 126); carriage(c, 88, 40, rc(j * 3 + t), true); c.restore(); }
        rect(c, head - 4, 92, 8, 34, F.cream); rect(c, head, 116, 4, 4, F.lamp);
      }
      // the platform and its roof
      rect(c, 0, 132, W, 48, F.dim); rect(c, 0, 132, W, 2, F.lamp);
      for (let x = 0; x < W; x += 16) rect(c, x, 138, 8, 1, F.deep);
      rect(c, 0, 0, W, 10, F.ink);
      for (const lx of [60, 160, 260]) {
        rect(c, lx, 10, 1, 14, F.steel);
        const sw = Math.sin(t * 1.2 + lx) * (1 + i * 3);
        c.save(); c.globalCompositeOperation = 'lighter'; glow(c, lx + sw, 28, 14 + k * 4, F.lamp, 0.12 + 0.1 * i); c.restore();
        rect(c, lx - 5 + sw, 24, 11, 4, F.lamp);
      }
      // the station clock
      circle(c, 110, 44, 9, F.cream); circle(c, 110, 44, 7, F.night);
      const ca = e.beat * TAU / 60;
      c.strokeStyle = F.cream; c.lineWidth = 1; c.beginPath(); c.moveTo(110, 44); c.lineTo(110 + Math.sin(ca) * 6, 44 - Math.cos(ca) * 6); c.stroke();
      // him, waiting, a little bag at his feet
      sprite(c, STAND, FIG, 206, 102, 2);
      rect(c, 222, 126, 8, 6, F.red);
      waveRows(c, i * 2, 0.05, t * 1.4, 0, 132);
      echo(c, S.fx, 1.004, 0, 0.06 + 0.1 * i);
    },
  });

  // 2 ── WINDOW SEAT ──────────────────────────────────────────────────────
  scenes.push({
    caption: 'window seat', dur: 50, cycle: cycAt, chroma: chromaAt,
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), x: 0 }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), k = e.kick;
      S.x += (120 + i * 360) * e.dt;
      // the land outside
      const g = c.createLinearGradient(0, 0, 0, 110);
      g.addColorStop(0, rc(1 + (p > 0.4 ? t : 0))); g.addColorStop(1, rc(7 + (p > 0.4 ? t : 0)));
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      glow(c, 250, 40, 18, F.cream, 0.3); circle(c, 250, 40, 9, F.lamp);
      const layer = (par, base, a, f, col) => {
        c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
        for (let x = 0; x <= W; x += 4) c.lineTo(x, base + Math.sin((x + S.x * par) * f) * a + Math.sin((x + S.x * par) * f * 2.7) * a * 0.3);
        c.lineTo(W, H); c.fill();
      };
      layer(0.03, 70, 16, 0.012, F.dim);
      layer(0.12, 84, 10, 0.02, R[13]);
      layer(0.4, 96, 5, 0.03, p > 0.3 ? rc(4 + t) : R[4]);
      // fields: stripes rushing by
      for (let y = 100; y < 120; y += 3) {
        const off = (S.x * (0.6 + (y - 100) * 0.03)) % 24;
        for (let x = -off; x < W; x += 24) rect(c, x, y, 12, 2, p > 0.5 ? rc(y / 3 + x / 24 + t * 2) : R[5]);
      }
      // telegraph poles + wires, flicking past
      const gap = 70, off = (S.x * 1.4) % gap;
      for (let x = W + 20 - off; x > -30; x -= gap) { rect(c, x, 34, 2, 80, F.ink); rect(c, x - 5, 38, 12, 2, F.ink); }
      c.fillStyle = F.ink; for (let x = 0; x < W; x++) { const u = ((x + off) % gap) / gap; c.fillRect(x, 39 + Math.sin(u * Math.PI) * 6, 1, 1); }
      // the carriage around the windows (even-odd cut-outs)
      c.fillStyle = F.deep; c.beginPath(); c.rect(0, 0, W, H);
      for (const wx of [16, 118, 220]) c.rect(wx, 22, 86, 70);
      c.fill('evenodd');
      for (const wx of [16, 118, 220]) { rect(c, wx - 2, 20, 90, 2, F.steel); rect(c, wx - 2, 92, 90, 3, F.steel); }
      rect(c, 0, 100, W, 80, F.night);
      // his reflection in the middle window
      c.globalAlpha = 0.18; sprite(c, SIT, FIG, 148, 56, 3); c.globalAlpha = 1;
      // seats, and him at the window, gently rocking with the rails
      for (const sx of [40, 230]) { rect(c, sx, 112, 50, 40, F.dim); rect(c, sx, 108, 50, 6, F.steel); }
      const rock = k > 0.7 ? 1 : 0;
      halo(c, 160, 140, 30);
      sprite(c, SIT, FIG, 148, 114 + rock, 3);
      // overhead lights
      for (const lx of [67, 169, 271]) { rect(c, lx - 14, 2, 28, 3, F.lamp); glow(c, lx, 6, 12, F.lamp, 0.15); }
      waveRows(c, i * 3, 0.05, t * 2, 0, 100);
      echo(c, S.fx, 1.006, 0, 0.1 + 0.15 * i);
    },
  });

  // 3 ── TUNNEL ───────────────────────────────────────────────────────────
  scenes.push({
    caption: 'tunnel', dur: 45, cycle: cycAt, chroma: chromaAt,
    shake: e => (e.kick > 0.85 ? 1 : 0),
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), z: 0 }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), k = e.kick;
      S.z += (2 + i * 4) * e.dt;
      rect(c, 0, 0, W, H, F.ink);
      glow(c, 160, 92, 26 + k * 8, p > 0.5 ? rc(t * 2) : F.lamp, 0.2 + 0.2 * i);
      const twist = p * 1.2, sides = 8;
      for (let j = 14; j >= 0; j--) {
        const zz = j + 1 - (S.z % 1), idx = Math.floor(S.z) + j;
        const r = 180 / zz;
        if (r > 400) continue;
        const rot = idx * twist * 0.25 + t * 0.2 * p;
        c.strokeStyle = idx % 4 === 0 ? (p > 0.25 ? rc(idx + t * 2) : F.lamp) : (p > 0.6 ? rc(idx * 2) : F.dim);
        c.lineWidth = Math.max(1, 6 / zz);
        c.beginPath();
        for (let s = 0; s <= sides; s++) {
          const a = rot + s * TAU / sides;
          const x = 160 + Math.cos(a) * r * 1.3, y = 92 + Math.sin(a) * r;
          s ? c.lineTo(x, y) : c.moveTo(x, y);
        }
        c.stroke();
        // lights on the ring, flashing on the beat
        if (idx % 2 === 0) for (let s = 0; s < sides; s++) {
          const a = rot + (s + 0.5) * TAU / sides;
          rect(c, 160 + Math.cos(a) * r * 1.2, 92 + Math.sin(a) * r * 0.92, Math.max(1, 4 / zz), Math.max(1, 4 / zz), k > 0.5 ? F.cream : rc(s + idx));
        }
      }
      // rails converging to the vanishing point
      c.strokeStyle = F.steel; c.lineWidth = 1;
      c.beginPath(); c.moveTo(160, 92); c.lineTo(110, H); c.moveTo(160, 92); c.lineTo(210, H); c.stroke();
      kaleido(c, S.fx, 8, t * 0.1, clamp((p - 0.5) * 0.8, 0, 0.35), t * 0.05);
      waveRows(c, i * 3, 0.05, t * 2.5);
      echo(c, S.fx, 1.03, 0.01 * p, 0.2 + 0.2 * i);
      if (!e.calm && e.bp < 0.05 && p > 0.3) { c.globalAlpha = 0.1 + p * 0.1; rect(c, 0, 0, W, H, F.cream); c.globalAlpha = 1; }
    },
  });

  // 4 ── MOTION ───────────────────────────────────────────────────────────
  scenes.push({
    caption: 'motion', dur: 55, cycle: cycAt, chroma: chromaAt,
    shake: e => (e.kick > 0.85 && e.p > 0.5 ? 1 : 0),
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), P: makeHalf(), x: 0 }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), k = e.kick;
      S.x += (60 + p * 120) * e.dt;
      drawPlasma(S.P, t * 0.7, mixRamp(DUSK, WHEEL, 0.45 + 0.45 * p), { folds: 6, spin: 0.15 + p * 0.3, twist: 0.012, zoom: 1.3 - p * 0.3, shift: 0.04, pull: k * 1.5 });
      c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);
      // the hills come loose and tilt
      c.save(); c.translate(160, 140); c.rotate(Math.sin(t * 0.4) * (0.08 + p * 0.3)); c.translate(-160, -140);
      for (const [par, base, a, col] of [[0.1, 120, 16, F.deep], [0.3, 140, 12, F.dim]]) {
        c.fillStyle = col; c.beginPath(); c.moveTo(-60, H + 60);
        for (let x = -60; x <= W + 60; x += 4) c.lineTo(x, base + Math.sin((x + S.x * par) * 0.02) * a);
        c.lineTo(W + 60, H + 60); c.fill();
      }
      c.restore();
      // the track lifts into a wave through the sky
      const amp = 12 + p * 40;
      const ty = x => 118 + Math.sin(x * 0.018 + t * 0.9) * amp + Math.sin(x * 0.041 - t * 0.6) * amp * 0.3;
      c.fillStyle = F.steel;
      for (let x = 0; x < W; x += 2) { const y = ty(x); rect(c, x, y, 2, 2, F.steel); if (((x + S.x) | 0) % 12 < 2) rect(c, x, y + 2, 2, 4, F.dim); }
      // the train riding it, each car tipped to the track
      for (let j = 0; j < 5; j++) {
        const x = 236 - j * 50, y = ty(x), a = Math.atan2(ty(x + 4) - ty(x - 4), 8);
        c.save(); c.translate(x, y - 1); c.rotate(a); c.translate(-23, 0);
        carriage(c, 46, 26, rc(j * 3 + t * 2), true);
        c.restore();
      }
      kaleido(c, S.fx, 6, t * 0.08, 0.1 + 0.3 * p, t * 0.05);
      waveRows(c, 2 + i * 3 + e.bass * 2, 0.05, t * 3);
      echo(c, S.fx, 1.015 + p * 0.02, 0.005 + p * 0.01, 0.15 + 0.25 * p);
    },
  });

  // 5 ── ARRIVAL ──────────────────────────────────────────────────────────
  scenes.push({
    caption: 'arrival', dur: 62, cycle: cycAt,
    chroma: e => Math.max(2, chromaAt(e)),
    shake: e => (e.kick > 0.75 && e.p > 0.3 ? 1 + Math.round(e.p * 2) : 0),
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), P: makeHalf(), z: 0, stars: makeStars(120, 44, 180), flash: 0, lastGate: 0 }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, k = e.kick, bi = Math.floor(e.beat);
      drawPlasma(S.P, t * (0.7 + p), mixRamp(DUSK, WHEEL, 0.6 + 0.4 * p), { folds: 8, spin: 0.25 + p * 0.4, twist: 0.015 + p * 0.01, zoom: 1.2 - p * 0.4, shift: 0.05 + p * 0.04, pull: k * 2 });
      c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);
      c.globalAlpha = 0.3 * (1 - p); rect(c, 0, 0, W, H, F.ink); c.globalAlpha = 1;
      drawStars(c, S.stars, t * 3, F.cream, rc(t));
      // gates of light rushing at us; a flash as we pass each one
      S.z += (0.35 + p * 0.9) * e.dt;
      const gate = Math.floor(S.z);
      if (gate !== S.lastGate) { S.lastGate = gate; S.flash = 1; }
      S.flash = Math.max(0, S.flash - e.dt * 3);
      for (let j = 5; j >= 0; j--) {
        const zz = j + 1 - (S.z % 1), r = 120 / zz, idx = gate + j;
        if (r > 380) continue;
        const n = 24, rot = t * (idx % 2 ? 0.5 : -0.5) * (1 + p * 2);
        for (let s = 0; s < n; s++) {
          const a = rot + s * TAU / n, sz = Math.max(1, 8 / zz);
          rect(c, 160 + Math.cos(a) * r * 1.3 - sz / 2, 86 + Math.sin(a) * r - sz / 2, sz, sz, s % 2 ? rc(idx * 2 + s) : F.cream);
        }
        c.strokeStyle = rc(idx * 3 + t * 2); c.lineWidth = Math.max(1, 3 / zz);
        c.beginPath(); c.ellipse(160, 86, r * 1.3, r, 0, 0, TAU); c.stroke();
      }
      // the rails ahead
      c.strokeStyle = F.cream; c.lineWidth = 1;
      c.beginPath(); c.moveTo(160, 86); c.lineTo(120, H); c.moveTo(160, 86); c.lineTo(200, H); c.stroke();
      kaleido(c, S.fx, 6 + 2 * Math.floor(p * 3.99), t * (0.12 + p * 0.3), 0.2 + 0.4 * p, t * 0.12);
      waveRows(c, 2 + p * 7 + e.bass * 3, 0.05, t * 3.5);
      echo(c, S.fx, 1.03 + p * 0.04, 0.01 + p * 0.02, 0.25 + 0.2 * p);
      // the back of the last carriage, and him on the roof, arms up
      rect(c, 116, 150, 88, 30, F.cream); rect(c, 116, 150, 88, 3, F.steel); rect(c, 116, 166, 88, 3, rc(t * 2));
      rect(c, 150, 156, 20, 22, F.night);
      glow(c, 124, 172, 6, F.red, 0.6); glow(c, 196, 172, 6, F.red, 0.6);
      halo(c, 160, 128, 34);
      const up = bi % 2 === 0;
      sprite(c, up ? DANCE_UP : DANCE_SIDE, p > 0.35 ? GLOW(t * 4) : FIG, 160 - 12, 102 - Math.round(k * 4), 3, bi % 4 === 3);
      if (S.flash > 0 && !e.calm) { c.globalAlpha = S.flash * (0.3 + 0.4 * p); rect(c, 0, 0, W, H, F.cream); c.globalAlpha = 1; }
      const bloom = smooth(clamp((e.lt - (e.dur - 5)) / 3, 0, 1));
      if (bloom > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 160, 86, 20 + bloom * 240, F.cream, bloom); c.restore(); }
    },
  });

  VibeReels.register({
    slug: 'reality-in-motion',
    title: 'Reality In Motion',
    artist: 'Tame Impala',
    album: 'Currents (2015)',
    spotify: 'https://open.spotify.com/track/3I7OmVsk4Hm5LBbs2GmhlD',
    bpm: 118,   // approximate; press T to tap the real tempo in
    trip: 4,
    cover: 175,
    accent: '#2fb8ff',
    blurb: 'A train ride where the world stops behaving: a night platform, a window seat with the land streaking by, a tunnel of twisting light, a track that lifts into a wave, gates of light in space.',
    dither: 30,
    groove: [1, 0, .3, 0, .9, 0, .3, .3, 1, 0, .3, 0, .9, .3, .5, .2],
    palette: Object.values(F).concat(R),
    cycleFrom: Object.keys(F).length,
    scenes,
  });
})();
