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
  .kr-modes{display:flex;flex-direction:column;align-items:center;gap:12px;margin:12px 0}.kr-modes .go{width:100%;max-width:420px;min-height:64px;font-size:clamp(20px,5.5vw,30px);padding:12px 20px}
  .kr-tap{min-height:48px!important;min-width:48px!important}
  .kr-mb.net{width:min(100vw,560px);padding:4px;gap:3px;grid-template-columns:.8fr repeat(6,1fr) .8fr;border-radius:16px}
  .kr-bg.big{width:min(100vw,440px)}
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
  function mancalaLocal() {
    clearTimers(); if (keyFn) removeEventListener('keydown', keyFn);
    const ID = 'kr-m'; let b, turn, busy, over, cur;
    const T = (fn, ms) => timers.push(setTimeout(() => { if ($('#' + ID)) fn(); }, ms));
    app.innerHTML = head(ID, 'Mancala 🪨', 'Pick one of your pits (bottom row) and sow its seeds anti-clockwise, one in each pit. Finish in your store for an extra turn. Finish in an empty pit of yours to capture the seeds opposite!', 'm') + '<div class="kr-mb" id="kr-mb"></div><div class="kr-st" id="kr-ms"></div><div id="kr-me"></div></div>';
    bindDiff(mancalaLocal, 'm'); modeBtn(ID, mancala); const tw = () => two.m, PN = ['Player 1', 'Player 2'];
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
      const k = e.key; if (pkey(k, 'm', mancalaLocal)) return;
      if (over) { if (k === 'Enter' || k === ' ') start(); return; }
      if (busy || (turn !== 0 && !tw())) return;
      if (turn === 1 && /^[1-6]$/.test(k)) return tryPlay(13 - +k); if (turn === 1) return;
      if (k === 'ArrowLeft') { cur = nearest(-1); draw(b); } else if (k === 'ArrowRight') { cur = nearest(1); draw(b); }
      else if (k === 'Enter' || k === ' ') tryPlay(cur); else if (/^[1-6]$/.test(k)) tryPlay(+k - 1);
    });
    if (window.KAuto && !two.m) KAuto.make({ host: '#' + ID, alive: () => $('#' + ID), step: () => { if (over) return 'stop'; if (busy || turn !== 0) return false; tryPlay(mAi(b, 0, Math.min(diff, 1))); return true; } });
    start();
  }

  // ================= 2) Battleship =================
  function battleshipLocal() {
    clearTimers(); if (keyFn) removeEventListener('keydown', keyFn);
    const ID = 'kr-b'; let me, foe, phase, horiz, cur, busy, over, m1, m2;
    const T = (fn, ms) => timers.push(setTimeout(() => { if ($('#' + ID)) fn(); }, ms));
    app.innerHTML = head(ID, 'Battleship ⚓', 'Hide your fleet, then take turns firing at squares. Sink all 5 enemy ships first to win!') + '<div id="kr-bb"></div></div>';
    bindDiff(battleshipLocal); modeBtn(ID, battleship);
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
      const k = e.key, d = dkey(k); if (d !== undefined) { diff = d; return battleshipLocal(); }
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
    if (window.KAuto) KAuto.make({ host: '#' + ID, alive: () => $('#' + ID), step: () => {
      if (over) return 'stop'; if (busy) return false;
      if (phase === 'place') { if (me.ships.length < BS_SHIPS.length) randomFleet(); begin(); return true; }
      const [r, c] = bsAi(foe, Math.min(diff, 1)); fire(r, c); return true; } });
    newGame();
  }

  // ================= Play a friend online (Mancala and Battleship) =================
  // Same plan as Ludo: the HOST is the first player and goes first, the friend goes second. No names, no text, only small numbers.
  //   host -> friend {k:'go'} starts a game; friend -> host {k:'again'} asks for another one.
  //   Mancala:    both sides run the same rules, so only the chosen pit is sent: {k:'mv', n, p}  (n counts that player's moves, p = pit 0-13)
  //   Battleship: each player hides their own fleet. {k:'rdy'} = fleet placed; {k:'f', n, r, c} = fire; the defender answers
  //               {k:'a', n, r, c, s} with s 0 = miss, 1 = hit, 2 = sunk (then i = ship 0-4 and z = [row, col, across] of the sunk ship).
  // Every incoming message is checked (right turn, ranges, legal, not finished, n in order) and ignored if anything is odd.
  const mia = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
  let krNet = null; // the online game on screen; handlers of an older one see it is not theirs and stay quiet
  const stopKr = () => { clearTimers(); if (keyFn) removeEventListener('keydown', keyFn); keyFn = null; krNet = null; };
  function modeScreen(game, title, name, emoji, local, online, resume) {
    stopKr(); KNet.leave();
    (window.KNetGames = window.KNetGames || {})[game] = Object.assign(window.KNetGames[game] || {}, { name, emoji, band: BAND, join: code => online(code), resume });
    app.innerHTML = `<div class="kr-wrap" id="kr-mode"><h1>${title}</h1><div class="q">How do you want to play?</div>
      <div class="kr-modes"><button class="go" id="kr-mc" type="button">🤖 Play the computer</button><button class="go" id="kr-mf" type="button">👫 Play a friend online</button></div>
      <div class="kr-rule">Playing a friend online needs no sign-up and has no chat. You share a short code.</div></div>`;
    $('#kr-mc').onclick = local; $('#kr-mf').onclick = () => online();
  }
  const modeBtn = (id, entry) => { if (!window.KNet) return; const w = $('#' + id); if (!w) return; const d = document.createElement('div'), b = document.createElement('button'); b.className = 'pill kr-sm kr-tap'; b.type = 'button'; b.textContent = '⬅ Change how to play'; b.onclick = entry; d.appendChild(b); w.appendChild(d); };
  const onlineOpen = (game, ctx, o, code) => { if (code != null) KNet.joinRoom(code, game, o); else KNet.open(game, o); };

  function mancala() { if (!window.KNet) return mancalaLocal(); modeScreen('mancala', 'Mancala 🪨', 'Mancala', '🪨', mancalaLocal, mancalaOnline, mResume); }
  function mResume() { // the page was refreshed in an online game: check the saved game carefully, then rebuild it
    const s = KNet.takeState(); if (!s || typeof s !== 'object' || (s.me !== 0 && s.me !== 1) || !Array.isArray(s.b) || s.b.length !== 14 || !s.b.every(v => mia(v, 0, 48)) || s.b.reduce((a, v) => a + v, 0) !== 48) return;
    if ((s.turn !== 0 && s.turn !== 1) || typeof s.over !== 'boolean' || !mia(s.cur, 0, 5) || !mia(s.seqIn, 0, 1e6) || !mia(s.seqOut, 0, 1e6)) return;
    if (!Array.isArray(s.mlog) || s.mlog.length !== s.seqOut || !s.mlog.every(p => mia(p, 0, 13)) || !Array.isArray(s.inbox) || s.inbox.length > 30) return;
    const inbox = []; for (const m of s.inbox) { if (!m || typeof m !== 'object') return; if (m.k === 'go' || m.k === 'again') inbox.push({ k: m.k }); else if (m.k === 'mv' && mia(m.p, 0, 13) && mia(m.n, 1, 1e6)) inbox.push({ k: 'mv', p: m.p, n: m.n }); else return; }
    mancalaOnline(null, { me: s.me, b: s.b.slice(), turn: s.turn, over: s.over, cur: s.cur, seqIn: s.seqIn, seqOut: s.seqOut, mlog: s.mlog.slice(), inbox });
  }
  function mancalaOnline(code, saved) { // saved: the game kept across a refresh (then KNet.rejoin() is used instead of opening a room)
    if (!window.KNet) return;
    stopKr(); if (!saved) KNet.leave();
    const ID = 'kr-m', ctx = krNet = { me: 0, host: false, dead: false }, live = () => krNet === ctx;
    let b = null, turn = 0, busy = false, over = false, cur = 2, seqIn = 0, seqOut = 0, inbox = [], mlog = [], sv = null; // mlog: my pits so far (to send a lost move again); sv: the position after the latest move, even while it is still being shown
    const save = () => { if (sv) KNet.saveState({ me: ctx.me, b: sv.b, turn: sv.turn, over: sv.over, cur, seqIn, seqOut, mlog, inbox }); };
    const T = (fn, ms) => timers.push(setTimeout(() => { if (live() && $('#' + ID)) fn(); }, ms));
    // the friend left or dropped: the computer plays their pits; its moves go through the same inbox as a real friend's
    const botMove = () => {
      if (!live() || !ctx.bot || !b || busy || over || turn !== 1 - ctx.me) return;
      const p = mAi(b, 1 - ctx.me, Math.min(diff, 2)); if (!MK.own(1 - ctx.me, p) || !(b[p] > 0)) return;
      inbox.push({ k: 'mv', p, n: seqIn + 1 }); drain();
    };
    const botKick = () => setTimeout(botMove, 800);
    const sendm = d => {
      const r = KNet.send(d);
      if (r && ctx.bot) { if (d.k === 'again') setTimeout(() => { if (live() && ctx.bot && over) { inbox.push({ k: 'go' }); drain(); } }, 400); else if (d.k === 'go') botKick(); }
      return r;
    };
    KNet.onTakeover(() => { if (!live() || ctx.dead || !b) return false; ctx.bot = true; botKick(); return true; });
    const V = i => ctx.me === 1 ? (i + 7) % 14 : i; // the pit shown at screen position i (my own row is always at the bottom)
    const myStore = () => ctx.me ? 13 : 6, oppStore = () => ctx.me ? 6 : 13, base = () => ctx.me * 7;
    const say = t => { const e = $('#kr-ms'); if (e) e.innerHTML = t; };
    function draw(bd, flash) {
      const mb = $('#kr-mb'); if (!mb) return;
      const mine = b && turn === ctx.me && !busy && !over && !ctx.dead;
      const pit = (i, row, col) => {
        const n = bd[i], own = MK.own(ctx.me, i), inner = `<span>${n}</span><span class="kr-seeds">${'<i></i>'.repeat(Math.min(n, 10))}</span>`,
          cl = 'kr-pit' + (own && mine && cur === i - base() ? ' cur' : '') + (flash === i ? ' hi' : '') + (n === 0 ? ' mt' : ''), pos = `style="grid-row:${row};grid-column:${col}"`;
        return own ? `<button class="${cl}" ${pos} data-p="${i}" type="button" aria-label="Your pit ${i - base() + 1}, ${n} seeds">${inner}</button>` : `<div class="${cl}" ${pos}>${inner}</div>`;
      };
      let h = `<div class="kr-store ${flash === oppStore() ? 'hi' : ''}" style="grid-column:1">👫<span>${bd[oppStore()]}</span><small>Friend</small></div><div class="kr-store ${flash === myStore() ? 'hi' : ''}" style="grid-column:8">🙂<span>${bd[myStore()]}</span><small>You</small></div>`;
      for (let k = 0; k < 6; k++) h += pit(V(12 - k), 1, k + 2) + pit(V(k), 2, k + 2);
      mb.innerHTML = h;
    }
    const nearest = dir => { let i = cur; for (let k = 0; k < 6; k++) { i += dir; if (i < 0 || i > 5) return cur; if (b[base() + i] > 0) return i; } return cur; };
    const fixCur = () => { if (b[base() + cur] === 0) { const n = nearest(1); cur = n !== cur ? n : nearest(-1); } };
    function screen() {
      app.innerHTML = `<div class="kr-wrap" id="${ID}"><h1>Mancala 🪨</h1><div class="kr-rule">Your pits are the bottom row. Tap one and sow its seeds anti-clockwise, one in each pit. Finish in your store for an extra turn. Finish in an empty pit of yours to capture the seeds opposite!</div><div class="kr-mb net" id="kr-mb"></div><div class="kr-st" id="kr-ms" aria-live="polite"></div><div id="kr-me"></div><div><button class="pill kr-sm kr-tap" id="kr-lv" type="button">🚪 Leave game</button></div></div>`;
      $('#kr-lv').onclick = () => KNet.leaveGame(); $('#kr-mb').onclick = e => { const t = e.target.closest('[data-p]'); if (t) tryPlay(+t.dataset.p); };
      if (keyFn) removeEventListener('keydown', keyFn);
      setKey(ID, e => {
        if (!live() || !b) return; const k = e.key;
        if (over) { if (k === 'Enter' || k === ' ') playAgain(); return; }
        if (busy || turn !== ctx.me) return;
        if (k === 'ArrowLeft') { cur = nearest(-1); draw(b); } else if (k === 'ArrowRight') { cur = nearest(1); draw(b); }
        else if (k === 'Enter' || k === ' ') tryPlay(base() + cur); else if (/^[1-6]$/.test(k)) tryPlay(base() + +k - 1);
      });
    }
    function start() {
      clearTimers();
      b = MK.init(); turn = 0; busy = false; over = false; cur = 2; seqIn = seqOut = 0; mlog = []; sv = { b, turn: 0, over: false };
      screen(); draw(b); say(turn === ctx.me ? 'Your turn: tap a pit on the bottom row (or press 1 to 6, or arrows and Enter).' : '👫 Waiting for your friend to play first…');
      save(); if (ctx.bot) botKick();
    }
    function tryPlay(i) {
      if (!b || busy || over || ctx.dead) return;
      if (turn !== ctx.me) return say("It is your friend's turn. Please wait.");
      if (!MK.own(ctx.me, i)) return say('Use your own row, the bottom one.');
      if (!b[i]) return say('That pit is empty. Pick another one.');
      if (!sendm({ k: 'mv', n: seqOut + 1, p: i })) return say('Could not reach your friend. Try again.');
      seqOut++; mlog.push(i); cur = i - base(); run(ctx.me, i);
    }
    function run(p, pit) {
      busy = true; const r = MK.play(b, p, pit), d = b.slice(), st = p ? 13 : 6, mineP = p === ctx.me; let k = 0; d[pit] = 0; draw(d, pit);
      sv = { b: r.b, turn: r.over ? turn : r.extra ? p : 1 - p, over: r.over }; save();
      say(mineP ? 'Sowing…' : '👫 Your friend is sowing…');
      const step = () => {
        if (k < r.path.length) { const q = r.path[k++]; d[q]++; beep([260 + k * 45]); draw(d, q); T(step, 280); return; }
        if (r.cap) { say(mineP ? '🎉 Capture! You take the seeds opposite!' : '👫 Capture! Your friend takes your seeds.'); beep([523, 659, 784]); d[r.cap.pit] = 0; d[r.cap.opp] = 0; d[st] += r.cap.n; draw(d, st); T(done, 900); } else done();
      };
      const done = () => {
        b = r.b; if (r.over) { draw(b); return end(); }
        turn = r.extra ? p : 1 - p; busy = false; if (turn === ctx.me) fixCur(); draw(b, r.extra ? st : undefined);
        say(turn === ctx.me ? (r.extra ? '⭐ Extra turn! Pick again.' : 'Your turn.') : (r.extra ? '👫 Your friend gets an extra turn…' : "👫 Your friend's turn…"));
        drain(); if (ctx.bot) botKick();
      };
      step();
    }
    function end(quiet) { // quiet: redrawing a finished game after a refresh (no cheer)
      over = true; busy = false; const a = b[myStore()], c = b[oppStore()]; draw(b);
      say(`Game over! Leftover seeds go to their owner's store.<br>${a > c ? `🏆 You win ${a} to ${c}!` : a < c ? `👫 Your friend wins ${c} to ${a}. Good game!` : `🤝 A draw, ${a} each!`}`);
      if (!ctx.dead) { $('#kr-me').innerHTML = again(); $('.kr-again').onclick = playAgain; $('.kr-again').classList.add('kr-tap'); }
      if (quiet) return;
      if (a > c) win('You win at Mancala!'); else beep([330, 262, 196]);
    }
    function playAgain() {
      if (!b || !over || ctx.dead) return;
      if (ctx.host) { if (sendm({ k: 'go' })) start(); else say('Could not reach your friend. Try again.'); }
      else say(sendm({ k: 'again' }) ? 'Asked your friend to start again…' : 'Could not reach your friend. Try again.');
    }
    const accept = d => {
      if (!d || typeof d !== 'object') return null; const k = d.k;
      if (k === 'go' || k === 'again') return { k };
      if (k === 'sy' && mia(d.n, 0, 1e6)) return { k, n: d.n };
      if (k === 'mv' && mia(d.p, 0, 13) && mia(d.n, 1, 1e6)) return { k, p: d.p, n: d.n };
      return null;
    };
    function drain() {
      while (inbox.length && live() && !ctx.dead) {
        if (busy) return;
        const m = inbox.shift();
        if (m.k === 'go') { if (!ctx.host && (!b || over)) start(); }
        else if (!b) continue;
        else if (m.k === 'again') { if (ctx.host && over && sendm({ k: 'go' })) start(); }
        else if (!over && turn === 1 - ctx.me && m.n === seqIn + 1 && MK.own(1 - ctx.me, m.p) && b[m.p] > 0) { seqIn++; run(1 - ctx.me, m.p); return; }
      }
    }
    if (!saved) KNet.onPeer(role => { if (!live()) return; ctx.host = role === 'host'; ctx.me = ctx.host ? 0 : 1; if (ctx.host) { start(); sendm({ k: 'go' }); } });
    KNet.onMessage(d => {
      if (!live() || ctx.dead) return; const m = accept(d); if (!m) return;
      if (m.k === 'sy') { for (let j = m.n; j < mlog.length; j++) sendm({ k: 'mv', n: j + 1, p: mlog[j] }); return; } // friend is missing some of my moves
      if (inbox.length >= 30) inbox.shift(); inbox.push(m); save(); drain();
    });
    // the friend refreshed or came back: messages in the air may have been lost, so say how many of their moves I have (and restart them if they missed 'go')
    const resync = () => {
      if (!live() || ctx.dead || !b) return;
      if (ctx.host && !over && !seqIn) { sendm({ k: 'go' }); mlog.forEach((p, j) => sendm({ k: 'mv', n: j + 1, p })); }
      sendm({ k: 'sy', n: seqIn });
    };
    KNet.onResume(resync); KNet.onFriendBack(resync);
    KNet.onLeft(why => {
      if (!live()) return; ctx.dead = true; clearTimers();
      if (b && over) { say(why === 'left' ? 'Your friend left.' : 'The connection was lost.'); const a = $('.kr-again'); if (a) a.remove(); return 'quiet'; }
    });
    const o = { onBack: mancala, alive: '#' + ID };
    if (saved) { // a refreshed page: redraw the saved game (a move that was still being shown is simply shown finished), then get back into the same room
      ctx.me = saved.me; ctx.host = saved.me === 0; b = saved.b; turn = saved.turn; over = saved.over; cur = saved.cur; seqIn = saved.seqIn; seqOut = saved.seqOut; mlog = saved.mlog; inbox = saved.inbox; sv = { b, turn, over };
      screen(); draw(b);
      if (over) end(true); else { say(turn === ctx.me ? 'Your turn: tap a pit on the bottom row.' : "👫 Your friend's turn…"); fixCur(); draw(b); drain(); }
      KNet.rejoin(o); save(); return; // (the room code is only known after rejoin, so save once more)
    }
    onlineOpen('mancala', ctx, o, code);
  }

  function battleship() { if (!window.KNet) return battleshipLocal(); modeScreen('battleship', 'Battleship ⚓', 'Battleship', '⚓', battleshipLocal, battleshipOnline, bsResume); }
  // the Battleship game kept across a refresh -> a checked state, or null. Boards are stored small: my ship placements [row, col, across] and shots as 10 strings of 0/1/2;
  // the enemy waters are only shots plus the ships already reported sunk [id, row, col, across].
  function bsLoad(s) {
    const shots = a => Array.isArray(a) && a.length === 10 && a.every(r => typeof r === 'string' && /^[012]{10}$/.test(r)), pos = a => Array.isArray(a) && a.length === 2 && mia(a[0], 0, 9) && mia(a[1], 0, 9);
    if (!s || typeof s !== 'object' || (s.me !== 0 && s.me !== 1) || !['place', 'ready', 'battle', 'over'].includes(s.ph) || !shots(s.ms) || !shots(s.fs)) return null;
    if (!Array.isArray(s.mp) || s.mp.length > 5 || !Array.isArray(s.fk) || s.fk.length > 5 || !pos(s.cur) || !mia(s.si, 0, 1e6) || !mia(s.so, 0, 1e6)) return null;
    const me = bsNew(), fv = bsNew();
    if (!s.mp.every(q => Array.isArray(q) && q.length === 3 && mia(q[0], 0, 9) && mia(q[1], 0, 9) && mia(q[2], 0, 1) && bsPlace(me, q[0], q[1], !!q[2]))) return null;
    if (s.ph !== 'place' && me.ships.length !== 5) return null;
    me.shots = s.ms.map(r => Array.from(r, Number)); fv.shots = s.fs.map(r => Array.from(r, Number));
    for (const k of s.fk) {
      if (!Array.isArray(k) || k.length !== 4 || !mia(k[0], 0, 4) || !mia(k[1], 0, 9) || !mia(k[2], 0, 9) || !mia(k[3], 0, 1) || fv.ships.some(x => x.id === k[0])) return null;
      const cells = bsCells(k[1], k[2], BS_SHIPS[k[0]][1], !!k[3]); if (!cells.every(([y, x]) => y < 10 && x < 10)) return null;
      cells.forEach(([y, x]) => { fv.shots[y][x] = 2; fv.occ[y][x] = fv.ships.length; }); fv.ships.push({ id: k[0], name: BS_SHIPS[k[0]][0], len: BS_SHIPS[k[0]][1], cells });
    }
    const pd = s.pd, la = s.la;
    if (pd !== null && !(pd && mia(pd.r, 0, 9) && mia(pd.c, 0, 9) && mia(pd.n, 1, 1e6))) return null;
    if (la !== null && !(la && mia(la.n, 1, 1e6) && mia(la.r, 0, 9) && mia(la.c, 0, 9) && mia(la.s, 0, 2) && (la.s < 2 || (mia(la.i, 0, 4) && Array.isArray(la.z) && la.z.length === 3 && la.z.every(x => mia(x, 0, 9)))))) return null;
    return { me: s.me, ph: s.ph, hz: !!s.hz, cur: s.cur.slice(), mt: !!s.mt, pd: pd && { r: pd.r, c: pd.c, n: pd.n }, si: s.si, so: s.so, mr: !!s.mr, fr: !!s.fr, won: !!s.won, la: la && Object.assign({ k: 'a', n: la.n, r: la.r, c: la.c, s: la.s }, la.s === 2 ? { i: la.i, z: la.z.slice() } : {}), mine: me, fv };
  }
  function bsResume() { const s = KNet.takeState(), r = bsLoad(s); if (r) battleshipOnline(null, r); }
  function battleshipOnline(code, saved) { // saved: the game kept across a refresh (then KNet.rejoin() is used instead of opening a room)
    if (!window.KNet) return;
    stopKr(); if (!saved) KNet.leave();
    const ID = 'kr-b', ctx = krNet = { me: 0, host: false, dead: false }, live = () => krNet === ctx;
    // phase: 'place' (hiding my fleet), 'ready' (fleet hidden, waiting for the friend), 'battle', 'over'.
    // me = my fleet (the friend's shots land here). fv = what I know about the friend's waters: shots only, plus ships once they are reported sunk.
    let me = null, fv = null, phase = '', horiz = true, cur = [4, 4], myTurn = false, pending = null, seqIn = 0, seqOut = 0, myRdy = false, frRdy = false, won = false, m1 = '', m2 = '', la = null, held = null; // held: a shot that arrived while my own shot was still unanswered (after a refresh both sides can resend). la: my last answer to a shot (sent again if the friend asks twice)
    const nm = (r, c) => 'ABCDEFGHIJ'[c] + (r + 1);
    // ----- the friend left or dropped: the computer takes over their side -----
    // Their real fleet is gone with them, so the computer gets a NEW hidden fleet that fits everything already shown: no ship on a miss,
    // every hit covered by a ship, every sunk ship exactly where it was reported. (Honest limit: it is a fresh, fair fleet, not the old one.)
    let bBd = null;
    const botFleet = () => {
      const sunkIds = new Set(fv.ships.map(x => x.id)), hitCells = [];
      for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) if (fv.shots[y][x] === 2 && !(fv.occ[y][x] >= 0)) hitCells.push([y, x]);
      for (let t = 0; t < 6000; t++) {
        const occ = Array.from({ length: 10 }, () => Array(10).fill(-1)), pl = []; let ok = true;
        const put = (id, cells) => { cells.forEach(([y, x]) => occ[y][x] = id); pl[id] = cells; };
        for (const sh of fv.ships) put(sh.id, sh.cells);
        for (let id = 0; id < BS_SHIPS.length && ok; id++) {
          if (sunkIds.has(id)) continue; const len = BS_SHIPS[id][1]; let done = false;
          for (let k = 0; k < 80 && !done; k++) {
            const h = rnd(2) === 0, r = rnd(h ? 10 : 11 - len), c = rnd(h ? 11 - len : 10), cells = bsCells(r, c, len, h);
            if (cells.some(([y, x]) => occ[y][x] >= 0 || fv.shots[y][x] === 1 || (fv.shots[y][x] === 2 && fv.occ[y][x] >= 0)) || cells.every(([y, x]) => fv.shots[y][x] === 2)) continue;
            put(id, cells); done = true;
          }
          if (!done) ok = false;
        }
        if (!ok || !hitCells.every(([y, x]) => occ[y][x] >= 0)) continue;
        const bd = bsNew(); bd.occ = occ; bd.ships = pl.map((cells, id) => ({ name: BS_SHIPS[id][0], len: BS_SHIPS[id][1], cells })); bd.shots = fv.shots.map(r => r.slice());
        return bd;
      }
      const bd = bsNew(); bsRandom(bd); return bd; // (should not happen) a fresh fleet that ignores the old shots
    };
    const botAnswer = d => {
      if (!live() || !ctx.bot || !bBd || phase !== 'battle' || !pending || d.n !== pending.n) return;
      const x = bsFire(bBd, d.r, d.c); if (!x) return;
      const a = { k: 'a', n: d.n, r: d.r, c: d.c, s: x.res === 'miss' ? 0 : x.res === 'hit' ? 1 : 2 };
      if (a.s === 2) { const id = bBd.occ[d.r][d.c], sh = bBd.ships[id]; a.i = id; a.z = [sh.cells[0][0], sh.cells[0][1], sh.cells[0][0] === sh.cells[sh.cells.length - 1][0] ? 1 : 0]; }
      onMsg(a); botKick();
    };
    const botShoot = () => {
      if (!live() || !ctx.bot || phase !== 'battle' || myTurn || pending) return;
      const [r, c] = bsAi(me, Math.min(diff, 2)); onMsg({ k: 'f', n: seqIn + 1, r, c });
    };
    const botKick = () => setTimeout(botShoot, 1100);
    const sendm = d => {
      const r = KNet.send(d);
      if (r && ctx.bot) {
        if (d.k === 'f') setTimeout(() => botAnswer(d), 700);
        else if (d.k === 'again') setTimeout(() => { if (live() && ctx.bot && phase === 'over') onMsg({ k: 'go' }); }, 400);
      }
      return r;
    };
    KNet.onTakeover(() => {
      if (!live() || ctx.dead || !me || !fv) return false;
      ctx.bot = true; bBd = botFleet(); frRdy = true;
      if (phase === 'ready') battle();
      else if (phase === 'battle') { if (pending) botAnswer(pending); else botKick(); }
      return true;
    });
    const left = bd => bd.ships.filter((s, i) => !bsSunk(bd, i)).length;
    function grid(bd, show, cls, prev, curOn) {
      let h = `<div class="kr-bg ${cls}">`;
      for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
        const o = bd.occ[r][c], sh = bd.shots[r][c]; let k = 'kr-c', t = '';
        if (sh === 1) { k += ' miss'; t = '•'; } else if (sh === 2) { const sk = o >= 0 && bsSunk(bd, o); k += sk ? ' sunk' : ' hit'; t = sk ? '🔥' : '💥'; } else if (show && o >= 0) k += ' ship';
        if (prev && prev.set.has(r * 10 + c)) k += prev.ok ? ' pok' : ' pbad';
        if (curOn && cur[0] === r && cur[1] === c) k += ' cur';
        h += `<div class="${k}" data-r="${r}" data-c="${c}">${t}</div>`;
      }
      return h + '</div>';
    }
    const clampPos = (r, c, len) => horiz ? [r, Math.min(c, 10 - len)] : [Math.min(r, 10 - len), c];
    const lv = '<div><button class="pill kr-sm kr-tap" id="kr-lv" type="button">🚪 Leave game</button></div>';
    const save = () => { if (me) KNet.saveState({ me: ctx.me, ph: phase, hz: horiz, cur, mt: myTurn, pd: pending, si: seqIn, so: seqOut, mr: myRdy, fr: frRdy, won, la,
      mp: me.ships.map(sh => [sh.cells[0][0], sh.cells[0][1], sh.cells[0][0] === sh.cells[sh.len - 1][0] ? 1 : 0]), ms: me.shots.map(r => r.join('')), fs: fv.shots.map(r => r.join('')), fk: fv.ships.map(sh => [sh.id, sh.cells[0][0], sh.cells[0][1], sh.cells[0][0] === sh.cells[sh.len - 1][0] ? 1 : 0]) }); };
    function render() {
      const el = $('#kr-bb'); if (!el) return; save();
      if (phase === 'place') {
        const sp = BS_SHIPS[me.ships.length]; let prev = null;
        if (sp) { const [r, c] = clampPos(cur[0], cur[1], sp[1]), cells = bsCells(r, c, sp[1], horiz); prev = { set: new Set(cells.map(([y, x]) => y * 10 + x)), ok: bsFits(me, r, c, sp[1], horiz) }; }
        el.innerHTML = `<div class="kr-st">${sp ? `Hide your ${sp[0]} (${sp[1]} squares) ${horiz ? 'across ↔' : 'down ↕'}` : '⚓ Fleet hidden! Tell your friend you are ready.'}</div>${grid(me, true, 'mine', prev, true)}
          <div>${sp ? '<button class="pill kr-sm kr-tap" id="kr-rot" type="button">🔄 Rotate (R)</button>' : ''}<button class="pill kr-sm kr-tap" id="kr-und" type="button">↩ Undo (Backspace)</button><button class="pill kr-sm kr-tap" id="kr-rnd" type="button">🎲 Random fleet (F)</button></div>
          ${sp ? '<div class="kr-rule">Tap a square, or move with arrows and press Enter. Your friend cannot see your fleet.</div>' : '<button class="go kr-sm kr-tap" id="kr-start" type="button">I am ready! (Enter)</button>'}${lv}`;
        if ($('#kr-rot')) $('#kr-rot').onclick = rotate; $('#kr-und').onclick = undo; $('#kr-rnd').onclick = randomFleet; if ($('#kr-start')) $('#kr-start').onclick = ready;
      } else if (phase === 'ready') {
        el.innerHTML = `<div class="kr-st">✅ Your fleet is hidden.<br>⏳ Waiting for your friend to be ready…</div><div class="kr-lbl">⚓ Your fleet</div>${grid(me, true, 'mine small')}${lv}`;
      } else {
        const can = phase === 'battle' && myTurn && !pending && !ctx.dead;
        el.innerHTML = `<div class="kr-st">${m1 || '&nbsp;'}<br>${m2 || '&nbsp;'}</div><div class="kr-lbl">🎯 Enemy waters (${5 - fv.ships.length} ships left)${can ? ': tap to fire' : ''}</div>${grid(fv, false, 'foe big', null, can)}
          <div class="kr-lbl">⚓ Your fleet (${left(me)} ships left)</div>${grid(me, true, 'mine small')}${phase === 'over' && !ctx.dead ? again() : ''}${lv}`;
        if (phase === 'over' && !ctx.dead) { $('.kr-again').onclick = playAgain; $('.kr-again').classList.add('kr-tap'); }
      }
      $('#kr-lv').onclick = () => KNet.leaveGame();
    }
    function screen() {
      app.innerHTML = `<div class="kr-wrap" id="${ID}"><h1>Battleship ⚓</h1><div class="kr-rule">Hide your fleet where only you can see it. Then take turns firing. Sink all 5 enemy ships first to win!</div><div id="kr-bb" aria-live="polite"></div></div>`;
      $('#kr-bb').onclick = e => { const t = e.target.closest('.kr-c'); if (!t || t.parentNode.classList.contains('small')) return; const r = +t.dataset.r, c = +t.dataset.c; if (phase === 'place') place(r, c); else fire(r, c); };
      if (keyFn) removeEventListener('keydown', keyFn);
      setKey(ID, e => {
        if (!live() || !me) return; const k = e.key;
        if (phase === 'over') { if (k === 'Enter' || k === ' ') playAgain(); return; }
        if (phase === 'place') {
          const all = me.ships.length >= BS_SHIPS.length;
          if (/^[rR]$/.test(k)) return rotate(); if (/^[fF]$/.test(k)) return randomFleet(); if (k === 'Backspace') return undo();
          if (all && (/^[sS]$/.test(k) || k === 'Enter' || k === ' ')) return ready();
          if (k === 'Enter' || k === ' ') return place(cur[0], cur[1]);
        }
        if (k.startsWith('Arrow') && phase !== 'ready') { const dr = k === 'ArrowDown' ? 1 : k === 'ArrowUp' ? -1 : 0, dc = k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0; cur = [Math.max(0, Math.min(9, cur[0] + dr)), Math.max(0, Math.min(9, cur[1] + dc))]; render(); }
        else if (phase === 'battle' && (k === 'Enter' || k === ' ')) fire(cur[0], cur[1]);
      });
    }
    function start() {
      clearTimers(); me = bsNew(); fv = bsNew(); phase = 'place'; horiz = true; cur = [4, 4]; myTurn = false; pending = null; seqIn = seqOut = 0; myRdy = frRdy = won = false; m1 = m2 = ''; la = null; held = null;
      screen(); render();
      if (ctx.bot) { bBd = botFleet(); frRdy = true; }
    }
    function rotate() { if (phase !== 'place') return; horiz = !horiz; render(); }
    function undo() { if (phase !== 'place') return; bsUndo(me); render(); }
    function randomFleet() { if (phase !== 'place') return; bsRandom(me); render(); }
    function place(r, c) { if (phase !== 'place') return; const sp = BS_SHIPS[me.ships.length]; if (!sp) return; const [y, x] = clampPos(r, c, sp[1]); beep([bsPlace(me, y, x, horiz) ? 392 : 200]); render(); }
    function ready() {
      if (phase !== 'place' || me.ships.length < BS_SHIPS.length || ctx.dead) return;
      if (!sendm({ k: 'rdy' })) return;
      myRdy = true; phase = 'ready'; if (frRdy) battle(); else render();
    }
    function battle() { phase = 'battle'; myTurn = ctx.host; cur = [4, 4]; m1 = myTurn ? 'Battle begins! You fire first. Tap an enemy square.' : 'Battle begins! Your friend fires first…'; m2 = ''; render(); if (ctx.bot) botKick(); }
    function fire(r, c) {
      if (phase !== 'battle' || !myTurn || pending || ctx.dead || !mia(r, 0, 9) || !mia(c, 0, 9) || fv.shots[r][c]) return;
      cur = [r, c];
      if (!sendm({ k: 'f', n: seqOut + 1, r, c })) { m2 = 'Could not reach your friend. Try again.'; return render(); }
      seqOut++; pending = { r, c, n: seqOut }; m1 = `You fired at ${nm(r, c)}…`; m2 = ''; beep([300]); render();
    }
    // the friend fired at my waters: I answer (they never see my fleet, only the result)
    function onFire(d) {
      if (phase !== 'battle' || myTurn || pending || d.n !== seqIn + 1 || !mia(d.r, 0, 9) || !mia(d.c, 0, 9) || me.shots[d.r][d.c]) return;
      const x = bsFire(me, d.r, d.c); if (!x) return; seqIn++;
      const a = { k: 'a', n: d.n, r: d.r, c: d.c, s: x.res === 'miss' ? 0 : x.res === 'hit' ? 1 : 2 };
      if (a.s === 2) { const id = me.occ[d.r][d.c], sh = me.ships[id]; a.i = id; a.z = [sh.cells[0][0], sh.cells[0][1], sh.cells[0][0] === sh.cells[sh.cells.length - 1][0] ? 1 : 0]; }
      la = a; sendm(a);
      m1 = `👫 Your friend fired at ${nm(d.r, d.c)}: ${x.res === 'miss' ? 'miss' : x.res === 'hit' ? 'hit!' : `it sank your ${x.ship.name}!`}`; m2 = '';
      if (bsAllSunk(me)) { phase = 'over'; m2 = 'Your friend sank your whole fleet. Good game!'; beep([330, 262, 196]); } else { myTurn = true; m2 = 'Your turn: tap an enemy square.'; }
      render();
    }
    // the friend answered my shot
    function onAnswer(d) {
      if (phase !== 'battle' || !pending || d.n !== pending.n || d.r !== pending.r || d.c !== pending.c || !mia(d.s, 0, 2)) return;
      const r = d.r, c = d.c; let sunk = null;
      if (d.s === 2) {
        const z = d.z; if (!mia(d.i, 0, 4) || !Array.isArray(z) || z.length !== 3 || !mia(z[0], 0, 9) || !mia(z[1], 0, 9) || !mia(z[2], 0, 1)) return;
        if (fv.ships.some(s => s.id === d.i)) return;
        const cells = bsCells(z[0], z[1], BS_SHIPS[d.i][1], !!z[2]);
        if (!cells.every(([y, x]) => y < 10 && x < 10 && fv.shots[y][x] !== 1) || !cells.some(([y, x]) => y === r && x === c)) return;
        sunk = { id: d.i, name: BS_SHIPS[d.i][0], len: BS_SHIPS[d.i][1], cells };
      }
      pending = null; fv.shots[r][c] = d.s === 0 ? 1 : 2;
      if (sunk) { sunk.cells.forEach(([y, x]) => { fv.shots[y][x] = 2; fv.occ[y][x] = fv.ships.length; }); fv.ships.push(sunk); }
      const words = ['💦 Miss', '💥 Hit!', `🔥 You sank the ${sunk && sunk.name}!`];
      m1 = `You fired at ${nm(r, c)}: ${words[d.s]}`; m2 = ''; beep(d.s === 0 ? [200] : [500, 700]);
      if (fv.ships.length >= BS_SHIPS.length) { phase = 'over'; won = true; m2 = '🏆 You sank the whole enemy fleet!'; render(); return win('You win at Battleship!'); }
      myTurn = false; m2 = "👫 Your friend's turn…"; render();
      if (held) { const h = held; held = null; onFire(h); }
    }
    function playAgain() {
      if (phase !== 'over' || ctx.dead) return;
      if (ctx.host) { if (sendm({ k: 'go' })) start(); else { m2 = 'Could not reach your friend. Try again.'; render(); } }
      else { m2 = sendm({ k: 'again' }) ? 'Asked your friend to start again…' : 'Could not reach your friend. Try again.'; render(); }
    }
    function onMsg(d) {
      if (!live() || ctx.dead || !d || typeof d !== 'object') return; const k = d.k;
      if (k === 'go') { if (!ctx.host && (!me || phase === 'over')) start(); return; }
      if (!me) return;
      if (k === 'again') { if (ctx.host && phase === 'over' && sendm({ k: 'go' })) start(); }
      else if (k === 'rdy') { if ((phase === 'place' || phase === 'ready') && !frRdy) { frRdy = true; if (phase === 'ready') battle(); } }
      else if (k === 'f') { if (la && d.n === la.n && d.r === la.r && d.c === la.c) sendm(la); else if (pending) held = d; else onFire(d); } // asked again: my answer was lost
      else if (k === 'a') onAnswer(d);
    }
    if (!saved) KNet.onPeer(role => { if (!live()) return; ctx.host = role === 'host'; ctx.me = ctx.host ? 0 : 1; if (ctx.host) { start(); sendm({ k: 'go' }); } });
    KNet.onMessage(onMsg);
    // the friend refreshed or came back: anything I sent in the last moments may have been lost, so send it again (the receiver ignores what it already has)
    const resync = () => {
      if (!live() || ctx.dead || !me) return;
      if (ctx.host && (phase === 'place' || phase === 'ready') && !frRdy && !seqIn && !seqOut) sendm({ k: 'go' });
      if (myRdy && phase !== 'over') sendm({ k: 'rdy' });
      if (pending) sendm({ k: 'f', n: pending.n, r: pending.r, c: pending.c });
    };
    KNet.onResume(resync); KNet.onFriendBack(resync);
    KNet.onLeft(why => {
      if (!live()) return; ctx.dead = true;
      if (me && phase === 'over') { m2 = why === 'left' ? 'Your friend left.' : 'The connection was lost.'; render(); return 'quiet'; }
    });
    const o = { onBack: battleship, alive: '#' + ID };
    if (saved) { // a refreshed page: redraw the saved game, then get back into the same room
      ctx.me = saved.me; ctx.host = saved.me === 0; me = saved.mine; fv = saved.fv; phase = saved.ph; horiz = saved.hz; cur = saved.cur; myTurn = saved.mt; pending = saved.pd; seqIn = saved.si; seqOut = saved.so; myRdy = saved.mr; frRdy = saved.fr; won = saved.won; la = saved.la;
      m1 = phase === 'over' ? '' : pending ? `You fired at ${nm(pending.r, pending.c)}…` : phase === 'battle' ? (myTurn ? 'Welcome back! Your turn: tap an enemy square.' : "👫 Waiting for your friend's shot…") : '';
      m2 = phase === 'over' ? (won ? '🏆 You sank the whole enemy fleet!' : 'Your friend sank your whole fleet. Good game!') : '';
      screen(); render(); KNet.rejoin(o); save(); return; // (the room code is only known after rejoin, so save once more)
    }
    onlineOpen('battleship', ctx, o, code);
  }
  (window.KNetGames = window.KNetGames || {}).mancala = Object.assign(window.KNetGames.mancala || {}, { name: 'Mancala', emoji: '🪨', band: BAND, join: null });
  (window.KNetGames = window.KNetGames || {}).battleship = Object.assign(window.KNetGames.battleship || {}, { name: 'Battleship', emoji: '⚓', band: BAND, join: null });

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
    if (window.KAuto && !tw()) KAuto.make({ host: '#' + ID, alive: () => $('#' + ID), step: () => { if (over) return 'stop'; if (busy || turn !== 1) return false; human(dbAi(s, Math.min(diff, 1))); return true; } });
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
    if (window.KAuto && !tw()) KAuto.make({ host: '#' + ID, alive: () => $('#' + ID), step: () => {
      if (over()) return 'stop'; if (busy || s.turn !== 1) return false;
      const m = nmAi(s, Math.min(diff, 1)); nmStep(s, m.from, m.to); lastTo = m.to; beep([300]);
      if (m.rem >= 0) { s.b[m.rem] = 0; endTurn(true); } else endTurn(m.from < 0); return true; } });
    newGame();
  }

  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🪨', 'Mancala', 'Sow seeds, capture, extra turns', '#8d5524', mancala],
    ['⚓', 'Battleship', 'Sink the hidden enemy fleet', '#1971c2', battleship],
    ['🔲', 'Dots and Boxes', 'Close boxes, go again', '#7048e8', dotsBoxes],
    ['⚫', "Nine Men's Morris", 'Make mills, remove pieces', '#495057', morris],
  ]);
})();
