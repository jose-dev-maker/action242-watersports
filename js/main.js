/* Action 242 Water Sports — preview script.
   Classic script (no modules) so the page also works when opened straight from the file system. */
(function () {
  'use strict';

  var d = document, root = d.documentElement;
  var $ = function (s, el) { return (el || d).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var smooth = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- WhatsApp links carry a written first message ---------- */
  var WA = 'https://wa.me/12428102971';
  function wa(msg) { return WA + '?text=' + encodeURIComponent(msg); }
  $$('[data-msg]').forEach(function (a) { a.href = wa(a.getAttribute('data-msg')); a.target = '_blank'; a.rel = 'noopener'; });

  /* ---------- the run: hero, then a deck of rides flipping in the frame ---------- */
  var run = $('#run'), stage = $('#stage'), bar = $('#bar');
  var world = $('.world'), heroCopy = $('#heroCopy'), seal = $('#seal'), where = $('#where');
  var heroVideo = $('#heroVideo');
  var fields = $$('.field'), rides = $$('.ride'), railLinks = $$('#rail a');
  var cards = rides.map(function (r) { return $('.card', r); });
  // each ride has its own perspective (a stacking context), so the stack order is set on the rides themselves
  rides.forEach(function (r, i) { r.style.zIndex = String(20 - i); });
  var clips = rides.map(function (r) { return $('video', r); });
  var N = rides.length, MAXQ = 5.4;
  var stepH = 1, runTop = 0, runH = 0, vh = window.innerHeight;
  var active = -2, ticking = false;
  var px = 0, py = 0, tx = 0, ty = 0, parallaxOn = false; // pointer parallax (current / target)
  var heroLeave = 0;

  function measure() {
    vh = stage.offsetHeight;
    runH = run.offsetHeight;
    stepH = Math.max(1, (runH - vh) / MAXQ);
    runTop = run.getBoundingClientRect().top + window.pageYOffset;
  }

  function applyHero() {
    var h = heroLeave;
    world.style.transform = 'translate3d(' + (-px * 18).toFixed(2) + 'px,' + (-py * 12).toFixed(2) + 'px,0) scale(' + (1 + h * 0.08).toFixed(4) + ')';
    heroCopy.style.transform = 'translate3d(' + (px * 5).toFixed(2) + 'px,' + (py * 4 - h * 56).toFixed(2) + 'px,0)';
    seal.style.transform = 'translate3d(' + (px * 8).toFixed(2) + 'px,' + (py * 6 - h * 24).toFixed(2) + 'px,0)';
  }

  function setActive(k) {
    if (k === active) return;
    active = k;
    rides.forEach(function (r, i) { r.classList.toggle('is-on', i === k); });
    fields.forEach(function (f, i) { f.classList.toggle('is-on', i === k); });
    stage.classList.toggle('on-field', k >= 0);
    railLinks.forEach(function (a, i) { a.setAttribute('aria-current', i === k ? 'true' : 'false'); });
    // only the visible clip plays; the next one starts loading
    clips.forEach(function (v, i) {
      if (!v) return;
      if (i === k && !reduce) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
      if (i === k + 1) v.preload = 'auto';
    });
    playHero(k < 0);
  }

  var heroTimer = 0;
  function playHero(on) {
    clearTimeout(heroTimer);
    if (!heroVideo || reduce) return;
    if (on && !d.hidden) { var p = heroVideo.play(); if (p && p.catch) p.catch(function () {}); }
    else heroTimer = setTimeout(function () { heroVideo.pause(); }, 750); // after the field has covered it
  }

  function render() {
    ticking = false;
    var y = window.pageYOffset - runTop;
    var q = clamp(y / stepH, 0, MAXQ);

    // the hero gives way
    heroLeave = smooth(0.04, 0.42, q);
    heroCopy.style.opacity = (1 - heroLeave).toFixed(3);
    heroCopy.style.visibility = heroLeave > 0.98 ? 'hidden' : 'visible';
    var sealFade = 1 - smooth(0.02, 0.3, q);
    seal.style.opacity = sealFade.toFixed(3);
    seal.style.visibility = sealFade < 0.02 ? 'hidden' : 'visible';
    where.style.opacity = sealFade.toFixed(3);
    applyHero();

    // the deck: f cards have flipped away so far
    var f = 0;
    for (var k = 0; k < N - 1; k++) f += smooth(k + 1.2, k + 1.8, q);
    for (var i = 0; i < N; i++) {
      var c = cards[i];
      var enter = smooth(0.12 + i * 0.05, 0.72 + i * 0.05, q);
      var dep = i - f;
      var tY = 0, tZ = 0, rX = 0, sc = 1, op = 1;
      if (reduce) {
        op = dep >= 0 ? (dep < 0.5 ? 1 : 0) : clamp(1 + dep * 2, 0, 1);
        op *= smooth(0.2, 0.5, q);
        c.style.transform = 'none';
      } else {
        if (dep >= 0) {
          var dd = Math.min(dep, 3);
          tY = -dd * 18; tZ = -dd * 70; sc = 1 - dd * 0.03;
          op = dep > 2 ? clamp(3 - dep, 0, 1) : 1;
        } else {
          var p = clamp(-dep, 0, 1);
          rX = p * 112; tY = -p * 34;
          op = 1 - smooth(0.55, 0.95, p);
        }
        tY += (1 - enter) * vh * 0.9;
        rX += (1 - enter) * -28;
        op *= smooth(0.08, 0.3, q);
        c.style.transform = 'translate3d(0,' + tY.toFixed(1) + 'px,' + tZ.toFixed(1) + 'px) rotateX(' + rX.toFixed(2) + 'deg) scale(' + sc.toFixed(4) + ')';
      }
      c.style.opacity = op.toFixed(3);
      c.style.visibility = op < 0.01 ? 'hidden' : 'visible';
    }

    var a = q < 0.45 ? -1 : clamp(Math.floor(q - 0.5), 0, N - 1);
    setActive(a);

    var released = y >= runH - vh - 2;
    bar.classList.toggle('solid', released);
    bar.classList.toggle('on-field', !released && a >= 0);
  }

  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(render); } }

  function goTo(k) {
    var top = runTop + (k + 1) * stepH;
    window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
  }

  // every link to a ride (rail, nav, hero button, skip link) scrolls to its place in the run
  $$('a[href^="#ride-"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var r = $(a.getAttribute('href'));
      if (!r) return;
      e.preventDefault();
      goTo(Number(r.getAttribute('data-ride')));
    });
  });
  $$('a[href="#run"]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  });

  // pointer parallax on the hero: the bay drifts one way, the words and the seal the other
  if (finePointer && !reduce) {
    stage.addEventListener('pointermove', function (e) {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
      if (!parallaxOn) { parallaxOn = true; requestAnimationFrame(tick); }
    });
    stage.addEventListener('pointerleave', function () { tx = 0; ty = 0; if (!parallaxOn) { parallaxOn = true; requestAnimationFrame(tick); } });
  }
  function tick() {
    px += (tx - px) * 0.07; py += (ty - py) * 0.07;
    applyHero();
    if (Math.abs(tx - px) > 0.001 || Math.abs(ty - py) > 0.001) requestAnimationFrame(tick);
    else parallaxOn = false;
  }

  // phones get the tall cut of the drone footage; give them its matching still too
  if (heroVideo && window.matchMedia('(max-width: 700px) and (orientation: portrait)').matches) heroVideo.poster = 'media/hero-tall.jpg';
  if (reduce && heroVideo) { heroVideo.removeAttribute('autoplay'); heroVideo.pause(); }

  /* ---------- the ticket: real prices from their price card ---------- */
  var PLACE = "Goodman's Bay, Cable Beach", CARDS = 'Visa, Mastercard, Amex';
  var plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : many); };
  var RIDES = {
    jetski: {
      time: [{ label: 'Half hour', p: 120 }, { label: '45 minutes', p: 160 }, { label: 'One hour', p: 200 }],
      count: { label: 'Machines', unit: ['machine', 'machines'], min: 1, max: 6, def: 1 },
      calc: function (s) {
        var t = this.time[s.time], n = s.count, total = t.p * n;
        return {
          title: 'Jet ski, ' + t.label.toLowerCase(), total: total,
          lines: [plural(n, 'machine', 'machines') + ' at $' + t.p, 'Price is per machine', PLACE, CARDS],
          msg: "Hi Action 242! I'd like to book " + plural(n, 'jet ski', 'jet skis') + ' for ' + t.label.toLowerCase() + '. That comes to $' + total + ' with your listed prices. What times do you have free?'
        };
      }
    },
    parasail: {
      count: { label: 'Flyers', unit: ['flyer', 'flyers'], min: 1, max: 6, def: 2 },
      extra: { label: 'Friends in the boat', unit: ['friend in the boat', 'friends in the boat'], min: 0, max: 8, def: 0 },
      calc: function (s) {
        var n = s.count, b = s.extra, total = n * 100 + b * 10;
        return {
          title: 'Parasailing, ' + plural(n, 'flyer', 'flyers'), total: total,
          lines: [plural(n, 'flyer', 'flyers') + ' at $100', b ? plural(b, 'friend in the boat', 'friends in the boat') + ' at $10' : 'Friends ride along for $10', '8 to 10 minutes in the air', PLACE],
          msg: "Hi Action 242! I'd like to book parasailing for " + plural(n, 'flyer', 'flyers') + (b ? ' and ' + plural(b, 'friend', 'friends') + ' riding in the boat' : '') + '. That comes to $' + total + ' with your listed prices. What times do you have free?'
        };
      }
    },
    jetcar: {
      time: [{ label: '15 minutes', p: 200 }, { label: '30 minutes', p: 400 }],
      calc: function (s) {
        var t = this.time[s.time];
        return {
          title: 'Jet car, ' + t.label, total: t.p,
          lines: ['The pink jet car', t.label + ' on the water', PLACE, CARDS],
          msg: "Hi Action 242! I'd like to book the pink jet car for " + t.label + '. That comes to $' + t.p + ' with your listed prices. What times do you have free?'
        };
      }
    },
    pigs: {
      count: { label: 'People', unit: ['person', 'people'], min: 1, max: 12, def: 2 },
      calc: function (s) {
        var n = s.count, total = n * 250;
        return {
          title: 'Pig tour, ' + plural(n, 'person', 'people'), total: total,
          lines: [plural(n, 'person', 'people') + ' at $250', 'Two hours, round trip', PLACE, CARDS],
          msg: "Hi Action 242! I'd like to book the pig tour for " + plural(n, 'person', 'people') + '. That comes to $' + total + ' with your listed prices. What days and times do you have free?'
        };
      }
    },
    snorkel: {
      count: { label: 'People', unit: ['person', 'people'], min: 1, max: 12, def: 2 },
      calc: function (s) {
        var n = s.count, total = n * 80;
        return {
          title: 'Snorkeling, ' + plural(n, 'person', 'people'), total: total,
          lines: [plural(n, 'person', 'people') + ' at $80', 'An hour and a half', PLACE, CARDS],
          msg: "Hi Action 242! I'd like to book snorkeling for " + plural(n, 'person', 'people') + '. That comes to $' + total + ' with your listed prices. What times do you have free?'
        };
      }
    }
  };
  var state = {};
  Object.keys(RIDES).forEach(function (k) {
    var r = RIDES[k];
    state[k] = { time: 0, count: r.count ? r.count.def : 1, extra: r.extra ? r.extra.def : 0 };
  });

  var builder = $('#builder'), opts = $('#opts'), ticket = $('#ticket');
  var tTitle = $('#tTitle'), tLines = $('#tLines'), tPrice = $('#tPrice'), tSend = $('#tSend');
  var current = 'jetski';

  var ICON_MINUS = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 8h9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var ICON_PLUS = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 8h9M8 3.5v9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  function stepperHTML(key, spec, val) {
    return '<div class="opt"><span class="sr-only" id="o-' + key + '">' + spec.label + '</span>' +
      '<div class="stepper" role="group" aria-labelledby="o-' + key + '">' +
      '<button type="button" data-step="' + key + '" data-dir="-1" aria-label="Fewer ' + spec.label.toLowerCase() + '"' + (val <= spec.min ? ' disabled' : '') + '>' + ICON_MINUS + '</button>' +
      '<output id="v-' + key + '">' + plural(val, spec.unit[0], spec.unit[1]) + '</output>' +
      '<button type="button" data-step="' + key + '" data-dir="1" aria-label="More ' + spec.label.toLowerCase() + '"' + (val >= spec.max ? ' disabled' : '') + '>' + ICON_PLUS + '</button>' +
      '</div></div>';
  }

  function renderOpts() {
    var r = RIDES[current], s = state[current], html = '';
    if (r.time) {
      html += '<div class="opt"><span class="sr-only" id="o-time">Time</span><fieldset class="seg" aria-labelledby="o-time">';
      r.time.forEach(function (t, i) {
        html += '<label><input type="radio" name="time" value="' + i + '"' + (i === s.time ? ' checked' : '') + '><span>' + t.label + ' <small>$' + t.p + '</small></span></label>';
      });
      html += '</fieldset></div>';
    }
    if (r.count) html += stepperHTML('count', r.count, s.count);
    if (r.extra) html += stepperHTML('extra', r.extra, s.extra);
    opts.innerHTML = html;
  }

  function paintTicket() {
    var out = RIDES[current].calc(state[current]);
    tTitle.textContent = out.title;
    tLines.innerHTML = out.lines.map(function (l) { return '<li>' + l.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</li>'; }).join('');
    tPrice.textContent = '$' + out.total;
    tSend.href = wa(out.msg);
    tSend.target = '_blank'; tSend.rel = 'noopener';
    sizeStub();
  }

  function sizeStub() {
    var stub = $('.t-stub', ticket);
    if (stub) ticket.style.setProperty('--stub-h', stub.offsetHeight + 'px');
    if (tTitle) ticket.style.setProperty('--split', tTitle.offsetHeight + 'px');
  }

  var flipping = false;
  function changeRide(next) {
    if (next === current) return;
    current = next;
    renderOpts();
    if (reduce || !ticket.animate || flipping) { paintTicket(); return; }
    flipping = true;
    var out = ticket.animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-90deg)' }], { duration: 150, easing: 'cubic-bezier(0.55, 0, 1, 0.45)' });
    out.onfinish = function () {
      paintTicket();
      var back = ticket.animate([{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0deg)' }], { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      back.onfinish = function () { flipping = false; };
    };
  }

  function bumpPrice() {
    paintTicket();
    if (reduce || !tPrice.animate) return;
    tPrice.animate([{ transform: 'translateY(-28%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  }

  if (builder) {
    builder.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === 'ride') changeRide(t.value);
      else if (t.name === 'time') { state[current].time = Number(t.value); bumpPrice(); }
    });
    builder.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-step]');
      if (!b) return;
      var key = b.getAttribute('data-step'), dir = Number(b.getAttribute('data-dir'));
      var spec = RIDES[current][key], s = state[current];
      s[key] = clamp(s[key] + dir, spec.min, spec.max);
      $('#v-' + key).textContent = plural(s[key], spec.unit[0], spec.unit[1]);
      $$('button[data-step="' + key + '"]', opts).forEach(function (btn) {
        var dirB = Number(btn.getAttribute('data-dir'));
        btn.disabled = dirB < 0 ? s[key] <= spec.min : s[key] >= spec.max;
      });
      bumpPrice();
    });
    renderOpts();
    paintTicket();
  }

  // the ticket leans toward the pointer, like a card held in the hand
  if (finePointer && !reduce && ticket) {
    var wrap = ticket.parentNode;
    wrap.addEventListener('pointermove', function (e) {
      if (flipping) return;
      var r = ticket.getBoundingClientRect();
      var x = ((e.clientX - r.left) / r.width) * 2 - 1, y2 = ((e.clientY - r.top) / r.height) * 2 - 1;
      ticket.style.transition = 'transform 120ms linear';
      ticket.style.transform = 'rotateY(' + (x * 6).toFixed(2) + 'deg) rotateX(' + (-y2 * 5).toFixed(2) + 'deg)';
    });
    wrap.addEventListener('pointerleave', function () {
      ticket.style.transition = 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1)';
      ticket.style.transform = '';
    });
  }

  /* ---------- photos: one frame, contents change ---------- */
  var pframe = $('#pframe'), pstack = $('.pframe-stack'), pcap = $('#pcap');
  var pimgs = pstack ? $$('img', pstack) : [];
  var pi = 0, ptimer = 0, pvisible = false;
  function showPhoto(i) {
    pimgs[pi].classList.remove('is-on');
    pi = (i + pimgs.length) % pimgs.length;
    var img = pimgs[pi];
    img.classList.add('is-on');
    pcap.textContent = img.getAttribute('data-cap');
    var nx = pimgs[(pi + 1) % pimgs.length];
    if (nx.loading === 'lazy') nx.loading = 'eager';
  }
  function schedule() {
    clearInterval(ptimer);
    if (reduce || !pvisible || d.hidden) return;
    ptimer = setInterval(function () { showPhoto(pi + 1); }, 3000);
  }
  if (pimgs.length) {
    pimgs[0].classList.add('is-on');
    pstack.addEventListener('click', function () { showPhoto(pi + 1); schedule(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { pvisible = es[0].isIntersecting; schedule(); }, { threshold: 0.25 }).observe(pframe);
    }
    if (finePointer && !reduce) {
      pframe.addEventListener('pointermove', function (e) {
        var r = pstack.getBoundingClientRect();
        var x = ((e.clientX - r.left) / r.width) * 2 - 1, y2 = ((e.clientY - r.top) / r.height) * 2 - 1;
        pstack.style.transition = 'transform 120ms linear';
        pstack.style.transform = 'rotateY(' + (x * 7).toFixed(2) + 'deg) rotateX(' + (-y2 * 6).toFixed(2) + 'deg)';
      });
      pframe.addEventListener('pointerleave', function () {
        pstack.style.transition = '';
        pstack.style.transform = '';
      });
    }
  }

  /* ---------- big type fitted to the width, digits that roll into place ---------- */
  var bandWord = $('.band-word'), phoneFit = $('#phoneFit');
  function fitBand() {
    if (!bandWord) return;
    var chars = $$('.ch', bandWord);
    bandWord.style.fontSize = '100px';
    var w = chars.reduce(function (t, c) { return t + c.offsetWidth; }, 0);
    bandWord.style.fontSize = (100 * bandWord.clientWidth / w * 0.995) + 'px';
  }
  function fitPhone() {
    if (!phoneFit) return;
    var box = phoneFit.parentNode.parentNode; // the contact section
    var cs = window.getComputedStyle(box);
    var avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    phoneFit.style.fontSize = '100px';
    var w = phoneFit.scrollWidth;
    phoneFit.style.fontSize = (100 * avail / w * 0.995) + 'px';
  }
  function splitPhone() {
    if (!phoneFit) return;
    var text = phoneFit.textContent, html = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      html += '<span class="ch" style="--i:' + i + '">' + (ch === ' ' ? '&nbsp;' : ch) + '</span>';
    }
    phoneFit.innerHTML = html;
  }
  splitPhone();

  /* ---------- section entrances ---------- */
  var reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- tab hidden: stop the footage ---------- */
  d.addEventListener('visibilitychange', function () {
    if (d.hidden) {
      if (heroVideo) heroVideo.pause();
      clips.forEach(function (v) { if (v) v.pause(); });
      clearInterval(ptimer);
    } else {
      var k = active; active = -2; setActive(k);
      schedule();
    }
  });

  /* ---------- start ---------- */
  var phoneQuery = window.matchMedia('(max-width: 760px)');
  function sizeDeckForPhone() {
    if (!phoneQuery.matches) { stage.style.removeProperty('--card-hm'); stage.classList.remove('tight'); return; }
    var texts = rides.map(function (r) { return $('.ride-text', r); });
    var top = cards[0].offsetTop;              // where the card starts, under the bar
    var cap = Math.min(vh * 0.44, 400);
    function room() {
      var tallest = Math.max.apply(null, texts.map(function (t) { return t.offsetHeight; }));
      return vh - top - 22 - tallest - 18;     // 22px under the card, 18px above the bottom edge
    }
    stage.classList.remove('tight');
    var r = room();
    if (r < 170) { stage.classList.add('tight'); r = room(); }
    stage.style.setProperty('--card-hm', clamp(r, 110, cap).toFixed(0) + 'px');
  }

  function layout() {
    measure();
    sizeDeckForPhone();
    fitBand();
    fitPhone();
    sizeStub();
    render();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { requestAnimationFrame(layout); });
  window.addEventListener('load', layout);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(layout);
  layout();

  // a link straight to a ride (…/#ride-pigs) lands on that ride in the deck
  var hashRide = location.hash && location.hash.indexOf('#ride-') === 0 ? $(location.hash) : null;
  if (hashRide) setTimeout(function () { measure(); window.scrollTo(0, runTop + (Number(hashRide.getAttribute('data-ride')) + 1) * stepH); }, 60);

  root.classList.add('ready');
})();
