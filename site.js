(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The route: a dashed path from seal to seal, revealed as you scroll.
  var stages = document.querySelector('.stages');
  var svg = document.querySelector('.route');
  var seals = Array.prototype.slice.call(document.querySelectorAll('.seal'));
  var dash = svg.querySelector('.dash');
  var reveal = svg.querySelector('.reveal');
  var pilgrim = svg.querySelector('.pilgrim');
  var figure = pilgrim.querySelector('use');
  var arch = document.querySelector('.arch');
  var length = 0;
  var facing = 1;
  var rest = 0;
  var START = -96;

  // The pilgrim stands where the line has got to, upright, looking the
  // way the path bends, and sways a little while you scroll.
  function place(at) {
    var p = reveal.getPointAtLength(at);
    var q = reveal.getPointAtLength(Math.min(length, at + 24));
    var dx = q.x - p.x;
    if (Math.abs(dx) > 3) facing = dx > 0 ? 1 : -1;
    // On phones the stage seals are smaller; the pilgrim's seal follows.
    var size = innerWidth > 860 ? 1 : 0.55;
    pilgrim.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') scale(' + size + ')');
    figure.setAttribute('transform', 'scale(' + (facing * 1.3) + ' 1.3)');
    if (calm) return;
    pilgrim.classList.add('walking');
    clearTimeout(rest);
    rest = setTimeout(function () { pilgrim.classList.remove('walking'); }, 260);
  }

  function draw() {
    // Phones: each seal sits level with the middle of its heading, however
    // many lines the heading wraps to.
    seals.forEach(function (s) {
      var h = s.parentNode.querySelector('h2');
      s.style.top = innerWidth > 860 || !h ? '' :
        (h.getBoundingClientRect().top - s.parentNode.getBoundingClientRect().top + h.offsetHeight / 2 - s.offsetHeight / 2) + 'px';
    });
    var box = stages.getBoundingClientRect();
    var points = seals.map(function (s) {
      var r = s.getBoundingClientRect();
      return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2];
    });
    if (!points.length) return;
    var first = points[0];
    var last = points[points.length - 1];
    // The walk starts up on the cover, where the pilgrim waits to be scrolled.
    // On phones he waits in the portal's doorway and walks out of the church.
    var d;
    if (innerWidth > 860 || !arch) {
      d = 'M' + first[0] + ' ' + START + 'L' + first[0] + ' ' + first[1];
    } else {
      var door = arch.getBoundingClientRect();
      var dx = door.left - box.left + door.width / 2;
      var dy = door.bottom - box.top - 34;
      var turn = (dy + first[1]) / 2;
      d = 'M' + dx + ' ' + dy + 'C' + dx + ' ' + turn + ' ' + first[0] + ' ' + turn + ' ' + first[0] + ' ' + first[1];
    }
    for (var i = 1; i < points.length; i++) {
      var a = points[i - 1], b = points[i], mid = (a[1] + b[1]) / 2;
      if (innerWidth > 860) {
        var bend = i % 2 ? 90 : -90;
        d += 'C' + (a[0] + bend) + ' ' + mid + ' ' + (b[0] + bend) + ' ' + mid + ' ' + b[0] + ' ' + b[1];
        continue;
      }
      // Phones: walk straight down beside the text and cross over only at
      // the middle of the phone, so the turn is hidden behind it.
      var phone = seals[i - 1].parentNode.querySelector('.phone');
      if (phone) {
        var r = phone.getBoundingClientRect();
        mid = r.top - box.top + r.height / 2;
      }
      d += 'L' + a[0] + ' ' + (mid - 70) +
        'C' + a[0] + ' ' + mid + ' ' + b[0] + ' ' + mid + ' ' + b[0] + ' ' + (mid + 70) +
        'L' + b[0] + ' ' + b[1];
    }
    d += 'L' + last[0] + ' ' + box.height;
    svg.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
    dash.setAttribute('d', d);
    reveal.setAttribute('d', d);
    length = reveal.getTotalLength();
    reveal.style.strokeDasharray = length + ' ' + length;
    scroll();
  }

  function scroll() {
    var box = stages.getBoundingClientRect();
    var p = calm ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.68 - box.top) / box.height));
    reveal.style.strokeDashoffset = length * (1 - p);
    // At the very end the pilgrim would stand on the page edge.
    place(Math.min(length * p, Math.max(0, length - 40)));
    pilgrim.classList.toggle('start', !calm && p < 0.004);
    var line = innerHeight * 0.74;
    seals.forEach(function (s) {
      if (calm || s.getBoundingClientRect().top < line) s.classList.add('landed');
    });
  }

  // Back to top: shown once the cover is behind you.
  var toTop = document.querySelector('.to-top');
  function topButton() {
    toTop.classList.toggle('show', scrollY > innerHeight * 0.9);
  }
  toTop.addEventListener('click', function (e) {
    e.preventDefault();
    scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    document.querySelector('.brand').focus({ preventScroll: true });
  });
  addEventListener('scroll', topButton, { passive: true });
  topButton();

  // Tip button: like back-to-top, but out of the way while the tip link
  // in the text or the footer is on screen.
  var tipFloat = document.querySelector(".tip-float");
  var tipSpots = document.querySelectorAll(".tip-btn, footer");
  function onScreen(el) {
    var r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  }
  function tipButton() {
    var hide = Array.prototype.some.call(tipSpots, onScreen);
    tipFloat.classList.toggle("show", scrollY > innerHeight * 0.9 && !hide);
  }
  addEventListener("scroll", tipButton, { passive: true });
  tipButton();

  var queued = false;
  addEventListener('scroll', function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; scroll(); });
  }, { passive: true });
  addEventListener('resize', draw);
  addEventListener('load', draw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  draw();

  // Building styles: dress the section and swap the phone.
  var section = document.querySelector('.styles');
  var note = document.querySelector('.style-note');
  document.querySelectorAll('.picker input').forEach(function (input) {
    input.addEventListener('change', function () {
      section.dataset.style = input.value;
      note.textContent = input.dataset.note;
      section.querySelectorAll('.stack img[data-for]').forEach(function (img) {
        img.classList.toggle('on', img.dataset.for === input.value);
      });
    });
  });
})();
