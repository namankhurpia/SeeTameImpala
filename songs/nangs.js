/* Nangs: Tame Impala (Currents, 2015) · trip level 3
 *
 * Woozy, weightless, warbling. A late night in a small room that slowly starts
 * to breathe: bubbles fizz up off the floor, the walker drifts up out of it,
 * and one giant bubble swells around him until it pops into a tunnel of them.
 * No lyrics on screen.
 *
 * Intensity rises the whole way (G = t / total): the "breathing" lens, the
 * colour cycling and the echo all only ever grow.
 *   fizz    a dark room, a lava lamp, the first bubbles; the walls begin to sway
 *   float   he rises through a slow plasma sky, turning lazily; rings on the bar
 *   pop     a giant bubble swells around him, pops, and the world becomes a
 *           bubble tunnel with him dancing in the middle
 *
 * Scene lengths add up to the track's 1:48. Boundaries are approximate.
 */
(() => {
  const { PX, kit } = VibeReels;
  const { W, H, rect, circle, sprite, clamp, smooth, hash, rng, ramp } = PX;
  const { TAU, SIT, STAND, DANCE_UP, DANCE_SIDE, makeStars, drawStars, glow,
    spriteBuf, rotSprite, makeHalf, drawPlasma, makeFx, waveRows, kaleido, echo } = kit;

  const F = {
    ink: '#07040f', night: '#120a24', deep: '#231545', dim: '#3a2a66',
    cream: '#fff4e8', skin: '#ffb08a', hair: '#7a3b2e', jacket: '#5ee6d0', navy: '#1f4f8a',
  };
  // pastel candy wheel (cycles)
  const R = ['#3b2a8f', '#5b3bc4', '#8a4fe0', '#c06ae6', '#f08ad0', '#ff9fae', '#ffb98a',
    '#ffd88a', '#f2f29a', '#b8f0a8', '#8ae8c8', '#7ad8f0', '#7ab0ff', '#6a7af0'];
  const N = R.length;
  const rc = i => R[((Math.floor(i) % N) + N) % N];
  const WHEEL = ramp(R.concat([R[0]]));
  const DUSK = ramp([F.night, F.deep, F.dim, F.deep, F.night, F.dim, F.deep, F.night]);
  // fade psychedelia in through the colour ramp itself (alpha-fading plasma over dark goes muddy)
  const mixRamp = (A, B, f) => A.map((v, i) => v + (B[i] - v) * f);
  const FIG = { h: F.hair, s: F.skin, j: F.jacket, p: F.navy, b: F.cream };
  const GLOW = k => ({ h: rc(k), s: rc(k + 3), j: rc(k + 6), p: rc(k + 9), b: F.cream });

  const G = e => clamp(e.t / e.total, 0, 1);
  const I = e => 0.2 + 0.8 * G(e);
  const cycAt = e => Math.floor(e.t * 0.8 + 10 * e.t * e.t / (2 * e.total));
  const chromaAt = e => Math.round(G(e) * 3) + (e.kick > 0.8 && G(e) > 0.3 ? 1 : 0);

  // the room "breathes": every pair of rows stretches / squeezes on a slow sine
  function breathe(c, fx, amt, t) {
    if (amt < 0.004) return;
    fx.tx.clearRect(0, 0, W, H); fx.tx.drawImage(c.canvas, 0, 0);
    for (let y = 0; y < H; y += 2) {
      const s = 1 + amt * Math.sin(y * 0.03 + t) + amt * 0.5 * Math.sin(y * 0.071 - t * 1.7);
      const w = W * s;
      c.drawImage(fx.tc, 0, y, W, 2, (W - w) / 2, y, w, 2);
    }
  }
  function bubble(c, x, y, r, col, a = 1) {
    if (r < 1.5) { c.globalAlpha = a; rect(c, x, y, 1, 1, col); c.globalAlpha = 1; return; }
    c.globalAlpha = 0.18 * a; circle(c, x, y, r, col);
    c.globalAlpha = 0.9 * a; c.strokeStyle = col; c.lineWidth = 1;
    c.beginPath(); c.arc(Math.round(x), Math.round(y), r, 0, TAU); c.stroke();
    c.globalAlpha = a; const hs = Math.max(1, r * 0.22);
    rect(c, x - r * 0.5, y - r * 0.55, hs, hs, F.cream);
    c.globalAlpha = 1;
  }
  function halo(c, x, y, r) { for (let k = r; k >= r * 0.5; k -= 6) glow(c, x, y, k, F.ink, 0.2); }

  const scenes = [];

  // 1 ── FIZZ ─────────────────────────────────────────────────────────────
  scenes.push({
    caption: 'fizz', dur: 30, cycle: cycAt, chroma: chromaAt,
    enter(c, e) {
      const r = rng(21);
      Object.assign(e.S, {
        fx: makeFx(), stars: makeStars(26, 4, 40),
        bub: Array.from({ length: 70 }, (_, i) => ({ x: 60 + r() * 200, y: 140 + r() * 60, r: 1 + r() * 3, v: 6 + r() * 14, p: r() * TAU, c: r() * N, i })),
        blobs: Array.from({ length: 5 }, () => ({ y: r() * 36, v: 2 + r() * 4, r: 2 + r() * 3, p: r() * TAU })),
      });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e);
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, F.ink); g.addColorStop(0.6, F.night); g.addColorStop(1, F.deep);
      c.fillStyle = g; c.fillRect(0, 0, W, H);

      // wavy wallpaper stripes, swaying more as it goes
      const amp = 1 + i * 4;
      for (let k = 0; k < 20; k++) {
        c.globalAlpha = 0.1 + 0.12 * i; c.fillStyle = rc(k * 2 + t * 0.4);
        for (let y = 0; y < 138; y += 2) c.fillRect(Math.round(k * 16 + 8 + Math.sin(y * 0.05 + t * 0.8 + k) * amp), y, 2, 2);
      }
      c.globalAlpha = 1;

      // the window: moon + a few stars
      rect(c, 34, 26, 58, 44, F.dim); rect(c, 36, 28, 54, 40, F.ink);
      c.save(); c.beginPath(); c.rect(36, 28, 54, 40); c.clip();
      drawStars(c, S.stars.map(s => ({ ...s, x: 36 + s.x % 54, y: 28 + s.y })), t, F.cream, R[11]);
      glow(c, 74, 42, 9, R[7], 0.25); circle(c, 74, 42, 5, F.cream);
      c.restore();
      rect(c, 62, 28, 2, 40, F.dim); rect(c, 36, 47, 54, 2, F.dim);

      // the lava lamp
      const lx = 252;
      glow(c, lx + 7, 108, 22 + e.kick * 4, rc(4 + t * 0.3), 0.18 + 0.1 * i);
      rect(c, lx + 2, 136, 10, 6, F.dim); rect(c, lx + 3, 92, 8, 4, F.dim);
      c.globalAlpha = 0.5; rect(c, lx + 1, 96, 12, 40, rc(1 + t * 0.2)); c.globalAlpha = 1;
      for (const b of S.blobs) {
        b.y = (b.y + b.v * e.dt * (1 + i)) % 36;
        circle(c, lx + 7 + Math.sin(t * 0.7 + b.p) * 2, 134 - b.y, b.r, rc(5 + t * 0.3));
      }

      // floor + rug
      rect(c, 0, 140, W, 40, F.night);
      c.globalAlpha = 0.6; c.fillStyle = rc(3 + t * 0.2);
      c.beginPath(); c.ellipse(160, 148, 70, 8, 0, 0, TAU); c.fill(); c.globalAlpha = 1;

      // the walker, sitting, swaying gently
      halo(c, 160, 122, 30);
      sprite(c, SIT, FIG, 148 + Math.round(Math.sin(t * 0.9) * 1.5), 104, 3);

      // bubbles fizzing up, more and more of them
      const live = 14 + Math.floor(56 * smooth(p));
      for (const b of S.bub) {
        if (b.i >= live) continue;
        b.y -= b.v * (1 + i) * e.dt;
        if (b.y < -8) { b.y = 146 + Math.random() * 10; b.x = 60 + Math.random() * 200; }
        bubble(c, b.x + Math.sin(t * 1.3 + b.p) * 3, b.y, b.r * (0.8 + i * 0.5), rc(b.c + t * 0.5));
      }

      breathe(c, S.fx, 0.006 + i * 0.03, t * 1.2);
      echo(c, S.fx, 1.006, 0, 0.05 + i * 0.12);
    },
  });

  // 2 ── FLOAT ────────────────────────────────────────────────────────────
  scenes.push({
    caption: 'float', dur: 38, cycle: cycAt, chroma: chromaAt,
    enter(c, e) {
      const r = rng(5);
      Object.assign(e.S, {
        P: makeHalf(), fx: makeFx(), buf: spriteBuf(), rings: [], lastBar: -1,
        small: Array.from({ length: 90 }, () => ({ x: r() * W, y: r() * H, r: 1 + r() * 2.5, v: 0.6 + r(), c: r() * N, p: r() * TAU })),
        big: Array.from({ length: 12 }, () => ({ x: r() * W, y: r() * H, r: 10 + r() * 18, v: 0.3 + r() * 0.4, c: r() * N, p: r() * TAU })),
      });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e);
      rect(c, 0, 0, W, H, F.ink);
      drawPlasma(S.P, t * 0.5, mixRamp(DUSK, WHEEL, 0.08 + 0.6 * p), { folds: 3, spin: 0.05, twist: 0.004 + p * 0.006, zoom: 1.8 - p * 0.4, shift: 0.02 });
      c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);

      // the world sinks past as he rises
      const rise = 24 + i * 40;
      for (const b of S.small) {
        b.y += rise * b.v * e.dt; if (b.y > H + 4) { b.y = -4; b.x = Math.random() * W; }
        bubble(c, b.x + Math.sin(t + b.p) * 2, b.y, b.r, rc(b.c + t));
      }
      for (const b of S.big) {
        b.y += rise * b.v * e.dt; if (b.y > H + 40) { b.y = -40; b.x = Math.random() * W; }
        bubble(c, b.x + Math.sin(t * 0.5 + b.p) * 8, b.y, b.r * (1 + 0.08 * Math.sin(t * 2 + b.p)), rc(b.c + t * 0.6), 0.8);
      }

      // a ring ripples out of him on every bar
      if (e.bar !== S.lastBar) { S.lastBar = e.bar; S.rings.push({ r: 8, c: e.bar * 3 }); }
      S.rings = S.rings.filter(q => q.r < 260);
      const wx = 160 + Math.sin(t * 0.4) * 24, wy = 92 + Math.sin(t * 0.7) * 8;
      for (const q of S.rings) {
        q.r += (40 + i * 40) * e.dt;
        c.globalAlpha = clamp(1 - q.r / 260, 0, 1) * (0.5 + 0.4 * i);
        c.strokeStyle = rc(q.c); c.lineWidth = 2;
        c.beginPath(); c.ellipse(wx, wy, q.r * 1.3, q.r, 0, 0, TAU); c.stroke();
      }
      c.globalAlpha = 1;

      kaleido(c, S.fx, 6, t * 0.05, clamp((p - 0.55) * 0.8, 0, 0.3), 0);
      breathe(c, S.fx, 0.03 + i * 0.03, t * 1.4);
      waveRows(c, i * 3, 0.05, t * 1.6);
      echo(c, S.fx, 1.01, 0.002, 0.12 + i * 0.18);

      // him, turning lazily, weightless (drawn last so he stays crisp)
      halo(c, wx, wy, 34);
      rotSprite(c, S.buf, STAND, FIG, wx, wy, 3, Math.sin(t * 0.5) * 0.5 + t * 0.25 * p);
    },
  });

  // 3 ── POP ──────────────────────────────────────────────────────────────
  const POP = 12;
  scenes.push({
    caption: 'pop', dur: 40, cycle: cycAt,
    chroma: e => Math.max(chromaAt(e), e.lt > POP ? 3 : 2),
    shake: e => (Math.abs(e.lt - POP) < 0.4 ? 4 : e.lt > POP && e.kick > 0.75 ? 1 + Math.round(G(e) * 2) : 0),
    enter(c, e) {
      const r = rng(9);
      Object.assign(e.S, {
        P: makeHalf(), Q: makeHalf(), fx: makeFx(), buf: spriteBuf(), burst: [], popped: false,
        tun: Array.from({ length: 120 }, () => ({ x: (r() - 0.5) * 2.4, y: (r() - 0.5) * 1.6, z: 0.1 + r() * 0.9, c: r() * N, r: 0.06 + r() * 0.1 })),
      });
    },
    draw(c, e) {
      const S = e.S, t = e.t, lt = e.lt, i = I(e), bi = Math.floor(e.beat), k = e.kick;
      const q = clamp((lt - POP) / (e.dur - POP), 0, 1);   // progress after the pop
      rect(c, 0, 0, W, H, F.ink);
      drawPlasma(S.P, t * (0.5 + q), WHEEL, { folds: 6, spin: 0.1 + q * 0.4, twist: 0.01 + q * 0.01, zoom: 1.4 - q * 0.5, pull: k * 2, shift: 0.03 + q * 0.04 });

      if (lt < POP) {
        // the giant bubble, swelling around him
        const s = smooth(lt / POP), R0 = 36 + s * 120 + Math.sin(t * 3) * 3 + k * 4;
        const wx = 160 + Math.sin(t * 0.4) * 24 * (1 - s), wy = 92;
        c.drawImage(drawPlasma(S.Q, t * 0.5, mixRamp(DUSK, WHEEL, 0.75), { folds: 3, spin: 0.05, twist: 0.01, zoom: 1.4, shift: 0.02 }), 0, 0, 160, 90, 0, 0, W, H);
        kaleido(c, S.fx, 6, t * 0.05, 0.3, 0);   // carry float's fold on, outside the bubble too
        c.save(); c.beginPath(); c.ellipse(wx, wy, R0 * 1.15, R0, 0, 0, TAU); c.clip();
        c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);
        kaleido(c, S.fx, 8, t * 0.3, 0.3 + s * 0.3, t * 0.1);
        c.restore();
        c.strokeStyle = F.cream; c.lineWidth = 2; c.globalAlpha = 0.8;
        c.beginPath(); c.ellipse(wx, wy, R0 * 1.15, R0, 0, 0, TAU); c.stroke();
        c.lineWidth = 1; c.strokeStyle = rc(t * 4);
        c.beginPath(); c.ellipse(wx, wy, R0 * 1.15 - 3, R0 - 3, 0, 0, TAU); c.stroke(); c.globalAlpha = 1;
        rect(c, wx - R0 * 0.6, wy - R0 * 0.62, 4 + s * 6, 3 + s * 4, F.cream);
        breathe(c, S.fx, 0.06 + s * 0.03, t * 1.6);
        echo(c, S.fx, 1.012, 0.003, 0.3);
        halo(c, wx, wy, 34);
        rotSprite(c, S.buf, STAND, FIG, wx, wy, 3, t * 0.3 + s * t * 0.4);
        return;
      }

      // POP: a flash and a spray of bubbles, then the bubble tunnel
      if (!S.popped) {
        S.popped = true;
        for (let j = 0; j < 260; j++) {
          const a = Math.random() * TAU, v = 40 + Math.random() * 220;
          S.burst.push({ x: 160, y: 92, vx: Math.cos(a) * v * 1.3, vy: Math.sin(a) * v, r: 1 + Math.random() * 5, c: Math.random() * N, life: 1 + Math.random() });
        }
      }
      c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);
      c.globalAlpha = 0.3 * (1 - q); rect(c, 0, 0, W, H, F.ink); c.globalAlpha = 1;

      // the tunnel: bubbles rushing at you
      const sp = (0.18 + q * 0.5 + k * 0.15) * e.dt;
      for (const b of S.tun) { b.z -= sp; if (b.z < 0.06) { b.z = 1; b.x = (Math.random() - 0.5) * 2.4; b.y = (Math.random() - 0.5) * 1.6; } }
      S.tun.sort((a, b) => b.z - a.z);
      for (const b of S.tun) {
        const sx = 160 + b.x * 100 / b.z, sy = 92 + b.y * 100 / b.z, r = b.r * 100 / b.z;
        if (sx < -r || sx > W + r || sy < -r || sy > H + r) continue;
        bubble(c, sx, sy, Math.min(r, 90), rc(b.c + t * 2), clamp((1 - b.z) * 1.6, 0, 1));
      }
      S.burst = S.burst.filter(b => b.life > 0);
      for (const b of S.burst) {
        b.life -= e.dt * 0.6; b.x += b.vx * e.dt; b.y += b.vy * e.dt; b.vx *= 0.985; b.vy *= 0.985;
        bubble(c, b.x, b.y, b.r, rc(b.c + t * 3), Math.min(1, b.life));
      }

      kaleido(c, S.fx, 6 + 2 * Math.floor(q * 3.99), t * (0.2 + q * 0.4), 0.3 + 0.35 * q, t * 0.15);
      breathe(c, S.fx, 0.07 + q * 0.05, t * (1.8 + q));
      waveRows(c, 2 + q * 6 + e.bass * 3, 0.05, t * 3);
      echo(c, S.fx, 1.03 + q * 0.04, 0.01 + q * 0.02, 0.3 + q * 0.2);

      // him, dancing in the middle of it, glowing
      halo(c, 160, 96, 44);
      const up = bi % 2 === 0, jump = Math.round(k * 4);
      sprite(c, up ? DANCE_UP : DANCE_SIDE, q > 0.35 ? GLOW(t * 4) : FIG, 160 - 12, 72 - jump, 3, bi % 4 === 3);
      if (lt - POP < 0.5 && !e.calm) { c.globalAlpha = 1 - (lt - POP) * 2; rect(c, 0, 0, W, H, F.cream); c.globalAlpha = 1; }
      if (!e.calm && e.bp < 0.07 && q > 0.3) { c.globalAlpha = 0.1 + q * 0.2; rect(c, 0, 0, W, H, F.cream); c.globalAlpha = 1; }

      const bloom = smooth(clamp((lt - (e.dur - 4)) / 2.5, 0, 1));
      if (bloom > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 160, 92, 20 + bloom * 240, F.cream, bloom); c.restore(); }
    },
  });

  VibeReels.register({
    slug: 'nangs',
    title: 'Nangs',
    artist: 'Tame Impala',
    album: 'Currents (2015)',
    spotify: 'https://open.spotify.com/track/1cCbsojaA6GIT7Y3zuMJ1q',
    bpm: 96,   // approximate; press T to tap the real tempo in
    trip: 3,
    cover: 92,
    accent: '#f08ad0',
    blurb: 'A small room at night starts to breathe. Bubbles fizz off the floor, he floats up through a candy sky, and one giant bubble swells around him until it pops into a tunnel.',
    dither: 28,
    groove: [1, 0, .2, 0, .7, 0, .3, 0, .9, 0, .2, .3, .7, 0, .4, 0],
    palette: Object.values(F).concat(R),
    cycleFrom: Object.keys(F).length,
    scenes,
  });
})();
