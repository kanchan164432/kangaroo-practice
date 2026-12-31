/* polish.js: shared sound, haptics, theme, win overlay, motion hooks and a11y finish. Failure-safe. */
(function () {
  'use strict';
  function safe(fn) { return function () { try { return fn.apply(this, arguments); } catch (e) { } }; }
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  var muted = LS.get('kz.mute') === '1';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var contexts = [], OrigAC = window.AudioContext || window.webkitAudioContext;

  /* Gate every AudioContext the site creates while muted. */
  if (OrigAC && !OrigAC.__kz) {
    try {
      var KAC = class extends OrigAC {
        constructor() { super(...arguments); contexts.push(this); if (muted) { try { this.suspend(); } catch (e) { } } }
        resume() { if (muted && !this.__kzOwn) return Promise.resolve(); return super.resume(); }
      };
      KAC.__kz = true;
      window.AudioContext = KAC; if (window.webkitAudioContext) window.webkitAudioContext = KAC;
    } catch (e) { }
  }
  function applyMuteToContexts() { contexts.forEach(function (c) { try { if (muted) c.suspend(); else if (c.state === 'suspended') c.resume(); } catch (e) { } }); }

  /* KSound */
  var ac;
  function ctx() {
    if (!OrigAC) return null;
    if (!ac) { ac = new (window.AudioContext)(); ac.__kzOwn = true; }
    if (ac.state === 'suspended') { try { ac.resume(); } catch (e) { } }
    return ac;
  }
  function tone(f, t0, d, o) {
    o = o || {}; var c = ctx(); if (!c) return;
    var osc = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0, vol = o.v || 0.12;
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    osc.connect(g); g.connect(c.destination); osc.start(t); osc.stop(t + d + 0.03);
  }
  function play(fn) { return safe(function () { if (muted) return; fn(); }); }
  var KSound = {
    get muted() { return muted; },
    setMuted: function (m) { muted = !!m; LS.set('kz.mute', muted ? '1' : '0'); applyMuteToContexts(); if (muted) { try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { } } syncMute(); },
    toggle: function () { KSound.setMuted(!muted); if (!muted) KSound.tap(); },
    tap: play(function () { tone(620, 0, 0.06, { type: 'triangle', v: 0.06, to: 480 }); }),
    success: play(function () { tone(660, 0, 0.12, { type: 'triangle' }); tone(880, 0.09, 0.2, { type: 'triangle' }); }),
    error: play(function () { tone(220, 0, 0.18, { type: 'sawtooth', v: 0.06, to: 150 }); tone(165, 0.12, 0.22, { type: 'sawtooth', v: 0.06, to: 110 }); }),
    win: play(function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * 0.1, 0.28, { type: 'triangle', v: 0.13 }); }); tone(1568, 0.5, 0.5, { type: 'sine', v: 0.08 }); }),
    levelUp: play(function () { [392, 523, 659, 784].forEach(function (f, i) { tone(f, i * 0.08, 0.16, { type: 'square', v: 0.05 }); }); tone(1047, 0.34, 0.35, { type: 'triangle', v: 0.1 }); }),
    whoosh: play(function () { tone(180, 0, 0.25, { type: 'sawtooth', v: 0.04, to: 900 }); }),
    vibrate: function (p) { try { if (!muted && navigator.vibrate) navigator.vibrate(p); } catch (e) { } }
  };
  window.KSound = KSound;

  /* Wrap existing helpers once so mute covers them. */
  function wrapOnce(obj, name, make) {
    try { var f = obj && obj[name]; if (typeof f !== 'function' || f.__kz) return; var w = make(f); w.__kz = true; obj[name] = w; } catch (e) { }
  }
  wrapOnce(window, 'beep', function (f) { return function () { if (muted) return; return f.apply(this, arguments); }; });
  wrapOnce(window, 'speak', function (f) { return function () { if (muted) return; return f.apply(this, arguments); }; });
  wrapOnce(window, 'speakSeq', function (f) { return function () { if (muted) return; return f.apply(this, arguments); }; });

  /* Win overlay */
  var overlay, winBusy = 0, hasBeep = typeof window.beep === 'function';
  function msgText(m) { return (typeof m === 'string' && m.length < 60) ? m : 'Great job!'; }
  var showWin = safe(function (m) {
    var now = Date.now(); if (now - winBusy < 2200) return; winBusy = now;
    if (!overlay) {
      overlay = document.createElement('div'); overlay.id = 'kz-win'; overlay.setAttribute('aria-hidden', 'true');
      document.body.appendChild(overlay);
    }
    overlay.className = ''; overlay.innerHTML = '';
    var t = document.createElement('div'); t.className = 't'; t.textContent = '\uD83C\uDFC6';
    var s = document.createElement('div'); s.className = 'm'; s.textContent = msgText(m);
    overlay.appendChild(t); overlay.appendChild(s);
    var em = ['\u2B50', '\uD83C\uDF1F', '\u2728', '\uD83C\uDF89'];
    for (var i = 0; i < 14; i++) {
      var p = document.createElement('span'), a = (i / 14) * Math.PI * 2, r = 110 + (i % 3) * 50;
      p.className = 's'; p.textContent = em[i % 4];
      p.style.setProperty('--x', Math.round(Math.cos(a) * r) + 'px'); p.style.setProperty('--y', Math.round(Math.sin(a) * r) + 'px'); p.style.setProperty('--d', (i % 4) * 0.05 + 's');
      overlay.appendChild(p);
    }
    void overlay.offsetWidth; overlay.className = 'on';
    setTimeout(function () { if (overlay) { overlay.className = ''; overlay.innerHTML = ''; } }, 2200);
    announce(msgText(m));
    KSound.vibrate([30, 40, 30, 40, 60]);
  });
  function onWin(m, soundToo) { showWin(m); if (soundToo) KSound.win(); }
  wrapOnce(window, 'win', function (f) { return function (m) { var r = f.apply(this, arguments); if (!hasBeep) KSound.win(); onWin(m, false); return r; }; });
  function onLose() { KSound.error(); KSound.vibrate([60, 50, 60]); announce('Try again'); }
  wrapOnce(window, 'lose', function (f) { return function () { var r = f.apply(this, arguments); onLose(); return r; }; });
  function wrapARC() {
    try {
      var A = window.ARC; if (!A) return;
      wrapOnce(A, 'win', function (f) { return function () { var r = f.apply(this, arguments); KSound.success(); KSound.vibrate(20); return r; }; });
    } catch (e) { }
  }

  /* Live region */
  var live;
  function announce(t) {
    try {
      if (!live) { live = document.getElementById('kz-live'); }
      if (!live) return; live.textContent = ''; setTimeout(function () { live.textContent = t; }, 30);
    } catch (e) { }
  }

  /* Theme */
  var THEMES = ['auto', 'light', 'dark'], ICON = { auto: '\uD83C\uDF13', light: '\u2600\uFE0F', dark: '\uD83C\uDF19' };
  var themePref = LS.get('kz.theme'); if (THEMES.indexOf(themePref) < 0) themePref = 'auto';
  var mq = window.matchMedia && matchMedia('(prefers-color-scheme: dark)');
  function applyTheme() {
    var dark = themePref === 'dark' || (themePref === 'auto' && mq && mq.matches);
    document.documentElement.classList.toggle('kz-dark', !!dark);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    var b = document.getElementById('kz-theme');
    if (b) { b.textContent = ICON[themePref]; b.setAttribute('aria-label', 'Theme: ' + themePref + '. Tap to change'); b.title = 'Theme: ' + themePref; }
    safe(fixContrast)();
  }
  if (mq && mq.addEventListener) mq.addEventListener('change', safe(applyTheme));

  /* Make white text on light pastel buttons readable (menu tiles). */
  function lum(c) { var m = c.match(/[\d.]+/g); if (!m) return null; var v = m.slice(0, 3).map(function (x) { x = x / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
  function fixContrast() {
    var els = document.querySelectorAll('.big,.tile,.age,.go');
    for (var i = 0; i < els.length && i < 400; i++) {
      var e = els[i], cs = getComputedStyle(e);
      if (cs.color !== 'rgb(255, 255, 255)' && !e.hasAttribute('data-kz-fix')) continue;
      var bg = cs.backgroundColor, m = bg && bg.match(/[\d.]+/g); if (!m || (m.length > 3 && +m[3] < 1)) continue;
      var L = lum(bg); if (L === null) continue;
      if (1.05 / (L + 0.05) < 4.5) { e.style.color = '#1b1b3a'; e.setAttribute('data-kz-fix', '1'); }
    }
  }

  /* Controls */
  var muteBtn, themeBtn;
  function syncMute() { if (!muteBtn) return; muteBtn.textContent = muted ? '\uD83D\uDD07' : '\uD83D\uDD0A'; muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false'); muteBtn.setAttribute('aria-label', muted ? 'Sound and vibration off. Tap to turn on' : 'Sound and vibration on. Tap to turn off'); muteBtn.title = muted ? 'Unmute' : 'Mute'; }
  function mk(id, fn) { var b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'kz-btn'; b.addEventListener('click', safe(fn)); return b; }
  function buildControls() {
    var hdr = document.querySelector('header'); if (!hdr || document.getElementById('kz-mute')) return;
    muteBtn = mk('kz-mute', function () { KSound.toggle(); });
    themeBtn = mk('kz-theme', function () { themePref = THEMES[(THEMES.indexOf(themePref) + 1) % 3]; LS.set('kz.theme', themePref); applyTheme(); KSound.tap(); });
    var box = document.createElement('span'); box.className = 'kz-ctl'; box.appendChild(themeBtn); box.appendChild(muteBtn);
    var snd = document.getElementById('snd');
    if (snd) hdr.insertBefore(box, snd); else hdr.appendChild(box);
    syncMute(); applyTheme();
  }

  /* Accessibility */
  function a11y() {
    var lr = document.getElementById('kz-live');
    if (!lr) { lr = document.createElement('div'); lr.id = 'kz-live'; lr.className = 'kz-live'; lr.setAttribute('role', 'status'); lr.setAttribute('aria-live', 'polite'); document.body.appendChild(lr); }
    var tgt = document.getElementById('app') || document.querySelector('main') || document.querySelector('.wrap');
    if (tgt && !document.querySelector('.kz-skip')) {
      if (!tgt.id) tgt.id = 'kz-main'; tgt.setAttribute('tabindex', '-1');
      var a = document.createElement('a'); a.className = 'kz-skip'; a.href = '#' + tgt.id; a.textContent = 'Skip to content';
      a.addEventListener('click', function () { try { tgt.focus(); } catch (e) { } });
      document.body.insertBefore(a, document.body.firstChild);
    }
    var bs = document.querySelectorAll('header button, header [role=button]');
    var names = { '\uD83C\uDFE0': 'Home', '\uD83C\uDFC6': 'Trophy and achievements', '\uD83C\uDFB5': 'Music', '\uD83D\uDD0A': 'Sound', '\uD83D\uDD07': 'Sound off', '\u270F\uFE0F': 'Change name' };
    for (var i = 0; i < bs.length; i++) { var b = bs[i]; if (!b.getAttribute('aria-label') && !b.getAttribute('title') && !(b.textContent || '').replace(/[^\w]/g, '')) b.setAttribute('aria-label', names[(b.textContent || '').trim()] || 'Button'); }
    var snd = document.getElementById('snd'); if (snd && !snd.hasAttribute('aria-pressed')) { /* leave site control untouched */ }
  }

  /* Motion: fade game area on menu/game switches (only after a navigation click). */
  var navClick = 0;
  function motion() {
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest && e.target.closest('#home,#side .age,.big,.tabs button,[role=tab]');
      if (t) navClick = Date.now();
    }, true);
    var app = document.getElementById('app');
    if (app && window.MutationObserver) {
      new MutationObserver(safe(function () {
        if (reduce) { return; }
        if (Date.now() - navClick > 350) return;
        app.classList.remove('kzp-in'); void app.offsetWidth; app.classList.add('kzp-in'); KSound.whoosh();
        setTimeout(safe(fixContrast), 0);
      })).observe(app, { childList: true });
    }
    document.querySelectorAll('.tabs button,[role=tab]').forEach(function (b) {
      b.addEventListener('click', safe(function () { if (reduce) return; setTimeout(function () { var s = document.querySelector('section.gp:not([hidden])'); if (s && s.offsetParent) { s.classList.remove('kzp-in'); void s.offsetWidth; s.classList.add('kzp-in'); } }, 0); }));
    });
  }

  /* Taps: soft sound and haptic on game controls. */
  var lastTap = 0;
  function taps() {
    document.addEventListener('pointerdown', safe(function (e) {
      var t = e.target && e.target.closest && e.target.closest('button,[role=button],.tile,.cell,.opt,.ani,.bal');
      if (!t || t.disabled || t.closest('header') || t.closest('.kz-ctl')) return;
      var n = Date.now(); if (n - lastTap < 70) return; lastTap = n;
      KSound.vibrate(12); KSound.tap();
    }), true);
  }

  /* Loading spinner and offline notice */
  function states() {
    var app = document.getElementById('app');
    if (app && !app.firstElementChild) {
      setTimeout(function () {
        if (app.firstElementChild) return;
        var sp = document.createElement('div'); sp.className = 'kz-spin'; sp.setAttribute('aria-hidden', 'true'); sp.innerHTML = '<i></i>'; app.appendChild(sp);
        var mo = new MutationObserver(function () { if (app.children.length > 1 || (app.firstElementChild && app.firstElementChild !== sp)) { sp.remove(); mo.disconnect(); } });
        mo.observe(app, { childList: true });
      }, 300);
    }
    if (/friends/.test(location.pathname)) {
      var note = document.createElement('div'); note.className = 'kz-off'; note.setAttribute('role', 'status'); note.hidden = true;
      note.textContent = 'You seem to be offline. Playing with a friend needs the internet. You can still play the solo games.';
      var m = document.querySelector('main'); if (m) m.insertBefore(note, m.firstChild);
      var upd = function () { note.hidden = navigator.onLine !== false; };
      window.addEventListener('online', upd); window.addEventListener('offline', upd); upd();
    }
  }

  function init() {
    safe(buildControls)(); safe(a11y)(); safe(motion)(); safe(taps)(); safe(states)(); safe(wrapARC)();
    safe(applyTheme)(); safe(fixContrast)();
    hasBeep = typeof window.beep === 'function';
    /* wrap again in case scripts defined these late */
    ['beep', 'speak', 'speakSeq'].forEach(function (n) { wrapOnce(window, n, function (f) { return function () { if (muted) return; return f.apply(this, arguments); }; }); });
    wrapOnce(window, 'win', function (f) { return function (m) { var r = f.apply(this, arguments); if (!hasBeep) KSound.win(); onWin(m, false); return r; }; });
  }
  applyTheme();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
