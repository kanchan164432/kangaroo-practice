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
  .kt-modes{flex-direction:column;align-items:center}.kt-modes .go{width:100%;max-width:420px;font-size:clamp(22px,6vw,34px);padding:14px 20px;min-height:64px}
  .kt-leave{min-height:48px;min-width:48px}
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

  // ---------- play a friend online (KNet): shared plumbing for Backgammon, Hex and Fox and Geese ----------
  // Both devices run the SAME rules code. A move is sent as a few small numbers; the receiver checks it with the game's own
  // legality code (whose turn, in range, game not over) and ignores anything that does not fit. Host = first side / referee for dice.
  const ia = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
  const reg = (k, name, emoji) => { (window.KNetGames = window.KNetGames || {})[k] = Object.assign(window.KNetGames[k] || {}, { name, emoji, band: BAND, join: null }); };
  reg('backgammon', 'Backgammon', '🎲'); reg('hex', 'Hex', '⬡'); reg('foxgeese', 'Fox and Geese', '🦊');
  const backBtn = () => window.KNet ? '<div class="kt-row"><button class="pill kt-leave" id="kt-mode" type="button">⬅ Change how to play</button></div>' : '';
  const wireBack = f => { const b = $('#kt-mode'); if (b) b.onclick = f; };
  const leaveBtn = '<div class="kt-row"><button class="pill kt-leave" id="kt-leave" type="button">🚪 Leave game</button></div>';
  const wireLeave = () => { const b = $('#kt-leave'); if (b) b.onclick = () => KNet.leaveGame(); };
  function modeScreen(title, toComputer, toFriend) {
    if (window.KNet) KNet.leave();
    clearTimers();
    app.innerHTML = `<div class="kt-wrap" id="kt-root"><h1>${title}</h1><div class="q">How do you want to play?</div>
      <div class="kt-row kt-modes"><button class="go" id="kt-mc" type="button">🤖 Play the computer</button><button class="go" id="kt-mf" type="button">👫 Play a friend online</button></div>
      <div class="kt-rule">Playing a friend online needs no sign-up and has no chat. You share a short code.</div></div>`;
    $('#kt-mc').onclick = () => toComputer(); $('#kt-mf').onclick = () => toFriend();
    K(e => { if (e.key === '1') toComputer(); else if (e.key === '2') toFriend(); });
  }
  // H: alive() back() accept(d) canGo() begin(m) makeGo(g) over() ready(m) apply(m) left(why) pos() seq(m) [resumed()].
  // 'go' (host -> friend) starts a game, 'again' (friend -> host) asks for a new one; everything else goes through ready()/apply() in order.
  // Refresh / signal drop: net.tx() keeps the last few sent moves; when the friend is back both sides swap {k:'sy',n,p} (game number, moves so far)
  // and each resends what the other missed (a message in flight while one side was away is lost).
  const NOUT = 12;
  function netWire(net, H) {
    net.out = net.out || [];
    const go = () => { const m = H.makeGo(net.gameNo + 1); m.n = net.gameNo + 1; if (!KNet.send(m)) return false; net.gameNo++; net.goMsg = m; net.out = []; net.inbox = []; H.begin(m); if (net.bot) net.kick(); return true; };
    const drain = () => {
      if (!H.alive() || net.dead) return;
      while (net.inbox.length) { const r = H.ready(net.inbox[0]); if (r === 'wait') return; const m = net.inbox.shift(); if (r === 'ok') H.apply(m); }
    };
    net.drain = drain;
    net.tx = m => { if (!KNet.send(m)) return false; if (m.k !== 'rq') { net.out.push(m); if (net.out.length > NOUT) net.out.shift(); } if (net.bot) net.kick(); return true; };
    net.again = () => {
      if (net.dead) return true; if (net.host) return go();
      if (net.bot) { const m = H.makeGo(net.gameNo + 1); m.n = net.gameNo + 1; net.gameNo++; net.inbox = []; net.out = []; H.begin(m); net.kick(); return true; } // the computer stands in for the host
      KNet.send({ k: 'again' }); return false;
    };
    // the friend left or dropped: H.botMove() plays one move for the computer if it is its turn (it feeds net.inbox like a real friend)
    net.kick = () => { if (net.tb) return; net.tb = setInterval(() => { if (!H.alive() || !net.bot || net.dead) { clearInterval(net.tb); net.tb = 0; return; } H.botMove(); }, 900); }; // polls while the computer is playing; botMove does nothing unless it is its turn
    KNet.onTakeover(() => { if (!H.alive() || net.dead || !H.botMove) return false; net.bot = true; net.kick(); return true; }); // true = a new game started now
    const sync = () => {
      if (!H.alive() || net.dead) return; const p = H.pos();
      if (p >= 0) KNet.send({ k: 'sy', n: net.gameNo, p });
      if (H.resumed) H.resumed();
    };
    KNet.onPeer(role => { if (!H.alive() || net.dead) return; net.host = role === 'host'; net.me = net.host ? 0 : 1; if (net.host) { net.gameNo = -1; go(); } });
    KNet.onResume(sync); KNet.onFriendBack(sync);
    KNet.onMessage(d => {
      if (!H.alive() || net.dead || !d || typeof d !== 'object') return;
      if (d.k === 'sy') {
        if (!ia(d.n, -1, 1e6) || !ia(d.p, 0, 1e6)) return;
        if (d.n < net.gameNo) { if (net.goMsg) { KNet.send({ ...net.goMsg, n: net.gameNo }); net.out.forEach(x => KNet.send(x)); } }
        else if (d.n === net.gameNo) net.out.filter(x => H.seq(x) >= d.p).forEach(x => KNet.send(x));
        return;
      }
      const m = H.accept(d); if (!m) return;
      if (m.k === 'go') { if (!net.host && KNet.role !== 'host' && d.n === net.gameNo + 1 && H.canGo()) { net.me = 1; net.gameNo++; net.inbox = []; net.out = []; H.begin(m); } return; }
      if (m.k === 'again') { if (net.host && H.over()) go(); return; }
      if (net.inbox.length >= 8) net.inbox.shift();
      net.inbox.push(m); drain();
    });
    KNet.onLeft(why => { if (!H.alive()) return; net.dead = true; clearTimers(); return H.left(why); });
  }
  function netOnline(key, code, net, H) {
    KNet.leave(); netWire(net, H);
    const o = { onBack: H.back, alive: '#kt-root' };
    if (code != null) KNet.joinRoom(code, key, o); else KNet.open(key, o);
  }
  // After a refresh: the game screen is already drawn from the saved game; join the same room again on the same side.
  function netResume(net, H) { netWire(net, H); KNet.rejoin({ onBack: H.back, alive: '#kt-root' }); }
  // The part of a saved online game every game shares (host or friend, game number, last moves sent) and its check.
  const netSave = net => ({ h: net.host ? 1 : 0, n: net.gameNo, o: net.out, g: net.goMsg || 0 });
  function netBack(s, accept) {
    if (!s || typeof s !== 'object' || (s.h !== 0 && s.h !== 1) || !ia(s.n, 0, 1e6) || !Array.isArray(s.o) || s.o.length > NOUT) return null;
    const acc = x => x && typeof x === 'object' ? accept(x) : null, out = s.o.map(acc); if (out.some(x => !x || x.k === 'go' || x.k === 'again')) return null;
    let g = 0; if (s.g) { g = acc(s.g); if (!g || g.k !== 'go') return null; }
    return { host: s.h === 1, me: s.h === 1 ? 0 : 1, inbox: [], gameNo: s.n, dead: false, out, goMsg: g || null };
  }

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
    if (window.KNet) KNet.leave();
    clearTimers();
    let b, cur, over, busy, last, win1, lvl = 1, tp = false, turn = 1, net = null, my = 1, ply = 0;
    const S3 = 1.7320508, cx = (r, c) => S3 * (c + r / 2) + 1.9, cy = r => 1.5 * r + 1.9;
    const vx = (r, c, k) => [cx(r, c) + Math.cos((60 * k + 30) * Math.PI / 180), cy(r) + Math.sin((60 * k + 30) * Math.PI / 180)];
    const pts = (r, c, ks) => ks.map(k => vx(r, c, k).map(n => n.toFixed(2)).join(',')).join(' ');
    const modeS = () => { net = null; modeScreen('Hex ⬡', setup, () => online()); };
    function setup() {
      net = null;
      app.innerHTML = `<div class="kt-wrap" id="kt-root"><h1>Hex ⬡</h1><div class="q">You are 🔵 and join the LEFT side to the RIGHT side. The computer 🔴 joins TOP to BOTTOM. First to connect wins, no draws! Pick 👥 2 players to share the screen: Player 1 is 🔵, Player 2 is 🔴.</div>${lvBtns()}<div class="kt-rule">Press 1, 2, 3 or 4. In the game: arrow keys move, Enter or Space places a stone.</div>${backBtn()}</div>`;
      wireBack(modeS); lvWire(play); K(e => { if (/^[1-4]$/.test(e.key)) play(+e.key - 1); });
    }
    // l = level 0..3; for online play l is the host's 'go' message {g}: even games the host is blue and starts, odd games the friend is.
    function play(l) {
      const on = !!net && typeof l === 'object';
      if (on) my = (net.host ? l.g === 0 : l.g !== 0) ? 1 : 2;
      tp = !on && l === 3; turn = 1; lvl = tp || on ? 1 : l; b = new Uint8Array(HN * HN); cur = 60; over = false; busy = false; last = -1; win1 = null; ply = 0;
      board(on);
      if (!on && !tp && window.KAuto) KAuto.make({ host: '#kt-root', alive: () => $('#kt-root'), step: () => {
        if (over) return 'stop'; if (busy || turn !== 1) return false;
        const tb = new Uint8Array(HN * HN); for (let r = 0; r < HN; r++) for (let c = 0; c < HN; c++) { const v = b[r * HN + c]; tb[c * HN + r] = v ? 3 - v : 0; }
        const m = hexAI(tb, Math.min(lvl, 1)); tryPlay((m % HN) * HN + Math.floor(m / HN)); return true; } });
      draw(); status(on ? netStatus() : tp ? 'Player 1 🔵: your move' : 'Your move 🔵'); save();
    }
    function board(on) {
      app.innerHTML = `<div class="kt-wrap" id="kt-root"><div class="kt-st" id="kt-st"></div><svg class="kt-svg kt-hex" id="kt-hex" viewBox="0 0 29.7 17.9" role="img" aria-label="Hex board"></svg><div class="kt-rule">${on ? (my === 1 ? 'You are 🔵: join the LEFT side to the RIGHT side. Your friend is 🔴 (top to bottom). Blue goes first.' : 'You are 🔴: join the TOP to the BOTTOM. Your friend is 🔵 (left to right) and goes first.') + ' Arrows + Enter, or tap.' : tp ? '🔵 Player 1: left to right. 🔴 Player 2: top to bottom.' : `🔵 you: left to right. 🔴 computer (${LV[lvl]}): top to bottom.`} Arrows + Enter, or tap.</div><div id="kt-end"></div>${on ? leaveBtn : ''}</div>`;
      if (on) wireLeave();
      $('#kt-hex').onclick = e => { const g = e.target.closest('[data-h]'); if (g) tryPlay(+g.dataset.h); };
      K(e => {
        const k = e.key, d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[k];
        if (d) { e.preventDefault(); const r = Math.max(0, Math.min(HN - 1, Math.floor(cur / HN) + d[0])), c = Math.max(0, Math.min(HN - 1, cur % HN + d[1])); cur = r * HN + c; draw(); }
        else if (isGo(e)) { e.preventDefault(); if (over) again(); else tryPlay(cur); }
      });
    }
    // what a refreshed page needs: the stones, moves so far, last stone, my colour (whose turn and game over follow from the stones)
    const save = () => { if (net && !net.dead) KNet.saveState({ b: Array.from(b).join(''), ply, last, my, ...netSave(net) }); };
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
    const netStatus = () => turn === my ? 'Your move ' + (my === 1 ? '🔵' : '🔴') : 'Waiting for your friend… ' + (my === 1 ? '🔴' : '🔵');
    function netPlace(i) {
      b[i] = turn; last = i; ply++; beep([turn === 1 ? 440 : 330]);
      const q = hexPath(b, turn);
      if (q) { win1 = q; finish(turn); } else { turn = 3 - turn; draw(); status(netStatus()); }
      save();
    }
    function tryPlay(i) {
      if (over || busy || b[i]) return;
      if (net) {
        if (net.dead || turn !== my || !ia(i, 0, HN * HN - 1)) return;
        if (!net.tx({ k: 'm', p: ply, i })) return status('Could not reach your friend.');
        return netPlace(i);
      }
      if (tp) { b[i] = turn; last = i; beep([turn === 1 ? 440 : 330]); const q = hexPath(b, turn); if (q) { win1 = q; return finish(turn); } turn = 3 - turn; draw(); return status(turn === 1 ? 'Player 1 🔵: your move' : 'Player 2 🔴: your move'); }
      b[i] = 1; last = i; beep([440]); const p = hexPath(b, 1);
      if (p) { win1 = p; return finish(1); }
      busy = true; draw(); status('Computer is thinking... 🤔');
      T(() => { const m = hexAI(b, lvl); b[m] = 2; last = m; beep([330]); const q = hexPath(b, 2); if (q) { win1 = q; return finish(2); } busy = false; draw(); status('Your move 🔵'); }, 80);
    }
    function finish(w) {
      over = true; busy = false; draw(); endUI(w);
      if (net) { if (w === my) win('You win at Hex! Hooray!'); else beep([330, 262, 196]); }
      else if (tp) win(`Player ${w} wins at Hex! Hooray!`); else if (w === 1) win('You win at Hex! Hooray!'); else beep([330, 262, 196]);
    }
    function endUI(w) {
      status(net ? (w === my ? '🏆 You connected! You win!' : (my === 1 ? '🔴' : '🔵') + ' Your friend connected. Good game!') : tp ? `🏆 Player ${w} ${w === 1 ? '🔵' : '🔴'} connected! Player ${w} wins!` : w === 1 ? '🏆 You connected! You win!' : '🔴 The computer connected. Good game!');
      $('#kt-end').innerHTML = '<button class="go kt-btn" id="kt-again">Play again (Space)</button>'; $('#kt-again').onclick = again;
    }
    function again() {
      if (!net) return setup();
      if (net.dead) return;
      if (!net.again()) status('Asked your friend to start again…');
    }
    // Messages: host -> friend {k:'go',g}; friend -> host {k:'again'}; both {k:'m',p,i} (p = stones placed so far, i = cell).
    function online(code) {
      if (!window.KNet) return;
      clearTimers(); const ctx = net = { host: false, me: 0, inbox: [], gameNo: -1, dead: false };
      netOnline('hex', code, ctx, hooks(ctx));
    }
    const acc = d => {
      if (d.k === 'go' && ia(d.g, 0, 1)) return { k: 'go', g: d.g };
      if (d.k === 'again') return { k: 'again' };
      if (d.k === 'm' && ia(d.p, 0, HN * HN) && ia(d.i, 0, HN * HN - 1)) return { k: 'm', p: d.p, i: d.i };
      return null;
    };
    const hooks = ctx => ({
        alive: () => net === ctx, back: modeS, over: () => !!over, canGo: () => !b || over,
        makeGo: g => ({ k: 'go', g: g % 2 }), begin: m => play(m), accept: acc, pos: () => b ? ply : -1, seq: m => m.p,
        ready: m => m.k === 'm' && b && !over && turn !== my && m.p === ply && !b[m.i] ? 'ok' : 'drop',
        apply: m => netPlace(m.i),
        botMove: () => {
          if (!b || over || turn === my || !ctx.inbox) return;
          let m; if (3 - my === 2) m = hexAI(b, 1); else { const tb = new Uint8Array(HN * HN); for (let r = 0; r < HN; r++) for (let c = 0; c < HN; c++) { const v = b[r * HN + c]; tb[c * HN + r] = v ? 3 - v : 0; } m = hexAI(tb, 1); m = (m % HN) * HN + Math.floor(m / HN); }
          if (!ia(m, 0, HN * HN - 1) || b[m]) return; ctx.inbox.push({ k: 'm', p: ply, i: m }); ctx.drain();
        },
        left: why => { if (over) { status(why === 'left' ? 'Your friend left.' : 'The connection was lost.'); const a = $('#kt-again'); if (a) a.remove(); return 'quiet'; } }
    });
    // After a refresh (kids_net.js calls this): draw the saved game and join the same room again.
    function resume() {
      const d = KNet.takeState(), nb = d && typeof d === 'object' && netBack(d, acc);
      if (!nb || typeof d.b !== 'string' || !/^[012]{121}$/.test(d.b) || !ia(d.ply, 0, HN * HN) || !ia(d.last, -1, HN * HN - 1) || (d.my !== 1 && d.my !== 2)) return;
      const bb = Uint8Array.from(d.b, Number), n1 = bb.filter(v => v === 1).length, n2 = bb.filter(v => v === 2).length, lm = d.ply % 2 ? 1 : 2;
      if (n1 !== Math.ceil(d.ply / 2) || n2 !== d.ply >> 1 || hexPath(bb, 3 - lm) || (d.last >= 0 && bb[d.last] !== lm)) return;
      const q = hexPath(bb, lm);
      clearTimers(); net = nb; b = bb; ply = d.ply; last = d.last; my = d.my; cur = 60; busy = false; tp = false; lvl = 1; over = !!q; win1 = q; turn = q ? lm : 3 - lm;
      board(true); draw();
      if (over) endUI(turn); else status(netStatus());
      netResume(nb, hooks(nb)); save();
    }
    window.KNetGames.hex.resume = resume;
    window.KNetGames.hex.join = code => online(code);
    window.KNet ? modeS() : setup();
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
    if (window.KNet) KNet.leave();
    clearTimers();
    let side = 'f', lvl = 1, s, sel, cur, busy, over, msg, tp = false, net = null, osd = 'f', ply = 0;
    const pos = i => [Math.floor(i / 7), i % 7];
    const sd = () => net ? osd : side; // the side I am playing
    const modeS = () => { net = null; modeScreen('Fox and Geese 🦊', setup, () => online()); };
    function setup() {
      net = null;
      app.innerHTML = `<div class="kt-wrap" id="kt-root"><h1>Fox and Geese 🦊</h1><div class="q">One 🦊 fox against 13 🦆 geese. Geese walk forward or sideways; the fox walks and jumps over a goose to eat it. Geese win by trapping the fox. The fox wins by eating ${FCAP} geese or slipping past them all.</div>
      <div class="kt-row"><button class="pill ${side === 'f' ? 'on' : ''}" data-sd="f" style="font-size:20px">F: I am the Fox 🦊</button><button class="pill ${side === 'g' ? 'on' : ''}" data-sd="g" style="font-size:20px">G: I am the Geese 🦆</button></div>
      ${lvBtns()}<div class="kt-rule">Pick a side with F or G, then press 1, 2 or 3 to start (4 = 👥 2 players: Player 1 is the 🦊 fox, Player 2 the 🦆 geese). Arrow keys move, Enter or Space selects.</div>${backBtn()}</div>`;
      wireBack(modeS);
      app.querySelectorAll('[data-sd]').forEach(x => x.onclick = () => { side = x.dataset.sd; setup(); }); lvWire(play);
      K(e => { const k = e.key.toLowerCase(); if (k === 'f' || k === 'g') { side = k; setup(); } else if (/^[1-4]$/.test(k)) play(+k - 1); });
    }
    // l = level 0..3; for online play l is the host's 'go' message {g}: even games the host is the fox (and moves first), odd games the friend is.
    function play(l) {
      const on = !!net && typeof l === 'object';
      if (on) osd = (net.host ? l.g === 0 : l.g !== 0) ? 'f' : 'g';
      tp = !on && l === 3; lvl = tp || on ? 1 : l; s = foxNew(); ply = 0; sel = null; cur = tp || sd() === 'f' ? 24 : 38; busy = false; over = false; msg = '';
      board(on);
      if (!on && !tp && window.KAuto) KAuto.make({ host: '#kt-root', alive: () => $('#kt-root'), step: () => {
        if (over) return 'stop'; if (busy || !mine()) return false;
        move(foxAI(s, Math.min(lvl, 1))); return true; } });
      refresh(); if (!tp && !net && s.turn !== side) cpu(); save();
    }
    function board(on) {
      app.innerHTML = `<div class="kt-wrap" id="kt-root"><div class="kt-st" id="kt-st"></div><svg class="kt-svg kt-fg" id="kt-fg" viewBox="0 0 7 7" role="img" aria-label="Fox and geese board"></svg><div class="kt-row"><span class="kt-pl" id="kt-info"></span></div><div class="kt-rule">${on ? (osd === 'f' ? 'You are the 🦊 fox (you go first): tap a green spot to move, a red spot is a jump that eats a goose. Your friend is the geese.' : 'You are the geese 🦆: tap a goose, then a green spot. Geese cannot go back. Trap the fox! Your friend is the fox and goes first.') : tp ? 'Player 1 is the 🦊 fox (tap a green spot, red = jump that eats a goose). Player 2 is the geese 🦆 (tap a goose, then a green spot; no going back).' : side === 'f' ? 'You are the 🦊 fox: tap a green spot to move, a red spot is a jump that eats a goose.' : 'You are the geese 🦆: tap a goose, then a green spot. Geese cannot go back. Trap the fox!'}${tp || on ? '' : ' Computer: ' + LV[lvl] + '.'}</div><div id="kt-end"></div>${on ? leaveBtn : ''}</div>`;
      if (on) wireLeave();
      $('#kt-fg').onclick = e => { const g = e.target.closest('[data-f]'); if (g) act(+g.dataset.f); };
      K(e => {
        const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
        if (d) { e.preventDefault(); let [r, c] = pos(cur); do { r += d[0]; c += d[1]; } while (r >= 0 && r < 7 && c >= 0 && c < 7 && !fValid(r, c)); if (fValid(r, c)) cur = r * 7 + c; draw(); }
        else if (isGo(e)) { e.preventDefault(); if (over) again(); else act(cur); }
      });
    }
    // what a refreshed page needs: the board, whose turn, geese eaten, moves so far, my side (game over follows from the board)
    const save = () => { if (net && !net.dead) KNet.saveState({ b: Array.from(s.b), fox: s.fox, cap: s.cap, turn: s.turn, stale: s.stale, ply, osd, ...netSave(net) }); };
    const cs = () => tp ? s.turn : sd(), mine = () => tp || (!net || !net.dead) && s.turn === sd();
    function act(i) {
      if (over || busy || !mine()) return;
      const ms = foxLegal(s);
      if (cs() === 'g' && sel !== null) { const m = ms.find(x => x.f === sel && x.t === i); if (m) return move(m); }
      if (cs() === 'f') { const m = ms.find(x => x.t === i); if (m) return move(m); }
      sel = cs() === 'g' && s.b[i] === 1 && ms.some(x => x.f === i) ? i : null; refresh();
    }
    function move(m, remote) {
      const ate = m.x >= 0;
      if (net && !remote && !net.tx({ k: 'm', p: ply, f: m.f, t: m.t })) { msg = 'Could not reach your friend. '; sel = null; return refresh(); }
      beep(ate ? [220, 180] : [440]); s = foxApply(s, m); ply++; sel = null; msg = ate ? '🦊 Gulp! A goose was eaten!' : '';
      cur = m.t; refresh(); if (!end() && !tp && !net) cpu();
      save();
    }
    function cpu() {
      busy = true; refresh();
      T(() => { const m = foxAI(s, lvl); busy = false; const ate = m.x >= 0; beep(ate ? [220, 180] : [330]); s = foxApply(s, m); msg = ate ? '🦊 Gulp! A goose was eaten!' : ''; refresh(); end(); }, 450);
    }
    function end(quiet) {
      const r = foxResult(s); if (!r) return false;
      over = true; refresh();
      const humanWon = tp ? r !== 'draw' : (r === 'fox' && sd() === 'f') || (r === 'geese' && sd() === 'g');
      $('#kt-st').innerHTML = tp && r !== 'draw' ? (r === 'fox' ? '🏆 Player 1 (🦊 fox) wins! ' + (s.cap >= FCAP ? 'Ate ' + FCAP + ' geese.' : 'The fox got away.') : '🏆 Player 2 (🦆 geese) wins! The fox is trapped.') : r === 'draw' ? '🤝 Draw: nobody is making progress.' : r === 'geese' ? (humanWon ? '🏆 You trapped the fox! Geese win!' : '🪤 The fox is trapped. The geese win!') : (humanWon ? (s.cap >= FCAP ? '🏆 You ate ' + FCAP + ' geese! You win!' : '🏆 The fox got away! You win!') : (s.cap >= FCAP ? '🦊 The fox ate ' + FCAP + ' geese. The fox wins!' : '🦊 The fox got away. The fox wins!'));
      $('#kt-end').innerHTML = '<button class="go kt-btn" id="kt-again">Play again (Space)</button>'; $('#kt-again').onclick = again;
      if (!quiet) { if (humanWon) win(tp ? (r === 'fox' ? 'Player 1 wins at Fox and Geese!' : 'Player 2 wins at Fox and Geese!') : 'You win at Fox and Geese! Hooray!'); else beep([330, 262, 196]); }
      return true;
    }
    function refresh() { draw(); if (over) return; $('#kt-st').innerHTML = msg + (busy ? ' Computer is thinking... 🤔' : mine() ? (tp ? (s.turn === 'f' ? ' Player 1: move the fox 🦊' : ' Player 2: move a goose 🦆') : sd() === 'f' ? ' Your move, fox 🦊' : ' Your move, geese 🦆') : net && !net.dead ? ' Waiting for your friend…' : ''); }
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
    function again() {
      if (!net) return setup();
      if (net.dead) return;
      if (!net.again()) { msg = ''; $('#kt-st').textContent = 'Asked your friend to start again…'; }
    }
    // Messages: host -> friend {k:'go',g}; friend -> host {k:'again'}; both {k:'m',p,f,t} (p = moves so far, f = from cell, t = to cell).
    function online(code) {
      if (!window.KNet) return;
      clearTimers(); const ctx = net = { host: false, me: 0, inbox: [], gameNo: -1, dead: false };
      netOnline('foxgeese', code, ctx, hooks(ctx));
    }
    const acc = d => {
      if (d.k === 'go' && ia(d.g, 0, 1)) return { k: 'go', g: d.g };
      if (d.k === 'again') return { k: 'again' };
      if (d.k === 'm' && ia(d.p, 0, 1e6) && ia(d.f, 0, 48) && ia(d.t, 0, 48)) return { k: 'm', p: d.p, f: d.f, t: d.t };
      return null;
    };
    const hooks = ctx => ({
        alive: () => net === ctx, back: modeS, over: () => !!over, canGo: () => !s || over,
        makeGo: g => ({ k: 'go', g: g % 2 }), begin: m => play(m), accept: acc, pos: () => s ? ply : -1, seq: m => m.p,
        ready: m => m.k === 'm' && s && !over && s.turn !== osd && m.p === ply && foxLegal(s).some(x => x.f === m.f && x.t === m.t) ? 'ok' : 'drop',
        apply: m => { const mv = foxLegal(s).find(x => x.f === m.f && x.t === m.t); if (mv) move(mv, true); },
        botMove: () => { if (!s || over || s.turn === osd) return; const mv = foxAI(s, 1); if (mv) { ctx.inbox.push({ k: 'm', p: ply, f: mv.f, t: mv.t }); ctx.drain(); } },
        left: why => { if (over) { $('#kt-st').textContent = why === 'left' ? 'Your friend left.' : 'The connection was lost.'; const a = $('#kt-again'); if (a) a.remove(); return 'quiet'; } }
    });
    // After a refresh (kids_net.js calls this): draw the saved game and join the same room again.
    function resume() {
      const d = KNet.takeState(), nb = d && typeof d === 'object' && netBack(d, acc);
      if (!nb || !Array.isArray(d.b) || d.b.length !== 49 || (d.osd !== 'f' && d.osd !== 'g') || (d.turn !== 'f' && d.turn !== 'g') || !ia(d.ply, 0, 1e6) || !ia(d.cap, 0, FCAP) || !ia(d.stale, 0, FSTALE) || !ia(d.fox, 0, 48)) return;
      const st = { b: Int8Array.from(d.b), fox: d.fox, cap: d.cap, turn: d.turn, stale: d.stale }, ini = foxNew().b;
      let nf = 0, ng = 0; for (let i = 0; i < 49; i++) { const v = st.b[i]; if (!(ini[i] < 0 ? v === -1 : v === 0 || v === 1 || v === 2)) return; if (v === 2) nf++; else if (v === 1) ng++; }
      if (nf !== 1 || st.b[st.fox] !== 2 || ng !== ini.filter(v => v === 1).length - st.cap || (st.turn === 'f') !== (d.ply % 2 === 0) || d.ply < st.cap) return;
      clearTimers(); net = nb; osd = d.osd; s = st; ply = d.ply; sel = null; cur = osd === 'f' ? s.fox : 38; busy = false; over = false; msg = ''; tp = false; lvl = 1;
      board(true); if (!end(true)) refresh();
      netResume(nb, hooks(nb)); save();
    }
    window.KNetGames.foxgeese.resume = resume;
    window.KNetGames.foxgeese.join = code => online(code);
    window.KNet ? modeS() : setup();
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
  // Check and rebuild a saved online game (it comes from sessionStorage: never trusted). null = something is off.
  function bgRestore(d, me) {
    const arr = (a, n, lo, hi) => Array.isArray(a) && a.length <= n && a.every(x => ia(x, lo, hi));
    const board = x => {
      if (!x || !arr(x.p, 24, -15, 15) || x.p.length !== 24 || !arr(x.b, 2, 0, 15) || x.b.length !== 2 || !arr(x.o, 2, 0, 15) || x.o.length !== 2) return null;
      const c = [x.b[0] + x.o[0], x.b[1] + x.o[1]]; x.p.forEach(v => { c[v > 0 ? 0 : 1] += Math.abs(v); });
      return c[0] === 15 && c[1] === 15 ? { pts: Int8Array.from(x.p), bar: x.b.slice(), off: x.o.slice() } : null;
    };
    const st = board(d.st), STG = ['roll', 'move', 'waitroll', 'rolling', 'cpu', 'end'];
    if (!st || !ia(d.ev, 0, 1e6) || (d.cp !== 0 && d.cp !== 1) || (d.who !== 0 && d.who !== 1) || !STG.includes(d.stage) || !arr(d.dice, 2, 1, 6) || !arr(d.R, 4, 1, 6) || !Array.isArray(d.hist) || d.hist.length > 4) return null;
    if (d.pd !== null && !(arr(d.pd, 2, 1, 6) && d.pd.length === 2)) return null;
    const hist = []; for (const h of d.hist) { const hs = h && board(h.s); if (!hs || !arr(h.R, 4, 1, 6)) return null; hist.push({ st: hs, R: h.R.slice() }); }
    const ended = st.off[0] === 15 || st.off[1] === 15;
    if ((d.stage === 'end') !== ended || (ended && st.off[0] === 15 && st.off[1] === 15)) return null;
    if (d.stage === 'waitroll' && !(me === 1 && d.cp === 1)) return null;
    if (d.stage === 'rolling' && !d.pd) return null;
    if (d.stage === 'cpu' && !((d.pk === 'o' && d.dice.length === 2) || d.pk === 'p')) return null;
    const R = d.R.slice();
    if (d.stage === 'move') {
      if (d.dice.length !== 2 || !R.length) return null;
      const pool = bgDice(d.dice); for (const r of R) { const i = pool.indexOf(r); if (i < 0) return null; pool.splice(i, 1); }
      if (!bgNext(st, d.cp, R, new Map()).length) return null;
    }
    return { st, cp: d.cp, who: d.who, stage: d.stage, dice: d.dice.slice(), R: d.stage === 'move' ? R : [], hist: d.stage === 'move' ? hist : [], pd: d.pd, pk: d.pk, ev: d.ev };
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
    if (window.KNet) KNet.leave();
    clearTimers();
    let lvl = 1, st, stage, dice = [], R, hist, sel, kbi, memo, who, msg, tp = false, cp = 0, net = null, pd = null, pk = '';
    const SQ = '⚀⚁⚂⚃⚄⚅', rd = () => 1 + rnd(6);
    // Online: the host is player 0 (⚪) and the friend is player 1 (🔴). The friend's board is turned upside down so their own home is bottom right too.
    const FL = () => !!net && net.me === 1, mr = (y, h) => FL() ? 12 - y - h : y, mineNow = () => !net || cp === net.me;
    const srcId = m => m.f === 25 ? 'bar' : cp ? 25 - m.f : m.f, dstId = m => m.t === 0 ? 'off' : cp ? 25 - m.t : m.t, PN = p => net ? (p === net.me ? 'You' : 'Your friend') : p ? 'Player 2 🔴' : tp ? 'Player 1 ⚪' : 'You';
    const modeS = () => { net = null; stage = 'setup'; modeScreen('Backgammon 🎲', setup, () => online()); };
    function setup() {
      net = null; stage = 'setup';
      app.innerHTML = `<div class="kt-wrap" id="kt-root"><h1>Backgammon 🎲</h1><div class="q">You are ⚪ and move your 15 checkers from the top left, around the board, to your home (bottom right), then bear them off. The computer 🔴 goes the other way. Hit a lone checker to send it to the bar! First to bear off all 15 wins. Pick 👥 2 players to take turns on this screen.</div>${lvBtns()}<div class="kt-rule">Press 1, 2, 3 or 4. Space rolls the dice. Left and right arrows choose a checker or a spot, Enter confirms, Backspace undoes.</div>${backBtn()}</div>`;
      wireBack(modeS); lvWire(start); K(e => { if (/^[1-4]$/.test(e.key)) start(+e.key - 1); });
    }
    // l = level 0..3; for online play l is the host's 'go' message {a,b}: the opening roll (a is the host's die, b the friend's).
    function start(l) {
      const on = !!net && typeof l === 'object';
      tp = !on && l === 3; cp = 0; lvl = tp || on ? 1 : l; st = bgNew(); dice = []; R = []; hist = []; sel = null; kbi = 0; memo = new Map(); msg = ''; if (on) net.ev = 0;
      board(on);
      if (!on && !tp && window.KAuto) { let plan = null;
        KAuto.make({ host: '#kt-root', alive: () => $('#kt-root'), step: () => {
          if (stage === 'end') return 'stop';
          if (stage === 'roll' && cp === 0) { userRoll(); return true; }
          if (stage !== 'move' || cp !== 0) { plan = null; return false; }
          const ms = nx(); if (!ms.length) return false;
          if (!hist.length) plan = bgChoose(st, 0, dice, Math.min(lvl, 1)).moves.slice();
          const w = plan && plan.shift(); let m = w && ms.find(x => x.f === w.f && x.t === w.t && x.d === w.d); if (!m) m = ms[0];
          play(m); return true; } }); }
      if (on) {
        const a = l.a, b = l.b; who = a > b ? 0 : 1; dice = [Math.max(a, b), Math.min(a, b)];
        msg = `Opening roll: you ${net.me === 0 ? a : b}, your friend ${net.me === 0 ? b : a}. `; stage = 'cpu'; pk = 'o'; draw(); return T(() => beginTurn(who, dice), 1500);
      }
      if (tp) { stage = 'roll'; msg = 'Player 1 ⚪ goes first. '; return draw(); }
      let a, b; do { a = rd(); b = rd(); } while (a === b);
      msg = `Opening roll: you ${a}, computer ${b}. `; stage = 'cpu'; who = a > b ? 0 : 1; dice = who === 0 ? [a, b] : [b, a];
      draw(); T(() => beginTurn(who, dice), 1500);
    }
    function board(on) {
      app.innerHTML = `<div class="kt-wrap" id="kt-root"><div class="kt-st" id="kt-st"></div><svg class="kt-svg kt-bgb" id="kt-bg" viewBox="0 0 14.8 12" role="img" aria-label="Backgammon board"></svg>
      <div id="kt-dice" style="min-height:70px"></div><div class="kt-row" id="kt-btns"></div><div class="kt-rule">${on ? (net.me === 0 ? 'You are ⚪ and move down to the bottom right. Your friend is 🔴.' : 'You are 🔴 and move down to the bottom right (the board is turned so it looks the same for you). Your friend is ⚪.') : tp ? '⚪ Player 1 moves down to the bottom right. 🔴 Player 2 moves the other way, up to the top left, using the same numbers (point 1 is the home for the player whose turn it is).' : `⚪ you move down to the bottom right. 🔴 ${LV[lvl]} computer.`} Lone checkers (blots) are easy to hit!</div><div id="kt-end"></div>${on ? leaveBtn : ''}</div>`;
      if (on) wireLeave();
      $('#kt-bg').onclick = e => { const g = e.target.closest('[data-pt]'); if (g) { const v = g.dataset.pt; click(v === 'bar' || v === 'off' ? v : +v); } };
      K(key);
    }
    // what a refreshed page needs: the board, whose turn, the stage, dice, undo steps, my side (the host is ⚪), and what is animating
    const sd = x => ({ p: Array.from(x.pts), b: x.bar, o: x.off });
    const save = () => { if (net && !net.dead && st && stage !== 'setup') KNet.saveState({ ev: net.ev, st: sd(st), cp, who, stage, dice, R, hist: stage === 'move' ? hist.map(x => ({ s: sd(x.st), R: x.R })) : [], pd, pk, ...netSave(net) }); };
    const nx = () => bgNext(st, cp, R, memo);
    const nextP = note => { cp = 1 - cp; who = cp; stage = 'roll'; dice = []; msg = (note || '') + ' ' + (net ? (cp === net.me ? 'Your turn: roll!' : 'Your friend is rolling…') : PN(cp) + ': roll!'); draw(); };
    const rank = x => x === 'bar' ? 99 : x === 'off' ? -1 : x;
    function lists() { const m = mineNow() ? nx() : []; return sel === null ? [...new Set(m.map(srcId))].sort((a, b) => rank(b) - rank(a)) : [...new Set(m.filter(x => srcId(x) === sel).map(dstId))].sort((a, b) => rank(b) - rank(a)); }
    function key(e) {
      const k = e.key;
      if (stage === 'end') { if (isGo(e)) { e.preventDefault(); again(); } return; }
      if (stage === 'roll' && isGo(e)) { e.preventDefault(); return userRoll(); }
      if (stage !== 'move' || !mineNow()) return;
      const L = lists();
      if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); kbi = (kbi + L.length - 1) % L.length; draw(); }
      else if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); kbi = (kbi + 1) % L.length; draw(); }
      else if (isGo(e)) { e.preventDefault(); if (L.length) click(L[Math.min(kbi, L.length - 1)]); }
      else if (k === 'Backspace') { e.preventDefault(); undo(); }
    }
    // Online: the host rolls the dice for both players and sends them; the friend asks the host {k:'rq'} and gets {k:'d'} back.
    function userRoll() {
      if (stage !== 'roll' || !mineNow()) return;
      if (!net) return roll();
      if (net.dead) return;
      if (net.host) { const a = rd(), b = rd(); if (!net.tx({ k: 'd', e: net.ev, a, b })) { msg = 'Could not reach your friend.'; return draw(); } net.ev++; roll([a, b]); }
      else { if (!KNet.send({ k: 'rq', e: net.ev })) { msg = 'Could not reach your friend.'; return draw(); } if (net.bot) net.kick(); stage = 'waitroll'; msg = 'Rolling…'; draw(); }
    }
    function roll(forced) {
      if (stage !== 'roll' && !(net && stage === 'waitroll')) return; stage = 'rolling'; pd = forced || null; draw();
      let n = 0; const tick = () => { const d = $('#kt-dice'); if (d) d.innerHTML = `<span class="kt-d spin">${SQ[rnd(6)]}</span><span class="kt-d spin">${SQ[rnd(6)]}</span>`; beep([300 + rnd(300)]); if (++n < 7) T(tick, 70); else beginTurn(cp, forced || [rd(), rd()]); }; tick();
    }
    function beginTurn(p, d) {
      dice = d; R = bgDice(d); hist = []; sel = null; kbi = 0; memo = new Map(); who = p;
      if (tp || net || p === 0) {
        cp = p;
        if (!nx().length) { const note = PN(cp) + ' rolled ' + d.join(' and ') + ': no legal move. Pass.'; msg = note; stage = 'cpu'; pk = 'p'; draw(); return T(tp || net ? () => nextP(note) : cpuTurn, 1500); }
        stage = 'move'; msg = ''; draw();
      } else { stage = 'cpu'; draw(); T(cpuMove, 500); }
    }
    function click(id) {
      if (stage !== 'move' || !mineNow()) return; const m = nx();
      if (sel !== null) { const c = m.filter(x => srcId(x) === sel && dstId(x) === id).sort((a, b) => a.d - b.d); if (c.length) return play(c[0]); }
      if (m.some(x => srcId(x) === id)) { sel = id; kbi = 0; return draw(); }
      const c = m.filter(x => dstId(x) === id); if (c.length && new Set(c.map(srcId)).size === 1) return play(c.sort((a, b) => a.d - b.d)[0]);
      sel = null; draw();
    }
    function play(m, remote) {
      if (net && !remote) { if (!net.tx({ k: 'mv', e: net.ev, f: m.f, t: m.t, d: m.d })) { msg = 'Could not reach your friend.'; return draw(); } }
      if (net) net.ev++;
      hist.push({ st, R }); const hit = m.t > 0 && bgOpp(st, cp, m.t) === 1; st = bgApply(st, cp, m); R = without(R, R.indexOf(m.d)); sel = null; kbi = 0; beep(hit ? [200, 150] : [440]);
      msg = hit ? (tp || net ? '💥 ' + PN(cp) + ' hit a checker!' : '💥 You hit a checker!') : '';
      if (st.off[cp] === 15) return over(cp);
      if (!nx().length) { stage = 'cpu'; pk = 'p'; draw(); return T(tp || net ? () => nextP(msg) : cpuTurn, 800); }
      draw();
    }
    function undo(remote) {
      if (stage !== 'move' || !hist.length) return;
      if (net && !remote) { if (!net.tx({ k: 'un', e: net.ev })) return; }
      if (net) net.ev++;
      ({ st, R } = hist.pop()); sel = null; kbi = 0; msg = ''; draw(); }
    function cpuTurn() { who = 1; dice = [rd(), rd()]; draw(); T(() => beginTurn(1, dice), 700); }
    function cpuMove() {
      const t = bgChoose(st, 1, dice, lvl); let i = 0; msg = 'Computer rolled ' + dice.join(' and ') + (t.moves.length ? '.' : ': no legal move.');
      const step = () => {
        if (i < t.moves.length) { const m = t.moves[i++], hit = m.t > 0 && bgOpp(st, 1, m.t) === 1; st = bgApply(st, 1, m); beep(hit ? [200, 150] : [330]); if (hit) msg += ' 💥 It hit you!'; draw(); if (st.off[1] === 15) return over(1); T(step, 600); }
        else { stage = 'roll'; msg += ' Your turn: roll!'; draw(); }
      };
      T(step, 400);
    }
    function over(p, quiet) {
      stage = 'end'; sel = null; const gam = st.off[1 - p] === 0 ? ' (a gammon!)' : '';
      msg = net ? (p === net.me ? '🏆 You bore off all 15! You win' + gam + '!' : '🏆 Your friend bore off all 15 and wins' + gam + '. Good game!') : tp ? '🏆 ' + PN(p) + ' bore off all 15! ' + PN(p) + ' wins' + gam + '!' : p === 0 ? '🏆 You bore off all 15! You win' + gam + '!' : '🔴 The computer won' + gam + '. Good game!';
      draw(); $('#kt-end').innerHTML = '<button class="go kt-btn" id="kt-again">Play again (Space)</button>'; $('#kt-again').onclick = again;
      if (quiet) return;
      if (net) { if (p === net.me) win('You win at Backgammon! Hooray!'); else beep([330, 262, 196]); }
      else if (tp) win('Player ' + (p + 1) + ' wins at Backgammon! Hooray!'); else if (p === 0) win('You win at Backgammon! Hooray!'); else beep([330, 262, 196]);
    }
    const colX = n => n <= 6 ? 13 - n : n <= 12 ? 12 - n : n <= 18 ? n - 13 : n - 12;
    const topOf = n => (n >= 13) !== FL();
    const stackXY = (n, j) => { const x = colX(n) + .5; return topOf(n) ? [x, .46 + j * .92] : [x, 11.54 - j * .92]; };
    function draw() {
      const sx = $('#kt-st'); if (!sx || !$('#kt-bg')) return;
      const moves = stage === 'move' && mineNow() ? nx() : [], L = stage === 'move' && mineNow() ? lists() : [], focus = L.length ? L[Math.min(kbi, L.length - 1)] : null;
      const dst = new Set(sel !== null ? moves.filter(x => srcId(x) === sel).map(dstId) : []), src = new Set(sel === null ? moves.map(srcId) : [sel]);
      let s = '<rect x="0" y="0" width="13" height="12" fill="#f3d9a4"/><rect x="6" y="0" width="1" height="12" fill="#8d5524"/>';
      for (let n = 1; n <= 24; n++) { const x = colX(n), top = topOf(n); s += `<polygon points="${top ? `${x},0 ${x + 1},0 ${x + .5},5` : `${x},12 ${x + 1},12 ${x + .5},7`}" fill="${n % 2 ? '#c2410c' : '#fed7aa'}" opacity=".9"/><text x="${x + .5}" y="${top ? 5.5 : 6.8}" font-size=".5" text-anchor="middle" fill="#6b4423">${FL() ? 25 - n : n}</text>`; }
      for (let n = 1; n <= 24; n++) {
        const v = st.pts[n - 1], c = Math.abs(v); if (!c) continue;
        for (let j = 0; j < Math.min(c, 5); j++) { const [x, y] = stackXY(n, j); s += `<circle cx="${x}" cy="${y}" r=".43" fill="${v > 0 ? '#f8f9fa' : '#e03131'}" stroke="${v > 0 ? '#495057' : '#5c0f0f'}" stroke-width=".08"/>`; }
        if (c > 5) { const [x, y] = stackXY(n, 4); s += `<text x="${x}" y="${y + .17}" font-size=".5" font-weight="700" text-anchor="middle" fill="${v > 0 ? '#212529' : '#fff'}">${c}</text>`; }
        if ((cp ? v < 0 : v > 0) && src.has(n)) { const [x, y] = stackXY(n, Math.min(c, 5) - 1); s += `<circle cx="${x}" cy="${y}" r=".5" fill="none" stroke="${sel === n ? '#f59f00' : '#2f9e44'}" stroke-width=".12"/>`; }
      }
      for (let j = 0; j < Math.min(st.bar[0], 4); j++) s += `<circle cx="6.5" cy="${mr(7.5 + j * .92, 0)}" r=".43" fill="#f8f9fa" stroke="#495057" stroke-width=".08"/>`;
      for (let j = 0; j < Math.min(st.bar[1], 4); j++) s += `<circle cx="6.5" cy="${mr(4.5 - j * .92, 0)}" r=".43" fill="#e03131" stroke="#5c0f0f" stroke-width=".08"/>`;
      if (st.bar[0] > 4) s += `<text x="6.5" y="${mr(11.4, 0)}" font-size=".5" text-anchor="middle">${st.bar[0]}</text>`;
      if (src.has('bar') && st.bar[cp]) { const bh = .3 + Math.min(st.bar[cp], 4) * .92; s += `<rect x="6.05" y="${mr(cp ? 5.1 - bh : 6.9, bh)}" width=".9" height="${bh}" fill="none" stroke="${sel === 'bar' ? '#f59f00' : '#2f9e44'}" stroke-width=".12"/>`; }
      s += `<rect x="13.1" y="0" width="1.6" height="12" rx=".2" fill="${dst.has('off') ? '#b2f2bb' : '#dee2e6'}" stroke="#6b4423" stroke-width=".08"/><text x="13.9" y="6.6" font-size=".42" text-anchor="middle" fill="#495057">OFF</text>`;
      for (let j = 0; j < st.off[0]; j++) s += `<rect x="13.3" y="${mr(11.7 - j * .3, .24)}" width="1.2" height=".24" fill="#f8f9fa" stroke="#495057" stroke-width=".05"/>`;
      for (let j = 0; j < st.off[1]; j++) s += `<rect x="13.3" y="${mr(.1 + j * .3, .24)}" width="1.2" height=".24" fill="#e03131" stroke="#5c0f0f" stroke-width=".05"/>`;
      for (const n of dst) if (n !== 'off') { const c = Math.abs(st.pts[n - 1]), [x, y] = stackXY(n, Math.min(c, 5)); s += `<circle cx="${x}" cy="${Math.max(.5, Math.min(11.5, y))}" r=".3" fill="#40c057" opacity=".9"/>`; }
      if (focus !== null) { const f = focus === 'bar' ? `<rect x="6" y="${mr(cp ? 0 : 6, 6)}" width="1" height="6"` : focus === 'off' ? `<rect x="13.1" y="${mr(cp ? 0 : 6, 6)}" width="1.6" height="6"` : `<rect x="${colX(focus)}" y="${mr(focus >= 13 ? 0 : 7, 5)}" width="1" height="5"`; s += f + ' fill="none" stroke="#212529" stroke-width=".1" stroke-dasharray=".25 .15"/>'; }
      for (let n = 1; n <= 24; n++) s += `<rect data-pt="${n}" x="${colX(n)}" y="${mr(n >= 13 ? 0 : 7, 5)}" width="1" height="5" fill="transparent"/>`;
      s += '<rect data-pt="bar" x="6" y="0" width="1" height="12" fill="transparent"/><rect data-pt="off" x="13.1" y="0" width="1.6" height="12" fill="transparent"/>';
      $('#kt-bg').innerHTML = s;
      const total = bgDice(dice).length, used = stage === 'move' ? total - R.length : (stage === 'cpu' && (tp || net || who === 0) ? total : 0);
      if (stage !== 'rolling') $('#kt-dice').innerHTML = dice.length ? bgDice(dice).map((d, i) => `<span class="kt-d ${i < used ? 'used' : ''}">${SQ[d - 1]}</span>`).join('') : '';
      sx.innerHTML = msg + ' ' + (stage === 'move' ? (net ? (mineNow() ? '' : 'Your friend is moving…') : tp ? PN(cp) + ': ' : '') + (net && !mineNow() ? '' : sel === null ? 'Pick a checker to move.' : 'Now pick where it goes.') : stage === 'cpu' ? (tp || net ? '' : '🔴 Computer...') : '');
      $('#kt-btns').innerHTML = stage === 'roll' ? (mineNow() ? `<button class="go kt-btn" id="kt-roll">${tp ? PN(cp) + ': ' : ''}Roll 🎲 (Space)</button>` : '') : stage === 'move' && mineNow() ? '<button class="pill kt-leave" id="kt-undo">↩ Undo (Backspace)</button>' : '';
      const r = $('#kt-roll'); if (r) r.onclick = () => userRoll(); const u = $('#kt-undo'); if (u) u.onclick = () => undo();
      if (net && net.inbox.length) T(net.drain, 20);
      save();
    }
    function again() {
      if (!net) return setup();
      if (net.dead) return;
      if (!net.again()) { msg = 'Asked your friend to start again…'; draw(); }
    }
    // Messages: host -> friend {k:'go',g,a,b} (opening roll), {k:'d',e,a,b} (dice); friend -> host {k:'rq',e} (please roll), {k:'again'};
    // both {k:'mv',e,f,t,d} (one checker: from distance, to distance, die used) and {k:'un',e} (undo). e counts events so both sides stay in step.
    function online(code) {
      if (!window.KNet) return;
      clearTimers(); stage = 'setup'; const ctx = net = { host: false, me: 0, inbox: [], gameNo: -1, dead: false, ev: 0 };
      netOnline('backgammon', code, ctx, hooks(ctx));
    }
    const acc = d => {
      if (d.k === 'go' && ia(d.a, 1, 6) && ia(d.b, 1, 6) && d.a !== d.b) return { k: 'go', g: 0, a: d.a, b: d.b };
      if (d.k === 'again') return { k: 'again' };
      if (!ia(d.e, 0, 1e6)) return null;
      if (d.k === 'rq' || d.k === 'un') return { k: d.k, e: d.e };
      if (d.k === 'd' && ia(d.a, 1, 6) && ia(d.b, 1, 6)) return { k: 'd', e: d.e, a: d.a, b: d.b };
      if (d.k === 'mv' && ia(d.f, 1, 25) && ia(d.t, 0, 24) && ia(d.d, 1, 6)) return { k: 'mv', e: d.e, f: d.f, t: d.t, d: d.d };
      return null;
    };
    const hooks = ctx => {
      const busy = () => stage === 'rolling' || stage === 'cpu';
      return {
        alive: () => net === ctx, back: modeS, over: () => stage === 'end', canGo: () => stage === 'setup' || stage === 'end',
        makeGo: () => { let a, b; do { a = rd(); b = rd(); } while (a === b); return { k: 'go', g: 0, a, b }; },
        begin: m => start(m), accept: acc, pos: () => st && stage !== 'setup' ? net.ev : -1, seq: m => m.e,
        resumed: () => { if (stage === 'waitroll') KNet.send({ k: 'rq', e: net.ev }); }, // my request for dice may have been lost
        // 'ok' = apply now, 'wait' = still animating (try again later), 'drop' = not allowed now
        ready: m => {
          if (!st || m.e !== net.ev) return busy() ? 'wait' : 'drop';
          const theirs = 1 - net.me;
          if (m.k === 'rq') return net.host && stage === 'roll' && cp === 1 ? 'ok' : busy() ? 'wait' : 'drop';
          if (m.k === 'd') return !net.host && ((stage === 'roll' && cp === 0) || (stage === 'waitroll' && cp === 1)) ? 'ok' : busy() ? 'wait' : 'drop';
          if (m.k === 'mv') return stage === 'move' && cp === theirs && nx().some(x => x.f === m.f && x.t === m.t && x.d === m.d) ? 'ok' : busy() ? 'wait' : 'drop';
          if (m.k === 'un') return stage === 'move' && cp === theirs && hist.length ? 'ok' : busy() ? 'wait' : 'drop';
          return 'drop';
        },
        apply: m => {
          if (m.k === 'rq') { const a = rd(), b = rd(); if (net.tx({ k: 'd', e: net.ev, a, b })) { net.ev++; roll([a, b]); } }
          else if (m.k === 'd') { net.ev++; roll([m.a, m.b]); }
          else if (m.k === 'mv') play(nx().find(x => x.f === m.f && x.t === m.t && x.d === m.d), true);
          else if (m.k === 'un') undo(true);
        },
        botMove: () => {
          if (!st || stage === 'setup' || stage === 'end' || stage === 'rolling' || stage === 'cpu') return;
          const bot = 1 - net.me;
          if ((stage === 'waitroll' && cp === net.me && !net.host) || (stage === 'roll' && cp === bot && !net.host)) { if (stage === 'roll' || cp === net.me) { ctx.inbox.push({ k: 'd', e: net.ev, a: rd(), b: rd() }); ctx.drain(); } return; }
          if (stage === 'roll' && cp === bot && net.host) { ctx.inbox.push({ k: 'rq', e: net.ev }); ctx.drain(); return; }
          if (stage === 'move' && cp === bot) {
            if (!ctx.plan || !hist.length) ctx.plan = hist.length ? [] : bgChoose(st, bot, dice, 1).moves.slice();
            const ms = nx(); if (!ms.length) return; const w = ctx.plan.shift();
            const m = (w && ms.find(x => x.f === w.f && x.t === w.t && x.d === w.d)) || ms[0];
            ctx.inbox.push({ k: 'mv', e: net.ev, f: m.f, t: m.t, d: m.d }); ctx.drain();
          } else ctx.plan = null;
        },
        left: why => { if (stage === 'end') { msg = why === 'left' ? 'Your friend left.' : 'The connection was lost.'; draw(); const a = $('#kt-again'); if (a) a.remove(); return 'quiet'; } }
      };
    };
    // After a refresh (kids_net.js calls this): draw the saved game and join the same room again.
    function resume() {
      const d = KNet.takeState(), nb = d && typeof d === 'object' && netBack(d, acc), v = nb && bgRestore(d, nb.me);
      if (!v) return;
      clearTimers(); net = nb; net.ev = v.ev; ({ st, cp, who, stage, dice, R, hist, pd, pk } = v); sel = null; kbi = 0; memo = new Map(); tp = false; lvl = 1;
      msg = stage === 'waitroll' ? 'Rolling…' : stage === 'roll' ? (cp === net.me ? 'Your turn: roll!' : 'Your friend is rolling…') : '';
      board(true);
      if (stage === 'end') over(st.off[0] === 15 ? 0 : 1, true);
      else if (stage === 'rolling') { stage = 'roll'; roll(pd); }
      else if (stage === 'cpu') {
        const a = who === 0 ? dice[0] : dice[1], b = who === 0 ? dice[1] : dice[0], note = 'No legal move. Pass.';
        if (pk === 'o') { msg = `Opening roll: you ${net.me === 0 ? a : b}, your friend ${net.me === 0 ? b : a}. `; draw(); T(() => beginTurn(who, dice), 1000); }
        else { msg = note; draw(); T(() => nextP(note), 1000); }
      } else draw();
      netResume(nb, hooks(nb)); save();
    }
    window.KNetGames.backgammon.resume = resume;
    window.KNetGames.backgammon.join = code => online(code);
    window.KNet ? modeS() : setup();
  }

  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🎲', 'Backgammon', 'The classic race, vs computer', '#8d5524', bgGame],
    ['⬡', 'Hex', 'Connect your two sides first', '#1971c2', hexGame],
    ['🦊', 'Fox and Geese', 'Trap the fox, or escape!', '#e8590c', foxGame],
  ]);
})();
