/* Results.AG — interações do site (menu, abertura, formulário, barra do WhatsApp) */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var WA = 'https://wa.me/5581992777571?text=';

  /* ---------- abertura (só na home, uma vez por visita) ---------- */
  function initIntro() {
    var btn = document.getElementById('rg-intro');
    if (!btn) return;
    if (!root.classList.contains('rg-intro-on') || typeof window.RGIntro !== 'function') {
      root.classList.remove('rg-intro-on');
      btn.remove();
      return;
    }
    btn.hidden = false;
    var ended = false;
    function reveal() { root.classList.remove('rg-intro-on'); }
    function done() {
      if (ended) return; ended = true;
      reveal();
      try { sessionStorage.setItem('rsIntro', '1'); } catch (e) {}
      if (btn.parentNode) btn.parentNode.removeChild(btn);
    }
    setTimeout(done, 8000);
    window.RGIntro(btn, { reveal: reveal, done: done });
  }

  /* ---------- menu do celular ---------- */
  function initMenu() {
    var burger = document.querySelector('.burger');
    var menu = document.getElementById('menu');
    var scrim = document.querySelector('.menu-scrim');
    if (!burger || !menu) return;
    function set(open) {
      menu.hidden = !open;
      if (scrim) scrim.hidden = !open;
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    }
    burger.addEventListener('click', function (e) { e.stopPropagation(); set(menu.hidden); });
    if (scrim) scrim.addEventListener('click', function () { set(false); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { set(false); burger.focus(); } });
  }

  /* ---------- barra fixa do WhatsApp (celular) ---------- */
  function initDock() {
    var dock = document.querySelector('.dock');
    if (!dock) return;
    var ticking = false;
    function check() {
      ticking = false;
      var de = document.scrollingElement || document.documentElement;
      var y = window.scrollY || de.scrollTop || 0;
      var left = de.scrollHeight - y - window.innerHeight;
      dock.classList.toggle('is-on', y > 520 && left > 1100);
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(check); } }, { passive: true });
    check();
  }

  /* ---------- formulário de orçamento → WhatsApp ---------- */
  function initForm() {
    var form = document.getElementById('orcamento');
    if (!form) return;
    var nome = form.querySelector('input[name="nome"]');
    var msg = form.querySelector('textarea[name="mensagem"]');
    var err = form.querySelector('.field-err');
    function showErr(on) {
      if (err) err.hidden = !on;
      if (nome) { nome.classList.toggle('is-err', on); nome.setAttribute('aria-invalid', on ? 'true' : 'false'); }
    }
    if (nome) nome.addEventListener('input', function () { if (nome.value.trim()) showErr(false); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = nome ? nome.value.trim() : '';
      if (!n) { showErr(true); if (nome) nome.focus(); return; }
      var tipoEl = form.querySelector('input[name="tipo"]:checked');
      var text = 'Olá! Quero criar meu site com a Results.AG.\n\nNome: ' + n + '\nPreciso de: ' + (tipoEl ? tipoEl.value : 'Site institucional');
      if (msg && msg.value.trim()) text += '\nSobre o projeto: ' + msg.value.trim();
      window.open(WA + encodeURIComponent(text), '_blank', 'noopener');
    });
    document.querySelectorAll('[data-tipo]').forEach(function (a) {
      a.addEventListener('click', function () {
        var v = a.getAttribute('data-tipo');
        var r = form.querySelector('input[name="tipo"][value="' + v + '"]');
        if (r) r.checked = true;
      });
    });
  }

  /* carrossel e prévias dos projetos: ver assets/js/portfolio.js */

  function boot() {
    initIntro();
    initMenu();
    initDock();
    initForm();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
