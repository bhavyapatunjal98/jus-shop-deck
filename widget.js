/* Jod TrackingWidget, rebuilt for the deck (slide 20). Mirrors the React Native component:
   confirmed > packed > onTheWay > reachedLocation > delivered (star rating).
   Autoplays when the slide opens; milestones and stars stay tappable. */
(() => {
  const MS_BG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 41 40" fill="none"><g clip-path="url(#ms_bg)"><path fill="#2C8A2D" d="M34.228 5.97a9.968 9.968 0 0 1 2.231 10.688l3.408 3.408-3.407 3.407a9.969 9.969 0 0 1-2.232 10.69 9.968 9.968 0 0 1-10.688 2.23l-3.69 3.69-3.538-3.538a9.966 9.966 0 0 1-10.277-2.383 9.966 9.966 0 0 1-2.382-10.276l-3.82-3.82 3.82-3.82A9.966 9.966 0 0 1 6.035 5.969a9.967 9.967 0 0 1 10.277-2.383L19.85.05l3.69 3.69a9.968 9.968 0 0 1 10.688 2.23Z"/><circle cx="20.067" cy="20" r="12" fill="#fff"/></g><defs><clipPath id="ms_bg"><path fill="#fff" d="M0 0h40.135v40H0z"/></clipPath></defs></svg>';
  const OFF_BG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 41 40" fill="none"><circle cx="20.067" cy="20" r="12" fill="#f9ecf2"/></svg>';
  const tick = (c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 26" fill="none"><path stroke="${c}" stroke-linecap="square" stroke-width="2.778" d="m7 12.24 3.362 4.167L19.5 9"/></svg>`;
  const STAR = 'M21.067 4.794a1.1 1.1 0 0 1 1.866 0l4.367 6.993c.194.31.529.504.895.516l8.24.286a1.1 1.1 0 0 1 .932 1.616l-3.872 7.278a1.1 1.1 0 0 0 0 1.034l3.872 7.278a1.1 1.1 0 0 1-.933 1.616l-8.24.286a1.1 1.1 0 0 0-.894.516l-4.367 6.993a1.1 1.1 0 0 1-1.866 0L16.7 32.213a1.1 1.1 0 0 0-.895-.516l-8.24-.286a1.1 1.1 0 0 1-.933-1.616l3.873-7.278a1.1 1.1 0 0 0 0-1.034l-3.873-7.278a1.1 1.1 0 0 1 .933-1.616l8.24-.286a1.1 1.1 0 0 0 .895-.516l4.367-6.993Z';
  const star = (c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" fill="none"><path fill="${c}" d="${STAR}"/></svg>`;

  const LABELS = ['Confirmed', 'Packed', 'On the way', 'Delivered'];
  const MS_STATE = ['confirmed', 'packed', 'onTheWay', 'delivered'];
  const ACTIVE = { confirmed: 1, packed: 2, onTheWay: 3, reachedLocation: 3, delivered: 0 };
  const FILL = { confirmed: 48, packed: 135, onTheWay: 220, reachedLocation: 220, delivered: 0 };
  const ETA = { confirmed: 29, packed: 27, onTheWay: 12 };
  const SUB = {
    confirmed: 'Your order is being packed right now',
    packed: 'Looking for a delivery partner to deliver your order',
    onTheWay: 'Order is on its way to you!',
    reachedLocation: 'Please be at your door to receive your order',
    delivered: 'Please rate your delivery experience',
  };
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function mount(root) {
    root.setAttribute('data-no-advance', '');
    root.innerHTML = `<div class="tw-card">
      <div class="tw-save">You saved ₹<b class="tw-amt">367</b> on this order!</div>
      <div class="tw-head"><div class="tw-hc"><div class="tw-title"></div><div class="tw-sub"></div></div></div>
      <div class="tw-body">
        <div class="tw-track"><i class="tw-bg"></i><i class="tw-fill"></i><div class="tw-nodes">${LABELS.map((l, i) =>
          `<button type="button" class="tw-col" data-i="${i}" aria-label="${l}"><span class="tw-slot"><span class="tw-ring"></span><span class="tw-l tw-off">${OFF_BG}<span class="tw-chk">${tick('#d676a9')}</span></span><span class="tw-l tw-on">${MS_BG}<span class="tw-chk">${tick('#2C8A2D')}</span></span></span><span class="tw-lab">${l}</span></button>`).join('')}</div></div>
        <div class="tw-stars">${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="tw-star" data-n="${n}" aria-label="${n} star${n > 1 ? 's' : ''}"><span class="tw-s-off">${star('#f9ecf2')}</span><span class="tw-s-on">${star('#24832e')}</span></button>`).join('')}</div>
      </div></div>`;

    const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
    const card = $('.tw-card'), hc = $('.tw-hc'), titleEl = $('.tw-title'), subEl = $('.tw-sub'), fill = $('.tw-fill');
    const cols = $$('.tw-col'), stars = $$('.tw-star'), amt = $('.tw-amt');
    let state = null, timers = [], rating = 0, swapTok = 0, raf = 0;
    const later = (ms, fn) => timers.push(setTimeout(fn, ms));
    const stop = () => { timers.forEach(clearTimeout); timers = []; };

    const titleHTML = (s) => ETA[s] != null
      ? `Arriving in <span class="tw-g"><span class="tw-eta">${ETA[s]}</span> minutes</span>`
      : (s === 'delivered' ? 'Order Delivered!' : 'Arriving at your location');

    function tween(el, from, to, ms) {
      cancelAnimationFrame(raf);
      if (RM || from === to) { el.textContent = to; return; }
      const t0 = performance.now();
      const tick_ = (t) => { const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(from + (to - from) * e); if (p < 1) raf = requestAnimationFrame(tick_); };
      raf = requestAnimationFrame(tick_);
    }

    function swapHeader(s, prev, instant) {
      const tok = ++swapTok;
      const apply = () => {
        titleEl.innerHTML = titleHTML(s); subEl.textContent = SUB[s];
        if (prev && ETA[prev] != null && ETA[s] != null) { const n = titleEl.querySelector('.tw-eta'); n.textContent = ETA[prev]; tween(n, ETA[prev], ETA[s], 700); }
      };
      if (instant || RM || !prev) { apply(); return; }
      hc.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-5px)' }], { duration: 120, easing: 'ease-in', fill: 'forwards' }).onfinish = () => {
        if (tok !== swapTok) return;
        apply();
        hc.animate([{ opacity: 0, transform: 'translateY(7px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
      };
    }

    function setRating(n, stagger) {
      rating = n;
      stars.forEach((b, i) => { b.style.setProperty('--d', stagger ? `${i * 95}ms` : '0ms'); b.classList.toggle('on', i < n); });
    }

    function setState(s, o = {}) {
      if (s === state) return;
      const prev = state; state = s;
      const act = ACTIVE[s], prevAct = prev ? ACTIVE[prev] : 0;
      cols.forEach((c, i) => {
        c.style.setProperty('--d', o.instant ? '0ms' : `${Math.max(0, i - prevAct) * 130}ms`);
        c.classList.toggle('is-on', i < act);
        c.classList.toggle('next', s !== 'delivered' && i === act);
      });
      fill.style.width = FILL[s] + 'px';
      const del = s === 'delivered';
      card.classList.toggle('is-del', del);
      if (del) { stars.forEach((b) => { b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; }); setRating(0); }
      swapHeader(s, prev, o.instant);
    }

    function reset() {
      stop(); cancelAnimationFrame(raf);
      card.classList.add('no-tr'); setState('packed', { instant: true }); setRating(0); void card.offsetWidth; card.classList.remove('no-tr');
      if (state !== 'packed') setState('packed', { instant: true });
    }

    function play(soft) {
      if (soft) { stop(); setState('packed'); } else reset();
      const seq = [[1800, 'onTheWay'], [3800, 'reachedLocation'], [5800, 'delivered']];
      seq.forEach(([t, s]) => later(t, () => setState(s)));
      later(7600, () => setRating(5, true));
      later(10800, () => play(true));
    }

    cols.forEach((c) => c.addEventListener('click', () => { stop(); setState(MS_STATE[+c.dataset.i]); c.blur(); }));
    stars.forEach((b) => b.addEventListener('click', () => { stop(); setRating(+b.dataset.n, true); b.blur(); }));

    const slide = root.closest('.slide');
    const sync = () => { if (slide.classList.contains('is-active')) { if (!root._on) { root._on = true; stop(); if (window.__deckBack) { card.classList.add('no-tr'); setState('delivered', { instant: true }); setRating(5); void card.offsetWidth; card.classList.remove('no-tr'); } else later(1200, play); } } else if (root._on) { root._on = false; reset(); } };
    new MutationObserver(sync).observe(slide, { attributes: true, attributeFilter: ['class'] });
    reset(); sync();
  }
  const init = () => document.querySelectorAll('.tw').forEach(mount);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
