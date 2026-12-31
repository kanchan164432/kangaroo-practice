// Play mode: while a game is open, hide the page around it (header, links, side menu, extras) so the game fills the screen.
// A slim bar stays on top: back to the menu, rules, sound, full screen (the browser's own), and "Show page".
(function () {
  var de = document.documentElement, app = document.getElementById('app'); if (!app) return;
  var css = document.createElement('style'); css.id = 'kp-style';
  css.textContent =
    '#kp-bar{display:none}html.kz-pm #kp-bar{display:flex;position:fixed;top:0;left:0;right:0;height:46px;z-index:60;align-items:center;gap:6px;padding:0 8px;background:#33316b;color:#fff;box-shadow:0 2px 8px #0004;font-family:system-ui,sans-serif}'
    + '#kp-bar b{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:15px}'
    + '#kp-bar button:disabled{opacity:.4}#kp-bar button{font:700 14px system-ui,sans-serif;min-width:34px;height:34px;border:0;border-radius:10px;background:#fff;color:#33316b;cursor:pointer;padding:0 10px;touch-action:manipulation}'
    + 'html.kz-pm body{padding-top:46px}html.kz-pm #gzm{display:none}#kp-zl{min-width:52px!important;font-size:12px!important;padding:0 4px!important}'
    + 'html.kz-pm header,html.kz-pm .kp-ft,html.kz-pm body>p,html.kz-pm #side,html.kz-pm #kz-strip,html.kz-pm #kz-rel,html.kz-pm #kz-learn,html.kz-pm #pr-credit,html.kz-pm .kz-pop,html.kz-pm .kn-sub,html.kz-pm #app>h1:first-child,html.kz-pm .n6-box>h1,html.kz-pm .tw-box>h1,html.kz-pm .n3-box>h1,html.kz-pm [class$="-ins"]{display:none!important}'
    + 'html.kz-pm.kp-rules [class$="-ins"]{display:block!important;position:fixed;top:52px;left:8px;right:8px;z-index:70;background:#fff;color:#222;padding:12px 14px;border-radius:12px;box-shadow:0 6px 20px #0006;text-align:left;font-size:15px}'
    + 'html.kz-pm .n3-box{max-width:min(1100px,100%)}html.kz-pm .n3-fc .n3-c,html.kz-pm .n3-fc .n3-em,html.kz-pm .n3-top .n3-c,html.kz-pm .n3-top .n3-em{--h:clamp(56px,min(11vw,13vh),104px);--f:clamp(12px,min(3vw,3.4vh),22px)}html.kz-pm .n3-fc .n3-col.cl .n3-c{margin-top:calc(var(--h) * -1 + clamp(16px,min(3.6vw,4.4vh),34px))}html.kz-pm .n3-fc .n3-col.cl .n3-c:first-child{margin-top:0}'
    + 'html.kz-pm #layout{display:block;max-width:none;margin:0}html.kz-pm .wrap{max-width:none;padding:6px 6px 14px}'
    + 'html.kz-pm .n6-box,html.kz-pm .tw-box{max-width:min(1100px,100%)}'
    + '#kp-list{display:none}html.kz-pm.kp-hasl #kp-list{display:flex;flex-direction:column;gap:6px;position:fixed;left:0;top:46px;bottom:0;width:74px;overflow-y:auto;overflow-x:hidden;padding:8px 5px;background:#33316bf2;z-index:55;-webkit-overflow-scrolling:touch}'
    + '#kp-list button{display:flex;flex-direction:column;align-items:center;gap:2px;border:0;border-radius:12px;background:#ffffff1f;color:#fff;padding:6px 2px;cursor:pointer;font:600 10px/1.1 system-ui,sans-serif;touch-action:manipulation}#kp-list button span{font-size:26px;line-height:1}#kp-list button.on{background:#fff;color:#33316b;box-shadow:0 0 0 3px #fab005}#kp-list button small{max-width:64px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + 'html.kz-pm.kp-hasl #layout{margin-left:74px}html.kz-pm.kp-hasl .kc-pegs{max-width:100%}'
    + '@media(max-width:520px){#kp-bar .kp-t{display:none}html.kz-pm.kp-hasl #kp-list{width:58px}#kp-list button small{display:none}html.kz-pm.kp-hasl #layout{margin-left:58px}}';
  document.head.appendChild(css);
  var bar = document.createElement('div'); bar.id = 'kp-bar';
  bar.innerHTML = '<button type="button" id="kp-m" aria-label="Back to the games menu">⬅ Menu</button><b id="kp-t"></b>'
    + '<button type="button" id="kp-r" aria-label="Rules">📖</button><button type="button" id="kp-s" aria-label="Sound">🔊</button><button type="button" id="kp-zm" aria-label="Zoom out, make the game smaller" title="Smaller">−</button><button type="button" id="kp-zl" aria-label="Reset zoom" title="Reset zoom">100%</button><button type="button" id="kp-zp" aria-label="Zoom in, make the game bigger" title="Bigger">+</button><button type="button" id="kp-x" aria-label="Show the page around the game">▢</button><button type="button" id="kp-f" aria-label="Full screen" title="Full screen">⛶</button>';
  document.body.appendChild(bar);
  window.KZoomUpd = function (pc, mx, mn) { var l = document.getElementById('kp-zl'); if (l) l.textContent = pc + '%'; var a = document.getElementById('kp-zp'), b = document.getElementById('kp-zm'); if (a) a.disabled = mx; if (b) b.disabled = mn; };
  document.getElementById('kp-zp').onclick = function () { if (window.KZoom) KZoom.step(1); };
  document.getElementById('kp-zm').onclick = function () { if (window.KZoom) KZoom.step(-1); };
  document.getElementById('kp-zl').onclick = function () { if (window.KZoom) { var n = 0; while (KZoom.pct() !== 100 && n++ < 10) KZoom.step(KZoom.pct() > 100 ? -1 : 1); } };
  if (window.KZoom) window.KZoomUpd(KZoom.pct(), false, false);
  var list = document.createElement('div'); list.id = 'kp-list'; list.setAttribute('aria-label', 'Games for this age'); document.body.appendChild(list); var listKey = '';
  var drawList = function (g) {
    var m = /^#play=(\d+)\|/.exec(decodeURIComponent(location.hash)), b = m ? +m[1] : -1, ok = g && on && b >= 0 && b <= 3 && typeof bandGames === 'function';
    de.classList.toggle('kp-hasl', !!ok); if (!ok) { listKey = ''; return; }
    var cur = decodeURIComponent(location.hash.slice(6)).split('|').slice(1).join('|').trim().toLowerCase();
    if (listKey !== b + '|' + cur) {
      listKey = b + '|' + cur; var hid = window.FZ_HIDDEN || [];
      list.innerHTML = bandGames(b).filter(function (x) { return hid.indexOf(String(x[1]).trim()) < 0; }).map(function (x) { var n = String(x[1]).trim(); return '<button type="button" data-n="' + n.replace(/"/g, '&quot;') + '" title="' + n.replace(/"/g, '&quot;') + '"' + (n.toLowerCase() === cur ? ' class="on"' : '') + '><span>' + x[0] + '</span><small>' + n + '</small></button>'; }).join('');
      list.querySelectorAll('button').forEach(function (bt) { bt.onclick = function () { if (bt.classList.contains('on')) return; location.hash = '#play=' + encodeURIComponent(b + '|' + bt.dataset.n); }; });
      var on1 = list.querySelector('.on'); if (on1 && on1.scrollIntoView) on1.scrollIntoView({ block: 'nearest' });
    }
  };
  var pref = true, lastKey = '', on = false;
  var inGame = function () { return /^#play=/.test(location.hash) && !app.querySelector('.menu .big') && !app.querySelector('.kz'); };
  var fsOK = !!(de.requestFullscreen || de.webkitRequestFullscreen), isFs = function () { return !!(document.fullscreenElement || document.webkitFullscreenElement); };
  var fb = function () { var f = document.getElementById('kp-f'); if (f) { f.textContent = isFs() ? '✕' : '⛶'; f.title = isFs() ? 'Leave full screen' : 'Full screen'; } };
  document.addEventListener('fullscreenchange', fb); document.addEventListener('webkitfullscreenchange', fb);
  var click = function (id) { var e = document.getElementById(id); if (e) e.click(); };
  var upd = function () {
    var g = inGame();
    if (g && location.hash !== lastKey) { lastKey = location.hash; pref = true; de.classList.remove('kp-rules'); }
    if (!g) lastKey = '';
    var want = g && pref;
    if (want !== on) { on = want; de.classList.toggle('kz-pm', on); window.scrollTo(0, 0); }
    if (g) { var h = decodeURIComponent(location.hash.slice(6)).split('|'); document.getElementById('kp-t').textContent = h[1] || ''; }
    drawList(g);
    var x = document.getElementById('kp-x'); if (x) x.title = 'Show the page around the game';
    var r = document.getElementById('kp-r'); if (r) r.style.display = (document.getElementById('hp') || app.querySelector('#n6-h-r,#tw-r,[class$="-ins"]')) ? '' : 'none';
  };
  var q = false, sched = function () { if (q) return; q = true; requestAnimationFrame(function () { q = false; upd(); }); };
  new MutationObserver(sched).observe(app, { childList: true, subtree: true });
  addEventListener('hashchange', sched); addEventListener('popstate', sched);
  document.getElementById('kp-m').onclick = function () {
    pref = true; var a = document.querySelector('#side .age.on'); if (a) a.click(); else click('home');
    setTimeout(sched, 50);
  };
  document.getElementById('kp-r').onclick = function () { var n = app.querySelector('#n6-h-r,#tw-r'); if (n) n.click(); else if (app.querySelector('[class$="-ins"]')) de.classList.toggle('kp-rules'); else click('hp'); };
  document.getElementById('kp-s').onclick = function () { click('snd'); };
  document.getElementById('kp-x').onclick = function () { pref = false; sched(); };
  document.getElementById('kp-f').onclick = function () {
    if (!fsOK) { pref = true; sched(); return; }
    try { if (isFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { var r = (de.requestFullscreen || de.webkitRequestFullscreen).call(de); if (r && r.catch) r.catch(function () {}); } } catch (e) {}
  };
  // when the page is shown again, a small button brings play mode back
  var back = document.createElement('button'); back.type = 'button'; back.id = 'kp-back'; back.textContent = '⤢ Play mode';
  back.style.cssText = 'display:none;position:fixed;right:10px;bottom:56px;z-index:60;font:700 14px system-ui,sans-serif;border:0;border-radius:20px;background:#33316b;color:#fff;padding:9px 14px;box-shadow:0 3px 10px #0005;cursor:pointer';
  document.body.appendChild(back);
  back.onclick = function () { pref = true; sched(); };
  setInterval(function () { back.style.display = (inGame() && !pref) ? '' : 'none'; }, 400);
  sched();
})();
