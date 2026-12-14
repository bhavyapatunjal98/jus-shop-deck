/* Slide 14: hand-raise, toast and emoji reactions once the last quote lands. Reads the sequence state; changes none of it. */
(() => {
  const s = document.querySelector('.slide[data-meet2]'); if (!s) return;
  const hand = s.querySelector('.handlit'), toast = s.querySelector('.toast'), rx = s.querySelector('.rx'), leave = s.querySelector('.leave');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timers = [];
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const reset = () => { timers.forEach(clearTimeout); timers = []; hand.classList.remove('on'); toast.classList.remove('on'); rx.innerHTML = ''; };
  const celebrate = () => {
    if (RM) { hand.classList.add('on'); return; }
    const em = ['🎉', '🙌', '🚀', '🎉', '👏', '🎉'];
    em.forEach((e, i) => later(() => { const x = document.createElement('span'); x.textContent = e; x.style.left = (40 + Math.random() * 190) + 'px'; x.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px'); x.style.setProperty('--r', (Math.random() * 40 - 20) + 'deg'); rx.appendChild(x); setTimeout(() => x.remove(), 2400); }, 250 + i * 190));
    later(() => { hand.classList.add('on'); toast.classList.add('on'); }, 1500);
    later(() => toast.classList.remove('on'), 4800);
  };
  new MutationObserver((recs) => {
    for (const r of recs) {
      const was = (r.oldValue || '').split(/\s+/), now = r.target.classList;
      if (!was.includes('is-active') && now.contains('is-active')) { reset(); if (window.__deckBack) hand.classList.add('on'); }
      else if (was.includes('is-active') && !now.contains('is-active')) reset();
      else if (was.includes('seq') && !now.contains('seq') && now.contains('is-active') && !window.__deckBack) celebrate();
    }
  }).observe(s, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  leave.addEventListener('click', (e) => { e.stopPropagation(); const n = document.getElementById('next'); if (n) n.click(); });
})();
