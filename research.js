(function () {
  'use strict';

  var STORAGE_KEY = 'site-theme';
  var root = document.documentElement;
  var darkQuery = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');

  function getActiveTheme() {
    var explicit = root.getAttribute('data-theme');
    if (explicit === 'dark' || explicit === 'light') return explicit;
    return darkQuery && darkQuery.matches ? 'dark' : 'light';
  }

  function syncToggleUI() {
    var btn = document.querySelector('[data-theme-toggle]');
    if (!btn) return;
    var isDark = getActiveTheme() === 'dark';
    btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    btn.setAttribute('title', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  }

  var toggleBtn = document.querySelector('[data-theme-toggle]');
  if (toggleBtn) {
    syncToggleUI();
    toggleBtn.addEventListener('click', function () {
      var next = getActiveTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (e) {}
      syncToggleUI();
    });
  }

  if (darkQuery && darkQuery.addEventListener) {
    darkQuery.addEventListener('change', function () {
      if (!root.getAttribute('data-theme')) {
        syncToggleUI();
      }
    });
  }

  /* Sticky top bar hairline on scroll */
  var topbar = document.querySelector('[data-topbar]');
  function updateTopbar() {
    if (!topbar) return;
    topbar.classList.toggle('is-scrolled', window.scrollY > 12);
  }

  /* Quiet scroll-spy for navigation links */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.topbar-nav a[href^="#"]'));
  var targets = navLinks
    .map(function (link) {
      var id = link.getAttribute('href').slice(1);
      var el = document.getElementById(id);
      return el ? { link: link, el: el } : null;
    })
    .filter(Boolean);

  function updateSpy() {
    if (!targets.length) return;
    var active = null;
    var nearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;

    if (nearBottom) {
      active = targets[targets.length - 1];
    } else {
      var threshold = Math.max(120, window.innerHeight * 0.28);
      for (var i = 0; i < targets.length; i++) {
        if (targets[i].el.getBoundingClientRect().top <= threshold) {
          active = targets[i];
        }
      }
    }

    for (var j = 0; j < targets.length; j++) {
      var isActive = targets[j] === active;
      targets[j].link.classList.toggle('is-active', isActive);
      if (isActive) {
        targets[j].link.setAttribute('aria-current', 'location');
      } else {
        targets[j].link.removeAttribute('aria-current');
      }
    }
  }

  var scheduled = false;
  function onScroll() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      updateTopbar();
      updateSpy();
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateTopbar();
  updateSpy();
})();
