/* See Tame Impala: engine
 *
 * Clock: the Spotify embed (official iFrame API) is the master clock. Every
 * `playback_update` gives the real song position in ms; between updates we
 * interpolate with the wall clock. So the visuals always sit where the music is.
 * Without Spotify ("watch without music") an internal clock runs instead.
 *
 * Rendering: each scene draws on a 320x180 buffer, then an ordered-dither
 * palette quantize + chromatic split turns everything into pixel art.
 *
 * Layout: fullscreen stage; a scroll-snap layer on top switches reels.
 */
(() => {
  'use strict';
  const W = 320, H = 180, XFADE = 1.4;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.5);
  const DEFAULT_GROOVE = [1, 0, 0, .6, 0, .85, 0, 0, 1, 0, .7, 0, 0, .6, .9, 0];

  function mk(w, h, read = false) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d', read ? { willReadFrequently: true } : undefined);
    x.imageSmoothingEnabled = false;
    return [c, x];
  }
  const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };

  const PX = {
    W, H, mk, rgb,
    clamp: (v, a, b) => v < a ? a : v > b ? b : v,
    lerp: (a, b, t) => a + (b - a) * t,
    smooth: t => t * t * (3 - 2 * t),
    rng(seed) {
      let a = seed >>> 0;
      return () => {
        a |= 0; a = a + 0x6D2B79F5 | 0;
        let t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    },
    hash(a, b = 0, c = 0) {
      let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1442695041)) | 0;
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      h ^= h >>> 16;
      return (h >>> 0) / 4294967296;
    },
    alpha(hex, a) { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; },
    rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
    circle(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, Math.PI * 2); c.fill(); },
    sprite(c, rows, colors, x, y, s = 1, flip = false) {
      x = Math.round(x); y = Math.round(y);
      for (let j = 0; j < rows.length; j++) {
        const row = rows[j];
        for (let i = 0; i < row.length; i++) {
          const col = colors[row[i]];
          if (!col) continue;
          c.fillStyle = col;
          const ix = flip ? row.length - 1 - i : i;
          c.fillRect(x + ix * s, y + j * s, s, s);
        }
      }
    },
    slice: (rows, a, b) => rows.map(r => r.slice(a, b)),
    ramp(stops, n = 256) {
      const cs = stops.map(rgb), out = new Uint8Array(n * 3);
      for (let i = 0; i < n; i++) {
        const f = i / n * (cs.length - 1), k = Math.floor(f), t = f - k;
        const a = cs[k], b = cs[Math.min(k + 1, cs.length - 1)];
        for (let ch = 0; ch < 3; ch++) out[i * 3 + ch] = a[ch] + (b[ch] - a[ch]) * t;
      }
      return out;
    },
  };

  function buildLUT(pal) {
    const lut = new Uint8Array(32768);
    for (let r = 0; r < 32; r++) for (let g = 0; g < 32; g++) for (let b = 0; b < 32; b++) {
      const R = r * 8 + 4, G = g * 8 + 4, B = b * 8 + 4;
      let best = 0, bd = Infinity;
      for (let i = 0; i < pal.length; i++) {
        const p = pal[i], dr = R - p[0], dg = G - p[1], db = B - p[2];
        const d = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
        if (d < bd) { bd = d; best = i; }
      }
      lut[(r << 10) | (g << 5) | b] = best;
    }
    return lut;
  }

  const songs = [];
  const VR = window.VibeReels = { PX, songs, register(s) { songs.push(s); } };
  // analytics events (GoatCounter, loaded from index.html; silently does nothing if blocked or offline)
  VR.track = (path, title) => {
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path, title: title || path, event: true }); } catch (e) { /* ignore */ }
  };

  // ---------- built-in "next reel" placeholder: tv static ----------
  const SOON = {
    slug: 'coming-soon', soon: true,
    title: 'Next reel', artist: 'coming soon', album: '',
    blurb: 'That is all of Currents, every song. More Tame Impala reels are on the way. Scroll back up to keep watching.',
    bpm: 100, dither: 28, accent: '#5ee6d0',
    palette: ['#0b0618', '#1d0f3a', '#3b1a6b', '#6b2fa3', '#b83fbd', '#ff4fa3', '#ffc46b', '#fff1c9', '#5ee6d0', '#2f9fb8', '#c9b6ff', '#555066', '#9a95a8'],
    scenes: [{
      caption: 'no signal', dur: 60,
      enter(c, e) { const [sc, sx] = mk(160, 90); e.S.sc = sc; e.S.sx = sx; e.S.img = sx.createImageData(160, 90); },
      draw(c, e) {
        const bars = ['#fff1c9', '#ffc46b', '#5ee6d0', '#2f9fb8', '#ff4fa3', '#b83fbd', '#3b1a6b'];
        bars.forEach((col, k) => PX.rect(c, k * W / 7, 0, W / 7 + 1, 120, col));
        PX.rect(c, 0, 120, W, 60, '#0b0618');
        const d = e.S.img.data;
        for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
        e.S.sx.putImageData(e.S.img, 0, 0);
        c.globalAlpha = 0.55; c.drawImage(e.S.sc, 0, 0, 160, 90, 0, 0, W, H); c.globalAlpha = 1;
        const roll = (e.t * 40) % (H + 30) - 30;
        c.globalAlpha = 0.25; PX.rect(c, 0, roll, W, 20, '#fff1c9'); c.globalAlpha = 1;
        PX.rect(c, 96, 76, 128, 28, '#0b0618');
        c.fillStyle = '#fff1c9'; c.font = '10px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(Math.floor(e.t * 2) % 2 ? 'NEXT REEL' : 'NO SIGNAL', 160, 90);
      },
    }],
  };

  function prepare(song) {
    if (song._ready) return song;
    let acc = 0;
    song.scenes.forEach(s => { s.start = acc; acc += s.dur; const [c, x] = mk(W, H); s._c = c; s._x = x; s.state = {}; });
    song.total = acc;
    const pal = song.palette.map(rgb);
    song._palFlat = new Uint8Array(pal.flat());
    song._lut = buildLUT(pal);
    song.groove = song.groove || DEFAULT_GROOVE;
    const m = /track\/([A-Za-z0-9]+)/.exec(song.spotify || '');
    song.uri = m ? 'spotify:track:' + m[1] : null;
    song._ready = true;
    return song;
  }

  VR.boot = function () {
    const $ = id => document.getElementById(id);
    const clamp = PX.clamp;
    const params = new URLSearchParams(location.search);
    const reels = songs.concat([SOON]).map(prepare);

    const screen = $('screen');
    const out = screen.getContext('2d');
    const [mainC, main] = mk(W, H, true);
    const outImg = out.createImageData(W, H), od = outImg.data;
    const now = () => performance.now() / 1000;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // phones: Spotify's embed only plays 30s previews there (third-party login cookies are blocked),
    // so music plays in the Spotify app and the visuals are lined up by hand (?mobile=1 forces this)
    const PHONE = params.get('mobile') === '1' || (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820);
    document.body.classList.toggle('phone', PHONE);

    let song = reels[0], idx = -1;
    const S = {
      t: 0, base: 0, wall: 0, playing: false, mode: 'idle', dirty: true, preroll: true,
      bpm: 100, beatOffset: 0, syncOffset: 0, lastRendered: new Set(), frame: 0, lastNow: 0,
      captionIdx: -1, taps: [], scrubbing: false, glitch: 0, waitSince: 0, hinted: false, started: false,
    };
    const SP = { ok: false, failed: false, ctrl: null, st: null, previewWarned: false, pendingPlay: false };

    // ---------- render pipeline ----------
    // cycle: rotate palette entries >= song.cycleFrom (classic colour cycling)
    function post(chroma, dither, cycle = 0) {
      const sd = main.getImageData(0, 0, W, H).data, lut = song._lut, pf = song._palFlat;
      const cf = song.cycleFrom ?? song.palette.length, cn = song.palette.length - cf;
      const cs = cn > 0 ? ((Math.floor(cycle) % cn) + cn) % cn : 0;
      for (let y = 0; y < H; y++) {
        const row = y * W;
        for (let x = 0; x < W; x++) {
          const i = (row + x) * 4;
          let r = chroma ? sd[(row + Math.min(W - 1, x + chroma)) * 4] : sd[i];
          let g = sd[i + 1];
          let b = chroma ? sd[(row + Math.max(0, x - chroma)) * 4 + 2] : sd[i + 2];
          const t = BAYER[((y & 3) << 2) | (x & 3)] * dither;
          r += t; g += t; b += t;
          r = r < 0 ? 0 : r > 255 ? 255 : r;
          g = g < 0 ? 0 : g > 255 ? 255 : g;
          b = b < 0 ? 0 : b > 255 ? 255 : b;
          let q = lut[((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3)];
          if (cs && q >= cf) q = cf + (q - cf + cs) % cn;
          const p = q * 3;
          od[i] = pf[p]; od[i + 1] = pf[p + 1]; od[i + 2] = pf[p + 2]; od[i + 3] = 255;
        }
      }
      out.putImageData(outImg, 0, 0);
    }
    function makeEnv(t, dt) {
      const beat = Math.max(0, (t + S.beatOffset) * S.bpm / 60);
      const bp = beat % 1;
      const s16 = beat * 4, step = Math.floor(s16) % 16, sf = s16 % 1;
      return {
        t, dt, beat, bp, kick: Math.pow(1 - bp, 4), bar: Math.floor(beat / 4), step,
        bass: song.groove[step] * (1 - sf) * (1 - sf), W, H, calm, total: song.total, frame: S.frame,
      };
    }
    function sceneAt(t) {
      for (let k = 0; k < song.scenes.length; k++) if (t < song.scenes[k].start + song.scenes[k].dur) return k;
      return song.scenes.length - 1;
    }
    function runScene(i, lt, env, entered) {
      const s = song.scenes[i];
      const e = Object.assign({}, env, { lt, dur: s.dur, p: clamp(lt / s.dur, 0, 1) });
      if (!S.lastRendered.has(i) && !entered.has(i)) {
        s.state = {};
        const x = s._x;
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
        x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
        e.S = s.state;
        s.enter && s.enter(x, e);
        entered.add(i);
      }
      e.S = s.state;
      s.draw(s._x, e);
      return e;
    }
    function renderScenes(t, dt) {
      const env = makeEnv(t, dt);
      const i = sceneAt(t), sc = song.scenes[i], lt = t - sc.start;
      const entered = new Set();
      const e = runScene(i, lt, env, entered);
      const rendered = new Set([i]);
      let xf = 0;
      if (i > 0 && lt < XFADE) {
        xf = 1 - PX.smooth(lt / XFADE);
        rendered.add(i - 1);
        runScene(i - 1, song.scenes[i - 1].dur + lt, env, entered);
      }
      S.lastRendered = rendered;
      return { i, sc, e, xf, env };
    }

    // ---------- the clock ----------
    function tick(n) {
      const total = song.total;
      if (song.soon) { S.t = n % total; S.playing = true; S.dirty = true; return 'live'; }
      if (S.mode === 'spotify' && song.uri) {
        const st = SP.st;
        if (st && st.uri === song.uri && (st.position > 0 || !st.isPaused)) {
          const run = !st.isPaused && !st.isBuffering;
          let pos = st.position / 1000 + (run ? n - st.wall : 0) + S.syncOffset;
          pos = clamp(pos, 0, total - 0.001);
          if (Math.abs(pos - S.t) > 1) S.preroll = true;
          if (run || pos !== S.t || S.playing !== run) S.dirty = true;
          S.t = pos; S.playing = run;
          if (run) { S.waitSince = 0; hideNotice('autoplay'); }
          if (run && st.duration > 60000 && pos >= total - 0.3 && !S.endFired) { S.endFired = true; VR.track('finished/' + song.slug, 'finished: ' + song.title); setTimeout(nextInQueue, 700); }
          return 'live';
        }
        if (S.waitSince && !S.hinted && n - S.waitSince > 4) {
          S.hinted = true;
          showNotice('autoplay', 'Your browser held back autoplay. Press ▶ on the Spotify player (bottom right) and the visuals will lock on.');
          $('dock').classList.add('nudge');
        }
        return 'attract';
      }
      if (S.mode === 'free') {
        if (S.playing) {
          S.t = S.base + n - S.wall;
          if (S.t >= total) {
            if (Q.list.length) {
              S.t = total - 0.001; S.playing = false;
              if (!S.endFired) { S.endFired = true; VR.track('finished/' + song.slug, 'finished: ' + song.title); setTimeout(nextInQueue, 300); }
            } else { S.t = 0; S.base = 0; S.wall = n; S.preroll = true; S.captionIdx = -1; }
          }
          S.dirty = true;
        }
        return 'live';
      }
      return 'attract';
    }

    function frame() {
      requestAnimationFrame(frame);
      const n = now();
      const dt = Math.min(0.1, n - (S.lastNow || n)); S.lastNow = n;
      const state = tick(n);
      const attract = state === 'attract';
      if (attract) { S.t = 3 + (n % 18); S.playing = false; S.dirty = true; }
      if (S.glitch > 0) { S.glitch -= dt; S.dirty = true; }
      if (!S.dirty) return;
      S.dirty = false; S.frame++;

      if (S.preroll) {   // warm up feedback/trail scenes after a jump
        S.preroll = false; S.lastRendered.clear();
        for (let k = 40; k >= 1; k--) renderScenes(Math.max(0, S.t - k / 60), 1 / 60);
      }
      const running = attract || S.playing;
      const { i, sc, e, xf, env } = renderScenes(S.t, running ? dt : 0);

      let shake = sc.shake ? sc.shake(e) : 0;
      let chroma = sc.chroma ? sc.chroma(e) : 0;
      if (song.escalate && !attract) chroma += Math.round(clamp(S.t / song.total, 0, 1) * song.escalate);
      if (calm) { shake = 0; chroma = Math.min(chroma, 1); }

      main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1;
      main.fillStyle = '#000'; main.fillRect(0, 0, W, H);
      const sx = shake ? Math.round((Math.random() * 2 - 1) * shake) : 0;
      const sy = shake ? Math.round((Math.random() * 2 - 1) * shake) : 0;
      main.drawImage(sc._c, sx, sy);
      if (xf > 0) { main.globalAlpha = xf; main.drawImage(song.scenes[i - 1]._c, 0, 0); main.globalAlpha = 1; }
      // song-wide post layer (e.g. an effect ramp that grows over the whole track)
      if (!attract && song.post && VR.kit) {
        song._fx = song._fx || VR.kit.makeFx();
        song.post(main, Object.assign({}, e, { G: clamp(S.t / song.total, 0, 1) }), song._fx);
      }
      if (!attract && !song.soon) {
        const f = Math.min(clamp(S.t / 1.5, 0, 1), clamp((song.total - S.t) / 3, 0, 1));
        if (f < 1) { main.globalAlpha = 1 - f; main.fillStyle = '#000'; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
      }
      if (S.glitch > 0 && !calm) {   // vhs tear between reels
        const g = S.glitch / 0.5;
        for (let k = 0; k < 14; k++) {
          const y = Math.random() * H | 0, h = 1 + (Math.random() * 10 | 0);
          main.drawImage(mainC, 0, y, W, h, Math.round((Math.random() - 0.5) * 50 * g), y, W, h);
        }
        main.globalAlpha = 0.35 * g;
        for (let k = 0; k < 400; k++) { main.fillStyle = Math.random() < 0.5 ? '#fff' : '#000'; main.fillRect(Math.random() * W | 0, Math.random() * H | 0, 2, 1); }
        main.globalAlpha = 1;
      }
      const cyc = (!attract && sc.cycle) ? sc.cycle(e) : 0;
      post(Math.round(chroma) + (S.glitch > 0 ? 2 : 0), song.dither ?? 40, calm ? 0 : cyc);

      if (!attract && S.playing && i !== S.captionIdx) { S.captionIdx = i; showCaption(sc.caption); }
      updateUI(attract);
    }

    // ---------- Spotify embed (master clock) ----------
    window.onSpotifyIframeApiReady = api => {
      const first = reels.find(r => r.uri);
      if (!first) return;
      api.createController($('spotifyEmbed'), { uri: (song.uri || first.uri), width: '100%', height: 80 }, ctrl => {
        SP.ctrl = ctrl; SP.loaded = song.uri || first.uri;
        ctrl.addListener('ready', () => {
          SP.ok = true; SP.failed = false;
          document.body.classList.add('sp-ok');
          syncHome();
          let delay = 0;
          if (song.uri && SP.loaded !== song.uri) { ctrl.loadUri(song.uri); SP.loaded = song.uri; SP.loadAt = now(); SP.fixes = 0; delay = 700; }
          if (SP.pendingPlay) { SP.pendingPlay = false; setTimeout(() => ctrl.play(), delay); }
        });
        ctrl.addListener('playback_update', ev => {
          const d = ev.data || {};
          SP.st = { uri: d.playingURI, position: d.position || 0, duration: d.duration || 0, isPaused: !!d.isPaused, isBuffering: !!d.isBuffering, wall: now() };
          if (d.duration > 0 && d.duration < 60000 && d.playingURI === song.uri && !SP.previewWarned) {
            SP.previewWarned = true;
            showNotice('preview', 'Spotify is only playing a 30-second preview, so the visuals can’t line up with the full song. Log in at open.spotify.com in this browser, then reload.');
          }
          // safety net: if Spotify is still playing another track well after we asked for this
          // reel's song (a dropped loadUri), ask again, a couple of times at most
          if (S.mode === 'spotify' && song.uri && d.playingURI && d.playingURI !== song.uri && !d.isPaused &&
              now() - (SP.loadAt || 0) > 2.5 && (SP.fixes || 0) < 2) {
            SP.fixes = (SP.fixes || 0) + 1; SP.loadAt = now();
            ctrl.loadUri(song.uri); SP.loaded = song.uri;
            const want = song.uri; setTimeout(() => { if (song.uri === want) ctrl.play(); }, 700);
          }
          S.dirty = true;
        });
      });
    };
    setTimeout(() => {
      if (SP.ok) return;
      SP.failed = true;
      document.body.classList.add('sp-failed');
      syncHome();
      if (S.mode === 'spotify') { S.mode = 'free'; freePlay(0); toast('Spotify player didn’t load: visuals on their own clock'); }
    }, 9000);

    // ---------- transport ----------
    function freePlay(t) { S.t = t; S.base = t; S.wall = now(); S.playing = true; S.preroll = true; S.dirty = true; S.captionIdx = -1; }
    function goFullscreen() {
      const el = document.documentElement;
      if (!document.fullscreenElement && el.requestFullscreen) {
        el.requestFullscreen()
          .then(() => { if (PHONE && screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape'); })
          .catch(() => {});
      }
    }
    function toggleFs() {
      if (document.fullscreenElement) document.exitFullscreen();
      else goFullscreen();
    }
    function startExperience(withMusic, fullscreen = true) {
      S.started = true;
      closeHome();
      if (fullscreen) goFullscreen();
      if (withMusic && !SP.failed && song.uri) {
        S.mode = 'spotify'; S.waitSince = now(); S.hinted = false;
        if (SP.ok) SP.ctrl.play(); else SP.pendingPlay = true;
      } else {
        S.mode = 'free'; freePlay(0);
      }
    }
    function togglePlay() {
      if (!S.started) return startExperience(true);
      if (song.soon) return;
      if (S.mode === 'spotify') {
        const st = SP.st;
        if (!SP.ok) return;
        if (!st || st.uri !== song.uri) { SP.ctrl.play(); S.waitSince = now(); S.hinted = false; }
        else SP.ctrl.togglePlay();
      } else {
        if (S.playing) S.playing = false; else { S.base = S.t; S.wall = now(); S.playing = true; }
        S.dirty = true;
      }
    }
    function seekTo(t) {
      t = clamp(t, 0, song.total - 0.5);
      if (S.mode === 'spotify' && SP.ok && SP.st && SP.st.uri === song.uri) {
        const s = Math.floor(t);
        SP.ctrl.seek(s);
        SP.st.position = s * 1000; SP.st.wall = now();
      } else { S.t = t; S.base = t; S.wall = now(); }
      S.preroll = true; S.dirty = true; S.captionIdx = -1;
    }

    // ---------- reels ----------
    const reelsEl = $('reels');
    reels.forEach((r, i) => {
      const sec = document.createElement('section');
      sec.className = 'reel' + (r.soon ? ' soon' : '');
      sec.innerHTML = `<div class="reel-info"><p class="reel-no"></p><h2></h2><p class="artist"></p><p class="blurb"></p></div>`;
      const lvl = r.trip ? ` · trip lvl <b class="trip">${'▮'.repeat(r.trip)}<i>${'▯'.repeat(Math.max(0, 5 - r.trip))}</i></b>` : '';
      sec.querySelector('.reel-no').innerHTML = (r.soon ? 'up next' : `reel ${String(i + 1).padStart(2, '0')}`) + lvl;
      sec.querySelector('h2').textContent = r.title;
      sec.querySelector('.artist').textContent = [r.artist, r.album].filter(Boolean).join(' · ');
      sec.querySelector('.blurb').textContent = r.blurb || '';
      // on phones a tap just brings the controls back; pausing the picture would drift from the Spotify app
      sec.addEventListener('click', ev => { if (!ev.target.closest('a,button') && !PHONE) togglePlay(); });
      reelsEl.appendChild(sec);
    });

    function loadReel(i) {
      if (i === idx) return;
      const first = idx === -1;
      idx = i; song = reels[i];
      if (S.started && !song.soon) VR.track('play/' + song.slug, 'play: ' + song.title);
      S.lastRendered.clear(); S.preroll = true; S.dirty = true; S.captionIdx = -1;
      S.t = 0; S.bpm = song.bpm; S.beatOffset = 0; S.syncOffset = 0;
      S.glitch = first ? 0 : 0.5;
      document.documentElement.style.setProperty('--accent', song.accent || '#ff4fa3');
      document.title = `${song.title} · See Tame Impala`;
      $('counter').textContent = `${String(i + 1).padStart(2, '0')} / ${String(reels.length).padStart(2, '0')}`;
      $('spotifyLink').href = song.spotify || 'https://open.spotify.com/search/tame%20impala';
      S.endFired = false;
      if (song._fx) song._fx.hasPrev = false;
      const qi = Q.list.indexOf(i);
      if (qi >= 0) Q.pos = qi;
      updateUpNext(); markPlaying();
      document.body.classList.toggle('on-soon', !!song.soon);
      scrub.max = song.total;
      markers.innerHTML = '';
      if (!song.soon) song.scenes.forEach(s => {
        const m = document.createElement('span');
        m.style.left = (s.start / song.total * 100) + '%';
        m.title = s.caption;
        markers.appendChild(m);
      });
      hideNotice(song.soon ? undefined : 'autoplay'); $('dock').classList.remove('nudge');
      if (S.mode === 'free') freePlay(0);
      if (S.appSync && S.started) { if (song.soon) closeSyncSheet(); else { S.playing = false; openSyncSheet(); } }
      if (SP.ctrl && !SP.ok && !first) { if (S.mode === 'spotify') SP.pendingPlay = true; }   // not ready: the ready handler loads song.uri
      else if (SP.ctrl && !first) {
        if (song.uri) {
          SP.ctrl.loadUri(song.uri); SP.loaded = song.uri; SP.loadAt = now(); SP.fixes = 0;
          if (S.mode === 'spotify') {
            S.waitSince = now(); S.hinted = false;
            const want = song.uri;
            setTimeout(() => { if (song.uri === want) SP.ctrl.play(); }, 700);
          }
        } else if (SP.ok) SP.ctrl.pause();
      }
    }

    let scrollT, scrollLock = 0;
    // Pin the reels to the current song. Going fullscreen (animated on macOS) or any resize
    // changes the reel height while scrollTop still holds idx * the OLD height; reading the
    // position mid-resize picked a neighbouring reel, worse the further down the list.
    function alignReels(lock = 0.6) {
      scrollLock = Math.max(scrollLock, now() + lock); clearTimeout(scrollT);
      if (idx >= 0) reelsEl.scrollTop = idx * reelsEl.clientHeight;
    }
    addEventListener('resize', () => alignReels());
    document.addEventListener('fullscreenchange', () => alignReels());
    document.addEventListener('webkitfullscreenchange', () => alignReels());
    reelsEl.addEventListener('scroll', () => {
      clearTimeout(scrollT);
      // our own jump or a resize, not the user scrolling: once it settles, put the current reel back
      if (now() < scrollLock) { scrollT = setTimeout(() => { if (idx >= 0) reelsEl.scrollTop = idx * reelsEl.clientHeight; }, 140); return; }
      scrollT = setTimeout(() => loadReel(clamp(Math.round(reelsEl.scrollTop / reelsEl.clientHeight), 0, reels.length - 1)), 140);
      if (reelsEl.scrollTop > 20) document.body.classList.add('scrolled');
    }, { passive: true });
    const stepReel = d => reelsEl.scrollTo({ top: clamp(idx + d, 0, reels.length - 1) * reelsEl.clientHeight, behavior: 'smooth' });

    // ---------- HUD ----------
    const scrub = $('scrub'), markers = $('markers');
    const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    function updateUI(attract) {
      const show = !attract && !song.soon;
      if (!S.scrubbing) scrub.value = show ? S.t : 0;
      $('time').textContent = song.soon ? '' : `${fmt(show ? S.t : 0)} / ${fmt(song.total)}`;
      const icon = S.playing && !attract ? '❚❚' : '▶';
      if ($('playBtn').textContent !== icon) $('playBtn').textContent = icon;
      const label = song.soon ? '' : S.appSync ? 'synced by hand · use ±' : S.mode === 'spotify' ? (SP.st && SP.st.uri === song.uri ? 'synced to spotify' : 'waiting for spotify…') : S.mode === 'free' ? 'no music · own clock' : '';
      if ($('syncState').textContent !== label) $('syncState').textContent = label;
      $('syncState').dataset.mode = S.mode;
    }
    function syncHome() {
      $('spStatus').textContent = PHONE ? 'music plays in your Spotify app' : SP.failed ? 'Spotify player unavailable: visuals only' : SP.ok ? '' : 'connecting to Spotify…';
    }
    let capTimer;
    function showCaption(text) {
      const el = $('caption');
      el.textContent = text || '';
      el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
      clearTimeout(capTimer); capTimer = setTimeout(() => el.classList.remove('show'), 3200);
    }
    let toastTimer;
    function toast(text) {
      const el = $('toast');
      el.textContent = text; el.classList.add('show');
      clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1400);
    }
    function showNotice(kind, text) { const el = $('notice'); el.dataset.kind = kind; $('noticeText').textContent = text; el.hidden = false; }
    function hideNotice(kind) { const el = $('notice'); if (!kind || el.dataset.kind === kind) el.hidden = true; }

    $('playBtn').addEventListener('click', togglePlay);
    $('fsBtn').addEventListener('click', toggleFs);
    $('upBtn').addEventListener('click', () => stepReel(-1));
    $('downBtn').addEventListener('click', () => stepReel(1));
    $('helpBtn').addEventListener('click', () => { $('help').hidden = !$('help').hidden; });
    $('help').addEventListener('click', () => { $('help').hidden = true; });
    $('noticeClose').addEventListener('click', () => hideNotice());
    scrub.addEventListener('input', () => { S.scrubbing = true; if (!S.started) startExperience(false, false); seekTo(+scrub.value); });
    scrub.addEventListener('change', () => { S.scrubbing = false; });

    window.addEventListener('keydown', ev => {
      if (ev.target.tagName === 'INPUT' && ev.key !== ' ') return;
      const k = ev.key.toLowerCase();
      if (k === 'escape' || k === 'h') { if (home.classList.contains('hidden')) openHome(); else if (S.started) closeHome(); return; }
      if (!home.classList.contains('hidden')) return;
      if (k === ' ') { ev.preventDefault(); togglePlay(); }
      else if (k === 'arrowdown' || k === 'pagedown' || k === 'j') { ev.preventDefault(); stepReel(1); }
      else if (k === 'arrowup' || k === 'pageup' || k === 'k') { ev.preventDefault(); stepReel(-1); }
      else if (k === 'arrowleft' || k === 'arrowright') {
        ev.preventDefault();
        const dir = k === 'arrowleft' ? -1 : 1;
        if (ev.shiftKey) { seekTo(S.t + dir * 5); toast(`${dir > 0 ? '+' : '−'}5s`); }
        else if (S.mode === 'spotify') {
          S.syncOffset = Math.round((S.syncOffset + dir * 0.05) * 100) / 100;
          toast(`visuals ${S.syncOffset >= 0 ? '+' : '−'}${Math.abs(S.syncOffset).toFixed(2)}s`);
        } else { seekTo(S.t + dir * 0.5); toast(`${dir > 0 ? '+' : '−'}0.5s`); }
      } else if (k === 'f') toggleFs();
      else if (k === '?') $('help').hidden = !$('help').hidden;
      else if (k === 'r') { S.bpm = song.bpm; S.beatOffset = 0; S.syncOffset = 0; toast(`tempo + sync reset`); }
      else if (k === 't') {
        const n = now();
        S.taps = S.taps.filter(x => n - x < 2.5); S.taps.push(n);
        if (S.taps.length >= 4) {
          const iv = (S.taps[S.taps.length - 1] - S.taps[0]) / (S.taps.length - 1);
          S.bpm = clamp(60 / iv, 60, 200);
          const bl = 60 / S.bpm;
          S.beatOffset = Math.round(S.t / bl) * bl - S.t;
          toast(`locked · ${S.bpm.toFixed(1)} bpm`);
        } else toast(`tap ${S.taps.length}…`);
      }
    });

    // ---------- idle: no input for 5s → only the picture stays ----------
    const body = document.body;
    let idleT, overDock = false, wakeT;
    function goIdle() {
      const blocked = !S.started || overDock || !$('help').hidden || !home.classList.contains('hidden');
      if (blocked) { idleT = setTimeout(goIdle, 5000); return; }
      body.classList.add('idle');
    }
    function wake() {
      if (body.classList.contains('idle')) {
        body.classList.remove('idle');
        body.classList.add('waking');
        clearTimeout(wakeT); wakeT = setTimeout(() => body.classList.remove('waking'), 500);
      }
      clearTimeout(idleT); idleT = setTimeout(goIdle, 5000);
    }
    ['mousemove', 'mousedown', 'wheel', 'touchstart', 'keydown'].forEach(ev => window.addEventListener(ev, wake, { passive: true }));
    // the Spotify player is an iframe: mouse moves inside it never reach us, so don't vanish while it's hovered
    $('dock').addEventListener('mouseenter', () => { overDock = true; wake(); });
    $('dock').addEventListener('mouseleave', () => { overDock = false; wake(); });
    wake();

    // ---------- queue: everything shuffled, the picked song first ----------
    const playable = reels.map((r, i) => i).filter(i => !reels[i].soon);
    const Q = { list: [], pos: 0 };
    function shuffle(a) {
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    }
    function buildQueue(first) {
      const rest = shuffle(playable.filter(i => i !== first));
      Q.list = first == null ? rest : [first, ...rest];
      Q.pos = 0;
      updateUpNext();
    }
    function nextInQueue() {
      if (!Q.list.length) buildQueue(idx);
      Q.pos++;
      if (Q.pos >= Q.list.length) {   // played them all: reshuffle, never the same song twice in a row
        const last = Q.list[Q.list.length - 1];
        buildQueue(null);
        if (Q.list.length > 1 && Q.list[0] === last) Q.list.push(Q.list.shift());
      }
      const i = Q.list[Q.pos];
      toast(`now playing · ${reels[i].title}`);
      if (i === idx) {
        S.endFired = false; S.captionIdx = -1;
        if (S.mode === 'spotify' && SP.ok) SP.ctrl.restart(); else freePlay(0);
        if (S.appSync) { S.playing = false; openSyncSheet(); }
      } else reelsEl.scrollTo({ top: i * reelsEl.clientHeight, behavior: 'smooth' });
      updateUpNext();
    }
    function updateUpNext() {
      const n = Q.list.length > 1 ? Q.list[(Q.pos + 1) % Q.list.length] : null;
      $('upNext').textContent = n != null ? `up next · ${reels[n].title}` : '';
    }

    // ---------- home: the playlist ----------
    const home = $('home');
    function openHome() {
      home.classList.remove('hidden'); body.classList.add('on-home');
      if (thumbPaint) { const f = thumbPaint; thumbPaint = null; setTimeout(f, 400); }
      document.title = 'See Tame Impala · Psychedelic Pixel-Art Visualizer for Tame Impala Songs';
      $('homeBack').hidden = !S.started;
      markPlaying();
      VR.homeBg && VR.homeBg.start();
    }
    function closeHome() {
      home.classList.add('hidden'); body.classList.remove('on-home');
      document.title = `${song.title} · See Tame Impala`;
      VR.homeBg && VR.homeBg.stop();
      wake();
    }
    function playFromHome(i, music = true) {
      buildQueue(i ?? playable[Math.floor(Math.random() * playable.length)]);
      const target = Q.list[0];
      VR.track(i == null ? (music ? 'action/shuffle' : 'action/watch-silent') : 'action/pick-song', i == null ? 'shuffle play' : 'picked a song');
      if (target === idx) VR.track('play/' + reels[target].slug, 'play: ' + reels[target].title);
      S.started = true;
      closeHome(); goFullscreen();
      S.appSync = PHONE && music;
      S.mode = music && !SP.failed && !PHONE ? 'spotify' : 'free';
      S.waitSince = now(); S.hinted = false;
      if (target !== idx) {
        loadReel(target);
        alignReels(1.6);   // leftover trackpad momentum from scrolling the playlist must not change the song
        if (S.mode === 'spotify' && !SP.ok) SP.pendingPlay = true;
      } else {
        S.endFired = false; S.captionIdx = -1;
        if (S.mode === 'spotify') { if (SP.ok) SP.ctrl.restart(); else SP.pendingPlay = true; }
        else freePlay(0);
      }
      if (S.appSync) { S.playing = false; openSyncSheet(); }
      markPlaying();
    }

    // ---------- phones: play in the Spotify app, line the visuals up by hand ----------
    function openSyncSheet() {
      const sh = $('syncSheet');
      $('syncTitle').textContent = song.title;
      $('syncOpen').href = song.spotify;
      S.leftAt = 0;
      sh.classList.remove('step2');
      sh.hidden = false;
    }
    function closeSyncSheet() { $('syncSheet').hidden = true; }
    $('syncOpen').addEventListener('click', () => { S.leftAt = now(); $('syncSheet').classList.add('step2'); });
    $('syncGo').addEventListener('click', () => {
      // guess where the song is: time since they left for the app, minus a few seconds to press play
      const est = S.leftAt ? clamp(now() - S.leftAt - 3, 0, song.total - 5) : 0;
      closeSyncSheet();
      freePlay(est);
      toast(est > 1 ? `lined up at ${fmt(est)} · nudge with ± if it's off` : 'go! nudge with ± if it\'s off');
      wake();
    });
    $('syncSilent').addEventListener('click', () => { S.appSync = false; closeSyncSheet(); freePlay(0); });
    document.querySelectorAll('#nudge [data-d]').forEach(b => b.addEventListener('click', () => {
      const d = +b.dataset.d;
      seekTo(S.t + d);
      if (!S.playing && S.mode === 'free') { S.base = S.t; S.wall = now(); S.playing = true; }
      toast(`${d > 0 ? '+' : '−'}${Math.abs(d)}s`);
    }));
    $('nudgeZero').addEventListener('click', () => { freePlay(0); toast('restarted · tap this right as the song starts'); });
    $('nudgeSync').addEventListener('click', openSyncSheet);
    $('rotateOk').addEventListener('click', () => body.classList.add('rotate-ok'));
    function markPlaying() {
      document.querySelectorAll('.tr[data-i]').forEach(r => r.classList.toggle('playing', S.started && +r.dataset.i === idx));
    }
    // render a real frame of a song for its cover art
    function snapshot(target, t) {
      const keep = song, keepBpm = S.bpm, keepRendered = S.lastRendered;
      song = target; S.bpm = target.bpm; S.lastRendered = new Set();
      for (let k = 24; k >= 1; k--) renderScenes(Math.max(0, t - k / 30), 1 / 30);
      const { sc, e } = renderScenes(t, 1 / 30);
      main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1; main.drawImage(sc._c, 0, 0);
      post(0, target.dither ?? 40, sc.cycle ? sc.cycle(e) : 0);
      const cv = document.createElement('canvas'); cv.width = cv.height = 180;
      const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
      x.drawImage(screen, 70, 0, 180, 180, 0, 0, 180, 180);
      // thumbnails now render while a reel may already be playing: only re-warm the
      // current reel if the snapshot actually touched its scenes
      song = keep; S.bpm = keepBpm; S.dirty = true;
      if (target === keep) { S.lastRendered = new Set(); S.preroll = true; } else S.lastRendered = keepRendered;
      return cv;
    }
    let thumbPaint = null;   // set while thumbnails are waiting for home to reopen
    const blank = () => { const c = document.createElement('canvas'); c.width = c.height = 180; return c; };
    function buildHome() {
      // each thumbnail renders real frames, which adds up with a whole album: show the
      // playlist straight away and paint the thumbnails in one at a time when the page is idle
      const slots = playable.map(blank), covers = [0, 1, 2, 3].map(blank);
      const cover = $('cover');
      covers.forEach(cv => cover.appendChild(cv));
      const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 250 }) : f => setTimeout(f, 30);
      let next = 0;
      // snapshot() draws through the visible screen, so only paint while home covers it;
      // if a reel is playing, pause the queue and pick it up again when home reopens
      const paint = () => {
        thumbPaint = null;
        if (next >= playable.length) return;
        if (!body.classList.contains('on-home')) { thumbPaint = paint; return; }
        const ri = playable[next], img = snapshot(reels[ri], reels[ri].cover ?? reels[ri].total * 0.6);
        slots[next].getContext('2d').drawImage(img, 0, 0);
        covers.forEach((cv, k) => { if (k % playable.length === next) cv.getContext('2d').drawImage(img, 0, 0); });
        next++; idle(paint);
      };
      idle(paint);
      const totalSec = playable.reduce((a, i) => a + reels[i].total, 0);
      $('metaCount').textContent = `${playable.length} songs`;
      $('metaTime').textContent = `${Math.floor(totalSec / 60)} min ${Math.round(totalSec % 60)} sec`;
      const list = $('tracks');
      playable.forEach((ri, n) => {
        const r = reels[ri], trip = r.trip || 1;
        const row = document.createElement('button');
        row.className = 'tr'; row.dataset.i = ri;
        row.setAttribute('aria-label', `Play ${r.title} by ${r.artist}`);
        row.innerHTML = `<span class="num"><i class="n">${n + 1}</i><i class="p">▶</i><i class="eq"><b></b><b></b><b></b></i></span>` +
          `<span class="t-main"><span class="t-thumb"></span><span class="t-text"><span class="t-title"></span><span class="t-artist"></span></span></span>` +
          `<span class="col-album"></span><span class="col-trip">${'▮'.repeat(trip)}<i>${'▯'.repeat(Math.max(0, 5 - trip))}</i></span><span class="col-dur">${fmt(r.total)}</span>`;
        row.querySelector('.t-thumb').appendChild(slots[n]);
        row.querySelector('.t-title').textContent = r.title;
        row.querySelector('.t-artist').textContent = r.artist;
        row.querySelector('.col-album').textContent = (r.album || '').replace(/ \(\d{4}\)$/, '');
        row.addEventListener('click', () => playFromHome(ri));
        list.appendChild(row);
      });
    }
    $('shufflePlay').addEventListener('click', () => playFromHome(null, true));
    $('watchSilent').addEventListener('click', () => playFromHome(null, false));
    $('homeBtn').addEventListener('click', openHome);
    $('homeBack').addEventListener('click', closeHome);

    // ---------- go ----------
    const startIdx = Math.max(0, reels.findIndex(r => r.slug === params.get('reel')));
    loadReel(startIdx);
    if (startIdx) requestAnimationFrame(() => alignReels());
    buildHome();
    syncHome();
    // deep link for previewing: ?at=95 starts the visuals (no music) at 1:35
    const at = parseFloat(params.get('at'));
    if (!isNaN(at)) { startExperience(false, false); seekTo(at); }
    else openHome();
    requestAnimationFrame(frame);
  };
})();
