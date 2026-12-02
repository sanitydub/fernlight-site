/* ==========================================================================
   Fernlight: behaviour
   0. Start at the top on reload
   1. Sticky nav: scroll offset and background once scrolled
   2. Fade sections in as they scroll into view
   3. Inkwell preview: Live / Show Markdown switch
   4. Updates signup form (Buttondown)
   5. Copy buttons on code blocks (Inkwell page)
   6. Footer year
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- 0. Reload → back to the top ---------- */
  // A reload always starts at the top so the hero animation is seen. A fresh
  // visit to a link like /#install still jumps to that section.
  var navEntry = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (navEntry && navEntry.type === 'reload' && location.hash) {
    history.replaceState(null, '', location.pathname + location.search);
  }
  if (!location.hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

  /* ---------- 1. Nav ---------- */
  var navBar = document.querySelector('[data-nav]');
  function syncNavHeight() {
    if (!navBar) return;
    root.style.scrollPaddingTop = (navBar.offsetHeight + 8) + 'px';
    root.style.setProperty('--nav-h', navBar.offsetHeight + 'px');
  }
  syncNavHeight();
  window.addEventListener('resize', syncNavHeight, { passive: true });

  if (navBar) {
    var onScroll = function () { navBar.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 2. Reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 3. Inkwell preview: Live / Show Markdown ---------- */
  var ink = document.querySelector('[data-ink]');
  if (ink) {
    var views = ink.querySelectorAll('button[data-view]');
    views.forEach(function (b) {
      b.addEventListener('click', function () {
        var view = b.getAttribute('data-view');
        ink.setAttribute('data-view', view);
        views.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      });
    });
  }

  /* ---------- 4. Updates signup (Buttondown) ---------- */
  // The form posts to Buttondown in a new tab (their docs require a real form
  // submit, so they can show a CAPTCHA or error page if needed).
  var form = document.querySelector('[data-signup]');
  var status = document.querySelector('[data-form-status]');
  if (form && status) {
    var email = form.querySelector('input[type="email"]');
    form.addEventListener('submit', function (e) {
      if (form.action.indexOf('[BUTTONDOWN USERNAME]') !== -1) {
        e.preventDefault();
        status.textContent = 'Signups open soon. Please check back shortly.';
        return;
      }
      if (email && !email.checkValidity()) {
        e.preventDefault();
        status.textContent = 'Please enter a valid email address, like you@example.com.';
        email.focus();
        return;
      }
      status.textContent = 'Almost done. Finish signing up in the tab that just opened, then confirm your subscription using the link in our email.';
      setTimeout(function () { form.reset(); }, 0);
    });
  }

  /* ---------- 5. Copy buttons on code blocks (Inkwell page) ---------- */
  // Uses the Clipboard API, falls back to the older copy command, and if both
  // are blocked, selects the command so the visitor can copy it themselves.
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var source = document.getElementById(btn.getAttribute('data-copy'));
      if (!source) return;
      var done = function (label) {
        btn.textContent = label;
        setTimeout(function () { btn.textContent = 'Copy'; }, 1800);
      };
      var fallback = function () {
        var range = document.createRange();
        range.selectNodeContents(source);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) {}
        if (ok) sel.removeAllRanges();
        done(ok ? 'Copied' : 'Selected');
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(source.textContent).then(function () { done('Copied'); }, fallback);
      } else {
        fallback();
      }
    });
  });

  /* ---------- 6. Footer year ---------- */
  var year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
