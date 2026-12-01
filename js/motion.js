/* Morgana Odonto — scroll motion.
   Entrance reveals, parallax, a reading-progress line and the brand symbol: it leaves the hero photo,
   glides down one continuous curve, docks beside each section's eyebrow and lands in the footer logo.
   Plain script: the page calls MorganaMotion.init() after its first render. Nothing runs under
   prefers-reduced-motion, and the page stays complete without this file. */
(function () {
  'use strict';

  // Symbol inside the footer's horizontal logo (fractions of the image) and simbolo.png proportions, measured from the PNGs.
  var LOGO_SYMBOL = { cx: 0.0902, cy: 0.4973, h: 0.9945 };
  var SYMBOL = { ratio: 239 / 251 };
  var RING = 8;            // padding around the symbol, as on .hero__mark
  var DOCK = 30;           // docked symbol width; matches the eyebrow slot in motion.css
  var DOCK_AT = 0.36;      // a dock is reached when it sits at 36% of the viewport height
  var DOCK_SECTIONS = ['#sobre', '#tratamentos', '#resultados', '#depoimentos', '#contato'];

  // [selector, reveal, stagger step: number | 'i' = sibling index | 'row' = column within its row, optional offset]
  var REVEALS = [
    ['.section-heading__eyebrow', 'up', 0],
    ['.section-heading__title', 'focus', 1],
    ['.section-heading__description', 'up', 2],
    ['.section-heading__actions', 'up', 3],
    ['.hero__actions', 'up', 4],
    ['.hero__visual', 'zoom', 1],
    ['.hero__status', 'up', 4],
    ['.hero__review', 'up', 6],
    ['.hero__facts > li', 'up', 'i', 5],
    ['.booking > *', 'up', 5],
    ['.about__media', 'zoom', 0],
    ['.check-list__item', 'left', 'i'],
    ['.about__copy > :last-child', 'up', 4],
    ['.service-strip', 'fade', 0],
    ['.services__grid > *', 'up', 'row'],
    ['.results__grid > *', 'zoom', 'row'],
    ['.reviews__grid > *', 'up', 'row'],
    ['.contact__list > li', 'left', 'i'],
    ['.contact__actions', 'up', 4],
    ['.hours', 'right', 1],
    ['.hours__row', 'up', 'i'],
    ['.map', 'up', 0],
    ['.footer__grid > *', 'up', 'i'],
    ['.footer__bottom', 'up', 3]
  ];

  var started = false;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function smooth(a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  // Layout box in document coordinates; ignores transforms, so reveals and parallax never shift the route.
  function box(node) {
    var x = 0, y = 0, n = node;
    while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x: x, y: y, w: node.offsetWidth, h: node.offsetHeight };
  }
  function siblingIndex(el) { var i = 0; while ((el = el.previousElementSibling)) i++; return i; }
  function rowIndex(el) { var top = el.offsetTop, i = 0; while ((el = el.previousElementSibling) && el.offsetTop === top) i++; return i; }

  function setupReveals() {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        io.unobserve(el);
        el.classList.add('is-in');
        // Once it has arrived, hand the element back to its component styles (hover transforms, transitions).
        setTimeout(function () {
          el.removeAttribute('data-reveal');
          el.classList.remove('is-in');
          el.style.removeProperty('--rd');
        }, (parseFloat(el.style.getPropertyValue('--rd')) || 0) + 1150);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    REVEALS.forEach(function (r) {
      Array.prototype.forEach.call(document.querySelectorAll(r[0]), function (el) {
        if (el.hasAttribute('data-reveal') || el.closest('.modal-backdrop')) return;
        var step = (r[2] === 'i' ? siblingIndex(el) : r[2] === 'row' ? rowIndex(el) : r[2]) + (r[3] || 0);
        el.setAttribute('data-reveal', r[1]);
        el.style.setProperty('--rd', Math.min(step, 8) * 90 + 'ms');
        io.observe(el);
      });
    });
  }

  function setupScroll() {
    var root = document.documentElement;
    var bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    var hero = document.querySelector('.hero');
    var heroCopy = document.querySelector('.hero__copy');
    var heroImg = document.querySelector('.hero__frame > img');
    var aboutMedia = document.querySelector('.about__media');
    var aboutImg = document.querySelector('.about__frame > img');
    var panel = document.querySelector('.reviews__panel');
    var heroMark = document.querySelector('.hero__mark');
    var markImg = heroMark && heroMark.querySelector('img');

    var trav = null, travImg = null, canvas = null, ctx = null, trailRGB = '116,120,80', docks = [];
    if (markImg) {
      canvas = document.createElement('canvas');
      canvas.className = 'mark-trail';
      canvas.setAttribute('aria-hidden', 'true');
      ctx = canvas.getContext('2d');
      trav = document.createElement('div');
      trav.className = 'mark-traveler';
      trav.setAttribute('aria-hidden', 'true');
      travImg = document.createElement('img');
      travImg.src = markImg.getAttribute('src');
      travImg.alt = '';
      trav.appendChild(travImg);
      document.body.appendChild(canvas);
      document.body.appendChild(trav);
      root.classList.add('has-traveler');
      DOCK_SECTIONS.forEach(function (sel) {
        var e = document.querySelector(sel + ' .section-heading__eyebrow');
        if (e) { e.setAttribute('data-dock', ''); docks.push(e); }
      });
    }

    var vw = 0, vh = 0, maxScroll = 1, dpr = 1, base = 92, W = 0, H = 0;
    var heroBox = null, aboutBox = null, panelBox = null, heroRoom = 0;
    var stops = [], pts = [];   // pts: route polyline in document px, y strictly increasing

    function measure() {
      vw = root.clientWidth;
      vh = window.innerHeight;
      maxScroll = Math.max(1, root.scrollHeight - vh);
      heroBox = hero ? box(hero) : null;
      aboutBox = aboutMedia ? box(aboutMedia) : null;
      panelBox = panel ? box(panel) : null;
      heroRoom = heroImg ? heroImg.parentNode.offsetHeight * 0.05 : 0;
      if (!trav) return;

      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      base = markImg.offsetWidth || 92;
      travImg.style.width = base + 'px';
      W = base + 2 * RING;
      H = base * SYMBOL.ratio + 2 * RING;

      var mb = box(heroMark);
      var list = [{ x: mb.x + mb.w / 2, y: mb.y + mb.h - H / 2, s: 0, sc: 1, el: null }];
      docks.forEach(function (e) {
        if (!e.offsetWidth) return;
        var b = box(e), y = b.y + b.h / 2;
        list.push({ x: b.x + DOCK / 2, y: y, s: clamp(y - DOCK_AT * vh, 0, maxScroll), sc: DOCK / base, el: e });
      });
      var logo = document.querySelector('.footer__logo');
      if (logo && logo.offsetHeight) {
        var lb = box(logo), ly = lb.y + lb.h * LOGO_SYMBOL.cy;
        list.push({ x: lb.x + lb.w * LOGO_SYMBOL.cx, y: ly, s: clamp(ly - 0.6 * vh, 0, maxScroll), sc: (lb.h * LOGO_SYMBOL.h) / (base * SYMBOL.ratio), el: null, merge: true });
      }
      // Keep stops that leave enough scroll between them; the footer landing always wins.
      var gap = 0.28 * vh;
      stops = [list[0]];
      for (var i = 1; i < list.length; i++) {
        var p = list[i], prev = stops[stops.length - 1];
        if (p.merge) { while (stops.length > 1 && p.s - stops[stops.length - 1].s < gap * 0.6) stops.pop(); stops.push(p); }
        else if (p.s - prev.s >= gap && p.y > prev.y + 40) stops.push(p);
      }
      stops.forEach(function (p, j) {
        var d = (j === 0 ? 0.1 : 0.07) * vh;
        if (stops[j - 1]) d = Math.min(d, (p.s - stops[j - 1].s) * 0.2);
        if (stops[j + 1]) d = Math.min(d, (stops[j + 1].s - p.s) * 0.2);
        p.d = d;
      });
      // The route: one S-curve per leg (vertical tangents at every dock), sampled every ~5px.
      pts = [];
      for (var k = 0; k < stops.length - 1; k++) {
        var A = stops[k], B = stops[k + 1], dy = B.y - A.y;
        var n = Math.max(24, Math.ceil(dy / 5));
        for (var m = k ? 1 : 0; m <= n; m++) {
          var t = m / n, u = 1 - t;
          var c1 = 3 * u * u * t, c2 = 3 * u * t * t, c3 = t * t * t;
          pts.push({
            x: u * u * u * A.x + c1 * A.x + c2 * B.x + c3 * B.x,
            y: u * u * u * A.y + c1 * (A.y + dy * 0.5) + c2 * (B.y - dy * 0.5) + c3 * B.y
          });
        }
      }
      if (cur !== null) cur = clamp(cur, stops[0].y, stops[stops.length - 1].y);
    }

    // Scroll → the route's y. Docked stretches follow the page; legs map scroll linearly, so the
    // symbol keeps a steady height on screen while the curve carries it across.
    function targetY(s) {
      var n = stops.length;
      if (n < 2 || s <= stops[0].s + stops[0].d) return stops[0].y;
      for (var i = 0; i < n - 1; i++) {
        var a = stops[i], b = stops[i + 1], from = a.s + a.d, to = b.s - b.d;
        if (s < to) return a.y + (b.y - a.y) * clamp((s - from) / Math.max(1, to - from), 0, 1);
        if (s <= b.s + b.d) return b.y;
      }
      return stops[n - 1].y;
    }
    function indexAtY(y) {
      var lo = 0, hi = pts.length - 1;
      while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (pts[mid].y <= y) lo = mid; else hi = mid; }
      return lo;
    }
    function pointAtY(y) {
      var i = indexAtY(y), a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)];
      var f = b.y > a.y ? clamp((y - a.y) / (b.y - a.y), 0, 1) : 0;
      return { x: a.x + (b.x - a.x) * f, y: y, i: i, tx: b.x - a.x, ty: Math.max(0.001, b.y - a.y) };
    }
    function legAtY(y) {
      for (var i = 0; i < stops.length - 1; i++) if (y <= stops[i + 1].y) return i;
      return stops.length - 2;
    }

    function effects(s) {
      if (heroCopy && heroBox && s < heroBox.y + heroBox.h) {
        heroCopy.style.translate = '0 ' + (s * 0.14).toFixed(1) + 'px';
        heroCopy.style.opacity = (1 - 0.85 * clamp(s / (heroBox.h * 0.9), 0, 1)).toFixed(3);
      }
      if (heroImg) heroImg.style.translate = '0 ' + clamp(s * 0.06, 0, heroRoom).toFixed(1) + 'px';
      if (aboutBox) {
        var c = clamp((aboutBox.y + aboutBox.h / 2 - s - vh / 2) / vh, -1, 1);
        aboutMedia.style.setProperty('--block-shift', (c * -36).toFixed(1) + 'px');
        if (aboutImg) {
          aboutImg.style.translate = '0 ' + (c * 22).toFixed(1) + 'px';
          aboutImg.style.scale = (1.06 + 0.06 * Math.abs(c)).toFixed(4);
        }
      }
      if (panelBox) panel.style.scale = (0.94 + 0.06 * clamp((vh - (panelBox.y - s)) / (vh * 0.55), 0, 1)).toFixed(4);
    }

    // Thread behind the symbol (solid, tapering) and a dotted route ahead to the next dock.
    function drawRoute(p, s, vis, nextY) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (vis < 0.02 || pts.length < 2) return;
      var tail = 0.5 * vh, top = p.y - tail;
      ctx.lineCap = 'round';
      var prev = { x: p.x, y: p.y };
      for (var i = p.i; i >= 0 && pts[i].y > top; i--) {
        var q = pts[i], k = (p.y - q.y) / tail;
        ctx.strokeStyle = 'rgba(' + trailRGB + ',' + (0.7 * vis * (1 - k)).toFixed(3) + ')';
        ctx.lineWidth = (2.6 - 1.8 * k) * dpr;
        ctx.beginPath();
        ctx.moveTo(prev.x * dpr, (prev.y - s) * dpr);
        ctx.lineTo(q.x * dpr, (q.y - s) * dpr);
        ctx.stroke();
        prev = q;
      }
      ctx.fillStyle = 'rgba(' + trailRGB + ',' + (0.32 * vis).toFixed(3) + ')';
      var last = p.y;
      for (var j = p.i + 1; j < pts.length && pts[j].y < nextY - 10; j++) {
        if (pts[j].y - last < 13) continue;
        last = pts[j].y;
        if (last - s > vh + 20) break;
        ctx.beginPath();
        ctx.arc(pts[j].x * dpr, (pts[j].y - s) * dpr, 1.6 * dpr, 0, 6.2832);
        ctx.fill();
      }
    }

    var cur = null, rot = 0, lastT = 0, queued = false, t0 = performance.now(), docked = null;

    function frame(now) {
      queued = false;
      var s = window.pageYOffset || root.scrollTop || 0;
      bar.style.transform = 'scaleX(' + clamp(s / maxScroll, 0, 1).toFixed(4) + ')';
      effects(s);
      if (!trav || stops.length < 2) return;

      var dt = lastT ? Math.min(64, now - lastT) : 16;
      lastT = now;
      var ty = targetY(s);
      if (cur === null) cur = ty;
      if (Math.abs(ty - cur) > vh) cur = ty - Math.sign(ty - cur) * vh;   // after a menu jump, catch up from one screen away
      cur += (ty - cur) * (1 - Math.exp(-dt / 140));

      var p = pointAtY(cur), leg = legAtY(cur), A = stops[leg], B = stops[leg + 1];
      var t = clamp((cur - A.y) / Math.max(1, B.y - A.y), 0, 1);
      var arc = Math.sin(Math.PI * t);
      var sc = (A.sc + (B.sc - A.sc) * smooth(0, 1, t)) * (1 + (B.merge ? 0.12 : 0.3) * arc);
      var ring = leg === 0 ? 1 - smooth(0, 0.18, t) : 0;
      var op = B.merge ? 1 - smooth(0.82, 1, t) : 1;
      var merge = B.merge ? smooth(0.5, 1, t) : 0;
      var lean = clamp(Math.atan2(p.tx, p.ty) * 57.3 * -0.3, -16, 16) * arc;
      rot += (lean - rot) * (1 - Math.exp(-dt / 120));
      var intro = smooth(650, 1350, now - t0);

      var half = W * sc / 2;
      var x = clamp(p.x, half + 4, Math.max(half + 4, vw - half - 4));
      trav.style.transform = 'translate3d(' + (x - W / 2).toFixed(2) + 'px,' + (cur - s - H / 2).toFixed(2) + 'px,0) rotate(' +
        rot.toFixed(2) + 'deg) scale(' + (sc * (0.6 + 0.4 * intro)).toFixed(4) + ')';
      trav.style.opacity = (op * intro).toFixed(3);
      trav.style.setProperty('--ring', ring.toFixed(3));
      trav.style.setProperty('--lift', arc.toFixed(3));
      trav.style.setProperty('--merge', merge.toFixed(3));

      var atDock = Math.abs(ty - cur) < 2 && (t < 0.001 || t > 0.999) ? (t > 0.5 ? B : A).el : null;
      if (atDock !== docked) {
        if (docked) docked.classList.remove('is-docked');
        if (atDock) atDock.classList.add('is-docked');
        docked = atDock;
      }

      drawRoute(p, s, Math.pow(arc, 0.6) * intro * (1 - merge), B.y);

      if (Math.abs(ty - cur) > 0.2 || Math.abs(lean - rot) > 0.05 || intro < 1) request();
    }
    function request() {
      if (!queued) { queued = true; requestAnimationFrame(frame); }
    }

    function remeasure() { measure(); request(); }
    measure();
    request();
    window.addEventListener('scroll', request, { passive: true });
    var timer;
    window.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(remeasure, 120); });
    window.addEventListener('load', remeasure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
    if ('ResizeObserver' in window) new ResizeObserver(function () { clearTimeout(timer); timer = setTimeout(remeasure, 80); }).observe(document.body);
  }

  function init() {
    if (started) return;
    started = true;
    if (!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window) || !window.requestAnimationFrame) return;
    document.documentElement.classList.add('motion-on');
    setupReveals();
    setupScroll();
  }

  window.MorganaMotion = { init: init };
})();
