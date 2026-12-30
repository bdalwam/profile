/* ═══════════════════════════════════════════════════════════════
   محمود عبدالوهاب — app.js
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── theme ───────────────────────────────────────────── */
  var toggle = document.getElementById('themeToggle');
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  if (saved === 'dark' || saved === 'light') setTheme(saved);

  function setTheme(mode) {
    root.setAttribute('data-theme', mode);
    if (toggle) toggle.setAttribute('aria-pressed', mode === 'dark' ? 'true' : 'false');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', mode === 'dark' ? '#1a1030' : '#f2f0ea');
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      setTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* ── intro curtain ───────────────────────────────────── */
  var intro = document.getElementById('intro');
  if (intro) {
    var seen = false;
    try { seen = sessionStorage.getItem('introSeen') === '1'; } catch (e) {}
    if (reduce || seen) {
      intro.classList.add('is-done');
    } else {
      var hide = function () {
        intro.classList.add('is-done');
        try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
      };
      setTimeout(hide, 1250);
      intro.addEventListener('click', hide);
      window.addEventListener('wheel', hide, { once: true, passive: true });
      window.addEventListener('touchstart', hide, { once: true, passive: true });
    }
  }

  /* ── mobile sheet ────────────────────────────────────── */
  var menuBtn = document.getElementById('menuBtn');
  var sheet = document.getElementById('sheet');
  function closeSheet() {
    if (!sheet) return;
    sheet.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  if (menuBtn && sheet) {
    menuBtn.addEventListener('click', function () {
      var open = sheet.classList.toggle('is-open');
      sheet.setAttribute('aria-hidden', open ? 'false' : 'true');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    sheet.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeSheet();
    });
    var sheetClose = document.getElementById('sheetClose');
    if (sheetClose) sheetClose.addEventListener('click', closeSheet);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheet.classList.contains('is-open')) closeSheet();
    });
  }

  /* ── header stuck state + active nav ─────────────────── */
  var header = document.getElementById('siteHeader');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[data-nav]'));
  var sections = navLinks.map(function (a) {
    return document.getElementById(a.getAttribute('data-nav'));
  });

  function onScrollHeader() {
    if (header) header.classList.toggle('is-stuck', window.scrollY > 24);
  }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  if ('IntersectionObserver' in window && sections.length) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('data-nav') === en.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { if (s) navObs.observe(s); });
  }

  /* ── reveal on scroll ────────────────────────────────── */
  var revealTargets = document.querySelectorAll('.panel, .edu-card, .row, .sec-head, .more-title');
  if ('IntersectionObserver' in window && !reduce) {
    revealTargets.forEach(function (el) { el.setAttribute('data-reveal', ''); });
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          revObs.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    revealTargets.forEach(function (el) { revObs.observe(el); });
  }

  /* ── statement: word by word on scroll ───────────────── */
  var statement = document.getElementById('statement');
  if (statement) {
    var words = statement.textContent.trim().split(/\s+/);
    statement.textContent = '';
    var spans = words.map(function (w) {
      var s = document.createElement('span');
      s.className = 'w';
      s.textContent = w;
      statement.appendChild(s);
      statement.appendChild(document.createTextNode(' '));
      return s;
    });

    var ticking = false;
    function paintStatement() {
      ticking = false;
      var r = statement.getBoundingClientRect();
      var vh = window.innerHeight;
      // progress: 0 when the block's top hits 85% of the viewport, 1 when its bottom hits 45%
      var start = vh * 0.85;
      var end = vh * 0.35;
      var total = (r.height) + (start - end);
      var p = (start - r.top) / total;
      p = Math.max(0, Math.min(1, p));
      var n = Math.round(p * spans.length);
      spans.forEach(function (s, i) { s.classList.toggle('on', i < n); });
    }
    function onScrollStatement() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(paintStatement);
    }
    window.addEventListener('scroll', onScrollStatement, { passive: true });
    window.addEventListener('resize', onScrollStatement);
    paintStatement();
  }

  /* ── contact: build the WhatsApp message ─────────────── */
  var form = document.getElementById('waForm');
  var nameEl = document.getElementById('fName');
  var typeEl = document.getElementById('fType');
  var whenEl = document.getElementById('fWhen');
  var msgEl = document.getElementById('fMsg');
  var copyBtn = document.getElementById('copyBtn');
  var WA_NUMBER = '201203974941';

  function buildMessage() {
    var name = (nameEl && nameEl.value.trim()) || '—';
    var type = typeEl ? typeEl.value : 'موقع';
    var when = whenEl ? whenEl.value : 'في أقرب وقت';
    var extra = msgEl ? msgEl.value.trim() : '';
    var out = 'أهلاً محمود، أنا ' + name + '. محتاج ' + type + ' ' + when + '.';
    if (extra) out += '\n' + extra;
    return out;
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(buildMessage());
      window.open(url, '_blank', 'noopener');
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = buildMessage();
      var done = function () {
        copyBtn.textContent = 'اتنسخت ✓';
        setTimeout(function () { copyBtn.textContent = 'انسخ الرسالة'; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (err) {}
        document.body.removeChild(ta);
      }
    });
  }

  /* ── smooth anchor offset for the fixed header ───────── */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (!id || id === '#') return;
    var el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    var top = el.getBoundingClientRect().top + window.scrollY - (id === '#top' ? 0 : 10);
    window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  });
})();
