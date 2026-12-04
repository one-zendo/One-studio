/* One Pet sample: fills all three styles from details.js and switches between them.
   Business facts live only in details.js; nothing here needs changing for a preview. */
(function () {
  'use strict';
  var d = window.DETAILS || {};
  var STYLES = ['playful', 'warm', 'calm'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function get(path) {
    return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, d);
  }
  function all(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  // Derived values
  var digits = String(d.phone || '').replace(/\D/g, '');
  if (digits.length === 10) digits = '1' + digits;
  var links = { tel: digits ? 'tel:+' + digits : '', map: d.mapLink || '' };
  d.initials = String(d.name || '').split(/\s+/).filter(Boolean).slice(0, 2)
    .map(function (w) { return w.charAt(0).toUpperCase(); }).join('');

  // Plain text fields
  all('[data-f]', function (el) {
    var v = get(el.getAttribute('data-f'));
    if (v != null) el.textContent = v;
  });
  if (d.sample === false) {
    all('.os-note', function (el) { el.classList.add('is-custom'); });
  }
  all('[data-href]', function (el) {
    var v = links[el.getAttribute('data-href')];
    if (v) el.setAttribute('href', v); else el.hidden = true;
  });
  all('[data-if]', function (el) { if (!get(el.getAttribute('data-if'))) el.hidden = true; });

  // Lists, each in its style's own markup
  var S = d.services || [], R = d.reviews || [], P = d.promises || [];
  var who = function (r) { return esc(r.name) + (d.sample ? ' · sample' : ''); };
  var tpl = {
    'services-warm': function () {
      return S.map(function (s) {
        return '<li><div><h3>' + esc(s.name) + '</h3><p>' + esc(s.text) + '</p></div>' +
          '<p class="w-price"><strong>' + esc(s.price) + '</strong><span>' + esc(s.time) + '</span></p></li>';
      }).join('');
    },
    'services-calm': function () {
      return S.map(function (s) {
        return '<li><div><h3>' + esc(s.name) + '</h3><p>' + esc(s.text) + '</p></div>' +
          '<p class="c-price"><span>' + esc(s.price) + '</span><small>' + esc(s.time) + '</small></p></li>';
      }).join('');
    },
    'services-play': function () {
      return S.map(function (s) {
        return '<article class="p-row"><div><h3>' + esc(s.name) + '</h3><p>' + esc(s.text) + '</p></div>' +
          '<p class="p-fig"><span>' + esc(s.price) + '</span><small>' + esc(s.time) + '</small></p></article>';
      }).join('');
    },
    'promises-warm': function () {
      return P.map(function (p) { return '<li><h3>' + esc(p.title) + '</h3><p>' + esc(p.text) + '</p></li>'; }).join('');
    },
    'promises-calm': function () {
      return P.map(function (p) { return '<li><h3>' + esc(p.title) + '</h3><p>' + esc(p.text) + '</p></li>'; }).join('');
    },
    'promises-play': function () {
      return P.map(function (p) { return '<li><h3>' + esc(p.title) + '</h3><p>' + esc(p.text) + '</p></li>'; }).join('');
    },
    'reviews-warm': function () {
      return R.map(function (r) { return '<figure><blockquote>“' + esc(r.text) + '”</blockquote><figcaption>' + who(r) + '</figcaption></figure>'; }).join('');
    },
    'reviews-calm': function () {
      if (!R.length) return '';
      var first = R[0], rest = R.slice(1);
      return '<figure class="c-quote"><blockquote>“' + esc(first.text) + '”</blockquote><figcaption>' + who(first) + '</figcaption></figure>' +
        '<p class="c-rating"><span aria-hidden="true">★★★★★</span> ' + esc(d.rating) + ' from ' + esc(d.reviewCount) + ' ' + esc(String(d.reviewLabel || '').toLowerCase()) + '</p>' +
        '<div class="c-more">' + rest.map(function (r) { return '<figure><blockquote>“' + esc(r.text) + '”</blockquote><figcaption>' + who(r) + '</figcaption></figure>'; }).join('') + '</div>';
    },
    'reviews-play': function () {
      return R.map(function (r) { return '<figure><blockquote>“' + esc(r.text) + '”</blockquote><figcaption>' + who(r) + '</figcaption></figure>'; }).join('');
    },
    'hours': function () {
      return (d.hours || []).map(function (h) { return '<tr><th scope="row">' + esc(h[0]) + '</th><td>' + esc(h[1]) + '</td></tr>'; }).join('');
    },
    'policies': function () {
      return (d.policies || []).map(function (p) { return '<details><summary>' + esc(p.q) + '</summary><p>' + esc(p.a) + '</p></details>'; }).join('');
    }
  };
  all('[data-list]', function (el) {
    var key = el.getAttribute('data-list') + (el.getAttribute('data-v') ? '-' + el.getAttribute('data-v') : '');
    el.innerHTML = tpl[key] ? tpl[key]() : '';
  });
  all('.lc', function (el) { el.textContent = el.textContent.toLowerCase(); });
  if (d.reviewsLink) {
    all('.w-sec-head .w-stars, .p-rating', function (el) {
      var p = el.closest('p');
      if (p && !p.querySelector('a')) p.insertAdjacentHTML('beforeend', ' · <a href="' + esc(d.reviewsLink) + '" target="_blank" rel="noopener">See them on Google</a>');
    });
  }
  document.title = d.sample
    ? document.title
    : (d.name + ' · Website preview in three styles (One Studio)');

  // Style switch: #warm, #calm or #playful in the address picks a style
  var buttons = document.querySelectorAll('.os-switch button');
  function styleOf(id) {
    id = String(id || '').replace(/^s-/, '');
    if (STYLES.indexOf(id) > -1) return id;
    var el = id && document.getElementById(id);
    var box = el && el.closest('.style');
    return box ? box.id.replace(/^s-/, '') : null;
  }
  function show(name, push) {
    document.body.setAttribute('data-style', name);
    all('.style', function (s) { s.classList.toggle('is-on', s.id === 's-' + name); });
    Array.prototype.forEach.call(buttons, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-pick') === name)); });
    if (push && history.replaceState) history.replaceState(null, '', '#' + name);
  }
  Array.prototype.forEach.call(buttons, function (b) {
    b.addEventListener('click', function () {
      show(b.getAttribute('data-pick'), true);
      window.scrollTo(0, 0);
    });
  });
  show(styleOf(decodeURIComponent(location.hash.slice(1))) || 'playful', false);
  window.addEventListener('hashchange', function () {
    var s = styleOf(decodeURIComponent(location.hash.slice(1)));
    if (s) show(s, false);
  });

  // Book buttons: the client's booking page, or a short explanation in samples
  var toast = document.getElementById('toast'), timer;
  all('[data-book]', function (a) {
    if (d.bookingUrl) { a.setAttribute('href', d.bookingUrl); return; }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      toast.textContent = d.sample
        ? 'This is a sample, so there is nothing to book. On a real site, this button opens the business’s own booking app.'
        : 'In your finished site, this button opens your own booking page.';
      toast.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(function () { toast.classList.remove('show'); }, 4200);
    });
  });
})();
