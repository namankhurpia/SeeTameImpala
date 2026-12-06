/* Shared kit for song reels: the walker sprites, hearts, and reusable effects.
 * Songs added after "The Less I Know The Better" build on this.
 */
(() => {
  const { PX } = VibeReels;
  const { W, H, rect, circle, sprite, slice, rng } = PX;
  const TAU = Math.PI * 2;

  // ---------- the walker (same character across every reel) ----------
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
    's......s', 'j.hhhh.j', 'jhhhhhhj', 'jhhsshhj', 'jjhsssjj', '.jjssjj.', '..jjjj..', '.jjjjjj.',
    '..jjjj..', '..jjjj..', '..jjjj..', '..pppp..', '..pp.pp.', '.pp...pp', '.pp...pp', '.bb...bb',
  ];
  const DANCE_SIDE = [
    '..hhhh..', '.hhhhhh.', '.hhsshh.', '.hhsssh.', '..hsss..', '...ss..s', '..jjjjjj', '.jjjjjj.',
    '.jjjjj..', 's.jjjj..', '..jjjj..', '..pppp..', '..pp.pp.', '..pp..pp', '..pp..pp', '..bb..bb',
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

  // ---------- helpers ----------
  function skyGrad(c, stops, y0 = 0, y1 = H) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
    c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0);
  }
  function makeStars(n, seed, maxY) {
    const r = rng(seed);
    return Array.from({ length: n }, () => ({ x: r() * W | 0, y: r() * maxY | 0, p: r() * TAU, s: 0.5 + r() * 2 }));
  }
  function drawStars(c, stars, t, hi = '#fff4d6', lo = '#c9b6ff') {
    for (const s of stars) {
      const tw = Math.sin(t * s.s + s.p);
      if (tw > 0.1) rect(c, s.x, s.y, 1, 1, tw > 0.85 ? hi : lo);
      if (tw > 0.97) { rect(c, s.x - 1, s.y, 3, 1, lo); rect(c, s.x, s.y - 1, 1, 3, lo); }
    }
  }
  function glow(c, x, y, r, col, a) { c.globalAlpha = a; circle(c, x, y, r, col); c.globalAlpha = 1; }

  // a small offscreen buffer so sprites can be rotated / scaled as one piece
  function spriteBuf() { const [c, x] = PX.mk(12, 18); return { c, x }; }
  function rotSprite(c, buf, rows, colors, x, y, scale, angle, alpha = 1) {
    buf.x.clearRect(0, 0, buf.c.width, buf.c.height);
    sprite(buf.x, rows, colors, 0, 0, 1);
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y); c.rotate(angle); c.scale(scale, scale);
    c.drawImage(buf.c, -rows[0].length / 2, -rows.length / 2);
    c.restore();
  }

  // half-res pixel field (160x90) that gets scaled up 2x
  function makeHalf() {
    const [sc, sx] = PX.mk(160, 90);
    return { sc, sx, img: sx.createImageData(160, 90) };
  }
  // kaleidoscope-folded sine plasma (the spiral look), any ramp
  function drawPlasma(P, t, ramp, o = {}) {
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
        d[i] = ramp[p] * dark; d[i + 1] = ramp[p + 1] * dark; d[i + 2] = ramp[p + 2] * dark; d[i + 3] = 255;
      }
    }
    P.sx.putImageData(P.img, 0, 0);
    return P.sc;
  }
  // fold the canvas onto itself: left half → right (h), top half → bottom (v)
  function mirror(c, amount, axis = 'h') {
    if (amount <= 0) return;
    c.save(); c.globalAlpha = amount;
    if (axis === 'h') { c.translate(W, 0); c.scale(-1, 1); c.drawImage(c.canvas, 0, 0, W / 2, H, 0, 0, W / 2, H); }
    else { c.translate(0, H); c.scale(1, -1); c.drawImage(c.canvas, 0, 0, W, H / 2, 0, 0, W, H / 2); }
    c.restore();
  }

  // ---------- post effects a scene can layer on top of itself ----------
  // scratch buffers: tc = copy of this frame, pc = previous frame (for echoes)
  function makeFx() {
    const [tc, tx] = PX.mk(W, H), [pc, px] = PX.mk(W, H);
    return { tc, tx, pc, px, hasPrev: false };
  }
  // horizontal melt: each pair of rows slides sideways on a sine
  function waveRows(c, amp, freq, t, y0 = 0, y1 = H) {
    if (amp < 0.5) return;
    for (let y = y0; y < y1; y += 2) {
      const dx = Math.round(Math.sin(y * freq + t) * amp);
      if (dx) c.drawImage(c.canvas, 0, y, W, 2, dx, y, W, 2);
    }
  }
  // true rotational kaleidoscope of the whole frame (n should be even)
  function kaleido(c, fx, n, rot, amount = 1, scan = 0) {
    if (amount <= 0) return;
    fx.tx.clearRect(0, 0, W, H); fx.tx.drawImage(c.canvas, 0, 0);
    const seg = TAU / n;
    c.save(); c.globalAlpha = amount;
    for (let i = 0; i < n; i++) {
      c.save();
      c.translate(160, 90); c.rotate(i * seg + rot);
      if (i % 2) c.scale(1, -1);
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 230, -seg / 2 - 0.02, seg / 2 + 0.02); c.closePath(); c.clip();
      c.rotate(-scan);
      c.drawImage(fx.tc, -160, -90);
      c.restore();
    }
    c.restore();
  }
  // glowing feedback trail: last frame, zoomed + rotated, screened on top
  function echo(c, fx, zoom, rot, alpha) {
    if (alpha > 0 && fx.hasPrev) {
      c.save();
      c.globalCompositeOperation = 'screen'; c.globalAlpha = alpha;
      c.translate(160, 90); c.rotate(rot); c.scale(zoom, zoom);
      c.drawImage(fx.pc, -160, -90);
      c.restore();
    }
    fx.px.clearRect(0, 0, W, H); fx.px.drawImage(c.canvas, 0, 0);
    fx.hasPrev = true;
  }

  VibeReels.kit = {
    TAU, TOP, STAND, WALK, SIT, DANCE_UP, DANCE_SIDE, HEART, HEART_L, HEART_R,
    skyGrad, makeStars, drawStars, glow, spriteBuf, rotSprite, makeHalf, drawPlasma, mirror,
    makeFx, waveRows, kaleido, echo,
  };
})();
