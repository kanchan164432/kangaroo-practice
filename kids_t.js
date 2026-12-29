(function () {
  const BAND = 6;
  const css = document.createElement('style');
  css.textContent = `
  .kt-wrap{max-width:780px;margin:0 auto;text-align:center}
  .kt-st{font-weight:800;font-size:clamp(15px,4vw,20px);min-height:1.5em;margin:4px 6px}
  .kt-rule{font-size:clamp(12px,3.2vw,14px);color:#495057;margin:4px 8px}
  .kt-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}
  .kt-btn{font-size:clamp(16px,4.5vw,22px)!important;padding:8px 18px!important;margin:0!important;min-width:0!important;width:auto!important}
  .kt-svg{display:block;margin:4px auto;touch-action:manipulation;user-select:none;-webkit-user-select:none}
  .kt-hex{width:min(97vw,860px);min-width:300px;height:auto}
  .kt-bgb{width:min(97vw,780px,calc((100vh - 250px)*1.2));min-width:300px;height:auto;background:#fff;border:3px solid #6b4423;border-radius:8px}
  .kt-fg{width:min(94vw,520px,calc(100vh - 280px));min-width:290px;height:auto;background:#e7f5ff;border:3px solid #1c7ed6;border-radius:10px}
  .kt-d{display:inline-block;width:1.25em;height:1.25em;line-height:1.25em;font-size:clamp(38px,10vw,54px);background:#fff;border-radius:12px;border:3px solid #333;margin:0 5px;vertical-align:middle}
  .kt-d.used{opacity:.3}.kt-d.spin{animation:kt-sp .3s linear infinite}@keyframes kt-sp{50%{transform:rotate(20deg) scale(1.1)}}
  .kt-pl{padding:5px 12px;border-radius:16px;background:#f1f3f5;font-weight:700;font-size:clamp(12px,3.4vw,16px)}
  `;
  document.head.appendChild(css);

  const T = (fn, ms) => timers.push(setTimeout(() => { if ($('#kt-root')) fn(); }, ms));
  const isGo = e => e.key === ' ' || e.code === 'Space' || e.key === 'Enter';
  // One key listener at a time; it removes itself as soon as the game root is gone.
  function K(fn) {
    if (K.h) removeEventListener('keydown', K.h);
    const h = e => { if (!$('#kt-root')) { removeEventListener('keydown', h); return; } if (e.ctrlKey || e.metaKey || e.altKey) return; fn(e); };
    K.h = h; addEventListener('keydown', h);
  }
  const LV = ['Easy', 'Medium', 'Hard', '👥 2 players'], LC = ['#2f9e44', '#f08c00', '#e03131', '#1971c2'];
  const lvBtns = () => '<div class="kt-row">' + LV.map((n, i) => `<button class="go kt-btn" data-lv="${i}" style="background:${LC[i]}">${i + 1}. ${n}</button>`).join('') + '</div>';
  function lvWire(start) { app.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => start(+b.dataset.lv)); }

  // ===================================================== HEX =====================================================
  // HEX ENGINE START
  const HN = 11;
  const HNB = Array.from({ length: HN * HN }, (_, i) => {
    const r = Math.floor(i / HN), c = i % HN, o = [];
    for (const [dr, dc] of [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, 1], [1, -1]]) { const a = r + dr, b = c + dc; if (a >= 0 && a < HN && b >= 0 && b < HN) o.push(a * HN + b); }
    return o;
  });
  // who 1 (you) joins left to right, who 2 (computer) joins top to bottom. Returns a winning chain of cells or null.
  function hexPath(b, who) {
    const par = new Int16Array(HN * HN).fill(-2), q = [];
    for (let i = 0; i < HN; i++) { const s = who === 1 ? i * HN : i; if (b[s] === who) { par[s] = -1; q.push(s); } }
    for (let h = 0; h < q.length; h++) {
      const x = q[h];
      if ((who === 1 && x % HN === HN - 1) || (who === 2 && x >= HN * (HN - 1))) { const p = []; for (let y = x; y >= 0; y = par[y]) p.push(y); return p; }
      for (const y of HNB[x]) if (b[y] === who && par[y] === -2) { par[y] = x; q.push(y); }
    }
    return null;
  }
  // Computer = 2. Returns the cell it wants to play. lvl 0 easy, 1 medium, 2 hard.
  function hexAI(b, lvl) {
    const E = []; for (let i = 0; i < HN * HN; i++) if (!b[i]) E.push(i);
    if (lvl === 0) { const near = E.filter(i => HNB[i].some(j => b[j])); return pick(near.length && Math.random() < .8 ? near : E); }
    for (const w of [2, 1]) for (const i of E) { b[i] = w; const p = hexPath(b, w); b[i] = 0; if (p) return i; }
    const N = lvl === 1 ? 12 : 200, t = new Uint8Array(HN * HN); let best = -1, bi = E[0];
    for (const m of E) {
      const rest = E.filter(x => x !== m); let w = 0;
      for (let k = 0; k < N; k++) {
        t.set(b); t[m] = 2;
        for (let i = rest.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0, x = rest[i]; rest[i] = rest[j]; rest[j] = x; }
        for (let i = 0; i < rest.length; i++) t[rest[i]] = (i & 1) ? 2 : 1;
        if (hexPath(t, 2)) w++;
      }
      w += Math.random() * .5; if (w > best) { best = w; bi = m; }
    }
    return bi;
  }
  // HEX ENGINE END

  function hexGame() {
    clearTimers();
    let b, cur, over, busy, last, win1, lvl = 1, tp = false, turn = 1;
    const S3 = 1.7320508, cx = (r, c) => S3 * (c + r / 2) + 1.9, cy = r => 1.5 * r + 1.9;
    const vx = (r, c, k) => [cx(r, c) + Math.cos((60 * k + 30) * Math.PI / 180), cy(r) + Math.sin((60 * k + 30) * Math.PI / 180)];
    const pts = (r, c, ks) => ks.map(k => vx(r, c, k).map(n => n.toFixed(2)).join(',')).join(' ');
    function setup() {
      app.innerHTML = `<div class="kt-wrap" id="kt-root"><h1>Hex ⬡</h1><div class="q">You are 🔵 and join the LEFT side to the RIGHT side. The computer 🔴 joins TOP to BOTTOM. First to connect wins, no draws! Pick 👥 2 players to share the screen: Player 1 is 🔵, Player 2 is 🔴.</div>${lvBtns()}<div class="kt-rule">Press 1, 2, 3 or 4. In the game: arrow keys move, Enter or Space places a stone.</div></div>`;
      lvWire(play); K(e => { if (/^[1-4]$/.test(e.key)) play(+e.key - 1); });
    }
    function play(l) {
      tp = l === 3; turn = 1; lvl = tp ? 1 : l; b = new Uint8Array(HN * HN); cur = 60; over = false; busy = false; last = -1; win1 = null;
      app.innerHTML = `<div class="kt-wrap" id="kt-root"><div class="kt-st" id="kt-st"></div><svg class="kt-svg kt-hex" id="kt-hex" viewBox="0 0 29.7 17.9" role="img" aria-label="Hex board"></svg><div class="kt-rule">${tp ? '🔵 Player 1: left to right. 🔴 Player 2: top to bottom.' : `🔵 you: left to right. 🔴 computer (${LV[lvl]}): top to bottom.`} Arrows + Enter, or tap.</div><div id="kt-end"></div></div>`;
      $('#kt-hex').onclick = e => { const g = e.target.closest('[data-h]'); if (g) tryPlay(+g.dataset.h); };
      K(e => {
        const k = e.key, d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[k];
        if (d) { e.preventDefault(); const r = Math.max(0, Math.min(HN - 1, Math.floor(cur / HN) + d[0])), c = Math.max(0, Math.min(HN - 1, cur % HN + d[1])); cur = r * HN + c; draw(); }
        else if (isGo(e)) { e.preventDefault(); if (over) setup(); else tryPlay(cur); }
      });
      draw(); status(tp ? 'Player 1 🔵: your move' : 'Your move 🔵');
    }
    const status = t => { const s = $('#kt-st'); if (s) s.innerHTML = t; };
    function draw() {
      let s = '';
      for (let r = 0; r < HN; r++) for (let c = 0; c < HN; c++) {
        const i = r * HN + c, v = b[i], onP = win1 && win1.includes(i);
        s += `<g data-h="${i}"><polygon points="${pts(r, c, [0, 1, 2, 3, 4, 5])}" fill="${v === 1 ? '#339af0' : v === 2 ? '#f03e3e' : '#f1f3f5'}" stroke="${onP ? '#ffd43b' : '#868e96'}" stroke-width="${onP ? .3 : .1}"/>${i === last ? `<circle cx="${cx(r, c)}" cy="${cy(r)}" r=".25" fill="#fff"/>` : ''}</g>`;
      }
      const L = (cells, col) => `<polyline points="${cells}" fill="none" stroke="${col}" stroke-width=".4" stroke-linecap="round" stroke-linejoin="round"/>`;
      let top = '', bot = '', lef = '', rig = '';
      for (let c = 0; c < HN; c++) { top += pts(0, c, [3, 4, 5]) + ' '; bot += pts(HN - 1, c, [2, 1, 0]) + ' '; }
      for (let r = 0; r < HN; r++) { lef += pts(r, 0, [3, 2, 1]) + ' '; rig += pts(r, HN - 1, [4, 5, 0]) + ' '; }
      s += L(top, '#f03e3e') + L(bot, '#f03e3e') + L(lef, '#339af0') + L(rig, '#339af0');
      if (!over) { const r = Math.floor(cur / HN), c = cur % HN; s += `<polygon points="${pts(r, c, [0, 1, 2, 3, 4, 5])}" fill="none" stroke="#212529" stroke-width=".25" stroke-dasharray=".4 .25" pointer-events="none"/>`; }
      $('#kt-hex').innerHTML = s;
    }
    function tryPlay(i) {
      if (over || busy || b[i]) return;
      if (tp) { b[i] = turn; last = i; beep([turn === 1 ? 440 : 330]); const q = hexPath(b, turn); if (q) { win1 = q; return finish(turn); } turn = 3 - turn; draw(); return status(turn === 1 ? 'Player 1 🔵: your move' : 'Player 2 🔴: your move'); }
      b[i] = 1; last = i; beep([440]); const p = hexPath(b, 1);
      if (p) { win1 = p; return finish(1); }
      busy = true; draw(); status('Computer is thinking... 🤔');
      T(() => { const m = hexAI(b, lvl); b[m] = 2; last = m; beep([330]); const q = hexPath(b, 2); if (q) { win1 = q; return finish(2); } busy = false; draw(); status('Your move 🔵'); }, 80);
    }
    function finish(w) {
      over = true; busy = false; draw();
      status(tp ? `🏆 Player ${w} ${w === 1 ? '🔵' : '🔴'} connected! Player ${w} wins!` : w === 1 ? '🏆 You connected! You win!' : '🔴 The computer connected. Good game!');
      $('#kt-end').innerHTML = '<button class="go kt-btn" id="kt-again">Play again (Space)</button>'; $('#kt-again').onclick = setup;
      if (tp) win(`Player ${w} wins at Hex! Hooray!`); else if (w === 1) win('You win at Hex! Hooray!'); else beep([330, 262, 196]);
    }
    setup();
  }

  // ================================================ FOX AND GEESE ================================================
  // FOX ENGINE START
  const FCAP = 7, FSTALE = 50;
  const fValid = (r, c) => r >= 0 && r < 7 && c >= 0 && c < 7 && ((r >= 2 && r <= 4) || (c >= 2 && c <= 4));
  const FCELLS = []; for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) if (fValid(r, c)) FCELLS.push(r * 7 + c);
  // b: -1 hole, 0 empty, 1 goose, 2 fox. turn 'g' or 'f'. cap = geese eaten. stale = plies without a goose step forward or a capture.
  function foxNew() {
    const b = new Int8Array(49).fill(-1); FCELLS.forEach(i => b[i] = 0);
    FCELLS.forEach(i => { if (Math.floor(i / 7) >= 4) b[i] = 1; }); b[24] = 2;
    return { b, fox: 24, cap: 0, turn: 'f', stale: 0 };
  }
  const FD = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  function foxMoves(s) {
    const o = [], r = Math.floor(s.fox / 7), c = s.fox % 7;
    for (const [dr, dc] of FD) {
      const a = r + dr, e = c + dc; if (!fValid(a, e)) continue; const t = a * 7 + e;
      if (s.b[t] === 0) o.push({ f: s.fox, t, x: -1 });
      else if (s.b[t] === 1 && fValid(a + dr, e + dc) && s.b[(a + dr) * 7 + e + dc] === 0) o.push({ f: s.fox, t: (a + dr) * 7 + e + dc, x: t });
    }
    return o;
  }
  function geeseMoves(s) {
    const o = [];
    for (const i of FCELLS) if (s.b[i] === 1) { const r = Math.floor(i / 7), c = i % 7; for (const [dr, dc] of [[-1, 0], [0, -1], [0, 1]]) if (fValid(r + dr, c + dc) && s.b[(r + dr) * 7 + c + dc] === 0) o.push({ f: i, t: (r + dr) * 7 + c + dc, x: -1 }); }
    return o;
  }
  const foxLegal = s => s.turn === 'f' ? foxMoves(s) : geeseMoves(s);
  function foxApply(s, m) {
    const b = s.b.slice(); let cap = s.cap, stale = s.stale + 1, fox = s.fox;
    if (s.turn === 'f') { b[m.f] = 0; b[m.t] = 2; fox = m.t; if (m.x >= 0) { b[m.x] = 0; cap++; stale = 0; } }
    else { b[m.f] = 0; b[m.t] = 1; if (Math.floor(m.t / 7) < Math.floor(m.f / 7)) stale = 0; }
    return { b, fox, cap, turn: s.turn === 'f' ? 'g' : 'f', stale };
  }
  // null while playing, else 'fox' | 'geese' | 'draw'
  function foxResult(s) {
    if (s.cap >= FCAP) return 'fox';
    let maxR = -1; for (const i of FCELLS) if (s.b[i] === 1) maxR = Math.max(maxR, Math.floor(i / 7));
    if (Math.floor(s.fox / 7) > maxR) return 'fox';
    if (s.turn === 'f' && !foxMoves(s).length) return 'geese';
    if (s.turn === 'g' && !geeseMoves(s).length) return 'fox';
    if (s.stale >= FSTALE) return 'draw';
    return null;
  }
  // Score from the geese point of view (bigger = better for geese).
  function foxEval(s) {
    let adv = 0;
    for (const i of FCELLS) if (s.b[i] === 1) adv += 6 - Math.floor(i / 7);
    const fm = foxMoves(s); let jumps = 0; for (const m of fm) if (m.x >= 0) jumps++;
    return -s.cap * 90 + adv * 3 - jumps * 45 - fm.length * 4 - Math.floor(s.fox / 7) * 4;
  }
  function foxSearch(s, d, al, be) {
    const r = foxResult(s); if (r) return r === 'geese' ? 10000 + d : r === 'fox' ? -10000 - d : 0;
    if (d === 0) return foxEval(s);
    const ms = foxLegal(s); ms.sort((a, b) => b.x - a.x);
    if (s.turn === 'g') { let v = -1e9; for (const m of ms) { v = Math.max(v, foxSearch(foxApply(s, m), d - 1, al, be)); al = Math.max(al, v); if (al >= be) break; } return v; }
    let v = 1e9; for (const m of ms) { v = Math.min(v, foxSearch(foxApply(s, m), d - 1, al, be)); be = Math.min(be, v); if (al >= be) break; } return v;
  }
  // Choose a move for whoever's turn it is. lvl 0 easy, 1 medium, 2 hard.
  function foxAI(s, lvl) {
    const ms = foxLegal(s), g = s.turn === 'g';
    if (lvl === 0 && Math.random() < .6) { const j = ms.filter(m => m.x >= 0); return pick(j.length && !g ? j : ms); }
    const depth = [1, 3, 5][lvl]; let best = null, bv = g ? -1e9 : 1e9;
    for (const m of shuffle(ms)) {
      const v = foxSearch(foxApply(s, m), depth - 1, -1e9, 1e9) + Math.random() * 2;
      if (g ? v > bv : v < bv) { bv = v; best = m; }
    }
    return best;
  }
  // FOX ENGINE END

  function foxGame() {
    clearTimers();
    let side = 'f', lvl = 1, s, sel, cur, busy, over, msg, tp = false;
    const pos = i => [Math.floor(i / 7), i % 7];
    function setup() {
      app.innerHTML = `<div class="kt-wrap" id="kt-root"><h1>Fox and Geese 🦊</h1><div class="q">One 🦊 fox against 13 🦆 geese. Geese walk forward or sideways; the fox walks and jumps over a goose to eat it. Geese win by trapping the fox. The fox wins by eating ${FCAP} geese or slipping past them all.</div>
      <div class="kt-row"><button class="pill ${side === 'f' ? 'on' : ''}" data-sd="f" style="font-size:20px">F: I am the Fox 🦊</button><button class="pill ${side === 'g' ? 'on' : ''}" data-sd="g" style="font-size:20px">G: I am the Geese 🦆</button></div>
      ${lvBtns()}<div class="kt-rule">Pick a side with F or G, then press 1, 2 or 3 to start (4 = 👥 2 players: Player 1 is the 🦊 fox, Player 2 the 🦆 geese). Arrow keys move, Enter or Space selects.</div></div>`;
      app.querySelectorAll('[data-sd]').forEach(x => x.onclick = () => { side = x.dataset.sd; setup(); }); lvWire(play);
      K(e => { const k = e.key.toLowerCase(); if (k === 'f' || k === 'g') { side = k; setup(); } else if (/^[1-4]$/.test(k)) play(+k - 1); });
    }
    function play(l) {
      tp = l === 3; lvl = tp ? 1 : l; s = foxNew(); sel = null; cur = tp || side === 'f' ? 24 : 38; busy = false; over = false; msg = '';
      app.innerHTML = `<div class="kt-wrap" id="kt-root"><div class="kt-st" id="kt-st"></div><svg class="kt-svg kt-fg" id="kt-fg" viewBox="0 0 7 7" role="img" aria-label="Fox and geese board"></svg><div class="kt-row"><span class="kt-pl" id="kt-info"></span></div><div class="kt-rule">${tp ? 'Player 1 is the 🦊 fox (tap a green spot, red = jump that eats a goose). Player 2 is the geese 🦆 (tap a goose, then a green spot; no going back).' : side === 'f' ? 'You are the 🦊 fox: tap a green spot to move, a red spot is a jump that eats a goose.' : 'You are the geese 🦆: tap a goose, then a green spot. Geese cannot go back. Trap the fox!'}${tp ? '' : ' Computer: ' + LV[lvl] + '.'}</div><div id="kt-end"></div></div>`;
      $('#kt-fg').onclick = e => { const g = e.target.closest('[data-f]'); if (g) act(+g.dataset.f); };
      K(e => {
        const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
        if (d) { e.preventDefault(); let [r, c] = pos(cur); do { r += d[0]; c += d[1]; } while (r >= 0 && r < 7 && c >= 0 && c < 7 && !fValid(r, c)); if (fValid(r, c)) cur = r * 7 + c; draw(); }
        else if (isGo(e)) { e.preventDefault(); if (over) setup(); else act(cur); }
      });
      refresh(); if (!tp && s.turn !== side) cpu();
    }
    const cs = () => tp ? s.turn : side, mine = () => tp || s.turn === side;
    function act(i) {
      if (over || busy || !mine()) return;
      const ms = foxLegal(s);
      if (cs() === 'g' && sel !== null) { const m = ms.find(x => x.f === sel && x.t === i); if (m) return move(m); }
      if (cs() === 'f') { const m = ms.find(x => x.t === i); if (m) return move(m); }
      sel = cs() === 'g' && s.b[i] === 1 && ms.some(x => x.f === i) ? i : null; refresh();
    }
    function move(m) {
      const ate = m.x >= 0; beep(ate ? [220, 180] : [440]); s = foxApply(s, m); sel = null; msg = ate ? '🦊 Gulp! A goose was eaten!' : '';
      cur = m.t; refresh(); if (!end() && !tp) cpu();
    }
    function cpu() {
      busy = true; refresh();
      T(() => { const m = foxAI(s, lvl); busy = false; const ate = m.x >= 0; beep(ate ? [220, 180] : [330]); s = foxApply(s, m); msg = ate ? '🦊 Gulp! A goose was eaten!' : ''; refresh(); end(); }, 450);
    }
    function end() {
      const r = foxResult(s); if (!r) return false;
      over = true; refresh();
      const humanWon = tp ? r !== 'draw' : (r === 'fox' && side === 'f') || (r === 'geese' && side === 'g');
      $('#kt-st').innerHTML = tp && r !== 'draw' ? (r === 'fox' ? '🏆 Player 1 (🦊 fox) wins! ' + (s.cap >= FCAP ? 'Ate ' + FCAP + ' geese.' : 'The fox got away.') : '🏆 Player 2 (🦆 geese) wins! The fox is trapped.') : r === 'draw' ? '🤝 Draw: nobody is making progress.' : r === 'geese' ? (humanWon ? '🏆 You trapped the fox! Geese win!' : '🪤 The fox is trapped. The geese win!') : (humanWon ? (s.cap >= FCAP ? '🏆 You ate ' + FCAP + ' geese! You win!' : '🏆 The fox got away! You win!') : (s.cap >= FCAP ? '🦊 The fox ate ' + FCAP + ' geese. The fox wins!' : '🦊 The fox got away. The fox wins!'));
      $('#kt-end').innerHTML = '<button class="go kt-btn" id="kt-again">Play again (Space)</button>'; $('#kt-again').onclick = setup;
      if (humanWon) win(tp ? (r === 'fox' ? 'Player 1 wins at Fox and Geese!' : 'Player 2 wins at Fox and Geese!') : 'You win at Fox and Geese! Hooray!'); else beep([330, 262, 196]);
      return true;
    }
    function refresh() { draw(); if (over) return; $('#kt-st').innerHTML = msg + (busy ? ' Computer is thinking... 🤔' : mine() ? (tp ? (s.turn === 'f' ? ' Player 1: move the fox 🦊' : ' Player 2: move a goose 🦆') : side === 'f' ? ' Your move, fox 🦊' : ' Your move, geese 🦆') : ''); }
    function draw() {
      let h = '';
      for (const i of FCELLS) { const [r, c] = pos(i); if (fValid(r, c + 1)) h += `<line x1="${c + .5}" y1="${r + .5}" x2="${c + 1.5}" y2="${r + .5}" stroke="#74c0fc" stroke-width=".06"/>`; if (fValid(r + 1, c)) h += `<line x1="${c + .5}" y1="${r + .5}" x2="${c + .5}" y2="${r + 1.5}" stroke="#74c0fc" stroke-width=".06"/>`; }
      const tg = !over && mine() ? foxLegal(s).filter(m => cs() === 'f' || sel === m.f) : [], tgt = new Map(tg.map(m => [m.t, m]));
      const srcs = new Set(cs() === 'g' && sel === null && !over && mine() ? foxLegal(s).map(m => m.f) : []);
      for (const i of FCELLS) {
        const [r, c] = pos(i), x = c + .5, y = r + .5, v = s.b[i], m = tgt.get(i);
        h += `<g data-f="${i}"><circle cx="${x}" cy="${y}" r=".4" fill="${m ? (m.x >= 0 ? '#ffc9c9' : '#b2f2bb') : '#fff'}" stroke="${m ? (m.x >= 0 ? '#e03131' : '#2f9e44') : '#a5d8ff'}" stroke-width="${m ? .09 : .04}"/>`;
        if (v === 1) h += `<circle cx="${x}" cy="${y}" r=".34" fill="#f8f9fa" stroke="${sel === i ? '#f59f00' : srcs.has(i) ? '#2f9e44' : '#495057'}" stroke-width="${sel === i ? .12 : .06}"/><text x="${x}" y="${y + .16}" font-size=".48" text-anchor="middle">🦆</text>`;
        if (v === 2) h += `<circle cx="${x}" cy="${y}" r=".36" fill="#ffd8a8" stroke="#d9480f" stroke-width=".07"/><text x="${x}" y="${y + .17}" font-size=".52" text-anchor="middle">🦊</text>`;
        h += '</g>';
      }
      if (!over) { const [r, c] = pos(cur); h += `<circle cx="${c + .5}" cy="${r + .5}" r=".46" fill="none" stroke="#212529" stroke-width=".05" stroke-dasharray=".12 .08" pointer-events="none"/>`; }
      $('#kt-fg').innerHTML = h;
      let ng = 0; for (const i of FCELLS) if (s.b[i] === 1) ng++;
      $('#kt-info').textContent = `🦆 geese left: ${ng}   eaten: ${s.cap}/${FCAP}`;
    }
    setup();
  }

  // ================================================== BACKGAMMON ==================================================
  // BG ENGINE START
  // Player 0 = you, player 1 = computer. "Distance" k = 1..24 is how many pips a checker still has to travel (25 = on the bar, 0 = off).
  // Each player moves their checkers from distance 24 down to 0, so both use the same rules.
  const bgIdx = (p, k) => p === 0 ? k - 1 : 24 - k, bgSg = p => p === 0 ? 1 : -1;
  function bgNew() {
    const pts = new Int8Array(24);
    for (const [k, n] of [[24, 2], [13, 5], [8, 3], [6, 5]]) { pts[bgIdx(0, k)] += n; pts[bgIdx(1, k)] -= n; }
    return { pts, bar: [0, 0], off: [0, 0] };
  }
  const bgOwn = (s, p, k) => { const v = s.pts[bgIdx(p, k)] * bgSg(p); return v > 0 ? v : 0; };
  const bgOpp = (s, p, k) => { const v = -s.pts[bgIdx(p, k)] * bgSg(p); return v > 0 ? v : 0; };
  // All single moves of one die.
  function bgMoves(s, p, d) {
    const o = [];
    if (s.bar[p] > 0) { const t = 25 - d; if (bgOpp(s, p, t) < 2) o.push({ f: 25, t, d }); return o; }
    let home = true, high = 0;
    for (let k = 24; k >= 1; k--) if (bgOwn(s, p, k)) { if (!high) high = k; if (k > 6) home = false; }
    for (let k = 1; k <= 24; k++) {
      if (!bgOwn(s, p, k)) continue; const t = k - d;
      if (t >= 1) { if (bgOpp(s, p, t) < 2) o.push({ f: k, t, d }); }
      else if (home && (t === 0 || k === high)) o.push({ f: k, t: 0, d });
    }
    return o;
  }
  function bgApply(s, p, m) {
    const n = { pts: s.pts.slice(), bar: s.bar.slice(), off: s.off.slice() }, sg = bgSg(p);
    if (m.f === 25) n.bar[p]--; else n.pts[bgIdx(p, m.f)] -= sg;
    if (m.t === 0) n.off[p]++;
    else { const i = bgIdx(p, m.t); if (n.pts[i] * sg < 0) { n.pts[i] = 0; n.bar[1 - p]++; } n.pts[i] += sg; }
    return n;
  }
  const bgKey = (s, R) => s.pts.join(',') + '|' + s.bar + '|' + s.off + '|' + R.join('');
  const without = (R, i) => R.filter((_, j) => j !== i);
  // Most dice that can still be played from here.
  function bgMax(s, p, R, memo) {
    if (!R.length) return 0; const k = bgKey(s, R); if (memo.has(k)) return memo.get(k);
    let best = 0; const seen = new Set();
    for (let i = 0; i < R.length && best < R.length; i++) {
      if (seen.has(R[i])) continue; seen.add(R[i]);
      for (const m of bgMoves(s, p, R[i])) { const v = 1 + bgMax(bgApply(s, p, m), p, without(R, i), memo); if (v > best) best = v; if (best === R.length) break; }
    }
    memo.set(k, best); return best;
  }
  // The moves you may legally play next: you must use as many dice as possible, and the bigger die if only one can be used.
  function bgNext(s, p, R, memo) {
    const L = bgMax(s, p, R, memo); if (!L) return [];
    let out = []; const seen = new Set();
    for (let i = 0; i < R.length; i++) {
      if (seen.has(R[i])) continue; seen.add(R[i]);
      for (const m of bgMoves(s, p, R[i])) if (1 + bgMax(bgApply(s, p, m), p, without(R, i), memo) === L) out.push(m);
    }
    if (L === 1 && R.length === 2 && R[0] !== R[1]) { const hi = Math.max(R[0], R[1]); if (out.some(m => m.d === hi)) out = out.filter(m => m.d === hi); }
    return out;
  }
  const bgDice = dice => dice[0] === dice[1] ? [dice[0], dice[0], dice[0], dice[0]] : dice.slice();
  // Every distinct position you can reach this turn: [{s, moves}] (moves empty = no legal move).
  function bgTurns(s, p, dice) {
    const memo = new Map(), res = new Map(), vis = new Set();
    (function rec(st, R, seq) {
      const k = bgKey(st, R); if (vis.has(k)) return; vis.add(k);
      const nx = bgNext(st, p, R, memo);
      if (!nx.length) { const fk = bgKey(st, []); if (!res.has(fk)) res.set(fk, { s: st, moves: seq }); return; }
      for (const m of nx) rec(bgApply(st, p, m), without(R, R.indexOf(m.d)), seq.concat([m]));
    })(s, bgDice(dice), []);
    return [...res.values()];
  }
  const bgPips = (s, p) => { let t = 25 * s.bar[p]; for (let k = 1; k <= 24; k++) t += k * bgOwn(s, p, k); return t; };
  function bgContact(s) {
    let hi = s.bar[0] ? 24 : -1, lo = s.bar[1] ? -1 : 99;
    for (let i = 0; i < 24; i++) { if (s.pts[i] > 0) hi = Math.max(hi, i); if (s.pts[i] < 0) lo = Math.min(lo, i); }
    return lo < hi;
  }
  // How many of the 36 rolls let the opponent hit p's blot standing at p's distance k.
  function bgShots(s, p, k) {
    const q = 1 - p, ko = q === 0 ? bgIdx(p, k) + 1 : 24 - bgIdx(p, k), dif = new Set();
    if (s.bar[q]) dif.add(25 - ko); else for (let m = ko + 1; m <= 24; m++) if (bgOwn(s, q, m)) dif.add(m - ko);
    const open = x => bgOpp(s, q, ko + x) < 2; let n = 0;
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
      let hit = false;
      if (a === b) { for (let j = 1; j <= 4 && !hit; j++) { if (j > 1 && !open((j - 1) * a)) break; if (dif.has(j * a)) hit = true; } }
      else hit = dif.has(a) || dif.has(b) || (dif.has(a + b) && (open(a) || open(b)));
      if (hit) n++;
    }
    return n;
  }
  // Score for player p (bigger = better for p).
  function bgEval(s, p, deep) {
    const q = 1 - p; let v = bgPips(s, q) - bgPips(s, p) + 8 * s.bar[q] - 8 * s.bar[p];
    if (bgContact(s)) for (let k = 1; k <= 24; k++) {
      const n = bgOwn(s, p, k);
      if (n === 1) v -= (deep ? bgShots(s, p, k) / 36 : .3) * (25 - k + 14);
      else if (n >= 2) { v += k <= 6 || k >= 19 ? 3 : 1.5; if (n > 5) v -= (n - 5) * 2; }
    }
    return v;
  }
  // Pick a full turn for the computer. lvl 0 easy, 1 medium, 2 hard.
  function bgChoose(s, p, dice, lvl) {
    const ts = bgTurns(s, p, dice); if (lvl === 0 && Math.random() < .5) return pick(ts);
    let best = null, bv = -1e9;
    for (const t of ts) { const v = bgEval(t.s, p, lvl > 0) + (lvl === 1 ? (Math.random() - .5) * 14 : Math.random() * .1); if (v > bv) { bv = v; best = t; } }
    return best;
  }
  // BG ENGINE END

  function bgGame() {
    clearTimers();
    let lvl = 1, st, stage, dice = [], R, hist, sel, kbi, memo, who, msg, tp = false, cp = 0;
    const SQ = '⚀⚁⚂⚃⚄⚅', rd = () => 1 + rnd(6);
    const srcId = m => m.f === 25 ? 'bar' : cp ? 25 - m.f : m.f, dstId = m => m.t === 0 ? 'off' : cp ? 25 - m.t : m.t, PN = p => p ? 'Player 2 🔴' : tp ? 'Player 1 ⚪' : 'You';
    function setup() {
      stage = 'setup';
      app.innerHTML = `<div class="kt-wrap" id="kt-root"><h1>Backgammon 🎲</h1><div class="q">You are ⚪ and move your 15 checkers from the top left, around the board, to your home (bottom right), then bear them off. The computer 🔴 goes the other way. Hit a lone checker to send it to the bar! First to bear off all 15 wins. Pick 👥 2 players to take turns on this screen.</div>${lvBtns()}<div class="kt-rule">Press 1, 2, 3 or 4. Space rolls the dice. Left and right arrows choose a checker or a spot, Enter confirms, Backspace undoes.</div></div>`;
      lvWire(start); K(e => { if (/^[1-4]$/.test(e.key)) start(+e.key - 1); });
    }
    function start(l) {
      tp = l === 3; cp = 0; lvl = tp ? 1 : l; st = bgNew(); dice = []; R = []; hist = []; sel = null; kbi = 0; memo = new Map(); msg = '';
      app.innerHTML = `<div class="kt-wrap" id="kt-root"><div class="kt-st" id="kt-st"></div><svg class="kt-svg kt-bgb" id="kt-bg" viewBox="0 0 14.8 12" role="img" aria-label="Backgammon board"></svg>
      <div id="kt-dice" style="min-height:70px"></div><div class="kt-row" id="kt-btns"></div><div class="kt-rule">${tp ? '⚪ Player 1 moves down to the bottom right. 🔴 Player 2 moves the other way, up to the top left, using the same numbers (point 1 is the home for the player whose turn it is).' : `⚪ you move down to the bottom right. 🔴 ${LV[lvl]} computer.`} Lone checkers (blots) are easy to hit!</div><div id="kt-end"></div></div>`;
      $('#kt-bg').onclick = e => { const g = e.target.closest('[data-pt]'); if (g) { const v = g.dataset.pt; click(v === 'bar' || v === 'off' ? v : +v); } };
      K(key);
      if (tp) { stage = 'roll'; msg = 'Player 1 ⚪ goes first. '; return draw(); }
      let a, b; do { a = rd(); b = rd(); } while (a === b);
      msg = `Opening roll: you ${a}, computer ${b}. `; stage = 'cpu'; who = a > b ? 0 : 1; dice = who === 0 ? [a, b] : [b, a];
      draw(); T(() => beginTurn(who, dice), 1500);
    }
    const nx = () => bgNext(st, cp, R, memo);
    const nextP = note => { cp = 1 - cp; who = cp; stage = 'roll'; dice = []; msg = (note || '') + ' ' + PN(cp) + ': roll!'; draw(); };
    const rank = x => x === 'bar' ? 99 : x === 'off' ? -1 : x;
    function lists() { const m = nx(); return sel === null ? [...new Set(m.map(srcId))].sort((a, b) => rank(b) - rank(a)) : [...new Set(m.filter(x => srcId(x) === sel).map(dstId))].sort((a, b) => rank(b) - rank(a)); }
    function key(e) {
      const k = e.key;
      if (stage === 'end') { if (isGo(e)) { e.preventDefault(); setup(); } return; }
      if (stage === 'roll' && isGo(e)) { e.preventDefault(); return roll(); }
      if (stage !== 'move') return;
      const L = lists();
      if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); kbi = (kbi + L.length - 1) % L.length; draw(); }
      else if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); kbi = (kbi + 1) % L.length; draw(); }
      else if (isGo(e)) { e.preventDefault(); if (L.length) click(L[Math.min(kbi, L.length - 1)]); }
      else if (k === 'Backspace') { e.preventDefault(); undo(); }
    }
    function roll() {
      if (stage !== 'roll') return; stage = 'rolling'; draw();
      let n = 0; const tick = () => { const d = $('#kt-dice'); if (d) d.innerHTML = `<span class="kt-d spin">${SQ[rnd(6)]}</span><span class="kt-d spin">${SQ[rnd(6)]}</span>`; beep([300 + rnd(300)]); if (++n < 7) T(tick, 70); else beginTurn(cp, [rd(), rd()]); }; tick();
    }
    function beginTurn(p, d) {
      dice = d; R = bgDice(d); hist = []; sel = null; kbi = 0; memo = new Map(); who = p;
      if (tp || p === 0) {
        cp = p;
        if (!nx().length) { const note = PN(cp) + ' rolled ' + d.join(' and ') + ': no legal move. Pass.'; msg = note; stage = 'cpu'; draw(); return T(tp ? () => nextP(note) : cpuTurn, 1500); }
        stage = 'move'; msg = ''; draw();
      } else { stage = 'cpu'; draw(); T(cpuMove, 500); }
    }
    function click(id) {
      if (stage !== 'move') return; const m = nx();
      if (sel !== null) { const c = m.filter(x => srcId(x) === sel && dstId(x) === id).sort((a, b) => a.d - b.d); if (c.length) return play(c[0]); }
      if (m.some(x => srcId(x) === id)) { sel = id; kbi = 0; return draw(); }
      const c = m.filter(x => dstId(x) === id); if (c.length && new Set(c.map(srcId)).size === 1) return play(c.sort((a, b) => a.d - b.d)[0]);
      sel = null; draw();
    }
    function play(m) {
      hist.push({ st, R }); const hit = m.t > 0 && bgOpp(st, cp, m.t) === 1; st = bgApply(st, cp, m); R = without(R, R.indexOf(m.d)); sel = null; kbi = 0; beep(hit ? [200, 150] : [440]);
      msg = hit ? (tp ? '💥 ' + PN(cp) + ' hit a checker!' : '💥 You hit a checker!') : '';
      if (st.off[cp] === 15) return over(cp);
      if (!nx().length) { stage = 'cpu'; draw(); return T(tp ? () => nextP(msg) : cpuTurn, 800); }
      draw();
    }
    function undo() { if (!hist.length) return; ({ st, R } = hist.pop()); sel = null; kbi = 0; msg = ''; draw(); }
    function cpuTurn() { who = 1; dice = [rd(), rd()]; draw(); T(() => beginTurn(1, dice), 700); }
    function cpuMove() {
      const t = bgChoose(st, 1, dice, lvl); let i = 0; msg = 'Computer rolled ' + dice.join(' and ') + (t.moves.length ? '.' : ': no legal move.');
      const step = () => {
        if (i < t.moves.length) { const m = t.moves[i++], hit = m.t > 0 && bgOpp(st, 1, m.t) === 1; st = bgApply(st, 1, m); beep(hit ? [200, 150] : [330]); if (hit) msg += ' 💥 It hit you!'; draw(); if (st.off[1] === 15) return over(1); T(step, 600); }
        else { stage = 'roll'; msg += ' Your turn: roll!'; draw(); }
      };
      T(step, 400);
    }
    function over(p) {
      stage = 'end'; sel = null; const gam = st.off[1 - p] === 0 ? ' (a gammon!)' : '';
      msg = tp ? '🏆 ' + PN(p) + ' bore off all 15! ' + PN(p) + ' wins' + gam + '!' : p === 0 ? '🏆 You bore off all 15! You win' + gam + '!' : '🔴 The computer won' + gam + '. Good game!';
      draw(); $('#kt-end').innerHTML = '<button class="go kt-btn" id="kt-again">Play again (Space)</button>'; $('#kt-again').onclick = setup;
      if (tp) win('Player ' + (p + 1) + ' wins at Backgammon! Hooray!'); else if (p === 0) win('You win at Backgammon! Hooray!'); else beep([330, 262, 196]);
    }
    const colX = n => n <= 6 ? 13 - n : n <= 12 ? 12 - n : n <= 18 ? n - 13 : n - 12;
    const stackXY = (n, j) => { const x = colX(n) + .5; return n >= 13 ? [x, .46 + j * .92] : [x, 11.54 - j * .92]; };
    function draw() {
      const sx = $('#kt-st'); if (!sx || !$('#kt-bg')) return;
      const moves = stage === 'move' ? nx() : [], L = stage === 'move' ? lists() : [], focus = L.length ? L[Math.min(kbi, L.length - 1)] : null;
      const dst = new Set(sel !== null ? moves.filter(x => srcId(x) === sel).map(dstId) : []), src = new Set(sel === null ? moves.map(srcId) : [sel]);
      let s = '<rect x="0" y="0" width="13" height="12" fill="#f3d9a4"/><rect x="6" y="0" width="1" height="12" fill="#8d5524"/>';
      for (let n = 1; n <= 24; n++) { const x = colX(n), top = n >= 13; s += `<polygon points="${top ? `${x},0 ${x + 1},0 ${x + .5},5` : `${x},12 ${x + 1},12 ${x + .5},7`}" fill="${n % 2 ? '#c2410c' : '#fed7aa'}" opacity=".9"/><text x="${x + .5}" y="${top ? 5.5 : 6.8}" font-size=".5" text-anchor="middle" fill="#6b4423">${n}</text>`; }
      for (let n = 1; n <= 24; n++) {
        const v = st.pts[n - 1], c = Math.abs(v); if (!c) continue;
        for (let j = 0; j < Math.min(c, 5); j++) { const [x, y] = stackXY(n, j); s += `<circle cx="${x}" cy="${y}" r=".43" fill="${v > 0 ? '#f8f9fa' : '#e03131'}" stroke="${v > 0 ? '#495057' : '#5c0f0f'}" stroke-width=".08"/>`; }
        if (c > 5) { const [x, y] = stackXY(n, 4); s += `<text x="${x}" y="${y + .17}" font-size=".5" font-weight="700" text-anchor="middle" fill="${v > 0 ? '#212529' : '#fff'}">${c}</text>`; }
        if ((cp ? v < 0 : v > 0) && src.has(n)) { const [x, y] = stackXY(n, Math.min(c, 5) - 1); s += `<circle cx="${x}" cy="${y}" r=".5" fill="none" stroke="${sel === n ? '#f59f00' : '#2f9e44'}" stroke-width=".12"/>`; }
      }
      for (let j = 0; j < Math.min(st.bar[0], 4); j++) s += `<circle cx="6.5" cy="${7.5 + j * .92}" r=".43" fill="#f8f9fa" stroke="#495057" stroke-width=".08"/>`;
      for (let j = 0; j < Math.min(st.bar[1], 4); j++) s += `<circle cx="6.5" cy="${4.5 - j * .92}" r=".43" fill="#e03131" stroke="#5c0f0f" stroke-width=".08"/>`;
      if (st.bar[0] > 4) s += `<text x="6.5" y="11.4" font-size=".5" text-anchor="middle">${st.bar[0]}</text>`;
      if (src.has('bar') && st.bar[cp]) s += `<rect x="6.05" y="${cp ? 5.1 - (.3 + Math.min(st.bar[1], 4) * .92) : 6.9}" width=".9" height="${.3 + Math.min(st.bar[cp], 4) * .92}" fill="none" stroke="${sel === 'bar' ? '#f59f00' : '#2f9e44'}" stroke-width=".12"/>`;
      s += `<rect x="13.1" y="0" width="1.6" height="12" rx=".2" fill="${dst.has('off') ? '#b2f2bb' : '#dee2e6'}" stroke="#6b4423" stroke-width=".08"/><text x="13.9" y="6.6" font-size=".42" text-anchor="middle" fill="#495057">OFF</text>`;
      for (let j = 0; j < st.off[0]; j++) s += `<rect x="13.3" y="${11.7 - j * .3}" width="1.2" height=".24" fill="#f8f9fa" stroke="#495057" stroke-width=".05"/>`;
      for (let j = 0; j < st.off[1]; j++) s += `<rect x="13.3" y="${.1 + j * .3}" width="1.2" height=".24" fill="#e03131" stroke="#5c0f0f" stroke-width=".05"/>`;
      for (const n of dst) if (n !== 'off') { const c = Math.abs(st.pts[n - 1]), [x, y] = stackXY(n, Math.min(c, 5)); s += `<circle cx="${x}" cy="${Math.max(.5, Math.min(11.5, y))}" r=".3" fill="#40c057" opacity=".9"/>`; }
      if (focus !== null) { const f = focus === 'bar' ? `<rect x="6" y="${cp ? 0 : 6}" width="1" height="6"` : focus === 'off' ? `<rect x="13.1" y="${cp ? 0 : 6}" width="1.6" height="6"` : `<rect x="${colX(focus)}" y="${focus >= 13 ? 0 : 7}" width="1" height="5"`; s += f + ' fill="none" stroke="#212529" stroke-width=".1" stroke-dasharray=".25 .15"/>'; }
      for (let n = 1; n <= 24; n++) s += `<rect data-pt="${n}" x="${colX(n)}" y="${n >= 13 ? 0 : 7}" width="1" height="5" fill="transparent"/>`;
      s += '<rect data-pt="bar" x="6" y="0" width="1" height="12" fill="transparent"/><rect data-pt="off" x="13.1" y="0" width="1.6" height="12" fill="transparent"/>';
      $('#kt-bg').innerHTML = s;
      const total = bgDice(dice).length, used = stage === 'move' ? total - R.length : (stage === 'cpu' && (tp || who === 0) ? total : 0);
      if (stage !== 'rolling') $('#kt-dice').innerHTML = dice.length ? bgDice(dice).map((d, i) => `<span class="kt-d ${i < used ? 'used' : ''}">${SQ[d - 1]}</span>`).join('') : '';
      sx.innerHTML = msg + ' ' + (stage === 'move' ? (tp ? PN(cp) + ': ' : '') + (sel === null ? 'Pick a checker to move.' : 'Now pick where it goes.') : stage === 'cpu' ? (tp ? '' : '🔴 Computer...') : '');
      $('#kt-btns').innerHTML = stage === 'roll' ? `<button class="go kt-btn" id="kt-roll">${tp ? PN(cp) + ': ' : ''}Roll 🎲 (Space)</button>` : stage === 'move' ? '<button class="pill" id="kt-undo">↩ Undo (Backspace)</button>' : '';
      const r = $('#kt-roll'); if (r) r.onclick = roll; const u = $('#kt-undo'); if (u) u.onclick = undo;
    }
    setup();
  }

  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🎲', 'Backgammon', 'The classic race, vs computer', '#8d5524', bgGame],
    ['⬡', 'Hex', 'Connect your two sides first', '#1971c2', hexGame],
    ['🦊', 'Fox and Geese', 'Trap the fox, or escape!', '#e8590c', foxGame],
  ]);
})();
