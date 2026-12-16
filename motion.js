/* Motion layer for the Jus+ Shop deck. Hooks the template engine by watching which slide is active.
   Shared elements: text/images that are identical on neighbouring slides stay put (or glide) while the rest changes. */
(() => {
  const deck = document.getElementById('deck');
  const slides = Array.from(deck.querySelectorAll('.slide'));
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---- motion tokens: one source of truth in motion.css (:root), read here ---- */
  const css = getComputedStyle(document.documentElement), tok = (n) => css.getPropertyValue(n).trim();
  const D = { xs: parseFloat(tok('--d-xs')) || 160, s: parseFloat(tok('--d-s')) || 240, m: parseFloat(tok('--d-m')) || 360, l: parseFloat(tok('--d-l')) || 520, xl: parseFloat(tok('--d-xl')) || 640, hero: parseFloat(tok('--d-hero')) || 900 };
  const EASE = tok('--ease-out') || 'cubic-bezier(.16,1,.3,1)', WIPE = tok('--ease-travel') || 'cubic-bezier(.65,0,.2,1)', EXIT = tok('--ease-in') || 'cubic-bezier(.4,0,1,1)';
  window.MOTION = { D, E: { out: EASE, travel: WIPE, in: EXIT, spring: tok('--ease-spring') || 'cubic-bezier(.34,1.4,.64,1)' } };
  const stageOf = (s) => s.querySelector('.stage');
  const kids = (s) => Array.from(stageOf(s).children);
  const norm = (t) => t.replace(/\s+/g, ' ').trim();
  const isImg = (el) => el.tagName === 'IMG';
  const isText = (el) => /^(P|H1|H2|H3|DIV)$/.test(el.tagName) && !/\b(mt|mq|tdots|skel|meet-q|meet-n|meet-r)\b/.test(el.className) && norm(el.textContent) !== '';
  const keyOf = (el) => (isImg(el) ? 'i:' + el.getAttribute('src') : isText(el) ? 't:' + norm(el.textContent) : null);
  const anim = (el, kf, o) => (RM ? null : el.animate(kf, o));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---- chapters ---- */
  const chapOf = []; { let c = ''; slides.forEach((s, i) => { if (s.dataset.chapter) c = s.dataset.chapter; chapOf[i] = c; }); }
  const chapters = []; chapOf.forEach((c, i) => { const l = chapters[chapters.length - 1]; if (l && l.name === c) l.end = i; else chapters.push({ name: c, start: i, end: i }); });
  const progress = document.querySelector('.progress');
  chapters.forEach((c) => { const seg = document.createElement('span'); seg.className = 'seg'; seg.style.flex = `${c.end - c.start + 1} 1 0`; seg.innerHTML = '<i></i>'; progress.appendChild(seg); c.el = seg.firstChild; });
  const paintChrome = (n) => {
    chapters.forEach((c) => { const f = n < c.start ? 0 : n > c.end ? 1 : (n - c.start + 1) / (c.end - c.start + 1); c.el.style.transform = `scaleX(${f})`; });
  };
  const bgOf = (n) => getComputedStyle(stageOf(slides[n])).backgroundColor;
  const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; };
  const paintBody = (n) => {
    const bg = bgOf(n), dark = lum(bg) < 0.35;
    document.body.classList.toggle('is-dark', dark);
    const v = dark ? bg : ''; document.documentElement.style.backgroundColor = v; document.body.style.backgroundColor = v;
  };

  /* ---- title words ---- */
  slides.forEach((s) => s.querySelectorAll('h1.d61, h2.d61').forEach((h) => {
    const walk = (node) => Array.from(node.childNodes).forEach((c) => {
      if (c.nodeType === 3) {
        const parts = c.textContent.split(/(\s+)/); const frag = document.createDocumentFragment();
        parts.forEach((p) => { if (!p) return; if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p)); else { const w = document.createElement('span'); w.className = 'wd'; w.textContent = p; frag.appendChild(w); } });
        c.replaceWith(frag);
      } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
    });
    walk(h);
  }));

  slides.forEach((s) => s.querySelectorAll('[data-slot="num"]').forEach((p) => {
    const t = p.textContent; p.textContent = '';
    Array.from(t).forEach((c) => { const w = document.createElement('span'); w.className = 'ch'; w.style.display = 'inline-block'; w.textContent = c; p.appendChild(w); });
  }));

  /* ---- entrances ---- */
  /* stagger order for flying tiles: reading order by position (top row first, left to right), not DOM order */
  const flyIdx = (el) => {
    const pos = (e) => [parseFloat(e.style.top) || 0, parseFloat(e.style.left) || 0];
    const sib = Array.from(el.parentNode.querySelectorAll('[data-fly]:not(.lg)'));
    const rows = (e) => Math.round(pos(e)[0] / 80);
    sib.sort((a, b) => rows(a) - rows(b) || pos(a)[1] - pos(b)[1]);
    return sib.indexOf(el);
  };
  const skip = new WeakSet();
  const enterContent = (s, base, shared = new Set()) => {
    if (RM) return;
    if (s.dataset.seq) return;
    let t = 0;
    kids(s).forEach((el) => {
      if (shared.has(el) || el.hasAttribute('data-static')) return;
      if (el.classList.contains('lg')) return;   /* launch grid: revealed by launch(), not on entry */
      if (el.dataset.fly) {
        const [fx, fy] = el.dataset.fly.split(' ').map(Number), i = flyIdx(el);
        const go = () => el.animate({ opacity: [0, 1], translate: [`${fx}px ${fy}px`, '0 0'] }, { duration: D.l, delay: base * 1000 + 140 + i * 70, easing: EASE, fill: 'backwards' });
        if (el.tagName === 'IMG' && !el.complete) {          /* not loaded yet: hold it invisible, then animate in once decoded */
          el.style.opacity = '0';
          Promise.race([el.decode ? el.decode() : Promise.resolve(), wait(900)]).catch(() => {}).then(() => { el.style.opacity = ''; go(); });
        } else go();
        return;
      }
      if (el.dataset.slot === 'num') { el.animate({ opacity: [0, 1], translate: ['-30px 0', '0 0'] }, { duration: D.hero, delay: base * 1000, easing: EASE, fill: 'backwards' }); return; }
      if (isImg(el)) {
        const rv = el.dataset.rv;
        if (rv && !el.dataset.skel) {
          const from = rv === 'left' ? 'inset(0 100% 0 0)' : 'inset(100% 0 0 0)';
          const d = el.dataset.skel ? 180 : 0;
          el.animate({ clipPath: [from, 'inset(0 0 0 0)'] }, { duration: D.l, delay: base * 1000 * .5 + d + (rv === 'up' && !el.dataset.skel ? (Array.from(el.parentNode.querySelectorAll('img[data-rv]')).indexOf(el)) * 70 : 0), easing: WIPE, fill: 'backwards' });
          if (!el.dataset.skel) el.animate({ scale: [1.05, 1] }, { duration: D.xl, easing: EASE });
        }
        return;
      }
      if (!isText(el)) return;
      const role = el.classList.contains('eb') ? 0 : /^H[12]$/.test(el.tagName) ? 1 : 2 + Math.min(t++, 2);
      const delay = base * 1000 + role * 60;
      const words = el.querySelectorAll('.wd');
      if (words.length && /^H[12]$/.test(el.tagName)) words.forEach((w, i) => w.animate({ opacity: [0, 1], translate: ['0 40%', '0 0'] }, { duration: D.l, delay: delay + Math.min(i * 30, 150), easing: EASE, fill: 'backwards' }));
      else el.animate({ opacity: [0, 1], translate: ['0 14px', '0 0'] }, { duration: D.l, delay, easing: EASE, fill: 'backwards' });
    });
  };

  /* ---- per-slide extras: skeleton, counters, the call ---- */
  let token = 0;
  const extras = (s, skelDelay = 0) => {
    const tk = ++token;
    const sk = s.querySelector('img[data-skel]');
    if (sk && !RM) {
      let el = s.querySelector('.skel');
      if (!el) { const [x, y, w, h] = sk.dataset.skel.split(' '); el = document.createElement('div'); el.className = 'skel'; el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; sk.after(el); }
      el.animate({ opacity: [1, 1, 0], offset: [0, .5, 1] }, { duration: D.xl, delay: skelDelay, easing: EASE, fill: 'backwards' });
    }
    s.querySelectorAll('[data-count]').forEach((el) => {
      const [a, b] = el.dataset.count.split('>').map(Number);
      if (RM) return;
      let v = a; el.textContent = a.toFixed(1);
      const tick = () => { if (tk !== token) { el.textContent = b.toFixed(1); return; } if (v >= b - 1e-6) return; v = Math.round((v + 0.1) * 10) / 10; el.textContent = v.toFixed(1); setTimeout(tick, 170); };
      setTimeout(tick, 380);
      setTimeout(() => { if (tk === token) el.textContent = b.toFixed(1); }, 380 + 170 * 6);
    });
    if (s.dataset.seq && !RM) runSeq(s, tk);
    else if (s.dataset.zooms) runSteps(s, tk);
    else if (s.dataset.pop !== undefined) runPop(s, tk);
  };
  /* data-pop: the first forward press shows every .mx / .gn-pop element in the slide, the next press moves on */
  const runPop = (s, tk) => {
    const xs = [...s.querySelectorAll('.mx, .gn-pop')]; if (!xs.length) return;
    xs.forEach((x) => { x.classList.remove('shown'); x.setAttribute('aria-hidden', 'true'); });
    seqLive = { tk, skip: () => { xs.forEach((x) => { x.classList.add('shown'); x.removeAttribute('aria-hidden'); }); if (s.dataset.zoom) zoomReel(reelAt(slides.indexOf(s)), s.dataset.zoom); seqLive = null; } };
  };
  /* data-zooms="fx fy scale|...": step 0 shows on arrival (the reel pushes in after a beat); each forward press brings in the next .gn-pop[data-zs] point and pushes in on its section */
  const runSteps = (s, tk) => {
    const specs = s.dataset.zooms.split('|'), pops = [...s.querySelectorAll('.gn-pop[data-zs]')], k = reelAt(slides.indexOf(s));
    pops.forEach((x) => { x.classList.remove('shown'); x.setAttribute('aria-hidden', 'true'); });
    let i = 0, z0 = false, timer = 0;
    const go = (j, now) => zoomReel(k, specs[j], now, .5);
    if (!RM) timer = setTimeout(() => { if (tk === token && !z0) { z0 = true; go(0); } }, 1500);
    seqLive = { tk, skip: () => {
      clearTimeout(timer); z0 = true;
      i++; const x = pops.find((p) => +p.dataset.zs === i); if (x) { x.classList.add('shown'); x.removeAttribute('aria-hidden'); }
      go(i, false);
      if (i >= specs.length - 1) seqLive = null;
    } };
  };
  let seqLive = null;
  const runSeq = (s, tk) => {
    const tiles = Array.from(s.querySelectorAll('.mt')), qs = Array.from(s.querySelectorAll('.mq'));
    const dots = qs.map((q) => { let d = s.querySelector(`.tdots[data-i="${qs.indexOf(q)}"]`); if (!d) { d = document.createElement('div'); d.className = 'tdots'; d.dataset.i = qs.indexOf(q); d.innerHTML = '<i></i><i></i><i></i>'; d.style.left = q.style.left; d.style.top = q.style.top; q.after(d); } return d; });
    s.classList.add('seq'); qs.forEach((q) => q.classList.remove('shown')); tiles.forEach((t) => t.classList.remove('on'));
    let i = -1, busy = null, timer = 0;
    const finish = () => { clearTimeout(timer); s.classList.remove('seq'); qs.forEach((q) => q.classList.remove('shown')); tiles.forEach((t, k) => t.classList.toggle('on', k === tiles.length - 1)); dots.forEach((d) => d.classList.remove('show')); };
    /* each forward press brings in the next person's quote; after the last one the next press moves on */
    seqLive = { tk, skip: () => {
      if (busy) { busy(); return; }
      i++; if (i >= qs.length) { finish(); seqLive = null; return; }
      tiles.forEach((t, k) => t.classList.toggle('on', k === i));
      dots[i].classList.add('show');
      const reveal = () => { clearTimeout(timer); busy = null; dots[i].classList.remove('show'); qs[i].classList.add('shown'); if (i === qs.length - 1) { seqLive = null; finish(); } };
      busy = reveal; timer = setTimeout(() => { if (tk === token) reveal(); }, Math.min(260 + qs[i].textContent.length * 9, 620));
    } };
  };
  const settle = (s) => { if (s.dataset.seq) { s.classList.remove('seq'); const t = s.querySelectorAll('.mt'); t.forEach((x, k) => x.classList.toggle('on', k === t.length - 1)); s.querySelectorAll('.tdots').forEach((d) => d.classList.remove('show')); } };

  /* ---- video: plays only while its slide is showing, restarts on arrival ---- */
  const vids = slides.map((s) => Array.from(s.querySelectorAll('video')));
  let vtok = 0;
  /* launch-day confetti: brand red / green / white. one volley on load plus a short rain */
  let cfRaf = 0;
  const confetti = (s) => {
    cancelAnimationFrame(cfRaf);
    const st = s.querySelector('.stage'); if (!st) return;
    st.querySelectorAll('canvas.cf').forEach((c) => c.remove());
    if (RM || window.__deckBack) return;
    const W = 1280, H = 832, c = document.createElement('canvas'); c.className = 'cf'; c.width = W * 2; c.height = H * 2;
    c.style.cssText = 'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;pointer-events:none;z-index:50';
    st.appendChild(c);
    const g = c.getContext('2d'); g.scale(2, 2);
    const cols = ['#e5322d', '#e5322d', '#c42420', '#24a148', '#24a148', '#8cd17d', '#ffffff', '#ffffff'], P = [], R = Math.random;
    const add = (x, y, a, sp, d, big) => P.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, s: (big ? .8 : .6) * (.8 + R() * .9), r: R() * 6.28, vr: (R() - .5) * .4, f: R() * 6.28, vf: .1 + R() * .25, col: cols[(R() * cols.length) | 0], d, k: [0, 0, 0, 1, 2, 2, 3][(R() * 7) | 0], wob: R() * 6.28 });
    const volley = (d) => { for (let i = 0; i < 80; i++) { add(-10, H + 10, -Math.PI * (.1 + R() * .3), 18 + R() * 20, d + R() * .15, 1); add(W + 10, H + 10, -Math.PI * (.6 + R() * .3), 18 + R() * 20, d + R() * .15, 1); } };
    volley(0);
    for (let i = 0; i < 110; i++) add(R() * W, -30, Math.PI / 2 + (R() - .5) * .6, 2 + R() * 3, .4 + R() * 1.6);
    const t0 = performance.now(); let last = t0;
    const tick = (now) => {
      if (cur !== slides.indexOf(s)) { c.remove(); return; }
      const t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000) * 60; last = now;
      g.clearRect(0, 0, W, H); let live = 0;
      P.forEach((p) => {
        if (t < p.d) { live++; return; }
        p.vx *= Math.pow(.96, dt); p.vy = p.vy * Math.pow(.96, dt) + .36 * dt; p.x += (p.vx + Math.sin(p.wob += .08 * dt) * (p.k === 2 ? 1.4 : .5)) * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.f += p.vf * dt;
        if (p.y > H + 30) return; live++;
        g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, Math.cos(p.f)); g.fillStyle = g.strokeStyle = p.col;
        const w = p.col === '#ffffff'; const S = p.s;
        if (p.k === 0) { g.fillRect(-7 * S, -4.5 * S, 14 * S, 9 * S); if (w) { g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; g.strokeRect(-7 * S, -4.5 * S, 14 * S, 9 * S); } }
        else if (p.k === 1) { g.beginPath(); g.arc(0, 0, 4.5 * S, 0, 6.29); g.fill(); if (w) { g.strokeStyle = 'rgba(0,0,0,.18)'; g.stroke(); } }
        else if (p.k === 2) { g.lineWidth = 3 * S; g.lineCap = 'round'; if (w) g.strokeStyle = '#d9d9d9'; g.beginPath(); g.moveTo(-14 * S, 0); g.bezierCurveTo(-7 * S, -9 * S, 0, 9 * S, 14 * S, 0); g.stroke(); }
        else { g.beginPath(); for (let i = 0; i < 10; i++) { const rr = (i % 2 ? 3.2 : 8) * S, aa = i * Math.PI / 5; g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } g.closePath(); g.fill(); if (w) { g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; g.stroke(); } }
        g.restore();
      });
      if (live && t < 6) cfRaf = requestAnimationFrame(tick); else c.remove();
    };
    cfRaf = requestAnimationFrame(tick);
  };
  /* launch-day slide: square video plays first, then the photo grid flies in */
  let lpoll = 0;
  const launch = (n) => {
    clearInterval(lpoll);
    slides.forEach((x, i) => { if (i !== n && x.dataset.launch === '') x.classList.remove('lg-on'); });
    const s = slides[n]; if (!s || s.dataset.launch !== '') return;
    confetti(s);
    const v = s.querySelector('.lv video');
    if (RM || window.__deckBack || !v) { s.classList.add('lg-on'); if (v) v.pause(); return; }
    s.classList.remove('lg-on');
    const go = () => {
      clearInterval(lpoll); if (s.classList.contains('lg-on')) return;
      s.classList.add('lg-on'); v.pause();
      Array.from(s.querySelectorAll('.lg')).sort((a, b) => (Math.round(parseFloat(a.style.top) / 80) - Math.round(parseFloat(b.style.top) / 80)) || parseFloat(a.style.left) - parseFloat(b.style.left)).forEach((el, i) => el.animate({ opacity: [0, 1], translate: ['0 40px', '0 0'] }, { duration: D.l, delay: i * 90, easing: EASE, fill: 'backwards' }));
    };
    const t0 = performance.now();
    lpoll = setInterval(() => { if (cur !== n) { clearInterval(lpoll); return; } if ((v.currentTime >= 4.6 && !v.paused) || v.ended || performance.now() - t0 > 8000) go(); }, 100);
  };
  const syncVideo = (n) => {
    const tk = ++vtok;
    vids.forEach((vs, i) => vs.forEach((v) => {
      if (Math.abs(i - n) <= 2 && v.preload !== 'auto') { v.preload = 'auto'; v.load(); }
      if (i !== n) { v.pause(); return; }
      if (RM) return;
      try { v.currentTime = 0; } catch (e) {}
      const p = v.play(); if (p && p.catch) p.catch(() => {});
    }));
    launch(n);
  };

  /* ---- transitions ---- */
  let live = null;
  const finishLive = () => { if (live) { const f = live; live = null; f(); } };
  const pairsOf = (A, B) => {
    const map = new Map(); kids(A).forEach((el) => { const k = keyOf(el); if (k && !map.has(k)) map.set(k, el); });
    const out = []; kids(B).forEach((el) => { const k = keyOf(el); if (k && map.has(k)) { out.push([map.get(k), el]); map.delete(k); } });
    return out;
  };
  const hold = (A, B, ms, undo) => {
    A.classList.add('is-out'); B.classList.add('is-in');
    const timer = setTimeout(finishLive, ms);
    live = () => { clearTimeout(timer); undo(); A.classList.add('is-gone'); A.classList.remove('is-out'); B.classList.remove('is-in'); deck.dataset.mode = ''; requestAnimationFrame(() => requestAnimationFrame(() => A.classList.remove('is-gone'))); };
  };
  /* phone-screen reel: one strip holding every screen; the active slide just scrolls it to its screen */
  const rig = document.getElementById('rig'), strip = document.getElementById('rigStrip');
  const RV = WIPE, OFF = rig ? JSON.parse(rig.dataset.offs) : [];
  /* data-zoom="fx fy scale": the reel pushes in on a point of its screen (kept inside the screen so no gap shows below it) */
  const unzoom = (now) => { if (!strip) return; strip.style.scale = ''; strip.style.translate = ''; strip.style.willChange = ''; if (now) strip.style.transition = 'none'; };
  const zoomReel = (k, spec, now, cy) => {
    if (!strip) return;
    const im = strip.querySelectorAll('img')[k], win = rig.querySelector('.rig__win'); if (!im || !win) return;
    const [fx, fy, S] = spec.split(' ').map(Number), ty = -OFF[k], W = win.clientWidth, H = win.clientHeight;
    const px = im.offsetLeft + im.offsetWidth * fx, py = im.offsetTop + im.offsetHeight * fy + ty, bottom = im.offsetTop + im.offsetHeight + ty;
    const iw = im.offsetWidth * S, ih = (bottom - (im.offsetTop + ty)) * S, top = (im.offsetTop + ty) * S, lft = im.offsetLeft * S;
    let Tx = W / 2 - S * (im.offsetLeft + im.offsetWidth / 2), Ty = H * (cy == null ? .6 : cy) - S * py;
    if (iw >= W) Tx = Math.min(-lft, Math.max(W - lft - iw, Tx));      /* screen wider than the panel: keep it covering, no gap at the sides */
    Ty = Math.min(-top, Math.max(H - top - ih, Ty));                   /* never show a gap above or below the screen */
    strip.style.willChange = 'auto';                     /* lets the browser re-raster the screen at the zoomed size, so it stays sharp */
    strip.style.transition = (RM || now) ? 'none' : 'scale .95s cubic-bezier(.2,.8,.2,1), translate .95s cubic-bezier(.2,.8,.2,1)';
    strip.style.scale = String(S); strip.style.translate = `${Tx}px ${Ty}px`;
  };
  const reelAt = (n) => { const k = slides[n] && slides[n].dataset.reelslide; return k == null ? -1 : +k; };
  const syncReel = (from, to, instant) => {
    if (!rig) return; const a = reelAt(from), b = reelAt(to), y = b < 0 ? null : `translate3d(0, ${-OFF[b]}px, 0)`;
    if (b < 0) { rig.classList.remove('on'); unzoom(true); return; }
    strip.style.transition = 'none';
    if (a < 0 || instant || RM) { strip.style.transform = y; if (!instant) rig.classList.add('on'); else rig.classList.add('on'); void strip.offsetWidth; return; }
    strip.style.transform = `translate3d(0, ${-OFF[a]}px, 0)`; void strip.offsetWidth;
    const dist = Math.abs(OFF[b] - OFF[a]), ms = Math.round(Math.min(Math.max(D.xl + dist * .2, D.xl + 80), 1300));
    strip.style.transition = `transform ${ms}ms ${RV}, scale ${ms}ms ${RV}, translate ${ms}ms ${RV}`; strip.style.transform = y; unzoom(false); rig.classList.add('on');
  };
  const transition = (from, to) => {
    const back = to < from; window.__deckBack = back;
    document.body.classList.toggle('is-back', back);
    if (back) { const clr = () => { if (window.__deckBack === back && document.body.classList.contains('is-back')) { window.__deckBack = false; document.body.classList.remove('is-back'); } };
      setTimeout(clr, 120); }
    finishLive(); extrasReset(); syncReel(from, to, back);
    slides[to].classList.remove('is-gone');
    const dir = to > from ? 1 : -1, A = slides[from], B = slides[to];
    paintChrome(to); paintBody(to);
    syncVideo(to);
    prefetch(to);
    deck.dataset.last = '';
    deck.dataset.mode = '';
    if (back) { A.classList.remove('is-out'); settle(B); const zs = B.dataset.zooms ? B.dataset.zooms.split('|') : B.dataset.zoom ? [B.dataset.zoom] : null; if (zs) { B.querySelectorAll('.gn-pop, .mx').forEach((x) => { x.classList.add('shown'); x.removeAttribute('aria-hidden'); }); zoomReel(reelAt(to), zs[zs.length - 1], true, B.dataset.zooms ? .5 : undefined); } return; }          // going back: final view, no animation
    if (RM) { settle(B); return; }
    const near = Math.abs(to - from) === 1;
    const chapterEdge = near && (dir > 0 ? B.dataset.chapter : A.dataset.chapter);
    const pairs = near ? pairsOf(A, B) : [];
    const darkChange = lum(bgOf(from)) < .35 !== lum(bgOf(to)) < .35;
    const sa = stageOf(A), sb = stageOf(B);
    if (near && dir > 0 && B.dataset.launch && !chapterEdge) { deck.dataset.last = 'launch';                        // app icon -> app
      const [x, y] = B.dataset.launch.split(' ').map(Number), shared = new Set(pairs.map((p) => p[1])), an = [];
      pairs.forEach(([a, b]) => { a.style.visibility = 'hidden'; const dx = a.offsetLeft - b.offsetLeft, dy = a.offsetTop - b.offsetTop; if (dx || dy) an.push(b.animate({ translate: [`${dx}px ${dy}px`, '0 0'] }, { duration: D.xl, easing: EASE })); });
      an.push(sb.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(1500px at ${x}px ${y}px)`] }, { duration: D.xl, easing: WIPE }));
      if (rig && reelAt(to) >= 0) an.push(rig.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(1500px at ${x}px ${y}px)`] }, { duration: D.xl, easing: WIPE }));
      an.push(sa.animate({ scale: [1, .97] }, { duration: D.xl, easing: EASE, fill: 'forwards' }));
      enterContent(B, .3, shared); extras(B, 300);
      hold(A, B, D.xl + 200, () => { an.forEach((a) => a.cancel()); pairs.forEach(([a]) => (a.style.visibility = '')); });
      return;
    }
    if (chapterEdge) { deck.dataset.last = 'wipe';                                                                  // chapter opener: page wipe
      const an = [sb.animate({ clipPath: [dir > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)', 'inset(0 0 0 0)'] }, { duration: D.xl, easing: WIPE }),
                  sa.animate({ translate: ['0 0', dir > 0 ? '-70px 0' : '70px 0'] }, { duration: D.xl, easing: WIPE, fill: 'forwards' })];
      enterContent(B, .26); extras(B);
      hold(A, B, D.xl + 60, () => an.forEach((a) => a.cancel()));
      return;
    }
    const reel = false;
    const hasSlots = near && (kids(B).some((el) => el.dataset.slot || el.dataset.morph) && kids(A).some((el) => el.dataset.slot || el.dataset.morph));
    if ((pairs.length || hasSlots) && !B.hasAttribute('data-nocont')) { deck.dataset.last = 'continue';                                                      // continuity: shared elements stay / glide / swap
      const shared = new Set(pairs.map((p) => p[1])), sharedA = new Set(pairs.map((p) => p[0])), an = [], undo = [], bgBefore = sb.style.background;
      let hold_ms = D.xl;
      sb.style.background = 'transparent';
      pairs.forEach(([a, b]) => { a.style.visibility = 'hidden'; const dx = a.offsetLeft - b.offsetLeft, dy = a.offsetTop - b.offsetTop; if (dx || dy) an.push(b.animate({ translate: [`${dx}px ${dy}px`, '0 0'] }, { duration: D.l, easing: EASE })); });
      /* slots: same place on both slides, new content (numeral digits roll, title words swap, body swaps) */
      const aSlot = new Map(); kids(A).forEach((el) => { if (el.dataset.slot && !sharedA.has(el)) aSlot.set(el.dataset.slot, el); });
      kids(B).forEach((b) => {
        const k = b.dataset.slot, a = k && aSlot.get(k); if (!a || shared.has(b)) return;
        sharedA.add(a); shared.add(b);
        if (k === 'num') {
          const ac = Array.from(a.querySelectorAll('.ch')), bc = Array.from(b.querySelectorAll('.ch'));
          bc.forEach((c, i) => { const o = ac[i]; if (o && o.textContent === c.textContent) { o.style.visibility = 'hidden'; undo.push(() => (o.style.visibility = '')); return; }
            if (o) an.push(o.animate({ opacity: [1, 0], translate: ['0 0', `0 ${-110 * dir}px`] }, { duration: D.l, easing: EASE, fill: 'forwards' }));
            an.push(c.animate({ opacity: [0, 1], translate: [`0 ${110 * dir}px`, '0 0'] }, { duration: D.l, delay: 60, easing: EASE, fill: 'backwards' })); });
          ac.slice(bc.length).forEach((o) => an.push(o.animate({ opacity: [1, 0] }, { duration: D.s, fill: 'forwards' })));
          hold_ms = Math.max(hold_ms, D.xl + 60);
        } else if (k === 'title') {
          const aw = a.querySelectorAll('.wd'), bw = b.querySelectorAll('.wd');
          aw.forEach((w, i) => an.push(w.animate({ opacity: [1, 0], translate: ['0 0', `0 ${-45 * dir}%`] }, { duration: D.xs, delay: Math.min(i * 14, 40), easing: EXIT, fill: 'forwards' })));
          bw.forEach((w, i) => an.push(w.animate({ opacity: [0, 1], translate: [`0 ${45 * dir}%`, '0 0'] }, { duration: D.l, delay: 190 + Math.min(i * 24, 120), easing: EASE, fill: 'backwards' })));
          hold_ms = Math.max(hold_ms, 190 + 120 + D.l + 40);
        } else {
          an.push(a.animate({ opacity: [1, 0], translate: ['0 0', `0 ${-10 * dir}px`] }, { duration: D.s, easing: EXIT, fill: 'forwards' }));
          an.push(b.animate({ opacity: [0, 1], translate: [`0 ${14 * dir}px`, '0 0'] }, { duration: D.l, delay: 230, easing: EASE, fill: 'backwards' }));
          hold_ms = Math.max(hold_ms, 230 + D.l + 40);
        }
      });
      /* morph: one visual becomes the next (same region, different picture) */
      const aMorph = new Map(); kids(A).forEach((el) => { if (el.dataset.morph) aMorph.set(el.dataset.morph, el); });
      kids(B).forEach((b) => {
        const a = b.dataset.morph && aMorph.get(b.dataset.morph); if (!a) return;
        sharedA.add(a); shared.add(b);
        const ar = { x: a.offsetLeft, y: a.offsetTop, w: a.offsetWidth, h: a.offsetHeight }, br = { x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight };
        const dx = (ar.x + ar.w / 2) - (br.x + br.w / 2), dy = (ar.y + ar.h / 2) - (br.y + br.h / 2), k = ar.w / br.w;
        
        an.push(b.animate({ translate: [`${dx}px ${dy}px`, '0 0'], scale: [k, 1] }, { duration: D.xl, easing: WIPE, fill: 'backwards' }));
        an.push(b.animate({ opacity: [0, 1, 1], offset: [0, .55, 1] }, { duration: D.xl, easing: WIPE, fill: 'backwards' }));
        an.push(a.animate({ translate: ['0 0', `${-dx}px ${-dy}px`], scale: [1, 1 / k] }, { duration: D.xl, easing: WIPE, fill: 'forwards' }));
        an.push(a.animate({ opacity: [1, 0, 0], offset: [0, .5, 1] }, { duration: D.xl, easing: WIPE, fill: 'forwards' }));
        hold_ms = Math.max(hold_ms, D.xl + 60);
      });
      /* exits: things that flew in just fade out where they stand (no travel) */
      kids(A).forEach((el) => { if (!el.dataset.fly || sharedA.has(el)) return; sharedA.add(el); an.push(el.animate({ opacity: [1, 0] }, { duration: D.s, easing: EASE, fill: 'forwards' })); });
      const bHasImg = kids(B).some((el) => isImg(el) && !shared.has(el) && !el.dataset.fly);
      kids(A).forEach((el) => { if (sharedA.has(el) || (isImg(el) && bHasImg)) return; an.push(el.animate({ opacity: [1, 0], translate: ['0 0', '0 -12px'] }, { duration: D.s, easing: EXIT, fill: 'forwards' })); });
      kids(B).forEach((el) => { if (isImg(el) && !shared.has(el) && !el.dataset.rv && !el.dataset.fly) { el.animate({ clipPath: [dir > 0 ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)', 'inset(0 0 0 0)'] }, { duration: D.l, easing: WIPE, fill: 'backwards' }); } });
      enterContent(B, .04, shared); extras(B);
      hold(A, B, hold_ms, () => { an.forEach((a) => a.cancel()); undo.forEach((u) => u()); pairs.forEach(([a]) => (a.style.visibility = '')); sb.style.background = bgBefore; });
      return;
    }
    if (darkChange) { deck.dataset.last = 'dim';                                                                   // lights down / up
      deck.dataset.mode = 'dim';
      sb.animate({ scale: [1.015, 1] }, { duration: D.xl, easing: EASE });
      enterContent(B, .2); extras(B);
      const timer = setTimeout(finishLive, 550); live = () => { clearTimeout(timer); deck.dataset.mode = ''; };
      return;
    }
    deck.dataset.last = 'plain'; enterContent(B, .06); extras(B);                       // plain
  };
  const extrasReset = () => { token++; slides.forEach(settle); document.querySelectorAll('.skel').forEach((k) => k.getAnimations().forEach((a) => a.cancel())); };

  /* ---- loading ---- */
  const imgsOf = (n) => !slides[n] ? [] : Array.from(slides[n].querySelectorAll('img')).concat(Array.from(slides[n].querySelectorAll('video[poster]')).map((v) => ({ getAttribute: () => v.getAttribute('poster') })));
  const warmed = new Set();
  const warm = (n) => Promise.all(imgsOf(n).map((im) => { const src = im.getAttribute('src'); if (warmed.has(src)) return null; warmed.add(src); const p = new Image(); p.src = src; return p.decode ? p.decode().catch(() => {}) : null; }));
  const prefetch = (n) => { warm(n + 1); warm(n + 2); warm(n - 1); };

  const pre = document.getElementById('pre'), line = pre && pre.querySelector('i');
  let cur = slides.findIndex((s) => s.classList.contains('is-active'));
  paintChrome(cur, true); paintBody(cur); syncReel(-1, cur, true);
  const obs = new MutationObserver(() => {
    const n = slides.findIndex((s) => s.classList.contains('is-active'));
    if (n < 0 || n === cur) return;
    const from = cur; cur = n; transition(from, n);
  });
  slides.forEach((s) => obs.observe(s, { attributes: true, attributeFilter: ['class'] }));

  const FWD = new Set(['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter']);
  const skipSeq = (e) => { if (!seqLive || seqLive.tk !== token) return; e.stopImmediatePropagation(); e.stopPropagation(); e.preventDefault(); seqLive.skip(); };
  document.addEventListener('keydown', (e) => { if (FWD.has(e.key) && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) skipSeq(e); }, true);
  deck.addEventListener('click', (e) => { if (!e.target.closest('a, button') && e.clientX >= innerWidth / 3) skipSeq(e); }, true);
  const nb = document.getElementById('next'); if (nb) nb.addEventListener('click', skipSeq, true);

  const boot = async () => {
    const first = [cur, cur + 1, cur + 2].filter((n) => n >= 0 && n < slides.length);
    const total = first.reduce((a, n) => a + imgsOf(n).length, 0) + 1; let done = 0;
    const tick = () => { done++; if (line) line.style.transform = `scaleX(${Math.min(1, done / total)})`; };
    const jobs = first.flatMap((n) => imgsOf(n).map((im) => { const src = im.getAttribute('src'); warmed.add(src); const p = new Image(); p.src = src; return (p.decode ? p.decode() : Promise.resolve()).catch(() => {}).then(tick); }));
    jobs.push((document.fonts ? document.fonts.ready : Promise.resolve()).then(tick));
    await Promise.race([Promise.all(jobs), wait(5000)]);
    if (pre) pre.classList.add('done');
    enterContent(slides[cur], .15); extras(slides[cur]); syncVideo(cur);
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
    let k = 0; const next = () => { if (k >= slides.length) return; warm(k++).then(() => idle(next)); }; idle(next);
  };
  if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
})();
