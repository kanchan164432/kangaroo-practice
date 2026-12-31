/* music.js: original looping background tunes made live with the Web Audio API. No audio files.
   Off by default. Starts only after the player taps the Music button (or, if they chose it before, after their first tap or key press).
   Stops for: sound mute, hidden tab, the grown-up break dialog (#kzb), and the menu (fades out). Failure-safe. */
(function () {
  'use strict';
  function safe(fn) { return function () { try { return fn.apply(this, arguments); } catch (e) { } }; }
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  var AC = window.AudioContext || window.webkitAudioContext;
  var enabled = LS.get('kz.music') === '1';
  var gestured = false;

  /* Tunes. Each: bpm, root note (Hz), scale (semitones), lead (scale degrees, null = rest, 8th-note steps, 4 bars of 8),
     bass (root offset in semitones for each of the 4 bars), style flags. All melodies are original. */
  var TUNES = {
    calm: { bpm: 70, root: 262, scale: [0, 2, 4, 7, 9], wave: 'sine', lv: 0.5, bass: [0, -5, -3, -5], bassPat: [0], pad: 1,
      lead: [0, null, 2, null, 4, null, 2, null, 3, null, 2, null, 1, null, null, null, 0, null, 2, null, 4, null, 5, null, 4, null, 2, null, 0, null, null, null] },
    playful: { bpm: 112, root: 262, scale: [0, 2, 4, 7, 9], wave: 'triangle', lv: 0.55, bass: [0, 7, 9, 5], bassPat: [0, 4], stac: 1,
      lead: [4, 2, 4, 5, 4, 2, 0, null, 2, 4, 5, 4, 2, 0, 2, null, 4, 5, 7, 5, 4, 2, 4, null, 5, 4, 2, 0, 2, 4, 0, null] },
    arcade: { bpm: 136, root: 220, scale: [0, 3, 5, 7, 10], wave: 'square', lv: 0.3, bass: [0, 0, -4, -2], bassPat: [0, 2, 4, 6], drums: 1, stac: 1,
      lead: [0, null, 2, 3, 4, null, 3, 2, 0, null, 2, 3, 5, null, 4, 3, 2, null, 3, 4, 5, 4, 3, 2, 4, 3, 2, 0, 2, 3, 2, null] },
    chill: { bpm: 84, root: 220, scale: [0, 2, 3, 5, 7, 9, 10], wave: 'sine', lv: 0.45, bass: [0, 5, 3, 7], bassPat: [0], pad: 1, hat: 1,
      lead: [4, null, null, 2, null, 4, null, null, 5, null, 4, null, 2, null, null, null, 3, null, null, 4, null, 2, null, null, 1, null, 2, null, 0, null, null, null] },
    lounge: { bpm: 100, root: 247, scale: [0, 2, 4, 7, 9, 11], wave: 'triangle', lv: 0.5, bass: [0, 5, 7, 0], bassPat: [0, 2, 4, 6], swing: 1, hat: 1,
      lead: [2, null, 4, 5, 4, null, 2, null, 3, null, 5, 6, 5, null, 3, null, 4, null, 5, 7, 6, null, 4, null, 2, null, 3, 2, 0, null, null, null] },
    victory: { bpm: 140, root: 262, scale: [0, 2, 4, 7, 9], wave: 'triangle', lv: 0.7, bass: [0, 7], bassPat: [0], once: 1,
      lead: [0, 2, 4, 5, 7, null, 5, 7, 9, null, null, null, null, null, null, null] }
  };
  var NAMES = Object.keys(TUNES);

  /* Which tune for the open game. band: 0-2 toddlers, 1 = 3 to 5, 2 = 6 to 8, 3 = 9 to 12, 4/5 = 13+, 6 = board games. */
  var PUZZLE = /sudoku|chess|2048|minesweeper|solitaire|jigsaw|nonogram|logic|crossword|sliding|puzzle|cryptic|riddle|brain/i;
  function tuneFor(b, name) {
    if (b === 6) return 'lounge';
    if (b === 4 || b === 5) return 'chill';
    if (PUZZLE.test(name || '') && b >= 2) return 'chill';
    if (b === 0 || b === 1) return 'calm';
    if (b === 2) return 'playful';
    return 'arcade';
  }

  /* Engine */
  var ac = null, master = null, noise = null, timer = null, watch = null;
  var cur = null, step = 0, nextT = 0, pending = null, fading = 0, jingle = null;
  var LOOK = 0.6, TICK = 100, VOL = 0.09;

  function freq(t, deg) { var s = t.scale, n = s.length, o = Math.floor(deg / n), i = ((deg % n) + n) % n; return t.root * Math.pow(2, (s[i] + 12 * o) / 12); }
  function note(f, t, d, type, v, to) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.05);
  }
  function hat(t, v) {
    if (!noise) { var n = ac.sampleRate * 0.1, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; noise = b; }
    var s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    s.buffer = noise; f.type = 'highpass'; f.frequency.value = 6500;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + 0.06);
  }
  function playStep(t, T, st, t0) {
    var sd = 60 / T.bpm / 2, len = T.lead.length, i = st % len, bar = Math.floor((st % (T.bass.length * 8)) / 8), pos = st % 8;
    var when = t0 + (T.swing && pos % 2 ? sd * 0.18 : 0);
    var deg = T.lead[i];
    if (deg !== null && deg !== undefined) note(freq(T, deg + T.scale.length), when, sd * (T.stac ? 1.1 : 2.2), T.wave, 0.5 * T.lv, 0);
    var off = T.bass[bar % T.bass.length], bf = T.root * Math.pow(2, off / 12) / 2;
    if (T.bassPat.indexOf(pos) >= 0) note(bf, when, sd * (T.stac ? 1.6 : 3.4), T.wave === 'square' ? 'triangle' : 'sine', 0.55, 0);
    if (T.pad && pos === 0) { [0, 4].forEach(function (k) { note(T.root * Math.pow(2, (off + T.scale[k % T.scale.length]) / 12), when, sd * 7.5, 'sine', 0.14, 0); }); }
    if (T.drums) { if (pos % 4 === 0) note(120, when, 0.12, 'sine', 0.7, 45); if (pos % 2) hat(when, 0.12); }
    else if (T.hat && pos % 2 === 1) hat(when, 0.05);
  }
  function schedule() {
    if (!ac || !cur) return;
    var T = TUNES[cur], sd = 60 / T.bpm / 2;
    while (nextT < ac.currentTime + LOOK) {
      var s = step; step++;
      if (T.once && s >= T.lead.length) { cur = null; break; }
      playStep(nextT, T, s, nextT); nextT += sd;
    }
  }

  function ensure() {
    if (!AC) return false;
    if (!ac) {
      try { ac = new AC(); } catch (e) { ac = null; return false; }
      master = ac.createGain(); master.gain.value = 0.0001; master.connect(ac.destination);
    }
    return true;
  }
  function fadeTo(v, sec) { try { var t = ac.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(v, t + sec); } catch (e) { } }

  function startTune(name) {
    if (!ensure()) return;
    try { if (ac.state === 'suspended') ac.resume(); } catch (e) { }
    cur = name; step = 0; nextT = ac.currentTime + 0.08;
    fadeTo(VOL, 1.2);
    if (!timer) timer = setInterval(safe(schedule), TICK);
  }
  function stopAll(sec) {
    if (!ac) { cur = null; return; }
    var was = cur || timer; cur = null;
    if (timer) { clearInterval(timer); timer = null; }
    fadeTo(0.0001, sec == null ? 0.7 : sec);
    var mine = ++fading;
    if (was) setTimeout(function () { if (mine === fading && !cur && ac && ac.state === 'running') { try { ac.suspend(); } catch (e) { } } }, (sec == null ? 0.7 : sec) * 1000 + 80);
  }

  /* What should play right now? */
  function muted() { try { return !!(window.KSound && KSound.muted); } catch (e) { return false; } }
  function dialog() { return !!document.getElementById('kzb'); }
  function gameName() {
    try {
      if (typeof band === 'undefined' || band === null || !window.curGame) return null;
      var app = document.getElementById('app');
      if (app && (app.querySelector('.menu .big') || app.querySelector('.kz'))) return null;
      return { b: band, n: String(window.curGame) };
    } catch (e) { return null; }
  }
  function want() {
    if (!enabled || !gestured || muted() || document.hidden || dialog()) return null;
    if (jingle) return null;
    var g = gameName(); if (!g) return null;
    return tuneFor(g.b, g.n);
  }
  function sync() {
    if (cur === 'victory') { if (!enabled || muted() || document.hidden || dialog()) { stopAll(0.2); } return; }
    var w = want();
    if (w && w === cur) return;
    if (!w) { if (cur || timer) stopAll(0.5); return; }
    if (cur && cur !== w) { stopAll(0.4); clearTimeout(pending); pending = setTimeout(function () { pending = null; if (want() === w) startTune(w); }, 450); return; }
    if (!cur && !pending) startTune(w);
  }

  /* Victory jingle: plays over the music channel after the win sound, music rests meanwhile. */
  function victory() {
    if (!enabled || !gestured || muted() || document.hidden || dialog() || !ensure()) return;
    clearTimeout(pending); pending = null;
    if (cur || timer) { stopAll(0.2); }
    jingle = setTimeout(function () {
      jingle = null;
      if (!enabled || muted() || document.hidden || dialog()) return;
      fadingJingle();
    }, 1300);
  }
  function fadingJingle() {
    try { if (ac.state === 'suspended') ac.resume(); } catch (e) { }
    cur = 'victory'; step = 0; nextT = ac.currentTime + 0.05; fadeTo(VOL * 1.2, 0.05); fading++;
    if (!timer) timer = setInterval(safe(schedule), TICK);
    setTimeout(function () { if (cur === null || cur === 'victory') { cur = null; if (timer) { clearInterval(timer); timer = null; } if (!want()) stopAll(0.6); } }, 2600);
  }

  /* Button */
  var btn;
  function syncBtn() {
    if (!btn) return;
    btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    btn.setAttribute('aria-label', enabled ? 'Music on. Tap to turn off' : 'Music off. Tap to turn on');
    btn.title = enabled ? 'Music: on' : 'Music: off';
    btn.className = 'kz-btn kz-music' + (enabled ? ' on' : '');
  }
  function setEnabled(v, fromTap) {
    enabled = !!v; LS.set('kz.music', enabled ? '1' : '0');
    if (fromTap) gestured = true;
    syncBtn();
    if (enabled) { if (gestured) { ensure(); try { if (ac && ac.state === 'suspended') ac.resume(); } catch (e) { } } sync(); }
    else { clearTimeout(pending); pending = null; clearTimeout(jingle); jingle = null; stopAll(0.5); }
  }
  function build() {
    if (btn) return true;
    var m = document.getElementById('kz-mute'); if (!m || !m.parentNode) return false;
    btn = document.createElement('button'); btn.type = 'button'; btn.id = 'kz-music'; btn.textContent = '\uD83C\uDFB5';
    btn.addEventListener('click', safe(function () { setEnabled(!enabled, true); }));
    m.parentNode.insertBefore(btn, m.nextSibling);
    syncBtn(); return true;
  }

  function init() {
    if (!build()) { var n = 0, r = setInterval(function () { if (build() || ++n > 20) clearInterval(r); }, 150); }
    /* a stored "on" still waits for the first real tap or key press */
    var g = safe(function () { gestured = true; sync(); document.removeEventListener('pointerdown', g, true); document.removeEventListener('keydown', g, true); });
    document.addEventListener('pointerdown', g, true); document.addEventListener('keydown', g, true);
    document.addEventListener('visibilitychange', safe(function () { if (document.hidden) { clearTimeout(pending); pending = null; clearTimeout(jingle); jingle = null; stopAll(0.15); } else sync(); }));
    watch = setInterval(safe(sync), 300);
    try { if (window.KSound && KSound.setMuted && !KSound.setMuted.__m) { var o = KSound.setMuted; var w = function () { var r = o.apply(this, arguments); sync(); return r; }; w.__m = 1; KSound.setMuted = w; } } catch (e) { }
    var tw = 0; (function wrapWin() { try { var f = window.win; if (typeof f === 'function' && !f.__m) { var w = function () { var r = f.apply(this, arguments); safe(victory)(); return r; }; w.__m = 1; window.win = w; } else if (!f && ++tw < 20) setTimeout(wrapWin, 300); } catch (e) { } })();
  }
  window.KMusic = { tunes: NAMES, tuneFor: tuneFor, get on() { return enabled; }, get current() { return cur; }, set: function (v) { setEnabled(v, true); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
