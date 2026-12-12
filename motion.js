/* Motion layer for the Jus+ Shop deck. Hooks the template engine by watching which slide is active.
   Shared elements: text/images that are identical on neighbouring slides stay put (or glide) while the rest changes. */
(() => {
  const deck = document.getElementById('deck');
  const slides = Array.from(deck.querySelectorAll('.slide'));
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(.16,1,.3,1)', WIPE = 'cubic-bezier(.65,0,.2,1)';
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
  const counter = document.getElementById('counter');
  const left = document.createElement('div'); left.className = 'chrome__l'; counter.parentNode.insertBefore(left, counter); left.appendChild(counter);
  const chap = document.createElement('span'); chap.className = 'chap'; chap.innerHTML = '<span></span>'; left.appendChild(chap);
  let chapShown = '';
  const paintChrome = (n, first) => {
    chapters.forEach((c) => { const f = n < c.start ? 0 : n > c.end ? 1 : (n - c.start + 1) / (c.end - c.start + 1); c.el.style.transform = `scaleX(${f})`; });
    const name = chapOf[n];
    if (name !== chapShown) {
      const old = chap.firstChild, nu = document.createElement('span');
      nu.textContent = name; nu.style.cssText = 'display:block;position:absolute;left:0;top:0;white-space:nowrap';
      chap.appendChild(nu);
      const w = nu.offsetWidth; chap.style.width = w + 'px';
      if (!first && !RM) { nu.animate({ opacity: [0, 1], translate: ['0 10px', '0 0'] }, { duration: 500, easing: EASE }); old && old.animate({ opacity: [1, 0], translate: ['0 0', '0 -10px'] }, { duration: 350, fill: 'forwards' }).finished.then(() => old.remove()); }
      else old && old.remove();
      chapShown = name;
    }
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

  /* ---- entrances ---- */
  const skip = new WeakSet();
  const enterContent = (s, base, shared = new Set()) => {
    if (RM) return;
    if (s.dataset.seq) return;
    let t = 0;
    kids(s).forEach((el) => {
      if (shared.has(el)) return;
      if (isImg(el)) {
        const rv = el.dataset.rv;
        if (rv) {
          const from = rv === 'left' ? 'inset(0 100% 0 0)' : 'inset(100% 0 0 0)';
          const d = el.dataset.skel ? 220 : 0;
          el.animate({ clipPath: [from, 'inset(0 0 0 0)'] }, { duration: 750, delay: base * 1000 * .6 + d + (rv === 'up' && !el.dataset.skel ? (Array.from(el.parentNode.querySelectorAll('img[data-rv]')).indexOf(el)) * 110 : 0), easing: WIPE, fill: 'backwards' });
          if (!el.dataset.skel) el.animate({ scale: [1.07, 1] }, { duration: 1000, easing: EASE });
        }
        return;
      }
      if (!isText(el)) return;
      const role = el.classList.contains('eb') ? 0 : /^H[12]$/.test(el.tagName) ? 1 : 2 + Math.min(t++, 2);
      const delay = base * 1000 + role * 110;
      const words = el.querySelectorAll('.wd');
      if (words.length && /^H[12]$/.test(el.tagName)) words.forEach((w, i) => w.animate({ opacity: [0, 1], translate: ['0 55%', '0 0'] }, { duration: 800, delay: delay + i * 55, easing: EASE, fill: 'backwards' }));
      else el.animate({ opacity: [0, 1], translate: ['0 24px', '0 0'] }, { duration: 800, delay, easing: EASE, fill: 'backwards' });
    });
  };

  /* ---- per-slide extras: skeleton, counters, the call ---- */
  let token = 0;
  const extras = (s) => {
    const tk = ++token;
    const sk = s.querySelector('img[data-skel]');
    if (sk && !RM) {
      let el = s.querySelector('.skel');
      if (!el) { const [x, y, w, h] = sk.dataset.skel.split(' '); el = document.createElement('div'); el.className = 'skel'; el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; sk.after(el); }
      el.animate({ opacity: [0, 1, 1, 0], offset: [0, .15, .6, 1] }, { duration: 820, easing: 'ease', fill: 'none' });
    }
    s.querySelectorAll('[data-count]').forEach((el) => {
      const [a, b] = el.dataset.count.split('>').map(Number);
      if (RM) return;
      let v = a; el.textContent = a.toFixed(1);
      const tick = () => { if (tk !== token) { el.textContent = b.toFixed(1); return; } if (v >= b - 1e-6) return; v = Math.round((v + 0.1) * 10) / 10; el.textContent = v.toFixed(1); setTimeout(tick, 210); };
      setTimeout(tick, 750);
      setTimeout(() => { if (tk === token) el.textContent = b.toFixed(1); }, 750 + 210 * 6);
    });
    if (s.dataset.seq && !RM) runSeq(s, tk);
  };
  const runSeq = (s, tk) => {
    const tiles = Array.from(s.querySelectorAll('.mt')), qs = Array.from(s.querySelectorAll('.mq'));
    const dots = qs.map((q) => { let d = s.querySelector(`.tdots[data-i="${qs.indexOf(q)}"]`); if (!d) { d = document.createElement('div'); d.className = 'tdots'; d.dataset.i = qs.indexOf(q); d.innerHTML = '<i></i><i></i><i></i>'; d.style.left = q.style.left; d.style.top = q.style.top; q.after(d); } return d; });
    s.classList.add('seq'); qs.forEach((q) => q.classList.remove('shown')); tiles.forEach((t) => t.classList.remove('on'));
    const finish = () => { s.classList.remove('seq'); qs.forEach((q) => q.classList.remove('shown')); tiles.forEach((t, k) => t.classList.toggle('on', k === tiles.length - 1)); dots.forEach((d) => d.classList.remove('show')); };
    (async () => {
      await wait(900);
      for (let i = 0; i < qs.length; i++) {
        if (tk !== token) return finish();
        tiles.forEach((t, k) => t.classList.toggle('on', k === i));
        dots[i].classList.add('show'); await wait(650);
        if (tk !== token) return finish();
        dots[i].classList.remove('show'); qs[i].classList.add('shown'); await wait(i < qs.length - 1 ? 380 : 0);
      }
      finish();
    })();
  };
  const settle = (s) => { if (s.dataset.seq) { s.classList.remove('seq'); const t = s.querySelectorAll('.mt'); t.forEach((x, k) => x.classList.toggle('on', k === t.length - 1)); s.querySelectorAll('.tdots').forEach((d) => d.classList.remove('show')); } };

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
    live = () => { clearTimeout(timer); undo(); A.classList.remove('is-out'); B.classList.remove('is-in'); deck.dataset.mode = ''; };
  };
  const transition = (from, to) => {
    finishLive(); extrasReset();
    const dir = to > from ? 1 : -1, A = slides[from], B = slides[to];
    paintChrome(to); paintBody(to);
    prefetch(to);
    if (RM) { settle(B); return; }
    const near = Math.abs(to - from) === 1;
    const chapterEdge = near && (dir > 0 ? B.dataset.chapter : A.dataset.chapter);
    const pairs = near ? pairsOf(A, B) : [];
    const darkChange = lum(bgOf(from)) < .35 !== lum(bgOf(to)) < .35;
    const sa = stageOf(A), sb = stageOf(B);
    if (near && dir > 0 && B.dataset.launch && !chapterEdge) {                        // app icon -> app
      const [x, y] = B.dataset.launch.split(' ').map(Number), shared = new Set(pairs.map((p) => p[1])), an = [];
      pairs.forEach(([a, b]) => { a.style.visibility = 'hidden'; const dx = a.offsetLeft - b.offsetLeft, dy = a.offsetTop - b.offsetTop; if (dx || dy) an.push(b.animate({ translate: [`${dx}px ${dy}px`, '0 0'] }, { duration: 800, easing: EASE })); });
      an.push(sb.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(1500px at ${x}px ${y}px)`] }, { duration: 950, easing: 'cubic-bezier(.5,0,.15,1)' }));
      an.push(sa.animate({ scale: [1, .965] }, { duration: 950, easing: 'ease', fill: 'forwards' }));
      enterContent(B, .5, shared); extras(B);
      hold(A, B, 1000, () => { an.forEach((a) => a.cancel()); pairs.forEach(([a]) => (a.style.visibility = '')); });
      return;
    }
    if (chapterEdge) {                                                                  // chapter opener: page wipe
      const an = [sb.animate({ clipPath: [dir > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)', 'inset(0 0 0 0)'] }, { duration: 850, easing: WIPE }),
                  sa.animate({ translate: ['0 0', dir > 0 ? '-90px 0' : '90px 0'] }, { duration: 850, easing: WIPE, fill: 'forwards' })];
      enterContent(B, .45); extras(B);
      hold(A, B, 900, () => an.forEach((a) => a.cancel()));
      return;
    }
    if (pairs.length) {                                                                 // continuity: shared elements stay / glide
      const shared = new Set(pairs.map((p) => p[1])), sharedA = new Set(pairs.map((p) => p[0])), an = [], bgBefore = sb.style.background;
      sb.style.background = 'transparent';
      pairs.forEach(([a, b]) => { a.style.visibility = 'hidden'; const dx = a.offsetLeft - b.offsetLeft, dy = a.offsetTop - b.offsetTop; if (dx || dy) an.push(b.animate({ translate: [`${dx}px ${dy}px`, '0 0'] }, { duration: 750, easing: EASE })); });
      const bHasImg = kids(B).some((el) => isImg(el) && !shared.has(el));
      kids(A).forEach((el) => { if (sharedA.has(el) || (isImg(el) && bHasImg)) return; an.push(el.animate({ opacity: [1, 0], translate: ['0 0', '0 -18px'] }, { duration: 340, easing: 'ease', fill: 'forwards' })); });
      kids(B).forEach((el) => { if (isImg(el) && !shared.has(el) && !el.dataset.rv) { el.animate({ clipPath: [dir > 0 ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)', 'inset(0 0 0 0)'] }, { duration: 750, easing: WIPE, fill: 'backwards' }); } });
      enterContent(B, .2, shared); extras(B);
      hold(A, B, 950, () => { an.forEach((a) => a.cancel()); pairs.forEach(([a]) => (a.style.visibility = '')); sb.style.background = bgBefore; });
      return;
    }
    if (darkChange) {                                                                   // lights down / up
      deck.dataset.mode = 'dim';
      sb.animate({ scale: [1.03, 1] }, { duration: 900, easing: EASE });
      enterContent(B, .35); extras(B);
      const timer = setTimeout(finishLive, 800); live = () => { clearTimeout(timer); deck.dataset.mode = ''; };
      return;
    }
    enterContent(B, .25); extras(B);                                                    // plain
  };
  const extrasReset = () => { token++; slides.forEach(settle); };

  /* ---- loading ---- */
  const imgsOf = (n) => Array.from(slides[n] ? slides[n].querySelectorAll('img') : []);
  const warmed = new Set();
  const warm = (n) => Promise.all(imgsOf(n).map((im) => { const src = im.getAttribute('src'); if (warmed.has(src)) return null; warmed.add(src); const p = new Image(); p.src = src; return p.decode ? p.decode().catch(() => {}) : null; }));
  const prefetch = (n) => { warm(n + 1); warm(n + 2); warm(n - 1); };

  const pre = document.getElementById('pre'), line = pre && pre.querySelector('i');
  let cur = slides.findIndex((s) => s.classList.contains('is-active'));
  paintChrome(cur, true); paintBody(cur);
  const obs = new MutationObserver(() => {
    const n = slides.findIndex((s) => s.classList.contains('is-active'));
    if (n < 0 || n === cur) return;
    const from = cur; cur = n; transition(from, n);
  });
  slides.forEach((s) => obs.observe(s, { attributes: true, attributeFilter: ['class'] }));

  const boot = async () => {
    const first = [cur, cur + 1, cur + 2].filter((n) => n >= 0 && n < slides.length);
    const total = first.reduce((a, n) => a + imgsOf(n).length, 0) + 1; let done = 0;
    const tick = () => { done++; if (line) line.style.transform = `scaleX(${Math.min(1, done / total)})`; };
    const jobs = first.flatMap((n) => imgsOf(n).map((im) => { const src = im.getAttribute('src'); warmed.add(src); const p = new Image(); p.src = src; return (p.decode ? p.decode() : Promise.resolve()).catch(() => {}).then(tick); }));
    jobs.push((document.fonts ? document.fonts.ready : Promise.resolve()).then(tick));
    await Promise.race([Promise.all(jobs), wait(5000)]);
    await wait(350);
    if (pre) pre.classList.add('done');
    enterContent(slides[cur], .35); extras(slides[cur]);
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
    let k = 0; const next = () => { if (k >= slides.length) return; warm(k++).then(() => idle(next)); }; idle(next);
  };
  if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
})();
