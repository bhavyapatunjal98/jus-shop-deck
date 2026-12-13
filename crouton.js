/* slide 22: the cart crouton adds items one after another: slides up, savings digits roll, the pill pulses and shines */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = [{ img: 'img/cr-cleaner.webp' }, { img: 'img/cr-ketchup.webp' }, { img: 'img/cr-oil.webp' }];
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
      for (let i = have; i < n; i++) { const b = document.createElement('b'); b.innerHTML = '<span></span>'; b.firstChild.style.backgroundImage = `url(${T[i].img})`; b.style.animation = animate ? '' : 'none'; th.appendChild(b); }
      Array.from(th.children).forEach((b, i) => { b.style.left = (n - 1 - i) * 14 + 'px'; b.style.zIndex = i + 1; });   // newest on the left, on top
      th.style.width = (30 + (n - 1) * 14) + 'px';
    };
    const showStep = (st, animate) => { setDigits(st.s, animate); setThumbs(st.n, animate); cnt.textContent = st.n + (st.n === 1 ? ' item' : ' items'); };
    const pulse = () => { A(pill, [{ scale: 1 }, { scale: 1.04, offset: .3 }, { scale: 1 }], { duration: 480, easing: 'cubic-bezier(.3,1.3,.5,1)' }); A(shine, [{ opacity: 1, transform: 'translateX(-60px) skewX(-18deg)' }, { opacity: 1, transform: 'translateX(340px) skewX(-18deg)' }], { duration: 700, easing: 'ease-in-out' }).onfinish = () => { shine.style.opacity = 0; }; };
    const reset = () => { stop(); cols = []; digits.innerHTML = ''; th.innerHTML = ''; pill.style.opacity = 0; pill.style.transform = 'translateY(84px)'; showStep(STEPS[0], false); };
    const final = () => { stop(); cols = []; digits.innerHTML = ''; th.innerHTML = ''; showStep(FIN, false); pill.style.opacity = 1; pill.style.transform = 'none'; };
    const play = () => {
      reset();
      later(700, () => { pill.style.opacity = 1; A(pill, [{ transform: 'translateY(84px)' }, { transform: 'none' }], { duration: 640, easing: 'cubic-bezier(.2,1.25,.4,1)', fill: 'forwards' }); });
      later(2100, () => { showStep(STEPS[1], true); pulse(); });
      later(3500, () => { showStep(STEPS[2], true); pulse(); });
      later(6200, () => { A(pill, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(84px)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }); });
      later(7000, play);
    };
    let on = false;
    const sync = () => { const a = slide.classList.contains('is-active'); if (a && !on) { on = true; if (RM || window.__deckBack) final(); else play(); } else if (!a && on) { on = false; reset(); } };
    new MutationObserver(sync).observe(slide, { attributes: true, attributeFilter: ['class'] });
    reset(); sync();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
