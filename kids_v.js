(function () {
  const reg = (b, e) => { (window.KG = window.KG || {})[b] = ((window.KG || {})[b] || []).concat([e]); };
  let tok = 0;
  if (!document.getElementById('kv-css')) {
    const st = document.createElement('style'); st.id = 'kv-css';
    st.textContent = `
.kv-w{--W:min(92vw,420px);text-align:center}
.kv-top{display:flex;justify-content:center;gap:10px;align-items:center;flex-wrap:wrap;font-size:clamp(16px,4vw,22px);font-weight:700;margin:6px 0}
.kv-bar{width:var(--W);height:14px;background:#fff;border-radius:9px;margin:4px auto 8px;overflow:hidden;box-shadow:inset 0 2px 0 #0002}
.kv-bar i{display:block;height:100%;background:#1dd1a1;transition:width .3s}
.kv-g{display:grid;width:var(--W);margin:0 auto;gap:4px;padding:6px;background:#fff8;border-radius:20px;touch-action:none;box-sizing:border-box}
.kv-c{aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:14px;background:#fff;font-size:calc(var(--W)/var(--n)*.55);line-height:1;box-shadow:0 3px 0 #0002;cursor:pointer;transition:transform .15s}
.kv-c.s{outline:5px solid #ff9f43;transform:scale(1.1)}
.kv-c.k{box-shadow:0 0 0 4px #5f7dff}
.kv-c.p{animation:kv-pop .26s forwards}
.kv-c.d{animation:kv-drop .3s ease-out}
.kv-c.x{animation:shake .3s}
@keyframes kv-pop{to{transform:scale(0);opacity:0}}
@keyframes kv-drop{from{transform:translateY(-70%);opacity:.3}}
.kv-b{font:inherit;font-size:clamp(16px,4vw,20px);border:0;border-radius:20px;padding:8px 16px;background:#ffb84d;box-shadow:0 4px 0 #0003;cursor:pointer;margin:4px}
.kv-b:active{transform:translateY(3px)}
.kv-s{--w:calc((min(100vw - 30px,560px) - 24px)/7);width:calc(var(--w)*7 + 24px);margin:0 auto;text-align:left}
.kv-r{display:grid;grid-template-columns:repeat(7,var(--w));gap:4px;margin-bottom:8px}
.kv-p{position:relative;min-height:calc(var(--w)*1.4);border-radius:6px;background:#ffffff55;box-shadow:inset 0 0 0 2px #fff9}
.kv-p.cur{box-shadow:0 0 0 3px #5f7dff}
.kv-k{position:absolute;left:0;width:var(--w);height:calc(var(--w)*1.4);border-radius:6px;background:#fff;box-shadow:0 1px 0 #0004,0 0 0 1px #0003;font-size:calc(var(--w)*.34);font-weight:800;padding:2px 0 0 3px;line-height:1.05;cursor:pointer;overflow:hidden}
.kv-k.dn{background:repeating-linear-gradient(45deg,#5f7dff 0 5px,#3b5bdb 5px 10px);color:transparent}
.kv-k.rd{color:#d6336c}.kv-k.bk{color:#222}
.kv-k.sel{outline:3px solid #ff9f43;background:#fff3bf}
.kv-k.cur{outline:3px solid #5f7dff}
.kv-k i{position:absolute;right:3px;bottom:0;font-style:normal;font-size:calc(var(--w)*.6);opacity:.85}
.kv-jb{display:grid;width:var(--W);aspect-ratio:4/3;margin:8px auto;gap:3px;touch-action:none;background:#fff8;padding:3px;border-radius:12px;box-sizing:border-box}
.kv-jb.ok{gap:0}
.kv-z{border-radius:6px;background-repeat:no-repeat;cursor:grab;box-shadow:0 0 0 2px #0003;position:relative}
.kv-z.ok{box-shadow:0 0 0 3px #1dd1a1}
.kv-z.s{outline:5px solid #ff9f43;z-index:2}
.kv-z.k{outline:4px solid #5f7dff;z-index:1}
`;
    document.head.appendChild(st);
  }
  // one keydown listener per game start; removes itself when game is gone
  function keys(id, fn) {
    const my = tok;
    const f = e => {
      if (my !== tok || !document.getElementById(id)) { window.removeEventListener('keydown', f); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      fn(e);
    };
    window.addEventListener('keydown', f);
  }
  const DIRS = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };

  /* ================= MATCH 3 ================= */
  const GEMS = ['🍒', '🍊', '🍋', '🍏', '🍇', '🍬'];
  const M3 = { 1: [5, 4, 150], 2: [6, 4, 250], 3: [7, 5, 400], 4: [7, 5, 600], 5: [8, 6, 900] };
  function findM(g) {
    const N = g.length, hit = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N;) {
      let e = c; while (e + 1 < N && g[r][e + 1] === g[r][c] && g[r][c] >= 0) e++;
      if (e - c >= 2) for (let x = c; x <= e; x++) hit.push(r * N + x);
      c = e + 1;
    }
    for (let c = 0; c < N; c++) for (let r = 0; r < N;) {
      let e = r; while (e + 1 < N && g[e + 1][c] === g[r][c] && g[r][c] >= 0) e++;
      if (e - r >= 2) for (let x = r; x <= e; x++) hit.push(x * N + c);
      r = e + 1;
    }
    return [...new Set(hit)].map(i => [Math.floor(i / N), i % N]);
  }
  function hasMove(g) {
    const N = g.length;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) {
      const r2 = r + dr, c2 = c + dc; if (r2 >= N || c2 >= N) continue;
      [g[r][c], g[r2][c2]] = [g[r2][c2], g[r][c]];
      const ok = findM(g).length > 0;
      [g[r][c], g[r2][c2]] = [g[r2][c2], g[r][c]];
      if (ok) return true;
    }
    return false;
  }
  function newBoard(N, K) {
    for (;;) {
      const g = [];
      for (let r = 0; r < N; r++) {
        g.push([]);
        for (let c = 0; c < N; c++) {
          let k; do { k = rnd(K); } while ((c >= 2 && g[r][c - 1] === k && g[r][c - 2] === k) || (r >= 2 && g[r - 1][c] === k && g[r - 2][c] === k));
          g[r].push(k);
        }
      }
      if (hasMove(g)) return g;
    }
  }
  function match3(b) {
    clearTimers(); const my = ++tok;
    const [N, K, T] = M3[b];
    let g = newBoard(N, K), score = 0, moves = 0, sel = null, busy = false, done = false, cur = [0, 0], fresh = new Set(), pop = new Set(), bad = null;
    app.innerHTML = `<div class="kv-w" id="kv-m3"><div class="q" style="font-size:clamp(18px,4.5vw,26px)">Swap two touching gems to make 3 in a row!</div><div class="kv-top"><span id="kv-sc"></span><span id="kv-mv"></span></div><div class="kv-bar"><i id="kv-pb"></i></div><div class="kv-g" id="kv-gr" style="grid-template-columns:repeat(${N},1fr);--n:${N}"></div><div class="txt" style="font-size:15px;margin-top:6px">Tap + tap, or swipe a gem. Keys: arrows + Enter.</div></div>`;
    const gr = $('#kv-gr'), later = (f, ms) => { timers.push(setTimeout(() => { if (my === tok && $('#kv-m3')) f(); }, ms)); };
    function render() {
      let h = '';
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const i = r * N + c;
        h += `<div class="kv-c${sel && sel[0] === r && sel[1] === c ? ' s' : ''}${cur[0] === r && cur[1] === c ? ' k' : ''}${pop.has(i) ? ' p' : ''}${fresh.has(i) ? ' d' : ''}${bad && bad.has(i) ? ' x' : ''}" data-r="${r}" data-c="${c}">${g[r][c] >= 0 ? GEMS[g[r][c]] : ''}</div>`;
      }
      gr.innerHTML = h; fresh = new Set(); bad = null;
      $('#kv-sc').textContent = `⭐ ${score} / ${T}`; $('#kv-mv').textContent = `Moves ${moves}`;
      $('#kv-pb').style.width = Math.min(100, score / T * 100) + '%';
    }
    function settle(chain) {
      const m = findM(g);
      if (!m.length) {
        busy = false;
        if (!hasMove(g)) { g = newBoard(N, K); fresh = new Set(g.flat().map((_, i) => i)); }
        render();
        if (score >= T && !done) { done = true; win('You scored ' + score + '!'); later(() => match3(b), 2500); }
        return;
      }
      score += m.length * 10 * chain; beep([400 + chain * 120]);
      pop = new Set(m.map(([r, c]) => r * N + c)); render(); pop = new Set();
      later(() => {
        for (const [r, c] of m) g[r][c] = -1;
        for (let c = 0; c < N; c++) {
          const col = []; for (let r = N - 1; r >= 0; r--) if (g[r][c] >= 0) col.push(g[r][c]);
          for (let r = N - 1, i = 0; r >= 0; r--, i++) { if (i < col.length) g[r][c] = col[i]; else { g[r][c] = rnd(K); fresh.add(r * N + c); } }
        }
        render(); later(() => settle(chain + 1), 340);
      }, 280);
    }
    function swap(a, c2) {
      busy = true; sel = null; moves++;
      const sw = () => { [g[a[0]][a[1]], g[c2[0]][c2[1]]] = [g[c2[0]][c2[1]], g[a[0]][a[1]]]; };
      sw(); render();
      if (findM(g).length) later(() => settle(1), 200);
      else later(() => { sw(); bad = new Set([a[0] * N + a[1], c2[0] * N + c2[1]]); moves--; render(); busy = false; }, 280);
    }
    const adj = (a, c) => Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) === 1;
    function tap(r, c) {
      if (busy || done) return; cur = [r, c];
      if (!sel) sel = [r, c];
      else if (sel[0] === r && sel[1] === c) sel = null;
      else if (adj(sel, [r, c])) return swap(sel, [r, c]);
      else sel = [r, c];
      render();
    }
    let st = null;
    gr.addEventListener('pointerdown', e => { const t = e.target.closest('.kv-c'); st = t ? { r: +t.dataset.r, c: +t.dataset.c, x: e.clientX, y: e.clientY, w: t.offsetWidth } : null; });
    gr.addEventListener('pointerup', e => {
      if (!st) return; const s = st; st = null;
      const dx = e.clientX - s.x, dy = e.clientY - s.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > s.w * .3) {
        if (busy || done) return;
        const t = Math.abs(dx) > Math.abs(dy) ? [s.r, s.c + Math.sign(dx)] : [s.r + Math.sign(dy), s.c];
        if (t[0] >= 0 && t[0] < N && t[1] >= 0 && t[1] < N) { cur = [s.r, s.c]; swap([s.r, s.c], t); }
      } else tap(s.r, s.c);
    });
    gr.addEventListener('pointercancel', () => { st = null; });
    keys('kv-m3', e => {
      const d = DIRS[e.key];
      if (d) {
        e.preventDefault(); if (busy || done) return;
        const t = [cur[0] + d[0], cur[1] + d[1]]; if (t[0] < 0 || t[0] >= N || t[1] < 0 || t[1] >= N) return;
        if (sel) { const a = sel; cur = t; return swap(a, t); }
        cur = t; render();
      } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(cur[0], cur[1]); }
    });
    render();
  }

  /* ================= SOLITAIRE ================= */
  const SU = ['♠', '♥', '♦', '♣'], RK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const red = c => c.s === 1 || c.s === 2;
  function deal() {
    const d = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push({ s, r, up: false });
    const sh = shuffle(d), t = []; let k = 0;
    for (let i = 0; i < 7; i++) { t.push(sh.slice(k, k + i + 1)); k += i + 1; t[i][i].up = true; }
    return { t, stock: sh.slice(k), waste: [], f: [[], [], [], []] };
  }
  const canTab = (c, pile) => pile.length === 0 ? c.r === 13 : (pile[pile.length - 1].up && red(pile[pile.length - 1]) !== red(c) && pile[pile.length - 1].r === c.r + 1);
  const canFnd = (c, pile) => pile.length === 0 ? c.r === 1 : (pile[pile.length - 1].s === c.s && pile[pile.length - 1].r + 1 === c.r);
  function solitaire() {
    clearTimers(); const my = ++tok;
    let S = deal(), sel = null, undo = [], cur = { pi: 6, ix: -2 }, done = false;
    const PL = ['s', 'w', 'f0', 'f1', 'f2', 'f3', 't0', 't1', 't2', 't3', 't4', 't5', 't6'];
    app.innerHTML = `<div class="kv-w" id="kv-sol"><div class="q" style="font-size:clamp(16px,4vw,22px)">Tap a card, then where it goes. Tap it again to send it up. Build A to K on the top piles!</div><div id="kv-sb"></div><div><button class="kv-b" id="kv-und">↩️ Undo</button><button class="kv-b" id="kv-new">🔄 New deal</button></div><div class="txt" style="font-size:14px">Keys: arrows + Enter, D draw, U undo, N new</div></div>`;
    const bd = $('#kv-sb');
    const later = (f, ms) => timers.push(setTimeout(() => { if (my === tok && $('#kv-sol')) f(); }, ms));
    const arr = pl => pl === 'w' ? S.waste : pl[0] === 'f' ? S.f[+pl[1]] : S.t[+pl[1]];
    const cards = s => { const a = arr(s.pl); return s.pl[0] === 't' ? a.slice(s.ix) : a.slice(-1); };
    function snap() { undo.push(JSON.stringify(S)); if (undo.length > 300) undo.shift(); }
    function check() {
      if (!done && S.f.every(p => p.length === 13)) { done = true; win('You solved Solitaire!'); later(solitaire, 3500); }
    }
    function put(s, dpl, dix) {
      const cs = cards(s); if (!cs.length || s.pl === dpl) return false; const c = cs[0];
      if (dpl[0] === 'f') { if (cs.length !== 1 || !canFnd(c, arr(dpl))) return false; }
      else if (dpl[0] === 't') { const p = arr(dpl); if (!canTab(c, p) || (dix >= 0 && dix !== p.length - 1)) return false; }
      else return false;
      snap();
      const src = arr(s.pl); src.splice(src.length - cs.length, cs.length);
      arr(dpl).push(...cs);
      if (s.pl[0] === 't' && src.length) src[src.length - 1].up = true;
      beep([520]); return true;
    }
    function autoF(s) { if (s.pl[0] === 'f' || cards(s).length !== 1) return false; for (let i = 0; i < 4; i++) if (put(s, 'f' + i, -1)) return true; return false; }
    function tap(pl, ix) {
      if (done) return;
      if (pl === 's') {
        snap();
        if (S.stock.length) { const c = S.stock.pop(); c.up = true; S.waste.push(c); }
        else if (S.waste.length) { S.stock = S.waste.reverse(); S.stock.forEach(c => c.up = false); S.waste = []; }
        else undo.pop();
        sel = null; return draw();
      }
      if (sel) {
        if (sel.pl === pl && sel.ix === ix) { autoF(sel); sel = null; draw(); return check(); }
        if (pl !== 'w' && put(sel, pl, ix)) { sel = null; draw(); return check(); }
      }
      sel = ix >= 0 ? { pl, ix } : null; draw();
    }
    function curIx(pl) { const a = arr(pl); if (pl[0] === 't') return cur.ix >= 0 && cur.ix < a.length ? cur.ix : (a.length ? a.length - 1 : -1); return a.length - 1; }
    function draw() {
      const cp = PL[cur.pi], ci = cp === 's' ? -1 : curIx(cp);
      const card = (c, pl, ix, top) => {
        const on = sel && sel.pl === pl && (pl[0] === 't' ? ix >= sel.ix : ix === sel.ix);
        return `<div class="kv-k ${c.up ? (red(c) ? 'rd' : 'bk') : 'dn'}${on ? ' sel' : ''}${cp === pl && ci === ix && c.up ? ' cur' : ''}" ${c.up ? `data-pl="${pl}" data-ix="${ix}"` : ''} style="top:${top}">${c.up ? RK[c.r - 1] + SU[c.s] + '<i>' + SU[c.s] + '</i>' : ''}</div>`;
      };
      const slot = (pl, inner, h) => `<div class="kv-p${cp === pl && ci < 0 ? ' cur' : ''}" data-pl="${pl}" ${h ? `style="height:calc(var(--w)*${h})"` : ''}>${inner}</div>`;
      let h = '<div class="kv-r">';
      h += `<div class="kv-p${cp === 's' ? ' cur' : ''}" data-pl="s">${S.stock.length ? `<div class="kv-k dn" style="top:0"></div>` : '<div style="font-size:calc(var(--w)*.5);text-align:center;padding-top:30%">🔁</div>'}</div>`;
      h += slot('w', S.waste.length ? card(S.waste[S.waste.length - 1], 'w', S.waste.length - 1, 0) : '');
      h += '<div></div>';
      for (let i = 0; i < 4; i++) { const a = S.f[i]; h += slot('f' + i, a.length ? card(a[a.length - 1], 'f' + i, a.length - 1, 0) : `<div style="text-align:center;opacity:.5;padding-top:25%;font-size:calc(var(--w)*.5)">${i === 0 ? 'A' : ''}</div>`); }
      h += '</div><div class="kv-r">';
      for (let i = 0; i < 7; i++) {
        let y = 0, inner = '';
        S.t[i].forEach((c, ix) => { inner += card(c, 't' + i, ix, `calc(var(--w)*${y})`); y += c.up ? .4 : .16; });
        h += slot('t' + i, inner, Math.max(1.4, y + 1.0));
      }
      bd.className = 'kv-s'; bd.innerHTML = h + '</div>';
    }
    bd.addEventListener('click', e => {
      const k = e.target.closest('[data-ix]');
      if (k) return tap(k.dataset.pl, +k.dataset.ix);
      const p = e.target.closest('[data-pl]'); if (p) tap(p.dataset.pl, -1);
    });
    const doUndo = () => { if (undo.length && !done) { S = JSON.parse(undo.pop()); sel = null; draw(); } };
    $('#kv-und').onclick = doUndo; $('#kv-new').onclick = solitaire;
    keys('kv-sol', e => {
      const d = DIRS[e.key], k = e.key.toLowerCase();
      if (d) {
        e.preventDefault(); const pl = PL[cur.pi];
        if (d[1]) { cur = { pi: (cur.pi + d[1] + PL.length) % PL.length, ix: -2 }; }
        else if (pl[0] === 't') { const a = arr(pl), c = curIx(pl); const first = a.findIndex(x => x.up); cur.ix = Math.max(first < 0 ? 0 : first, Math.min(a.length - 1, c + d[0])); }
        draw();
      } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const pl = PL[cur.pi]; tap(pl, pl === 's' ? -1 : curIx(pl)); }
      else if (k === 'd') tap('s', -1); else if (k === 'u') doUndo(); else if (k === 'n') solitaire();
    });
    draw();
    let stall = 0;   // draws in a row with no other move: a heuristic player, so it can get stuck like a person can
    const solDone = () => { sel = null; draw(); check(); stall = 0; return true; };
    const solStep = () => {
      if (done) return 'stop';
      const srcs = []; if (S.waste.length) srcs.push({ pl: 'w', ix: S.waste.length - 1 });
      S.t.forEach((a, i) => { if (a.length && a[a.length - 1].up) srcs.push({ pl: 't' + i, ix: a.length - 1 }); });
      for (const s of srcs) for (let f = 0; f < 4; f++) if (put(s, 'f' + f, -1)) return solDone();
      for (let i = 0; i < 7; i++) { const a = S.t[i], first = a.findIndex(c => c.up); if (first < 0) continue; const c = a[first];
        for (let j = 0; j < 7; j++) { if (j === i || !canTab(c, S.t[j])) continue; if (first === 0 && (c.r === 13 || !S.t[j].length)) continue; if (put({ pl: 't' + i, ix: first }, 't' + j, -1)) return solDone(); } }
      if (S.waste.length) for (let j = 0; j < 7; j++) if (put({ pl: 'w', ix: S.waste.length - 1 }, 't' + j, -1)) return solDone();
      if (S.stock.length || S.waste.length) { if (++stall > S.stock.length + S.waste.length + 1) return 'stop'; tap('s', -1); return true; }
      return 'stop';
    };
    if (window.KAuto) KAuto.make({ host: '#kv-sol', step: solStep });
  }

  /* ================= JIGSAW ================= */
  const JS = { 1: [[2, 2], [3, 2]], 2: [[3, 3]], 3: [[4, 4]] };
  function scene() {
    const cv = document.createElement('canvas'); cv.width = 480; cv.height = 360; const x = cv.getContext('2d');
    const sky = pick([['#4dabf7', '#e7f5ff'], ['#ff922b', '#fff3bf'], ['#845ef7', '#ffd8a8'], ['#22b8cf', '#d3f9d8']]);
    let gd = x.createLinearGradient(0, 0, 0, 220); gd.addColorStop(0, sky[0]); gd.addColorStop(1, sky[1]);
    x.fillStyle = gd; x.fillRect(0, 0, 480, 360);
    const sx = 60 + rnd(360), sy = 40 + rnd(70);
    gd = x.createRadialGradient(sx, sy, 5, sx, sy, 50); gd.addColorStop(0, '#fff9db'); gd.addColorStop(.4, '#ffd43b'); gd.addColorStop(1, 'rgba(255,212,59,0)');
    x.fillStyle = gd; x.beginPath(); x.arc(sx, sy, 50, 0, 7); x.fill();
    ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#b197fc'].forEach((c, i) => { x.strokeStyle = c; x.globalAlpha = .65; x.lineWidth = 7; x.beginPath(); x.arc(240, 250, 190 - i * 7, Math.PI, 0); x.stroke(); });
    x.globalAlpha = 1; x.fillStyle = '#fff';
    for (let i = 0; i < 4; i++) { const cx = 30 + i * 120 + rnd(50), cy = 30 + rnd(120); [[0, 0, 28], [26, 6, 22], [-26, 8, 20]].forEach(([a, b, r]) => { x.beginPath(); x.arc(cx + a, cy + b, r, 0, 7); x.fill(); }); }
    [['#8ce99a', 220, 30], ['#51cf66', 250, 38], ['#2f9e44', 290, 30]].forEach(([c, y, a], i) => { const ph = rnd(10) * .3; x.fillStyle = c; x.beginPath(); x.moveTo(0, 360); for (let px = 0; px <= 480; px += 10) x.lineTo(px, y + Math.sin(px / 60 + i * 2 + ph) * a * .6); x.lineTo(480, 360); x.fill(); });
    x.font = '46px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const sk = shuffle(['🐦', '🎈', '🦋', '🪁', '✈️', '🦅']), gnd = shuffle(['🌳', '🏠', '🌻', '🐑', '🐄', '🌷', '🚜', '🍄', '🦊', '🌲', '⛪', '🐇']);
    for (let i = 0; i < 4; i++) x.fillText(sk[i], 50 + i * 125 + rnd(40), 70 + rnd(80));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) x.fillText(gnd[r * 4 + c], 55 + c * 123 + rnd(30), 235 + r * 50 + rnd(12));
    return cv.toDataURL();
  }
  function jigsaw(b) {
    clearTimers(); const my = ++tok;
    const JLV = window.KLevel ? KLevel.get('Jigsaw') : 1, JSZ = JLV === 1 ? JS[b] : JLV === 0 ? [[[2, 2]], [[3, 2]], [[3, 3]]][b - 1] : [[[3, 3]], [[4, 4]], [[5, 5]]][b - 1];
    const [C, R] = pick(JSZ); let arr, sel = null, cur = 0, done = false, drag = null;
    const url = scene();
    const solved = () => arr.every((v, i) => v === i);
    do { arr = shuffle([...Array(C * R).keys()]); } while (arr.some((v, i) => v === i));
    app.innerHTML = `<div class="kv-w" id="kv-jig">${window.KLevel ? KLevel.html('Jigsaw', ['Easy: fewer pieces', 'Medium', 'Hard: more pieces']) : ''}<div class="q" style="font-size:clamp(16px,4vw,22px)">Put the pieces back to make the picture. Tap two pieces to swap, or drag one!</div><div class="kv-top"><img src="${url}" alt="" style="width:90px;border-radius:8px;box-shadow:0 3px 0 #0003"><span>This is the picture</span></div><div class="kv-jb" id="kv-jb" style="grid-template-columns:repeat(${C},1fr);grid-template-rows:repeat(${R},1fr)"></div><div class="txt" style="font-size:14px">Keys: arrows move, Enter picks and swaps.</div></div>`;
    if (window.KLevel) KLevel.wire(app, 'Jigsaw', () => jigsaw(b));
    const bd = $('#kv-jb'), later = (f, ms) => timers.push(setTimeout(() => { if (my === tok && $('#kv-jig')) f(); }, ms));
    function render() {
      bd.className = 'kv-jb' + (done ? ' ok' : '');
      bd.innerHTML = arr.map((v, p) => `<div class="kv-z${v === p ? ' ok' : ''}${sel === p ? ' s' : ''}${cur === p && !done ? ' k' : ''}" data-p="${p}" style="${done ? 'box-shadow:none;border-radius:0;' : ''}background-image:url(${url});background-size:${C * 100}% ${R * 100}%;background-position:${C > 1 ? (v % C) / (C - 1) * 100 : 0}% ${R > 1 ? Math.floor(v / C) / (R - 1) * 100 : 0}%"></div>`).join('');
    }
    function swapP(a, c) {
      [arr[a], arr[c]] = [arr[c], arr[a]]; sel = null; beep([480]);
      if (solved()) { done = true; render(); win('Beautiful picture!'); later(() => jigsaw(b), 3000); } else render();
    }
    function tap(p) {
      if (done) return; cur = p;
      if (sel === null) sel = p; else if (sel === p) sel = null; else return swapP(sel, p);
      render();
    }
    bd.addEventListener('pointerdown', e => {
      const z = e.target.closest('.kv-z'); if (!z || done) return;
      drag = { p: +z.dataset.p, x: e.clientX, y: e.clientY, el: z, mv: false };
      try { bd.setPointerCapture(e.pointerId); } catch (_) { }
    });
    bd.addEventListener('pointermove', e => {
      if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.mv && Math.hypot(dx, dy) < 8) return;
      drag.mv = true; drag.el.style.transform = `translate(${dx}px,${dy}px)`; drag.el.style.zIndex = 5; drag.el.style.pointerEvents = 'none';
    });
    bd.addEventListener('pointerup', e => {
      if (!drag) return; const d = drag; drag = null;
      if (!d.mv) return tap(d.p);
      const t = document.elementFromPoint(e.clientX, e.clientY), z = t && t.closest && t.closest('.kv-z');
      if (z && +z.dataset.p !== d.p) swapP(d.p, +z.dataset.p); else { sel = null; render(); }
    });
    bd.addEventListener('pointercancel', () => { drag = null; render(); });
    keys('kv-jig', e => {
      const d = DIRS[e.key];
      if (d) {
        e.preventDefault(); if (done) return;
        const r = Math.floor(cur / C) + d[0], c = cur % C + d[1];
        if (r >= 0 && r < R && c >= 0 && c < C) { cur = r * C + c; render(); }
      } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(cur); }
    });
    render();
  }

  for (const b of [1, 2, 3, 4, 5]) reg(b, ['💎', 'Match 3', 'Swap gems, make lines', '#e64980', () => match3(b)]);
  reg(5, ['🃏', 'Solitaire', 'Classic card patience', '#2b8a3e', solitaire]);
  for (const b of [1, 2, 3]) reg(b, ['🧩', 'Jigsaw', 'Rebuild the picture', '#1c7ed6', () => jigsaw(b)]);
})();
