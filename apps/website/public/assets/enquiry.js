// Website enquiry form -> Supabase edge function -> SendGrid email to Charter.
(() => {
  const form = document.getElementById('enquiry-form');
  if (!form || form.dataset.bound) return;
  form.dataset.bound = '1';
  const ENDPOINT = 'https://gnnabvwdlpsxmdgvthpi.supabase.co/functions/v1/send-enquiry';
  // Cloudflare Turnstile captcha (widget: "Charter website enquiry form").
  const TURNSTILE_SITE_KEY = '0x4AAAAAAGZTz3cL_FL0xydm';
  const holder = document.createElement('div');
  holder.className = 'enquiry-captcha';
  form.querySelector('button[type=submit]').before(holder);
  let widget = null;
  window.onEnquiryCaptcha = () => { widget = window.turnstile.render(holder, { sitekey: TURNSTILE_SITE_KEY, theme: 'light', size: 'flexible' }); };
  const ts = document.createElement('script');
  ts.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onEnquiryCaptcha';
  ts.async = true; ts.defer = true;
  document.head.appendChild(ts);
  const status = document.getElementById('form-status');
  const button = form.querySelector('button[type=submit]');
  const label = button ? button.textContent : '';
  const say = (msg, ok) => { status.textContent = msg; status.className = ok ? 'form-ok' : 'form-error'; };

  // Postcode lookup (Broadland Digital CRM, key "Charter Property Repairs website").
  const LOOKUP = 'https://dipjypzrfigkzuarlsov.supabase.co/functions/v1/postcode-lookup/v1/postcodes/';
  const LOOKUP_KEY = 'pk_e41ebc1641cdc340a671aca1';
  const pc = form.querySelector('[name=postcode]');
  const find = form.querySelector('.postcode-find');
  const pick = form.querySelector('.address-pick');
  const sel = form.querySelector('.address-select');
  const addr = form.querySelector('[name=address]');
  if (pc && find && pick && sel && addr) {
    const lookup = async () => {
      const code = pc.value.trim();
      if (!/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(code)) { say('Please enter a full UK postcode, e.g. NR13 6NT.', false); pc.focus(); return; }
      find.disabled = true; find.textContent = 'Finding…'; say('', true);
      try {
        const res = await fetch(LOOKUP + encodeURIComponent(code) + '?api_key=' + LOOKUP_KEY);
        const body = await res.json().catch(() => ({}));
        const list = res.ok ? (body.result || []) : [];
        if (!list.length) { pick.hidden = true; say('We couldn’t find addresses for that postcode. Please type your address below.', false); addr.focus(); return; }
        sel.innerHTML = '<option value="">' + list.length + ' addresses found, choose yours</option>' +
          list.map((a, i) => '<option value="' + i + '">' + String(a.label || a.line_1).replace(/</g, '&lt;') + '</option>').join('');
        sel._list = list; pick.hidden = false; sel.focus();
        if (list[0] && list[0].postcode) pc.value = list[0].postcode;
      } catch (e) {
        say('Address lookup isn’t available right now. Please type your address below.', false);
      } finally { find.disabled = false; find.textContent = 'Find address'; }
    };
    find.addEventListener('click', lookup);
    pc.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); lookup(); } });
    sel.addEventListener('change', () => {
      const a = sel._list && sel._list[sel.value];
      if (!a) return;
      const town = a.post_town ? a.post_town.charAt(0) + a.post_town.slice(1).toLowerCase() : (a.city || '');
      addr.value = [a.line_1, a.line_2, a.line_3, town].filter(Boolean).join(', ');
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    data.page = location.pathname;
    if (!data['cf-turnstile-response']) { say('Please complete the security check above the button.', false); return; }
    button.disabled = true; button.textContent = 'Sending…'; say('', true);
    try {
      const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.detail || 'We couldn’t send your enquiry.');
      form.reset();
      if (pick) pick.hidden = true;
      say('Thank you, your enquiry has been sent. The Charter team will be in touch soon.', true);
    } catch (err) {
      const msg = err && err.message ? err.message : 'We couldn’t send your enquiry.';
      say(msg.includes('01603') ? msg : msg + ' You can also call 01603 944 080 or email mail@charterpropertyrepairs.co.uk.', false);
    } finally {
      button.disabled = false; button.textContent = label;
      if (window.turnstile && widget !== null) window.turnstile.reset(widget);
    }
  });
})();
