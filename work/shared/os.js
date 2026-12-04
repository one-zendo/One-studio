/* One Studio samples: style switch and pretend booking.
   #<style> in the address (or a link to an id inside a style) opens that style.
   Book buttons ([data-book]) explain what they would do on a real site. */
(function () {
  'use strict';
  var styles = Array.prototype.map.call(document.querySelectorAll('.style'), function (s) { return s.id.replace(/^s-/, ''); });
  var buttons = document.querySelectorAll('.os-switch button');
  function all(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  function styleOf(id) {
    id = String(id || '').replace(/^s-/, '');
    if (styles.indexOf(id) > -1) return id;
    var el = id && document.getElementById(id);
    var box = el && el.closest('.style');
    return box ? box.id.replace(/^s-/, '') : null;
  }
  function show(name, push) {
    document.body.setAttribute('data-style', name);
    all('.style', function (s) { s.classList.toggle('is-on', s.id === 's-' + name); });
    Array.prototype.forEach.call(buttons, function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-pick') === name));
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    var box = document.getElementById('s-' + name);
    if (meta && box && box.getAttribute('data-theme')) meta.setAttribute('content', box.getAttribute('data-theme'));
    if (push && history.replaceState) history.replaceState(null, '', '#' + name);
  }
  Array.prototype.forEach.call(buttons, function (b) {
    b.addEventListener('click', function () { show(b.getAttribute('data-pick'), true); window.scrollTo(0, 0); });
  });
  show(styleOf(decodeURIComponent(location.hash.slice(1))) || styles[0], false);
  window.addEventListener('hashchange', function () {
    var s = styleOf(decodeURIComponent(location.hash.slice(1)));
    if (s) show(s, false);
  });

  var toast = document.getElementById('toast'), timer;
  all('[data-book]', function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      toast.textContent = 'This is a sample, so there is nothing to book. On a real site, this button opens the business’s own booking app.';
      toast.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(function () { toast.classList.remove('show'); }, 4200);
    });
  });
})();
