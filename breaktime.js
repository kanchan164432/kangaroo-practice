/* Grown-up break: after 1 hour of active play, ask a multiplication question that needs a grown-up's help.
   Counts only time when the tab is visible and the player did something in the last 60 seconds.
   Stored on this device only (localStorage key kz.break). */
(function () {
  'use strict';
  var KEY = 'kz.break', LIMIT = 7200, WARN = 7080, FORCE = 9000, AWAY = 1800; // seconds; 30 minutes away resets the count
  var st = { secs: 0, last: Date.now(), warned: false }, shown = false, due = false, sawWin = false, lastAct = Date.now(), tick = null;
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o.secs === 'number') { st.secs = o.secs; st.last = o.last || Date.now(); if (Date.now() - st.last > AWAY * 1000) st.secs = 0; } } catch (e) {} }
  function save() { try { st.last = Date.now(); localStorage.setItem(KEY, JSON.stringify({ secs: st.secs, last: st.last })); } catch (e) {} }
  // pure: a multiplication a grown-up can do in their head, a kid would need help with
  function question(rnd) { rnd = rnd || Math.random; var a = 12 + Math.floor(rnd() * 18), b = 3 + Math.floor(rnd() * 7); return { a: a, b: b, ans: a * b }; }
  function css() {
    if (document.getElementById('kzb-css')) return;
    var s = document.createElement('style'); s.id = 'kzb-css';
    s.textContent = '#kzb{position:fixed;inset:0;z-index:2147483000;background:rgba(20,24,48,.94);display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit}' +
      '#kzb .c{background:#fff;color:#222;border-radius:20px;max-width:420px;width:100%;padding:22px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.4)}' +
      '#kzb h2{margin:0 0 6px;font-size:1.5em}#kzb p{margin:6px 0}#kzb .q{font-size:2em;font-weight:800;margin:12px 0}' +
      '#kzb input{font:inherit;font-size:1.6em;width:6em;text-align:center;border:3px solid #5f7dff;border-radius:12px;padding:8px}' +
      '#kzb button{font:inherit;font-weight:700;min-height:48px;padding:10px 22px;margin-top:12px;border:0;border-radius:14px;background:#2b8a3e;color:#fff;cursor:pointer}' +
      '#kzb .m{min-height:1.4em;color:#c92a2a;font-weight:700}' +
      '#kzb-warn{position:fixed;left:50%;transform:translateX(-50%);bottom:70px;z-index:2147482000;background:#fff3bf;color:#5c4a00;border-radius:14px;padding:10px 16px;box-shadow:0 4px 16px rgba(0,0,0,.3);font-weight:700;max-width:90vw;text-align:center}';
    document.head.appendChild(s);
  }
  function warn() {
    if (st.warned || document.getElementById('kzb-warn')) return; st.warned = true; css();
    var w = document.createElement('div'); w.id = 'kzb-warn'; w.setAttribute('role', 'status');
    w.textContent = '⏰ Break time soon. Finish this game, then ask a grown-up to help with one question.';
    document.body.appendChild(w); setTimeout(function () { if (w.parentNode) w.remove(); }, 12000);
  }
  function gate() {
    if (shown || !document.body) return; shown = true; css();
    var w = document.getElementById('kzb-warn'); if (w) w.remove();
    var q = question(), box = document.createElement('div'); box.id = 'kzb';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'kzb-t');
    box.innerHTML = '<div class="c"><h2 id="kzb-t">🌈 Time for a little break!</h2><p>You have been playing for a long time. Stretch, have some water, and ask a grown-up to help you with this question.</p><div class="q"></div><form><input inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Your answer"><br><button type="submit">Check</button></form><div class="m" role="alert"></div></div>';
    document.body.appendChild(box);
    var qq = box.querySelector('.q'), inp = box.querySelector('input'), msg = box.querySelector('.m');
    function ask() { q = question(); qq.textContent = q.a + ' × ' + q.b + ' = ?'; inp.value = ''; }
    ask(); setTimeout(function () { try { inp.focus(); } catch (e) {} }, 50);
    box.querySelector('form').onsubmit = function (e) {
      e.preventDefault();
      if (parseInt(inp.value, 10) === q.ans) { box.remove(); shown = false; due = false; st.secs = 0; st.warned = false; save(); }
      else { msg.textContent = 'Not quite. Here is a new question. Ask a grown-up to help!'; ask(); }
    };
  }
  function active() { return !document.hidden && (Date.now() - lastAct) < 60000 && !shown; }
  // A game is "live" if friends are connected in a room. We never cut in on those.
  function live() { try { return !!(window.KNet && window.KNet.connected); } catch (e) { return false; } }
  function atMenu() { try { return typeof band !== 'undefined' && band === null; } catch (e) { return false; } }
  // Only ask at a game boundary: before a new game starts, after the win screen, or at a menu. Never mid-game.
  function boundary() { return atMenu(); }
  function maybeGate() { if (due && !shown && !live()) gate(); }
  function step() {
    var w = !!document.getElementById('kz-win'); if (sawWin && !w) maybeGate(); sawWin = w;
    if (active()) { st.secs += 1; if (st.secs % 10 === 0) save(); if (st.secs >= LIMIT) due = true; else if (st.secs >= WARN) warn(); }
    if (due && (boundary() || st.secs >= FORCE)) maybeGate();
  }
  function start() {
    load(); ['pointerdown', 'keydown', 'touchstart', 'mousemove'].forEach(function (ev) { window.addEventListener(ev, function () { lastAct = Date.now(); }, { passive: true }); });
    window.addEventListener('pagehide', save); document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });
    tick = setInterval(step, 1000); if (st.secs >= LIMIT) due = true;
    setTimeout(function () { var k = window.KPlay; if (typeof k === 'function' && !k.kzb) { var w = function () { maybeGate(); return k.apply(this, arguments); }; w.kzb = true; window.KPlay = w; } }, 0);
  }
  window.KBreak = { question: question, secs: function () { return st.secs; }, due: function () { return due; }, add: function (n) { st.secs += n; if (st.secs >= LIMIT) due = true; else if (st.secs >= WARN) warn(); save(); }, show: gate, LIMIT: LIMIT };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
