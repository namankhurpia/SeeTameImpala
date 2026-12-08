/* Gossip: Tame Impala (Currents, 2015) · trip level 2
 *
 * A short, sweet interlude. Birds on a telephone wire at sunset pass a little
 * glowing whisper from one to the next; by the end the word is everywhere, the
 * birds lift off in a murmuration, gather into a heart, and scatter into the
 * light. No lyrics on screen.
 *
 * Intensity rises the whole way (G = t / total):
 *   on the wire        a spark hops bird to bird; each one lights up and chirps
 *   word gets around   more wires, sparks everywhere, the flock takes off, swirls
 *                      into a heart and bursts
 *
 * Scene lengths add up to the track's 0:55. Boundaries are approximate.
 */
(() => {
  const { PX, kit } = VibeReels;
  const { W, H, rect, circle, sprite, clamp, smooth, hash, rng, ramp } = PX;
  const { TAU, SIT, makeStars, drawStars, glow, makeFx, waveRows, kaleido, echo } = kit;

  const F = {
    ink: '#0a0612', night: '#1a0f2a', deep: '#2e1a40', bird: '#24182f', dim: '#4a3360',
    cream: '#fff3df', beak: '#ffb347', skin: '#ffb08a', hair: '#7a3b2e', jacket: '#5ee6d0', navy: '#1f4f8a',
  };
  // sunset wheel (cycles)
  const R = ['#3b1f6b', '#6a2a8f', '#a3369a', '#d9478f', '#ff6a7a', '#ff8f6a', '#ffb35c', '#ffd66b',
    '#ffeaa0', '#c9e89a', '#7fd8b0', '#4fb8c8', '#4a86c8', '#4a55a8'];
  const N = R.length;
  const rc = i => R[((Math.floor(i) % N) + N) % N];
  const FIG = { h: F.hair, s: F.skin, j: F.jacket, p: F.navy, b: F.cream };

  const PERCH = ['..bb..', '.bbebo', 'bwwbb.', '.bbb..', '..l...'];
  const FLY = [
    ['w....w', 'ww..ww', '.bbbbo', '..bb..'],
    ['......', '.bbbbo', 'ww..ww', 'w....w'],
  ];
  // dark silhouettes so they read against the bright sky; the colour lives in the wings
  const BC = col => ({ b: F.bird, e: F.cream, o: F.beak, l: F.beak, w: col });

  const G = e => clamp(e.t / e.total, 0, 1);
  const I = e => 0.15 + 0.85 * G(e);
  const cycAt = e => Math.floor(e.t * 0.3 + 10 * e.total * Math.pow(Math.max(0, G(e) - 0.3), 2));
  const chromaAt = e => Math.round(G(e) * 2) + (e.kick > 0.85 && G(e) > 0.5 ? 1 : 0);

  const wireY = (x, base, sag) => { const u = (x - 160) / 135; return base + sag * (1 - u * u); };
  function sky(c, t, i) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, R[0]); g.addColorStop(0.5, R[3]); g.addColorStop(0.85, R[6]); g.addColorStop(1, R[7]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    glow(c, 230, 140, 40 + i * 10, R[7], 0.25); circle(c, 230, 140, 18, R[8]);
    for (let k = 0; k < 5; k++) {
      const cx = ((k * 80 + t * (4 + k)) % 400) - 40, cy = 30 + k * 14;
      c.globalAlpha = 0.35; rect(c, cx, cy, 46, 4, R[4 + (k % 3)]); rect(c, cx + 8, cy - 3, 26, 3, R[5 + (k % 3)]); c.globalAlpha = 1;
    }
  }
  function town(c) {
    c.fillStyle = F.night;
    c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) c.lineTo(x, 150 - hash(x) * 22 - (x > 120 && x < 170 ? 10 : 0));
    c.lineTo(W, H); c.fill();
    for (let x = 4; x < W; x += 9) if (hash(x, 3) < 0.4) rect(c, x, 154 + hash(x, 5) * 14, 2, 2, R[7]);
  }
  function poles(c) {
    for (const x of [24, 296]) { rect(c, x - 1, 40, 3, 140, F.bird); rect(c, x - 8, 44, 17, 2, F.bird); }
  }

  const scenes = [];

  // 1 ── ON THE WIRE ──────────────────────────────────────────────────────
  scenes.push({
    caption: 'on the wire', dur: 33, cycle: cycAt, chroma: chromaAt,
    enter(c, e) {
      const xs = [44, 62, 80, 104, 124, 140, 166, 184, 206, 226, 246, 270];
      Object.assign(e.S, { fx: makeFx(), w: 0, birds: xs.map((x, k) => ({ x, lit: -1, col: k })), chirps: [] });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), B = S.birds;
      sky(c, t, i);
      town(c);
      poles(c);
      for (const [base, sag] of [[46, 22], [54, 20]]) {
        c.fillStyle = F.bird;
        for (let x = 24; x < 296; x++) c.fillRect(x, Math.round(wireY(x, base, sag)), 1, 1);
      }

      // the whisper hops along, bird to bird, back and forth
      S.w += (0.5 + i * 1.6) * e.dt;
      const n = B.length - 1, pos = S.w % (2 * n), fwd = pos < n;
      const from = fwd ? Math.floor(pos) : 2 * n - Math.floor(pos), to = fwd ? from + 1 : from - 1, f = pos % 1;
      const lap = Math.floor(S.w / n);
      if (B[from].lit !== lap) { B[from].lit = lap; S.chirps.push({ x: B[from].x, r: 2, c: lap * 3 + from }); }
      // birds on the top wire
      for (let k = 0; k < B.length; k++) {
        const b = B[k], y = wireY(b.x + 6, 46, 22) - 9, hop = k === from && f < 0.15 ? 2 : 0;
        const col = b.lit < 0 ? F.dim : rc(b.lit * 3 + k * 0.5 + (p > 0.5 ? t * 2 : 0));
        if (b.lit >= 0) glow(c, b.x + 6, y + 4, 6 + i * 4, col, 0.3);
        sprite(c, PERCH, BC(col), b.x, y - hop, 2, k % 3 === 0);
      }
      // the spark, hopping in an arc
      const ax = B[from].x + 6, bx = B[to].x + 6, sx = ax + (bx - ax) * f;
      const sy = wireY(sx, 46, 22) - 13 - Math.sin(f * Math.PI) * (8 + i * 6);
      glow(c, sx, sy, 4 + i * 4, F.cream, 0.4); rect(c, sx - 1, sy - 1, 2, 2, F.cream);
      for (let j = 1; j < 8; j++) { const ff = f - j * 0.05; if (ff < 0) break; const tx = ax + (bx - ax) * ff; c.globalAlpha = (1 - j / 8) * (0.3 + i * 0.5); rect(c, tx, wireY(tx, 46, 22) - 13 - Math.sin(ff * Math.PI) * (8 + i * 6), 1, 1, rc(j + t * 4)); }
      c.globalAlpha = 1;
      // chirps: little sound arcs
      S.chirps = S.chirps.filter(q => q.r < 18);
      for (const q of S.chirps) {
        q.r += 16 * e.dt; c.globalAlpha = 1 - q.r / 18; c.strokeStyle = rc(q.c); c.lineWidth = 1;
        c.beginPath(); c.arc(q.x + 6, wireY(q.x, 46, 22) - 12, q.r + 4, -2.4, -0.7); c.stroke();
      }
      c.globalAlpha = 1;

      // him, on a bench below, listening
      rect(c, 70, 164, 30, 3, F.hair); rect(c, 72, 167, 2, 6, F.hair); rect(c, 96, 167, 2, 6, F.hair);
      sprite(c, SIT, FIG, 78, 140, 2);

      waveRows(c, i * 2, 0.06, t * 1.5, 0, 140);
      echo(c, S.fx, 1.004, 0, 0.05 + 0.12 * i);
    },
  });

  // 2 ── WORD GETS AROUND ─────────────────────────────────────────────────
  const heartPt = a => [16 * Math.pow(Math.sin(a), 3), -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))];
  scenes.push({
    caption: 'word gets around', dur: 22, cycle: cycAt,
    chroma: e => Math.max(1, chromaAt(e)),
    enter(c, e) {
      const r = rng(4);
      Object.assign(e.S, {
        fx: makeFx(),
        wires: Array.from({ length: 6 }, (_, k) => ({ y0: 20 + r() * 140, y1: 20 + r() * 140, sag: 6 + r() * 20, c: k * 2 })),
        sparks: Array.from({ length: 24 }, (_, k) => ({ w: k % 6, u: r(), v: 0.3 + r() * 0.6, c: r() * N })),
        flock: Array.from({ length: 48 }, (_, k) => ({ k, x: [44, 62, 80, 104, 124, 140, 166, 184, 206, 226, 246, 270][k % 12] + 6, y: k < 12 ? 0 : -30 - (k % 5) * 12, a: r() * TAU, s: 0.5 + r(), c: r() * N })),
      });
    },
    draw(c, e) {
      const S = e.S, t = e.t, lt = e.lt, p = e.p, i = I(e), k = e.kick;
      sky(c, t, i);
      town(c);
      poles(c);
      // the wires multiply, all humming
      const wy = (wq, u) => wq.y0 + (wq.y1 - wq.y0) * u + wq.sag * Math.sin(u * Math.PI);
      const shown = 2 + Math.floor(smooth(clamp(p * 2, 0, 1)) * 4);
      for (let j = 0; j < shown; j++) {
        const wq = S.wires[j];
        c.fillStyle = j < 2 ? F.bird : rc(wq.c + t);
        for (let x = 0; x < W; x += 1) c.fillRect(x, Math.round(wy(wq, x / W)), 1, 1);
      }
      for (const s of S.sparks) {
        if (s.w >= shown) continue;
        s.u = (s.u + s.v * (0.5 + i) * e.dt) % 1;
        const x = s.u * W, y = wy(S.wires[s.w], s.u);
        glow(c, x, y, 3 + i * 3, rc(s.c + t * 2), 0.35); rect(c, x - 1, y - 1, 2, 2, F.cream);
      }

      // the flock: lift off, swirl, gather into a heart, then burst
      const lift = smooth(clamp((lt - 2) / 3, 0, 1));
      const gather = smooth(clamp((lt - 9) / 5, 0, 1));
      const burst = smooth(clamp((lt - 17) / 3, 0, 1));
      for (const b of S.flock) {
        const sw = t * (0.6 + b.s * 0.5) + b.a;
        const swX = 160 + Math.cos(sw) * (60 + b.s * 50) + Math.sin(sw * 2.3) * 14;
        const swY = 84 + Math.sin(sw * 1.3) * (36 + b.s * 10);
        const [hx, hy] = heartPt(b.k / 48 * TAU + t * 0.4);
        const hX = 160 + hx * 4.4 * (1 + k * 0.08), hY = 80 + hy * 4.4 * (1 + k * 0.08);
        const y0 = b.k < 12 ? wireY(b.x, 46, 22) - 5 : b.y;
        let x = b.x + (swX - b.x) * lift, y = y0 + (swY - y0) * lift;
        x += (hX - x) * gather; y += (hY - y) * gather;
        const ba = Math.atan2(y - 80, x - 160);
        x += Math.cos(ba) * burst * 220 * b.s; y += Math.sin(ba) * burst * 160 * b.s;
        const col = rc(b.c + t * (1 + p * 3));
        if (b.k < 12 && lift < 0.05) sprite(c, PERCH, BC(col), x - 6, wireY(x, 46, 22) - 9, 2);
        else if (lift < 0.05) continue;
        else sprite(c, FLY[Math.floor(t * 8 + b.k) % 2], BC(col), x - 6, y - 4, 2);
      }
      if (gather > 0.3) glow(c, 160, 84, 30 + k * 10 + burst * 80, R[4], 0.2 * gather);

      kaleido(c, S.fx, 6, t * 0.1, 0.1 + 0.25 * p, t * 0.05);
      waveRows(c, 1 + i * 3, 0.06, t * 2.5, 0, 140);
      echo(c, S.fx, 1.012 + p * 0.02, 0.004, 0.15 + 0.2 * p);

      rect(c, 70, 164, 30, 3, F.hair); rect(c, 72, 167, 2, 6, F.hair); rect(c, 96, 167, 2, 6, F.hair);
      sprite(c, SIT, FIG, 78, 140, 2);
      const bloom = smooth(clamp((lt - (e.dur - 3)) / 2, 0, 1));
      if (bloom > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 160, 84, 20 + bloom * 220, F.cream, bloom * 0.9); c.restore(); }
    },
  });

  VibeReels.register({
    slug: 'gossip',
    title: 'Gossip',
    artist: 'Tame Impala',
    album: 'Currents (2015)',
    spotify: 'https://open.spotify.com/track/79chzfFIIq7cHkqcYYORk0',
    bpm: 76,   // approximate; press T to tap the real tempo in
    trip: 2,
    cover: 42,
    accent: '#ffb35c',
    blurb: 'A short sunset interlude. Birds on a telephone wire pass a glowing whisper along the line until the word is everywhere, and the whole flock lifts off into a heart.',
    dither: 26,
    groove: [1, 0, 0, 0, .5, 0, 0, 0, .8, 0, 0, .3, .5, 0, 0, 0],
    palette: Object.values(F).concat(R),
    cycleFrom: Object.keys(F).length,
    scenes,
  });
})();
