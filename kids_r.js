(function () {
  const BAND = 6;
  // ENGINE START (pure rules and computer players, no DOM)
  // ---------- Mancala (Kalah). Pits 0-5 = human, 6 = human store, 7-12 = computer, 13 = computer store ----------
  const MK = {
    init() { const b = Array(14).fill(4); b[6] = b[13] = 0; return b; },
    own(p, i) { return p === 0 ? i < 6 : i >= 7 && i < 13; },
    moves(b, p) { const o = p ? 7 : 0, r = []; for (let i = o; i < o + 6; i++) if (b[i] > 0) r.push(i); return r; },
    // Play pit for player p. Returns the new board, the pits sown into (in order), capture, game over, extra turn.
    play(b0, p, pit) {
      const b = b0.slice(), store = p ? 13 : 6, skip = p ? 6 : 13; let n = b[pit], i = pit; b[pit] = 0; const path = [];
      while (n > 0) { i = (i + 1) % 14; if (i === skip) continue; b[i]++; n--; path.push(i); }
      let cap = null;
      if (i !== store && MK.own(p, i) && b[i] === 1 && b[12 - i] > 0) { const c = b[12 - i] + 1; cap = { pit: i, opp: 12 - i, n: c }; b[store] += c; b[i] = 0; b[12 - i] = 0; }
      const over = MK.moves(b, 0).length === 0 || MK.moves(b, 1).length === 0;
      if (over) for (let k = 0; k < 6; k++) { b[6] += b[k]; b[k] = 0; b[13] += b[7 + k]; b[7 + k] = 0; }
      return { b, path, cap, over, extra: i === store && !over };
    },
  };
  function mmx(b, p, d, al, be) { // value for the computer (player 1 maximises) = store difference
    const ms = MK.moves(b, p).reverse();
    if (!ms.length || d === 0) return b[13] - b[6];
    let best = p ? -1e9 : 1e9;
    for (const m of ms) {
      const r = MK.play(b, p, m), v = r.over ? r.b[13] - r.b[6] : mmx(r.b, r.extra ? p : 1 - p, d - 1, al, be);
      if (p) { if (v > best) best = v; if (v > al) al = v; } else { if (v < best) best = v; if (v < be) be = v; }
      if (be <= al) break;
    }
    return best;
  }
  function mAi(b, p, lvl) {
    const ms = MK.moves(b, p); if (lvl === 0) return pick(ms);
    const st = p ? 13 : 6; let best = -1e9, bm = [];
    for (const m of ms) {
      const r = MK.play(b, p, m); let v;
      if (lvl === 1) v = (r.b[st] - b[st]) + (r.extra ? 3 : 0);
      else { v = r.over ? r.b[13] - r.b[6] : mmx(r.b, r.extra ? p : 1 - p, 10, -1e9, 1e9); if (!p) v = -v; }
      if (v > best) { best = v; bm = [m]; } else if (v === best) bm.push(m);
    }
    return pick(bm);
  }

  // ---------- Battleship ----------
  const BS_SHIPS = [['Carrier', 5], ['Battleship', 4], ['Cruiser', 3], ['Submarine', 3], ['Destroyer', 2]];
  function bsNew() { return { occ: Array.from({ length: 10 }, () => Array(10).fill(-1)), shots: Array.from({ length: 10 }, () => Array(10).fill(0)), ships: [] }; }
  function bsCells(r, c, len, h) { const a = []; for (let i = 0; i < len; i++) a.push(h ? [r, c + i] : [r + i, c]); return a; }
  function bsFits(bd, r, c, len, h) { return bsCells(r, c, len, h).every(([y, x]) => y >= 0 && y < 10 && x >= 0 && x < 10 && bd.occ[y][x] < 0); }
  function bsPlace(bd, r, c, h) {
    const sp = BS_SHIPS[bd.ships.length]; if (!sp || !bsFits(bd, r, c, sp[1], h)) return false;
    const cells = bsCells(r, c, sp[1], h), id = bd.ships.length; cells.forEach(([y, x]) => bd.occ[y][x] = id);
    bd.ships.push({ name: sp[0], len: sp[1], cells }); return true;
  }
  function bsUndo(bd) { const s = bd.ships.pop(); if (s) s.cells.forEach(([y, x]) => bd.occ[y][x] = -1); }
  function bsRandom(bd) { while (bd.ships.length) bsUndo(bd); while (bd.ships.length < BS_SHIPS.length) bsPlace(bd, rnd(10), rnd(10), rnd(2) === 0); }
  function bsSunk(bd, i) { return bd.ships[i].cells.every(([y, x]) => bd.shots[y][x] === 2); }
  function bsAllSunk(bd) { return bd.ships.length > 0 && bd.ships.every((s, i) => bsSunk(bd, i)); }
  function bsFire(bd, r, c) {
    if (bd.shots[r][c]) return null; const o = bd.occ[r][c];
    if (o < 0) { bd.shots[r][c] = 1; return { res: 'miss' }; }
    bd.shots[r][c] = 2; return bsSunk(bd, o) ? { res: 'sunk', ship: bd.ships[o] } : { res: 'hit', ship: bd.ships[o] };
  }
  function bsInfo(bd) {
    const dead = Array(100).fill(0), free = [], hits = [], sunk = bd.ships.map((s, i) => bsSunk(bd, i));
    for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
      const sh = bd.shots[r][c];
      if (sh === 0) free.push([r, c]); else if (sh === 1) dead[r * 10 + c] = 1;
      else if (sunk[bd.occ[r][c]]) dead[r * 10 + c] = 1; else hits.push([r, c]);
    }
    return { dead, free, hits, rem: bd.ships.filter((s, i) => !sunk[i]).map(s => s.len) };
  }
  // Next cell to shoot at on board bd (the human's fleet). Uses only what a player can see: misses, hits, sunk ships.
  function bsAi(bd, lvl) {
    const I = bsInfo(bd), free = I.free, hits = I.hits, N4 = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    const isFree = (r, c) => r >= 0 && r < 10 && c >= 0 && c < 10 && bd.shots[r][c] === 0;
    const isHit = (r, c) => r >= 0 && r < 10 && c >= 0 && c < 10 && bd.shots[r][c] === 2 && !I.dead[r * 10 + c];
    if (lvl === 0) {
      if (hits.length && rnd(100) < 35) { const n = []; hits.forEach(([r, c]) => N4.forEach(([a, b]) => isFree(r + a, c + b) && n.push([r + a, c + b]))); if (n.length) return pick(n); }
      return pick(free);
    }
    if (lvl === 1) {
      const line = [], nb = [];
      for (const [r, c] of hits) for (const [a, b] of N4) {
        if (isFree(r + a, c + b)) nb.push([r + a, c + b]);
        if (isHit(r + a, c + b)) { let y = r + a, x = c + b; while (isHit(y, x)) { y += a; x += b; } if (isFree(y, x)) line.push([y, x]); }
      }
      if (line.length) return pick(line); if (nb.length) return pick(nb);
      const par = free.filter(([r, c]) => (r + c) % 2 === 0); return pick(par.length ? par : free);
    }
    const P = Array(100).fill(0);
    for (const len of I.rem) for (const h of [true, false]) for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
      const cells = bsCells(r, c, len, h); if (!cells.every(([y, x]) => y < 10 && x < 10 && !I.dead[y * 10 + x])) continue;
      const k = cells.filter(([y, x]) => bd.shots[y][x] === 2).length, w = 1 + (k ? 40 * k * k : 0);
      cells.forEach(([y, x]) => { if (bd.shots[y][x] === 0) P[y * 10 + x] += w; });
    }
    let best = -1, bc = []; for (const [r, c] of free) { const v = P[r * 10 + c]; if (v > best) { best = v; bc = [[r, c]]; } else if (v === best) bc.push([r, c]); }
    return pick(bc);
  }

  // ---------- Dots and Boxes (5x5 boxes, 6x6 dots). Edge ids: horizontal r*5+c (0-29), vertical 30+r*6+c (30-59) ----------
  const DB_BE = [], DB_EB = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) DB_BE[r * 5 + c] = [r * 5 + c, (r + 1) * 5 + c, 30 + r * 6 + c, 30 + r * 6 + c + 1];
  for (let e = 0; e < 60; e++) DB_EB[e] = [];
  DB_BE.forEach((es, b) => es.forEach(e => DB_EB[e].push(b)));
  function dbNew() { return { e: Array(60).fill(0), side: Array(25).fill(0), own: Array(25).fill(0), sc: [0, 0, 0], free: 60 }; }
  function dbFree(s) { const f = []; for (let e = 0; e < 60; e++) if (!s.e[e]) f.push(e); return f; }
  function dbMove(s, e, p) {
    if (s.e[e]) throw new Error('edge taken'); s.e[e] = p; s.free--; const got = [];
    for (const b of DB_EB[e]) if (++s.side[b] === 4) { s.own[b] = p; s.sc[p]++; got.push(b); }
    return got;
  }
  function dbDone(s) { return s.sc[1] + s.sc[2] === 25; }
  function dbGrab(s, e) { // boxes a greedy opponent could take after edge e is drawn
    const side = s.side.slice(), ed = s.e.slice(); ed[e] = 1; let n = 0; for (const b of DB_EB[e]) side[b]++;
    for (let again = true; again;) { again = false; for (let f = 0; f < 60; f++) { if (ed[f] || !DB_EB[f].some(b => side[b] === 3)) continue; ed[f] = 1; for (const b of DB_EB[f]) if (++side[b] === 4) n++; again = true; } }
    return n;
  }
  function dbSolve(s) { // exact best edges (all ties) for the player to move; only for few free edges
    const free = dbFree(s), n = free.length, side = s.side.slice(), memo = new Map();
    const val = (mask, k) => {
      let g = 0; for (const b of DB_EB[free[k]]) if (++side[b] === 4) g++;
      const t = g ? g + f(mask ^ (1 << k)) : -f(mask ^ (1 << k));
      for (const b of DB_EB[free[k]]) side[b]--; return t;
    };
    const f = mask => {
      if (!mask) return 0; let v = memo.get(mask); if (v !== undefined) return v; v = -99;
      for (let k = 0; k < n; k++) if (mask >> k & 1) { const t = val(mask, k); if (t > v) v = t; }
      memo.set(mask, v); return v;
    };
    const full = n ? (1 << n) - 1 : 0; let best = -99, bm = [];
    for (let k = 0; k < n; k++) { const t = val(full, k); if (t > best) { best = t; bm = [free[k]]; } else if (t === best) bm.push(free[k]); }
    return { best, moves: bm };
  }
  function dbAi(s, lvl) {
    const free = dbFree(s), comp = free.filter(e => DB_EB[e].some(b => s.side[b] === 3));
    if (lvl === 0) return comp.length && rnd(2) ? pick(comp) : pick(free);
    if (lvl === 2 && free.length <= 17) return pick(dbSolve(s).moves);
    if (comp.length) return pick(comp);
    const safe = free.filter(e => DB_EB[e].every(b => s.side[b] < 2)); if (safe.length) return pick(safe);
    let best = 99, bm = []; for (const e of free) { const g = dbGrab(s, e); if (g < best) { best = g; bm = [e]; } else if (g === best) bm.push(e); }
    return pick(bm);
  }

  // ---------- Nine Men's Morris. Points r*8+p: ring r (0 outer), p 0..7 clockwise from the top-left corner ----------
  const NM_XY = [], NM_ADJ = [], NM_MILLS = [];
  for (let r = 0; r < 3; r++) { const o = r; [[o, o], [3, o], [6 - o, o], [6 - o, 3], [6 - o, 6 - o], [3, 6 - o], [o, 6 - o], [o, 3]].forEach(q => NM_XY.push(q)); }
  for (let i = 0; i < 24; i++) {
    const r = i >> 3, p = i & 7; NM_ADJ[i] = [r * 8 + (p + 1) % 8, r * 8 + (p + 7) % 8];
    if (p % 2) { if (r > 0) NM_ADJ[i].push((r - 1) * 8 + p); if (r < 2) NM_ADJ[i].push((r + 1) * 8 + p); }
  }
  for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k += 2) NM_MILLS.push([r * 8 + k, r * 8 + k + 1, r * 8 + (k + 2) % 8]);
  for (const p of [1, 3, 5, 7]) NM_MILLS.push([p, 8 + p, 16 + p]);
  function nmNew() { return { b: Array(24).fill(0), hand: [0, 9, 9], turn: 1, quiet: 0, over: 0 }; }
  function nmCount(s, p) { let n = 0; for (let i = 0; i < 24; i++) if (s.b[i] === p) n++; return n; }
  function nmPhase(s, p) { return s.hand[p] > 0 ? 'place' : nmCount(s, p) === 3 ? 'fly' : 'move'; }
  function nmTargets(s, from) {
    const p = s.b[from], ph = nmPhase(s, p); if (ph === 'place') return [];
    if (ph === 'fly') { const t = []; for (let i = 0; i < 24; i++) if (!s.b[i]) t.push(i); return t; }
    return NM_ADJ[from].filter(i => !s.b[i]);
  }
  function nmMoves(s, p) {
    const out = [];
    if (nmPhase(s, p) === 'place') { for (let i = 0; i < 24; i++) if (!s.b[i]) out.push({ from: -1, to: i }); return out; }
    for (let i = 0; i < 24; i++) if (s.b[i] === p) for (const t of nmTargets(s, i)) out.push({ from: i, to: t });
    return out;
  }
  function nmMill(s, i) { const p = s.b[i]; return !!p && NM_MILLS.some(m => m.includes(i) && m.every(j => s.b[j] === p)); }
  function nmStep(s, from, to) { const p = s.turn; if (from < 0) s.hand[p]--; else s.b[from] = 0; s.b[to] = p; return nmMill(s, to); }
  function nmRemovable(s) {
    const o = 3 - s.turn, pts = []; for (let i = 0; i < 24; i++) if (s.b[i] === o) pts.push(i);
    const f = pts.filter(i => !nmMill(s, i)); return f.length ? f : pts;
  }
  function nmEnd(s, reset) {
    const mover = s.turn, opp = 3 - mover; s.quiet = reset ? 0 : s.quiet + 1; s.turn = opp;
    if (nmCount(s, opp) + s.hand[opp] < 3) s.over = mover;
    else if (nmPhase(s, opp) !== 'place' && !nmMoves(s, opp).length) s.over = mover;
    else if (s.quiet >= 50) s.over = 3;
  }
  function nmFull(s) { // every complete turn: {from, to, rem} (rem = -1 when no mill)
    const out = [], p = s.turn;
    for (const m of nmMoves(s, p)) {
      const hb = s.hand[p]; if (m.from < 0) s.hand[p]--; else s.b[m.from] = 0; s.b[m.to] = p;
      const rem = nmMill(s, m.to) ? nmRemovable(s) : [];
      if (rem.length) rem.forEach(r => out.push({ from: m.from, to: m.to, rem: r })); else out.push({ from: m.from, to: m.to, rem: -1 });
      s.b[m.to] = 0; if (m.from < 0) s.hand[p] = hb; else s.b[m.from] = p;
    }
    return out;
  }
  function nmApply(s, m) {
    const t = { b: s.b.slice(), hand: s.hand.slice(), turn: s.turn, quiet: s.quiet, over: s.over };
    nmStep(t, m.from, m.to); if (m.rem >= 0) t.b[m.rem] = 0; nmEnd(t, m.from < 0 || m.rem >= 0); return t;
  }
  function nmEval(s, me, d) {
    if (s.over) return s.over === 3 ? 0 : s.over === me ? 1000 + d : -1000 - d;
    const o = 3 - me; let v = (nmCount(s, me) + s.hand[me] - nmCount(s, o) - s.hand[o]) * 12;
    if (s.hand[1] + s.hand[2] === 0) v += nmMoves(s, me).length - nmMoves(s, o).length;
    for (const m of NM_MILLS) { let a = 0, c = 0, e = 0; for (const j of m) s.b[j] === me ? a++ : s.b[j] === o ? c++ : e++; if (e === 1 && a === 2) v += 4; if (e === 1 && c === 2) v -= 4; }
    return v;
  }
  function nmSearch(s, d, al, be, me) {
    if (s.over || d === 0) return nmEval(s, me, d);
    const ms = nmFull(s).sort((a, b) => (b.rem >= 0) - (a.rem >= 0)), mx = s.turn === me; let best = mx ? -1e9 : 1e9;
    for (const m of ms) {
      const v = nmSearch(nmApply(s, m), d - 1, al, be, me);
      if (mx) { if (v > best) best = v; if (v > al) al = v; } else { if (v < best) best = v; if (v < be) be = v; }
      if (be <= al) break;
    }
    return best;
  }
  function nmAi(s, lvl) {
    const ms = nmFull(s), me = s.turn;
    if (lvl === 0) { const mills = ms.filter(m => m.rem >= 0); return mills.length && rnd(10) < 7 ? pick(mills) : pick(ms); }
    const depth = nmPhase(s, me) === 'move' && nmPhase(s, 3 - me) === 'move' ? 4 : 3;
    let best = -1e9, bm = [];
    for (const m of ms) {
      const t = nmApply(s, m), v = lvl === 1 ? nmEval(t, me, 0) + Math.random() * 3 : nmSearch(t, depth - 1, -1e9, 1e9, me);
      if (v > best) { best = v; bm = [m]; } else if (v === best) bm.push(m);
    }
    return pick(bm);
  }
  // ENGINE END

  const css = document.createElement('style');
  css.textContent = `
  .kr-wrap{max-width:560px;margin:0 auto;text-align:center}
  .kr-pills{display:flex;gap:6px;justify-content:center;margin:4px 0}
  .kr-pills .pill{font-size:clamp(14px,4vw,18px)}
  .kr-rule{font-size:clamp(12px,3.2vw,14px);color:#495057;margin:4px 8px}
  .kr-st{font-weight:800;font-size:clamp(14px,4vw,19px);min-height:2.6em;margin:6px 4px}
  .kr-sm{font-size:clamp(14px,4vw,18px)!important;padding:8px 14px!important;margin:4px!important;min-width:0!important;width:auto!important}
  .kr-lbl{font-weight:700;font-size:clamp(12px,3.4vw,15px);margin-top:6px}
  .kr-mb{display:grid;grid-template-columns:1.2fr repeat(6,1fr) 1.2fr;grid-template-rows:auto auto;gap:5px;background:#8d5524;border-radius:22px;padding:8px;width:min(96vw,560px);margin:6px auto;box-sizing:border-box}
  .kr-store{background:#5c3a14;border-radius:18px;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:clamp(16px,5.5vw,30px);grid-row:1/3}
  .kr-store small{font-size:clamp(9px,2.6vw,12px);font-weight:600}
  .kr-store.hi{background:#e67700}
  .kr-pit{background:#d9a066;border:3px solid transparent;border-radius:50%;aspect-ratio:1;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:clamp(13px,4.4vw,26px);color:#3b2307;padding:0;margin:0;min-width:0;font-family:inherit;box-sizing:border-box}
  button.kr-pit{cursor:pointer}.kr-pit.mt{opacity:.55}.kr-pit.cur{border-color:#ffd43b;box-shadow:0 0 0 2px #fff inset}.kr-pit.hi{background:#fcc419}
  .kr-seeds{display:flex;flex-wrap:wrap;justify-content:center;width:72%;gap:1px;min-height:6px}
  .kr-seeds i{width:5px;height:5px;border-radius:50%;background:#5c3a14;display:block}
  @media(max-width:420px){.kr-seeds{display:none}}
  .kr-bg{display:grid;grid-template-columns:repeat(10,1fr);gap:1px;background:#1971c2;border:3px solid #1864ab;border-radius:8px;width:min(92vw,340px);margin:4px auto;padding:1px;box-sizing:border-box;touch-action:manipulation}
  .kr-bg.small{width:min(56vw,190px)}
  .kr-c{aspect-ratio:1;background:#a5d8ff;display:flex;align-items:center;justify-content:center;font-size:clamp(9px,3.2vw,16px);line-height:1;cursor:pointer;user-select:none;color:#1864ab}
  .kr-bg.small .kr-c{font-size:9px;cursor:default}
  .kr-c.ship{background:#868e96}.kr-c.miss{background:#d0ebff}.kr-c.hit{background:#ffa8a8}.kr-c.sunk{background:#c92a2a}
  .kr-c.pok{background:#69db7c}.kr-c.pbad{background:#ff8787}.kr-c.cur{outline:3px solid #fcc419;outline-offset:-3px}
  .kr-svg{width:min(96vw,440px);height:auto;display:block;margin:4px auto;touch-action:manipulation;background:#fff;border:3px solid #495057;border-radius:12px;box-sizing:border-box}
  .kr-hit{stroke:transparent;stroke-width:24;cursor:pointer}.kr-hit:hover{stroke:rgba(55,178,77,.35)}
  .kr-pt{cursor:pointer}
  `;
  document.head.appendChild(css);

  const two = { m: 0, x: 0, n: 0 }; let diff = 1, keyFn = null; // 0 easy, 1 medium, 2 hard (shared by the four games)
  const DN = ['Easy', 'Medium', 'Hard'];
  const dkey = k => k.length === 1 ? ({ e: 0, m: 1, h: 2 })[k.toLowerCase()] : undefined;
  const head = (id, title, rule, key) => `<div class="kr-wrap" id="${id}"><h1>${title}</h1><div class="kr-pills">${DN.map((n, i) => `<button class="pill kr-d ${i === diff && !(key && two[key]) ? 'on' : ''}" data-d="${i}">${n}</button>`).join('')}${key ? `<button class="pill kr-2 ${two[key] ? 'on' : ''}">👥 2 players</button>` : ''}</div><div class="kr-rule">${rule}</div>`;
  const bindDiff = (fn, key) => { app.querySelectorAll('.kr-d').forEach(b => b.onclick = () => { diff = +b.dataset.d; if (key) two[key] = 0; fn(); }); const t = $('.kr-2'); if (t) t.onclick = () => { two[key] = 1; fn(); }; };
  const pkey = (k, key, fn) => { if (k === '2') { two[key] = 1; fn(); return true; } const d = dkey(k); if (d !== undefined) { diff = d; two[key] = 0; fn(); return true; } return false; };
  const again = () => '<button class="go kr-sm kr-again">Play again (Enter)</button>';
  function navTo(pts, cur, key, ok) { // nearest point in the pressed arrow direction
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key]; let best = -1, bs = 1e9;
    if (!d) return -1;
    for (let i = 0; i < pts.length; i++) {
      if (i === cur || (ok && !ok(i))) continue;
      const dx = pts[i][0] - pts[cur][0], dy = pts[i][1] - pts[cur][1], al = dx * d[0] + dy * d[1];
      if (al <= 1e-6) continue; const sc = al + 2.5 * Math.abs(dx * d[1] - dy * d[0]); if (sc < bs) { bs = sc; best = i; }
    }
    return best;
  }
  const setKey = (id, fn) => { const k = e => { if (!$('#' + id)) return removeEventListener('keydown', k); if (e.ctrlKey || e.metaKey || e.altKey) return; fn(e); }; keyFn = k; addEventListener('keydown', k); };

  // ================= 1) Mancala =================
  function mancala() {
    clearTimers(); if (keyFn) removeEventListener('keydown', keyFn);
    const ID = 'kr-m'; let b, turn, busy, over, cur;
    const T = (fn, ms) => timers.push(setTimeout(() => { if ($('#' + ID)) fn(); }, ms));
    app.innerHTML = head(ID, 'Mancala 🪨', 'Pick one of your pits (bottom row) and sow its seeds anti-clockwise, one in each pit. Finish in your store for an extra turn. Finish in an empty pit of yours to capture the seeds opposite!', 'm') + '<div class="kr-mb" id="kr-mb"></div><div class="kr-st" id="kr-ms"></div><div id="kr-me"></div></div>';
    bindDiff(mancala, 'm'); const tw = () => two.m, PN = ['Player 1', 'Player 2'];
    const say = t => $('#kr-ms').innerHTML = t;
    function draw(bd, flash) {
      const mine = turn === 0 && !busy && !over, hu = i => tw() || i < 6;
      const pit = (i, h, row, col) => { const n = bd[i], inner = `<span>${n}</span><span class="kr-seeds">${'<i></i>'.repeat(Math.min(n, 10))}</span>`, cl = 'kr-pit' + (h && mine && cur === i ? ' cur' : '') + (flash === i ? ' hi' : '') + (n === 0 ? ' mt' : ''), pos = `style="grid-row:${row};grid-column:${col}"`;
        return h && hu(i) ? `<button class="${cl}" ${pos} data-p="${i}" aria-label="Your pit ${i + 1}, ${n} seeds">${inner}</button>` : `<div class="${cl}" ${pos}>${inner}</div>`; };
      let h = `<div class="kr-store ${flash === 13 ? 'hi' : ''}" style="grid-column:1">${tw() ? '🙋' : '🤖'}<span>${bd[13]}</span><small>${tw() ? 'Player 2' : 'Computer'}</small></div><div class="kr-store ${flash === 6 ? 'hi' : ''}" style="grid-column:8">🙂<span>${bd[6]}</span><small>${tw() ? 'Player 1' : 'You'}</small></div>`;
      for (let k = 0; k < 6; k++) h += pit(12 - k, true, 1, k + 2) + pit(k, true, 2, k + 2);
      $('#kr-mb').innerHTML = h;
    }
    function nearest(dir) { let i = cur; for (let k = 0; k < 6; k++) { i += dir; if (i < 0 || i > 5) return cur; if (b[i] > 0) return i; } return cur; }
    function start() {
      b = MK.init(); turn = 0; busy = false; over = false; cur = 2; $('#kr-me').innerHTML = ''; draw(b);
      say(tw() ? 'Player 1: tap a pit on the bottom row. Player 2 uses the top row. Keys 1 to 6 pick a pit.' : 'Your turn: tap a pit on the bottom row (or press 1 to 6, or arrows and Enter).');
      $('#kr-mb').onclick = e => { const t = e.target.closest('[data-p]'); if (t) tryPlay(+t.dataset.p); };
    }
    function tryPlay(i) { if (busy || over || (turn !== 0 && !tw())) return; if (!MK.own(turn, i)) return say(`It is ${PN[turn]}'s turn: use your own row.`); if (!b[i]) return say('That pit is empty. Pick another one.'); if (turn === 0) cur = i; run(turn, i); }
    function run(p, pit) {
      busy = true; const r = MK.play(b, p, pit), d = b.slice(), st = p ? 13 : 6; let k = 0; d[pit] = 0; draw(d, pit);
      say(p && !tw() ? '🤖 Computer is sowing…' : 'Sowing…');
      const step = () => {
        if (k < r.path.length) { const q = r.path[k++]; d[q]++; beep([260 + k * 45]); draw(d, q); T(step, 280); return; }
        if (r.cap) { say(tw() ? `🎉 Capture! ${PN[p]} takes the seeds opposite!` : p ? '🤖 Capture! The computer takes your seeds.' : '🎉 Capture! You take the seeds opposite!'); beep([523, 659, 784]); d[r.cap.pit] = 0; d[r.cap.opp] = 0; d[st] += r.cap.n; draw(d, st); T(done, 900); } else done();
      };
      const done = () => {
        b = r.b; if (r.over) { draw(b); return end(); }
        turn = r.extra ? p : 1 - p; busy = false; draw(b, r.extra ? st : undefined);
        if (tw()) { if (turn === 0 && b[cur] === 0) { const n = nearest(1); cur = n !== cur ? n : nearest(-1); } draw(b, r.extra ? st : undefined); return say(r.extra ? `⭐ Extra turn! ${PN[turn]}, pick again.` : `${PN[turn]}'s turn.`); }
        if (turn === 0) { if (b[cur] === 0) { const n = nearest(1); cur = n !== cur ? n : nearest(-1); } draw(b, r.extra ? st : undefined); say(r.extra ? '⭐ Extra turn! Pick again.' : 'Your turn.'); }
        else { say(r.extra ? '🤖 The computer gets an extra turn…' : '🤖 Computer is thinking…'); busy = true; T(() => run(1, mAi(b, 1, diff)), 900); }
      };
      step();
    }
    function end() {
      over = true; busy = false; const a = b[6], c = b[13]; draw(b);
      say(tw() ? `Game over! Leftover seeds go to their owner's store.<br>${a === c ? `🤝 A draw, ${a} each!` : `🏆 ${a > c ? 'Player 1' : 'Player 2'} wins ${Math.max(a, c)} to ${Math.min(a, c)}!`}` : `Game over! Leftover seeds go to their owner's store.<br>${a > c ? `🏆 You win ${a} to ${c}!` : a < c ? `🤖 The computer wins ${c} to ${a}. Try again!` : `🤝 A draw, ${a} each!`}`);
      $('#kr-me').innerHTML = again(); $('.kr-again').onclick = start;
      if (tw() ? a !== c : a > c) win(tw() ? (a > c ? 'Player 1 wins at Mancala!' : 'Player 2 wins at Mancala!') : 'You win at Mancala!'); else beep([330, 262, 196]);
    }
    setKey(ID, e => {
      const k = e.key; if (pkey(k, 'm', mancala)) return;
      if (over) { if (k === 'Enter' || k === ' ') start(); return; }
      if (busy || (turn !== 0 && !tw())) return;
      if (turn === 1 && /^[1-6]$/.test(k)) return tryPlay(13 - +k); if (turn === 1) return;
      if (k === 'ArrowLeft') { cur = nearest(-1); draw(b); } else if (k === 'ArrowRight') { cur = nearest(1); draw(b); }
      else if (k === 'Enter' || k === ' ') tryPlay(cur); else if (/^[1-6]$/.test(k)) tryPlay(+k - 1);
    });
    start();
  }

  // ================= 2) Battleship =================
  function battleship() {
    clearTimers(); if (keyFn) removeEventListener('keydown', keyFn);
    const ID = 'kr-b'; let me, foe, phase, horiz, cur, busy, over, m1, m2;
    const T = (fn, ms) => timers.push(setTimeout(() => { if ($('#' + ID)) fn(); }, ms));
    app.innerHTML = head(ID, 'Battleship ⚓', 'Hide your fleet, then take turns firing at squares. Sink all 5 enemy ships first to win!') + '<div id="kr-bb"></div></div>';
    bindDiff(battleship);
    const nm = (r, c) => 'ABCDEFGHIJ'[c] + (r + 1);
    function grid(bd, show, cls, prev) {
      let h = `<div class="kr-bg ${cls}">`;
      for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
        const o = bd.occ[r][c], sh = bd.shots[r][c]; let k = 'kr-c', t = '';
        if (sh === 1) { k += ' miss'; t = '•'; } else if (sh === 2) { const sk = bsSunk(bd, o); k += sk ? ' sunk' : ' hit'; t = sk ? '🔥' : '💥'; } else if (show && o >= 0) k += ' ship';
        if (prev && prev.set.has(r * 10 + c)) k += prev.ok ? ' pok' : ' pbad';
        if (cur[0] === r && cur[1] === c && ((cls === 'mine' && phase === 'place') || (cls === 'foe' && phase === 'battle' && !over))) k += ' cur';
        h += `<div class="${k}" data-r="${r}" data-c="${c}">${t}</div>`;
      }
      return h + '</div>';
    }
    const clampPos = (r, c, len) => horiz ? [r, Math.min(c, 10 - len)] : [Math.min(r, 10 - len), c];
    function render() {
      const el = $('#kr-bb');
      if (phase === 'place') {
        const sp = BS_SHIPS[me.ships.length]; let prev = null;
        if (sp) { const [r, c] = clampPos(cur[0], cur[1], sp[1]), cells = bsCells(r, c, sp[1], horiz); prev = { set: new Set(cells.map(([y, x]) => y * 10 + x)), ok: bsFits(me, r, c, sp[1], horiz) }; }
        el.innerHTML = `<div class="kr-st">${sp ? `Place your ${sp[0]} (${sp[1]} squares) ${horiz ? 'across ↔' : 'down ↕'}` : '⚓ Fleet ready! Start the battle.'}</div>${grid(me, true, 'mine', prev)}
          <div>${sp ? '<button class="pill kr-sm" id="kr-rot">🔄 Rotate (R)</button>' : ''}<button class="pill kr-sm" id="kr-und">↩ Undo (Backspace)</button><button class="pill kr-sm" id="kr-rnd">🎲 Random fleet (F)</button></div>
          ${sp ? '<div class="kr-rule">Tap a square, or move with arrows and press Enter.</div>' : '<button class="go kr-sm" id="kr-start">Start battle! (Enter)</button>'}`;
        if ($('#kr-rot')) $('#kr-rot').onclick = rotate; $('#kr-und').onclick = undo; $('#kr-rnd').onclick = randomFleet; if ($('#kr-start')) $('#kr-start').onclick = begin;
      } else {
        const left = bd => bd.ships.filter((s, i) => !bsSunk(bd, i)).length;
        el.innerHTML = `<div class="kr-st">${m1 || '&nbsp;'}<br>${m2 || '&nbsp;'}</div><div class="kr-lbl">🎯 Enemy waters (${left(foe)} ships left)${over ? '' : ': tap to fire'}</div>${grid(foe, over && !bsAllSunk(foe), 'foe')}
          <div class="kr-lbl">⚓ Your fleet (${left(me)} ships left)</div>${grid(me, true, 'mine small')}${over ? again() : ''}`;
        if (over) $('.kr-again').onclick = newGame;
      }
    }
    function newGame() { me = bsNew(); foe = bsNew(); bsRandom(foe); phase = 'place'; horiz = true; cur = [4, 4]; busy = false; over = false; m1 = m2 = ''; render(); }
    function rotate() { horiz = !horiz; render(); }
    function undo() { bsUndo(me); render(); }
    function randomFleet() { bsRandom(me); render(); }
    function place(r, c) { const sp = BS_SHIPS[me.ships.length]; if (!sp) return; const [y, x] = clampPos(r, c, sp[1]); beep([bsPlace(me, y, x, horiz) ? 392 : 200]); render(); }
    function begin() { if (me.ships.length < BS_SHIPS.length) return; phase = 'battle'; cur = [4, 4]; m1 = 'Battle begins! Fire at an enemy square.'; m2 = ''; render(); }
    function fire(r, c) {
      if (phase !== 'battle' || busy || over || foe.shots[r][c]) return; cur = [r, c];
      const x = bsFire(foe, r, c), words = { miss: '💦 Miss', hit: '💥 Hit!', sunk: `🔥 You sank the ${x.ship && x.ship.name}!` };
      m1 = `You fired at ${nm(r, c)}: ${words[x.res]}`; m2 = ''; beep(x.res === 'miss' ? [200] : [500, 700]);
      if (bsAllSunk(foe)) { over = true; m1 += '<br>🏆 You sank the whole enemy fleet!'; render(); return win('You win at Battleship!'); }
      busy = true; render(); T(() => {
        const [y, z] = bsAi(me, diff), q = bsFire(me, y, z); m2 = `🤖 Computer fired at ${nm(y, z)}: ${q.res === 'miss' ? 'miss' : q.res === 'hit' ? 'hit!' : `it sank your ${q.ship.name}!`}`;
        busy = false; if (bsAllSunk(me)) { over = true; m2 += '<br>The computer sank your fleet. Try again!'; beep([330, 262, 196]); } render();
      }, 900);
    }
    const bb = $('#kr-bb');
    bb.onclick = e => { const t = e.target.closest('.kr-c'); if (!t || t.parentNode.classList.contains('small')) return; const r = +t.dataset.r, c = +t.dataset.c; if (phase === 'place') place(r, c); else fire(r, c); };
    bb.onmousemove = e => { const t = e.target.closest('.kr-c'); if (!t || t.parentNode.classList.contains('small') || over) return; const r = +t.dataset.r, c = +t.dataset.c; if (cur[0] !== r || cur[1] !== c) { cur = [r, c]; render(); } };
    setKey(ID, e => {
      const k = e.key, d = dkey(k); if (d !== undefined) { diff = d; return battleship(); }
      if (over) { if (k === 'Enter' || k === ' ') newGame(); return; }
      if (phase === 'place') {
        const all = me.ships.length >= BS_SHIPS.length;
        if (/^[rR]$/.test(k)) return rotate(); if (/^[fF]$/.test(k)) return randomFleet(); if (k === 'Backspace') return undo();
        if (all && (/^[sS]$/.test(k) || k === 'Enter' || k === ' ')) return begin();
        if (k === 'Enter' || k === ' ') return place(cur[0], cur[1]);
      }
      if (k.startsWith('Arrow') && !busy) { const dr = k === 'ArrowDown' ? 1 : k === 'ArrowUp' ? -1 : 0, dc = k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0; cur = [Math.max(0, Math.min(9, cur[0] + dr)), Math.max(0, Math.min(9, cur[1] + dc))]; render(); }
      else if (phase === 'battle' && (k === 'Enter' || k === ' ')) fire(cur[0], cur[1]);
    });
    newGame();
  }

  // ================= 3) Dots and Boxes =================
  function dotsBoxes() {
    clearTimers(); if (keyFn) removeEventListener('keydown', keyFn);
    const ID = 'kr-x', S = 50, M = 25; let s, turn, busy, over, cur, last;
    const T = (fn, ms) => timers.push(setTimeout(() => { if ($('#' + ID)) fn(); }, ms));
    app.innerHTML = head(ID, 'Dots and Boxes 🔲', 'Take turns drawing one line between two dots. Close the 4th side of a box to win it and go again! Most boxes wins.', 'x') + '<div id="kr-xs"></div><div class="kr-st" id="kr-xm"></div><div id="kr-xe"></div></div>';
    bindDiff(dotsBoxes, 'x'); const tw = () => two.x;
    const mid = e => e < 30 ? [(e % 5) + .5, Math.floor(e / 5)] : [(e - 30) % 6, Math.floor((e - 30) / 6) + .5];
    const ends = e => { const [x, y] = mid(e); return e < 30 ? [x - .5, y, x + .5, y] : [x, y - .5, x, y + .5]; };
    const ln = (e, st, w, extra = '') => { const [a, b, c, d] = ends(e); return `<line x1="${M + S * a}" y1="${M + S * b}" x2="${M + S * c}" y2="${M + S * d}" stroke="${st}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`; };
    const COLP = ['', '#1971c2', '#e03131'];
    function draw() {
      let h = '<svg class="kr-svg" id="kr-xsvg" viewBox="0 0 300 300" role="img" aria-label="Dots and boxes board">';
      for (let b = 0; b < 25; b++) if (s.own[b]) { const r = Math.floor(b / 5), c = b % 5; h += `<rect x="${M + S * c + 3}" y="${M + S * r + 3}" width="${S - 6}" height="${S - 6}" rx="6" fill="${s.own[b] === 1 ? '#d0ebff' : '#ffe3e3'}"/><text x="${M + S * c + S / 2}" y="${M + S * r + S / 2 + 8}" font-size="22" text-anchor="middle">${s.own[b] === 1 ? '🙂' : tw() ? '😎' : '🤖'}</text>`; }
      for (let e = 0; e < 60; e++) if (!s.e[e]) h += ln(e, '#ced4da', 3, 'stroke-dasharray="2 6"');
      for (let e = 0; e < 60; e++) if (s.e[e]) h += ln(e, COLP[s.e[e]], e === last ? 8 : 6);
      if (!over && (turn === 1 || tw()) && !busy && !s.e[cur]) h += ln(cur, '#37b24d', 9, 'opacity=".65"');
      for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) h += `<circle cx="${M + S * c}" cy="${M + S * r}" r="5" fill="#343a40"/>`;
      if (!over) for (let e = 0; e < 60; e++) if (!s.e[e]) h += ln(e, 'transparent', 24, `class="kr-hit" data-e="${e}"`);
      $('#kr-xs').innerHTML = h + '</svg>';
      $('#kr-xsvg').onclick = ev => { const t = ev.target.dataset && ev.target.dataset.e; if (t !== undefined && t !== '') human(+t); };
      if (!over) $('#kr-xm').innerHTML = `<span style="color:${COLP[1]}">${tw() ? '🙂 Player 1' : '🙂 You'} ${s.sc[1]}</span> &nbsp;–&nbsp; <span style="color:${COLP[2]}">${tw() ? '😎 Player 2' : '🤖 Computer'} ${s.sc[2]}</span><br>${tw() ? `Player ${turn}'s turn: tap a dotted line (or arrows + Enter).` : turn === 1 ? 'Your turn: tap a dotted line (or arrows + Enter).' : '🤖 Computer is thinking…'}`;
    }
    function fixCursor() { if (s.e[cur]) { const f = dbFree(s); cur = f.find(e => e > cur) ?? f[0] ?? cur; } }
    function newGame() { s = dbNew(); turn = 1; busy = false; over = false; cur = 12; last = -1; $('#kr-xe').innerHTML = ''; draw(); }
    function after(got, p) {
      if (dbDone(s)) return end();
      if (got.length) { beep([523, 659]); fixCursor(); draw(); if (p === 2 && !tw()) T(comp, 800); return; }
      turn = 3 - p; beep([p === 1 ? 330 : 262]); busy = !tw() && turn === 2; fixCursor(); draw(); if (busy) T(comp, 800);
    }
    function human(e) { if (busy || over || (turn !== 1 && !tw()) || s.e[e]) return; cur = e; last = e; after(dbMove(s, e, turn), turn); }
    function comp() { const e = dbAi(s, diff); last = e; after(dbMove(s, e, 2), 2); }
    function end() {
      over = true; busy = false; draw(); const a = s.sc[1], c = s.sc[2];
      $('#kr-xm').innerHTML = tw() ? `Game over: Player 1 ${a}, Player 2 ${c}<br>${a > c ? '🏆 Player 1 wins!' : a < c ? '🏆 Player 2 wins!' : '🤝 A draw!'}` : `Game over: You ${a}, Computer ${c}<br>${a > c ? '🏆 You win!' : a < c ? '🤖 The computer wins. Try again!' : '🤝 A draw!'}`;
      $('#kr-xe').innerHTML = again(); $('.kr-again').onclick = newGame;
      if (tw() ? a !== c : a > c) win(tw() ? `Player ${a > c ? 1 : 2} wins at Dots and Boxes!` : 'You win at Dots and Boxes!'); else beep([330, 262, 196]);
    }
    setKey(ID, e => {
      const k = e.key; if (pkey(k, 'x', dotsBoxes)) return;
      if (over) { if (k === 'Enter' || k === ' ') newGame(); return; }
      if ((turn !== 1 && !tw()) || busy) return;
      if (k.startsWith('Arrow')) { const free = dbFree(s), n = navTo(free.map(mid), Math.max(0, free.indexOf(cur)), k); if (n >= 0) { cur = free[n]; draw(); } }
      else if (k === 'Enter' || k === ' ') human(cur);
    });
    newGame();
  }

  // ================= 4) Nine Men's Morris =================
  function morris() {
    clearTimers(); if (keyFn) removeEventListener('keydown', keyFn);
    const ID = 'kr-n'; let s, mode, sel, cur, busy, lastTo, msg;
    const T = (fn, ms) => timers.push(setTimeout(() => { if ($('#' + ID)) fn(); }, ms));
    app.innerHTML = head(ID, "Nine Men's Morris", 'Place your 9 pieces, then slide them along the lines. Three in a row is a mill: remove an enemy piece! Reduce the enemy to 2 pieces or block them to win. With 3 pieces left you can fly!', 'n') + '<div id="kr-ns"></div><div class="kr-st" id="kr-nm"></div><div id="kr-ne"></div></div>';
    bindDiff(morris, 'n'); const tw = () => two.n, who = p => tw() ? `Player ${p}` : p === 1 ? 'You' : 'Computer';
    const X = u => 25 + 50 * u, COLP = ['', '#e03131', '#1971c2'], over = () => s.over !== 0;
    function draw() {
      let h = '<svg class="kr-svg" id="kr-nsvg" viewBox="0 0 350 350" role="img" aria-label="Nine Men\'s Morris board">';
      for (let r = 0; r < 3; r++) h += `<rect x="${X(r)}" y="${X(r)}" width="${X(6 - r) - X(r)}" height="${X(6 - r) - X(r)}" fill="none" stroke="#495057" stroke-width="4"/>`;
      for (const [a, b, c, d] of [[3, 0, 3, 2], [3, 4, 3, 6], [0, 3, 2, 3], [4, 3, 6, 3]]) h += `<line x1="${X(a)}" y1="${X(b)}" x2="${X(c)}" y2="${X(d)}" stroke="#495057" stroke-width="4"/>`;
      const tg = sel >= 0 ? nmTargets(s, sel) : [], rm = mode === 'rem' ? nmRemovable(s) : [];
      for (let i = 0; i < 24; i++) {
        const x = X(NM_XY[i][0]), y = X(NM_XY[i][1]), p = s.b[i];
        h += p ? `<circle cx="${x}" cy="${y}" r="15" fill="${COLP[p]}" stroke="${sel === i ? '#fcc419' : '#fff'}" stroke-width="${sel === i ? 6 : 3}"/>${lastTo === i ? `<circle cx="${x}" cy="${y}" r="5" fill="#fff"/>` : ''}` : `<circle cx="${x}" cy="${y}" r="7" fill="#adb5bd"/>`;
        if (tg.includes(i)) h += `<circle cx="${x}" cy="${y}" r="10" fill="#51cf66"/>`;
        if (rm.includes(i)) h += `<circle cx="${x}" cy="${y}" r="21" fill="none" stroke="#e03131" stroke-width="3" stroke-dasharray="5 4"/>`;
        if (i === cur && !over() && (s.turn === 1 || tw()) && !busy) h += `<circle cx="${x}" cy="${y}" r="24" fill="none" stroke="#12b886" stroke-width="4"/>`;
        h += `<circle class="kr-pt" cx="${x}" cy="${y}" r="22" fill="transparent" data-pt="${i}"/>`;
      }
      $('#kr-ns').innerHTML = h + '</svg>';
      $('#kr-nsvg').onclick = e => { const t = e.target.dataset && e.target.dataset.pt; if (t !== undefined && t !== '') click(+t); };
      const hand = p => `${p === 1 ? '🔴 ' : '🔵 '}${who(p)}: ${s.hand[p]} to place, ${nmCount(s, p)} on board`;
      $('#kr-nm').innerHTML = `<div style="font-size:clamp(12px,3.4vw,15px);font-weight:700">${hand(1)}<br>${hand(2)}</div>${msg || ''}`;
    }
    const say = t => { msg = t; draw(); };
    function newGame() { s = nmNew(); mode = 'play'; sel = -1; cur = 1; busy = false; lastTo = -1; $('#kr-ne').innerHTML = ''; say(tw() ? 'Player 1 (🔴): tap an empty point to place a piece.' : 'Your turn: tap an empty point to place a piece.'); }
    function click(i) {
      if (busy || over() || (s.turn !== 1 && !tw())) return; cur = i; const me = s.turn, mc = me === 1 ? 'red' : 'blue';
      if (mode === 'rem') { if (nmRemovable(s).includes(i)) { s.b[i] = 0; beep([600, 400]); return endTurn(true); } return say(`Tap one of the glowing ${tw() ? mc === 'red' ? 'blue' : 'red' : 'computer'} pieces to remove it.`); }
      const ph = nmPhase(s, me);
      if (ph === 'place') { if (s.b[i]) return say('That point is taken. Pick an empty one.'); lastTo = i; return after(nmStep(s, -1, i), true); }
      if (s.b[i] === me) { sel = sel === i ? -1 : i; return say(sel >= 0 && !nmTargets(s, i).length ? 'That piece is blocked. Pick another.' : sel >= 0 ? (ph === 'fly' ? '🕊️ You can fly! Tap any empty point.' : 'Now tap a green point.') : 'Your turn: pick a piece to move.'); }
      if (sel >= 0 && nmTargets(s, sel).includes(i)) { const f = sel; sel = -1; lastTo = i; return after(nmStep(s, f, i), false); }
      say(ph === 'fly' ? `Pick one of your ${mc} pieces, then any empty point.` : `Pick one of your ${mc} pieces, then a green point next to it.`);
    }
    function after(mill, placed) {
      if (mill && nmRemovable(s).length) { mode = 'rem'; beep([523, 659, 784]); return say(tw() ? `🎉 Mill! ${who(s.turn)}: tap a glowing ${s.turn === 1 ? 'blue' : 'red'} piece to remove it.` : '🎉 Mill! Tap a glowing computer piece to remove it.'); }
      endTurn(placed);
    }
    function endTurn(reset) {
      nmEnd(s, reset); mode = 'play'; sel = -1; if (over()) return fin();
      busy = !tw() && s.turn === 2;
      if (tw()) say(`${who(s.turn)} (${s.turn === 1 ? '🔴' : '🔵'}): ${nmPhase(s, s.turn) === 'place' ? 'tap an empty point to place a piece.' : nmPhase(s, s.turn) === 'fly' ? 'only 3 pieces, you can fly! Pick a piece, then any empty point.' : 'pick a piece to move.'}`);
      else if (busy) { say('🤖 Computer is thinking…'); T(comp, 900); }
      else say(nmPhase(s, 1) === 'place' ? 'Your turn: tap an empty point to place a piece.' : nmPhase(s, 1) === 'fly' ? '🕊️ Only 3 pieces: you can fly! Pick a piece, then any empty point.' : 'Your turn: pick a piece to move.');
    }
    function comp() {
      const m = nmAi(s, diff); nmStep(s, m.from, m.to); lastTo = m.to; beep([300]);
      say(m.from < 0 ? '🤖 The computer placed a piece.' : '🤖 The computer moved a piece.');
      if (m.rem >= 0) T(() => { s.b[m.rem] = 0; beep([300, 200]); say('🤖 Mill! The computer removed one of your pieces.'); T(() => endTurn(true), 800); }, 700);
      else T(() => endTurn(m.from < 0), 400);
    }
    function fin() {
      busy = false; const w = s.over;
      msg = tw() ? (w === 3 ? '🤝 A draw: 50 turns without a capture.' : `🏆 Player ${w} wins!`) : w === 1 ? '🏆 You win!' : w === 2 ? '🤖 The computer wins. Try again!' : '🤝 A draw: 50 turns without a capture.'; draw();
      $('#kr-ne').innerHTML = again(); $('.kr-again').onclick = newGame;
      if (tw() ? w !== 3 : w === 1) win(tw() ? `Player ${w} wins at Nine Men's Morris!` : "You win at Nine Men's Morris!"); else if (w === 2) beep([330, 262, 196]);
    }
    setKey(ID, e => {
      const k = e.key; if (pkey(k, 'n', morris)) return;
      if (over()) { if (k === 'Enter' || k === ' ') newGame(); return; }
      if (busy || (s.turn !== 1 && !tw())) return;
      if (k.startsWith('Arrow')) { const n = navTo(NM_XY, cur, k); if (n >= 0) { cur = n; draw(); } }
      else if (k === 'Enter' || k === ' ') click(cur); else if (k === 'Backspace') { sel = -1; say('Your turn.'); }
    });
    newGame();
  }

  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🪨', 'Mancala', 'Sow seeds, capture, extra turns', '#8d5524', mancala],
    ['⚓', 'Battleship', 'Sink the hidden enemy fleet', '#1971c2', battleship],
    ['🔲', 'Dots and Boxes', 'Close boxes, go again', '#7048e8', dotsBoxes],
    ['⚫', "Nine Men's Morris", 'Make mills, remove pieces', '#495057', morris],
  ]);
})();
