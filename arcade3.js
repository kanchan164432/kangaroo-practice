/* Brain Arcade extras 2: spelling, dice race, basketball. Uses ARC helpers from arcade.html. Scores stay on this device. */
(function () {
  'use strict';
  var A = window.ARC, $ = function (i) { return document.getElementById(i); };

  /* ---------- Spelling ---------- */
  var W = [['🐘', 'elephant'], ['🐱', 'cat'], ['🐶', 'dog'], ['🍎', 'apple'], ['🍌', 'banana'], ['🌞', 'sun'], ['🌙', 'moon'], ['⭐', 'star'], ['🚗', 'car'], ['🚌', 'bus'], ['✈️', 'plane'], ['🏠', 'house'], ['🌳', 'tree'], ['🌸', 'flower'], ['🐟', 'fish'], ['🐦', 'bird'], ['🦁', 'lion'], ['🐼', 'panda'], ['🍇', 'grapes'], ['🍓', 'strawberry'], ['⚽', 'football'], ['📚', 'books'], ['🚀', 'rocket'], ['🐸', 'frog'], ['🦋', 'butterfly'], ['🥕', 'carrot'], ['🍞', 'bread'], ['🐢', 'turtle'], ['🌈', 'rainbow'], ['🪁', 'kite']];
  var sc = 0, sk = 0, sb = A.ls('arc.spell', 0), cw, typed, order = [], seenW = [];
  $('spb').textContent = sb;
  function say() { try { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(cw[1]); u.lang = 'en-US'; u.rate = 0.8; speechSynthesis.speak(u); } catch (e) { /* ignore */ } }
  function sdraw() {
    var w = $('spw'), t = $('spt'); w.textContent = ''; t.textContent = '';
    for (var i = 0; i < cw[1].length; i++) { var s = document.createElement('span'); s.textContent = typed[i] || ''; w.appendChild(s); }
    order.forEach(function (c, i) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = c.ch; b.disabled = c.used;
      b.onclick = function () {
        if (c.used || typed.length >= cw[1].length) return; c.used = true; typed.push(c.ch); sdraw();
        if (typed.length === cw[1].length) {
          if (typed.join('') === cw[1]) { A.win('Spelling'); sc++; sk++; $('sps').textContent = sc; $('spk').textContent = sk; if (sc > sb) { sb = sc; A.sv('arc.spell', sb); $('spb').textContent = sb; } $('spm').textContent = '✓ ' + cw[1] + '!'; A.reward(); setTimeout(snext, 900); }
          else { sk = 0; $('spk').textContent = 0; $('spm').textContent = 'Not quite. Try again!'; setTimeout(function () { typed = []; order.forEach(function (o) { o.used = false; }); sdraw(); }, 900); }
        }
      };
      t.appendChild(b);
    });
  }
  function snext() {
    if (!seenW.length) seenW = A.shuf(W.slice());
    cw = seenW.pop(); typed = []; $('spe').textContent = cw[0]; $('spm').textContent = '';
    order = A.shuf(cw[1].split('')).map(function (ch) { return { ch: ch, used: false }; }); sdraw(); say();
  }
  $('spl').onclick = say; $('spc').onclick = function () { typed = []; order.forEach(function (o) { o.used = false; }); sdraw(); };
  $('spn').onclick = function () { sk = 0; $('spk').textContent = 0; $('spm').textContent = 'It was ' + cw[1] + '.'; setTimeout(snext, 1200); };
  snext();

  /* ---------- Dice race ---------- */
  var END = 40, pos = [0, 0], turn = 0, busy = false, wins = A.ls('arc.dice', [0, 0]), over = false;
  $('drw').textContent = wins[0]; $('drc').textContent = wins[1];
  function board() {
    var b = $('drb'); b.textContent = '';
    for (var i = 1; i <= END; i++) {
      var c = document.createElement('div'); c.textContent = i === END ? '🏁' : i; if (i === END) c.className = 'fin';
      var s = ''; if (pos[0] === i) s += '🧒'; if (pos[1] === i) s += '🤖'; if (s) { c.textContent = s; c.style.background = '#e0d4ff'; }
      b.appendChild(c);
    }
  }
  function roll(who) {
    var d = 1 + A.rnd(6); $('drd').textContent = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][d];
    var n = pos[who] + d; var name = who ? 'The computer' : 'You';
    if (n > END) { $('drm').textContent = name + ' rolled ' + d + ' but needs an exact roll to finish.'; n = pos[who]; }
    else { pos[who] = n; $('drm').textContent = name + ' rolled ' + d + '.'; if (n === pos[1 - who] && n !== END && n > 0) { pos[1 - who] = 0; $('drm').textContent += ' ' + (who ? 'You were sent back to the start!' : 'You sent the computer back to the start! 🎉'); if (!who) A.reward(); } }
    board();
    if (pos[who] === END) { over = true; if (!who) A.win('Dice Race'); wins[who]++; A.sv('arc.dice', wins); $('drw').textContent = wins[0]; $('drc').textContent = wins[1]; $('drm').textContent = who ? 'The computer won this time. Try again!' : 'You won the race! 🏆'; if (!who) A.reward(); return false; }
    return d === 6;
  }
  function cpu() {
    if (over) return;
    setTimeout(function () { var again = roll(1); if (over) { busy = false; return; } if (again) cpu(); else { busy = false; $('drm').textContent += ' Your turn!'; } }, 900);
  }
  $('drr').onclick = function () { if (busy || over) return; var again = roll(0); if (over) return; if (!again) { busy = true; cpu(); } else $('drm').textContent += ' A six! Roll again.'; };
  $('drn').onclick = function () { pos = [0, 0]; over = false; busy = false; $('drm').textContent = 'Race to square 40! Roll a 6 to roll again.'; $('drd').textContent = '🎲'; board(); };
  board();

  /* ---------- Basketball ---------- */
  var bn = 0, bs = 0, bbest = A.ls('arc.hoops', 0), bp = 0, dir = 1, zl = 40, zw = 24, bt = 0, bshot = false;
  $('bbbest').textContent = bbest;
  function zone() { zw = Math.max(10, 26 - bn * 1.5); zl = 5 + A.rnd(Math.floor(85 - zw)); var z = $('bbz'); z.style.left = zl + '%'; z.style.width = zw + '%'; }
  function bmove() { bp += dir * (2 + bn * 0.4); if (bp >= 96) { bp = 96; dir = -1; } if (bp <= 0) { bp = 0; dir = 1; } $('bbp').style.left = bp + '%'; }
  function bstart() { clearInterval(bt); bt = setInterval(bmove, 30); }
  function bstop() { clearInterval(bt); bt = 0; }
  function bnew() { bn = 0; bs = 0; bshot = false; $('bbs').textContent = 0; $('bbn').textContent = 0; $('bbm').textContent = 'Tap SHOOT when the moving bar is inside the green zone.'; $('bba').textContent = '🏀'; zone(); bstart(); }
  $('bbg').onclick = function () {
    if (bshot || bn >= 10 || !bt) return; bshot = true; bstop(); bn++; $('bbn').textContent = bn;
    var centre = bp + 5, ok = centre >= zl && centre <= zl + zw;
    $('bba').textContent = ok ? '🏀 ➜ 🥅' : '🏀 ✗';
    if (ok) { bs++; $('bbs').textContent = bs; $('bbm').textContent = 'SWISH! 🎉'; A.reward(); } else $('bbm').textContent = 'Missed! Try the next one.';
    setTimeout(function () {
      bshot = false;
      if (bn >= 10) { if (bs > 0) A.win('Basketball'); var t = 'Game over! You scored ' + bs + ' of 10.'; if (bs > bbest) { bbest = bs; A.sv('arc.hoops', bbest); $('bbbest').textContent = bbest; t += ' New best!'; } $('bbm').textContent = t; return; }
      $('bba').textContent = '🏀'; zone(); bstart();
    }, 1000);
  };
  $('bbnew').onclick = bnew; zone();
  A.stops.push(bstop);
  document.addEventListener('click', function (e) { if (e.target && e.target.id === 't8' && !bt && bn < 10) bstart(); });
})();
