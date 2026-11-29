(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Door opens once, after first paint. Text is readable from the start.
  var hero = document.querySelector('.hero');
  if (hero) requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('open'); }); });

  // Gentle reveal, once per element. Off for reduced motion or without IntersectionObserver.
  var items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // Mark the current section in the main nav.
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]:not(.nav-cta)'));
  if ('IntersectionObserver' in window && links.length) {
    var map = {};
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) map[s.id] = a; });
    var navIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = map[e.target.id]; if (!a) return;
        if (e.isIntersecting) { links.forEach(function (l) { l.removeAttribute('aria-current'); }); a.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { navIo.observe(document.getElementById(id)); });
  }

  // Copy address, with a fallback when the clipboard API is unavailable.
  document.querySelectorAll('button.copy').forEach(function (btn) {
    var status = btn.parentNode.querySelector('.copy-status');
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      function done(ok) { if (status) status.textContent = ok ? 'Copied.' : 'Select the address to copy it.'; }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        var r = document.createRange(); var t = document.getElementById('addr');
        if (t) { r.selectNodeContents(t); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
        try { done(document.execCommand('copy')); } catch (e) { done(false); }
      }
    });
  });
  // If the film can't load or decode, say so and offer the YouTube copy.
  var film = document.querySelector('#film');
  var v = film && film.querySelector('video');
  if (v) {
    var fail = function () { film.classList.add('film-failed'); };
    v.addEventListener('error', fail);
    var srcs = v.querySelectorAll('source');
    if (srcs.length) srcs[srcs.length - 1].addEventListener('error', fail);
  }
})();
