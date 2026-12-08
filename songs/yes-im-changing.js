/* Yes I'm Changing: Tame Impala (Currents, 2015) · trip level 3
 *
 * A long drive out of an old life. The road keeps going while everything around
 * it changes: the past shrinks in the rear-view mirror, seasons turn over in
 * seconds, the road runs straight into a mirror-flat sea, and finally lifts off
 * as a rainbow ribbon spiralling into the sky. No lyrics on screen.
 *
 * Intensity rises the whole way (G = t / total):
 *   night drive   a small car on an empty highway; street lights sweep over it
 *   rear view     through the windshield; the past (a cracked heart) fades away
 *                 in the mirror while the road stripes start to glow
 *   seasons       blossom, summer, autumn, snow, faster and faster
 *   sea change    the road ends at the sea and the car just keeps driving on
 *                 the reflection, which slowly becomes another world
 *   new skin      the road becomes a spiral ribbon into a plasma sky, with
 *                 light streaks rushing out of the centre
 *
 * Scene lengths add up to the track's 4:31. Boundaries are approximate.
 */
(() => {
  const { PX, kit } = VibeReels;
  const { W, H, rect, circle, sprite, clamp, smooth, hash, rng, ramp } = PX;
  const { TAU, HEART_L, HEART_R, makeStars, drawStars, glow,
    makeHalf, drawPlasma, mirror, makeFx, waveRows, kaleido, echo } = kit;

  const F = {
    ink: '#05060f', night: '#0d1028', deep: '#1a1f45', dim: '#2f3566', cream: '#fff5e1',
    skin: '#ffb08a', hair: '#7a3b2e', jacket: '#5ee6d0', navy: '#1f4f8a', car: '#e2525c',
    pink: '#ff8fb0', leaf: '#5fcf7a', rust: '#ff8a3d',
  };
  // twilight → aurora wheel (cycles)
  const R = ['#0f1a4a', '#1d2f7a', '#3a3fb0', '#6a45c8', '#a04ccf', '#d65bb4', '#ff7aa0', '#ff9f7a',
    '#ffc66b', '#ffe08a', '#c8ea7a', '#7fd98a', '#3fc2a0', '#2fa0c8', '#2a78d0', '#1f4fa8'];
  const N = R.length;
  const rc = i => R[((Math.floor(i) % N) + N) % N];
  const WHEEL = ramp(R.concat([R[0]]));
  const DUSK = ramp([F.night, F.deep, F.dim, F.deep, F.night, F.dim, F.deep, F.night]);
  const mixRamp = (A, B, f) => A.map((v, i) => v + (B[i] - v) * f);

  const CAR = [
    '......cccccccccc......',
    '.....cgggcghhgggc.....',
    '....cggggcgsshgggc....',
    '..cccccccccccccccccc..',
    '.ccccccccccccccccccccf',
    'lccccccccccccccccccccc',
    'ccctttcccccccccctttccc',
    '...tkt..........tkt...',
    '....t............t....',
  ];
  const CAR2 = CAR.slice(0, 7).concat(['...ktk..........ktk...', '....k............k....']);
  const CC = { c: F.car, g: F.navy, h: F.hair, s: F.skin, f: F.cream, l: R[6], t: F.ink, k: F.cream };
  const carCols = k => Object.assign({}, CC, { c: rc(k) });

  const G = e => clamp(e.t / e.total, 0, 1);
  const I = e => 0.15 + 0.85 * G(e);
  // colours stay put for the first third (so the seasons read), then cycle harder and harder
  const cycAt = e => Math.floor(e.t * 0.3 + 9 * e.total * Math.pow(Math.max(0, G(e) - 0.35), 2));
  const chromaAt = e => Math.round(G(e) * 3) + (e.kick > 0.85 && G(e) > 0.3 ? 1 : 0);

  function hillsLayer(c, off, base, a1, f1, a2, f2, col) {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W; x += 4) c.lineTo(x, base + Math.sin((x + off) * f1) * a1 + Math.sin((x + off) * f2 + 1.3) * a2);
    c.lineTo(W, H); c.fill();
  }
  function drawCar(c, x, y, s, t, cols = CC) { sprite(c, Math.floor(t * 8) % 2 ? CAR2 : CAR, cols, x, y, s); }
  function halo(c, x, y, r) { for (let k = r; k >= r * 0.5; k -= 6) glow(c, x, y, k, F.ink, 0.2); }

  // the side-on highway shared by "night drive" and "seasons"
  function road(c, S, t) {
    rect(c, 0, 150, W, 30, F.ink);
    rect(c, 0, 150, W, 2, F.dim);
    const off = S.x % 24;
    for (let x = -off; x < W; x += 24) rect(c, x, 164, 12, 2, F.cream);
  }

  const scenes = [];

  // 1 ── NIGHT DRIVE ──────────────────────────────────────────────────────
  scenes.push({
    caption: 'night drive', dur: 50, cycle: cycAt, chroma: chromaAt,
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), x: 0, stars: makeStars(90, 31, 110) }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e);
      S.x += (70 + i * 50) * e.dt;
      const g = c.createLinearGradient(0, 0, 0, 150);
      g.addColorStop(0, F.ink); g.addColorStop(0.6, F.night); g.addColorStop(1, F.deep);
      c.fillStyle = g; c.fillRect(0, 0, W, 150);
      drawStars(c, S.stars, t, F.cream, p > 0.5 ? rc(t * 2) : F.dim);
      glow(c, 250, 34, 20 + e.kick * 3, F.cream, 0.08 + 0.08 * i); circle(c, 250, 34, 9, F.cream); circle(c, 254, 31, 8, F.night);

      // aurora starts to ripple in, later in the drive
      const au = smooth(clamp((p - 0.35) / 0.65, 0, 1));
      if (au > 0) for (let x = 0; x < W; x += 2) {
        const y0 = 30 + Math.sin(x * 0.02 + t * 0.5) * 12 + Math.sin(x * 0.05 - t) * 5;
        c.globalAlpha = au * 0.35; rect(c, x, y0, 2, 18 + Math.sin(x * 0.1 + t * 2) * 6, rc(x / 20 + t));
      }
      c.globalAlpha = 1;

      hillsLayer(c, S.x * 0.08, 112, 14, 0.012, 6, 0.031, F.deep);
      hillsLayer(c, S.x * 0.25, 130, 9, 0.02, 4, 0.05, F.night);

      // street lights sweeping past
      const gap = 110, off = S.x % gap;
      for (let x = W + 30 - off; x > -40; x -= gap) {
        rect(c, x, 104, 2, 46, F.dim); rect(c, x - 6, 102, 8, 2, F.dim); rect(c, x - 7, 104, 4, 2, R[9]);
        c.globalAlpha = 0.1 + 0.08 * i; c.fillStyle = R[9];
        c.beginPath(); c.moveTo(x - 5, 106); c.lineTo(x - 30, 150); c.lineTo(x + 20, 150); c.fill(); c.globalAlpha = 1;
      }
      road(c, S, t);
      const bob = e.bass > 0.6 ? 1 : 0;
      drawCar(c, 132, 132 - bob, 2, t, p > 0.6 ? carCols(t * 2) : CC);
      glow(c, 178, 141, 6, F.cream, 0.4);   // headlight glow

      waveRows(c, i * 2, 0.05, t * 1.2, 0, 110);
      echo(c, S.fx, 1.004, 0, 0.06 + 0.12 * i);
    },
  });

  // 2 ── REAR VIEW ────────────────────────────────────────────────────────
  scenes.push({
    caption: 'rear view', dur: 45, cycle: cycAt, chroma: chromaAt,
    enter(c, e) {
      Object.assign(e.S, { fx: makeFx(), z: 0, stars: makeStars(70, 6, 80), posts: Array.from({ length: 8 }, (_, k) => ({ z: 1 + k * 1.2, side: k % 2 ? 1 : -1 })) });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), hz = 86;
      const sp = 1.6 + i * 2.2;
      S.z += sp * e.dt;
      const g = c.createLinearGradient(0, 0, 0, hz);
      g.addColorStop(0, F.ink); g.addColorStop(1, p > 0.4 ? rc(t * 0.5) : F.deep);
      c.fillStyle = g; c.fillRect(0, 0, W, hz);
      drawStars(c, S.stars, t, F.cream, F.dim);
      // the moon sits on the vanishing point, rings ripple off it
      glow(c, 160, hz - 4, 26 + e.kick * 4, F.cream, 0.12 + 0.12 * i);
      circle(c, 160, hz - 4, 12, F.cream);
      for (let r = 0; r < 3; r++) {
        const rr = ((t * (10 + i * 20) + r * 30) % 90) + 14;
        c.globalAlpha = (1 - rr / 104) * (0.15 + 0.4 * i); c.strokeStyle = rc(r * 4 + t); c.lineWidth = 1;
        c.beginPath(); c.arc(160, hz - 4, rr, Math.PI, TAU); c.stroke();
      }
      c.globalAlpha = 1;

      // the road rushing at us
      for (let y = hz; y < 150; y++) {
        const d = (y - hz + 1) / 94, z = 1 / d;
        const hw = 4 + d * 240, band = Math.floor(z * 1.5 + S.z) % 2;
        rect(c, 0, y, W, 1, band ? F.night : (p > 0.3 ? rc(z * 0.5 + S.z * 0.5) : F.deep));
        rect(c, 160 - hw, y, hw * 2, 1, band ? F.dim : F.deep);
        const ew = Math.max(1, d * 6);
        rect(c, 160 - hw, y, ew, 1, F.cream); rect(c, 160 + hw - ew, y, ew, 1, F.cream);
        if (Math.floor(z * 0.8 + S.z * 0.8) % 2) rect(c, 160 - d * 4, y, Math.max(1, d * 8), 1, p > 0.5 ? rc(z + t * 3) : R[9]);
      }
      // poles flying past
      for (const q of S.posts) {
        q.z -= sp * 0.35 * e.dt; if (q.z < 0.25) q.z += 8;
        const d = 1 / q.z, y = hz + d * 94;
        if (y > 150) continue;
        const x = 160 + q.side * (4 + d * 240 + d * 40), h = d * 110;
        rect(c, x, y - h, Math.max(1, d * 3), h, F.dim);
        glow(c, x, y - h, 2 + d * 6, R[9], 0.5); rect(c, x - d, y - h - d, Math.max(1, d * 4), Math.max(1, d * 2), F.cream);
      }

      // the cabin: pillars, dashboard, hands on the wheel
      c.fillStyle = F.ink;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(28, 0); c.lineTo(6, 150); c.lineTo(0, 150); c.fill();
      c.beginPath(); c.moveTo(W, 0); c.lineTo(W - 28, 0); c.lineTo(W - 6, 150); c.lineTo(W, 150); c.fill();
      rect(c, 0, 0, W, 4, F.ink);
      rect(c, 0, 146, W, 34, F.ink);
      rect(c, 0, 146, W, 2, F.night);
      c.strokeStyle = F.night; c.lineWidth = 5; c.beginPath(); c.arc(104, 176, 24, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
      const steer = Math.sin(t * 0.6) * 2;
      rect(c, 84 + steer, 156, 6, 5, F.skin); rect(c, 118 + steer, 156, 6, 5, F.skin);
      rect(c, 196, 156, 30, 10, F.night); rect(c, 200, 159, 6, 3, R[12]); rect(c, 210, 159, 12, 3, rc(t * 2));

      // the rear-view mirror: the past, cracked, fading and shrinking
      rect(c, 116, 4, 88, 26, F.night); rect(c, 118, 6, 84, 22, F.deep);
      c.save(); c.beginPath(); c.rect(118, 6, 84, 22); c.clip();
      const past = 1 - smooth(p), gap = 3 + (1 - past) * 6;
      for (let x = 118; x < 202; x += 6) rect(c, x, 18 - hash(x) * 8, 5, 12, F.dim);
      c.globalAlpha = past;
      glow(c, 160, 17, 8, R[6], 0.3);
      sprite(c, HEART_L, { h: F.car, w: F.cream }, 160 - 5 - gap, 13 - (1 - past) * 3, 1);
      sprite(c, HEART_R, { h: F.car, w: F.cream }, 160 + gap - 1, 13 + (1 - past) * 3, 1);
      c.globalAlpha = 1; c.restore();
      rect(c, 158, 0, 4, 4, F.ink);

      waveRows(c, i * 2.5, 0.05, t * 1.6, 0, 146);
      echo(c, S.fx, 1.01, 0, 0.1 + 0.15 * i);
    },
  });

  // 3 ── SEASONS ──────────────────────────────────────────────────────────
  const SEASON = [
    { sky: [R[13], R[9]], tree: F.pink, fall: F.pink, ground: F.leaf },
    { sky: [R[14], R[12]], tree: F.leaf, fall: R[9], ground: F.leaf },
    { sky: [R[4], R[7]], tree: F.rust, fall: F.rust, ground: F.hair },
    { sky: [R[1], R[2]], tree: F.cream, fall: F.cream, ground: F.cream },
  ];
  scenes.push({
    caption: 'seasons', dur: 55, cycle: cycAt, chroma: chromaAt,
    enter(c, e) {
      const r = rng(8);
      Object.assign(e.S, {
        fx: makeFx(), x: 0, yr: 0,
        trees: Array.from({ length: 9 }, (_, k) => ({ x: k * 44 + r() * 20, h: 20 + r() * 16, r: 9 + r() * 6 })),
        bits: Array.from({ length: 120 }, () => ({ x: r() * W, y: r() * H, v: 10 + r() * 20, p: r() * TAU })),
      });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e);
      S.x += (80 + i * 60) * e.dt;
      S.yr += (0.05 + p * 0.25) * e.dt;               // years per second, speeding up
      const sf = (S.yr * 4) % 4, si = Math.floor(sf), se = SEASON[si];
      const g = c.createLinearGradient(0, 0, 0, 150);
      g.addColorStop(0, se.sky[0]); g.addColorStop(1, se.sky[1]);
      c.fillStyle = g; c.fillRect(0, 0, W, 150);
      // the sun arcs once per season
      const sp = sf % 1, sx = 30 + sp * 260, sy = 70 - Math.sin(sp * Math.PI) * 50;
      glow(c, sx, sy, 16, F.cream, 0.3); circle(c, sx, sy, 8, si === 3 ? F.cream : R[9]);

      hillsLayer(c, S.x * 0.1, 116, 12, 0.014, 5, 0.04, si === 3 ? F.dim : F.deep);
      hillsLayer(c, S.x * 0.3, 134, 7, 0.02, 3, 0.06, si === 3 ? F.cream : F.night);

      // trees turning with the seasons
      for (const tr of S.trees) {
        const x = ((tr.x - S.x * 0.6) % 396 + 396) % 396 - 38;
        rect(c, x - 1, 150 - tr.h, 3, tr.h, F.hair);
        if (si !== 3 || sp < 0.2) {
          const rr = tr.r * (si === 2 ? 1 - sp * 0.5 : 1);
          circle(c, x, 150 - tr.h - rr * 0.5, rr, se.tree);
          circle(c, x - rr * 0.4, 150 - tr.h - rr * 0.8, rr * 0.5, F.cream);
          circle(c, x - rr * 0.35, 150 - tr.h - rr * 0.75, rr * 0.45, se.tree);
        } else { rect(c, x - 6, 150 - tr.h, 12, 1, F.hair); rect(c, x - 4, 150 - tr.h - 4, 8, 1, F.hair); }
      }
      // petals / fireflies / leaves / snow
      for (const b of S.bits) {
        b.y += b.v * (1 + i) * e.dt; b.x -= (20 + i * 50) * e.dt;
        if (b.y > 150) b.y = -4; if (b.x < -4) b.x = W + 4;
        const x = b.x + Math.sin(t * 2 + b.p) * 4;
        if (si === 1) { if (Math.sin(t * 3 + b.p) > 0.4) rect(c, x, 40 + (b.y % 100), 1, 1, se.fall); }
        else rect(c, x, b.y, si === 2 ? 2 : 1, si === 3 ? 2 : 1, se.fall);
      }
      road(c, S, t);
      rect(c, 0, 150, W, 2, se.ground);
      drawCar(c, 132, 132 - (e.bass > 0.6 ? 1 : 0), 2, t, p > 0.3 ? carCols(t * 3) : CC);
      glow(c, 178, 141, 6, F.cream, 0.4);

      kaleido(c, S.fx, 6, t * 0.05, clamp((p - 0.6) * 0.6, 0, 0.22), 0);
      waveRows(c, 1 + i * 3, 0.05, t * 2, 0, 150);
      echo(c, S.fx, 1.008, 0, 0.14 + 0.15 * i);
    },
  });

  // 4 ── SEA CHANGE ───────────────────────────────────────────────────────
  scenes.push({
    caption: 'sea change', dur: 55, cycle: cycAt, chroma: chromaAt,
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), P: makeHalf(), stars: makeStars(80, 17, 88), wakes: [], lastBeat: -1 }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), k = e.kick;
      // the sky (top half), which the sea will reflect
      drawPlasma(S.P, t * 0.5, mixRamp(DUSK, WHEEL, 0.3 + 0.45 * p), { folds: 2, spin: 0.02, twist: 0.002, zoom: 0.6, shift: 0.02 });
      c.drawImage(S.P.sc, 0, 0, 160, 45, 0, 0, W, 90);
      drawStars(c, S.stars, t, F.cream, rc(t));
      // aurora curtains
      for (let x = 0; x < W; x += 2) {
        const y0 = 14 + Math.sin(x * 0.02 + t * 0.6) * 10 + Math.sin(x * 0.05 - t) * 4;
        c.globalAlpha = 0.25 + 0.3 * i; rect(c, x, y0, 2, 20 + Math.sin(x * 0.1 + t * 2) * 8, rc(x / 24 + t * 0.8));
      }
      c.globalAlpha = 1;
      // the big moon on the horizon
      glow(c, 236, 66, 30 + k * 6, F.cream, 0.15 + 0.15 * i);
      circle(c, 236, 66, 16, F.cream);
      for (let r = 20; r < 60; r += 10) { c.globalAlpha = 0.2 * i; c.strokeStyle = rc(r / 10 + t * 2); c.beginPath(); c.arc(236, 66, r + (t * 8) % 10, 0, TAU); c.stroke(); }
      c.globalAlpha = 1;

      // the car, driving on the water (and, later, lifting off it)
      const lift = smooth(clamp((p - 0.7) / 0.3, 0, 1)) * 24;
      const cx = 100 + Math.sin(t * 0.3) * 20;
      halo(c, cx + 22, 80 - lift, 30);
      drawCar(c, cx, 72 - lift, 2, t, p > 0.2 ? carCols(t * 3) : CC);
      glow(c, cx + 46, 81 - lift, 6 + k * 3, F.cream, 0.5);

      // the sea: a mirror of everything above it
      mirror(c, 1, 'v');
      c.save(); c.globalCompositeOperation = 'color'; c.globalAlpha = 0.15 + 0.4 * p;
      rect(c, 0, 90, W, 90, rc(t * 1.5 + 8)); c.restore();
      c.globalAlpha = 0.25; rect(c, 0, 90, W, 90, F.ink); c.globalAlpha = 1;
      rect(c, 0, 90, W, 1, F.cream);
      // wakes behind the car, on the beat
      if (Math.floor(e.beat) !== S.lastBeat) { S.lastBeat = Math.floor(e.beat); S.wakes.push({ x: cx + 10, r: 2 }); }
      S.wakes = S.wakes.filter(w => w.r < 120);
      for (const w of S.wakes) {
        w.r += (30 + i * 30) * e.dt; w.x -= 20 * e.dt;
        c.globalAlpha = (1 - w.r / 120) * 0.7; c.strokeStyle = F.cream; c.lineWidth = 1;
        c.beginPath(); c.ellipse(w.x, 92, w.r * 1.5, w.r * 0.2, 0, 0, TAU); c.stroke();
      }
      c.globalAlpha = 1;
      waveRows(c, 1 + i * 4 + e.bass * 2, 0.12, t * 3, 92, H);
      kaleido(c, S.fx, 6, t * 0.06, 0.22 + 0.1 * p, 0);
      echo(c, S.fx, 1.01, 0, 0.15 + 0.15 * i);
    },
  });

  // 5 ── NEW SKIN ─────────────────────────────────────────────────────────
  scenes.push({
    caption: 'new skin', dur: 66, cycle: cycAt,
    chroma: e => Math.max(2, chromaAt(e)),
    shake: e => (e.kick > 0.75 && e.p > 0.3 ? 1 + Math.round(e.p * 2) : 0),
    enter(c, e) {
      const [bc, bx] = PX.mk(24, 12);
      Object.assign(e.S, { fx: makeFx(), P: makeHalf(), buf: { c: bc, x: bx }, streaks: [] });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, k = e.kick;
      drawPlasma(S.P, t * (0.6 + p), mixRamp(DUSK, WHEEL, 0.75 + 0.25 * p), { folds: 6, spin: 0.15 + p * 0.4, twist: 0.012 + p * 0.01, zoom: 1.3 - p * 0.5, shift: 0.04 + p * 0.04, pull: k * 2 });
      c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);

      // light streaks (traffic, everywhere) rushing out of the centre
      const want = 10 + Math.floor(p * 50);
      while (S.streaks.length < want) S.streaks.push({ a: Math.random() * TAU, r: Math.random() * 40, v: 80 + Math.random() * 200, red: Math.random() < 0.5, c: Math.random() * N });
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const s of S.streaks) {
        s.r += s.v * (1 + p * 2) * e.dt;
        if (s.r > 360) { s.r = 0; s.a = Math.random() * TAU; }
        const len = 10 + s.r * 0.3, ca = Math.cos(s.a) * 1.3, sa = Math.sin(s.a);
        c.globalAlpha = 0.5; c.strokeStyle = p > 0.4 ? rc(s.c + t * 4) : (s.red ? R[6] : F.cream); c.lineWidth = 1 + s.r / 120;
        c.beginPath(); c.moveTo(160 + ca * s.r, 90 + sa * s.r); c.lineTo(160 + ca * (s.r + len), 90 + sa * (s.r + len)); c.stroke();
      }
      c.restore();

      // the road, a ribbon spiralling into the sky
      const turns = 2.2, spin = t * (0.3 + p * 0.8);
      const at = s => {
        const ang = s * TAU * turns + spin, rr = 118 * Math.pow(1 - s, 1.2) + 2;
        return [160 + Math.cos(ang) * rr * 1.2, 90 + Math.sin(ang) * rr * 0.62 + (1 - s) * 18];
      };
      for (let j = 160; j >= 0; j--) {
        const s = j / 160, [x, y] = at(s), w = 3 + (1 - s) * 26;
        rect(c, x - w / 2 - 1, y - w / 4 - 1, w + 2, Math.max(1, w / 2) + 2, F.ink);   // outline, so it reads on the bright sky
        rect(c, x - w / 2, y - w / 4, w, Math.max(1, w / 2), rc(s * 30 - t * 5));
        if (j % 4 === 0) rect(c, x - 1, y - 1, 2, 1, F.cream);
      }
      kaleido(c, S.fx, 6 + 2 * Math.floor(p * 3.99), t * (0.1 + p * 0.3), 0.32 + 0.3 * p, t * 0.1);
      waveRows(c, 2 + p * 7 + e.bass * 3, 0.05, t * 3.5);
      echo(c, S.fx, 1.025 + p * 0.04, 0.01 + p * 0.03, 0.25 + 0.25 * p);

      // the car, riding the near end of the ribbon
      const s0 = 0.12, [ax, ay] = at(s0), [bx, by] = at(s0 + 0.01);
      halo(c, ax, ay - 8, 34);
      kit.rotSprite(c, S.buf, Math.floor(t * 8) % 2 ? CAR2 : CAR, carCols(t * 4), ax, ay - 8, 2 + p, Math.atan2(by - ay, bx - ax) + Math.PI);
      if (!e.calm && e.bp < 0.06 && p > 0.4) { c.globalAlpha = 0.1 + p * 0.2; rect(c, 0, 0, W, H, F.cream); c.globalAlpha = 1; }
      const bloom = smooth(clamp((e.lt - (e.dur - 5)) / 3, 0, 1));
      if (bloom > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 160, 90, 20 + bloom * 240, F.cream, bloom); c.restore(); }
    },
  });

  VibeReels.register({
    slug: 'yes-im-changing',
    title: "Yes I'm Changing",
    artist: 'Tame Impala',
    album: 'Currents (2015)',
    spotify: 'https://open.spotify.com/track/0xtIp0lgccN85GfGOekS5L',
    bpm: 84,   // approximate; press T to tap the real tempo in
    trip: 3,
    cover: 130,
    accent: '#ff7aa0',
    blurb: 'A long night drive out of an old life. The past shrinks in the mirror, seasons flip past, the road runs into a mirror sea, and then lifts off as a rainbow spiral into the sky.',
    dither: 28,
    groove: [1, 0, 0, .3, 0, 0, .8, 0, .9, 0, .3, 0, 0, .4, .6, 0],
    palette: Object.values(F).concat(R),
    cycleFrom: Object.keys(F).length,
    scenes,
  });
})();
