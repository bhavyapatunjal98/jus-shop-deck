/* Order Delivered card on slide 22: calm looping replay, like the tracking widget.
   Icon pops, text rises, thumbnails stagger in, Buy it again gets a tap, then it fades and replays. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.querySelector('.oa');
  if (!root || RM) return;
  const slide = root.closest('.slide');
  const EASE = 'cubic-bezier(.2,.8,.2,1)', BOUNCE = 'cubic-bezier(.34,1.56,.64,1)';
  const q = (s) => root.querySelector(s);
  let timers = [], anims = [], on = false;
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  const stop = () => { timers.forEach(clearTimeout); timers = []; anims.forEach((a) => a.cancel()); anims = []; };
  const A = (el, kf, o) => { if (!el) return; anims.push(el.animate(kf, { fill: 'backwards', easing: EASE, ...o })); };
  const rise = (el, delay, y = 10) => A(el, [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], { duration: 480, delay });
  /* card stays put; only the badge pattern and the tick move */
  function play() {
    A(q('.oa-bg'), [{ transform: 'rotate(0) scale(1)' }, { transform: 'rotate(-24deg) scale(1.1)', offset: .45 }, { transform: 'rotate(0) scale(1)' }], { duration: 1100, fill: 'none', easing: BOUNCE });
    A(q('.oa-disc'), [{ transform: 'scale(1)' }, { transform: 'scale(.86)', offset: .3 }, { transform: 'scale(1)' }], { duration: 700, fill: 'none', easing: BOUNCE });
    A(q('.oa-tick'), [{ strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 1, opacity: 1, offset: .01 }, { strokeDashoffset: 0, opacity: 1 }], { duration: 650, delay: 0, easing: 'cubic-bezier(.65,0,.35,1)' });
    later(4200, play);
  }
  root.addEventListener('click', () => { if (on) { stop(); play(); } });
  const sync = () => {
    const a = slide.classList.contains('is-active');
    if (a && !on) { on = true; stop(); later(500, play); }
    else if (!a && on) { on = false; stop(); }
  };
  new MutationObserver(sync).observe(slide, { attributes: true, attributeFilter: ['class'] });
  sync();
})();
