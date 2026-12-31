(function () {
  const BAND = 2;
  { const st = document.createElement('style');
    st.textContent = `.kh-board{display:grid;gap:3px;width:min(92vw,360px);aspect-ratio:1;margin:10px auto;background:#33316b;padding:3px;border-radius:14px}
.kh-sn{grid-template-columns:repeat(10,1fr)}.kh-sn i{background:#d3f9d8;border-radius:4px;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:clamp(12px,4vw,22px)}
.kh-sn i.b{background:#2f9e44}.kh-sn i.h{background:#087f5b}
.kh-ttt{grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);gap:8px}
#kh-tn .say{min-height:2.6em}
#kh-tn .kh-c{min-width:0;min-height:0;line-height:1;overflow:hidden;padding:0}
.kh-c{font:inherit;font-size:clamp(40px,14vw,76px);border:0;border-radius:16px;background:#fff;cursor:pointer;box-shadow:0 4px 0 #0003}
.kh-pad{font:inherit;font-size:clamp(34px,9vw,52px);color:#fff;border:0;border-radius:26px;width:clamp(100px,34vw,150px);height:clamp(100px,34vw,150px);margin:6px;box-shadow:0 8px 0 #0003;cursor:pointer;opacity:.55;transition:opacity .1s,transform .1s}
.kh-pad.lit{opacity:1;transform:scale(1.1);filter:brightness(1.25)}
.kh-dp{display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center;margin:6px auto}
.kh-dp .pill{margin:0;padding:8px 0}
.kh-wd{font-size:clamp(34px,10vw,60px);letter-spacing:.15em;font-weight:700;margin:8px 0}
.kh-keys{max-width:560px;margin:8px auto}
.kh-nb{min-height:48px;min-width:48px}`;
    document.head.appendChild(st); }
  const alive = id => !!document.getElementById(id);
  // one keydown listener per game, removes itself when the game's root is gone
  const onKey = (id, fn) => { const h = e => { if (!alive(id)) return removeEventListener('keydown', h); if (e.ctrlKey || e.metaKey || e.altKey) return; fn(e); }; addEventListener('keydown', h); };
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const bestGet = () => +(localStorage.getItem('kids.snakebest') || 0);

  // ---------- Snake ----------
  function snake() {
    clearTimers();
    const N = 10, GOAL = 8;
    const D = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
    let sn, dir, nd, apple, score, run, over;
    const put = () => { const free = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!sn.some(p => p[0] === x && p[1] === y)) free.push([x, y]); return pick(free); };
    const draw = () => {
      if (!alive('kh-sn')) return;
      let h = ''; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = sn.findIndex(p => p[0] === x && p[1] === y), a = apple[0] === x && apple[1] === y;
        h += `<i class="${i === 0 ? 'h' : i > 0 ? 'b' : ''}">${a ? '🍎' : i === 0 ? '🐍' : ''}</i>`; }
      $('#kh-sb').innerHTML = h; $('#kh-ss').textContent = `🍎 ${score} / ${GOAL}   🏆 best ${bestGet()}`;
    };
    const reset = () => { sn = [[3, 5], [2, 5]]; dir = nd = [1, 0]; score = 0; run = false; over = false; apple = put(); draw(); };
    const turn = v => { if (v[0] + dir[0] === 0 && v[1] + dir[1] === 0) return; nd = v; run = true; };
    const tick = () => {
      if (!alive('kh-sn') || !run || over) return;
      dir = nd; const hd = [(sn[0][0] + dir[0] + N) % N, (sn[0][1] + dir[1] + N) % N], eat = hd[0] === apple[0] && hd[1] === apple[1];
      if ((eat ? sn : sn.slice(0, -1)).some(p => p[0] === hd[0] && p[1] === hd[1])) { over = true; beep([300, 200]); $('#kh-ss').textContent = 'Oops! You bumped yourself. Try again!'; return later(reset, 1800); }
      sn.unshift(hd); if (!eat) sn.pop();
      else { score++; beep([660]); if (score > bestGet()) localStorage.setItem('kids.snakebest', score);
        if (score >= GOAL) { over = true; draw(); win('You ate all the apples!'); return later(reset, 2500); } apple = put(); }
      draw();
    };
    app.innerHTML = `<div id="kh-sn"><div class="q">Eat ${GOAL} apples! Arrow keys (or W A S D) steer the snake. You can go through the walls.</div><div id="kh-ss" class="say"></div>
      <div class="kh-board kh-sn" id="kh-sb"></div>
      <div class="kh-dp"><span></span><button class="pill" data-k="ArrowUp">⬆️</button><span></span><button class="pill" data-k="ArrowLeft">⬅️</button><button class="pill" data-k="ArrowDown">⬇️</button><button class="pill" data-k="ArrowRight">➡️</button></div></div>`;
    app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => turn(D[b.dataset.k]));
    onKey('kh-sn', e => { const v = D[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (v) { e.preventDefault(); turn(v); } });
    reset(); timers.push(setInterval(tick, 260));
  }

  // ---------- Hangman ----------
  const HW = [['CAT', '🐱'], ['DOG', '🐶'], ['SUN', '☀️'], ['FISH', '🐟'], ['BIRD', '🐦'], ['TREE', '🌳'], ['MOON', '🌙'], ['STAR', '⭐'], ['FROG', '🐸'], ['CAKE', '🎂'], ['BOOK', '📖'], ['SHIP', '🚢'], ['APPLE', '🍎'], ['HORSE', '🐴'], ['TRAIN', '🚂'], ['HOUSE', '🏠'], ['PIZZA', '🍕'], ['ROBOT', '🤖'], ['TIGER', '🐯'], ['BANANA', '🍌'], ['ROCKET', '🚀'], ['FLOWER', '🌸']];
  function hangman() {
    clearTimers();
    const [word, em] = pick(HW), LIVES = [8, 6, 4][window.KLevel ? KLevel.get('Hangman') : 1]; let guessed = new Set(), wrong = 0, done = false;
    const draw = () => {
      $('#kh-hw').textContent = [...word].map(c => guessed.has(c) ? c : '_').join(' ');
      $('#kh-hl').textContent = '❤️'.repeat(LIVES - wrong) + '🖤'.repeat(wrong);
      app.querySelectorAll('[data-l]').forEach(b => { b.disabled = guessed.has(b.dataset.l); b.style.opacity = b.disabled ? .3 : 1; });
    };
    const guess = c => {
      if (done || guessed.has(c)) return; guessed.add(c);
      if (word.includes(c)) beep([700]); else { wrong++; beep([250]); }
      draw();
      if ([...word].every(x => guessed.has(x))) { done = true; win(word.toLowerCase() + '! You saved him!'); later(hangman, 2500); }
      else if (wrong >= LIVES) { done = true; $('#kh-hw').textContent = [...word].join(' '); $('#kh-hm').textContent = 'The word was ' + word + '. Try the next one!'; later(hangman, 2800); }
    };
    app.innerHTML = `<div id="kh-hg">${window.KLevel ? KLevel.html('Hangman', ['Easy: 8 lives', 'Medium: 6 lives', 'Hard: 4 lives']) : ''}<div class="q">Guess the word! Type letters on the keyboard or tap them.</div><div class="pic">${em}</div><div id="kh-hl" class="items" style="min-height:0"></div>
      <div class="kh-wd" id="kh-hw"></div><div class="say" id="kh-hm">&nbsp;</div>
      <div class="kh-keys">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c => `<button class="pill" data-l="${c}">${c}</button>`).join('')}</div></div>`;
    app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => guess(b.dataset.l));
    onKey('kh-hg', e => { if (/^[a-z]$/i.test(e.key)) guess(e.key.toUpperCase()); });
    if (window.KLevel) KLevel.wire(app, 'Hangman', hangman);
    draw();
  }

  // ---------- Tic-tac-toe ----------
  //ENGINE-START
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const winner = b => { for (const [x, y, z] of LINES) if (b[x] && b[x] === b[y] && b[y] === b[z]) return b[x]; return b.every(Boolean) ? 'draw' : null; };
  // Online play core (no screen code): host = ❌ (symbol X), friend = ⭕. Messages: host -> {k:'go',s} (s: 0 = host starts, 1 = friend starts),
  // both -> {k:'mv',c,n} (box 0-8, n = moves made after this one), friend -> {k:'again'}, after a reconnect both -> {k:'hi',n} (my move count: the one ahead repeats its last move). Everything is checked before it is used.
  const tia = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
  // A saved game (for a refresh) is {h: I am host, b, turn, over, w, n, l: last box, g: games played}; tttOk checks one before it is trusted.
  const tttSnap = (S, me) => ({ h: me === 'X', b: S.b, turn: S.turn, over: S.over, w: S.w, n: S.n, l: S.last, g: S.gameNo });
  const tttOk = s => {
    if (!s || typeof s !== 'object' || typeof s.h !== 'boolean' || !tia(s.g, 0, 1e6) || !tia(s.n, 0, 9) || (s.turn !== 'X' && s.turn !== 'O') || typeof s.over !== 'boolean') return false;
    if (s.b === null) return s.n === 0 && !s.over && s.w === null && s.l === -1;
    if (!Array.isArray(s.b) || s.b.length !== 9 || !s.b.every(x => x === null || x === 'X' || x === 'O')) return false;
    const nx = s.b.filter(x => x === 'X').length, no = s.b.filter(x => x === 'O').length, w = winner(s.b);
    return tia(s.l, -1, 8) && (s.n === 0 ? s.l === -1 : !!s.b[s.l]) && nx + no === s.n && Math.abs(nx - no) <= 1 && s.over === (w !== null) && s.w === w;
  };
  function tttCore(host, send, ui) {
    const me = host ? 'X' : 'O', opp = host ? 'O' : 'X', S = { b: null, turn: 'X', over: false, w: null, n: 0, last: -1, id: 0, gameNo: 0, dead: false };
    const start = s => { S.b = Array(9).fill(null); S.turn = s === 1 ? 'O' : 'X'; S.over = false; S.w = null; S.n = 0; S.last = -1; S.id++; ui.render(S, me); };
    const can = (c, sym) => !S.dead && !!S.b && !S.over && S.turn === sym && tia(c, 0, 8) && !S.b[c];
    const place = (c, sym) => {
      if (!can(c, sym)) return false;
      S.b[c] = sym; S.n++; S.last = c; const w = winner(S.b); if (w) { S.over = true; S.w = w; } else S.turn = sym === 'X' ? 'O' : 'X';
      ui.render(S, me); return true;
    };
    const restart = () => { const g = S.gameNo + 1; if (!send({ k: 'go', s: g % 2 })) return; S.gameNo = g; start(g % 2); }; // not while the friend is away
    return {
      S, me,
      restore(s) { Object.assign(S, { b: s.b && s.b.slice(), turn: s.turn, over: s.over, w: s.w, n: s.n, last: s.l, gameNo: s.g, id: 1 }); ui.render(S, me); },
      // after a reconnect: repeat the start of the game or my last move if the friend may have missed it (ignored if the friend has it)
      hello() { if (!S.b) return; if (host && !S.over && S.n === 0) send({ k: 'go', s: S.turn === 'O' ? 1 : 0 }); send({ k: 'hi', n: S.n }); },
      begin() { if (host) { S.gameNo = 0; start(0); send({ k: 'go', s: 0 }); } else ui.render(S, me); },
      move(c) { if (can(c, me) && send({ k: 'mv', c, n: S.n + 1 })) place(c, me); },
      again() { if (S.dead || !S.b || !S.over) return; if (host) restart(); else send({ k: 'again' }); },
      onMsg(d) {
        if (S.dead || !d || typeof d !== 'object') return;
        if (d.k === 'mv') { if (tia(d.c, 0, 8) && tia(d.n, 1, 9) && S.b && d.n === S.n + 1) place(d.c, opp); }
        else if (d.k === 'go') { if (!host && tia(d.s, 0, 1) && (!S.b || S.over)) start(d.s); }
        else if (d.k === 'again') { if (host && S.b && S.over) restart(); }
        else if (d.k === 'hi') { if (tia(d.n, 0, 9) && S.b && S.last >= 0 && S.n === d.n + 1) send({ k: 'mv', c: S.last, n: S.n }); }
      },
    };
  }
  //ENGINE-END
  const findMove = (b, m) => { for (const L of LINES) { const v = L.map(i => b[i]); if (v.filter(c => c === m).length === 2 && v.includes(null)) return L[v.indexOf(null)]; } return -1; };
  const aiMove = (b, bm = 'O') => { const hm = bm === 'O' ? 'X' : 'O'; const free = b.map((c, i) => c ? -1 : i).filter(i => i >= 0); let m = findMove(b, bm); if (m < 0) m = findMove(b, hm);
    const LV = window.KLevel ? KLevel.get('Tic-tac-toe') : 0;
    if (LV === 2 && Math.random() > 0.12) { let best = -9, bm = [];
      const mm = (bd, turn) => { const w = winner(bd); if (w === bm) return 1; if (w === hm) return -1; if (w === 'draw') return 0; let r = turn === bm ? -9 : 9;
        for (let i = 0; i < 9; i++) if (!bd[i]) { bd[i] = turn; const v = mm(bd, turn === bm ? hm : bm); bd[i] = null; r = turn === bm ? Math.max(r, v) : Math.min(r, v); } return r; };
      for (const i of free) { b[i] = bm; const v = mm(b, hm); b[i] = null; if (v > best) { best = v; bm = [i]; } else if (v === best) bm.push(i); } return pick(bm); }
    if (m < 0 || Math.random() < [0.25, 0.1, 0.05][LV]) m = Math.random() < 0.3 ? pick(free) : (b[4] ? pick([0, 2, 6, 8].filter(i => !b[i]).concat(free)) : 4); return free.includes(m) ? m : pick(free); };
  let ttt2 = false, tttCur = null;
  function tttOnline(code, saved) {
    if (!window.KNet) return;
    clearTimers(); if (!saved) KNet.leave(); // a resumed game keeps its saved state: no leave()
    const ctx = { dead: false, core: null, shown: 0 }; tttCur = ctx;
    const em = { X: '❌', O: '⭕' };
    const render = (S, me) => {
      if (tttCur !== ctx) return; KNet.saveState(tttSnap(S, me));
      const cells = app.querySelectorAll('.kh-c'), t = $('#kh-tm'), ag = $('#kh-ag'); if (!cells.length || !t) return;
      if (!S.b) { t.textContent = 'Getting ready…'; return; }
      S.b.forEach((v, i) => { cells[i].textContent = v ? em[v] : ''; });
      if (!S.over) { ag.style.display = 'none'; t.textContent = S.turn === me ? 'Your turn ' + em[me] : "Your friend's turn " + em[S.turn]; return; }
      ag.style.display = ctx.dead ? 'none' : '';
      if (ctx.shown === S.id) return; ctx.shown = S.id;
      if (S.w === 'draw') { t.textContent = "It's a draw!"; beep([300, 250]); }
      else if (S.w === me) { t.textContent = 'You win! 🎉'; win('You win!'); }
      else { t.textContent = 'Your friend won. Play again!'; beep([300, 250]); }
    };
    // the friend left or dropped: the computer plays their symbol from the same position
    const opp = () => ctx.core.me === 'X' ? 'O' : 'X';
    const botMove = () => { const S = ctx.core && ctx.core.S; if (!ctx.bot || tttCur !== ctx || !S || !S.b || S.over || S.turn !== opp()) return; ctx.core.onMsg({ k: 'mv', c: aiMove(S.b.slice(), opp()), n: S.n + 1 }); };
    const botKick = () => setTimeout(botMove, 700);
    const botReact = d => {
      if (d.k === 'mv' || d.k === 'go') botKick();
      else if (d.k === 'again') { ctx.bg = (ctx.bg || 0) + 1; setTimeout(() => { if (tttCur === ctx && ctx.bot) { ctx.core.onMsg({ k: 'go', s: ctx.bg % 2 }); botKick(); } }, 400); }
      return true;
    };
    KNet.onTakeover(() => { const S = ctx.core && ctx.core.S; if (tttCur !== ctx || !S || !S.b || S.dead) return false; ctx.bot = true; botKick(); return true; });
    const build = (host, saved) => {
      ctx.core = tttCore(host, d => ctx.bot ? botReact(d) : KNet.send(d), { render });
      const me = ctx.core.me;
      app.innerHTML = `<div id="kh-tn"><div class="q">You are ${em[me]}. Get 3 in a row! Tap a box or press keys 1 to 9.</div>
        <div class="say" id="kh-tm">&nbsp;</div>
        <div class="kh-board kh-ttt">${Array.from({ length: 9 }, (_, i) => `<button class="kh-c" data-c="${i}" aria-label="Box ${i + 1}"></button>`).join('')}</div>
        <div><button class="pill kh-nb" id="kh-ag" type="button" style="display:none">🔁 Play again</button> <button class="pill kh-nb" id="kh-lv" type="button">⬅ Leave game</button></div></div>`;
      app.querySelectorAll('.kh-c').forEach(c => c.onclick = () => ctx.core.move(+c.dataset.c));
      $('#kh-ag').onclick = () => ctx.core.again(); $('#kh-lv').onclick = () => KNet.leaveGame();
      onKey('kh-tn', e => { if (tttCur === ctx && /^[1-9]$/.test(e.key)) ctx.core.move(+e.key - 1); });
      if (saved) ctx.core.restore(saved); else ctx.core.begin();
    };
    KNet.onPeer(role => { if (ctx.dead || tttCur !== ctx) return; build(role === 'host'); });
    KNet.onMessage(d => { if (ctx.dead || tttCur !== ctx || !ctx.core) return; ctx.core.onMsg(d); });
    const hello = () => { if (!ctx.dead && tttCur === ctx && ctx.core) ctx.core.hello(); };
    KNet.onFriendBack(hello); KNet.onResume(hello);
    KNet.onLeft(why => {
      if (tttCur !== ctx) return; ctx.dead = true; if (ctx.core) ctx.core.S.dead = true;
      if (ctx.core && ctx.core.S.over) { const t = $('#kh-tm'), ag = $('#kh-ag'); if (t) t.textContent = why === 'left' ? 'Your friend left.' : 'The connection was lost.'; if (ag) ag.style.display = 'none'; return 'quiet'; }
    });
    const o = { onBack: tictactoe, alive: '#kh-tn' };
    if (saved) { build(saved.h, saved); KNet.rejoin(o); KNet.saveState(saved); } /* saved again: leave() in the menu wiped it */ else if (code != null) KNet.joinRoom(code, 'tictactoe', o); else KNet.open('tictactoe', o);
  }
  function tictactoe() {
    if (window.KNet) { KNet.leave(); tttCur = null; (window.KNetGames = window.KNetGames || {}).tictactoe = Object.assign(window.KNetGames.tictactoe || {}, { name: 'Tic-tac-toe', emoji: '❌', band: BAND, join: code => tttOnline(code), resume: () => { const s = KNet.takeState(); if (tttOk(s)) tttOnline(null, s); } }); }
    clearTimers(); const b = Array(9).fill(null); let lock = false, over = false, turn = 'X';
    const nm = m => m === 'X' ? 'Player 1' : 'Player 2';
    const draw = () => app.querySelectorAll('.kh-c').forEach((c, i) => { c.textContent = b[i] === 'X' ? '❌' : b[i] === 'O' ? '⭕' : ''; });
    const say = t => { const e = $('#kh-tm'); if (e) e.textContent = t; };
    const end = () => { const w = winner(b); if (!w) return false; over = true; draw();
      if (ttt2) { if (w === 'draw') { say("It's a draw!"); beep([300, 250]); } else win(nm(w) + ' wins!'); }
      else if (w === 'X') win('You beat the computer!'); else { say(w === 'O' ? 'The computer won. Try again!' : "It's a draw!"); beep([300, 250]); }
      later(tictactoe, 2500); return true; };
    const play = i => { if (lock || over || b[i]) return;
      if (ttt2) { b[i] = turn; draw(); if (end()) return; turn = turn === 'X' ? 'O' : 'X'; say(nm(turn) + "'s turn " + (turn === 'X' ? '❌' : '⭕')); return; }
      b[i] = 'X'; draw(); if (end()) return; lock = true;
      later(() => { b[aiMove(b)] = 'O'; lock = false; draw(); end(); }, 500); };
    app.innerHTML = `<div id="kh-tt">${window.KLevel && !ttt2 ? KLevel.html('Tic-tac-toe') : ''}<div class="q">${ttt2 ? '❌ Player 1 and ⭕ Player 2 take turns.' : 'You are ❌.'} Get 3 in a row! Tap a box or press keys 1 to 9.</div>
      <div><button class="pill${ttt2 ? '' : ' on'}" id="kh-m1">🤖 vs computer</button> <button class="pill${ttt2 ? ' on' : ''}" id="kh-m2">👥 2 players</button>${window.KNet ? ' <button class="pill kh-nb" id="kh-m3" type="button">👫 Play a friend online</button>' : ''}</div>
      <div class="say" id="kh-tm">${ttt2 ? "Player 1's turn ❌" : '&nbsp;'}</div>
      <div class="kh-board kh-ttt">${b.map((_, i) => `<button class="kh-c" data-c="${i}" aria-label="Box ${i + 1}"></button>`).join('')}</div></div>`;
    app.querySelectorAll('.kh-c').forEach(c => c.onclick = () => play(+c.dataset.c));
    $('#kh-m1').onclick = () => { ttt2 = false; tictactoe(); }; $('#kh-m2').onclick = () => { ttt2 = true; tictactoe(); };
    if (window.KNet) $('#kh-m3').onclick = () => tttOnline();
    if (window.KLevel && !ttt2) KLevel.wire(app, 'Tic-tac-toe', tictactoe);
    onKey('kh-tt', e => { if (/^[1-9]$/.test(e.key)) play(+e.key - 1); });
    if (window.KAuto && !ttt2) KAuto.make({ host: '#kh-tt', alive: () => $('#kh-tt'), step: () => {
      if (over) return 'stop'; if (lock) return false;
      const free = b.map((c, i) => c ? -1 : i).filter(i => i >= 0); if (!free.length) return 'stop';
      let m = findMove(b, 'X'); if (m < 0) m = findMove(b, 'O'); if (m < 0) m = !b[4] ? 4 : pick([0, 2, 6, 8].filter(i => !b[i]).concat(free));
      play(m); return true; } });
  }

  // ---------- Colour memory (Simon) ----------
  function simon() {
    clearTimers();
    const PADS = [['#e03131', 392], ['#2f9e44', 523], ['#1971c2', 659], ['#f08c00', 784]], GOAL = [5, 7, 10][window.KLevel ? KLevel.get('Colour memory') : 0], GAP = [650, 520, 400][window.KLevel ? KLevel.get('Colour memory') : 0];
    let seq = [], idx = 0, turn = false;
    const flash = i => { const p = $('#kh-p' + i); if (!p) return; p.classList.add('lit'); beep([PADS[i][1]]); later(() => p.classList.remove('lit'), 350); };
    const show = () => { turn = false; idx = 0; $('#kh-sm').textContent = 'Watch...'; seq.forEach((p, k) => later(() => flash(p), 700 + k * GAP));
      later(() => { turn = true; $('#kh-sm').textContent = 'Your turn! Press 1 2 3 4'; }, 700 + seq.length * GAP); };
    const next = () => { seq.push(rnd(4)); show(); };
    const press = i => { if (!turn) return; flash(i);
      if (i !== seq[idx]) { turn = false; $('#kh-sm').textContent = 'Oops! Watch again.'; beep([200]); return later(show, 1200); }
      if (++idx < seq.length) return;
      turn = false;
      if (seq.length >= GOAL) { win('You remembered them all!'); later(simon, 2500); } else { $('#kh-sm').textContent = 'Good!'; later(next, 900); } };
    app.innerHTML = `<div id="kh-si">${window.KLevel ? KLevel.html('Colour memory', ['Easy: 5 long', 'Medium: 7 long', 'Hard: 10, fast']) : ''}<div class="q">Watch the colours light up, then press them in the same order. Keys 1 2 3 4 or tap. Get ${GOAL} in a row!</div><div class="say" id="kh-sm">&nbsp;</div>
      <div>${PADS.map((p, i) => `<button class="kh-pad" id="kh-p${i}" data-p="${i}" style="background:${p[0]}">${i + 1}</button>`).join('')}</div></div>`;
    app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => press(+b.dataset.p));
    if (window.KLevel) KLevel.wire(app, 'Colour memory', simon);
    onKey('kh-si', e => { if (/^[1-4]$/.test(e.key)) press(+e.key - 1); });
    later(next, 600);
  }

  // ---------- Rhyme match ----------
  const RH = [['cat', 'hat', 'bat', 'mat', 'rat'], ['dog', 'log', 'frog', 'fog'], ['sun', 'run', 'fun', 'bun'], ['bee', 'tree', 'knee', 'three'], ['cake', 'lake', 'snake', 'bake'], ['star', 'car', 'jar', 'far'],
    ['moon', 'spoon', 'balloon', 'noon'], ['ball', 'wall', 'tall', 'call'], ['ring', 'sing', 'king', 'wing'], ['boat', 'coat', 'goat', 'float'], ['bed', 'red', 'head', 'bread'], ['fish', 'dish', 'wish']];
  function rhyme() {
    clearTimers();
    const g = pick(RH), [w, r] = shuffle(g), others = shuffle(RH.filter(x => x !== g)).slice(0, 3).map(x => pick(x));
    const opts = shuffle([r].concat(others));
    app.innerHTML = `<div id="kh-rh"><div class="q">Which word rhymes with</div><div class="huge" style="font-size:clamp(50px,14vw,100px)">${w}</div><div class="q">Pick the word that sounds the same at the end! (keys 1 to 4)</div><div class="choices" id="ch"></div></div>`;
    choices(r, opts, '', () => alive('kh-rh') && rhyme());
  }

  (window.KNetGames = window.KNetGames || {}).tictactoe = Object.assign(window.KNetGames.tictactoe || {}, { name: 'Tic-tac-toe', emoji: '❌', band: BAND, join: null });
  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🐍', 'Snake', 'Eat apples, grow long', '#2f9e44', snake],
    ['🔠', 'Hangman', 'Guess the word', '#7048e8', hangman],
    ['❌', 'Tic-tac-toe', 'Beat the computer', '#1971c2', tictactoe],
    ['🎵', 'Colour memory', 'Copy the lights', '#e03131', simon],
    ['🎤', 'Rhyme match', 'Which word rhymes?', '#c2255c', rhyme],
  ]);
})();
