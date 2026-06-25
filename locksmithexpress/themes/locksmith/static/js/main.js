document.addEventListener('DOMContentLoaded', function () {

  // ── Mobile nav toggle ──────────────────────────────────────
  const toggle  = document.querySelector('.nav-toggle');
  const navList = document.querySelector('.nav-list');

  if (toggle && navList) {
    toggle.addEventListener('click', function () {
      const open = navList.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });

    // Close nav when clicking outside
    document.addEventListener('click', function (e) {
      if (navList.classList.contains('open') &&
          !navList.contains(e.target) &&
          !toggle.contains(e.target)) {
        navList.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ── Dropdown nav ───────────────────────────────────────────
  // Desktop: CSS :hover and :focus-within also open the menu; aria-expanded
  // is kept in sync by click/keyboard interactions.
  // Mobile: click toggles open/closed (hover doesn't apply).
  const dropdownToggles = document.querySelectorAll('.dropdown-toggle');

  function closeAllDropdowns(except) {
    dropdownToggles.forEach(function (btn) {
      if (btn !== except) btn.setAttribute('aria-expanded', 'false');
    });
  }

  dropdownToggles.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      closeAllDropdowns(btn);
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
    });

    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // Escape anywhere inside an open submenu closes it and returns focus to toggle.
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    const openToggle = document.querySelector('.dropdown-toggle[aria-expanded="true"]');
    if (!openToggle) return;
    const submenu = document.getElementById(openToggle.getAttribute('aria-controls'));
    if (submenu && submenu.contains(document.activeElement)) {
      openToggle.setAttribute('aria-expanded', 'false');
      openToggle.focus();
    }
  });

  // Click outside any dropdown closes all.
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-dropdown')) closeAllDropdowns();
  });

  // ── Contact form → Cloudflare Worker → Resend ─────────────
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const originalText = btn.textContent;

      const turnstileEl = form.querySelector('.cf-turnstile');
      const turnstileField = form.querySelector('[name="cf-turnstile-response"]');
      const turnstileToken = turnstileField ? turnstileField.value : '';

      if (turnstileEl && !turnstileToken) {
        alert('Please complete the human-verification challenge before sending.');
        return;
      }

      btn.textContent = 'Sending…';
      btn.disabled = true;

      const data = {
        name:    (form.querySelector('[name="name"]')    || {}).value || '',
        email:   (form.querySelector('[name="email"]')   || {}).value || '',
        phone:   (form.querySelector('[name="phone"]')   || {}).value || '',
        service: (form.querySelector('[name="service"]') || {}).value || '',
        message: (form.querySelector('[name="message"]') || {}).value || '',
        cfTurnstileResponse: turnstileToken
      };

      function resetCaptcha() {
        if (turnstileEl && window.turnstile && typeof window.turnstile.reset === 'function') {
          try { window.turnstile.reset(turnstileEl); } catch (_) { /* noop */ }
        }
      }

      fetch(form.action, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      })
        .then(function (res) { return res.json(); })
        .then(function (json) {
          if (json.ok) {
            form.innerHTML =
              '<div style="padding:1.5rem;background:#f0faf0;border-left:3px solid #3a8a3a;border-radius:4px;">' +
              '<p style="font-weight:700;color:#2a6a2a;font-size:1.05rem;">&#10003; Message sent!</p>' +
              '<p style="color:#444;margin-top:.5rem;">We\'ll be in touch within 1&ndash;2 business days. ' +
              'Check your inbox &mdash; we\'ve sent you a confirmation. ' +
              'For urgent needs, call <a href="tel:+15635564442" style="color:#1a2744;font-weight:600;">(563) 556-4442</a>.</p>' +
              '</div>';
          } else {
            btn.textContent = originalText;
            btn.disabled = false;
            resetCaptcha();
            alert(json.error || 'Something went wrong. Please call us at (563) 556-4442.');
          }
        })
        .catch(function (err) {
          console.error('Form error:', err);
          btn.textContent = originalText;
          btn.disabled = false;
          resetCaptcha();
          alert('Network error. Please call us at (563) 556-4442.');
        });
    });
  }

});
