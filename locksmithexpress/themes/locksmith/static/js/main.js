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
  // Desktop: CSS :hover handles it.
  // Mobile: tap the parent link to toggle the dropdown open/closed.
  const dropdownToggles = document.querySelectorAll('.dropdown-toggle');

  dropdownToggles.forEach(function (link) {
    link.addEventListener('click', function (e) {
      // Only intercept on mobile (nav-toggle is visible)
      if (window.getComputedStyle(toggle).display === 'none') return;

      e.preventDefault();
      const parent = link.closest('.has-dropdown');
      const isOpen = parent.classList.contains('open');

      // Close all other open dropdowns
      document.querySelectorAll('.has-dropdown.open').forEach(function (el) {
        el.classList.remove('open');
      });

      if (!isOpen) parent.classList.add('open');
    });
  });

  // ── Contact form → Cloudflare Worker → Resend ─────────────
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.textContent = 'Sending…';
      btn.disabled = true;

      const data = {
        name:    (form.querySelector('[name="name"]')    || {}).value || '',
        email:   (form.querySelector('[name="email"]')   || {}).value || '',
        phone:   (form.querySelector('[name="phone"]')   || {}).value || '',
        service: (form.querySelector('[name="service"]') || {}).value || '',
        message: (form.querySelector('[name="message"]') || {}).value || '',
      };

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
            alert(json.error || 'Something went wrong. Please call us at (563) 556-4442.');
          }
        })
        .catch(function (err) {
          console.error('Form error:', err);
          btn.textContent = originalText;
          btn.disabled = false;
          alert('Network error. Please call us at (563) 556-4442.');
        });
    });
  }

});
