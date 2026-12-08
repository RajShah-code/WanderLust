// WanderLust — small page behaviours. No dependencies.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // Account menu
  const menu = $('[data-menu]');
  if (menu) {
    const btn = $('[data-menu-btn]', menu);
    const setOpen = (open) => {
      menu.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    };
    btn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(!menu.classList.contains('is-open')); });
    document.addEventListener('click', (e) => { if (!menu.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) { setOpen(false); btn.focus(); }
    });
  }

  // Dismissible flash messages
  $$('[data-dismiss]').forEach((b) => b.addEventListener('click', () => b.closest('.flash').remove()));

  // Password show/hide
  $$('[data-pw-toggle]').forEach((b) => {
    const input = document.getElementById(b.getAttribute('aria-controls'));
    b.addEventListener('click', () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      b.setAttribute('aria-pressed', String(show));
      b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      b.querySelector('i').className = show ? 'ph ph-eye-slash' : 'ph ph-eye';
    });
  });

  // Password strength (sign-up)
  const meter = $('[data-strength]');
  const meterLabel = $('[data-strength-label]');
  const newPw = $('#password[autocomplete="new-password"]');
  if (meter && newPw) {
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    newPw.addEventListener('input', () => {
      const v = newPw.value;
      let score = 0;
      if (v.length >= 6) score++;
      if (v.length >= 10) score++;
      if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
      if (/[0-9]/.test(v) || /[^A-Za-z0-9]/.test(v)) score++;
      const level = v ? Math.max(1, score) : 0;
      meter.dataset.level = level;
      meterLabel.textContent = labels[level];
    });
  }

  // Live card preview on the listing forms
  const form = $('[data-preview-form]');
  if (form) {
    const fallback = 'https://images.pexels.com/photos/259588/pexels-photo-259588.jpeg';
    const p = {
      img: $('[data-p-img]'), title: $('[data-p-title]'), place: $('[data-p-place]'),
      country: $('[data-p-country]'), price: $('[data-p-price]'),
    };
    const val = (n) => (form.elements[n] ? form.elements[n].value.trim() : '');
    const render = () => {
      p.title.textContent = val('title') || 'Your stay’s title';
      const loc = val('location'), country = val('country');
      p.place.textContent = loc || country || 'Location';
      p.country.textContent = loc && country ? country : '';
      const n = parseFloat(val('price'));
      p.price.textContent = '$' + (n > 0 ? n.toLocaleString() : '0');
      const src = val('image');
      if (src && /^https?:\/\//.test(src)) p.img.src = src;
      else if (!src && !p.img.dataset.original) p.img.src = fallback;
      else if (!src) p.img.src = p.img.dataset.original;
    };
    p.img.addEventListener('error', () => { p.img.src = fallback; });
    form.addEventListener('input', render);
    render();
  }

  // Confirm before deleting a listing
  $$('[data-confirm]').forEach((f) => f.addEventListener('submit', (e) => {
    if (!confirm(f.dataset.confirm)) e.preventDefault();
  }));

  // Comment form: block empty submissions with an inline message
  const cForm = $('#comment-form');
  if (cForm) {
    const ta = $('#commentText');
    const err = $('#comment-error');
    cForm.addEventListener('submit', (e) => {
      if (!ta.value.trim()) {
        e.preventDefault();
        err.hidden = false;
        ta.setAttribute('aria-invalid', 'true');
        ta.focus();
      }
    });
    ta.addEventListener('input', () => { err.hidden = true; ta.removeAttribute('aria-invalid'); });
  }

  // Loading state on submit so double clicks don't double post
  // (checked after a tick so validation handlers registered later can cancel first)
  $$('form[data-busy]').forEach((f) => f.addEventListener('submit', (e) => {
    setTimeout(() => {
      if (e.defaultPrevented) return;
      const b = f.querySelector('button[type="submit"]');
      if (b) { b.classList.add('is-loading'); b.setAttribute('aria-busy', 'true'); }
    }, 0);
  }));
})();
