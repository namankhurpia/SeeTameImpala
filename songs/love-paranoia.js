/* Love/Paranoia: Tame Impala (Currents, 2015) · trip level 3
 *
 * Love, and the 3 a.m. doubt that creeps in with it. Awake by the glow of a
 * phone while she sleeps; shadows grow, eyes open in the dark, thoughts spiral.
 * Then the eyes blink into hearts, one by one, and the dark turns warm.
 * No lyrics on screen.
 *
 * Intensity rises the whole way (G = t / total):
 *   3 am       a dark bedroom; he's awake, lit by the phone; she's asleep
 *   what if    shadows creep from the corners, eyes open, the phone keeps buzzing
 *   spiral     the room tilts; phones, eyes, clocks and hearts spiral round him
 *   love       every eye blinks into a heart; the two of them float up into a
 *              blooming heart mandala
 *
 * Scene lengths add up to the track's 3:06. Boundaries are approximate.
 */
(() => {
  const { PX, kit } = VibeReels;
  const { W, H, rect, circle, sprite, clamp, smooth, hash, rng, ramp } = PX;
  const { TAU, STAND, SIT, HEART, makeStars, drawStars, glow, spriteBuf, rotSprite,
    makeHalf, drawPlasma, makeFx, waveRows, kaleido, echo } = kit;

  const F = {
    ink: '#06050f', night: '#0b0a1a', deep: '#171633', dim: '#2a2850', moon: '#dfe6ff', cream: '#fff4ea',
    skin: '#ffb08a', hair: '#7a3b2e', jacket: '#5ee6d0', navy: '#1f4f8a', hair2: '#2b1a14', dress: '#f28fb8', phone: '#8fd8ff',
  };
  // dreamy wheel, indigo → rose → peach (cycles)
  const R = ['#2a2a8a', '#4a3ab8', '#7a4ad0', '#a85ad8', '#d86ac8', '#ff7ab0', '#ff9aa0', '#ffb890',
    '#ffd8a0', '#f0e8b8', '#b8e0d8', '#7ac8e0', '#5a98e0', '#3a60c8'];
  const N = R.length;
  const rc = i => R[((Math.floor(i) % N) + N) % N];
  const WHEEL = ramp(R.concat([R[0]]));
  const DUSK = ramp([F.ink, F.night, F.deep, F.dim, F.deep, F.night, F.ink]);
  const mixRamp = (A, B, f) => A.map((v, i) => v + (B[i] - v) * f);
  const FIG = { h: F.hair, s: F.skin, j: F.jacket, p: F.navy, b: F.cream };
  const PC = { h: F.hair2, s: F.skin, d: F.dress, b: F.cream };
  const HER = [
    '..hhhh..', '.hhhhhh.', 'hhhsshhh', 'hhhsssh.', 'hhhsss..', 'hh.ss...', 'h.dddd..', '.dddddd.',
    '.dddddd.', '.sddddds', '..dddd..', '.dddddd.', 'dddddddd', '..s..s..', '..b..b..',
  ];
  // tiny 3x5 digits for the bedside clock
  const DIG = {
    0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['###', '..#', '###', '#..', '###'],
    3: ['###', '..#', '###', '..#', '###'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '###', '..#', '###'],
    6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '..#', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'],
    9: ['###', '#.#', '###', '..#', '###'], ':': ['.', '#', '.', '#', '.'],
  };
  const QM = ['.##.', '#..#', '..#.', '.#..', '....', '.#..'];
  function digits(c, str, x, y, s, col) {
    for (const ch of str) { const g = DIG[ch]; sprite(c, g, { '#': col }, x, y, s); x += (g[0].length + 1) * s; }
  }

  const G = e => clamp(e.t / e.total, 0, 1);
  const I = e => 0.15 + 0.85 * G(e);
  const cycAt = e => Math.floor(e.t * 0.3 + 10 * e.total * Math.pow(Math.max(0, G(e) - 0.35), 2));
  const chromaAt = e => Math.round(G(e) * 3) + (e.kick > 0.85 && G(e) > 0.4 ? 1 : 0);
  function halo(c, x, y, r) { for (let k = r; k >= r * 0.5; k -= 6) glow(c, x, y, k, F.ink, 0.2); }

  // an eye in the dark: opens, blinks, and watches (lx, ly)
  function eye(c, x, y, s, open, lx, ly, iris) {
    if (open < 0.15) { rect(c, x - 3 * s, y, 6 * s, Math.max(1, s / 2), F.dim); return; }
    c.fillStyle = F.cream; c.beginPath(); c.ellipse(x, y, 3.5 * s, 2 * s * open, 0, 0, TAU); c.fill();
    const a = Math.atan2(ly - y, lx - x), px = x + Math.cos(a) * s * 1.4, py = y + Math.sin(a) * s * 0.6 * open;
    circle(c, px, py, 1.3 * s * Math.min(1, open + 0.3), iris);
    rect(c, px - s * 0.4, py - s * 0.4, Math.max(1, s * 0.8), Math.max(1, s * 0.8), F.ink);
  }
  function room(c, t, i, S) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, F.night); g.addColorStop(1, F.deep);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // the window, moon and curtains
    rect(c, 216, 22, 72, 58, F.dim); rect(c, 218, 24, 68, 54, F.ink);
    c.save(); c.beginPath(); c.rect(218, 24, 68, 54); c.clip();
    drawStars(c, S.stars, t, F.moon, F.dim);
    glow(c, 266, 42, 12, F.moon, 0.2); circle(c, 266, 42, 7, F.moon);
    c.restore();
    rect(c, 251, 24, 2, 54, F.dim);
    const sw = Math.sin(t * 0.7) * (1 + i * 2);
    rect(c, 208 + sw, 18, 10, 70, R[1]); rect(c, 286 - sw, 18, 10, 70, R[1]);
    // moonlight on the floor
    c.globalAlpha = 0.08; c.fillStyle = F.moon;
    c.beginPath(); c.moveTo(218, 78); c.lineTo(286, 78); c.lineTo(250, 170); c.lineTo(150, 170); c.fill(); c.globalAlpha = 1;
    rect(c, 0, 150, W, 30, F.night);
  }
  function bed(c) {
    rect(c, 40, 118, 150, 28, F.dim); rect(c, 34, 98, 8, 52, F.deep); rect(c, 186, 112, 6, 38, F.deep);
    rect(c, 44, 112, 30, 10, F.cream);
  }

  const scenes = [];

  // 1 ── 3 AM ─────────────────────────────────────────────────────────────
  scenes.push({
    caption: '3 am', dur: 40, cycle: cycAt, chroma: chromaAt,
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), buf: spriteBuf(), buf2: spriteBuf(), stars: makeStars(40, 13, 80) }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e);
      room(c, t, i, S);
      bed(c);
      // her, asleep (breathing); him, awake with the phone
      rotSprite(c, S.buf2, HER, PC, 92, 112 + Math.sin(t * 1.2) * 0.5, 2, -Math.PI / 2);
      rotSprite(c, S.buf, STAND, FIG, 140, 112, 2, -Math.PI / 2);
      rect(c, 60, 118, 128, 10, R[1]);   // the blanket
      // phone glow on his face
      const fl = 0.8 + 0.2 * Math.sin(t * 9) * Math.sin(t * 2.3);
      glow(c, 132, 104, 16 + i * 10, F.phone, (0.15 + 0.15 * i) * fl);
      rect(c, 126, 100, 6, 9, F.ink); rect(c, 127, 101, 4, 7, F.phone);
      // the bedside clock
      rect(c, 196, 132, 24, 18, F.deep); rect(c, 194, 128, 28, 4, F.dim);
      const min = Math.floor(e.lt / 6);
      digits(c, `3:${String(min).padStart(2, '0')}`, 198, 136, 1, R[5]);
      glow(c, 207, 139, 10, R[5], 0.12);
      // the corners already darkening
      const cr = p * 40;
      for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) glow(c, x, y, 20 + cr, F.ink, 0.5);
      waveRows(c, i * 1.5, 0.05, t);
      echo(c, S.fx, 1.003, 0, 0.05 + 0.1 * i);
    },
  });

  // 2 ── WHAT IF ──────────────────────────────────────────────────────────
  scenes.push({
    caption: 'what if', dur: 40, cycle: cycAt, chroma: chromaAt,
    enter(c, e) {
      const r = rng(9), eyes = [];
      while (eyes.length < 30) {
        const x = 10 + r() * 300, y = 8 + r() * 140;
        if (x > 30 && x < 200 && y > 90) continue;   // keep the bed clear
        eyes.push({ x, y, s: 1 + Math.floor(r() * 3), at: r(), p: r() * 10, iris: Math.floor(r() * N) });
      }
      eyes.sort((a, b) => a.at - b.at);
      Object.assign(e.S, { fx: makeFx(), stars: makeStars(40, 13, 80), eyes, notes: [], lastBeat: -1, pulses: [] });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), k = e.kick;
      room(c, t, i, S);
      bed(c);
      sprite(c, HER, PC, 66, 104, 2, true);
      rect(c, 60, 118, 128, 10, R[1]);
      // shadows creeping in from every edge
      const reach = 30 + smooth(p) * 90;
      c.fillStyle = F.ink;
      for (const [cx, cy] of [[0, 0], [W, 0], [0, H], [W, H], [160, -20]]) {
        c.beginPath();
        for (let a = 0; a <= TAU; a += 0.2) {
          const rr = reach * (0.7 + 0.3 * Math.sin(a * 5 + t * 1.3 + cx)) + Math.sin(a * 11 - t * 2) * 6;
          const x = cx + Math.cos(a) * rr * 1.3, y = cy + Math.sin(a) * rr;
          a ? c.lineTo(x, y) : c.moveTo(x, y);
        }
        c.globalAlpha = 0.85; c.fill();
      }
      c.globalAlpha = 1;
      // him sitting up, phone buzzing
      halo(c, 150, 116, 26);
      sprite(c, SIT, FIG, 138, 96, 2);
      const buzz = e.beat % 2 < 0.3 ? Math.round(Math.sin(t * 80)) : 0;
      glow(c, 152, 104, 14 + i * 8, F.phone, 0.25 + 0.15 * i);
      rect(c, 150 + buzz, 100, 6, 9, F.ink); rect(c, 151 + buzz, 101, 4, 7, F.phone);
      const bi = Math.floor(e.beat);
      if (bi !== S.lastBeat) {
        S.lastBeat = bi;
        if (bi % 2 === 0) S.notes.push({ x: 156, y: 98, c: bi });
        S.pulses.push({ r: 4 });
      }
      S.notes = S.notes.filter(n => n.y > -10);
      for (const n of S.notes) {
        n.y -= (14 + i * 20) * e.dt; n.x += Math.sin(n.y * 0.1) * 0.4;
        rect(c, n.x, n.y, 12, 5, rc(n.c)); rect(c, n.x + 2, n.y + 2, 6, 1, F.cream);
      }
      // his heartbeat
      S.pulses = S.pulses.filter(q => q.r < 40);
      for (const q of S.pulses) { q.r += 50 * e.dt; c.globalAlpha = (1 - q.r / 40) * (0.3 + 0.4 * i); c.strokeStyle = R[5]; c.beginPath(); c.arc(146, 106, q.r, 0, TAU); c.stroke(); }
      c.globalAlpha = 1;
      // eyes open in the dark, one by one, all watching him
      for (const ey of S.eyes) {
        if (ey.at > p * 1.15) continue;
        const appear = clamp((p * 1.15 - ey.at) * 8, 0, 1);
        const blink = Math.sin(t * 0.9 + ey.p) > 0.96 ? 0.1 : 1;
        eye(c, ey.x, ey.y, ey.s + 1, appear * blink, 146, 104, p > 0.5 ? rc(ey.iris + t) : R[ey.iris % 3]);
      }
      waveRows(c, i * 3, 0.05, t * 1.5);
      echo(c, S.fx, 1.006, 0, 0.1 + 0.15 * i);
    },
  });

  // 3 ── SPIRAL ───────────────────────────────────────────────────────────
  scenes.push({
    caption: 'spiral', dur: 50, cycle: cycAt, chroma: chromaAt,
    shake: e => (e.kick > 0.85 && e.p > 0.4 ? 1 : 0),
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), P: makeHalf(), buf: spriteBuf(), f: 0 }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), k = e.kick;
      drawPlasma(S.P, t * 0.6, mixRamp(DUSK, WHEEL, 0.15 + 0.55 * p), { folds: 3, spin: 0.2 + p * 0.3, twist: 0.03 + p * 0.02, zoom: 1.3, shift: 0.03 });
      c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);
      // the big heart behind him, beating
      const hs = 7 + Math.round(k * 2);
      glow(c, 160, 92, 40 + k * 12, R[5], 0.15 + 0.15 * i);
      sprite(c, HEART, { h: p > 0.5 ? rc(5 + t) : R[4], w: F.cream }, 160 - 4.5 * hs, 92 - 4 * hs, hs);
      // the thoughts, spiralling in
      S.f += (0.4 + p * 1.2) * e.dt;
      for (let j = 0; j < 36; j++) {
        const u = ((j / 36) + S.f * 0.2) % 1, rr = 190 * (1 - u) + 10, a = j * 2.4 + t * (0.4 + p * 0.8);
        const x = 160 + Math.cos(a) * rr * 1.3, y = 92 + Math.sin(a) * rr * 0.8, s = Math.max(1, Math.round(1 + (1 - u) * 2));
        const kind = j % 4, col = rc(j + t * (0.5 + p * 2));
        if (kind === 0) { rect(c, x - 2 * s, y - 3 * s, 4 * s, 7 * s, F.ink); rect(c, x - 1.5 * s, y - 2.5 * s, 3 * s, 5 * s, F.phone); }
        else if (kind === 1) eye(c, x, y, s, 0.8 + 0.2 * Math.sin(t * 3 + j), 160, 92, col);
        else if (kind === 2) sprite(c, HEART, { h: col, w: F.cream }, x - 4.5 * s / 2, y - 2 * s, Math.max(1, s / 2 | 0) || 1);
        else sprite(c, QM, { '#': col }, x - 2 * s, y - 3 * s, s);
      }
      kaleido(c, S.fx, 6, t * 0.1, clamp((p - 0.4) * 0.6, 0, 0.3), t * 0.05);
      waveRows(c, 1 + i * 3 + e.bass * 2, 0.05, t * 2);
      echo(c, S.fx, 1.015, 0.006, 0.15 + 0.2 * i);
      // him, curled up in the middle, the room turning around him
      halo(c, 160, 96, 30);
      rotSprite(c, S.buf, SIT, FIG, 160, 96, 3, Math.sin(t * 0.5) * (0.2 + p * 0.8));
    },
  });

  // 4 ── LOVE ─────────────────────────────────────────────────────────────
  scenes.push({
    caption: 'love', dur: 56, cycle: cycAt,
    chroma: e => Math.max(2, chromaAt(e)),
    shake: e => (e.kick > 0.8 && e.p > 0.45 ? 1 + Math.round(e.p) : 0),
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), P: makeHalf() }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, lt = e.lt, k = e.kick, bi = Math.floor(e.beat);
      drawPlasma(S.P, t * (0.6 + p), mixRamp(DUSK, WHEEL, 0.55 + 0.45 * p), { folds: 8, spin: 0.2 + p * 0.4, twist: 0.014 + p * 0.01, zoom: 1.2 - p * 0.4, shift: 0.04 + p * 0.04, pull: k * 2 });
      c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);
      c.globalAlpha = 0.3 * (1 - p); rect(c, 0, 0, W, H, F.ink); c.globalAlpha = 1;
      // warm rays
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 20; j++) {
        const a = t * 0.3 + j * TAU / 20;
        c.globalAlpha = 0.06 + k * 0.08 + p * 0.04; c.fillStyle = rc(5 + j + t * 2);
        c.beginPath(); c.moveTo(160, 88); c.lineTo(160 + Math.cos(a - 0.05) * 340, 88 + Math.sin(a - 0.05) * 340); c.lineTo(160 + Math.cos(a + 0.05) * 340, 88 + Math.sin(a + 0.05) * 340); c.fill();
      }
      c.restore();
      // rings of eyes, blinking into hearts one by one, then a turning mandala
      const turn = smooth(clamp(lt / 16, 0, 1));
      const rings = 3 + Math.floor(p * 3);
      for (let rI = 0; rI < rings; rI++) {
        const n = 8 + rI * 4, rr = 34 + rI * 24 + k * 3, rot = (rI % 2 ? 1 : -1) * t * (0.15 + p * 0.4);
        for (let j = 0; j < n; j++) {
          const a = rot + j * TAU / n, x = 160 + Math.cos(a) * rr * 1.35, y = 88 + Math.sin(a) * rr * 0.85;
          const idx = (rI * 13 + j * 7) % (n + rI * 4);
          if (idx / (n + rI * 4) < turn) {
            const s = rI < 3 ? 2 : 1;
            sprite(c, HEART, { h: F.ink, w: F.ink }, x - 4.5 * s + 1, y - 4 * s + 1, s);   // drop shadow, so they read
            sprite(c, HEART, { h: rc(rI * 3 + j + t * (1 + p * 2)), w: F.cream }, x - 4.5 * s, y - 4 * s, s);
          } else eye(c, x, y, 2, Math.sin(t * 2 + j) > 0.9 ? 0.15 : 1, 160, 88, rc(j));
        }
      }
      kaleido(c, S.fx, 8 + 4 * Math.floor(p * 1.99), t * (0.12 + p * 0.25), 0.2 + 0.4 * p, t * 0.1);
      waveRows(c, 2 + p * 6 + e.bass * 2, 0.05, t * 3);
      echo(c, S.fx, 1.02 + p * 0.04, 0.008 + p * 0.02, 0.2 + 0.25 * p);
      // the two of them, floating up together, hand in hand
      const fl = Math.sin(t * 0.8) * 4 - smooth(p) * 6;
      halo(c, 160, 96 + fl, 40);
      const sway = Math.round(Math.sin(e.beat * Math.PI / 2) * 2);
      sprite(c, STAND, FIG, 137 + sway, 74 + fl, 3);
      sprite(c, HER, PC, 159 + sway, 74 + fl, 3, true);
      rect(c, 157 + sway, 101 + fl, 6, 3, F.skin);
      sprite(c, HEART, { h: R[5], w: F.cream }, 151 + sway, 56 + fl - Math.round(k * 3), 2);
      if (!e.calm && e.bp < 0.06 && p > 0.45) { c.globalAlpha = 0.1 + p * 0.15; rect(c, 0, 0, W, H, F.cream); c.globalAlpha = 1; }
      const bloom = smooth(clamp((lt - (e.dur - 5)) / 3, 0, 1));
      if (bloom > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 160, 88, 20 + bloom * 240, F.cream, bloom); c.restore(); }
    },
  });

  VibeReels.register({
    slug: 'love-paranoia',
    title: 'Love/Paranoia',
    artist: 'Tame Impala',
    album: 'Currents (2015)',
    spotify: 'https://open.spotify.com/track/5h9hkYIBWTZYFRmF6Iz1gt',
    bpm: 74,   // approximate; press T to tap the real tempo in
    trip: 3,
    cover: 160,
    accent: '#ff7ab0',
    blurb: 'Awake at 3 a.m. by the glow of a phone while she sleeps. Shadows creep in, eyes open in the dark, thoughts spiral. Then every eye blinks into a heart and the dark turns warm.',
    dither: 28,
    groove: [1, 0, 0, 0, .5, 0, .3, 0, .9, 0, 0, .3, .5, 0, .3, 0],
    palette: Object.values(F).concat(R),
    cycleFrom: Object.keys(F).length,
    scenes,
  });
})();
