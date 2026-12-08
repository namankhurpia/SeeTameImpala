# See Tame Impala

**hear it · see it · feel it**

Live at **[tameimpala.fun](https://tameimpala.fun)**

Tame Impala songs turned into living pixel art. Every frame is drawn live in your browser, in code: no video files, no stock footage. The music plays through Spotify's official player, and the visuals follow its exact position. Pause, skip or seek and the picture moves with the song.

Each reel starts gentle and keeps building, moment by moment, until the last seconds explode.

## The reels

All 13 songs from *Currents* (2015). The first four came first; the rest follow in album order.

| # | Song | Trip | The story, told only in pixels |
|---|------|------|--------------------------------|
| 1 | The Less I Know The Better | ▮▮▮▯▯ | A rainy neon walk, two silhouettes through a lit window, a heart that cracks, a kaleidoscope of hearts, a rooftop moon that turns into a portal, a dance floor that dissolves into colour |
| 2 | Let It Happen | ▮▮▮▮▮ | A night ocean, swept into a current of 1,500 particles, stuck in a skipping-record loop, rising, dissolving into light, then the flood |
| 3 | New Person, Same Old Mistakes | ▮▮▮▮▯ | A reflection that lags behind, the new you stepping out of the mirror, shedding pixels, déjà vu, then a supernova |
| 4 | Eventually | ▮▮▮▮▯ | A storm, a goodbye on a floating heart island, a river that forks, days flying by while each half-heart heals, then two whole hearts flying into the light |
| 5 | Nangs | ▮▮▮▯▯ | A small room at night starts to breathe, bubbles fizz up, he floats through a candy sky, and a giant bubble swells around him and pops into a tunnel |
| 6 | The Moment | ▮▮▮▮▯ | A clock tower, a city in fast-forward, an hourglass that keeps flipping, a vortex of clocks, then every hand hits twelve and the moment shatters into a sunrise |
| 7 | Yes I'm Changing | ▮▮▮▯▯ | A night drive: the past shrinks in the rear-view mirror, seasons flip past, the road runs into a mirror sea, then lifts off as a rainbow spiral |
| 8 | Gossip | ▮▮▯▯▯ | Birds on a telephone wire pass a glowing whisper along until the whole flock lifts off and gathers into a heart |
| 9 | Past Life | ▮▮▮▮▯ | A grey present with a full-colour past leaking in: a ghost in shop windows, rain falling upward at a red light, flashbacks on film, a ringing phone, then he meets his past self |
| 10 | Disciples | ▮▮▮▯▯ | It starts on a tiny green TV in a dark room, then the screen swallows you: a sunny conga line of followers that winds into a spinning parade |
| 11 | 'Cause I'm A Man | ▮▮▮▯▯ | Flowers in the rain under a pink neon sign, a slow dance under a mirror ball, a hall of reflections, a rose that blooms until it fills the sky |
| 12 | Reality In Motion | ▮▮▮▮▯ | A night platform, a window seat with the land streaking by, a tunnel of twisting light, a track that lifts into a wave, gates of light in space |
| 13 | Love/Paranoia | ▮▮▮▯▯ | Awake at 3 a.m. by a phone's glow; shadows creep in and eyes open in the dark, thoughts spiral, then every eye blinks into a heart |

The trip level is how far a reel goes at its peak, not its order. Every reel climbs all the way to its last second.

## Features

- **Synced to Spotify.** The embedded Spotify player is the master clock, so the visuals always sit where the music is.
- **Home page like a playlist.** Click a song to play it first, then everything else shuffled. When a song ends, the next one starts on its own.
- **Fullscreen reels.** Scroll a little to jump to the next song.
- **Idle mode.** Leave the mouse alone for 5 seconds and everything fades away except the picture. Move it and it all glitches back.
- **Pixel-art pipeline.** Every scene renders at 320×180, then gets ordered dithering, a fixed palette, colour cycling, chromatic split, kaleidoscopes, feedback trails and melts.
- **Respects reduced motion.** Shake, strobes and heavy glitches calm down if your system asks for less motion.

## On phones

Phone browsers block Spotify's login inside embedded players, so the embed only plays 30-second previews there. On phones the site plays the song in the **Spotify app** instead:

1. Tap a song. A sheet asks you to **open it in Spotify and hit play**.
2. Come back and tap **Start the visuals**. The site guesses where the song is from how long you were away.
3. Fine-tune with the on-screen **−5 −1 +1 +5** buttons. **↺** restarts at 0:00, so tap it right as the song starts.

Held upright, the reels ask you to turn your phone sideways (the visuals don't change). On Android, going fullscreen also locks to landscape. Add `?mobile=1` to the address to test phone mode on a computer.

## Controls

| Key | Action |
|-----|--------|
| `space` | play / pause |
| `↑` `↓` or scroll | previous / next reel |
| `←` `→` | nudge the visuals 0.05s earlier or later |
| `shift` + `←` `→` | skip 5 seconds |
| `T` | tap along to the beat to lock the tempo |
| `R` | reset tempo and sync |
| `F` | fullscreen |
| `H` / `esc` | home |
| `?` | shortcuts |

> To get the full songs, be logged in to Spotify in the same browser. Otherwise Spotify only plays a 30-second preview, and the page will tell you.

## Run it locally

It's a static site with no build step:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly also works.

Handy for working on a reel: `?at=95` jumps straight to 1:35 with no music, and `?reel=let-it-happen&at=345` does the same on a specific reel.

## How it's built

```
index.html          page shell: stage, HUD, home, about popup
css/style.css       all styling
js/engine.js        renderer, Spotify clock, reels, queue, home, idle mode
js/kit.js           shared sprites (the walker, hearts) and effects
js/homebg.js        the home page's pixel lava-lamp background
js/about.js         the about-me popup
songs/*.js          one file per song: its palette, timing and scenes
analytics/          the public /analytics page
og.png              share image for link previews (1200x630)
robots.txt, sitemap.xml, 404.html, CNAME, favicon.svg, apple-touch-icon.png
```

### Adding a song

Each song is one file that registers itself with the engine. Copy an existing one, add a `<script>` tag for it in `index.html` (and `analytics/index.html`), and it shows up in the playlist and the reels.

```js
VibeReels.register({
  slug: 'song-slug',
  title: 'Song Title',
  artist: 'Tame Impala',
  album: 'Album (Year)',
  spotify: 'https://open.spotify.com/track/<id>',   // check the ID and length on open.spotify.com
  bpm: 120,          // approximate; viewers can tap the real tempo with T
  trip: 4,           // 1–5: how far this reel goes at its peak
  cover: 200,        // second used for the cover art
  accent: '#ff4fa3',
  palette: [...fixedColours, ...cyclingColours],
  cycleFrom: 8,      // palette entries from here on colour-cycle
  scenes: [
    {
      caption: 'scene name',
      dur: 45,                       // seconds; all durations add up to the track length
      enter(ctx, e) { /* set up state in e.S */ },
      draw(ctx, e)  { /* draw on a 320x180 canvas */ },
      cycle: e => Math.floor(e.t * 4),   // optional colour-cycle phase
      chroma: e => 1,                    // optional colour-split in pixels
      shake: e => 0,                     // optional screen shake
    },
  ],
});
```

Every `draw` gets an `e` with the song clock and beat values:

- `t`: time in the song; `lt`: time in the scene; `p`: scene progress, 0–1
- `beat`, `bp` (position within the beat), `kick` (pulse on each beat), `bar`, `bass`
- `dt` (seconds since the last frame), `S` (the scene's own state), `total` (song length), `calm` (reduced motion)

House rules for new reels:
- No lyrics on screen.
- Don't recreate official videos or artwork.
- Build up every moment, and end epic.

## Analytics

Visits are counted with [GoatCounter](https://www.goatcounter.com): free, open source, no cookies. On top of page views it records a few events:

| Event | When |
|---|---|
| `play/<slug>` | a reel starts playing |
| `finished/<slug>` | a song plays to the end |
| `action/shuffle`, `action/pick-song`, `action/watch-silent` | how people start |
| `action/about` | someone opens the about popup |

[tameimpala.fun/analytics](https://tameimpala.fun/analytics/) shows the totals and per-song plays. Countries, referrers and devices are in the full GoatCounter dashboard. Localhost visits are never counted.

## SEO and sharing

- Title, description, Open Graph and Twitter tags, with a pixel-art share image (`og.png`)
- Structured data (JSON-LD): the website, the author, the app, and all 13 songs as `MusicRecording`s
- `robots.txt` and `sitemap.xml`; `/analytics` is kept out of search results
- The playlist and about text are plain HTML, so search engines can read the song names

## Deploying

This repo deploys from `main` with GitHub Pages. The `CNAME` file points it at `tameimpala.fun`. `.nojekyll` tells GitHub to serve the files as they are.

## Credits

Made by **[Naman Khurpia](https://github.com/namankhurpia)** with **Claude**.

Unofficial fan project, not affiliated with Tame Impala. All music streams through Spotify's official player; nothing is hosted here. All visuals are original and generated in code.

## License

The code is released under the [MIT License](LICENSE). Song titles and music belong to their respective owners.
