/* Past Life: Tame Impala (Currents, 2015) · trip level 4
 *
 * The present is grey and ordinary; the past is in full colour, and it keeps
 * leaking in. Errands in a monochrome city, a red light with someone glowing in
 * the next car, flashbacks on a film strip, a phone that won't stop ringing, and
 * finally the two lives split by a spinning seam until he meets his past self.
 * No lyrics on screen.
 *
 * Intensity rises the whole way (G = t / total):
 *   errands     a grey street; a coloured ghost flickers in the shop windows
 *   red light   rain slows, stops in mid-air, and falls upward; the car alongside glows
 *   flashback   film frames of bright memories; the strip waves, doubles, spins
 *   the call    a ringing phone floods the dark room with colour
 *   past life   present and past split by a turning seam; the past keeps growing
 *               until it swallows the present, and the two of him merge
 *
 * Scene lengths add up to the track's 3:48. Boundaries are approximate.
 */
(() => {
  const { PX, kit } = VibeReels;
  const { W, H, rect, circle, sprite, clamp, smooth, hash, rng, ramp } = PX;
  const { TAU, STAND, WALK, DANCE_UP, DANCE_SIDE, HEART, glow,
    spriteBuf, rotSprite, makeHalf, drawPlasma, makeFx, waveRows, kaleido, echo } = kit;

  const F = {
    ink: '#07070b', night: '#121420', deep: '#20232f', dim: '#3a3e4c', grey: '#6b7080', pale: '#a9adb8',
    cream: '#f4efe4', skin: '#ffb08a', hair: '#7a3b2e', jacket: '#5ee6d0', navy: '#1f4f8a',
    red: '#e0404a', amber: '#ffb02e',
  };
  // the past, in vivid memory colours (cycles)
  const R = ['#ff3d7f', '#ff6b4a', '#ff9e3d', '#ffd23f', '#c6f04f', '#5fe08a', '#2fd6c4', '#2fa8f0',
    '#4a6ff0', '#7a4ff0', '#b04ff0', '#e04fd0', '#ff7ab8', '#ffb3a0'];
  const N = R.length;
  const rc = i => R[((Math.floor(i) % N) + N) % N];
  const WHEEL = ramp(R.concat([R[0]]));
  const GREY = ramp([F.ink, F.night, F.deep, F.dim, F.grey, F.dim, F.deep, F.night, F.ink]);
  const mixRamp = (A, B, f) => A.map((v, i) => v + (B[i] - v) * f);
  const FIG = { h: F.hair, s: F.skin, j: F.jacket, p: F.navy, b: F.cream };
  const GREYFIG = { h: F.dim, s: F.pale, j: F.grey, p: F.deep, b: F.pale };
  const GLOW = k => ({ h: rc(k), s: rc(k + 3), j: rc(k + 6), p: rc(k + 9), b: F.cream });
  const SIL = col => ({ h: col, s: col, j: col, p: col, b: col });

  const CAR = [
    '......cccccccccc......',
    '.....cgggcgwwgggc.....',
    '....cggggcgwwwgggc....',
    '..cccccccccccccccccc..',
    '.ccccccccccccccccccccf',
    'lccccccccccccccccccccc',
    'ccctttcccccccccctttccc',
    '...tkt..........tkt...',
    '....t............t....',
  ];

  const G = e => clamp(e.t / e.total, 0, 1);
  const I = e => 0.2 + 0.8 * G(e);
  const cycAt = e => Math.floor(e.t * 0.4 + 11 * e.total * Math.pow(Math.max(0, G(e) - 0.25), 2));
  const chromaAt = e => Math.round(G(e) * 3) + (e.kick > 0.85 && G(e) > 0.3 ? 1 : 0);
  function halo(c, x, y, r) { for (let k = r; k >= r * 0.5; k -= 6) glow(c, x, y, k, F.ink, 0.2); }

  // a little vivid memory, drawn into a frame
  function memory(c, kind, x, y, w, h, t) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    const cx = x + w / 2, cy = y + h / 2;
    if (kind === 0) {          // sunset at the beach
      for (let j = 0; j < h; j += 3) rect(c, x, y + j, w, 3, rc(j / 6 + 1));
      circle(c, cx, y + h * 0.55, 10, R[3]);
      for (let j = y + h * 0.65; j < y + h; j += 3) rect(c, x, j, w, 2, rc(7 + (j - y) / 4 + t * 2));
    } else if (kind === 1) {   // the two of them, dancing
      rect(c, x, y, w, h, R[9]);
      for (let k = 0; k < 6; k++) glow(c, x + hash(k, 3) * w, y + hash(k, 4) * h * 0.5, 4, rc(k * 2 + t * 3), 0.6);
      const up = Math.floor(t * 2) % 2;
      sprite(c, up ? DANCE_UP : DANCE_SIDE, FIG, cx - 20, cy - 12, 2);
      sprite(c, up ? DANCE_SIDE : DANCE_UP, { h: '#2b1a14', s: F.skin, j: R[0], p: R[0], b: F.cream }, cx + 4, cy - 12, 2, true);
    } else if (kind === 2) {   // fireworks
      rect(c, x, y, w, h, F.ink);
      for (let k = 0; k < 3; k++) {
        const fx = x + 16 + k * 24, fy = y + 18 + (k % 2) * 10, r = ((t * 14 + k * 7) % 18);
        for (let j = 0; j < 10; j++) { const a = j * TAU / 10; rect(c, fx + Math.cos(a) * r, fy + Math.sin(a) * r, 2, 2, rc(k * 4 + j)); }
      }
    } else if (kind === 3) {   // a big, whole heart
      rect(c, x, y, w, h, R[11]);
      glow(c, cx, cy, 20, R[3], 0.5);
      sprite(c, HEART, { h: R[0], w: F.cream }, cx - 13, cy - 12, 3);
    } else {                   // a ferris wheel at night
      rect(c, x, y, w, h, R[8]);
      c.strokeStyle = F.cream; c.lineWidth = 1;
      c.beginPath(); c.arc(cx, cy, 20, 0, TAU); c.stroke();
      for (let j = 0; j < 8; j++) {
        const a = t * 0.8 + j * TAU / 8;
        c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20); c.stroke();
        rect(c, cx + Math.cos(a) * 20 - 2, cy + Math.sin(a) * 20 - 1, 4, 4, rc(j * 2));
      }
    }
    c.restore();
  }

  const scenes = [];

  // 1 ── ERRANDS ──────────────────────────────────────────────────────────
  scenes.push({
    caption: 'errands', dur: 40, cycle: cycAt, chroma: chromaAt,
    enter(c, e) {
      const r = rng(23);
      const shops = []; for (let x = 0; x < 900; x += 72 + (r() * 20 | 0)) shops.push({ x, w: 60 + (r() * 10 | 0), h: 70 + r() * 40, ghost: r() < 0.55, c: r() * N });
      Object.assign(e.S, { fx: makeFx(), x: 0, shops, rain: Array.from({ length: 120 }, () => ({ x: r() * W, y: r() * H, v: 140 + r() * 80 })) });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e);
      S.x += 26 * e.dt;
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, F.night); g.addColorStop(1, F.dim);
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (const s of S.shops) {
        const x = ((s.x - S.x) % 900 + 900) % 900 - 80;
        if (x > W || x + s.w < 0) continue;
        rect(c, x, 150 - s.h, s.w, s.h, F.deep);
        for (let wy = 150 - s.h + 6; wy < 104; wy += 10) for (let wx = x + 6; wx < x + s.w - 6; wx += 12) rect(c, wx, wy, 6, 6, hash(wx + S.x | 0, wy) < 0.3 ? F.pale : F.night);
        // awning and shop window
        for (let k = 0; k < s.w; k += 6) rect(c, x + k, 108, 3, 6, F.grey);
        rect(c, x + 6, 118, s.w - 12, 30, F.night);
        rect(c, x + 6, 118, s.w - 12, 2, F.pale);
        // the past, flickering in the glass
        const on = s.ghost && hash(Math.floor(t * (1 + i * 3)), s.x) < 0.25 + i * 0.6;
        if (on) {
          glow(c, x + s.w / 2, 134, 10 + i * 8, rc(s.c + t), 0.25 + i * 0.3);
          sprite(c, STAND, SIL(rc(s.c + t * (0.5 + p))), x + s.w / 2 - 8, 120, 2, true);
        }
      }
      rect(c, 0, 148, W, 32, F.dim); rect(c, 0, 148, W, 2, F.grey);
      for (let x = -(S.x * 2 % 30); x < W; x += 30) rect(c, x, 162, 14, 1, F.deep);
      // puddle reflections pick up colour as it goes
      for (let k = 0; k < 4; k++) {
        const px = ((k * 97 - S.x * 2) % 400 + 400) % 400 - 40;
        rect(c, px, 166, 30, 3, p > 0.3 ? rc(k * 3 + t) : F.grey);
      }
      for (const d of S.rain) {
        d.y += d.v * e.dt; d.x -= 20 * e.dt; if (d.y > H) { d.y = -4; d.x = Math.random() * W; }
        rect(c, d.x, d.y, 1, 3, F.grey);
      }
      // him, on his errands, bag in hand
      sprite(c, WALK[Math.floor(e.beat * 2) % 4], GREYFIG, 110, 118, 2);
      rect(c, 124, 136, 6, 7, F.pale);

      waveRows(c, i * 2, 0.05, t * 1.3);
      echo(c, S.fx, 1.004, 0, 0.05 + 0.1 * i);
    },
  });

  // 2 ── RED LIGHT ────────────────────────────────────────────────────────
  scenes.push({
    caption: 'red light', dur: 45, cycle: cycAt, chroma: chromaAt,
    enter(c, e) {
      const r = rng(5);
      Object.assign(e.S, { fx: makeFx(), rain: Array.from({ length: 220 }, () => ({ x: r() * W, y: r() * H, v: 120 + r() * 100, c: r() * N })) });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), k = e.kick;
      rect(c, 0, 0, W, H, F.night);
      // skyline + wet road
      for (let x = 0; x < W; x += 26) rect(c, x, 40 + hash(x) * 40, 24, 100, F.deep);
      // a neon sign buzzing on the corner
      const neon = hash(Math.floor(t * 6)) < 0.9 ? 1 : 0.3;
      glow(c, 110, 62, 22, R[0], 0.25 * neon); rect(c, 88, 56, 44, 12, F.night);
      c.globalAlpha = neon; for (let x = 92; x < 128; x += 6) rect(c, x, 60, 4, 4, R[0]); c.globalAlpha = 1;
      rect(c, 0, 112, W, 68, F.ink);
      const lightCol = p > 0.8 ? rc(t * 8) : F.red;
      // neon reflections smear down the wet road
      for (let y = 114; y < H; y += 2) {
        c.globalAlpha = 0.3 * (1 - (y - 114) / 70);
        rect(c, 284 + Math.sin(y * 0.4 + t * 3) * 3, y, 8, 2, lightCol);
        rect(c, 140 + Math.sin(y * 0.3 + t * 2) * 4, y, 34, 2, rc(5 + t));
      }
      c.globalAlpha = 1;
      // the traffic light
      rect(c, 286, 30, 3, 90, F.dim); rect(c, 280, 24, 14, 34, F.deep);
      glow(c, 287, 31, 8 + k * 4, lightCol, 0.4); circle(c, 287, 31, 3, lightCol);
      circle(c, 287, 41, 3, F.dim); circle(c, 287, 51, 3, F.dim);

      // the car alongside (far lane), glowing with someone from the past
      const aura = 0.2 + 0.5 * i;
      glow(c, 196, 106, 30 + k * 8, rc(t), aura * 0.7);
      glow(c, 186, 102, 12, rc(t + 3), aura);
      sprite(c, CAR, { c: F.dim, g: F.night, w: rc(t * 2), f: F.cream, l: F.red, t: F.ink, k: F.pale }, 152, 96, 2);
      // our car (near lane), grey, him at the wheel
      sprite(c, CAR, { c: F.grey, g: F.night, w: F.skin, f: F.cream, l: F.red, t: F.ink, k: F.pale }, 40, 120, 3);
      rect(c, 70, 125, 3, 3, F.hair);

      // rain slows, hangs in the air, then falls upward
      const dir = Math.cos(smooth(p) * Math.PI);
      for (const d of S.rain) {
        d.y += d.v * dir * e.dt;
        if (d.y > H) d.y -= H + 4; if (d.y < -4) d.y += H + 4;
        const col = dir < 0.2 ? rc(d.c + t * 2) : F.grey;
        rect(c, d.x, d.y, 1, Math.max(1, Math.abs(dir) * 4), col);
      }
      waveRows(c, i * 3, 0.05, t * 1.6);
      echo(c, S.fx, 1.006, 0, 0.1 + 0.15 * i);
    },
  });

  // 3 ── FLASHBACK ────────────────────────────────────────────────────────
  scenes.push({
    caption: 'flashback', dur: 45, cycle: cycAt, chroma: chromaAt,
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), a: 0, b: 0 }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), k = e.kick;
      rect(c, 0, 0, W, H, F.ink);
      // projector beam
      c.globalAlpha = 0.08 + k * 0.05; c.fillStyle = F.cream;
      c.beginPath(); c.moveTo(0, 90); c.lineTo(W, 20); c.lineTo(W, 160); c.fill(); c.globalAlpha = 1;

      const strip = (y0, off, dir, wave) => {
        for (let j = -1; j < 6; j++) {
          const fx = ((j * 84 + dir * off) % 504 + 504) % 504 - 92;
          const fy = y0 + Math.sin(fx * 0.02 + t * 2) * wave;
          rect(c, fx, fy, 84, 72, F.night);
          for (let s = 4; s < 84; s += 10) { rect(c, fx + s, fy + 3, 5, 4, F.pale); rect(c, fx + s, fy + 65, 5, 4, F.pale); }
          memory(c, ((j + Math.floor((dir * off) / 504) * 6) % 5 + 5) % 5, fx + 4, fy + 10, 76, 52, t);
        }
      };
      S.a += (30 + i * 110) * e.dt;
      const wave = smooth(clamp((p - 0.2) / 0.4, 0, 1)) * 14;
      if (p < 0.75) strip(54, S.a, -1, wave);
      if (p > 0.4 && p < 0.75) strip(-20 + (p - 0.4) * 40, S.a * 1.3, 1, wave);
      if (p >= 0.75) {
        // the strip wraps into a spinning reel of memories
        const q = (p - 0.75) / 0.25;
        for (let j = 0; j < 8; j++) {
          const a = t * (0.6 + q) + j * TAU / 8, rr = 70 + q * 20;
          const fx = 160 + Math.cos(a) * rr * 1.4 - 30, fy = 90 + Math.sin(a) * rr - 20;
          rect(c, fx - 2, fy - 2, 64, 44, F.pale);
          memory(c, j % 5, fx, fy, 60, 40, t);
        }
        circle(c, 160, 90, 16, F.dim); circle(c, 160, 90, 5, F.ink);
      }
      // grain and scratches
      for (let n = 0; n < 60 + i * 120; n++) rect(c, Math.random() * W, Math.random() * H, 1, 1, Math.random() < 0.5 ? F.cream : F.ink);
      if (Math.random() < 0.3 + i * 0.4) rect(c, Math.random() * W, 0, 1, H, F.pale);
      if (e.bp < 0.05 && !e.calm) { c.globalAlpha = 0.12; rect(c, 0, 0, W, H, F.cream); c.globalAlpha = 1; }

      kaleido(c, S.fx, 6, t * 0.1, clamp((p - 0.7) * 1.2, 0, 0.35), 0);
      waveRows(c, i * 3, 0.05, t * 2);
      echo(c, S.fx, 1.01, 0, 0.12 + 0.18 * i);
    },
  });

  // 4 ── THE CALL ─────────────────────────────────────────────────────────
  scenes.push({
    caption: 'the call', dur: 40, cycle: cycAt, chroma: chromaAt,
    shake: e => (e.beat % 4 < 2 && e.kick > 0.6 ? 1 + Math.round(e.p * 2) : 0),
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), P: makeHalf(), rings: [], lastBeat: -1 }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), k = e.kick;
      const ringing = e.beat % 4 < 2;
      // colour floods out of the phone, wider every second
      drawPlasma(S.P, t * 0.8, mixRamp(GREY, WHEEL, 0.6 + 0.4 * p), { folds: 8, spin: 0.15 + p * 0.3, twist: 0.015, zoom: 1.2, shift: 0.04, pull: k * 2 });
      rect(c, 0, 0, W, H, F.night);
      const fr = 90 + smooth(p) * 200 + k * 8;
      c.save(); c.beginPath(); c.arc(160, 110, fr, 0, TAU); c.clip();
      c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);
      c.restore();
      // shock rings on every ring
      const bi = Math.floor(e.beat);
      if (ringing && bi !== S.lastBeat) { S.lastBeat = bi; S.rings.push({ r: 12, c: bi * 2 }); }
      S.rings = S.rings.filter(q => q.r < 260);
      for (const q of S.rings) {
        q.r += (60 + i * 60) * e.dt;
        c.globalAlpha = (1 - q.r / 260) * (0.4 + 0.4 * i); c.strokeStyle = rc(q.c); c.lineWidth = 2;
        c.beginPath(); c.ellipse(160, 110, q.r * 1.3, q.r, 0, 0, TAU); c.stroke();
      }
      c.globalAlpha = 1;
      // the coiled cord, unwinding into a spiral
      c.strokeStyle = F.red; c.lineWidth = 1; c.beginPath();
      for (let s = 0; s < 1; s += 0.004) {
        const a = s * TAU * (6 + p * 4) + t, rr = 20 + s * (30 + smooth(p) * 150);
        const x = 160 + Math.cos(a) * rr * 1.3, y = 110 + Math.sin(a) * rr * 0.7;
        s ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.stroke();
      kaleido(c, S.fx, 6, t * 0.1, 0.35 + 0.1 * p, t * 0.05);
      // table + phone (rattling while it rings)
      rect(c, 100, 126, 120, 6, F.dim); rect(c, 108, 132, 4, 48, F.deep); rect(c, 208, 132, 4, 48, F.deep);
      const jx = ringing ? Math.round(Math.sin(t * 60) * 1.5) : 0;
      halo(c, 160, 114, 26);
      c.fillStyle = F.red;
      c.beginPath(); c.moveTo(142 + jx, 126); c.lineTo(178 + jx, 126); c.lineTo(172 + jx, 108); c.lineTo(148 + jx, 108); c.fill();
      circle(c, 160 + jx, 116, 7, F.cream); circle(c, 160 + jx, 116, 3, F.red);
      rect(c, 140 + jx, 102 - (ringing ? 2 : 0), 40, 5, F.red); rect(c, 138 + jx, 104 - (ringing ? 2 : 0), 6, 5, F.red); rect(c, 176 + jx, 104 - (ringing ? 2 : 0), 6, 5, F.red);
      if (ringing) for (let j = 0; j < 3; j++) { c.strokeStyle = F.amber; c.beginPath(); c.arc(160 + jx, 100, 10 + j * 5, -2.6, -0.5); c.stroke(); }
      // him, frozen, watching it ring
      sprite(c, STAND, p > 0.5 ? FIG : GREYFIG, 50, 120, 2, false);

      waveRows(c, 1 + i * 4, 0.05, t * 2.2);
      echo(c, S.fx, 1.015, 0.004, 0.15 + 0.2 * i);
    },
  });

  // 5 ── PAST LIFE ────────────────────────────────────────────────────────
  scenes.push({
    caption: 'past life', dur: 58, cycle: cycAt,
    chroma: e => Math.max(2, chromaAt(e)),
    shake: e => (e.kick > 0.8 && e.p > 0.4 ? 1 + Math.round(e.p * 2) : 0),
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), P: makeHalf(), Q: makeHalf(), buf: spriteBuf() }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, k = e.kick, bi = Math.floor(e.beat);
      // the present: a grey city, still turning in grey plasma
      drawPlasma(S.Q, t * 0.4, GREY, { folds: 4, spin: 0.05, twist: 0.006, zoom: 1.6, shift: 0.02 });
      c.drawImage(S.Q.sc, 0, 0, 160, 90, 0, 0, W, H);
      for (let x = 0; x < W; x += 22) rect(c, x, 100 + hash(x) * 30, 20, 80, F.deep);
      // the past: full colour, on the far side of a turning seam
      drawPlasma(S.P, t * (0.8 + p), WHEEL, { folds: 8, spin: 0.3 + p * 0.4, twist: 0.015 + p * 0.01, zoom: 1.2 - p * 0.4, shift: 0.05 + p * 0.04, pull: k * 2 });
      // the seam turns, and the past's side keeps growing until it swallows the present
      const th = t * (0.15 + p * 0.9), ux = Math.cos(th), uy = Math.sin(th);
      const off = 60 + smooth(p) * 340, bx = 160 + uy * off, by = 90 - ux * off;
      c.save(); c.beginPath();
      c.moveTo(bx - ux * 500, by - uy * 500); c.lineTo(bx + ux * 500, by + uy * 500);
      c.lineTo(bx + ux * 500 - uy * 900, by + uy * 500 + ux * 900); c.lineTo(bx - ux * 500 - uy * 900, by - uy * 500 + ux * 900);
      c.closePath(); c.clip();
      c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);
      c.restore();
      // the seam itself
      c.strokeStyle = F.cream; c.lineWidth = 2;
      c.beginPath(); c.moveTo(bx - ux * 500, by - uy * 500); c.lineTo(bx + ux * 500, by + uy * 500); c.stroke();

      kaleido(c, S.fx, 6 + 2 * Math.floor(p * 3.99), t * (0.1 + p * 0.3), 0.45 + 0.25 * p, t * 0.12);
      waveRows(c, 2 + p * 7 + e.bass * 3, 0.05, t * 3);
      echo(c, S.fx, 1.02 + p * 0.04, 0.01 + p * 0.02, 0.2 + 0.25 * p);

      // him and his past self, mirrored across the middle, drawing together
      const gap = 70 * (1 - smooth(clamp((p - 0.3) / 0.55, 0, 1)));
      const up = bi % 2 === 0, jump = Math.round(k * 4);
      halo(c, 160 - gap, 96, 40); halo(c, 160 + gap, 96, 40);
      sprite(c, up ? DANCE_UP : DANCE_SIDE, GREYFIG, 160 - gap - 12, 72 - jump, 3);
      sprite(c, up ? DANCE_UP : DANCE_SIDE, GLOW(t * 4), 160 + gap - 12, 72 - jump, 3, true);
      if (gap < 4) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 160, 96, 30 + k * 10, rc(t * 4), 0.4); c.restore(); }
      if (!e.calm && e.bp < 0.06 && p > 0.4) { c.globalAlpha = 0.1 + p * 0.2; rect(c, 0, 0, W, H, F.cream); c.globalAlpha = 1; }
      const bloom = smooth(clamp((e.lt - (e.dur - 5)) / 3, 0, 1));
      if (bloom > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 160, 90, 20 + bloom * 240, F.cream, bloom); c.restore(); }
    },
  });

  VibeReels.register({
    slug: 'past-life',
    title: 'Past Life',
    artist: 'Tame Impala',
    album: 'Currents (2015)',
    spotify: 'https://open.spotify.com/track/4a9fW33mYR8LhXBOLUhbfF',
    bpm: 116,   // approximate; press T to tap the real tempo in
    trip: 4,
    cover: 200,
    accent: '#ff3d7f',
    blurb: 'A grey, ordinary present with a full-colour past leaking in: a ghost in the shop windows, rain that falls upward at a red light, flashbacks on film, a phone that will not stop ringing.',
    dither: 30,
    groove: [1, 0, .3, 0, .9, 0, .3, .2, 1, 0, .3, .2, .9, .2, .4, .3],
    palette: Object.values(F).concat(R),
    cycleFrom: Object.keys(F).length,
    scenes,
  });
})();
