/* Brain Arcade extras: cricket, catch, memory. Uses ARC helpers from arcade.html. Scores stay on this device. */
(function () {
  'use strict';
  var A = window.ARC, $ = function (i) { return document.getElementById(i); };

  /* ---------- Cricket: time your hit ---------- */
  var cc = $('crc'), cx = cc.getContext('2d'), CW = cc.width, CH = cc.height, HITY = 340;
  var runs = 0, ball = 0, cb = null, raf = 0, cbest = A.ls('arc.cricket', 0), over = true, wait = 0, lastT = 0, msgT = '';
  $('crbest').textContent = cbest;
  function cdraw() {
    cx.clearRect(0, 0, CW, CH);
    cx.fillStyle = '#c8e6c9'; cx.fillRect(0, 0, CW, CH);
    cx.fillStyle = '#e6c27a'; cx.fillRect(110, 0, 100, CH);                       // pitch
    cx.fillStyle = '#fff'; cx.fillRect(110, HITY + 36, 100, 3);                  // crease
    cx.fillStyle = '#6d4c41'; [150, 160, 170].forEach(function (x) { cx.fillRect(x, HITY + 46, 4, 26); });  // stumps
    cx.font = '38px serif'; cx.textAlign = 'center'; cx.fillText('🏏', 160, HITY + 30);
    cx.fillText('🧑', 160, 40);                                                  // bowler
    cx.strokeStyle = '#ffffff88'; cx.setLineDash([6, 6]); cx.strokeRect(112, HITY - 28, 96, 56); cx.setLineDash([]); // hit zone
    if (cb) { cx.font = '26px serif'; cx.fillText('🔴', cb.x, cb.y); }
    if (msgT) { cx.font = 'bold 34px system-ui'; cx.fillStyle = '#4a148c'; cx.fillText(msgT, 160, 210); }
  }
  function cstep(t) {
    raf = requestAnimationFrame(cstep);
    var dt = Math.min(0.05, (t - lastT) / 1000 || 0.016); lastT = t;
    if (cb && !cb.done) {
      cb.y += cb.v * dt; cb.x = 160 + Math.sin(cb.y / 60) * cb.sw;
      if (cb.y > HITY + 60) { cb.done = true; result('bowled'); }
    } else if (!over && !cb && wait > 0) { wait -= dt; if (wait <= 0) bowl(); }
    cdraw();
  }
  function bowl() {
    if (ball >= 6) return endOver();
    ball++; $('crb').textContent = ball; msgT = '';
    cb = { x: 160, y: 60, v: 220 + A.rnd(180) + ball * 12, sw: A.rnd(3) ? 0 : 14 + A.rnd(10), done: false };
  }
  function result(kind, r) {
    var m;
    if (kind === 'bowled') m = 'BOWLED! 0 runs';
    else { runs += r; $('crs').textContent = runs; m = r === 6 ? 'SIX! 🎉' : r === 4 ? 'FOUR!' : r + (r === 1 ? ' run' : ' runs'); if (r >= 4) A.reward(); }
    msgT = m; $('crm').textContent = m; cb = null; wait = 1.1;
  }
  function hit() {
    if (over) return; if (!cb || cb.done) return;
    var d = Math.abs(cb.y - HITY); cb.done = true;
    if (d < 10) result('hit', 6); else if (d < 22) result('hit', 4); else if (d < 38) result('hit', 2); else if (d < 60) result('hit', 1); else result('bowled');
  }
  function endOver() {
    over = true; cb = null; msgT = ''; if (runs > 0) A.win('Cricket'); var t = 'Over finished! You scored ' + runs + ' runs.';
    if (runs > cbest) { cbest = runs; A.sv('arc.cricket', cbest); $('crbest').textContent = cbest; t += ' New best!'; }
    $('crm').textContent = t; $('crn').textContent = 'Play another over';
  }
  function startOver() { runs = 0; ball = 0; over = false; $('crs').textContent = 0; $('crb').textContent = 0; cb = null; wait = 0.5; $('crm').textContent = 'Get ready…'; if (!raf) raf = requestAnimationFrame(cstep); }
  function cstop() { cancelAnimationFrame(raf); raf = 0; over = true; cb = null; }
  $('crn').onclick = startOver; $('crh').onclick = hit; cc.addEventListener('pointerdown', hit);
  document.addEventListener('keydown', function (e) { if (e.code === 'Space' && !$('cr').hidden) { e.preventDefault(); hit(); } });
  cdraw(); A.stops.push(cstop);

  /* ---------- Catch: fruit falls, bombs hurt ---------- */
  var kc = $('cac'), kx = kc.getContext('2d'), KW = kc.width, KH = kc.height;
  var bx = KW / 2, items = [], caught = 0, lives = 3, run = false, kraf = 0, kt = 0, spawn = 0, kbest = A.ls('arc.catch', 0), keys = {};
  $('cabest').textContent = kbest;
  var FR = ['🍎', '🍌', '🍇', '🍓', '🍊', '🍉'];
  function kdraw() {
    kx.clearRect(0, 0, KW, KH); kx.textAlign = 'center'; kx.font = '28px serif';
    items.forEach(function (o) { kx.fillText(o.e, o.x, o.y); });
    kx.font = '48px serif'; kx.fillText('🧺', bx, KH - 14);
  }
  function kend() {
    run = false; cancelAnimationFrame(kraf); kraf = 0;
    if (caught > 0) A.win('Catch'); var t = 'Game over! You caught ' + caught + '.'; if (caught > kbest) { kbest = caught; A.sv('arc.catch', kbest); $('cabest').textContent = kbest; t += ' New best!'; }
    $('cam').textContent = t; $('cag').textContent = 'Play again';
  }
  function kstep(t) {
    kraf = requestAnimationFrame(kstep); var dt = Math.min(0.05, (t - kt) / 1000 || 0.016); kt = t;
    if (keys.ArrowLeft) bx -= 280 * dt; if (keys.ArrowRight) bx += 280 * dt; bx = Math.max(28, Math.min(KW - 28, bx));
    spawn -= dt; if (spawn <= 0) { var bomb = Math.random() < 0.22; items.push({ x: 20 + A.rnd(KW - 40), y: -10, v: 120 + caught * 4 + A.rnd(70), bomb: bomb, e: bomb ? '💣' : FR[A.rnd(FR.length)] }); spawn = Math.max(0.45, 1 - caught * 0.015); }
    for (var i = items.length - 1; i >= 0; i--) {
      var o = items[i]; o.y += o.v * dt;
      if (o.y > KH - 50 && o.y < KH - 8 && Math.abs(o.x - bx) < 36) {
        items.splice(i, 1);
        if (o.bomb) { lives--; $('cal').textContent = lives; $('cam').textContent = 'Boom! 💥'; if (lives <= 0) { kend(); break; } }
        else { caught++; $('cas').textContent = caught; if (caught % 5 === 0) A.reward(); }
      } else if (o.y > KH + 20) { items.splice(i, 1); if (!o.bomb) { /* missed fruit is fine */ } }
    }
    kdraw();
  }
  function kstart() { items = []; caught = 0; lives = 3; bx = KW / 2; spawn = 0.3; run = true; $('cas').textContent = 0; $('cal').textContent = 3; $('cam').textContent = 'Go!'; $('cag').textContent = 'Restart'; if (!kraf) kraf = requestAnimationFrame(kstep); }
  function kstop() { run = false; cancelAnimationFrame(kraf); kraf = 0; }
  function moveTo(ev) { var r = kc.getBoundingClientRect(); bx = (ev.clientX - r.left) * KW / r.width; }
  kc.addEventListener('pointerdown', function (e) { kc.setPointerCapture && kc.setPointerCapture(e.pointerId); moveTo(e); });
  kc.addEventListener('pointermove', function (e) { if (e.buttons || e.pointerType === 'touch') moveTo(e); });
  document.addEventListener('keydown', function (e) { if (!$('ca').hidden && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { keys[e.key] = true; e.preventDefault(); } });
  document.addEventListener('keyup', function (e) { keys[e.key] = false; });
  $('cal2').onclick = function () { bx -= 40; }; $('car2').onclick = function () { bx += 40; };
  $('cag').onclick = kstart; kdraw(); A.stops.push(kstop);

  /* ---------- Memory: 8 pairs ---------- */
  var EM = ['🐶', '🐱', '🦁', '🐼', '🐸', '🦋', '🐢', '🐙', '🍎', '🚀', '⚽', '🌈'];
  var first = null, lock = false, moves = 0, pairs = 0, mbest = A.ls('arc.memory', 0);
  if (mbest) $('membest').textContent = mbest;
  function mnew() {
    var set = A.shuf(EM.slice()).slice(0, 8), deck = A.shuf(set.concat(set)), g = $('mg'); g.textContent = '';
    first = null; lock = false; moves = 0; pairs = 0; $('mem1').textContent = 0; $('mem2').textContent = 0; $('mem3').textContent = 'Flip two cards.';
    deck.forEach(function (e) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = '❓'; b.setAttribute('aria-label', 'Hidden card');
      b.onclick = function () {
        if (lock || b.classList.contains('up') || b.classList.contains('done')) return;
        b.textContent = e; b.className = 'up';
        if (!first) { first = { b: b, e: e }; return; }
        moves++; $('mem1').textContent = moves;
        if (first.e === e) {
          first.b.className = b.className = 'done'; first = null; pairs++; $('mem2').textContent = pairs; A.reward();
          if (pairs === 8) { A.win('Memory'); var t = 'You found them all in ' + moves + ' moves!'; if (!mbest || moves < mbest) { mbest = moves; A.sv('arc.memory', mbest); $('membest').textContent = mbest; t += ' New best!'; } $('mem3').textContent = t; }
        } else {
          lock = true; var f = first; first = null;
          setTimeout(function () { f.b.textContent = b.textContent = '❓'; f.b.className = b.className = ''; lock = false; }, 800);
        }
      };
      g.appendChild(b);
    });
  }
  $('mnew').onclick = mnew; mnew();
})();
