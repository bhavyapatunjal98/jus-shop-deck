/* Jod SavingsComparisonWidget, rebuilt for slide 29.
   Mirrors the RN component: products drop in with a bounce, price strips follow,
   the savings number counts up, then the whole thing cross-fades and replays. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (n) => { const s = String(Math.max(0, Math.round(n))); if (s.length <= 3) return s; const l = s.slice(-3), r = s.slice(0, -3); return r.length <= 2 ? r + ',' + l : r.slice(0, -2) + ',' + r.slice(-2) + ',' + l; };
  const BOUNCE = 'cubic-bezier(.34,1.56,.64,1)', DEC = 'cubic-bezier(0,0,.2,1)';

  function mount(root) {
    root.innerHTML = `
      <div class="sw-card">
        <i class="sw-shelf"></i><i class="sw-dots"></i><img class="sw-hex" src="img/sw-hex.svg" alt="">
        <div class="sw-live">
          <div class="sw-p sw-l"><img src="img/sw-harpic.webp" alt=""></div>
          <div class="sw-strip sw-sl"><img src="img/sw-strip-red.svg" alt=""><img class="sw-fold" src="img/sw-fold.svg" alt=""><span class="sw-pr">₹225<small>/L</small></span></div>
          <img class="sw-glow" src="img/sw-glow.svg" alt="">
          <div class="sw-p sw-r"><img src="img/sw-just.webp" alt=""></div>
          <div class="sw-strip sw-sr"><img src="img/sw-strip-green.svg" alt=""><img class="sw-fold" src="img/sw-fold.svg" alt=""><span class="sw-pr">₹111<small>/L</small></span><i class="sw-shine"></i></div>
        </div>
        <div class="sw-mid"><b class="sw-top">BRANDED QUALITY</b><b class="sw-amt">₹<span>114</span></b><b class="sw-bot">KI BACHAT</b></div>
      </div>`;
    const $ = (s) => root.querySelector(s);
    const live = $('.sw-live'), amtEl = $('.sw-amt span');
    const drops = [$('.sw-l'), $('.sw-r')], strips = [$('.sw-sl'), $('.sw-sr')];
    const SL = [
      { l: 'img/sw-harpic.webp', r: 'img/sw-just.webp', lp: ['₹225', '/L'], rp: ['₹111', '/L'], v: 114, crop: false },
      { l: 'img/sw-surf.webp', r: 'img/sw-matic.webp', lp: ['₹260', '/kg'], rp: ['₹180', '/kg'], v: 80, crop: true },
      { l: 'img/sw-society.webp', r: 'img/sw-tea.webp', lp: ['₹520', '/kg'], rp: ['₹410', '/kg'], v: 110, crop: true },
      { l: 'img/sw-maaza.webp', r: 'img/sw-mango.webp', lp: ['₹120', '/L'], rp: ['₹85', '/L'], v: 35, crop: true },
    ];
    SL.forEach((x) => { new Image().src = x.l; new Image().src = x.r; });
    let idx = 0, shown = SL[0].v;
    const imgs = [$('.sw-l img'), $('.sw-r img')], prs = root.querySelectorAll('.sw-pr');
    function apply(i) {
      const x = SL[i];
      imgs[0].src = x.l; imgs[1].src = x.r;
      imgs.forEach((m) => m.classList.toggle('crop', x.crop));
      prs[0].innerHTML = x.lp[0] + '<small>' + x.lp[1] + '</small>';
      prs[1].innerHTML = x.rp[0] + '<small>' + x.rp[1] + '</small>';
    }
    let timers = [], raf = 0, anims = [];
    const later = (ms, fn) => timers.push(setTimeout(fn, ms));
    const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); anims.forEach((a) => a.cancel()); anims = []; };
    const A = (el, kf, o) => { const a = el.animate(kf, { fill: 'backwards', ...o }); anims.push(a); return a; };

    function count(from, to, ms, delay) {
      cancelAnimationFrame(raf);
      const t0 = performance.now() + delay;
      const step = (t) => { const p = Math.max(0, Math.min(1, (t - t0) / ms)), e = 1 - Math.pow(1 - p, 3); amtEl.textContent = fmt(from + (to - from) * e); if (p < 1) raf = requestAnimationFrame(step); };
      amtEl.textContent = fmt(from); raf = requestAnimationFrame(step);
    }
    function enter(from, to) {
      /* competitor lands first, Just+ follows, then the saving resolves */
      A(drops[0], [{ opacity: 0, translate: '0 -100px' }, { opacity: 1, translate: '0 0' }], { duration: 760, delay: 0, easing: BOUNCE });
      A(strips[0], [{ opacity: 0, translate: '0 -26px' }, { opacity: 1, translate: '0 0' }], { duration: 520, delay: 140, easing: BOUNCE });
      A(drops[1], [{ opacity: 0, translate: '0 -100px' }, { opacity: 1, translate: '0 0' }], { duration: 760, delay: 320, easing: BOUNCE });
      A(strips[1], [{ opacity: 0, translate: '0 -26px' }, { opacity: 1, translate: '0 0' }], { duration: 520, delay: 460, easing: BOUNCE });
      A($('.sw-glow'), [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 440, easing: DEC });
      count(from, to, 700, 760);
      /* payoff: the number pops as it lands, a shine sweeps the green strip */
      A($('.sw-amt'), [{ scale: 1 }, { scale: 1.07 }, { scale: 1 }], { duration: 420, delay: 760 + 700 - 60, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'none' });
      const sh = $('.sw-shine');
      A(sh, [{ translate: '-120% 0', opacity: 0 }, { opacity: 1, offset: .3 }, { translate: '140% 0', opacity: 0 }], { duration: 650, delay: 760 + 700, easing: 'ease-in-out' });
    }
    function cycle() {
      const out = live.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: 'ease-in', fill: 'forwards' }); anims.push(out);
      later(250, () => { idx = (idx + 1) % SL.length; apply(idx); const f = shown; shown = SL[idx].v; out.cancel(); enter(f, shown); });
      later(250 + 3300, cycle);
    }
    function reset() { stop(); idx = 0; apply(0); shown = SL[0].v; amtEl.textContent = fmt(shown); }
    function start() { reset(); later(2000, cycle); }

    const slide = root.closest('.slide'); let on = false;
    const sync = () => { const a = slide.classList.contains('is-active'); if (a && !on) { on = true; start(); } else if (!a && on) { on = false; reset(); } };
    new MutationObserver(sync).observe(slide, { attributes: true, attributeFilter: ['class'] });
    if (RM) return; sync();
  }
  const init = () => document.querySelectorAll('.sw').forEach(mount);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
