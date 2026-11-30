(() => {
  const header = document.querySelector('.site-header');
  if (!header) return;
  let compact = false;
  function updateHeader() {
    const next = compact ? window.scrollY > 35 : window.scrollY > 130;
    if (next !== compact) {
      compact = next;
      header.classList.toggle('is-compact', compact);
    }
  }
  window.addEventListener('scroll', updateHeader, {passive: true});
  updateHeader();
})();

// Services mega menu: hover/focus opens it on desktop (CSS); the chevron button toggles it
// on click and is the only way to open it on mobile.
(() => {
  const menus = document.querySelectorAll('.nav-mega');
  if (!menus.length) return;
  const close = (m, focus) => {
    m.classList.remove('open');
    const b = m.querySelector('.mega-toggle');
    b.setAttribute('aria-expanded', 'false');
    if (focus) b.focus();
  };
  menus.forEach((m) => {
    const b = m.querySelector('.mega-toggle');
    b.addEventListener('click', (e) => {
      e.preventDefault();
      const open = !m.classList.contains('open');
      m.classList.toggle('open', open);
      b.setAttribute('aria-expanded', String(open));
    });
    m.addEventListener('keydown', (e) => { if (e.key === 'Escape' && m.classList.contains('open')) close(m, true); });
    m.addEventListener('mouseleave', () => { if (window.matchMedia('(min-width: 851px)').matches) close(m); });
  });
  document.addEventListener('click', (e) => { menus.forEach((m) => { if (!m.contains(e.target)) close(m); }); });
})();
