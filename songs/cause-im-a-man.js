/* 'Cause I'm A Man: Tame Impala (Currents, 2015) · trip level 3
 *
 * Slow, sultry, sheepish. A late-night apology: he turns up in the rain with
 * flowers, they slow-dance under a mirror ball, he gets lost in a hall of his
 * own reflections, a single rose grows into a giant bloom, and the mirror ball
 * becomes a planet scattering light across space. No lyrics on screen.
 * (An original concept; nothing here is from the song's official video.)
 *
 * Intensity rises the whole way (G = t / total):
 *   late          rain, a flickering pink neon sign, him at the door with flowers
 *   slow dance    a lounge; mirror-ball light spots multiply and start to colour
 *   reflections   a hall of mirrors, his reflections tunnelling away and turning
 *   the rose      a rose grows and blooms ring after ring until it fills the sky
 *   falsetto      a planet-sized mirror ball in space; the two of them floating
 *
 * Scene lengths add up to the track's 4:02. Boundaries are approximate.
 */
(() => {
  const { PX, kit } = VibeReels;
  const { W, H, rect, circle, sprite, clamp, smooth, hash, rng, ramp } = PX;
  const { TAU, STAND, makeStars, drawStars, glow, makeHalf, drawPlasma, mirror, makeFx, waveRows, kaleido, echo } = kit;

  const F = {
    ink: '#07040a', night: '#140a1c', deep: '#26112e', plum: '#3d1a44', cream: '#fff2e6',
    skin: '#ffb08a', hair: '#7a3b2e', jacket: '#5ee6d0', navy: '#1f4f8a',
    hair2: '#2b1a14', dress: '#f28fb8', rose: '#e0284a', stem: '#3f9b5a',
  };
  // sultry neon wheel (cycles)
  const R = ['#ff2e88', '#ff5aa8', '#ff7f9a', '#ff9f70', '#ffc46a', '#ffe6a0', '#e0a8ff', '#b07cff',
    '#7c5cff', '#4f4fd8', '#3f7ae8', '#3fb5e8', '#4fe0d0', '#c04fd8'];
  const N = R.length;
  const rc = i => R[((Math.floor(i) % N) + N) % N];
  // a cool wheel with no oranges, so dark plasma never turns muddy brown
  const COOL = ramp([R[0], R[13], R[7], R[8], R[9], R[10], R[11], R[12], R[6], R[1], R[0]]);
  const DUSK = ramp([F.night, F.deep, F.plum, F.deep, F.night, F.plum, F.deep, F.night]);
  const mixRamp = (A, B, f) => A.map((v, i) => v + (B[i] - v) * f);
  const FIG = { h: F.hair, s: F.skin, j: F.jacket, p: F.navy, b: F.cream };
  const PC = { h: F.hair2, s: F.skin, d: F.dress, b: F.cream };
  const GLOW = k => ({ h: rc(k), s: rc(k + 3), j: rc(k + 6), p: rc(k + 9), d: rc(k + 6), b: F.cream });
  const HER = [
    '..hhhh..', '.hhhhhh.', 'hhhsshhh', 'hhhsssh.', 'hhhsss..', 'hh.ss...', 'h.dddd..', '.dddddd.',
    '.dddddd.', '.sddddds', '..dddd..', '.dddddd.', 'dddddddd', '..s..s..', '..b..b..',
  ];
  const BOUQ = ['r.r.r', 'rrrrr', '.rgr.', '..g..', '..g..'];
  const BQ = { r: F.rose, g: F.stem };

  const G = e => clamp(e.t / e.total, 0, 1);
  const I = e => 0.15 + 0.85 * G(e);
  const cycAt = e => Math.floor(e.t * 0.4 + 10 * e.total * Math.pow(Math.max(0, G(e) - 0.3), 2));
  const chromaAt = e => Math.round(G(e) * 3) + (e.kick > 0.85 && G(e) > 0.35 ? 1 : 0);
  function halo(c, x, y, r) { for (let k = r; k >= r * 0.5; k -= 6) glow(c, x, y, k, F.ink, 0.2); }

  // the two of them, close, swaying
  function couple(c, x, y, s, e, him = FIG, her = PC) {
    const sway = Math.round(Math.sin(e.beat * Math.PI / 2) * s);
    sprite(c, STAND, him, x + sway, y, s);
    sprite(c, HER, her, x + 6 * s + sway, y, s, true);
    rect(c, x + 6 * s + sway, y + 9 * s, 2 * s, s, F.skin);
  }
  function ball(c, x, y, r, t, bright) {
    circle(c, x, y, r + 1, F.ink);
    const n = Math.max(4, Math.round(r / 3));
    for (let j = 0; j < n; j++) {
      const lat = (j + 0.5) / n * Math.PI - Math.PI / 2, ry = Math.sin(lat) * r, rw = Math.cos(lat) * r;
      const m = Math.max(2, Math.round(rw / 2.5));
      for (let k = 0; k < m; k++) {
        const lon = (k / m) * Math.PI + (t * 0.6) % (Math.PI / m * 2);
        const fx = x - Math.cos(lon) * rw, sz = Math.max(1, r / n);
        const lit = hash(j, k + Math.floor(t * 0.6 * m / Math.PI), 7) < 0.35 + bright * 0.3;
        rect(c, Math.round(fx - sz / 2), Math.round(y + ry - sz / 2), Math.ceil(sz) + 1, Math.ceil(sz) + 1, lit ? (hash(j, k) < 0.5 ? F.cream : rc(j + k + t * 2)) : ((j + k) % 2 ? R[8] : R[9]));
      }
    }
    glow(c, x - r * 0.35, y - r * 0.4, r * 0.25, F.cream, 0.5);
  }

  const scenes = [];

  // 1 ── LATE ─────────────────────────────────────────────────────────────
  scenes.push({
    caption: 'late', dur: 45, cycle: cycAt, chroma: chromaAt,
    enter(c, e) {
      const r = rng(15);
      Object.assign(e.S, { fx: makeFx(), rain: Array.from({ length: 160 }, () => ({ x: r() * W, y: r() * H, v: 150 + r() * 80 })), stars: makeStars(30, 3, 40) });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), k = e.kick;
      rect(c, 0, 0, W, H, F.night);
      drawStars(c, S.stars, t, F.cream, F.plum);
      // the motel wall, a lit door, the neon sign
      rect(c, 40, 30, 280, 120, F.deep);
      for (let y = 36; y < 150; y += 8) rect(c, 40, y, 280, 1, F.night);
      const on = hash(Math.floor(t * 5)) < 0.85 ? 1 : 0.25;
      glow(c, 220, 52, 40, R[0], 0.25 * on + 0.1 * i);
      rect(c, 168, 40, 104, 22, F.ink);
      c.globalAlpha = on;
      for (let x = 174; x < 266; x += 8) { rect(c, x, 46, 5, 10, R[0]); }
      rect(c, 174, 58, 92, 1, R[1]);
      c.globalAlpha = 1;
      // the door, warm light spilling under it
      rect(c, 110, 78, 34, 72, F.plum); rect(c, 112, 80, 30, 68, F.night); rect(c, 136, 112, 3, 3, R[4]);
      glow(c, 127, 150, 20, R[4], 0.25 + 0.1 * k); rect(c, 112, 148, 30, 2, R[4]);
      rect(c, 0, 150, W, 30, F.ink);
      // puddle reflection of the neon
      for (let y = 152; y < H; y += 2) { c.globalAlpha = 0.35 * (1 - (y - 152) / 28) * on; rect(c, 176 + Math.sin(y * 0.5 + t * 3) * 3, y, 88, 1, R[0]); }
      c.globalAlpha = 1;
      // him, flowers behind his back... then held out
      const offer = smooth(clamp((p - 0.4) / 0.3, 0, 1));
      sprite(c, STAND, FIG, 74, 120, 2);
      sprite(c, BOUQ, BQ, 86 + offer * 8, 128 - offer * 6, 2);
      // rain
      for (const d of S.rain) {
        d.y += d.v * e.dt; d.x -= 30 * e.dt; if (d.y > H) { d.y = -4; d.x = Math.random() * (W + 40); }
        rect(c, d.x, d.y, 1, 4, p > 0.5 && hash(d.x | 0) < 0.3 ? rc(t + d.x / 30) : F.plum);
      }
      waveRows(c, i * 2, 0.05, t * 1.2);
      echo(c, S.fx, 1.004, 0, 0.06 + 0.12 * i);
    },
  });

  // 2 ── SLOW DANCE ───────────────────────────────────────────────────────
  scenes.push({
    caption: 'slow dance', dur: 50, cycle: cycAt, chroma: chromaAt,
    enter(c, e) { Object.assign(e.S, { fx: makeFx() }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), k = e.kick;
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, F.ink); g.addColorStop(1, F.plum);
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      // curtains, a little stage, a checkered floor
      for (let x = 0; x < W; x += 8) rect(c, x, 0, 4, 120, F.deep);
      for (let y = 120; y < H; y += 6) for (let x = (y / 6 % 2) * 6; x < W; x += 12) rect(c, x, y, 6, 6, F.deep);
      // spotlight on the couple
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.12 + 0.08 * i; c.fillStyle = R[5];
      c.beginPath(); c.moveTo(150, 0); c.lineTo(110, 170); c.lineTo(210, 170); c.lineTo(170, 0); c.fill(); c.restore();
      // the mirror ball and its light spots, multiplying and colouring
      rect(c, 159, 0, 2, 14, F.plum);
      ball(c, 160, 26, 12, t, i);
      const spots = 30 + Math.floor(i * 90);
      for (let j = 0; j < spots; j++) {
        const a = hash(j) * TAU + t * (0.25 + i * 0.25), el = hash(j, 2);
        const x = ((Math.cos(a) * 0.5 + 0.5) * W * 1.4 + t * 20 * (1 + i)) % W, y = 10 + el * 165;
        c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4 + j);
        rect(c, x, y, 2, 2, p > 0.3 ? rc(j + t * 2) : F.cream);
      }
      c.globalAlpha = 1;
      halo(c, 160, 136, 40);
      couple(c, 139, 104, 3, e);
      sprite(c, kit.HEART, { h: F.rose, w: F.cream }, 151, 84 - Math.round(k * 2), 2);
      waveRows(c, 1 + i * 2.5, 0.05, t * 1.6);
      echo(c, S.fx, 1.006, 0, 0.12 + 0.15 * i);
    },
  });

  // 3 ── REFLECTIONS ──────────────────────────────────────────────────────
  scenes.push({
    caption: 'reflections', dur: 45, cycle: cycAt, chroma: chromaAt,
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), z: 0 }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), k = e.kick;
      S.z += (0.15 + p * 0.5) * e.dt;
      rect(c, 0, 0, W, H, F.ink);
      // mirrors inside mirrors, each holding a reflection of him
      const z = S.z % 1, base = Math.floor(S.z);
      for (let j = 0; j <= 9; j++) {   // biggest first, so the smaller mirrors sit inside it
        const s = Math.pow(0.72, j - z);
        if (s > 1.6) continue;
        const w = W * s, h = H * s, rot = (j - z) * p * 0.12 * Math.sin(t * 0.3);
        c.save(); c.translate(160, 92); c.rotate(rot);
        rect(c, -w / 2, -h / 2, w, h, rc(j - base + t * 0.5));
        rect(c, -w / 2 + 3 * s, -h / 2 + 3 * s, w - 6 * s, h - 6 * s, (j - base) % 2 ? F.deep : F.night);
        const fs = Math.max(1, Math.round(3 * s));
        sprite(c, STAND, (j - base) % 3 === 0 ? FIG : GLOW(j - base + t), -4 * fs + (((j - base) % 2) ? 30 * s : -30 * s), -8 * fs, fs, (j - base) % 2 === 1);
        c.restore();
      }
      waveRows(c, 1 + i * 3 + e.bass * 2, 0.06, t * 2);
      kaleido(c, S.fx, 4, t * 0.05, clamp((p - 0.5) * 0.6, 0, 0.25), 0);
      echo(c, S.fx, 1.01, 0.003, 0.15 + 0.2 * i);
      // the real him, in front
      halo(c, 160, 150, 30);
      sprite(c, STAND, FIG, 152, 130, 2);
      glow(c, 160, 128, 10 + k * 4, R[0], 0.2);
    },
  });

  // 4 ── THE ROSE ─────────────────────────────────────────────────────────
  scenes.push({
    caption: 'the rose', dur: 50, cycle: cycAt, chroma: chromaAt,
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), P: makeHalf(), stars: makeStars(80, 12, 180) }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), k = e.kick, lt = e.lt;
      drawPlasma(S.P, t * 0.5, mixRamp(DUSK, COOL, 0.15 + 0.6 * p), { folds: 5, spin: 0.08 + p * 0.2, twist: 0.01, zoom: 1.4, shift: 0.03 });
      c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);
      drawStars(c, S.stars, t, F.cream, F.plum);
      const grow = smooth(clamp(lt / 8, 0, 1)), bloom = smooth(clamp((lt - 6) / (e.dur - 10), 0, 1));
      const cx = 160, cy = 150 - grow * 70 - bloom * 10;
      // the stem
      c.strokeStyle = F.stem; c.lineWidth = 3; c.beginPath(); c.moveTo(160, 182);
      for (let y = 182; y >= cy; y -= 4) c.lineTo(160 + Math.sin(y * 0.06 + t) * 4, y);
      c.stroke();
      rect(c, 150, 140, 10, 4, F.stem); rect(c, 162, 120, 10, 4, F.stem);
      // the bloom: rings of petals opening, wider and wider
      const rings = 2 + Math.floor(bloom * 7), Rmax = 8 + bloom * 120;
      glow(c, cx, cy, Rmax * 0.8 + k * 8, R[0], 0.15 + 0.2 * bloom);
      for (let rI = rings; rI >= 0; rI--) {
        const rr = Rmax * (rI + 1) / (rings + 1), n = 5 + rI, sp = (rI % 2 ? 1 : -1) * t * (0.1 + p * 0.4);
        const col = rI === 0 ? F.rose : rc(rI * 2 + (p > 0.4 ? t * 2 : 0));
        for (let j = 0; j < n; j++) {
          const a = sp + j * TAU / n + rI * 0.3;
          c.fillStyle = (rI + j) % 2 ? col : F.rose;
          c.beginPath(); c.ellipse(cx + Math.cos(a) * rr * 0.55, cy + Math.sin(a) * rr * 0.45, rr * 0.5, rr * 0.28, a, 0, TAU); c.fill();
        }
      }
      circle(c, cx, cy, 3 + bloom * 6, F.cream);
      kaleido(c, S.fx, 6, t * 0.08, clamp((p - 0.45) * 0.8, 0, 0.35), t * 0.05);
      waveRows(c, 1 + i * 3, 0.05, t * 2);
      echo(c, S.fx, 1.012, 0.004, 0.15 + 0.2 * i);
      // him, small, looking up at it
      halo(c, 60, 160, 24);
      sprite(c, STAND, FIG, 52, 146, 2);
    },
  });

  // 5 ── FALSETTO ─────────────────────────────────────────────────────────
  scenes.push({
    caption: 'falsetto', dur: 52, cycle: cycAt,
    chroma: e => Math.max(2, chromaAt(e)),
    shake: e => (e.kick > 0.85 && e.p > 0.4 ? 1 + Math.round(e.p) : 0),
    enter(c, e) {
      const r = rng(31);
      Object.assign(e.S, { fx: makeFx(), P: makeHalf(), stars: makeStars(120, 21, 180), petals: Array.from({ length: 70 }, () => ({ a: r() * TAU, r: 30 + r() * 160, v: 0.2 + r() * 0.5, c: r() * N })) });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, k = e.kick;
      drawPlasma(S.P, t * (0.6 + p), mixRamp(DUSK, COOL, 0.6 + 0.4 * p), { folds: 8, spin: 0.2 + p * 0.4, twist: 0.014 + p * 0.01, zoom: 1.2 - p * 0.4, shift: 0.04 + p * 0.04, pull: k * 2 });
      c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);
      c.globalAlpha = 0.35 * (1 - p); rect(c, 0, 0, W, H, F.ink); c.globalAlpha = 1;
      drawStars(c, S.stars, t * 2, F.cream, rc(t));
      // beams scattering off the giant ball
      c.save(); c.globalCompositeOperation = 'lighter';
      const nb = 16 + Math.floor(p * 24);
      for (let j = 0; j < nb; j++) {
        const a = t * (0.2 + p * 0.3) + j * TAU / nb + Math.sin(t + j) * 0.1;
        c.globalAlpha = 0.1 + k * 0.1; c.fillStyle = rc(j * 3 + t * 3);
        c.beginPath(); c.moveTo(160, 70); c.lineTo(160 + Math.cos(a - 0.03) * 340, 70 + Math.sin(a - 0.03) * 340); c.lineTo(160 + Math.cos(a + 0.03) * 340, 70 + Math.sin(a + 0.03) * 340); c.fill();
      }
      c.restore();
      ball(c, 160, 70, 40 + p * 16 + k * 3, t * (1 + p), 0.5 + p * 0.5);
      // petals swirling round it
      for (const q of S.petals) {
        q.a += q.v * (1 + p * 2) * e.dt;
        const x = 160 + Math.cos(q.a) * q.r * 1.4, y = 70 + Math.sin(q.a) * q.r * 0.6;
        c.fillStyle = (q.c | 0) % 3 ? F.rose : rc(q.c + t * 2);
        c.beginPath(); c.ellipse(x, y, 3, 1.6, q.a * 2, 0, TAU); c.fill();
      }
      kaleido(c, S.fx, 6 + 2 * Math.floor(p * 2.99), t * (0.12 + p * 0.3), 0.2 + 0.4 * p, t * 0.1);
      waveRows(c, 2 + p * 6 + e.bass * 2, 0.05, t * 3);
      echo(c, S.fx, 1.02 + p * 0.04, 0.008 + p * 0.02, 0.2 + 0.25 * p);
      // the two of them, floating, still slow-dancing
      const fl = Math.sin(t * 0.8) * 4;
      halo(c, 160, 146 + fl, 40);
      couple(c, 139, 112 + fl, 3, e, p > 0.5 ? GLOW(t * 3) : FIG, p > 0.5 ? GLOW(t * 3 + 7) : PC);
      if (!e.calm && e.bp < 0.06 && p > 0.45) { c.globalAlpha = 0.1 + p * 0.15; rect(c, 0, 0, W, H, F.cream); c.globalAlpha = 1; }
      const bloomA = smooth(clamp((e.lt - (e.dur - 5)) / 3, 0, 1));
      if (bloomA > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 160, 80, 20 + bloomA * 240, F.cream, bloomA); c.restore(); }
    },
  });

  VibeReels.register({
    slug: 'cause-im-a-man',
    title: "'Cause I'm A Man",
    artist: 'Tame Impala',
    album: 'Currents (2015)',
    spotify: 'https://open.spotify.com/track/2O99aywAVBhaPrsiJ6zbSS',
    bpm: 88,   // approximate; press T to tap the real tempo in
    trip: 3,
    cover: 175,
    accent: '#ff2e88',
    blurb: 'A late-night apology. Flowers in the rain under a pink neon sign, a slow dance under a mirror ball, a hall of reflections, a rose that blooms until it fills the sky.',
    dither: 28,
    groove: [1, 0, 0, .2, .6, 0, .3, 0, .9, 0, .2, .3, .6, 0, .4, 0],
    palette: Object.values(F).concat(R),
    cycleFrom: Object.keys(F).length,
    scenes,
  });
})();
