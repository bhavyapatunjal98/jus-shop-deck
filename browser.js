/* Slide 9: small in-deck browser window for the stakeholder presentation. */
(() => {
  const s = document.querySelector('.brw'); if (!s) return;
  const slide = s.closest('.slide'), frame = s.querySelector('iframe'), link = slide.querySelector('[data-proto]');
  let open = false;
  const show = () => { if (open) return; open = true; if (!frame.src || frame.src === 'about:blank') frame.src = s.dataset.embed; s.classList.add('on'); s.setAttribute('aria-hidden', 'false'); s.querySelector('.brw-x').focus({ preventScroll: true }); };
  const hide = () => { if (!open) return; open = false; s.classList.remove('on'); s.setAttribute('aria-hidden', 'true'); };
  link.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); show(); });
  s.querySelector('.brw-x').addEventListener('click', (e) => { e.stopPropagation(); hide(); });
  s.addEventListener('click', (e) => { e.stopPropagation(); if (e.target === s) hide(); });
  /* while it is open the deck must not navigate underneath it */
  document.addEventListener('keydown', (e) => { if (!open) return; e.stopImmediatePropagation(); if (e.key === 'Escape') { e.preventDefault(); hide(); } }, true);
  new MutationObserver(() => { if (!slide.classList.contains('is-active')) { hide(); frame.removeAttribute('src'); } }).observe(slide, { attributes: true, attributeFilter: ['class'] });
})();
