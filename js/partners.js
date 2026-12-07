/* Sponsor ads — self-contained (no dependency on platinum.js), driven by data/partners.json.
   Slots:
     top   — premium banner placed right under the site header on every page; rotates up to 3 ads.
     right — box beside the home page schedule (any element with data-partner-slot="right").
   Ads are part of the page (never fixed or sticky), so they scroll away like any other content. */
(function () {
  'use strict';

  var script = document.currentScript;
  var SRC = (script && script.getAttribute('data-partners-src')) || 'data/partners.json';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // headlines may use <em>…</em> to highlight a word; everything else is escaped
  function rich(s) { return esc(s).replace(/&lt;(\/?)em&gt;/g, '<$1em>'); }
  function plain(s) { return String(s == null ? '' : s).replace(/<[^>]+>/g, ''); }
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }

  function withUtm(url, utm, slot, id) {
    if (!utm || !utm.source) return url;
    try {
      var u = new URL(url, location.href);
      if (!u.searchParams.has('utm_source')) {
        u.searchParams.set('utm_source', utm.source);
        u.searchParams.set('utm_medium', utm.medium || 'sponsor');
        u.searchParams.set('utm_campaign', (utm.campaign || 'conference-site') + '-' + slot);
        u.searchParams.set('utm_content', id || 'ad');
      }
      return u.href;
    } catch (e) { return url; }
  }

  /* ---------- moving background layers ---------- */
  var FX = {
    pins: function () {
      var pins = [[70, 92], [170, 52], [282, 84], [392, 40], [500, 74]];
      return '<svg class="fx fx-pins" viewBox="0 0 580 130" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        '<path class="fx-route" d="M70 92 C110 40, 140 50, 170 52 S250 110, 282 84 S360 30, 392 40 S470 100, 500 74" fill="none"/>' +
        pins.map(function (p, i) {
          return '<g class="fx-pin" style="--i:' + i + '" transform="translate(' + p[0] + ' ' + p[1] + ')"><g class="fx-pin-drop">' +
            '<ellipse class="fx-pin-shadow" cx="0" cy="2" rx="7" ry="2.4"/>' +
            '<path d="M0 0 C-3 -7 -11 -12 -11 -21 a11 11 0 0 1 22 0 C11 -12 3 -7 0 0Z"/><circle cx="0" cy="-21" r="4.2"/></g></g>';
        }).join('') + '</svg>';
    },
    ribbons: function () {
      var stars = [[120, 30], [300, 98], [430, 26], [560, 86], [690, 40]];
      return '<svg class="fx fx-ribbons" viewBox="0 0 800 130" preserveAspectRatio="none" aria-hidden="true">' +
        '<path class="fx-rib r1" d="M-20 100 C120 10, 240 140, 380 60 S620 -10, 820 70"/>' +
        '<path class="fx-rib r2" d="M-20 70 C140 130, 260 0, 420 80 S660 140, 820 30"/>' +
        '<path class="fx-rib r3" d="M-20 40 C100 90, 300 60, 440 20 S700 110, 820 100"/>' +
        stars.map(function (s, i) { return '<g transform="translate(' + s[0] + ' ' + s[1] + ')"><path class="fx-star" style="--i:' + i + '" d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2Z"/></g>'; }).join('') +
        '</svg>';
    },
    wrap: function () {
      // a shrink-wrapped boat on a trailer, with light sweeping across the wrap
      return '<svg class="fx fx-wrap" viewBox="0 0 420 130" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        '<defs><clipPath id="fxWrapClip"><path d="M40 92 C40 52, 110 26, 210 24 C300 22, 372 44, 384 80 L392 92Z"/></clipPath>' +
        '<linearGradient id="fxWrapSheen" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
        '<path class="fx-wrap-shell" d="M40 92 C40 52, 110 26, 210 24 C300 22, 372 44, 384 80 L392 92Z"/>' +
        '<g clip-path="url(#fxWrapClip)"><path class="fx-wrap-creases" d="M90 92 C100 60 130 40 160 30 M150 92 C160 62 190 40 230 28 M220 92 C232 64 262 44 300 34 M290 92 C300 70 330 54 356 52"/>' +
        '<rect class="fx-wrap-sheen" x="-120" y="0" width="90" height="130" fill="url(#fxWrapSheen)" transform="skewX(-18)"/></g>' +
        '<path class="fx-wrap-hull" d="M30 92 L398 92 L380 108 L60 108Z"/>' +
        '<path class="fx-wrap-trailer" d="M50 116 L380 116 M110 116 v-8 M300 116 v-8"/><circle class="fx-wrap-wheel" cx="150" cy="118" r="8"/><circle class="fx-wrap-wheel" cx="190" cy="118" r="8"/>' +
        '</svg>';
    },
    smile: function () {
      var sparks = [[60, 50], [242, 56], [96, 156], [206, 156], [150, 12]];
      return '<svg class="fx fx-smile" viewBox="0 0 300 190" aria-hidden="true">' +
        '<circle class="fx-glow" cx="150" cy="66" r="62"/>' +
        '<g transform="translate(150 22) scale(.78)"><path class="fx-tooth" d="M0 10 c-14 -10 -38 -8 -44 10 c-6 18 2 34 6 50 c4 18 6 36 16 36 c10 0 10 -26 22 -26 c12 0 12 26 22 26 c10 0 12 -18 16 -36 c4 -16 12 -32 6 -50 c-6 -18 -30 -20 -44 -10Z"/></g>' +
        '<path class="fx-smile-arc" pathLength="100" d="M70 120 Q150 190 230 120"/>' +
        sparks.map(function (s, i) { return '<g transform="translate(' + s[0] + ' ' + s[1] + ')"><path class="fx-star" style="--i:' + i + '" d="M0 -10 L2.4 -2.4 L10 0 L2.4 2.4 L0 10 L-2.4 2.4 L-10 0 L-2.4 -2.4Z"/></g>'; }).join('') +
        '</svg>';
    },
    none: function () { return ''; }
  };

  function logoHTML(ad) {
    if (ad.logo) {
      var plate = ad.logoPlate === 'none' ? ' pp-logo--bare' : '';
      // optional logoMobile: a compact version (e.g. a monogram) for phone-sized banners
      return '<span class="pp-logo' + plate + '"><picture>' + (ad.logoMobile ? '<source media="(max-width: 760px)" srcset="' + esc(ad.logoMobile) + '">' : '') +
        '<img src="' + esc(ad.logo) + '" alt="' + esc(ad.advertiser) + '" loading="lazy" decoding="async"></picture></span>';
    }
    var w = ad.wordmark || { main: ad.advertiser };
    return '<span class="pp-logo pp-logo--word" aria-hidden="true"><span class="wm">' +
      (w.above ? '<small class="wm-above">' + esc(w.above) + '</small>' : '') +
      '<b class="wm-main">' + esc(w.main || ad.advertiser) + '</b>' +
      (w.below ? '<small class="wm-below">' + esc(w.below) + '</small>' : '') +
      '</span></span>';
  }

  function themeStyle(t) {
    t = t || {};
    return '--pp-from:' + esc(t.from || '#12151c') + ';--pp-to:' + esc(t.to || '#252a35') + ';--pp-accent:' + esc(t.accent || '#ffffff') + ';--pp-ink:' + esc(t.ink || '#ffffff');
  }

  function creative(ad, slot, cfg) {
    var href = withUtm(ad.url, cfg.utm, slot, ad.id);
    var label = plain(ad.advertiser) + (ad.headline ? ' — ' + plain(ad.headline) : '') + ' (sponsor, opens in a new tab)';
    var open = '<a class="pp pp--' + slot + '" href="' + esc(href) + '" target="_blank" rel="sponsored noopener" aria-label="' + esc(label) + '" data-pp="' + esc(ad.id) + '" style="' + themeStyle(ad.theme) + '">';

    // a finished banner (image/gif/webp or a short video) supplied by the advertiser
    if (ad.image || ad.video) {
      var media = ad.video
        ? '<video src="' + esc(ad.video) + '" muted loop playsinline autoplay preload="metadata"' + (ad.image ? ' poster="' + esc(ad.image) + '"' : '') + '></video>'
        : '<picture>' + (ad.imageMobile ? '<source media="(max-width: 720px)" srcset="' + esc(ad.imageMobile) + '">' : '') + '<img src="' + esc(ad.image) + '" alt="' + esc(ad.advertiser) + '" loading="lazy" decoding="async"></picture>';
      return el(open + '<span class="pp-media">' + media + '</span><span class="pp-shine" aria-hidden="true"></span></a>');
    }

    var fx = (FX[ad.fx] || FX.none)();
    var cta = '<span class="pp-cta"><span>' + esc(ad.cta || 'Learn more') + '</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span>';
    if (slot === 'top') {
      return el(open +
        '<span class="pp-bg" aria-hidden="true"></span>' +
        '<span class="pp-fx" aria-hidden="true">' + fx + '</span>' +
        logoHTML(ad) +
        '<span class="pp-copy">' +
          (ad.eyebrow ? '<span class="pp-eyebrow">' + esc(ad.eyebrow) + '</span>' : '') +
          '<span class="pp-head">' + rich(ad.headline || ad.advertiser) + '</span>' +
          (ad.sub ? '<span class="pp-sub">' + esc(ad.sub) + '</span>' : '') +
        '</span>' + cta +
        '<span class="pp-shine" aria-hidden="true"></span></a>');
    }
    // box ad: three stacked groups (tall on desktop, side by side when the box goes wide)
    return el(open +
      '<span class="pp-bg" aria-hidden="true"></span>' +
      '<span class="pp-r-top">' + logoHTML(ad) +
        (ad.eyebrow ? '<span class="pp-eyebrow">' + esc(ad.eyebrow) + '</span>' : '') +
        '<span class="pp-head">' + rich(ad.headline || ad.advertiser) + '</span>' +
      '</span>' +
      '<span class="pp-fx" aria-hidden="true">' + fx + '</span>' +
      '<span class="pp-r-bottom">' +
        (ad.badge ? '<span class="pp-badge">' + esc(ad.badge) + '</span>' : '') +
        (ad.sub ? '<span class="pp-sub">' + esc(ad.sub) + '</span>' : '') +
        cta +
        (ad.phone ? '<span class="pp-phone">' + esc(ad.phone) + '</span>' : '') +
      '</span>' +
      '<span class="pp-shine" aria-hidden="true"></span></a>');
  }

  /* ---------- rotation ---------- */
  function rotator(frame, slides, seconds, names) {
    var n = slides.length, idx = Math.floor(Math.random() * n), timer = null, started = 0, left = seconds * 1000;
    var paused = false, hovering = false, visible = true;
    var ui = null, bars = [], pauseBtn = null;

    function show(i) {
      idx = (i + n) % n;
      slides.forEach(function (s, k) {
        var on = k === idx;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
        if (on) s.removeAttribute('tabindex'); else s.setAttribute('tabindex', '-1');
        if ('inert' in s) s.inert = !on;
        var v = s.querySelector('video'); if (v) { if (on) { try { v.play(); } catch (e) {} } else v.pause(); }
      });
      bars.forEach(function (b, k) {
        b.classList.toggle('is-active', k === idx);
        b.classList.toggle('is-done', false);
        b.setAttribute('aria-current', k === idx ? 'true' : 'false');
      });
      left = seconds * 1000;
      restart();
    }
    function running() { return n > 1 && !paused && !hovering && visible && !document.hidden; }
    function restart() {
      clearTimeout(timer);
      frame.classList.toggle('is-paused', !running());
      if (!running()) return;
      started = Date.now();
      // the progress bar fill restarts with the slide (CSS animation keyed on .is-active)
      bars.forEach(function (b) { b.style.setProperty('--pp-dur', seconds + 's'); });
      timer = setTimeout(function () { show(idx + 1); }, left);
    }
    function hold() {
      if (timer) { clearTimeout(timer); timer = null; left = Math.max(400, left - (Date.now() - started)); }
      frame.classList.add('is-paused');
    }
    function update() { if (running()) restart(); else hold(); }

    if (n > 1) {
      ui = el('<div class="pp-ui"><div class="pp-bars" role="group" aria-label="Choose sponsor"></div>' +
        '<button type="button" class="pp-pause" aria-label="Pause sponsor rotation" aria-pressed="false">' +
        '<svg class="i-pause" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 2v8M9 2v8"/></svg><svg class="i-play" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 2l7 4-7 4z"/></svg></button></div>');
      var barsEl = ui.querySelector('.pp-bars');
      slides.forEach(function (s, k) {
        var b = el('<button type="button" class="pp-bar" aria-label="Show sponsor ' + (k + 1) + ' of ' + n + ': ' + esc(names[k]) + '"><i></i></button>');
        b.addEventListener('click', function (e) { e.preventDefault(); show(k); });
        barsEl.appendChild(b); bars.push(b);
      });
      pauseBtn = ui.querySelector('.pp-pause');
      pauseBtn.addEventListener('click', function (e) {
        e.preventDefault();
        paused = !paused;
        pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        pauseBtn.setAttribute('aria-label', paused ? 'Play sponsor rotation' : 'Pause sponsor rotation');
        frame.classList.toggle('is-user-paused', paused);
        update();
      });
      frame.appendChild(ui);

      frame.addEventListener('mouseenter', function () { hovering = true; update(); });
      frame.addEventListener('mouseleave', function () { hovering = false; update(); });
      frame.addEventListener('focusin', function () { hovering = true; update(); });
      frame.addEventListener('focusout', function (e) { if (!frame.contains(e.relatedTarget)) { hovering = false; update(); } });
      document.addEventListener('visibilitychange', update);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { visible = es[0].isIntersecting; update(); }, { threshold: 0.35 }).observe(frame);
      }
      // swipe on touch screens
      var x0 = null;
      frame.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      frame.addEventListener('touchend', function (e) {
        if (x0 == null) return;
        var dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
      });
    }
    show(idx);
  }

  function mount(slot, host, ads, cfg) {
    var list = (ads || []).filter(function (a) { return a && a.active !== false && a.url; });
    if (!host || !list.length) { if (host) host.hidden = true; return; }
    host.classList.add('pp-slot', 'pp-slot--' + slot);
    host.setAttribute('aria-label', 'Sponsor' + (list.length > 1 ? 's' : ''));
    if (!host.getAttribute('role') && host.tagName !== 'ASIDE') host.setAttribute('role', 'complementary');
    var frame = el('<div class="pp-frame"><span class="pp-tag">Sponsor</span><div class="pp-track"></div></div>');
    var track = frame.querySelector('.pp-track');
    var slides = list.map(function (ad) { var c = creative(ad, slot, cfg); track.appendChild(c); return c; });
    if (slot === 'top') { var w = el('<div class="wrap"></div>'); w.appendChild(frame); host.appendChild(w); }
    else host.appendChild(frame);
    if (reduced) frame.classList.add('is-reduced');
    rotator(frame, slides, Math.max(4, +cfg.rotateSeconds || 7), list.map(function (a) { return plain(a.advertiser); }));
  }

  function topHost() {
    var h = document.querySelector('[data-partner-slot="top"]');
    if (h) return h;
    h = document.createElement('section');
    h.setAttribute('data-partner-slot', 'top');
    // right under the site header (platinum.js injects .utility, .masthead and #drawer first)
    var after = document.getElementById('drawer') || document.querySelector('.masthead');
    if (after && after.parentNode) after.parentNode.insertBefore(h, after.nextSibling);
    else document.body.insertBefore(h, document.body.firstChild);
    return h;
  }

  function start() {
    fetch(SRC).then(function (r) { if (!r.ok) throw new Error(SRC + ' ' + r.status); return r.json(); }).then(function (cfg) {
      mount('top', (cfg.top || []).some(function (a) { return a && a.active !== false; }) ? topHost() : null, cfg.top, cfg);
      document.querySelectorAll('[data-partner-slot="right"]').forEach(function (h) { mount('right', h, cfg.right, cfg); });
    }).catch(function (e) { if (window.console) console.warn('partners:', e.message); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
