/* Results.AG — portfólio: marcação gerada a partir de assets/js/projects.js,
   carrossel 3D, prévias ao vivo (iframe sob demanda) e visualizador interativo.
   O mesmo arquivo roda no navegador e no build (node) para pré-renderizar o HTML. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RSPortfolio = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------------- marcação (pura, sem DOM) ---------------- */
  var ARROW = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
  var EXPAND = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>';

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function host(u) { return String(u).replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, ''); }
  function list(projects) {
    return projects.filter(function (p) { return p.published !== false; })
      .slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  }
  function isOnline(p) { return !!(p.status && p.status.state === 'online'); }
  function canEmbed(p) { return !!(p.preview && p.preview.embed); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function picture(p, sizesDesk, sizesMob, lazy) {
    var f = p.fallback || {};
    var d = f.desk || [], m = f.mob || [];
    return '<picture>' +
      (m.length ? '<source media="(max-width: 700px)" srcset="' + esc(m[0]) + ' 390w, ' + esc(m[1] || m[0]) + ' 780w" sizes="' + sizesMob + '" width="390" height="844">' : '') +
      '<img src="' + esc(d[0]) + '" srcset="' + esc(d[0]) + ' 1280w, ' + esc(d[1] || d[0]) + ' 1920w" sizes="' + sizesDesk + '" width="1280" height="800" alt="' + esc(f.alt || p.name) + '"' + (lazy ? ' loading="lazy"' : '') + ' decoding="async" draggable="false">' +
      '</picture>';
  }

  function liveBtn(p, id) {
    var on = isOnline(p);
    return '<a class="btn btn-lg btn-green btn-live' + (on ? ' is-online' : '') + '"' + (id ? ' id="' + id + '"' : '') +
      ' href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">' +
      '<span class="live-dot" aria-hidden="true"' + (on ? '' : ' hidden') + '></span>' +
      '<span class="live-txt">' + (on ? 'Ao vivo' : 'Visitar site') + '</span>' + ARROW +
      '<span class="sr">' + esc(host(p.url)) + ' (abre em nova aba)</span></a>';
  }
  function exploreBtn(p, id) {
    return '<button class="btn btn-lg btn-line btn-explore" type="button"' + (id ? ' id="' + id + '"' : '') +
      ' data-explore="' + esc(p.slug) + '"' + (canEmbed(p) ? '' : ' hidden') + '>' + EXPAND +
      'Explorar prévia<span class="sr"> de ' + esc(p.name) + '</span></button>';
  }

  /* carrossel da home: N painéis (duplica quando há poucos projetos para fechar o cilindro) */
  function panelsFor(n) { return n >= 5 ? n : n * 2; }
  function renderCarousel(projects) {
    var ps = list(projects), n = ps.length, total = panelsFor(n), out = '';
    for (var k = 0; k < total; k++) {
      var p = ps[k % n], dup = k >= n;
      var o = Math.min(k, total - k);
      out += '<div class="cc-panel"' + (dup ? ' aria-hidden="true"' : '') + ' style="--i: ' + k + '; --o: ' + o + '">' +
        '<div class="cc-rise">' +
        '<button class="cc-card" data-k="' + k + '" type="button" tabindex="-1" aria-label="Trazer ' + esc(p.name) + ' para a frente">' +
        '<span class="cc-img"><span class="cc-fb">' + esc(host(p.url)) + '</span>' +
        picture(p, '(max-width: 700px) 60vw, min(640px, 56vw)', '60vw', true) +
        '<span class="cc-live" aria-hidden="true"></span></span>' +
        '<span class="cc-cap"><b>' + esc(p.name) + '</b><span>' + esc(host(p.url)) + '</span></span>' +
        '<span class="cc-shade"></span>' +
        '</button></div></div>';
    }
    return out;
  }
  function renderDots(projects) {
    return list(projects).map(function (p, i) {
      return '<button data-i="' + i + '" class="car-dot' + (i === 0 ? ' is-on' : '') + '" type="button" aria-label="Mostrar ' + esc(p.name) + '" aria-current="' + (i === 0 ? 'true' : 'false') + '"><i></i></button>';
    }).join('');
  }
  function renderInfo(projects) {
    var ps = list(projects), p = ps[0];
    return '<div>' +
      '<div class="work-top"><span class="work-n" id="cc-n">01 / ' + pad(ps.length) + '</span></div>' +
      '<h3 id="cc-name">' + esc(p.name) + '</h3>' +
      '<p class="work-seg" id="cc-seg">' + esc(p.category) + '</p>' +
      '</div>' +
      '<p class="work-desc" id="cc-desc">' + esc(p.desc) + '</p>' +
      '<div class="work-cta">' + liveBtn(p, 'cc-url') + exploreBtn(p, 'cc-explore') + '</div>';
  }

  /* página Projetos */
  function renderRows(projects) {
    return list(projects).map(function (p, i) {
      return '<article class="row' + (i % 2 ? ' flip' : '') + '" id="' + esc(p.slug) + '" aria-labelledby="p-' + esc(p.slug) + '">' +
        '<div class="row-media"><div class="work-media"><div class="frame">' +
        '<div class="frame-bar"><span></span><span></span><span></span><em>' + esc(host(p.url)) + '</em></div>' +
        '<div class="shot" data-slug="' + esc(p.slug) + '">' +
        picture(p, '(max-width: 900px) calc(100vw - 80px), 680px', 'calc(100vw - 80px)', true) +
        '<span class="shot-live" aria-hidden="true"></span>' +
        (canEmbed(p) ? '<button class="shot-act" type="button" data-explore="' + esc(p.slug) + '"><span class="shot-act-in">' + EXPAND + '<span class="shot-act-t">Explorar prévia</span></span><span class="sr"> de ' + esc(p.name) + '</span></button>' : '') +
        '</div></div></div></div>' +
        '<div class="row-copy">' +
        '<div class="work-top"><span class="work-n">' + pad(i + 1) + '</span></div>' +
        '<h2 id="p-' + esc(p.slug) + '">' + esc(p.name) + '</h2>' +
        '<p class="work-seg">' + esc(p.category) + '</p>' +
        '<p class="work-desc">' + esc(p.desc) + '</p>' +
        '<div class="work-cta">' + liveBtn(p) + exploreBtn(p) + '<span class="work-url">' + esc(host(p.url)) + '</span></div>' +
        '</div></article>';
    }).join('');
  }

  var api = { list: list, host: host, renderCarousel: renderCarousel, renderDots: renderDots, renderInfo: renderInfo, renderRows: renderRows, panelsFor: panelsFor };
  if (typeof window === 'undefined' || typeof document === 'undefined') return api;

  /* ---------------- navegador ---------------- */
  var reduce = false, fine = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function isFine() { try { return matchMedia('(hover: hover) and (pointer: fine)').matches; } catch (e) { return false; } }
  fine = isFine();
  function slowNet() {
    var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    return !!(c && (c.saveData || /(^|-)2g$|^3g$/.test(c.effectiveType || '')));
  }
  /* prévia passiva automática: só em telas largas, ponteiro fino e conexão boa */
  function autoLive() { return isFine() && window.innerWidth >= 1024 && !slowNet(); }

  var PROJ = list(window.RS_PROJECTS || []);
  var BY = {}; PROJ.forEach(function (p) { BY[p.slug] = p; });
  function src(p) { return p.previewUrl || p.url; }

  /* iframe passivo em escala (1280×800), um por contêiner */
  var LOAD_TIMEOUT = 15000;
  function mountLive(box, p, onState) {
    if (!box || !canEmbed(p) || box._frame) return;
    var f = document.createElement('iframe');
    f.className = 'live-frame';
    f.title = 'Prévia ao vivo do site ' + p.name;
    f.setAttribute('tabindex', '-1');
    f.setAttribute('aria-hidden', 'true');
    f.setAttribute('loading', 'lazy');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox');
    f.setAttribute('allow', 'autoplay \'none\'; camera \'none\'; microphone \'none\'; geolocation \'none\'; fullscreen \'none\'');
    var done = false;
    var t = setTimeout(function () { if (!done) { done = true; unmountLive(box); if (onState) onState('timeout'); } }, LOAD_TIMEOUT);
    f.addEventListener('load', function () {
      if (done || !box._frame) return; done = true; clearTimeout(t);
      /* pequeno atraso: deixa a abertura do site carregado assentar antes de mostrar */
      setTimeout(function () { if (box._frame === f) { box.classList.add('is-ready'); if (onState) onState('ready'); } }, 700);
    });
    f.addEventListener('error', function () { if (!done) { done = true; clearTimeout(t); unmountLive(box); if (onState) onState('error'); } });
    box._frame = f; box._timer = t;
    f.src = src(p);
    box.appendChild(f);
  }
  function unmountLive(box) {
    if (!box || !box._frame) return;
    var f = box._frame; box._frame = null; clearTimeout(box._timer);
    box.classList.remove('is-ready', 'is-active');
    setTimeout(function () { try { f.src = 'about:blank'; } catch (e) {} if (f.parentNode) f.parentNode.removeChild(f); }, reduce ? 0 : 450);
  }
  function scaleBox(box) {
    var w = box.clientWidth || 0;
    if (w) box.style.setProperty('--s', (w / 1280).toFixed(5));
  }

  /* ---------- visualizador interativo (um iframe por vez) ---------- */
  var viewer = null;
  function buildViewer() {
    var d = document.createElement('dialog');
    d.className = 'pv';
    d.setAttribute('aria-labelledby', 'pv-title');
    d.innerHTML =
      '<div class="pv-in">' +
      '<header class="pv-bar">' +
      '<div class="pv-id"><b id="pv-title"></b><span class="pv-host"></span></div>' +
      '<div class="pv-modes" role="group" aria-label="Formato da prévia">' +
      '<button type="button" data-mode="desk" aria-pressed="true">Computador</button>' +
      '<button type="button" data-mode="mob" aria-pressed="false">Celular</button></div>' +
      '<div class="pv-act"><span class="pv-slot"></span>' +
      '<button class="pv-close" type="button" aria-label="Fechar prévia"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path></svg></button></div>' +
      '</header>' +
      '<div class="pv-body"><div class="pv-stage"><div class="pv-device">' +
      '<div class="pv-shot"></div><div class="pv-frame"></div>' +
      '<p class="pv-msg" role="status" aria-live="polite"></p>' +
      '</div></div></div></div>';
    document.body.appendChild(d);
    var st = { el: d, p: null, mode: 'desk', frame: null, timer: 0, opener: null };
    var title = d.querySelector('#pv-title'), hostEl = d.querySelector('.pv-host'), slot = d.querySelector('.pv-slot');
    var shot = d.querySelector('.pv-shot'), box = d.querySelector('.pv-frame'), msg = d.querySelector('.pv-msg');
    var modes = d.querySelectorAll('.pv-modes button');
    var device = d.querySelector('.pv-device');

    function fit() {
      if (st.mode !== 'mob') { device.style.removeProperty('--ms'); return; }
      var stage = d.querySelector('.pv-stage');
      var h = stage.clientHeight - 8, w = stage.clientWidth - 8;
      var s = Math.min(1, h / 844, w / 390);
      device.style.setProperty('--ms', s.toFixed(4));
    }
    function setMode(m) {
      st.mode = m;
      d.classList.toggle('is-mob', m === 'mob');
      for (var i = 0; i < modes.length; i++) modes[i].setAttribute('aria-pressed', modes[i].getAttribute('data-mode') === m ? 'true' : 'false');
      fit();
    }
    function clear() {
      clearTimeout(st.timer);
      if (st.frame) { try { st.frame.src = 'about:blank'; } catch (e) {} if (st.frame.parentNode) st.frame.parentNode.removeChild(st.frame); st.frame = null; }
      d.classList.remove('is-ready', 'is-failed');
    }
    function load(p) {
      clear();
      var f = document.createElement('iframe');
      f.className = 'pv-iframe';
      f.title = 'Site ' + p.name + ' (prévia interativa)';
      f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox');
      f.setAttribute('allow', 'fullscreen');
      msg.textContent = 'Carregando ' + host(p.url) + '…';
      var ok = false;
      st.timer = setTimeout(function () {
        if (ok) return;
        d.classList.add('is-failed');
        msg.textContent = 'O site demorou para responder. Mostramos a captura real; use o botão Ao vivo para abrir o endereço.';
        clear(); d.classList.add('is-failed');
      }, LOAD_TIMEOUT);
      f.addEventListener('load', function () {
        if (st.frame !== f) return;
        ok = true; clearTimeout(st.timer);
        d.classList.add('is-ready'); msg.textContent = '';
      });
      st.frame = f; f.src = src(p); box.appendChild(f);
    }
    function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }
    function close() {
      if (!d.open) return;
      clear();
      try { d.close(); } catch (e) { d.removeAttribute('open'); }
      document.documentElement.classList.remove('pv-open');
      try { document.dispatchEvent(new CustomEvent('rs:viewer', { detail: false })); } catch (e) {}
      document.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', fit);
      if (st.opener && st.opener.focus) { try { st.opener.focus({ preventScroll: true }); } catch (e) { st.opener.focus(); } }
    }
    function open(p, opener) {
      st.p = p; st.opener = opener || document.activeElement;
      title.textContent = p.name; hostEl.textContent = host(p.url);
      slot.innerHTML = liveBtn(p).replace('btn-lg', 'btn-sm');
      var f = p.fallback || {};
      var mob = window.innerWidth <= 700;
      shot.innerHTML = picture(p, '100vw', '100vw', false);
      setMode(mob ? 'mob' : 'desk');
      d.classList.toggle('is-phone', mob);
      document.documentElement.classList.add('pv-open');
      try { document.dispatchEvent(new CustomEvent('rs:viewer', { detail: true })); } catch (e) {}
      if (typeof d.showModal === 'function') { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } }
      else d.setAttribute('open', '');
      document.addEventListener('keydown', onKey, true);
      window.addEventListener('resize', fit);
      load(p);
      var c = d.querySelector('.pv-close'); if (c) c.focus();
    }
    d.querySelector('.pv-close').addEventListener('click', close);
    d.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    d.addEventListener('click', function (e) { if (e.target === d) close(); });
    for (var i = 0; i < modes.length; i++) modes[i].addEventListener('click', function () { setMode(this.getAttribute('data-mode')); });
    st.open = open; st.close = close;
    return st;
  }
  function openViewer(slug, opener) {
    var p = BY[slug];
    if (!p) return;
    if (!canEmbed(p)) { window.open(p.url, '_blank', 'noopener'); return; }
    if (!viewer) viewer = buildViewer();
    viewer.open(p, opener);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-explore]');
    if (!b) return;
    e.preventDefault();
    openViewer(b.getAttribute('data-explore'), b);
  });

  /* imagens que falharem mostram o endereço no lugar */
  function guardImages(scope) {
    var imgs = scope.querySelectorAll('.cc-img img, .shot img');
    for (var i = 0; i < imgs.length; i++) {
      (function (img) {
        function fail() { img.style.visibility = 'hidden'; }
        if (img.complete && img.naturalWidth === 0 && img.currentSrc) fail();
        img.addEventListener('error', fail);
      })(imgs[i]);
    }
  }

  /* ---------- carrossel circular 3D ---------- */
  function initCarousel() {
    var stage = document.getElementById('cc-stage'), ring = document.getElementById('cc-ring');
    if (!stage || !ring || !PROJ.length) return;
    var N = PROJ.length;
    if (!ring.querySelector('.cc-card')) ring.innerHTML = renderCarousel(PROJ);
    var dotsBox = document.querySelector('.car-dots');
    if (dotsBox && dotsBox.querySelectorAll('.car-dot').length !== N) dotsBox.innerHTML = renderDots(PROJ);
    var info = document.querySelector('.cc-info');
    if (info && !document.getElementById('cc-url')) info.innerHTML = renderInfo(PROJ);
    guardImages(ring);

    var cards = Array.prototype.slice.call(ring.querySelectorAll('.cc-card'));
    var P = cards.length, STEP = 360 / P;
    stage.style.setProperty('--step', STEP + 'deg');
    cards.forEach(function (el) {
      el._shade = el.querySelector('.cc-shade'); el._img = el.querySelector('.cc-img img'); el._live = el.querySelector('.cc-live');
      el._p = PROJ[(parseInt(el.getAttribute('data-k'), 10) || 0) % N];
    });
    var elN = document.getElementById('cc-n'), elName = document.getElementById('cc-name'), elSeg = document.getElementById('cc-seg'), elDesc = document.getElementById('cc-desc'), elUrl = document.getElementById('cc-url'), elExp = document.getElementById('cc-explore');
    var dots = Array.prototype.slice.call(document.querySelectorAll('.car-dot[data-i]'));
    var btnPause = document.getElementById('cc-pause');
    var panels = cards.map(function (el) { return el.closest('.cc-panel'); });
    var PERSP = 1800;
    var A = 0, R = 560, target = null, v = 0, hover = false, kbd = false, drag = null, justDragged = false;
    var paused = reduce, visible = true, rafId = 0, lastInteract = 0, front = 0, frontPanel = 0;
    var liveTimer = 0, liveCard = null;

    function norm(a) { return ((a % 360) + 540) % 360 - 180; }
    function measure() {
      var w = ring.offsetWidth || 600;
      R = Math.round((w / 2) / Math.tan(Math.PI / P) + w * 0.06);
      stage.style.setProperty('--R', R + 'px');
      var pv = parseFloat(getComputedStyle(stage).perspective); PERSP = pv > 0 ? pv : 1800;
      stage.style.setProperty('--s', (w / 1280).toFixed(5));
      apply();
    }
    function setFront(f) {
      front = f;
      var p = PROJ[f], on = isOnline(p);
      if (elN) elN.textContent = pad(f + 1) + ' / ' + pad(N);
      if (elName) elName.textContent = p.name;
      if (elSeg) elSeg.textContent = p.category;
      if (elDesc) elDesc.textContent = p.desc;
      if (elUrl) {
        elUrl.href = p.url;
        elUrl.classList.toggle('is-online', on);
        var dot = elUrl.querySelector('.live-dot'); if (dot) dot.hidden = !on;
        var tx = elUrl.querySelector('.live-txt'); if (tx) tx.textContent = on ? 'Ao vivo' : 'Visitar site';
        var sr = elUrl.querySelector('.sr'); if (sr) sr.textContent = host(p.url) + ' (abre em nova aba)';
      }
      if (elExp) {
        elExp.hidden = !canEmbed(p);
        elExp.setAttribute('data-explore', p.slug);
        var s2 = elExp.querySelector('.sr'); if (s2) s2.textContent = ' de ' + p.name;
      }
      dots.forEach(function (d, i) { d.classList.toggle('is-on', i === f); d.setAttribute('aria-current', i === f ? 'true' : 'false'); });
    }
    /* prévia ao vivo no cartão da frente: só quando o carrossel está parado
       (mouse em cima, pausado, teclado ou movimento reduzido) */
    function wantLive() { return visible && !document.hidden && !document.documentElement.classList.contains('pv-open') && autoLive() && (hover || paused || kbd || reduce) && target == null && !drag; }
    function scheduleLive() {
      clearTimeout(liveTimer);
      var card = cards[frontPanel];
      if (liveCard && liveCard !== card) { unmountLive(liveCard._live); liveCard.classList.remove('is-live'); liveCard = null; }
      if (!wantLive()) {
        if (liveCard && !(hover || paused || kbd || reduce)) { /* mantém enquanto parado */ }
        return;
      }
      if (!card || !canEmbed(card._p) || (liveCard === card)) return;
      liveTimer = setTimeout(function () {
        if (!wantLive() || cards[frontPanel] !== card) return;
        liveCard = card; card.classList.add('is-live');
        mountLive(card._live, card._p, function (s) { if (s !== 'ready') { card.classList.remove('is-live'); if (liveCard === card) liveCard = null; } });
      }, 650);
    }
    function dropLive() {
      clearTimeout(liveTimer);
      if (liveCard) { unmountLive(liveCard._live); liveCard.classList.remove('is-live'); liveCard = null; }
    }
    function apply() {
      /* cada painel recebe a própria transformação (sem depender de preserve-3d, que o Safari achata) */
      for (var k = 0; k < P; k++) {
        var el = cards[k];
        var rel = norm(A + k * STEP), rad = rel * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad);
        var pn = panels[k];
        if (pn) {
          pn.style.transform = 'perspective(' + PERSP + 'px) translate3d(' + (R * s).toFixed(2) + 'px,0,' + (R * c - R).toFixed(2) + 'px) rotateY(' + rel.toFixed(3) + 'deg)';
          pn.style.zIndex = String(Math.round((c + 1) * 50));
          var back = c < -0.02;
          if (pn._back !== back) { pn._back = back; pn.style.visibility = back ? 'hidden' : ''; }
        }
        el.style.transform = 'scale(' + (1 - 0.15 * (1 - c) / 2).toFixed(4) + ')';
        if (el._shade) el._shade.style.opacity = Math.min(0.85, 0.45 * (1 - c) * 1.25).toFixed(3);
        if (el._img) el._img.style.transform = 'translateX(' + (-s * 2.2).toFixed(2) + '%)';
        var f = Math.abs(rel) < STEP / 2 ? '1' : '0';
        if (el.dataset.front !== f) el.dataset.front = f;
      }
      var fp = ((Math.round(-A / STEP) % P) + P) % P;
      if (fp !== frontPanel) { frontPanel = fp; dropLive(); }
      var fr = fp % N;
      if (fr !== front) setFront(fr);
    }
    function step(dt, now) {
      if (drag && drag.moved) { v = 0; }
      else if (target != null) {
        A = reduce ? target : A + (target - A) * Math.min(1, dt * 5);
        if (Math.abs(target - A) < 0.02) { A = target; target = null; scheduleLive(); }
        v = 0;
      } else {
        var drift = !paused && !hover && !kbd && !reduce && (now - lastInteract) > 3500;
        v += ((drift ? 8 : 0) - v) * Math.min(1, dt * 1.4);
        A += v * dt;
        if (!drift && Math.abs(v) < 0.5) { var sA = Math.round(A / STEP) * STEP; if (Math.abs(sA - A) > 0.02) target = sA; }
      }
      apply();
      return target != null || (drag && drag.moved) || Math.abs(v) > 0.01 || (!paused && !hover && !kbd && !reduce);
    }
    function start() {
      if (rafId) return;
      var last = performance.now();
      function loop(now) {
        rafId = 0;
        var dt = Math.min(0.05, (now - last) / 1000); last = now;
        var more = step(dt, now);
        /* para o loop quando nada se move (economiza CPU/bateria) */
        if (visible && !document.hidden && more) rafId = requestAnimationFrame(loop);
      }
      rafId = requestAnimationFrame(loop);
    }
    function go(t) { target = t; lastInteract = performance.now(); start(); }
    function base() { return target != null ? target : Math.round(A / STEP) * STEP; }
    function goProject(i) {
      var best = null;
      for (var k = i; k < P; k += N) { var d = norm(-k * STEP - A); if (best == null || Math.abs(d) < Math.abs(best)) best = d; }
      go(A + best);
    }

    cards.forEach(function (el) {
      var k = parseInt(el.getAttribute('data-k'), 10) || 0;
      el.addEventListener('click', function () {
        if (justDragged) return;
        if (k === frontPanel && Math.abs(norm(A + k * STEP)) < 1) { if (canEmbed(el._p)) openViewer(el._p.slug, el); return; }
        go(A + norm(-k * STEP - A));
      });
    });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { goProject(i); }); });
    var prev = document.getElementById('cc-prev'), next = document.getElementById('cc-next');
    if (prev) prev.addEventListener('click', function () { go(base() + STEP); });
    if (next) next.addEventListener('click', function () { go(base() - STEP); });
    function syncPause() {
      if (!btnPause) return;
      btnPause.classList.toggle('is-paused', paused);
      btnPause.setAttribute('aria-label', paused ? 'Retomar rotação automática' : 'Pausar rotação automática');
    }
    if (btnPause) btnPause.addEventListener('click', function () { paused = !paused; lastInteract = 0; syncPause(); start(); if (paused) scheduleLive(); else dropLive(); });
    syncPause();

    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(base() - STEP); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(base() + STEP); }
    });
    stage.addEventListener('focus', function () { kbd = true; scheduleLive(); });
    stage.addEventListener('blur', function () { kbd = false; });
    stage.addEventListener('mouseenter', function () { hover = true; start(); scheduleLive(); });
    stage.addEventListener('mouseleave', function () { hover = false; lastInteract = performance.now() - 2500; start(); if (!paused && !kbd && !reduce) dropLive(); });
    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId, A0: A, moved: false };
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 7) return;
        if (Math.abs(e.clientY - drag.y) > Math.abs(dx)) { drag = null; return; }
        drag.moved = true; target = null; dropLive();
        try { stage.setPointerCapture(drag.id); } catch (x) {}
        stage.classList.add('is-drag');
      }
      A = drag.A0 + dx * (2 * STEP / (ring.offsetWidth || 600));
      lastInteract = performance.now();
      start();
    });
    function up() {
      var d = drag; drag = null;
      if (!d || !d.moved) return;
      justDragged = true; setTimeout(function () { justDragged = false; }, 80);
      stage.classList.remove('is-drag');
      go(Math.round(A / STEP) * STEP);
    }
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    var rz = 0;
    window.addEventListener('resize', function () { cancelAnimationFrame(rz); rz = requestAnimationFrame(measure); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); else dropLive(); });

    document.addEventListener('rs:viewer', function (e) { if (e.detail) dropLive(); else scheduleLive(); });
    measure();
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        visible = !!(entries[0] && entries[0].isIntersecting);
        if (visible) {
          if (!stage.classList.contains('is-in')) { stage.classList.add('is-in'); lastInteract = performance.now() - 1500; }
          start(); scheduleLive();
        } else dropLive();
      }, { threshold: 0.12 });
      io.observe(stage);
    } else { stage.classList.add('is-in'); start(); }
  }

  /* ---------- página Projetos: prévias passivas sob demanda ---------- */
  function initRows() {
    var host_ = document.getElementById('proj-rows');
    if (!host_) return;
    if (!host_.querySelector('.row')) host_.innerHTML = renderRows(PROJ);
    guardImages(host_);
    var shots = Array.prototype.slice.call(host_.querySelectorAll('.shot[data-slug]'));
    var MAX_LIVE = 2, live = [];
    function boxOf(s) { return s.querySelector('.shot-live'); }
    function stop(s) {
      unmountLive(boxOf(s)); s.classList.remove('is-live', 'is-active');
      live = live.filter(function (x) { return x !== s; });
    }
    function startShot(s) {
      if (!autoLive() || document.documentElement.classList.contains('pv-open')) return;
      var p = BY[s.getAttribute('data-slug')];
      if (!p || !canEmbed(p) || live.indexOf(s) >= 0) return;
      while (live.length >= MAX_LIVE) stop(live[0]);
      live.push(s); s.classList.add('is-live');
      scaleBox(boxOf(s));
      mountLive(boxOf(s), p, function (st) { if (st !== 'ready') stop(s); });
    }
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(function (es) { es.forEach(function (e) { var b = boxOf(e.target); if (b) scaleBox(b); }); });
      shots.forEach(function (s) { ro.observe(s); });
    }
    shots.forEach(function (s) { var b = boxOf(s); if (b) scaleBox(b); });

    /* clique no preview (desktop): interação no próprio cartão; sai ao tirar o mouse ou com Esc */
    shots.forEach(function (s) {
      var act = s.querySelector('.shot-act');
      if (!act) return;
      act.addEventListener('click', function (e) {
        var box = boxOf(s);
        if (isFine() && box && box.classList.contains('is-ready')) {
          e.preventDefault(); e.stopPropagation();
          s.classList.add('is-active'); box.classList.add('is-active');
          var f = box.querySelector('iframe'); if (f) { f.removeAttribute('aria-hidden'); f.setAttribute('tabindex', '0'); try { f.focus(); } catch (x) {} }
        }
      }, true);
      s.addEventListener('mouseleave', function () { deactivate(s); });
    });
    function deactivate(s) {
      if (!s.classList.contains('is-active')) return;
      s.classList.remove('is-active');
      var box = boxOf(s); if (!box) return;
      box.classList.remove('is-active');
      var f = box.querySelector('iframe'); if (f) { f.setAttribute('aria-hidden', 'true'); f.setAttribute('tabindex', '-1'); }
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shots.forEach(deactivate); });

    if (!('IntersectionObserver' in window)) return;
    var near = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var s = e.target;
        if (e.isIntersecting && e.intersectionRatio >= 0.35) {
          clearTimeout(s._t);
          s._t = setTimeout(function () { startShot(s); }, 500);
        } else if (!e.isIntersecting) { clearTimeout(s._t); stop(s); }
        else clearTimeout(s._t);
      });
    }, { threshold: [0, 0.35, 0.6] });
    shots.forEach(function (s) { near.observe(s); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) live.slice().forEach(stop); });
    document.addEventListener('rs:viewer', function (e) { if (e.detail) live.slice().forEach(stop); });
  }

  function boot() { initCarousel(); initRows(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  api.openViewer = openViewer;
  return api;
});
