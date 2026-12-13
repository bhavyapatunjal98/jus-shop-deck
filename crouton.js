/* slide 22: the cart crouton adds items one after another: slides up, savings digits roll, the pill pulses and shines */
(() => {
  const M = window.MOTION;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = [{ img: 'img/cr-cleaner.webp', size: 'auto 88%' }, { img: 'img/cr-ketchup.webp', size: 'auto 88%' }, { img: 'img/cr-oil.webp', size: '112%' }];
  const STEPS = [{ n: 1, s: 48 }, { n: 2, s: 122 }, { n: 3, s: 284 }];
  const FIN = STEPS[2];
  const init = () => document.querySelectorAll('.cr').forEach((root) => {
    const pill = root.querySelector('.cr-pill'), digits = root.querySelector('.cr-digits'), th = root.querySelector('.cr-th'),
          cnt = root.querySelector('.cr-n'), shine = root.querySelector('.cr-shine'), slide = root.closest('.slide');
    let timers = [], anims = [], cols = [];
    const later = (ms, fn) => timers.push(setTimeout(fn, ms));
    const stop = () => { timers.forEach(clearTimeout); timers = []; anims.forEach((a) => a.cancel()); anims = []; };
    const A = (el, kf, o) => { const a = el.animate(kf, o); anims.push(a); return a; };
    const setDigits = (val, animate) => {
      const ds = String(val).split('').map(Number);
      while (cols.length < ds.length) {                                   // a new digit slot joins at its value
        const d = document.createElement('span'); d.className = 'cr-d' + (animate ? ' in' : '');
        const strip = document.createElement('div'); for (let n = 0; n < 10; n++) { const i = document.createElement('i'); i.textContent = n; strip.appendChild(i); }
        d.appendChild(strip); digits.appendChild(d); cols.push({ d, strip, v: -1 });
      }
      cols.forEach((c, k) => { c.d.classList.toggle('first', k === 0); c.d.classList.toggle('last', k === cols.length - 1); });
      ds.forEach((v, k) => { const c = cols[k]; if (c.v === v) return; if (!animate || c.v < 0) { c.strip.style.transition = 'none'; c.strip.style.transform = `translateY(${-v * 24}px)`; void c.strip.offsetWidth; c.strip.style.transition = ''; } else c.strip.style.transform = `translateY(${-v * 24}px)`; c.v = v; });
    };
    const setThumbs = (n, animate) => {
      const have = th.children.length;
      for (let i = have; i < n; i++) { const b = document.createElement('b'); b.innerHTML = '<span></span>'; b.firstChild.style.backgroundImage = `url(${T[i].img})`; b.firstChild.style.backgroundSize = T[i].size; b.style.animation = animate ? '' : 'none'; th.appendChild(b); }
      Array.from(th.children).forEach((b, i) => { b.style.left = (n - 1 - i) * 16 + 'px'; b.style.zIndex = i + 1; });   // newest on the left, on top
      th.style.width = (34 + (n - 1) * 16) + 'px';
    };
    const showStep = (st, animate) => { setDigits(st.s, animate); setThumbs(st.n, animate); cnt.textContent = st.n + (st.n === 1 ? ' item' : ' items'); };
    const pulse = () => { A(pill, [{ scale: 1 }, { scale: 1.04, offset: .3 }, { scale: 1 }], { duration: 480, easing: M.E.spring }); A(shine, [{ opacity: 1, transform: 'translateX(-60px) skewX(-18deg)' }, { opacity: 1, transform: 'translateX(340px) skewX(-18deg)' }], { duration: 700, easing: M.E.travel }).onfinish = () => { shine.style.opacity = 0; }; };
    const reset = () => { stop(); cols = []; digits.innerHTML = ''; th.innerHTML = ''; showStep(STEPS[0], false); };
    const final = () => { stop(); cols = []; digits.innerHTML = ''; th.innerHTML = ''; showStep(FIN, false); };
    const play = () => {
      reset();
      later(1100, () => { showStep(STEPS[1], true); pulse(); });
      later(2600, () => { showStep(STEPS[2], true); pulse(); });
      later(5400, play);
    };
    let on = false;
    const sync = () => { const a = slide.classList.contains('is-active'); if (a && !on) { on = true; if (RM || window.__deckBack) final(); else play(); } else if (!a && on) { on = false; reset(); } };
    new MutationObserver(sync).observe(slide, { attributes: true, attributeFilter: ['class'] });
    reset(); sync();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
