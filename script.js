/* ═══════════════════════════════════════════════
   Josh Clark — joshclark.xyz
   ═══════════════════════════════════════════════ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* ───────── live clock ───────── */
  function clock() {
    var el = $('#clock');
    if (!el) return;
    function tick() {
      var d = new Date();
      var p = function (n) { return String(n).padStart(2, '0'); };
      el.textContent = p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
      el.dateTime = d.toISOString();
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ───────── stat counters ───────── */
  function counters() {
    $$('[data-count]').forEach(function (el) {
      var target = parseFloat(el.dataset.count);
      var suffix = el.dataset.suffix || '';
      if (reduced) { el.textContent = target + suffix; return; }

      var dur = 1150, delay = 500, t0 = null;
      function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(target * eased) + (p === 1 ? suffix : '');
        if (p < 1) requestAnimationFrame(step);
      }
      setTimeout(function () { requestAnimationFrame(step); }, delay);
    });
  }

  /* ───────── soft cursor ───────── */
  function cursor() {
    if (!fine || reduced) return;
    var ring = $('#cursor');
    if (!ring) return;

    var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;

    addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      ring.style.opacity = '1';
    }, { passive: true });

    document.addEventListener('mouseleave', function () { ring.style.opacity = '0'; });

    (function loop() {
      rx += (mx - rx) * 0.19;
      ry += (my - ry) * 0.19;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      requestAnimationFrame(loop);
    })();

    var sel = 'a,button,.tile--portrait,.mark';
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest && e.target.closest(sel)) ring.classList.add('is-on');
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target.closest && e.target.closest(sel)) ring.classList.remove('is-on');
    });
  }

  /* ───────── portrait parallax ───────── */
  function portrait() {
    if (!fine || reduced) return;
    var tile = $('.tile--portrait');
    var img = tile && tile.querySelector('img');
    if (!img) return;

    tile.addEventListener('mousemove', function (e) {
      var r = tile.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      img.style.transform = 'scale(1.06) translate(' + (px * -14) + 'px,' + (py * -14) + 'px)';
    });
    tile.addEventListener('mouseleave', function () { img.style.transform = ''; });
  }

  /* ───────── portrait fallback ───────── */
  function fallback() {
    var img = document.querySelector('.tile--portrait img');
    if (!img) return;
    function fail() {
      var t = $('.tile--portrait');
      img.style.display = 'none';
      t.style.background =
        'repeating-linear-gradient(45deg,#fff 0 14px,#f2f2f2 14px 28px)';
      if (!t.querySelector('.portrait__fb')) {
        var s = document.createElement('span');
        s.className = 'portrait__fb';
        s.textContent = 'JC';
        s.style.cssText =
          'position:absolute;inset:0;display:grid;place-items:center;' +
          'font-family:var(--serif);font-size:clamp(48px,9vh,96px);letter-spacing:-.04em;';
        t.appendChild(s);
      }
    }
    img.addEventListener('error', fail);
    if (img.complete && img.naturalWidth === 0) fail();
  }

  /* ───────── boot ───────── */
  function init() {
    $('#year').textContent = new Date().getFullYear();
    clock();
    counters();
    cursor();
    portrait();
    fallback();
    requestAnimationFrame(function () {
      document.documentElement.setAttribute('data-anim', '');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
