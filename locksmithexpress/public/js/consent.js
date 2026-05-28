/* ============================================================
   The Locksmith Express — Consent Management
   Loads gtag.js only after explicit consent. Persists choice in
   localStorage with a version key so policy changes re-prompt.
   ============================================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'lsx_consent_v1';
  var CONSENT_VERSION = 1;

  function getStored() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.v !== CONSENT_VERSION) return null;
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function setStored(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        v: CONSENT_VERSION,
        ts: Date.now(),
        analytics: !!state.analytics,
        marketing: !!state.marketing,
        functional: !!state.functional
      }));
    } catch (e) { /* storage disabled — choice is session-only */ }
  }

  function gtagSafe() {
    if (typeof window.gtag === 'function') {
      window.gtag.apply(null, arguments);
    } else {
      (window.dataLayer = window.dataLayer || []).push(arguments);
    }
  }

  function applyConsent(state) {
    var analytics  = state.analytics  ? 'granted' : 'denied';
    var marketing  = state.marketing  ? 'granted' : 'denied';
    var functional = state.functional ? 'granted' : 'denied';

    gtagSafe('consent', 'update', {
      'ad_storage':             marketing,
      'ad_user_data':           marketing,
      'ad_personalization':     marketing,
      'analytics_storage':      analytics,
      'functionality_storage':  functional,
      'personalization_storage':functional
    });

    // CCPA: only allow ad data redaction OFF when user opts in to marketing.
    gtagSafe('set', 'ads_data_redaction', !state.marketing);

    if (state.analytics) loadGA4();
  }

  var ga4Loaded = false;
  function getGA4Id() {
    var tag = document.currentScript || document.querySelector('script[data-ga4-id]');
    return (tag && tag.getAttribute('data-ga4-id')) || '';
  }
  var GA4_ID = getGA4Id();
  function loadGA4() {
    if (ga4Loaded) return;
    if (!GA4_ID) return; // No GA4 ID configured — nothing to load.
    ga4Loaded = true;
    var id = GA4_ID;

    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(s);

    gtagSafe('js', new Date());
    gtagSafe('config', id, { anonymize_ip: true });
  }

  // ── UI wiring ─────────────────────────────────────────────
  var banner, modal, lastFocused;

  function showBanner() {
    if (!banner) return;
    banner.hidden = false;
    banner.setAttribute('aria-hidden', 'false');
  }
  function hideBanner() {
    if (!banner) return;
    banner.hidden = true;
    banner.setAttribute('aria-hidden', 'true');
  }

  function openPrefs() {
    if (!modal) return;
    var stored = getStored() || { analytics: false, marketing: false, functional: false };
    modal.querySelectorAll('[data-cmp-cat]').forEach(function (input) {
      input.checked = !!stored[input.getAttribute('data-cmp-cat')];
    });
    lastFocused = document.activeElement;
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    var firstFocus = modal.querySelector('.cmp-modal__close');
    if (firstFocus) firstFocus.focus();
    document.addEventListener('keydown', trapKeys);
  }
  function closePrefs() {
    if (!modal) return;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    document.removeEventListener('keydown', trapKeys);
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }
  function trapKeys(e) {
    if (e.key === 'Escape') { closePrefs(); return; }
    if (e.key !== 'Tab' || !modal) return;
    var focusables = modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusables.length) return;
    var first = focusables[0], last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
  }

  function readPrefsFromModal() {
    var state = { analytics: false, marketing: false, functional: false };
    if (!modal) return state;
    modal.querySelectorAll('[data-cmp-cat]').forEach(function (input) {
      state[input.getAttribute('data-cmp-cat')] = input.checked;
    });
    return state;
  }

  function decide(state) {
    setStored(state);
    applyConsent(state);
    hideBanner();
    closePrefs();
  }

  function handleClick(e) {
    var target = e.target.closest('[data-cmp-action]');
    if (!target) return;
    var action = target.getAttribute('data-cmp-action');
    switch (action) {
      case 'accept':
        decide({ analytics: true, marketing: true, functional: true });
        break;
      case 'reject':
        decide({ analytics: false, marketing: false, functional: false });
        break;
      case 'open-prefs':
        openPrefs();
        break;
      case 'close-prefs':
        closePrefs();
        break;
      case 'save-prefs':
        decide(readPrefsFromModal());
        break;
      case 'do-not-sell':
        // CCPA shortcut: revoke marketing only, keep prior analytics/functional choice.
        var prior = getStored() || { analytics: false, functional: false };
        decide({
          analytics: !!prior.analytics,
          marketing: false,
          functional: !!prior.functional
        });
        break;
    }
  }

  function init() {
    banner = document.getElementById('cmp-banner');
    modal  = document.getElementById('cmp-modal');
    document.addEventListener('click', handleClick);

    // Public API for the footer link and any future programmatic access.
    window.openConsentPreferences = openPrefs;

    var stored = getStored();
    if (stored) {
      applyConsent(stored);
    } else {
      showBanner();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
