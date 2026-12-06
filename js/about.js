/* About-me popup: CRT power-on, glitching name, typed intro, the walker waving. */
(() => {
  const $ = id => document.getElementById(id);
  const me = $('me');
  if (!me) return;
  const { PX, kit } = VibeReels;
  const FIG = { h: '#7a3b2e', s: '#ffb08a', j: '#5ee6d0', p: '#1f4f8a', b: '#fff1c9' };
  const px = $('mePx').getContext('2d');
  const typed = $('meType');
  let wave = 0, typer = 0, startT = 0, closeT = 0;

  const avatar = up => { px.clearRect(0, 0, 16, 18); PX.sprite(px, up ? kit.DANCE_UP : kit.DANCE_SIDE, FIG, 4, 1, 1); };

  function open() {
    VibeReels.track && VibeReels.track('action/about', 'opened about');
    clearTimeout(closeT);
    me.classList.remove('closing');
    me.hidden = false;
    let up = false; avatar(up);
    clearInterval(wave); wave = setInterval(() => avatar(up = !up), 420);
    // type the intro once the screen has "warmed up"
    const full = typed.dataset.full;
    typed.textContent = ''; typed.classList.add('typing');
    clearTimeout(startT); clearInterval(typer);
    startT = setTimeout(() => {
      let i = 0;
      typer = setInterval(() => {
        typed.textContent = full.slice(0, ++i);
        if (i >= full.length) { clearInterval(typer); typed.classList.remove('typing'); }
      }, 26);
    }, 750);
    me.querySelector('.me-close').focus({ preventScroll: true });
  }
  function close() {
    if (me.hidden || me.classList.contains('closing')) return;
    me.classList.add('closing');
    clearInterval(wave); clearInterval(typer); clearTimeout(startT);
    closeT = setTimeout(() => { me.hidden = true; me.classList.remove('closing'); }, 380);
  }

  document.querySelectorAll('[data-open-me]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); open(); }));
  me.addEventListener('click', e => { if (e.target.closest('[data-close]')) close(); });
  // while it's open, keys belong to the popup (esc closes it, nothing leaks to the player)
  window.addEventListener('keydown', e => {
    if (me.hidden) return;
    e.stopImmediatePropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
  }, true);
})();
