// Cookie consent box. Choices: "all" (reviews widgets, Google map) or "necessary"
// (only what the site needs to work, e.g. the enquiry form's security check).
// Stored in localStorage; "Cookie settings" in the footer reopens it.
(() => {
  if (window.cprConsentReady) return;
  window.cprConsentReady = true;
  const KEY = 'cpr-cookie-consent';
  const get = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const set = (v) => {
    try { localStorage.setItem(KEY, v); } catch {}
    window.dispatchEvent(new CustomEvent('cpr-consent', { detail: v }));
    if (v === 'all') loadDeferred();
    hide();
  };
  window.cprConsent = get;
  window.cprSetConsent = set;

  // Embeds that set third-party cookies wait for consent: <iframe data-consent-src="...">.
  function loadDeferred(scope) {
    (scope || document).querySelectorAll('[data-consent-src]').forEach((el) => {
      el.src = el.getAttribute('data-consent-src');
      el.removeAttribute('data-consent-src');
      const ph = el.parentElement && el.parentElement.querySelector('.consent-placeholder');
      if (ph) ph.remove();
    });
  }
  document.addEventListener('click', (e) => {
    const once = e.target.closest('[data-load-embed]');
    if (once) { e.preventDefault(); loadDeferred(once.closest('[data-embed]') || document); }
    const open = e.target.closest('[data-cookie-settings]');
    if (open) { e.preventDefault(); show(); }
  });

  let box = null;
  function show() {
    if (!box) {
      box = document.createElement('div');
      box.className = 'cookie-box';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-live', 'polite');
      box.setAttribute('aria-label', 'Cookie preferences');
      box.innerHTML =
        '<div class="cookie-text"><p class="cookie-title">We use cookies</p>' +
        '<p>We use necessary cookies to make this site work, including the security check on our enquiry form. ' +
        'With your permission we also load customer reviews from Trustpilot and Google, and a Google map, which set their own cookies. ' +
        '<a href="/privacy-policy/">Privacy policy</a></p></div>' +
        '<div class="cookie-actions"><button type="button" class="btn secondary" data-choice="necessary">Necessary only</button>' +
        '<button type="button" class="btn dark" data-choice="all">Accept all</button></div>';
      box.addEventListener('click', (e) => { const b = e.target.closest('[data-choice]'); if (b) set(b.dataset.choice); });
      document.body.appendChild(box);
    }
    box.hidden = false;
    requestAnimationFrame(() => box.classList.add('show'));
  }
  function hide() { if (box) { box.classList.remove('show'); box.hidden = true; } }

  const choice = get();
  if (choice === 'all') loadDeferred();
  else if (!choice) show();
})();
