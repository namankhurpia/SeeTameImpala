/* The Less I Know The Better: Tame Impala (Currents, 2015)
 *
 * Story told only in pixels (no lyrics on screen):
 *   neon hum        the groove wakes up: synth sun, grid, a bassline snake
 *   after hours     a lone walker on a rainy neon street
 *   through the glass  a lit window, two silhouettes dancing, a heart cracks
 *   spiral          jealousy goes kaleidoscopic; the broken halves orbit
 *   up on the roof  alone under a huge moon; shooting stars on the bar line
 *   tunnel vision   free-fall through a heart-shaped tunnel, hearts rushing past
 *   dance it off    disco floor, heart glues itself back, then full-blown
 *                   psychedelia: plasma, ghost dancers, mirror fold, giant heart
 *
 * The trip escalates: each psychedelic scene goes further than the last.
 *
 * Scene lengths add up to the track length (3:36). Boundaries are approximate;
 * tweak `dur` values to tighten the sync with the actual song sections.
 */
(() => {
  const { PX } = VibeReels;
  const { W, H, rect, circle, sprite, slice, clamp, smooth, hash, rng, alpha, ramp } = PX;
  const TAU = Math.PI * 2;

  const C = {
    ink: '#0b0618', night: '#140a2a', indigo: '#1d0f3a', plum: '#2a1450', purple: '#3b1a6b',
    violet: '#6b2fa3', magenta: '#b83fbd', pink: '#ff4fa3', red: '#e8336b', coral: '#ff8f6b',
    peach: '#ffb08a', amber: '#ffc46b', cream: '#fff1c9', blush: '#f2a5c8', lav: '#c9b6ff',
    teal: '#5ee6d0', sea: '#2f9fb8', navy: '#1f4f8a', brown: '#7a3b2e',
  };

  // ---------- sprites ----------
  const FIG = { h: C.brown, s: C.peach, j: C.teal, p: C.navy, b: C.cream };
  const TOP = [
    '..hhhh..',
    '.hhhhhh.',
    '.hhsshh.',
    '.hhsssh.',
    '..hsss..',
    '...ss...',
    '..jjjj..',
    '.jjjjjj.',
    '.jjjjjj.',
    '.sjjjjs.',
    '..jjjj..',
  ];
  const STAND = TOP.concat(['..pppp..', '..pp.pp.', '..pp.pp.', '..bb.bb.']);
  const WALK = [
    TOP.concat(['..pppp..', '.pp..pp.', '.pp...pp', 'bb....bb']),
    TOP.concat(['..pppp..', '...pp...', '...pp...', '...bb...']),
    TOP.concat(['..pppp..', '..pp.pp.', '.pp..pp.', '.bb..bb.']),
    TOP.concat(['..pppp..', '...pp...', '...pp...', '...bb...']),
  ];
  const SIT = TOP.slice(0, 10).concat(['..jjjj..', '.ppppppp', '.ppppppp']);
  const DANCE_UP = [
    's......s',
    'j.hhhh.j',
    'jhhhhhhj',
    'jhhsshhj',
    'jjhsssjj',
    '.jjssjj.',
    '..jjjj..',
    '.jjjjjj.',
    '..jjjj..',
    '..jjjj..',
    '..jjjj..',
    '..pppp..',
    '..pp.pp.',
    '.pp...pp',
    '.pp...pp',
    '.bb...bb',
  ];
  const DANCE_SIDE = [
    '..hhhh..',
    '.hhhhhh.',
    '.hhsshh.',
    '.hhsssh.',
    '..hsss..',
    '...ss..s',
    '..jjjjjj',
    '.jjjjjj.',
    '.jjjjj..',
    's.jjjj..',
    '..jjjj..',
    '..pppp..',
    '..pp.pp.',
    '..pp..pp',
    '..pp..pp',
    '..bb..bb',
  ];
  const HEART = [
    '.hh...hh.',
    'hwhh.hhhh',
    'hwhhhhhhh',
    'hhhhhhhhh',
    '.hhhhhhh.',
    '..hhhhh..',
    '...hhh...',
    '....h....',
  ];
  const HEART_L = slice(HEART, 0, 5);
  const HEART_R = slice(HEART, 4, 9);
  const HC = { h: C.pink, w: C.cream };
  const HC_RED = { h: C.red, w: C.blush };

  // ---------- shared bits ----------
  function skyGrad(c, stops, y0 = 0, y1 = H) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
    c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0);
  }
  function makeStars(n, seed, maxY) {
    const r = rng(seed);
    return Array.from({ length: n }, () => ({ x: r() * W | 0, y: r() * maxY | 0, p: r() * TAU, s: 0.5 + r() * 2 }));
  }
  function drawStars(c, stars, t) {
    for (const s of stars) {
      const tw = Math.sin(t * s.s + s.p);
      if (tw > 0.1) rect(c, s.x, s.y, 1, 1, tw > 0.85 ? C.cream : C.lav);
      if (tw > 0.97) { rect(c, s.x - 1, s.y, 3, 1, C.lav); rect(c, s.x, s.y - 1, 1, 3, C.lav); }
    }
  }
  function makeRain(n, seed) {
    const r = rng(seed);
    return Array.from({ length: n }, () => ({ x: r() * W * 1.3, y: r() * H, v: 110 + r() * 90, l: 3 + (r() * 4 | 0) }));
  }
  function drawRain(c, drops, dt, col, floorY = H) {
    c.fillStyle = col;
    for (const d of drops) {
      d.y += d.v * dt; d.x -= d.v * dt * 0.22;
      if (d.y > floorY) {
        c.fillRect(Math.round(d.x) - 1, floorY - 1, 1, 1); c.fillRect(Math.round(d.x) + 1, floorY - 1, 1, 1);
        d.y = -8 - Math.random() * 20; d.x = Math.random() * W * 1.3;
      }
      for (let k = 0; k < d.l; k++) c.fillRect(Math.round(d.x + k * 0.22), Math.round(d.y - k), 1, 1);
    }
  }
  function makeLayer(seed, minH, maxH, minW, maxW, base) {
    const r = rng(seed), b = [];
    let x = 0;
    while (x < W * 2) {
      const w = minW + (r() * (maxW - minW) | 0);
      b.push({ x, w, h: minH + (r() * (maxH - minH) | 0), id: b.length, sign: r() < 0.4, signCol: r() < 0.5 ? C.pink : C.teal, signY: r(), antenna: r() < 0.3 });
      x += w + (r() * 4 | 0);
    }
    return { b, period: x, base, seed };
  }
  function drawLayer(c, L, scroll, col, e, opt = {}) {
    const off = ((scroll % L.period) + L.period) % L.period;
    for (let rep = 0; rep < 2; rep++) for (const b of L.b) {
      const x = Math.round(b.x - off + rep * L.period);
      if (x > W || x + b.w < 0) continue;
      const y = L.base - b.h;
      rect(c, x, y, b.w, b.h, col);
      if (b.antenna) { rect(c, x + (b.w >> 1), y - 6, 1, 6, col); if (e.kick > 0.6) rect(c, x + (b.w >> 1), y - 7, 1, 1, C.red); }
      if (opt.wins) {
        for (let wy = y + 4; wy < L.base - 4; wy += 6) for (let wx = 2; wx < b.w - 3; wx += 5) {
          const hv = hash(b.id * 31 + wx, wy - y, L.seed);
          if (hv < opt.wins) {
            const off2 = hash(b.id, wx * 7 + wy, Math.floor(e.beat / 2)) < 0.05;
            if (!off2) rect(c, x + wx, wy, 2, 3, hv < opt.wins * 0.25 ? C.cream : hv < opt.wins * 0.6 ? C.amber : opt.winCol || C.coral);
          }
        }
      }
      if (opt.signs && b.sign && b.w > 12) {
        if (hash(b.id, Math.floor(e.t * 9)) < 0.07) continue;   // neon flicker
        const sw = Math.min(b.w - 6, 14), sx = x + 3, sy = y + 6 + (b.signY * 18 | 0);
        c.globalAlpha = 0.22 + e.kick * 0.15; rect(c, sx - 3, sy - 3, sw + 6, 10, b.signCol); c.globalAlpha = 1;
        rect(c, sx, sy, sw, 1, b.signCol); rect(c, sx, sy + 3, sw, 1, b.signCol);
        rect(c, sx, sy, 1, 4, b.signCol); rect(c, sx + sw - 1, sy, 1, 4, b.signCol);
        rect(c, sx + 3, sy + 1, sw - 6, 2, C.cream);
      }
    }
  }
  function heartGlow(c, x, y, r, col, a) {
    c.globalAlpha = a; circle(c, x, y, r, col); c.globalAlpha = 1;
  }

  // =====================================================================
  const scenes = [];

  // 1 ── NEON HUM ────────────────────────────────────────────────────────
  scenes.push({
    caption: 'neon hum', dur: 22,
    chroma: e => (e.kick > 0.85 ? 1 : 0),
    enter(c, e) { e.S.stars = makeStars(80, 7, 70); },
    draw(c, e) {
      const HZ = 112;
      skyGrad(c, [C.ink, C.indigo, C.purple, C.magenta, C.coral], 0, HZ);
      drawStars(c, e.S.stars, e.t);

      // sun with sliding slits
      const cx = 160, cy = 96, sr = 40 + e.kick * 3;
      c.save();
      c.beginPath(); c.arc(cx, cy, sr, 0, TAU); c.clip();
      const g = c.createLinearGradient(0, cy - sr, 0, cy + sr * 0.4);
      g.addColorStop(0, C.cream); g.addColorStop(0.35, C.amber); g.addColorStop(0.7, C.coral); g.addColorStop(1, C.pink);
      c.fillStyle = g; c.fillRect(cx - sr, cy - sr, sr * 2, sr * 2);
      for (let k = 0; k < 7; k++) {
        const y = cy - 6 + ((k * 7 + e.t * 7) % 49);
        rect(c, cx - sr, y, sr * 2, 1 + (y - cy + 6) / 11, C.magenta);
      }
      c.restore();

      // two mountain ridges
      for (let L = 0; L < 2; L++) {
        c.fillStyle = L ? C.purple : C.violet;
        c.beginPath(); c.moveTo(0, HZ);
        for (let x = 0; x <= W; x += 4) {
          const v = Math.abs(Math.sin(x * 0.045 + L * 2)) * (12 - L * 4) + Math.sin(x * 0.013 + L) * 6 + (L ? 3 : 10);
          c.lineTo(x, HZ - v);
        }
        c.lineTo(W, HZ); c.fill();
      }

      // the floor grid
      rect(c, 0, HZ, W, H - HZ, C.ink);
      c.lineWidth = 1;
      c.strokeStyle = C.violet;
      for (let k = -24; k <= 24; k++) {
        c.beginPath(); c.moveTo(160 + k * 5 + 0.5, HZ); c.lineTo(160 + k * 46 + 0.5, H); c.stroke();
      }
      const ph = (e.beat / 2) % 1;
      for (let i = 0; i < 18; i++) {
        const z = i + 1 - ph;
        const y = Math.round(HZ + 64 / z);
        if (y >= H) continue;
        rect(c, 0, y, W, 1, z < 2.2 && e.kick > 0.5 ? C.pink : C.magenta);
      }
      // sun reflection streaks
      for (let k = 0; k < 6; k++) {
        const y = HZ + 3 + k * 4, w = 50 - k * 7 + Math.sin(e.t * 3 + k) * 4;
        rect(c, 160 - w / 2, y, w, 1, k < 2 ? C.amber : C.coral);
      }

      // bassline snake
      const amp = 3 + e.bass * 16;
      for (let x = 0; x < W; x++) {
        const env = Math.sin(x / W * Math.PI);
        const y = 150 + Math.sin(x * 0.07 - e.t * 5) * amp * env;
        const y2 = 150 + Math.sin(x * 0.07 - e.t * 5 - 0.6) * amp * env * 0.7;
        rect(c, x, y2 + 2, 1, 1, C.sea);
        rect(c, x, y, 1, 2, C.teal);
      }
    },
  });

  // 2 ── AFTER HOURS ─────────────────────────────────────────────────────
  scenes.push({
    caption: 'after hours', dur: 33,
    enter(c, e) {
      Object.assign(e.S, {
        far: makeLayer(11, 30, 75, 14, 30, 128),
        mid: makeLayer(23, 25, 60, 12, 26, 134),
        near: makeLayer(37, 30, 72, 18, 34, 140),
        stars: makeStars(40, 3, 50),
        rain: makeRain(110, 5),
      });
    },
    draw(c, e) {
      const S = e.S, scroll = e.beat * 12;
      skyGrad(c, [C.ink, C.indigo, C.plum], 0, 140);
      drawStars(c, S.stars, e.t);
      circle(c, 262, 30, 13, C.cream); circle(c, 257, 27, 12, C.indigo);
      drawLayer(c, S.far, scroll * 0.2, C.purple, e, { wins: 0.12, winCol: C.violet });
      drawLayer(c, S.mid, scroll * 0.45, C.plum, e, { wins: 0.22 });
      drawLayer(c, S.near, scroll, C.night, e, { wins: 0.3, signs: true });

      rect(c, 0, 140, W, 10, C.plum);
      rect(c, 0, 149, W, 1, C.violet);
      rect(c, 0, 150, W, 30, '#0f0820');
      for (let x = -(scroll * 1.6 % 40); x < W; x += 40) rect(c, x, 164, 18, 1, C.purple);   // lane dashes

      // streetlamps (same speed as sidewalk)
      const lampOff = ((scroll % 96) + 96) % 96;
      for (let lx = -lampOff - 20; lx < W + 20; lx += 96) {
        const x = Math.round(lx + 48);
        c.globalAlpha = 0.14 + e.kick * 0.12;
        c.fillStyle = C.amber;
        c.beginPath(); c.moveTo(x - 3, 104); c.lineTo(x + 3, 104); c.lineTo(x + 22, 150); c.lineTo(x - 22, 150); c.fill();
        c.globalAlpha = 1;
        rect(c, x, 104, 1, 46, C.indigo);
        rect(c, x - 3, 102, 7, 2, C.indigo);
        rect(c, x - 2, 104, 5, 1, C.cream);
      }

      // the walker
      const f = Math.floor(e.beat * 2) % 4;
      sprite(c, WALK[f], FIG, 104, 140 - 30 - (f % 2 ? 1 : 0), 2);
      if (e.bar % 4 === 3) {   // a stray thought
        const y = 96 - e.bp * 4;
        rect(c, 120, 108, 1, 1, C.lav); rect(c, 123, 104, 2, 2, C.lav);
        sprite(c, HEART, HC, 126, y - 6, 1);
      }

      // wet street reflection
      c.globalAlpha = 0.33;
      for (let sy = 0; sy < 30; sy += 2) {
        const off = Math.round(Math.sin(sy * 0.8 + e.t * 3) * 1.5);
        c.drawImage(c.canvas, 0, 148 - sy, W, 2, off, 150 + sy, W, 2);
      }
      c.globalAlpha = 1;

      drawRain(c, S.rain, e.dt, alpha(C.lav, 0.55), 178);
    },
  });

  // 3 ── THROUGH THE GLASS ───────────────────────────────────────────────
  const CRACK = 8;
  scenes.push({
    caption: 'through the glass', dur: 25,
    shake: e => (e.lt > CRACK && e.lt < CRACK + 0.6 ? 3 * (1 - (e.lt - CRACK) / 0.6) : 0),
    chroma: e => (e.lt > CRACK ? (e.kick > 0.5 ? 2 : 1) : (e.kick > 0.85 ? 1 : 0)),
    enter(c, e) { e.S.rain = makeRain(140, 9); e.S.bits = null; },
    draw(c, e) {
      const S = e.S;
      // brick wall
      rect(c, 0, 0, W, 135, C.indigo);
      for (let y = 0, row = 0; y < 135; y += 6, row++) {
        rect(c, 0, y, W, 1, C.night);
        for (let x = (row % 2) * 6; x < W; x += 12) rect(c, x, y, 1, 6, C.night);
      }

      // the window
      const wx = 150, wy = 42, ww = 130, wh = 86;
      const g = c.createLinearGradient(0, wy, 0, wy + wh);
      const hot = e.lt > CRACK ? 1 : 0;
      g.addColorStop(0, C.amber); g.addColorStop(1, hot ? C.pink : C.coral);
      c.fillStyle = g; c.fillRect(wx, wy, ww, wh);
      // hanging lamp
      rect(c, wx + 64, wy, 1, 14, C.brown);
      c.fillStyle = C.brown; c.beginPath(); c.moveTo(wx + 58, wy + 20); c.lineTo(wx + 71, wy + 20); c.lineTo(wx + 65, wy + 13); c.fill();
      heartGlow(c, wx + 65, wy + 22, 10 + e.kick * 3, C.cream, 0.35);

      // two silhouettes, swaying
      const sway = Math.sin(e.beat * Math.PI / 2) * 2;
      const floor = wy + wh;
      const person = (x, lean, h) => {
        c.fillStyle = C.plum;
        c.beginPath(); c.arc(x + lean, floor - h - 6, 5, 0, TAU); c.fill();
        c.beginPath();
        c.moveTo(x - 6 + lean * 0.5, floor); c.lineTo(x - 5 + lean, floor - h + 2);
        c.quadraticCurveTo(x + lean, floor - h - 3, x + 5 + lean, floor - h + 2);
        c.lineTo(x + 6 + lean * 0.5, floor); c.fill();
      };
      person(203 + sway, 3, 34);
      person(222 + sway, -3, 31);
      const hp = 1 + (e.kick > 0.5 ? 1 : 0);
      heartGlow(c, 213 + sway, floor - 52, 6 + e.kick * 5, C.pink, 0.4);
      sprite(c, HEART, HC_RED, 213 + sway - 4.5 * hp, floor - 52 - 4 * hp, hp);

      // frame + mullions over everything inside
      c.fillStyle = C.ink;
      c.fillRect(wx - 3, wy - 3, ww + 6, 3); c.fillRect(wx - 3, wy + wh, ww + 6, 4);
      c.fillRect(wx - 3, wy, 3, wh); c.fillRect(wx + ww, wy, 3, wh);
      c.fillRect(wx + ww / 2 - 1, wy, 2, wh); c.fillRect(wx, wy + 28, ww, 2);
      // condensation streaks
      for (let k = 0; k < 9; k++) {
        const x = wx + 6 + k * 14 + (hash(k) * 6 | 0), len = 8 + (hash(k, 3) * 20 | 0);
        const y = wy + ((e.t * (8 + hash(k, 5) * 12) + hash(k, 9) * wh) % wh);
        c.globalAlpha = 0.35; rect(c, x, y, 1, Math.min(len, wy + wh - y), C.cream); c.globalAlpha = 1;
      }

      // neon cocktail sign
      if (hash(Math.floor(e.t * 10), 4) > 0.06) {
        c.lineWidth = 4; c.globalAlpha = 0.25; c.strokeStyle = C.pink;
        const glass = () => {
          c.beginPath();
          c.moveTo(196, 14.5); c.lineTo(224, 14.5); c.lineTo(210.5, 26); c.closePath();
          c.moveTo(210.5, 26); c.lineTo(210.5, 33);
          c.moveTo(204, 33.5); c.lineTo(217, 33.5);
          c.stroke();
        };
        glass(); c.globalAlpha = 1; c.lineWidth = 1; glass();
        circle(c, 219, 12, 2, C.teal);
      }

      // sidewalk, spill, street
      rect(c, 0, 135, W, 15, C.plum); rect(c, 0, 149, W, 1, C.violet); rect(c, 0, 150, W, 30, '#0f0820');
      c.globalAlpha = 0.25; c.fillStyle = C.amber;
      c.beginPath(); c.moveTo(wx, 132); c.lineTo(wx + ww, 132); c.lineTo(wx + ww + 30, 168); c.lineTo(wx - 30, 168); c.fill();
      c.globalAlpha = 1;

      // the watcher
      sprite(c, STAND, FIG, 64, 135 - 30, 2);

      // their heart: whole → cracked → falling apart
      const hx = 64 + 8 - 9, hy = 82 + Math.sin(e.t * 2) * 1.5;
      if (e.lt < CRACK) {
        const s = 2;
        heartGlow(c, hx + 9, hy + 8, 9 + e.kick * 4, C.pink, 0.3);
        sprite(c, HEART, HC, hx, hy - (e.kick > 0.6 ? 1 : 0), s);
      } else if (e.lt < CRACK + 0.5) {
        sprite(c, HEART, HC, hx, hy, 2);
        const n = Math.min(6, Math.floor((e.lt - CRACK) * 20) + 1);
        const zig = [[9, 0], [7, 3], [10, 6], [8, 9], [11, 12], [9, 15]];
        for (let k = 0; k < n; k++) rect(c, hx + zig[k][0], hy + zig[k][1], 2, 3, C.ink);
        if (!S.bits) {
          const r = rng(77);
          S.bits = Array.from({ length: 16 }, () => ({ x: hx + 9, y: hy + 8, vx: (r() - 0.5) * 60, vy: -20 - r() * 40, c: r() < 0.5 ? C.pink : C.red }));
        }
      } else {
        const d = e.lt - CRACK - 0.5;
        sprite(c, HEART_L, HC, hx - d * 7, hy + d * d * 10, 2);
        sprite(c, HEART_R, HC, hx + 8 + d * 7, hy + d * d * 12, 2);
      }
      if (S.bits) for (const b of S.bits) {
        b.vy += 120 * e.dt; b.x += b.vx * e.dt; b.y += b.vy * e.dt;
        if (b.y < 134) rect(c, b.x, b.y, 1, 1, b.c);
      }

      drawRain(c, S.rain, e.dt, alpha(C.lav, 0.5), 178);
    },
  });

  // 4 ── SPIRAL ──────────────────────────────────────────────────────────
  // shared psychedelic plasma: kaleidoscope-folded sine field at half res
  const PSY = ramp([C.ink, C.purple, C.magenta, C.pink, C.coral, C.amber, C.teal, C.sea, C.navy, C.ink]);
  const PSY_CSS = Array.from({ length: 64 }, (_, i) => `rgb(${PSY[i * 12]},${PSY[i * 12 + 1]},${PSY[i * 12 + 2]})`);
  function makePlasma() {
    const [sc, sx] = PX.mk(160, 90);
    return { sc, sx, img: sx.createImageData(160, 90) };
  }
  function drawPlasma(P, t, o = {}) {
    const d = P.img.data, seg = TAU / (o.folds || 6);
    const spin = t * (o.spin ?? 0.25), tw = o.twist ?? 0.012, pull = o.pull || 0, hole = o.hole || 0, sh = o.shift ?? 0.06, zoom = o.zoom || 1;
    for (let y = 0; y < 90; y++) {
      const dy = (y - 45) * zoom;
      for (let x = 0; x < 160; x++) {
        const dx = (x - 80) * zoom;
        const r = Math.sqrt(dx * dx + dy * dy);
        let a = Math.atan2(dy, dx) + spin + r * tw;
        a = ((a % seg) + seg) % seg; a = Math.abs(a - seg / 2);
        const u = r * Math.cos(a), v = r * Math.sin(a);
        const val = Math.sin(u * 0.14 + t) + Math.sin(v * 0.2 - t * 1.3) + Math.sin(r * 0.2 - t * 2.4 - pull) + Math.sin((u + v) * 0.07 + t * 0.7);
        const k = ((val * 0.2 + 0.5 + t * sh) % 1 + 1) % 1;
        const p = (k * 255 | 0) * 3, i = (y * 160 + x) * 4;
        const dark = r < hole ? 0.1 : 1;
        d[i] = PSY[p] * dark; d[i + 1] = PSY[p + 1] * dark; d[i + 2] = PSY[p + 2] * dark; d[i + 3] = 255;
      }
    }
    P.sx.putImageData(P.img, 0, 0);
    return P.sc;
  }

  scenes.push({
    caption: 'spiral', dur: 30,
    chroma: e => 1 + (e.kick > 0.7 ? 1 : 0),
    enter(c, e) { e.S.P = makePlasma(); },
    draw(c, e) {
      const t = e.t;
      drawPlasma(e.S.P, t, { folds: 6, spin: 0.25, twist: 0.012, pull: e.kick * 2.2, hole: 7 + e.kick * 4 });
      c.drawImage(e.S.P.sc, 0, 0, 160, 90, 0, 0, W, H);

      // a ring of hearts breathing on the beat
      const R = 58 + Math.sin(t * 0.8) * 8 + e.kick * 6;
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * TAU + t * 0.6;
        const x = 160 + Math.cos(a) * R * 1.35, y = 90 + Math.sin(a) * R;
        sprite(c, HEART, k % 2 ? HC : HC_RED, x - 9, y - 8, 2);
      }
      // the two halves orbit but never touch
      const a = t * 1.6, rr = 14 + Math.sin(t * 0.9) * 4;
      sprite(c, HEART_L, HC_RED, 160 + Math.cos(a) * rr - 5, 90 + Math.sin(a) * rr - 8, 2);
      sprite(c, HEART_R, HC_RED, 160 - Math.cos(a) * rr - 5, 90 - Math.sin(a) * rr - 8, 2);
    },
  });

  // 5 ── UP ON THE ROOF ──────────────────────────────────────────────────
  scenes.push({
    caption: 'up on the roof', dur: 30,
    chroma: e => (e.kick > 0.7 ? 1 : 0) + (e.p > 0.5 ? 1 : 0),
    enter(c, e) {
      e.S.P = makePlasma(); e.S.fx = VibeReels.kit.makeFx(); e.S.rings = []; e.S.ringBar = -1;
      const r = rng(41);
      Object.assign(e.S, {
        stars: makeStars(110, 13, 110),
        city: makeLayer(51, 15, 45, 10, 24, 180),
        bokeh: Array.from({ length: 90 }, () => ({ x: r() * W | 0, y: 128 + r() * 50 | 0, c: [C.amber, C.pink, C.teal, C.cream][r() * 4 | 0], p: r() * TAU })),
        clouds: Array.from({ length: 5 }, (_, k) => ({ x: r() * W, y: 20 + r() * 60, w: 30 + r() * 40, v: 3 + r() * 5 })),
        shooters: [], lastBar: -1,
      });
    },
    draw(c, e) {
      const S = e.S;
      skyGrad(c, [C.ink, C.indigo, C.plum, C.purple], 0, 140);
      // the sky itself swirls (same plasma as the spiral), stronger as it goes
      VibeReels.kit.drawPlasma(S.P, e.t, PSY, { folds: 6, spin: 0.3 + e.p * 0.6, twist: 0.03, pull: e.kick * 3, zoom: 1.6 - e.p * 0.6 });
      c.globalAlpha = 0.25 + 0.45 * smooth(e.p); c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H); c.globalAlpha = 1;
      drawStars(c, S.stars, e.t);

      const p = e.p, trip = 0.45 + 0.55 * smooth(p);

      // aurora ribbons fade in across the sky
      {
        for (let b = 0; b < 3; b++) {
          c.globalAlpha = (0.12 + 0.18 * trip) * (1 - b * 0.25);
          for (let x = 0; x < W; x += 2) {
            const y = 10 + b * 12 + Math.sin(x * 0.03 + e.t * 0.5 + b * 2) * 10;
            rect(c, x, y, 2, 10 + Math.sin(x * 0.06 + e.t + b) * 5 + e.bass * 6, [C.teal, C.pink, C.magenta][(b + (x >> 6)) % 3]);
          }
        }
        c.globalAlpha = 1;
      }

      // stars spiralling into the moon, faster as it goes
      const mx = 238, my = 48;
      for (let k = 0; k < 70; k++) {
        const arm = k % 3, rr = 30 + (k * 2.3) % 110, a0 = arm * TAU / 3 + rr * 0.04 - e.t * (0.15 + trip * 0.9);
        for (let tl = 0; tl < 4; tl++) {
          const a = a0 + tl * 0.03 * (0.5 + trip * 2);
          c.globalAlpha = (0.15 + trip * 0.6) * (1 - tl / 4);
          rect(c, mx + Math.cos(a) * rr * 1.5, my + Math.sin(a) * rr * 0.8, 1, 1, [C.cream, C.teal, C.pink][arm]);
        }
      }
      c.globalAlpha = 1;

      // pulse rings out of the moon on every bar
      if (e.bar !== S.ringBar) { S.ringBar = e.bar; S.rings.push({ r: 28, col: [C.pink, C.teal, C.amber][e.bar % 3] }); }
      S.rings = S.rings.filter(g => g.r < 160);
      c.lineWidth = 1 + Math.round(trip * 2);
      for (const g of S.rings) {
        g.r += (30 + trip * 50) * e.dt;
        c.globalAlpha = (0.2 + trip * 0.5) * (1 - g.r / 160); c.strokeStyle = g.col;
        c.beginPath(); c.arc(mx, my, g.r, 0, TAU); c.stroke();
      }
      c.globalAlpha = 1;

      // the moon turns into a portal: plasma swirls inside it
      const mr = 26 + e.kick * 2 + trip * 6;
      heartGlow(c, mx, my, mr + 12 + e.kick * 3, C.lav, 0.12 + trip * 0.1);
      heartGlow(c, mx, my, mr + 6, C.pink, 0.1 + trip * 0.15);
      circle(c, mx, my, mr, C.cream);
      circle(c, mx - 8, my - 6, 5, C.blush); circle(c, mx + 9, my + 7, 7, C.blush); circle(c, mx + 4, my - 12, 3, C.blush);
      {
        c.save(); c.beginPath(); c.arc(mx, my, mr - 1, 0, TAU); c.clip();
        c.globalAlpha = 0.7 + 0.3 * p;
        c.drawImage(S.P.sc, 0, 0, 160, 90, mx - mr * 1.8, my - mr, mr * 3.6, mr * 2);
        c.restore(); c.globalAlpha = 1;
      }

      // clouds drift across it
      for (const cl of S.clouds) {
        const x = ((cl.x + e.t * cl.v) % (W + 80)) - 60;
        c.globalAlpha = 0.55; c.fillStyle = C.violet;
        c.beginPath(); c.ellipse(x, cl.y, cl.w / 2, 4, 0, 0, TAU); c.fill();
        c.beginPath(); c.ellipse(x + 6, cl.y - 3, cl.w / 3, 3, 0, 0, TAU); c.fill();
        c.globalAlpha = 1;
      }

      // shooting stars on every other bar
      if (e.bar !== S.lastBar) {
        S.lastBar = e.bar;
        if (e.bar % 2 === 0) S.shooters.push({ x: 120 + Math.random() * 200, y: 5 + Math.random() * 30, life: 1 });
      }
      S.shooters = S.shooters.filter(s => s.life > 0);
      for (const s of S.shooters) {
        s.x -= 130 * e.dt; s.y += 50 * e.dt; s.life -= e.dt * 1.4;
        for (let k = 0; k < 12; k++) {
          c.globalAlpha = s.life * (1 - k / 12);
          rect(c, s.x + k * 2.6, s.y - k, 1, 1, k < 2 ? C.cream : C.lav);
        }
        c.globalAlpha = 1;
      }

      // city below
      drawLayer(c, S.city, e.t * 2, C.night, e, { wins: 0.25 });
      for (const b of S.bokeh) {
        const a = 0.35 + 0.35 * Math.sin(e.t * 1.5 + b.p);
        c.globalAlpha = a; rect(c, b.x, b.y, 1, 1, b.c);
      }
      c.globalAlpha = 1;

      // the far rooftop: one lit window, two tiny figures
      rect(c, 254, 108, 58, 72, C.night);
      rect(c, 268, 118, 16, 10, C.amber);
      rect(c, 273, 122, 2, 6, C.plum); rect(c, 277, 122, 2, 6, C.plum);
      if (e.kick > 0.7) rect(c, 275, 119, 1, 1, C.pink);

      // our roof
      rect(c, 0, 140, 212, 40, C.ink);
      rect(c, 0, 138, 214, 3, C.violet);
      // water tower
      rect(c, 22, 120, 2, 18, C.indigo); rect(c, 46, 120, 2, 18, C.indigo);
      rect(c, 18, 92, 34, 28, C.plum);
      for (let y = 96; y < 120; y += 6) rect(c, 18, y, 34, 1, C.indigo);
      c.fillStyle = C.plum; c.beginPath(); c.moveTo(16, 92); c.lineTo(54, 92); c.lineTo(35, 80); c.fill();
      // antenna
      rect(c, 186, 100, 1, 38, C.indigo); rect(c, 183, 106, 7, 1, C.indigo);
      if (e.kick > 0.5) { heartGlow(c, 186.5, 99, 3, C.red, 0.5); rect(c, 186, 98, 1, 2, C.red); }

      // sitting figure, legs swinging off the ledge
      sprite(c, SIT, FIG, 140, 138 - 24, 2);
      const sw = Math.round(Math.sin(e.beat * Math.PI) * 2);
      rect(c, 152, 140, 4, 5, C.navy);
      rect(c, 152 + sw, 145, 4, 6, C.navy);
      rect(c, 152 + sw, 151, 5, 2, C.cream);

      // the sky starts to ripple, then everything leaves glowing trails
      VibeReels.kit.waveRows(c, trip * 5 + e.bass * 2 * trip, 0.07, e.t * 2.5, 0, 122);
      VibeReels.kit.echo(c, S.fx, 1.02, 0.006, 0.1 + p * 0.25);
    },
  });

  // 6 ── TUNNEL VISION ───────────────────────────────────────────────────
  // falling through a heart-shaped tunnel; it speeds up and twists harder as the
  // bridge goes on, hearts rush out of the light at you, then everything whites out
  scenes.push({
    caption: 'tunnel vision', dur: 35,
    chroma: e => 1 + (e.kick > 0.6 ? 1 : 0) + (e.p > 0.55 ? 1 : 0),
    enter(c, e) {
      const [sc, sx] = PX.mk(160, 90);
      const [fc, fx] = PX.mk(16, 30);
      Object.assign(e.S, { sc, sx, img: sx.createImageData(160, 90), fc, fx, hearts: [], lastBeat: -1, travel: 0, spinA: 0 });
    },
    draw(c, e) {
      const S = e.S, d = S.img.data, t = e.t, p = e.p;
      S.travel += (1.4 + p * 3.4 + e.kick * 0.8) * e.dt;   // integrated, so speeding up never jerks back
      S.spinA += (0.25 + p * 0.9) * e.dt;
      const twist = 0.15 + p * 1.1, segs = 6 + 2 * Math.floor(p * 4), pump = 1 - e.kick * 0.1;
      for (let y = 0; y < 90; y++) {
        const dy = (y - 45) / 45;
        for (let x = 0; x < 160; x++) {
          const dx = (x - 80) / 45;
          const r = Math.sqrt(dx * dx + dy * dy) + 1e-4;
          const a = Math.atan2(dy, dx);
          const top = a + Math.PI / 2;   // 0 = straight up: notch there, point at the bottom → a heart
          const shape = 1 + 0.38 * Math.sin(a) - 0.3 * Math.exp(-top * top * 9);
          const rn = r / shape * pump;
          const z = 1 / rn;
          const u = z * 1.6 + S.travel;
          const v = (a + S.spinA) / TAU * segs + z * twist;
          const check = ((Math.floor(u) + Math.floor(v)) & 1) ? 1 : 0.5;
          const k = (((u * 0.07 + v / segs + t * 0.05) % 1) + 1) % 1;
          const pi = (k * 255 | 0) * 3;
          const fog = Math.min(1, rn * 1.8);
          const glow = (1 - fog) * (1 - fog);   // the light at the end of the tunnel
          const i = (y * 160 + x) * 4;
          d[i] = PSY[pi] * check * fog + 255 * glow;
          d[i + 1] = PSY[pi + 1] * check * fog + 241 * glow;
          d[i + 2] = PSY[pi + 2] * check * fog + 201 * glow;
          d[i + 3] = 255;
        }
      }
      S.sx.putImageData(S.img, 0, 0);
      c.drawImage(S.sc, 0, 0, 160, 90, 0, 0, W, H);

      // the walker, tumbling deeper in
      S.fx.clearRect(0, 0, 16, 30);
      sprite(S.fx, STAND, FIG, 0, 0, 2);
      const fs = 1.6 - p * 0.9;
      c.save();
      c.translate(160 + Math.sin(t * 0.7) * 22, 92 + Math.cos(t * 0.9) * 12);
      c.rotate(t * (0.8 + p * 2));
      c.scale(fs, fs);
      c.drawImage(S.fc, -8, -15);
      c.restore();

      // hearts (whole and broken) rushing out of the light, on the beat
      if (Math.floor(e.beat) !== S.lastBeat) {
        S.lastBeat = Math.floor(e.beat);
        const n = 1 + (p > 0.5 ? 1 : 0);
        for (let k = 0; k < n; k++) S.hearts.push({ a: Math.random() * TAU, z: 5, half: Math.random() < 0.3, red: Math.random() < 0.5, left: Math.random() < 0.5 });
      }
      for (const h of S.hearts) h.z -= e.dt * (1.2 + p * 2.5);
      S.hearts = S.hearts.filter(h => h.z > 0.25).sort((a, b) => b.z - a.z);
      for (const h of S.hearts) {
        const rr = 38 / h.z, s = Math.max(1, Math.min(9, Math.round(2.4 / h.z)));
        const x = 160 + Math.cos(h.a + S.spinA) * rr * 1.5, y = 90 + Math.sin(h.a + S.spinA) * rr;
        const rows = h.half ? (h.left ? HEART_L : HEART_R) : HEART;
        sprite(c, rows, h.red ? HC_RED : HC, x - rows[0].length * s / 2, y - 4 * s, s);
      }

      // white-out into the finale
      if (p > 0.92) { c.globalAlpha = (p - 0.92) / 0.08; rect(c, 0, 0, W, H, C.cream); c.globalAlpha = 1; }
    },
  });

  // 7 ── DANCE IT OFF ────────────────────────────────────────────────────
  // starts as a dark little disco, then melts into full psychedelia: plasma
  // walls, rainbow floor waves, ghost dancers, mirror kaleidoscope, and a giant
  // plasma heart swallowing the screen at the end
  const GHOSTS = [C.pink, C.teal, C.amber, C.magenta].map(col => ({ h: col, s: col, j: col, p: col, b: col }));
  const [HEART_MASK, hmx] = PX.mk(9, 8);
  sprite(hmx, HEART, { h: '#fff', w: '#fff' }, 0, 0, 1);
  const [HEART_DARK, hdx] = PX.mk(9, 8);
  sprite(hdx, HEART, { h: C.ink, w: C.ink }, 0, 0, 1);
  scenes.push({
    caption: 'dance it off', dur: 41,
    chroma: e => (e.kick > 0.75 ? 1 : 0) + 1 + Math.round(smooth(clamp((e.lt - 2) / 28, 0, 1)) * 2),
    enter(c, e) {
      const r = rng(5);
      e.S.conf = Array.from({ length: 90 }, () => ({ x: r() * W, y: r() * H, v: 18 + r() * 30, p: r() * TAU, c: [C.pink, C.teal, C.amber, C.lav, C.cream][r() * 5 | 0] }));
      e.S.spark = null;
      e.S.P = makePlasma();
      e.S.fx = VibeReels.kit.makeFx();
      const [hc, hx] = PX.mk(W, H); e.S.hc = hc; e.S.hx = hx;
    },
    draw(c, e) {
      const S = e.S, bx = 160, by = 30, bi = Math.floor(e.beat);
      const psy = 0.45 + 0.55 * smooth(clamp((e.lt - 2) / 28, 0, 1));   // starts mid-trip, full by 0:30 of this scene
      const fin = smooth(clamp((e.lt - 32) / 6, 0, 1));    // giant heart takeover
      rect(c, 0, 0, W, H, C.ink);
      skyGrad(c, [C.ink, C.night, C.indigo], 0, 130);
      if (psy > 0) {
        drawPlasma(S.P, e.t, { folds: 8, spin: 0.35 + psy * 0.4, twist: 0.02, pull: e.kick * 3, zoom: 1.2 - psy * 0.4, shift: 0.1 });
        c.globalAlpha = psy * 0.85; c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H); c.globalAlpha = 1;
      }

      // rotating light beams, more of them as it builds
      c.globalCompositeOperation = 'lighter';
      const beamCols = [C.pink, C.teal, C.amber, C.magenta, C.sea, C.coral];
      const nb = 6 + Math.round(psy * 6);
      for (let k = 0; k < nb; k++) {
        const a = e.t * (0.7 + psy * 0.6) + k * TAU / nb, sp = 0.09;
        c.globalAlpha = 0.16 + e.kick * 0.1;
        c.fillStyle = beamCols[(k + e.bar) % 6];
        c.beginPath(); c.moveTo(bx, by);
        c.lineTo(bx + Math.cos(a - sp) * 300, by + Math.sin(a - sp) * 300);
        c.lineTo(bx + Math.cos(a + sp) * 300, by + Math.sin(a + sp) * 300);
        c.fill();
      }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';

      // light-up floor → rainbow waves
      const rows = [7, 10, 13, 20];
      const tileCols = [C.magenta, C.teal, C.amber, C.violet, C.pink, C.sea];
      let y = 130;
      rows.forEach((rh, r) => {
        const tw = 18 + r * 10;
        for (let k = -12; k <= 12; k++) {
          const x = Math.round(160 + k * tw - tw / 2);
          const hv = hash(k + 40, r, bi);
          const wave = Math.sin(k * 0.8 + r * 1.2 - e.beat * Math.PI / 2);
          const lit = hv < 0.45 || wave > 1 - psy * 1.7;
          let col = C.plum;
          if (lit) col = psy > 0.4 ? PSY_CSS[(((k * 3 + r * 7 + Math.floor(e.beat * 2) * 5) % 64) + 64) % 64] : tileCols[(hv * 97 | 0) % 6];
          rect(c, x + 1, y + 1, tw - 1, rh - 1, col);
          if (lit && e.kick > 0.6) { c.globalAlpha = 0.5; rect(c, x + 2, y + 2, tw - 3, 1, C.cream); c.globalAlpha = 1; }
        }
        y += rh;
      });

      // spotlight pool
      c.globalAlpha = 0.25; c.fillStyle = C.cream;
      c.beginPath(); c.ellipse(160, 131, 26, 5, 0, 0, TAU); c.fill(); c.globalAlpha = 1;

      // ghost dancers: delayed echoes fanning out in neon
      if (psy > 0) {
        for (let g = 4; g >= 1; g--) {
          const spread = g * 30 * psy;
          const fr2 = ((bi - g) % 4 + 4) % 4;
          const spr2 = fr2 % 2 === 0 ? DANCE_UP : DANCE_SIDE;
          c.globalAlpha = psy * (1 - g * 0.17);
          for (const side of [-1, 1]) {
            sprite(c, spr2, GHOSTS[(g + (side > 0 ? 1 : 0)) % 4], 152 + side * spread, 98 - Math.round(e.kick * 3), 2, side < 0 ? fr2 !== 3 : fr2 === 3);
          }
        }
        c.globalAlpha = 1;
      }

      // the dancer
      const fr = bi % 4;
      const spr = fr % 2 === 0 ? DANCE_UP : DANCE_SIDE;
      sprite(c, spr, FIG, 152, 130 - 32 - Math.round(e.kick * 3), 2, fr === 3);

      // the heart puts itself back together
      const hy = 62 + Math.sin(e.t * 2) * 2;
      const merge = smooth(clamp(e.lt / 9, 0, 1));
      if (merge < 1) {
        const gap = (1 - merge) * 22;
        sprite(c, HEART_L, HC, 160 - 9 - gap, hy, 2);
        sprite(c, HEART_R, HC, 160 - 1 + gap, hy, 2);
      } else if (fin === 0) {
        if (!S.spark) S.spark = { t: e.lt };
        const st = e.lt - S.spark.t;
        if (st < 1.2) {
          for (let k = 0; k < 12; k++) {
            const a = k / 12 * TAU, rr = st * 50;
            c.globalAlpha = 1 - st / 1.2;
            rect(c, 160 + Math.cos(a) * rr, hy + 8 + Math.sin(a) * rr, 2, 2, k % 2 ? C.amber : C.cream);
          }
          c.globalAlpha = 1;
        }
        heartGlow(c, 160, hy + 8, 12 + e.kick * 6, C.pink, 0.3);
        sprite(c, HEART, HC, 160 - 9, hy - (e.kick > 0.6 ? 1 : 0), 2);
      }

      // disco ball
      rect(c, bx, 0, 1, by - 12, C.lav);
      for (let yy = -13; yy <= 13; yy += 3) for (let xx = -13; xx <= 13; xx += 3) {
        if (xx * xx + yy * yy > 180) continue;
        const v = hash(Math.floor((xx + e.t * 24) / 3), yy, 2);
        rect(c, bx + xx - 1, by + yy - 1, 3, 3, v < 0.25 ? C.cream : v < 0.55 ? C.lav : v < 0.8 ? C.sea : C.violet);
      }
      if (e.kick > 0.7) {
        const sx = bx + (hash(bi, 1) - 0.5) * 22, sy = by + (hash(bi, 2) - 0.5) * 22;
        rect(c, sx - 3, sy, 7, 1, C.cream); rect(c, sx, sy - 3, 1, 7, C.cream);
      }

      // confetti
      const nConf = 40 + Math.round(psy * 50);
      for (let k = 0; k < S.conf.length; k++) {
        const p = S.conf[k];
        p.y += p.v * (1 + psy) * e.dt; if (p.y > H) { p.y = -4; p.x = Math.random() * W; }
        if (k >= nConf) continue;
        const x = p.x + Math.sin(e.t * 2 + p.p) * 6;
        rect(c, x, p.y, Math.sin(e.t * 6 + p.p) > 0 ? 2 : 1, 1, p.c);
      }

      // the whole room folds into a spinning kaleidoscope, with melting rows and glowing echoes
      const K = VibeReels.kit;
      const mir = clamp((psy - 0.4) / 0.5, 0, 1);
      K.waveRows(c, psy * 6, 0.06, e.t * 3);
      K.kaleido(c, S.fx, 8 + 4 * Math.floor(mir * 1.99), e.t * 0.3, mir * 0.9, e.t * 0.15);
      K.echo(c, S.fx, 1.03 + psy * 0.03, 0.02, psy * 0.35);
      if (!e.calm && psy > 0.5 && e.bp < 0.07) { c.globalAlpha = 0.12 + psy * 0.15; rect(c, 0, 0, W, H, C.cream); c.globalAlpha = 1; }

      // finale: a giant heart filled with the plasma swallows the screen
      if (fin > 0) {
        const hs = 2 + fin * 14 * (1 + e.kick * 0.05);
        const w = 9 * hs, h = 8 * hs, x = 160 - w / 2, y2 = hy + (92 - h / 2 - 62) * fin;
        S.hx.globalCompositeOperation = 'source-over';
        S.hx.clearRect(0, 0, W, H);
        S.hx.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);
        S.hx.globalCompositeOperation = 'destination-in';
        S.hx.drawImage(HEART_MASK, Math.round(x), Math.round(y2), Math.round(w), Math.round(h));
        S.hx.globalCompositeOperation = 'source-over';
        heartGlow(c, 160, y2 + h * 0.45, w * 0.55, C.pink, 0.3 * fin);
        // dark halo + glowing cream rim so the heart reads against the plasma
        const rim = Math.max(2, hs * 0.45);
        c.globalAlpha = 0.85 * fin;
        c.drawImage(HEART_DARK, Math.round(x - rim * 2), Math.round(y2 - rim * 2), Math.round(w + rim * 4), Math.round(h + rim * 4));
        c.globalAlpha = 1;
        c.drawImage(HEART_MASK, Math.round(x - rim), Math.round(y2 - rim), Math.round(w + rim * 2), Math.round(h + rim * 2));
        c.drawImage(S.hc, 0, 0);
      }
      // last seconds: a burst of light
      const burst = smooth(clamp((e.lt - (e.dur - 5)) / 1.6, 0, 1));
      if (burst > 0) {
        c.save(); c.globalCompositeOperation = 'lighter';
        heartGlow(c, 160, 92, 20 + burst * 240, C.cream, burst);
        c.restore();
      }
    },
  });

  VibeReels.register({
    slug: 'the-less-i-know-the-better',
    title: 'The Less I Know The Better',
    artist: 'Tame Impala',
    album: 'Currents (2015)',
    spotify: 'https://open.spotify.com/track/6K4t31amVTZDgR3sKmwUJJ',
    bpm: 117,   // approximate; press T to tap the real tempo in
    trip: 3,   // story-led, gets properly wild from the spiral on
    cover: 95,
    escalate: 2,   // extra colour-split that grows over the whole song
    // whole-song ramp (G: 0 → 1): melt, glow trails, then a kaleidoscope in the second half
    post(c, e, fx) {
      const K = VibeReels.kit, G = e.G;
      K.waveRows(c, G * 6 + e.bass * G * 3, 0.06, e.t * 2.5);
      K.kaleido(c, fx, 6 + 2 * Math.floor(G * 4), e.t * 0.2, clamp((G - 0.48) * 1.6, 0, 0.55), e.t * 0.1);
      K.echo(c, fx, 1.01 + G * 0.04, G * 0.02, 0.04 + G * 0.36);
    },
    accent: '#ff4fa3',
    blurb: 'A rainy neon night walk, a glance through a lit window, a heart that cracks and spirals. Then a free-fall through a tunnel of hearts, and a dance floor that melts into pure colour.',
    dither: 36,
    groove: [1, 0, 0, .6, 0, .85, 0, 0, 1, 0, .7, 0, 0, .6, .9, 0],
    palette: Object.values(C),
    scenes,
  });
})();
