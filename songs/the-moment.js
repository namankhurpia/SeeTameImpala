/* The Moment: Tame Impala (Currents, 2015) · trip level 4
 *
 * Time, and the feeling of a moment arriving. Clocks tick, days rush past, an
 * hourglass flips and flips, clocks spiral into a vortex, and then every hand
 * hits twelve: the frozen moment shatters like glass and a sunrise is behind it.
 * No lyrics on screen.
 *
 * Intensity rises the whole way (G = t / total):
 *   tick         a clock tower at night; the second hand jumps on every beat
 *   rush hour    a time-lapse city: suns arc, windows flicker, people streak past
 *                while the walker stands still
 *   hourglass    a giant hourglass that flips every four bars; gears turn behind
 *   time warp    clocks spiral into a vortex around him; dials counter-rotate
 *   the moment   every hand reaches twelve, the frame shatters, and the sunrise
 *                behind it takes over: rings, rays, and him dancing in the light
 *
 * Scene lengths add up to the track's 4:15. Boundaries are approximate.
 */
(() => {
  const { PX, kit } = VibeReels;
  const { W, H, rect, circle, sprite, clamp, smooth, hash, rng, ramp } = PX;
  const { TAU, STAND, WALK, DANCE_UP, DANCE_SIDE, makeStars, drawStars, glow,
    spriteBuf, rotSprite, makeHalf, drawPlasma, makeFx, waveRows, kaleido, echo } = kit;

  const F = {
    ink: '#06050d', night: '#100d22', deep: '#1f1a3d', dim: '#3a3360', brass: '#c9973f',
    cream: '#fff6e0', skin: '#ffb08a', hair: '#7a3b2e', jacket: '#5ee6d0', navy: '#1f4f8a',
  };
  // a day on a wheel: midnight → dawn → gold noon → teal dusk (cycles)
  const R = ['#16205e', '#2b2a8a', '#5a35b0', '#9a3fbf', '#d94f9e', '#ff6f6f', '#ff9a52', '#ffc94a',
    '#ffe98a', '#d6f28f', '#8ee8a6', '#45d6c0', '#2fb2d9', '#2f82d6', '#2a55b8', '#1f3488'];
  const N = R.length;
  const rc = i => R[((Math.floor(i) % N) + N) % N];
  const WHEEL = ramp(R.concat([R[0]]));
  const DUSK = ramp([F.night, F.deep, F.dim, F.deep, F.night, F.dim, F.deep, F.night]);
  // fade psychedelia in through the colour ramp itself (alpha-fading plasma over dark goes muddy)
  const mixRamp = (A, B, f) => A.map((v, i) => v + (B[i] - v) * f);
  const FIG = { h: F.hair, s: F.skin, j: F.jacket, p: F.navy, b: F.cream };
  const GLOW = k => ({ h: rc(k), s: rc(k + 3), j: rc(k + 6), p: rc(k + 9), b: F.cream });
  const SIL = col => ({ h: col, s: col, j: col, p: col, b: col });

  const G = e => clamp(e.t / e.total, 0, 1);
  const I = e => 0.15 + 0.85 * G(e);
  const cycAt = e => Math.floor(e.t * 0.6 + 12 * e.t * e.t / (2 * e.total));
  const chromaAt = e => Math.round(G(e) * 3) + (e.kick > 0.8 && G(e) > 0.25 ? 1 : 0);

  function hand(c, x, y, a, len, col, w) {
    c.strokeStyle = col; c.lineWidth = w; c.beginPath();
    c.moveTo(x, y); c.lineTo(x + Math.sin(a) * len, y - Math.cos(a) * len); c.stroke();
  }
  // angles: 0 = twelve o'clock
  function clock(c, x, y, r, hA, mA, face, rim, ink, sA) {
    if (r < 2) { rect(c, x, y, 1, 1, rim); return; }
    circle(c, x, y, r + Math.max(1, r * 0.08), rim);
    circle(c, x, y, r, face);
    if (r > 7) for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12, s = r > 24 && k % 3 === 0 ? 2 : 1;
      rect(c, x + Math.sin(a) * (r - 3) - s / 2, y - Math.cos(a) * (r - 3) - s / 2, s, s, ink);
    }
    hand(c, x, y, hA, r * 0.5, ink, Math.max(1, r * 0.08));
    hand(c, x, y, mA, r * 0.8, ink, Math.max(1, r * 0.05));
    if (sA !== undefined && r > 10) hand(c, x, y, sA, r * 0.88, F.brass, 1);
  }
  function tickRing(c, r, n, rot, col, len) {
    c.fillStyle = col;
    for (let k = 0; k < n; k++) {
      const a = rot + k * TAU / n, l = k % 5 === 0 ? len * 2 : len;
      for (let d = 0; d < l; d++) c.fillRect(Math.round(160 + Math.cos(a) * (r + d) * 1.3), Math.round(90 + Math.sin(a) * (r + d)), 2, 2);
    }
  }
  function gear(c, x, y, r, teeth, rot, col) {
    circle(c, x, y, r, col);
    for (let k = 0; k < teeth; k++) {
      const a = rot + k * TAU / teeth;
      c.save(); c.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); c.rotate(a);
      c.fillStyle = col; c.fillRect(-1, -3, 6, 6); c.restore();
    }
    circle(c, x, y, r * 0.35, F.ink);
  }
  function halo(c, x, y, r) { for (let k = r; k >= r * 0.5; k -= 6) glow(c, x, y, k, F.ink, 0.2); }
  function rays(c, t, n, a, w = 0.05) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < n; k++) {
      const ang = t + k * TAU / n;
      c.globalAlpha = a; c.fillStyle = rc(k * 2 + t * 4);
      c.beginPath(); c.moveTo(160, 90);
      c.lineTo(160 + Math.cos(ang - w) * 340, 90 + Math.sin(ang - w) * 340);
      c.lineTo(160 + Math.cos(ang + w) * 340, 90 + Math.sin(ang + w) * 340); c.fill();
    }
    c.restore();
  }

  const scenes = [];

  // 1 ── TICK ─────────────────────────────────────────────────────────────
  scenes.push({
    caption: 'tick', dur: 40, cycle: cycAt, chroma: chromaAt,
    enter(c, e) {
      const r = rng(3);
      Object.assign(e.S, {
        fx: makeFx(), stars: makeStars(70, 8, 120), rings: [], lastBar: -1,
        dust: Array.from({ length: 50 }, () => ({ x: 120 + r() * 80, y: r() * 180, v: 2 + r() * 4, p: r() * TAU })),
      });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), k = e.kick;
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, F.ink); g.addColorStop(0.7, F.night); g.addColorStop(1, R[1]);
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      drawStars(c, S.stars, t, F.cream, R[12]);

      // a ripple of time leaves the clock on every bar, stronger as it goes
      if (e.bar !== S.lastBar) { S.lastBar = e.bar; S.rings.push({ r: 54, c: e.bar * 2 }); }
      S.rings = S.rings.filter(q => q.r < 240);
      for (const q of S.rings) {
        q.r += (30 + i * 50) * e.dt;
        c.globalAlpha = clamp(1 - q.r / 240, 0, 1) * (0.2 + 0.5 * i); c.strokeStyle = rc(q.c); c.lineWidth = 2;
        c.beginPath(); c.arc(160, 62, q.r, 0, TAU); c.stroke();
      }
      c.globalAlpha = 1;

      // the tower
      rect(c, 112, 70, 96, 110, F.deep);
      for (let y = 74; y < 180; y += 8) rect(c, 112, y, 96, 1, F.night);
      rect(c, 104, 4, 112, 4, F.dim); rect(c, 150, 0, 20, 4, F.dim);
      glow(c, 160, 62, 64 + k * 6, R[7], 0.12 + 0.12 * i);

      // the face: the second hand jumps on every beat
      const sec = Math.floor(e.beat) * TAU / 60, min = t * TAU / 600 + 1.2, hr = min / 12 + 2.4;
      clock(c, 160, 62, 50, hr, min, F.cream, F.brass, F.ink, sec);

      // a pendulum in the tower window, swinging with the beat
      rect(c, 140, 118, 40, 50, F.ink);
      const pa = Math.sin(e.beat * Math.PI) * 0.45;
      hand(c, 160, 118, Math.PI - pa, 38, F.brass, 1);
      circle(c, 160 + Math.sin(Math.PI - pa) * 38, 118 - Math.cos(Math.PI - pa) * 38, 4, F.brass);

      // dust in the light
      for (const d of S.dust) {
        d.y -= d.v * e.dt; if (d.y < 0) d.y = H;
        const tw = Math.sin(t * 2 + d.p);
        if (tw > 0) { c.globalAlpha = tw * (0.4 + 0.4 * i); rect(c, d.x + Math.sin(t + d.p) * 6, d.y, 1, 1, F.cream); }
      }
      c.globalAlpha = 1;

      // the ground, and him, waiting
      rect(c, 0, 168, W, 12, F.ink);
      sprite(c, STAND, FIG, 54, 138, 2);
      glow(c, 62, 128, 10, F.cream, 0.06 + 0.08 * i);

      waveRows(c, i * 2.5, 0.05, t * 1.4);
      echo(c, S.fx, 1.006, 0, 0.06 + 0.12 * i);
    },
  });

  // 2 ── RUSH HOUR ────────────────────────────────────────────────────────
  scenes.push({
    caption: 'rush hour', dur: 45, cycle: cycAt, chroma: chromaAt,
    enter(c, e) {
      const r = rng(41);
      const bld = []; for (let x = -4; x < W;) { const w = 18 + (r() * 26 | 0); bld.push({ x, w, h: 40 + r() * 70, c: r() }); x += w + 2; }
      Object.assign(e.S, {
        fx: makeFx(), day: 0.62, bld, stars: makeStars(60, 2, 90),
        cars: Array.from({ length: 16 }, () => ({ x: r() * W, lane: r() * 3 | 0, v: 120 + r() * 160, c: r() * N })),
        ghosts: Array.from({ length: 10 }, (_, i) => ({ x: r() * W, v: (i % 2 ? -1 : 1) * (60 + r() * 120), c: r() * N })),
      });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e);
      S.day += (0.03 + p * 0.3 + i * 0.05) * e.dt;
      const ph = S.day % 1, night = Math.max(0, Math.cos(ph * TAU));   // 1 at midnight
      const n = ph * N;
      const g = c.createLinearGradient(0, 0, 0, 150);
      g.addColorStop(0, rc(n)); g.addColorStop(1, rc(n + 3));
      c.fillStyle = g; c.fillRect(0, 0, W, 150);
      if (night > 0.3) { c.globalAlpha = night * 0.5; rect(c, 0, 0, W, 150, F.ink); c.globalAlpha = 1; drawStars(c, S.stars, t * 4, F.cream, R[12]); }

      // sun and moon arcing across, faster and faster
      const sa = ph * TAU - Math.PI / 2;
      const sx = 160 + Math.cos(sa + Math.PI) * 150, sy = 140 + Math.sin(sa + Math.PI) * 120;
      glow(c, sx, sy, 18, F.cream, 0.25); circle(c, sx, sy, 9, R[7]);
      const mx = 160 + Math.cos(sa) * 150, my = 140 + Math.sin(sa) * 120;
      circle(c, mx, my, 6, F.cream); circle(c, mx + 2, my - 1, 5, rc(n));

      // the skyline, windows flickering on and off
      for (const b of S.bld) {
        const top = 150 - b.h;
        rect(c, b.x, top, b.w, b.h, F.deep);
        for (let wy = top + 4; wy < 146; wy += 6) for (let wx = b.x + 3; wx < b.x + b.w - 3; wx += 5) {
          if (hash(wx, wy, Math.floor(S.day * 40 + b.c * 9)) < 0.15 + night * 0.6) rect(c, wx, wy, 2, 3, hash(wx, wy) < 0.2 ? rc(wx + t) : R[8]);
        }
      }
      // a little clock on the tallest roof, its hands whirling
      const tb = S.bld.reduce((a, b) => (b.h > a.h ? b : a));
      clock(c, tb.x + tb.w / 2, 150 - tb.h - 10, 8, S.day * TAU, S.day * TAU * 12, F.cream, F.brass, F.ink);

      // street, light streaks
      rect(c, 0, 150, W, 30, F.ink);
      rect(c, 0, 150, W, 2, F.dim);
      for (const car of S.cars) {
        const dir = car.lane === 1 ? -1 : 1, sp = car.v * (0.6 + i * 1.4);
        car.x += dir * sp * e.dt; if (car.x > W + 40) car.x = -40; if (car.x < -40) car.x = W + 40;
        const ly = 160 + car.lane * 6, len = 6 + sp * 0.12;
        c.globalAlpha = 0.85; rect(c, dir > 0 ? car.x - len : car.x, ly, len, 1, dir > 0 ? R[5] : F.cream); c.globalAlpha = 1;
        rect(c, car.x, ly, 2, 1, dir > 0 ? R[5] : R[8]);
      }
      // people streak past in fast-forward
      for (const gh of S.ghosts) {
        const sp = gh.v * (0.5 + i * 1.5);
        gh.x += sp * e.dt; if (gh.x > W + 20) gh.x = -20; if (gh.x < -20) gh.x = W + 20;
        const f = WALK[Math.floor(t * 12 + gh.c) % 4];
        for (let j = 3; j >= 0; j--) {
          c.globalAlpha = j ? 0.15 : 0.55;
          sprite(c, f, SIL(rc(gh.c)), gh.x - sp * 0.025 * j, 120, 2, gh.v < 0);
        }
      }
      c.globalAlpha = 1;

      waveRows(c, i * 3, 0.05, t * 2);
      echo(c, S.fx, 1.008, 0, 0.12 + 0.25 * i);
      // him, perfectly still while it all rushes by (drawn on top, crisp)
      halo(c, 160, 136, 26);
      sprite(c, STAND, FIG, 152, 120, 2);
    },
  });

  // 3 ── HOURGLASS ────────────────────────────────────────────────────────
  scenes.push({
    caption: 'hourglass', dur: 45, cycle: cycAt, chroma: chromaAt,
    enter(c, e) {
      const r = rng(13);
      Object.assign(e.S, {
        fx: makeFx(), P: makeHalf(),
        gears: Array.from({ length: 7 }, (_, j) => ({ x: r() * W, y: r() * H, r: 14 + r() * 26, n: 8 + (r() * 8 | 0), d: j % 2 ? 1 : -1, c: r() * N })),
      });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e);
      rect(c, 0, 0, W, H, F.night);
      drawPlasma(S.P, t * 0.4, mixRamp(DUSK, WHEEL, 0.1 + 0.45 * p), { folds: 4, spin: 0.06, twist: 0.006, zoom: 1.7, shift: 0.02 });
      c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);
      for (const gq of S.gears) {
        c.globalAlpha = 0.5 + 0.3 * i;
        gear(c, gq.x, gq.y, gq.r, gq.n, gq.d * t * (0.2 + i * 0.8) * 20 / gq.r, p > 0.5 ? rc(gq.c + t) : F.dim);
      }
      c.globalAlpha = 1;

      // the hourglass flips every 16 beats
      const ph = (e.beat % 16) / 16, flip = smooth(clamp((ph - 15 / 16) * 16, 0, 1));
      const fill = Math.min(1, ph * 16 / 15), top = 1 - fill;
      c.save(); c.translate(160, 90); c.rotate(flip * Math.PI);
      glow(c, 0, 0, 70, rc(7 + t), 0.12 + 0.1 * i);
      // top bulb sand (sits just above the neck)
      const ht = 68 * Math.sqrt(top), hb = 68 * (1 - Math.sqrt(1 - fill));
      for (let y = -Math.round(ht); y < 0; y += 2) { const hw = 44 * -y / 68; rect(c, -hw, y, hw * 2, 2, rc(y / 5 + t * 2)); }
      // bottom pile
      for (let y = 68 - Math.round(hb); y < 68; y += 2) { const hw = 44 * y / 68; rect(c, -hw, y, hw * 2, 2, rc(y / 5 + t * 2 + 4)); }
      // the falling stream
      if (flip === 0 && top > 0) for (let y = 0; y < 68 - hb; y += 2) rect(c, (hash(y, Math.floor(t * 20)) - 0.5) * 2, y, 1, 2, F.cream);
      // the glass + brass frame
      c.strokeStyle = F.cream; c.globalAlpha = 0.8; c.lineWidth = 1;
      c.beginPath(); c.moveTo(-46, -70); c.lineTo(-2, 0); c.lineTo(-46, 70); c.moveTo(46, -70); c.lineTo(2, 0); c.lineTo(46, 70); c.stroke();
      c.globalAlpha = 1;
      rect(c, -52, -76, 104, 6, F.brass); rect(c, -52, 70, 104, 6, F.brass);
      rect(c, -52, -70, 3, 140, F.brass); rect(c, 49, -70, 3, 140, F.brass);
      c.restore();

      kaleido(c, S.fx, 6, t * 0.05, clamp((p - 0.5) * 0.7, 0, 0.3), 0);
      waveRows(c, 1 + i * 3, 0.05, t * 2);
      echo(c, S.fx, 1.01, 0.002, 0.2 + 0.2 * i);

      // him, beside it, watching the sand
      halo(c, 62, 150, 24);
      sprite(c, STAND, FIG, 54, 134, 2);
    },
  });

  // 4 ── TIME WARP ────────────────────────────────────────────────────────
  function vortex(c, e, S, q) {
    const t = e.t;
    drawPlasma(S.P, t * 0.7, mixRamp(DUSK, WHEEL, 0.55 + 0.45 * q), { folds: 12, spin: 0.2 + q * 0.3, twist: 0.02, zoom: 1.2 - q * 0.3, shift: 0.04, pull: e.kick * 1.5 });
    c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);
    tickRing(c, 36, 60, t * 0.4, F.cream, 2);
    tickRing(c, 62, 60, -t * 0.6, R[7], 3);
    tickRing(c, 96, 60, t * 0.8, F.cream, 3);
    S.fall += (0.4 + q * 1.4) * e.dt;
    for (let j = 47; j >= 0; j--) {
      const u = (j / 48 + S.fall * 0.25) % 1, rr = u * u * 230, a = j * 2.39996 + t * 0.25;
      const sp = (0.5 + hash(j) * 3) * (j % 2 ? 1 : -1);
      clock(c, 160 + Math.cos(a) * rr * 1.3, 90 + Math.sin(a) * rr, 2 + u * 20, t * sp, t * sp * 12, rc(j + t * 2), F.cream, F.ink);
    }
  }
  scenes.push({
    caption: 'time warp', dur: 45, cycle: cycAt, chroma: chromaAt,
    shake: e => (e.kick > 0.85 && e.p > 0.5 ? 1 : 0),
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), P: makeHalf(), buf: spriteBuf(), fall: 0 }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e);
      rect(c, 0, 0, W, H, F.ink);
      vortex(c, e, S, p * 0.6);
      kaleido(c, S.fx, 8, t * 0.15, 0.3 + 0.15 * p, t * 0.08);
      waveRows(c, 2 + i * 3, 0.05, t * 2.5);
      echo(c, S.fx, 1.03, 0.01, 0.2 + 0.15 * p);
      halo(c, 160, 90, 36);
      rotSprite(c, S.buf, STAND, FIG, 160, 90, 3, t * (0.2 + p * 1.2));
    },
  });

  // 5 ── THE MOMENT ───────────────────────────────────────────────────────
  const HIT = 5;
  scenes.push({
    caption: 'the moment', dur: 80, cycle: cycAt,
    chroma: e => Math.max(2, chromaAt(e)) + (e.lt > HIT && e.kick > 0.7 ? 1 : 0),
    shake: e => (Math.abs(e.lt - HIT) < 0.5 ? 5 : e.lt > HIT && e.kick > 0.7 ? 1 + Math.round(G(e) * 2) : 0),
    enter(c, e) {
      const r = rng(77), V = [];
      for (let j = 0; j <= 3; j++) for (let k = 0; k <= 5; k++) {
        const edge = j === 0 || j === 3 || k === 0 || k === 5;
        V.push([k * 64 + (edge ? 0 : (r() - 0.5) * 34), j * 60 + (edge ? 0 : (r() - 0.5) * 30)]);
      }
      const shards = [];
      for (let j = 0; j < 3; j++) for (let k = 0; k < 5; k++) {
        const a = V[j * 6 + k], b = V[j * 6 + k + 1], cc = V[(j + 1) * 6 + k], d = V[(j + 1) * 6 + k + 1];
        for (const tri of [[a, b, d], [a, d, cc]]) {
          const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
          const dx = cx - 160, dy = cy - 90, len = Math.hypot(dx, dy) || 1;
          shards.push({ tri, cx, cy, ux: dx / len, uy: dy / len, w: (r() - 0.5) * 2, v: 0.7 + r() * 0.8, c: r() * N });
        }
      }
      const [sc, sx] = PX.mk(W, H);
      Object.assign(e.S, { fx: makeFx(), P: makeHalf(), buf: spriteBuf(), fall: 0, shards, snap: sc, snx: sx, shot: false, pulses: [], lastBar: -1 });
    },
    draw(c, e) {
      const S = e.S, t = e.t, lt = e.lt, i = I(e), k = e.kick, bi = Math.floor(e.beat);
      if (lt < HIT) {
        // every hand races round to twelve
        rect(c, 0, 0, W, H, F.ink);
        vortex(c, e, S, 0.6 + lt / HIT * 0.1);
        kaleido(c, S.fx, 8, t * 0.15, 0.45, t * 0.08);
        echo(c, S.fx, 1.03, 0.01, 0.35);
        const s = smooth(lt / HIT), r = 30 + s * 50, hA = (1 - s) * TAU * 4;
        glow(c, 160, 90, r + 14, F.cream, 0.2 + s * 0.3);
        clock(c, 160, 90, r, hA / 12, hA, F.cream, F.brass, F.ink, hA * 3);
        S.snx.drawImage(c.canvas, 0, 0);
        return;
      }
      const q = clamp((lt - HIT) / (e.dur - HIT), 0, 1), kk = lt - HIT;

      // what was behind the moment: a sunrise of rings and rays
      drawPlasma(S.P, t * (0.8 + q), WHEEL, { folds: 8, spin: 0.3 + q * 0.4, twist: 0.015 + q * 0.01, zoom: 1.1 - q * 0.4, shift: 0.05 + q * 0.04, pull: k * 2 });
      c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);
      rays(c, -t * 0.4, 16 + Math.floor(q * 16), 0.08 + k * 0.08);
      tickRing(c, 30, 60, t * (0.5 + q * 2), F.cream, 3);
      tickRing(c, 58, 60, -t * (0.7 + q * 2.5), R[7], 4);
      tickRing(c, 92, 60, t * (0.9 + q * 3), F.cream, 4);
      tickRing(c, 130, 60, -t * (1.1 + q * 3.5), rc(t * 4), 5);

      // a ring of little clocks blooms out on every bar
      if (e.bar !== S.lastBar) { S.lastBar = e.bar; S.pulses.push({ r: 10, c: e.bar * 3, a: e.bar * 0.3 }); }
      S.pulses = S.pulses.filter(pu => pu.r < 260);
      for (const pu of S.pulses) {
        pu.r += (50 + q * 80) * e.dt;
        for (let j = 0; j < 12; j++) {
          const a = pu.a + j * TAU / 12;
          clock(c, 160 + Math.cos(a) * pu.r * 1.3, 90 + Math.sin(a) * pu.r, 3 + pu.r * 0.04, t * 3, t * 36, rc(pu.c + j), F.cream, F.ink);
        }
      }
      kaleido(c, S.fx, 8 + 4 * Math.floor(q * 1.99), t * (0.2 + q * 0.3), 0.45 + 0.2 * q, t * 0.15);
      waveRows(c, 3 + q * 7 + e.bass * 3, 0.05, t * 4);
      echo(c, S.fx, 1.035 + q * 0.03, 0.02 + q * 0.02, 0.25 + q * 0.2);

      // him, dancing in it, glowing
      halo(c, 160, 92, 50);
      const up = bi % 2 === 0, jump = Math.round(k * 5);
      sprite(c, up ? DANCE_UP : DANCE_SIDE, q > 0.2 ? GLOW(t * 4) : FIG, 160 - 16, 60 - jump, 4, bi % 4 === 3);

      // the frozen moment shatters and falls away
      if (kk < 16) {
        const fade = 1 - smooth(clamp((kk - 7) / 9, 0, 1));
        for (const s of S.shards) {
          const d = (8 * kk + 6 * kk * kk) * s.v, rot = s.w * kk * 0.35;
          c.save(); c.globalAlpha = fade;
          c.translate(s.cx + s.ux * d, s.cy + s.uy * d + kk * kk * 2); c.rotate(rot); c.translate(-s.cx, -s.cy);
          c.beginPath(); c.moveTo(...s.tri[0]); c.lineTo(...s.tri[1]); c.lineTo(...s.tri[2]); c.closePath();
          c.save(); c.clip(); c.drawImage(S.snap, 0, 0);
          c.globalCompositeOperation = 'color'; c.globalAlpha = fade * clamp(kk, 0, 1) * 0.5; c.fillStyle = rc(s.c + t * 3); c.fillRect(0, 0, W, H);
          c.restore();
          c.globalAlpha = fade; c.strokeStyle = F.cream; c.lineWidth = 1; c.stroke();
          c.restore();
        }
      }
      if (kk < 0.6 && !e.calm) { c.globalAlpha = 1 - kk / 0.6; rect(c, 0, 0, W, H, F.cream); c.globalAlpha = 1; }
      if (!e.calm && e.bp < 0.07 && q > 0.3) { c.globalAlpha = 0.1 + q * 0.2; rect(c, 0, 0, W, H, F.cream); c.globalAlpha = 1; }
      const bloom = smooth(clamp((lt - (e.dur - 5)) / 3, 0, 1));
      if (bloom > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 160, 90, 20 + bloom * 240, F.cream, bloom); c.restore(); }
    },
  });

  VibeReels.register({
    slug: 'the-moment',
    title: 'The Moment',
    artist: 'Tame Impala',
    album: 'Currents (2015)',
    spotify: 'https://open.spotify.com/track/1UYj8qTWjneZJDVjUMwMub',
    bpm: 120,   // approximate; press T to tap the real tempo in
    trip: 4,
    cover: 215,
    accent: '#ffc94a',
    blurb: 'A clock tower at night, a city in fast-forward, an hourglass that keeps flipping, a vortex of clocks. Then every hand hits twelve and the moment shatters into a sunrise.',
    dither: 30,
    groove: [1, 0, .3, 0, .8, 0, .3, .2, 1, 0, .3, 0, .8, .2, .4, .2],
    palette: Object.values(F).concat(R),
    cycleFrom: Object.keys(F).length,
    scenes,
  });
})();
