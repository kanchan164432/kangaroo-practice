// Kids Fun Zone: bands 4 (13-14) and 5 (15-99), 2 games each. Prefix: kp-
(function () {
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  /*LOGIC*/
  // ---------- Block obby ----------
  const OB = { W: 0.7, H: 0.9, SPD: 6, G: 40, JV: 15, FALL: 20, FLOOR: 12 };
  // level: [start platform width, [[gap, rise(-up/+down), width, lavaBlock?], ...]]
  const OB_LV = [
    [6, [[2, 0, 5], [2, 0, 5], [2, -1, 5], [2, 0, 6]]],
    [6, [[3, 0, 5], [2, 1, 4], [3, 0, 4], [3, -1, 5], [2, -1, 4], [3, 0, 6]]],
    [7, [[2, 0, 8, 1], [3, 0, 4], [2, 0, 9, 1], [3, 1, 5], [2, 0, 8, 1], [3, 0, 6]]],
    [6, [[2, -2, 4], [2, -2, 4], [3, 1, 4], [3, 1, 4], [2, -1, 4], [3, 0, 5], [3, 2, 5]]],
    [6, [[3, 0, 3], [3, 0, 2], [3, -1, 2], [3, 0, 2], [3, 1, 3], [3, 0, 2], [3, -1, 2], [2, 0, 6]]],
    [7, [[3, 0, 3], [2, -2, 8, 1], [3, 2, 3], [3, -1, 2], [3, 0, 8, 1], [2, -2, 3], [3, 0, 2], [3, 1, 2], [3, 0, 7]]]
  ];
  function obBuild(L) {
    const P = [{ x: 0, y: 8, w: L[0] }], lava = [], coins = []; let x = L[0], y = 8;
    L[1].forEach(([gap, dy, w, lv], i) => {
      x += gap; y += dy; P.push({ x, y, w });
      if (lv) lava.push({ x: x + 4, y: y - 1 });
      coins.push({ x: x + w / 2 - 0.25, y: y - 1.4, got: false });
      x += w;
    });
    const last = P[P.length - 1];
    return { P, lava, coins, flag: { x: last.x + last.w - 2, y: last.y - 2 }, len: x };
  }
  function obCheck(L) { // design rules that make every hop doable
    const err = []; let y = 8;
    L[1].forEach(([gap, dy, w, lv], i) => {
      y += dy;
      if (gap > 3 || gap < 1) err.push('gap ' + i);
      if (dy < -2) err.push('rise ' + i);
      if (dy === -2 && gap > 2) err.push('rise+gap ' + i);
      if (y < 3 || y > 9) err.push('height ' + i);
      if (w < 2) err.push('width ' + i);
      if (lv && w < 8) err.push('lava platform ' + i);
    });
    return err;
  }
  const obOverlap = (x, y, w, h, r) => x < r.x + r.w && x + w > r.x && y < r.y + r.h && y + h > r.y;
  function obStart() { return { x: 0.5, y: 8 - OB.H, vx: 0, vy: 0, on: false, coy: 0, dead: false, won: false }; }
  function obStep(S, lv, inp, dt) {
    S.vx = ((inp.r ? 1 : 0) - (inp.l ? 1 : 0)) * OB.SPD;
    S.coy = S.on ? 0.1 : S.coy - dt;
    if (inp.j && S.coy > 0) { S.vy = -OB.JV; S.coy = 0; S.on = false; }
    S.vy = Math.min(S.vy + OB.G * dt, OB.FALL);
    const solids = lv.P.map(p => ({ x: p.x, y: p.y, w: p.w, h: OB.FLOOR + 3 - p.y }));
    S.x += S.vx * dt; if (S.x < 0) S.x = 0;
    for (const r of solids) if (obOverlap(S.x, S.y, OB.W, OB.H, r)) { if (S.vx > 0) S.x = r.x - OB.W; else if (S.vx < 0) S.x = r.x + r.w; }
    S.y += S.vy * dt; S.on = false;
    for (const r of solids) if (obOverlap(S.x, S.y, OB.W, OB.H, r)) {
      if (S.vy > 0) { S.y = r.y - OB.H; S.on = true; S.vy = 0; } else if (S.vy < 0) { S.y = r.y + r.h; S.vy = 0; }
    }
    for (const l of lv.lava) if (obOverlap(S.x, S.y, OB.W, OB.H, { x: l.x + 0.1, y: l.y + 0.15, w: 0.8, h: 0.85 })) S.dead = true;
    if (S.y > OB.FLOOR) S.dead = true;
    lv.coins.forEach(c => { if (!c.got && obOverlap(S.x, S.y, OB.W, OB.H, { x: c.x, y: c.y, w: 0.5, h: 0.5 })) c.got = true; });
    if (obOverlap(S.x, S.y, OB.W, OB.H, { x: lv.flag.x, y: lv.flag.y, w: 1, h: 2 })) S.won = true;
  }
  // ---------- Peg puzzle ----------
  const pegOk = (r, c) => r >= 0 && r < 7 && c >= 0 && c < 7 && ((r >= 2 && r <= 4) || (c >= 2 && c <= 4));
  const PD = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  function pegGen(n) { // build backwards from one peg, so it is always solvable
    for (;;) {
      const b = Array.from({ length: 7 }, () => Array(7).fill(0)); let r, c;
      do { r = rnd(7); c = rnd(7); } while (!pegOk(r, c));
      b[r][c] = 1; let cnt = 1;
      while (cnt < n) {
        const mv = [];
        for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (b[i][j]) PD.forEach(([a, d]) => {
          if (pegOk(i + a, j + d) && pegOk(i + 2 * a, j + 2 * d) && !b[i + a][j + d] && !b[i + 2 * a][j + 2 * d]) mv.push([i, j, a, d]);
        });
        if (!mv.length) break;
        const [i, j, a, d] = pick(mv); b[i][j] = 0; b[i + a][j + d] = 1; b[i + 2 * a][j + 2 * d] = 1; cnt++;
      }
      if (cnt === n) return b;
    }
  }
  function pegMoves(b) { // forward jumps: [fromR, fromC, toR, toC]
    const m = [];
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (b[i][j]) PD.forEach(([a, d]) => {
      if (pegOk(i + 2 * a, j + 2 * d) && b[i + a][j + d] && !b[i + 2 * a][j + 2 * d]) m.push([i, j, i + 2 * a, j + 2 * d]);
    });
    return m;
  }
  function pegJump(b, f) { b[f[0]][f[1]] = 0; b[(f[0] + f[2]) / 2][(f[1] + f[3]) / 2] = 0; b[f[2]][f[3]] = 1; }
  // ---------- Kakurasu 6x6 ----------
  const KN = 6;
  const KMASKS = (() => { const m = {}; for (let k = 0; k < 64; k++) { let s = 0; for (let j = 0; j < KN; j++) if (k >> j & 1) s += j + 1; (m[s] = m[s] || []).push(k); } return m; })();
  function kakCount(rows, cols, limit) { // number of grids matching the sums (stops at limit)
    let cnt = 0; const cs = Array(KN).fill(0);
    (function go(i) {
      if (cnt >= limit) return;
      if (i === KN) { if (cs.every((v, j) => v === cols[j])) cnt++; return; }
      for (const k of KMASKS[rows[i]] || []) {
        let ok = true; for (let j = 0; j < KN; j++) if (k >> j & 1) { cs[j] += i + 1; if (cs[j] > cols[j]) ok = false; }
        if (ok) go(i + 1);
        for (let j = 0; j < KN; j++) if (k >> j & 1) cs[j] -= i + 1;
      }
    })(0);
    return cnt;
  }
  function kakGen() {
    for (;;) {
      const g = Array.from({ length: KN }, () => Array.from({ length: KN }, () => (rnd(100) < 50 ? 1 : 0)));
      const rows = g.map(r => r.reduce((s, v, j) => s + v * (j + 1), 0));
      const cols = [...Array(KN).keys()].map(j => g.reduce((s, r, i) => s + r[j] * (i + 1), 0));
      if (rows.includes(0) || cols.includes(0)) continue;
      if (kakCount(rows, cols, 2) === 1) return { g, rows, cols };
    }
  }
  // ---------- Sokoban hard ----------
  const SK_LV = [ // all BFS-verified: optimal solution lengths 45, 46, 50, 56, 66, 70 moves
    ["########", "# @#   #", "#.$  $ #", "#.#..$ #", "## # $ #", "##     #", "########"],
    ["########", "#     @#", "##$   .#", "# $$  ##", "# # .# #", "#    . #", "########"],
    ["########", "#   .#@#", "# .$ $ #", "#. $#  #", "#    # #", "# $  . #", "########"],
    ["########", "# @# .##", "# $##$ #", "# $ $. #", "#    # #", "#  ..  #", "########"],
    ["########", "# .    #", "##  $$ #", "#  # $##", "#  # $@#", "#.  . .#", "########"],
    ["########", "#@#   .#", "#  . $ #", "##$ ## #", "#.$$.  #", "#     ##", "########"]
  ];
  function skParse(rows) {
    const W = rows[0].length, wall = [], goals = [], boxes = []; let p = 0;
    rows.forEach((r, y) => [...r].forEach((ch, x) => {
      const i = y * W + x; wall[i] = ch === '#';
      if (ch === '.' || ch === '*' || ch === '+') goals.push(i);
      if (ch === '$' || ch === '*') boxes.push(i);
      if (ch === '@' || ch === '+') p = i;
    }));
    return { W, H: rows.length, wall, goals, boxes, p };
  }
  function skMove(s, d) { // d is an index offset (1, -1, W, -W); returns true when something moved
    const n = s.p + d, bi = s.boxes.indexOf(n);
    if (s.wall[n]) return false;
    if (bi >= 0) { const nn = n + d; if (s.wall[nn] || s.boxes.includes(nn)) return false; s.boxes[bi] = nn; }
    s.p = n; return true;
  }
  /*END*/
  function css() {
    if (document.getElementById('kp-style')) return;
    const s = document.createElement('style'); s.id = 'kp-style';
    s.textContent = `
.kp-cv{display:block;width:100%;max-width:760px;margin:0 auto;border-radius:18px;background:#8fd3ff;image-rendering:pixelated;touch-action:none}
.kp-info{font-weight:800;font-size:clamp(14px,3.6vw,20px);margin:8px 0;text-align:center}
.kp-pad{display:flex;justify-content:center;gap:14px;margin-top:10px}
.kp-pad button,.kp-bar button{border:0;border-radius:18px;font:inherit;font-weight:800;font-size:clamp(22px,6vw,34px);padding:10px 22px;background:#4dabf7;color:#fff;box-shadow:0 5px 0 #0003;cursor:pointer;touch-action:manipulation}
.kp-bar{display:flex;justify-content:center;gap:10px;margin-top:10px;flex-wrap:wrap}
.kp-bar button{font-size:clamp(14px,4vw,20px);padding:8px 16px;background:#7950f2}
.kp-b{display:grid;gap:3px;margin:8px auto;width:min(94vw,440px);touch-action:manipulation}
.kp-c{aspect-ratio:1;border:0;border-radius:50%;font:inherit;font-size:clamp(14px,5vw,26px);display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;background:#d0bfa6;box-shadow:inset 0 3px 6px #0004}
.kp-c.p{background:radial-gradient(circle at 35% 30%,#ff8787,#c92a2a);box-shadow:0 3px 0 #0005}
.kp-c.s{outline:4px solid #fcc419;background:radial-gradient(circle at 35% 30%,#ffe066,#f08c00)}
.kp-c.t{outline:4px dashed #40c057}
.kp-c.x{outline:4px solid #4dabf7}
.kp-c.v{visibility:hidden}
.kp-k{display:grid;gap:4px;margin:8px auto;width:min(94vw,440px);grid-template-columns:repeat(8,1fr);font-weight:800;text-align:center;touch-action:manipulation}
.kp-k div,.kp-k button{aspect-ratio:1;display:flex;align-items:center;justify-content:center;border:0;border-radius:10px;font:inherit;font-size:clamp(13px,4.2vw,22px);padding:0}
.kp-k button{background:#e9ecef;cursor:pointer;box-shadow:inset 0 3px 5px #0003}
.kp-k button.on{background:#339af0;color:#fff;box-shadow:0 3px 0 #0005}
.kp-k button.x{outline:4px solid #fcc419}
.kp-k .w{background:#fff3bf;color:#7a5c00}.kp-k .sm{background:#ffe3e3;color:#c92a2a}.kp-k .sm.ok{background:#b2f2bb;color:#2b8a3e}
.kp-s{display:grid;gap:2px;margin:8px auto;width:min(94vw,480px);touch-action:manipulation}
.kp-s div{aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:clamp(16px,5.6vw,34px);border-radius:6px;background:#f1e4c8}
.kp-s .w{background:#6c757d;box-shadow:inset 0 -4px #0004}.kp-s .g{background:#d3f9d8}.kp-s .e{background:transparent}`;
    document.head.appendChild(s);
  }
  // keyboard helper: one listener, removes itself once the game root is off screen
  function keys(rootId, fn, up) {
    const h = e => {
      if (!document.getElementById(rootId)) { removeEventListener('keydown', h); removeEventListener('keyup', u); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return; fn(e);
    };
    const u = e => { if (!document.getElementById(rootId)) { removeEventListener('keydown', h); removeEventListener('keyup', u); return; } if (up) up(e); };
    addEventListener('keydown', h); addEventListener('keyup', u);
  }
  // ---------- game: Block obby ----------
  let obLvl = 0;
  function obby() {
    clearTimers(); css();
    const T = 32, VW = 20, VH = 12;
    app.innerHTML = `<h1>Block obby 🧱</h1><div class="card" id="kp-ob"><div class="kp-info" id="kp-oi"></div><canvas class="kp-cv" id="kp-oc" width="${VW * T}" height="${VH * T}"></canvas>
    <div class="kp-pad"><button id="kp-l">◀</button><button id="kp-j">⬆ Jump</button><button id="kp-r">▶</button></div>
    <div class="q" style="font-size:clamp(13px,3.4vw,18px)">◀ ▶ (or A D) run, ⬆ / Space jump. Avoid lava and gaps, grab ⭐ coins, reach the 🚩!</div></div>`;
    const cv = $('#kp-oc'), cx = cv.getContext('2d'), inp = { l: 0, r: 0, j: 0 }, info = $('#kp-oi');
    let lv, S, coinsTotal = 0, deaths = 0, finished = false, msg = '', raf;
    const load = () => { lv = obBuild(OB_LV[obLvl]); S = obStart(); msg = ''; };
    load();
    const map = e => ({ ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'j', w: 'j', W: 'j', ' ': 'j' }[e.key]);
    keys('kp-oc', e => { const k = map(e); if (k) { inp[k] = 1; e.preventDefault(); } }, e => { const k = map(e); if (k) inp[k] = 0; });
    [['l', 'l'], ['r', 'r'], ['j', 'j']].forEach(([id, k]) => { const b = $('#kp-' + id); b.onpointerdown = ev => { inp[k] = 1; ev.preventDefault(); }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => inp[k] = 0; });
    const rect = (x, y, w, h, c, camX) => { cx.fillStyle = c; cx.fillRect(Math.round(x * T - camX), Math.round(y * T), Math.round(w * T), Math.round(h * T)); };
    function draw() {
      const camX = Math.max(0, Math.min(S.x * T - 240, lv.len * T - VW * T + 160)), pal = COLORS[obLvl % 8];
      cx.clearRect(0, 0, VW * T, VH * T);
      const sky = cx.createLinearGradient(0, 0, 0, VH * T); sky.addColorStop(0, '#74c0fc'); sky.addColorStop(1, '#d0ebff'); cx.fillStyle = sky; cx.fillRect(0, 0, VW * T, VH * T);
      rect(camX / T, 11, VW + 2, 1, '#ff6b00', camX); rect(camX / T, 11.7, VW + 2, .3, '#ffd43b', camX);
      lv.P.forEach(p => { for (let i = 0; i < p.w; i++) { rect(p.x + i, p.y, 1, 1, pal, camX); rect(p.x + i, p.y, 1, .25, '#51cf66', camX); rect(p.x + i, p.y + 1, 1, 11 - p.y, '#00000022', camX); rect(p.x + i, p.y, .04, 1, '#0003', camX); } });
      lv.lava.forEach(l => { rect(l.x, l.y, 1, 1, '#e8590c', camX); rect(l.x, l.y, 1, .3, '#ffd43b', camX); });
      lv.coins.forEach(c => { if (!c.got) { cx.fillStyle = '#fab005'; cx.beginPath(); cx.arc((c.x + .25) * T - camX, (c.y + .25) * T, 10, 0, 7); cx.fill(); cx.fillStyle = '#fff3bf'; cx.fillRect((c.x + .2) * T - camX, c.y * T + 4, 4, 8); } });
      rect(lv.flag.x + .1, lv.flag.y, .1, 2, '#495057', camX); rect(lv.flag.x + .2, lv.flag.y, 1, .7, '#e03131', camX);
      rect(S.x, S.y, OB.W, OB.H, '#1971c2', camX); rect(S.x + .1, S.y + .15, .5, .3, '#fff', camX); rect(S.x + .4, S.y + .22, .12, .14, '#000', camX);
      info.textContent = `Level ${obLvl + 1} / ${OB_LV.length}   ⭐ ${coinsTotal + lv.coins.filter(c => c.got).length}   💀 ${deaths}   ${msg}`;
    }
    let last = performance.now(), acc = 0;
    function frame(t) {
      if (!cv.isConnected) return;
      acc += Math.min(0.1, (t - last) / 1000); last = t;
      while (acc >= 1 / 60 && !finished) {
        acc -= 1 / 60; obStep(S, lv, inp, 1 / 60);
        if (S.dead) { deaths++; beep([200, 150]); msg = 'Oops! Try again'; load(); }
        else if (S.won) {
          coinsTotal += lv.coins.filter(c => c.got).length;
          if (obLvl < OB_LV.length - 1) { obLvl++; beep([523, 784]); load(); msg = '🚩 Checkpoint saved!'; }
          else { finished = true; obLvl = 0; msg = '🏆 Course complete!'; win('You finished the obby!'); later(obby, 2500); }
        }
      }
      draw(); raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }
  // ---------- game: Peg puzzle ----------
  function pegs() {
    clearTimers(); css();
    const n = 7 + rnd(4); let b = pegGen(n); const start = b.map(r => r.slice()); let hist = [], sel = null, cur = [3, 3], done = false;
    app.innerHTML = `<h1>Peg puzzle 🔴</h1><div class="card" id="kp-pg"><div class="q" style="font-size:clamp(13px,3.4vw,18px)">Jump a peg over a neighbour into an empty hole; the jumped peg is removed. Leave just ONE peg. Arrows move, Space picks / jumps, U undo, R restart.</div><div class="kp-info" id="kp-pi"></div><div class="kp-b" id="kp-pb" style="grid-template-columns:repeat(7,1fr)"></div>
    <div class="kp-bar"><button id="kp-pu">↩ Undo</button><button id="kp-pr">🔄 Restart</button><button id="kp-pn">🎲 New puzzle</button></div></div>`;
    const cnt = () => b.flat().reduce((s, v) => s + v, 0);
    function render() {
      const mv = pegMoves(b), tg = sel ? mv.filter(m => m[0] === sel[0] && m[1] === sel[1]) : [];
      $('#kp-pb').innerHTML = [...Array(49).keys()].map(i => { const r = (i / 7) | 0, c = i % 7;
        const k = ['kp-c', !pegOk(r, c) ? 'v' : '', b[r][c] ? 'p' : '', sel && sel[0] === r && sel[1] === c ? 's' : '', tg.some(m => m[2] === r && m[3] === c) ? 't' : '', cur[0] === r && cur[1] === c ? 'x' : ''].join(' ');
        return `<button class="${k}" data-r="${r}" data-c="${c}"></button>`; }).join('');
      $('#kp-pb').querySelectorAll('button').forEach(el => el.onclick = () => act(+el.dataset.r, +el.dataset.c));
      $('#kp-pi').textContent = done ? '🎉 One peg left!' : cnt() > 1 && !mv.length ? `Stuck with ${cnt()} pegs. Press U to undo.` : `Pegs left: ${cnt()}`;
    }
    function act(r, c) {
      if (done || !pegOk(r, c)) return; cur = [r, c];
      if (b[r][c]) sel = [r, c];
      else if (sel) {
        const m = pegMoves(b).find(m => m[0] === sel[0] && m[1] === sel[1] && m[2] === r && m[3] === c);
        if (m) { hist.push(b.map(x => x.slice())); pegJump(b, m); sel = null; beep([440 + 40 * cnt()]);
          if (cnt() === 1) { done = true; win('One peg left!'); later(pegs, 2500); } }
        else { sel = null; beep([200]); }
      }
      render();
    }
    const pgSolve = bd => { const dead = new Set(), go = x => { const k = x.map(r => r.join('')).join(''); if (x.flat().reduce((s, v) => s + v, 0) === 1) return []; if (dead.has(k)) return null;
      for (const m of pegMoves(x)) { const y = x.map(r => r.slice()); pegJump(y, m); const r = go(y); if (r) return [m].concat(r); } dead.add(k); return null; }; return go(bd.map(r => r.slice())); };
    if (window.KAuto) KAuto.make({ host: '#kp-pg', step: () => { if (done) return 'stop'; const p = pgSolve(b); if (!p || !p.length) return 'stop'; act(p[0][0], p[0][1]); act(p[0][2], p[0][3]); return true; } });
    $('#kp-pu').onclick = undo; $('#kp-pr').onclick = () => { b = start.map(r => r.slice()); hist = []; sel = null; render(); }; $('#kp-pn').onclick = pegs;
    function undo() { if (hist.length && !done) { b = hist.pop(); sel = null; render(); } }
    keys('kp-pg', e => {
      const a = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
      if (a) { let r = cur[0] + a[0], c = cur[1] + a[1]; while (r >= 0 && r < 7 && c >= 0 && c < 7 && !pegOk(r, c)) { r += a[0]; c += a[1]; } if (pegOk(r, c)) cur = [r, c]; e.preventDefault(); render(); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); act(cur[0], cur[1]); }
      else if (e.key === 'u' || e.key === 'U') undo();
      else if (e.key === 'r' || e.key === 'R') $('#kp-pr').click();
    });
    render();
  }
  // ---------- game: Kakurasu ----------
  function kakurasu() {
    clearTimers(); css();
    const P = kakGen(), mk = Array.from({ length: KN }, () => Array(KN).fill(0)); let cur = [0, 0], done = false;
    app.innerHTML = `<h1>Kakurasu 🔢</h1><div class="card" id="kp-kk"><div class="q" style="font-size:clamp(13px,3.4vw,18px)">Fill squares so each row adds up to the number on the right and each column to the number below. A filled square is worth its column number (across) or its row number (down). One solution only! Arrows move, Space fills.</div><div class="kp-k" id="kp-kb"></div>
    <div class="kp-bar"><button id="kp-kc">🧹 Clear</button><button id="kp-kn">🎲 New puzzle</button></div></div>`;
    function render() {
      const rs = mk.map(r => r.reduce((s, v, j) => s + v * (j + 1), 0)), cs = [...Array(KN).keys()].map(j => mk.reduce((s, r, i) => s + r[j] * (i + 1), 0));
      let h = '<div></div>' + [...Array(KN).keys()].map(j => `<div class="w">${j + 1}</div>`).join('') + '<div></div>';
      for (let i = 0; i < KN; i++) {
        h += `<div class="w">${i + 1}</div>`;
        for (let j = 0; j < KN; j++) h += `<button class="${mk[i][j] ? 'on' : ''} ${cur[0] === i && cur[1] === j ? 'x' : ''}" data-r="${i}" data-c="${j}">${mk[i][j] ? '■' : ''}</button>`;
        h += `<div class="sm ${rs[i] === P.rows[i] ? 'ok' : ''}">${P.rows[i]}</div>`;
      }
      h += '<div></div>' + P.cols.map((v, j) => `<div class="sm ${cs[j] === v ? 'ok' : ''}">${v}</div>`).join('') + '<div></div>';
      $('#kp-kb').innerHTML = h;
      $('#kp-kb').querySelectorAll('button').forEach(el => el.onclick = () => flip(+el.dataset.r, +el.dataset.c));
      if (!done && rs.every((v, i) => v === P.rows[i]) && cs.every((v, j) => v === P.cols[j])) { done = true; win('Puzzle solved!'); later(kakurasu, 2500); }
    }
    function flip(r, c) { if (done) return; cur = [r, c]; mk[r][c] ^= 1; beep([mk[r][c] ? 520 : 380]); render(); }
    $('#kp-kc').onclick = () => { mk.forEach(r => r.fill(0)); render(); }; $('#kp-kn').onclick = kakurasu;
    keys('kp-kk', e => {
      const a = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
      if (a) { cur = [(cur[0] + a[0] + KN) % KN, (cur[1] + a[1] + KN) % KN]; e.preventDefault(); render(); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(cur[0], cur[1]); }
    });
    render();
  }
  // ---------- game: Sokoban hard ----------
  let skLvl = 0;
  function sokoban() {
    clearTimers(); css();
    let s, hist, moves, pushes, done = false;
    app.innerHTML = `<h1>Sokoban hard 📦</h1><div class="card" id="kp-sk"><div class="q" style="font-size:clamp(13px,3.4vw,18px)">Push every 📦 onto a 🎯. You can only push, never pull. Arrows / WASD move, U undo, R restart. Plan ahead!</div><div class="kp-info" id="kp-si"></div><div class="kp-s" id="kp-sb"></div>
    <div class="kp-bar" id="kp-sl"></div><div class="kp-pad"><button data-d="L">◀</button><button data-d="U">▲</button><button data-d="D">▼</button><button data-d="R">▶</button></div></div>`;
    $('#kp-sl').innerHTML = SK_LV.map((_, i) => `<button data-l="${i}">${i + 1}</button>`).join('') + '<button id="kp-su">↩ Undo</button><button id="kp-sr">🔄 Restart</button>';
    function load(i) { skLvl = i; s = skParse(SK_LV[i]); hist = []; moves = 0; pushes = 0; done = false; render(); }
    function render() {
      $('#kp-sb').style.gridTemplateColumns = `repeat(${s.W},1fr)`;
      $('#kp-sb').innerHTML = s.wall.map((w, i) => { const g = s.goals.includes(i), bx = s.boxes.includes(i);
        return `<div class="${w ? 'w' : g ? 'g' : ''}">${w ? '' : i === s.p ? '🧑' : bx ? (g ? '✅' : '📦') : g ? '🎯' : ''}</div>`; }).join('');
      $('#kp-si').textContent = `Level ${skLvl + 1} / ${SK_LV.length}   Moves ${moves}   Pushes ${pushes}` + (done ? '   🎉' : '');
    }
    function go(d) {
      if (done) return; const snap = { p: s.p, boxes: s.boxes.slice() }, before = s.boxes.join();
      if (!skMove(s, d)) { beep([180]); return; }
      hist.push(snap); moves++; if (s.boxes.join() !== before) { pushes++; beep([330]); }
      render();
      if (s.boxes.every(x => s.goals.includes(x))) { done = true; render(); win('Level solved!'); later(() => { skLvl = (skLvl + 1) % SK_LV.length; sokoban(); }, 2500); }
    }
    function undo() { if (done || !hist.length) return; const h = hist.pop(); s.p = h.p; s.boxes = h.boxes; moves--; render(); }
    app.querySelectorAll('.kp-pad button').forEach(b => b.onclick = () => go({ L: -1, R: 1, U: -s.W, D: s.W }[b.dataset.d]));
    app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { clearTimers(); load(+b.dataset.l); });
    $('#kp-su').onclick = undo; $('#kp-sr').onclick = () => load(skLvl);
    keys('kp-sk', e => {
      const d = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1, ArrowUp: -s.W, w: -s.W, W: -s.W, ArrowDown: s.W, s: s.W, S: s.W }[e.key];
      if (d) { e.preventDefault(); go(d); } else if (e.key === 'u' || e.key === 'U') undo(); else if (e.key === 'r' || e.key === 'R') load(skLvl);
    });
    load(skLvl);
  }
  window.KG = window.KG || {};
  window.KG[4] = (window.KG[4] || []).concat([
    ['🧱', 'Block obby', 'Run, jump, reach the flag', '#e8590c', obby],
    ['🔴', 'Peg puzzle', 'Jump pegs, leave just one', '#c92a2a', pegs]
  ]);
  window.KG[5] = (window.KG[5] || []).concat([
    ['🔢', 'Kakurasu', 'Sum puzzle, one solution', '#1971c2', kakurasu],
    ['📦', 'Sokoban hard', '6 tough pushing puzzles', '#5f3dc4', sokoban]
  ]);
})();
