// Play mode: while a game is open, hide the page around it (header, links, side menu, extras) so the game fills the screen.
// A slim bar stays on top: back to the menu, rules, sound, full screen (the browser's own), and "Show page".
(function () {
  var de = document.documentElement, app = document.getElementById('app'); if (!app) return;
  var css = document.createElement('style'); css.id = 'kp-style';
  css.textContent =
    '#kp-bar{display:none}html.kz-pm #kp-bar{display:flex;position:fixed;top:0;left:0;right:0;height:46px;z-index:60;align-items:center;gap:6px;padding:0 8px;background:#33316b;color:#fff;box-shadow:0 2px 8px #0004;font-family:system-ui,sans-serif}'
    + '#kp-bar b{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:15px}'
    + '#kp-bar button{font:700 14px system-ui,sans-serif;min-width:38px;height:34px;border:0;border-radius:10px;background:#fff;color:#33316b;cursor:pointer;padding:0 10px;touch-action:manipulation}'
    + 'html.kz-pm body{padding-top:46px}'
    + 'html.kz-pm header,html.kz-pm .kp-ft,html.kz-pm body>p,html.kz-pm #side,html.kz-pm #kz-strip,html.kz-pm #kz-rel,html.kz-pm #kz-learn,html.kz-pm #pr-credit,html.kz-pm .kz-pop,html.kz-pm .kn-sub,html.kz-pm #app>h1:first-child,html.kz-pm .n6-box>h1,html.kz-pm .n3-box>h1,html.kz-pm [class$="-ins"]{display:none!important}'
    + 'html.kz-pm.kp-rules [class$="-ins"]{display:block!important;position:fixed;top:52px;left:8px;right:8px;z-index:70;background:#fff;color:#222;padding:12px 14px;border-radius:12px;box-shadow:0 6px 20px #0006;text-align:left;font-size:15px}'
    + 'html.kz-pm .n3-box{max-width:min(1100px,100%)}html.kz-pm .n3-fc .n3-c,html.kz-pm .n3-fc .n3-em,html.kz-pm .n3-top .n3-c,html.kz-pm .n3-top .n3-em{--h:clamp(56px,min(11vw,13vh),104px);--f:clamp(12px,min(3vw,3.4vh),22px)}html.kz-pm .n3-fc .n3-col.cl .n3-c{margin-top:calc(var(--h) * -1 + clamp(16px,min(3.6vw,4.4vh),34px))}html.kz-pm .n3-fc .n3-col.cl .n3-c:first-child{margin-top:0}'
    + 'html.kz-pm #layout{display:block;max-width:none;margin:0}html.kz-pm .wrap{max-width:none;padding:6px 6px 14px}'
    + 'html.kz-pm .n6-box{max-width:min(1100px,100%)}'
    + '@media(max-width:520px){#kp-bar .kp-t{display:none}}';
  document.head.appendChild(css);
  var bar = document.createElement('div'); bar.id = 'kp-bar';
  bar.innerHTML = '<button type="button" id="kp-m" aria-label="Back to the games menu">⬅ Menu</button><b id="kp-t"></b>'
    + '<button type="button" id="kp-r" aria-label="Rules">📖</button><button type="button" id="kp-s" aria-label="Sound">🔊</button><button type="button" id="kp-f" class="kp-t" aria-label="Full screen">⛶</button><button type="button" id="kp-x" aria-label="Show the page around the game">▢</button>';
  document.body.appendChild(bar);
  var pref = true, lastKey = '', on = false;
  var inGame = function () { return /^#play=/.test(location.hash) && !app.querySelector('.menu .big') && !app.querySelector('.kz'); };
  var fsOK = !!(de.requestFullscreen || de.webkitRequestFullscreen), isFs = function () { return !!(document.fullscreenElement || document.webkitFullscreenElement); };
  if (!fsOK) bar.querySelector('#kp-f').style.display = 'none';
  var click = function (id) { var e = document.getElementById(id); if (e) e.click(); };
  var upd = function () {
    var g = inGame();
    if (g && location.hash !== lastKey) { lastKey = location.hash; pref = true; de.classList.remove('kp-rules'); }
    if (!g) lastKey = '';
    var want = g && pref;
    if (want !== on) { on = want; de.classList.toggle('kz-pm', on); window.scrollTo(0, 0); }
    if (g) { var h = decodeURIComponent(location.hash.slice(6)).split('|'); document.getElementById('kp-t').textContent = h[1] || ''; }
    var x = document.getElementById('kp-x'); if (x) x.title = 'Show the page around the game';
    var r = document.getElementById('kp-r'); if (r) r.style.display = (document.getElementById('hp') || app.querySelector('#n6-h-r,[class$="-ins"]')) ? '' : 'none';
  };
  var q = false, sched = function () { if (q) return; q = true; requestAnimationFrame(function () { q = false; upd(); }); };
  new MutationObserver(sched).observe(app, { childList: true, subtree: true });
  addEventListener('hashchange', sched); addEventListener('popstate', sched);
  document.getElementById('kp-m').onclick = function () {
    pref = true; var a = document.querySelector('#side .age.on'); if (a) a.click(); else click('home');
    setTimeout(sched, 50);
  };
  document.getElementById('kp-r').onclick = function () { var n = app.querySelector('#n6-h-r'); if (n) n.click(); else if (app.querySelector('[class$="-ins"]')) de.classList.toggle('kp-rules'); else click('hp'); };
  document.getElementById('kp-s').onclick = function () { click('snd'); };
  document.getElementById('kp-x').onclick = function () { pref = false; sched(); };
  document.getElementById('kp-f').onclick = function () {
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
