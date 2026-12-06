/* Eventually: Tame Impala (Currents, 2015) · trip level 4
 *
 * The heart story, continued. In reel 1 his heart cracked; here it's a gentle,
 * mutual goodbye: the heart they share splits softly, each half heals into a
 * whole one of its own, and both end up glowing. Bittersweet → euphoric.
 * No lyrics on screen.
 *
 * Intensity follows the whole song from a strong opening, with no calm breaks:
 *   the wall       a crushing storm of sound; the two of them on a cliff
 *   two of us      sitting on a floating heart island; their heart slowly dims
 *   letting go     a river of light forks; the heart splits softly; they drift apart
 *   apart          split screen, days flying by; each half-heart heals into a whole
 *   eventually     sunrise; both whole and dancing; hearts bloom into a mandala
 *   happier        infinite heart zoom, fireworks, giant colour beings, then two
 *                  hearts fly off in opposite directions into the light
 *
 * Scene lengths add up to the track's 5:19. Boundaries are approximate.
 */
(() => {
  const { PX, kit } = VibeReels;
  const { W, H, rect, circle, sprite, slice, clamp, smooth, hash, rng, ramp } = PX;
  const { TAU, STAND, SIT, DANCE_UP, DANCE_SIDE, HEART, HEART_L, HEART_R,
    skyGrad, makeStars, drawStars, glow, makeHalf, drawPlasma, mirror,
    makeFx, waveRows, kaleido, echo } = kit;

  const F = {
    ink: '#04030c', night: '#0d0920', deep: '#1a1238', dim: '#2c2550', mid: '#5a5280', haze: '#9d95bd',
    cream: '#fff7e6', skin: '#ffb08a', hair: '#7a3b2e', navy: '#1f4f8a', jacket: '#5ee6d0',
    hair2: '#2b1a14', dress: '#f28fb8',
  };
  // dusk → dawn wheel (this half of the palette cycles)
  const R = ['#1b1464', '#2e2a8c', '#4b3bbf', '#7b3fd6', '#b44ad6', '#e05fb5', '#ff7a8a', '#ff9e6b',
    '#ffc55a', '#ffe58a', '#d9f59a', '#9bf0b5', '#5fe0d0', '#3ab8e8', '#2e8ae6', '#2a5ccc'];
  const rc = i => R[((Math.floor(i) % 16) + 16) % 16];
  const WHEEL = ramp(R.concat([R[0]]));
  const FIG = { h: F.hair, s: F.skin, j: F.jacket, p: F.navy, b: F.cream };
  const PC = { h: F.hair2, s: F.skin, d: F.dress, b: F.cream };
  const GLOW = k => ({ h: rc(k), s: rc(k + 3), j: rc(k + 6), p: rc(k + 9), d: rc(k + 6), b: F.cream });
  const HC = { h: R[6], w: F.cream };

  // her: long hair, a dress (faces right like him; flip to face left)
  const HER = [
    '..hhhh..',
    '.hhhhhh.',
    'hhhsshhh',
    'hhhsssh.',
    'hhhsss..',
    'hh.ss...',
    'h.dddd..',
    '.dddddd.',
    '.dddddd.',
    '.sddddds',
    '..dddd..',
    '.dddddd.',
    'dddddddd',
    '..s..s..',
    '..b..b..',
  ];
  const HER_SIT = HER.slice(0, 11).concat(['.ddddddd', '.ddddddd']);
  const HER_DANCE = HER.slice(0, 13).concat(['.s....s.', '.b....b.']).map((r, j) => (j === 5 ? 's' + r.slice(1, 7) + 's' : r));

  // escalation over the whole song, with a high floor
  const G = e => clamp(e.t / e.total, 0, 1);
  const I = e => 0.35 + 0.65 * G(e);
  const cycAt = e => Math.floor(e.t * 2 + 16 * e.t * e.t / (2 * e.total));
  const chromaAt = e => 1 + Math.round(G(e) * 3) + (e.kick > 0.75 ? 1 : 0);

  function rain(c, t, n, speed, col) {
    c.fillStyle = col;
    for (let k = 0; k < n; k++) {
      const x = ((hash(k) * W * 1.4 - t * speed * 0.4) % (W * 1.4) + W * 1.4) % (W * 1.4);
      const y = (hash(k, 1) * H + t * speed) % H;
      c.fillRect(x | 0, y | 0, 1, 4);
    }
  }
  function couple(c, x, y, s, him, her) {
    sprite(c, STAND, him, x, y, s);
    sprite(c, HER, her, x + 14 * s / 2, y, s, true);
    rect(c, x + 7 * s, y + 9 * s, 2 * s, s, F.skin);   // holding hands
  }

  const scenes = [];

  // 1 ── THE WALL ─────────────────────────────────────────────────────────
  scenes.push({
    caption: 'the wall', dur: 40, cycle: cycAt, chroma: chromaAt,
    shake: e => (e.kick > 0.8 ? 2 : 0),
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), bolt: null, lastBar: -1 }); },
    draw(c, e) {
      const S = e.S, t = e.t, bi = Math.floor(e.beat), k = e.kick;
      skyGrad(c, [F.ink, F.night, R[1]], 0, H);

      // the wall of sound: bars slam in on every beat
      for (let j = 0; j < 14; j++) {
        const len = W * (0.25 + 0.75 * hash(j, bi)) * (0.4 + 0.6 * k);
        const fromLeft = (j + bi) % 2 === 0;
        c.globalAlpha = 0.3 + 0.65 * k;
        rect(c, fromLeft ? 0 : W - len, j * 13, len, 11, rc(j + bi * 3));
      }
      c.globalAlpha = 1;

      // a colossal wave rolling in
      for (let L = 0; L < 3; L++) {
        const wy = x => 112 + L * 15 + Math.sin(x * 0.02 + t * (1.5 - L * 0.3) + L) * (22 - L * 4) + Math.sin(x * 0.05 - t * 2) * 6 - k * (12 - L * 3);
        c.fillStyle = [F.dim, F.deep, F.ink][L];
        c.beginPath(); c.moveTo(0, H);
        for (let x = 0; x <= W; x += 4) c.lineTo(x, wy(x));
        c.lineTo(W, H); c.fill();
        // glowing crest + spray
        for (let x = 0; x < W; x += 2) {
          rect(c, x, wy(x), 2, 2, rc(L * 4 + x / 30 + t * 2));
          if (hash(x, Math.floor(t * 8), L) < 0.05 + k * 0.1) rect(c, x, wy(x) - 3 - hash(x, L) * 8, 1, 1, F.cream);
        }
      }

      // lightning on the bar
      if (e.bar !== S.lastBar) {
        S.lastBar = e.bar;
        const pts = [[40 + Math.random() * 160, 0]];
        while (pts[pts.length - 1][1] < 96) { const [px, py] = pts[pts.length - 1]; pts.push([px + (Math.random() - 0.5) * 30, py + 8 + Math.random() * 10]); }
        S.bolt = { pts, t: 0.18 };
      }
      if (S.bolt && S.bolt.t > 0) {
        S.bolt.t -= e.dt;
        c.strokeStyle = F.cream; c.lineWidth = 2; c.beginPath();
        S.bolt.pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
        if (!e.calm) { c.globalAlpha = 0.2; rect(c, 0, 0, W, H, F.cream); c.globalAlpha = 1; }
      }

      // the cliff, and the two of them holding hands against it all
      c.fillStyle = F.ink;
      c.beginPath(); c.moveTo(200, H); c.lineTo(212, 132); c.lineTo(236, 126); c.lineTo(286, 128); c.lineTo(W, 120); c.lineTo(W, H); c.fill();
      couple(c, 228, 96, 2, FIG, PC);
      glow(c, 246, 82, 10 + k * 6, R[6], 0.35);
      sprite(c, HEART, HC, 246 - 9, 74 - (k > 0.6 ? 1 : 0), 2);

      rain(c, t, 140, 220, F.haze);
      waveRows(c, 1 + I(e) * 3 + k * 4, 0.05, t * 3);
      echo(c, S.fx, 1.02, 0, 0.12);
    },
  });

  // 2 ── TWO OF US ────────────────────────────────────────────────────────
  scenes.push({
    caption: 'two of us', dur: 60, cycle: cycAt, chroma: chromaAt,
    enter(c, e) {
      const r = rng(12);
      Object.assign(e.S, {
        P: makeHalf(), fx: makeFx(), stars: makeStars(60, 9, 90),
        lanterns: Array.from({ length: 34 }, () => ({ x: r() * W, y: 60 + r() * 140, v: 4 + r() * 8, p: r() * TAU, c: r() * 16 })),
      });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e);
      rect(c, 0, 0, W, H, F.ink);
      drawPlasma(S.P, t * 0.6, WHEEL, { folds: 4, spin: 0.08, twist: 0.008, zoom: 1.6, shift: 0.02 });
      c.globalAlpha = 0.7; c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H); c.globalAlpha = 0.3; rect(c, 0, 0, W, H, F.ink); c.globalAlpha = 1;
      drawStars(c, S.stars, t, F.cream, F.haze);

      // lanterns drifting up
      for (const l of S.lanterns) {
        l.y -= l.v * e.dt; if (l.y < -6) { l.y = H + 4; l.x = Math.random() * W; }
        const x = l.x + Math.sin(t * 0.6 + l.p) * 4;
        glow(c, x, l.y, 4, rc(l.c), 0.3); rect(c, x - 1, l.y - 1, 2, 3, rc(l.c + 2));
      }

      // a floating island shaped like a heart
      const bob = Math.sin(t * 0.7) * 3;
      sprite(c, HEART, { h: F.dim, w: F.mid }, 115, 100 + bob, 10);
      for (let x = 117; x < 205; x += 2) rect(c, x, 100 + bob + Math.round(Math.abs(Math.sin((x - 115) / 45 * Math.PI)) * -1), 2, 2, rc(x / 8 + t * 2));
      // the two of them sitting on top
      sprite(c, SIT, FIG, 132, 76 + bob, 2);
      sprite(c, HER_SIT, PC, 170, 76 + bob, 2, true);
      // their shared heart, slowly dimming
      const dim = smooth(p);
      glow(c, 160, 64 + bob, 10 + e.kick * 4 * (1 - dim), R[6], 0.35 * (1 - dim) + 0.05);
      sprite(c, HEART, { h: dim > 0.6 ? F.haze : dim > 0.3 ? R[5] : R[6], w: F.cream }, 160 - 9, 56 + bob, 2);

      waveRows(c, i * 3, 0.06, t * 1.5);
      echo(c, S.fx, 1.012, 0.003, 0.15 + i * 0.15);
    },
  });

  // 3 ── LETTING GO ───────────────────────────────────────────────────────
  scenes.push({
    caption: 'letting go', dur: 60, cycle: cycAt, chroma: chromaAt,
    enter(c, e) {
      const r = rng(77);
      rect(c, 0, 0, W, H, F.ink);
      Object.assign(e.S, { fx: makeFx(), parts: Array.from({ length: 900 }, (_, i) => ({ x: r() * W, y: 90, o: (r() - 0.5) * 26, i })) });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e);
      c.globalAlpha = 0.14; rect(c, 0, 0, W, H, F.ink); c.globalAlpha = 1;
      const sep = smooth(clamp(p * 1.3, 0, 1));

      // a river of light that forks in two
      const sp = (40 + i * 40 + e.kick * 30) * e.dt;
      for (const q of S.parts) {
        q.x += sp * (0.7 + (q.i % 5) * 0.1);
        if (q.x > W) { q.x -= W; }
        const br = q.i % 2 ? -1 : 1;
        const ty = 90 + q.o * (1 - sep * 0.4) + (q.x > 100 ? br * (q.x - 100) * 0.5 * sep : 0) + Math.sin(q.x * 0.05 + t * 2) * 3;
        q.y += (ty - q.y) * 0.15;
        c.fillStyle = rc((q.i % 5) + q.x / 40 + br * 4);
        c.fillRect(q.x | 0, q.y | 0, 2, 1);
      }

      // two little rafts drifting apart on the two branches
      const fx = 168, upY = 90 - 44 * sep, dnY = 90 + 44 * sep;
      rect(c, fx - 4, upY + 1, 24, 3, F.hair);
      sprite(c, STAND, FIG, fx, upY - 29, 2);
      rect(c, fx - 4, dnY + 1, 24, 3, F.hair);
      sprite(c, HER, PC, fx, dnY - 29, 2, true);

      // the heart lets go softly: halves float to each of them
      const split = smooth(clamp((p - 0.2) / 0.5, 0, 1));
      const hx = 196, hy = 82;
      if (split <= 0) {
        glow(c, hx + 9, hy + 8, 12 + e.kick * 5, R[6], 0.35);
        sprite(c, HEART, HC, hx, hy, 2);
      } else {
        const ly = hy + (upY - 46 - hy) * split, ry = hy + (dnY - 20 - hy) * split;
        glow(c, hx + 4, ly + 8, 8 + e.kick * 4, R[6], 0.3);
        sprite(c, HEART_L, HC, hx - split * 6, ly, 2);
        glow(c, hx + 14, ry + 8, 8 + e.kick * 4, R[6], 0.3);
        sprite(c, HEART_R, HC, hx + 8 + split * 6, ry, 2);
      }

      kaleido(c, S.fx, 6, t * 0.1, clamp((p - 0.6) / 0.4, 0, 1) * 0.45, 0);
    },
  });

  // 4 ── APART ────────────────────────────────────────────────────────────
  function world(c, e, who, dayPh, heal) {
    const n = dayPh * 16;
    skyGrad(c, [rc(n), rc(n + 2), rc(n + 4)], 0, 136);
    const half = (dayPh * 2) % 1, isDay = dayPh < 0.5;
    const sx = 80 + Math.cos(Math.PI * (1 - half)) * 70, sy = 120 - Math.sin(Math.PI * half) * 90;
    glow(c, sx, sy, 16, F.cream, 0.25);
    circle(c, sx, sy, 8, isDay ? F.cream : F.haze);
    if (!isDay) { c.globalAlpha = 0.35; rect(c, 0, 0, W, 136, F.ink); c.globalAlpha = 1; }
    c.fillStyle = F.deep; c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= 170; x += 4) c.lineTo(x, 128 + Math.sin(x * 0.045 + 1) * 6);
    c.lineTo(170, H); c.fill();
    rect(c, 0, 140, 170, 40, F.night);
    if (who === 'him') sprite(c, SIT, FIG, 60, 106, 2);
    else sprite(c, HER_SIT, PC, 60, 106, 2);
    // half a heart, healing column by column into a whole one
    const cols = 5 + Math.round(heal * 4);
    glow(c, 70, 92, 8 + heal * 6 + e.kick * 3, R[6], 0.25 + heal * 0.2);
    sprite(c, slice(HEART, 0, cols), HC, 62, 84, 2);
  }
  scenes.push({
    caption: 'apart', dur: 55, cycle: cycAt, chroma: chromaAt,
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), days: 0 }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e);
      S.days += (0.35 + p * 3) * e.dt;   // the days start flying by
      const heal = smooth(clamp((p - 0.1) / 0.75, 0, 1));
      c.save(); c.beginPath(); c.rect(0, 0, 160, H); c.clip();
      world(c, e, 'him', S.days % 1, heal);
      c.restore();
      c.save(); c.beginPath(); c.rect(160, 0, 160, H); c.clip();
      c.translate(W, 0); c.scale(-1, 1);
      world(c, e, 'her', (S.days + 0.25) % 1, heal);
      c.restore();
      // the seam between their worlds
      for (let y = 0; y < H; y += 3) rect(c, 159 + Math.round(Math.sin(y * 0.2 + t * 6) * (1 + i * 2)), y, 2, 2, F.cream);

      waveRows(c, i * 5, 0.05, t * 2);
      echo(c, S.fx, 1.015, 0, 0.12 + i * 0.2);
    },
  });

  // 5 ── EVENTUALLY ───────────────────────────────────────────────────────
  scenes.push({
    caption: 'eventually', dur: 60, cycle: cycAt, chroma: chromaAt,
    enter(c, e) { Object.assign(e.S, { P: makeHalf(), fx: makeFx(), blooms: [], lastHalf: -1 }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), bi = Math.floor(e.beat);
      drawPlasma(S.P, t, WHEEL, { folds: 8, spin: 0.25 + p * 0.3, twist: 0.015, zoom: 1.3 - p * 0.4, pull: e.kick * 2, shift: 0.05 });
      c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);
      c.globalAlpha = 0.25; rect(c, 0, 0, W, H, F.ink); c.globalAlpha = 1;

      // sunrise rays
      c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 16; k++) {
        const a = t * 0.2 + k * TAU / 16, w = 0.06;
        c.globalAlpha = 0.08 + e.kick * 0.08; c.fillStyle = rc(k + t * 3);
        c.beginPath(); c.moveTo(160, 92); c.lineTo(160 + Math.cos(a - w) * 320, 92 + Math.sin(a - w) * 320); c.lineTo(160 + Math.cos(a + w) * 320, 92 + Math.sin(a + w) * 320); c.fill();
      }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';

      // hearts bloom outward from the middle like petals
      const half = Math.floor(e.beat * 2);
      if (half !== S.lastHalf) { S.lastHalf = half; S.blooms.push({ r: 4, a: half * 0.4, c: half }); }
      S.blooms = S.blooms.filter(b => b.r < 200);
      for (const b of S.blooms) {
        b.r += (30 + p * 40) * e.dt;
        const n = 8, s = Math.max(1, Math.min(3, Math.round(b.r / 50)));
        for (let k = 0; k < n; k++) {
          const a = b.a + k * TAU / n + t * 0.2;
          sprite(c, HEART, { h: rc(b.c + k), w: F.cream }, 160 + Math.cos(a) * b.r * 1.4 - 4.5 * s, 92 + Math.sin(a) * b.r - 4 * s, s);
        }
      }
      kaleido(c, S.fx, 8, t * 0.2, 0.25 + 0.45 * p, t * 0.1);
      echo(c, S.fx, 1.03, 0.01, 0.2 + i * 0.15);

      // both of them, whole again, dancing on their own
      const up = bi % 2 === 0;
      for (const cx of [96, 224]) { for (let r = 40; r >= 22; r -= 6) glow(c, cx, 96, r, F.ink, 0.22); glow(c, cx, 96, 24 + e.kick * 6, F.cream, 0.12); }
      const jump = Math.round(e.kick * 4);
      sprite(c, up ? DANCE_UP : DANCE_SIDE, FIG, 96 - 12, 72 - jump, 3, bi % 4 === 3);
      sprite(c, up ? HER_DANCE : HER, PC, 224 - 12, 72 - jump, 3, true);
      sprite(c, HEART, HC, 96 - 9, 48 - jump, 2);
      sprite(c, HEART, HC, 224 - 9, 48 - jump, 2);
    },
  });

  // 6 ── HAPPIER ──────────────────────────────────────────────────────────
  scenes.push({
    caption: 'happier', dur: 44, cycle: cycAt,
    chroma: e => 3 + (e.kick > 0.6 ? 1 : 0),
    shake: e => (e.kick > 0.7 ? 1 + Math.round(e.p * 2) : 0),
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), zoom: 0, fw: [], lastBeat: -1 }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, bi = Math.floor(e.beat), k = e.kick;
      S.zoom += (0.6 + p * 1.8 + k * 0.5) * e.dt;
      rect(c, 0, 0, W, H, F.ink);

      // infinite zoom into hearts inside hearts
      const z = S.zoom % 1, base = Math.floor(S.zoom);
      c.save(); c.translate(160, 92); c.rotate(Math.sin(t * 0.5) * 0.2 + p * t * 0.15);
      for (let j = 0; j < 12; j++) {
        const sc = 42 * Math.pow(0.62, j - z);
        if (sc < 0.4) break;
        const col = rc(j - base);
        sprite(c, HEART, { h: col, w: col }, -4.5 * sc, -4 * sc, sc);
      }
      c.restore();

      // light rays
      c.globalCompositeOperation = 'lighter';
      const nr = 16 + Math.floor(p * 16);
      for (let j = 0; j < nr; j++) {
        const a = -t * 0.6 + j * TAU / nr, w = 0.04;
        c.globalAlpha = 0.1 + k * 0.1; c.fillStyle = rc(j * 3 + t * 6);
        c.beginPath(); c.moveTo(160, 92); c.lineTo(160 + Math.cos(a - w) * 320, 92 + Math.sin(a - w) * 320); c.lineTo(160 + Math.cos(a + w) * 320, 92 + Math.sin(a + w) * 320); c.fill();
      }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';

      // heart fireworks on every beat
      if (bi !== S.lastBeat) {
        S.lastBeat = bi;
        const cx = 40 + Math.random() * 240, cy = 20 + Math.random() * 80, col = Math.random() * 16;
        for (let j = 0; j < 12 + p * 12; j++) {
          const a = j / 12 * TAU, v = 50 + Math.random() * 40;
          S.fw.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col: col + j });
        }
      }
      S.fw = S.fw.filter(f => f.life > 0);
      for (const f of S.fw) {
        f.life -= e.dt * 0.9; f.x += f.vx * e.dt; f.y += f.vy * e.dt; f.vy += 40 * e.dt; f.vx *= 0.99;
        c.globalAlpha = Math.min(1, f.life * 1.5);
        sprite(c, HEART, { h: rc(f.col), w: F.cream }, f.x - 4, f.y - 4, 1);
      }
      c.globalAlpha = 1;

      kaleido(c, S.fx, 12 + 4 * Math.floor(p * 1.99), t * 0.4, 0.2 + 0.3 * p, t * 0.2);
      waveRows(c, 3 + p * 8, 0.05, t * 4);
      echo(c, S.fx, 1.05 + p * 0.04, 0.03, 0.15 + p * 0.2);

      // two giant beings of colour, mirrored, dancing apart (on top, so they stay sharp)
      const sc = 4, up = bi % 2 === 0, jump = Math.round(k * 4);
      for (const cx of [84, 236]) for (let r = 54; r >= 30; r -= 8) glow(c, cx, 92, r, F.ink, 0.2);
      sprite(c, up ? DANCE_UP : DANCE_SIDE, GLOW(t * 4), 84 - 4 * sc, 92 - 8 * sc - jump, sc);
      sprite(c, up ? HER_DANCE : HER, GLOW(t * 4 + 8), 236 - 4 * sc, 92 - 8 * sc - jump, sc, true);
      if (!e.calm && e.bp < 0.08) { c.globalAlpha = 0.15 + p * 0.25; rect(c, 0, 0, W, H, F.cream); c.globalAlpha = 1; }

      // the end: two whole hearts fly off in opposite directions, into the light
      const fly = smooth(clamp((e.lt - (e.dur - 8)) / 4, 0, 1));
      if (fly > 0) {
        const hs = 3;
        sprite(c, HEART, HC, 160 - fly * 200 - 4.5 * hs, 84 - fly * 30, hs);
        sprite(c, HEART, HC, 160 + fly * 200 - 4.5 * hs, 84 - fly * 30, hs);
      }
      const bloom = smooth(clamp((e.lt - (e.dur - 5)) / 1.8, 0, 1));
      if (bloom > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 160, 92, 20 + bloom * 240, F.cream, bloom); c.restore(); }
    },
  });

  VibeReels.register({
    slug: 'eventually',
    title: 'Eventually',
    artist: 'Tame Impala',
    album: 'Currents (2015)',
    spotify: 'https://open.spotify.com/track/5M4yti0QxgqJieUYaEXcpw',
    bpm: 120,   // approximate; press T to tap the real tempo in
    trip: 4,
    cover: 250,
    accent: '#ff7a8a',
    blurb: 'The heart story, continued. A storm, a goodbye on a floating island, a river that forks, days flying by while each half-heart heals. Then both of them, whole and happier.',
    dither: 30,
    groove: [1, 0, .3, 0, .9, 0, .4, .2, 1, 0, .3, .2, .9, .2, .5, .3],
    palette: Object.values(F).concat(R),
    cycleFrom: Object.keys(F).length,
    scenes,
  });
})();
