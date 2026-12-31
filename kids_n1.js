/* kids_n1.js: eight original puzzle games for Kangaroo Corner. Prefix n1- */
(function () {
  const reg = (b, e) => { (window.KG = window.KG || {})[b] = ((window.KG || {})[b] || []).concat([e]); };
  const q = s => app.querySelector(s), qa = s => [...app.querySelectorAll(s)];
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  let KH = null;
  function keys(rootId, fn) { // one keydown handler at a time; it removes itself when the game is gone
    if (KH) removeEventListener('keydown', KH);
    KH = e => { if (!document.getElementById(rootId)) { removeEventListener('keydown', KH); KH = null; return; } if (e.ctrlKey || e.metaKey || e.altKey) return; fn(e); };
    addEventListener('keydown', KH);
  }
  function css() {
    if (document.getElementById('n1-style')) return;
    const s = document.createElement('style'); s.id = 'n1-style';
    s.textContent = '.n1-box{max-width:480px;margin:0 auto;text-align:center}.n1-box h1{margin:4px 0}.n1-ins{font-size:clamp(13px,3.6vw,16px);margin:4px 0 8px}'
      + '.n1-st{font-size:clamp(14px,4vw,18px);font-weight:800;min-height:26px;margin:4px 0}'
      + '.n1-row{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:8px 0}'
      + '.n1-b{font:inherit;font-size:clamp(15px,4.2vw,19px);min-width:48px;min-height:48px;border:0;border-radius:14px;background:#fff;box-shadow:0 4px 0 #0003;cursor:pointer;touch-action:manipulation;padding:0 14px;color:#222}'
      + '.n1-b:active{transform:translateY(3px);box-shadow:0 1px 0 #0003}.n1-b.on{background:#ffd43b}.n1-b[disabled]{opacity:.45}.n1-b.hot{background:#ffd43b;animation:n1-pu 1s infinite}.n1-b[hidden]{display:none}'
      + '@keyframes n1-pu{50%{transform:scale(1.06)}}.n1-sh{animation:n1-sh .25s}@keyframes n1-sh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}'
      + '.n1-g{display:grid;gap:2px;margin:6px auto;max-width:min(100%,400px);user-select:none;-webkit-user-select:none;touch-action:manipulation}'
      + '.n1-bc{aspect-ratio:1;border-radius:5px;background:#dbe4ff;min-width:0}.n1-bg.wood .n1-bc{background:#ead9b8}.n1-bg.wood .n1-bc.alt{background:#dcc59b}'
      + '.n1-bc.ok{box-shadow:inset 0 0 0 4px #2f9e44;background:#b2f2bb!important}.n1-bc.no{box-shadow:inset 0 0 0 4px #e03131;background:#ffc9c9!important}'
      + '.n1-pc{width:92px;height:92px;border:0;border-radius:14px;background:#fff;box-shadow:0 4px 0 #0003;display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:manipulation;padding:0}.n1-pc.on{background:#ffd43b}.n1-pc.used{background:#0000;box-shadow:none;cursor:default}'
      + '.n1-mini{display:grid;gap:1px}.n1-mini i{width:16px;height:16px;border-radius:3px;display:block}'
      + '.n1-shelves{display:grid;gap:10px;margin:8px auto;max-width:420px}.n1-shelf{display:flex;gap:4px;padding:4px 6px 10px;border-radius:8px;background:#f1d9a8;border-bottom:8px solid #a5673f;cursor:pointer;min-height:58px}.n1-shelf.tgt{background:#ffe9b8}'
      + '.n1-it{flex:1;min-width:0;height:48px;display:flex;align-items:center;justify-content:center;font-size:clamp(26px,8vw,34px);border-radius:10px}.n1-it.on{background:#ffd43b;transform:translateY(-6px)}'
      + '.n1-tubes{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px auto;max-width:440px}.n1-tube{width:46px;min-height:156px;border:3px solid #868e96;border-top:0;border-radius:0 0 24px 24px;background:#ffffffaa;display:flex;flex-direction:column-reverse;align-items:center;padding:3px 0;gap:2px;cursor:pointer;touch-action:manipulation;box-sizing:border-box}'
      + '.n1-tube.on{border-color:#f59f00;background:#fff3bf}.n1-ball{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:800;color:#fff;box-shadow:inset -3px -3px 0 #0003}.n1-ball.up{transform:translateY(-10px)}'
      + '.n1-cd{display:grid;gap:1px;margin:6px auto;max-width:min(100%,400px);touch-action:none;user-select:none;-webkit-user-select:none;background:#343a40;padding:2px;border-radius:10px;box-sizing:border-box}'
      + '.n1-cd div{aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:clamp(16px,6vw,26px);line-height:1;color:#fff;min-width:0;overflow:hidden}.n1-cd .f{background:#e9ecef}.n1-cd .w{background:#343a40}.n1-cd .dn{opacity:.3}'
      + '.n1-cd .b{border-radius:6px;cursor:grab;box-shadow:inset 0 0 0 2px #0002}.n1-cd .b.s{box-shadow:inset 0 0 0 3px #212529,0 0 0 2px #fff}'
      + '.n1-pad{display:grid;grid-template-columns:repeat(3,56px);gap:6px;justify-content:center;margin:6px auto}'
      + '.n1-mj{position:relative;margin:8px auto;user-select:none;-webkit-user-select:none}.n1-mt{position:absolute;display:flex;align-items:center;justify-content:center;border-radius:6px;background:#fff8e1;box-shadow:2px 2px 0 #b08d57,0 0 0 1px #b08d57;cursor:pointer;box-sizing:border-box}'
      + '.n1-mt.blk{background:#d9d2c0;cursor:not-allowed;filter:brightness(.88)}.n1-mt.sl{background:#ffe066}.n1-mt.hn{background:#b2f2bb;animation:n1-pu .6s infinite}'
      + '.n1-ts{position:relative;margin:8px auto}.n1-tl{position:absolute;display:flex;align-items:center;justify-content:center;border-radius:10px;background:#fff;box-shadow:0 3px 0 #868e96,0 0 0 1px #868e96;cursor:pointer;box-sizing:border-box}.n1-tl.cv{background:#adb5bd;cursor:not-allowed;filter:brightness(.75)}'
      + '.n1-tray{display:flex;gap:2px;justify-content:center;margin:8px auto;max-width:360px;padding:4px;border-radius:12px;background:#a5673f}.n1-slot{flex:1;min-width:0;height:48px;border-radius:8px;background:#e2c496;display:flex;align-items:center;justify-content:center;font-size:clamp(22px,7vw,30px)}.n1-slot.f{background:#fff}'
      + '.n1-ae{position:relative;display:grid;gap:4px;margin:8px auto;max-width:min(100%,360px);user-select:none;-webkit-user-select:none}.n1-ar{aspect-ratio:1;min-height:44px;border:0;border-radius:10px;background:#e7f5ff;font-size:clamp(22px,7vw,30px);color:#1c7ed6;cursor:pointer;touch-action:manipulation;padding:0;display:flex;align-items:center;justify-content:center}'
      + '.n1-ar.e{background:#f1f3f5;cursor:default}.n1-ar.bad{background:#ffc9c9}.n1-ar.hint{background:#b2f2bb}.n1-ar span{display:block;line-height:1}.n1-gh{position:absolute;display:flex;align-items:center;justify-content:center;font-size:clamp(22px,7vw,30px);color:#1c7ed6;pointer-events:none;transition:transform .4s ease-in,opacity .4s}';
    document.head.appendChild(s);
  }
  const hasRoot = id => !!document.getElementById(id);

  //#LOGIC-START
  // ---------- Block Fit / Wood Blocks
  const shp = rows => { const o = []; rows.forEach((s, r) => [...s].forEach((ch, c) => { if (ch === '#') o.push([r, c]); })); return o; };
  const BF_SHAPES = [['#'], ['#'], ['##'], ['#', '#'], ['###'], ['#', '#', '#'], ['####'], ['#', '#', '#', '#'], ['#####'], ['#', '#', '#', '#', '#'], ['##', '##'], ['###', '###', '###'], ['###', '###'], ['##', '##', '##'],
    ['##', '#.'], ['##', '.#'], ['#.', '##'], ['.#', '##'], ['###', '#..', '#..'], ['###', '..#', '..#'], ['#..', '#..', '###'], ['..#', '..#', '###'], ['###', '.#.'], ['.#.', '###'], ['##.', '.##'], ['.##', '##.']].map(shp);
  const bfBox = s => [Math.max(...s.map(p => p[0])) + 1, Math.max(...s.map(p => p[1])) + 1];
  const bfCan = (G, s, r, c) => s.every(([a, b]) => { const y = r + a, x = c + b; return y >= 0 && x >= 0 && y < G.length && x < G.length && !G[y][x]; });
  const bfPlace = (G, s, r, c, v) => s.forEach(([a, b]) => { G[r + a][c + b] = v; });
  function bfClear(G, boxes) { // clears full rows, columns and (if boxes) 3x3 regions. Returns how many lines and cells.
    const N = G.length, kill = new Set(); let lines = 0;
    for (let r = 0; r < N; r++) if (G[r].every(Boolean)) { lines++; for (let c = 0; c < N; c++) kill.add(r * N + c); }
    for (let c = 0; c < N; c++) { let f = true; for (let r = 0; r < N; r++) if (!G[r][c]) f = false; if (f) { lines++; for (let r = 0; r < N; r++) kill.add(r * N + c); } }
    if (boxes) for (let br = 0; br < N; br += 3) for (let bc = 0; bc < N; bc += 3) { let f = true; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) if (!G[br + y][bc + x]) f = false; if (f) { lines++; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) kill.add((br + y) * N + bc + x); } }
    kill.forEach(k => { G[Math.floor(k / N)][k % N] = 0; });
    return { lines, cells: kill.size };
  }
  function bfAny(G, shapes) { const N = G.length; return shapes.some(s => { if (!s) return false; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (bfCan(G, s, r, c)) return true; return false; }); }
  function bfSet(G) { let a; for (let t = 0; t < 40; t++) { a = [0, 1, 2].map(() => ({ s: pick(BF_SHAPES), c: 1 + rnd(6) })); if (bfAny(G, a.map(p => p.s))) return a; } return a; }
  // ---------- Shelf Sort
  const SS_LV = [[3, 3], [4, 4], [5, 5], [6, 5], [7, 6], [8, 7], [9, 8], [10, 8]], SS_CAP = 4;
  const ssHasTriple = S => S.some(s => [...new Set(s)].some(t => s.filter(x => x === t).length >= 3));
  function ssMake(types, shelves) {
    let S;
    for (let tries = 0; tries < 300; tries++) {
      const items = shuffle(Array.from({ length: types * 3 }, (_, i) => Math.floor(i / 3)));
      S = Array.from({ length: shelves }, () => []);
      items.forEach(t => { const open = S.map((s, i) => i).filter(i => S[i].length < SS_CAP); S[pick(open)].push(t); });
      if (!ssHasTriple(S)) return S;
    }
    return S;
  }
  function ssClear(S) { let n = 0; S.forEach(s => { [...new Set(s)].forEach(t => { if (s.filter(x => x === t).length >= 3) { let k = 3; for (let i = s.length - 1; i >= 0 && k; i--) if (s[i] === t) { s.splice(i, 1); k--; } n++; } }); }); return n; }
  // best-first search for the Auto helpers: next(state) gives [[move, state2], ...]; returns the list of moves or null
  function n1Plan(s0, next, key, h, goal, cap) {
    const seen = new Map([[key(s0), null]]), bk = []; let n = 0, lo = 0; const push = (s, k) => { const v = Math.max(0, Math.round(h(s))); (bk[v] = bk[v] || []).push([s, k]); if (v < lo) lo = v; }; push(s0, key(s0));
    for (;;) {
      while (lo < bk.length && !(bk[lo] && bk[lo].length)) lo++; if (lo >= bk.length || n++ >= cap) return null;
      const [s, k] = bk[lo].pop();
      if (goal(s)) { const path = []; let c = k; while (seen.get(c)) { path.push(seen.get(c)[0]); c = seen.get(c)[1]; } return path.reverse(); }
      for (const [mv, s2] of next(s)) { const k2 = key(s2); if (seen.has(k2)) continue; seen.set(k2, [mv, k]); push(s2, k2); }
    }
  }
  // ---------- Ball Tubes
  const BT_LV = [3, 4, 5, 5, 6, 6, 7, 8, 9, 10], BT_CAP = 4;
  const btSolved = T => T.every(t => t.length === 0 || (t.length === BT_CAP && t.every(x => x === t[0])));
  const btCan = (T, a, b) => a !== b && T[a].length > 0 && T[b].length < BT_CAP && (T[b].length === 0 || T[b][T[b].length - 1] === T[a][T[a].length - 1]);
  function btMake(nc) { // start from the solved state and make random backwards moves, so every level can be solved
    let T;
    for (let t = 0; t < 60; t++) {
      T = Array.from({ length: nc + 2 }, (_, i) => i < nc ? Array(BT_CAP).fill(i) : []);
      for (let k = 0; k < 120 * nc; k++) {
        const b = rnd(T.length), x = T[b][T[b].length - 1];
        if (x === undefined || (T[b].length > 1 && T[b][T[b].length - 2] !== x)) continue;
        const a = rnd(T.length); if (a === b || T[a].length >= BT_CAP) continue;
        T[b].pop(); T[a].push(x);
      }
      if (!T.some(t => t.length === BT_CAP && t.every(x => x === t[0]))) return T;
    }
    return T;
  }
  // ---------- Colour Doors
  const CD_DIR = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] }, CD_EDGE = { U: 'T', D: 'B', L: 'L', R: 'R' };
  const CD_S1 = [[1, 1]], CD_S2 = [[1, 1], [1, 2], [2, 1]], CD_S3 = [[1, 1], [1, 2], [2, 1], [2, 2]];
  const CD_LV = [{ n: 4, nb: 2, sh: CD_S1 }, { n: 4, nb: 3, sh: CD_S2 }, { n: 5, nb: 3, sh: CD_S2 }, { n: 5, nb: 4, sh: CD_S3 }, { n: 5, nb: 4, sh: CD_S3 },
    { n: 6, nb: 4, sh: CD_S3 }, { n: 6, nb: 5, sh: CD_S3 }, { n: 6, nb: 5, sh: CD_S3 }, { n: 7, nb: 6, sh: CD_S3 }, { n: 7, nb: 6, sh: CD_S3 }];
  function cdStep(lv, bl, bi, d) { // returns 'move', 'exit' or null
    const b = bl[bi], n = lv.n, nr = b.r + CD_DIR[d][0], nc = b.c + CD_DIR[d][1];
    if (nr < 0 || nc < 0 || nr + b.h > n || nc + b.w > n) {
      const dd = lv.doors[b.k]; if (!dd || dd.e !== CD_EDGE[d]) return null;
      const horiz = dd.e === 'T' || dd.e === 'B', lo = horiz ? b.c : b.r, ext = horiz ? b.w : b.h;
      return lo >= dd.s && lo + ext <= dd.s + dd.len ? 'exit' : null;
    }
    for (const o of bl) { if (o === b || o.gone) continue; if (nr < o.r + o.h && nr + b.h > o.r && nc < o.c + o.w && nc + b.w > o.c) return null; }
    return 'move';
  }
  function cdSolve(lv, bl0, cap) { // best-first search. Returns the number of moves of a solution it finds, or 0
    const n = lv.n, key = bl => bl.map(b => b.gone ? 'x' : b.r + ',' + b.c).join('|');
    const hh = bl => { let s = 0; bl.forEach(b => { if (b.gone) return; const d = lv.doors[b.k]; s += 1 + (d.e === 'T' ? Math.abs(b.c - d.s) + b.r : d.e === 'B' ? Math.abs(b.c - d.s) + (n - b.h - b.r) : d.e === 'L' ? Math.abs(b.r - d.s) + b.c : Math.abs(b.r - d.s) + (n - b.w - b.c)); }); return s; };
    const start = bl0.map(b => ({ ...b })), seen = new Set([key(start)]), buckets = {}; let lo = hh(start), count = 0;
    (buckets[lo] = buckets[lo] || []).push({ bl: start, d: 0 });
    while (count < (cap || 15000)) {
      while (lo < 400 && !(buckets[lo] && buckets[lo].length)) lo++;
      if (lo >= 400) return 0;
      const cur = buckets[lo].pop(); count++;
      if (cur.bl.every(b => b.gone)) return cur.d;
      for (let i = 0; i < cur.bl.length; i++) { if (cur.bl[i].gone) continue; for (const d of ['U', 'D', 'L', 'R']) {
        const r = cdStep(lv, cur.bl, i, d); if (!r) continue;
        const nb = cur.bl.map(b => ({ ...b })); if (r === 'exit') nb[i].gone = true; else { nb[i].r += CD_DIR[d][0]; nb[i].c += CD_DIR[d][1]; }
        const k = key(nb); if (seen.has(k)) continue; seen.add(k); const h = hh(nb); if (h < lo) lo = h; (buckets[h] = buckets[h] || []).push({ bl: nb, d: cur.d + 1 });
      } }
    }
    return 0;
  }
  function cdGen(L) {
    const P = CD_LV[Math.min(L, CD_LV.length - 1)], n = P.n;
    for (let t = 0; t < 400; t++) {
      const occ = Array.from({ length: n }, () => Array(n).fill(0)), bl = []; let ok = true;
      for (let k = 0; k < P.nb && ok; k++) {
        let placed = false;
        for (let tr = 0; tr < 40 && !placed; tr++) {
          const [h, w] = pick(P.sh), r = rnd(n - h + 1), c = rnd(n - w + 1); let free = true;
          for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (occ[r + y][c + x]) free = false;
          if (free) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) occ[r + y][c + x] = 1; bl.push({ k, r, c, h, w, gone: false }); placed = true; }
        }
        if (!placed) ok = false;
      }
      if (!ok) continue;
      const doors = {}, used = { T: [], B: [], L: [], R: [] };
      for (const b of bl) {
        let set = false;
        for (let tr = 0; tr < 30 && !set; tr++) {
          const e = pick(['T', 'B', 'L', 'R']), len = (e === 'T' || e === 'B') ? b.w : b.h, s = rnd(n - len + 1);
          if (used[e].some(u => s < u[0] + u[1] && s + len > u[0])) continue;
          used[e].push([s, len]); doors[b.k] = { e, s, len }; set = true;
        }
        if (!set) ok = false;
      }
      if (!ok) continue;
      const lv = { n, doors }, sol = cdSolve(lv, bl);
      if (sol >= P.nb + 3) return { lv, bl };
    }
    return { lv: { n: 4, doors: { 0: { e: 'T', s: 0, len: 1 } } }, bl: [{ k: 0, r: 2, c: 0, h: 1, w: 1, gone: false }] };
  }
  // ---------- Mahjong Pairs
  function mjLayout() {
    const o = [], add = (l, xs, ys) => xs.forEach(x => ys.forEach(y => o.push({ x, y, l })));
    add(0, [0, 2, 4, 6, 8, 10, 12, 14], [0, 2, 4, 6]); add(1, [3, 5, 7, 9, 11], [1, 3, 5]); add(2, [4, 6, 8, 10], [2, 4]); add(3, [5, 7, 9], [3]);
    return o;
  }
  function mjFree(T, a, i) {
    if (!a[i]) return false; const t = T[i]; let L = false, R = false;
    for (let j = 0; j < T.length; j++) {
      if (!a[j] || j === i) continue; const u = T[j], dx = u.x - t.x, dy = u.y - t.y;
      if (u.l === t.l + 1 && Math.abs(dx) < 2 && Math.abs(dy) < 2) return false;
      if (u.l === t.l && Math.abs(dy) < 2) { if (dx === -2) L = true; if (dx === 2) R = true; }
    }
    return !(L && R);
  }
  function mjDeal(T, a0, pairSyms) { // deals pairs by removing two free tiles at a time, so the layout can always be cleared
    const a = a0.slice(), out = new Array(T.length).fill(null); let k = 0;
    const total = a.filter(Boolean).length / 2;
    for (let n = 0; n < total; n++) {
      const free = []; for (let i = 0; i < T.length; i++) if (mjFree(T, a, i)) free.push(i);
      if (free.length < 2) return null;
      const two = shuffle(free).slice(0, 2); out[two[0]] = out[two[1]] = pairSyms[k++]; a[two[0]] = a[two[1]] = false;
    }
    return out;
  }
  function mjPairs(T, a, sym) { const f = []; for (let i = 0; i < T.length; i++) if (mjFree(T, a, i)) f.push(i); const o = []; for (let x = 0; x < f.length; x++) for (let y = x + 1; y < f.length; y++) if (sym[f[x]] === sym[f[y]]) o.push([f[x], f[y]]); return o; }
  // ---------- Tile Stack
  const TS_LV = [15, 18, 24, 30, 36], TS_TYPES = [5, 5, 6, 6, 7], TS_TRAY = 7;
  function tsBuild(N, symCount) {
    const grid = (l, c0, r0, cols, rows, dx, dy) => { const o = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) o.push({ x: c0 + c + dx, y: r0 + r + dy, l }); return o; };
    const k2 = Math.round(N * .12), k1 = Math.round(N * .3), k0 = N - k1 - k2;
    const P = shuffle(grid(0, 0, 0, 6, 4, 0, 0)).slice(0, k0).concat(shuffle(grid(1, 0, 0, 5, 3, .5, .5)).slice(0, k1), shuffle(grid(2, 1, 1, 4, 2, 0, 0)).slice(0, k2));
    const tri = N / 3, T = Math.min(tri, symCount), s = []; for (let t = 0; t < tri; t++) for (let k = 0; k < 3; k++) s.push(t % T);
    const ss = shuffle(s); P.forEach((p, i) => { p.s = ss[i]; }); return P;
  }
  const tsCovered = (P, gone, i) => P.some((u, j) => j !== i && !gone[j] && u.l > P[i].l && Math.abs(u.x - P[i].x) < 1 && Math.abs(u.y - P[i].y) < 1);
  function tsAdd(tray, s) { let at = -1; tray.forEach((x, i) => { if (x === s) at = i; }); const t = tray.slice(); t.splice(at < 0 ? t.length : at + 1, 0, s); return t; }
  function tsClear(tray) { for (const s of new Set(tray)) if (tray.filter(x => x === s).length >= 3) { const t = []; let k = 3; tray.forEach(x => { if (x === s && k > 0) k--; else t.push(x); }); return { tray: t, cleared: true }; } return { tray, cleared: false }; }
  // ---------- Arrow Escape
  const AE_D = [[-1, 0], [0, 1], [1, 0], [0, -1]], AE_LV = [[4, 7], [5, 11], [5, 13], [6, 16], [6, 19], [7, 20], [7, 22], [7, 24]];
  const aePath = (n, r, c, d) => { const o = []; let y = r + AE_D[d][0], x = c + AE_D[d][1]; while (y >= 0 && x >= 0 && y < n && x < n) { o.push([y, x]); y += AE_D[d][0]; x += AE_D[d][1]; } return o; };
  const aeBlocker = (g, r, c) => aePath(g.length, r, c, g[r][c]).find(([y, x]) => g[y][x] !== null) || null;
  function aeGen1(n, cnt) { // each arrow is placed so it never blocks an earlier one, so the board can always be cleared
    const g = Array.from({ length: n }, () => Array(n).fill(null)), placed = [];
    for (let t = 0; t < 3000 && placed.length < cnt; t++) {
      const r = rnd(n), c = rnd(n), d = rnd(4); if (g[r][c] !== null) continue;
      if (placed.some(([y, x]) => aePath(n, y, x, g[y][x]).some(([a, b]) => a === r && b === c))) continue;
      g[r][c] = d; placed.push([r, c]);
    }
    return { g, k: placed.length };
  }
  function aeGen(n, cnt) { let best = null; for (let t = 0; t < 60; t++) { const o = aeGen1(n, cnt); if (!best || o.k > best.k) best = o; if (o.k >= cnt) break; } return best.g; }
  window.N1 = { BF_SHAPES, bfBox, bfCan, bfPlace, bfClear, bfAny, bfSet, ssMake, ssClear, ssHasTriple, SS_LV, btMake, btCan, btSolved, BT_LV, cdStep, cdSolve, cdGen, CD_LV, mjLayout, mjFree, mjDeal, mjPairs, tsBuild, tsCovered, tsAdd, tsClear, aeGen, aePath, aeBlocker, AE_LV, dbg: null };
  //#LOGIC-END

  const BEST = {};
  // ===== 1 and 2. Block Fit and Wood Blocks share one engine
  const BPAL = ['#ff6b6b', '#ffa94d', '#fcc419', '#51cf66', '#339af0', '#cc5de8'], WPAL = ['#a1662f', '#c98b4a', '#8d5524', '#d9a066', '#7b4b24', '#b5793c'];
  function blockGame(cfg) {
    clearTimers(); css();
    const id = cfg.id, N = cfg.N, boxes = cfg.boxes, pal = cfg.pal, GI = '#' + id + 'g';
    let G, pcs, sel, pv, score, over, got;
    app.innerHTML = `<div class="n1-box" id="${id}"><h1>${cfg.title}</h1><div class="n1-ins">${cfg.ins}</div><div class="n1-st" id="${id}s"></div><div class="n1-g n1-bg ${cfg.cls}" id="${id}g" style="grid-template-columns:repeat(${N},1fr)"></div><div class="n1-row" id="${id}p"></div><div class="n1-row"><button class="n1-b" id="${id}n" type="button">🔄 New game</button></div></div>`;
    const status = m => { q('#' + id + 's').textContent = m || `Score ${score}  ·  Best ${BEST[id] || 0}  ·  Goal ${cfg.goal}`; };
    const cellsEl = () => qa(GI + ' .n1-bc');
    const drawGrid = () => { q(GI).innerHTML = G.map((row, r) => row.map((v, c) => `<div class="n1-bc${boxes && (Math.floor(r / 3) + Math.floor(c / 3)) % 2 ? ' alt' : ''}" data-r="${r}" data-c="${c}"${v ? ` style="background:${pal[v - 1]}"` : ''}></div>`).join('')).join(''); };
    const drawPieces = () => { q('#' + id + 'p').innerHTML = pcs.map((p, i) => { if (!p) return '<span class="n1-pc used"></span>'; const [h, w] = bfBox(p.s), set = new Set(p.s.map(a => a[0] * w + a[1]));
      return `<button class="n1-pc${i === sel ? ' on' : ''}" data-p="${i}" type="button" aria-label="Piece ${i + 1}"><span class="n1-mini" style="grid-template-columns:repeat(${w},16px)">${Array.from({ length: h * w }, (_, k) => `<i${set.has(k) ? ` style="background:${pal[p.c - 1]}"` : ''}></i>`).join('')}</span></button>`; }).join(''); };
    const paintPv = () => { const els = cellsEl(); els.forEach(e => e.classList.remove('ok', 'no')); if (pv) pv.cells.forEach(([r, c]) => els[r * N + c].classList.add(pv.ok ? 'ok' : 'no')); };
    const setPv = (r, c) => { if (sel < 0 || !pcs[sel]) { pv = null; return paintPv(); } const s = pcs[sel].s, [h, w] = bfBox(s);
      const r0 = Math.max(0, Math.min(N - h, r - Math.floor((h - 1) / 2))), c0 = Math.max(0, Math.min(N - w, c - Math.floor((w - 1) / 2)));
      pv = { r0, c0, cells: s.map(([a, b]) => [r0 + a, c0 + b]), ok: bfCan(G, s, r0, c0) }; paintPv(); };
    const fresh = () => { G = Array.from({ length: N }, () => Array(N).fill(0)); pcs = bfSet(G); sel = 0; pv = null; score = 0; over = false; got = false; drawGrid(); drawPieces(); status('Pick a piece, then tap the board. Tap again to drop it.'); };
    const place = () => {
      const p = pcs[sel]; bfPlace(G, p.s, pv.r0, pv.c0, p.c); pcs[sel] = null;
      const res = bfClear(G, boxes); score += p.s.length + 10 * res.lines * res.lines; BEST[id] = Math.max(BEST[id] || 0, score);
      beep(res.lines ? [523, 659, 784] : [330]);
      if (pcs.every(x => !x)) pcs = bfSet(G);
      sel = pcs.findIndex(Boolean); pv = null; drawGrid(); drawPieces();
      if (!bfAny(G, pcs.map(x => x && x.s))) { over = true; beep([200, 150]); status(`No more room! Final score ${score}. Press New game.`); return; }
      if (!got && score >= cfg.goal) { got = true; status(`🎉 Goal reached: ${score}! Keep going for a high score.`); win('You reached ' + cfg.goal + ' points!'); return; }
      status(res.lines ? `✨ ${res.lines} line${res.lines > 1 ? 's' : ''} cleared!` : '');
    };
    q(GI).addEventListener('click', e => { if (over) return; const c = e.target.closest('[data-r]'); if (!c || sel < 0) return; const r = +c.dataset.r, cc = +c.dataset.c;
      const bb = pv && pcs[sel] ? bfBox(pcs[sel].s) : [0, 0]; // tapping anywhere inside the preview drops the block
      if (pv && pv.ok && r >= pv.r0 && cc >= pv.c0 && r < pv.r0 + bb[0] && cc < pv.c0 + bb[1]) place(); else setPv(r, cc); });
    q(GI).addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || over) return; const c = e.target.closest('[data-r]'); if (c && sel >= 0) setPv(+c.dataset.r, +c.dataset.c); });
    q('#' + id + 'p').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b || over) return; sel = +b.dataset.p; pv = null; drawPieces(); paintPv(); });
    q('#' + id + 'n').onclick = fresh;
    keys(id, e => { const k = '123'.indexOf(e.key); if (k >= 0 && pcs[k] && !over) { sel = k; pv = null; drawPieces(); paintPv(); } });
    fresh(); N1.dbg = () => ({ G, pcs, sel, get over() { return over; }, score, place: (i, r, c) => { sel = i; setPv(r, c); if (pv && pv.ok) { place(); return true; } return false; } });
  }
  const blockFit = () => blockGame({ id: 'n1-bf', N: 8, boxes: false, pal: BPAL, cls: '', title: 'Block Fit 🧱', goal: 300, ins: 'Pick a block shape, then tap the board to place it. Tap again to drop it. Fill a whole row or column to clear it. The game ends when no shape fits.' });
  const woodBlocks = () => blockGame({ id: 'n1-wb', N: 9, boxes: true, pal: WPAL, cls: 'wood', title: 'Wood Blocks 🪵', goal: 400, ins: 'Pick a wooden block, then tap the board to place it. Tap again to drop it. Full rows, full columns and full 3 by 3 squares all clear. The game ends when no block fits.' });

  // ===== 3. Shelf Sort
  const SS_ICONS = ['🧸', '🍎', '📘', '🍯', '🎈', '🧦', '🔔', '🍋', '🚗', '🌵'];
  function shelfSort() {
    clearTimers(); css(); const id = 'n1-ss'; let lv = [0, 3, 5][window.KLevel ? KLevel.get('Shelf Sort') : 0], S, sel = null, hist = [], done = false, moves = 0;
    app.innerHTML = `<div class="n1-box" id="${id}"><h1>Shelf Sort 🧺</h1>${window.KLevel ? KLevel.html('Shelf Sort', ['Easy: start simple', 'Medium: start mid-way', 'Hard: start tough']) : ''}<div class="n1-ins">Tap an item, then tap a shelf to move it there. Put 3 of the same item on one shelf and they vanish. Clear every shelf!</div><div class="n1-st" id="n1-sss"></div><div class="n1-shelves" id="n1-ssb"></div><div class="n1-row"><button class="n1-b" id="n1-ssu" type="button">↩️ Undo</button><button class="n1-b" id="n1-ssr" type="button">🔄 Restart level</button><button class="n1-b hot" id="n1-ssx" type="button" hidden>Next level ▶</button></div></div>`;
    if (window.KLevel) KLevel.wire(app, 'Shelf Sort', shelfSort);
    const status = m => { q('#n1-sss').textContent = m || `Level ${lv + 1} of ${SS_LV.length}  ·  Moves ${moves}`; };
    const draw = () => { q('#n1-ssb').innerHTML = S.map((s, si) => `<div class="n1-shelf${sel && sel.s === si ? ' tgt' : ''}" data-s="${si}">${Array.from({ length: SS_CAP }, (_, k) => k < s.length ? `<span class="n1-it${sel && sel.s === si && sel.i === k ? ' on' : ''}" data-i="${k}">${SS_ICONS[s[k]]}</span>` : '<span class="n1-it empty"></span>').join('')}</div>`).join(''); };
    const start = () => { S = ssMake(SS_LV[lv][0], SS_LV[lv][1]); sel = null; hist = []; done = false; moves = 0; q('#n1-ssx').hidden = true; draw(); status(); };
    const move = (a, i, b) => {
      if (S[b].length >= SS_CAP) { q('#n1-ssb').classList.add('n1-sh'); later(() => hasRoot(id) && q('#n1-ssb').classList.remove('n1-sh'), 300); beep([150]); status('That shelf is full.'); return false; }
      hist.push(JSON.stringify(S)); S[b].push(S[a].splice(i, 1)[0]); moves++;
      const n = ssClear(S); beep(n ? [523, 659, 784] : [330]);
      if (S.every(s => !s.length)) { done = true; q('#n1-ssx').hidden = false; q('#n1-ssx').textContent = lv < SS_LV.length - 1 ? 'Next level ▶' : '🏆 Play again'; status(lv < SS_LV.length - 1 ? '🎉 Level cleared!' : '🏆 Every level cleared!'); win('Shelves all clear!'); } else status(n ? '✨ Three of a kind!' : '');
      return true;
    };
    q('#n1-ssb').onclick = e => {
      if (done) return; const sh = e.target.closest('[data-s]'); if (!sh) return; const si = +sh.dataset.s, it = e.target.closest('[data-i]'), k = it && !it.classList.contains('empty') ? +it.dataset.i : -1;
      if (!sel) { if (k >= 0) sel = { s: si, i: k }; } else if (sel.s === si) { if (k >= 0 && k !== sel.i) sel.i = k; else sel = null; } else { if (move(sel.s, sel.i, si)) sel = null; }
      draw();
    };
    q('#n1-ssu').onclick = () => { if (!hist.length) return; S = JSON.parse(hist.pop()); moves = Math.max(0, moves - 1); done = false; sel = null; q('#n1-ssx').hidden = true; draw(); status(); };
    q('#n1-ssr').onclick = start;
    q('#n1-ssx').onclick = () => { lv = lv < SS_LV.length - 1 ? lv + 1 : 0; start(); };
    let ssPlan = null, ssAt = -1;
    const ssNext = s => { const o = []; for (let a = 0; a < s.length; a++) for (const t of new Set(s[a])) for (let b = 0; b < s.length; b++) { if (a === b || s[b].length >= SS_CAP) continue; const x = s.map(r => r.slice()); x[a].splice(x[a].lastIndexOf(t), 1); x[b].push(t); ssClear(x); o.push([[a, t, b], x]); } return o; };
    const ssH = s => s.reduce((n, r) => n + r.length * 3 - [...new Set(r)].filter(t => r.filter(y => y === t).length === 2).length, 0);
    if (window.KAuto) KAuto.make({ host: '#' + id, before: '.n1-row', step: () => { if (done) return 'stop'; sel = null;
      if (!ssPlan || !ssPlan.length || ssAt !== moves) { ssPlan = n1Plan(S.map(r => r.slice()), ssNext, s => s.map(r => r.slice().sort().join('')).sort().join('|'), ssH, s => s.every(r => !r.length), 30000); if (!ssPlan) return 'stop'; }
      if (!ssPlan.length) return false; const [a, t, b] = ssPlan.shift(); if (!move(a, S[a].lastIndexOf(t), b)) return 'stop'; draw(); ssAt = moves; return true; } });
    start(); N1.dbg = () => ({ S, get done() { return done; }, get lv() { return lv; }, move: (a, i, b) => { const r = move(a, i, b); draw(); return r; } });
  }

  // ===== 4. Colour Doors
  const CD_COL = [['#fa5252', '●'], ['#339af0', '■'], ['#2f9e44', '▲'], ['#e8a900', '★'], ['#be4bdb', '◆'], ['#f76707', '♥']];
  function colourDoors() {
    clearTimers(); css(); const id = 'n1-cd'; let L = [0, 2, 4][window.KLevel ? KLevel.get('Colour Doors') : 0], lv, bl, sel = -1, moves = 0, over = false, drag = null, init = null;
    app.innerHTML = `<div class="n1-box" id="${id}"><h1>Colour Doors 🚪</h1>${window.KLevel ? KLevel.html('Colour Doors', ['Easy: start simple', 'Medium: start mid-way', 'Hard: start tough']) : ''}<div class="n1-ins">Slide each block to the door with its own colour and shape. Drag a block, or tap it and use the arrow buttons. A block fits only if it lines up with its whole door.</div><div class="n1-st" id="n1-cds"></div><div class="n1-cd" id="n1-cdb"></div><div class="n1-pad"><span></span><button class="n1-b" data-d="U" type="button" aria-label="Up">⬆️</button><span></span><button class="n1-b" data-d="L" type="button" aria-label="Left">⬅️</button><button class="n1-b" data-d="D" type="button" aria-label="Down">⬇️</button><button class="n1-b" data-d="R" type="button" aria-label="Right">➡️</button></div><div class="n1-row"><button class="n1-b" id="n1-cdr" type="button">🔄 Restart level</button><button class="n1-b hot" id="n1-cdx" type="button" hidden>Next level ▶</button></div></div>`;
    const board = q('#n1-cdb');
    if (window.KLevel) KLevel.wire(app, 'Colour Doors', colourDoors);
    const status = m => { q('#n1-cds').textContent = m || `Level ${L + 1} of ${CD_LV.length}  ·  Moves ${moves}  ·  Blocks left ${bl.filter(b => !b.gone).length}`; };
    const draw = () => {
      const n = lv.n, M = n + 2, cells = Array.from({ length: M * M }, () => ({ cl: 'w', tx: '', st: '', b: -1 }));
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) cells[(r + 1) * M + c + 1].cl = 'f';
      bl.forEach(b => { const d = lv.doors[b.k], col = CD_COL[b.k];
        for (let i = 0; i < d.len; i++) { const r = d.e === 'T' ? 0 : d.e === 'B' ? M - 1 : d.s + i + 1, c = d.e === 'L' ? 0 : d.e === 'R' ? M - 1 : d.s + i + 1; const x = cells[r * M + c]; x.cl = 'w' + (b.gone ? ' dn' : ''); x.st = `background:${col[0]}`; x.tx = col[1]; } });
      bl.forEach((b, bi) => { if (b.gone) return; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const c = cells[(b.r + y + 1) * M + b.c + x + 1]; c.cl = 'f b' + (bi === sel ? ' s' : ''); c.st = `background:${CD_COL[b.k][0]}`; c.tx = CD_COL[b.k][1]; c.b = bi; } });
      board.style.gridTemplateColumns = `repeat(${M},1fr)`; board.innerHTML = cells.map(c => `<div class="${c.cl}" style="${c.st}"${c.b >= 0 ? ` data-b="${c.b}"` : ''}>${c.tx}</div>`).join('');
    };
    const start = again => { if (!again || !init) { const g = cdGen(L); lv = g.lv; bl = g.bl; init = JSON.stringify(bl); } else bl = JSON.parse(init); sel = -1; moves = 0; over = false; drag = null; q('#n1-cdx').hidden = true; draw(); status(); };
    const tryMove = (bi, d) => {
      if (over || bi < 0) return false; const r = cdStep(lv, bl, bi, d);
      if (!r) { board.classList.add('n1-sh'); later(() => hasRoot(id) && board.classList.remove('n1-sh'), 280); return false; }
      moves++;
      if (r === 'exit') { bl[bi].gone = true; sel = -1; beep([523, 784]); } else { bl[bi].r += CD_DIR[d][0]; bl[bi].c += CD_DIR[d][1]; beep([300]); }
      draw(); status();
      if (bl.every(b => b.gone)) { over = true; drag = null; q('#n1-cdx').hidden = false; q('#n1-cdx').textContent = L < CD_LV.length - 1 ? 'Next level ▶' : '🏆 Play again'; status(`🎉 All blocks out in ${moves} moves!`); win('All the blocks got out!'); }
      return true;
    };
    board.addEventListener('pointerdown', e => { const t = e.target.closest('[data-b]'); if (!t || over) return; sel = +t.dataset.b; drag = { x: e.clientX, y: e.clientY, ax: null, done: 0 }; try { board.setPointerCapture(e.pointerId); } catch (x) { } draw(); });
    board.addEventListener('pointermove', e => {
      if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, cs = board.clientWidth / (lv.n + 2);
      if (drag.ax === null) { if (Math.max(Math.abs(dx), Math.abs(dy)) < cs * .5) return; drag.ax = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; }
      const want = Math.round((drag.ax === 'x' ? dx : dy) / cs);
      while (drag && drag.done !== want) { const dir = want > drag.done ? 1 : -1, dn = drag.ax === 'x' ? (dir > 0 ? 'R' : 'L') : (dir > 0 ? 'D' : 'U'); if (!tryMove(sel, dn)) break; if (sel < 0) { drag = null; break; } drag.done += dir; }
    });
    const endDrag = () => { drag = null; }; board.addEventListener('pointerup', endDrag); board.addEventListener('pointercancel', endDrag);
    qa('[data-d]').forEach(b => b.onclick = () => { if (sel < 0) { status('Tap a block first.'); return; } tryMove(sel, b.dataset.d); });
    q('#n1-cdr').onclick = () => start(true);
    q('#n1-cdx').onclick = () => { L = L < CD_LV.length - 1 ? L + 1 : 0; init = null; start(false); };
    keys(id, e => { const m = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', w: 'U', s: 'D', a: 'L', d: 'R' }[e.key];
      if (!m) { if (e.key === 'Tab' && !over) { e.preventDefault(); const live = bl.map((b, i) => i).filter(i => !bl[i].gone); if (live.length) { sel = live[(live.indexOf(sel) + 1) % live.length]; draw(); } } return; }
      e.preventDefault(); if (sel < 0) { const f = bl.findIndex(b => !b.gone); if (f >= 0) { sel = f; draw(); } return; } tryMove(sel, m); });
    start(false); N1.dbg = () => ({ get lv() { return lv; }, get bl() { return bl; }, get sel() { return sel; }, select: v => { sel = v; draw(); }, tryMove, get over() { return over; }, get L() { return L; } });
  }

  // ===== 5. Ball Tubes
  const BT_COL = ['#fa5252', '#339af0', '#40c057', '#fcc419', '#be4bdb', '#ff922b', '#15aabf', '#f06595', '#868e96', '#82c91e', '#5c7cfa', '#a0522d'], BT_G = ['●', '■', '▲', '★', '◆', '♥', '♣', '✚', '☻', '✿', '☾', '☀'];
  function ballTubes() {
    clearTimers(); css(); const id = 'n1-bt'; let lv = [0, 3, 6][window.KLevel ? KLevel.get('Ball Tubes') : 0], T, init, sel = -1, hist = [], moves = 0, done = false;
    app.innerHTML = `<div class="n1-box" id="${id}"><h1>Ball Tubes 🧪</h1>${window.KLevel ? KLevel.html('Ball Tubes', ['Easy: start with 3 colours', 'Medium: start with 5', 'Hard: start with 7']) : ''}<div class="n1-ins">Tap a tube to lift its top ball, then tap another tube to drop it. A ball can only go on the same colour or an empty tube. Fill each tube with one colour.</div><div class="n1-st" id="n1-bts"></div><div class="n1-tubes" id="n1-btb"></div><div class="n1-row"><button class="n1-b" id="n1-btu" type="button">↩️ Undo</button><button class="n1-b" id="n1-btr" type="button">🔄 Restart level</button><button class="n1-b hot" id="n1-btx" type="button" hidden>Next level ▶</button></div></div>`;
    const status = m => { q('#n1-bts').textContent = m || `Level ${lv + 1} of ${BT_LV.length}  ·  Moves ${moves}`; };
    const draw = () => { q('#n1-btb').innerHTML = T.map((t, i) => `<div class="n1-tube${i === sel ? ' on' : ''}" data-t="${i}" role="button" aria-label="Tube ${i + 1}">${t.map((c, k) => `<span class="n1-ball${i === sel && k === t.length - 1 ? ' up' : ''}" style="background:${BT_COL[c]}">${BT_G[c]}</span>`).join('')}</div>`).join(''); };
    const start = again => { if (!again) { T = btMake(BT_LV[lv]); init = JSON.stringify(T); } else T = JSON.parse(init); sel = -1; hist = []; moves = 0; done = false; q('#n1-btx').hidden = true; draw(); status(); };
    const tap = i => {
      if (done) return;
      if (sel < 0) { if (T[i].length) sel = i; } else if (sel === i) sel = -1;
      else if (btCan(T, sel, i)) { hist.push(JSON.stringify(T)); T[i].push(T[sel].pop()); sel = -1; moves++; beep([330]);
        if (btSolved(T)) { done = true; q('#n1-btx').hidden = false; q('#n1-btx').textContent = lv < BT_LV.length - 1 ? 'Next level ▶' : '🏆 Play again'; draw(); status(lv < BT_LV.length - 1 ? `🎉 Sorted in ${moves} moves!` : '🏆 Every level sorted!'); win('All the tubes are sorted!'); return; } }
      else { beep([150]); const el = q(`[data-t="${i}"]`); if (el) { el.classList.add('n1-sh'); later(() => el.classList.remove('n1-sh'), 280); } sel = T[i].length ? i : -1; }
      draw();
    };
    q('#n1-btb').onclick = e => { const t = e.target.closest('[data-t]'); if (t) tap(+t.dataset.t); };
    q('#n1-btu').onclick = () => { if (!hist.length) return; T = JSON.parse(hist.pop()); moves = Math.max(0, moves - 1); sel = -1; done = false; q('#n1-btx').hidden = true; draw(); status(); };
    q('#n1-btr').onclick = () => start(true); if (window.KLevel) KLevel.wire(app, 'Ball Tubes', ballTubes);
    q('#n1-btx').onclick = () => { lv = lv < BT_LV.length - 1 ? lv + 1 : 0; start(false); };
    let btPlan = null, btAt = -1;
    const btNext = s => { const o = []; for (let a = 0; a < s.length; a++) { const ta = s[a]; if (!ta.length || ta.every(x => x === ta[0]) && (ta.length === BT_CAP)) continue; for (let b = 0; b < s.length; b++) { if (!btCan(s, a, b)) continue; if (!s[b].length && ta.every(x => x === ta[0])) continue; const t = s.map(x => x.slice()); t[b].push(t[a].pop()); o.push([[a, b], t]); } } return o; };
    const btH = s => s.reduce((n, t) => { let r = 0; while (r < t.length && t[r] === t[0]) r++; return n + (t.length - r) * 2 + (t.length && r < BT_CAP ? 1 : 0); }, 0);
    if (window.KAuto) KAuto.make({ host: '#' + id, before: '.n1-row', step: () => { if (done) return 'stop'; if (sel >= 0) tap(sel);
      if (!btPlan || !btPlan.length || btAt !== moves) { btPlan = n1Plan(T.map(x => x.slice()), btNext, s => s.map(t => t.join('')).sort().join('|'), btH, btSolved, 40000); if (!btPlan) return 'stop'; }
      if (!btPlan.length) return false; const [a, b] = btPlan.shift(); tap(a); tap(b); btAt = moves; return true; } });
    start(false); N1.dbg = () => ({ get T() { return T; }, get done() { return done; }, get lv() { return lv; }, tap });
  }

  // ===== 6. Mahjong Pairs
  const MJ_SY = ['🌸', '🍀', '🌙', '⭐', '🐟', '🦋', '🍎', '🍇', '🔔', '🎈', '🐢', '🍄', '🌈', '🐝', '🍒'];
  function mahjongPairs() {
    clearTimers(); css(); const id = 'n1-mj', T = mjLayout(); let a, sym, sel = -1, hint = null;
    app.innerHTML = `<div class="n1-box" id="${id}"><h1>Mahjong Pairs 🀄</h1><div class="n1-ins">Match two free tiles with the same picture. A tile is free if nothing sits on top and its left or right side is open. Clear the whole pyramid!</div><div class="n1-st" id="n1-mjs"></div><div class="n1-mj" id="n1-mjb"></div><div class="n1-row"><button class="n1-b" id="n1-mjh" type="button">💡 Hint</button><button class="n1-b" id="n1-mjf" type="button">🔀 Shuffle</button><button class="n1-b" id="n1-mjn" type="button">🔄 New game</button></div></div>`;
    const deal = (alive, syms) => { let m = null; for (let t = 0; t < 100 && !m; t++) m = mjDeal(T, alive, shuffle(syms)); return m; };
    const left = () => a.filter(Boolean).length;
    const draw = () => {
      const W = Math.min(app.clientWidth || 340, 380) - 8, u = Math.max(14, Math.min(24, Math.floor(W / 16))), uy = Math.round(u * 1.25), bw = 16 * u + 6, bh = 8 * uy + 16, b = q('#n1-mjb');
      b.style.width = bw + 'px'; b.style.height = bh + 'px';
      b.innerHTML = T.map((t, i) => { if (!a[i]) return ''; const fr = mjFree(T, a, i); return `<div class="n1-mt${fr ? '' : ' blk'}${i === sel ? ' sl' : ''}${hint && hint.includes(i) ? ' hn' : ''}" data-t="${i}" style="left:${t.x * u - t.l * 2 + 2}px;top:${t.y * uy - t.l * 4 + 12}px;width:${2 * u - 2}px;height:${2 * uy - 2}px;z-index:${t.l * 100 + t.y};font-size:${Math.floor(u * 1.3)}px">${sym[i]}</div>`; }).join('');
      const pairs = mjPairs(T, a, sym).length, l = left();
      q('#n1-mjs').textContent = l ? `Tiles left ${l}  ·  Matches you can make ${pairs}` + (pairs ? '' : '  ·  Stuck! Press Shuffle') : '🎉 Pyramid cleared!';
      q('#n1-mjf').classList.toggle('hot', !!l && !pairs);
    };
    const start = () => { a = T.map(() => true); const pairs = []; for (let k = 0; k < T.length / 2; k++) pairs.push(MJ_SY[k % MJ_SY.length]); sym = deal(a, pairs); sel = -1; hint = null; draw(); };
    q('#n1-mjb').addEventListener('click', e => {
      const t = e.target.closest('[data-t]'); if (!t || !left()) return; const i = +t.dataset.t; hint = null;
      if (!mjFree(T, a, i)) { beep([150]); t.classList.add('n1-sh'); return; }
      if (sel < 0) sel = i; else if (sel === i) sel = -1;
      else if (sym[sel] === sym[i]) { a[sel] = a[i] = false; sel = -1; beep([600, 800]); draw(); if (!left()) win('Pyramid cleared!'); return; }
      else { beep([150]); sel = i; }
      draw();
    });
    q('#n1-mjh').onclick = () => { if (!left()) return; const p = mjPairs(T, a, sym); if (!p.length) { q('#n1-mjs').textContent = 'No matches left. Press Shuffle!'; return; } hint = pick(p); sel = -1; draw(); later(() => { if (hasRoot(id)) { hint = null; draw(); } }, 1500); };
    q('#n1-mjf').onclick = () => { if (!left()) return; const syms = []; for (let i = 0; i < T.length; i++) if (a[i]) syms.push(sym[i]); syms.sort(); const pairs = syms.filter((s, i) => i % 2 === 0); const m = deal(a, pairs); if (m) sym = m; sel = -1; hint = null; draw(); };
    q('#n1-mjn').onclick = start;
    const mjTap = i => { const t = q('#n1-mjb').querySelector(`[data-t="${i}"]`); if (t) t.click(); };
    if (window.KAuto) KAuto.make({ host: '#' + id, before: '.n1-row', step: () => { if (!left()) return 'stop'; const ps = mjPairs(T, a, sym); if (!ps.length) { q('#n1-mjf').click(); return true; } if (sel >= 0) mjTap(sel); mjTap(ps[0][0]); mjTap(ps[0][1]); return true; } });
    start(); N1.dbg = () => ({ T, get a() { return a; }, get sym() { return sym; }, get sel() { return sel; }, left });
  }

  // ===== 7. Tile Stack
  const TS_SY = ['🍎', '🍌', '🍇', '🐱', '🐶', '🐸', '🌟', '🍪', '🚗', '🎈'];
  function tileStack() {
    clearTimers(); css(); const id = 'n1-ts'; let lv = [0, 2, 4][window.KLevel ? KLevel.get('Tile Stack') : 0], P, gone, tray, hist, undos, shufs, over;
    app.innerHTML = `<div class="n1-box" id="${id}"><h1>Tile Stack 🀫</h1>${window.KLevel ? KLevel.html('Tile Stack', ['Easy: start simple', 'Medium: start mid-way', 'Hard: start tough']) : ''}<div class="n1-ins">Tap a bright tile to send it to the tray. Three of the same picture vanish. If all 7 tray slots fill up, you lose. Covered tiles are grey.</div><div class="n1-st" id="n1-tss"></div><div class="n1-ts" id="n1-tsb"></div><div class="n1-tray" id="n1-tst"></div><div class="n1-row"><button class="n1-b" id="n1-tsu" type="button">↩️ Undo</button><button class="n1-b" id="n1-tsh" type="button">🔀 Shuffle</button><button class="n1-b" id="n1-tsr" type="button">🔄 Restart</button><button class="n1-b hot" id="n1-tsx" type="button" hidden>Next level ▶</button></div></div>`;
    const left = () => gone.filter(x => !x).length;
    if (window.KLevel) KLevel.wire(app, 'Tile Stack', tileStack);
    const status = m => { q('#n1-tss').textContent = m || `Level ${lv + 1} of ${TS_LV.length}  ·  Tiles left ${left()}  ·  Undo ${undos}  ·  Shuffle ${shufs}`; };
    const draw = () => {
      const W = Math.min(app.clientWidth || 340, 360) - 8, t = Math.max(40, Math.min(58, Math.floor(W / 6.5))), b = q('#n1-tsb');
      b.style.width = Math.round(6.5 * t) + 'px'; b.style.height = Math.round(4.5 * t * 1.1) + 'px';
      b.innerHTML = P.map((p, i) => gone[i] ? '' : `<div class="n1-tl${tsCovered(P, gone, i) ? ' cv' : ''}" data-t="${i}" style="left:${Math.round(p.x * t)}px;top:${Math.round(p.y * t * 1.1)}px;width:${t - 3}px;height:${Math.round(t * 1.1) - 3}px;z-index:${p.l * 10 + Math.round(p.y)};font-size:${Math.floor(t * .6)}px">${TS_SY[p.s]}</div>`).join('');
      q('#n1-tst').innerHTML = Array.from({ length: TS_TRAY }, (_, k) => k < tray.length ? `<div class="n1-slot f">${TS_SY[tray[k]]}</div>` : '<div class="n1-slot"></div>').join('');
    };
    const start = () => { P = tsBuild(TS_LV[lv], TS_TYPES[lv]); gone = P.map(() => false); tray = []; hist = []; undos = 3; shufs = 2; over = false; q('#n1-tsx').hidden = true; draw(); status(); };
    q('#n1-tsb').addEventListener('click', e => {
      const t = e.target.closest('[data-t]'); if (!t || over) return; const i = +t.dataset.t;
      if (tsCovered(P, gone, i)) { beep([150]); t.classList.add('n1-sh'); return; }
      hist.push(JSON.stringify([gone, tray])); gone[i] = true; const r = tsClear(tsAdd(tray, P[i].s)); tray = r.tray; beep(r.cleared ? [523, 659, 784] : [330]); draw();
      if (!left() && !tray.length) { over = true; q('#n1-tsx').hidden = false; q('#n1-tsx').textContent = lv < TS_LV.length - 1 ? 'Next level ▶' : '🏆 Play again'; status(lv < TS_LV.length - 1 ? '🎉 Stack cleared!' : '🏆 Every stack cleared!'); win('You cleared the stack!'); return; }
      if (tray.length >= TS_TRAY) { over = true; beep([200, 150]); status('Tray full! Press Undo or Restart.'); return; }
      status(r.cleared ? '✨ Three of a kind!' : '');
    });
    q('#n1-tsu').onclick = () => { if (!hist.length || undos <= 0) return; undos--; const s = JSON.parse(hist.pop()); gone = s[0]; tray = s[1]; over = false; q('#n1-tsx').hidden = true; draw(); status(); };
    q('#n1-tsh').onclick = () => { if (over || shufs <= 0) return; shufs--; const idx = P.map((p, i) => i).filter(i => !gone[i]), ss = shuffle(idx.map(i => P[i].s)); idx.forEach((i, k) => { P[i].s = ss[k]; }); draw(); status(); };
    q('#n1-tsr').onclick = start;
    q('#n1-tsx').onclick = () => { lv = lv < TS_LV.length - 1 ? lv + 1 : 0; start(); };
    if (window.KAuto) KAuto.make({ host: '#' + id, before: '.n1-row', step: () => { if (over) return 'stop'; let bi = -1, bs = -1;
      P.forEach((p, i) => { if (gone[i] || tsCovered(P, gone, i)) return; const inTray = tray.filter(x => x === p.s).length, free = P.filter((u, j) => !gone[j] && u.s === p.s && !tsCovered(P, gone, j)).length, s = inTray * 20 + free + (inTray === 2 ? 100 : 0); if (s > bs) { bs = s; bi = i; } });
      if (bi < 0) return 'stop'; const t = q('#n1-tsb').querySelector(`[data-t="${bi}"]`); if (!t) return false; t.click(); return true; } });
    start(); N1.dbg = () => ({ get P() { return P; }, get gone() { return gone; }, get tray() { return tray; }, get over() { return over; }, get lv() { return lv; } });
  }

  // ===== 8. Arrow Escape
  function arrowEscape() {
    clearTimers(); css(); const id = 'n1-ae'; let lv = [0, 3, 5][window.KLevel ? KLevel.get('Arrow Escape') : 0], g, lives, over, hint = null, bad = [];
    app.innerHTML = `<div class="n1-box" id="${id}"><h1>Arrow Escape ➡️</h1>${window.KLevel ? KLevel.html('Arrow Escape', ['Easy: start simple', 'Medium: start mid-way', 'Hard: start tough']) : ''}<div class="n1-ins">Tap an arrow to slide it off the board in the way it points. It only moves if nothing is in its path. A wrong tap costs a heart. Clear every arrow!</div><div class="n1-st" id="n1-aes"></div><div class="n1-ae" id="n1-aeb"></div><div class="n1-row"><button class="n1-b" id="n1-aeh" type="button">💡 Hint</button><button class="n1-b" id="n1-aer" type="button">🔄 New board</button><button class="n1-b hot" id="n1-aex" type="button" hidden>Next level ▶</button></div></div>`;
    const board = q('#n1-aeb'), count = () => g.flat().filter(v => v !== null).length;
    if (window.KLevel) KLevel.wire(app, 'Arrow Escape', arrowEscape);
    const status = m => { q('#n1-aes').textContent = m || `Level ${lv + 1} of ${AE_LV.length}  ·  Arrows ${count()}  ·  ${'❤️'.repeat(lives)}${'🖤'.repeat(3 - lives)}`; };
    const draw = () => { const n = g.length; board.style.gridTemplateColumns = `repeat(${n},1fr)`;
      board.innerHTML = g.map((row, r) => row.map((v, c) => `<button class="n1-ar${v === null ? ' e' : ''}${bad.some(b => b[0] === r && b[1] === c) ? ' bad' : ''}${hint && hint[0] === r && hint[1] === c ? ' hint' : ''}" data-r="${r}" data-c="${c}" type="button"${v === null ? ' tabindex="-1" aria-hidden="true"' : ` aria-label="Arrow ${['up', 'right', 'down', 'left'][v]}"`}>${v === null ? '' : `<span style="transform:rotate(${v * 90 - 90}deg)">➤</span>`}</button>`).join('')).join(''); };
    const start = () => { const P = AE_LV[lv]; g = aeGen(P[0], P[1]); lives = 3; over = false; hint = null; bad = []; q('#n1-aex').hidden = true; draw(); status(); };
    board.addEventListener('click', e => {
      const b = e.target.closest('[data-r]'); if (!b || over) return; const r = +b.dataset.r, c = +b.dataset.c, d = g[r][c]; if (d === null) return; hint = null;
      const blk = aeBlocker(g, r, c);
      if (!blk) {
        const box = [b.offsetLeft, b.offsetTop, b.offsetWidth, b.offsetHeight]; g[r][c] = null; bad = []; draw(); beep([440 + 40 * rnd(4)]);
        const gh = document.createElement('div'); gh.className = 'n1-gh'; gh.innerHTML = `<span style="display:block;transform:rotate(${d * 90 - 90}deg)">➤</span>`;
        gh.style.cssText = `left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px`; board.appendChild(gh); const far = g.length * box[2] * 1.3;
        requestAnimationFrame(() => requestAnimationFrame(() => { gh.style.transform = `translate(${AE_D[d][1] * far}px,${AE_D[d][0] * far}px)`; gh.style.opacity = '0'; }));
        later(() => gh.remove(), 500);
        if (!count()) { over = true; q('#n1-aex').hidden = false; q('#n1-aex').textContent = lv < AE_LV.length - 1 ? 'Next level ▶' : '🏆 Play again'; status(lv < AE_LV.length - 1 ? '🎉 Board cleared!' : '🏆 Every board cleared!'); win('Every arrow escaped!'); return; }
        status(); return;
      }
      lives--; bad = [[r, c], blk]; beep([150]); draw(); board.classList.add('n1-sh'); later(() => { if (hasRoot(id)) board.classList.remove('n1-sh'); }, 280);
      if (lives <= 0) { over = true; bad = []; draw(); status('Out of hearts. Press New board to try again.'); } else status('Blocked! Something is in the way.');
    });
    q('#n1-aeh').onclick = () => { if (over) return; for (let r = 0; r < g.length; r++) for (let c = 0; c < g.length; c++) if (g[r][c] !== null && !aeBlocker(g, r, c)) { hint = [r, c]; bad = []; draw(); later(() => { if (hasRoot(id)) { hint = null; draw(); } }, 1500); return; } };
    q('#n1-aer').onclick = start;
    q('#n1-aex').onclick = () => { lv = lv < AE_LV.length - 1 ? lv + 1 : 0; start(); };
    if (window.KAuto) KAuto.make({ host: '#' + id, before: '.n1-row', step: () => { if (over) return 'stop'; for (let r = 0; r < g.length; r++) for (let c = 0; c < g.length; c++) if (g[r][c] !== null && !aeBlocker(g, r, c)) { const b = board.querySelector(`[data-r="${r}"][data-c="${c}"]`); if (b) { b.click(); return true; } } return false; } });
    start(); N1.dbg = () => ({ get g() { return g; }, get over() { return over; }, get lives() { return lives; }, get lv() { return lv; } });
  }

  reg(3, ['🧱', 'Block Fit', 'Fit shapes, clear lines', '#1c7ed6', blockFit]);
  reg(3, ['🪵', 'Wood Blocks', 'Rows, columns and squares', '#a5673f', woodBlocks]);
  reg(2, ['🧺', 'Shelf Sort', 'Group three of a kind', '#e8590c', shelfSort]);
  reg(3, ['🚪', 'Colour Doors', 'Slide blocks to their door', '#9c36b5', colourDoors]);
  reg(2, ['🧪', 'Ball Tubes', 'Sort the coloured balls', '#0c8599', ballTubes]);
  reg(3, ['🀄', 'Mahjong Pairs', 'Match free tile pairs', '#2b8a3e', mahjongPairs]);
  reg(3, ['🀫', 'Tile Stack', 'Fill the tray with triples', '#c92a2a', tileStack]);
  reg(3, ['➡️', 'Arrow Escape', 'Slide arrows off the board', '#5f3dc4', arrowEscape]);
})();
