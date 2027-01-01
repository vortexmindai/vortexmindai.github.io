// VortexMind shared motion: smooth scroll, nav, reveals, counters, marquee, spotlight
(function () {
  var d = document, html = d.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  html.classList.add('js');

  // ---- smooth scroll
  var lenis = null;
  if (!calm && window.Lenis && !d.body.hasAttribute('data-no-lenis')) {
    lenis = new Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true, prevent: function (n) { return n.closest && n.closest('[data-lenis-prevent],textarea'); } });
    window.vmLenis = lenis;
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return; var id = a.getAttribute('href'); if (id.length < 2) return;
    var t = d.querySelector(id); if (!t) return; e.preventDefault(); html.classList.remove('vm-open');
    if (lenis) lenis.scrollTo(t, { offset: id === '#top' ? 0 : -40, duration: 1.6 }); else t.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  });

  // ---- split headings into words
  d.querySelectorAll('.sw').forEach(function (el) {
    var i = 0;
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var parts = c.textContent.split(/(\s+)/), frag = d.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(' ')); return; }
            var w = d.createElement('span'), s = d.createElement('span'); w.className = 'w'; s.textContent = p; s.style.setProperty('--i', i++); w.appendChild(s); frag.appendChild(w);
          });
          n.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
    })(el);
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  });

  // ---- counters
  function count(el) {
    var key = el.getAttribute('data-count'), n = window.VMN ? window.VMN[key] : +el.textContent.replace(/[^\d.]/g, '');
    if (typeof n !== 'number') return;
    var dec = +(el.getAttribute('data-dec') || 0), suf = el.getAttribute('data-suf') || '', t0 = performance.now(), dur = 1800;
    function fmt(v) { return (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')) + suf; }
    if (calm) { el.textContent = fmt(n); return; }
    (function step(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = fmt(n * e); if (k < 1) requestAnimationFrame(step); })(t0);
  }
  d.querySelectorAll('[data-count]').forEach(function (el) {
    var key = el.getAttribute('data-count'), n = window.VMN && window.VMN[key], dec = +(el.getAttribute('data-dec') || 0);
    if (typeof n === 'number') el.textContent = (dec ? (0).toFixed(dec) : '0') + (el.getAttribute('data-suf') || '');
  });

  // ---- reveal on scroll
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; var el = e.target; el.classList.add('in'); io.unobserve(el);
      if (el.hasAttribute('data-count')) count(el);
      el.querySelectorAll && el.querySelectorAll('[data-count]').forEach(count);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  d.querySelectorAll('[data-r],.sw,[data-count]').forEach(function (el) { io.observe(el); });

  // ---- nav, progress, scrubbed text, marquee
  var nav = d.querySelector('.vm-nav'), prog = d.querySelector('.vm-progress'), lastY = 0,
    scrub = Array.prototype.slice.call(d.querySelectorAll('[data-scrub]')), marq = Array.prototype.slice.call(d.querySelectorAll('.marq-t')), mx = 0, vel = 0;
  scrub.forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/); el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map(function (w) { return '<span aria-hidden="true">' + w + '</span>'; }).join(' ');
    el._w = Array.prototype.slice.call(el.children);
  });
  function onScroll() {
    var y = lenis ? lenis.scroll : scrollY, h = d.documentElement.scrollHeight - innerHeight;
    if (nav) { nav.classList.toggle('solid', y > 30); nav.classList.toggle('hide', y > 400 && y > lastY + 2 && !html.classList.contains('vm-open')); if (y < lastY - 2) nav.classList.remove('hide'); }
    lastY = y;
    if (prog) prog.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    scrub.forEach(function (el) {
      var r = el.getBoundingClientRect(), p = (innerHeight * .82 - r.top) / (r.height + innerHeight * .35), n = el._w.length;
      el._w.forEach(function (w, i) { var k = Math.max(0, Math.min(1, p * n * 1.15 - i)); w.style.opacity = (.16 + .84 * k).toFixed(3); });
    });
  }
  if (lenis) lenis.on('scroll', function (l) { vel = l.velocity || 0; onScroll(); }); else addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  function raf(t) {
    if (lenis) lenis.raf(t);
    if (marq.length && !calm) {
      mx -= 0.45 + Math.min(14, Math.abs(vel) * 0.35);
      vel *= 0.92;
      marq.forEach(function (m) { var w = m.scrollWidth / 2; if (-mx > w) mx += w; m.style.transform = 'translate3d(' + mx + 'px,0,0)'; });
    }
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf); onScroll();

  // ---- opening Ask: the bar you press becomes the chat's own text box
  var isAsk = function (a) { return a && /(^|\/)ask\/$/.test(a.getAttribute('href') || '') && !a.hasAttribute('aria-current'); }, warm = false;
  function warmAsk(a) {
    if (warm) return; warm = true; var b = new URL(a.getAttribute('href'), location.href);
    ['', 'live.css', 'scene.js', 'ask.js', 'engine.js', 'data.js', '../tail/three.min.js'].forEach(function (u) { var l = d.createElement('link'); l.rel = 'prefetch'; l.href = new URL(u + (!u || u.charAt(0) === '.' ? '' : '?v=4'), b).href; d.head.appendChild(l); });
  }
  ['pointerover', 'focusin', 'touchstart'].forEach(function (t) { d.addEventListener(t, function (e) { var a = e.target.closest && e.target.closest('a[href]'); if (isAsk(a)) warmAsk(a); }, { passive: true }); });
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!isAsk(a) || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var bar = a.querySelector('.pill') || (/\b(ask|btn)\b/.test(a.className) ? a : null);
    d.querySelectorAll('[data-vt]').forEach(function (n) { n.style.viewTransitionName = ''; n.removeAttribute('data-vt'); });
    if ('onpagereveal' in window) { var end = a.closest('.end'), h = end && end.querySelector('h2'); [[bar, 'vm-ask'], [h, 'vm-title']].forEach(function (x) { if (x[0]) { x[0].style.viewTransitionName = x[1]; x[0].setAttribute('data-vt', ''); } }); return; }
    if (calm) return; e.preventDefault(); html.classList.add('vm-leave'); setTimeout(function () { location.href = a.href; }, 420);
  });
  addEventListener('pageshow', function () { html.classList.remove('vm-leave'); });

  // ---- mobile menu
  var bg = d.querySelector('.vm-burger');
  if (bg) bg.addEventListener('click', function () { var o = html.classList.toggle('vm-open'); bg.setAttribute('aria-expanded', o); if (lenis) o ? lenis.stop() : lenis.start(); });
  d.querySelectorAll('.vm-menu a').forEach(function (a) { a.addEventListener('click', function () { html.classList.remove('vm-open'); if (lenis) lenis.start(); }); });

  // ---- pointer: light, spotlight cards, magnetic buttons
  if (fine && !calm) {
    var light = d.createElement('div'); light.className = 'vm-light'; d.body.appendChild(light);
    var lx = innerWidth / 2, ly = innerHeight / 2, tx = lx, ty = ly;
    addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; light.classList.add('on'); }, { passive: true });
    (function f() { lx += (tx - lx) * .12; ly += (ty - ly) * .12; light.style.transform = 'translate3d(' + lx + 'px,' + ly + 'px,0)'; requestAnimationFrame(f); })();
    d.querySelectorAll('.spot').forEach(function (c) {
      c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    });
    d.querySelectorAll('.btn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .18) + 'px,' + ((e.clientY - r.top - r.height / 2) * .3) + 'px)'; });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }
})();
