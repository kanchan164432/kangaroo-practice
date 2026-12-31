/* kids_n2.js: eight original puzzle, physics and word games for Kangaroo Corner. Prefix n2- */
(function () {
  const reg = (b, e) => { (window.KG = window.KG || {})[b] = ((window.KG || {})[b] || []).concat([e]); };
  const q = s => app.querySelector(s), qa = s => [...app.querySelectorAll(s)];
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const every = (f, ms) => { const id = setInterval(f, ms); timers.push(id); return id; };
  let KH = null;
  function keys(rootId, fn) { // one keydown handler at a time; it removes itself when the game is gone
    if (KH) removeEventListener('keydown', KH);
    KH = e => { if (!document.getElementById(rootId)) { removeEventListener('keydown', KH); KH = null; return; } if (e.ctrlKey || e.metaKey || e.altKey) return; fn(e); };
    addEventListener('keydown', KH);
  }
  const hasRoot = id => !!document.getElementById(id);
  function addCss(id, t) { if (document.getElementById(id)) return; const s = document.createElement('style'); s.id = id; s.textContent = t; document.head.appendChild(s); }
  function css() {
    addCss('n2-style', '.n2-box{max-width:480px;margin:0 auto;text-align:center;padding:0 4px;color:#222}.n2-box h1{margin:4px 0}.n2-ins{font-size:clamp(13px,3.6vw,16px);margin:4px 0 8px}'
      + '.n2-st{font-size:clamp(14px,4vw,18px);font-weight:800;min-height:26px;margin:4px 0}'
      + '.n2-row{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:8px 0}'
      + '.n2-b{font:inherit;font-size:clamp(15px,4.4vw,19px);min-width:48px;min-height:46px;border:0;border-radius:14px;background:#fff;box-shadow:0 4px 0 #0003;cursor:pointer;touch-action:manipulation;padding:0 12px;color:#222}'
      + '.n2-b:active{transform:translateY(3px);box-shadow:0 1px 0 #0003}.n2-b.on{background:#ffd43b}.n2-b[disabled]{opacity:.45}'
      + '.n2-sh{animation:n2-sh .25s}@keyframes n2-sh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}'
      + '.n2-lbl{font-weight:800;font-size:clamp(14px,4vw,17px)}');
  }
  const mkRng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const shuf = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const N2 = (window.N2 = window.N2 || {});

  // ===== 1. Link Colours: join the dots with paths that never cross and fill the whole grid
  const LCOL = ['#e03131', '#1c7ed6', '#2f9e44', '#f08c00', '#ae3ec9', '#0c8599', '#e64980', '#8d6e63'];
  const LLEV = [[5, 3], [5, 4], [5, 5], [6, 4], [6, 5], [6, 6], [7, 5], [7, 6], [7, 7], [8, 6], [8, 7], [8, 8]];
  function hamPath(N, r) { // a random path that visits every cell once (backbite moves)
    let p = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) p.push(y * N + (y % 2 ? N - 1 - x : x));
    const nb = i => { const y = Math.floor(i / N), x = i % N, o = []; if (y > 0) o.push(i - N); if (y < N - 1) o.push(i + N); if (x > 0) o.push(i - 1); if (x < N - 1) o.push(i + 1); return o; };
    for (let t = 0; t < N * N * 30; t++) {
      const L = p.length;
      if (r() < .5) { const c = nb(p[0]), j = p.indexOf(c[Math.floor(r() * c.length)]); if (j > 1) p = p.slice(0, j).reverse().concat(p.slice(j)); }
      else { const c = nb(p[L - 1]), j = p.indexOf(c[Math.floor(r() * c.length)]); if (j < L - 2) p = p.slice(0, j + 1).concat(p.slice(j + 1).reverse()); }
    }
    return p;
  }
  function linkLevel(i) {
    const N = LLEV[i][0], k = LLEV[i][1], r = mkRng(1000 + i * 77), p = hamPath(N, r), lens = Array(k).fill(3);
    for (let e = N * N - 3 * k; e > 0; e--) lens[Math.floor(r() * k)]++;
    const sol = []; let at = 0; lens.forEach(l => { sol.push(p.slice(at, at + l)); at += l; });
    return { N, sol, dots: sol.map(s => [s[0], s[s.length - 1]]) };
  }
  function linkNew(lv) {
    const S = { N: lv.N, k: lv.dots.length, dots: lv.dots, dotAt: {}, own: Array(lv.N * lv.N).fill(-1), paths: lv.dots.map(() => []) };
    lv.dots.forEach((d, c) => { S.dotAt[d[0]] = c; S.dotAt[d[1]] = c; }); return S;
  }
  const linkAdj = (a, b, N) => Math.abs(Math.floor(a / N) - Math.floor(b / N)) + Math.abs(a % N - b % N) === 1;
  function linkTrunc(S, c, keep) { const p = S.paths[c]; while (p.length > keep) S.own[p.pop()] = -1; }
  const linkDone = (S, c) => { const p = S.paths[c]; return p.length > 1 && S.dotAt[p[p.length - 1]] === c && p[p.length - 1] !== p[0]; };
  function linkStart(S, cell) { // returns the colour being drawn, or -1
    const d = S.dotAt[cell];
    if (d !== undefined) { linkTrunc(S, d, 0); S.paths[d] = [cell]; S.own[cell] = d; return d; }
    const o = S.own[cell]; if (o >= 0) { linkTrunc(S, o, S.paths[o].indexOf(cell) + 1); return o; } return -1;
  }
  function linkMove(S, c, cell) {
    const p = S.paths[c]; if (!p.length) return false; const end = p[p.length - 1];
    if (cell === end || !linkAdj(end, cell, S.N)) return false;
    if (S.own[cell] === c) { const i = p.indexOf(cell); if (i >= 0 && i < p.length - 1) { linkTrunc(S, c, i + 1); return true; } return false; }
    if (linkDone(S, c)) return false;
    const dc = S.dotAt[cell]; if (dc !== undefined && dc !== c) return false;
    const o = S.own[cell]; if (o >= 0 && o !== c) linkTrunc(S, o, S.paths[o].indexOf(cell));
    p.push(cell); S.own[cell] = c; return true;
  }
  function linkForce(S, c, cells) { // put a whole path in place (used by the hint)
    linkTrunc(S, c, 0);
    cells.forEach(x => { const o = S.own[x]; if (o >= 0 && o !== c) linkTrunc(S, o, S.paths[o].indexOf(x)); });
    S.paths[c] = cells.slice(); cells.forEach(x => { S.own[x] = c; });
  }
  const linkWon = S => S.own.every(o => o >= 0) && S.paths.every((p, c) => linkDone(S, c));
  Object.assign(N2, { LLEV, linkLevel, linkNew, linkStart, linkMove, linkForce, linkWon, linkAdj, linkDone });
  let LKL = 0;
  function linkColours() {
    clearTimers(); css();
    addCss('n2-lc-style', '.n2-lg{display:grid;gap:2px;margin:6px auto;width:min(100%,380px);user-select:none;-webkit-user-select:none;touch-action:none;background:#2b2f3a;padding:3px;border-radius:10px;box-sizing:border-box}'
      + '.n2-lc{aspect-ratio:1;display:flex;align-items:center;justify-content:center;background:#3b4150;border-radius:5px;min-width:0}'
      + '.n2-dot{width:72%;height:72%;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:clamp(11px,3.6vw,17px);border:2px solid #fff}');
    let lv, S, drawing = -1, finished = false;
    app.innerHTML = '<div class="n2-box" id="n2-lc"><h1>Link Colours 🌈</h1><div class="n2-ins">Draw a line from each coloured dot to its matching dot. Lines must never cross. Fill every square to win! Press on a dot, then drag. Press a line to redraw it.</div>'
      + '<div class="n2-lbl" id="n2-lcl"></div><div class="n2-st" id="n2-lcs"></div><div class="n2-lg" id="n2-lcg"></div>'
      + '<div class="n2-row"><button class="n2-b" id="n2-lcp" type="button">◀</button><button class="n2-b" id="n2-lcr" type="button">↺ Restart</button><button class="n2-b" id="n2-lch" type="button">💡 Hint</button><button class="n2-b" id="n2-lcn" type="button">▶</button></div></div>';
    const g = q('#n2-lcg');
    const draw = () => {
      const N = S.N; g.style.gridTemplateColumns = `repeat(${N},1fr)`; let html = '';
      for (let i = 0; i < N * N; i++) { const o = S.own[i], d = S.dotAt[i];
        html += `<div class="n2-lc" style="${o >= 0 ? 'background:' + LCOL[o] + '99' : ''}">${d !== undefined ? `<i class="n2-dot" style="background:${LCOL[d]}">${String.fromCharCode(65 + d)}</i>` : ''}</div>`; }
      g.innerHTML = html;
      const filled = S.own.filter(o => o >= 0).length, done = S.paths.filter((_, c) => linkDone(S, c)).length;
      q('#n2-lcs').textContent = finished ? '🎉 Level complete!' : `Joined ${done} of ${S.k}  ·  Filled ${filled} of ${N * N}`;
      q('#n2-lcl').textContent = `Level ${LKL + 1} of ${LLEV.length}`;
      q('#n2-lcp').disabled = LKL === 0; q('#n2-lcn').disabled = LKL >= LLEV.length - 1;
    };
    const load = i => { LKL = Math.max(0, Math.min(LLEV.length - 1, i)); lv = linkLevel(LKL); S = linkNew(lv); finished = false; draw(); };
    const check = () => { if (!finished && linkWon(S)) { finished = true; draw(); beep([523, 659, 784]); win(LKL === LLEV.length - 1 ? 'All levels done!' : 'Level complete!'); } };
    const cellAt = e => { const r = g.getBoundingClientRect(), N = S.N, p = 3, x = Math.floor((e.clientX - r.left - p) / (r.width - 2 * p) * N), y = Math.floor((e.clientY - r.top - p) / (r.height - 2 * p) * N); return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x; };
    g.onpointerdown = e => { if (finished) return; e.preventDefault(); const c = cellAt(e); if (c < 0) return; drawing = linkStart(S, c); try { g.setPointerCapture(e.pointerId); } catch (_) { } draw(); };
    g.onpointermove = e => {
      if (drawing < 0 || finished) return; const c = cellAt(e); if (c < 0) return; const N = S.N; let guard = 0;
      while (guard++ < 30) { const p = S.paths[drawing], last = p[p.length - 1]; if (last === c) break; const ly = Math.floor(last / N), lx = last % N, cy = Math.floor(c / N), cx = c % N;
        const n = Math.abs(cy - ly) >= Math.abs(cx - lx) ? (cy > ly ? last + N : last - N) : (cx > lx ? last + 1 : last - 1); if (!linkMove(S, drawing, n)) break; }
      draw();
    };
    const up = () => { if (drawing >= 0) { if (linkDone(S, drawing)) beep([440 + drawing * 40]); drawing = -1; draw(); check(); } };
    g.onpointerup = up; g.onpointercancel = up;
    q('#n2-lcr').onclick = () => load(LKL);
    q('#n2-lcp').onclick = () => load(LKL - 1);
    q('#n2-lcn').onclick = () => load(LKL + 1);
    q('#n2-lch').onclick = () => { if (finished) return; const c = S.paths.findIndex((_, i) => !linkDone(S, i)); if (c < 0) return; linkForce(S, c, lv.sol[c]); draw(); check(); };
    if (window.KAuto) KAuto.make({ host: '#n2-lc', before: '.n2-row', step: () => { if (finished) return 'stop'; q('#n2-lch').click(); return true; } });
    load(LKL);
    N2.lc = { get S() { return S; }, get lv() { return lv; } };
  }

  // ===== 2. Pipe Fix: turn the pipes so water flows from the tap to the drain
  const PIN = 1, PIE = 2, PIS = 4, PIW = 8, PDIR = [[-1, 0, PIN, PIS], [0, 1, PIE, PIW], [1, 0, PIS, PIN], [0, -1, PIW, PIE]];
  const PLEV = [3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6];
  const pipeRot = m => ((m << 1) | (m >> 3)) & 15;
  function pipePath(N, r0, r1, r) { // random walk from the left edge of row r0 to the right edge of row r1 (no cell used twice)
    const seen = new Set(), path = []; let steps = 0;
    const go = (y, x) => {
      if (++steps > 20000) return false;
      seen.add(y * N + x); path.push([y, x]);
      if (y === r1 && x === N - 1) return true;
      for (const d of shuf(PDIR, r)) { const ny = y + d[0], nx = x + d[1]; if (ny < 0 || nx < 0 || ny >= N || nx >= N || seen.has(ny * N + nx)) continue; if (go(ny, nx)) return true; }
      seen.delete(y * N + x); path.pop(); return false;
    };
    return go(r0, 0) ? path : null;
  }
  function pipeLevel(i) {
    const N = PLEV[i]; let best = null;
    for (let t = 0; t < 30; t++) {
      const r = mkRng(500 + i * 131 + t * 17), r0 = Math.floor(r() * N), r1 = Math.floor(r() * N), p = pipePath(N, r0, r1, r);
      if (p && (!best || p.length > best.p.length)) best = { p, r0, r1, r };
      if (best && best.p.length >= Math.floor(N * N * .5)) break;
    }
    const { p, r0, r1, r } = best, sol = Array.from({ length: N * N }, () => 0), decoy = [5, 10, 3, 6, 12, 9, 7, 14, 13, 11, 5, 10, 3, 6, 12, 9];
    for (let k = 0; k < N * N; k++) sol[k] = decoy[Math.floor(r() * decoy.length)];
    p.forEach((c, k) => {
      let m = 0; const pv = k === 0 ? [c[0], -1] : p[k - 1], nx = k === p.length - 1 ? [c[0], N] : p[k + 1];
      for (const d of PDIR) { if (c[0] + d[0] === pv[0] && c[1] + d[1] === pv[1]) m |= d[2]; if (c[0] + d[0] === nx[0] && c[1] + d[1] === nx[1]) m |= d[2]; }
      sol[c[0] * N + c[1]] = m;
    });
    let tiles; do { tiles = sol.map(m => { let t = m; for (let k = Math.floor(r() * 4); k > 0; k--) t = pipeRot(t); return t; }); } while (pipeFlow({ N, r0, r1, tiles }).ok);
    return { N, r0, r1, sol, tiles };
  }
  function pipeFlow(S) { // which cells hold water, and does it reach the drain?
    const N = S.N, wet = new Set(), st = [];
    if (S.tiles[S.r0 * N] & PIW) { wet.add(S.r0 * N); st.push([S.r0, 0]); }
    while (st.length) { const [y, x] = st.pop(), m = S.tiles[y * N + x];
      for (const d of PDIR) { if (!(m & d[2])) continue; const ny = y + d[0], nx = x + d[1]; if (ny < 0 || nx < 0 || ny >= N || nx >= N || wet.has(ny * N + nx)) continue; if (S.tiles[ny * N + nx] & d[3]) { wet.add(ny * N + nx); st.push([ny, nx]); } } }
    return { wet, ok: wet.has(S.r1 * N + N - 1) && !!(S.tiles[S.r1 * N + N - 1] & PIE) };
  }
  Object.assign(N2, { PLEV, pipeLevel, pipeFlow, pipeRot });
  let PKL = 0;
  function pipeFix() {
    clearTimers(); css();
    addCss('n2-pf-style', '.n2-pg{display:grid;gap:3px;margin:6px auto;max-width:360px;align-items:stretch}.n2-pt{aspect-ratio:1;border:0;border-radius:8px;background:#e7f5ff;padding:0;cursor:pointer;touch-action:manipulation;min-width:0;min-height:0}'
      + '.n2-pt svg{width:100%;height:100%;display:block}.n2-pt.w{background:#d0ebff}.n2-pi{display:flex;align-items:center;justify-content:center;font-size:clamp(18px,6vw,28px)}');
    let lv, S, finished = false;
    app.innerHTML = '<div class="n2-box" id="n2-pf"><h1>Pipe Fix 🚰</h1><div class="n2-ins">Tap a pipe to turn it. Make a path of pipes from the tap 🚰 on the left to the drain 🪣 on the right so the water flows all the way!</div>'
      + '<div class="n2-lbl" id="n2-pfl"></div><div class="n2-st" id="n2-pfs"></div><div class="n2-pg" id="n2-pfg"></div>'
      + '<div class="n2-row"><button class="n2-b" id="n2-pfp" type="button">◀</button><button class="n2-b" id="n2-pfr" type="button">↺ Restart</button><button class="n2-b" id="n2-pfn" type="button">▶</button></div></div>';
    const g = q('#n2-pfg'), bar = { 1: [38, 0, 24, 62], 2: [38, 38, 62, 24], 4: [38, 38, 24, 62], 8: [0, 38, 62, 24] };
    const draw = () => {
      const N = S.N, f = pipeFlow(S); g.style.gridTemplateColumns = `26px repeat(${N},1fr) 26px`; let html = '';
      for (let y = 0; y < N; y++) { html += `<div class="n2-pi">${y === S.r0 ? '🚰' : ''}</div>`;
        for (let x = 0; x < N; x++) { const m = S.tiles[y * N + x], w = f.wet.has(y * N + x), col = w ? '#1c7ed6' : '#868e96';
          html += `<button type="button" class="n2-pt${w ? ' w' : ''}" data-i="${y * N + x}" aria-label="pipe"><svg viewBox="0 0 100 100">${[1, 2, 4, 8].filter(b => m & b).map(b => `<rect x="${bar[b][0]}" y="${bar[b][1]}" width="${bar[b][2]}" height="${bar[b][3]}" fill="${col}"/>`).join('')}<circle cx="50" cy="50" r="15" fill="${col}"/></svg></button>`; }
        html += `<div class="n2-pi">${y === S.r1 ? '🪣' : ''}</div>`; }
      g.innerHTML = html; q('#n2-pfl').textContent = `Level ${PKL + 1} of ${PLEV.length}`;
      q('#n2-pfs').textContent = finished ? '💦 The water flows! Level complete!' : (f.ok ? '' : `Water has reached ${f.wet.size} pipe${f.wet.size === 1 ? '' : 's'}`);
      q('#n2-pfp').disabled = PKL === 0; q('#n2-pfn').disabled = PKL >= PLEV.length - 1;
    };
    const load = i => { PKL = Math.max(0, Math.min(PLEV.length - 1, i)); lv = pipeLevel(PKL); S = { N: lv.N, r0: lv.r0, r1: lv.r1, tiles: lv.tiles.slice() }; finished = false; draw(); };
    g.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || finished) return; const i = +b.dataset.i; S.tiles[i] = pipeRot(S.tiles[i]); beep([300]); draw();
      if (pipeFlow(S).ok) { finished = true; draw(); beep([523, 659, 784, 1047]); win(PKL === PLEV.length - 1 ? 'All pipes fixed!' : 'Water flows!'); } };
    q('#n2-pfr').onclick = () => load(PKL); q('#n2-pfp').onclick = () => load(PKL - 1); q('#n2-pfn').onclick = () => load(PKL + 1);
    if (window.KAuto) KAuto.make({ host: '#n2-pf', before: '.n2-row', step: () => { if (finished) return 'stop'; const i = S.tiles.findIndex((m, k) => m !== lv.sol[k]); if (i < 0) return false;
      for (let t = 0; t < 4 && !finished && S.tiles[i] !== lv.sol[i]; t++) { const b = g.querySelector(`[data-i="${i}"]`); if (!b) break; b.click(); } return true; } });
    load(PKL);
  }

  // ===== 3. Shape Fit: tangram style, fit the pieces into the silhouette
  const SHAPES = [
    ['Square', ['AABB', 'ACCB', 'DCCB', 'DDDB']],
    ['House', ['..A..', '.BAC.', 'BBACC', 'DDEEE', 'DDEFF']],
    ['Stairs', ['A....', 'AB...', 'ABCC.', 'DBCEE', 'DDCEE']],
    ['Cat', ['A...B', 'AAABB', 'CCEDD', 'CEEED']],
    ['Fish', ['.AA...', 'BAACCC', 'BBDDCE', '.BDDEE']],
    ['Castle', ['A.B.C', 'ABBBC', 'ADDDC', 'EEEEE']],
    ['Tree', ['..A..', '.AAB.', 'CCDBB', '..D..', '..D..']],
    ['Rocket', ['..A..', '.BAC.', '.BDC.', 'EEDFF', 'E.D.F']]
  ];
  const PCOL = ['#fa5252', '#4c6ef5', '#40c057', '#fab005', '#be4bdb', '#15aabf', '#fd7e14', '#e64980'];
  const shNorm = cells => { const mr = Math.min(...cells.map(c => c[0])), mc = Math.min(...cells.map(c => c[1])); return cells.map(c => [c[0] - mr, c[1] - mc]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
  function shOrient(cells, o) { let c = cells.map(x => x.slice()); if (o >= 4) c = c.map(x => [x[0], -x[1]]); for (let k = o % 4; k > 0; k--) c = c.map(x => [x[1], -x[0]]); return shNorm(c); }
  function shParse(rows) {
    const sil = new Set(), pcs = {};
    rows.forEach((s, r) => [...s].forEach((ch, c) => { if (ch !== '.') { sil.add(r * 20 + c); (pcs[ch] = pcs[ch] || []).push([r, c]); } }));
    return { R: rows.length, C: rows[0].length, sil, pieces: Object.keys(pcs).sort().map(k => ({ id: k, cells: shNorm(pcs[k]), orig: pcs[k] })) };
  }
  function shFit(P, occ, cells, r, c) { // try each cell of the piece as the one under the tap; return the absolute cells or null
    for (const a of cells) { const abs = cells.map(x => [x[0] + r - a[0], x[1] + c - a[1]]);
      if (abs.every(x => P.sil.has(x[0] * 20 + x[1]) && !occ.has(x[0] * 20 + x[1]))) return abs; }
    return null;
  }
  Object.assign(N2, { SHAPES, shParse, shOrient, shFit, shNorm });
  let SKL = 0;
  function shapeFit() {
    clearTimers(); css();
    addCss('n2-sf-style', '.n2-sg{display:grid;gap:2px;margin:8px auto;user-select:none;-webkit-user-select:none}.n2-sc{aspect-ratio:1;border-radius:6px;min-width:0}.n2-sc.s{background:#dbe4ff;box-shadow:inset 0 0 0 2px #91a7ff;cursor:pointer}'
      + '.n2-tray{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:8px 0;min-height:60px}.n2-pc{border:3px solid transparent;border-radius:12px;background:#fff8;padding:6px;cursor:pointer;touch-action:none;min-width:44px;min-height:44px}.n2-pc.sel{border-color:#222;background:#fff}'
      + '.n2-pm{display:grid;gap:2px}.n2-pm i{width:22px;height:22px;border-radius:4px;display:block}');
    let P, pcs, sel = null, occ, finished = false;
    app.innerHTML = '<div class="n2-box" id="n2-sf"><h1>Shape Fit 🧩</h1><div class="n2-ins">Fill the whole silhouette with all the pieces. Tap a piece, turn it with ⟳ or flip it with ⇋, then tap the board where it goes. Tap a placed piece to pick it up again.</div>'
      + '<div class="n2-lbl" id="n2-sfl"></div><div class="n2-st" id="n2-sfs"></div><div class="n2-sg" id="n2-sfg"></div><div class="n2-tray" id="n2-sft"></div>'
      + '<div class="n2-row"><button class="n2-b" id="n2-sfo" type="button">⟳ Turn</button><button class="n2-b" id="n2-sff" type="button">⇋ Flip</button></div>'
      + '<div class="n2-row"><button class="n2-b" id="n2-sfp" type="button">◀</button><button class="n2-b" id="n2-sfr" type="button">↺ Restart</button><button class="n2-b" id="n2-sfn" type="button">▶</button></div></div>';
    const g = q('#n2-sfg'), tray = q('#n2-sft');
    const draw = () => {
      g.style.gridTemplateColumns = `repeat(${P.C},1fr)`; g.style.maxWidth = Math.min(P.C * 58, 340) + 'px'; let html = '';
      for (let r = 0; r < P.R; r++) for (let c = 0; c < P.C; c++) { const k = r * 20 + c, o = occ.get(k);
        html += P.sil.has(k) ? `<div class="n2-sc s" data-r="${r}" data-c="${c}" style="${o !== undefined ? 'background:' + PCOL[o] + ';box-shadow:none' : ''}"></div>` : '<div class="n2-sc"></div>'; }
      g.innerHTML = html;
      tray.innerHTML = pcs.map((p, i) => { if (p.placed) return ''; const cs = shOrient(p.cells, p.ori), h = Math.max(...cs.map(x => x[0])) + 1, w = Math.max(...cs.map(x => x[1])) + 1, set = new Set(cs.map(x => x[0] * 10 + x[1])); let m = '';
        for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) m += `<i style="${set.has(r * 10 + c) ? 'background:' + PCOL[i] : 'background:transparent'}"></i>`;
        return `<button type="button" class="n2-pc${sel === i ? ' sel' : ''}" data-p="${i}" aria-label="piece"><div class="n2-pm" style="grid-template-columns:repeat(${w},22px)">${m}</div></button>`; }).join('');
      const left = pcs.filter(p => !p.placed).length;
      q('#n2-sfs').textContent = finished ? '🎉 The shape is full!' : `${P.name}: ${left} piece${left === 1 ? '' : 's'} left`;
      q('#n2-sfl').textContent = `Puzzle ${SKL + 1} of ${SHAPES.length}`; q('#n2-sfp').disabled = SKL === 0; q('#n2-sfn').disabled = SKL >= SHAPES.length - 1;
      q('#n2-sfo').disabled = q('#n2-sff').disabled = sel === null;
    };
    const load = i => {
      SKL = Math.max(0, Math.min(SHAPES.length - 1, i)); P = shParse(SHAPES[SKL][1]); P.name = SHAPES[SKL][0]; occ = new Map(); finished = false;
      pcs = P.pieces.map(p => ({ cells: p.cells, ori: Math.floor(Math.random() * 8), placed: null })); sel = 0; draw();
    };
    const turn = flip => { if (sel === null) return; const p = pcs[sel]; p.ori = flip ? (p.ori + 4) % 8 : (p.ori & 4) | ((p.ori + 1) % 4); draw(); };
    const nextSel = () => { const i = pcs.findIndex(p => !p.placed); sel = i < 0 ? null : i; };
    tray.onclick = e => { const b = e.target.closest('[data-p]'); if (!b || finished) return; const i = +b.dataset.p; if (sel === i) turn(false); else { sel = i; draw(); } };
    g.onclick = e => {
      const cl = e.target.closest('.n2-sc.s'); if (!cl || finished) return; const r = +cl.dataset.r, c = +cl.dataset.c, o = occ.get(r * 20 + c);
      if (o !== undefined) { pcs[o].placed.forEach(x => occ.delete(x[0] * 20 + x[1])); pcs[o].placed = null; sel = o; beep([250]); return draw(); }
      if (sel === null) return;
      const p = pcs[sel], abs = shFit(P, occ, shOrient(p.cells, p.ori), r, c);
      if (!abs) { beep([150]); g.classList.add('n2-sh'); later(() => g.classList.remove('n2-sh'), 300); return; }
      p.placed = abs; abs.forEach(x => occ.set(x[0] * 20 + x[1], sel)); beep([500]); nextSel();
      if (pcs.every(x => x.placed)) { finished = true; draw(); beep([523, 659, 784, 1047]); win(SKL === SHAPES.length - 1 ? 'All shapes done!' : 'Shape complete!'); } else draw();
    };
    q('#n2-sfo').onclick = () => turn(false); q('#n2-sff').onclick = () => turn(true);
    q('#n2-sfr').onclick = () => load(SKL); q('#n2-sfp').onclick = () => load(SKL - 1); q('#n2-sfn').onclick = () => load(SKL + 1);
    keys('n2-sf', e => { const k = e.key.toLowerCase(); if (k === 'r') turn(false); else if (k === 'f') turn(true); });
    load(SKL);
    N2.sf = { get P() { return P; }, get pcs() { return pcs; }, get occ() { return occ; }, select: i => { sel = i; draw(); } };
  }

  // ===== 4. Cut the Cord: swing a sweet on ropes and cut them so it drops into the hungry mouth
  const CW = 300, CH = 420;
  // rope = [anchor x, anchor y, slack factor (1 = tight)]; stars = [x, y]; spikes = [x, y, radius]; mouth = {x, y, r}
  const CORD = [
    { sx: 150, sy: 180, ropes: [[150, 50, 1]], stars: [[150, 290]], spikes: [], mouth: { x: 150, y: 392, r: 38 } },
    { sx: 150, sy: 170, ropes: [[100, 50, 1], [200, 50, 1]], stars: [[111,180],[60,188],[32,255]], spikes: [], mouth: { x: 40, y: 392, r: 38 } },
    { sx: 150, sy: 190, ropes: [[60, 60, 1], [240, 60, 1]], stars: [[226,217],[294,209],[284,245]], spikes: [], mouth: { x: 270, y: 392, r: 38 } },
    { sx: 200, sy: 160, ropes: [[60, 50, 1]], stars: [[170,190],[123,259],[93,338]], spikes: [], mouth: { x: 80, y: 392, r: 38 } },
    { sx: 150, sy: 200, ropes: [[70, 50, 1], [230, 50, 1]], stars: [[172,210],[223,255],[248,316]], spikes: [[150, 330, 18]], mouth: { x: 250, y: 392, r: 38 } },
    { sx: 150, sy: 180, ropes: [[60, 50, 1], [150, 40, 1], [240, 50, 1]], stars: [[175,194],[226,271],[238,307]], spikes: [], mouth: { x: 240, y: 392, r: 38 } },
    { sx: 70, sy: 170, ropes: [[200, 40, 1]], stars: [[137,213],[294,198],[224,289]], spikes: [[60, 330, 18], [240, 330, 18]], mouth: { x: 150, y: 392, r: 38 } },
    { sx: 150, sy: 200, ropes: [[50, 60, 1], [150, 30, 1], [250, 60, 1]], stars: [[124,215],[85,264],[60,330]], spikes: [[150, 320, 20]], mouth: { x: 50, y: 392, r: 38 } }
  ];
  function cordNew(lv) {
    return { t: 0, x: lv.sx, y: lv.sy, px: lv.sx, py: lv.sy, ropes: lv.ropes.map(r => ({ ax: r[0], ay: r[1], L: Math.hypot(lv.sx - r[0], lv.sy - r[1]) * (r[2] || 1), cut: false })), stars: lv.stars.map(s => ({ x: s[0], y: s[1], got: false })),
      spikes: lv.spikes || [], mouth: lv.mouth, st: 'play', got: 0 };
  }
  function cordStep(S, dt) {
    if (S.st !== 'play') return;
    const vx = (S.x - S.px) * .9992, vy = (S.y - S.py) * .9992; S.px = S.x; S.py = S.y; S.x += vx; S.y += vy + 700 * dt * dt;
    for (let it = 0; it < 4; it++) for (const r of S.ropes) { if (r.cut) continue; const dx = S.x - r.ax, dy = S.y - r.ay, d = Math.hypot(dx, dy); if (d > r.L) { S.x = r.ax + dx * r.L / d; S.y = r.ay + dy * r.L / d; } }
    S.t += dt;
    for (const s of S.stars) if (!s.got && Math.hypot(S.x - s.x, S.y - s.y) < 22) { s.got = true; S.got++; }
    if (Math.hypot(S.x - S.mouth.x, S.y - S.mouth.y) < S.mouth.r) { S.st = 'win'; return; }
    for (const k of S.spikes) if (Math.hypot(S.x - k[0], S.y - k[1]) < k[2] + 11) { S.st = 'lose'; return; }
    if (S.y > CH + 30 || S.x < -30 || S.x > CW + 30 || S.y < -150) S.st = 'lose';
  }
  const segDist = (ax, ay, bx, by, cx, cy, dx, dy) => { // smallest gap between segment AB and segment CD (0 when they cross)
    const ccw = (x1, y1, x2, y2, x3, y3) => (y3 - y1) * (x2 - x1) > (y2 - y1) * (x3 - x1);
    if (ccw(ax, ay, cx, cy, dx, dy) !== ccw(bx, by, cx, cy, dx, dy) && ccw(ax, ay, bx, by, cx, cy) !== ccw(ax, ay, bx, by, dx, dy)) return 0;
    const pd = (px, py, x1, y1, x2, y2) => { const vx = x2 - x1, vy = y2 - y1, l = vx * vx + vy * vy, t = l ? Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / l)) : 0; return Math.hypot(px - x1 - t * vx, py - y1 - t * vy); };
    return Math.min(pd(ax, ay, cx, cy, dx, dy), pd(bx, by, cx, cy, dx, dy), pd(cx, cy, ax, ay, bx, by), pd(dx, dy, ax, ay, bx, by));
  };
  function cordCut(S, x1, y1, x2, y2) { let n = 0; if (S.st !== 'play') return 0; S.ropes.forEach(r => { if (!r.cut && segDist(r.ax, r.ay, S.x, S.y, x1, y1, x2, y2) < 9) { r.cut = true; n++; } }); return n; }
  Object.assign(N2, { CORD, cordNew, cordStep, cordCut, segDist });
  let CKL = 0;
  function cutCord() {
    clearTimers(); css();
    addCss('n2-cc-style', '.n2-cv{display:block;margin:6px auto;width:min(100%,300px);height:auto;aspect-ratio:300/420;border-radius:14px;background:#74c0fc;touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none}');
    let S, acc = 0, last = Date.now(), finished = false, trail = [], down = false, pt = null;
    app.innerHTML = '<div class="n2-box" id="n2-cc"><h1>Cut the Cord ✂️</h1><div class="n2-ins">Swipe across a rope to cut it, or tap on it. Drop the sweet 🍬 into the hungry mouth at the bottom. Grab the stars ⭐ on the way. Do not touch the cactus!</div>'
      + '<div class="n2-lbl" id="n2-ccl"></div><div class="n2-st" id="n2-ccs"></div><canvas class="n2-cv" id="n2-ccv" width="600" height="840"></canvas>'
      + '<div class="n2-row"><button class="n2-b" id="n2-ccp" type="button">◀</button><button class="n2-b" id="n2-ccr" type="button">↺ Restart</button><button class="n2-b" id="n2-ccn" type="button">▶</button></div></div>';
    const cv = q('#n2-ccv'), cx = cv.getContext('2d');
    const emo = (t, x, y, s) => { cx.font = s + 'px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(t, x, y); };
    const load = i => { CKL = Math.max(0, Math.min(CORD.length - 1, i)); S = cordNew(CORD[CKL]); finished = false; trail = []; acc = 0; last = Date.now(); q('#n2-ccl').textContent = `Level ${CKL + 1} of ${CORD.length}`; q('#n2-ccp').disabled = CKL === 0; q('#n2-ccn').disabled = CKL >= CORD.length - 1; };
    const render = () => {
      cx.setTransform(2, 0, 0, 2, 0, 0); cx.clearRect(0, 0, CW, CH);
      const gr = cx.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, '#a5d8ff'); gr.addColorStop(1, '#d0ebff'); cx.fillStyle = gr; cx.fillRect(0, 0, CW, CH);
      cx.fillStyle = '#8ce99a'; cx.fillRect(0, CH - 14, CW, 14);
      S.spikes.forEach(k => emo('🌵', k[0], k[1], k[2] * 2.2));
      S.stars.forEach(s => { if (!s.got) emo('⭐', s.x, s.y, 26); });
      emo(S.st === 'win' ? '😋' : '😮', S.mouth.x, S.mouth.y, S.mouth.r * 1.9);
      S.ropes.forEach(r => { if (r.cut) return; const dx = S.x - r.ax, dy = S.y - r.ay, d = Math.hypot(dx, dy), sag = d < r.L ? Math.sqrt(r.L * r.L - d * d) * .6 : 0;
        cx.strokeStyle = '#7b4a12'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(r.ax, r.ay); cx.quadraticCurveTo((r.ax + S.x) / 2, (r.ay + S.y) / 2 + sag, S.x, S.y); cx.stroke();
        cx.fillStyle = '#495057'; cx.beginPath(); cx.arc(r.ax, r.ay, 6, 0, 7); cx.fill(); });
      if (S.st !== 'win') emo('🍬', S.x, S.y, 30);
      if (trail.length > 1) { cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(trail[0][0], trail[0][1]); trail.forEach(p => cx.lineTo(p[0], p[1])); cx.stroke(); }
      q('#n2-ccs').textContent = S.st === 'win' ? `😋 Yum! ${S.got} of ${S.stars.length} stars` : S.st === 'lose' ? '💔 Oh no! Try again...' : (S.stars.length ? `Stars ${S.got} of ${S.stars.length}` : 'Cut a rope!');
    };
    const frame = () => {
      if (!hasRoot('n2-cc')) return; const now = Date.now(); acc += Math.min(.1, (now - last) / 1000); last = now;
      while (acc >= 1 / 120) { cordStep(S, 1 / 120); acc -= 1 / 120; }
      if (trail.length && !down) trail.shift(); else if (trail.length > 8) trail.shift();
      if (S.st === 'win' && !finished) { finished = true; beep([523, 659, 784, 1047]); win(CKL === CORD.length - 1 ? 'All levels done!' : 'Yum! Level complete!'); if (CKL < CORD.length - 1) later(() => { if (hasRoot('n2-cc')) load(CKL + 1); }, 2200); }
      if (S.st === 'lose' && !finished) { finished = true; beep([200, 150]); later(() => { if (hasRoot('n2-cc')) load(CKL); }, 1300); }
      render();
    };
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * CW, (e.clientY - r.top) / r.height * CH]; };
    cv.onpointerdown = e => { e.preventDefault(); down = true; pt = pos(e); trail = [pt]; try { cv.setPointerCapture(e.pointerId); } catch (_) { } if (cordCut(S, pt[0], pt[1], pt[0], pt[1])) beep([700]); };
    cv.onpointermove = e => { if (!down) return; const p = pos(e); trail.push(p); if (cordCut(S, pt[0], pt[1], p[0], p[1])) beep([700, 500]); pt = p; };
    const up = () => { down = false; }; cv.onpointerup = up; cv.onpointercancel = up;
    q('#n2-ccr').onclick = () => load(CKL); q('#n2-ccp').onclick = () => load(CKL - 1); q('#n2-ccn').onclick = () => load(CKL + 1);
    load(CKL); every(frame, 16);
    N2.cc = { get S() { return S; }, load, cut: i => { if (S.ropes[i]) S.ropes[i].cut = true; } };
  }

  // ===== 5. Marble Chain: shoot marbles, match 3 or more, stop the chain reaching the hole
  const MW = 340, MH = 420, MD = 26, MCOL = ['#e03131', '#2f9e44', '#1c7ed6', '#f2c500', '#ae3ec9'];
  const MPATHS = {
    A: { pts: [[-20, 50], [310, 50], [310, 370], [60, 370]], rad: 45, cx: 175, cy: 210 },
    B: { pts: [[-20, 40], [305, 40], [305, 380], [35, 380], [35, 150]], rad: 40, cx: 170, cy: 225 },
    C: { pts: [[-20, 40], [310, 40], [310, 385], [30, 385], [30, 105], [250, 105], [250, 300], [100, 300], [100, 195]], rad: 34, cx: 175, cy: 205 }
  };
  const MLEV = [
    { p: 'A', ncol: 3, total: 30, v: 12, seed: 11 }, { p: 'A', ncol: 4, total: 36, v: 15, seed: 12 }, { p: 'B', ncol: 4, total: 36, v: 14, seed: 13 },
    { p: 'B', ncol: 5, total: 42, v: 17, seed: 14 }, { p: 'C', ncol: 4, total: 40, v: 12, seed: 15 }, { p: 'C', ncol: 5, total: 48, v: 15, seed: 16 }
  ];
  function mkPath(pts, rad) { // straight lines with rounded corners, sampled so any distance along it gives a point and a direction
    const P = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i], c = pts[i + 1], d1 = Math.hypot(b[0] - a[0], b[1] - a[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(rad, d1 / 2, d2 / 2);
      const p1 = [b[0] + (a[0] - b[0]) * r / d1, b[1] + (a[1] - b[1]) * r / d1], p2 = [b[0] + (c[0] - b[0]) * r / d2, b[1] + (c[1] - b[1]) * r / d2];
      P.push(p1); for (let t = 1; t <= 14; t++) { const u = t / 14, w = 1 - u; P.push([w * w * p1[0] + 2 * u * w * b[0] + u * u * p2[0], w * w * p1[1] + 2 * u * w * b[1] + u * u * p2[1]]); }
    }
    P.push(pts[pts.length - 1]);
    const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const len = cum[cum.length - 1];
    const at = s => {
      let i = 0; if (s >= len) i = P.length - 2; else if (s > 0) { let lo = 0, hi = P.length - 2; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (cum[m] <= s) lo = m; else hi = m - 1; } i = lo; }
      let dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const u = s <= 0 ? s : s >= len ? len - cum[i] + (s - len) : s - cum[i];
      return { x: P[i][0] + dx * u, y: P[i][1] + dy * u, tx: dx, ty: dy };
    };
    return { len, at, P };
  }
  function mcNew(lv, path) {
    return { path, D: MD, v: lv.v, ncol: lv.ncol, spawn: lv.total, total: lv.total, spawned: 0, rushTo: 16, ms: [], score: 0, popped: 0, combo: 0, best: 0, st: 'play', rr: mkRng(lv.seed * 7919 + 5) };
  }
  const mcCont = (S, i) => S.ms[i].s - S.ms[i + 1].s <= S.D + 2;
  function mcRun(S, k) { // first and last index of the same-coloured touching marbles around k
    const ms = S.ms; let lo = k, hi = k;
    while (lo > 0 && ms[lo - 1].c === ms[k].c && mcCont(S, lo - 1)) lo--;
    while (hi < ms.length - 1 && ms[hi + 1].c === ms[k].c && mcCont(S, hi)) hi++;
    return [lo, hi];
  }
  function mcPop(S, k) { // remove the run around k if it has 3 or more marbles. The marbles in front roll back to close the gap, which can pop more (a chain). Returns how many went.
    const [lo, hi] = mcRun(S, k), n = hi - lo + 1; if (n < 3) return 0;
    S.ms.splice(lo, n); for (let i = 0; i < lo; i++) S.ms[i].s -= n * S.D;
    S.combo++; S.score += Math.round(n * 10 * (1 + (S.combo - 1) * .5)); S.popped += n; S.best = Math.max(S.best, S.combo);
    let tot = n; if (lo > 0 && lo < S.ms.length && S.ms[lo - 1].c === S.ms[lo].c && mcCont(S, lo - 1)) tot += mcPop(S, lo);
    return tot;
  }
  function mcInsert(S, j, ahead, col) { // put a new marble in front of (ahead) or behind marble j; marbles in front get pushed on
    const ms = S.ms, D = S.D; let k, s;
    if (ahead) { k = j; s = ms[j].s + D; } else { k = j + 1; s = k < ms.length ? Math.max(ms[j].s - D, ms[k].s + D) : ms[j].s - D; }
    ms.splice(k, 0, { c: col, s, d: s });
    for (let i = k - 1; i >= 0; i--) ms[i].s = Math.max(ms[i].s, ms[i + 1].s + D);
    S.combo = 0; return k;
  }
  function mcTick(S, dt) {
    if (S.st !== 'play') return; const ms = S.ms, D = S.D, len = S.path.len;
    if (!ms.length && S.spawn > 0 && S.spawned >= S.rushTo) S.rushTo = S.spawned + 6;
    const fast = S.spawned < S.rushTo;
    if (S.spawn > 0 && (!ms.length || ms[ms.length - 1].s >= D)) {
      let c = Math.floor(S.rr() * S.ncol); const n = ms.length;
      if (n >= 2 && ms[n - 1].c === ms[n - 2].c) while (c === ms[n - 1].c) c = Math.floor(S.rr() * S.ncol);
      const tail = n ? ms[n - 1].s : 0, s = n && tail - D < 30 ? tail - D : 0;
      ms.push({ c, s, d: s, hold: n > 0 && tail - s > D + 1 }); S.spawn--; S.spawned++;
    }
    const touched = [];
    for (let i = 0; i < ms.length; i++) {
      const m = ms[i];
      if (i === 0) { m.s += (fast ? 240 : S.v) * dt; continue; }
      const p = ms[i - 1];
      if (p.s - m.s - D <= .5) { m.s = p.s - D; if (m.hold) { m.hold = false; touched.push(m); } }
      else { m.s = Math.min(m.s + 320 * dt, p.s - D); if (m.hold && p.s - m.s - D <= .01) { m.hold = false; touched.push(m); } }
    }
    for (const m of touched) { const i = ms.indexOf(m); if (i > 0 && ms[i - 1].c === m.c) { const got = mcPop(S, i); if (!got) S.combo = 0; } else S.combo = 0; }
    if (ms.length && ms[0].s >= len - 8) S.st = 'lose';
    else if (!ms.length && S.spawn === 0) S.st = 'win';
  }
  function mcShotHit(S, x, y) { // index of a marble that a shot at (x, y) touches, or -1
    let best = -1, bd = S.D * .92;
    for (let i = 0; i < S.ms.length; i++) { if (S.ms[i].s < -4) continue; const p = S.path.at(S.ms[i].s), d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = i; } }
    return best;
  }
  function mcLand(S, x, y, col) { // a shot arrives at (x, y): insert it and pop; returns the number popped
    const j = mcShotHit(S, x, y); if (j < 0) return -1;
    const p = S.path.at(S.ms[j].s), ahead = (x - p.x) * p.tx + (y - p.y) * p.ty > 0, k = mcInsert(S, j, ahead, col);
    return mcPop(S, k);
  }
  Object.assign(N2, { MPATHS, MLEV, mkPath, mcNew, mcTick, mcInsert, mcPop, mcLand, mcRun, mcShotHit });
  let MKL = 0;
  function marbleChain() {
    clearTimers(); css();
    addCss('n2-mc-style', '.n2-mv{display:block;margin:6px auto;width:min(100%,340px);height:auto;aspect-ratio:340/420;border-radius:14px;background:#2b8a3e;touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none}');
    let S, lv, pa, shots, ang = -Math.PI / 2, cur, nxt, last = Date.now(), finished = false, cd = 0;
    app.innerHTML = '<div class="n2-box" id="n2-mc"><h1>Marble Chain 🔮</h1><div class="n2-ins">Tap or click where you want to shoot. Match 3 or more marbles of the same colour to pop them. Stop the chain before it falls into the hole! Tap the cannon to swap marbles. Arrow keys aim, space fires.</div>'
      + '<div class="n2-lbl" id="n2-mcl"></div><div class="n2-st" id="n2-mcs"></div><canvas class="n2-mv" id="n2-mcv" width="680" height="840"></canvas>'
      + '<div class="n2-row"><button class="n2-b" id="n2-mcp" type="button">◀</button><button class="n2-b" id="n2-mcr" type="button">↺ Restart</button><button class="n2-b" id="n2-mcw" type="button">🔁 Swap</button><button class="n2-b" id="n2-mcn" type="button">▶</button></div></div>';
    const cv = q('#n2-mcv'), cx = cv.getContext('2d'), paths = {};
    const pick1 = () => { const present = [...new Set(S.ms.map(m => m.c))]; return present.length ? present[Math.floor(Math.random() * present.length)] : Math.floor(Math.random() * lv.ncol); };
    const load = i => {
      MKL = Math.max(0, Math.min(MLEV.length - 1, i)); lv = MLEV[MKL]; pa = MPATHS[lv.p]; paths[lv.p] = paths[lv.p] || mkPath(pa.pts, pa.rad);
      S = mcNew(lv, paths[lv.p]); shots = []; finished = false; last = Date.now(); cd = 0; ang = -Math.PI / 2; cur = Math.floor(Math.random() * lv.ncol); nxt = Math.floor(Math.random() * lv.ncol);
      q('#n2-mcl').textContent = `Level ${MKL + 1} of ${MLEV.length}`; q('#n2-mcp').disabled = MKL === 0; q('#n2-mcn').disabled = MKL >= MLEV.length - 1;
    };
    const fire = () => {
      if (S.st !== 'play' || cd > 0) return; const sp = 640; shots.push({ x: pa.cx + Math.cos(ang) * 24, y: pa.cy + Math.sin(ang) * 24, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, c: cur });
      cur = nxt; nxt = pick1(); cd = .22; beep([330]);
    };
    const swap = () => { const t = cur; cur = nxt; nxt = t; beep([260]); };
    const ball = (x, y, r, c) => { const g = cx.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.25, MCOL[c]); g.addColorStop(1, '#0006'); cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); cx.strokeStyle = MCOL[c]; cx.lineWidth = 1; cx.stroke(); };
    const step = dt => {
      cd = Math.max(0, cd - dt); mcTick(S, dt);
      for (let i = shots.length - 1; i >= 0; i--) { const sh = shots[i]; let hit = false;
        for (let k = 0; k < 3 && !hit; k++) { sh.x += sh.vx * dt / 3; sh.y += sh.vy * dt / 3; const r = mcLand(S, sh.x, sh.y, sh.c); if (r >= 0) { hit = true; if (r) beep([500, 700 + S.combo * 80]); else beep([300]); } }
        if (hit || sh.x < -20 || sh.x > MW + 20 || sh.y < -20 || sh.y > MH + 20) shots.splice(i, 1); }
      S.ms.forEach(m => { m.d += (m.s - m.d) * Math.min(1, dt * 10); });
    };
    const render = () => {
      cx.setTransform(2, 0, 0, 2, 0, 0); cx.clearRect(0, 0, MW, MH); cx.fillStyle = '#2f9e44'; cx.fillRect(0, 0, MW, MH);
      const P = S.path.P; cx.lineCap = 'round'; cx.lineJoin = 'round';
      cx.strokeStyle = '#5b4a35'; cx.lineWidth = MD + 12; cx.beginPath(); P.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.stroke();
      cx.strokeStyle = '#8d7551'; cx.lineWidth = MD + 4; cx.stroke();
      const e = P[P.length - 1]; cx.fillStyle = '#111'; cx.beginPath(); cx.arc(e[0], e[1], 22, 0, 7); cx.fill(); cx.strokeStyle = '#e03131'; cx.lineWidth = 3; cx.stroke();
      for (let i = S.ms.length - 1; i >= 0; i--) { const m = S.ms[i]; if (m.d < -MD) continue; const p = S.path.at(m.d); ball(p.x, p.y, MD / 2 - 1, m.c); }
      shots.forEach(sh => ball(sh.x, sh.y, MD / 2 - 1, sh.c));
      cx.save(); cx.translate(pa.cx, pa.cy); cx.rotate(ang); cx.fillStyle = '#495057'; cx.fillRect(4, -9, 30, 18); cx.restore();
      cx.fillStyle = '#868e96'; cx.beginPath(); cx.arc(pa.cx, pa.cy, 24, 0, 7); cx.fill(); cx.strokeStyle = '#212529'; cx.lineWidth = 3; cx.stroke(); ball(pa.cx, pa.cy, 13, cur); ball(pa.cx + 32, pa.cy + 30, 8, nxt);
      const left = S.spawn + S.ms.length;
      q('#n2-mcs').textContent = S.st === 'win' ? `🎉 Chain cleared! Score ${S.score}` : S.st === 'lose' ? '💥 It fell in the hole! Press Restart.' : `Score ${S.score}  ·  Marbles left ${left}`;
    };
    const frame = () => {
      if (!hasRoot('n2-mc')) return; const now = Date.now(), dt = Math.min(.05, (now - last) / 1000); last = now; step(dt);
      if (S.st === 'win' && !finished) { finished = true; beep([523, 659, 784, 1047]); win(MKL === MLEV.length - 1 ? 'You beat every chain!' : 'Chain cleared!'); if (MKL < MLEV.length - 1) later(() => { if (hasRoot('n2-mc')) load(MKL + 1); }, 2600); }
      if (S.st === 'lose' && !finished) { finished = true; beep([200, 150, 100]); }
      render();
    };
    const aim = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * MW, y = (e.clientY - r.top) / r.height * MH; return [x, y]; };
    cv.onpointermove = e => { const [x, y] = aim(e); ang = Math.atan2(y - pa.cy, x - pa.cx); };
    cv.onpointerdown = e => { e.preventDefault(); const [x, y] = aim(e); if (Math.hypot(x - pa.cx, y - pa.cy) < 24) return swap(); ang = Math.atan2(y - pa.cy, x - pa.cx); fire(); };
    q('#n2-mcr').onclick = () => load(MKL); q('#n2-mcp').onclick = () => load(MKL - 1); q('#n2-mcn').onclick = () => load(MKL + 1); q('#n2-mcw').onclick = swap;
    keys('n2-mc', e => { if (e.key === 'ArrowLeft') { ang -= .12; e.preventDefault(); } else if (e.key === 'ArrowRight') { ang += .12; e.preventDefault(); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); fire(); } else if (e.key === 'x') swap(); });
    load(MKL); every(frame, 16);
    N2.mc = { get S() { return S; }, get shots() { return shots; }, get cur() { return cur; }, get pa() { return pa; }, load, fireAt: (x, y) => { ang = Math.atan2(y - pa.cy, x - pa.cx); cd = 0; fire(); } };
  }

  // ===== 6. Mini Crossword: fourteen hand-picked 5 by 5 puzzles. Rows 1, 3 and 5 are across words, columns 1, 3 and 5 are down words.
  const CWP = [
    ['ELBOW,GIANT,TEETH', 'EIGHT,BRAVE,WATCH'],
    ['BOOTS,ALIEN,HONEY', 'BEACH,ONION,SUNNY'],
    ['VIDEO,SHEET,TIMER', 'VISIT,DREAM,OTTER'],
    ['MELON,STAIR,CRANE', 'MUSIC,LLAMA,NURSE'],
    ['SMART,EAGLE,PILOT', 'STEEP,ANGEL,TREAT'],
    ['WORLD,VOICE,SHOES', 'WAVES,RHINO,DRESS'],
    ['CARDS,TABLE,HOTEL', 'CATCH,ROBOT,SPELL'],
    ['BELLS,KOALA,ROAST', 'BAKER,LLAMA,START'],
    ['MANGO,SLIDE,CLEAN', 'MUSIC,NOISE,OCEAN'],
    ['TOAST,WHITE,LUNCH', 'TOWEL,ALIEN,TEETH'],
    ['UNCLE,SWING,TABLE', 'UPSET,CLIMB,EAGLE'],
    ['CLOUD,ALIEN,TREAT', 'COAST,OLIVE,DONUT'],
    ['BREAD,EAGLE,KITES', 'BREAK,EIGHT,DRESS'],
    ['UPSET,DREAM,RIDER', 'UNDER,SPEED,TIMER']
  ].map(p => ({ h: p[0].split(','), v: p[1].split(',') }));
  const CWC = {
    ALIEN: "Visitor from outer space",
    ANGEL: "Helper with wings and a halo",
    BAKER: "Person who makes bread and cakes",
    BEACH: "Sand and waves",
    BELLS: "They ring ding dong",
    BOOTS: "Wear them in puddles",
    BRAVE: "Not scared",
    BREAD: "Toast is made from this",
    BREAK: "A rest from work",
    CARDS: "You play snap with these",
    CATCH: "Grab a ball",
    CLEAN: "Not dirty",
    CLIMB: "Go up a hill",
    CLOUD: "Fluffy white thing in the sky",
    COAST: "Land by the sea",
    CRANE: "Tall machine on a building site",
    DONUT: "Ring-shaped sweet cake",
    DREAM: "Pictures in your head while you sleep",
    DRESS: "Clothes to wear to a party",
    EAGLE: "Big bird with sharp eyes",
    EIGHT: "Number after seven",
    ELBOW: "Middle of your arm",
    GIANT: "Very, very big",
    HONEY: "Sweet food made by bees",
    HOTEL: "Place to stay on holiday",
    KITES: "They fly on strings",
    KOALA: "Furry Australian animal that eats leaves",
    LLAMA: "Woolly animal from South America",
    LUNCH: "Midday meal",
    MANGO: "Sweet tropical fruit",
    MELON: "Big juicy fruit with seeds",
    MUSIC: "Songs and tunes",
    NOISE: "A loud sound",
    NURSE: "Helps doctors look after people",
    OCEAN: "A huge sea",
    OLIVE: "Small green fruit on a pizza",
    ONION: "It can make you cry",
    OTTER: "Furry animal that swims and floats on its back",
    PILOT: "Person who flies a plane",
    RHINO: "Big animal with a horn on its nose",
    RIDER: "Person on a horse",
    ROAST: "Cook in the oven",
    ROBOT: "Machine that can move and work",
    SHEET: "Bed cover",
    SHOES: "They go on your feet",
    SLIDE: "Go down it in a playground",
    SMART: "Clever",
    SPEED: "How fast",
    SPELL: "A witch casts it",
    STAIR: "One step of a staircase",
    START: "Opposite of finish",
    STEEP: "Very sloping hill",
    SUNNY: "Bright and warm day",
    SWING: "Seat on ropes in a playground",
    TABLE: "You eat dinner at it",
    TEETH: "You brush them",
    TIMER: "Counts down the minutes",
    TOAST: "Brown sliced bread",
    TOWEL: "Dry yourself with it",
    TREAT: "Special little gift",
    UNCLE: "Your dad's brother",
    UNDER: "Below",
    UPSET: "Sad",
    VIDEO: "Moving pictures",
    VISIT: "Go and see someone",
    VOICE: "You speak and sing with it",
    WATCH: "Clock for your wrist",
    WAVES: "Sea moves in these",
    WHITE: "Colour of snow",
    WORLD: "Earth and everything on it"
  };
  const cwSol = (p, r, c) => r % 2 && c % 2 ? '' : r % 2 === 0 ? p.h[r / 2][c] : p.v[c / 2][r];
  const CWNUM = { '0,0': 1, '0,2': 2, '0,4': 3, '2,0': 4, '4,0': 5 };
  function cwEntries(p) {
    const e = []; for (let i = 0; i < 3; i++) e.push({ dir: 'A', n: [1, 4, 5][i], word: p.h[i], cells: [0, 1, 2, 3, 4].map(c => [2 * i, c]) });
    for (let j = 0; j < 3; j++) e.push({ dir: 'D', n: [1, 2, 3][j], word: p.v[j], cells: [0, 1, 2, 3, 4].map(r => [r, 2 * j]) });
    e.forEach(x => { x.clue = CWC[x.word]; }); return e;
  }
  const cwGiven = i => i < 4 ? [[0, 0], [2, 2], [4, 4], [0, 4], [4, 0]] : i < 8 ? [[2, 2], [0, 0]] : [];
  Object.assign(N2, { CWP, CWC, cwSol, cwEntries, cwGiven });
  let XKL = 0;
  function miniCrossword() {
    clearTimers(); css();
    addCss('n2-cw-style', '.n2-xg{display:grid;grid-template-columns:repeat(5,1fr);gap:3px;margin:8px auto;width:min(100%,310px);background:#212529;padding:3px;border-radius:8px;box-sizing:border-box}'
      + '.n2-xc{position:relative;aspect-ratio:1;border:0;border-radius:4px;background:#fff;font:inherit;font-weight:800;font-size:clamp(20px,7vw,30px);color:#1c3a8a;padding:0;cursor:pointer;touch-action:manipulation;min-width:0}'
      + '.n2-xc.k{background:#212529;cursor:default}.n2-xc.w{background:#d0ebff}.n2-xc.s{background:#ffd43b}.n2-xc.g{color:#222;background:#e9ecef}.n2-xc.w.g{background:#c5d6e8}.n2-xc.s.g{background:#ffe066}.n2-xc.x{color:#e03131;background:#ffe3e3}'
      + '.n2-xn{position:absolute;left:3px;top:1px;font-size:10px;font-weight:700;color:#495057}'
      + '.n2-xbar{background:#fff;border-radius:10px;padding:6px 10px;margin:4px auto;max-width:340px;font-weight:700;min-height:40px;display:flex;align-items:center;justify-content:center}'
      + '.n2-xcl{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;text-align:left;font-size:13px;margin:8px auto;max-width:360px}.n2-xcl div{padding:3px 5px;border-radius:6px;cursor:pointer}.n2-xcl div.on{background:#ffd43b}.n2-xcl b{display:block;margin-bottom:2px}'
      + '.n2-xk{display:flex;gap:4px;justify-content:center;margin:4px 0}.n2-xk button{flex:0 0 calc((100% - 24px)/7);max-width:48px;min-height:46px;font:inherit;font-weight:800;font-size:18px;border:0;border-radius:10px;background:#fff;box-shadow:0 3px 0 #0003;cursor:pointer;touch-action:manipulation;padding:0;color:#222}'
      + '.n2-xk button:active{transform:translateY(2px)}');
    const p = CWP[XKL], E = cwEntries(p), given = new Set(cwGiven(XKL).map(x => x[0] * 5 + x[1])); let fill, bad = new Set(), sel = { r: 0, c: 0, d: 'A' }, finished = false;
    app.innerHTML = '<div class="n2-box" id="n2-cw"><h1>Mini Crossword 📝</h1><div class="n2-ins">Tap a square, then type or tap the letters below. Every answer is a 5 letter word. Use ✔ Check to find mistakes and 💡 Hint to reveal a letter.</div>'
      + '<div class="n2-lbl" id="n2-cwl"></div><div class="n2-st" id="n2-cws"></div><div class="n2-xbar" id="n2-cwb"></div><div class="n2-xg" id="n2-cwg"></div><div id="n2-cwk"></div>'
      + '<div class="n2-row"><button class="n2-b" id="n2-cwc" type="button">✔ Check</button><button class="n2-b" id="n2-cwh" type="button">💡 Hint</button></div><div class="n2-xcl" id="n2-cwx"></div>'
      + '<div class="n2-row"><button class="n2-b" id="n2-cwp" type="button">◀</button><button class="n2-b" id="n2-cwr" type="button">↺ Restart</button><button class="n2-b" id="n2-cwn" type="button">▶</button></div></div>';
    fill = Array.from({ length: 5 }, (_, r) => Array.from({ length: 5 }, (_, c) => given.has(r * 5 + c) ? cwSol(p, r, c) : ''));
    const cur = () => { const f = d => E.find(e => e.dir === d && e.cells.some(x => x[0] === sel.r && x[1] === sel.c)); let e = f(sel.d); if (!e) { sel.d = sel.d === 'A' ? 'D' : 'A'; e = f(sel.d); } return e; };
    const inWord = (r, c) => { const e = cur(); return e && e.cells.some(x => x[0] === r && x[1] === c); };
    const draw = () => {
      let html = ''; for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { const k = r % 2 && c % 2, n = CWNUM[r + ',' + c];
        html += k ? '<div class="n2-xc k"></div>' : `<button type="button" class="n2-xc${inWord(r, c) ? ' w' : ''}${sel.r === r && sel.c === c ? ' s' : ''}${given.has(r * 5 + c) ? ' g' : ''}${bad.has(r * 5 + c) ? ' x' : ''}" data-r="${r}" data-c="${c}" aria-label="square">${n ? `<span class="n2-xn">${n}</span>` : ''}${fill[r][c]}</button>`; }
      q('#n2-cwg').innerHTML = html; const e = cur();
      q('#n2-cwb').textContent = e ? `${e.n} ${e.dir === 'A' ? 'Across' : 'Down'}: ${e.clue}` : '';
      const li = (d, t) => `<div><b>${t}</b>${E.filter(x => x.dir === d).map(x => `<div data-n="${x.n}" data-d="${d}" class="${e && e.n === x.n && e.dir === d ? 'on' : ''}">${x.n}. ${x.clue}</div>`).join('')}</div>`;
      q('#n2-cwx').innerHTML = li('A', 'Across') + li('D', 'Down'); q('#n2-cwl').textContent = `Puzzle ${XKL + 1} of ${CWP.length}`;
      q('#n2-cwp').disabled = XKL === 0; q('#n2-cwn').disabled = XKL >= CWP.length - 1;
    };
    const move = (dr, dc) => { let r = sel.r + dr, c = sel.c + dc; while (r >= 0 && c >= 0 && r < 5 && c < 5) { if (!(r % 2 && c % 2)) { sel.r = r; sel.c = c; if (r % 2 === 0 && c % 2 === 1) sel.d = 'A'; else if (c % 2 === 0 && r % 2 === 1) sel.d = 'D'; return draw(); } r += dr; c += dc; } };
    const check = () => { if (finished) return; for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) if (!(r % 2 && c % 2) && fill[r][c] !== cwSol(p, r, c)) return; finished = true; draw(); q('#n2-cws').textContent = '🎉 Crossword complete!'; beep([523, 659, 784, 1047]); win(XKL === CWP.length - 1 ? 'All crosswords done!' : 'Crossword complete!'); };
    const typeL = L => { if (finished) return; const k = sel.r * 5 + sel.c; bad.delete(k); if (!given.has(k)) fill[sel.r][sel.c] = L;
      const e = cur(), i = e.cells.findIndex(x => x[0] === sel.r && x[1] === sel.c); if (i < e.cells.length - 1) { sel.r = e.cells[i + 1][0]; sel.c = e.cells[i + 1][1]; } draw(); check(); };
    const back = () => { if (finished) return; const k = sel.r * 5 + sel.c; if (fill[sel.r][sel.c] && !given.has(k)) { fill[sel.r][sel.c] = ''; bad.delete(k); return draw(); }
      const e = cur(), i = e.cells.findIndex(x => x[0] === sel.r && x[1] === sel.c); if (i > 0) { sel.r = e.cells[i - 1][0]; sel.c = e.cells[i - 1][1]; const k2 = sel.r * 5 + sel.c; if (!given.has(k2)) { fill[sel.r][sel.c] = ''; bad.delete(k2); } } draw(); };
    q('#n2-cwk').innerHTML = ['ABCDEFG', 'HIJKLMN', 'OPQRSTU', 'VWXYZ'].map((row, i) => `<div class="n2-xk">${[...row].map(l => `<button type="button" data-k="${l}">${l}</button>`).join('')}${i === 3 ? '<button type="button" data-k="<" aria-label="delete" style="flex-basis:calc((100% - 24px)/7*2 + 4px);max-width:100px">⌫</button>' : ''}</div>`).join('');
    q('#n2-cwk').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; if (b.dataset.k === '<') back(); else typeL(b.dataset.k); };
    q('#n2-cwg').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; const r = +b.dataset.r, c = +b.dataset.c;
      if (sel.r === r && sel.c === c && r % 2 === 0 && c % 2 === 0) sel.d = sel.d === 'A' ? 'D' : 'A'; else { sel.r = r; sel.c = c; if (r % 2 === 1) sel.d = 'D'; else if (c % 2 === 1) sel.d = 'A'; } draw(); };
    q('#n2-cwx').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const en = E.find(x => x.n === +b.dataset.n && x.dir === b.dataset.d); sel = { r: en.cells[0][0], c: en.cells[0][1], d: en.dir }; draw(); };
    q('#n2-cwc').onclick = () => { bad = new Set(); let wrong = 0, empty = 0; for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { if (r % 2 && c % 2) continue; if (!fill[r][c]) empty++; else if (fill[r][c] !== cwSol(p, r, c)) { bad.add(r * 5 + c); wrong++; } }
      q('#n2-cws').textContent = wrong ? `${wrong} letter${wrong === 1 ? ' is' : 's are'} wrong (red)` : empty ? 'All the letters so far are right!' : ''; if (wrong) beep([200]); else beep([520]); draw(); };
    q('#n2-cwh').onclick = () => { if (finished) return; const k = sel.r * 5 + sel.c; fill[sel.r][sel.c] = cwSol(p, sel.r, sel.c); given.add(k); bad.delete(k); draw(); check(); };
    q('#n2-cwr').onclick = () => miniCrossword(); q('#n2-cwp').onclick = () => { XKL--; miniCrossword(); }; q('#n2-cwn').onclick = () => { XKL++; miniCrossword(); };
    keys('n2-cw', e => { const k = e.key; if (/^[a-zA-Z]$/.test(k)) typeL(k.toUpperCase()); else if (k === 'Backspace') { e.preventDefault(); back(); } else if (k === 'ArrowLeft') { e.preventDefault(); move(0, -1); } else if (k === 'ArrowRight') { e.preventDefault(); move(0, 1); } else if (k === 'ArrowUp') { e.preventDefault(); move(-1, 0); } else if (k === 'ArrowDown') { e.preventDefault(); move(1, 0); } else if (k === ' ' || k === 'Tab') { e.preventDefault(); sel.d = sel.d === 'A' ? 'D' : 'A'; if (!cur()) sel.d = sel.d === 'A' ? 'D' : 'A'; draw(); } });
    draw();
    if (window.KAuto) KAuto.make({ host: '#n2-cw', before: '.n2-xcl', step: () => { if (finished) return 'stop'; for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { if (r % 2 && c % 2) continue; if (fill[r][c] !== cwSol(p, r, c)) { sel.r = r; sel.c = c; typeL(cwSol(p, r, c)); return true; } } return false; } });
    N2.cw = { get fill() { return fill; }, get p() { return p; }, type: typeL, selectCell: (r, c) => { sel.r = r; sel.c = c; draw(); } };
  }

  // ===== 7. Word Search: find the hidden theme words
  const WST = {
    'Animals': ['LION', 'TIGER', 'ZEBRA', 'MONKEY', 'PANDA', 'HORSE', 'SHEEP', 'RABBIT'],
    'Food': ['APPLE', 'BREAD', 'CHEESE', 'PIZZA', 'BANANA', 'CARROT', 'NOODLE', 'COOKIE'],
    'Space': ['PLANET', 'ROCKET', 'COMET', 'GALAXY', 'ORBIT', 'ALIEN', 'EARTH', 'STAR'],
    'School': ['PENCIL', 'ERASER', 'RULER', 'TEACHER', 'BOOK', 'PAPER', 'GLUE', 'DESK'],
    'Sea': ['FISH', 'WHALE', 'SHARK', 'CRAB', 'TURTLE', 'OCTOPUS', 'SHELL', 'CORAL'],
    'Farm': ['BARN', 'TRACTOR', 'GOAT', 'DUCK', 'CHICKEN', 'FIELD', 'FARMER', 'TURKEY'],
    'Weather': ['RAIN', 'SNOW', 'WIND', 'CLOUD', 'STORM', 'THUNDER', 'RAINBOW', 'SUNNY'],
    'Sports': ['FOOTBALL', 'TENNIS', 'CRICKET', 'HOCKEY', 'RUGBY', 'SWIM', 'GOLF', 'CYCLING'],
    'Body': ['HEAD', 'HAND', 'FOOT', 'KNEE', 'ELBOW', 'SHOULDER', 'FINGER', 'NOSE'],
    'Transport': ['CAR', 'BUS', 'TRAIN', 'PLANE', 'BOAT', 'BIKE', 'TRUCK', 'TRAM'],
    'Garden': ['FLOWER', 'TREE', 'GRASS', 'LEAF', 'SEED', 'BUSH', 'PLANT', 'ROSE'],
    'Colours': ['RED', 'BLUE', 'GREEN', 'YELLOW', 'ORANGE', 'PURPLE', 'PINK', 'BROWN'],
    'Music': ['DRUM', 'PIANO', 'GUITAR', 'VIOLIN', 'FLUTE', 'SONG', 'DANCE', 'BAND'],
    'Clothes': ['SHIRT', 'SOCKS', 'SHOES', 'JACKET', 'SCARF', 'DRESS', 'GLOVES', 'TROUSERS']
  };
  const WSD8 = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];
  function wsBuild(words, N, r, hard) {
    const dirs = hard ? WSD8 : [[0, 1], [1, 0], [1, 1]];
    for (let attempt = 0; attempt < 40; attempt++) {
      const g = Array(N * N).fill(''), placed = []; let ok = true;
      for (const w of words.slice().sort((a, b) => b.length - a.length)) {
        let done = false;
        for (let t = 0; t < 300 && !done; t++) {
          const d = dirs[Math.floor(r() * dirs.length)], r0 = Math.floor(r() * N), c0 = Math.floor(r() * N), er = r0 + d[0] * (w.length - 1), ec = c0 + d[1] * (w.length - 1);
          if (er < 0 || ec < 0 || er >= N || ec >= N) continue;
          const cells = [...w].map((_, i) => (r0 + d[0] * i) * N + c0 + d[1] * i);
          if (!cells.every((x, i) => !g[x] || g[x] === w[i])) continue;
          cells.forEach((x, i) => { g[x] = w[i]; }); placed.push({ w, cells }); done = true;
        }
        if (!done) { ok = false; break; }
      }
      if (ok) { for (let i = 0; i < g.length; i++) if (!g[i]) g[i] = String.fromCharCode(65 + Math.floor(r() * 26)); return { N, grid: g, placed }; }
    }
    return null;
  }
  function wsLine(N, a, b) { // the cells on the straight line from a towards b (snapped to the 8 directions)
    const ar = Math.floor(a / N), ac = a % N, dr = Math.floor(b / N) - ar, dc = b % N - ac; if (!dr && !dc) return [a];
    let sr, sc, len;
    if (!dr || !dc || Math.abs(dr) === Math.abs(dc)) { sr = Math.sign(dr); sc = Math.sign(dc); len = Math.max(Math.abs(dr), Math.abs(dc)); }
    else { const k = Math.round(Math.atan2(dr, dc) / (Math.PI / 4)), d = WSD8[((k % 8) + 8) % 8]; sr = d[0]; sc = d[1]; len = Math.max(1, Math.round(Math.hypot(dr, dc) / (sr && sc ? Math.SQRT2 : 1))); }
    const out = []; for (let i = 0; i <= len; i++) { const r = ar + sr * i, c = ac + sc * i; if (r < 0 || c < 0 || r >= N || c >= N) break; out.push(r * N + c); } return out;
  }
  Object.assign(N2, { WST, wsBuild, wsLine });
  const WSCOL = ['#ffa8a8', '#a5d8ff', '#b2f2bb', '#ffec99', '#eebefa', '#99e9f2', '#ffc9c9', '#d0bfff'];
  let WSTHEME = 'Animals', WSHARD = false, WSTIMER = false;
  function wordSearch() {
    clearTimers(); css();
    addCss('n2-ws-style', '.n2-wg{display:grid;gap:1px;margin:6px auto;width:min(100%,380px);user-select:none;-webkit-user-select:none;touch-action:none;background:#adb5bd;padding:1px;border-radius:8px;box-sizing:border-box}'
      + '.n2-wc{aspect-ratio:1;display:flex;align-items:center;justify-content:center;background:#fff;font-weight:800;font-size:clamp(13px,4.3vw,20px);min-width:0;color:#222}.n2-wc.q{background:#ffd43b}.n2-wc.h{background:#74c0fc;animation:n2-fl .5s 3}'
      + '@keyframes n2-fl{50%{background:#fff}}.n2-ww{display:flex;flex-wrap:wrap;gap:6px 12px;justify-content:center;margin:8px 0;font-weight:800;font-size:clamp(13px,3.8vw,16px)}.n2-ww span.f{text-decoration:line-through;opacity:.5}'
      + '.n2-sel{font:inherit;font-size:16px;min-height:46px;border-radius:12px;border:2px solid #868e96;padding:0 8px;background:#fff;color:#222}');
    let G, found, start = null, cur = null, dragging = false, secs = 0, finished = false, hint = -1;
    app.innerHTML = '<div class="n2-box" id="n2-ws"><h1>Word Search 🔎</h1>' + (window.KLevel ? KLevel.html('Word Search', ['Easy: 5 words, small', 'Medium: 8 words', 'Hard: 8 words, big grid']) : '') + '<div class="n2-ins">Find all the hidden words. Drag across the letters, or tap the first letter and then tap the last letter. Words can go across, down and diagonally.</div>'
      + '<div class="n2-row"><select class="n2-sel" id="n2-wst" aria-label="theme">' + Object.keys(WST).map(t => `<option>${t}</option>`).join('') + '</select><button class="n2-b" id="n2-wsn" type="button">🔄 New game</button></div>'
      + '<div class="n2-st" id="n2-wss"></div><div class="n2-wg" id="n2-wsg"></div><div class="n2-ww" id="n2-wsw"></div>'
      + '<div class="n2-row"><button class="n2-b" id="n2-wsh" type="button">💡 Hint</button><button class="n2-b" id="n2-wsb" type="button"></button><button class="n2-b" id="n2-wsm" type="button"></button></div></div>';
    const g = q('#n2-wsg'), sel = q('#n2-wst');
    const owner = () => { const o = {}; found.forEach((f, i) => f.cells.forEach(c => { o[c] = i; })); return o; };
    const status = () => { const left = G.placed.length - found.length; q('#n2-wss').textContent = finished ? `🎉 All ${G.placed.length} words found${WSTIMER ? ' in ' + secs + ' seconds' : ''}!` : `${found.length} of ${G.placed.length} found${WSTIMER ? '  ·  ⏱ ' + secs + 's' : ''}${left === 1 ? '  ·  one to go!' : ''}`; };
    const draw = () => {
      const N = G.N, o = owner(), sc = new Set(start !== null ? wsLine(N, start, cur === null ? start : cur) : []); g.style.gridTemplateColumns = `repeat(${N},1fr)`;
      g.innerHTML = G.grid.map((l, i) => `<div class="n2-wc${sc.has(i) ? ' q' : ''}${i === hint ? ' h' : ''}" data-i="${i}" style="${o[i] !== undefined && !sc.has(i) ? 'background:' + WSCOL[o[i] % WSCOL.length] : ''}">${l}</div>`).join('');
      q('#n2-wsw').innerHTML = G.placed.slice().sort((a, b) => a.w < b.w ? -1 : 1).map(p => `<span class="${found.some(f => f.w === p.w) ? 'f' : ''}">${p.w}</span>`).join('');
      q('#n2-wsb').textContent = WSHARD ? '↔ Backwards: on' : '→ Backwards: off'; q('#n2-wsm').textContent = WSTIMER ? '⏱ Timer: on' : '⏱ Timer: off'; status();
    };
    const WLV = window.KLevel ? KLevel.get('Word Search') : 1;
    const load = () => { G = wsBuild(WLV === 0 ? WST[WSTHEME].slice().sort(() => Math.random() - .5).slice(0, 5) : WST[WSTHEME], [9, 10, 12][WLV], Math.random, WSHARD); found = []; start = cur = null; secs = 0; finished = false; hint = -1; sel.value = WSTHEME; draw(); };
    const tryWord = cells => {
      const txt = cells.map(i => G.grid[i]).join(''), rev = [...txt].reverse().join('');
      const p = G.placed.find(x => !found.some(f => f.w === x.w) && (x.w === txt || x.w === rev));
      if (p && cells.length > 1) { found.push({ w: p.w, cells }); beep([600, 800]);
        if (found.length === G.placed.length) { finished = true; beep([523, 659, 784, 1047]); win('You found every word!'); } return true; }
      return false;
    };
    const cellAt = e => { const r = g.getBoundingClientRect(), N = G.N, x = Math.floor((e.clientX - r.left) / r.width * N), y = Math.floor((e.clientY - r.top) / r.height * N); return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x; };
    let tapStart = null;
    g.onpointerdown = e => {
      if (finished) return; e.preventDefault(); const c = cellAt(e); if (c < 0) return; try { g.setPointerCapture(e.pointerId); } catch (_) { }
      if (tapStart !== null) { const cells = wsLine(G.N, tapStart, c); if (!tryWord(cells)) beep([180]); tapStart = null; start = cur = null; dragging = false; return draw(); }
      start = cur = c; dragging = true; draw();
    };
    g.onpointermove = e => { if (!dragging) return; const c = cellAt(e); if (c >= 0 && c !== cur) { cur = c; draw(); } };
    const up = e => {
      if (!dragging) return; dragging = false; const c = cellAt(e);
      if (c === start || c < 0 && cur === start) { tapStart = start; cur = start; return draw(); }
      const cells = wsLine(G.N, start, cur); if (!tryWord(cells)) beep([180]); start = cur = null; draw();
    };
    g.onpointerup = up; g.onpointercancel = () => { dragging = false; start = cur = null; draw(); };
    if (window.KLevel) KLevel.wire(app, 'Word Search', wordSearch);
    sel.onchange = () => { WSTHEME = sel.value; tapStart = null; load(); };
    q('#n2-wsn').onclick = () => { tapStart = null; load(); };
    q('#n2-wsb').onclick = () => { WSHARD = !WSHARD; tapStart = null; load(); };
    q('#n2-wsm').onclick = () => { WSTIMER = !WSTIMER; draw(); };
    q('#n2-wsh').onclick = () => { if (finished) return; const p = G.placed.find(x => !found.some(f => f.w === x.w)); if (!p) return; hint = p.cells[0]; draw(); later(() => { hint = -1; if (hasRoot('n2-ws')) draw(); }, 1700); };
    every(() => { if (!hasRoot('n2-ws')) return; if (!finished) { secs++; if (WSTIMER) status(); } }, 1000);
    if (window.KAuto) KAuto.make({ host: '#n2-ws', step: () => { if (finished) return 'stop'; const p = G.placed.find(x => !found.some(f => f.w === x.w)); if (!p) return 'stop'; tryWord(p.cells); draw(); return true; } });
    load();
    N2.ws = { get G() { return G; }, get found() { return found; }, tryWord };
  }

  // ===== 8. Picture Words: four pictures, one word
  const PW = ['SUN|☀️ 🌻 😎 🏖️', 'MOON|🌙 🌕 🌃 🐺', 'STAR|⭐ 🌟 🌠 🤩', 'SNOW|❄️ ⛄ ⛷️ 🧣', 'RAIN|🌧️ ☔ 💧 🌂', 'FISH|🐟 🎣 🐠 🍣', 'BIRD|🐦 🦅 🦉 🐤', 'CAKE|🎂 🍰 🧁 🕯️',
    'TREE|🌳 🌲 🍎 🍂', 'BOOK|📖 📚 🔖 🤓', 'BEAR|🐻 🍯 🧸 🌲', 'BEE|🐝 🍯 🌼 🌻', 'DOG|🐶 🦴 🐕 🐾', 'CAT|🐱 🐈 🧶 🐟', 'HORSE|🐴 🐎 🏇 🥕', 'COW|🐮 🐄 🌾 🥛',
    'SHEEP|🐑 🐏 🧶 🌾', 'LION|🦁 👑 🌍 🐾', 'FROG|🐸 🦟 💧 🍃', 'APPLE|🍎 🍏 🥧 🌳', 'BANANA|🍌 🐒 🍦 🥞', 'PIZZA|🍕 🧀 🍅 🍄', 'BREAD|🍞 🥖 🥪 🥐', 'MILK|🥛 🍼 🥣 🍪',
    'EGG|🥚 🐔 🍳 🐣', 'CAR|🚗 🚦 ⛽ 🛣️', 'BUS|🚌 🚏 🎒 🏫', 'TRAIN|🚂 🚉 🛤️ 🎫', 'BOAT|⛵ 🚤 ⚓ 🌊', 'PLANE|✈️ 🛫 ☁️ 🧳', 'SPACE|🌌 🚀 👽 🛸', 'HOUSE|🏠 🔑 🛋️ 🚪',
    'SCHOOL|🏫 🎒 ✏️ 📚', 'MUSIC|🎵 🎸 🥁 🎹', 'PAINT|🎨 🖌️ 🖼️ 🌈', 'PARTY|🎉 🎈 🎁 🥳', 'BEACH|🏖️ 🌊 🦀 ⛱️', 'CLOCK|⏰ 🕒 🕰️ ⏱️', 'HEART|❤️ 💓 💕 💘', 'SMILE|😀 😊 😁 🙂',
    'SLEEP|😴 🛏️ 💤 🛌', 'SPIDER|🕷️ 🕸️ 🦟 🌿', 'FLOWER|🌸 🌹 🌷 🌼', 'FARM|🚜 🐄 🌾 🐓', 'PIRATE|🦜 🗺️ ⚓ 🧭', 'DRAGON|🐉 🐲 🔥 🏰', 'CASTLE|🏰 👑 🤴 🛡️', 'CAMP|⛺ 🔥 🌲 🎒',
    'BALL|⚽ 🏀 🏐 🎾', 'SHOE|👟 👞 👠 🥾', 'ROBOT|🤖 ⚙️ 🔋 🦾', 'PLANT|🌱 🌿 🌵 💧', 'SHARK|🦈 🌊 🦷 🏊', 'WHALE|🐳 🐋 🌊 💦', 'ICE|🧊 ⛸️ 🍦 🥶', 'FIRE|🔥 🚒 🧯 🚨',
    'MAGIC|🎩 🐇 ✨ 🔮', 'MONKEY|🐒 🐵 🍌 🌴'].map(s => { const [w, e] = s.split('|'); return { w, e: e.split(' ') }; });
  function pwPool(ans, r) { // the answer letters plus some extra letters, shuffled
    const n = Math.max(10, ans.length + 5), t = [...ans]; while (t.length < n) t.push(String.fromCharCode(65 + Math.floor(r() * 26))); return shuf(t, r);
  }
  Object.assign(N2, { PW, pwPool });
  function pictureWords() {
    clearTimers(); css();
    addCss('n2-pw-style', '.n2-pp{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px auto;max-width:240px}.n2-pp div{background:#fff;border-radius:16px;font-size:clamp(40px,14vw,64px);line-height:1.3;padding:4px 0;box-shadow:0 3px 0 #0002}'
      + '.n2-sl{display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin:10px 0}.n2-sl button{width:46px;height:52px;border:0;border-bottom:4px solid #495057;border-radius:8px 8px 4px 4px;background:#fff;font:inherit;font-weight:800;font-size:26px;color:#222;padding:0;cursor:pointer;touch-action:manipulation}'
      + '.n2-sl button.l{background:#b2f2bb;border-color:#2f9e44}.n2-sl.ok button{background:#b2f2bb;border-color:#2f9e44}'
      + '.n2-tl{display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin:6px auto;max-width:360px}.n2-tl button{width:46px;height:50px;border:0;border-radius:10px;background:#ffd43b;font:inherit;font-weight:800;font-size:24px;box-shadow:0 3px 0 #0003;color:#222;padding:0;cursor:pointer;touch-action:manipulation}.n2-tl button[disabled]{visibility:hidden}');
    let order, qi, solved, ans, tiles, slots, locked, finished, busy, hints, goal = 5;
    app.innerHTML = '<div class="n2-box" id="n2-pw"><h1>Picture Words 🖼️</h1><div class="n2-ins">All four pictures are linked to one word. Can you guess it? Tap the letters or type them. Solve 5 puzzles to win. Stuck? Use 💡 Hint or ⏭ Skip.</div>'
      + '<div class="n2-st" id="n2-pws"></div><div class="n2-pp" id="n2-pwp"></div><div class="n2-sl" id="n2-pwa"></div><div class="n2-tl" id="n2-pwt"></div>'
      + '<div class="n2-row"><button class="n2-b" id="n2-pwb" type="button">⌫ Back</button><button class="n2-b" id="n2-pwh" type="button">💡 Hint</button><button class="n2-b" id="n2-pwk" type="button">⏭ Skip</button><button class="n2-b" id="n2-pwn" type="button">🔄 New game</button></div></div>';
    const draw = (msg) => {
      const pz = PW[order[qi % order.length]];
      q('#n2-pwp').innerHTML = pz.e.map(e => `<div>${e}</div>`).join('');
      q('#n2-pwa').innerHTML = slots.map((t, i) => `<button type="button" data-s="${i}" class="${locked[i] ? 'l' : ''}" aria-label="letter ${i + 1}">${t >= 0 ? tiles[t] : ''}</button>`).join('');
      q('#n2-pwt').innerHTML = tiles.map((l, i) => `<button type="button" data-t="${i}" ${slots.includes(i) ? 'disabled' : ''}>${l}</button>`).join('');
      q('#n2-pws').textContent = msg || (finished ? `🎉 You solved ${solved} puzzles!` : `Solved ${solved} of ${goal}  ·  ${ans.length} letters`);
    };
    const loadP = () => { ans = PW[order[qi % order.length]].w; tiles = pwPool(ans, Math.random); slots = Array(ans.length).fill(-1); locked = Array(ans.length).fill(false); busy = false; draw(); };
    const newGame = () => { clearTimers(); order = shuffle(PW.map((_, i) => i)); qi = 0; solved = 0; finished = false; hints = 0; loadP(); };
    const judge = () => {
      const guess = slots.map(t => tiles[t]).join('');
      if (guess === ans) { busy = true; solved++; beep([523, 659, 784]); q('#n2-pwa').classList.add('ok');
        if (solved >= goal) { finished = true; draw(`🎉 ${ans}! You solved ${solved} puzzles!`); win('Picture word champion!'); }
        else { draw(`✅ ${ans}!`); q('#n2-pwa').classList.add('ok'); later(() => { if (!hasRoot('n2-pw')) return; qi++; loadP(); }, 1100); } }
      else { busy = true; beep([180]); q('#n2-pwa').classList.add('n2-sh'); later(() => { if (!hasRoot('n2-pw')) return; slots = slots.map((t, i) => locked[i] ? t : -1); busy = false; draw(); }, 600); }
    };
    const place = ti => { if (busy || finished) return; const s = slots.findIndex((t, i) => t < 0 && !locked[i]); if (s < 0) return; slots[s] = ti; draw(); if (slots.every(t => t >= 0)) judge(); };
    const letter = L => { const t = tiles.findIndex((l, i) => l === L && !slots.includes(i)); if (t >= 0) place(t); };
    const back = () => { if (busy || finished) return; for (let i = slots.length - 1; i >= 0; i--) if (slots[i] >= 0 && !locked[i]) { slots[i] = -1; break; } draw(); };
    const hint = () => {
      if (busy || finished) return; const i = [...ans].findIndex((_, k) => !locked[k]); if (i < 0) return; slots[i] = -1;
      let t = tiles.findIndex((l, k) => l === ans[i] && !slots.includes(k));
      if (t < 0) { t = tiles.findIndex(l => l === ans[i]); const j = slots.indexOf(t); if (j >= 0) slots[j] = -1; }
      slots[i] = t; locked[i] = true; hints++; draw(); if (slots.every(x => x >= 0)) judge();
    };
    q('#n2-pwt').onclick = e => { const b = e.target.closest('[data-t]'); if (b) place(+b.dataset.t); };
    q('#n2-pwa').onclick = e => { const b = e.target.closest('[data-s]'); if (!b || busy || finished) return; const i = +b.dataset.s; if (!locked[i] && slots[i] >= 0) { slots[i] = -1; draw(); } };
    q('#n2-pwb').onclick = back; q('#n2-pwh').onclick = hint; q('#n2-pwn').onclick = newGame;
    q('#n2-pwk').onclick = () => { if (busy || finished) return; qi++; loadP(); };
    keys('n2-pw', e => { if (/^[a-zA-Z]$/.test(e.key)) letter(e.key.toUpperCase()); else if (e.key === 'Backspace') { e.preventDefault(); back(); } else if (e.key === '?' ) hint(); });
    newGame();
    N2.pw = { get ans() { return ans; }, letter, hint, get solved() { return solved; } };
  }

  reg(3, ['🌈', 'Link Colours', 'Join the dots, fill the grid', '#e03131', linkColours]);
  reg(3, ['🚰', 'Pipe Fix', 'Turn pipes so water flows', '#1c7ed6', pipeFix]);
  reg(2, ['🧩', 'Shape Fit', 'Fit the pieces in the shape', '#7048e8', shapeFit]);
  reg(3, ['✂️', 'Cut the Cord', 'Cut ropes, feed the monster', '#2f9e44', cutCord]);
  reg(3, ['🔮', 'Marble Chain', 'Match marbles before the hole', '#ae3ec9', marbleChain]);
  reg(3, ['📝', 'Mini Crossword', 'Small crosswords with clues', '#0c8599', miniCrossword]);
  reg(2, ['🔎', 'Word Search', 'Find the hidden words', '#e8590c', wordSearch]);
  reg(2, ['🖼️', 'Picture Words', 'Four pictures, one word', '#c2255c', pictureWords]);
})();
