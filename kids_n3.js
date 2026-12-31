/* kids_n3.js: nine original card and board games for Kangaroo Corner. Prefix n3- */
(function () {
  const reg = (b, e) => { (window.KG = window.KG || {})[b] = ((window.KG || {})[b] || []).concat([e]); };
  const q = s => app.querySelector(s), qa = s => [...app.querySelectorAll(s)];
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const every = (f, ms) => { const id = setInterval(f, ms); timers.push(id); return id; };
  const hasRoot = id => !!document.getElementById(id);
  function css() {
    if (document.getElementById('n3-style')) return;
    const s = document.createElement('style'); s.id = 'n3-style';
    s.textContent = '.n3-box{max-width:520px;margin:0 auto;text-align:center}.n3-box h1{margin:4px 0}.n3-ins{font-size:clamp(13px,3.6vw,16px);margin:4px 0 8px}'
      + '.n3-st{font-size:clamp(14px,4vw,18px);font-weight:800;min-height:24px;margin:4px 0}.n3-sm{font-size:13px;margin:4px 0;min-height:18px}'
      + '.n3-row{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:8px 0}'
      + '.n3-b{font:inherit;font-size:clamp(15px,4.2vw,19px);min-width:48px;min-height:46px;border:0;border-radius:12px;background:#fff;box-shadow:0 4px 0 #0003;cursor:pointer;touch-action:manipulation;padding:0 12px;color:#222}'
      + '.n3-b:active{transform:translateY(3px);box-shadow:0 1px 0 #0003}.n3-b.on{background:#ffd43b}.n3-b[disabled]{opacity:.45;cursor:default}'
      + '.n3-c{position:relative;display:inline-flex;flex-direction:row;flex-wrap:nowrap;align-items:flex-start;justify-content:flex-start;gap:1px;background:#fff;border:2px solid #868e96;border-radius:6px;color:#212529;font:inherit;font-weight:800;line-height:1.05;cursor:pointer;user-select:none;box-sizing:border-box;padding:1px 2px;touch-action:manipulation;overflow:hidden;width:var(--w,46px);height:var(--h,64px);font-size:var(--f,15px)}'
      + '.n3-c i{font-style:normal}.n3-c.rd{color:#e03131}.n3-c.lg{flex-direction:column;align-items:center;justify-content:center;gap:0;font-size:var(--f,19px)}'
      + '.n3-c.bk{background:repeating-linear-gradient(45deg,#4263eb 0 5px,#5c7cfa 5px 10px);border-color:#fff;cursor:default}'
      + '.n3-c.sel{outline:3px solid #fab005;z-index:2;transform:translateY(-5px)}.n3-c.hint{box-shadow:0 0 0 3px #40c057;z-index:2}.n3-c.dim{opacity:.4}.n3-c.good{border-color:#2f9e44;background:#ebfbee}'
      + '.n3-em{border:2px dashed #ffffff88;border-radius:6px;background:#0002;box-sizing:border-box;width:var(--w,46px);height:var(--h,64px);display:inline-block;cursor:pointer}'
      + '.n3-felt{background:#2f9e44;border-radius:14px;padding:6px 4px;margin:6px 0;color:#fff}.n3-felt .n3-st,.n3-felt .n3-sm{color:#fff}'
      + '.n3-box{max-width:600px}.n3-felt{background:radial-gradient(ellipse at 50% 40%,#43b85f 0,#238a3c 62%,#17622a 100%);border:7px solid #8a5a2b;border-radius:30px;box-shadow:inset 0 0 40px #0006,0 8px 0 #5b3a18,0 12px 20px #0005;padding:10px 6px}'
      + '.n3-c{background:linear-gradient(#fff,#f1f1ef);border:1px solid #8d949b;border-radius:7px;box-shadow:0 2px 5px #0004;font-family:Georgia,serif}.n3-c::after{content:attr(data-s);position:absolute;right:3px;bottom:1px;font-size:calc(var(--h,64px)*.42);line-height:1;opacity:.9}.n3-c.bk::after{content:none}.n3-c.rd{color:#d6202a}.n3-c.lg{font-size:calc(var(--f,19px)*1.1)}'
      + '.n3-em{border-color:#ffffff66;background:#0000001f;border-radius:7px}'
      + '.n3-sp{display:grid;grid-template-columns:repeat(10,1fr);gap:2px;align-items:start}.n3-col{min-height:48px;display:flex;flex-direction:column;border-radius:5px;background:#0002}'
      + '.n3-sp .n3-c{--w:100%;--h:clamp(40px,11vw,58px);--f:clamp(9px,2.7vw,14px);padding:1px;border-width:1px;border-radius:4px}'
      + '.n3-sp .n3-c.sa{margin-top:calc(var(--h) * -1 + clamp(12px,3.4vw,19px))}.n3-sp .n3-c.sd{margin-top:calc(var(--h) * -1 + clamp(5px,1.6vw,8px))}.n3-sp .n3-c:first-child{margin-top:0}'
      + '.n3-top{display:grid;grid-template-columns:repeat(8,1fr);gap:3px;margin-bottom:6px}.n3-top .n3-c,.n3-top .n3-em{--w:100%;--h:clamp(42px,11.5vw,60px);--f:clamp(11px,3.2vw,15px)}'
      + '.n3-fc{display:grid;grid-template-columns:repeat(8,1fr);gap:3px;align-items:start}.n3-fc .n3-c,.n3-fc .n3-em{--w:100%;--h:clamp(42px,11.5vw,60px);--f:clamp(10px,3vw,15px);padding:1px;border-width:1px}'
      + '.n3-fc .n3-col.cl .n3-c{margin-top:calc(var(--h) * -1 + clamp(14px,3.8vw,22px))}.n3-fc .n3-col.cl .n3-c:first-child{margin-top:0}'
      + '.n3-ps{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;align-items:start}.n3-ps .n3-c{--w:100%;--h:clamp(46px,12.5vw,64px);--f:clamp(12px,3.6vw,17px)}.n3-ps .n3-c.sa{margin-top:calc(var(--h) * -1 + clamp(14px,4vw,22px))}.n3-ps .n3-c:first-child{margin-top:0}'
      + '.n3-hand{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;padding:4px 0}.n3-hand .n3-c{--w:clamp(40px,11.5vw,54px);--h:clamp(58px,16vw,76px);--f:clamp(15px,4.4vw,20px)}'
      + '.n3-cc{font-size:clamp(12px,3.4vw,16px);color:#fff;border-color:#fff}.n3-cc.k0{background:#e03131}.n3-cc.k1{background:#1c7ed6}.n3-cc.k2{background:#2f9e44}.n3-cc.k3{background:#f59f00;color:#222}.n3-cc.k4{background:#343a40}'
      + '.n3-cc b{font-size:1.5em;display:block;width:100%;text-align:center;margin-top:6px}.n3-cc.sel{outline:3px solid #fff}'
      + '.n3-tt{display:grid;grid-template-columns:1fr 1fr 1fr;grid-template-rows:auto auto auto;gap:4px;align-items:center;justify-items:center;margin:4px 0;min-height:150px}.n3-tt .n3-c{--w:clamp(40px,11vw,52px);--h:clamp(56px,15vw,72px);cursor:default}'
      + '.n3-bd{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;max-width:min(100%,420px);margin:6px auto;user-select:none}.n3-sq{aspect-ratio:1;border-radius:5px;background:#fff;color:#222;display:flex;flex-direction:column;align-items:center;justify-content:space-between;font-size:clamp(9px,2.6vw,12px);font-weight:800;padding:1px;position:relative;cursor:pointer;min-width:0;overflow:hidden;border:2px solid #dee2e6;box-sizing:border-box}'
      + '.n3-sq .tk{font-size:clamp(11px,3.4vw,16px);line-height:1;position:absolute;bottom:0;left:0;right:0;text-align:center}.n3-sq .ic{font-size:clamp(12px,3.6vw,18px);line-height:1}.n3-sq .cb{height:7px;width:100%;border-radius:3px}.n3-sq.cur{background:#fff3bf}'
      + '.n3-pl{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;font-size:13px;margin:4px 0}.n3-pl span{background:#fff;border-radius:8px;padding:3px 8px;color:#222;font-weight:700}.n3-pl span.me{outline:3px solid #fab005}.n3-pl span.out{opacity:.45;text-decoration:line-through}'
      + '.n3-log{font-size:13px;text-align:left;max-width:420px;margin:4px auto;min-height:54px;background:#fff8;border-radius:8px;padding:4px 8px;color:#222}'
      + '.n3-wb{display:grid;grid-template-columns:repeat(11,1fr);gap:1px;max-width:min(100%,400px);margin:6px auto;user-select:none;touch-action:manipulation}.n3-wc{aspect-ratio:1;display:flex;align-items:center;justify-content:center;position:relative;border-radius:3px;background:#e9ecef;font-size:clamp(7px,2vw,9px);font-weight:800;color:#555;cursor:pointer;min-width:0}'
      + '.n3-wc.TW{background:#ff8787;color:#fff}.n3-wc.DW{background:#ffc9c9;color:#c92a2a}.n3-wc.TL{background:#74c0fc;color:#fff}.n3-wc.DL{background:#d0ebff;color:#1971c2}'
      + '.n3-wt{background:#ffe066;color:#222;font-size:clamp(13px,4vw,18px);border:1px solid #c9a227;box-sizing:border-box;border-radius:4px}.n3-wt.pend{background:#69db7c;border-color:#2f9e44}.n3-wt sub{font-size:.5em;position:absolute;right:1px;bottom:0;font-weight:700}'
      + '.n3-rack{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;max-width:340px;margin:6px auto}.n3-rack .n3-wt{aspect-ratio:1;min-height:44px;position:relative;display:flex;align-items:center;justify-content:center;font-weight:800;cursor:pointer;font-size:clamp(18px,5.5vw,24px);box-shadow:0 3px 0 #0003}.n3-rack .n3-wt.sel{outline:3px solid #4263eb;transform:translateY(-4px)}.n3-rack .n3-wt.gone{opacity:.15;box-shadow:none}.n3-rack sub{font-size:.45em}'
      + '.n3-pool{width:100%;max-width:640px;touch-action:none;border-radius:10px;display:block;margin:6px auto;background:#5b3a1d}'
      + '.n3-col.ht{outline:3px solid #40c057}.n3-wc.hint{outline:2px solid #2f9e44;background:#b2f2bb}.n3-wc.last{outline:2px solid #f76707}.n3-bd .n3-sq{aspect-ratio:1}'
      + '.n3-sh{animation:n3-sh .25s}@keyframes n3-sh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}';
    document.head.appendChild(s);
  }
  const cd = (c, cls, attr, big) => `<button type="button" class="n3-c ${(c.s === 1 || c.s === 2) ? 'rd' : ''} ${big ? 'lg' : ''} ${cls || ''}" data-s="${SU[c.s]}" ${attr || ''}><b>${RK[c.r]}</b><i>${SU[c.s]}</i></button>`;
  const cdBack = (cls, attr) => `<button type="button" class="n3-c bk ${cls || ''}" ${attr || ''} tabindex="-1"></button>`;
  window.N3T = window.N3T || {};

  //#LOGIC-START
  const SU = ['♠', '♥', '♦', '♣'], RK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const redS = s => s === 1 || s === 2;
  const mk52 = () => { const d = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push({ r, s }); return d; };
  const clone = o => JSON.parse(JSON.stringify(o));

  // ---------- Spider Solitaire
  function spNew(suits) {
    const d = []; for (let k = 0; k < 8; k++) { const s = suits === 1 ? 0 : (k % 2 ? 1 : 0); for (let r = 1; r <= 13; r++) d.push({ r, s, u: 0 }); }
    const D = shuffle(d), cols = Array.from({ length: 10 }, () => []);
    for (let i = 0; i < 54; i++) cols[i % 10].push(D.pop());
    cols.forEach(c => { c[c.length - 1].u = 1; });
    return { cols, stock: D, done: 0, suits, moves: 0 };
  }
  function spRun(col, i) {
    if (i < 0 || i >= col.length || !col[i].u) return false;
    for (let k = i; k < col.length - 1; k++) if (col[k + 1].s !== col[k].s || col[k + 1].r !== col[k].r - 1) return false;
    return true;
  }
  const spCanDrop = (st, from, i, to) => { if (from === to) return false; const c = st.cols[from][i], t = st.cols[to]; return !t.length || t[t.length - 1].r === c.r + 1; };
  function spDone(st, ci) {
    const col = st.cols[ci], n = col.length; if (n < 13) return false;
    for (let k = 0; k < 13; k++) { const c = col[n - 13 + k]; if (!c.u || c.s !== col[n - 1].s || c.r !== 13 - k) return false; }
    col.splice(n - 13, 13); st.done++; if (col.length) col[col.length - 1].u = 1; return true;
  }
  function spMove(st, from, i, to) {
    if (!spRun(st.cols[from], i) || !spCanDrop(st, from, i, to)) return false;
    const cards = st.cols[from].splice(i); st.cols[to].push(...cards);
    const f = st.cols[from]; if (f.length) f[f.length - 1].u = 1;
    spDone(st, to); st.moves++; return true;
  }
  function spDeal(st) { if (!st.stock.length) return false; for (let c = 0; c < 10; c++) { const k = st.stock.pop(); k.u = 1; st.cols[c].push(k); spDone(st, c); } st.moves++; return true; }
  function spMoves(st) {
    const o = [];
    st.cols.forEach((col, f) => col.forEach((c, i) => { if (!spRun(col, i)) return; st.cols.forEach((t, to) => { if (spCanDrop(st, f, i, to)) o.push({ from: f, i, to }); }); }));
    return o;
  }
  function spHint(st, skip) {
    let best = null, bs = -1;
    for (const m of spMoves(st)) {
      if (skip && skip(m)) continue;
      const col = st.cols[m.from], c = col[m.i], t = st.cols[m.to], top = t[t.length - 1];
      const below = m.i > 0 ? col[m.i - 1] : null;
      if (!t.length && m.i === 0) continue;
      if (below && below.u && below.s === c.s && below.r === c.r + 1) continue;
      let s = 1;
      if (top && top.s === c.s) s += 10;
      if (below && !below.u) s += 6;
      if (m.i === 0) s += 3;
      if (!t.length) s -= 2;
      s += (col.length - m.i) * 0.1;
      if (s > bs) { bs = s; best = m; }
    }
    return best;
  }

  // ---------- Free Cells
  const fcCan = (c, t) => !t || (t.r === c.r + 1 && redS(t.s) !== redS(c.s));
  const fcFoundOk = (st, c) => st.found[c.s] === c.r - 1;
  function fcDeal() {
    const d = shuffle(mk52()), cols = Array.from({ length: 8 }, () => []);
    d.forEach((c, i) => cols[i % 8].push(c));
    return { cols, cells: [null, null, null, null], found: [0, 0, 0, 0] };
  }
  function fcMax(st, toEmpty) { const free = st.cells.filter(x => !x).length, emp = st.cols.filter(c => !c.length).length - (toEmpty ? 1 : 0); return (free + 1) * Math.pow(2, Math.max(0, emp)); }
  function fcRun(col, i) { if (i < 0 || i >= col.length) return false; for (let k = i; k < col.length - 1; k++) if (!fcCan(col[k + 1], col[k])) return false; return true; }
  function fcMove(st, from, to) {
    let cards;
    if (from.t === 'h') { const c = st.cells[from.i]; if (!c) return false; cards = [c]; }
    else { const col = st.cols[from.i], idx = from.idx == null ? col.length - 1 : from.idx; if (!fcRun(col, idx)) return false; cards = col.slice(idx); }
    if (to.t === 'f') { if (cards.length !== 1 || !fcFoundOk(st, cards[0])) return false; st.found[cards[0].s]++; }
    else if (to.t === 'h') { if (cards.length !== 1 || st.cells[to.i]) return false; st.cells[to.i] = cards[0]; }
    else { const dst = st.cols[to.i]; if (from.t === 'c' && from.i === to.i) return false; if (!fcCan(cards[0], dst[dst.length - 1])) return false; if (cards.length > fcMax(st, !dst.length)) return false; dst.push(...cards); }
    if (from.t === 'h') st.cells[from.i] = null; else st.cols[from.i].splice(st.cols[from.i].length - cards.length);
    return true;
  }
  const fcSafe = (st, c) => { const o = redS(c.s) ? [0, 3] : [1, 2]; return c.r <= Math.min(st.found[o[0]], st.found[o[1]]) + 2; };
  function fcAuto(st, safeOnly) {
    let n = 0, again = true;
    while (again) {
      again = false;
      for (let i = 0; i < 8 && !again; i++) { const col = st.cols[i], c = col[col.length - 1]; if (c && fcFoundOk(st, c) && (!safeOnly || fcSafe(st, c))) { fcMove(st, { t: 'c', i }, { t: 'f' }); n++; again = true; } }
      for (let i = 0; i < 4 && !again; i++) { const c = st.cells[i]; if (c && fcFoundOk(st, c) && (!safeOnly || fcSafe(st, c))) { fcMove(st, { t: 'h', i }, { t: 'f' }); n++; again = true; } }
    }
    return n;
  }
  const fcWon = st => st.found[0] + st.found[1] + st.found[2] + st.found[3] === 52;
  const fcCode = c => c.s * 13 + c.r;
  const fcKey = st => st.cols.map(c => c.map(fcCode).join(',')).sort().join('|') + '#' + st.cells.map(x => x ? fcCode(x) : 0).sort().join(',') + '#' + st.found.join(',');
  function fcMoves1(st) { // single card moves used by the solver
    const o = [], emptyCol = st.cols.findIndex(c => !c.length), freeCell = st.cells.findIndex(c => !c);
    const srcs = []; st.cols.forEach((c, i) => { if (c.length) srcs.push({ t: 'c', i, c: c[c.length - 1], one: c.length === 1 }); }); st.cells.forEach((c, i) => { if (c) srcs.push({ t: 'h', i, c }); });
    for (const s of srcs) {
      if (fcFoundOk(st, s.c)) o.push([{ t: s.t, i: s.i }, { t: 'f' }]);
      st.cols.forEach((col, j) => { if (col.length && !(s.t === 'c' && s.i === j) && fcCan(s.c, col[col.length - 1])) o.push([{ t: s.t, i: s.i }, { t: 'c', i: j }]); });
      if (emptyCol >= 0 && !s.one) o.push([{ t: s.t, i: s.i }, { t: 'c', i: emptyCol }]);
      if (s.t === 'c' && freeCell >= 0) o.push([{ t: 'c', i: s.i }, { t: 'h', i: freeCell }]);
    }
    return o;
  }
  function fcH(st) {
    let h = (52 - (st.found[0] + st.found[1] + st.found[2] + st.found[3])) * 3 + st.cells.filter(Boolean).length;
    for (let s = 0; s < 4; s++) { const need = st.found[s] + 1; if (need > 13) continue; for (const col of st.cols) { const k = col.findIndex(c => c.s === s && c.r === need); if (k >= 0) { h += (col.length - 1 - k) * 2; break; } } }
    return h;
  }
  function fcSolve(st0, cap) { // best first search; returns { ok, nodes }
    const start = clone(st0); fcAuto(start, true);
    const seen = new Set([fcKey(start)]), open = [[fcH(start), start]]; let nodes = 0;
    while (open.length && nodes < cap) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i;
      const s = open[bi][1]; open[bi] = open[open.length - 1]; open.pop(); nodes++;
      if (fcWon(s)) return { ok: true, nodes };
      for (const m of fcMoves1(s)) { const n = clone(s); if (!fcMove(n, m[0], m[1])) continue; fcAuto(n, true); const k = fcKey(n); if (seen.has(k)) continue; seen.add(k); open.push([fcH(n), n]); }
    }
    return { ok: false, nodes };
  }

  function fcPath(st0, cap) { // like fcSolve but returns the list of moves ([from, to]) from this position, or null
    const start = clone(st0); fcAuto(start, true);
    const seen = new Set([fcKey(start)]), open = [[fcH(start), start, []]]; let nodes = 0;
    while (open.length && nodes < cap) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i;
      const [, s, path] = open[bi]; open[bi] = open[open.length - 1]; open.pop(); nodes++;
      if (fcWon(s)) return path;
      for (const m of fcMoves1(s)) { const n = clone(s); if (!fcMove(n, m[0], m[1])) continue; fcAuto(n, true); const k = fcKey(n); if (seen.has(k)) continue; seen.add(k); open.push([fcH(n), n, path.concat([m])]); }
    }
    return null;
  }
  // ---------- Pair Solitaire
  function psNew() { const d = shuffle(mk52()), cols = Array.from({ length: 7 }, () => []); for (let i = 0; i < 28; i++) cols[i % 7].push(d.pop()); return { cols, stock: d, waste: [d.pop()], streak: 0, score: 0, best: 0, won: false }; }
  const psOk = (c, w) => Math.abs(c.r - w.r) === 1;
  const psPlayable = st => { const w = st.waste[st.waste.length - 1], o = []; st.cols.forEach((c, i) => { if (c.length && psOk(c[c.length - 1], w)) o.push(i); }); return o; };
  function psPlay(st, ci) { if (!psPlayable(st).includes(ci)) return 0; st.waste.push(st.cols[ci].pop()); st.streak++; const pts = st.streak * 10; st.score += pts; st.best = Math.max(st.best, st.streak); if (st.cols.every(c => !c.length)) { st.won = true; st.score += 100 + st.stock.length * 10; } return pts; }
  function psDraw(st) { if (!st.stock.length) return false; st.waste.push(st.stock.pop()); st.streak = 0; return true; }
  const psStuck = st => !st.won && !st.stock.length && !psPlayable(st).length;

  // ---------- Colour Cards (numbers 0-9, 10 skip, 11 reverse, 12 draw two, 13 wild)
  const CC_COL = ['Red', 'Blue', 'Green', 'Yellow'], CC_EM = ['🔴', '🔵', '🟢', '🟡'];
  const ccLabel = v => v < 10 ? String(v) : ['⛔', '⇄', '+2', '🌈'][v - 10];
  function ccDeck() { const d = []; for (let c = 0; c < 4; c++) { d.push({ c, v: 0 }); for (let v = 1; v <= 12; v++) { d.push({ c, v }); d.push({ c, v }); } } for (let i = 0; i < 4; i++) d.push({ c: -1, v: 13 }); return shuffle(d); }
  const ccCan = (c, top, col) => c.v === 13 || c.c === col || c.v === top.v;
  function ccNew(n) {
    const draw = ccDeck(), hands = Array.from({ length: n }, () => []);
    for (let k = 0; k < 7; k++) for (let p = 0; p < n; p++) hands[p].push(draw.pop());
    let top = draw.pop(); while (top.v >= 10) { draw.unshift(top); top = draw.pop(); }
    return { n, hands, draw, disc: [top], col: top.c, dir: 1, cur: 0, winner: -1, nameOf: i => i === 0 ? 'You' : 'Computer ' + i };
  }
  const ccNext = (st, k) => (((st.cur + st.dir * k) % st.n) + st.n) % st.n;
  function ccTake(st, who, k) { let got = 0; for (let i = 0; i < k; i++) { if (!st.draw.length) { if (st.disc.length < 2) break; const top = st.disc.pop(); st.draw = shuffle(st.disc); st.disc = [top]; } st.hands[who].push(st.draw.pop()); got++; } return got; }
  function ccPlay(st, who, idx, col) { // plays hand[who][idx]; sets next player. returns a short log text
    const c = st.hands[who].splice(idx, 1)[0]; st.disc.push(c); st.col = c.v === 13 ? col : c.c; let log = '';
    if (!st.hands[who].length) { st.winner = who; return 'went out!'; }
    if (c.v === 10) { log = 'skipped ' + st.nameOf(ccNext(st, 1)); st.cur = ccNext(st, 2); }
    else if (c.v === 11) { if (st.n === 2) { log = 'reversed (a skip)'; st.cur = ccNext(st, 2); } else { st.dir = -st.dir; log = 'reversed the direction'; st.cur = ccNext(st, 1); } }
    else if (c.v === 12) { const t = ccNext(st, 1); ccTake(st, t, 2); log = st.nameOf(t) + ' draws two'; st.cur = ccNext(st, 2); }
    else if (c.v === 13) { log = 'chose ' + CC_COL[col]; st.cur = ccNext(st, 1); }
    else st.cur = ccNext(st, 1);
    return log;
  }
  function ccBestCol(hand) { const n = [0, 0, 0, 0]; hand.forEach(c => { if (c.c >= 0) n[c.c]++; }); const m = Math.max(...n); return m ? n.indexOf(m) : rnd(4); }
  function ccAi(st, who) { // returns { idx, col } or null
    const h = st.hands[who], top = st.disc[st.disc.length - 1], ok = [];
    h.forEach((c, i) => { if (ccCan(c, top, st.col)) ok.push(i); });
    if (!ok.length) return null;
    const nextLow = st.hands[ccNext(st, 1)].length <= 2, cnt = [0, 0, 0, 0]; h.forEach(c => { if (c.c >= 0) cnt[c.c]++; });
    let best = ok[0], bs = -1e9;
    for (const i of ok) { const c = h[i]; let s = c.v === 13 ? -5 : cnt[c.c] + (c.v < 10 ? c.v * 0.1 : 0); if (c.v >= 10 && c.v < 13) s += nextLow ? 12 : 2; if (c.v === 13 && h.length <= 2) s += 20; if (s > bs) { bs = s; best = i; } }
    const c = h[best]; return { idx: best, col: c.v === 13 ? ccBestCol(h.filter((_, k) => k !== best)) : c.c };
  }

  // ---------- Trick Takers
  const ttV = c => c.r === 1 ? 14 : c.r;
  const ttSort = (a, b) => a.s - b.s || ttV(b) - ttV(a);
  function ttDeal() { const d = shuffle(mk52()), h = [[], [], [], []]; d.forEach((c, i) => h[i % 4].push(c)); h.forEach(x => x.sort(ttSort)); return h; }
  const ttLegal = (hand, lead) => { const all = hand.map((_, i) => i); if (lead == null) return all; const f = all.filter(i => hand[i].s === lead); return f.length ? f : all; };
  function ttWinner(trick) { let best = trick[0]; for (const t of trick) if (t.c.s === trick[0].c.s && ttV(t.c) > ttV(best.c)) best = t; return best.p; }
  function ttAi(hand, trick) {
    const lead = trick.length ? trick[0].c.s : null, L = ttLegal(hand, lead);
    if (lead == null) {
      const hi = L.filter(i => ttV(hand[i]) >= 13); if (hi.length && Math.random() < .8) return hi.sort((a, b) => ttV(hand[b]) - ttV(hand[a]))[0];
      const cnt = [0, 0, 0, 0]; hand.forEach(c => cnt[c.s]++); let bs = 0; for (let k = 1; k < 4; k++) if (cnt[k] > cnt[bs]) bs = k;
      const m = L.filter(i => hand[i].s === bs); const pool = m.length ? m : L; return pool.sort((a, b) => ttV(hand[a]) - ttV(hand[b]))[0];
    }
    const cur = Math.max(...trick.filter(t => t.c.s === lead).map(t => ttV(t.c)));
    const follow = L.filter(i => hand[i].s === lead);
    if (follow.length) { const win = follow.filter(i => ttV(hand[i]) > cur).sort((a, b) => ttV(hand[a]) - ttV(hand[b])); if (win.length) return win[0]; return follow.sort((a, b) => ttV(hand[a]) - ttV(hand[b]))[0]; }
    return L.sort((a, b) => ttV(hand[a]) - ttV(hand[b]))[0];
  }

  // ---------- Rummy Run
  function rmMelds(h) {
    const M = [], byR = {}; h.forEach((c, i) => (byR[c.r] = byR[c.r] || []).push(i));
    for (const r in byR) { const a = byR[r]; if (a.length >= 3) for (let m = 1; m < (1 << a.length); m++) { const sel = a.filter((_, k) => m >> k & 1); if (sel.length >= 3) M.push(sel); } }
    for (let s = 0; s < 4; s++) {
      const pos = {}; h.forEach((c, i) => { if (c.s === s) { pos[c.r] = i; if (c.r === 1) pos[14] = i; } });
      for (let a = 1; a <= 14; a++) { if (pos[a] == null) continue; const run = [pos[a]]; for (let b = a + 1; b <= 14 && pos[b] != null; b++) { if (run.includes(pos[b])) break; run.push(pos[b]); if (run.length >= 3) M.push(run.slice()); } }
    }
    return M.map(x => ({ idx: x, m: x.reduce((a, i) => a | (1 << i), 0) }));
  }
  function rmBest(h) {
    const n = h.length, melds = rmMelds(h), memo = new Map(), by = Array.from({ length: n }, () => []);
    melds.forEach(m => m.idx.forEach(i => by[i].push(m)));
    const f = av => {
      if (!av) return 0; if (memo.has(av)) return memo.get(av)[0];
      let i = 0; while (!(av >> i & 1)) i++;
      let best = f(av & ~(1 << i)), pk = null;
      for (const m of by[i]) if ((m.m & av) === m.m) { const v = m.idx.length + f(av & ~m.m); if (v > best) { best = v; pk = m; } }
      memo.set(av, [best, pk]); return best;
    };
    const full = (1 << n) - 1, cov = f(full), groups = []; let av = full;
    while (av) { f(av); let i = 0; while (!(av >> i & 1)) i++; const e = memo.get(av); if (e[1]) { groups.push(e[1].idx); av &= ~e[1].m; } else av &= ~(1 << i); }
    return { covered: cov, groups };
  }
  const rmVal = c => Math.min(c.r, 10);
  function rmScore(h) {
    const b = rmBest(h), inG = new Set(b.groups.flat()), d = []; let dead = 0, pot = 0;
    h.forEach((c, i) => { if (!inG.has(i)) { dead += rmVal(c); d.push(c); } });
    for (let i = 0; i < d.length; i++) for (let j = i + 1; j < d.length; j++) if (d[i].r === d[j].r || (d[i].s === d[j].s && Math.abs(d[i].r - d[j].r) <= 2)) pot++;
    return { covered: b.covered, dead, sc: b.covered * 100 + pot * 12 - dead, groups: b.groups };
  }
  function rmDiscard(h, banned) { // best card to throw from an 11 card hand
    let best = null;
    h.forEach((c, i) => { if (i === banned) return; const rest = h.filter((_, k) => k !== i), s = rmScore(rest); if (!best || s.sc > best.sc) best = { i, sc: s.sc, full: s.covered === rest.length, dead: s.dead }; });
    return best;
  }
  const rmDead = h => rmScore(h).dead;

  // ---------- Pool Table
  const PW = 600, PH = 300, PR = 9;
  const PPK = [[0, 0, 20], [300, 0, 16], [600, 0, 20], [0, 300, 20], [300, 300, 16], [600, 300, 20]];
  const PCOL = ['#fff', '#f59f00', '#1c7ed6', '#e03131', '#7048e8', '#f76707', '#2f9e44', '#862e9c'];
  function poolNew() {
    const b = [{ x: 150, y: 150, vx: 0, vy: 0, n: 0, in: 1 }], rr = PR * 2 + 0.6;
    b.push({ x: 400, y: 150, vx: 0, vy: 0, n: 1, in: 1 });
    for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k; b.push({ x: 400 + Math.cos(a) * rr, y: 150 + Math.sin(a) * rr, vx: 0, vy: 0, n: k + 2, in: 1 }); }
    return b;
  }
  function poolStep(balls) { // one frame; returns the balls potted this frame
    const potted = [], S = 4, dt = 1 / S;
    for (let s = 0; s < S; s++) {
      for (const b of balls) {
        if (!b.in) continue; b.x += b.vx * dt; b.y += b.vy * dt;
        for (const p of PPK) if (Math.hypot(b.x - p[0], b.y - p[1]) < p[2]) { b.in = 0; b.vx = b.vy = 0; potted.push(b); break; }
        if (!b.in) continue;
        if (b.x < PR) { b.x = PR; b.vx = Math.abs(b.vx) * 0.86; } else if (b.x > PW - PR) { b.x = PW - PR; b.vx = -Math.abs(b.vx) * 0.86; }
        if (b.y < PR) { b.y = PR; b.vy = Math.abs(b.vy) * 0.86; } else if (b.y > PH - PR) { b.y = PH - PR; b.vy = -Math.abs(b.vy) * 0.86; }
      }
      for (let i = 0; i < balls.length; i++) { const a = balls[i]; if (!a.in) continue;
        for (let j = i + 1; j < balls.length; j++) { const c = balls[j]; if (!c.in) continue;
          let dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy); if (d >= PR * 2 || d === 0) continue;
          dx /= d; dy /= d; const ov = (PR * 2 - d) / 2; a.x -= dx * ov; a.y -= dy * ov; c.x += dx * ov; c.y += dy * ov;
          const rv = (c.vx - a.vx) * dx + (c.vy - a.vy) * dy; if (rv < 0) { const imp = -rv * 0.97; a.vx -= dx * imp; a.vy -= dy * imp; c.vx += dx * imp; c.vy += dy * imp; } } }
    }
    for (const b of balls) { if (!b.in) continue; b.vx *= 0.982; b.vy *= 0.982; if (Math.hypot(b.vx, b.vy) < 0.08) b.vx = b.vy = 0; }
    return potted;
  }
  const poolMoving = balls => balls.some(b => b.in && (b.vx || b.vy));
  function poolShoot(balls, ang, pow) { const c = balls[0], v = 3 + 13 * Math.max(0, Math.min(1, pow)); c.vx = Math.cos(ang) * v; c.vy = Math.sin(ang) * v; }
  function poolSpot(balls) { const c = balls[0]; c.in = 1; c.vx = c.vy = 0; c.x = 150; c.y = 150; let g = 0; while (balls.some(b => b !== c && b.in && Math.hypot(b.x - c.x, b.y - c.y) < PR * 2 + 1) && g++ < 60) { c.x -= 2 * PR; if (c.x < PR) { c.x = 150; c.y += 2 * PR; } } }
  function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - (ax + dx * t), py - (ay + dy * t)); }
  function poolAi(balls, noise) { // returns { ang, pow }
    const c = balls[0], obj = balls.filter(b => b.n && b.in); let best = null, bs = -1e9;
    for (const b of obj) for (const p of PPK) {
      const ux = p[0] - b.x, uy = p[1] - b.y, ul = Math.hypot(ux, uy); if (ul < 1) continue; const nx = ux / ul, ny = uy / ul;
      const gx = b.x - nx * PR * 2, gy = b.y - ny * PR * 2; if (gx < PR || gx > PW - PR || gy < PR || gy > PH - PR) continue;
      const dx = gx - c.x, dy = gy - c.y, dl = Math.hypot(dx, dy); if (dl < 1) continue; const cos = (dx * nx + dy * ny) / dl; if (cos < 0.35) continue;
      let blocked = false; for (const o of balls) { if (!o.in || o === c || o === b) continue; if (segDist(o.x, o.y, c.x, c.y, gx, gy) < PR * 1.9 || segDist(o.x, o.y, b.x, b.y, p[0], p[1]) < PR * 1.9) { blocked = true; break; } }
      if (blocked) continue; const sc = cos * 100 - (dl + ul) * 0.05; if (sc > bs) { bs = sc; best = { ang: Math.atan2(dy, dx), pow: Math.max(0.2, Math.min(1, (dl + ul) * 1.4 / 55 / 13 - 0.15 + 0.2)) }; }
    }
    if (!best) { const t = obj.sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0]; best = { ang: Math.atan2(t.y - c.y, t.x - c.x), pow: 0.55 }; }
    best.ang += (Math.random() - 0.5) * (noise || 0); return best;
  }

  // ---------- Property Trader
  const PT_SQ = [
    { k: 's', n: 'START', ic: '🏁' },
    { k: 'p', n: 'Maple Lane', pr: 60, rent: 6, g: 0 }, { k: 'p', n: 'Oak Lane', pr: 60, rent: 6, g: 0 }, { k: 'c', n: 'Chance', ic: '❓' },
    { k: 'p', n: 'Duck Pond Road', pr: 100, rent: 10, g: 1 }, { k: 'p', n: 'Mill Road', pr: 100, rent: 10, g: 1 }, { k: 'r', n: 'Picnic Rest', ic: '🧺' },
    { k: 'p', n: 'Rose Street', pr: 140, rent: 14, g: 2 }, { k: 'p', n: 'Tulip Street', pr: 140, rent: 14, g: 2 }, { k: 'c', n: 'Chance', ic: '❓' },
    { k: 'p', n: 'Daisy Street', pr: 160, rent: 16, g: 2 }, { k: 't', n: 'Bake Sale (pay 50)', ic: '🧁', amt: 50 }, { k: 'r', n: 'Fun Fair', ic: '🎡' },
    { k: 'p', n: 'Harbour View', pr: 200, rent: 20, g: 3 }, { k: 'p', n: 'Lighthouse Road', pr: 200, rent: 20, g: 3 }, { k: 'c', n: 'Chance', ic: '❓' },
    { k: 'p', n: 'Castle Hill', pr: 240, rent: 24, g: 4 }, { k: 'p', n: 'Tower Hill', pr: 240, rent: 24, g: 4 }, { k: 'p', n: 'Windmill Way', pr: 260, rent: 26, g: 5 },
    { k: 'p', n: 'Garden Gate', pr: 260, rent: 26, g: 5 }, { k: 'r', n: 'Library Rest', ic: '📚' }, { k: 'p', n: 'Palace Park', pr: 320, rent: 32, g: 6 },
    { k: 'p', n: 'Crown Court', pr: 350, rent: 35, g: 6 }, { k: 'c', n: 'Chance', ic: '❓' }];
  const PT_COL = ['#a0522d', '#74c0fc', '#f783ac', '#ff922b', '#e03131', '#40c057', '#fcc419'], PT_TOK = ['🦘', '🤖', '🐼', '🦊'], PT_ROUNDS = 15;
  const PT_CH = [['Found a toy under the sofa. Collect 50.', 50], ['Lost a kite. Pay 30.', -30], ['Birthday cake for you! Collect 80.', 80], ['Repair bill for the shed. Pay 60.', -60], ['Won the egg and spoon race. Collect 40.', 40], ['Move forward 3 squares.', 'f3'], ['Go back 2 squares.', 'b2'], ['Skip ahead to START. Collect 200.', 'go']];
  const PT_GROUP = g => PT_SQ.map((s, i) => s.k === 'p' && s.g === g ? i : -1).filter(i => i >= 0);
  function ptNew(n) { return { n, pos: Array(n).fill(0), cash: Array(n).fill(800), out: Array(n).fill(false), owner: Array(24).fill(-1), round: 1, cur: 0 }; }
  const ptRent = (st, sq) => { const s = PT_SQ[sq], o = st.owner[sq]; const full = PT_GROUP(s.g).every(i => st.owner[i] === o); return full ? s.rent * 2 : s.rent; };
  function ptMove(st, p, steps) { const old = st.pos[p]; st.pos[p] = ((old + steps) % 24 + 24) % 24; if (steps > 0 && st.pos[p] < old) { st.cash[p] += 200; return true; } return false; }
  function ptPay(st, from, to, amt) { // returns true if from went bankrupt
    if (st.cash[from] >= amt) { st.cash[from] -= amt; if (to >= 0) st.cash[to] += amt; return false; }
    if (to >= 0) st.cash[to] += Math.max(0, st.cash[from]); st.cash[from] = 0; st.out[from] = true; st.owner = st.owner.map(o => o === from ? -1 : o); return true;
  }
  const ptWorth = (st, p) => st.cash[p] + st.owner.reduce((a, o, i) => a + (o === p ? PT_SQ[i].pr : 0), 0);
  const ptAlive = st => st.out.map((o, i) => o ? -1 : i).filter(i => i >= 0);
  function ptBuyAi(st, p, sq) { const s = PT_SQ[sq], mine = PT_GROUP(s.g).filter(i => st.owner[i] === p).length; if (st.cash[p] < s.pr) return false; return st.cash[p] - s.pr >= 150 || mine >= PT_GROUP(s.g).length - 1; }

  // ---------- Word Tiles
  const WT_V = { A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10 };
  const WT_DIST = { A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1, L: 4, M: 2, N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2, W: 2, X: 1, Y: 2, Z: 1 };
  const WT_PREM = (() => {
    const g = Array.from({ length: 11 }, () => Array(11).fill(''));
    const set = (t, l) => l.forEach(([r, c]) => { [[r, c], [r, 10 - c], [10 - r, c], [10 - r, 10 - c], [c, r], [c, 10 - r], [10 - c, r], [10 - c, 10 - r]].forEach(([a, b]) => { if (!g[a][b]) g[a][b] = t; }); });
    set('TW', [[0, 0], [0, 5]]); set('DW', [[1, 1], [2, 2], [3, 3], [4, 4], [5, 5]]); set('TL', [[1, 5]]); set('DL', [[0, 3], [3, 5]]); return g;
  })();
  const wtBag = () => { const b = []; for (const l in WT_DIST) for (let i = 0; i < WT_DIST[l]; i++) b.push(l); return shuffle(b); };
  const wtEmpty = () => Array.from({ length: 11 }, () => Array(11).fill(''));
  const WT_DICT = 'am an as at be by do go he hi if in is it me my no of oh on or ox so to up us we act add age ago aid aim air all and ant any ape arm art ask ate awe axe bag ban bar bat bay bed bee bet big bin bit bow box boy bud bug bus but buy cab cap car cat cop cow cry cub cup cut dad day den dig dim dip dog dot dry due dug ear eat egg end eye fan far fed few fig fin fit fix fly fog for fox fun fur gap gas get got gum gym had ham has hat hay hen her hid him hip his hit hop hot how hub hug hut ice ink inn jam jar jaw jet job jog joy key kid kit lab lad lap law lay leg let lid lip lit log lot low mad man map mat may men met mix mom mud mug nap net new nod not now nut oak oat odd off old one orb our out owl own pad pan pat paw pay pea pen pet pie pig pin pit pop pot pup put rag ran rat raw ray red rib rid rim rip rob rod rot row rub rug run sad sat saw say sea see set sew she shy sip sir sit six sky sly son sun tab tag tan tap tea ten the tie tin tip toe ton too top toy try tub tug two urn use van vet via wag war was wax way web wed wet who why win wit won wow yak yam yes yet you zip zoo ale arc ash bib cot dew dye elf elk emu era fee fir gel gem gig hum ivy jug keg kin mop oar pal pod ram sap sob tar tow vow wig yarn able acid aged also arch area army atom aunt baby back bake ball band bank barn base bath bead beak beam bean bear beat beds bell belt bend best bike bill bird bite blow blue boat body bone book boom boot born both bowl bulb bump burn bush busy buzz cage cake calm came camp card care cart case cash cast cats cave cell chat chef chin chip city clap claw clay clip club clue coal coat code coin cold come cone cook cool copy cork corn cost cozy crab crew crop crow cube cuts dark dart data date dawn days deal dear deck deep deer desk dial dice diet dime dine dirt dish dive dock does dogs doll done door dose down drag draw drew drip drop drum duck dust duty each earn ears east easy eats edge else ends even ever exit eyes face fact fade fair fall farm fast fate feed feel feet fell felt fern file fill film find fine fire firm fish fist five flag flat flew flip flow foam fold folk food foot fork form fort four free frog from fuel full fund fuse gain game gate gave gear gift girl give glad glow glue goal goat goes gold golf gone good grab gray grew grid grin grip grow gulf hair half hall hand hang hard harm harp hats have hawk head heal heap hear heat held help hens herd here hero hide high hill hint hold hole home hood hook hope horn hose host hour huge hugs hung hunt icon idea inch into iron item jail jazz jobs join joke jump june jury just keen keep kept kick kids kind king kiss kite knee knew knit knot know lace lack lady laid lake lamb lamp land lane last late lawn lazy lead leaf lean leap left lend lens less lick life lift like lime line link lion list live load loaf loan lock logs lone long look loop lost lots loud love luck lump lung made mail main make male mall many maps mark mask mass mast mate math meal mean meat meet melt menu mice mild mile milk mill mind mine mint miss mist moat mode mold mole moon more most moth move much must myth nail name navy near neat neck need nest news next nice nine node none noon nose note oats oils once ones only onto open oral oven over pace pack page paid pail pain pair palm pans park part pass past path pats pave peak pear peas peck peel peer pens pest pets pick pier pigs pile pill pine pink pipe plan play plot plug plum plus poem poke pole poll pond pony pool poor pops port pose post pour pray prey pull pump pure push puts quit quiz race rack rage rail rain rake ramp rank rare rate read real reed rent rest rice rich ride ring rise risk road roam roar robe rock rode role roll roof room root rope rose rows rule rush sack safe said sail sake sale salt same sand sang save seal seat seed seek seem seen sell send sent sets shed ship shoe shop shot show shut sick side sign silk sing sink site size skin skip slam slap sled slid slim slip slow snap snow soap sock soft soil sold sole some song soon sort soup spin spot spun star stay stem step stew stir stop such suit sure swam swan swim tail take tale talk tall tank tape task taxi teak team tear tell tend tent term test text than that thaw them then they thin this thus tick tide tidy tied ties tile till time tiny tips tire toad toes told toll tone took tool tops tore torn toss tour town toys trap tray tree trim trip trot true tube tuck tuna tune turn twin type unit upon urge used user vain vase vast vest view vine visa void vote wade wage wait wake walk wall want warm warn wash wasp wave ways weak wear weed week well went were west what when whom wide wife wild will wind wing wink wipe wire wise wish with wolf wood wool word wore work worm worn wrap yard year yell yoga yolk your zero zone zoom about above acorn actor adult after again agree ahead alarm album alert alike alive allow alone along alter among angel anger angle angry ankle apart apple apply april apron arena argue arise armor array arrow aside asked atlas attic audio avoid awake award aware badge baker bales basic basin basis batch beach beads beard beast began begin being below bench berry birch birds birth black blade blame blank blast blaze blend bless blind block blond bloom blown board boast boats bonus books boost booth bored bound boxes brain brake brand brass brave bread break breed brick bride brief bring brisk broad broke brook broom brown brush build built bunch bunny burst buyer cabin cable camel canal candy canoe carry carve catch cause cease chain chair chalk charm chart chase cheap check cheek cheer chess chest chick chief child chill chime china chirp chose chunk cider civic claim clash class clean clear clerk click cliff climb cling clock close cloth cloud clown coach coast cobra cocoa color comet comic coral couch cough could count court cover crack craft crane crate crawl crazy cream creek creep crest crisp cross crowd crown crumb crush crust curly curve cycle daily daisy dance dealt death debut decay delay dense depth diary digit dirty ditch dizzy dodge doing donut doubt dough dozen draft drain drama drank drape drawn dream dress dried drift drill drink drive drove drown drums dryer eagle early earth easel eaten edges eight elbow elder elect elite empty enemy enjoy enter entry equal error essay event every exact exist extra fable faint fairy faith false fancy fault feast fence ferry fetch fever fewer fiber field fifth fifty fight final finch first fixed flame flash flask fleet flesh flick float flock flood floor flour flown fluff fluid flute focus foggy force forge forth forty forum found frame fresh fried front frost fruit fully funny gamer gauge ghost giant given glass glide globe gloom glory glove going grace grade grain grand grant grape graph grasp grass great greed green greet grill grind groom group grove growl grown guard guess guest guide habit hairy handy happy hardy harsh haste hasty hatch haven heard heart heavy hedge hello hence herbs hobby holds honey honor horse hotel house human humor hurry ideal image imply index inner input issue ivory jelly jewel joint joker jolly judge juice jumbo jumps kayak kebab knack kneel knock known label labor ladle large laser later laugh layer leach learn lease least leave legal lemon level lever light lilac limit linen liner lived liver lobby local lodge logic loose lorry lover lower lucky lunar lunch lying magic major maker mango maple march marsh match maybe mayor meant medal media melon mercy merge merry metal meter might mimic minor minus mixed model moist money month moral motor mound mount mouse mouth movie mower muddy music naval needs nerve never newly night noble noise north notch noted novel nurse nutty oasis occur ocean offer often olive onion opens opera orbit order organ other otter ought outer owner oxide paint panel paper party pasta paste patch pause peace peach pearl pedal penny perch phase phone photo piano piece pilot pinch pitch pizza place plain plane plant plate plaza plead pluck plumb plump point polar pouch pound power press price pride prime print prize proof proud prove pulse punch pupil puppy purse queen query quest queue quick quiet quilt quite quote radar radio raise rally ranch range rapid ratio reach react ready realm rebel refer relax reply rider ridge right rigid risky rival river roast robin robot rocky rouge rough round route royal rugby ruler rural sadly safer saint salad sandy sauce scale scare scarf scene scent scone score scout scrap screw seven shade shake shall shape share shark sharp shave sheep sheet shelf shell shift shine shiny shirt shoes shone shook shoot shore short shout shown shrub sight silly since sixth sixty sized skate skill skirt skull slate sleep slice slide slope small smart smell smile smoke snack snail snake sneak sniff snowy solar solid solve sorry sound south space spare spark speak speed spell spend spent spice spicy spike spill spine spoke spoon sport spray squad stack staff stage stair stake stamp stand stare start state stays steak steam steel steep steer stick stiff still sting stock stone stood stool store storm story stove straw strip stuck study stuff stung style sugar suite sunny super surge swamp swarm swear sweat sweep sweet swept swift swing swirl syrup table tacos taken tales taste teach teeth tempo tends tenth thank their theme there these thick thief thing think third thorn those three threw throw thumb tidal tiger tight timer tired title toast today token tooth topic torch total touch tough towel tower trace track trade trail train trait trash treat trees trend trial tribe trick tried trike troop truck truly trunk trust truth tulip tutor twice twirl twist ultra uncle under unite unity until upper upset urban usage usual valid value vapor vault venue verse video views villa vines viola viral visit vital vivid vocal voice voter wafer wagon waist walks waltz waste watch water waves weary weave wedge weeds weigh weird whale wheat wheel where which while whirl white whole whose widen widow width wield wings witch woman women woods words world worry worth would wound woven wrist write wrong wrote yacht yield young youth zebra abroad absent accept across acting active actors actual admire advice affair afford afraid agency agenda almost always amount animal annual answer anyone anyway appear around arrive artist asleep aspect attach attack attend august author autumn avenue babies backed backup bakery ballet banana banner barber barely barrel basket battle beauty became become before begged behave behind belong beside better beyond bigger bikes binder bishop bitten blouse boiled bottle bottom bounce branch breath breeze bridge bright broken brother bubble bucket budget builds bundle burger butter button cactus camera candle cannon canvas carbon career carpet carrot castle casual cattle caught caused center cereal chance change charge cheese cherry chilly choice choose chosen church circle circus clever client clinic cloudy clover coffee collar column combat comedy coming common copper corner cotton county couple course cousin covers crayon create credit crispy cruise crowds custom damage dancer danger dazzle debate decade decide deeper defeat defend degree delete dental desert design detail dinner direct divide doctor dollar donkey double dragon drawer dreams drinks driven driver during easily eating editor eleven empire enable ending energy engine enough ensure entire escape evening exactly except excuse exists expect expert export extend fabric facing factor fairly fallen family famous farmer faster father fellow fierce figure filled finger finish fiscal flower flying follow forest forget formal former foster fourth freeze friday friend frozen future gadget galaxy garage garden gather gently gentle gifted ginger glance global golden govern grabbed grains grassy grease greater greedy ground growth guitar hammer handle happen harbor hardly hazard health hearts height helmet helper herbal hidden higher highly hockey holder honest hoping hornet horses hunger hungry hunter hurdle hybrid ideas impact import inbox income indeed indoor infant inside insect intend invite island itself jacket jersey jigsaw jingle jockey jungle junior kernel kettle kidney kitten knight ladder lagoon lander lately latter laughs launch lawyer leader league leaves legend lender length lesson letter lights likely linked liquid listen little lively living lizard lonely longer lovely lumber magnet mainly makers making manage manner marble margin marked market master matter meadow member memory mental mentor method middle miller mingle minute mirror mobile modern moment monkey months mostly mother motion motive museum muscle mutual myself narrow nation native nature nearby nearly needle nephew nickel nobody normal notice number nutmeg object obtain occupy office online opened oppose option orange origin outfit outing outlet outside oyster packed paddle palace parade parcel pardon parent parrot partly pastry patrol paying peanut pebble pencil people pepper period person phrase picnic pickle picked pillow pirate planet plenty pocket poetry police polite pollen poodle poppy potato pounds powder praise prefer pretty prince prison profit proper public puddle pupils purple puzzle rabbit racing radish raisin random rarely rather reader really reason recall recent recipe record reduce refuse region relate remain remedy remind remove rental repair repeat report rescue result retire return reveal review reward rhythm riddle ribbon rocket rolled roller rooms rooted rotate rubber runner safely safety sailed sailor salmon sample sandal saucer saving scarce scared scheme school scooter scores scream screen script search season second secret secure select seller senior sensor series server settle seventh shadow shapes shared sheets shield shiver shorts should shower shrimp silent silver simple simply singer single sister sketch skills slowly smooth snacks soccer social socket soften solved sooner sorted source spaces spiral splash sports spread spring square stable stairs stamps stands starts static statue steady stereo sticks stitch stones stored storms straps streak stream street stress strict strike string stripe strong studio submit sudden suffer summer sunset supper supply surely surface swings switch symbol system tables tablet tackle tailor taking talent talked target taught teapot teddy tennis tender thanks theory thirty though thread threat throne thrown thumbs ticket tickle tigers timber tiptoe tissue titles toasts toilet tomato tongue topics toward trader trails trains travel treats tricky trophy trucks trusty tunnel turkey turtle twelve twenty unable unfair unique unless unlike update upload upside urgent useful valley vanish varied vendor verbal versus vessel viewer violet violin virtue visual volume voyage waffle waited waiter wallet walnut wander wanted warmer warmth washed wasted waters weaver weekly weight whales wicked wildly window winner winter wisdom wished within wizard wonder wooden worked worker worlds wrench writer yellow yogurt zigzag zipper ability academy account acrobat address advance airport already amazing another anybody apricot arrange arrival article attempt balance balloon barking bathtub battery bedroom bicycle biggest billion biscuit blanket blossom blowing bonfire bouncy bracket brownie brushed cabbage cabinet calcium calling candies capital captain caravan careful carpets carried carrots cartoon catalog caution ceiling century certain chamber channel chapter charity charges charmed chatter cheetah chicken chimney chorus circles citizen classic climate closely closest clothes cluster coastal collect college comfort command comment company compass concert contain content contest control cookies cooking cooler correct costume cottage counter country courage cracker crawled crayons crowded crystal cupcake curious current curtain cushion dancing default defense dentist deposit desktop develop dessert devoted diamond dignity diploma display distant diving donated dragons drawing dresses drifted driving dropped earlier eastern economy edition elastic elderly element elevate emerald emotion endless enemies engaged english enjoyed entered episode example excited exhibit explain explore express extreme factory failure fairies falling farming fashion feather feature feeling fighter finally finding fishing fitness flipper flowers flutter folding follows foolish forever forward freedom freezer freshly friends gallery gardens general genius giraffe giggled glasses glitter glowing goggles gorilla grammar granite gravity grocery grouped growing guessed habitat halfway handbag handful hanging happily harvest hatches healthy hearing heating heavily helping herself highway himself history holiday honesty hopeful horizon hundred hunting iceberg imagine improve include insects instead invited jewelry journey jumping kicking kingdom kitchen kittens knowing landing lantern lasting laundry leading leather leaving lecture legends lending lessons letters lettuce library lighter lightly limited listing lizards logical longest looking lovable machine magical manager marbles married massive matches measure medical meeting melting mention message million mineral minutes miracle mixture monitor monster morning mounted mystery napkin natural nearest neither network nicest nothing noticed officer opening operate opinion orchard organic outdoor outline packing paddled painted painter pancake parking partner passage passing pattern payment peanuts penguin perfect perhaps picture pioneer pitcher placing planned planted plastic players playful playing pleased pointed popcorn portion pouring precise premium present pressed pretend prevent printer privacy problem process produce product project promise propose protect proudly provide pumpkin purpose quickly quietly rainbow raising rapidly reached reading realize receive recipes reduced refresh regular related relaxed release remains removed replied require rescued respect restore results ringing roaring rolling rooftop roughly rounded routine royalty running rushing sadness sailing savings scatter scenery science scratch seagull seaside seasons seating section seeking selling sending serious servant service session setting several shaking shallow sharing sharpen shining shipped shocked shouted signals silence similar singing sinking sitting skating slipper smaller smiling snapped soldier solving sparkle speaker special species spelled spirit squeeze stadium staying stepped stories strange student studied stuffed subject succeed success suggest sunrise support suppose survive sweater talking tallest teacher telling thirsty thunder touched touring towards tracing tractor trading trailer trained trapped treated trimmed trouble trusted turning twinkle twisted uniform usually vanilla variety various version village vintage visible visited visitor wanting washing watched wealthy weather wedding weekend welcome western whisper willing winning wishing writing written yelling younger'.split(' ');
  const WT_SET = new Set(WT_DICT);
  function wtEval(board, pl, dict, first) {
    if (!pl.length) return { ok: false, err: 'Place some tiles first.' };
    const rows = new Set(pl.map(p => p.r)), cols = new Set(pl.map(p => p.c));
    if (rows.size > 1 && cols.size > 1) return { ok: false, err: 'Tiles must be in one row or one column.' };
    const tmp = board.map(r => r.slice());
    for (const p of pl) { if (board[p.r][p.c]) return { ok: false, err: 'That square is taken.' }; tmp[p.r][p.c] = p.ch; }
    const horiz = rows.size === 1, isNew = (r, c) => pl.some(p => p.r === r && p.c === c);
    const span = (r, c, dr, dc) => { while (r - dr >= 0 && c - dc >= 0 && tmp[r - dr][c - dc]) { r -= dr; c -= dc; } const cells = []; while (r < 11 && c < 11 && tmp[r][c]) { cells.push([r, c]); r += dr; c += dc; } return cells; };
    const score = cells => { let s = 0, m = 1; for (const [r, c] of cells) { let v = WT_V[tmp[r][c]]; if (isNew(r, c)) { const t = WT_PREM[r][c]; if (t === 'DL') v *= 2; else if (t === 'TL') v *= 3; else if (t === 'DW') m *= 2; else if (t === 'TW') m *= 3; } s += v; } return s * m; };
    const main = horiz ? span(pl[0].r, pl[0].c, 0, 1) : span(pl[0].r, pl[0].c, 1, 0);
    if (!pl.every(p => main.some(([r, c]) => r === p.r && c === p.c))) return { ok: false, err: 'There is a gap between your tiles.' };
    const words = []; if (main.length > 1) words.push(main);
    for (const p of pl) { const x = horiz ? span(p.r, p.c, 1, 0) : span(p.r, p.c, 0, 1); if (x.length > 1) words.push(x); }
    if (first) { if (!pl.some(p => p.r === 5 && p.c === 5)) return { ok: false, err: 'The first word must cover the star in the middle.' }; if (pl.length < 2) return { ok: false, err: 'Use at least two tiles.' }; }
    else { const touch = pl.some(p => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const r = p.r + a, c = p.c + b; return r >= 0 && c >= 0 && r < 11 && c < 11 && board[r][c]; })); if (!touch) return { ok: false, err: 'Your word must touch a tile already on the board.' }; }
    if (!words.length) return { ok: false, err: 'Make a word of two or more letters.' };
    const txt = cells => cells.map(([r, c]) => tmp[r][c]).join(''), bad = words.map(txt).filter(w => !dict.has(w.toLowerCase()));
    if (bad.length) return { ok: false, err: bad[0] + ' is not in my word list.', bad };
    let total = 0; const det = words.map(cells => { const s = score(cells); total += s; return { w: txt(cells), s }; });
    if (pl.length === 7) total += 30;
    return { ok: true, score: total, words: det, bingo: pl.length === 7 };
  }
  function wtFind(board, rack, first, words, dict) {
    const cnt = {}; rack.forEach(l => { cnt[l] = (cnt[l] || 0) + 1; }); const out = [], D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const w of (words || WT_DICT)) {
      const L = w.length, W = w.toUpperCase();
      for (let dir = 0; dir < 2; dir++) for (let a = 0; a < 11; a++) for (let b = 0; b + L <= 11; b++) {
        const br = dir ? b - 1 : a, bc = dir ? a : b - 1, ar = dir ? b + L : a, ac = dir ? a : b + L;
        if (br >= 0 && bc >= 0 && board[br][bc]) continue; if (ar < 11 && ac < 11 && board[ar][ac]) continue;
        const need = {}, pl = []; let ok = true, touch = false, centre = false;
        for (let i = 0; i < L; i++) {
          const r = dir ? b + i : a, c = dir ? a : b + i, cur = board[r][c];
          if (cur) { if (cur !== W[i]) { ok = false; break; } touch = true; }
          else { need[W[i]] = (need[W[i]] || 0) + 1; if (need[W[i]] > (cnt[W[i]] || 0)) { ok = false; break; } pl.push({ r, c, ch: W[i] }); if (r === 5 && c === 5) centre = true; if (!touch && D4.some(([x, y]) => { const rr = r + x, cc = c + y; return rr >= 0 && cc >= 0 && rr < 11 && cc < 11 && board[rr][cc]; })) touch = true; }
        }
        if (!ok || !pl.length || (first ? !centre : !touch)) continue;
        const ev = wtEval(board, pl, dict || WT_SET, first); if (ev.ok) out.push({ pl, score: ev.score, word: W, ev });
      }
    }
    return out.sort((x, y) => y.score - x.score);
  }
  const wtTotal = t => t.reduce((a, l) => a + WT_V[l], 0);
  window.KN3 = { SU, RK, mk52, spNew, spRun, spMove, spDeal, spMoves, spHint, spCanDrop, spDone, fcDeal, fcMove, fcAuto, fcWon, fcSolve, fcMax, fcMoves1, psNew, psPlay, psDraw, psPlayable, psStuck, ccDeck, ccNew, ccPlay, ccAi, ccCan, ccTake, ttDeal, ttLegal, ttWinner, ttAi, ttV, rmMelds, rmBest, rmScore, rmDiscard, rmDead, poolNew, poolStep, poolShoot, poolMoving, poolAi, poolSpot, ptNew, ptMove, ptPay, ptRent, ptWorth, ptAlive, ptBuyAi, PT_SQ, PT_CH, wtBag, wtEmpty, wtEval, wtFind, wtTotal, WT_DICT, WT_SET, WT_V, WT_PREM, PPK, PR, PW, PH };
  //#LOGIC-END

  const nm = c => RK[c.r] + SU[c.s];
  const btn = (id, t, extra) => `<button class="n3-b" id="${id}" type="button" ${extra || ''}>${t}</button>`;

  // ===== 1. Spider Solitaire
  let SPS = 1;
  function spider() {
    clearTimers(); css();
    let st = spNew(SPS), hist = [], sel = null, hint = null, msg = '', over = false;
    app.innerHTML = `<div class="n3-box" id="n3-sp"><h1>Spider Solitaire 🕷️</h1><div class="n3-ins">Build a run from King down to Ace in one suit to clear it. Tap a card, then tap the column to move it onto a card that is one higher. Clear all 8 runs to win.</div>
      <div class="n3-row">${btn('n3-sp-1', '♠ 1 suit', SPS === 1 ? 'class="n3-b on"' : '')}${btn('n3-sp-2', '♠♥ 2 suits')}</div><div class="n3-st" id="n3-sp-s"></div>
      <div class="n3-felt"><div class="n3-sp" id="n3-sp-b"></div></div>
      <div class="n3-row">${btn('n3-sp-d', '🂠 Deal')}${btn('n3-sp-u', '↩ Undo')}${btn('n3-sp-h', '💡 Hint')}${btn('n3-sp-n', '🔄 New game')}</div></div>`;
    q('#n3-sp-1').className = 'n3-b' + (SPS === 1 ? ' on' : ''); q('#n3-sp-2').className = 'n3-b' + (SPS === 2 ? ' on' : '');
    const draw = () => {
      if (!hasRoot('n3-sp')) return;
      q('#n3-sp-b').innerHTML = st.cols.map((col, ci) => `<div class="n3-col${hint && hint.to === ci ? ' ht' : ''}" data-col="${ci}">` + col.map((c, i) => {
        const prev = col[i - 1], pos = i ? (prev.u ? ' sa' : ' sd') : '', at = `data-col="${ci}" data-i="${i}"`;
        const on = (sel && sel.col === ci && i >= sel.i ? ' sel' : '') + (hint && hint.from === ci && i >= hint.i ? ' hint' : '');
        return c.u ? cd(c, pos + on, at) : cdBack(pos, at);
      }).join('') + '</div>').join('');
      q('#n3-sp-s').textContent = msg || `Runs cleared ${st.done} of 8  ·  Deals left ${st.stock.length / 10}  ·  Moves ${st.moves}`;
      q('#n3-sp-d').disabled = !st.stock.length || over; q('#n3-sp-u').disabled = !hist.length;
    };
    const after = () => {
      msg = ''; hint = null;
      if (st.done === 8) { over = true; msg = '🎉 You cleared every run!'; draw(); win('You cleared the spider!'); return; }
      if (!st.stock.length && !spMoves(st).length) msg = 'No moves left. Press Undo or New game.';
      draw();
    };
    const snap = () => { hist.push(clone(st)); if (hist.length > 300) hist.shift(); };
    q('#n3-sp-b').onclick = e => {
      if (over) return; const el = e.target.closest('[data-col]'); if (!el) return; const ci = +el.dataset.col, ii = el.dataset.i != null ? +el.dataset.i : null; hint = null;
      if (sel) {
        if (sel.col === ci && sel.i === ii) { sel = null; return draw(); }
        const before = clone(st);
        if (spMove(st, sel.col, sel.i, ci)) { hist.push(before); sel = null; beep([440]); return after(); }
        sel = null; if (ii != null && spRun(st.cols[ci], ii)) sel = { col: ci, i: ii }; else beep([160]);
        return draw();
      }
      if (ii != null && spRun(st.cols[ci], ii)) sel = { col: ci, i: ii }; draw();
    };
    q('#n3-sp-d').onclick = () => { if (over) return; const before = clone(st); if (spDeal(st)) { hist.push(before); sel = null; beep([330, 400]); after(); } };
    q('#n3-sp-u').onclick = () => { if (hist.length) { st = hist.pop(); sel = null; over = false; after(); } };
    q('#n3-sp-h').onclick = () => { const h = spHint(st); sel = null; hint = h; msg = h ? 'Try the green cards: move them to the green column.' : (st.stock.length ? 'No good move. Try Deal.' : 'No moves left. Press Undo or New game.'); draw(); msg = ''; };
    q('#n3-sp-n').onclick = spider; q('#n3-sp-1').onclick = () => { SPS = 1; spider(); }; q('#n3-sp-2').onclick = () => { SPS = 2; spider(); };
    if (window.KAuto) { const seen = new Set(), key = x => x.cols.map(c => c.map(k => k.r + ',' + k.s + (k.u ? 'u' : 'd')).join(' ')).join('|');
      KAuto.make({ host: '#n3-sp', alive: () => hasRoot('n3-sp'), step: () => {
        if (over) return 'stop'; seen.add(key(st));
        const m = spHint(st, m => { const t = clone(st); return !spMove(t, m.from, m.i, m.to) || seen.has(key(t)); });
        if (m) { const before = clone(st); if (spMove(st, m.from, m.i, m.to)) { hist.push(before); sel = null; beep([440]); after(); return true; } }
        if (st.stock.length) { const before = clone(st); if (spDeal(st)) { hist.push(before); sel = null; beep([330, 400]); after(); return true; } }
        msg = 'Auto is stuck. Press Undo or New game.'; draw(); return 'stop'; } }); }
    window.N3T.sp = { st: () => st, set: s => { st = s; over = false; hist = []; sel = null; after(); } };
    draw();
  }

  // ===== 2. Free Cells
  function freecell() {
    clearTimers(); css();
    let st = null, hist = [], sel = null, hint = null, msg = 'Finding a deal that can be solved...', over = false;
    app.innerHTML = `<div class="n3-box" id="n3-fc"><h1>Free Cells 🃏</h1><div class="n3-ins">Move every card up to the four piles at the top, Ace to King in each suit. Build down in the columns, alternating red and black. The four spare cells hold one card each.</div>
      <div class="n3-st" id="n3-fc-s"></div><div class="n3-felt"><div class="n3-top" id="n3-fc-t"></div><div class="n3-fc" id="n3-fc-b"></div></div>
      <div class="n3-row">${btn('n3-fc-u', '↩ Undo')}${btn('n3-fc-a', '⬆ Auto-move up')}${btn('n3-fc-h', '💡 Hint')}${btn('n3-fc-n', '🔄 New game')}</div></div>`;
    const same = (a, b) => a && b && a.t === b.t && a.i === b.i && (a.t === 'h' || a.idx === b.idx);
    const draw = () => {
      if (!hasRoot('n3-fc') || !st) return;
      const hs = hint ? hint.from : null;
      q('#n3-fc-t').innerHTML = st.cells.map((c, i) => c ? cd(c, (same(sel, { t: 'h', i }) ? 'sel' : '') + (hs && hs.t === 'h' && hs.i === i ? ' hint' : ''), `data-h="${i}"`, true) : `<div class="n3-em" data-h="${i}"></div>`).join('')
        + st.found.map((n, s) => n ? cd({ r: n, s }, '', `data-f="${s}"`, true) : `<div class="n3-em" data-f="${s}" style="display:flex;align-items:center;justify-content:center;color:#fff;font-size:20px">${SU[s]}</div>`).join('');
      q('#n3-fc-b').innerHTML = st.cols.map((col, ci) => `<div class="n3-col cl" data-col="${ci}">` + col.map((c, i) => cd(c, (sel && sel.t === 'c' && sel.i === ci && i >= sel.idx ? 'sel' : '') + (hs && hs.t === 'c' && hs.i === ci && i === col.length - 1 ? ' hint' : ''), `data-col="${ci}" data-i="${i}"`)).join('') + '</div>').join('');
      q('#n3-fc-s').textContent = msg; q('#n3-fc-u').disabled = !hist.length;
    };
    const after = () => {
      hint = null; msg = ''; fcAuto(st, true);
      if (fcWon(st)) { over = true; msg = '🎉 All 52 cards are home!'; draw(); win('You solved Free Cells!'); return; }
      if (!fcMoves1(st).length) msg = 'No moves left. Press Undo or New game.';
      else msg = `Free cells: ${st.cells.filter(c => !c).length} of 4 empty  ·  Cards home: ${st.found.reduce((a, b) => a + b, 0)} of 52`;
      draw();
    };
    const move = (from, to) => { const before = clone(st); if (fcMove(st, from, to)) { hist.push(before); sel = null; beep([440]); after(); return true; } return false; };
    q('.n3-felt').onclick = e => {
      if (over || !st) return; const el = e.target.closest('[data-col],[data-h],[data-f]'); if (!el) return; hint = null;
      const kind = el.dataset.col != null ? 'c' : el.dataset.h != null ? 'h' : 'f', ci = +el.dataset.col, hi = +el.dataset.h;
      const src = kind === 'c' ? (el.dataset.i != null && fcRun(st.cols[ci], +el.dataset.i) ? { t: 'c', i: ci, idx: +el.dataset.i } : null) : kind === 'h' ? (st.cells[hi] ? { t: 'h', i: hi } : null) : null;
      if (sel) {
        if (src && same(sel, src)) { if (!move(sel, { t: 'f' })) { sel = null; draw(); } return; }
        const to = kind === 'c' ? { t: 'c', i: ci } : kind === 'h' ? { t: 'h', i: hi } : { t: 'f' };
        if (move(sel, to)) return; sel = src; if (!src) beep([160]); return draw();
      }
      sel = src; draw();
    };
    q('#n3-fc-u').onclick = () => { if (hist.length) { st = hist.pop(); sel = null; over = false; after(); } };
    q('#n3-fc-a').onclick = () => { if (over) return; const before = clone(st); const n = fcAuto(st, false); if (n) { hist.push(before); sel = null; beep([500, 600]); } after(); };
    q('#n3-fc-h').onclick = () => {
      if (over) return; const mv = fcMoves1(st); if (!mv.length) { msg = 'No moves left. Press Undo or New game.'; return draw(); }
      const rank = m => m[1].t === 'f' ? 0 : m[1].t === 'c' ? 1 : 2; mv.sort((a, b) => rank(a) - rank(b)); const m = mv[0];
      const card = m[0].t === 'h' ? st.cells[m[0].i] : st.cols[m[0].i][st.cols[m[0].i].length - 1];
      hint = { from: m[0] }; sel = null; draw(); q('#n3-fc-s').textContent = 'Try moving the green ' + nm(card) + (m[1].t === 'f' ? ' up to its pile.' : m[1].t === 'h' ? ' into a free cell.' : ' onto another column.');
    };
    q('#n3-fc-n').onclick = freecell;
    if (window.KAuto) { let plan = null;
      KAuto.make({ host: '#n3-fc', alive: () => hasRoot('n3-fc'), step: () => {
        if (over) return 'stop'; if (!st) return false;
        if (plan && plan.length && move(plan[0][0], plan[0][1])) { plan.shift(); return true; }
        plan = fcPath(st, 30000); if (!plan) { msg = 'Auto could not find a way. Press Undo or New game.'; draw(); return 'stop'; }
        if (!plan.length) return 'stop';
        return move(plan[0][0], plan[0][1]) ? (plan.shift(), true) : false; } }); }
    window.N3T.fc = { st: () => st, set: s => { st = s; hist = []; sel = null; over = false; after(); } };
    q('#n3-fc-u').disabled = true; q('#n3-fc-s').textContent = msg;
    later(() => {
      if (!hasRoot('n3-fc')) return;
      let pickd = null, solved = false;
      for (let k = 0; k < 4 && !solved; k++) { const d = fcDeal(); if (!pickd) pickd = d; if (fcSolve(d, 5000).ok) { pickd = d; solved = true; } }
      st = pickd; msg = ''; after(); if (solved) { q('#n3-fc-s').textContent = '✅ This deal can be solved. ' + q('#n3-fc-s').textContent; }
    }, 40);
  }

  // ===== 3. Pair Solitaire
  function pairSol() {
    clearTimers(); css();
    let st = psNew(), hist = [], hint = null, msg = '', over = false;
    app.innerHTML = `<div class="n3-box" id="n3-ps"><h1>Pair Solitaire 🂡</h1><div class="n3-ins">Tap a bottom card that is one higher or one lower than the card in the middle pile. It becomes the new middle card. Quick chains score more! Stuck? Draw from the deck. Clear the table to win.</div>
      <div class="n3-st" id="n3-ps-s"></div><div class="n3-felt"><div class="n3-ps" id="n3-ps-b"></div>
      <div class="n3-row" style="margin:10px 0 4px"><div id="n3-ps-k"></div><div id="n3-ps-w"></div><div class="n3-st" id="n3-ps-i" style="min-width:110px"></div></div></div>
      <div class="n3-row">${btn('n3-ps-u', '↩ Undo')}${btn('n3-ps-h', '💡 Hint')}${btn('n3-ps-n', '🔄 New game')}</div></div>`;
    const draw = () => {
      if (!hasRoot('n3-ps')) return; const pl = psPlayable(st);
      q('#n3-ps-b').innerHTML = st.cols.map((col, ci) => `<div class="n3-col" data-col="${ci}" style="background:none">` + col.map((c, i) => cd(c, (i ? 'sa ' : '') + (i < col.length - 1 ? 'dim' : '') + (hint && hint.col === ci && i === col.length - 1 ? ' hint' : ''), `data-col="${ci}" data-i="${i}"`)).join('') + '</div>').join('');
      q('#n3-ps-k').innerHTML = st.stock.length ? cdBack('', 'id="n3-ps-dr" style="cursor:pointer;' + (hint && hint.draw ? 'box-shadow:0 0 0 3px #40c057' : '') + '"').replace('class="n3-c bk"', 'class="n3-c bk" aria-label="Draw a card"') : '<div class="n3-em" style="opacity:.5"></div>';
      q('#n3-ps-w').innerHTML = cd(st.waste[st.waste.length - 1], '', '', true);
      q('#n3-ps-i').innerHTML = `Deck ${st.stock.length}<br>Score ${st.score}<br>Streak ${st.streak}`;
      q('#n3-ps-s').textContent = msg || (psStuck(st) ? 'No more plays.' : (pl.length ? 'Tap a bottom card to play it.' : 'No match. Draw from the deck.'));
      q('#n3-ps-u').disabled = !hist.length;
    };
    const after = () => {
      hint = null;
      if (st.won) { over = true; msg = `🎉 Table cleared! Score ${st.score}`; draw(); win('You cleared the table!'); return; }
      if (psStuck(st)) { over = true; msg = `😮 Stuck with ${st.cols.reduce((a, c) => a + c.length, 0)} card(s) left. Score ${st.score}. Press New game!`; beep([200, 150]); }
      else msg = '';
      draw();
    };
    q('#n3-ps-b').onclick = e => {
      if (over) return; const el = e.target.closest('[data-i]'); if (!el) return; const ci = +el.dataset.col, before = clone(st);
      const p = psPlay(st, ci); if (p) { hist.push(before); beep([400 + Math.min(st.streak, 8) * 60]); after(); if (!over) { msg = `+${p} points. Streak of ${st.streak}!`; draw(); msg = ''; } } else { beep([160]); const c = el; c.classList.add('n3-sh'); setTimeout(() => c.classList.remove('n3-sh'), 300); }
    };
    q('#n3-ps-k').onclick = () => { if (over) return; const before = clone(st); if (psDraw(st)) { hist.push(before); beep([300]); after(); } };
    q('#n3-ps-u').onclick = () => { if (hist.length) { st = hist.pop(); over = false; after(); } };
    q('#n3-ps-h').onclick = () => { if (over) return; const pl = psPlayable(st); hint = pl.length ? { col: pl[0] } : { draw: !!st.stock.length }; draw(); };
    q('#n3-ps-n').onclick = pairSol;
    if (window.KAuto) KAuto.make({ host: '#n3-ps', alive: () => hasRoot('n3-ps'), step: () => {
      if (over) return 'stop'; const pl = psPlayable(st), before = clone(st);
      if (pl.length) { const ci = pl.reduce((a, b) => st.cols[b].length > st.cols[a].length ? b : a); const p = psPlay(st, ci); if (p) { hist.push(before); beep([400 + Math.min(st.streak, 8) * 60]); after(); return true; } }
      if (psDraw(st)) { hist.push(before); beep([300]); after(); return true; }
      return 'stop'; } });
    window.N3T.ps = { st: () => st, set: s => { st = s; hist = []; over = false; after(); } };
    draw();
  }

  // ===== 4. Colour Cards
  let CCN = 1;
  const ccCard = (c, cls, attr) => `<button type="button" class="n3-c n3-cc lg k${c.c < 0 ? 4 : c.c} ${cls || ''}" ${attr || ''} aria-label="${c.c < 0 ? 'Wild' : CC_COL[c.c]} ${c.v < 10 ? c.v : ['skip', 'reverse', 'draw two', 'wild'][c.v - 10]}"><b>${ccLabel(c.v)}</b><i style="font-style:normal;font-size:.8em">${c.c < 0 ? 'W' : 'RBGY'[c.c]}</i></button>`;
  function colourCards() {
    clearTimers(); css();
    let st = ccNew(CCN + 1), drew = false, picking = -1, msg = 'Your turn. Match the colour or the number.', over = false, lock = false;
    app.innerHTML = `<div class="n3-box" id="n3-cc"><h1>Colour Cards 🎴</h1><div class="n3-ins">Be the first to play all your cards. Play a card that matches the colour or the symbol of the top card. ⛔ skips the next player, ⇄ reverses, +2 makes the next player draw two, 🌈 lets you pick a colour. Nothing to play? Tap the deck.</div>
      <div class="n3-row"><span>Computer players:</span>${[1, 2, 3].map(k => btn('n3-cc-p' + k, String(k), 'data-k="' + k + '"')).join('')}</div>
      <div class="n3-pl" id="n3-cc-o"></div><div class="n3-felt"><div class="n3-row" style="margin:4px 0"><div id="n3-cc-k"></div><div id="n3-cc-t"></div><div class="n3-st" id="n3-cc-c" style="min-width:90px"></div></div><div class="n3-st" id="n3-cc-s"></div><div class="n3-row" id="n3-cc-x"></div></div>
      <div class="n3-hand" id="n3-cc-h"></div><div class="n3-row">${btn('n3-cc-n', '🔄 New game')}</div></div>`;
    qa('[data-k]').forEach(b => { b.className = 'n3-b' + (+b.dataset.k === CCN ? ' on' : ''); b.onclick = () => { CCN = +b.dataset.k; colourCards(); }; });
    const playable = i => ccCan(st.hands[0][i], st.disc[st.disc.length - 1], st.col) && (!drew || i === st.hands[0].length - 1);
    const draw = () => {
      if (!hasRoot('n3-cc')) return; const top = st.disc[st.disc.length - 1], mine = st.cur === 0 && !over && !lock && picking < 0;
      q('#n3-cc-o').innerHTML = st.hands.map((h, i) => i ? `<span class="${st.cur === i && !over ? 'me' : ''}">🤖 ${st.nameOf(i)}: ${h.length}${h.length === 1 ? ' ⚠️' : ''}</span>` : '').join('') + `<span>${st.dir > 0 ? '↻ clockwise' : '↺ anticlockwise'}</span>`;
      q('#n3-cc-k').innerHTML = cdBack('', 'id="n3-cc-dr" aria-label="Draw a card" style="cursor:pointer"');
      q('#n3-cc-t').innerHTML = ccCard(top, '', 'style="cursor:default"');
      q('#n3-cc-c').textContent = 'Colour: ' + CC_EM[st.col] + ' ' + CC_COL[st.col];
      q('#n3-cc-s').textContent = msg;
      q('#n3-cc-x').innerHTML = picking >= 0 ? CC_COL.map((n, k) => `<button class="n3-b" type="button" data-pc="${k}">${CC_EM[k]} ${n}</button>`).join('') : (drew && mine ? '<button class="n3-b" type="button" id="n3-cc-pass">Pass</button>' : '');
      q('#n3-cc-h').innerHTML = st.hands[0].map((c, i) => ccCard(c, mine && !playable(i) ? 'dim' : '', `data-i="${i}"`)).join('');
      qa('[data-pc]').forEach(b => b.onclick = () => { const i = picking; picking = -1; humanPlay(i, +b.dataset.pc); });
      const ps = q('#n3-cc-pass'); if (ps) ps.onclick = () => { if (st.cur !== 0 || lock) return; msg = 'You passed.'; drew = false; st.cur = ccNext(st, 1); advance(); };
    };
    const finish = who => { over = true; if (who === 0) { msg = '🎉 You played your last card!'; draw(); win('You went out first!'); } else { msg = `😮 ${st.nameOf(who)} played the last card. Press New game!`; beep([200, 150]); draw(); } };
    const humanPlay = (i, col) => {
      const c = st.hands[0][i], log = ccPlay(st, 0, i, col); drew = false;
      if (st.winner >= 0) return finish(0); msg = 'You played ' + (c.v === 13 ? 'a wild card. ' : '') + log + '.'; beep([450]); if (st.hands[0].length === 1) msg += ' One card left!'; draw(); advance();
    };
    const advance = () => { lock = true; draw(); later(next, 900); };
    const next = () => {
      if (!hasRoot('n3-cc') || over) return; lock = false;
      if (st.cur === 0) { msg = (msg ? msg + ' ' : '') + 'Your turn.'; return draw(); }
      const p = st.cur, name = st.nameOf(p); let a = ccAi(st, p), text;
      if (!a) { const got = ccTake(st, p, 1); a = got ? ccAi(st, p) : null; text = got ? `${name} drew a card` : `${name} could not draw`; if (a && a.idx !== st.hands[p].length - 1) a = null; if (!a) { msg = text + ' and passed.'; st.cur = ccNext(st, 1); return advance(); } text += ' and '; } else text = name + ' ';
      const c = st.hands[p][a.idx], log = ccPlay(st, p, a.idx, a.col); beep([330]);
      if (st.winner >= 0) return finish(p); msg = text + 'played ' + (c.v === 13 ? 'a wild card (' + CC_COL[a.col] + ')' : CC_EM[c.c] + ' ' + ccLabel(c.v)) + (log ? ' (' + log + ')' : '') + '.'; advance();
    };
    q('#n3-cc-h').onclick = e => {
      const el = e.target.closest('[data-i]'); if (!el || over || lock || st.cur !== 0 || picking >= 0) return; const i = +el.dataset.i;
      if (!playable(i)) { el.classList.add('n3-sh'); setTimeout(() => el.classList.remove('n3-sh'), 300); beep([160]); msg = drew ? 'You can only play the card you just drew, or pass.' : 'That card does not match the colour or the symbol.'; return draw(); }
      if (st.hands[0][i].v === 13) { picking = i; msg = 'Pick a colour for the rainbow card.'; return draw(); }
      humanPlay(i, -1);
    };
    q('#n3-cc-k').onclick = () => {
      if (over || lock || st.cur !== 0 || picking >= 0 || drew) return;
      if (!ccTake(st, 0, 1)) { msg = 'The deck is empty. You pass.'; st.cur = ccNext(st, 1); return advance(); }
      drew = true; const i = st.hands[0].length - 1;
      if (playable(i)) { msg = 'You drew a card you can play. Play it, or pass.'; beep([300]); return draw(); }
      msg = 'You drew a card but cannot play it.'; drew = false; st.cur = ccNext(st, 1); advance();
    };
    q('#n3-cc-n').onclick = colourCards;
    if (window.KAuto) KAuto.make({ host: '#n3-cc', alive: () => hasRoot('n3-cc'), step: () => {
      if (over) return 'stop'; if (lock || st.cur !== 0) return false;
      if (picking >= 0) { const i = picking; picking = -1; humanPlay(i, ccBestCol(st.hands[0])); return true; }
      const a = ccAi(st, 0), last = st.hands[0].length - 1;
      if (a && (!drew || a.idx === last)) { humanPlay(a.idx, a.col); return true; }
      if (drew) { q('#n3-cc-pass').click(); return true; }
      q('#n3-cc-k').click(); return true; } });
    window.N3T.cc = { st: () => st, over: () => over };
    draw(); if (st.cur !== 0) next();
  }

  // ===== 5. Trick Takers
  function trickTakers() {
    clearTimers(); css();
    const NAMES = ['You', 'West 🤖', 'North 🤖', 'East 🤖'], HANDS = 5; let hn = 0, hands = [], trick = [], totals = [0, 0, 0, 0], tw = [0, 0, 0, 0], turn = 0, lead = 0, msg = '', lock = false, over = false, between = false;
    app.innerHTML = `<div class="n3-box" id="n3-tt"><h1>Trick Takers ♠️</h1><div class="n3-ins">Four players, 13 cards each. Play one card each turn and follow the suit that was led if you can. The highest card of the led suit wins the trick (Ace is highest). Most tricks after 5 hands wins!</div>
      <div class="n3-st" id="n3-tt-s"></div><div class="n3-felt"><div class="n3-tt" id="n3-tt-b"></div></div><div class="n3-hand" id="n3-tt-h"></div><div class="n3-pl" id="n3-tt-t"></div>
      <div class="n3-row">${btn('n3-tt-x', 'Next hand ▶', 'style="display:none"')}${btn('n3-tt-n', '🔄 New game')}</div></div>`;
    const legalNow = () => ttLegal(hands[0], trick.length ? trick[0].c.s : null);
    const draw = () => {
      if (!hasRoot('n3-tt')) return; const seat = [null, 3, 1, 5, 7];
      const cell = p => { const c = trick.find(t => t.p === p); return `<div><div class="n3-sm">${NAMES[p]} · ${hands[p].length} left · tricks ${tw[p]}</div>${c ? cd(c.c, '', '', true) : '<div class="n3-em"></div>'}</div>`; };
      const cells = Array(9).fill('<div></div>'); cells[1] = cell(2); cells[3] = cell(1); cells[5] = cell(3); cells[7] = cell(0);
      cells[4] = `<div class="n3-st">Hand ${Math.min(hn, HANDS)} of ${HANDS}</div>`; q('#n3-tt-b').innerHTML = cells.join('');
      const ok = new Set(turn === 0 && !lock && !over && !between ? legalNow() : hands[0].map((_, i) => i));
      q('#n3-tt-h').innerHTML = hands[0].map((c, i) => cd(c, ok.has(i) ? '' : 'dim', `data-i="${i}"`, true)).join('');
      q('#n3-tt-s').textContent = msg;
      q('#n3-tt-t').innerHTML = NAMES.map((n, i) => `<span class="${i === 0 ? 'me' : ''}">${n}: ${totals[i] + tw[i]}</span>`).join('');
    };
    const startHand = () => {
      hn++; hands = ttDeal(); trick = []; tw = [0, 0, 0, 0]; lead = (hn - 1) % 4; turn = lead; between = false; lock = false; q('#n3-tt-x').style.display = 'none';
      msg = turn === 0 ? 'You lead. Play any card.' : NAMES[turn] + ' leads.'; draw(); if (turn !== 0) cpuSoon();
    };
    const cpuSoon = () => { lock = true; draw(); later(cpuPlay, 800); };
    const play = (p, i) => { trick.push({ p, c: hands[p].splice(i, 1)[0] }); beep([300 + p * 40]); turn = (p + 1) % 4; };
    const settle = () => {
      if (trick.length < 4) { if (turn === 0) { lock = false; const ls = SU[trick[0].c.s]; msg = 'Your turn. Follow ' + ls + ' if you can.'; draw(); } else cpuSoon(); return; }
      lock = true; const w = ttWinner(trick); msg = NAMES[w] + (w === 0 ? ' win' : ' wins') + ' the trick with ' + nm(trick.find(t => t.p === w).c) + '.'; draw();
      later(() => {
        if (!hasRoot('n3-tt')) return; tw[w]++; trick = []; lead = w; turn = w;
        if (!hands[0].length) return endHand();
        if (w === 0) { lock = false; msg = 'You won it, so you lead. Play any card.'; draw(); } else { msg = NAMES[w] + ' leads.'; cpuSoon(); }
      }, 1300);
    };
    const endHand = () => {
      totals = totals.map((t, i) => t + tw[i]); tw = [0, 0, 0, 0]; between = true; lock = false; const tx = NAMES.map((n, i) => `${n.replace(' 🤖', '')} ${totals[i]}`).join(' · ');
      if (hn >= HANDS) { over = true; const top = Math.max(...totals), mine = totals[0] === top; msg = (mine ? '🎉 You finished top! ' : '😮 Not this time. ') + tx; draw(); if (mine) win('You won the tricks game!'); else beep([200, 150]); return; }
      msg = 'Hand over. Total tricks: ' + tx; draw(); q('#n3-tt-x').style.display = '';
    };
    const cpuPlay = () => { if (!hasRoot('n3-tt') || over) return; const p = turn; if (p === 0) { lock = false; return draw(); } play(p, ttAi(hands[p], trick)); settle(); };
    q('#n3-tt-h').onclick = e => {
      const el = e.target.closest('[data-i]'); if (!el || lock || over || between || turn !== 0) return; const i = +el.dataset.i;
      if (!legalNow().includes(i)) { el.classList.add('n3-sh'); setTimeout(() => el.classList.remove('n3-sh'), 300); beep([160]); msg = 'You must follow suit: play a ' + SU[trick[0].c.s] + ' card.'; return draw(); }
      play(0, i); lock = true; settle();
    };
    q('#n3-tt-x').onclick = startHand; q('#n3-tt-n').onclick = trickTakers;
    if (window.KAuto) KAuto.make({ host: '#n3-tt', alive: () => hasRoot('n3-tt'), step: () => {
      if (over) return 'stop'; if (between) { startHand(); return true; }
      if (lock || turn !== 0) return false;
      const ok = legalNow(); let i = ttAi(hands[0], trick); if (!ok.includes(i)) i = ok[0];
      play(0, i); lock = true; settle(); return true; } });
    window.N3T.tt = { hands: () => hands, totals: () => totals, over: () => over };
    startHand();
  }

  // ===== 6. Rummy Run
  function rummy() {
    clearTimers(); css();
    let stock = shuffle(mk52()), hands = [[], []], disc = [], phase = 'draw', sel = -1, took = null, hint = null, msg = 'Your turn: draw a card from the deck or the discard pile.', turns = 0, over = false;
    for (let k = 0; k < 10; k++) { hands[0].push(stock.pop()); hands[1].push(stock.pop()); } disc.push(stock.pop());
    app.innerHTML = `<div class="n3-box" id="n3-rm"><h1>Rummy Run 🃏</h1><div class="n3-ins">Make all your cards into sets (3 or 4 of the same number) or runs (3 or more in a row in one suit). Each turn draw one card, then throw one away. Be first to have every card in a set or run! Green cards are already good.</div>
      <div class="n3-st" id="n3-rm-s"></div><div class="n3-felt"><div class="n3-sm" id="n3-rm-c"></div><div class="n3-row" style="margin:4px 0"><div id="n3-rm-k"></div><div id="n3-rm-d"></div></div></div>
      <div class="n3-hand" id="n3-rm-h"></div><div class="n3-row">${btn('n3-rm-x', 'Throw away', 'disabled')}${btn('n3-rm-hint', '💡 Hint')}${btn('n3-rm-n', '🔄 New game')}</div></div>`;
    const order = () => { const sc = rmScore(hands[0]), g = sc.groups, inG = new Set(g.flat()), out = []; g.forEach(gr => gr.map(i => hands[0][i]).sort((a, b) => a.s - b.s || a.r - b.r).forEach(c => out.push(c))); hands[0].filter((_, i) => !inG.has(i)).sort((a, b) => a.s - b.s || a.r - b.r).forEach(c => out.push(c)); hands[0] = out; return new Set([...Array(inG.size).keys()]); };
    let goodSet = order();
    const draw = () => {
      if (!hasRoot('n3-rm')) return; const mine = phase === 'discard' && !over;
      if (sel >= hands[0].length) sel = -1;
      q('#n3-rm-s').textContent = msg; q('#n3-rm-c').textContent = `Computer has ${hands[1].length} cards · Deck ${stock.length} · Turn ${Math.ceil(turns / 2) + 1}`;
      q('#n3-rm-k').innerHTML = cdBack('', 'id="n3-rm-dk" aria-label="Draw from the deck" style="cursor:pointer;' + (hint && hint.src === 'deck' ? 'box-shadow:0 0 0 3px #40c057' : '') + '"');
      q('#n3-rm-d').innerHTML = disc.length ? cd(disc[disc.length - 1], hint && hint.src === 'disc' ? 'hint' : '', 'id="n3-rm-dp" aria-label="Take the top discard"', true) : '<div class="n3-em"></div>';
      const inG = goodSet;
      q('#n3-rm-h').innerHTML = hands[0].map((c, i) => cd(c, (inG.has(i) ? 'good ' : '') + (i === sel ? 'sel ' : '') + (hint && hint.card === i ? 'hint' : ''), `data-i="${i}"`, true)).join('');
      const b = q('#n3-rm-x'); b.disabled = !(mine && sel >= 0);
      if (mine && sel >= 0) { const rest = hands[0].filter((_, i) => i !== sel); b.textContent = rmScore(rest).covered === rest.length ? '🏁 Go out!' : 'Throw away'; } else b.textContent = 'Throw away';
    };
    const refill = () => { if (!stock.length && disc.length > 1) { const top = disc.pop(); stock = shuffle(disc); disc = [top]; } };
    const finishGame = (who, why) => {
      over = true; phase = 'over'; hint = null;
      if (who === 0) { msg = '🎉 ' + why; draw(); win('You went out! Rummy!'); } else if (who === 1) { msg = '😮 ' + why + ' Press New game.'; beep([200, 150]); draw(); } else { msg = why; draw(); }
    };
    const timeUp = () => { const a = rmDead(hands[0]), b = rmDead(hands[1]); if (a < b) finishGame(0, `Time is up. You hold ${a} points of loose cards, the computer ${b}. You win!`); else if (b < a) finishGame(1, `Time is up. You hold ${a} points of loose cards, the computer ${b}. The computer wins.`); else finishGame(2, 'Time is up and it is a draw.'); };
    const cpu = () => {
      if (!hasRoot('n3-rm') || over) return; const h = hands[1], top = disc[disc.length - 1]; let text;
      const cur = rmScore(h).sc, take = rmDiscard(h.concat([top]), h.length);
      if (take.full || take.sc > cur + 10) { disc.pop(); h.push(top); text = 'Computer took your ' + nm(top) + ' and '; const d = rmDiscard(h, h.length - 1); const c = h.splice(d.i, 1)[0]; disc.push(c); if (d.full) { hands[1] = h; return finishGame(1, 'The computer went out!'); } text += 'threw ' + nm(c) + '.'; }
      else { refill(); if (!stock.length) { text = 'The deck is empty.'; } else { h.push(stock.pop()); const d = rmDiscard(h, -1); const c = h.splice(d.i, 1)[0]; disc.push(c); if (d.full) return finishGame(1, 'The computer went out!'); text = 'Computer drew from the deck and threw ' + nm(c) + '.'; } }
      turns++; phase = 'draw'; msg = text + ' Your turn.'; if (turns >= 50) return timeUp(); draw();
    };
    const humanDrew = (c, fromDisc) => { took = fromDisc ? c : null; goodSet = order(); phase = 'discard'; sel = -1; hint = null; msg = 'You got ' + nm(c) + '. Tap a card to throw away.'; draw(); };
    q('#n3-rm-k').onclick = () => { if (phase !== 'draw' || over) return; refill(); if (!stock.length) { msg = 'The deck is empty. Take the discard.'; return draw(); } const c = stock.pop(); hands[0].push(c); beep([330]); humanDrew(c, false); };
    q('#n3-rm-d').onclick = () => { if (phase !== 'draw' || over || !disc.length) return; const c = disc.pop(); hands[0].push(c); beep([330]); humanDrew(c, true); };
    q('#n3-rm-h').onclick = e => { const el = e.target.closest('[data-i]'); if (!el || phase !== 'discard' || over) return; const i = +el.dataset.i; sel = sel === i ? -1 : i; hint = null; draw(); };
    q('#n3-rm-x').onclick = () => {
      if (phase !== 'discard' || over || sel < 0) return; const c = hands[0][sel];
      if (c === took) { msg = 'You cannot throw back the card you just took. Choose another.'; return draw(); }
      hands[0].splice(sel, 1); disc.push(c); sel = -1; hint = null; beep([260]); goodSet = order();
      if (rmScore(hands[0]).covered === hands[0].length) return finishGame(0, 'You went out with every card in a set or run!');
      turns++; if (turns >= 50) return timeUp(); phase = 'cpu'; msg = 'You threw ' + nm(c) + '. Computer is thinking...'; draw(); later(cpu, 1000);
    };
    q('#n3-rm-hint').onclick = () => {
      if (over) return;
      if (phase === 'draw') { const cur = rmScore(hands[0]).sc, top = disc[disc.length - 1], take = rmDiscard(hands[0].concat([top]), hands[0].length); if (take.full || take.sc > cur + 10) { hint = { src: 'disc' }; msg = 'Hint: the top discard (' + nm(top) + ') helps you. Take it!'; } else { hint = { src: 'deck' }; msg = 'Hint: the discard does not help. Draw from the deck.'; } }
      else if (phase === 'discard') { const tookIdx = hands[0].indexOf(took), d = rmDiscard(hands[0], tookIdx); hint = { card: d.i }; msg = 'Hint: throw away the green-outlined ' + nm(hands[0][d.i]) + '.'; }
      draw();
    };
    q('#n3-rm-n').onclick = rummy;
    if (window.KAuto) KAuto.make({ host: '#n3-rm', alive: () => hasRoot('n3-rm'), step: () => {
      if (over) return 'stop';
      if (phase === 'draw') { const cur = rmScore(hands[0]).sc, top = disc[disc.length - 1], take = rmDiscard(hands[0].concat([top]), hands[0].length); q(take.full || take.sc > cur + 10 ? '#n3-rm-d' : '#n3-rm-k').click(); return true; }
      if (phase === 'discard') { const d = rmDiscard(hands[0], hands[0].indexOf(took)); sel = d.i; draw(); q('#n3-rm-x').click(); return true; }
      return false; } });
    window.N3T.rm = { hands: () => hands, phase: () => phase, over: () => over, disc: () => disc };
    draw();
  }

  // ===== 7. Pool Table
  let POOLM = 'cpu';
  function pool() {
    clearTimers(); css();
    const balls = poolNew(), OX = 20, OY = 20; let shots = 0, cshots = 0, mine = 0, theirs = 0, turn = 0, shooter = 0, moving = false, aim = null, pot = 0, scratch = false, over = false, msg = '', power = 0;
    app.innerHTML = `<div class="n3-box" id="n3-pl"><h1>Pool Table 🎱</h1><div class="n3-ins">Press on the table and drag away from the white ball, like pulling back a catapult. The further you drag, the harder the shot. Let go to shoot. Pot all 7 coloured balls in the pockets!</div>
      <div class="n3-row">${btn('n3-pl-m1', 'Practice')}${btn('n3-pl-m2', 'vs Computer')}</div><div class="n3-st" id="n3-pl-s"></div><div class="n3-sm" id="n3-pl-i"></div>
      <canvas class="n3-pool" id="n3-pl-c" width="640" height="340" aria-label="Pool table"></canvas><div class="n3-row">${btn('n3-pl-n', '🔄 New game')}</div></div>`;
    q('#n3-pl-m1').className = 'n3-b' + (POOLM === 'practice' ? ' on' : ''); q('#n3-pl-m2').className = 'n3-b' + (POOLM === 'cpu' ? ' on' : '');
    q('#n3-pl-m1').onclick = () => { POOLM = 'practice'; pool(); }; q('#n3-pl-m2').onclick = () => { POOLM = 'cpu'; pool(); };
    const cv = q('#n3-pl-c'), ctx = cv.getContext('2d'), cue = balls[0], left = () => balls.filter(b => b.n && b.in).length;
    const info = () => {
      q('#n3-pl-i').textContent = POOLM === 'practice' ? `Shots: ${shots}   ·   Balls left: ${left()}` : `You: ${mine} potted, ${shots} shots   ·   Computer: ${theirs} potted, ${cshots} shots   ·   Balls left: ${left()}`;
      q('#n3-pl-s').textContent = msg || (over ? '' : moving ? 'Rolling...' : (POOLM === 'cpu' && turn === 1) ? 'Computer is lining up a shot...' : 'Your shot: drag away from the white ball.');
    };
    const draw = () => {
      if (!hasRoot('n3-pl')) return;
      ctx.fillStyle = '#5b3a1d'; ctx.fillRect(0, 0, 640, 340); ctx.fillStyle = '#2f9e44'; ctx.fillRect(OX - 6, OY - 6, PW + 12, PH + 12); ctx.strokeStyle = '#1f7a33'; ctx.lineWidth = 3; ctx.strokeRect(OX, OY, PW, PH);
      ctx.fillStyle = '#111'; PPK.forEach(p => { ctx.beginPath(); ctx.arc(OX + p[0], OY + p[1], p[2], 0, 6.2832); ctx.fill(); });
      if (aim && !moving) {
        const dx = cue.x - aim.x, dy = cue.y - aim.y, len = Math.hypot(dx, dy);
        if (len > 4) { const ux = dx / len, uy = dy / len, pw = Math.min(1, Math.max(0, (len - 10) / 120)); let t = 40 + pw * 220;
          for (const b of balls) { if (!b.in || b === cue) continue; const fx = b.x - cue.x, fy = b.y - cue.y, pr = fx * ux + fy * uy; if (pr <= 0) continue; const d2 = fx * fx + fy * fy - pr * pr; if (d2 < 4 * PR * PR) { const tt = pr - Math.sqrt(4 * PR * PR - d2); if (tt > 0 && tt < t) t = tt; } }
          ctx.setLineDash([6, 6]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(OX + cue.x, OY + cue.y); ctx.lineTo(OX + cue.x + ux * t, OY + cue.y + uy * t); ctx.stroke(); ctx.setLineDash([]);
          ctx.strokeStyle = '#e8b25c'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); const s0 = PR + 4 + pw * 40; ctx.moveTo(OX + cue.x - ux * s0, OY + cue.y - uy * s0); ctx.lineTo(OX + cue.x - ux * (s0 + 110), OY + cue.y - uy * (s0 + 110)); ctx.stroke(); power = Math.round(pw * 100);
          ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.fillText('Power ' + power + '%', OX + 8, OY + PH - 8); }
      }
      for (const b of balls) { if (!b.in) continue; ctx.fillStyle = PCOL[b.n]; ctx.beginPath(); ctx.arc(OX + b.x, OY + b.y, PR, 0, 6.2832); ctx.fill(); ctx.strokeStyle = '#0006'; ctx.lineWidth = 1; ctx.stroke();
        if (b.n) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(OX + b.x, OY + b.y, PR * 0.5, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#111'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.n, OX + b.x, OY + b.y + 0.5); } }
    };
    const end = () => {
      over = true;
      if (POOLM === 'practice') { msg = `🎉 Table cleared in ${shots} shots!`; win(`You cleared the table in ${shots} shots!`); }
      else if (mine > theirs) { msg = `🎉 You win ${mine} to ${theirs}!`; win('You beat the computer!'); } else { msg = `😮 The computer wins ${theirs} to ${mine}. Press New game!`; beep([200, 150]); }
      info();
    };
    const settle = () => {
      moving = false; let txt = '';
      if (scratch) { poolSpot(balls); scratch = false; txt = 'Scratch! The white ball went in. '; if (POOLM === 'practice') shots++; }
      if (POOLM === 'cpu') { if (shooter === 0) mine += pot; else theirs += pot; }
      txt += pot ? `${pot} ball${pot > 1 ? 's' : ''} potted! ` : (POOLM === 'cpu' ? 'No pot. ' : 'No pot. ');
      if (!left()) return end();
      if (POOLM === 'cpu') { const again = pot > 0 && !txt.startsWith('Scratch'); turn = again ? shooter : 1 - shooter; txt += turn === 0 ? 'Your turn.' : (shooter === 1 ? 'Computer shoots again.' : 'Computer\'s turn.'); }
      msg = txt; info(); if (POOLM === 'cpu' && turn === 1) later(cpuShot, 1000); else later(() => { if (!moving) { msg = ''; info(); } }, 2500);
    };
    const fire = (ang, pw, who) => { if (moving || over) return false; shooter = who; pot = 0; scratch = false; if (who === 0) shots++; else cshots++; poolShoot(balls, ang, pw); moving = true; msg = ''; beep([220]); info(); return true; };
    const cpuShot = () => { if (!hasRoot('n3-pl') || over || moving) return; const a = poolAi(balls, 0.015); msg = 'Computer shoots...'; fire(a.ang, a.pow, 1); };
    const tick = () => {
      if (!hasRoot('n3-pl')) return;
      if (moving) { for (let k = 0; k < 1; k++) { const p = poolStep(balls); p.forEach(b => { if (b.n === 0) scratch = true; else pot++; if (b.n) beep([500 + b.n * 60]); }); } if (!poolMoving(balls)) settle(); else if (balls.some(b => !b.in)) info(); }
      draw();
    };
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * 640 / r.width - OX, y: (e.clientY - r.top) * 340 / r.height - OY }; };
    const canAim = () => !moving && !over && !(POOLM === 'cpu' && turn !== 0);
    cv.onpointerdown = e => { if (!canAim()) return; e.preventDefault(); aim = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (x) { } };
    cv.onpointermove = e => { if (aim) { e.preventDefault(); aim = pos(e); } };
    cv.onpointerup = e => { if (!aim) return; const p = pos(e), dx = cue.x - p.x, dy = cue.y - p.y, len = Math.hypot(dx, dy); aim = null; if (len < 12) { msg = 'Drag further away from the white ball to shoot.'; return info(); } fire(Math.atan2(dy, dx), Math.min(1, (len - 10) / 120), 0); };
    cv.onpointercancel = () => { aim = null; };
    q('#n3-pl-n').onclick = pool;
    if (window.KAuto) KAuto.make({ host: '#n3-pl', alive: () => hasRoot('n3-pl'), step: () => {
      if (over) return 'stop'; if (!canAim()) return false;
      const a = poolAi(balls, 0.03); msg = ''; return fire(a.ang, a.pow, 0); } });
    window.N3T.pool = { balls, shoot: (a, p) => fire(a, p, turn === 0 || POOLM === 'practice' ? 0 : 1), ai: () => poolAi(balls, 0.02), st: () => ({ shots, cshots, mine, theirs, turn, moving, over, left: left(), mode: POOLM, msg }) };
    every(tick, 16); info(); draw();
  }

  // ===== 8. Property Trader
  let PTN = 1;
  function trader() {
    clearTimers(); css();
    const st = ptNew(PTN + 1), NAMES = ['You', 'Robo 1', 'Robo 2', 'Robo 3'], OC = ['#1c7ed6', '#e03131', '#2f9e44', '#ae3ec9'], FACE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    let phase = 'roll', dice = [0, 0], log = ['Pretend money only! Press Roll to start.'], over = false, info = '', pend = false;
    const GRID = [...Array(7).keys()].map(c => [0, c]).concat([1, 2, 3, 4, 5, 6].map(r => [r, 6]), [5, 4, 3, 2, 1, 0].map(c => [6, c]), [5, 4, 3, 2, 1].map(r => [r, 0]));
    app.innerHTML = `<div class="n3-box" id="n3-pt"><h1>Property Trader 🏘️</h1><div class="n3-ins">A pretend-money family game. Roll two dice and walk round the loop. Buy streets with play money. Other players pay you rent when they land there, and double rent if you own the whole colour. Passing START pays $200. After ${PT_ROUNDS} rounds the richest player wins. Run out of money and you are bankrupt!</div>
      <div class="n3-row"><span>Computer players:</span>${[1, 2, 3].map(k => btn('n3-pt-p' + k, String(k), 'data-k="' + k + '"')).join('')}</div>
      <div class="n3-felt"><div class="n3-bd" id="n3-pt-b"></div></div><div class="n3-sm" id="n3-pt-i"></div><div class="n3-pl" id="n3-pt-p"></div><div class="n3-log" id="n3-pt-l"></div><div class="n3-row" id="n3-pt-x"></div><div class="n3-row">${btn('n3-pt-n', '🔄 New game')}</div></div>`;
    qa('[data-k]').forEach(b => { b.className = 'n3-b' + (+b.dataset.k === PTN ? ' on' : ''); b.onclick = () => { PTN = +b.dataset.k; trader(); }; });
    const be = p => p === 0 ? 'are' : 'is', say = t => { log.unshift(t); if (log.length > 4) log.pop(); };
    const draw = () => {
      if (!hasRoot('n3-pt')) return;
      const cells = [];
      PT_SQ.forEach((s, i) => { const [r, c] = GRID[i], o = st.owner[i], here = st.pos.map((p, k) => p === i && !st.out[k] ? PT_TOK[k] : '').join('');
        cells.push(`<div class="n3-sq ${st.pos[st.cur] === i && !over ? 'cur' : ''}" data-sq="${i}" style="grid-area:${r + 1}/${c + 1};${o >= 0 ? 'border-color:' + OC[o] : ''}"><span class="cb" style="${s.k === 'p' ? 'background:' + PT_COL[s.g] : ''}">${o >= 0 ? PT_TOK[o] : ''}</span><span class="ic">${s.k === 'p' ? '$' + s.pr : s.ic}</span><span class="tk">${here}</span></div>`); });
      cells.push(`<div style="grid-area:2/2/7/7;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-weight:800"><div style="font-size:clamp(13px,4vw,18px)">Round ${Math.min(st.round, PT_ROUNDS)} of ${PT_ROUNDS}</div><div style="font-size:clamp(34px,11vw,54px)">${dice[0] ? FACE[dice[0] - 1] + FACE[dice[1] - 1] : '🎲'}</div><div style="font-size:clamp(12px,3.4vw,15px)">${over ? 'Game over' : NAMES[st.cur] + ' to play'}</div></div>`);
      q('#n3-pt-b').innerHTML = cells.join(''); q('#n3-pt-i').textContent = info || 'Tap any square to read about it.';
      q('#n3-pt-p').innerHTML = st.cash.map((c, i) => `<span class="${i === st.cur && !over ? 'me' : ''} ${st.out[i] ? 'out' : ''}" style="border-left:6px solid ${OC[i]}">${PT_TOK[i]} ${NAMES[i]}: $${c}</span>`).join('');
      q('#n3-pt-l').innerHTML = log.map(t => '<div>' + t + '</div>').join('');
      const x = q('#n3-pt-x');
      if (over) x.innerHTML = '';
      else if (phase === 'roll' && st.cur === 0) x.innerHTML = '<button class="n3-b" id="n3-pt-r" type="button" style="font-size:22px;min-height:54px">🎲 Roll the dice</button>';
      else if (phase === 'buy') { const s = PT_SQ[st.pos[0]]; x.innerHTML = `<button class="n3-b" id="n3-pt-y" type="button">Buy ${s.n} for $${s.pr}</button><button class="n3-b" id="n3-pt-s" type="button">Skip</button>`; }
      else x.innerHTML = '';
      const r = q('#n3-pt-r'), y = q('#n3-pt-y'), sk = q('#n3-pt-s'); if (r) r.onclick = roll; if (y) y.onclick = () => { buy(0); endTurn(); }; if (sk) sk.onclick = () => { say('You skipped ' + PT_SQ[st.pos[0]].n + '.'); endTurn(); };
    };
    const buy = p => { const sq = st.pos[p], s = PT_SQ[sq]; st.cash[p] -= s.pr; st.owner[sq] = p; say(`${NAMES[p]} bought ${s.n} for $${s.pr}.`); beep([500, 650]); };
    const bust = p => { say(`💥 ${NAMES[p]} ran out of money and ${be(p)} bankrupt! Their streets go back to the bank.`); beep([200, 150]); };
    const land = (p, depth) => {
      const sq = st.pos[p], s = PT_SQ[sq]; let wait = false;
      if (s.k === 'p') {
        const o = st.owner[sq];
        if (o < 0) { if (p === 0) { if (st.cash[0] >= s.pr) { say(`You landed on ${s.n}. It costs $${s.pr}. Buy it?`); phase = 'buy'; wait = true; } else say(`You landed on ${s.n} but you cannot afford $${s.pr}.`); } else if (ptBuyAi(st, p, sq)) buy(p); else say(`${NAMES[p]} landed on ${s.n} and did not buy.`); }
        else if (o === p) say(`${NAMES[p]} landed on ${s.n}, which they own.`);
        else { const rent = ptRent(st, sq), b = ptPay(st, p, o, rent); say(`${NAMES[p]} paid $${rent} rent to ${NAMES[o]} for ${s.n}.`); if (b) bust(p); }
      } else if (s.k === 't') { const b = ptPay(st, p, -1, s.amt); say(`${NAMES[p]} paid $${s.amt} at the bake sale.`); if (b) bust(p); }
      else if (s.k === 'c') {
        const c = pick(PT_CH); say(`❓ ${NAMES[p]}: ${c[0]}`);
        if (typeof c[1] === 'number') { if (c[1] > 0) st.cash[p] += c[1]; else if (ptPay(st, p, -1, -c[1])) bust(p); }
        else if (c[1] === 'go') { st.pos[p] = 0; st.cash[p] += 200; }
        else if (depth < 1) { const bonus = ptMove(st, p, c[1] === 'f3' ? 3 : -2); if (bonus) say(`${NAMES[p]} passed START and collected $200.`); if (PT_SQ[st.pos[p]].k !== 'c') return land(p, depth + 1); }
      } else if (s.k === 'r') say(`${NAMES[p]} ${be(p)} resting at ${s.n}. Nothing happens.`);
      else if (s.k === 's') say(`${NAMES[p]} ${be(p)} on START.`);
      return wait;
    };
    const turnOf = p => {
      const d1 = 1 + rnd(6), d2 = 1 + rnd(6); dice = [d1, d2]; const bonus = ptMove(st, p, d1 + d2); beep([300 + (d1 + d2) * 20]);
      say(`${NAMES[p]} rolled ${d1 + d2}.` + (bonus ? ' Passed START: +$200!' : '')); return land(p, 0);
    };
    const roll = () => { if (phase !== 'roll' || st.cur !== 0 || over) return; const wait = turnOf(0); if (wait) { draw(); return; } endTurn(); };
    const finish = () => {
      over = true; const w = ptAlive(st).map(i => [ptWorth(st, i), i]).sort((a, b) => b[0] - a[0]), top = w[0][0];
      const txt = w.map(a => `${NAMES[a[1]]} $${a[0]}`).join(', '), mineTop = !st.out[0] && ptWorth(st, 0) === top;
      say((mineTop ? '🎉 You are the richest! ' : '😮 The richest is ' + NAMES[w[0][1]] + '. ') + 'Money plus streets: ' + txt); info = ''; draw(); if (mineTop) win('You are the richest trader!'); else beep([200, 150]);
    };
    const endTurn = () => {
      phase = 'cpu'; let k = st.cur;
      do { k++; if (k >= st.n) { k = 0; st.round++; } } while (st.out[k] && ptAlive(st).length > 0);
      st.cur = k;
      if (ptAlive(st).length <= 1 || st.round > PT_ROUNDS) return finish();
      if (st.cur === 0) { phase = 'roll'; draw(); } else { draw(); later(cpuTurn, 1000); }
    };
    const cpuTurn = () => { if (!hasRoot('n3-pt') || over) return; turnOf(st.cur); endTurn(); };
    q('#n3-pt-b').onclick = e => { const el = e.target.closest('[data-sq]'); if (!el) return; const i = +el.dataset.sq, s = PT_SQ[i], o = st.owner[i]; info = s.k === 'p' ? `${s.n}: costs $${s.pr}, rent $${s.rent} (double with the whole colour). ${o >= 0 ? 'Owner: ' + NAMES[o] + '.' : 'For sale.'}` : `${s.n}${s.k === 'c' ? ': take a chance card.' : s.k === 's' ? ': pass here to collect $200.' : s.k === 'r' ? ': a free rest.' : '.'}`; draw(); };
    q('#n3-pt-n').onclick = trader;
    if (window.KAuto) KAuto.make({ host: '#n3-pt', alive: () => hasRoot('n3-pt'), step: () => {
      if (over) return 'stop';
      if (phase === 'roll' && st.cur === 0) { roll(); return true; }
      if (phase === 'buy' && st.cur === 0) { if (ptBuyAi(st, 0, st.pos[0])) { buy(0); endTurn(); } else { say('You skipped ' + PT_SQ[st.pos[0]].n + '.'); endTurn(); } return true; }
      return false; } });
    window.N3T.pt = { st: () => st, over: () => over, phase: () => phase };
    draw();
  }

  // ===== 9. Word Tiles
  let WTL = 'easy';
  function wordTiles() {
    clearTimers(); css();
    const bag = wtBag(), board = wtEmpty(), racks = [bag.splice(0, 7), bag.splice(0, 7)], score = [0, 0]; let first = true, pend = [], sel = -1, passes = 0, over = false, busy = false, msg = 'Your turn: make a word that covers the ★ in the middle.', hintPl = [], lastPl = [];
    app.innerHTML = `<div class="n3-box" id="n3-wt"><h1>Word Tiles 🔤</h1><div class="n3-ins">Tap a letter tile, then tap a square on the board. Make words in one line that join up with the tiles already there. Coloured squares give bonus points. Use all 7 tiles for 30 extra points!</div>
      <div class="n3-row"><span>Computer:</span>${btn('n3-wt-l1', 'Easy')}${btn('n3-wt-l2', 'Hard')}</div><div class="n3-st" id="n3-wt-s"></div><div class="n3-sm" id="n3-wt-i"></div>
      <div class="n3-wb" id="n3-wt-b"></div><div class="n3-rack" id="n3-wt-r"></div>
      <div class="n3-row">${btn('n3-wt-p', '✅ Play word')}${btn('n3-wt-c', '↩ Recall')}${btn('n3-wt-f', '🔀 Shuffle')}${btn('n3-wt-h', '💡 Hint')}</div>
      <div class="n3-row">${btn('n3-wt-w', '♻ Swap tiles')}${btn('n3-wt-x', 'Pass')}${btn('n3-wt-n', '🔄 New game')}</div></div>`;
    q('#n3-wt-l1').className = 'n3-b' + (WTL === 'easy' ? ' on' : ''); q('#n3-wt-l2').className = 'n3-b' + (WTL === 'hard' ? ' on' : '');
    q('#n3-wt-l1').onclick = () => { WTL = 'easy'; wordTiles(); }; q('#n3-wt-l2').onclick = () => { WTL = 'hard'; wordTiles(); };
    const inSet = (arr, r, c) => arr.find(p => p.r === r && p.c === c);
    const draw = () => {
      if (!hasRoot('n3-wt')) return; let h = '';
      for (let r = 0; r < 11; r++) for (let c = 0; c < 11; c++) {
        const L = board[r][c], pd = inSet(pend, r, c), pr = WT_PREM[r][c], ht = inSet(hintPl, r, c) ? ' hint' : '', ls = inSet(lastPl, r, c) ? ' last' : '';
        if (L) h += `<div class="n3-wc n3-wt${ls}" data-r="${r}" data-c="${c}">${L}<sub>${WT_V[L]}</sub></div>`;
        else if (pd) h += `<div class="n3-wc n3-wt pend" data-r="${r}" data-c="${c}" data-p="1">${pd.ch}<sub>${WT_V[pd.ch]}</sub></div>`;
        else h += `<div class="n3-wc ${pr}${ht}" data-r="${r}" data-c="${c}">${r === 5 && c === 5 ? '★' : pr}</div>`;
      }
      q('#n3-wt-b').innerHTML = h;
      q('#n3-wt-r').innerHTML = racks[0].map((l, i) => `<div class="n3-wt${pend.some(p => p.ri === i) ? ' gone' : ''}${sel === i ? ' sel' : ''}" data-ri="${i}">${l}<sub>${WT_V[l]}</sub></div>`).join('');
      q('#n3-wt-s').textContent = msg; q('#n3-wt-i').textContent = `You ${score[0]}  ·  Computer ${score[1]}  ·  Tiles in the bag ${bag.length}`;
      const dis = busy || over; ['p', 'c', 'f', 'h', 'x'].forEach(k => { q('#n3-wt-' + k).disabled = dis; }); q('#n3-wt-w').disabled = dis || bag.length < 7;
    };
    const refill = p => { while (racks[p].length < 7 && bag.length) racks[p].push(bag.pop()); };
    const finish = () => {
      over = true; const left0 = wtTotal(racks[0]), left1 = wtTotal(racks[1]);
      if (!racks[0].length) score[0] += left1; else if (!racks[1].length) score[1] += left0; score[0] -= left0; score[1] -= left1;
      const w = score[0] > score[1]; msg = (w ? `🎉 You win ${score[0]} to ${score[1]}!` : score[0] === score[1] ? `A draw at ${score[0]}!` : `😮 Computer wins ${score[1]} to ${score[0]}. Press New game!`) + ' (Tiles left over count against you.)'; draw(); if (w) win('You won at Word Tiles!'); else beep([200, 150]);
    };
    const place = (p, pl) => { pl.forEach(x => { board[x.r][x.c] = x.ch; }); first = false; };
    const cpuMove = () => {
      if (!hasRoot('n3-wt') || over) return; const mv = wtFind(board, racks[1], first); hintPl = []; let t;
      if (!mv.length) { passes++; if (bag.length >= 7) { bag.push(...racks[1]); racks[1] = []; shuffle(bag).forEach((l, i) => { bag[i] = l; }); refill(1); t = 'Computer swapped its tiles.'; } else t = 'Computer has no word and passes.'; lastPl = []; }
      else {
        const m = WTL === 'hard' ? mv[0] : mv[Math.min(mv.length - 1, rnd(5) + rnd(3))]; passes = 0; place(1, m.pl); lastPl = m.pl;
        m.pl.forEach(x => racks[1].splice(racks[1].indexOf(x.ch), 1)); refill(1); score[1] += m.score; t = `Computer played ${m.ev.words.map(w => w.w).join(' + ')} for ${m.score} points.`; beep([330]);
      }
      busy = false; msg = t + ' Your turn.';
      if (!racks[1].length && !bag.length || passes >= 4) return finish(); draw();
    };
    const toCpu = () => { busy = true; draw(); later(cpuMove, 1000); };
    q('#n3-wt-b').onclick = e => {
      const el = e.target.closest('[data-r]'); if (!el || busy || over) return; const r = +el.dataset.r, c = +el.dataset.c; hintPl = [];
      if (el.dataset.p) { pend = pend.filter(p => !(p.r === r && p.c === c)); return draw(); }
      if (board[r][c]) return; if (sel < 0) { msg = 'First tap one of your letter tiles below, then tap a square.'; return draw(); }
      pend.push({ r, c, ch: racks[0][sel], ri: sel }); sel = -1; msg = 'Tap Play word when you are ready.'; draw();
    };
    q('#n3-wt-r').onclick = e => { const el = e.target.closest('[data-ri]'); if (!el || busy || over) return; const i = +el.dataset.ri; if (pend.some(p => p.ri === i)) return; sel = sel === i ? -1 : i; draw(); };
    q('#n3-wt-p').onclick = () => {
      if (busy || over) return; const ev = wtEval(board, pend.map(p => ({ r: p.r, c: p.c, ch: p.ch })), WT_SET, first);
      if (!ev.ok) { msg = '❌ ' + ev.err; q('#n3-wt-b').classList.add('n3-sh'); setTimeout(() => q('#n3-wt-b') && q('#n3-wt-b').classList.remove('n3-sh'), 300); beep([160]); return draw(); }
      place(0, pend); lastPl = []; const used = pend.map(p => p.ri).sort((a, b) => b - a); used.forEach(i => racks[0].splice(i, 1)); refill(0); score[0] += ev.score; passes = 0; hintPl = [];
      msg = `You played ${ev.words.map(w => w.w).join(' + ')} for ${ev.score} points${ev.bingo ? ' (all 7 tiles: +30!)' : ''}.`; pend = []; sel = -1; beep([523, 659]);
      if (!racks[0].length && !bag.length) return finish(); toCpu();
    };
    q('#n3-wt-c').onclick = () => { pend = []; sel = -1; hintPl = []; msg = 'Tiles returned.'; draw(); };
    q('#n3-wt-f').onclick = () => { pend = []; sel = -1; racks[0] = shuffle(racks[0]); draw(); };
    q('#n3-wt-h').onclick = () => { const mv = wtFind(board, racks[0], first); if (!mv.length) { msg = 'I cannot see a word. Try Swap tiles or Pass.'; hintPl = []; } else { pend = []; sel = -1; hintPl = mv[0].pl; const p = mv[0].pl[0]; msg = `Hint: try ${mv[0].word} for ${mv[0].score} points. The green squares show where.`; } draw(); };
    q('#n3-wt-w').onclick = () => { if (bag.length < 7) return; pend = []; sel = -1; bag.push(...racks[0]); racks[0] = []; const b2 = shuffle(bag); bag.length = 0; bag.push(...b2); refill(0); passes++; msg = 'You swapped your tiles.'; lastPl = []; if (passes >= 4) return finish(); toCpu(); };
    q('#n3-wt-x').onclick = () => { pend = []; sel = -1; passes++; msg = 'You passed.'; lastPl = []; hintPl = []; if (passes >= 4) return finish(); toCpu(); };
    q('#n3-wt-n').onclick = wordTiles;
    if (window.KAuto) KAuto.make({ host: '#n3-wt', alive: () => hasRoot('n3-wt'), step: () => {
      if (over) return 'stop'; if (busy) return false;
      const mv = wtFind(board, racks[0], first);
      if (!mv.length) { q(bag.length >= 7 ? '#n3-wt-w' : '#n3-wt-x').click(); return true; }
      const m = mv[Math.min(mv.length - 1, rnd(3))], used = new Set();
      pend = m.pl.map(p => { const ri = racks[0].findIndex((l, i) => l === p.ch && !used.has(i)); used.add(ri); return { r: p.r, c: p.c, ch: p.ch, ri }; }); draw(); q('#n3-wt-p').click(); return true; } });
    window.N3T.wt = { board: () => board, rack: () => racks[0], first: () => first, over: () => over, score: () => score.slice(), bag: () => bag.length, auto: () => { const mv = wtFind(board, racks[0], first); if (!mv.length) { q('#n3-wt-x').click(); return 'pass'; } const used = new Set(); pend = mv[0].pl.map(p => { const ri = racks[0].findIndex((l, i) => l === p.ch && !used.has(i)); used.add(ri); return { r: p.r, c: p.c, ch: p.ch, ri }; }); draw(); q('#n3-wt-p').click(); return mv[0].word; }, setPend: p => { pend = p; draw(); } };
    draw();
  }

  reg(4, ['🕷️', 'Spider Solitaire', 'Build runs from King to Ace', '#2b8a3e', spider]);
  reg(4, ['🃏', 'Free Cells', 'Solitaire with four spare cells', '#1c7ed6', freecell]);
  reg(6, ['🂡', 'Pair Solitaire', 'Play one higher or one lower', '#e8590c', pairSol]);
  reg(6, ['🎴', 'Colour Cards', 'Match colours and symbols', '#e03131', colourCards]);
  reg(6, ['♠️', 'Trick Takers', 'Win tricks against three players', '#495057', trickTakers]);
  reg(6, ['🂮', 'Rummy Run', 'Make sets and runs, then go out', '#9c36b5', rummy]);
  reg(6, ['🎱', 'Pool Table', 'Drag, aim and pot the balls', '#0b7285', pool]);
  reg(6, ['🏘️', 'Property Trader', 'Pretend-money trading game', '#f08c00', trader]);
  reg(6, ['🔤', 'Word Tiles', 'Build words on the board', '#c2255c', wordTiles]);

})();
