/* kids_y.js: five original gravity puzzles for "15 to 99" (band 5). Prefix ky- */
(function () {
  const reg = (b, e) => { (window.KG = window.KG || {})[b] = ((window.KG || {})[b] || []).concat([e]); };
  const LS = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const LSS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  function fit() { if (innerWidth < 700) { const t = app.getBoundingClientRect().top + scrollY - 6; if (t > 0) scrollTo(0, t); } }
  function css() {
    if (document.getElementById('ky-style')) return;
    const s = document.createElement('style'); s.id = 'ky-style';
    s.textContent = '.ky-box{max-width:460px;margin:0 auto;text-align:center}.ky-box canvas{width:min(100%,calc(var(--kya,1)*52vh));height:auto;aspect-ratio:var(--kya,1);touch-action:none;border-radius:12px;display:block;margin:6px auto;background:#14171f;user-select:none;-webkit-user-select:none}'
      + '.ky-row{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:6px 0}.ky-row input[type=range]{width:min(58%,260px);height:34px}'
      + '.ky-st{font-size:clamp(13px,3.8vw,17px);font-weight:800;min-height:22px}.ky-box .q{font-size:clamp(16px,4.6vw,22px)}'
      + '.ky-box .go{font-size:clamp(18px,5vw,24px);padding:10px 22px;min-height:48px}.ky-box .txt{font-size:clamp(12px,3.4vw,15px)}'
      + '.ky-b{font:inherit;font-size:22px;min-width:52px;min-height:48px;border:0;border-radius:14px;background:#fff;box-shadow:0 4px 0 #0003;cursor:pointer;touch-action:manipulation;padding:0 10px;color:#222}'
      + '.ky-b:active{transform:translateY(3px);box-shadow:0 1px 0 #0003}.ky-b.on{background:#5f7dff;color:#fff}.ky-b[disabled]{opacity:.45}'
      + '.ky-sel{font:inherit;font-size:17px;min-height:48px;border-radius:12px;padding:0 6px}.ky-pad{display:grid;grid-template-columns:repeat(3,58px);gap:6px;justify-content:center;margin:6px auto}.ky-pad .ky-b{min-height:52px;font-size:26px}';
    document.head.appendChild(s);
  }

  //#LOGIC-START
  const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // ===== 1. Gravity Flip: slide the ball in 4 directions until it hits a wall. Passing over E wins, falling in x loses the move.
  const FDIR = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
  const FLIP_LV = [
    ['.....','S.#..','#Ex..','#.x..','##...'],
    ['#..##','#..S.','.x.#.','.#.#.','..E..'],
    ['#....','S...#','.....','#....','....E'],
    ['S.##E','.....','.#...','...x.','.#..#'],
    ['...x#','.##.#','...##','E..x#','#..S.'],
    ['##..#','.S...','.#.#.','...E#','..##.'],
    ['#..S.','.xE.x','.....','.#.#.','##...'],
    ['...###Ex.','###.#..##','#.#.#..##','..#.#....','.#.#.#.#.','x.#x.....','.....##..','.S.......','.....#...','.........'],
    ['x#.#.##..','#..#.#...','#.#......','#...E#.#.','##....#.#','#.....##.','#S..x#..#','#..#.....','#...#.##x','##.#.#.#.'],
    ['...E#...#','#.....##.','.##..####','.##.#....','#...##...','..#...##.','...###..#','.....S.##','#xx.##.#.','....#.x.#'],
    ['#.#x.....','...#.....','.E.######','##...##.x','S...#..##','##..###..','#...###..','...#.....','#.##..#..','#..#x..#.'],
    ['..#......','#x....##.','#.#x.#..#','..##....#','.S.#...#.','.....#.E#','..x...#..','#.##..#..','.........','....#...#'],
    ['...#.S#..','.........','......x##','.#..##.#.','.##......','.#.#.##..','..#.##...','#.#...xx#','..#..##..','E##.####.'],
    ['..x..##..','E..#.....','#..#.....','..##.##..','..#.#.###','..#..#.#x','.#..#..#.','....#.#..','#....#..#','S.##.x.##'],
    ['.##......','..#x#....','#.....S##','#.##.....','##.......','.##..#...','..#..#...','.....###x','....#....','..Ex.....'],
    ['##.#x##.#','..##...#.','.#......x','....##..#','...E...#.','####....#','x.##.#...','.#..##.#S','..#..#.##','#...#....'],
    ['...#.....','#........','##E......','#...#..x.','#........','.##.#..xx','..#..#...','.....#.##','.......#.','..S......'],
    ['..#.#..#.','.#.#....#','.x#...#..','x#.....#.','....##...','..##..#..','.##...#x.','E###..#.S','.#......#','#####....'],
    ['....#.x#.','..#.#....','x#..#....','.#...#..#','...#..##.','.S..#.#..','.x#......','...#.....','.##......','##..E.#..'],
    ['....#...#','.###.....','.#.E....#','.........','..#......','x...##.#.','....##...','xx##....#','...#.#.##','#..#...S.'],
    ['...##...#','....#....','..#...#..','.#.......','.#......#','...#.....','.........','..#..E#..','.xS.....x','...x..#..'],
    ['..x.S..##','.#.......','.......#.','.........','#.x#.#...','..#...#..','.......#.','..#......','...E.#...','.#.#...x#'],
    ['.....#...','.#.#...##','.#......#','.....#..#','..#.E#.#.','x##.#.#.#','#...#xx..','........S','.....###.','#.......#'],
    ['...#.##.x','..#...#.#','.....#.E.','..#...#..','......##.','#.#...Sx.','#.....#..','.......x.','...#.....','..#......']
  ];
  const flipParse = rows => { const g = { w: rows[0].length, h: rows.length, c: rows.map(r => r.split('')), s: null, e: null };
    g.c.forEach((r, y) => r.forEach((t, x) => { if (t === 'S') { g.s = [x, y]; r[x] = '.'; } else if (t === 'E') g.e = [x, y]; })); return g; };
  function flipMove(g, x, y, d) {
    const dx = FDIR[d][0], dy = FDIR[d][1]; let n = 0;
    for (;;) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h || g.c[ny][nx] === '#') break;
      x = nx; y = ny; n++;
      const t = g.c[y][x]; if (t === 'E') return { x, y, n, r: 'win' }; if (t === 'x') return { x, y, n, r: 'hole' };
    }
    return { x, y, n, r: n ? 'move' : 'none' };
  }
  // BFS from (sx,sy): shortest move string to the exit, or null
  function flipSolve(g, sx, sy) {
    if (sx === undefined) { sx = g.s[0]; sy = g.s[1]; }
    const seen = new Map([[sy * g.w + sx, '']]); let q = [[sx, sy]];
    while (q.length) {
      const nq = [];
      for (const [x, y] of q) for (const d of 'UDLR') {
        const m = flipMove(g, x, y, d), p = seen.get(y * g.w + x) + d;
        if (m.r === 'win') return p;
        if (m.r === 'move' && !seen.has(m.y * g.w + m.x)) { seen.set(m.y * g.w + m.x, p); nq.push([m.x, m.y]); }
      }
      q = nq;
    }
    return null;
  }
  const flipStars = (moves, opt) => moves <= opt ? 3 : moves <= opt + 2 ? 2 : 1;

  // ===== 2. Slingshot Planets: probe flies under the pull of planets (semi-implicit Euler, fixed step 1/120 s)
  const OW = 400, OH = 300, OPR = 4, OSOFT = 150;
  const ORB_LV = [
    {s:[65,89],t:{x:311,y:149,r:15},p:[{x:222,y:135,r:14,k:101000}],'a0':0},
    {s:[44,132],t:{x:366,y:125,r:12},p:[{x:135,y:124,r:19,k:90000}],'a0':0},
    {s:[54,163],t:{x:367,y:134,r:13},p:[{x:141,y:139,r:22,k:75000}],'a0':0},
    {s:[57,67],t:{x:317,y:232,r:13},p:[{x:213,y:168,r:15,k:49000}],'a0':0},
    {s:[61,218],t:{x:341,y:67,r:12},p:[{x:196,y:142,r:19,k:101000},{x:115,y:76,r:15,k:94000}],'a0':0},
    {s:[40,77],t:{x:326,y:242,r:15},p:[{x:169,y:156,r:19,k:66000},{x:321,y:181,r:15,k:89000}],'a0':0},
    {s:[45,75],t:{x:354,y:97,r:14},p:[{x:216,y:37,r:16,k:54000},{x:111,y:77,r:16,k:87000}],'a0':0},
    {s:[49,180],t:{x:336,y:101,r:14},p:[{x:185,y:139,r:23,k:60000},{x:326,y:161,r:17,k:47000}],'a0':0},
    {s:[44,185],t:{x:315,y:119,r:11},p:[{x:150,y:158,r:22,k:83000},{x:289,y:202,r:14,k:61000}],'a0':0},
    {s:[48,142],t:{x:303,y:192,r:14},p:[{x:153,y:31,r:22,k:79000},{x:205,y:182,r:17,k:97000},{x:267,y:144,r:18,k:76000}],'a0':0},
    {s:[38,179],t:{x:310,y:183,r:13},p:[{x:176,y:236,r:18,k:80000},{x:134,y:180,r:16,k:107000},{x:241,y:90,r:16,k:54000}],'a0':0},
    {s:[37,227],t:{x:339,y:104,r:14},p:[{x:243,y:145,r:18,k:84000},{x:315,y:219,r:20,k:87000},{x:127,y:240,r:22,k:51000}],'a0':0},
    {s:[49,163],t:{x:308,y:130,r:15},p:[{x:126,y:33,r:19,k:99000},{x:118,y:165,r:20,k:96000},{x:200,y:117,r:15,k:74000}],'a0':0},
    {s:[43,66],t:{x:326,y:85,r:13},p:[{x:263,y:239,r:16,k:40000},{x:153,y:147,r:16,k:99000},{x:142,y:74,r:23,k:75000}],'a0':0}
  ];
  const orbV = pw => 50 + pw * 190;
  function orbInit(L, ang, pw) { const a = ang * Math.PI / 180, v = orbV(pw); return { x: L.s[0], y: L.s[1], vx: v * Math.cos(a), vy: -v * Math.sin(a), t: 0, min: 1e9, r: 'fly' }; }
  function orbStep(S, L, dt) {
    let ax = 0, ay = 0;
    for (const p of L.p) { const dx = p.x - S.x, dy = p.y - S.y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2) || 1e-6, a = p.k / (d2 + OSOFT); ax += a * dx / d; ay += a * dy / d; }
    S.vx += ax * dt; S.vy += ay * dt; S.x += S.vx * dt; S.y += S.vy * dt; S.t += dt;
    for (const p of L.p) if (Math.hypot(p.x - S.x, p.y - S.y) < p.r + OPR) { S.r = 'crash'; return; }
    const dd = Math.hypot(L.t.x - S.x, L.t.y - S.y); if (dd < S.min) S.min = dd;
    if (dd < L.t.r + OPR) { S.r = 'hit'; return; }
    if (S.x < -40 || S.x > OW + 40 || S.y < -40 || S.y > OH + 40 || S.t > 30) S.r = 'lost';
  }
  function orbSim(L, ang, pw, rec) { const S = orbInit(L, ang, pw); let i = 0; while (S.r === 'fly' && i++ < 4000) { orbStep(S, L, 1 / 120); if (rec && i % 3 === 0) rec.push([S.x, S.y]); } return S; }

  // ===== 3. Drop and Bounce: grid 12x16 of 30 px cells; items r=/ ramp, l=\ ramp, b=bumper, f=fan (blows up 4 cells)
  const DC = 30, DW = 12, DH = 16, DG = 800, BR = 7, DFAN = 1500, FZ = 4, BM = 12;
  const DROP_LV = [
    {s:[9,1],g:[3,14,2,1],seg:[[3,13,3,15],[5,13,5,15],[3,15,5,15],[8,10,12,9],[0,3,3,2],[2,7,5,7],[6,4,11,5]],inv:{b:1,r:1},sol:[['b',10,9],['r',11,8]]},
    {s:[9,1],g:[1,14,2,1],seg:[[1,13,1,15],[3,13,3,15],[1,15,3,15],[2,3,7,4],[4,6,7,6],[0,8,4,7],[1,5,4,5],[3,10,6,10]],inv:{l:1,r:1},sol:[['l',8,12],['r',9,11]]},
    {s:[7,1],g:[9,14,2,1],seg:[[9,13,9,15],[11,13,11,15],[9,15,11,15],[7,12,11,11],[1,7,4,8],[6,8,11,9],[0,7,5,7],[1,5,4,5]],inv:{r:1,f:1},sol:[['r',9,6],['f',7,12]]},
    {s:[7,1],g:[9,14,2,1],seg:[[9,13,9,15],[11,13,11,15],[9,15,11,15],[6,10,9,9],[0,6,5,7],[4,8,8,7],[7,9,10,9]],inv:{r:1,f:1},sol:[['r',8,12],['f',6,7]]},
    {s:[9,1],g:[9,14,2,1],seg:[[9,13,9,15],[11,13,11,15],[9,15,11,15],[0,11,5,11],[3,12,7,12],[6,7,11,7],[0,8,3,8],[5,6,9,6]],inv:{f:1,r:1},sol:[['f',4,7],['r',9,5]]},
    {s:[5,1],g:[3,14,2,1],seg:[[3,13,3,15],[5,13,5,15],[3,15,5,15],[0,3,3,2],[1,6,6,6],[7,8,12,8],[2,9,7,9]],inv:{f:1,l:1,r:1},sol:[['f',10,6],['l',5,3],['r',0,12]]},
    {s:[2,1],g:[8,14,2,1],seg:[[8,13,8,15],[10,13,10,15],[8,15,10,15],[3,7,7,7],[5,5,9,5],[2,8,7,7],[2,10,7,9]],inv:{l:1,r:1,b:1},sol:[['l',6,6],['r',2,2],['b',0,9]]},
    {s:[10,1],g:[4,14,2,1],seg:[[4,13,4,15],[6,13,6,15],[4,15,6,15],[7,10,10,11],[6,8,9,8],[1,9,4,9],[6,4,10,5],[5,4,10,3]],inv:{r:1,f:1},sol:[['r',10,2],['f',7,4]]},
    {s:[10,1],g:[9,14,2,1],seg:[[9,13,9,15],[11,13,11,15],[9,15,11,15],[0,11,4,10],[1,9,4,9],[4,12,9,12],[6,12,11,12]],inv:{l:1,r:1},sol:[['l',5,11],['r',10,7]]},
    {s:[6,1],g:[7,14,2,1],seg:[[7,13,7,15],[9,13,9,15],[7,15,9,15],[2,12,7,11],[2,4,5,5],[8,3,12,3],[7,4,10,3],[9,6,12,7]],inv:{b:2},sol:[['b',3,9],['b',10,13]]},
    {s:[6,1],g:[2,14,2,1],seg:[[2,13,2,15],[4,13,4,15],[2,15,4,15],[1,9,4,9],[5,9,10,9],[3,6,8,6]],inv:{f:1,l:1,b:1,r:1},sol:[['f',10,11],['l',6,4],['b',8,6],['r',4,9]]},
    {s:[4,1],g:[8,14,2,1],seg:[[8,13,8,15],[10,13,10,15],[8,15,10,15],[5,8,8,7],[5,4,8,4],[8,12,11,13]],inv:{r:2,l:1,b:1},sol:[['r',9,10],['r',4,10],['l',6,12],['b',3,10]]}
  ];
  const DNAMES = { r: 'Ramp /', l: 'Ramp \\', b: 'Bumper', f: 'Fan' };
  function dropInit(L, items) {
    const segs = L.seg.map(a => a.map(v => v * DC));
    for (const it of items) { const x = it[1] * DC, y = it[2] * DC; if (it[0] === 'r') segs.push([x, y + DC, x + DC, y]); else if (it[0] === 'l') segs.push([x, y, x + DC, y + DC]); }
    return { x: (L.s[0] + .5) * DC, y: (L.s[1] + .5) * DC, vx: 0, vy: 0, t: 0, still: 0, r: 'run', segs,
      bumps: items.filter(i => i[0] === 'b').map(i => [(i[1] + .5) * DC, (i[2] + .5) * DC]),
      fans: items.filter(i => i[0] === 'f').map(i => [i[1] * DC, (i[2] - FZ) * DC, (i[1] + 1) * DC, (i[2] + 1) * DC]) };
  }
  function dropBounce(S, nx, ny, d, e, kick) {
    S.x += nx * d; S.y += ny * d; const vn = S.vx * nx + S.vy * ny;
    if (vn < 0) { const ee = -vn < 30 ? 0 : e; S.vx -= (1 + ee) * vn * nx; S.vy -= (1 + ee) * vn * ny; if (kick) { const v2 = S.vx * nx + S.vy * ny; if (v2 < kick) { S.vx += (kick - v2) * nx; S.vy += (kick - v2) * ny; } } }
  }
  function dropStep(S, L, dt) {
    let ay = DG;
    for (const f of S.fans) if (S.x > f[0] && S.x < f[2] && S.y > f[1] && S.y < f[3]) { ay -= DFAN; S.vx *= 0.99; }
    S.vy += ay * dt; S.x += S.vx * dt; S.y += S.vy * dt; S.t += dt;
    if (S.x < BR) { S.x = BR; S.vx = Math.abs(S.vx) * .5; } else if (S.x > DW * DC - BR) { S.x = DW * DC - BR; S.vx = -Math.abs(S.vx) * .5; }
    for (let k = 0; k < 2; k++) {
      for (const s of S.segs) {
        const abx = s[2] - s[0], aby = s[3] - s[1], t = Math.max(0, Math.min(1, ((S.x - s[0]) * abx + (S.y - s[1]) * aby) / (abx * abx + aby * aby))),
          dx = S.x - (s[0] + abx * t), dy = S.y - (s[1] + aby * t), d2 = dx * dx + dy * dy;
        if (d2 < BR * BR) { const d = Math.sqrt(d2); if (d > 1e-6) dropBounce(S, dx / d, dy / d, BR - d, 0.45, 0); else dropBounce(S, 0, -1, BR, 0.45, 0); }
      }
      for (const b of S.bumps) { const dx = S.x - b[0], dy = S.y - b[1], d = Math.hypot(dx, dy); if (d < BR + BM) { if (d > 1e-6) dropBounce(S, dx / d, dy / d, BR + BM - d, 1, 240); else dropBounce(S, 0, -1, BR + BM, 1, 240); } }
    }
    const g = L.g; if (S.x > g[0] * DC && S.x < (g[0] + g[2]) * DC && S.y > g[1] * DC && S.y < (g[1] + g[3]) * DC) S.r = 'win';
    else if (S.y > (DH + 1) * DC || S.t > 20) S.r = 'lost';
    else { if (Math.hypot(S.vx, S.vy) < 6) S.still++; else S.still = 0; if (S.still > 240) S.r = 'lost'; }
  }
  function dropSim(L, items) { const S = dropInit(L, items); let i = 0; while (S.r === 'run' && i++ < 5000) dropStep(S, L, 1 / 240); return S; }

  // ===== 4. Gravity Runner: flip gravity between floor and ceiling
  const RW = 640, RH = 320, RF = 300, RC = 20, RPS = 28, RPX = 100, RA = 2900, RS0 = 250, RSK = 7, RSMAX = 600;
  function runInit(seed) { return { rng: mulberry(seed || 1), t: 0, dist: 0, y: RF - RPS, vy: 0, g: 1, obs: [], side: 'f', nextAt: RW + 260, alive: true, speed: RS0 }; }
  function runStep(S, dt) {
    if (!S.alive) return;
    S.t += dt; S.speed = Math.min(RSMAX, RS0 + S.t * RSK); S.dist += S.speed * dt;
    S.vy += S.g * RA * dt; S.y += S.vy * dt;
    if (S.y > RF - RPS) { S.y = RF - RPS; S.vy = 0; } else if (S.y < RC) { S.y = RC; S.vy = 0; }
    for (const o of S.obs) o.x -= S.speed * dt;
    while (S.obs.length && S.obs[0].x + S.obs[0].w < -20) S.obs.shift();
    S.nextAt -= S.speed * dt;
    if (S.nextAt <= RW) {
      const r = S.rng, side = r() < .5 ? 'f' : 'c', spike = r() < .6, w = spike ? 34 : 36 + Math.floor(r() * 30), h = spike ? 46 : 60 + Math.floor(r() * 40);
      S.obs.push({ x: S.nextAt, w, h, side, spike });
      S.nextAt += w + (side !== S.side ? S.speed * (0.8 + r() * 0.9) : S.speed * (0.3 + r() * 0.9)); S.side = side;
    }
    const px0 = RPX + 4, px1 = RPX + RPS - 4, py0 = S.y + 4, py1 = S.y + RPS - 4;
    for (const o of S.obs) {
      const sh = o.spike ? 9 : 2, x0 = o.x + sh, x1 = o.x + o.w - sh, y0 = o.side === 'f' ? RF - o.h + (o.spike ? 8 : 0) : RC, y1 = o.side === 'f' ? RF : RC + o.h - (o.spike ? 8 : 0);
      if (px1 > x0 && px0 < x1 && py1 > y0 && py0 < y1) { S.alive = false; return; }
    }
  }
  // simple autopilot used by the test: flip away from the next obstacle when it is close
  function runBot(S) {
    const o = S.obs.find(o => o.x + o.w > RPX - 2); if (!o) return;
    const want = o.side === 'f' ? -1 : 1;
    if (want !== S.g && o.x - (RPX + RPS) < S.speed * 0.34) S.g = want;
  }

  // ===== 5. Tower Balance: pieces drop onto a skyline; stability is checked with load/moment balance per piece
  const TW = 360, TEPS = 2;
  const TSH = { sq: [[0, 0], [40, 0], [40, 40], [0, 40]], bar: [[0, 0], [80, 0], [80, 40], [0, 40]], flat: [[0, 0], [120, 0], [120, 20], [0, 20]],
    tri: [[40, 0], [80, 60], [0, 60]], L: [[0, 0], [40, 0], [40, 40], [80, 40], [80, 80], [0, 80]], post: [[0, 0], [20, 0], [20, 80], [0, 80]] };
  function tProf(poly) {
    let mx = 0, my = 0, A = 0, cx = 0, cy = 0; poly.forEach(p => { mx = Math.max(mx, p[0]); my = Math.max(my, p[1]); });
    for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], c = a[0] * b[1] - b[0] * a[1]; A += c; cx += (a[0] + b[0]) * c; cy += (a[1] + b[1]) * c; }
    A /= 2; cx /= 6 * A; cy /= 6 * A; const top = [], bot = [];
    for (let c = 0; c < mx; c++) {
      const X = c + .5; let lo = 1e9, hi = -1e9;
      for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length];
        if ((a[0] <= X && b[0] > X) || (b[0] <= X && a[0] > X)) { const y = a[1] + (b[1] - a[1]) * (X - a[0]) / (b[0] - a[0]); if (y < lo) lo = y; if (y > hi) hi = y; } }
      top.push(lo); bot.push(hi);
    }
    return { poly, w: mx, h: my, A: Math.abs(A), cx, cy, top, bot };
  }
  const tRot = poly => { const r = poly.map(p => [-p[1], p[0]]), mnx = Math.min(...r.map(p => p[0])); return r.map(p => [p[0] - mnx, p[1]]); };
  const TPROF = {}; for (const k in TSH) { TPROF[k] = []; let p = TSH[k]; for (let r = 0; r < 4; r++) { TPROF[k].push(tProf(p)); p = tRot(p); } }
  function tNew() {
    const S = { top: new Float64Array(TW).fill(Infinity), own: new Int32Array(TW).fill(-1), pcs: [], cam: -440 };
    const b = tProf(TSH.flat); S.pcs.push({ id: 0, prof: b, ox: 120, oy: 0, sup: [], lo: -1e9, hi: 1e9, base: true });
    for (let c = 0; c < b.w; c++) { S.top[120 + c] = 0; S.own[120 + c] = 0; } return S;
  }
  const tMinTop = S => { let m = 0; for (let x = 0; x < TW; x++) if (S.top[x] < m) m = S.top[x]; return m; };
  // y of the piece origin when it comes to rest at column offset ox (Infinity if nothing below)
  function tLand(S, prof, ox) { let d = Infinity; for (let c = 0; c < prof.w; c++) { const t = S.top[ox + c]; if (t !== Infinity) { const v = t - prof.bot[c]; if (v < d) d = v; } } return d; }
  function tPlace(S, prof, ox, kind) {
    const oy = tLand(S, prof, ox); if (oy === Infinity) return null;
    const by = new Map(); let lo = 1e9, hi = -1e9;
    for (let c = 0; c < prof.w; c++) { const X = ox + c, t = S.top[X]; if (t !== Infinity && t - prof.bot[c] - oy < 1.5) { const id = S.own[X]; const e = by.get(id) || { id, n: 0, sx: 0 }; e.n++; e.sx += X + .5; by.set(id, e); lo = Math.min(lo, X); hi = Math.max(hi, X + 1); } }
    const sup = [...by.values()].map(e => ({ id: e.id, n: e.n, sx: e.sx / e.n })), id = S.pcs.length;
    S.pcs.push({ id, prof, ox, oy, sup, lo, hi, kind });
    for (let c = 0; c < prof.w; c++) { const nt = oy + prof.top[c]; if (nt < S.top[ox + c]) { S.top[ox + c] = nt; S.own[ox + c] = id; } }
    return S.pcs[id];
  }
  // returns { fall: Set of piece ids that topple, margin: smallest spare distance (px) over all pieces }
  function tCheck(S) {
    const loads = S.pcs.map(() => []), bad = new Set(); let margin = 1e9;
    for (let i = S.pcs.length - 1; i >= 1; i--) {
      const p = S.pcs[i]; let W = p.prof.A, M = W * (p.ox + p.prof.cx);
      for (const l of loads[i]) { W += l[0]; M += l[0] * l[1]; }
      const X = M / W, sp = Math.min(X - p.lo, p.hi - X);
      if (sp < -TEPS) bad.add(i); else margin = Math.min(margin, sp);
      const n = p.sup.reduce((a, s) => a + s.n, 0); for (const s of p.sup) loads[s.id].push([W * s.n / n, s.sx]);
    }
    const fall = new Set(bad); let ch = true;
    while (ch) { ch = false; for (const p of S.pcs) if (!fall.has(p.id) && !p.base && p.sup.some(s => fall.has(s.id))) { fall.add(p.id); ch = true; } }
    return { fall, margin };
  }
  //#LOGIC-END

  // ---------- shared UI helpers ----------
  function shell(id, q, w, h, mid) {
    clearTimers(); css(); fit();
    app.innerHTML = '<div class="card ky-box" id="' + id + '" style="--kya:' + (w / h) + '"><div class="q">' + q + '</div><div class="ky-st" id="ky-st"></div><canvas id="ky-cv" width="' + w * 2 + '" height="' + h * 2 + '"></canvas>' + mid + '</div>';
    const cv = $('#ky-cv'), cx = cv.getContext('2d'); cx.scale(2, 2);
    return { root: $('#' + id), cv, cx, st: $('#ky-st') };
  }
  function loop(root, fn) {
    let last = performance.now();
    (function f(now) { if (!root.isConnected) return; const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; if (!document.hidden) fn(dt, now); requestAnimationFrame(f); })(last);
  }
  function onHide(root, fn) { const h = () => { if (!root.isConnected) { document.removeEventListener('visibilitychange', h); return; } if (document.hidden) fn(); }; document.addEventListener('visibilitychange', h); }
  function keys(root, fn) {
    const h = e => { if (!root.isConnected) { removeEventListener('keydown', h); removeEventListener('keyup', u); return; } if (e.ctrlKey || e.metaKey || e.altKey || (e.target && e.target.tagName === 'SELECT')) return; if (fn(e.key.toLowerCase(), true, e)) e.preventDefault(); };
    const u = e => { if (!root.isConnected) return; fn(e.key.toLowerCase(), false, e); };
    addEventListener('keydown', h); addEventListener('keyup', u);
  }
  const lpos = (cv, e, W, H) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const starTxt = n => '⭐'.repeat(n) + '☆'.repeat(3 - n);
  const rrect = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  function levelSelect(sel, n, best, cur) { sel.innerHTML = Array.from({ length: n }, (_, i) => '<option value="' + i + '"' + (i === cur ? ' selected' : '') + '>Level ' + (i + 1) + ' ' + (best[i] ? starTxt(best[i]) : '') + '</option>').join(''); }

  // ---------------- 1. GRAVITY FLIP ----------------
  function flip() {
    const G = FLIP_LV.map(flipParse), OPT = G.map(g => flipSolve(g).length), best = LS('ky.flip', []);
    let li = Math.min(LS('ky.flip.cur', 0), G.length - 1), g, px, py, moves, hist, anim, msg, hint, gd, done, shown;
    const u = shell('ky-fl', '🧲 Gravity Flip: slide the ball to the green exit', 400, 400,
      '<div class="ky-pad"><span></span><button class="ky-b" data-d="U" aria-label="Gravity up">⬆</button><span></span><button class="ky-b" data-d="L" aria-label="Gravity left">⬅</button><button class="ky-b" data-d="D" aria-label="Gravity down">⬇</button><button class="ky-b" data-d="R" aria-label="Gravity right">➡</button></div>'
      + '<div class="ky-row"><button class="ky-b" id="ky-un" aria-label="Undo">↩ Undo</button><button class="ky-b" id="ky-rs" aria-label="Restart">🔄</button><button class="ky-b" id="ky-hi" aria-label="Hint">💡 Hint</button><button class="ky-b" id="ky-nx" aria-label="Next level">Next ▶</button></div>'
      + '<div class="ky-row"><select class="ky-sel" id="ky-ls" aria-label="Level"></select></div>'
      + '<div class="txt">Pick a direction: gravity pulls the ball until a wall stops it. Black holes swallow it. Arrow keys or swipe on the board. Fewer moves = more stars.</div>');
    const { root, cv, cx, st } = u, sel = $('#ky-ls');
    function load(i) { li = i; LSS('ky.flip.cur', i); g = flipParse(FLIP_LV[i]); px = g.s[0]; py = g.s[1]; moves = 0; hist = []; anim = null; msg = ''; hint = null; gd = null; done = false; shown = 0; levelSelect(sel, G.length, best, i); }
    const C = () => 400 / Math.max(g.w, g.h);
    function mv(d) {
      if (anim || done) return; const m = flipMove(g, px, py, d); hint = null; gd = d;
      if (m.r === 'none') { msg = 'Blocked, try another direction.'; beep([180]); return; }
      msg = ''; anim = { from: [px, py], to: [m.x, m.y], r: m.r, t0: performance.now(), dur: Math.max(140, Math.sqrt(m.n) * 120) };
    }
    function finish() {
      const a = anim; anim = null;
      if (a.r === 'hole') { msg = 'Plop! Fell in a hole. Move undone.'; beep([200, 140]); return; }
      hist.push([px, py]); px = a.to[0]; py = a.to[1]; moves++;
      if (a.r === 'win') { done = true; const s = flipStars(moves, OPT[li]); if (s > (best[li] || 0)) { best[li] = s; LSS('ky.flip', best); levelSelect(sel, G.length, best, li); } msg = 'Solved in ' + moves + ' (best possible ' + OPT[li] + ') ' + starTxt(s); win(msg); } else beep([300 + moves * 12]);
    }
    function draw(now) {
      const c = C(), ox = (400 - g.w * c) / 2, oy = (400 - g.h * c) / 2; cx.clearRect(0, 0, 400, 400);
      cx.fillStyle = '#1b2030'; cx.fillRect(0, 0, 400, 400);
      for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
        const t = g.c[y][x], X = ox + x * c, Y = oy + y * c;
        if (t === '#') { cx.fillStyle = '#5c6784'; rrect(cx, X + 1, Y + 1, c - 2, c - 2, c * .18); cx.fill(); cx.fillStyle = '#7b87a8'; rrect(cx, X + 3, Y + 3, c - 6, (c - 6) * .45, c * .12); cx.fill(); }
        else { cx.fillStyle = (x + y) % 2 ? '#222a3f' : '#262f46'; cx.fillRect(X, Y, c, c); }
        if (t === 'x') { cx.fillStyle = '#000'; cx.beginPath(); cx.arc(X + c / 2, Y + c / 2, c * .36, 0, 7); cx.fill(); cx.strokeStyle = '#fa5252'; cx.lineWidth = 3; cx.stroke(); }
        if (t === 'E') { cx.fillStyle = '#2f9e44'; cx.beginPath(); cx.arc(X + c / 2, Y + c / 2, c * .4, 0, 7); cx.fill(); cx.fillStyle = '#b2f2bb'; cx.font = 'bold ' + Math.round(c * .5) + 'px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('★', X + c / 2, Y + c / 2 + 1); }
      }
      let bx = px, by = py, sc = 1;
      if (anim) { const p = Math.min(1, (now - anim.t0) / anim.dur), e = p * p; bx = anim.from[0] + (anim.to[0] - anim.from[0]) * e; by = anim.from[1] + (anim.to[1] - anim.from[1]) * e; if (p >= 1) { if (anim.r === 'hole') sc = 0.5; } }
      if (hint) { const d = FDIR[hint]; cx.strokeStyle = '#ffd43b'; cx.lineWidth = 4; cx.setLineDash([6, 5]); cx.beginPath(); cx.arc(ox + (px + .5) * c, oy + (py + .5) * c, c * .5, 0, 7); cx.stroke(); cx.setLineDash([]); cx.fillStyle = '#ffd43b'; cx.font = Math.round(c * .6) + 'px sans-serif'; cx.fillText({ U: '⬆', D: '⬇', L: '⬅', R: '➡' }[hint], ox + (px + .5 + d[0] * .8) * c, oy + (py + .5 + d[1] * .8) * c); }
      const X = ox + (bx + .5) * c, Y = oy + (by + .5) * c, r = c * .34 * sc, gr = cx.createRadialGradient(X - r * .3, Y - r * .3, r * .1, X, Y, r);
      gr.addColorStop(0, '#fff3bf'); gr.addColorStop(1, '#f08c00'); cx.fillStyle = gr; cx.beginPath(); cx.arc(X, Y, r, 0, 7); cx.fill();
      if (gd) { cx.fillStyle = '#ffffff55'; cx.font = '28px sans-serif'; cx.textAlign = 'right'; cx.textBaseline = 'top'; cx.fillText('gravity ' + { U: '⬆', D: '⬇', L: '⬅', R: '➡' }[gd], 392, 6); }
    }
    function status() { st.textContent = 'Level ' + (li + 1) + '/' + G.length + '  |  Moves ' + moves + '  |  Best possible ' + OPT[li] + (msg ? '  |  ' + msg : ''); }
    root.querySelectorAll('[data-d]').forEach(b => b.onclick = () => mv(b.dataset.d));
    $('#ky-un').onclick = () => { if (anim || !hist.length) return; const p = hist.pop(); px = p[0]; py = p[1]; moves--; done = false; msg = ''; hint = null; };
    $('#ky-rs').onclick = () => load(li);
    $('#ky-hi').onclick = () => { if (anim || done) return; const p = flipSolve(g, px, py); hint = p ? p[0] : null; msg = p ? 'Try the glowing arrow (' + p.length + ' moves left at best).' : 'No way out from here. Undo or restart.'; };
    $('#ky-nx').onclick = () => load((li + 1) % G.length);
    sel.onchange = () => { load(+sel.value); sel.blur(); };
    let sw = null; cv.onpointerdown = e => { sw = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); };
    cv.onpointerup = e => { if (!sw) return; const dx = e.clientX - sw[0], dy = e.clientY - sw[1]; sw = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return; mv(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); };
    cv.onpointercancel = () => { sw = null; };
    keys(root, (k, dn) => { if (!dn) return false; const d = { arrowup: 'U', w: 'U', arrowdown: 'D', s: 'D', arrowleft: 'L', a: 'L', arrowright: 'R', d: 'R' }[k]; if (d) { mv(d); return true; } if (k === 'z') { $('#ky-un').click(); return true; } if (k === 'r') { load(li); return true; } if (k === 'h') { $('#ky-hi').click(); return true; } if (k === 'n' || k === 'enter') { if (done) { load((li + 1) % G.length); return true; } } return false; });
    load(li);
    loop(root, (dt, now) => { if (anim && now - anim.t0 >= anim.dur) finish(); draw(now); status(); });
  }

  // ---------------- 2. SLINGSHOT PLANETS ----------------
  function orbit() {
    const best = LS('ky.orb', []); let li = Math.min(LS('ky.orb.cur', 0), ORB_LV.length - 1), L, ang, pw, shots, fly, trail, old, acc, msg, done, drag;
    const u = shell('ky-ob', '🪐 Slingshot: curve the probe around the planets to the target', OW, OH,
      '<div class="ky-row"><span>Angle</span><input type="range" id="ky-an" min="-180" max="180" step="1" aria-label="Angle"><b id="ky-av" style="min-width:48px"></b></div>'
      + '<div class="ky-row"><span>Power</span><input type="range" id="ky-pw" min="5" max="100" step="1" aria-label="Power"><b id="ky-pv" style="min-width:48px"></b></div>'
      + '<div class="ky-row"><button class="go" id="ky-go">🚀 Launch</button><button class="ky-b" id="ky-nx" aria-label="Next level">Next ▶</button><select class="ky-sel" id="ky-ls" aria-label="Level"></select></div>'
      + '<div class="txt">Drag on the board or use the sliders. Keys: ◀ ▶ angle, ▲ ▼ power, Space = launch. Planets pull the probe, so bend your shot. Fewer shots = more stars.</div>');
    const { root, cv, cx, st } = u, sel = $('#ky-ls'), an = $('#ky-an'), pwr = $('#ky-pw');
    function load(i) { li = i; LSS('ky.orb.cur', i); L = ORB_LV[i]; ang = L.a0 === undefined ? 0 : L.a0; pw = .6; shots = 0; fly = null; trail = []; old = []; acc = 0; msg = ''; done = false; sync(); levelSelect(sel, ORB_LV.length, best, i); }
    function sync() { an.value = Math.round(ang); pwr.value = Math.round(pw * 100); $('#ky-av').textContent = Math.round(ang) + '°'; $('#ky-pv').textContent = Math.round(pw * 100); }
    function launch() { if (fly) { fly = null; msg = 'Stopped.'; return; } if (done) return; shots++; old = trail; trail = [[L.s[0], L.s[1]]]; fly = orbInit(L, ang, pw); acc = 0; msg = ''; beep([260, 340]); }
    function planet(p) {
      cx.strokeStyle = '#ffffff22'; cx.setLineDash([3, 5]); cx.lineWidth = 1; cx.beginPath(); cx.arc(p.x, p.y, p.r + 26 + p.k / 3000, 0, 7); cx.stroke(); cx.setLineDash([]);
      const gr = cx.createRadialGradient(p.x - p.r * .35, p.y - p.r * .35, p.r * .1, p.x, p.y, p.r); gr.addColorStop(0, p.c || '#ffa94d'); gr.addColorStop(1, '#5f3dc4'); cx.fillStyle = gr; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill();
    }
    function draw() {
      cx.fillStyle = '#0b1026'; cx.fillRect(0, 0, OW, OH); cx.fillStyle = '#ffffff40';
      for (let i = 0; i < 40; i++) cx.fillRect((i * 97) % OW, (i * 53) % OH, 1.5, 1.5);
      L.p.forEach(planet);
      const t = L.t; for (let k = 3; k >= 0; k--) { cx.fillStyle = k % 2 ? '#fff' : '#e03131'; cx.beginPath(); cx.arc(t.x, t.y, t.r * (k + 1) / 4 + (k === 3 ? 0 : 0), 0, 7); cx.fill(); }
      const tr = (arr, col) => { if (arr.length < 2) return; cx.strokeStyle = col; cx.lineWidth = 2; cx.beginPath(); arr.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.stroke(); };
      tr(old, '#ffffff30'); tr(trail, '#74c0fc');
      if (!fly) { const rec = []; const S = orbInit(L, ang, pw); rec.push([S.x, S.y]); for (let i = 0; i < 40 && S.r === 'fly'; i++) { orbStep(S, L, 1 / 120); if (i % 4 === 3) rec.push([S.x, S.y]); } cx.setLineDash([3, 4]); tr(rec, '#ffd43b'); cx.setLineDash([]); }
      const px = fly ? fly.x : L.s[0], py = fly ? fly.y : L.s[1]; cx.fillStyle = '#74c0fc'; cx.beginPath(); cx.arc(px, py, OPR + 1, 0, 7); cx.fill(); cx.strokeStyle = '#fff'; cx.lineWidth = 1.5; cx.stroke();
    }
    function end(r) {
      fly = null;
      if (r === 'hit') { done = true; const s = shots <= 1 ? 3 : shots <= 3 ? 2 : 1; if (s > (best[li] || 0)) { best[li] = s; LSS('ky.orb', best); levelSelect(sel, ORB_LV.length, best, li); } msg = 'Direct hit in ' + shots + (shots === 1 ? ' shot ' : ' shots ') + starTxt(s); win(msg); }
      else { msg = r === 'crash' ? 'Crashed into a planet.' : 'Lost in space.'; beep([220, 150]); }
    }
    function aim(e) { const [x, y] = lpos(cv, e, OW, OH); if (fly) return; const dx = x - L.s[0], dy = y - L.s[1], d = Math.hypot(dx, dy); if (d < 4) return; ang = Math.atan2(-dy, dx) * 180 / Math.PI; pw = Math.max(.05, Math.min(1, d / 140)); sync(); }
    cv.onpointerdown = e => { drag = true; cv.setPointerCapture(e.pointerId); aim(e); }; cv.onpointermove = e => { if (drag) aim(e); }; cv.onpointerup = cv.onpointercancel = () => { drag = false; };
    an.oninput = () => { ang = +an.value; sync(); }; pwr.oninput = () => { pw = +pwr.value / 100; sync(); };
    $('#ky-go').onclick = launch; $('#ky-nx').onclick = () => load((li + 1) % ORB_LV.length); sel.onchange = () => { load(+sel.value); sel.blur(); };
    keys(root, (k, dn) => { if (!dn) return false; if (k === 'arrowleft') ang += 2; else if (k === 'arrowright') ang -= 2; else if (k === 'arrowup') pw = Math.min(1, pw + .02); else if (k === 'arrowdown') pw = Math.max(.05, pw - .02); else if (k === ' ' || k === 'enter') { launch(); return true; } else if (k === 'n' && done) { load((li + 1) % ORB_LV.length); return true; } else return false; if (ang > 180) ang -= 360; if (ang < -180) ang += 360; sync(); return true; });
    onHide(root, () => { if (fly) { fly = null; msg = 'Paused. Launch again.'; } });
    load(li);
    loop(root, dt => {
      if (fly) { acc += dt * 240; let n = 0; while (acc >= 1 && fly && n++ < 30) { acc--; orbStep(fly, L, 1 / 120); if (n % 2) trail.push([fly.x, fly.y]); if (fly.r !== 'fly') { end(fly.r); break; } } }
      draw(); st.textContent = 'Level ' + (li + 1) + '/' + ORB_LV.length + '  |  Shots ' + shots + (msg ? '  |  ' + msg : '');
    });
  }

  // ---------------- 3. DROP AND BOUNCE ----------------
  function drop() {
    const best = LS('ky.drop', []); let li = Math.min(LS('ky.drop.cur', 0), DROP_LV.length - 1), L, items, tool, S, tries, msg, done, cur = [5, 5], acc;
    const u = shell('ky-dr', '🎱 Drop and Bounce: guide the ball into the green bucket', DW * DC, DH * DC,
      '<div class="ky-row" id="ky-tl"></div>'
      + '<div class="ky-row"><button class="go" id="ky-go">▶ Release</button><button class="ky-b" id="ky-rs" aria-label="Clear">🧹 Clear</button><button class="ky-b" id="ky-nx" aria-label="Next level">Next ▶</button></div>'
      + '<div class="ky-row"><select class="ky-sel" id="ky-ls" aria-label="Level"></select></div>'
      + '<div class="txt">Tap a tool, then tap the board to place it (tap a placed item to pick it up). Then Release. Keys: arrows move the cursor, Enter places, 1-4 tools, Space releases.</div>');
    const { root, cv, cx, st } = u, sel = $('#ky-ls'), W = DW * DC, H = DH * DC, TL = ['r', 'l', 'b', 'f'], ICON = { r: '╱', l: '╲', b: '●', f: '🌀' };
    const left = t => (L.inv[t] || 0) - items.filter(i => i[0] === t).length;
    function tools() { $('#ky-tl').innerHTML = TL.filter(t => L.inv[t]).map(t => '<button class="ky-b' + (t === tool ? ' on' : '') + '" data-t="' + t + '" aria-label="' + DNAMES[t] + '">' + ICON[t] + ' ' + left(t) + '</button>').join('');
      root.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tool = b.dataset.t; tools(); }); }
    function load(i) { li = i; LSS('ky.drop.cur', i); L = DROP_LV[i]; items = []; tool = TL.find(t => L.inv[t]); S = null; tries = 0; msg = ''; done = false; acc = 0; tools(); levelSelect(sel, DROP_LV.length, best, i); $('#ky-go').textContent = '▶ Release'; }
    function toggle(cxl, cyl) {
      if (S) return; const k = items.findIndex(i => i[1] === cxl && i[2] === cyl);
      if (k >= 0) { items.splice(k, 1); beep([300]); } else { const g = L.g; if (cxl < 0 || cyl < 0 || cxl >= DW || cyl >= DH || !tool || left(tool) <= 0 || (cxl === L.s[0] && cyl === L.s[1]) || (cxl >= g[0] && cxl < g[0] + g[2] && cyl >= g[1] && cyl < g[1] + g[3])) return; items.push([tool, cxl, cyl]); beep([420]); }
      msg = ''; tools();
    }
    function release() {
      if (S) { S = null; $('#ky-go').textContent = '▶ Release'; msg = 'Reset. Adjust and try again.'; return; }
      if (done) return; tries++; S = dropInit(L, items); acc = 0; msg = ''; $('#ky-go').textContent = '⏹ Reset';
    }
    function draw() {
      cx.fillStyle = '#1b2236'; cx.fillRect(0, 0, W, H); cx.strokeStyle = '#ffffff0d'; cx.lineWidth = 1;
      for (let x = 0; x <= DW; x++) { cx.beginPath(); cx.moveTo(x * DC, 0); cx.lineTo(x * DC, H); cx.stroke(); } for (let y = 0; y <= DH; y++) { cx.beginPath(); cx.moveTo(0, y * DC); cx.lineTo(W, y * DC); cx.stroke(); }
      const g = L.g; cx.fillStyle = '#2f9e4466'; cx.fillRect(g[0] * DC, g[1] * DC, g[2] * DC, g[3] * DC); cx.fillStyle = '#b2f2bb'; cx.font = '14px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('GOAL', (g[0] + g[2] / 2) * DC, (g[1] + g[3] / 2) * DC);
      cx.strokeStyle = '#ffffff44'; cx.setLineDash([3, 3]); cx.beginPath(); cx.arc((L.s[0] + .5) * DC, (L.s[1] + .5) * DC, 11, 0, 7); cx.stroke(); cx.setLineDash([]);
      cx.strokeStyle = '#9aa5c4'; cx.lineWidth = 6; cx.lineCap = 'round'; L.seg.forEach(s => { cx.beginPath(); cx.moveTo(s[0] * DC, s[1] * DC); cx.lineTo(s[2] * DC, s[3] * DC); cx.stroke(); });
      for (const it of items) { const x = it[1] * DC, y = it[2] * DC;
        if (it[0] === 'r' || it[0] === 'l') { cx.strokeStyle = '#ff922b'; cx.lineWidth = 7; cx.beginPath(); if (it[0] === 'r') { cx.moveTo(x, y + DC); cx.lineTo(x + DC, y); } else { cx.moveTo(x, y); cx.lineTo(x + DC, y + DC); } cx.stroke(); }
        else if (it[0] === 'b') { cx.fillStyle = '#f06595'; cx.beginPath(); cx.arc(x + DC / 2, y + DC / 2, BM, 0, 7); cx.fill(); cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.stroke(); }
        else { cx.fillStyle = '#74c0fc22'; cx.fillRect(x, y - FZ * DC, DC, FZ * DC); cx.fillStyle = '#4dabf7'; cx.fillRect(x + 2, y + 6, DC - 4, DC - 12); cx.fillStyle = '#fff'; cx.font = '16px sans-serif'; cx.fillText('🌀', x + DC / 2, y + DC / 2); } }
      if (!S) { cx.strokeStyle = '#ffd43b'; cx.lineWidth = 2; cx.strokeRect(cur[0] * DC + 1, cur[1] * DC + 1, DC - 2, DC - 2); }
      const bx = S ? S.x : (L.s[0] + .5) * DC, by = S ? S.y : (L.s[1] + .5) * DC; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(bx, by, BR, 0, 7); cx.fill(); cx.strokeStyle = '#ced4da'; cx.lineWidth = 2; cx.stroke();
    }
    cv.onpointerdown = e => { const [x, y] = lpos(cv, e, W, H); cur = [Math.floor(x / DC), Math.floor(y / DC)]; toggle(cur[0], cur[1]); };
    $('#ky-go').onclick = release; $('#ky-rs').onclick = () => { if (S) release(); items = []; msg = ''; tools(); }; $('#ky-nx').onclick = () => load((li + 1) % DROP_LV.length); sel.onchange = () => { load(+sel.value); sel.blur(); };
    keys(root, (k, dn) => { if (!dn) return false;
      if (k === 'arrowleft') cur[0] = Math.max(0, cur[0] - 1); else if (k === 'arrowright') cur[0] = Math.min(DW - 1, cur[0] + 1); else if (k === 'arrowup') cur[1] = Math.max(0, cur[1] - 1); else if (k === 'arrowdown') cur[1] = Math.min(DH - 1, cur[1] + 1);
      else if (k === 'enter') toggle(cur[0], cur[1]); else if (k === ' ') release(); else if (k === 'r') { $('#ky-rs').click(); } else if (k === 'n' && done) load((li + 1) % DROP_LV.length);
      else if (k >= '1' && k <= '4') { const t = TL.filter(t => L.inv[t])[+k - 1]; if (t) { tool = t; tools(); } } else return false; return true; });
    onHide(root, () => { if (S) release(); });
    load(li);
    loop(root, dt => {
      if (S) { acc += dt; let n = 0; while (acc >= 1 / 240 && S.r === 'run' && n++ < 60) { acc -= 1 / 240; dropStep(S, L, 1 / 240); }
        if (S.r !== 'run') { if (S.r === 'win') { done = true; const s = tries <= 1 ? 3 : tries <= 3 ? 2 : 1; if (s > (best[li] || 0)) { best[li] = s; LSS('ky.drop', best); levelSelect(sel, DROP_LV.length, best, li); } msg = 'Goal! Attempts ' + tries + ' ' + starTxt(s); win(msg); const b = S; S = null; $('#ky-go').textContent = '▶ Again'; draw(); st.textContent = 'Level ' + (li + 1) + '  |  ' + msg; return; }
          S = null; msg = 'Missed. Move something and try again.'; beep([220, 150]); $('#ky-go').textContent = '▶ Release'; } }
      draw(); st.textContent = 'Level ' + (li + 1) + '/' + DROP_LV.length + '  |  Tries ' + tries + (msg ? '  |  ' + msg : '');
    });
  }

  // ---------------- 4. GRAVITY RUNNER ----------------
  function runner() {
    let S = runInit(Date.now() & 0xffff), mode = 'ready', best = LS('ky.run', 0), paused = false;
    const u = shell('ky-rn', '🏃 Gravity Runner: tap to flip gravity, dodge the spikes', RW, RH,
      '<div class="ky-row"><button class="go" id="ky-fl">🔃 FLIP</button></div><div class="txt">Tap the board, press the button, or press Space / Up / Down to flip between floor and ceiling. You speed up over time. Best is saved.</div>');
    const { root, cv, cx, st } = u;
    function flipG() { if (mode === 'ready') { mode = 'play'; paused = false; } else if (mode === 'dead') { if (performance.now() - deadAt > 500) { S = runInit(Date.now() & 0xffff); mode = 'play'; } return; } if (paused) { paused = false; return; } S.g = -S.g; S.vy = 0; beep([S.g > 0 ? 330 : 440]); }
    let deadAt = 0;
    cv.onpointerdown = e => { e.preventDefault(); flipG(); }; $('#ky-fl').onclick = flipG;
    keys(root, (k, dn) => { if (!dn) return false; if (k === ' ' || k === 'arrowup' || k === 'arrowdown' || k === 'w' || k === 's' || k === 'enter') { flipG(); return true; } return false; });
    onHide(root, () => { if (mode === 'play') paused = true; });
    const score = () => Math.floor(S.dist / 10);
    function draw(now) {
      const flash = mode === 'dead'; cx.fillStyle = '#12182b'; cx.fillRect(0, 0, RW, RH);
      cx.fillStyle = '#ffffff22'; for (let i = 0; i < 30; i++) { const x = ((i * 131 - S.dist * (0.05 + (i % 3) * .04)) % RW + RW) % RW; cx.fillRect(x, 30 + (i * 47) % 250, 2, 2); }
      cx.fillStyle = '#364163'; cx.fillRect(0, RF, RW, RH - RF); cx.fillRect(0, 0, RW, RC); cx.fillStyle = '#5c6a99'; cx.fillRect(0, RF, RW, 3); cx.fillRect(0, RC - 3, RW, 3);
      for (const o of S.obs) {
        const f = o.side === 'f'; cx.fillStyle = o.spike ? '#ff6b6b' : '#ffa94d'; cx.beginPath();
        if (o.spike) { if (f) { cx.moveTo(o.x, RF); cx.lineTo(o.x + o.w / 2, RF - o.h); cx.lineTo(o.x + o.w, RF); } else { cx.moveTo(o.x, RC); cx.lineTo(o.x + o.w / 2, RC + o.h); cx.lineTo(o.x + o.w, RC); } cx.fill(); }
        else { rrect(cx, o.x, f ? RF - o.h : RC, o.w, o.h, 6); cx.fill(); cx.fillStyle = '#ffd8a8'; cx.fillRect(o.x + 5, (f ? RF - o.h : RC) + 5, o.w - 10, 5); }
      }
      cx.save(); cx.translate(RPX + RPS / 2, S.y + RPS / 2); cx.rotate(S.alive ? (S.g > 0 ? 1 : -1) * Math.min(1, Math.abs(S.vy) / 800) * .3 : now / 90); cx.fillStyle = S.alive ? '#74c0fc' : '#fa5252'; rrect(cx, -RPS / 2, -RPS / 2, RPS, RPS, 6); cx.fill();
      cx.fillStyle = '#fff'; cx.fillRect(2, S.g > 0 ? -6 : 0, 7, 7); cx.fillStyle = '#12182b'; cx.fillRect(5, S.g > 0 ? -4 : 2, 3, 3); cx.restore();
      cx.fillStyle = '#fff'; cx.font = 'bold 22px sans-serif'; cx.textAlign = 'right'; cx.textBaseline = 'top'; cx.fillText(score() + ' m', RW - 12, RC + 8); cx.textAlign = 'center'; cx.textBaseline = 'middle';
      if (mode !== 'play' || paused) { cx.fillStyle = '#000a'; cx.fillRect(0, 90, RW, 140); cx.fillStyle = '#fff'; cx.font = 'bold 30px sans-serif';
        cx.fillText(mode === 'ready' ? 'Tap to start' : mode === 'dead' ? 'Crashed! ' + score() + ' m' : 'Paused, tap to go', RW / 2, 140); cx.font = '20px sans-serif'; cx.fillText(mode === 'dead' ? (score() >= best && score() > 0 ? '🏆 New best!' : 'Best ' + best + ' m') + '  -  tap to retry' : 'Best ' + best + ' m', RW / 2, 190); }
    }
    loop(root, (dt, now) => {
      if (mode === 'play' && !paused) { const n = Math.ceil(dt / 0.008); for (let i = 0; i < n && S.alive; i++) runStep(S, dt / n);
        if (!S.alive) { mode = 'dead'; deadAt = performance.now(); const sc = score(); if (sc > best) { best = sc; LSS('ky.run', best); } beep([250, 180, 120]); } }
      draw(now); st.textContent = (mode === 'play' ? 'Speed ' + Math.round(S.speed / 25) : 'Gravity Runner') + '  |  Best ' + best + ' m';
    });
  }

  // ---------------- 5. TOWER BALANCE ----------------
  function tower() {
    const KINDS = ['sq', 'bar', 'bar', 'flat', 'tri', 'L', 'L', 'post', 'sq'], COL = { sq: '#ff6b6b', bar: '#4dabf7', flat: '#51cf66', tri: '#ffd43b', L: '#b197fc', post: '#ff922b' };
    let S, cur, over, fall, hl, hr, fastDrop, best = LS('ky.tower', 0), placed, msg, shake = 0;
    const u = shell('ky-tw', '🏗️ Tower Balance: stack the shapes without toppling', TW, 540,
      '<div class="ky-row"><button class="ky-b" id="ky-l" aria-label="Move left">◀</button><button class="ky-b" id="ky-ro" aria-label="Rotate">⟳</button><button class="ky-b" id="ky-r" aria-label="Move right">▶</button><button class="go" id="ky-dp">⬇ Drop</button></div>'
      + '<div class="ky-row"><button class="go" id="ky-again" hidden>Play again</button></div><div class="txt">Drag or ◀ ▶ to move, tap the board or ⟳ to rotate, Drop to speed it down. Keys: arrows, Up = rotate, Down / Space = drop. Keep the weight over what holds it up!</div>');
    const { root, cv, cx, st } = u, H = 540;
    const hgt = () => Math.max(0, -tMinTop(S) / 40);
    function start() { S = tNew(); over = false; fall = []; placed = 0; msg = ''; hl = hr = fastDrop = false; $('#ky-again').hidden = true; spawn(); }
    function spawn() { const kind = KINDS[Math.floor(Math.random() * KINDS.length)], rot = kind === 'sq' ? 0 : Math.floor(Math.random() * (kind === 'tri' ? 2 : 4)) * (kind === 'tri' ? 2 : 1), prof = TPROF[kind][rot]; cur = { kind, rot, prof, fx: 2 * Math.floor(Math.random() * (TW - prof.w) / 2), oy: S.cam + 12 }; fastDrop = false; }
    const landY = (prof, ox) => { const y = tLand(S, prof, ox); return y === Infinity ? 20 - Math.max(...prof.bot) : y; };
    function setX(nx) { nx = Math.max(0, Math.min(TW - cur.prof.w, nx)); const ox = Math.round(nx); if (landY(cur.prof, ox) < cur.oy - 0.5) return false; cur.fx = nx; return true; }
    function rotate() { if (over || cur.kind === 'sq') return; const r = (cur.rot + 1) % 4, prof = TPROF[cur.kind][r], ox = Math.max(0, Math.min(TW - prof.w, Math.round(cur.fx))); if (landY(prof, ox) < cur.oy - 0.5) { shake = 8; return; } cur.rot = r; cur.prof = prof; cur.fx = ox; beep([500]); }
    function land() {
      const ox = Math.round(cur.fx), p = tPlace(S, cur.prof, ox, cur.kind);
      if (!p) { over = true; fall = [{ p: { prof: cur.prof, ox, oy: cur.oy, kind: cur.kind }, dx: 0, dy: 0, r: 0, vx: ox < 180 ? -40 : 40, vy: 0, sp: 2 }]; msg = 'Missed the base!'; return finish(); }
      const c = tCheck(S);
      if (c.fall.size) { over = true; for (const id of c.fall) { const q = S.pcs[id]; fall.push({ p: q, dx: 0, dy: 0, r: 0, vx: (q.ox + q.prof.cx < (S.pcs[q.sup[0].id].ox + S.pcs[q.sup[0].id].prof.cx) ? -1 : 1) * (30 + Math.random() * 40), vy: 0, sp: (Math.random() - .5) * 4 }); } S.pcs = S.pcs.filter(q => !c.fall.has(q.id)); msg = 'It toppled!'; return finish(); }
      placed++; beep([300 + Math.min(500, placed * 25)]); cur.tight = c.margin; spawn();
    }
    function finish() {
      const h = Math.round(hgt() * 10) / 10; if (h > best) { best = h; LSS('ky.tower', best); msg += ' New best ' + h + ' m!'; } else msg += ' Height ' + h + ' m.'; beep([250, 180, 120]); $('#ky-again').hidden = false;
    }
    let drag = null;
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, fx: cur ? cur.fx : 0, mv: false, t: performance.now() }; };
    cv.onpointermove = e => { if (!drag || over) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 5) drag.mv = true; if (drag.mv) setX(drag.fx + dx * TW / cv.getBoundingClientRect().width); };
    cv.onpointerup = () => { if (drag && !drag.mv && performance.now() - drag.t < 400) rotate(); drag = null; }; cv.onpointercancel = () => { drag = null; };
    const hold = (id, f) => { const b = $(id); b.onpointerdown = e => { e.preventDefault(); f(true); }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => f(false); };
    hold('#ky-l', v => hl = v); hold('#ky-r', v => hr = v); $('#ky-ro').onclick = rotate; $('#ky-dp').onclick = () => { fastDrop = true; }; $('#ky-again').onclick = start;
    keys(root, (k, dn) => {
      if (k === 'arrowleft' || k === 'a') { hl = dn; return true; } if (k === 'arrowright' || k === 'd') { hr = dn; return true; }
      if (!dn) return false; if (k === 'arrowup' || k === 'w') { rotate(); return true; } if (k === 'arrowdown' || k === ' ' || k === 's') { fastDrop = true; return true; } if (k === 'enter' && over) { start(); return true; } return false; });
    onHide(root, () => { hl = hr = false; });
    function draw(now) {
      const cam = S.cam; cx.fillStyle = '#7bc4ff'; const bg = cx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2b3a67'); bg.addColorStop(1, '#a5d8ff'); cx.fillStyle = bg; cx.fillRect(0, 0, TW, H);
      cx.save(); if (shake > 0) { cx.translate((Math.random() - .5) * shake, 0); shake *= .8; if (shake < .5) shake = 0; } cx.translate(0, -cam);
      cx.fillStyle = '#5eaa5a'; cx.fillRect(0, 20, TW, 4000);
      const poly = (p, ox, oy) => { cx.beginPath(); p.forEach((q, i) => i ? cx.lineTo(ox + q[0], oy + q[1]) : cx.moveTo(ox + q[0], oy + q[1])); cx.closePath(); };
      for (const p of S.pcs) { poly(p.prof.poly, p.ox, p.oy); cx.fillStyle = p.base ? '#868e96' : COL[p.kind]; cx.fill(); cx.strokeStyle = '#0006'; cx.lineWidth = 2; cx.stroke(); }
      for (const f of fall) { cx.save(); const p = f.p, mx = p.ox + p.prof.cx + f.dx, my = p.oy + p.prof.cy + f.dy; cx.translate(mx, my); cx.rotate(f.r); cx.translate(-p.prof.cx, -p.prof.cy); poly(p.prof.poly, 0, 0); cx.fillStyle = COL[p.kind]; cx.fill(); cx.strokeStyle = '#0006'; cx.lineWidth = 2; cx.stroke(); cx.restore(); }
      if (!over && cur) { const ox = Math.round(cur.fx), ly = landY(cur.prof, ox); poly(cur.prof.poly, ox, ly); cx.setLineDash([5, 5]); cx.strokeStyle = '#fff9'; cx.lineWidth = 2; cx.stroke(); cx.setLineDash([]);
        poly(cur.prof.poly, ox, cur.oy); cx.fillStyle = COL[cur.kind]; cx.fill(); cx.strokeStyle = '#fff'; cx.stroke();
        cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(ox + cur.prof.cx, cur.oy + cur.prof.cy, 3, 0, 7); cx.fill(); }
      cx.restore();
      if (over) { const i = msg.indexOf('!') + 1; cx.fillStyle = '#000a'; cx.fillRect(0, 170, TW, 110); cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.font = 'bold 26px sans-serif'; cx.fillText(msg.slice(0, i), TW / 2, 215); cx.font = '16px sans-serif'; cx.fillText(msg.slice(i).trim(), TW / 2, 250); }
    }
    start();
    loop(root, (dt, now) => {
      if (!over) {
        const mvx = (hr ? 1 : 0) - (hl ? 1 : 0); if (mvx) setX(cur.fx + mvx * 190 * dt);
        const sp = fastDrop ? 1100 : 70 + Math.min(190, placed * 7); cur.oy += sp * dt; const ly = landY(cur.prof, Math.round(cur.fx)); if (cur.oy >= ly) { cur.oy = ly; land(); }
        S.cam += (Math.min(-440, tMinTop(S) - 280) - S.cam) * Math.min(1, dt * 3);
      } else for (const f of fall) { f.vy += 700 * dt; f.dx += f.vx * dt; f.dy += f.vy * dt; f.r += f.sp * dt; const lim = 20 - (f.p.oy + f.p.prof.cy) - 20; if (f.dy > lim) { f.dy = lim; f.vy = 0; f.vx *= .9; f.sp *= .9; } }
      draw(now); st.textContent = over ? msg : 'Height ' + (Math.round(hgt() * 10) / 10) + ' m  |  Pieces ' + placed + '  |  Best ' + best + ' m';
    });
  }

  reg(5, ['🧲', 'Gravity Flip', 'Flip gravity, slide to the exit', '#7048e8', flip]);
  reg(5, ['🪐', 'Slingshot Planets', 'Bend your shot round planets', '#1971c2', orbit]);
  reg(5, ['🎱', 'Drop and Bounce', 'Place ramps, drop the ball', '#e8590c', drop]);
  reg(5, ['🏃', 'Gravity Runner', 'Flip floor and ceiling', '#c2255c', runner]);
  reg(5, ['🏗️', 'Tower Balance', 'Stack shapes, do not topple', '#2f9e44', tower]);
})();
