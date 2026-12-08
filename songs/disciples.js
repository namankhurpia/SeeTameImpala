/* Disciples: Tame Impala (Currents, 2015) · trip level 3
 *
 * A bright little pop song that starts out sounding like it's coming from a radio
 * in the next room. So it starts small: a tiny green-phosphor TV in a dark room,
 * showing a line of followers. The screen grows until it IS the world: a sunny
 * conga line of disciples marching over the hills behind the walker, which
 * finally winds itself into a spinning parade. No lyrics on screen.
 *
 * Intensity rises the whole way (G = t / total):
 *   on the radio   lo-fi: a small green screen in a dark room, getting bigger
 *                  and more colourful until we fall into it
 *   the line       full colour: the leader and his followers over rolling hills
 *   parade         the line spirals into a spinning ring of dancers; confetti
 *
 * Scene lengths add up to the track's 1:49. Boundaries are approximate.
 */
(() => {
  const { PX, kit } = VibeReels;
  const { W, H, rect, circle, sprite, clamp, smooth, hash, rng, ramp } = PX;
  const { TAU, WALK, DANCE_UP, DANCE_SIDE, glow, makeHalf, drawPlasma, makeFx, waveRows, kaleido, echo } = kit;

  const F = {
    ink: '#08060e', night: '#151026', deep: '#271c3d', wood: '#6b4a2e', woodHi: '#9a6b40',
    crt: '#9cf0a0', crtDark: '#1d3a28', cream: '#fff6e2', skin: '#ffb08a', hair: '#7a3b2e', jacket: '#5ee6d0', navy: '#1f4f8a',
  };
  // sunny 60s pop wheel (cycles)
  const R = ['#ff4f6d', '#ff7a45', '#ffa53d', '#ffd23d', '#e8f05a', '#9be86a', '#4fd99a', '#38c9d6',
    '#45a3f0', '#6a7cf5', '#9a6cf5', '#d063e0', '#ff6fb5', '#ff9fb0'];
  const N = R.length;
  const rc = i => R[((Math.floor(i) % N) + N) % N];
  const WHEEL = ramp(R.concat([R[0]]));
  const FIG = { h: F.hair, s: F.skin, j: F.jacket, p: F.navy, b: F.cream };
  const FOL = k => ({ h: rc(k + 7), s: F.skin, j: rc(k), p: rc(k + 4), b: F.cream });

  const G = e => clamp(e.t / e.total, 0, 1);
  const I = e => 0.2 + 0.8 * G(e);
  const cycAt = e => Math.floor(e.t * 0.5 + 12 * e.total * Math.pow(Math.max(0, G(e) - 0.35), 2));
  const chromaAt = e => Math.round(G(e) * 3) + (e.kick > 0.8 && G(e) > 0.4 ? 1 : 0);
  function halo(c, x, y, r) { for (let k = r; k >= r * 0.5; k -= 6) glow(c, x, y, k, F.ink, 0.2); }

  // the sunny world with the line of followers (drawn into any 320x180 context)
  const pathY = x => 140 + Math.sin(x * 0.02) * 8 + Math.sin(x * 0.047 + 1) * 4;
  function world(c, S, e, amt) {
    const t = e.t, k = e.kick, bi = Math.floor(e.beat);
    S.scroll += (34 + amt * 30) * e.dt;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, R[8]); g.addColorStop(0.6, R[7]); g.addColorStop(1, R[4]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // the sun, rays turning
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 12; j++) {
      const a = t * 0.3 + j * TAU / 12;
      c.globalAlpha = 0.12 + amt * 0.1; c.fillStyle = R[3];
      c.beginPath(); c.moveTo(260, 36); c.lineTo(260 + Math.cos(a - 0.08) * 300, 36 + Math.sin(a - 0.08) * 300); c.lineTo(260 + Math.cos(a + 0.08) * 300, 36 + Math.sin(a + 0.08) * 300); c.fill();
    }
    c.restore();
    circle(c, 260, 36, 16 + k * 2, R[3]); circle(c, 260, 36, 11, F.cream);
    // rolling hills
    const hills = [[0.12, 96, 14, R[5]], [0.35, 116, 10, R[6]], [1, 132, 8, R[4]]];
    for (const [par, base, a, col] of hills) {
      c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= W; x += 4) c.lineTo(x, base + Math.sin((x + S.scroll * par) * 0.018) * a + Math.sin((x + S.scroll * par) * 0.05) * a * 0.3);
      c.lineTo(W, H); c.fill();
    }
    // the path and flowers along it
    for (let x = 0; x < W; x += 2) rect(c, x, pathY(x + S.scroll), 2, 4, F.cream);
    for (let j = 0; j < 30; j++) {
      const fx = ((j * 53 - S.scroll) % 380 + 380) % 380 - 30, fy = pathY(fx + S.scroll) + 8 + hash(j) * 20;
      const bloom = 1 + (k > 0.5 && j % 2 === bi % 2 ? 1 : 0);
      rect(c, fx, fy, 1, 3, R[6]); circle(c, fx, fy - 1, bloom + 0.5, rc(j * 3 + (amt > 0.5 ? t * 2 : 0)));
    }
    // the followers, marching behind
    const n = 9 + Math.floor(amt * 6);
    for (let j = n; j >= 1; j--) {
      const x = 236 - j * 17, y = pathY(x + S.scroll) - 30 - ((bi + j) % 2 === 0 ? Math.round(k * 3) : 0);
      sprite(c, WALK[(Math.floor(e.beat * 2) + j) % 4], FOL(j * 2), x, y, 2);
    }
    // the leader, with a flag
    const lx = 244, ly = pathY(lx + S.scroll) - 32 - Math.round(k * 4);
    sprite(c, bi % 2 ? DANCE_UP : DANCE_SIDE, FIG, lx, ly, 2);
    rect(c, lx + 15, ly - 14, 1, 20, F.wood);
    c.fillStyle = rc(t * 2); c.beginPath(); c.moveTo(lx + 16, ly - 14); c.lineTo(lx + 28 + Math.sin(t * 6) * 2, ly - 10); c.lineTo(lx + 16, ly - 6); c.fill();
  }

  const scenes = [];

  // 1 ── ON THE RADIO ─────────────────────────────────────────────────────
  scenes.push({
    caption: 'on the radio', dur: 42, cycle: cycAt, chroma: chromaAt,
    enter(c, e) {
      const [ic, ix] = PX.mk(W, H);
      Object.assign(e.S, { fx: makeFx(), ic, ix, scroll: 0 });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e), k = e.kick, lt = e.lt;
      // the world, rendered small and lo-fi
      world(S.ix, S, e, i * 0.5);
      const mono = 1 - smooth(clamp((p - 0.1) / 0.75, 0, 1));
      S.ix.save(); S.ix.globalCompositeOperation = 'color'; S.ix.globalAlpha = mono; S.ix.fillStyle = F.crt; S.ix.fillRect(0, 0, W, H); S.ix.restore();
      for (let y = 0; y < H; y += 3) { S.ix.globalAlpha = 0.25 * (0.4 + mono); S.ix.fillStyle = F.ink; S.ix.fillRect(0, y, W, 1); }
      S.ix.globalAlpha = 1;
      const roll = (t * 30) % (H + 40) - 40;
      S.ix.globalAlpha = 0.12 * mono; S.ix.fillStyle = F.cream; S.ix.fillRect(0, roll, W, 24); S.ix.globalAlpha = 1;

      // the room and the set
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, F.ink); g.addColorStop(1, F.deep);
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      // the screen grows, then we fall into it
      const grow = smooth(clamp(lt / 34, 0, 1)), dive = smooth(clamp((lt - 34) / 8, 0, 1));
      let sw = 96 + grow * 70, sh = sw * 0.5625;
      sw += (W - sw) * dive; sh += (H - sh) * dive;
      const sx = 160 - sw / 2, sy = 78 - sh / 2 + (90 - 78) * dive;
      // the wooden set around it
      const pad = 16 * (1 - dive);
      if (pad > 0.5) {
        rect(c, sx - pad, sy - pad, sw + pad * 2, sh + pad * 2 + 22 * (1 - dive), F.wood);
        rect(c, sx - pad, sy - pad, sw + pad * 2, 2, F.woodHi);
        // speaker grille pumping with the beat
        const gy = sy + sh + 6;
        for (let gx = sx; gx < sx + sw - 30; gx += 4) rect(c, gx, gy + (k > 0.6 ? 1 : 0), 2, 10 * (1 - dive), F.night);
        circle(c, sx + sw - 12, gy + 5, 5 * (1 - dive), F.woodHi); circle(c, sx + sw - 24, gy + 5, 4 * (1 - dive), F.woodHi);
        rect(c, sx + 10, sy + sh + pad + 22 * (1 - dive), 4, 12 * (1 - dive), F.wood); rect(c, sx + sw - 14, sy + sh + pad + 22 * (1 - dive), 4, 12 * (1 - dive), F.wood);
        glow(c, 160, sy + sh / 2, sw * 0.7, mono > 0.5 ? F.crt : R[3], 0.06 + 0.08 * i);
      }
      c.fillStyle = F.crtDark; c.fillRect(Math.round(sx) - 1, Math.round(sy) - 1, Math.round(sw) + 2, Math.round(sh) + 2);
      c.drawImage(S.ic, Math.round(sx), Math.round(sy), Math.round(sw), Math.round(sh));
      // a little floor lamp and a plant in the dark room
      if (pad > 0.5) {
        c.globalAlpha = 1 - dive;
        rect(c, 30, 60, 2, 110, F.deep); rect(c, 20, 52, 22, 10, F.wood); glow(c, 31, 64, 20, R[2], 0.15);
        rect(c, 278, 150, 16, 20, F.wood); for (let j = 0; j < 6; j++) rect(c, 280 + j * 2, 134 + (j % 2) * 4, 2, 16, R[6]);
        c.globalAlpha = 1;
      }
      waveRows(c, i * 2 * dive, 0.05, t * 2);
      echo(c, S.fx, 1.004, 0, 0.06 + 0.1 * i);
    },
  });

  // 2 ── THE LINE ─────────────────────────────────────────────────────────
  scenes.push({
    caption: 'the line', dur: 35, cycle: cycAt, chroma: chromaAt,
    enter(c, e) { Object.assign(e.S, { fx: makeFx(), scroll: 0 }); },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, i = I(e);
      world(c, S, e, 0.5 + p * 0.5);
      kaleido(c, S.fx, 6, t * 0.05, clamp((p - 0.5) * 0.6, 0, 0.25), 0);
      waveRows(c, 1 + i * 3 + e.bass * 2, 0.05, t * 2.5, 0, 120);
      echo(c, S.fx, 1.008, 0, 0.1 + 0.15 * i);
    },
  });

  // 3 ── PARADE ───────────────────────────────────────────────────────────
  scenes.push({
    caption: 'parade', dur: 32, cycle: cycAt,
    chroma: e => Math.max(2, chromaAt(e)),
    shake: e => (e.kick > 0.8 && e.p > 0.3 ? 1 + Math.round(e.p) : 0),
    enter(c, e) {
      const r = rng(66);
      Object.assign(e.S, { fx: makeFx(), P: makeHalf(), conf: Array.from({ length: 140 }, () => ({ x: r() * W, y: r() * H, v: 20 + r() * 40, c: r() * N, p: r() * TAU })) });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, k = e.kick, bi = Math.floor(e.beat);
      drawPlasma(S.P, t * (0.7 + p), WHEEL, { folds: 6, spin: 0.2 + p * 0.4, twist: 0.012 + p * 0.01, zoom: 1.3 - p * 0.4, shift: 0.04 + p * 0.04, pull: k * 2 });
      c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);
      c.globalAlpha = 0.3 * (1 - p); rect(c, 0, 0, W, H, F.ink); c.globalAlpha = 1;
      // rays from the centre
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 18; j++) {
        const a = -t * 0.5 + j * TAU / 18;
        c.globalAlpha = 0.08 + k * 0.08; c.fillStyle = rc(j * 2 + t * 4);
        c.beginPath(); c.moveTo(160, 90); c.lineTo(160 + Math.cos(a - 0.05) * 340, 90 + Math.sin(a - 0.05) * 340); c.lineTo(160 + Math.cos(a + 0.05) * 340, 90 + Math.sin(a + 0.05) * 340); c.fill();
      }
      c.restore();
      kaleido(c, S.fx, 6 + 2 * Math.floor(p * 2.99), t * (0.15 + p * 0.3), 0.25 + 0.3 * p, t * 0.1);
      echo(c, S.fx, 1.03 + p * 0.03, 0.01 + p * 0.02, 0.2 + 0.2 * p);

      // the line winds into a spinning spiral of dancers around him
      const wind = smooth(clamp(e.lt / 6, 0, 1));
      for (let j = 47; j >= 0; j--) {
        const arm = j % 3, idx = Math.floor(j / 3);
        const a = arm * TAU / 3 + idx * 0.38 * wind + t * (0.4 + p * 0.8);
        const rr = 34 + idx * 8.5;
        const lx = 236 - (j % 15) * 17, ly = 110;   // where they marched from
        const x = lx + (160 + Math.cos(a) * rr * 1.3 - lx) * wind, y = ly + (92 + Math.sin(a) * rr * 0.75 - ly) * wind;
        const up = (bi + j) % 2 === 0;
        sprite(c, up ? DANCE_UP : DANCE_SIDE, FOL(j * 2 + (p > 0.5 ? t * 3 : 0)), x - 8, y - 16 - (up ? Math.round(k * 3) : 0), 2, j % 2 === 0);
      }
      // the leader in the middle, raised up
      halo(c, 160, 92, 36);
      const up = bi % 2 === 0;
      sprite(c, up ? DANCE_UP : DANCE_SIDE, FIG, 160 - 12, 68 - Math.round(k * 5), 3, bi % 4 === 3);
      for (const q of S.conf) {
        q.y += q.v * (1 + p) * e.dt; if (q.y > H) { q.y = -3; q.x = Math.random() * W; }
        rect(c, q.x + Math.sin(t * 3 + q.p) * 3, q.y, 2, Math.sin(t * 6 + q.p) > 0 ? 2 : 1, rc(q.c + t * 2));
      }
      waveRows(c, 2 + p * 5 + e.bass * 2, 0.05, t * 3.5);
      if (!e.calm && e.bp < 0.06 && p > 0.4) { c.globalAlpha = 0.1 + p * 0.15; rect(c, 0, 0, W, H, F.cream); c.globalAlpha = 1; }
      const bloom = smooth(clamp((e.lt - (e.dur - 4)) / 2.5, 0, 1));
      if (bloom > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 160, 90, 20 + bloom * 240, F.cream, bloom); c.restore(); }
    },
  });

  VibeReels.register({
    slug: 'disciples',
    title: 'Disciples',
    artist: 'Tame Impala',
    album: 'Currents (2015)',
    spotify: 'https://open.spotify.com/track/2gNfxysfBRfl9Lvi9T3v6R',
    bpm: 126,   // approximate; press T to tap the real tempo in
    trip: 3,
    cover: 95,
    accent: '#ffd23d',
    blurb: 'It starts small and lo-fi, on a little green TV in a dark room, then the screen swallows you: a sunny conga line of followers over the hills that winds into a spinning parade.',
    dither: 28,
    groove: [1, 0, .4, 0, .9, 0, .4, .3, 1, 0, .4, 0, .9, .3, .5, .3],
    palette: Object.values(F).concat(R),
    cycleFrom: Object.keys(F).length,
    scenes,
  });
})();
