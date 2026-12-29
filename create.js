/* Create hub: drawing pad, piano + beat maker, pixel art maker. No libraries, no network. */
(function () {
  'use strict';

  /* ---------- pure logic (also tested in Node) ---------- */

  // Generic 4-connected flood fill. match(i) says whether cell i is part of the region,
  // set(i) recolours it. Uses a visited map so it always terminates.
  function fillCore(w, h, x, y, match, set) {
    if (x < 0 || y < 0 || x >= w || y >= h) return 0;
    var start = y * w + x;
    if (!match(start)) return 0;
    var seen = new Uint8Array(w * h), stack = [x, y], count = 0;
    while (stack.length) {
      var cy = stack.pop(), cx = stack.pop();
      var i = cy * w + cx;
      if (seen[i] || !match(i)) continue;
      // walk left
      var l = cx;
      while (l > 0 && !seen[cy * w + l - 1] && match(cy * w + l - 1)) l--;
      var r = cx;
      while (r < w - 1 && !seen[cy * w + r + 1] && match(cy * w + r + 1)) r++;
      for (var xx = l; xx <= r; xx++) {
        var j = cy * w + xx;
        seen[j] = 1; set(j); count++;
        if (cy > 0 && !seen[j - w] && match(j - w)) stack.push(xx, cy - 1);
        if (cy < h - 1 && !seen[j + w] && match(j + w)) stack.push(xx, cy + 1);
      }
    }
    return count;
  }

  // RGBA image data fill. rgba = [r,g,b,a]; tol = max per-channel difference from the clicked colour.
  function floodFillImage(data, w, h, x, y, rgba, tol) {
    tol = tol || 0;
    var s = (y * w + x) * 4;
    if (x < 0 || y < 0 || x >= w || y >= h) return 0;
    var tr = data[s], tg = data[s + 1], tb = data[s + 2], ta = data[s + 3];
    if (tol === 0 && tr === rgba[0] && tg === rgba[1] && tb === rgba[2] && ta === rgba[3]) return 0;
    function match(i) {
      var p = i * 4;
      return Math.abs(data[p] - tr) <= tol && Math.abs(data[p + 1] - tg) <= tol &&
        Math.abs(data[p + 2] - tb) <= tol && Math.abs(data[p + 3] - ta) <= tol;
    }
    // collect region first (so recolouring cannot change what matches)
    var cells = [];
    fillCore(w, h, x, y, match, function (i) { cells.push(i); });
    for (var k = 0; k < cells.length; k++) {
      var p = cells[k] * 4;
      data[p] = rgba[0]; data[p + 1] = rgba[1]; data[p + 2] = rgba[2]; data[p + 3] = rgba[3];
    }
    return cells.length;
  }

  // Grid fill: cells hold a colour string ('' = empty).
  function floodFillGrid(cells, w, h, x, y, val) {
    if (x < 0 || y < 0 || x >= w || y >= h) return 0;
    var target = cells[y * w + x];
    if (target === val) return 0;
    return fillCore(w, h, x, y, function (i) { return cells[i] === target; }, function (i) { cells[i] = val; });
  }

  // Undo/redo with a step limit. push(prev) is called BEFORE a change with the state to return to.
  function UndoStack(limit) {
    this.limit = limit || 20; this.past = []; this.future = [];
  }
  UndoStack.prototype.push = function (state) {
    this.past.push(state);
    if (this.past.length > this.limit) this.past.shift();
    this.future = [];
  };
  UndoStack.prototype.undo = function (current) {
    if (!this.past.length) return null;
    this.future.push(current);
    return this.past.pop();
  };
  UndoStack.prototype.redo = function (current) {
    if (!this.future.length) return null;
    this.past.push(current);
    return this.future.pop();
  };
  UndoStack.prototype.canUndo = function () { return this.past.length > 0; };
  UndoStack.prototype.canRedo = function () { return this.future.length > 0; };
  UndoStack.prototype.clear = function () { this.past = []; this.future = []; };

  function midiFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function stepSeconds(bpm) { return 60 / bpm / 4; } // one 16th note

  var DRUMS = ['kick', 'snare', 'hat', 'clap'];
  var PRESETS = {
    rock: { kick: 'x.......x.x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', clap: '................' },
    hiphop: { kick: 'x.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx', clap: '................' },
    disco: { kick: 'x...x...x...x...', snare: '................', hat: '.x.x.x.x.x.x.x.x', clap: '....x.......x...' }
  };

  var api = {
    fillCore: fillCore, floodFillImage: floodFillImage, floodFillGrid: floodFillGrid,
    UndoStack: UndoStack, midiFreq: midiFreq, stepSeconds: stepSeconds, PRESETS: PRESETS, DRUMS: DRUMS
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  /* ---------- shared UI helpers ---------- */

  var COLORS = ['#000000', '#ffffff', '#868e96', '#e03131', '#ff922b', '#fcc419', '#94d82d', '#2f9e44',
    '#15aabf', '#1c7ed6', '#5f3dc4', '#be4bdb', '#f783ac', '#a0522d', '#ffd8a8', '#0b7285'];
  function $(id) { return document.getElementById(id); }
  function hexRgba(hex) {
    return [parseInt(hex.substr(1, 2), 16), parseInt(hex.substr(3, 2), 16), parseInt(hex.substr(5, 2), 16), 255];
  }
  function say(id, msg) { var e = $(id); if (e) e.textContent = msg; }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function download(url, name, linkId) {
    var a = document.createElement('a');
    a.href = url; a.download = name; a.style.display = 'none';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    var l = $(linkId);
    if (l) { l.href = url; l.download = name; l.hidden = false; }
  }
  function swatches(host, onPick, extra) {
    var btns = [];
    COLORS.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'sw'; b.style.background = c;
      b.setAttribute('aria-label', 'Colour ' + c); b.dataset.c = c;
      b.addEventListener('click', function () { pick(c); });
      host.appendChild(b); btns.push(b);
    });
    function pick(c) {
      btns.forEach(function (b) { b.classList.toggle('on', b.dataset.c === c); });
      onPick(c);
    }
    return pick;
  }

  /* ---------- tabs ---------- */
  var TABS = ['draw', 'music', 'pixel'];
  function showTab(name) {
    if (TABS.indexOf(name) < 0) name = 'draw';
    TABS.forEach(function (t) {
      $('panel-' + t).hidden = t !== name;
      var b = $('tab-' + t);
      b.classList.toggle('on', t === name);
      b.setAttribute('aria-selected', t === name ? 'true' : 'false');
    });
    if (name === 'draw') ensureDraw();
    if (name === 'pixel') ensurePixel();
    if (name !== 'music') stopSeq();
  }
  TABS.forEach(function (t) {
    $('tab-' + t).addEventListener('click', function () {
      if (location.hash !== '#' + t) history.replaceState(null, '', '#' + t);
      showTab(t);
    });
  });
  window.addEventListener('hashchange', function () { showTab(location.hash.slice(1)); });

  /* ---------- 1. drawing pad ---------- */
  var drawReady = false;
  function ensureDraw() {
    if (drawReady) return;
    drawReady = true;
    var cv = $('pad'), ctx = cv.getContext('2d', { willReadFrequently: true });
    var dispW = cv.parentNode.clientWidth || 340;
    var dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(Math.min(900, Math.max(600, dispW * dpr)));
    cv.height = Math.round(cv.width * 0.75);
    var k = cv.width / 600;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    var tool = 'brush', color = '#e03131', size = 8, mirror = false, stamp = '⭐';
    var undo = new UndoStack(20);
    var drawing = false, last = null, base = null, startPt = null;

    function snap() { return ctx.getImageData(0, 0, cv.width, cv.height); }
    function syncBtns() {
      $('d-undo').disabled = !undo.canUndo(); $('d-redo').disabled = !undo.canRedo();
    }
    function pt(e) {
      var r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height };
    }
    function strokeStyle() {
      ctx.strokeStyle = ctx.fillStyle = tool === 'eraser' ? '#ffffff' : color;
      ctx.lineWidth = size * k;
    }
    function segs(f) { f(false); if (mirror) f(true); }
    function mx(x, m) { return m ? cv.width - x : x; }
    function line(a, b) {
      strokeStyle();
      segs(function (m) {
        ctx.beginPath(); ctx.moveTo(mx(a.x, m), a.y); ctx.lineTo(mx(b.x, m), b.y); ctx.stroke();
      });
    }
    function shape(a, b) {
      strokeStyle();
      segs(function (m) {
        var ax = mx(a.x, m), bx = mx(b.x, m);
        ctx.beginPath();
        if (tool === 'line') { ctx.moveTo(ax, a.y); ctx.lineTo(bx, b.y); }
        else if (tool === 'rect') ctx.rect(Math.min(ax, bx), Math.min(a.y, b.y), Math.abs(bx - ax), Math.abs(b.y - a.y));
        else {
          var rx = Math.abs(bx - ax) / 2, ry = Math.abs(b.y - a.y) / 2;
          ctx.ellipse((ax + bx) / 2, (a.y + b.y) / 2, Math.max(rx, 0.5), Math.max(ry, 0.5), 0, 0, Math.PI * 2);
        }
        ctx.stroke();
      });
    }
    function place(p) {
      ctx.font = Math.round((size * 2 + 26) * k) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      segs(function (m) { ctx.fillText(stamp, mx(p.x, m), p.y); });
    }
    function doFill(p) {
      var img = snap();
      var n = floodFillImage(img.data, img.width, img.height, Math.floor(p.x), Math.floor(p.y), hexRgba(color), 48);
      if (n) ctx.putImageData(img, 0, 0);
      if (mirror) {
        var img2 = snap();
        var n2 = floodFillImage(img2.data, img2.width, img2.height, Math.floor(cv.width - p.x), Math.floor(p.y), hexRgba(color), 48);
        if (n2) ctx.putImageData(img2, 0, 0);
      }
    }

    cv.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (e.button > 0) return;
      var p = pt(e);
      undo.push(snap()); syncBtns();
      if (tool === 'fill') { doFill(p); return; }
      if (tool === 'stamp') { place(p); return; }
      drawing = true;
      try { cv.setPointerCapture(e.pointerId); } catch (x) { }
      last = p; startPt = p;
      if (tool === 'brush' || tool === 'eraser') line(p, { x: p.x + 0.01, y: p.y });
      else base = snap();
    });
    cv.addEventListener('pointermove', function (e) {
      if (!drawing) return;
      e.preventDefault();
      var p = pt(e);
      if (tool === 'brush' || tool === 'eraser') { line(last, p); last = p; }
      else { ctx.putImageData(base, 0, 0); shape(startPt, p); }
    });
    function end() { drawing = false; base = null; }
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);

    function doUndo() {
      var s = undo.undo(snap()); if (s) ctx.putImageData(s, 0, 0); syncBtns();
    }
    function doRedo() {
      var s = undo.redo(snap()); if (s) ctx.putImageData(s, 0, 0); syncBtns();
    }
    $('d-undo').addEventListener('click', doUndo);
    $('d-redo').addEventListener('click', doRedo);
    $('d-clear').addEventListener('click', function () {
      if (!window.confirm('Clear the whole drawing?')) return;
      undo.push(snap());
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); syncBtns();
    });
    $('d-save').addEventListener('click', function () {
      download(cv.toDataURL('image/png'), 'my-drawing.png', 'd-link');
      say('d-msg', 'Saved as my-drawing.png. If nothing downloaded, press and hold the link below.');
    });
    $('d-mirror').addEventListener('click', function () {
      mirror = !mirror; this.classList.toggle('on', mirror); this.setAttribute('aria-pressed', mirror);
    });

    var toolBtns = document.querySelectorAll('[data-tool]');
    Array.prototype.forEach.call(toolBtns, function (b) {
      b.addEventListener('click', function () {
        tool = b.dataset.tool;
        Array.prototype.forEach.call(toolBtns, function (o) { o.classList.toggle('on', o === b); });
        $('d-stamps').hidden = tool !== 'stamp';
      });
    });
    var sizeBtns = document.querySelectorAll('[data-size]');
    Array.prototype.forEach.call(sizeBtns, function (b) {
      b.addEventListener('click', function () {
        size = +b.dataset.size;
        Array.prototype.forEach.call(sizeBtns, function (o) { o.classList.toggle('on', o === b); });
      });
    });
    var stampHost = $('d-stamps');
    '⭐ ❤️ 🌈 🦘 🐶 🐱 🦋 🌸 🚀 🍎 ☀️ 🌙'.split(' ').forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pill' + (s === stamp ? ' on' : ''); b.textContent = s;
      b.setAttribute('aria-label', 'Stamp ' + s);
      b.addEventListener('click', function () {
        stamp = s;
        Array.prototype.forEach.call(stampHost.children, function (o) { o.classList.toggle('on', o === b); });
      });
      stampHost.appendChild(b);
    });
    var pick = swatches($('d-colors'), function (c) { color = c; if (tool === 'eraser') $('t-brush').click(); });
    pick(color);
    syncBtns();
  }

  /* ---------- 2. piano + beat maker ---------- */
  var actx = null, noiseBuf = null;
  function audio() {
    if (!actx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      actx = new AC();
      noiseBuf = actx.createBuffer(1, actx.sampleRate, actx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  var master = null;
  function out() {
    if (!master) {
      master = actx.createGain(); master.gain.value = 0.7;
      master.connect(actx.destination);
    }
    return master;
  }

  var SOUND = 'piano';
  var SOUNDS = {
    piano: { parts: [[1, 1, 'triangle'], [2, 0.4, 'sine'], [3, 0.2, 'sine'], [4, 0.08, 'sine']], decay: 1.4, sustain: 0 },
    organ: { parts: [[1, 1, 'sine'], [2, 0.5, 'sine'], [4, 0.25, 'sine'], [0.5, 0.4, 'sine']], decay: 0, sustain: 0.8 },
    bell: { parts: [[1, 1, 'sine'], [2.76, 0.5, 'sine'], [5.4, 0.3, 'sine'], [8.93, 0.15, 'sine']], decay: 2.6, sustain: 0 },
    synth: { parts: [[1, 1, 'sawtooth'], [1.005, 0.7, 'sawtooth']], decay: 0.6, sustain: 0.55, filter: 1800 }
  };
  function noteOn(midi) {
    var c = audio(); if (!c) return null;
    var def = SOUNDS[SOUND], t = c.currentTime, f = midiFreq(midi);
    var g = c.createGain(), oscs = [], sum = 0;
    def.parts.forEach(function (p) { sum += p[1]; });
    var peak = 0.5 / sum * def.parts.length * 0.6;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.012);
    if (def.decay) g.gain.setTargetAtTime(peak * def.sustain, t + 0.012, def.decay / 3);
    var dest = g;
    if (def.filter) {
      var fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = def.filter;
      fl.connect(g); dest = fl;
    }
    def.parts.forEach(function (p) {
      var o = c.createOscillator(), pg = c.createGain();
      o.type = p[2]; o.frequency.value = f * p[0]; pg.gain.value = p[1] / sum;
      o.connect(pg); pg.connect(dest); o.start(t); oscs.push(o);
    });
    g.connect(out());
    var stopped = false;
    function release(fast) {
      if (stopped) return; stopped = true;
      var n = c.currentTime;
      var tau = (SOUND === 'bell' && !fast) ? 0.5 : (SOUND === 'piano' ? 0.18 : 0.06);
      g.gain.cancelScheduledValues(n);
      g.gain.setTargetAtTime(0, n, tau);
      oscs.forEach(function (o) { try { o.stop(n + tau * 8 + 0.1); } catch (e) { } });
    }
    // safety: never leave a note ringing forever
    setTimeout(function () { release(true); }, 6000);
    return { release: release };
  }

  function noiseHit(t, dur, type, freq, vol, q) {
    var c = actx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; if (q) f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(out()); s.start(t); s.stop(t + dur + 0.02);
  }
  function drum(name, t) {
    var c = actx;
    if (name === 'kick') {
      var o = c.createOscillator(), g = c.createGain();
      o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
      g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.connect(g); g.connect(out()); o.start(t); o.stop(t + 0.32);
    } else if (name === 'snare') {
      noiseHit(t, 0.18, 'highpass', 1500, 0.7);
      var o2 = c.createOscillator(), g2 = c.createGain();
      o2.type = 'triangle'; o2.frequency.setValueAtTime(220, t);
      g2.gain.setValueAtTime(0.5, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      o2.connect(g2); g2.connect(out()); o2.start(t); o2.stop(t + 0.12);
    } else if (name === 'hat') {
      noiseHit(t, 0.05, 'highpass', 7000, 0.4);
    } else if (name === 'clap') {
      noiseHit(t, 0.03, 'bandpass', 1200, 0.7, 1.2);
      noiseHit(t + 0.012, 0.03, 'bandpass', 1200, 0.7, 1.2);
      noiseHit(t + 0.026, 0.16, 'bandpass', 1200, 0.7, 1.2);
    }
  }

  // piano keys: midi 60 (C4) .. 83 (B5)
  var WHITE_KEYS = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"];
  var BLACK_KEYS = { 1: 'w', 3: 'e', 6: 't', 8: 'y', 10: 'u', 13: 'o', 15: 'p' };
  var NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  var keyEls = {}, held = {}, pianoBuilt = false, keyMap = {};
  function buildPiano() {
    if (pianoBuilt) return; pianoBuilt = true;
    var host = $('piano'), whites = [], whiteIdx = -1;
    for (var s = 0; s < 24; s++) {
      var black = NAMES[s % 12].length === 2;
      if (!black) whiteIdx++;
      var b = document.createElement('button');
      b.type = 'button'; b.dataset.m = 60 + s;
      b.className = black ? 'bk' : 'wk';
      b.setAttribute('aria-label', NAMES[s % 12] + (s < 12 ? 4 : 5));
      if (black) b.style.left = (whiteIdx + 1) / 14 * 100 - 2.6 + '%';
      else { b.innerHTML = '<span>' + NAMES[s % 12] + '</span>'; whites.push(b); }
      keyEls[60 + s] = b;
      host.appendChild(b);
    }
    WHITE_KEYS.forEach(function (ch, i) {
      var idx = 0, n = -1;
      for (var s2 = 0; s2 < 24; s2++) { if (NAMES[s2 % 12].length === 1) { n++; if (n === i) { idx = s2; break; } } }
      keyMap[ch] = 60 + idx;
      var span = keyEls[60 + idx].querySelector('span'); if (span) span.textContent = NAMES[idx % 12] + ' ' + ch.toUpperCase();
    });
    Object.keys(BLACK_KEYS).forEach(function (s3) { keyMap[BLACK_KEYS[s3]] = 60 + (+s3); });

    host.addEventListener('pointerdown', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      e.preventDefault();
      try { b.setPointerCapture(e.pointerId); } catch (x) { }
      press(+b.dataset.m, 'p' + e.pointerId);
    });
    function up(e) { releaseKey('p' + e.pointerId); }
    host.addEventListener('pointerup', up);
    host.addEventListener('pointercancel', up);
    // slide a finger across keys
    host.addEventListener('pointermove', function (e) {
      var id = 'p' + e.pointerId, cur = held[id];
      if (!cur || e.buttons === 0) return;
      var el = document.elementFromPoint(e.clientX, e.clientY);
      var b = el && el.closest && el.closest('#piano button');
      if (b && +b.dataset.m !== cur.m) { releaseKey(id); press(+b.dataset.m, id); }
    });
    document.addEventListener('keydown', function (e) {
      if ($('panel-music').hidden || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target && e.target.tagName;
      if (t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA') return;
      var m = keyMap[e.key.toLowerCase()];
      if (m) { e.preventDefault(); press(m, 'k' + e.key.toLowerCase()); }
    });
    document.addEventListener('keyup', function (e) { releaseKey('k' + e.key.toLowerCase()); });
  }
  function press(m, id) {
    var h = noteOn(m);
    if (!h) { say('m-msg', 'Sound is not available in this browser.'); return; }
    held[id] = { m: m, h: h };
    keyEls[m].classList.add('down');
    var n = $('m-last'); if (n) n.textContent = 'Last note: ' + keyEls[m].getAttribute('aria-label');
    playedNotes++;
  }
  var playedNotes = 0;
  function releaseKey(id) {
    var h = held[id]; if (!h) return;
    delete held[id];
    h.h.release();
    var still = Object.keys(held).some(function (k) { return held[k].m === h.m; });
    if (!still) keyEls[h.m].classList.remove('down');
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-snd]'), function (b) {
    b.addEventListener('click', function () {
      SOUND = b.dataset.snd;
      Array.prototype.forEach.call(document.querySelectorAll('[data-snd]'), function (o) { o.classList.toggle('on', o === b); });
      audio();
      var h = noteOn(72); if (h) setTimeout(function () { h.release(); }, 350);
    });
  });
  buildPiano();

  // sequencer
  var pattern = {}, cellEls = {}, seqTimer = null, seqStep = 0, nextT = 0, seqOn = false;
  DRUMS.forEach(function (d) { pattern[d] = []; for (var i = 0; i < 16; i++) pattern[d].push(false); });
  var DNAME = { kick: '🥁 Kick', snare: '🪘 Snare', hat: '🔔 Hi-hat', clap: '👏 Clap' };
  (function buildSeq() {
    var host = $('seq');
    DRUMS.forEach(function (d) {
      var wrap = document.createElement('div'); wrap.className = 'seqrow';
      var lab = document.createElement('div'); lab.className = 'seqlab'; lab.textContent = DNAME[d];
      var steps = document.createElement('div'); steps.className = 'steps';
      cellEls[d] = [];
      for (var i = 0; i < 16; i++) (function (i) {
        var c = document.createElement('button');
        c.type = 'button'; c.className = 'st' + (i % 4 === 0 ? ' beat' : '');
        c.setAttribute('aria-label', DNAME[d].slice(3) + ' step ' + (i + 1)); c.setAttribute('aria-pressed', 'false');
        c.addEventListener('click', function () {
          pattern[d][i] = !pattern[d][i]; renderSeq();
          if (pattern[d][i] && audio()) drum(d, actx.currentTime + 0.01);
        });
        steps.appendChild(c); cellEls[d].push(c);
      })(i);
      wrap.appendChild(lab); wrap.appendChild(steps); host.appendChild(wrap);
    });
  })();
  function renderSeq() {
    DRUMS.forEach(function (d) {
      for (var i = 0; i < 16; i++) {
        cellEls[d][i].classList.toggle('on', pattern[d][i]);
        cellEls[d][i].setAttribute('aria-pressed', pattern[d][i] ? 'true' : 'false');
      }
    });
  }
  function showStep(i) {
    DRUMS.forEach(function (d) {
      for (var j = 0; j < 16; j++) cellEls[d][j].classList.toggle('cur', j === i);
    });
  }
  function bpm() { return +$('tempo').value; }
  function schedule() {
    while (nextT < actx.currentTime + 0.12) {
      var i = seqStep, t = nextT;
      DRUMS.forEach(function (d) { if (pattern[d][i]) drum(d, t); });
      setTimeout(function () { if (seqOn) showStep(i); }, Math.max(0, (t - actx.currentTime) * 1000));
      nextT += stepSeconds(bpm());
      seqStep = (seqStep + 1) % 16;
    }
  }
  function startSeq() {
    if (!audio()) { say('m-msg', 'Sound is not available in this browser.'); return; }
    if (seqOn) return;
    seqOn = true; seqStep = 0; nextT = actx.currentTime + 0.05;
    schedule(); seqTimer = setInterval(schedule, 25);
    $('s-play').textContent = '⏹ Stop'; $('s-play').setAttribute('aria-pressed', 'true');
  }
  function stopSeq() {
    if (!seqOn) return;
    seqOn = false; clearInterval(seqTimer); showStep(-1);
    $('s-play').textContent = '▶ Play'; $('s-play').setAttribute('aria-pressed', 'false');
  }
  $('s-play').addEventListener('click', function () { seqOn ? stopSeq() : startSeq(); });
  $('s-clear').addEventListener('click', function () {
    DRUMS.forEach(function (d) { for (var i = 0; i < 16; i++) pattern[d][i] = false; }); renderSeq();
  });
  $('tempo').addEventListener('input', function () { $('tempo-v').textContent = bpm() + ' BPM'; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-preset]'), function (b) {
    b.addEventListener('click', function () {
      var p = PRESETS[b.dataset.preset];
      DRUMS.forEach(function (d) { for (var i = 0; i < 16; i++) pattern[d][i] = p[d][i] === 'x'; });
      renderSeq();
    });
  });
  renderSeq();

  /* ---------- 3. pixel art maker ---------- */
  var pxReady = false, px = {};
  function ensurePixel() {
    if (pxReady) return; pxReady = true;
    var cv = $('px'), ctx = cv.getContext('2d'), prev = $('px-prev'), pctx = prev.getContext('2d');
    var N = 16, grids = {}, tool = 'paint', color = '#e03131', mirror = false, painting = false, lastCell = -1;
    var undo = new UndoStack(20);
    function blank(n) { var a = []; for (var i = 0; i < n * n; i++) a.push(''); return a; }
    grids[16] = blank(16); grids[32] = blank(32);
    var cells = grids[16];
    function syncBtns() { $('p-undo').disabled = !undo.canUndo(); $('p-redo').disabled = !undo.canRedo(); }
    function render() {
      var cs = cv.width / N, i, x, y;
      pctx.clearRect(0, 0, N, N);
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
        i = y * N + x;
        ctx.fillStyle = (x + y) % 2 ? '#e9ecef' : '#f8f9fa';
        ctx.fillRect(x * cs, y * cs, cs, cs);
        if (cells[i]) {
          ctx.fillStyle = cells[i]; ctx.fillRect(x * cs, y * cs, cs, cs);
          pctx.fillStyle = cells[i]; pctx.fillRect(x, y, 1, 1);
        }
      }
      if (N === 32) {
        ctx.strokeStyle = '#0001'; ctx.lineWidth = 1;
      }
    }
    function setSize(n) {
      grids[N] = cells; N = n; cells = grids[N];
      cv.width = cv.height = n === 16 ? 384 : 384;
      prev.width = prev.height = n; prev.style.width = n + 'px'; prev.style.height = n + 'px';
      undo = new UndoStack(20); syncBtns(); render();
      $('p-s16').classList.toggle('on', n === 16); $('p-s32').classList.toggle('on', n === 32);
    }
    function cellAt(e) {
      var r = cv.getBoundingClientRect();
      var x = Math.floor((e.clientX - r.left) / r.width * N), y = Math.floor((e.clientY - r.top) / r.height * N);
      if (x < 0 || y < 0 || x >= N || y >= N) return null;
      return { x: x, y: y };
    }
    function paintCell(c) {
      var val = tool === 'erase' ? '' : color;
      cells[c.y * N + c.x] = val;
      if (mirror) cells[c.y * N + (N - 1 - c.x)] = val;
    }
    cv.addEventListener('pointerdown', function (e) {
      e.preventDefault(); if (e.button > 0) return;
      var c = cellAt(e); if (!c) return;
      undo.push(cells.slice()); syncBtns();
      if (tool === 'fill') {
        floodFillGrid(cells, N, N, c.x, c.y, color);
        if (mirror) floodFillGrid(cells, N, N, N - 1 - c.x, c.y, color);
        render(); return;
      }
      painting = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { }
      lastCell = c.y * N + c.x; paintCell(c); render();
    });
    cv.addEventListener('pointermove', function (e) {
      if (!painting) return; e.preventDefault();
      var c = cellAt(e); if (!c || c.y * N + c.x === lastCell) return;
      lastCell = c.y * N + c.x; paintCell(c); render();
    });
    function end() { painting = false; lastCell = -1; }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);

    $('p-undo').addEventListener('click', function () {
      var s = undo.undo(cells.slice()); if (s) { cells = grids[N] = s; render(); } syncBtns();
    });
    $('p-redo').addEventListener('click', function () {
      var s = undo.redo(cells.slice()); if (s) { cells = grids[N] = s; render(); } syncBtns();
    });
    $('p-clear').addEventListener('click', function () {
      if (!window.confirm('Clear the pixel picture?')) return;
      undo.push(cells.slice()); cells = grids[N] = blank(N); render(); syncBtns();
    });
    $('p-mirror').addEventListener('click', function () {
      mirror = !mirror; this.classList.toggle('on', mirror); this.setAttribute('aria-pressed', mirror);
    });
    $('p-s16').addEventListener('click', function () { if (N !== 16) setSize(16); });
    $('p-s32').addEventListener('click', function () { if (N !== 32) setSize(32); });
    ['paint', 'erase', 'fill'].forEach(function (t) {
      $('p-' + t).addEventListener('click', function () {
        tool = t;
        ['paint', 'erase', 'fill'].forEach(function (o) { $('p-' + o).classList.toggle('on', o === t); });
      });
    });
    swatches($('p-colors'), function (c) { color = c; if (tool === 'erase') $('p-paint').click(); })(color);

    $('p-save').addEventListener('click', function () {
      var ok = lsSet('kc.create.pixel' + N, JSON.stringify(cells));
      say('p-msg', ok ? 'Saved on this device (' + N + ' x ' + N + ').' : 'Could not save: browser storage is blocked.');
    });
    $('p-load').addEventListener('click', function () {
      var raw = lsGet('kc.create.pixel' + N), arr = null;
      try { arr = JSON.parse(raw); } catch (e) { }
      if (!Array.isArray(arr) || arr.length !== N * N) { say('p-msg', 'No saved ' + N + ' x ' + N + ' picture yet.'); return; }
      undo.push(cells.slice()); cells = grids[N] = arr.map(function (v) { return typeof v === 'string' ? v : ''; });
      render(); syncBtns(); say('p-msg', 'Loaded your saved picture.');
    });
    $('p-png').addEventListener('click', function () {
      var scale = N === 16 ? 32 : 16, out = document.createElement('canvas');
      out.width = out.height = N * scale;
      var o = out.getContext('2d'); o.imageSmoothingEnabled = false;
      o.drawImage(prev, 0, 0, N, N, 0, 0, N * scale, N * scale);
      download(out.toDataURL('image/png'), 'pixel-art-' + N + '.png', 'p-link');
      say('p-msg', 'Saved as pixel-art-' + N + '.png (' + N * scale + ' px wide).');
    });
    px.cells = function () { return cells; };
    setSize(16);
    // restore the saved 16x16 picture if there is one
    try {
      var saved = JSON.parse(lsGet('kc.create.pixel16'));
      if (Array.isArray(saved) && saved.length === 256) { cells = grids[16] = saved; render(); }
    } catch (e) { }
  }

  showTab(location.hash.slice(1) || 'draw');
})();
