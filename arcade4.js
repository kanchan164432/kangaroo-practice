/* Brain Arcade extras 3: snake, 2048, simon, whack-a-mole. Uses ARC helpers. Scores stay on this device. */
(function () {
  'use strict';
  var A = window.ARC, $ = function (i) { return document.getElementById(i); };
  var active = '';   // which keyboard game is showing
  function show(id) { active = id; }
  [['t9', 'sn'], ['t10', 'tf'], ['t11', 'si'], ['t12', 'wm']].forEach(function (p) { $(p[0]).addEventListener('click', function () { show(p[1]); }); });
  ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't13', 't14'].forEach(function (t) { $(t).addEventListener('click', function () { active = ''; }); });
  var swipe = function (el, cb) {
    var x0, y0; el.addEventListener('pointerdown', function (e) { x0 = e.clientX; y0 = e.clientY; });
    el.addEventListener('pointerup', function (e) { if (x0 == null) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; cb(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); });
  };
  var KEYS = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D' };
  document.addEventListener('keydown', function (e) { var d = KEYS[e.key]; if (!d || !active) return; e.preventDefault(); if (active === 'sn') sdir(d); if (active === 'tf') tmove(d); });

  /* ---------- Snake ---------- */
  var N = 16, C = 20, sx = $('snc').getContext('2d'), snake, dir, ndir, food, sc, running = false, st = 0, sb = A.ls('arc.snake', 0);
  $('snb').textContent = sb;
  function sdraw() {
    sx.fillStyle = '#1b5e20'; sx.fillRect(0, 0, 320, 320);
    sx.font = '18px serif'; sx.textAlign = 'center'; sx.textBaseline = 'middle';
    if (food) sx.fillText('🍎', food[0] * C + 10, food[1] * C + 11);
    (snake || []).forEach(function (s, i) { sx.fillStyle = i ? '#a5d6a7' : '#fff59d'; sx.fillRect(s[0] * C + 1, s[1] * C + 1, C - 2, C - 2); });
  }
  function place() { do { food = [A.rnd(N), A.rnd(N)]; } while (snake.some(function (s) { return s[0] === food[0] && s[1] === food[1]; })); }
  function sdir(d) { var o = { L: 'R', R: 'L', U: 'D', D: 'U' }; if (d !== o[dir]) ndir = d; }
  function sstep() {
    dir = ndir; var h = snake[0], n = [h[0] + (dir === 'R') - (dir === 'L'), h[1] + (dir === 'D') - (dir === 'U')];
    if (n[0] < 0 || n[1] < 0 || n[0] >= N || n[1] >= N || snake.some(function (s) { return s[0] === n[0] && s[1] === n[1]; })) return send();
    snake.unshift(n);
    if (n[0] === food[0] && n[1] === food[1]) { sc++; $('sns').textContent = sc; if (sc % 5 === 0) A.reward(); place(); clearInterval(st); st = setInterval(sstep, Math.max(60, 140 - sc * 3)); } else snake.pop();
    sdraw();
  }
  function send() { clearInterval(st); running = false; if (sc > 0) A.win('Snake'); var t = 'Game over! You ate ' + sc + '.'; if (sc > sb) { sb = sc; A.sv('arc.snake', sb); $('snb').textContent = sb; t += ' New best!'; } $('snm').textContent = t; $('sng').textContent = 'Play again'; sdraw(); }
  function sstart() { snake = [[8, 8], [7, 8], [6, 8]]; dir = ndir = 'R'; sc = 0; $('sns').textContent = 0; place(); running = true; $('snm').textContent = 'Go!'; $('sng').textContent = 'Restart'; clearInterval(st); st = setInterval(sstep, 140); sdraw(); }
  $('sng').onclick = sstart; document.querySelectorAll('[data-sn]').forEach(function (b) { b.onclick = function () { sdir(b.dataset.sn); }; });
  swipe($('snc'), sdir); sdraw();
  A.stops.push(function () { clearInterval(st); running = false; });

  /* ---------- 2048 ---------- */
  var G, ts = 0, tb = A.ls('arc.2048', 0), maxT = 0; $('tfb').textContent = tb;
  var COL = { 0: '#cdc1b4', 2: '#eee4da', 4: '#ede0c8', 8: '#f2b179', 16: '#f59563', 32: '#f67c5f', 64: '#f65e3b', 128: '#edcf72', 256: '#edcc61', 512: '#edc850', 1024: '#edc53f', 2048: '#edc22e' };
  function tdraw() { var g = $('tg'); g.textContent = ''; G.forEach(function (r) { r.forEach(function (v) { var d = document.createElement('div'); d.textContent = v || ''; d.style.background = COL[v] || '#3c3a32'; if (v > 4) d.style.color = '#fff'; g.appendChild(d); }); }); $('tfs').textContent = ts; }
  function add() { var e = []; G.forEach(function (r, i) { r.forEach(function (v, j) { if (!v) e.push([i, j]); }); }); if (!e.length) return; var c = e[A.rnd(e.length)]; G[c[0]][c[1]] = Math.random() < 0.9 ? 2 : 4; }
  function line(a) { var v = a.filter(Boolean), out = [], i, gained = 0; for (i = 0; i < v.length; i++) { if (v[i] === v[i + 1]) { out.push(v[i] * 2); gained += v[i] * 2; i++; } else out.push(v[i]); } while (out.length < 4) out.push(0); return [out, gained]; }
  function tmove(d) {
    var before = JSON.stringify(G), gain = 0, i, j, r;
    if (d === 'L' || d === 'R') { for (i = 0; i < 4; i++) { var row = d === 'L' ? G[i] : G[i].slice().reverse(); r = line(row); gain += r[1]; G[i] = d === 'L' ? r[0] : r[0].reverse(); } }
    else { for (j = 0; j < 4; j++) { var col = G.map(function (x) { return x[j]; }); if (d === 'D') col.reverse(); r = line(col); gain += r[1]; if (d === 'D') r[0].reverse(); for (i = 0; i < 4; i++) G[i][j] = r[0][i]; } }
    if (JSON.stringify(G) === before) return;
    ts += gain; add(); tdraw();
    var m = Math.max.apply(null, [].concat.apply([], G)); if (m > maxT && m >= 32) A.reward(); maxT = Math.max(maxT, m);
    if (ts > tb) { tb = ts; A.sv('arc.2048', tb); $('tfb').textContent = tb; }
    if (m >= 2048) $('tfm').textContent = 'You made 2048! 🏆';
    else if (!canMove()) $('tfm').textContent = 'No more moves. Press New game.';
  }
  function canMove() { for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { if (!G[i][j]) return true; if (j < 3 && G[i][j] === G[i][j + 1]) return true; if (i < 3 && G[i][j] === G[i + 1][j]) return true; } return false; }
  function tnew() { G = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]; ts = 0; maxT = 0; add(); add(); $('tfm').textContent = 'Arrow keys or swipe. Equal tiles merge.'; tdraw(); }
  $('tfn').onclick = tnew; document.querySelectorAll('[data-tf]').forEach(function (b) { b.onclick = function () { tmove(b.dataset.tf); }; });
  swipe($('tg'), tmove); tnew();

  /* ---------- Simon ---------- */
  var PAD = [['#e03131', 262], ['#2f9e44', 330], ['#1c7ed6', 392], ['#f59f00', 523]], seq = [], pi = 0, accept = false, sib = A.ls('arc.simon', 0), sround = 0, tmr = [], ac;
  $('sib').textContent = sib;
  var pads = PAD.map(function (p, i) { var b = document.createElement('button'); b.type = 'button'; b.style.background = p[0]; b.setAttribute('aria-label', 'Pad ' + (i + 1)); b.onclick = function () { press(i); }; $('sip').appendChild(b); return b; });
  function tone(f) { try { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = ac || new AC(); var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = 0.15; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.25); } catch (e) { /* ignore */ } }
  function flash(i) { pads[i].classList.add('lit'); tone(PAD[i][1]); setTimeout(function () { pads[i].classList.remove('lit'); }, 300); }
  function play() { accept = false; $('sim').textContent = 'Watch…'; tmr.forEach(clearTimeout); tmr = []; seq.forEach(function (s, k) { tmr.push(setTimeout(function () { flash(s); }, 600 + k * 600)); }); tmr.push(setTimeout(function () { accept = true; pi = 0; $('sim').textContent = 'Your turn!'; }, 600 + seq.length * 600)); }
  function press(i) {
    if (!accept) return; flash(i);
    if (i !== seq[pi]) { accept = false; if (sround > 0) A.win('Simon'); var t = 'Wrong pad! You reached round ' + sround + '.'; if (sround > sib) { sib = sround; A.sv('arc.simon', sib); $('sib').textContent = sib; t += ' New best!'; } $('sim').textContent = t; $('sig').textContent = 'Play again'; return; }
    pi++; if (pi === seq.length) { sround++; $('sis').textContent = sround; A.reward(); seq.push(A.rnd(4)); accept = false; tmr.push(setTimeout(play, 900)); }
  }
  $('sig').onclick = function () { tmr.forEach(clearTimeout); seq = [A.rnd(4)]; sround = 0; $('sis').textContent = 0; $('sig').textContent = 'Restart'; play(); };
  A.stops.push(function () { tmr.forEach(clearTimeout); accept = false; });

  /* ---------- Whack-a-mole ---------- */
  var holes = [], wscore = 0, wleft = 30, wti = 0, wmo = 0, wb = A.ls('arc.mole', 0), wup = -1, wrun = false;
  $('wmb').textContent = wb;
  for (var k = 0; k < 9; k++) (function (n) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Hole ' + (n + 1)); b.onclick = function () { if (!wrun || wup !== n) return; wscore++; wup = -1; b.textContent = '💥'; $('wms').textContent = wscore; if (wscore % 5 === 0) A.reward(); }; holes.push(b); $('wg').appendChild(b); })(k);
  function pop() { if (!wrun) return; if (wup >= 0) holes[wup].textContent = ''; wup = A.rnd(9); holes[wup].textContent = '🐹'; clearTimeout(wmo); wmo = setTimeout(pop, Math.max(380, 800 - wscore * 12)); }
  function wend() { wrun = false; clearInterval(wti); clearTimeout(wmo); holes.forEach(function (b) { b.textContent = ''; }); wup = -1; if (wscore > 0) A.win('Whack-a-Mole'); var t = 'Time is up! You whacked ' + wscore + '.'; if (wscore > wb) { wb = wscore; A.sv('arc.mole', wb); $('wmb').textContent = wb; t += ' New best!'; } $('wmm').textContent = t; $('wmg').textContent = 'Play again'; }
  $('wmg').onclick = function () { clearInterval(wti); clearTimeout(wmo); wscore = 0; wleft = 30; $('wms').textContent = 0; $('wmt').textContent = 30; wrun = true; $('wmm').textContent = 'Go!'; $('wmg').textContent = 'Restart'; pop(); wti = setInterval(function () { wleft--; $('wmt').textContent = wleft; if (wleft <= 0) wend(); }, 1000); };
  A.stops.push(function () { if (wrun) wend(); });
})();
