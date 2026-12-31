(function () {
  const BAND = 6;
  const css = document.createElement('style');
  css.textContent = `
  .ks-wrap{max-width:560px;margin:0 auto;text-align:center}
  .ks-opts{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0}
  .ks-turn{font-weight:800;font-size:clamp(16px,4.6vw,24px);color:#fff;border-radius:18px;padding:8px 12px;margin:6px 0;box-shadow:0 4px 0 #0003;background:#495057}
  .ks-msg{font-weight:700;min-height:1.5em;font-size:clamp(15px,4vw,20px);margin:4px 8px}
  .ks-modes{display:flex;flex-direction:column;align-items:center;gap:10px;margin:10px 0}.ks-modes .go{width:100%;max-width:420px;font-size:clamp(22px,6vw,34px);padding:14px 20px;min-height:64px}
  .ks-leave{min-height:48px;min-width:48px}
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
  // ---------- Dominoes online (two devices) ----------
  // The HOST holds the real deal and is the referee. The friend only ever holds its own tiles: the other hand and the boneyard are
  // lists of nulls (just counts). Tiles travel as ids 0..27, a hand as a bit mask, the chain as a*7+b. Every event carries n (count)
  // and h (fingerprint of the public state BEFORE the event); a mismatch makes the friend ask the host for a snapshot.
  const D_TILES = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) D_TILES.push([a, b]);
  const dId = t => D_TILES.findIndex(x => x[0] === t[0] && x[1] === t[1]);
  const dMask = h => h.reduce((m, t) => m + Math.pow(2, dId(t)), 0);
  const dFromMask = m => D_TILES.filter((_, i) => Math.floor(m / Math.pow(2, i)) % 2 === 1);
  const dPop = m => dFromMask(m).length;
  function dHash(st, sumJ) {
    const e = dEnds(st) || [-1, -1]; let h = st.turn * 3 + st.passes + 1;
    [st.chain.length, e[0], e[1], st.yard.length, st.hands[0].length, st.hands[1].length, sumJ].forEach(x => { h = (h * 131 + x + 1) % 1000000007; });
    return h;
  }
  // friend's view of a fresh game: m = its hand mask, s = who started, c = the starting tile id
  function dViewNew(me, m, s, c) {
    const mine = dFromMask(m), tile = D_TILES[c];
    if (!tile || (s !== 0 && s !== 1) || mine.length !== 7 - (s === me ? 1 : 0)) return null;
    const hands = [null, null]; hands[me] = dSort(mine); hands[1 - me] = Array(7 - (s === me ? 0 : 1)).fill(null);
    return { hands, yard: Array(14).fill(null), chain: [tile.slice()], turn: 1 - s, passes: 0, over: false, winner: -1 };
  }
  function dViewSnap(me, m, cs, u, y, o) {
    const mine = dFromMask(m), chain = cs.map(v => [Math.floor(v / 7), v % 7]);
    if (chain.some(t => t[0] > 6 || t[1] > 6) || chain.length < 1) return null;
    for (let i = 1; i < chain.length; i++) if (chain[i][0] !== chain[i - 1][1]) return null;
    if (mine.length + o + chain.length + y !== 28 || u > 5) return null;
    const hands = [null, null]; hands[me] = dSort(mine); hands[1 - me] = Array(o).fill(null);
    return { hands, yard: Array(y).fill(null), chain, turn: u % 2, passes: (u - u % 2) / 2, over: false, winner: -1 };
  }
  // apply the host's events to the friend's view; false = does not fit (then the friend asks for a snapshot)
  function dvPlay(st, me, p, t, side) {
    const tile = D_TILES[t], e = dEnds(st), h = st.hands[p];
    if (!tile || st.over || st.turn !== p || !e || !h.length) return false;
    if (!(side === 'L' ? tile[0] === e[0] || tile[1] === e[0] : tile[0] === e[1] || tile[1] === e[1])) return false;
    let i;
    if (p === me) { i = h.findIndex(x => x[0] === tile[0] && x[1] === tile[1]); if (i < 0) return false; } else { i = h.length - 1; h[i] = tile.slice(); }
    dPlay(st, p, i, side); return true;
  }
  function dvDraw(st, me, p, t) {
    if (st.over || st.turn !== p || !st.yard.length) return false;
    if (p === me) { const tile = D_TILES[t]; if (!tile || dLegal(st, me).length) return false; st.yard.pop(); st.hands[me].push(tile.slice()); dSort(st.hands[me]); }
    else { st.yard.pop(); st.hands[p].push(null); }
    return true;
  }
  function dvPass(st, me, p, q) {
    if (st.over || st.turn !== p || st.yard.length) return false;
    if (p === me && dLegal(st, me).length) return false;
    if (st.passes + 1 >= 2) {
      if (typeof q !== 'number') return false;
      const s = [0, 0]; s[me] = dSum(st.hands[me]); s[1 - me] = q;
      st.passes++; st.turn = 1 - p; st.over = true; st.winner = s[0] < s[1] ? 0 : s[1] < s[0] ? 1 : 2; return true;
    }
    st.passes++; st.turn = 1 - p; return true;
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
    if (window.KAuto && !two) KAuto.make({ host: '#ks-c4r', before: '.ks-small', alive, step: () => { if (over) return 'stop'; if (turn !== 1) return false; move(c4AI(b, 1, Math.min(cfg.lvl, 2)), false); return true; } });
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
    if (window.KAuto && !two) KAuto.make({ host: '#ks-utr', before: '.ks-small', alive, step: () => { if (st.win) return 'stop'; if (st.turn !== 1) return false; play(uAI(st, Math.min(cfg.lvl, 2))); return true; } });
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
  // ---------- 3. Dominoes: first screen picks computer or friend; the game itself is dominoesPlay ----------
  function dominoes() {
    if (window.KNet) KNet.leave();
    clearTimers(); S.d++;
    app.innerHTML = `<div id="ks-dmr" class="ks-wrap"><h1>Dominoes 🎴</h1><div class="q">How do you want to play?</div>
      <div class="ks-modes"><button class="go" id="ks-dmc" type="button">🤖 Play the computer</button>${window.KNet ? '<button class="go" id="ks-dmf" type="button">👫 Play a friend online</button>' : ''}</div>
      <div class="ks-small">Playing a friend online needs no sign-up and has no chat. You share a short code.</div></div>`;
    $('#ks-dmc').onclick = () => dominoesPlay();
    if (window.KNet) $('#ks-dmf').onclick = () => dominoesOnline();
  }
  // online: host = player 0, friend = player 1. net = { me, host, seqOut, seqIn, dead, onMsg, play }
  function dominoesOnline(code) {
    if (!window.KNet) return;
    clearTimers(); S.d++;
    const net = { me: -1, host: false, seqOut: 0, seqIn: 0, dead: false, onMsg: null, started: false };
    KNet.leave();
    KNet.onPeer(role => {
      if (net.dead) return;
      net.host = role === 'host'; net.me = net.host ? 0 : 1;
      if (net.host) { net.started = true; dominoesPlay(net); }
    });
    const o = { onBack: dominoes, alive: '#ks-dmr' };
    netHandlers(net);
    if (code != null) KNet.joinRoom(code, 'dominoes', o); else KNet.open('dominoes', o);
  }
  function netHandlers(net) {
    KNet.onMessage(d => {
      if (net.dead) return;
      const m = dAccept(d, net.host); if (!m) return;
      if (!net.started) { if (!net.host && m.k === 'go') { net.started = true; dominoesPlay(net, m); } return; }
      if (net.onMsg) net.onMsg(m);
    });
    KNet.onLeft(why => {
      net.dead = true; clearTimers();
      if (net.onLeft) return net.onLeft(why);
    });
    KNet.onFriendBack(() => { if (!net.dead && net.back) net.back(); });
    KNet.onTakeover(() => !net.dead && net.take ? net.take() : false);
  }
  // after a page refresh: rebuild the online game from the saved state (own hand, counts, chain, and for the host the boneyard)
  function dominoesResume() {
    const s = KNet.takeState(), st = dRestore(s); if (!st) return;
    clearTimers(); S.d++;
    const net = { me: s.me, host: s.me === 0, seqOut: s.so, seqIn: s.si, q: s.q, dead: false, onMsg: null, started: true };
    netHandlers(net); dominoesPlay(net, null, { st, aw: s.aw });
    KNet.onResume(() => { if (!net.dead && net.back) net.back(true); });
    KNet.rejoin({ onBack: dominoes, alive: '#ks-dmr' });
    if (net.save) net.save(); // rejoin() cleared the stored copy; put it back
  }
  // checks a saved game from sessionStorage; returns a clean copy of the game state or null
  function dRestore(s) {
    try {
      if (!s || typeof s !== 'object' || !dia(s.me, 0, 1) || !dia(s.so, 0, 1e6) || !dia(s.si, 0, 1e6) || !dia(s.q, 0, 168) || !dia(s.aw, 0, 1)) return null;
      const x = s.st; if (!x || !Array.isArray(x.hands) || x.hands.length !== 2 || !Array.isArray(x.yard) || !Array.isArray(x.chain)) return null;
      if (!dia(x.turn, 0, 1) || !dia(x.passes, 0, 2) || typeof x.over !== 'boolean' || !dia(x.winner, -1, 2) || x.over !== (x.winner >= 0)) return null;
      const tl = t => Array.isArray(t) && t.length === 2 && dia(t[0], 0, 6) && dia(t[1], 0, 6), me = s.me;
      const lists = [x.hands[0], x.hands[1], x.yard, x.chain]; if (!lists.every(l => Array.isArray(l) && l.length <= 28)) return null;
      const known = [x.chain, x.hands[me]].concat(me === 0 ? [x.hands[1], x.yard] : []), hidden = me === 0 ? [] : [x.hands[1 - me], x.yard];
      if (!known.every(l => l.every(tl)) || !hidden.every(l => l.every(t => t === null))) return null;
      if (lists.reduce((n, l) => n + l.length, 0) !== 28 || x.chain.length < 1) return null;
      const seen = new Set(); for (const l of known) for (const t of l) { const k = Math.min(t[0], t[1]) * 7 + Math.max(t[0], t[1]); if (seen.has(k)) return null; seen.add(k); }
      for (let i = 1; i < x.chain.length; i++) if (x.chain[i][0] !== x.chain[i - 1][1]) return null;
      const cp = l => l.map(t => t && [t[0], t[1]]);
      return { hands: x.hands.map(cp), yard: cp(x.yard), chain: cp(x.chain), turn: x.turn, passes: x.passes, over: x.over, winner: x.winner };
    } catch (e) { return null; }
  }
  const dia = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
  // strict checks of everything the other side sends, before it is used
  function dAccept(d, host) {
    const k = d.k;
    if (host) {
      if (k === 'draw' || k === 'again' || k === 'sync') return { k };
      if (k === 'play' && dia(d.t, 0, 27) && dia(d.s, 0, 1)) return { k, t: d.t, s: d.s };
      return null;
    }
    const ev = dia(d.n, 1, 1e6) && dia(d.h, 0, 1e9 + 7) && dia(d.p, 0, 1) && (d.q === undefined || dia(d.q, 0, 168));
    if (k === 'go' && dia(d.s, 0, 1) && dia(d.c, 0, 27) && dia(d.m, 0, 268435455)) return { k, s: d.s, c: d.c, m: d.m };
    if (k === 'pl' && ev && dia(d.t, 0, 27) && dia(d.s, 0, 1)) return d;
    if (k === 'dr' && ev && (d.t === undefined || dia(d.t, 0, 27))) return d;
    if (k === 'ps' && ev) return d;
    if (k === 'snap' && dia(d.n, 0, 1e6) && dia(d.m, 0, 268435455) && dia(d.u, 0, 3047) && dia(d.y, 0, 14) && dia(d.o, 0, 28) && Array.isArray(d.c) && d.c.length <= 16 && d.c.every(x => dia(x, 0, 48)) && (d.d === undefined || (Array.isArray(d.d) && d.d.length <= 16 && d.d.every(x => dia(x, 0, 48))))) return d;
    return null;
  }
  const LABELS = '123456789abcefghijkmnopstu';
  function dominoesPlay(net, go, rs) {
    clearTimers(); const my = ++S.d;
    const alive = () => my === S.d && document.getElementById('ks-dmr');
    app.innerHTML = `<div id="ks-dmr" class="ks-wrap"><h1>Dominoes 🎴</h1><div class="ks-opts"></div>
      <div class="ks-turn" id="ks-dt"></div><div class="ks-info" id="ks-di"></div><div class="ks-chain" id="ks-dc"></div>
      <div class="ks-msg" id="ks-dm" aria-live="polite"></div><div class="ks-hand" id="ks-dh"></div><div class="ks-row" id="ks-da"></div>
      <div class="ks-small" id="ks-dk"></div>
      <div class="ks-row"><button class="go" id="ks-dn"${net ? ' style="display:none"' : ''}>▶ Play again</button></div>
      <div class="ks-row">${net ? '<button class="pill ks-leave" id="ks-dl" type="button">🚪 Leave game</button>' : '<button class="pill ks-leave" id="ks-dmode" type="button">⬅ Change how to play</button>'}</div></div>`;
    if (!net) opts($('#ks-dmr .ks-opts'), () => dominoesPlay(), true);
    const two = !net && cfg.mode === 'two', nm = net ? [net.me === 0 ? 'You' : 'Friend', net.me === 1 ? 'You' : 'Friend'] : two ? ['Player 1', 'Player 2'] : ['You', 'Computer'];
    let joiner = !!net && !net.host; // (becomes false if the computer takes over from a host who left)
    const cpu = () => !two && (!net || net.bot), botSide = () => net ? 1 - net.me : 1;
    let st, curtain, pend, busy, awarded, lastSync = 0;
    const lvl = cfg.lvl, tstr = t => '[' + t[0] + '|' + t[1] + ']';
    const canAct = () => !!st && !st.over && !busy && !curtain && !(net && (net.dead || net.sync || !KNet.connected)) && (net ? st.turn === net.me : two || st.turn === 0);
    const msg = m => { $('#ks-dm').textContent = m; };
    const owner = () => net ? net.me : two ? st.turn : 0;
    const sumJ = () => joiner ? dSum(st.hands[net.me]) : dSum(st.hands[1]);
    const sum = i => joiner ? (i === net.me ? dSum(st.hands[i]) : net.q || 0) : dSum(st.hands[i]);
    // keep the game safe across a page refresh (private hand included); draw() runs after every change
    const save = () => { if (net && st && net.me >= 0) KNet.saveState({ me: net.me, so: net.seqOut, si: net.seqIn, q: net.q || 0, aw: awarded ? 1 : 0, st }); };
    function draw() {
      save();
      const p = owner(), e = dEnds(st), t = $('#ks-dt');
      t.style.background = st.over ? '#495057' : st.turn === 0 ? '#2f9e44' : '#1971c2';
      t.textContent = st.over ? (st.winner === 2 ? '🤝 Blocked game: a draw!' : net ? (st.winner === net.me ? '🏆 You win!' : net.bot ? '🏆 The computer wins!' : '🏆 Your friend wins!') : '🏆 ' + nm[st.winner] + ' wins!')
        : net ? (st.turn === net.me ? 'Your move' : 'Waiting for your friend…')
        : (two || st.turn === 0 ? nm[st.turn] + ': your move' : 'Computer is playing...');
      const q = two || net ? 1 - p : 1;
      $('#ks-di').innerHTML = `<span>🧱 Boneyard: ${st.yard.length}</span><span>${net ? (net.bot ? '🤖 Computer' : '👫 Friend') : two ? nm[q] : '🤖 Computer'}: ${st.hands[q].length} tiles</span><span>Open ends: ${e ? e[0] + ' and ' + e[1] : '-'}</span>`;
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
      if (joiner || (net && !KNet.connected)) return;
      st = dNew(); curtain = false; pend = null; busy = false; awarded = false;
      const s = dStart(st);
      if (net) { net.seqOut = 0; KNet.send({ k: 'go', s, c: dId(st.chain[0]), m: dMask(st.hands[1]) }); }
      msg((net ? (s === net.me ? 'You' : net.bot ? 'The computer' : 'Your friend') : nm[s]) + ' started with ' + tstr(st.chain[0]) + '.'); turnStart();
    }
    function turnStart() {
      pend = null;
      if (st.over) return finish();
      if (cpu() && st.turn === botSide()) {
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
      if (net) {
        if (st.over || busy || net.dead) return;
        if (joiner) { if (st.turn === net.me && !st.yard.length && !dLegal(st, net.me).length) msg('No tile fits and the boneyard is empty. Passing…'); return; }
        if (dLegal(st, st.turn).length || st.yard.length) return;
        busy = true; msg('No tile fits and the boneyard is empty. ' + (st.turn === net.me ? 'You' : 'Your friend') + ' must pass.'); draw();
        later(alive, () => { busy = false; hostPass(); }, 1400);
        return;
      }
      if (!canAct() || dLegal(st, st.turn).length || st.yard.length) return;
      busy = true; msg('No tile fits and the boneyard is empty. ' + nm[st.turn] + ' must pass.'); draw();
      later(alive, () => { busy = false; dPass(st, st.turn); turnStart(); }, 1400);
    }
    function choose(i) {
      if (!canAct()) return;
      const sides = dLegal(st, owner()).filter(x => x.i === i).map(x => x.side);
      if (sides.length === 1) put(i, sides[0]); else if (sides.length) { pend = { i }; draw(); }
    }
    function put(i, side) {
      if (!canAct()) return;
      const p = st.turn, t = st.hands[p][i];
      if (joiner) { // ask the host; the host's event comes back and is applied for both
        busy = true; pend = null; msg('Playing…'); draw();
        if (!KNet.send({ k: 'play', t: dId(t), s: side === 'L' ? 0 : 1 })) { busy = false; msg('Could not reach your friend.'); draw(); }
        return;
      }
      const h = net ? dHash(st, sumJ()) : 0; dPlay(st, p, i, side); beep([400]);
      if (net) hostSend({ k: 'pl', p, t: dId(t), s: side === 'L' ? 0 : 1 }, h);
      msg((net ? (p === net.me ? 'You' : 'Your friend') : nm[p]) + ' played ' + tstr(t) + '.'); turnStart();
    }
    function drawOne() {
      if (!canAct() || !st.yard.length || dLegal(st, st.turn).length) return;
      if (joiner) { busy = true; msg('Drawing…'); draw(); if (!KNet.send({ k: 'draw' })) { busy = false; msg('Could not reach your friend.'); draw(); } return; }
      const h = net ? dHash(st, sumJ()) : 0, t = dDraw(st, st.turn);
      if (net) { const ev = { k: 'dr', p: st.turn }; if (st.turn === 1) ev.t = dId(t); hostSend(ev, h); }
      msg((net ? 'You' : nm[st.turn]) + ' drew ' + tstr(t) + '.'); draw(); check();
    }
    function finish() {
      busy = true; draw();
      const a = sum(0), b = sum(1), blocked = st.hands[0].length && st.hands[1].length;
      const who = net ? (st.winner === net.me ? 'You' : 'Your friend') : nm[st.winner];
      if (st.winner === 2) msg('Blocked! Both have ' + a + ' pips. A draw.');
      else if (blocked) msg('Blocked! ' + who + ' ' + (who === 'You' ? 'have' : 'has') + ' fewer pips (' + (st.winner === 0 ? a + ' vs ' + b : b + ' vs ' + a) + ').');
      else msg(who + ' used' + ' all the tiles! The other hand has ' + (st.winner === 0 ? b : a) + ' pips left.');
      if (net) { const n = $('#ks-dn'); if (n) n.style.display = ''; }
      if ((two || net || st.winner === 0) && st.winner !== 2 && !awarded) {
        awarded = true;
        if (!net || st.winner === net.me) win(two ? nm[st.winner] + ' wins!' : 'You win!');
        save();
      }
    }
    // ----- online: host side -----
    function hostSend(m, h) { m.n = ++net.seqOut; m.h = h; if (st.over) m.q = dSum(st.hands[0]); KNet.send(m); }
    function hostPass() {
      if (!st || st.over || (net && net.dead)) return;
      if (!KNet.connected) { busy = true; later(alive, hostPass, 1000); return; } // friend is away: wait, a pass must reach them
      busy = false;
      const p = st.turn, h = dHash(st, sumJ()); dPass(st, p);
      hostSend({ k: 'ps', p }, h); msg((p === net.me ? 'You' : 'Your friend') + ' passed.'); turnStart();
    }
    function sendSnap() {
      if (Date.now() - lastSync < 1500) return; lastSync = Date.now();
      const cs = st.chain.map(t => t[0] * 7 + t[1]), m = { k: 'snap', n: net.seqOut, m: dMask(st.hands[1]), c: cs.slice(0, 16), u: st.turn + 2 * st.passes + (st.over ? 6 * (1 + st.winner + 3 * dSum(st.hands[0])) : 0), y: st.yard.length, o: st.hands[0].length };
      if (cs.length > 16) m.d = cs.slice(16);
      KNet.send(m);
    }
    function onHost(m) {
      if (m.k === 'sync') return sendSnap();
      if (m.k === 'again') { if (st.over) { clearTimers(); fresh(); } return; }
      if (st.over || busy || st.turn !== 1) return; // not the friend's turn: ignore
      if (m.k === 'draw') {
        if (!st.yard.length || dLegal(st, 1).length) return sendSnap();
        const h = dHash(st, sumJ()), t = dDraw(st, 1);
        hostSend({ k: 'dr', p: 1, t: dId(t) }, h); msg('Your friend drew a tile.'); draw(); check(); return;
      }
      if (m.k === 'play') {
        const t = D_TILES[m.t], i = st.hands[1].findIndex(x => x[0] === t[0] && x[1] === t[1]), side = m.s ? 'R' : 'L';
        if (i < 0 || !dLegal(st, 1).some(x => x.i === i && x.side === side)) return sendSnap();
        const h = dHash(st, sumJ()); dPlay(st, 1, i, side); beep([400]);
        hostSend({ k: 'pl', p: 1, t: m.t, s: m.s }, h); msg('Your friend played ' + tstr(t) + '.'); turnStart();
      }
    }
    // ----- online: friend side -----
    function loadGo(m) {
      const v = dViewNew(net.me, m.m, m.s, m.c); if (!v) return;
      clearTimers(); st = v; curtain = false; pend = null; busy = net.sync = false; awarded = false; net.seqIn = 0; net.q = 0;
      msg((m.s === net.me ? 'You' : 'Your friend') + ' started with ' + tstr(st.chain[0]) + '.'); turnStart();
    }
    function restore(r) { st = r.st; curtain = false; pend = null; busy = false; awarded = !!r.aw; net.sync = joiner && !st.over; msg(''); turnStart(); }
    function syncLoop() { if (!net.sync || net.dead || !alive()) return; askSync(); later(alive, syncLoop, 2000); } // after a refresh: no moves until the host has confirmed the position
    function askSync() { if (Date.now() - lastSync < 1500) return; lastSync = Date.now(); KNet.send({ k: 'sync' }); }
    function onFriend(m) {
      if (m.k === 'go') return loadGo(m);
      if (!st) return;
      if (m.k === 'snap') {
        if (st.over) return;
        const v = dViewSnap(net.me, m.m, m.c.concat(m.d || []), m.u % 6, m.y, m.o), k = Math.floor(m.u / 6); if (!v) return askSync();
        if (k) { v.over = true; v.winner = (k - 1) % 3; net.q = Math.floor((k - 1) / 3); } // u also carries a finished game: winner and the host's pips (friend refreshed and missed the end)
        st = v; net.seqIn = m.n; net.sync = busy = false; pend = null; clearTimers(); msg(''); return turnStart();
      }
      if (st.over || m.n !== net.seqIn + 1 || m.h !== dHash(st, sumJ())) { if (!st.over) askSync(); return; }
      let ok = false, text = '';
      const who = m.p === net.me ? 'You' : 'Your friend';
      if (m.k === 'pl') { ok = dvPlay(st, net.me, m.p, m.t, m.s ? 'R' : 'L'); text = who + ' played ' + tstr(D_TILES[m.t]) + '.'; if (ok && st.over && typeof m.q !== 'number') ok = false; }
      else if (m.k === 'dr') { ok = dvDraw(st, net.me, m.p, m.t); text = who + ' drew ' + (ok && m.p === net.me ? tstr(D_TILES[m.t]) : 'a tile') + '.'; }
      else if (m.k === 'ps') { ok = dvPass(st, net.me, m.p, m.q); text = who + ' passed.'; }
      if (!ok) { return askSync(); }
      net.seqIn = m.n; if (typeof m.q === 'number') net.q = m.q; net.sync = busy = false; beep([400]); msg(text);
      if (m.k === 'dr') { draw(); check(); } else turnStart();
    }
    if (net) {
      // the friend left or dropped: the computer plays their tiles. If the host left, this (joiner) side rebuilds a full game: the tiles nobody
      // has seen are shared out again between the computer's hand and the boneyard (the real hidden hand left with the host).
      net.take = () => {
        if (!st || !alive() || net.dead) return false;
        if (joiner && !st.over) {
          const key = t => t[0] * 7 + t[1], seen = new Set(st.hands[net.me].map(key).concat(st.chain.map(key))), opp = 1 - net.me, oc = st.hands[opp].length;
          const un = shuf(D_TILES.filter(t => !seen.has(key(t))).map(t => t.slice()));
          if (un.length !== oc + st.yard.length) return false;
          st.hands[opp] = dSort(un.slice(0, oc)); st.yard = un.slice(oc);
        }
        net.bot = true; joiner = false; net.sync = false; busy = false; pend = null; clearTimers();
        if (st.over) draw(); else { msg('The computer is playing for your friend now.'); turnStart(); }
        return true;
      };
      net.save = save; net.back = fromRefresh => { if (!alive()) return; draw(); if (!joiner) { if (fromRefresh) sendSnap(); } else if (net.sync) syncLoop(); else askSync(); }; // after our refresh the friend may have missed our last move: sync them
      net.onMsg = m => { if (!alive()) return; if (joiner) onFriend(m); else onHost(m); };
      net.onLeft = why => {
        if (!st || !st.over) return undefined; // game still going: show the built-in "friend left" box
        msg(why === 'left' ? 'Your friend left.' : 'The connection was lost.'); const n = $('#ks-dn'); if (n) n.style.display = 'none'; return 'quiet';
      };
    }
    const dl = $('#ks-dl'); if (dl) dl.onclick = () => KNet.leaveGame();
    const dmode = $('#ks-dmode'); if (dmode) dmode.onclick = dominoes;
    $('#ks-dn').onclick = () => {
      if (joiner) { msg('Asked your friend to start again…'); KNet.send({ k: 'again' }); return; }
      if (net && !KNet.connected) { msg('Your friend is away. Try again in a moment.'); return; }
      clearTimers(); fresh();
    };
    onKeys(alive, e => {
      if (!canAct()) return;
      const k = e.key.toLowerCase();
      if (pend && (k === ',' || k === 'l')) return put(pend.i, 'L');
      if (pend && (k === '.' || k === 'r')) return put(pend.i, 'R');
      if (k === 'd') return drawOne();
      const i = LABELS.indexOf(k);
      if (i >= 0 && i < st.hands[owner()].length) choose(i);
    });
    if (window.KAuto && !net && !two) KAuto.make({ host: '#ks-dmr', alive, step: () => {
      if (st.over) return 'stop'; if (!canAct()) return false;
      const L = dLegal(st, 0); if (L.length) { const m = dAI(st, 0, L, Math.min(lvl, 2)); put(m.i, m.side); return true; }
      if (st.yard.length) { drawOne(); return true; } return false; } });
    if (rs) restore(rs); else if (joiner) loadGo(go); else fresh();
  }
  (window.KNetGames = window.KNetGames || {}).dominoes = Object.assign(window.KNetGames.dominoes || {}, { name: 'Dominoes', emoji: '🎴', band: BAND, join: code => dominoesOnline(code), resume: dominoesResume });

  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🔴', 'Connect Four', 'Drop discs, get four in a row', '#1c7ed6', connect4],
    ['❌', 'Ultimate Tic-Tac-Toe', '9 boards, one big win', '#7048e8', ultimate],
    ['🎴', 'Dominoes', 'Match the ends, empty your hand', '#2b8a3e', dominoes],
  ]);
})();
