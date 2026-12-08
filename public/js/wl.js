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
  $$('[data-dismiss]').forEach((b) => b.addEventListener('click', () => {
    const f = b.closest('.flash');
    f.classList.add('is-leaving');
    setTimeout(() => f.remove(), 200);
  }));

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
    const fallback = 'https://images.pexels.com/photos/259588/pexels-photo-259588.jpeg?auto=compress&cs=tinysrgb&w=640';
    // Ask Unsplash/Pexels for a small version so the preview doesn't pull a 10 MB original
    const small = (url) => {
      try {
        const u = new URL(url);
        if (u.hostname === 'images.unsplash.com') { u.searchParams.set('w', '640'); u.searchParams.set('q', '70'); u.searchParams.set('auto', 'format'); }
        if (u.hostname === 'images.pexels.com') { u.searchParams.set('auto', 'compress'); u.searchParams.set('cs', 'tinysrgb'); u.searchParams.set('w', '640'); }
        return u.toString();
      } catch (e) { return url; }
    };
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
      if (src && /^https?:\/\//.test(src)) { if (p.img.dataset.typed !== src) { p.img.dataset.typed = src; p.img.src = small(src); } }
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

  // ---------- Filters ----------
  // Dropdowns apply straight away; text and price fields apply with the button or Enter
  const filters = $('[data-filters]');
  if (filters) {
    const toggle = $('[data-filters-toggle]');
    if (toggle) toggle.addEventListener('click', () => {
      const open = !filters.classList.contains('is-open');
      filters.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (open) $('input, select', filters).focus();
    });
    $$('[data-autosubmit]', filters).forEach((sel) => sel.addEventListener('change', () => filters.requestSubmit()));
    // Drop empty fields so URLs stay short and shareable (/all-listings?country=India)
    filters.addEventListener('formdata', (e) => {
      for (const [k, v] of Array.from(e.formData.entries())) {
        if (v === '' || (k === 'sort' && v === 'new')) e.formData.delete(k);
      }
    });
  }

  // ---------- Navigation feedback ----------
  // Progress bar for any same-site page change, so slow responses never feel frozen
  const bar = document.createElement('div');
  bar.className = 'nav-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  const startProgress = () => { bar.classList.remove('is-active'); void bar.offsetWidth; bar.classList.add('is-active'); };
  window.addEventListener('pageshow', () => bar.classList.remove('is-active'));

  // Skeleton grid on list pages while the next list is loading
  const listPage = $('[data-list-page]');
  const showSkeleton = () => {
    if (!listPage) return;
    listPage.classList.add('is-pending');
    const msg = $('[data-pending-msg]'); if (msg) msg.textContent = 'Loading stays';
  };
  window.addEventListener('pageshow', () => listPage && listPage.classList.remove('is-pending'));

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
    startProgress();
    if (url.pathname === '/all-listings' || url.pathname === '/search') showSkeleton();
  });
  document.addEventListener('submit', (e) => {
    // Wait a tick so validation handlers can cancel first
    setTimeout(() => {
      if (e.defaultPrevented) return;
      startProgress();
      const action = new URL(e.target.action, location.href).pathname;
      if (action === '/all-listings') { showSkeleton(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    }, 0);
  });

  // ---------- Scroll reveal ----------
  // Only for things below the fold at load; what's already visible never blinks
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    const targets = $$('.grid:not(.skeleton-grid) > *, .feature-grid > *, .section-head, .host > *, .end-band, .prose, .map-block, .panel');
    let row = 0, lastTop = null;
    targets.forEach((el) => {
      const top = el.getBoundingClientRect().top;
      if (top < window.innerHeight) return;
      // Stagger items that share a row
      row = (lastTop !== null && Math.abs(top - lastTop) < 4) ? row + 1 : 0;
      lastTop = top;
      el.style.setProperty('--d', String(Math.min(row, 4)));
      el.classList.add('reveal');
      io.observe(el);
    });
  }
})();
