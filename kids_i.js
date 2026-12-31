(function () {
  const BAND = 3;
  { const st = document.createElement('style');
    st.textContent = `.ki-b{display:grid;gap:4px;background:#1c4fb5;padding:8px;border-radius:18px;max-width:420px;margin:8px auto;box-shadow:0 6px 0 #0003}
.ki-c{aspect-ratio:1;border-radius:50%;background:#fff;transition:background .2s}
.ki-cols{display:grid;gap:4px;grid-template-columns:repeat(7,1fr);max-width:420px;margin:6px auto 0;padding:0 8px}
.ki-col{font:inherit;font-size:clamp(18px,5vw,26px);border:0;border-radius:12px;background:#ffd43b;padding:6px 0;cursor:pointer;box-shadow:0 4px 0 #0003}
.ki-col:disabled{opacity:.4}
.ki-key{font:inherit;font-size:clamp(18px,5vw,26px);width:clamp(34px,9.5vw,52px);height:clamp(40px,11vw,56px);border:0;border-radius:12px;margin:3px;background:#fff;box-shadow:0 4px 0 #0003;cursor:pointer}
.ki-key.ok{background:#8ce99a}.ki-key.no{background:#ffc9c9;opacity:.6}
.ki-w{font-size:clamp(30px,9vw,54px);letter-spacing:.12em;font-weight:800;margin:8px 0;word-break:break-all}
.ki-f{display:grid;gap:2px;max-width:380px;margin:8px auto;padding:6px;background:#fff;border-radius:14px;box-shadow:0 6px 0 #0003}
.ki-f i{aspect-ratio:1;border-radius:4px;transition:background .25s}
.ki-pal{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:8px}
.ki-pal button{font:inherit;font-size:clamp(20px,6vw,30px);font-weight:700;color:#fff;border:0;border-radius:16px;width:clamp(46px,13vw,64px);height:clamp(46px,13vw,64px);box-shadow:0 5px 0 #0003;cursor:pointer}
.ki-in{font:inherit;font-size:clamp(28px,8vw,44px);text-align:center;width:min(90%,420px);border:4px solid #7048e8;border-radius:20px;padding:8px;user-select:text;-webkit-user-select:text}
.ki-svg{max-width:300px;width:80%;height:auto}`;
    document.head.appendChild(st); }
  // one keydown listener per game, removed as soon as its root element is gone
  const onKeys = (rootId, fn) => { const h = e => { if (!document.getElementById(rootId)) return window.removeEventListener('keydown', h); if (e.ctrlKey || e.metaKey || e.altKey) return; fn(e); }; window.addEventListener('keydown', h); };
  const later = (f, ms) => timers.push(setTimeout(f, ms));

  // ---------- Connect 4 ----------
  //ENGINE-START
  const R = 6, C = 7;
  const c4drop = (b, c, p) => { for (let r = R - 1; r >= 0; r--) if (!b[r * C + c]) { b[r * C + c] = p; return r; } return -1; };
  function c4win(b) {
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const p = b[r * C + c]; if (!p) continue;
      for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const cells = []; for (let k = 0; k < 4; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr >= R || cc < 0 || cc >= C || b[rr * C + cc] !== p) break; cells.push(rr * C + cc); } if (cells.length === 4) return cells; } }
    return null;
  }
  // Online play core (no screen code): host = 🔴 (1), friend = 🟡 (2). Messages: host -> {k:'go',s} (s: 0 = host starts, 1 = friend starts),
  // both -> {k:'mv',c,n} (column 0-6, n = discs on the board after this one), friend -> {k:'again'}, after a reconnect both -> {k:'hi',n} (my disc count: the one ahead repeats its last move). Everything is checked before it is used.
  const cia = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
  // A saved game (for a refresh) is {h: I am host, b, turn, over, res, n, l: last column, g: games played}; c4Ok checks one before it is trusted.
  const c4Snap = (S, me) => ({ h: me === 1, b: S.b, turn: S.turn, over: S.over, res: S.res, n: S.n, l: S.last, g: S.gameNo });
  const c4Ok = s => {
    if (!s || typeof s !== 'object' || typeof s.h !== 'boolean' || !cia(s.g, 0, 1e6) || !cia(s.n, 0, R * C) || (s.turn !== 1 && s.turn !== 2) || typeof s.over !== 'boolean') return false;
    if (s.b === null) return s.n === 0 && !s.over && s.res === 0 && s.l === -1;
    if (!Array.isArray(s.b) || s.b.length !== R * C || !s.b.every(x => x === 0 || x === 1 || x === 2)) return false;
    for (let c = 0; c < C; c++) for (let r = 0; r < R - 1; r++) if (s.b[r * C + c] && !s.b[(r + 1) * C + c]) return false; // no floating discs
    const n1 = s.b.filter(x => x === 1).length, n2 = s.b.filter(x => x === 2).length, w = c4win(s.b);
    if (!cia(s.l, -1, C - 1) || (s.n === 0) !== (s.l === -1) || n1 + n2 !== s.n || Math.abs(n1 - n2) > 1 || s.over !== (!!w || s.n >= R * C)) return false;
    return s.over ? (w ? s.res === s.b[w[0]] : s.res === 'draw') : s.res === 0;
  };
  function c4Core(host, send, ui) {
    const me = host ? 1 : 2, opp = 3 - me, S = { b: null, turn: 1, over: false, w: null, res: 0, n: 0, last: -1, id: 0, gameNo: 0, dead: false };
    const start = s => { S.b = Array(R * C).fill(0); S.turn = s === 1 ? 2 : 1; S.over = false; S.w = null; S.res = 0; S.n = 0; S.last = -1; S.id++; ui.render(S, me); };
    const can = (c, p) => !S.dead && !!S.b && !S.over && S.turn === p && cia(c, 0, C - 1) && !S.b[c];
    const place = (c, p) => {
      if (!can(c, p)) return false;
      c4drop(S.b, c, p); S.n++; S.last = c; const w = c4win(S.b);
      if (w) { S.over = true; S.w = w; S.res = p; } else if (S.n >= R * C) { S.over = true; S.res = 'draw'; } else S.turn = 3 - p;
      ui.render(S, me); return true;
    };
    const restart = () => { const g = S.gameNo + 1; if (!send({ k: 'go', s: g % 2 })) return; S.gameNo = g; start(g % 2); }; // not while the friend is away
    return {
      S, me,
      restore(s) { Object.assign(S, { b: s.b && s.b.slice(), turn: s.turn, over: s.over, res: s.res, n: s.n, last: s.l, gameNo: s.g, id: 1, w: s.b && c4win(s.b) }); ui.render(S, me); },
      // after a reconnect: repeat the start of the game or my last move if the friend may have missed it (ignored if the friend has it)
      hello() { if (!S.b) return; if (host && !S.over && S.n === 0) send({ k: 'go', s: S.turn === 2 ? 1 : 0 }); send({ k: 'hi', n: S.n }); },
      begin() { if (host) { S.gameNo = 0; start(0); send({ k: 'go', s: 0 }); } else ui.render(S, me); },
      move(c) { if (can(c, me) && send({ k: 'mv', c, n: S.n + 1 })) place(c, me); },
      again() { if (S.dead || !S.b || !S.over) return; if (host) restart(); else send({ k: 'again' }); },
      onMsg(d) {
        if (S.dead || !d || typeof d !== 'object') return;
        if (d.k === 'mv') { if (cia(d.c, 0, C - 1) && cia(d.n, 1, R * C) && S.b && d.n === S.n + 1) place(d.c, opp); }
        else if (d.k === 'go') { if (!host && cia(d.s, 0, 1) && (!S.b || S.over)) start(d.s); }
        else if (d.k === 'again') { if (host && S.b && S.over) restart(); }
        else if (d.k === 'hi') { if (cia(d.n, 0, R * C) && S.b && S.last >= 0 && S.n === d.n + 1) send({ k: 'mv', c: S.last, n: S.n }); }
      },
    };
  }
  //ENGINE-END
  function c4ai(b) {
    const ok = []; for (let c = 0; c < C; c++) if (!b[c]) ok.push(c);
    const tryWin = p => ok.find(c => { const t = b.slice(); c4drop(t, c, p); return c4win(t); });
    let m = tryWin(2); if (m === undefined) m = tryWin(1);
    if (m !== undefined) return m;
    const LV = window.KLevel ? KLevel.get('Connect 4') : 1;
    if (LV === 0 && Math.random() < 0.4) return pick(ok);
    if (LV === 2) { // looks 4 moves ahead (computer = 2)
      const sc = (t, d, p, a, bt) => { const w = c4win(t); if (w) return t[w[0]] === 2 ? 100 + d : -100 - d; if (d === 0 || !t.some(x => !x)) return 0;
        let best = p === 2 ? -999 : 999; for (let c = 0; c < C; c++) if (!t[c]) { const u = t.slice(); c4drop(u, c, p); const v = sc(u, d - 1, 3 - p, a, bt) - (p === 2 ? Math.abs(c - 3) * 0.01 : 0);
          if (p === 2) { best = Math.max(best, v); a = Math.max(a, v); } else { best = Math.min(best, v); bt = Math.min(bt, v); } if (a >= bt) break; } return best; };
      let bv = -999, bm = []; for (const c of ok) { const u = b.slice(); c4drop(u, c, 2); const v = sc(u, 3, 1, -999, 999) - Math.abs(c - 3) * 0.01; if (v > bv + 1e-9) { bv = v; bm = [c]; } else if (Math.abs(v - bv) < 1e-9) bm.push(c); }
      return pick(bm);
    }
    const humanCanWin = t => { for (let d = 0; d < C; d++) if (!t[d]) { const u = t.slice(); c4drop(u, d, 1); if (c4win(u)) return true; } return false; };
    const safe = ok.filter(c => { const t = b.slice(); c4drop(t, c, 2); return !humanCanWin(t); });
    const pool = safe.length ? safe : ok, w = c => 4 - Math.abs(c - 3);
    const best = Math.max(...pool.map(w)); return pick(pool.filter(c => w(c) >= best - (Math.random() < .3 ? 1 : 0)));
  }
  let c4two = false, c4Cur = null;
  function c4Online(code, saved) {
    if (!window.KNet) return;
    clearTimers(); if (!saved) KNet.leave(); // a resumed game keeps its saved state: no leave()
    const ctx = { dead: false, core: null, shown: 0 }; c4Cur = ctx;
    const em = { 1: '🔴', 2: '🟡' }, col = { 0: '#fff', 1: '#e03131', 2: '#fcc419' };
    const render = (S, me) => {
      if (c4Cur !== ctx) return; KNet.saveState(c4Snap(S, me));
      const cells = app.querySelectorAll('.ki-c'), t = $('#ki-s'), ag = $('#ki-ag'); if (!cells.length || !t) return;
      if (!S.b) { t.textContent = 'Getting ready…'; return; }
      S.b.forEach((p, i) => { cells[i].style.background = col[p]; cells[i].style.outline = S.w && S.w.includes(i) ? '4px solid #2b8a3e' : ''; });
      if (!S.over) { ag.style.display = 'none'; t.textContent = S.turn === me ? 'Your turn ' + em[me] : "Your friend's turn " + em[S.turn]; return; }
      ag.style.display = ctx.dead ? 'none' : '';
      if (ctx.shown === S.id) return; ctx.shown = S.id;
      if (S.res === 'draw') { t.textContent = 'A draw!'; beep([300, 250]); }
      else if (S.res === me) { t.textContent = 'You win! 🎉'; win('You win!'); }
      else { t.textContent = 'Your friend won. Play again!'; beep([300, 250]); }
      beep([me === S.turn ? 400 : 300]);
    };
    // the friend left or dropped: the computer plays their colour from the same position (c4ai plays 2, so a board for colour 1 is mirrored)
    const botMove = () => { const S = ctx.core && ctx.core.S; if (!ctx.bot || c4Cur !== ctx || !S || !S.b || S.over || S.turn !== 3 - ctx.core.me) return; const bm = 3 - ctx.core.me;
      ctx.core.onMsg({ k: 'mv', c: c4ai(bm === 2 ? S.b.slice() : S.b.map(x => x ? 3 - x : 0)), n: S.n + 1 }); };
    const botKick = () => setTimeout(botMove, 700);
    const botReact = d => {
      if (d.k === 'mv' || d.k === 'go') botKick();
      else if (d.k === 'again') { ctx.bg = (ctx.bg || 0) + 1; setTimeout(() => { if (c4Cur === ctx && ctx.bot) { ctx.core.onMsg({ k: 'go', s: ctx.bg % 2 }); botKick(); } }, 400); }
      return true;
    };
    KNet.onTakeover(() => { const S = ctx.core && ctx.core.S; if (c4Cur !== ctx || !S || !S.b || S.dead) return false; ctx.bot = true; botKick(); return true; });
    const build = (host, saved) => {
      ctx.core = c4Core(host, d => ctx.bot ? botReact(d) : KNet.send(d), { render });
      const me = ctx.core.me;
      app.innerHTML = `<div id="ki-cn"><h1>Connect 4 🔴</h1><div class="q">You are ${em[me]}. Get 4 in a row! Press 1 to 7 or tap a column.</div><div class="ki-cols">${[1, 2, 3, 4, 5, 6, 7].map(n => `<button class="ki-col" data-c="${n - 1}" style="min-height:48px">${n}</button>`).join('')}</div><div class="ki-b" style="grid-template-columns:repeat(7,1fr)">${Array.from({ length: R * C }, () => '<div class="ki-c"></div>').join('')}</div><div class="say" id="ki-s">&nbsp;</div>
        <div><button class="pill" id="ki-ag" type="button" style="display:none;min-height:48px;min-width:48px">🔁 Play again</button> <button class="pill" id="ki-lv" type="button" style="min-height:48px;min-width:48px">⬅ Leave game</button></div></div>`;
      app.querySelectorAll('.ki-col').forEach(x => x.onclick = () => ctx.core.move(+x.dataset.c));
      $('#ki-ag').onclick = () => ctx.core.again(); $('#ki-lv').onclick = () => KNet.leaveGame();
      onKeys('ki-cn', e => { if (c4Cur === ctx && /^[1-7]$/.test(e.key)) ctx.core.move(+e.key - 1); });
      if (saved) ctx.core.restore(saved); else ctx.core.begin();
    };
    KNet.onPeer(role => { if (ctx.dead || c4Cur !== ctx) return; build(role === 'host'); });
    KNet.onMessage(d => { if (ctx.dead || c4Cur !== ctx || !ctx.core) return; ctx.core.onMsg(d); });
    const hello = () => { if (!ctx.dead && c4Cur === ctx && ctx.core) ctx.core.hello(); };
    KNet.onFriendBack(hello); KNet.onResume(hello);
    KNet.onLeft(why => {
      if (c4Cur !== ctx) return; ctx.dead = true; if (ctx.core) ctx.core.S.dead = true;
      if (ctx.core && ctx.core.S.over) { const t = $('#ki-s'), ag = $('#ki-ag'); if (t) t.textContent = why === 'left' ? 'Your friend left.' : 'The connection was lost.'; if (ag) ag.style.display = 'none'; return 'quiet'; }
    });
    const o = { onBack: connect4, alive: '#ki-cn' };
    if (saved) { build(saved.h, saved); KNet.rejoin(o); KNet.saveState(saved); } /* saved again: leave() in the menu wiped it */ else if (code != null) KNet.joinRoom(code, 'connect4', o); else KNet.open('connect4', o);
  }
  function connect4() {
    if (window.KNet) { KNet.leave(); c4Cur = null; (window.KNetGames = window.KNetGames || {}).connect4 = Object.assign(window.KNetGames.connect4 || {}, { name: 'Connect 4', emoji: '🔴', band: BAND, join: code => c4Online(code), resume: () => { const s = KNet.takeState(); if (c4Ok(s)) c4Online(null, s); } }); }
    clearTimers(); const b = Array(R * C).fill(0); let busy = false, over = false, turn = 1; const two = c4two, nm = ['', two ? 'Player 1 🔴' : 'You 🔴', two ? 'Player 2 🟡' : 'Computer 🟡'];
    app.innerHTML = `<div id="ki-c4"><h1>Connect 4 🔴</h1>${window.KLevel && !two ? KLevel.html('Connect 4') : ''}<div class="items"><button class="pill ${two ? '' : 'on'}" data-m="0">🤖 vs Computer</button><button class="pill ${two ? 'on' : ''}" data-m="1">👥 2 players</button>${window.KNet ? ' <button class="pill" id="ki-m3" type="button" style="min-height:48px;min-width:48px">👫 Play a friend online</button>' : ''}</div><div class="q">Get 4 in a row! Press 1 to 7 or tap a column.</div><div class="ki-cols">${[1, 2, 3, 4, 5, 6, 7].map(n => `<button class="ki-col" data-c="${n - 1}">${n}</button>`).join('')}</div><div class="ki-b" id="ki-bd" style="grid-template-columns:repeat(7,1fr)">${b.map(() => '<div class="ki-c"></div>').join('')}</div><div class="say" id="ki-s">${two ? 'Player 1 🔴 turn' : 'Your turn 🔴'}</div></div>`;
    app.querySelectorAll('[data-m]').forEach(x => x.onclick = () => { c4two = x.dataset.m === '1'; connect4(); });
    if (window.KNet) $('#ki-m3').onclick = () => c4Online();
    if (window.KLevel && !two) KLevel.wire(app, 'Connect 4', connect4);
    const cells = app.querySelectorAll('.ki-c'), say = t => $('#ki-s').textContent = t;
    const paint = () => b.forEach((p, i) => cells[i].style.background = p === 1 ? '#e03131' : p === 2 ? '#fcc419' : '#fff');
    const finish = () => { const w = c4win(b); if (!w && b.some(x => !x)) return false; over = true; w && w.forEach(i => cells[i].style.outline = '4px solid #2b8a3e');
      if (w && (two || b[w[0]] === 1)) { const p = b[w[0]]; say(two ? nm[p] + ' wins! 🎉' : 'You win! 🎉'); win(two ? nm[p] + ' wins!' : 'You win!'); later(connect4, 2600); } else { say(w ? 'Computer wins. Try again!' : 'A draw!'); later(connect4, 2600); } return true; };
    const play = c => { if (busy || over || b[c]) return; c4drop(b, c, turn); beep([turn === 1 ? 400 : 300]); paint(); if (finish()) return;
      if (two) { turn = 3 - turn; say(nm[turn] + ' turn'); return; }
      busy = true; say('Thinking... 🟡');
      later(() => { c4drop(b, c4ai(b), 2); beep([300]); paint(); busy = false; if (!finish()) say('Your turn 🔴'); }, 600); };
    app.querySelectorAll('.ki-col').forEach(x => x.onclick = () => play(+x.dataset.c));
    onKeys('ki-c4', e => { if (/^[1-7]$/.test(e.key)) play(+e.key - 1); });
    if (window.KAuto && !two) KAuto.make({ host: '#ki-c4', alive: () => $('#ki-c4'), step: () => {
      if (over) return 'stop'; if (busy) return false;
      const ok = []; for (let c = 0; c < C; c++) if (!b[c]) ok.push(c); if (!ok.length) return 'stop';
      const wins = (c, p) => { const t = b.slice(); c4drop(t, c, p); return !!c4win(t); };
      let m = ok.find(c => wins(c, 1)); if (m === undefined) m = ok.find(c => wins(c, 2)); if (m === undefined) m = ok.slice().sort((x, y) => Math.abs(x - 3) - Math.abs(y - 3) + (Math.random() - .5))[0];
      play(m); return true; } });
  }

  // ---------- Hangman ----------
  const HW = { Animal: 'elephant giraffe penguin dolphin kangaroo butterfly crocodile hamster octopus squirrel leopard dinosaur'.split(' '), Food: 'pancake sandwich chocolate spaghetti pineapple strawberry broccoli popcorn pudding cucumber'.split(' '), Place: 'airport library mountain jungle volcano island castle desert harbour stadium'.split(' '), Thing: 'rocket bicycle umbrella telescope keyboard backpack lantern compass trumpet blanket'.split(' ') };
  function hangman() {
    clearTimers(); const cat = pick(Object.keys(HW)), word = pick(HW[cat]).toUpperCase(), got = new Set(), bad = new Set(), MB = [8, 6, 4][window.KLevel ? KLevel.get('Hangman') : 1]; let over = false;
    const parts = ['😀', '👕', '💪', '💪', '🦵', '🦵'];
    app.innerHTML = `<div id="ki-hm"><h1>Hangman 🔤</h1>${window.KLevel ? KLevel.html('Hangman', ['Easy: 8 mistakes', 'Medium: 6 mistakes', 'Hard: 4 mistakes']) : ''}<div class="q">Guess the ${cat} word. Type letters or tap them. ${MB} mistakes allowed.</div><div class="items" id="ki-hp"></div><div class="ki-w" id="ki-hw"></div><div id="ki-hk">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l => `<button class="ki-key" data-l="${l}">${l}</button>`).join('')}</div><div class="say" id="ki-hs"></div></div>`;
    const show = () => { $('#ki-hw').textContent = [...word].map(l => got.has(l) ? l : '_').join(' '); $('#ki-hp').textContent = '🪢' + parts.slice(0, Math.ceil(bad.size * 6 / MB)).join('') + ' ' + '❤️'.repeat(MB - bad.size); };
    const guess = l => { if (over || got.has(l) || bad.has(l)) return; const k = app.querySelector(`[data-l="${l}"]`);
      if (word.includes(l)) { got.add(l); k.classList.add('ok'); beep([660]); } else { bad.add(l); k.classList.add('no'); beep([200]); }
      show();
      if ([...word].every(x => got.has(x))) { over = true; win('You got it!'); later(hangman, 2600); }
      else if (bad.size >= MB) { over = true; $('#ki-hs').textContent = 'The word was ' + word; speak('The word was ' + word); later(hangman, 3500); } };
    app.querySelectorAll('.ki-key').forEach(k => k.onclick = () => guess(k.dataset.l));
    onKeys('ki-hm', e => { if (/^[a-zA-Z]$/.test(e.key)) guess(e.key.toUpperCase()); });
    show(); if (window.KLevel) KLevel.wire(app, 'Hangman', hangman);
  }

  // ---------- Flood it ----------
  const FC = ['#e03131', '#f08c00', '#2f9e44', '#1c7ed6', '#9c36b5', '#495057'], N = 9;
  const floodRegion = g => { const seen = new Set([0]), st = [0]; while (st.length) { const i = st.pop(), r = (i / N) | 0, c = i % N; for (const [a, d] of [[r > 0, -N], [r < N - 1, N], [c > 0, -1], [c < N - 1, 1]]) if (a && !seen.has(i + d) && g[i + d] === g[0]) { seen.add(i + d); st.push(i + d); } } return seen; };
  function floodMove(g, col) { const reg = floodRegion(g); reg.forEach(i => g[i] = col); }
  function floodGreedy(g0) { const g = g0.slice(); let n = 0; while (new Set(g).size > 1) { let bc = 0, bs = -1; for (let c = 0; c < FC.length; c++) { if (c === g[0]) continue; const t = g.slice(); floodMove(t, c); const s = floodRegion(t).size; if (s > bs) { bs = s; bc = c; } } floodMove(g, bc); n++; } return n; }
  function flood() {
    clearTimers(); const g = Array.from({ length: N * N }, () => rnd(6)), limit = floodGreedy(g) + [6, 3, 1][window.KLevel ? KLevel.get('Flood it') : 1]; let left = limit, over = false;
    app.innerHTML = `<div id="ki-fl"><h1>Flood it 🌊</h1>${window.KLevel ? KLevel.html('Flood it', ['Easy: many spare moves', 'Medium: some spare', 'Hard: few spare']) : ''}<div class="q">Fill the whole board with ONE colour. Pick colours (keys 1-6) to grow from the top-left corner.</div><div class="say" id="ki-fs"></div><div class="ki-f" style="grid-template-columns:repeat(${N},1fr)">${g.map(() => '<i></i>').join('')}</div><div class="ki-pal">${FC.map((c, i) => `<button style="background:${c}" data-k="${i}">${i + 1}</button>`).join('')}</div></div>`;
    const cells = app.querySelectorAll('.ki-f i'), paint = () => { g.forEach((c, i) => cells[i].style.background = FC[c]); $('#ki-fs').textContent = 'Moves left: ' + left; };
    const go = c => { if (over || c === g[0]) return; floodMove(g, c); left--; beep([300 + c * 60]); paint();
      if (new Set(g).size === 1) { over = true; win('You flooded it!'); later(flood, 2600); } else if (left <= 0) { over = true; $('#ki-fs').textContent = 'Out of moves. New board!'; later(flood, 2200); } };
    app.querySelectorAll('.ki-pal button').forEach(b => b.onclick = () => go(+b.dataset.k));
    onKeys('ki-fl', e => { if (/^[1-6]$/.test(e.key)) go(+e.key - 1); });
    paint(); if (window.KLevel) KLevel.wire(app, 'Flood it', flood);
    if (window.KAuto) KAuto.make({ host: '#ki-fl', step: () => { if (over) return 'stop'; let bc = -1, bs = -1; for (let c = 0; c < FC.length; c++) { if (c === g[0]) continue; const t = g.slice(); floodMove(t, c); const s = floodRegion(t).size; if (s > bs) { bs = s; bc = c; } } if (bc < 0) return false; go(bc); return true; } });
  }

  // ---------- Geometry ----------
  function geoQ() {
    const t = rnd(5), a = 2 + rnd(8), b = 2 + rnd(7), u = 20, W = 220, H = 160; let svg, q, ans;
    const lab = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="16" fill="#33316b">${s}</text>`;
    const rect = (w, h) => `<rect x="30" y="30" width="${w * u}" height="${h * u}" fill="#a5d8ff" stroke="#1971c2" stroke-width="3"/>` + lab(30 + w * u / 2, 22, w) + lab(20, 34 + h * u / 2, h);
    if (t === 0) { q = 'What is the AREA of this rectangle?'; ans = a * b; svg = rect(a, b); }
    else if (t === 1) { q = 'What is the PERIMETER of this rectangle?'; ans = 2 * (a + b); svg = rect(a, b); }
    else if (t === 2) { const s = 2 + rnd(7); q = 'What is the AREA of this square?'; ans = s * s; svg = rect(s, s); }
    else if (t === 3) { const bb = 2 * (1 + rnd(5)), hh = 2 + rnd(7); q = 'What is the AREA of this right triangle?'; ans = bb * hh / 2; svg = `<polygon points="30,${30 + hh * u} ${30 + bb * u},${30 + hh * u} 30,30" fill="#ffd8a8" stroke="#e8590c" stroke-width="3"/>` + lab(30 + bb * u / 2, 46 + hh * u, bb) + lab(20, 34 + hh * u / 2, hh); }
    else { const w1 = 3 + rnd(4), h1 = 2 + rnd(3), w2 = 1 + rnd(w1 - 2), h2 = 1 + rnd(3); const ar = rnd(2) === 0; q = ar ? 'What is the AREA of this L-shape?' : 'What is the PERIMETER of this L-shape?';
      ans = ar ? w1 * h1 + w2 * h2 : 2 * (w1 + h1 + h2);
      svg = `<polygon points="30,30 ${30 + w1 * u},30 ${30 + w1 * u},${30 + h1 * u} ${30 + w2 * u},${30 + h1 * u} ${30 + w2 * u},${30 + (h1 + h2) * u} 30,${30 + (h1 + h2) * u}" fill="#b2f2bb" stroke="#2f9e44" stroke-width="3"/>` + lab(30 + w1 * u / 2, 22, w1) + lab(20, 34 + (h1 + h2) * u / 2, h1 + h2) + lab(30 + w1 * u + 14, 34 + h1 * u / 2, h1) + lab(30 + w2 * u + 14, 34 + (h1 + h2 / 2) * u, h2) + lab(30 + w2 * u / 2, 46 + (h1 + h2) * u, w2) + lab(30 + (w1 + w2) * u / 2, 24 + h1 * u, w1 - w2); }
    return { q, ans, svg: `<svg class="ki-svg" viewBox="0 0 ${W + 60} ${H + 80}">${svg}</svg>` };
  }
  function geometry() {
    clearTimers(); const g = geoQ(), opts = new Set([g.ans]); while (opts.size < 4) { const x = g.ans + rnd(13) - 6; if (x > 0) opts.add(x); }
    app.innerHTML = `<h1>Shape maths 📐</h1><div class="card" style="cursor:default">${g.svg}<div class="q">${g.q}</div><div class="q" style="font-size:.7em">Numbers are side lengths. Keys 1-4 pick an answer.</div></div><div class="choices" id="ch"></div>`;
    choices(g.ans, shuffle([...opts]), '', geometry);
  }

  // ---------- Typing race ----------
  const TW = 'jungle rocket planet bridge guitar monkey pencil window thunder pirate dragon puzzle castle garden yellow magnet cookie rabbit silver winter'.split(' ');
  const TWL = ['cat dog sun hat map cup bird fish tree moon star rain milk frog duck ball cake book jump play'.split(' '), TW, 'adventure butterfly chocolate dinosaur elephant mountain umbrella treasure telescope fantastic rainbow giraffe notebook playground crocodile sandwich skeleton popcorn pineapple'.split(' ')];
  function typing() {
    clearTimers(); const LV = window.KLevel ? KLevel.get('Typing race') : 1, NW = [5, 8, 12][LV], ws = shuffle(TWL[LV]).slice(0, NW), key = 'kids.ki.type' + (LV === 1 ? '' : '.' + LV); let i = 0, t0 = 0;
    app.innerHTML = `<div id="ki-ty"><h1>Typing race ⌨️</h1>${window.KLevel ? KLevel.html('Typing race', ['Easy: 5 short words', 'Medium: 8 words', 'Hard: 12 long words']) : ''}<div class="q">Type each word. ${NW} words, as fast as you can!</div><div class="card" style="cursor:default"><div class="ki-w" id="ki-tw"></div><input class="ki-in" id="ki-ti" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="type here"></div><div class="say" id="ki-ts"></div></div>`;
    const inp = $('#ki-ti'), best = +localStorage.getItem(key) || 0, show = () => { $('#ki-tw').textContent = ws[i]; $('#ki-ts').textContent = `Word ${i + 1} of ${NW}` + (best ? ` | Best: ${best}s` : ''); };
    if (window.KLevel) KLevel.wire(app, 'Typing race', typing);
    inp.focus(); show();
    inp.oninput = () => { if (!t0) t0 = Date.now(); const v = inp.value.toLowerCase().trim(); if (v === ws[i]) { inp.value = ''; beep([500 + i * 40]); i++;
      if (i >= NW) { const s = Math.round((Date.now() - t0) / 100) / 10; inp.disabled = true; let m = `Done in ${s} seconds!`; if (!best || s < best) { localStorage.setItem(key, s); m += ' New best!'; } $('#ki-ts').textContent = m; win(m); later(typing, 3500); } else show(); }
      else if (!ws[i].startsWith(v)) { inp.style.borderColor = '#e03131'; } else inp.style.borderColor = '#7048e8'; };
  }

  (window.KNetGames = window.KNetGames || {}).connect4 = Object.assign(window.KNetGames.connect4 || {}, { name: 'Connect 4', emoji: '🔴', band: BAND, join: null });
  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🔴', 'Connect 4', 'Beat the computer', '#e03131', connect4],
    ['🔤', 'Hangman', 'Guess the secret word', '#7048e8', hangman],
    ['🌊', 'Flood it', 'One colour wins', '#1971c2', flood],
    ['📐', 'Shape maths', 'Area and perimeter', '#2f9e44', geometry],
    ['⌨️', 'Typing race', 'Type 8 words fast', '#e8590c', typing],
  ]);
})();
