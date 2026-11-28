/* Morgana Odonto — scroll motion.
   Entrance reveals, parallax, a reading-progress line and the brand symbol that leaves the hero photo,
   docks at each section on the way down and lands in the footer logo.
   Plain script: the page calls MorganaMotion.init() after its first render. Nothing runs under
   prefers-reduced-motion, and the page stays complete without this file. */
(function () {
  'use strict';

  // Symbol inside the footer's horizontal logo (fractions of the image) and simbolo.png proportions, measured from the PNGs.
  var LOGO_SYMBOL = { cx: 0.0902, cy: 0.4973, h: 0.9945 };
  var SYMBOL = { ratio: 239 / 251, h: 0.9958 };
  var RING = 8;          // padding around the symbol, as on .hero__mark
  var DOCK_AT = 0.42;    // a stop is reached when it sits at 42% of the viewport height
  var TRAIL_MS = 1100;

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
  // Layout box in document coordinates; ignores transforms, so reveals and parallax never shift the stops.
  function box(node) {
    var x = 0, y = 0, n = node;
    while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x: x, y: y, w: node.offsetWidth, h: node.offsetHeight };
  }
  function siblingIndex(el) { var i = 0; while ((el = el.previousElementSibling)) i++; return i; }
  function rowIndex(el) { var top = el.offsetTop, i = 0; while ((el = el.previousElementSibling) && el.offsetTop === top) i++; return i; }
  function lastInFirstRow(sel) {
    var grid = document.querySelector(sel), el = grid && grid.firstElementChild;
    if (!el) return null;
    var top = el.offsetTop;
    while (el.nextElementSibling && el.nextElementSibling.offsetTop === top) el = el.nextElementSibling;
    return el;
  }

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

    var trav = null, travImg = null, canvas = null, ctx = null, trailColor = '#747850';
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
      trailColor = getComputedStyle(root).getPropertyValue('--color-accent-mark').trim() || trailColor;
    }

    var vw = 0, vh = 0, maxScroll = 1, dpr = 1, base = 92, W = 0, H = 0;
    var heroBox = null, aboutBox = null, panelBox = null, heroRoom = 0, stops = [];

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

      var dock = vw < 600 ? 0.62 : 0.72;
      var inset = W * dock * 0.26;
      var mb = box(heroMark);
      // Start: exactly where the symbol sits on the hero photo (its bottom edge is fixed even before the image loads).
      var list = [{ x: mb.x + mb.w / 2, y: mb.y + mb.h - H / 2, s: 0, sc: 1, ring: 0 }];
      // Stops on the way: the top-right corner of the about photo, the services row, results, reviews panel and map.
      [aboutMedia, lastInFirstRow('.services__grid'), lastInFirstRow('.results__grid'), panel, document.querySelector('.map')]
        .forEach(function (node) {
          if (!node || !node.offsetWidth) return;
          var b = box(node), y = b.y + inset;
          list.push({ x: b.x + b.w - inset, y: y, s: y - DOCK_AT * vh, sc: dock, ring: 1 });
        });
      // Last stop: the symbol inside the footer logo, at the same size, where the traveler fades into it.
      var logo = document.querySelector('.footer__logo'), end = null;
      if (logo && logo.offsetHeight) {
        var lb = box(logo), ly = lb.y + lb.h * LOGO_SYMBOL.cy;
        end = {
          x: lb.x + lb.w * LOGO_SYMBOL.cx, y: ly, s: clamp(ly - 0.62 * vh, 0, maxScroll),
          sc: (lb.h * LOGO_SYMBOL.h) / (base * SYMBOL.ratio * SYMBOL.h), ring: 1, merge: true
        };
      }

      var gap = 0.3 * vh;
      stops = [list[0]];
      for (var i = 1; i < list.length; i++) {
        var p = list[i];
        p.s = clamp(p.s, 0, maxScroll);
        if (p.s - stops[stops.length - 1].s >= gap && (!end || end.s - p.s >= gap)) stops.push(p);
      }
      if (end) {
        while (stops.length > 1 && end.s - stops[stops.length - 1].s < gap * 0.5) stops.pop();
        if (end.s - stops[stops.length - 1].s >= gap * 0.5) stops.push(end);
      }
      // Dwell: the symbol stays docked (scrolling with its corner) for a short stretch around each stop.
      stops.forEach(function (p, j) {
        var d = (j === 0 ? 0.12 : 0.1) * vh;
        if (stops[j - 1]) d = Math.min(d, (p.s - stops[j - 1].s) * 0.22);
        if (stops[j + 1]) d = Math.min(d, (stops[j + 1].s - p.s) * 0.22);
        p.d = d;
      });
    }

    function rest(p) {
      return { x: p.x, y: p.y, sc: p.sc, ring: p.ring, lift: 0, merge: p.merge ? 1 : 0, op: p.merge ? 0 : 1, dir: 0 };
    }
    // Between stops, y follows the scroll linearly (so the symbol never leaves the screen) while x eases and arcs.
    function fly(a, b, t, i) {
      var e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      var arc = Math.sin(Math.PI * t);
      var swing = b.merge ? 0 : (i % 2 ? -1 : 1) * Math.min(80, vw * 0.06) * arc;
      return {
        x: a.x + (b.x - a.x) * e + swing,
        y: a.y + (b.y - a.y) * t,
        sc: (a.sc + (b.sc - a.sc) * t) * (1 - 0.14 * arc),
        ring: a.ring + (b.ring - a.ring) * Math.min(1, t * 4),
        lift: arc,
        merge: b.merge ? smooth(0.45, 1, t) : 0,
        op: b.merge ? 1 - smooth(0.8, 1, t) : 1,
        dir: b.x >= a.x ? 1 : -1
      };
    }
    function stateAt(s) {
      var n = stops.length;
      if (n < 2 || s <= stops[0].s + stops[0].d) return rest(stops[0]);
      for (var i = 0; i < n - 1; i++) {
        var a = stops[i], b = stops[i + 1], from = a.s + a.d, to = b.s - b.d;
        if (s < to) return fly(a, b, clamp((s - from) / Math.max(1, to - from), 0, 1), i);
        if (s <= b.s + b.d) return rest(b);
      }
      return rest(stops[n - 1]);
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
      if (panelBox) panel.style.scale = (0.92 + 0.08 * clamp((vh - (panelBox.y - s)) / (vh * 0.55), 0, 1)).toFixed(4);
    }

    var cur = null, rot = 0, lastT = 0, dots = [], lastDot = null, queued = false, t0 = performance.now();

    function drawTrail(now, s) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!dots.length) return;
      dots = dots.filter(function (d) { return now - d.t < TRAIL_MS; });
      ctx.fillStyle = trailColor;
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i], age = (now - d.t) / TRAIL_MS;
        ctx.globalAlpha = 0.5 * (1 - age);
        ctx.beginPath();
        ctx.arc(d.x * dpr, (d.y - s) * dpr, (2.4 - 1.2 * age) * dpr, 0, 6.2832);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function frame(now) {
      queued = false;
      var s = window.pageYOffset || root.scrollTop || 0;
      bar.style.transform = 'scaleX(' + clamp(s / maxScroll, 0, 1).toFixed(4) + ')';
      effects(s);
      if (!trav) return;

      var dt = lastT ? Math.min(64, now - lastT) : 16;
      lastT = now;
      var tg = stateAt(s);
      var half = W * tg.sc / 2 + 6;
      tg.x = clamp(tg.x, half, Math.max(half, vw - half));
      if (!cur) cur = { x: tg.x, y: tg.y, sc: tg.sc, ring: tg.ring, lift: tg.lift, merge: tg.merge, op: tg.op };
      var k = 1 - Math.exp(-dt / 90);
      for (var key in cur) cur[key] += (tg[key] - cur[key]) * k;
      rot += (clamp((tg.x - cur.x) * 0.12 + tg.dir * tg.lift * 5, -16, 16) - rot) * k;
      var intro = smooth(650, 1350, now - t0);

      trav.style.transform = 'translate3d(' + (cur.x - W / 2).toFixed(1) + 'px,' + (cur.y - s - H / 2).toFixed(1) + 'px,0) rotate(' +
        rot.toFixed(2) + 'deg) scale(' + (cur.sc * (0.55 + 0.45 * intro)).toFixed(4) + ')';
      trav.style.opacity = (cur.op * intro).toFixed(3);
      trav.style.setProperty('--ring', cur.ring.toFixed(3));
      trav.style.setProperty('--lift', cur.lift.toFixed(3));
      trav.style.setProperty('--merge', cur.merge.toFixed(3));

      if (cur.lift > 0.08 && cur.op > 0.3 && (!lastDot || Math.abs(cur.x - lastDot.x) + Math.abs(cur.y - lastDot.y) > 18)) {
        lastDot = { x: cur.x, y: cur.y, t: now };
        dots.push(lastDot);
      }
      drawTrail(now, s);

      var moving = Math.abs(tg.x - cur.x) + Math.abs(tg.y - cur.y) > 0.3 ||
        Math.abs(tg.sc - cur.sc) + Math.abs(tg.op - cur.op) + Math.abs(tg.lift - cur.lift) > 0.004 || Math.abs(rot) > 0.05;
      if (moving || dots.length || intro < 1) request();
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
    if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(document.body);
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
