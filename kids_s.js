(function () {
  const BAND = 6;
  const css = document.createElement('style');
  css.textContent = `
  .ks-wrap{max-width:560px;margin:0 auto;text-align:center}
  .ks-opts{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0}
  .ks-turn{font-weight:800;font-size:clamp(16px,4.6vw,24px);color:#fff;border-radius:18px;padding:8px 12px;margin:6px 0;box-shadow:0 4px 0 #0003;background:#495057}
  .ks-msg{font-weight:700;min-height:1.5em;font-size:clamp(15px,4vw,20px);margin:4px 8px}
  .ks-small{font-size:clamp(13px,3.4vw,16px);opacity:.8;margin:4px 8px}
  .ks-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}
  .ks-c4{display:grid;grid-template-columns:repeat(7,1fr);gap:clamp(2px,1vw,6px);background:#1c61d6;padding:clamp(4px,1.5vw,10px);border-radius:14px;width:min(96vw,480px);margin:8px auto;box-shadow:0 6px 0 #0003;box-sizing:border-box}
  .ks-col{display:flex;flex-direction:column;gap:clamp(2px,1vw,6px);border:0;background:transparent;padding:0;cursor:pointer;border-radius:8px;font:inherit;color:#fff}
  .ks-col:hover:not(:disabled),.ks-col:focus-visible{background:#ffffff33}
  .ks-col b{font-size:clamp(12px,3.2vw,16px);line-height:1.2}
  .ks-cell{aspect-ratio:1;border-radius:50%;background:#fff;box-shadow:inset 0 3px 0 #0004;position:relative}
  .ks-cell.r{background:#e03131}.ks-cell.y{background:#fcc419}
  .ks-cell.n{z-index:2;animation:ks-drop .45s cubic-bezier(.55,0,.95,.6) both}
  .ks-cell.win{outline:4px solid #fff;animation:ks-pulse .7s ease-in-out infinite}
  @keyframes ks-drop{from{transform:translateY(calc(var(--d) * -112%))}to{transform:none}}
  @keyframes ks-pulse{50%{transform:scale(.82)}}
  .ks-ub{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(3px,1.2vw,8px);width:min(98vw,520px);margin:8px auto;background:#343a40;padding:clamp(3px,1.2vw,8px);border-radius:12px;box-sizing:border-box;box-shadow:0 6px 0 #0003}
  .ks-sb{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:2px;background:#adb5bd;padding:2px;border-radius:6px}
  .ks-sb.act{background:#fcc419;box-shadow:0 0 0 3px #fff}
  .ks-sb.pend{background:#ff922b}
  .ks-uc{aspect-ratio:1;border:0;background:#f8f9fa;font:800 clamp(14px,5vw,26px) sans-serif;padding:0;cursor:pointer;border-radius:3px;min-width:0}
  .ks-uc:disabled{cursor:default}
  .ks-uc.c1{color:#e03131}.ks-uc.c2{color:#1971c2}
  .ks-uc.last{background:#d0ebff}
  .ks-sb.act .ks-uc:not(:disabled):hover{background:#fff3bf}
  .ks-ov{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:900 clamp(44px,17vw,100px) sans-serif;border-radius:6px;pointer-events:none}
  .ks-sb.w1 .ks-ov{background:#ffc9c9e6;color:#c92a2a}.ks-sb.w2 .ks-ov{background:#a5d8ffe6;color:#1864ab}.ks-sb.wd .ks-ov{background:#dee2e6e6;color:#868e96}
  .ks-chain{display:flex;flex-wrap:wrap;gap:3px;justify-content:center;align-items:center;background:#2b8a3e;border-radius:14px;padding:10px 6px;margin:8px auto;min-height:70px;max-height:230px;overflow:auto;box-shadow:inset 0 4px 0 #0003}
  .ks-dh{width:clamp(44px,12vw,58px);aspect-ratio:2/1;flex:none}
  .ks-dv{width:clamp(22px,6vw,29px);aspect-ratio:1/2;flex:none}
  .ks-hand{display:flex;flex-wrap:wrap;gap:clamp(4px,1.5vw,10px);justify-content:center;margin:8px 0}
  .ks-hb{display:flex;flex-direction:column;align-items:center;gap:2px;border:0;background:none;padding:2px;font:700 13px sans-serif;color:#555;cursor:pointer;border-radius:8px}
  .ks-hb svg{width:clamp(30px,9vw,44px);aspect-ratio:1/2;display:block}
  .ks-hb:disabled{opacity:.4;cursor:default}
  .ks-hb.pl{background:#ffec99;box-shadow:0 0 0 3px #fcc419;color:#222}
  .ks-hb.sel{background:#ffa94d}
  .ks-info{font-weight:700;font-size:clamp(14px,3.8vw,18px);display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
  `;
  document.head.appendChild(css);

  //ENGINE-START
  const rndi = n => Math.floor(Math.random() * n);
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rndi(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- Connect Four: board index r*7+c, r=0 is the top row; players 1 and 2 ----------
  const C4L = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const er = r + 3 * dr, ec = c + 3 * dc; if (er < 0 || er > 5 || ec < 0 || ec > 6) continue;
    C4L.push([0, 1, 2, 3].map(k => (r + k * dr) * 7 + c + k * dc));
  }
  const C4ORDER = [3, 2, 4, 1, 5, 0, 6];
  const c4Drop = (b, c, p) => { for (let r = 5; r >= 0; r--) if (!b[r * 7 + c]) { b[r * 7 + c] = p; return r; } return -1; };
  const c4WinAt = (b, r, c, p) => {
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      let n = 1;
      for (const s of [1, -1]) { let y = r + dr * s, x = c + dc * s; while (y >= 0 && y < 6 && x >= 0 && x < 7 && b[y * 7 + x] === p) { n++; y += dr * s; x += dc * s; } }
      if (n >= 4) return true;
    }
    return false;
  };
  const c4Win = b => { for (const L of C4L) { const v = b[L[0]]; if (v && v === b[L[1]] && v === b[L[2]] && v === b[L[3]]) return { p: v, cells: L }; } return null; };
  const c4Full = b => { for (let c = 0; c < 7; c++) if (!b[c]) return false; return true; };
  function c4Eval(b, p) {
    let s = 0;
    for (let r = 0; r < 6; r++) { const v = b[r * 7 + 3]; if (v === p) s += 3; else if (v) s -= 3; }
    for (const L of C4L) {
      let m = 0, o = 0;
      for (let i = 0; i < 4; i++) { const v = b[L[i]]; if (v === p) m++; else if (v) o++; }
      if (m && o) continue;
      if (m === 3) s += 5; else if (m === 2) s += 2; else if (o === 3) s -= 6; else if (o === 2) s -= 2;
    }
    return s;
  }
  // value for player p who is to move (negamax with alpha-beta)
  function c4Neg(b, d, a, be, p) {
    if (d === 0) return c4Eval(b, p);
    let best = -Infinity, any = false;
    for (const c of C4ORDER) {
      const r = c4Drop(b, c, p); if (r < 0) continue; any = true;
      const v = c4WinAt(b, r, c, p) ? 100000 + d : -c4Neg(b, d - 1, -be, -a, 3 - p);
      b[r * 7 + c] = 0;
      if (v > best) best = v; if (best > a) a = best; if (a >= be) break;
    }
    return any ? best : 0;
  }
  function c4AI(b, p, lvl) {
    const cols = C4ORDER.filter(c => !b[c]);
    if (lvl === 1 && Math.random() < 0.3) return cols[rndi(cols.length)];
    const depth = [0, 2, 4, 7][lvl]; let best = -Infinity, bc = [];
    for (const c of cols) {
      const r = c4Drop(b, c, p);
      const v = c4WinAt(b, r, c, p) ? 1e6 : -c4Neg(b, depth - 1, -Infinity, Infinity, 3 - p);
      b[r * 7 + c] = 0;
      if (v > best) { best = v; bc = [c]; } else if (v === best) bc.push(c);
    }
    return bc[rndi(bc.length)];
  }

  // ---------- Ultimate Tic-Tac-Toe: cell index b*9+i (board b, cell i); s[b]: 0 open, 1/2 won, 3 drawn ----------
  const U_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const uLine = a => { for (const [l, m, n] of U_LINES) if (a[l] && a[l] < 3 && a[l] === a[m] && a[l] === a[n]) return a[l]; return 0; };
  const uNew = () => ({ c: Array(81).fill(0), s: Array(9).fill(0), next: -1, turn: 1, win: 0 });
  const uClone = t => ({ c: t.c.slice(), s: t.s.slice(), next: t.next, turn: t.turn, win: t.win });
  function uMoves(t) {
    const r = []; if (t.win) return r;
    for (let b = 0; b < 9; b++) { if (t.s[b] || (t.next >= 0 && t.next !== b)) continue; for (let i = 0; i < 9; i++) if (!t.c[b * 9 + i]) r.push(b * 9 + i); }
    return r;
  }
  function uPlay(t, m) {
    const b = (m / 9) | 0, i = m % 9, p = t.turn; t.c[m] = p;
    if (!t.s[b]) { const sl = t.c.slice(b * 9, b * 9 + 9), w = uLine(sl); t.s[b] = w || (sl.every(x => x) ? 3 : 0); }
    t.next = t.s[i] ? -1 : i;
    const w = uLine(t.s); t.win = w || (t.s.every(x => x) ? 3 : 0);
    t.turn = 3 - p;
  }
  function uWinsSmall(t, m) { const b = (m / 9) | 0; if (t.s[b]) return false; const sl = t.c.slice(b * 9, b * 9 + 9); sl[m % 9] = t.turn; return !!uLine(sl); }
  function uRollout(t) {
    while (!t.win) {
      const ms = uMoves(t); let m = ms[rndi(ms.length)];
      if (Math.random() < 0.5) { const w = ms.find(x => uWinsSmall(t, x)); if (w !== undefined) m = w; }
      uPlay(t, m);
    }
    return t.win;
  }
  function uMcts(t, iters, ms) {
    const root = { st: t, par: null, m: -1, kids: [], un: shuf(uMoves(t)), n: 0, w: 0, p: 0 };
    if (root.un.length === 1) return root.un[0];
    const t0 = Date.now();
    for (let it = 0; it < iters; it++) {
      if (it % 40 === 39 && Date.now() - t0 > ms) break;
      let nd = root;
      while (!nd.un.length && nd.kids.length) {
        const lg = Math.log(nd.n + 1); let bs = -1, bk = null;
        for (const k of nd.kids) { const s = k.w / k.n + 1.4 * Math.sqrt(lg / k.n); if (s > bs) { bs = s; bk = k; } }
        nd = bk;
      }
      if (nd.un.length) {
        const m = nd.un.pop(), cs = uClone(nd.st), p = cs.turn; uPlay(cs, m);
        const kid = { st: cs, par: nd, m, kids: [], un: shuf(uMoves(cs)), n: 0, w: 0, p }; nd.kids.push(kid); nd = kid;
      }
      const res = nd.st.win || uRollout(uClone(nd.st));
      for (let x = nd; x; x = x.par) { x.n++; if (res === x.p) x.w += 1; else if (res === 3) x.w += 0.5; }
    }
    let bk = root.kids[0]; for (const k of root.kids) if (k.n > bk.n) bk = k;
    return bk.m;
  }
  function uAI(t, lvl) {
    const ms = uMoves(t);
    if (lvl === 1) { const w = ms.filter(m => uWinsSmall(t, m)); return w.length ? w[rndi(w.length)] : ms[rndi(ms.length)]; }
    return uMcts(t, lvl === 2 ? 600 : 8000, lvl === 2 ? 500 : 1100);
  }

  // ---------- Dominoes (double six): tiles [a,b] with a<=b in hands; chain tiles oriented left to right ----------
  const dPips = t => t[0] + t[1];
  const dSum = h => h.reduce((s, t) => s + dPips(t), 0);
  const dSort = h => h.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  function dNew() {
    const all = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) all.push([a, b]);
    const t = shuf(all);
    return { hands: [dSort(t.slice(0, 7)), dSort(t.slice(7, 14))], yard: t.slice(14), chain: [], turn: 0, passes: 0, over: false, winner: -1 };
  }
  function dStarter(st) {
    let best = -1, bp = 0, bi = 0;
    st.hands.forEach((h, p) => h.forEach((t, i) => { const k = (t[0] === t[1] ? 100 : 0) + dPips(t) + Math.max(t[0], t[1]) / 10; if (k > best) { best = k; bp = p; bi = i; } }));
    return { p: bp, i: bi };
  }
  const dEnds = st => st.chain.length ? [st.chain[0][0], st.chain[st.chain.length - 1][1]] : null;
  function dLegal(st, p) {
    const r = [], e = dEnds(st);
    st.hands[p].forEach((t, i) => {
      if (!e) { r.push({ i, side: 'R' }); return; }
      if (t[0] === e[0] || t[1] === e[0]) r.push({ i, side: 'L' });
      if (t[0] === e[1] || t[1] === e[1]) r.push({ i, side: 'R' });
    });
    return r;
  }
  function dPlay(st, p, i, side) {
    const t = st.hands[p].splice(i, 1)[0]; let o = t;
    if (!st.chain.length) st.chain.push(t);
    else if (side === 'L') { o = t[1] === st.chain[0][0] ? t : [t[1], t[0]]; st.chain.unshift(o); }
    else { o = t[0] === st.chain[st.chain.length - 1][1] ? t : [t[1], t[0]]; st.chain.push(o); }
    st.passes = 0;
    if (!st.hands[p].length) { st.over = true; st.winner = p; } else st.turn = 1 - p;
    return o;
  }
  function dDraw(st, p) { const t = st.yard.pop(); st.hands[p].push(t); dSort(st.hands[p]); return t; }
  function dPass(st, p) {
    st.passes++; st.turn = 1 - p;
    if (st.passes >= 2) {
      st.over = true; const a = dSum(st.hands[0]), b = dSum(st.hands[1]);
      st.winner = a < b ? 0 : b < a ? 1 : 2;
    }
  }
  function dStart(st) { const s = dStarter(st); dPlay(st, s.p, s.i, 'R'); return s.p; }
  function dAI(st, p, L, lvl) {
    if (lvl === 1) return L[rndi(L.length)];
    let best = -1e9, bm = L[0];
    for (const m of L) {
      const t = st.hands[p][m.i]; let sc = dPips(t) + (t[0] === t[1] ? 3 : 0) + Math.random();
      if (lvl === 3) {
        const e = dEnds(st), ne = e.slice();
        ne[m.side === 'L' ? 0 : 1] = m.side === 'L' ? (t[1] === e[0] ? t[0] : t[1]) : (t[0] === e[1] ? t[1] : t[0]);
        const rest = st.hands[p].filter((_, i) => i !== m.i);
        sc += 3 * rest.filter(x => x[0] === ne[0] || x[1] === ne[0]).length + 3 * rest.filter(x => x[0] === ne[1] || x[1] === ne[1]).length;
        if (ne[0] === ne[1]) sc += 2;
      }
      if (sc > best) { best = sc; bm = m; }
    }
    return bm;
  }
  // one whole turn for the player to move: draws until a tile fits, plays it, or passes
  function dStep(st, lvl) {
    const p = st.turn, r = { p, drew: 0, tile: null, out: null, side: null, passed: false };
    for (;;) {
      const L = dLegal(st, p);
      if (L.length) { const m = dAI(st, p, L, lvl); r.tile = st.hands[p][m.i]; r.side = m.side; r.out = dPlay(st, p, m.i, m.side); return r; }
      if (st.yard.length) { dDraw(st, p); r.drew++; continue; }
      dPass(st, p); r.passed = true; return r;
    }
  }
  //ENGINE-END

  // ---------- shared UI ----------
  const cfg = { mode: 'cpu', lvl: 2 };
  const S = { c4: 0, u: 0, d: 0 };
  const LV = ['', 'Easy', 'Medium', 'Hard'];
  function opts(el, redo, ai) {
    el.innerHTML = '';
    const add = (txt, on, f) => { const b = document.createElement('button'); b.className = 'pill' + (on ? ' on' : ''); b.textContent = txt; b.onclick = f; el.appendChild(b); };
    add('🤖 vs Computer', cfg.mode === 'cpu', () => { cfg.mode = 'cpu'; redo(); });
    add('👥 2 players', cfg.mode === 'two', () => { cfg.mode = 'two'; redo(); });
    if (ai && cfg.mode === 'cpu') [1, 2, 3].forEach(l => add(LV[l], cfg.lvl === l, () => { cfg.lvl = l; redo(); }));
  }
  function onKeys(alive, fn) {
    const h = e => {
      if (!alive()) return removeEventListener('keydown', h);
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      fn(e);
    };
    addEventListener('keydown', h);
  }
  const later = (alive, f, ms) => timers.push(setTimeout(() => { if (alive()) f(); }, ms));

  // ---------- 1. Connect Four ----------
  function connect4() {
    clearTimers(); const my = ++S.c4;
    const alive = () => my === S.c4 && document.getElementById('ks-c4r');
    app.innerHTML = `<div id="ks-c4r" class="ks-wrap"><h1>Connect Four 🔴🟡</h1><div class="ks-opts"></div>
      <div class="ks-turn" id="ks-c4t"></div><div class="ks-c4" id="ks-c4b"></div><div class="ks-msg" id="ks-c4m" aria-live="polite"></div>
      <div class="ks-small">Drop a disc into a column (tap it, or press 1 to 7). Get 4 in a row: across, up or diagonal!</div>
      <div class="ks-row"><button class="go" id="ks-c4n">▶ Play again</button></div></div>`;
    opts($('#ks-c4r .ks-opts'), connect4, true);
    const two = cfg.mode === 'two', nm = two ? ['', 'Player 1 🔴', 'Player 2 🟡'] : ['', 'You 🔴', 'Computer 🟡'];
    let b, turn, over, last, cells, awarded;
    const msg = m => { $('#ks-c4m').textContent = m; };
    function draw() {
      const hl = new Set(cells || []); let h = '';
      for (let c = 0; c < 7; c++) {
        h += `<button class="ks-col" aria-label="Drop in column ${c + 1}" ${over || (!two && turn === 2) ? 'disabled' : ''}><b>${c + 1}</b>`;
        for (let r = 0; r < 6; r++) {
          const v = b[r * 7 + c];
          h += `<div class="ks-cell${v ? (v === 1 ? ' r' : ' y') : ''}${r * 7 + c === last ? ' n' : ''}${hl.has(r * 7 + c) ? ' win' : ''}" style="--d:${r + 1}"></div>`;
        }
        h += '</button>';
      }
      const bd = $('#ks-c4b'); bd.innerHTML = h;
      [...bd.children].forEach((el, c) => { el.onclick = () => move(c, false); });
      const t = $('#ks-c4t'); t.style.background = over ? '#495057' : turn === 1 ? '#e03131' : '#e67700';
      if (!over) t.textContent = two || turn === 1 ? nm[turn] + ': your move' : nm[2] + ' is thinking...';
    }
    function fresh() { b = Array(42).fill(0); turn = 1; over = false; last = -1; cells = null; awarded = false; msg(''); draw(); }
    function move(c, byAI) {
      if (over || (!two && turn === 2 && !byAI)) return;
      const r = c4Drop(b, c, turn);
      if (r < 0) { msg('That column is full, pick another.'); return; }
      last = r * 7 + c; beep([turn === 1 ? 330 : 440]); msg('');
      const w = c4Win(b);
      if (w) {
        over = true; cells = w.cells; draw();
        const t = $('#ks-c4t'); t.textContent = '🏆 ' + nm[w.p] + ' wins!'; t.style.background = w.p === 1 ? '#e03131' : '#e67700';
        msg(two ? 'Four in a row! 🎉' : w.p === 1 ? '🎉 You got four in a row!' : 'The computer got four. Try again!');
        if ((two || w.p === 1) && !awarded) { awarded = true; win(two ? nm[w.p] + ' wins!' : 'You win!'); }
        return;
      }
      if (c4Full(b)) { over = true; draw(); $('#ks-c4t').textContent = '🤝 It is a draw!'; msg('The board is full. Nobody wins.'); return; }
      turn = 3 - turn; draw();
      if (!two && turn === 2) later(alive, () => move(c4AI(b, 2, cfg.lvl), true), 450);
    }
    $('#ks-c4n').onclick = () => { clearTimers(); fresh(); };
    onKeys(alive, e => { if (/^[1-7]$/.test(e.key)) move(+e.key - 1, false); });
    fresh();
  }

  // ---------- 2. Ultimate Tic-Tac-Toe ----------
  function ultimate() {
    clearTimers(); const my = ++S.u;
    const alive = () => my === S.u && document.getElementById('ks-utr');
    app.innerHTML = `<div id="ks-utr" class="ks-wrap"><h1>Ultimate Tic-Tac-Toe ✖️⭕</h1><div class="ks-opts"></div>
      <div class="ks-turn" id="ks-ut"></div><div class="ks-ub" id="ks-ub"></div><div class="ks-msg" id="ks-um" aria-live="polite"></div>
      <div class="ks-small">Win 3 small boards in a row. Where you play decides where your opponent must play next! (Keys 1-9: pick a board if you may choose, then a square. Esc cancels.)</div>
      <div class="ks-row"><button class="go" id="ks-un">▶ Play again</button></div></div>`;
    opts($('#ks-utr .ks-opts'), ultimate, true);
    const two = cfg.mode === 'two', nm = two ? ['', 'Player 1 (X)', 'Player 2 (O)'] : ['', 'You (X)', 'Computer (O)'];
    let st, pend, last, awarded;
    const humanTurn = () => !st.win && (two || st.turn === 1);
    const msg = m => { $('#ks-um').textContent = m; };
    function draw() {
      const legal = new Set(humanTurn() ? uMoves(st) : []); let h = '';
      for (let b = 0; b < 9; b++) {
        const sb = st.s[b], act = humanTurn() && sb === 0 && (st.next < 0 || st.next === b);
        h += `<div class="ks-sb${act ? ' act' : ''}${pend === b ? ' pend' : ''}${sb === 1 ? ' w1' : sb === 2 ? ' w2' : sb === 3 ? ' wd' : ''}">`;
        for (let i = 0; i < 9; i++) {
          const m = b * 9 + i, v = st.c[m];
          h += `<button class="ks-uc c${v}${m === last ? ' last' : ''}" data-m="${m}" aria-label="Board ${b + 1} square ${i + 1}${v ? (v === 1 ? ' X' : ' O') : ''}" ${legal.has(m) ? '' : 'disabled'}>${v === 1 ? 'X' : v === 2 ? 'O' : ''}</button>`;
        }
        if (sb) h += `<span class="ks-ov">${sb === 1 ? 'X' : sb === 2 ? 'O' : '='}</span>`;
        h += '</div>';
      }
      const bd = $('#ks-ub'); bd.innerHTML = h;
      bd.querySelectorAll('button').forEach(el => { el.onclick = () => play(+el.getAttribute('data-m')); });
      const t = $('#ks-ut');
      if (!st.win) {
        t.style.background = st.turn === 1 ? '#e03131' : '#1971c2';
        t.textContent = humanTurn() ? nm[st.turn] + ': ' + (st.next < 0 ? 'play in any glowing board' : 'play in board ' + (st.next + 1)) : nm[2] + ' is thinking...';
      }
    }
    function fresh() { st = uNew(); pend = -1; last = -1; awarded = false; msg(''); draw(); }
    function play(m) {
      if (!humanTurn() || !uMoves(st).includes(m)) return;
      const who = st.turn; uPlay(st, m); last = m; pend = -1; beep([who === 1 ? 330 : 440]); after();
    }
    function after() {
      draw();
      if (st.win) {
        const t = $('#ks-ut');
        if (st.win === 3) { t.style.background = '#495057'; t.textContent = '🤝 It is a draw!'; msg('No more moves. Nobody wins.'); return; }
        t.style.background = st.win === 1 ? '#e03131' : '#1971c2'; t.textContent = '🏆 ' + nm[st.win] + ' wins!';
        msg(two ? 'Three boards in a row! 🎉' : st.win === 1 ? '🎉 You won the big board!' : 'The computer wins this time. Try again!');
        if ((two || st.win === 1) && !awarded) { awarded = true; win(two ? nm[st.win] + ' wins!' : 'You win!'); }
        return;
      }
      msg(st.next < 0 ? 'That board is already decided, so play in any glowing board.' : '');
      if (!two && st.turn === 2) later(alive, () => { const m = uAI(st, cfg.lvl); uPlay(st, m); last = m; beep([440]); after(); }, 350);
    }
    $('#ks-un').onclick = () => { clearTimers(); fresh(); };
    onKeys(alive, e => {
      if (e.key === 'Escape') { if (pend >= 0) { pend = -1; draw(); } return; }
      if (!/^[1-9]$/.test(e.key) || !humanTurn()) return;
      const n = +e.key - 1;
      if (st.next >= 0) return play(st.next * 9 + n);
      if (pend < 0) { if (!st.s[n]) { pend = n; draw(); msg('Board ' + (n + 1) + ' chosen. Now press 1-9 for the square.'); } return; }
      play(pend * 9 + n);
    });
    fresh();
  }

  // ---------- 3. Dominoes ----------
  const PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const half = (v, ox, oy) => PIPS[v].map(i => `<circle cx="${ox + 10 + (i % 3) * 15}" cy="${oy + 10 + ((i / 3) | 0) * 15}" r="5.2" fill="#222"/>`).join('');
  function tileSvg(a, b, vert, cls) {
    return vert
      ? `<svg viewBox="0 0 50 100" class="${cls}" aria-hidden="true"><rect x="1" y="1" width="48" height="98" rx="8" fill="#fffdf2" stroke="#333" stroke-width="2"/><line x1="6" y1="50" x2="44" y2="50" stroke="#999" stroke-width="2"/>${half(a, 0, 0)}${half(b, 0, 50)}</svg>`
      : `<svg viewBox="0 0 100 50" class="${cls}" aria-hidden="true"><rect x="1" y="1" width="98" height="48" rx="8" fill="#fffdf2" stroke="#333" stroke-width="2"/><line x1="50" y1="6" x2="50" y2="44" stroke="#999" stroke-width="2"/>${half(a, 0, 0)}${half(b, 50, 0)}</svg>`;
  }
  const LABELS = '123456789abcefghijkmnopstu';
  function dominoes() {
    clearTimers(); const my = ++S.d;
    const alive = () => my === S.d && document.getElementById('ks-dmr');
    app.innerHTML = `<div id="ks-dmr" class="ks-wrap"><h1>Dominoes 🎴</h1><div class="ks-opts"></div>
      <div class="ks-turn" id="ks-dt"></div><div class="ks-info" id="ks-di"></div><div class="ks-chain" id="ks-dc"></div>
      <div class="ks-msg" id="ks-dm" aria-live="polite"></div><div class="ks-hand" id="ks-dh"></div><div class="ks-row" id="ks-da"></div>
      <div class="ks-small" id="ks-dk"></div>
      <div class="ks-row"><button class="go" id="ks-dn">▶ Play again</button></div></div>`;
    opts($('#ks-dmr .ks-opts'), dominoes, true);
    const two = cfg.mode === 'two', nm = two ? ['Player 1', 'Player 2'] : ['You', 'Computer'];
    let st, curtain, pend, busy, awarded;
    const lvl = cfg.lvl, tstr = t => '[' + t[0] + '|' + t[1] + ']';
    const canAct = () => !st.over && !busy && !curtain && (two || st.turn === 0);
    const msg = m => { $('#ks-dm').textContent = m; };
    function draw() {
      const p = two ? st.turn : 0, e = dEnds(st), t = $('#ks-dt');
      t.style.background = st.over ? '#495057' : st.turn === 0 ? '#2f9e44' : '#1971c2';
      t.textContent = st.over ? (st.winner === 2 ? '🤝 Blocked game: a draw!' : '🏆 ' + nm[st.winner] + ' wins!') : (two || st.turn === 0 ? nm[st.turn] + ': your move' : 'Computer is playing...');
      const q = two ? 1 - p : 1;
      $('#ks-di').innerHTML = `<span>🧱 Boneyard: ${st.yard.length}</span><span>${two ? nm[q] : '🤖 Computer'}: ${st.hands[q].length} tiles</span><span>Open ends: ${e ? e[0] + ' and ' + e[1] : '-'}</span>`;
      $('#ks-dc').innerHTML = st.chain.map(x => tileSvg(x[0], x[1], x[0] === x[1], x[0] === x[1] ? 'ks-dv' : 'ks-dh')).join('');
      const ch = $('#ks-dc'); ch.scrollTop = ch.scrollHeight;
      const hd = $('#ks-dh'), ac = $('#ks-da'); hd.innerHTML = ''; ac.innerHTML = '';
      if (two && curtain && !st.over) {
        const b = document.createElement('button'); b.className = 'go'; b.textContent = '👀 ' + nm[st.turn] + ', tap when ready';
        b.onclick = () => { curtain = false; msg(''); draw(); check(); }; ac.appendChild(b); b.focus();
        msg('Pass the device to ' + nm[st.turn] + '. Hide your tiles from the other player!');
      } else if (!(two && st.over)) {
        const L = dLegal(st, p), ok = canAct() ? new Set(L.map(x => x.i)) : new Set();
        st.hands[p].forEach((x, i) => {
          const b = document.createElement('button'); b.className = 'ks-hb' + (ok.has(i) ? ' pl' : '') + (pend && pend.i === i ? ' sel' : '');
          b.disabled = !ok.has(i); b.setAttribute('aria-label', 'Tile ' + x[0] + ' and ' + x[1]);
          b.innerHTML = tileSvg(x[0], x[1], true, '') + '<span>' + LABELS[i] + '</span>'; b.onclick = () => choose(i); hd.appendChild(b);
        });
        if (canAct()) {
          if (pend) {
            [['L', '◀ Left end (' + e[0] + ')'], ['R', 'Right end (' + e[1] + ') ▶']].forEach(([s, txt]) => {
              const b = document.createElement('button'); b.className = 'pill on'; b.textContent = txt; b.onclick = () => put(pend.i, s); ac.appendChild(b);
            });
          } else if (!L.length && st.yard.length) {
            const b = document.createElement('button'); b.className = 'go'; b.textContent = '🧱 Draw a tile (D)'; b.onclick = drawOne; ac.appendChild(b);
          }
        }
      }
      $('#ks-dk').textContent = canAct()
        ? 'Tap a glowing tile (or press the key under it) to match an open end.' + (pend ? ' Press , for the left end or . for the right end.' : '') + ' Empty your hand first to win. If nobody can move, the fewest pips win.'
        : 'Match the pips on the open ends. Empty your hand first to win!';
    }
    function fresh() {
      st = dNew(); curtain = false; pend = null; busy = false; awarded = false;
      const s = dStart(st);
      msg(nm[s] + ' started with ' + tstr(st.chain[0]) + '.'); turnStart();
    }
    function turnStart() {
      pend = null;
      if (st.over) return finish();
      if (!two && st.turn === 1) {
        busy = true; draw();
        later(alive, () => {
          const r = dStep(st, lvl); busy = false; let m = 'Computer ';
          if (r.drew) m += 'drew ' + r.drew + ' tile' + (r.drew > 1 ? 's' : '') + (r.passed ? ' and passed. ' : ' and ');
          if (r.passed && !r.drew) m += 'had no move and passed.';
          if (r.tile) m += 'played ' + tstr(r.out) + '.';
          beep([260]); msg(m); turnStart();
        }, 900);
        return;
      }
      curtain = two; draw(); if (!curtain) check();
    }
    function check() {
      if (!canAct() || dLegal(st, st.turn).length || st.yard.length) return;
      busy = true; msg('No tile fits and the boneyard is empty. ' + nm[st.turn] + ' must pass.'); draw();
      later(alive, () => { busy = false; dPass(st, st.turn); turnStart(); }, 1400);
    }
    function choose(i) {
      if (!canAct()) return;
      const sides = dLegal(st, st.turn).filter(x => x.i === i).map(x => x.side);
      if (sides.length === 1) put(i, sides[0]); else if (sides.length) { pend = { i }; draw(); }
    }
    function put(i, side) {
      if (!canAct()) return;
      const p = st.turn, t = st.hands[p][i]; dPlay(st, p, i, side); beep([400]);
      msg(nm[p] + ' played ' + tstr(t) + '.'); turnStart();
    }
    function drawOne() {
      if (!canAct() || !st.yard.length || dLegal(st, st.turn).length) return;
      const t = dDraw(st, st.turn); msg(nm[st.turn] + ' drew ' + tstr(t) + '.'); draw(); check();
    }
    function finish() {
      busy = true; draw();
      const a = dSum(st.hands[0]), b = dSum(st.hands[1]), blocked = st.hands[0].length && st.hands[1].length;
      if (st.winner === 2) msg('Blocked! Both have ' + a + ' pips. A draw.');
      else if (blocked) msg('Blocked! ' + nm[st.winner] + ' has fewer pips (' + (st.winner === 0 ? a + ' vs ' + b : b + ' vs ' + a) + ').');
      else msg(nm[st.winner] + ' used all the tiles! The other hand has ' + (st.winner === 0 ? b : a) + ' pips left.');
      if ((two || st.winner === 0) && st.winner !== 2 && !awarded) { awarded = true; win(two ? nm[st.winner] + ' wins!' : 'You win!'); }
    }
    $('#ks-dn').onclick = () => { clearTimers(); fresh(); };
    onKeys(alive, e => {
      if (!canAct()) return;
      const k = e.key.toLowerCase();
      if (pend && (k === ',' || k === 'l')) return put(pend.i, 'L');
      if (pend && (k === '.' || k === 'r')) return put(pend.i, 'R');
      if (k === 'd') return drawOne();
      const i = LABELS.indexOf(k);
      if (i >= 0 && i < st.hands[two ? st.turn : 0].length) choose(i);
    });
    fresh();
  }

  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🔴', 'Connect Four', 'Drop discs, get four in a row', '#1c7ed6', connect4],
    ['❌', 'Ultimate Tic-Tac-Toe', '9 boards, one big win', '#7048e8', ultimate],
    ['🎴', 'Dominoes', 'Match the ends, empty your hand', '#2b8a3e', dominoes],
  ]);
})();
