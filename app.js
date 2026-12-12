(() => {
  const deck = document.getElementById('deck');
  const slides = Array.from(deck.querySelectorAll('.slide'));
  const $ = (id) => document.getElementById(id);
  const counter = $('counter'), bar = $('bar'), prev = $('prev'), next = $('next'), fs = $('fs'), hint = $('hint');
  const pad = (n) => String(n).padStart(2, '0');

  /* One position per slide. A slide with data-steps="3" gets 3 positions; its data-step is 0,1,2
     (style states with [data-step="1"] etc.). */
  const positions = slides.flatMap((el, i) => {
    const n = parseInt(el.dataset.steps || '1', 10);
    return Array.from({ length: n }, (_, st) => ({ slide: i, step: st }));
  });
  const total = positions.length;
  let index = -1, shown = -1;

  const fit = () => {
    const s = Math.min(window.innerWidth / 1280, (window.innerHeight - 8) / 832);
    document.documentElement.style.setProperty('--s', s.toFixed(4));
  };
  const showSlide = (n) => {
    if (n === shown) return;
    shown = n;
    slides.forEach((el, i) => {
      el.classList.toggle('is-active', i === n);
      el.classList.toggle('is-before', i < n);
      el.setAttribute('aria-hidden', i === n ? 'false' : 'true');
    });
  };
  const paint = () => {
    counter.textContent = `${pad(index + 1)} / ${pad(total)}`;
    bar.style.width = `${((index + 1) / total) * 100}%`;
    prev.disabled = index === 0;
    next.disabled = index === total - 1;
    const h = `#${index + 1}`;
    if (location.hash !== h) history.replaceState(null, '', h);
  };
  const go = (i) => {
    i = Math.max(0, Math.min(total - 1, i));
    const p = positions[i];
    index = i;
    slides[p.slide].dataset.step = p.step;
    showSlide(p.slide);
    paint();
  };
  const step = (d) => { dismissHint(); go(index + d); };

  let hintGone = false;
  const dismissHint = () => { if (!hintGone) { hintGone = true; hint.classList.add('is-gone'); } };
  setTimeout(dismissHint, 4000);

  prev.addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
  next.addEventListener('click', (e) => { e.stopPropagation(); step(1); });
  fs.addEventListener('click', (e) => { e.stopPropagation(); toggleFs(); });
  if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled)) fs.hidden = true;
  function toggleFs() {
    const el = document.documentElement;
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
    } catch (_) {}
  }
  deck.addEventListener('click', (e) => {
    if (e.target.closest('a, button, input, textarea, select, [data-no-advance]')) return;
    step(e.clientX < window.innerWidth / 3 ? -1 : 1);
  });
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest && e.target.closest('input, textarea')) return;
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ': case 'Enter': e.preventDefault(); step(e.shiftKey && e.key === ' ' ? -1 : 1); break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp': case 'Backspace': e.preventDefault(); step(-1); break;
      case 'Home': e.preventDefault(); go(0); break;
      case 'End': e.preventDefault(); go(total - 1); break;
      case 'f': case 'F': toggleFs(); break;
    }
  });
  let sx = 0, sy = 0, st = 0;
  deck.addEventListener('touchstart', (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
  deck.addEventListener('touchend', (e) => {
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4 && Date.now() - st < 700) { e.preventDefault(); step(dx < 0 ? 1 : -1); }
  }, { passive: false });
  let idleT;
  const wake = () => { document.body.classList.remove('is-idle'); clearTimeout(idleT); idleT = setTimeout(() => document.body.classList.add('is-idle'), 2500); };
  ['mousemove', 'keydown'].forEach((ev) => document.addEventListener(ev, wake, { passive: true }));

  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1), 10); if (Number.isFinite(n)) go(n - 1); });
  const n0 = parseInt(location.hash.slice(1), 10);
  go(Number.isFinite(n0) ? n0 - 1 : 0);
  wake();
})();
