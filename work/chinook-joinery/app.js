/* Chinook Joinery: concept site by One Studio.
   Everything here runs locally. No network requests, no storage. */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var SVGNS = 'http://www.w3.org/2000/svg';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Footer year ---------- */
  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Header + mobile nav ---------- */
  var header = $('.site-header');
  var toggle = $('.nav-toggle');
  var nav = $('#site-nav');

  function setNav(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setNav(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setNav(false);
        toggle.focus();
      }
    });
    window.matchMedia('(min-width: 861px)').addEventListener('change', function (mq) {
      if (mq.matches) setNav(false);
    });
  }

  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Gentle scroll reveal ---------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var targets = $$('.section-head, .product, .step, .wood, .care, .visit-map, .visit-details');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var t = entry.target;
          t.classList.add('is-visible');
          io.unobserve(t);
          // Hand transitions back to the element's own styles (e.g. card hover)
          setTimeout(function () {
            t.classList.remove('reveal', 'is-visible');
            t.style.transitionDelay = '';
          }, 1100);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function (el, i) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) return; // already on screen: leave as is
      el.classList.add('reveal');
      el.style.transitionDelay = ((i % 3) * 70) + 'ms';
      io.observe(el);
    });
  }

  /* ======================================================================
     Dining table configurator
     ====================================================================== */
  var form = $('#config-form');
  if (!form) return;

  var WOODS = {
    oak:    { name: 'White oak',    rate: 16, chair: 620, w: '#c9a272', wd: '#9b7445', wl: '#e0c497', extraWeeks: 0 },
    walnut: { name: 'Black walnut', rate: 24, chair: 760, w: '#6f4c35', wd: '#4a3222', wl: '#8a6448', extraWeeks: 1 },
    maple:  { name: 'Hard maple',   rate: 14, chair: 580, w: '#e0c79a', wd: '#b99d6e', wl: '#f0dfbc', extraWeeks: 0 },
    cherry: { name: 'Cherry',       rate: 20, chair: 700, w: '#a8613f', wd: '#7e4429', wl: '#c27b56', extraWeeks: 1 }
  };
  var BASES = {
    trestle: { name: 'trestle', price: 650 },
    legs:    { name: 'tapered-leg', price: 480 }
  };
  var SEAT_MIN = { 4: 150, 6: 180, 8: 200, 10: 250 };
  var SEAT_LAYOUT = { 4: [2, 0], 6: [3, 0], 8: [3, 1], 10: [4, 1] }; // [per long side, per end]
  var FINISH = 420;
  var PX_PER_CM = 1.6;

  var lengthInput = $('#length');
  var lengthOut = $('#length-out');
  var depthOut = $('#depth-out');
  var seatNote = $('#seat-note');
  var chairsBox = $('#chairs');
  var stage = $('.configurator');
  var liveRegion = $('#estimate-live');

  var money = new Intl.NumberFormat('en-CA', { maximumFractionDigits: 0 });
  function cad(n) { return 'CA$ ' + money.format(n); }
  function round10(n) { return Math.round(n / 10) * 10; }

  function checkedValue(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : null;
  }
  function setRadio(name, value) {
    var el = form.querySelector('input[name="' + name + '"][value="' + value + '"]');
    if (el) el.checked = true;
  }
  function maxSeatsFor(len) {
    var best = 4;
    Object.keys(SEAT_MIN).forEach(function (s) { if (SEAT_MIN[s] <= len) best = Math.max(best, Number(s)); });
    return best;
  }

  function state() {
    var len = Number(lengthInput.value);
    return {
      wood: checkedValue('wood'),
      length: len,
      depth: len >= 220 ? 100 : 95,
      seats: Number(checkedValue('seats')),
      base: checkedValue('base'),
      chairs: chairsBox.checked
    };
  }

  function price(s) {
    var wood = WOODS[s.wood];
    var top = round10(s.length * wood.rate * (s.depth / 95));
    var base = round10(BASES[s.base].price * (s.length > 240 ? 1.2 : 1));
    var chairs = s.chairs ? wood.chair * s.seats : 0;
    var weeks = 8 + wood.extraWeeks + (s.length > 240 ? 1 : 0) + (s.chairs ? 1 : 0);
    return { top: top, base: base, finish: FINISH, chairs: chairs, total: top + base + FINISH + chairs, weeks: weeks };
  }

  function describe(s) {
    return WOODS[s.wood].name + ' ' + BASES[s.base].name + ' table, ' +
      s.length + ' × ' + s.depth + ' cm, seats ' + s.seats +
      (s.chairs ? ', with ' + s.seats + ' Elbow Chairs' : '');
  }

  /* ---- SVG helpers ---- */
  function el(tag, attrs, parent) {
    var node = document.createElementNS(SVGNS, tag);
    Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(node);
    return node;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function setRect(node, x, y, w, h) {
    node.setAttribute('x', x); node.setAttribute('y', y);
    node.setAttribute('width', w); node.setAttribute('height', h);
  }

  function drawElevation(s) {
    var w = s.length * PX_PER_CM;
    var x0 = 300 - w / 2;
    var x1 = 300 + w / 2;
    var topY = 88, topH = 16, floor = 236, legTop = topY + topH;

    setRect($('#elev-top'), x0, topY, w, topH);
    setRect($('#elev-edge'), x0, topY, w, 4);
    $('#elev-shadow').setAttribute('rx', w / 2 + 10);

    var grain = $('#elev-grain');
    clear(grain);
    [[0.06, 0.32, 95], [0.4, 0.78, 97], [0.2, 0.5, 99], [0.62, 0.94, 93]].forEach(function (g) {
      el('path', { d: 'M' + (x0 + w * g[0]) + ' ' + g[2] + 'H' + (x0 + w * g[1]) }, grain);
    });

    var base = $('#elev-base');
    clear(base);
    if (s.base === 'trestle') {
      var inset = w * 0.14;
      var postW = 16;
      var pl = x0 + inset, pr = x1 - inset - postW;
      el('rect', { x: pl - 18, y: legTop, width: postW + 36, height: 10, class: 'cfg-w' }, base);
      el('rect', { x: pr - 18, y: legTop, width: postW + 36, height: 10, class: 'cfg-w' }, base);
      el('rect', { x: pl, y: legTop + 10, width: postW, height: floor - legTop - 22, class: 'cfg-wd' }, base);
      el('rect', { x: pr, y: legTop + 10, width: postW, height: floor - legTop - 22, class: 'cfg-wd' }, base);
      el('rect', { x: pl + postW, y: 164, width: pr - pl - postW, height: 10, class: 'cfg-w' }, base);
      el('rect', { x: pl + postW - 6, y: 166, width: 6, height: 6, class: 'cfg-wl' }, base);
      el('rect', { x: pr, y: 166, width: 6, height: 6, class: 'cfg-wl' }, base);
      el('rect', { x: pl - 30, y: floor - 12, width: postW + 60, height: 12, rx: 3, class: 'cfg-w' }, base);
      el('rect', { x: pr - 30, y: floor - 12, width: postW + 60, height: 12, rx: 3, class: 'cfg-w' }, base);
    } else {
      el('rect', { x: x0 + 14, y: legTop, width: w - 28, height: 18, class: 'cfg-wd' }, base);
      var legL = x0 + 16, legR = x1 - 16;
      el('polygon', { points: [legL, legTop, legL + 20, legTop, legL + 15, floor, legL + 7, floor].join(' '), class: 'cfg-w' }, base);
      el('polygon', { points: [legR, legTop, legR - 20, legTop, legR - 15, floor, legR - 7, floor].join(' '), class: 'cfg-w' }, base);
      if (s.length > 240) {
        // centre support leg, seen behind the apron
        el('polygon', { points: [298 - 8, legTop + 18, 302 + 8, legTop + 18, 302 + 4, floor, 298 - 4, floor].join(' '), class: 'cfg-wd' }, base);
      }
    }

    // dimension line
    var dimY = 60;
    $('#dim-line').setAttribute('x1', x0); $('#dim-line').setAttribute('x2', x1);
    ['#dim-l', '#dim-r'].forEach(function (id, i) {
      var n = $(id); var x = i ? x1 : x0;
      n.setAttribute('x1', x); n.setAttribute('x2', x);
      n.setAttribute('y1', dimY - 8); n.setAttribute('y2', dimY + 8);
    });
    $('#dim-text').textContent = s.length + ' cm';
  }

  function chair(parent, cx, cy, rot) {
    var g = el('g', { transform: 'translate(' + cx + ' ' + cy + ') rotate(' + rot + ')' }, parent);
    el('rect', { x: -19, y: -16, width: 38, height: 32, rx: 7, class: 'plan-chair' }, g);
    el('rect', { x: -21, y: -22, width: 42, height: 7, rx: 3.5, class: 'plan-chair-back' }, g);
  }

  function drawPlan(s) {
    var w = s.length * PX_PER_CM;
    var h = s.depth * 0.95;
    var x0 = 300 - w / 2;
    var cy = 95;
    var topY = cy - h / 2;
    setRect($('#plan-top'), x0, topY, w, h);

    var g = $('#plan-chairs');
    clear(g);
    var layout = SEAT_LAYOUT[s.seats];
    var side = layout[0];
    var usable = w - (layout[1] ? 40 : 20);
    var start = x0 + (w - usable) / 2;
    for (var i = 0; i < side; i++) {
      var x = start + usable * (i + 0.5) / side;
      chair(g, x, topY - 6, 0);          // far side, backs away from table
      chair(g, x, topY + h + 6, 180);    // near side
    }
    if (layout[1]) {
      chair(g, x0 - 6, cy, -90);
      chair(g, x0 + w + 6, cy, 90);
    }
  }

  /* ---- Render ---- */
  var announceTimer;
  function render(opts) {
    var s = state();
    var p = price(s);
    var wood = WOODS[s.wood];

    stage.style.setProperty('--cw', wood.w);
    stage.style.setProperty('--cwd', wood.wd);
    stage.style.setProperty('--cwl', wood.wl);

    lengthOut.textContent = s.length + ' cm';
    lengthInput.setAttribute('aria-valuetext', s.length + ' centimetres');
    lengthInput.style.setProperty('--fill', ((s.length - 150) / 150 * 100) + '%');
    depthOut.textContent = s.depth + ' cm';

    $$('.swatch').forEach(function (sw) {
      sw.classList.toggle('is-checked', sw.querySelector('input').checked);
    });

    drawElevation(s);
    drawPlan(s);

    $('#summary-text').textContent = describe(s);
    $('#b-top').textContent = cad(p.top);
    $('#b-base').textContent = cad(p.base);
    $('#b-finish').textContent = cad(p.finish);
    $('#b-chairs-row').hidden = !s.chairs;
    $('#b-chairs-label').textContent = s.seats + ' Elbow Chairs in ' + wood.name.toLowerCase();
    $('#b-chairs').textContent = cad(p.chairs);
    $('#total').textContent = cad(p.total);
    $('#lead').textContent = p.weeks + '–' + (p.weeks + 2) + ' weeks';

    if (!(opts && opts.silent)) {
      clearTimeout(announceTimer);
      announceTimer = setTimeout(function () {
        liveRegion.textContent = 'Estimate updated: ' + cad(p.total) + ' for a ' + describe(s) + '.';
      }, 700);
    }
  }

  function defaultSeatNote() {
    var s = state();
    var max = maxSeatsFor(s.length);
    seatNote.textContent = max > s.seats
      ? 'This length could seat up to ' + max + '.'
      : 'Seats ' + s.seats + ' comfortably at this length.';
  }

  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'seats') {
      var need = SEAT_MIN[t.value];
      if (Number(lengthInput.value) < need) {
        lengthInput.value = need;
        seatNote.textContent = 'We lengthened the table to ' + need + ' cm so ' + t.value + ' people can sit comfortably.';
        render();
        return;
      }
      defaultSeatNote();
    }
    render();
  });

  lengthInput.addEventListener('input', function () {
    var len = Number(lengthInput.value);
    var seats = Number(checkedValue('seats'));
    if (SEAT_MIN[seats] > len) {
      var fit = maxSeatsFor(len);
      setRadio('seats', fit);
      seatNote.textContent = 'At ' + len + ' cm the table seats ' + fit + ' comfortably.';
    } else {
      defaultSeatNote();
    }
    render();
  });

  form.addEventListener('submit', function (e) { e.preventDefault(); });

  defaultSeatNote();
  render({ silent: true });

  /* ======================================================================
     Simulated quote request: validates locally, sends nothing.
     ====================================================================== */
  var openBtn = $('#open-quote');
  var panel = $('#quote-panel');
  var quoteForm = $('#quote-form');
  var confirmBox = $('#confirm');

  function scrollTo(node) {
    node.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  function openQuote() {
    panel.hidden = false;
    quoteForm.hidden = false;
    confirmBox.hidden = true;
    openBtn.setAttribute('aria-expanded', 'true');
    scrollTo(panel);
    $('#quote-title').focus({ preventScroll: true });
  }
  function closeQuote(focusTarget) {
    panel.hidden = true;
    openBtn.setAttribute('aria-expanded', 'false');
    (focusTarget || openBtn).focus();
  }

  openBtn.addEventListener('click', openQuote);
  $('#cancel-quote').addEventListener('click', function () { closeQuote(); });
  $('#restart').addEventListener('click', function () {
    closeQuote(form.querySelector('input[name="wood"]:checked'));
    scrollTo($('#build'));
  });

  var POSTAL = /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z] ?\d[ABCEGHJ-NPRSTV-Z]\d$/i;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setError(input, msg) {
    var err = $('#' + input.id + '-err');
    if (msg) {
      input.setAttribute('aria-invalid', 'true');
      err.textContent = msg;
    } else {
      input.removeAttribute('aria-invalid');
      err.textContent = '';
    }
    return !msg;
  }

  var RULES = {
    'q-name': function (v) { return v ? '' : 'Please tell us your name.'; },
    'q-email': function (v) {
      if (!v) return 'Please add an email address.';
      return EMAIL.test(v) ? '' : 'That email doesn’t look quite right. Try name@example.com.';
    },
    'q-postal': function (v) {
      return !v || POSTAL.test(v) ? '' : 'Please use a Canadian postal code, like T2G 1M8.';
    }
  };

  function checkField(input) {
    return setError(input, RULES[input.id](input.value.trim()));
  }

  function validate() {
    var firstBad = null;
    Object.keys(RULES).forEach(function (id) {
      var input = $('#' + id);
      if (!checkField(input) && !firstBad) firstBad = input;
    });
    if (firstBad) { firstBad.focus(); return false; }
    return true;
  }

  // Re-check a field as it's corrected, without moving focus
  Object.keys(RULES).forEach(function (id) {
    var input = $('#' + id);
    input.addEventListener('input', function () {
      if (input.getAttribute('aria-invalid') === 'true') checkField(input);
    });
  });

  quoteForm.addEventListener('submit', function (e) {
    e.preventDefault(); // nothing is sent anywhere
    if (!validate()) return;

    var s = state();
    var p = price(s);
    var first = $('#q-name').value.trim().split(/\s+/)[0];
    var ref = 'CJ-' + String(new Date().getFullYear()).slice(2) +
      String(Math.floor(1000 + Math.random() * 9000));

    $('#confirm-name').textContent = first;
    $('#confirm-ref').textContent = ref;
    $('#confirm-summary').textContent = describe(s) + '. Estimated ' + cad(p.total) + ', ready in about ' + p.weeks + '–' + (p.weeks + 2) + ' weeks.';

    quoteForm.reset();
    quoteForm.hidden = true;
    confirmBox.hidden = false;
    scrollTo(panel);
    $('#confirm-title').focus({ preventScroll: true });
  });
})();
