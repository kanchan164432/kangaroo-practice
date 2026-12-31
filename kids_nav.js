// Fun Zone navigation tidy-up: counts on the age tiles, and a "More" menu so the header has only a few buttons.
(function () {
  'use strict';
  var hdr = document.querySelector('header'); if (!hdr || !document.getElementById('side')) return;
  var css = document.createElement('style');
  css.textContent =
    '#side .age{position:relative;padding-right:52px}.kn-ct{position:absolute;right:10px;top:50%;transform:translateY(-50%);background:#ffffff40;border-radius:14px;padding:2px 10px;font-size:15px;font-weight:800;line-height:1.3}' +
    '.menu .big{position:relative}.menu .big .kn-ct{right:14px;top:14px;transform:none;font-size:18px;background:#ffffff40;padding:3px 12px}' +
    '.kn-sub{display:inline-block;margin:0 0 8px;background:#33316b;color:#fff;font-weight:800;border-radius:16px;padding:4px 14px;font-size:16px}' +
    '@media(max-width:760px){#side .age{padding-right:12px}#side .kn-ct{position:static;transform:none;margin-left:8px;display:inline-block}}' +
    '#kn-mb{font-size:28px;font-weight:800;color:#33316b}' +
    '#kn-more{position:fixed;right:8px;z-index:2147482000;background:#fff;color:#1f2a6b;border-radius:18px;box-shadow:0 6px 20px #0004;padding:8px;display:none;flex-direction:column;gap:4px;min-width:230px;max-height:calc(100vh - 90px);overflow:auto}' +
    '#kn-more.on{display:flex}' +
    '#kn-more button{display:flex!important;align-items:center;gap:12px;width:100%!important;height:auto!important;min-height:48px;border-radius:12px!important;box-shadow:none!important;background:#f3f5ff!important;color:#1f2a6b!important;font-size:22px!important;padding:6px 12px;text-align:left;border:0;cursor:pointer}' +
    '#kn-more button::after{content:attr(data-lbl);font:700 16px system-ui,sans-serif}' +
    'html.kz-dark #kn-more{background:#2b3170;color:#fff}html.kz-dark #kn-more button{background:#3a4190!important;color:#fff!important}';
  document.head.appendChild(css);

  // ---- counts ----
  function countFor(id) { try { return bandGames(id).filter(function (g) { return !window.FZ_HIDDEN.includes(String(g[1]).trim()); }).length; } catch (e) { return 0; } }
  function badge(el, n) { var s = el.querySelector(':scope > .kn-ct'); if (!s) { s = document.createElement('span'); s.className = 'kn-ct'; s.setAttribute('aria-label', n + ' games'); el.appendChild(s); } s.textContent = n; s.setAttribute('aria-label', n + ' games'); }
  function counts() {
    document.querySelectorAll('#side .age').forEach(function (b) { badge(b, countFor(+b.dataset.b)); });
    document.querySelectorAll('.menu .big[data-a]').forEach(function (b) { badge(b, countFor(+b.dataset.a)); });
  }
  var ageMenu0 = window.ageMenu;
  if (typeof ageMenu0 === 'function') { try { ageMenu = function () { ageMenu0(); counts(); }; } catch (e) {} }
  var showBand0 = window.showBand;
  if (typeof showBand0 === 'function') {
    try { showBand = function (id, all) {
      showBand0(id, all); counts();
      if (all) return;
      var h = app.querySelector('h1'); if (h && !app.querySelector('.kn-sub')) { var d = document.createElement('div'); d.className = 'kn-sub'; d.textContent = countFor(id) + ' games'; h.insertAdjacentElement('afterend', d); }
    }; } catch (e) {}
  }
  // re-point the side buttons at the wrapped showBand
  document.querySelectorAll('#side .age').forEach(function (b) { b.onclick = function () { showBand(+b.dataset.b); }; });
  var hm = document.getElementById('home'); if (hm) hm.onclick = function () { band === null ? ageMenu() : showBand(band); };
  counts();

  // ---- More menu ----
  var MOVE = ['fb', 'sh', 'hp', 'kz-fs', 'lb', 'nm', 'kz-bk', 'kz-in', 'snd', 'kz-theme'];
  var mb = document.createElement('button'); mb.id = 'kn-mb'; mb.type = 'button'; mb.setAttribute('aria-label', 'More buttons'); mb.setAttribute('aria-expanded', 'false'); mb.textContent = '⋯';
  var menu = document.createElement('div'); menu.id = 'kn-more'; menu.setAttribute('role', 'group'); menu.setAttribute('aria-label', 'More');
  hdr.appendChild(mb); document.body.appendChild(menu);
  function pull() {
    MOVE.forEach(function (id) {
      var e = document.getElementById(id); if (!e || e.parentNode === menu) return;
      e.setAttribute('data-lbl', e.getAttribute('aria-label') || e.title || id); menu.appendChild(e);
    });
    var ctl = document.querySelector('.kz-ctl'); if (ctl && ctl.parentNode === hdr && ctl.nextSibling !== mb) hdr.insertBefore(ctl, mb);
    if (mb.parentNode === hdr && hdr.lastElementChild !== mb) hdr.appendChild(mb);
  }
  function close() { menu.classList.remove('on'); mb.setAttribute('aria-expanded', 'false'); }
  mb.onclick = function (ev) { ev.stopPropagation(); var on = !menu.classList.contains('on'); pull(); menu.classList.toggle('on', on); mb.setAttribute('aria-expanded', String(on)); if (on) menu.style.top = (hdr.getBoundingClientRect().bottom + 4) + 'px'; };
  menu.addEventListener('click', function (e) { if (e.target.closest('button')) setTimeout(close, 0); });
  document.addEventListener('click', function (e) { if (!menu.contains(e.target) && e.target !== mb) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  // wait until the deferred scripts (polish.js, music.js) have built their buttons, so they can find #snd where they expect it
  function startPull() { pull(); new MutationObserver(pull).observe(hdr, { childList: true, subtree: true }); setTimeout(pull, 600); setTimeout(pull, 2000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(startPull, 0); }); else setTimeout(startPull, 0);
})();
