// The header comes back when you scroll up, so the menu is never far away.
// It is a copy of the page header, pinned to the top and hidden while you
// read downwards or are still near the real header.
(function () {
  var top = document.querySelector('header.top');
  if (!top) return;
  var bar = document.createElement('div');
  bar.className = 'peek cloth';
  bar.appendChild(top.cloneNode(true));
  bar.inert = true;
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  // Buttons in the copy (the language switch of the privacy policy) work
  // through the originals, and the copy mirrors their state.
  var copies = bar.querySelectorAll('button');
  var originals = top.querySelectorAll('button');
  function mirror() {
    copies.forEach(function (c, i) {
      c.setAttribute('aria-pressed', originals[i].getAttribute('aria-pressed'));
    });
  }
  copies.forEach(function (c, i) {
    c.addEventListener('click', function () { originals[i].click(); mirror(); });
  });

  var last = scrollY;
  var shown = false;
  function set(on) {
    if (on === shown) return;
    shown = on;
    bar.classList.toggle('on', on);
    bar.inert = !on;
    if (on) bar.removeAttribute('aria-hidden'); else bar.setAttribute('aria-hidden', 'true');
    if (on) mirror();
  }
  addEventListener('scroll', function () {
    var y = scrollY;
    var below = y > top.offsetTop + top.offsetHeight;
    if (!below) set(false);
    else if (y < last - 6) set(true);
    else if (y > last + 6) set(false);
    if (Math.abs(y - last) > 6 || !below) last = y;
  }, { passive: true });
})();
