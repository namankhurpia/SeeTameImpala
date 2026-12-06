/* Let It Happen: Tame Impala (Currents, 2015) · trip level 5
 *
 * Same walker, now swept away. Starts on a calm ocean and builds to the flood.
 * Everything in the colour-cycling half of the palette keeps rotating, faster
 * as the song builds. No lyrics on screen; pictures only.
 *
 *   undertow     night ocean, aurora, drifting on a raft with a lantern
 *   the current  thousands of particles in a flow field; he's swept along
 *   stuck        the skipping-record section: a stuttering loop, the frame
 *                multiplying into a grid of delayed copies
 *   rising       infinite zoom-out feedback; shapes and walkers bloom outward
 *   let go       calm breakdown: a breathing mandala, his body dissolving into light
 *   flood        the peak: warp kaleidoscope, orbiting hearts and walkers,
 *                4-way mirror fold, strobe on the bar
 *   afterglow    dawn over the ocean, hearts drifting up
 *
 * Scene lengths add up to the track's 7:48. Boundaries are approximate.
 */
(() => {
  const { PX, kit } = VibeReels;
  const { W, H, rect, circle, sprite, clamp, smooth, hash, rng, ramp } = PX;
  const { TAU, STAND, WALK, SIT, DANCE_UP, DANCE_SIDE, HEART, HEART_L, HEART_R,
    skyGrad, makeStars, drawStars, glow, spriteBuf, rotSprite, makeHalf, drawPlasma, mirror } = kit;

  // fixed colours (never cycle) ...
  const F = {
    ink: '#07041a', night: '#120833', deep: '#24104f', cream: '#fff4d6',
    skin: '#ffb08a', hair: '#7a3b2e', navy: '#1f4f8a', jacket: '#5ee6d0',
  };
  // ... and a 16-step hue wheel that rotates (colour cycling)
  const R = ['#3a0ca3', '#5a189a', '#7b2cbf', '#c026d3', '#f72585', '#ff4d6d', '#ff7b54', '#ffb703',
    '#ffe66d', '#b5e48c', '#52b788', '#2ec4b6', '#00b4d8', '#3a86ff', '#4361ee', '#4b2bd1'];
  const rc = i => R[((Math.floor(i) % 16) + 16) % 16];
  const WHEEL = ramp(R.concat([R[0]]));
  const FIG = { h: F.hair, s: F.skin, j: F.jacket, p: F.navy, b: F.cream };
  const HC = { h: R[4], w: F.cream };
  const GLOW_FIG = col => ({ h: col, s: col, j: col, p: col, b: col });

  // ---------- the ocean (opening + closing) ----------
  function drawOcean(c, e, S, o) {
    const HZ = 100, t = e.t;
    if (o.dawn) skyGrad(c, [F.night, R[1], R[4], R[6], R[7]], 0, HZ);
    else skyGrad(c, [F.ink, F.night, F.deep], 0, HZ);
    drawStars(c, S.stars, t, F.cream, R[14]);

    if (o.aurora > 0) {
      for (let b = 0; b < 4; b++) {
        c.globalAlpha = o.aurora * (0.4 - b * 0.06);
        for (let x = 0; x < W; x += 2) {
          const y = 14 + b * 9 + Math.sin(x * 0.025 + t * 0.4 + b * 1.7) * 9 + Math.sin(x * 0.07 - t * 0.9) * 3;
          const h = 12 + Math.sin(x * 0.05 + t + b) * 6 + e.bass * 6;
          rect(c, x, y, 2, h, rc(b * 3 + x / 40));
        }
      }
      c.globalAlpha = 1;
    }

    const sx = 160, sy = o.dawn ? HZ + 18 - o.rise * 60 : 50;
    const sun = F.cream;   // fixed colour, so the cycling never darkens it
    glow(c, sx, sy, 36 + e.kick * 3, o.dawn ? R[6] : R[14], 0.18);
    glow(c, sx, sy, 27, sun, 0.25);
    circle(c, sx, sy, 20, sun);
    if (!o.dawn) { circle(c, sx - 6, sy - 5, 4, F.skin); circle(c, sx + 7, sy + 6, 5, F.skin); }

    rect(c, 0, HZ, W, H - HZ, F.ink);
    let y = HZ;
    for (let j = 0; j < 24 && y < H; j++) {
      const hRow = 1 + j * 0.45;
      const amp = 0.6 + j * 0.35 + e.bass * j * 0.12;
      const col = rc(j + 4);
      for (let x = 0; x < W; x += 2) {
        const yy = y + Math.sin(x * (0.09 - j * 0.003) + t * (1.2 + j * 0.05) + j * 1.3) * amp;
        rect(c, x, yy, 2, hRow + 1, j % 2 ? F.night : F.deep);
        rect(c, x, yy, 2, 1, col);
      }
      y += hRow + 1.5;
    }
    for (let k = 0; k < 14; k++) {
      const yy = HZ + 3 + k * 5, w = 30 - k + Math.sin(t * 3 + k) * 6;
      c.globalAlpha = 0.55; rect(c, sx - w / 2 + Math.sin(t * 2 + k) * 3, yy, w, 1, sun); c.globalAlpha = 1;
    }
    for (const g of S.glints) {
      g.x += g.v * e.dt; if (g.x > W) g.x -= W;
      const a = 0.5 + 0.5 * Math.sin(t * 3 + g.p);
      if (a > 0.6) rect(c, g.x, g.y, 1, 1, a > 0.92 ? F.cream : R[11]);
    }

    // the raft, the walker, the lantern
    const bob = Math.sin(e.beat * Math.PI / 2) * 1.5;
    const rx = 146 + Math.sin(t * 0.2) * 24, ry = 130 + bob;
    sprite(c, SIT, FIG, rx + 4, ry - 24, 2);
    rect(c, rx - 6, ry + 2, 42, 4, F.hair);
    rect(c, rx - 6, ry + 6, 42, 1, F.ink);
    rect(c, rx + 31, ry - 16, 1, 18, F.hair);
    glow(c, rx + 31, ry - 18, 7 + e.kick * 3, R[7], 0.4);
    rect(c, rx + 30, ry - 19, 3, 3, F.cream);
  }
  function oceanState(S) {
    const r = rng(17);
    S.stars = makeStars(90, 21, 80);
    S.glints = Array.from({ length: 170 }, () => ({ x: r() * W, y: 104 + r() * 76, v: 6 + r() * 16, p: r() * TAU }));
  }

  // ---------- the skipping-record clock ----------
  function stutter(e) {
    const seg = Math.floor(e.beat / 8);
    const s0 = seg * 8;
    const loop = [0.5, 0.25, 1, 0.5][seg % 4] * (e.p > 0.6 ? 0.5 : 1);
    const local = e.beat - s0;
    const vbeat = s0 + (local % loop);
    return { seg, vt: vbeat * 0.48, phase: (local % loop) / loop };
  }

  const scenes = [];

  // 1 ── UNDERTOW ─────────────────────────────────────────────────────────
  scenes.push({
    caption: 'undertow', dur: 50,
    cycle: e => Math.floor(e.t * (1 + e.p * 2)),
    chroma: e => (e.kick > 0.8 ? 1 : 0),
    enter(c, e) { oceanState(e.S); },
    draw(c, e) { drawOcean(c, e, e.S, { aurora: 0.15 + smooth(e.p) * 0.85 }); },
  });

  // 2 ── THE CURRENT ──────────────────────────────────────────────────────
  scenes.push({
    caption: 'the current', dur: 100,
    cycle: e => Math.floor(e.t * (3 + e.p * 6)),
    chroma: e => 1 + (e.kick > 0.7 ? 1 : 0),
    enter(c, e) {
      rect(c, 0, 0, W, H, F.ink);
      const r = rng(8);
      Object.assign(e.S, {
        parts: Array.from({ length: 1500 }, (_, i) => ({ x: r() * W, y: r() * H, i })),
        fig: spriteBuf(), rings: [], lastBar: -1,
      });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p;
      c.globalAlpha = 0.13 - p * 0.07; rect(c, 0, 0, W, H, F.ink); c.globalAlpha = 1;   // trails get longer

      const n = Math.floor(600 + p * 900);
      const sp = (28 + p * 45 + e.kick * 30) * e.dt;
      for (let k = 0; k < n; k++) {
        const q = S.parts[k];
        const ang = Math.sin(q.x * 0.018 + t * 0.3) * 1.6 + Math.cos(q.y * 0.022 - t * 0.25) * 1.6 + Math.sin((q.x - q.y) * 0.009 + t * 0.4);
        q.x += (Math.cos(ang) + 0.9) * sp; q.y += Math.sin(ang) * sp;
        if (q.x > W) q.x -= W; else if (q.x < 0) q.x += W;
        if (q.y > H) q.y -= H; else if (q.y < 0) q.y += H;
        if (Math.random() < 0.006) { q.x = Math.random() * W; q.y = Math.random() * H; }   // keep the field full
        c.fillStyle = rc(q.i % 7 + q.y / 30);
        c.fillRect(q.x | 0, q.y | 0, q.i % 3 ? 1 : 2, 1);
      }

      // ripples on every bar
      if (e.bar !== S.lastBar) { S.lastBar = e.bar; S.rings.push({ x: Math.random() * W, y: Math.random() * H, r: 0, col: Math.random() * 16 }); }
      S.rings = S.rings.filter(g => g.r < 90);
      c.lineWidth = 1;
      for (const g of S.rings) {
        g.r += 40 * e.dt;
        c.globalAlpha = 1 - g.r / 90; c.strokeStyle = rc(g.col);
        c.beginPath(); c.arc(g.x, g.y, g.r, 0, TAU); c.stroke();
      }
      c.globalAlpha = 1;

      // the walker, tumbling downstream (leaves a ghost trail in the fade)
      const lt = e.lt;
      const fx = ((lt * 16) % (W + 60)) - 30, fy = 90 + Math.sin(lt * 0.7) * 42;
      rotSprite(c, S.fig, STAND, FIG, fx, fy, 2, lt * 1.3);
    },
  });

  // 3 ── STUCK ────────────────────────────────────────────────────────────
  scenes.push({
    caption: 'stuck', dur: 45,
    cycle: e => { const s = stutter(e); return s.seg * 5 + Math.floor(s.vt * 4); },
    chroma: e => 1 + (stutter(e).phase < 0.15 ? 2 : 0),
    shake: e => (stutter(e).phase < 0.08 ? 2 : 0),
    enter(c, e) { e.S.ring = Array.from({ length: 10 }, () => PX.mk(W, H)); e.S.head = 0; },
    draw(c, e) {
      const S = e.S, p = e.p;
      const { vt, phase } = stutter(e);
      const cx = 160, cy = 106;

      for (let k = 15; k >= 0; k--) circle(c, cx, cy, k * 14 + (vt * 20) % 14, rc(k + vt * 6));

      // the record
      circle(c, cx, cy, 60, F.ink);
      c.strokeStyle = F.night; c.lineWidth = 1;
      for (let g = 24; g < 60; g += 3) { c.beginPath(); c.arc(cx, cy, g, 0, TAU); c.stroke(); }
      c.save(); c.translate(cx, cy); c.rotate(vt * 3.5);
      c.globalAlpha = 0.22; c.fillStyle = F.cream;
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 58, -0.2, 0.2); c.fill();
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 58, Math.PI - 0.2, Math.PI + 0.2); c.fill();
      c.globalAlpha = 1;
      circle(c, 0, 0, 18, rc(vt * 2));
      sprite(c, HEART, HC, -9, -8, 2);
      c.restore();

      // the walker, running on the record and getting nowhere
      sprite(c, WALK[Math.floor(vt * 4) % 4], FIG, cx - 8, cy - 60 - 30, 2);

      // tonearm: jumps back on every skip
      const na = -0.35 - (phase < 0.15 ? 0.1 : 0);
      const nx = cx + 52 * Math.cos(na), ny = cy + 52 * Math.sin(na);
      c.strokeStyle = F.cream; c.lineWidth = 2;
      c.beginPath(); c.moveTo(296, 22); c.lineTo(nx + 10, ny - 14); c.lineTo(nx, ny); c.stroke();
      circle(c, 296, 22, 5, F.cream); circle(c, 296, 22, 2, F.ink);

      // remember this frame, then tile the screen with delayed copies
      const slot = S.ring[S.head];
      slot[1].clearRect(0, 0, W, H); slot[1].drawImage(c.canvas, 0, 0);
      S.head = (S.head + 1) % 10;
      const n = [1, 2, 2, 3, 3, 4][Math.min(5, Math.floor(p * 6))];
      if (n > 1) {
        for (let iy = 0; iy < n; iy++) for (let ix = 0; ix < n; ix++) {
          const d = (ix + iy * n) % 10;
          const src = S.ring[(S.head - 1 - d + 20) % 10][0];
          c.drawImage(src, Math.round(ix * W / n), Math.round(iy * H / n), Math.ceil(W / n), Math.ceil(H / n));
        }
      }
      // datamosh blocks on the hits
      if (e.kick > 0.6 && p > 0.25) {
        for (let k = 0; k < 6 + p * 10; k++) {
          const bx = Math.random() * W | 0, by = Math.random() * H | 0;
          c.drawImage(c.canvas, bx, by, 24, 16, bx + (Math.random() - 0.5) * 30, by + (Math.random() - 0.5) * 8, 24, 16);
        }
      }
      if (phase < 0.1 && !e.calm) { c.globalAlpha = 0.28; rect(c, 0, 0, W, H, F.cream); c.globalAlpha = 1; }
    },
  });

  // 4 ── RISING ───────────────────────────────────────────────────────────
  scenes.push({
    caption: 'rising', dur: 75,
    cycle: e => Math.floor(e.t * (4 + e.p * 6)),
    chroma: e => 1 + (e.kick > 0.6 ? 1 : 0),
    enter(c, e) {
      const [tc, tx] = PX.mk(W, H);
      Object.assign(e.S, { tc, tx, lastHalf: -1, fig: spriteBuf() });
      rect(c, 0, 0, W, H, F.ink);
    },
    draw(c, e) {
      const S = e.S, p = e.p, k60 = e.dt * 60;
      // zoom the last frame outward: everything flies past you
      S.tx.clearRect(0, 0, W, H); S.tx.drawImage(c.canvas, 0, 0);
      const z = 1 + (0.012 + p * 0.02 + e.kick * 0.015) * k60;
      const rot = (0.004 + p * 0.012) * k60 * (Math.floor(e.bar / 8) % 2 ? -1 : 1);
      rect(c, 0, 0, W, H, F.ink);
      c.save(); c.translate(160, 90); c.rotate(rot); c.scale(z, z);
      c.globalAlpha = 0.993; c.drawImage(S.tc, -160, -90);
      c.restore(); c.globalAlpha = 1;

      // a constant stream of rings: becomes a tunnel of colour flowing outward
      c.lineWidth = 2; c.strokeStyle = rc(e.t * 8);
      c.beginPath(); c.arc(160, 90, 5 + e.kick * 3, 0, TAU); c.stroke();
      // new shapes are born at the centre on every half beat
      const half = Math.floor(e.beat * 2);
      if (half !== S.lastHalf) {
        S.lastHalf = half;
        const kind = half % 4, col = rc(half);
        c.save(); c.translate(160, 90);
        if (kind === 0) {
          sprite(c, HEART, { h: col, w: col }, -18, -16, 4);
          sprite(c, HEART, { h: F.ink, w: F.ink }, -13.5, -12, 3);
        } else if (kind === 1 || kind === 3) {
          const pts = 5 + Math.floor(p * 7), r1 = 16, r2 = 7;
          c.strokeStyle = col; c.lineWidth = 2; c.beginPath();
          for (let i = 0; i <= pts * 2; i++) {
            const a = i / (pts * 2) * TAU + half * 0.3, r = i % 2 ? r2 : r1;
            i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          c.stroke();
        } else {
          rotSprite(c, S.fig, WALK[(half >> 1) % 4], FIG, 0, 0, 2, 0);
        }
        c.restore();
      }
      glow(c, 160, 90, 3 + e.kick * 3, F.cream, 0.8);

      if (p > 0.6) mirror(c, clamp((p - 0.6) / 0.3, 0, 1), 'h');
    },
  });

  // 5 ── LET GO ───────────────────────────────────────────────────────────
  scenes.push({
    caption: 'let go', dur: 75,
    cycle: e => Math.floor(e.t * 1.5),
    chroma: e => (e.kick > 0.85 ? 1 : 0),
    enter(c, e) {
      Object.assign(e.S, { P: makeHalf(), fig: spriteBuf(), motes: [], halos: [], lastBar: -1, stars: makeStars(70, 4, H) });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p;
      rect(c, 0, 0, W, H, F.ink);
      drawPlasma(S.P, t * 0.45, WHEEL, { folds: 12, spin: 0.12, twist: 0.02, zoom: 1.3 + Math.sin(t * 0.3) * 0.3, shift: 0.03, pull: e.kick });
      c.globalAlpha = 0.8; c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H); c.globalAlpha = 1;
      drawStars(c, S.stars, t, F.cream, R[14]);

      // slow halos on every bar
      if (e.bar !== S.lastBar) { S.lastBar = e.bar; S.halos.push({ r: 4 }); }
      S.halos = S.halos.filter(h => h.r < 200);
      c.lineWidth = 2;
      for (const h of S.halos) {
        h.r += 22 * e.dt;
        c.globalAlpha = 0.5 * (1 - h.r / 200); c.strokeStyle = F.cream;
        c.beginPath(); c.arc(160, 92, h.r, 0, TAU); c.stroke();
      }
      c.globalAlpha = 1;

      // he floats, then comes apart into light
      const fx = 160 + Math.sin(t * 0.3) * 10, fy = 92 + Math.sin(t * 0.5) * 5;
      const solid = 1 - smooth(clamp((p - 0.3) / 0.55, 0, 1));
      glow(c, fx, fy, 30 + e.kick * 6, F.cream, 0.12);
      if (solid > 0) rotSprite(c, S.fig, STAND, FIG, fx, fy, 3, Math.sin(t * 0.3) * 0.3, solid);
      const spawn = (2 + p * 12) * e.dt * 60;
      for (let k = 0; k < spawn; k++) {
        S.motes.push({ x: fx + (Math.random() - 0.5) * 24, y: fy + (Math.random() - 0.5) * 44, vx: (Math.random() - 0.5) * 24, vy: -8 - Math.random() * 22, life: 1 + Math.random(), col: Math.random() * 16 });
      }
      S.motes = S.motes.filter(m => m.life > 0);
      for (const m of S.motes) {
        m.life -= e.dt * 0.6; m.x += m.vx * e.dt; m.y += m.vy * e.dt;
        c.globalAlpha = Math.min(1, m.life); rect(c, m.x, m.y, 2, 2, rc(m.col));
      }
      c.globalAlpha = 1;
    },
  });

  // 6 ── FLOOD ────────────────────────────────────────────────────────────
  scenes.push({
    caption: 'flood', dur: 90,
    cycle: e => Math.floor(e.t * (8 + e.p * 10)),
    chroma: e => 2 + (e.kick > 0.6 ? 1 : 0),
    shake: e => (e.kick > 0.85 ? 1 : 0),
    enter(c, e) {
      const r = rng(31);
      Object.assign(e.S, {
        P: makeHalf(), fig: spriteBuf(),
        parts: Array.from({ length: 500 }, () => ({ a: r() * TAU, r: 10 + r() * 150, v: 0.5 + r() * 1.5, c: r() * 16 })),
      });
    },
    draw(c, e) {
      const S = e.S, t = e.t, p = e.p, d = S.P.img.data;
      // warp kaleidoscope: tunnel depth + folded plasma
      const seg = TAU / (8 + 2 * Math.floor(p * 4));
      for (let y = 0; y < 90; y++) {
        const dy = y - 45;
        for (let x = 0; x < 160; x++) {
          const dx = x - 80;
          const r = Math.sqrt(dx * dx + dy * dy);
          let a = Math.atan2(dy, dx) + t * 0.4 + r * 0.01;
          a = ((a % seg) + seg) % seg; a = Math.abs(a - seg / 2);
          const u = r * Math.cos(a), v = r * Math.sin(a);
          const depth = 40 / (r + 2) + t * 2;
          const val = Math.sin(u * 0.15 + t * 1.3) + Math.sin(v * 0.22 - t) + Math.sin(depth * 2) + Math.sin(r * 0.12 - t * 3 - e.kick * 2);
          const k = ((val * 0.18 + t * 0.15 + depth * 0.05) % 1 + 1) % 1;
          const pi = (k * 255 | 0) * 3, i = (y * 160 + x) * 4;
          d[i] = WHEEL[pi]; d[i + 1] = WHEEL[pi + 1]; d[i + 2] = WHEEL[pi + 2]; d[i + 3] = 255;
        }
      }
      S.P.sx.putImageData(S.P.img, 0, 0);
      c.drawImage(S.P.sc, 0, 0, 160, 90, 0, 0, W, H);

      // particle whirlpool
      for (const q of S.parts) {
        q.a += (q.v + 40 / (q.r + 10)) * e.dt * (1 + p);
        q.r -= (6 + p * 20) * e.dt; if (q.r < 6) q.r = 160;
        rect(c, 160 + Math.cos(q.a) * q.r * 1.4, 90 + Math.sin(q.a) * q.r, 2, 1, q.c > 12 ? F.cream : rc(q.c));
      }

      // orbiting rings of hearts and walkers, alternating directions
      for (let j = 0; j < 3; j++) {
        const cnt = 6 + j * 2, rr = 34 + j * 26 + e.kick * 6, dir = j % 2 ? -1 : 1;
        for (let k = 0; k < cnt; k++) {
          const a = k / cnt * TAU + t * 0.5 * dir * (1 + p);
          const x = 160 + Math.cos(a) * rr * 1.45, y = 90 + Math.sin(a) * rr;
          if (j === 1) sprite(c, WALK[(Math.floor(e.beat * 2) + k) % 4], GLOW_FIG(rc(k * 2 + t * 4)), x - 4, y - 8, 1);
          else sprite(c, (k + j) % 3 === 0 ? HEART_L : (k + j) % 3 === 1 ? HEART_R : HEART, HC, x - 6, y - 6, j === 0 ? 1 : 2);
        }
      }

      // he dances in the eye of it
      const bi = Math.floor(e.beat);
      sprite(c, bi % 2 ? DANCE_SIDE : DANCE_UP, FIG, 148, 66 - Math.round(e.kick * 4), 3, bi % 4 === 3);

      // fold into a 4-way kaleidoscope
      const m = clamp((p - 0.15) / 0.3, 0, 1);
      mirror(c, m, 'h'); mirror(c, m, 'v');

      // strobe on the bar
      if (!e.calm && e.beat % 4 < 0.12) { c.globalAlpha = 0.3; rect(c, 0, 0, W, H, F.cream); c.globalAlpha = 1; }
    },
  });

  // 7 ── AFTERGLOW ────────────────────────────────────────────────────────
  scenes.push({
    caption: 'afterglow', dur: 33,
    cycle: e => Math.floor(e.t),
    enter(c, e) { oceanState(e.S); e.S.hearts = []; e.S.lastBar = -1; },
    draw(c, e) {
      const S = e.S;
      drawOcean(c, e, S, { dawn: true, rise: smooth(e.p), aurora: 0.6 * (1 - e.p) });
      if (e.bar !== S.lastBar) { S.lastBar = e.bar; if (e.bar % 2 === 0) S.hearts.push({ x: 120 + Math.random() * 80, y: 120, s: Math.random() < 0.5 ? 1 : 2 }); }
      S.hearts = S.hearts.filter(h => h.y > -20);
      for (const h of S.hearts) { h.y -= 9 * e.dt; h.x += Math.sin(e.t + h.y * 0.05) * 0.2; sprite(c, HEART, HC, h.x, h.y, h.s); }
    },
  });

  VibeReels.register({
    slug: 'let-it-happen',
    title: 'Let It Happen',
    artist: 'Tame Impala',
    album: 'Currents (2015)',
    spotify: 'https://open.spotify.com/track/2X485T9Z5Ly0xyaghN73ed',
    bpm: 125,   // approximate; press T to tap the real tempo in
    trip: 5,   // the most out-there: flow fields, the skipping loop, the flood
    cover: 400,
    accent: '#f72585',
    blurb: 'Drifting out on a night ocean, then swept into the current, stuck in a skipping loop, rising, dissolving into light, and flooded with colour until dawn.',
    dither: 32,
    groove: [1, .3, .6, .3, .9, .3, .6, .4, 1, .3, .6, .3, .9, .4, .7, .5],
    palette: Object.values(F).concat(R),
    cycleFrom: Object.keys(F).length,
    scenes,
  });
})();
