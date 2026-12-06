/* Home page background: a slow pixel lava-lamp with glowing contour veins,
 * twinkling stars and hearts drifting up. Runs only while home is open.
 */
(() => {
  const { PX, kit } = VibeReels;
  const W = 160, H = 90;
  const PAL = ['#05030c', '#0b0619', '#140a2a', '#1f0f3d', '#2d1452', '#3f1a68', '#5a1f80',
    '#7c2591', '#a52f94', '#d2448f', '#2f8fa0', '#5ee6d0', '#fff1c9'].map(PX.rgb);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.5);
  const HEART_COLS = ['#d2448f', '#5ee6d0', '#a52f94', '#ff4fa3'];
  let cv, ctx, img, raf = 0, running = false, last = 0, t = 0, hearts = [], stars = [];

  function init() {
    cv = document.getElementById('homeBg');
    if (!cv) return false;
    ctx = cv.getContext('2d');
    img = ctx.createImageData(W, H);
    stars = Array.from({ length: 60 }, () => ({ x: Math.random() * W | 0, y: Math.random() * H | 0, p: Math.random() * 6.28, s: 0.5 + Math.random() * 2 }));
    return true;
  }

  function frame(ms) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (ms - (last || ms)) / 1000); last = ms; t += dt;
    const d = img.data, top = PAL.length - 1;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const dx = x - 80, dy = (y - 45) * 1.6;
        const r = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx);
        const v = Math.sin(x * 0.07 + t * 0.5) + Math.sin(y * 0.11 - t * 0.35) + Math.sin((x + y) * 0.045 + t * 0.25)
          + Math.sin(r * 0.09 - t * 0.8) + Math.sin(a * 3 + r * 0.04 - t * 0.3) * 0.6;
        let k = (v + 4.6) / 9.2; k *= k;                                   // keep it mostly dark
        const vein = Math.max(0, 1 - Math.abs(v - 1.8) * 2.4);              // glowing contour lines
        const vein2 = Math.max(0, 1 - Math.abs(v + 1.2) * 3) * 0.6;
        let q = k * 7 + vein * 5 + vein2 * 3 + BAY[((y & 3) << 2) | (x & 3)];
        q = q < 0 ? 0 : q > top ? top : Math.round(q);
        const c = PAL[q], i = (y * W + x) * 4;
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    for (const s of stars) {
      const tw = Math.sin(t * s.s + s.p);
      if (tw > 0.4) { ctx.fillStyle = tw > 0.9 ? '#fff1c9' : '#5ee6d0'; ctx.fillRect(s.x, s.y, 1, 1); }
    }
    if (Math.random() < dt * 1.5) hearts.push({ x: Math.random() * (W - 10), y: H + 8, v: 4 + Math.random() * 6, c: HEART_COLS[Math.random() * 4 | 0] });
    hearts = hearts.filter(h => h.y > -10);
    for (const h of hearts) {
      h.y -= h.v * dt;
      PX.sprite(ctx, kit.HEART, { h: h.c, w: '#fff1c9' }, h.x + Math.sin(t + h.y * 0.1) * 2, h.y, 1);
    }
  }

  VibeReels.homeBg = {
    start() { if (!cv && !init()) return; if (running) return; running = true; last = 0; raf = requestAnimationFrame(frame); },
    stop() { running = false; cancelAnimationFrame(raf); },
  };
})();
