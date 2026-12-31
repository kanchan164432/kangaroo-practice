/* kids_n5.js: seven original games for Kangaroo Corner. Prefix n5- . Pretend items only, no money, no links, no network. */
(function () {
  const reg = (b, e) => { (window.KG = window.KG || {})[b] = ((window.KG || {})[b] || []).concat([e]); };
  const q = s => app.querySelector(s), qa = s => [...app.querySelectorAll(s)];
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const every = (f, ms) => { const id = setInterval(f, ms); timers.push(id); return id; };
  const hasRoot = id => !!document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let KH = null, KU = null;
  function keys(rootId, down, up) { // one key handler pair at a time; both remove themselves when the game is gone
    if (KH) removeEventListener('keydown', KH); if (KU) removeEventListener('keyup', KU);
    KH = e => { if (!document.getElementById(rootId)) { removeEventListener('keydown', KH); removeEventListener('keyup', KU); KH = KU = null; return; } if (e.ctrlKey || e.metaKey || e.altKey) return; if (down) down(e); };
    KU = e => { if (document.getElementById(rootId) && up) up(e); };
    addEventListener('keydown', KH); addEventListener('keyup', KU);
  }
  let LT = 0; // loop token: starting any game loop stops the previous one
  function loop(rootId, fn) {
    const my = ++LT; let last = 0;
    const f = t => { if (my !== LT || !hasRoot(rootId)) return; if (last) { N5.frames++; fn(Math.min(0.05, (t - last) / 1000)); } last = t; requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  function css() {
    if (document.getElementById('n5-style')) return;
    const s = document.createElement('style'); s.id = 'n5-style';
    s.textContent = '.n5-box{max-width:480px;margin:0 auto;text-align:center}.n5-box h1{margin:4px 0}.n5-ins{font-size:clamp(13px,3.6vw,16px);margin:4px 0 6px}'
      + '.n5-st{font-size:clamp(14px,4vw,18px);font-weight:800;min-height:24px;margin:4px 0}'
      + '.n5-cv{width:100%;max-width:420px;height:auto;display:block;margin:6px auto;border-radius:12px;touch-action:none;user-select:none;-webkit-user-select:none;background:#222}'
      + '.n5-row{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:8px 0}'
      + '.n5-b{font:inherit;font-size:clamp(16px,4.6vw,21px);min-width:52px;min-height:48px;border:0;border-radius:14px;background:#fff;box-shadow:0 4px 0 #0003;cursor:pointer;touch-action:manipulation;padding:0 14px;color:#222;user-select:none;-webkit-user-select:none}'
      + '.n5-b:active{transform:translateY(3px);box-shadow:0 1px 0 #0003}.n5-b.on{background:#ffd43b}.n5-b.dis{opacity:.5}.n5-b[disabled]{opacity:.45}'
      + '.n5-big{min-height:64px;min-width:130px;font-size:clamp(18px,5vw,24px)}'
      + '.n5-cc{position:relative;display:inline-block}.n5-cup{font-size:clamp(90px,28vw,130px);line-height:1;background:none;border:0;cursor:pointer;touch-action:manipulation;padding:4px 14px;min-height:130px;min-width:130px;transition:transform .08s;user-select:none;-webkit-user-select:none}.n5-cup:active{transform:scale(.9)}'
      + '.n5-fl{position:absolute;left:50%;top:10px;font-weight:800;font-size:20px;color:#e8590c;pointer-events:none;animation:n5-fl .7s forwards}@keyframes n5-fl{to{transform:translateY(-70px);opacity:0}}'
      + '.n5-shop{display:grid;gap:6px;margin:8px 0}.n5-up{display:flex;align-items:center;gap:8px;text-align:left;background:#fff;border-radius:12px;padding:6px 8px;box-shadow:0 2px 0 #0002;color:#222}.n5-up .e{font-size:28px;width:36px;text-align:center}.n5-up .t{flex:1;min-width:0;font-size:14px;line-height:1.25}.n5-up .t b{font-size:15px}.n5-up button{min-width:92px;min-height:44px;background:#ffe3ec}'
      + '.n5-seeds{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0}.n5-seeds .n5-b{min-width:46px;padding:0 6px;font-size:20px;line-height:1.1;min-height:52px}.n5-seeds .n5-b small{display:block;font-size:11px}'
      + '.n5-hold{flex:1;min-height:72px;font-size:clamp(17px,5vw,22px);touch-action:none}'
      + '.n5-jam{position:relative;margin:8px auto;width:min(100%,380px);aspect-ratio:1;background:#495057;border-radius:12px;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}'
      + '.n5-jc{position:absolute;display:flex;align-items:center;justify-content:center;border-radius:10px;font-size:clamp(14px,5vw,24px);color:#fff;font-weight:800;box-shadow:inset 0 -4px 0 #0004;cursor:pointer;touch-action:none;transition:left .22s,top .22s,opacity .35s;border:2px solid #fff6;box-sizing:border-box;gap:2px}'
      + '.n5-jc.out{opacity:0}.n5-jc:focus-visible{outline:3px solid #ffd43b}.n5-jc.hint{outline:4px solid #ffd43b}'
      + '.n5-lv{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:4px 0}.n5-lv .n5-b{min-width:44px;min-height:44px;padding:0 6px;font-size:15px}.n5-lv .n5-b.done{background:#b2f2bb}';
    document.head.appendChild(s);
  }
  const cvPos = (cv, e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
  const cvHtml = (id, w, h) => `<canvas id="${id}" class="n5-cv" width="${w}" height="${h}" style="aspect-ratio:${w}/${h}"></canvas>`;
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

  //#LOGIC-START
  // ---------- Beat Tiles ----------
  const NOTE = { C: 262, D: 294, E: 330, F: 349, G: 392, A: 440 };
  const BT_TUNE = 'C C G G A A G F F E E D D C G G F F E E D G G F F E E D C C G G A A G F F E E D D C'.split(' ').map(n => NOTE[n]);
  const btNote = i => BT_TUNE[i % BT_TUNE.length];
  const btSpeed = i => Math.min(430, 170 + i * 5.2);
  // ---------- Cupcake Factory ----------
  const CF_UP = [
    ['Sprinkles', '🍬', 25, 1.5, 'tap', 1], ['Whisk', '🥄', 15, 1.15, 'cps', 0.2], ['Baker', '🧑‍🍳', 100, 1.15, 'cps', 1],
    ['Oven', '🔥', 500, 1.15, 'cps', 6], ['Mixer', '🌀', 3000, 1.15, 'cps', 30], ['Bakery', '🏪', 16000, 1.15, 'cps', 150],
    ['Factory', '🏭', 90000, 1.15, 'cps', 900], ['Rocket oven', '🚀', 600000, 1.15, 'cps', 6000], ['Moon kitchen', '🌙', 4e6, 1.15, 'cps', 40000], ['Time oven', '⏳', 3e7, 1.15, 'cps', 300000]
  ];
  const cfPrice = (u, n) => Math.ceil(u[2] * Math.pow(u[3], n));
  const cfCps = own => CF_UP.reduce((s, u, i) => s + (u[4] === 'cps' ? u[5] * (own[i] || 0) : 0), 0);
  const cfTap = own => 1 + (own[0] || 0) * CF_UP[0][5];
  function cfFmt(n) {
    if (!isFinite(n)) return '0'; if (n < 0) n = 0;
    if (n < 1000) return n < 10 && n % 1 ? (Math.floor(n * 10) / 10).toFixed(1) : String(Math.floor(n));
    const S = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No']; let i = -1;
    while (n >= 1000 && i < S.length - 1) { n /= 1000; i++; }
    return (n >= 100 ? Math.floor(n) : n >= 10 ? Math.floor(n * 10) / 10 : Math.floor(n * 100) / 100) + S[i];
  }
  // ---------- Garden Defence ----------
  const GD_P = {
    sun: { e: '🌻', n: 'Sunflower', cost: 50, hp: 100, rc: 3 }, pea: { e: '🌱', n: 'Pea shooter', cost: 100, hp: 100, rc: 3.5, dmg: 20, cd: 1.5 },
    twin: { e: '🌿', n: 'Twin shooter', cost: 200, hp: 100, rc: 5, dmg: 20, cd: 1.5 }, ice: { e: '❄️', n: 'Frost flower', cost: 175, hp: 100, rc: 5, dmg: 15, cd: 1.5 },
    nut: { e: '🌰', n: 'Nut wall', cost: 50, hp: 700, rc: 10 }, bomb: { e: '🍒', n: 'Cherry pop', cost: 150, hp: 50, rc: 18 }
  };
  const GD_B = { worm: { e: '🐛', hp: 100, sp: 0.28, dps: 22 }, lady: { e: '🐞', hp: 90, sp: 0.5, dps: 18 }, snail: { e: '🐌', hp: 230, sp: 0.18, dps: 22 }, beetle: { e: '🪲', hp: 430, sp: 0.25, dps: 30 } };
  function gdWaves(level) {
    const out = [];
    for (let w = 0; w < 3; w++) {
      const pool = level === 1 ? (w === 0 ? ['worm'] : ['worm', 'lady']) : level === 2 ? ['worm', 'lady', 'snail'] : ['worm', 'lady', 'snail', 'beetle'];
      const r = rng(level * 977 + w * 131 + 7), n = 4 + 2 * level + 3 * w, sp = Math.max(1.6, 5 - level * 0.5 - w * 0.4), arr = []; let t = 1;
      for (let k = 0; k < n; k++) { t += sp * (0.6 + r() * 0.8); arr.push({ t, row: Math.floor(r() * 5), type: pool[Math.floor(r() * pool.length)] }); }
      out.push(arr);
    }
    return out;
  }
  // ---------- Hill Rider ----------
  const HR = { L: 20, R: 9, hh: 20, g: 900, K: 400, C: 26, A: 420, B: 900, D: 0.6, I: 300, tilt: 12 };
  function hrNoise(seed, i) { let h = Math.imul((i | 0) ^ (seed | 0), 0x45d9f3b); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  function hrSmooth(seed, x) { const i = Math.floor(x), f = x - i, u = (1 - Math.cos(f * Math.PI)) / 2; return hrNoise(seed, i) * (1 - u) + hrNoise(seed, i + 1) * u; }
  function hrGround(seed, x) {
    const ramp = clamp((x - 120) / 260, 0, 1) * Math.min(1, 0.4 + x / 9000);
    return 190 - ramp * ((hrSmooth(seed, x / 190) - 0.5) * 70 + (hrSmooth(seed + 7, x / 62) - 0.5) * 18);
  }
  function hrNew(seed) { const x = 70, y = hrGround(seed, x) - HR.R - 2; return { x, y, a: 0, vx: 0, vy: 0, w: 0, fuel: 100, dead: '', wheel: 0, started: false, air: 0, still: 0 }; }
  function hrStep(S, gas, brake, dt, seed) {
    if (S.dead) return;
    const n = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / n, engine = S.fuel > 0;
    if (gas && engine) S.started = true;
    for (let k = 0; k < n; k++) {
      let ax = 0, ay = HR.g, aw = 0, touch = 0; const ca = Math.cos(S.a), sa = Math.sin(S.a);
      for (const s of [-1, 1]) {
        const ox = s * HR.L * ca, oy = s * HR.L * sa, wx = S.x + ox, wy = S.y + oy, gy = hrGround(seed, wx), pen = wy + HR.R - gy;
        if (pen <= 0) continue; touch++;
        const sl = (hrGround(seed, wx + 2) - hrGround(seed, wx - 2)) / 4, nm = Math.hypot(1, sl), tx = 1 / nm, ty = sl / nm, nx = sl / nm, ny = -1 / nm;
        const wvx = S.vx - S.w * oy, wvy = S.vy + S.w * ox, vn = wvx * nx + wvy * ny, vt = wvx * tx + wvy * ty;
        const fn = Math.max(0, HR.K * Math.min(pen, 14) - HR.C * vn);
        let ft = -HR.D * vt;
        if (gas && engine) ft += HR.A / 2; if (brake) ft -= clamp(vt * 10, -HR.B / 2, HR.B / 2);
        const fx = fn * nx + ft * tx, fy = fn * ny + ft * ty;
        ax += fx; ay += fy; aw += (ox * fy - oy * fx) / HR.I;
      }
      if (touch === 0) { aw += (brake ? HR.tilt : 0) - (gas && engine ? HR.tilt : 0); S.air += h; } else { S.air = 0; aw += (brake ? 2 : 0) - (gas && engine ? 3 : 0); }
      S.vx += ax * h; S.vy += ay * h; S.w += aw * h; S.w *= Math.exp(-0.5 * h);
      S.vx = clamp(S.vx, -900, 900); S.vy = clamp(S.vy, -1500, 1500); S.w = clamp(S.w, -14, 14);
      S.x += S.vx * h; S.y += S.vy * h; S.a += S.w * h; S.wheel += S.vx * h / HR.R;
      if (S.a > Math.PI) S.a -= 2 * Math.PI; else if (S.a < -Math.PI) S.a += 2 * Math.PI;
      for (const p of [[0, -HR.hh], [-HR.L * 0.7, -HR.hh + 4], [HR.L * 0.7, -HR.hh + 4]]) {
        const rx = S.x + p[0] * Math.cos(S.a) - p[1] * Math.sin(S.a), ry = S.y + p[0] * Math.sin(S.a) + p[1] * Math.cos(S.a);
        if (ry > hrGround(seed, rx) - 1) { S.dead = 'flip'; return; }
      }
    }
    if (S.started) S.fuel = Math.max(0, S.fuel - (gas && engine ? 8 : 0.7) * dt);
    if (S.fuel <= 0 && Math.abs(S.vx) < 8) { S.still += dt; if (S.still > 1.5) S.dead = 'fuel'; } else S.still = 0;
  }
  const hrCoin = (seed, k) => hrNoise(seed + 99, k) > 0.42 ? { x: 300 + k * 64, y: hrGround(seed, 300 + k * 64) - 32 - hrNoise(seed + 5, k) * 14 } : null;
  const hrCan = (seed, j) => { const x = 700 + j * 850 + hrNoise(seed + 33, j) * 220; return { x, y: hrGround(seed, x) - 30 }; };
  // ---------- Rail Runner ----------
  function rrPattern(r, diff) { // obstacles for one row: never blocks all three lanes
    const k = r() < 0.25 + diff * 0.35 ? 2 : 1, lanes = [0, 1, 2].sort(() => r() - 0.5).slice(0, k), types = diff < 0.2 ? ['L', 'H', 'B'] : ['L', 'H', 'B', 'L', 'H'];
    return lanes.map(l => ({ lane: l, type: types[Math.floor(r() * types.length)] }));
  }
  // ---------- Beat Jumper ----------
  const BJ = { W: 0.8, g: 70, v0: 19, padv: 27 };
  const BJ_LV = [{ name: 'Warm up', speed: 8, len: 150, col: ['#364fc7', '#4dabf7'], gap: 3, spike: 2, pad: 0 }, { name: 'Neon road', speed: 9, len: 200, col: ['#862e9c', '#e599f7'], gap: 3, spike: 2, pad: 1 },
    { name: 'Sky bridge', speed: 10, len: 250, col: ['#0b7285', '#66d9e8'], gap: 3, spike: 2, pad: 1 }, { name: 'Fire dance', speed: 11, len: 300, col: ['#c92a2a', '#ffa94d'], gap: 4, spike: 3, pad: 1 }];
  function bjGen(li) {
    const d = BJ_LV[li], r = rng(2468 + li * 911), jd = d.speed * 2 * BJ.v0 / BJ.g, tot = d.len + 24;
    const H = Array(tot).fill(0), S = Array(tot).fill(0), P = Array(tot).fill(0), groups = [], cps = []; let pos = 16;
    while (pos < d.len - 10) {
      const t = r(), g = { s: pos, e: pos + 1, kind: 'spike' };
      if (t < 0.34) { const w = 1 + Math.floor(r() * Math.min(d.spike, 3)); for (let i = 0; i < w; i++) S[pos + i] = 1; g.e = pos + w; }
      else if (t < 0.58) { const w = 2 + Math.floor(r() * (d.gap - 1)); for (let i = 0; i < w; i++) H[pos + i] = -1; g.e = pos + w; g.kind = 'gap'; }
      else if (t < 0.8) { const w = 2 + Math.floor(r() * 3); for (let i = 0; i < w; i++) H[pos + i] = 1; g.e = pos + w; g.kind = 'block'; }
      else if (d.pad && t < 0.92) { P[pos] = 1; const w = 4; for (let i = 0; i < w; i++) H[pos + 2 + i] = -1; g.e = pos + 2 + w; g.kind = 'pad'; }
      else { S[pos] = 1; S[pos + 5] = 1; g.e = pos + 6; g.kind = 'double'; }
      groups.push(g);
      const sp = jd + 2.2 + r() * 2.5 + (3 - li) * 0.9; cps.push(Math.floor(g.e + sp / 2)); pos = Math.ceil(g.e + sp);
    }
    return { H, S, P, len: d.len, speed: d.speed, groups, cps, jumpDist: jd };
  }
  const bjNew = cp => ({ x: cp || 0, y: 0, vy: 0, on: true, dead: '', won: false });
  function bjStep(Pl, lv, held, dt) {
    if (Pl.dead || Pl.won) return;
    Pl.x += lv.speed * dt;
    const x0 = Pl.x, x1 = Pl.x + BJ.W, i0 = Math.floor(x0 + 0.05), i1 = Math.floor(x1 - 0.05);
    if (Pl.on && held) { Pl.vy = BJ.v0; Pl.on = false; }
    const hOf = i => (i < 0 || lv.H[i] === undefined) ? 0 : lv.H[i];
    const fc = hOf(Math.floor(x1 - 0.05)); if (fc > Pl.y + 0.3) { Pl.dead = 'wall'; return; }
    Pl.vy -= BJ.g * dt; const ny = Pl.y + Pl.vy * dt; let gh = -Infinity;
    for (let i = i0; i <= i1; i++) { const h = hOf(i); if (h >= 0 && h > gh) gh = h; }
    if (gh > -Infinity && Pl.vy <= 0 && ny <= gh && Pl.y >= gh - 0.35) { Pl.y = gh; Pl.vy = 0; Pl.on = true; } else { Pl.y = ny; Pl.on = false; }
    if (Pl.y < -3) { Pl.dead = 'fell'; return; }
    for (let i = Math.floor(x0 + 0.1); i <= Math.floor(x1 - 0.1); i++) {
      if (lv.S[i] && Pl.y < hOf(i) + 0.5 && x1 - 0.1 > i + 0.2 && x0 + 0.1 < i + 0.8) { Pl.dead = 'spike'; return; }
      if (lv.P[i] && Pl.y <= hOf(i) + 0.25 && Pl.on) { Pl.vy = BJ.padv; Pl.on = false; Pl.y += 0.02; }
    }
    if (Pl.x >= lv.len) Pl.won = true;
  }
  // ---------- Jam Out ----------
  const JAM_N = 6;
  // each level: cars as "row column length H/V facing(+/-)", then the fewest moves (found by a breadth-first search)
  const JAM_LEVELS = [
    ['333H- 222H- 532H+ 242H+', 4],
    ['102H+ 502H- 532H- 052V-', 4],
    ['402H+ 242H- 353V- 102V+', 5],
    ['002H+ 433H- 032V+ 312V- 252V+', 6],
    ['403H+ 033V+ 003V+ 242H- 452V-', 6],
    ['213H+ 022V- 242V+ 423H- 312V-', 6],
    ['012H+ 212V- 132V+ 433H+ 242H- 042V+', 7],
    ['312H- 412V- 142V+ 102H+ 523H- 452V-', 7],
    ['222V+ 022H+ 522H+ 442V- 142H+ 232H-', 7],
    ['442H- 533H+ 132H+ 332V- 152V+ 222H+ 312V+', 9],
    ['112H- 142V+ 503H+ 312V- 423H- 203H+ 302V-', 8],
    ['103V- 312H+ 132H+ 222H- 352V+ 332V- 112V+', 8],
    ['142H- 112V+ 442V- 132V- 412H+ 242V- 402V- 122V+', 10],
    ['203V+ 113V- 523H+ 022V+ 353V- 502H+ 423H+ 042H-', 9],
    ['342V+ 502H+ 223H- 042H- 032V+ 213V+ 353V- 323V-', 11],
    ['202H- 333V- 023V+ 233H- 342V+ 512H+ 002H+ 412H+ 452V+', 11],
    ['342V- 102V- 413H+ 142H- 032V+ 322H+ 533H- 113V+ 512H-', 11],
    ['402H- 233H- 042H- 512H- 222V+ 423H+ 353V- 132H- 022V-', 10],
    ['032V+ 442V- 352V- 102V+ 322H- 302V+ 422V- 502H+ 112V- 143V-', 11],
    ['432V- 032V- 102H+ 153V- 212V- 323H- 022V+ 042H- 452V- 512H+', 13],
    ['012V+ 202H+ 542H- 303H+ 512H- 132V+ 432V+ 332H+ 252V+ 402V-', 11],
    ['043V+ 333V- 103H+ 442H- 212V+ 032V- 322V+ 222H+ 012H+ 542H- 152V-', 12],
    ['152V- 133V- 423H+ 023V- 102V- 042V+ 212V- 012V- 353V- 412V- 302V-', 11],
    ['213V- 202V+ 033V+ 342H- 142V+ 433H+ 102H+ 022V+ 532H- 222V+ 512H-', 12]
  ];
  const jamParse = s => s.split(' ').map(t => ({ r: +t[0], c: +t[1], len: +t[2], o: t[3], f: t[4] === '+' ? 1 : -1 }));
  const jamStart = cars => cars.map(c => c.o === 'H' ? c.c : c.r);
  function jamOcc(cars, pos) { const g = Array(JAM_N * JAM_N).fill(-1); cars.forEach((c, i) => { if (pos[i] < 0) return; for (let k = 0; k < c.len; k++) g[(c.o === 'H' ? c.r : pos[i] + k) * JAM_N + (c.o === 'H' ? pos[i] + k : c.c)] = i; }); return g; }
  function jamMove(cars, pos, i, dir) { // slide car i as far as it can go; -9 means it drove out of the exit
    const c = cars[i], g = jamOcc(cars, pos); let p = pos[i];
    for (;;) {
      const front = dir > 0 ? p + c.len : p - 1;
      if (front < 0 || front >= JAM_N) { if (dir === c.f) return -9; break; }
      if (g[(c.o === 'H' ? c.r : front) * JAM_N + (c.o === 'H' ? front : c.c)] >= 0) break;
      p += dir;
    }
    return p;
  }
  function jamSolve(cars, pos0, cap) { // breadth-first search; returns the shortest list of [car, direction] or null
    const n = cars.length, key = p => p.join(','), seen = new Map([[key(pos0), null]]); let fr = [pos0]; cap = cap || 60000;
    while (fr.length) {
      const nx = [];
      for (const pos of fr) {
        if (pos.every(v => v < 0)) { const path = []; let k = key(pos); while (seen.get(k)) { const s = seen.get(k); path.push(s.m); k = s.from; } return path.reverse(); }
        for (let i = 0; i < n; i++) { if (pos[i] < 0) continue; for (const dir of [cars[i].f, -cars[i].f]) { const np = jamMove(cars, pos, i, dir); if (np === pos[i]) continue; const s = pos.slice(); s[i] = np; const k = key(s); if (!seen.has(k)) { seen.set(k, { from: key(pos), m: [i, dir] }); nx.push(s); } } }
        if (seen.size > cap) return null;
      }
      fr = nx;
    }
    return null;
  }
  window.N5 = { frames: 0, btNote, btSpeed, cfFmt, cfPrice, cfCps, cfTap, CF_UP, gdWaves, GD_P, GD_B, hrNew, hrStep, hrGround, hrCoin, hrCan, rrPattern, bjGen, bjNew, bjStep, BJ, BJ_LV, JAM_LEVELS, jamParse, jamStart, jamMove, jamSolve, rng };
  //#LOGIC-END
  const N5 = window.N5;

  // ===== 1. Beat Tiles
  function beatTiles(mode0) {
    clearTimers(); css();
    const CW = 320, CH = 480, H = 120, LW = 80, mode = mode0 === 'endless' ? 'endless' : 'classic', total = mode === 'classic' ? 50 : Infinity;
    app.innerHTML = `<div class="n5-box" id="n5-bt"><h1>Beat Tiles 🎹</h1><div class="n5-ins">Tap the dark tile in each row, from the bottom up. Every tap plays a note of a tune. Do not touch a white tile and do not let a dark one slip past! Keys: D F J K.</div><div class="n5-st" id="n5-bts"></div>${cvHtml('n5-btc', CW, CH)}<div class="n5-row"><button class="n5-b ${mode === 'classic' ? 'on' : ''}" id="n5-btm1" type="button">Classic 50</button><button class="n5-b ${mode === 'endless' ? 'on' : ''}" id="n5-btm2" type="button">Endless</button><button class="n5-b" id="n5-btr" type="button">🔄 Restart</button></div></div>`;
    const cv = q('#n5-btc'), cx = cv.getContext('2d'); let rows = [], nx = 0, off = 0, phase = 'idle', flash = null, awarded = false;
    const rr = rng(Date.now() & 0xffff), ensure = () => { while (rows.length < nx + 8) rows.push(Math.floor(rr() * 4)); }; ensure();
    const st = () => { q('#n5-bts').textContent = phase === 'over' ? `Missed! You tapped ${nx} tiles.` : phase === 'won' ? `🏆 All ${total} tiles!` : `Tiles ${nx}${total < Infinity ? ' / ' + total : ''}`; };
    const tap = lane => {
      if (phase === 'over' || phase === 'won') return;
      if (lane === rows[nx]) { beep([btNote(nx)]); nx++; ensure(); if (phase === 'idle') phase = 'play';
        if (nx >= total) { phase = 'won'; win('You tapped all 50 tiles!'); } else if (nx === 50 && !awarded) { awarded = true; win('Fifty tiles in a row!'); } }
      else if (phase === 'play') { phase = 'over'; flash = lane; beep([150, 100]); }
      st();
    };
    const draw = () => {
      cx.fillStyle = '#fff'; cx.fillRect(0, 0, CW, CH);
      for (let i = Math.max(0, nx - 2); i < nx + 6 && i < total; i++) {
        const top = CH - H * (i + 1) + off, l = rows[i];
        cx.fillStyle = '#dee2e6'; for (let k = 1; k < 4; k++) cx.fillRect(k * LW - 1, top, 2, H); cx.fillRect(0, top + H - 1, CW, 2);
        cx.fillStyle = i < nx ? '#a5d8ff' : (i === total - 1 ? '#fab005' : '#212529'); cx.fillRect(l * LW + 2, top + 2, LW - 4, H - 4);
        cx.fillStyle = '#fff'; cx.font = 'bold 22px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
        if (i === 0 && phase === 'idle') cx.fillText('START', l * LW + LW / 2, top + H / 2); if (i === total - 1 && i >= nx) cx.fillText('🏁', l * LW + LW / 2, top + H / 2);
      }
      if (flash !== null) { cx.fillStyle = '#ff6b6bcc'; cx.fillRect(flash * LW, 0, LW, CH); }
      cx.fillStyle = '#00000055'; cx.font = 'bold 40px sans-serif'; cx.textAlign = 'center'; cx.fillText(String(nx), CW / 2, 40);
      if (phase === 'over') { cx.fillStyle = '#000a'; cx.fillRect(0, CH / 2 - 50, CW, 100); cx.fillStyle = '#fff'; cx.font = 'bold 28px sans-serif'; cx.fillText('Missed! Press Restart', CW / 2, CH / 2); }
    };
    loop('n5-bt', dt => {
      if (phase === 'play') { off += btSpeed(nx) * dt; if (off > H * (nx + 1) + 4) { phase = 'over'; flash = rows[nx]; beep([150, 100]); st(); } }
      draw();
    });
    cv.addEventListener('pointerdown', e => { e.preventDefault(); tap(clamp(Math.floor(cvPos(cv, e)[0] / LW), 0, 3)); });
    keys('n5-bt', e => { const l = { d: 0, f: 1, j: 2, k: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 }[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (l !== undefined) { e.preventDefault(); tap(l); } });
    q('#n5-btr').onclick = () => beatTiles(mode); q('#n5-btm1').onclick = () => beatTiles('classic'); q('#n5-btm2').onclick = () => beatTiles('endless');
    N5.bt = () => ({ rows, nx, phase, tap, off });
    st(); draw();
  }

  // ===== 2. Cupcake Factory
  function cupcakeFactory(fresh) {
    clearTimers(); css();
    const KEY = 'n5.cupcake.v1'; let sv = fresh === true ? null : lsGet(KEY, null);
    if (!sv || !Array.isArray(sv.o) || !isFinite(sv.c) || !isFinite(sv.t)) sv = { c: 0, t: 0, o: [], ms: 0 };
    let cup = Math.max(0, +sv.c), tot = Math.max(0, +sv.t), own = CF_UP.map((u, i) => Math.max(0, Math.floor(+sv.o[i] || 0))), ms = +sv.ms || 0, armed = false;
    const MS = [1000, 1e5, 1e7, 1e9];
    app.innerHTML = `<div class="n5-box" id="n5-cf"><h1>Cupcake Factory 🧁</h1><div class="n5-ins">Tap the cupcake to bake. Spend cupcakes on upgrades that bake for you. Pretend cupcakes only. Your game saves on this device.</div><div class="n5-st" style="font-size:clamp(22px,7vw,34px)" id="n5-cfc"></div><div class="n5-st" id="n5-cfp"></div><div class="n5-cc" id="n5-cfw"><button class="n5-cup" id="n5-cfb" type="button" aria-label="Bake a cupcake">🧁</button></div><div class="n5-shop" id="n5-cfs"></div><div class="n5-row"><button class="n5-b" id="n5-cfr" type="button">🗑️ Reset</button><span id="n5-cfv" style="font-size:13px"></span></div></div>`;
    const shop = q('#n5-cfs');
    shop.innerHTML = CF_UP.map((u, i) => `<div class="n5-up"><div class="e">${u[1]}</div><div class="t"><b>${u[0]}</b> <span id="n5-cfo${i}"></span><br><span id="n5-cfe${i}"></span></div><button class="n5-b" data-u="${i}" type="button"></button></div>`).join('');
    const save = () => { lsSet(KEY, { c: cup, t: tot, o: own, ms }); const v = q('#n5-cfv'); if (v) v.textContent = 'Saved ✔'; };
    const ui = () => {
      if (!hasRoot('n5-cf')) return; q('#n5-cfc').textContent = '🧁 ' + cfFmt(cup); q('#n5-cfp').textContent = `${cfFmt(cfCps(own))} per second  ·  ${cfFmt(cfTap(own))} per tap`;
      CF_UP.forEach((u, i) => { const p = cfPrice(u, own[i]), b = q(`[data-u="${i}"]`); b.textContent = '🧁 ' + cfFmt(p); b.classList.toggle('dis', cup < p); q('#n5-cfo' + i).textContent = 'x' + own[i];
        q('#n5-cfe' + i).textContent = u[4] === 'tap' ? `+${u[5]} per tap each` : `+${cfFmt(u[5])} per second each`; });
    };
    const gain = n => { cup += n; tot += n; while (ms < MS.length && tot >= MS[ms]) { ms++; win(cfFmt(MS[ms - 1]) + ' cupcakes baked!'); } };
    q('#n5-cfb').onclick = () => { const n = cfTap(own); gain(n); beep([500 + Math.floor(Math.random() * 200)]); const f = document.createElement('span'); f.className = 'n5-fl'; f.style.marginLeft = (Math.random() * 60 - 30) + 'px'; f.textContent = '+' + cfFmt(n); q('#n5-cfw').appendChild(f); later(() => f.remove(), 750); ui(); };
    shop.onclick = e => { const b = e.target.closest('[data-u]'); if (!b) return; const i = +b.dataset.u, p = cfPrice(CF_UP[i], own[i]); if (cup < p) { beep([160]); return; } cup -= p; own[i]++; beep([440, 660]); save(); ui(); };
    q('#n5-cfr').onclick = () => { const b = q('#n5-cfr'); if (!armed) { armed = true; b.textContent = 'Tap again to erase everything'; later(() => { armed = false; if (hasRoot('n5-cf')) b.textContent = '🗑️ Reset'; }, 3000); return; } try { localStorage.removeItem(KEY); } catch (e) {} cupcakeFactory(true); };
    every(() => { if (!hasRoot('n5-cf')) return; gain(cfCps(own) / 10); ui(); }, 100);
    every(() => { if (hasRoot('n5-cf')) save(); }, 5000);
    N5.cf = () => ({ cup: () => cup, own, gain, save });
    ui();
  }

  // ===== 3. Garden Defence
  function gardenDefence(level0) {
    clearTimers(); css();
    const CW = 360, CH = 240, CWD = 40, RH = 48, R = 5, C = 9, ORDER = ['sun', 'pea', 'twin', 'ice', 'nut', 'bomb', 'dig'];
    let S, unlocked = +(lsGet('n5.gd.unlocked', 1)) || 1;
    app.innerHTML = `<div class="n5-box" id="n5-gd"><h1>Garden Defence 🌻</h1><div class="n5-ins">Friendly bugs march in from the right and nibble your plants. Pick a defender, tap the lawn to plant it with sun points. Stop every bug in 3 waves! Keys: 1 to 7, arrows, Enter.</div><div class="n5-st" id="n5-gds"></div>${cvHtml('n5-gdc', CW, CH)}<div class="n5-seeds" id="n5-gdp"></div><div class="n5-row"><button class="n5-b" id="n5-gdg" type="button">▶ Start</button><button class="n5-b" id="n5-gdr" type="button">🔄 Restart</button></div><div class="n5-lv" id="n5-gdl"></div></div>`;
    const cv = q('#n5-gdc'), cx = cv.getContext('2d');
    const init = lv => { S = { lv, sun: 150, pl: Array.from({ length: R }, () => Array(C).fill(null)), bugs: [], peas: [], fx: [], waves: gdWaves(lv), wave: 0, wt: 0, qu: [], phase: 'ready', gap: 0, lives: 3, sky: 6, sel: 'pea', cur: [2, 1], kb: false, cd: {} }; ORDER.forEach(k => S.cd[k] = 0); };
    init(Math.min(+level0 || 1, 3));
    const seeds = () => {
      q('#n5-gdp').innerHTML = ORDER.map(k => { const p = GD_P[k]; return `<button class="n5-b ${S.sel === k ? 'on' : ''} ${p && (S.sun < p.cost || S.cd[k] > 0) ? 'dis' : ''}" data-k="${k}" type="button" aria-label="${p ? p.n : 'Dig up'}">${p ? p.e : '⛏️'}<small>${p ? p.cost : 'dig'}</small></button>`; }).join('');
      qa('[data-k]').forEach(b => b.onclick = () => { S.sel = b.dataset.k; seeds(); });
      q('#n5-gdl').innerHTML = [1, 2, 3].map(l => `<button class="n5-b ${S.lv === l ? 'on' : ''} ${l < unlocked ? 'done' : ''}" data-l="${l}" type="button" ${l > unlocked ? 'disabled' : ''}>Level ${l}</button>`).join('');
      qa('[data-l]').forEach(b => b.onclick = () => gardenDefence(+b.dataset.l));
    };
    const status = () => { q('#n5-gds').textContent = `Level ${S.lv}/3  ·  Wave ${Math.min(S.wave + 1, 3)}/3  ·  ☀️ ${Math.floor(S.sun)}  ·  🏡 ${'❤️'.repeat(Math.max(0, S.lives))}`; };
    const plant = (r, c) => {
      if (S.phase === 'won' || S.phase === 'lost') return;
      if (S.sel === 'dig') { if (S.pl[r][c]) { S.sun += Math.floor(GD_P[S.pl[r][c].t].cost / 2); S.pl[r][c] = null; beep([300]); } return; }
      const p = GD_P[S.sel]; if (S.pl[r][c] || S.sun < p.cost || S.cd[S.sel] > 0) { beep([160]); return; }
      S.sun -= p.cost; S.cd[S.sel] = p.rc; S.pl[r][c] = { t: S.sel, hp: p.hp, cd: p.cd ? p.cd * 0.4 : 0, fuse: S.sel === 'bomb' ? 0.9 : 0, sunT: 6 }; beep([520]); seeds();
    };
    const startWave = () => { S.qu = S.waves[S.wave].slice(); S.wt = 0; S.phase = 'play'; };
    const spawn = b => { const t = GD_B[b.type]; S.bugs.push({ row: b.row, type: b.type, x: 9.3, hp: t.hp, max: t.hp, slow: 0 }); };
    const fx = (x, y, t) => S.fx.push({ x, y, t, life: 1 });
    const step = dt => {
      Object.keys(S.cd).forEach(k => { if (S.cd[k] > 0) S.cd[k] = Math.max(0, S.cd[k] - dt); });
      if (S.phase === 'ready' || S.phase === 'won' || S.phase === 'lost') return;
      S.sky -= dt; if (S.sky <= 0) { S.sky = 9; S.sun += 25; fx(rnd(8) + 0.5, 0.4, '+25☀️'); }
      if (S.phase === 'gap') { S.gap -= dt; if (S.gap <= 0) startWave(); } else {
        S.wt += dt; while (S.qu.length && S.qu[0].t <= S.wt) spawn(S.qu.shift());
        if (!S.qu.length && !S.bugs.length) {
          if (S.wave >= 2) { S.phase = 'won'; if (S.lv >= unlocked && S.lv < 3) { unlocked = S.lv + 1; lsSet('n5.gd.unlocked', unlocked); } win(S.lv >= 3 ? 'You saved the whole garden!' : 'Level ' + S.lv + ' complete!'); q('#n5-gdg').textContent = S.lv >= 3 ? '🔁 Play level 1' : '▶ Next level'; seeds(); }
          else { S.wave++; S.phase = 'gap'; S.gap = 4; }
        }
      }
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        const p = S.pl[r][c]; if (!p) continue;
        if (p.t === 'sun') { p.sunT -= dt; if (p.sunT <= 0) { p.sunT = 10; S.sun += 25; fx(c + 0.5, r, '+25☀️'); } }
        else if (p.t === 'bomb') { p.fuse -= dt; if (p.fuse <= 0) { S.bugs.forEach(b => { if (Math.abs(b.row - r) <= 1 && Math.abs(b.x - (c + 0.5)) < 1.6) b.hp -= 300; }); S.pl[r][c] = null; fx(c + 0.5, r, '💥'); beep([200, 150, 100]); } }
        else if (GD_P[p.t].dmg) {
          p.cd -= dt; if (p.cd <= 0 && S.bugs.some(b => b.row === r && b.x > c + 0.4 && b.x < 9.6)) { p.cd = GD_P[p.t].cd; const d = GD_P[p.t].dmg; S.peas.push({ r, x: c + 0.8, d, ice: p.t === 'ice' }); if (p.t === 'twin') S.peas.push({ r, x: c + 0.2, d, ice: false }); }
        }
      }
      S.peas.forEach(p => { p.x += 5 * dt; const b = S.bugs.find(b => b.row === p.r && b.hp > 0 && Math.abs(b.x - p.x) < 0.35); if (b) { b.hp -= p.d; if (p.ice) b.slow = 3; p.dead = true; } });
      S.peas = S.peas.filter(p => !p.dead && p.x < 9.8);
      S.bugs.forEach(b => {
        const t = GD_B[b.type]; b.slow = Math.max(0, b.slow - dt); const cell = Math.floor(b.x - 0.2), pl = cell >= 0 && cell < C ? S.pl[b.row][cell] : null;
        if (pl && pl.t !== 'bomb') { pl.hp -= t.dps * dt; if (pl.hp <= 0) S.pl[b.row][cell] = null; } else b.x -= t.sp * (b.slow > 0 ? 0.5 : 1) * dt;
        if (b.x < 0.15 && b.hp > 0) { b.hp = -1; S.lives--; beep([200, 120]); if (S.lives <= 0) S.phase = 'lost'; }
      });
      S.bugs = S.bugs.filter(b => b.hp > 0);
      S.fx.forEach(f => f.life -= dt * 1.2); S.fx = S.fx.filter(f => f.life > 0);
    };
    const draw = () => {
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { cx.fillStyle = (r + c) % 2 ? '#74c14a' : '#66b13d'; cx.fillRect(c * CWD, r * RH, CWD, RH); }
      cx.textAlign = 'center'; cx.textBaseline = 'middle';
      if (S.kb) { cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.strokeRect(S.cur[1] * CWD + 2, S.cur[0] * RH + 2, CWD - 4, RH - 4); }
      cx.font = '26px serif';
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const p = S.pl[r][c]; if (!p) continue; const P = GD_P[p.t]; cx.fillText(P.e, c * CWD + CWD / 2, r * RH + RH / 2 + 2); if (p.hp < P.hp) { cx.fillStyle = '#e03131'; cx.fillRect(c * CWD + 6, r * RH + RH - 7, (CWD - 12) * p.hp / P.hp, 4); } }
      S.bugs.forEach(b => { const x = b.x * CWD, y = b.row * RH + RH / 2 + 2; cx.font = '26px serif'; cx.fillText(GD_B[b.type].e, x, y); if (b.slow > 0) { cx.font = '12px serif'; cx.fillText('❄️', x, y - 18); } if (b.hp < b.max) { cx.fillStyle = '#111'; cx.fillRect(x - 14, y + 15, 28, 4); cx.fillStyle = '#fab005'; cx.fillRect(x - 14, y + 15, 28 * b.hp / b.max, 4); } });
      S.peas.forEach(p => { cx.fillStyle = p.ice ? '#a5d8ff' : '#2b8a3e'; cx.beginPath(); cx.arc(p.x * CWD, p.r * RH + RH / 2 - 4, 5, 0, 7); cx.fill(); });
      cx.font = 'bold 14px sans-serif'; S.fx.forEach(f => { cx.globalAlpha = Math.max(0, f.life); cx.fillStyle = '#fff'; cx.fillText(f.t, f.x * CWD, f.y * RH + RH / 2 - (1 - f.life) * 30); cx.globalAlpha = 1; });
      const msg = S.phase === 'ready' ? 'Plant defenders, then press Start' : S.phase === 'gap' ? 'Wave ' + (S.wave + 1) + ' is coming...' : S.phase === 'won' ? (S.lv >= 3 ? 'Garden saved! 🎉' : 'Level complete! 🎉') : S.phase === 'lost' ? 'The bugs got in. Press Restart' : '';
      if (msg) { cx.fillStyle = '#000a'; cx.fillRect(0, CH / 2 - 22, CW, 44); cx.fillStyle = '#fff'; cx.font = 'bold 20px sans-serif'; cx.fillText(msg, CW / 2, CH / 2); }
    };
    let sc = 0;
    loop('n5-gd', dt => { step(dt); draw(); sc += dt; if (sc > 0.25) { sc = 0; status(); seeds(); } });
    cv.addEventListener('pointerdown', e => { e.preventDefault(); const p = cvPos(cv, e); S.kb = false; plant(clamp(Math.floor(p[1] / RH), 0, R - 1), clamp(Math.floor(p[0] / CWD), 0, C - 1)); });
    q('#n5-gdg').onclick = () => { if (S.phase === 'ready') { startWave(); q('#n5-gdg').textContent = '⏩ Playing'; } else if (S.phase === 'won') gardenDefence(S.lv >= 3 ? 1 : S.lv + 1); };
    q('#n5-gdr').onclick = () => gardenDefence(S.lv);
    keys('n5-gd', e => {
      const k = e.key, i = '1234567'.indexOf(k);
      if (k.length === 1 && i >= 0) { S.sel = ORDER[i]; seeds(); e.preventDefault(); } else if (k.startsWith('Arrow')) { e.preventDefault(); S.kb = true; if (k === 'ArrowUp') S.cur[0] = Math.max(0, S.cur[0] - 1); if (k === 'ArrowDown') S.cur[0] = Math.min(R - 1, S.cur[0] + 1); if (k === 'ArrowLeft') S.cur[1] = Math.max(0, S.cur[1] - 1); if (k === 'ArrowRight') S.cur[1] = Math.min(C - 1, S.cur[1] + 1); }
      else if (k === 'Enter' || k === ' ') { if (document.activeElement && document.activeElement.tagName === 'BUTTON') return; e.preventDefault(); S.kb = true; plant(S.cur[0], S.cur[1]); }
    });
    seeds(); status(); N5.gd = () => S; N5.gdPlant = plant;
  }

  // ===== 4. Hill Rider
  function hillRider() {
    clearTimers(); css();
    const CW = 360, CH = 240;
    app.innerHTML = `<div class="n5-box" id="n5-hr"><h1>Hill Rider 🚙</h1><div class="n5-ins">Hold GAS to drive up the hills and BRAKE to slow down. In the air, gas leans back and brake leans forward. Grab ⛽ fuel and 🪙 coins. Do not flip over! Keys: Right or D = gas, Left or A = brake.</div><div class="n5-st" id="n5-hrs"></div>${cvHtml('n5-hrc', CW, CH)}<div class="n5-row" style="flex-wrap:nowrap"><button class="n5-b n5-hold" id="n5-hrb" type="button">🛑 Brake</button><button class="n5-b n5-hold" id="n5-hrg" type="button">⛽ Gas</button></div><div class="n5-row"><button class="n5-b" id="n5-hrr" type="button">🔄 Restart</button></div></div>`;
    const cv = q('#n5-hrc'), cx = cv.getContext('2d'), seed = Math.floor(Math.random() * 100000) + 1;
    let S = hrNew(seed), gas = false, brake = false, coins = 0, got = new Set(), camX = 0, camY = 0, won = false, fin = false, bestM = +lsGet('n5.hr.best', 0) || 0;
    const dist = () => Math.max(0, Math.floor((S.x - 70) / 25));
    const hold = (id, set) => { const b = q(id); b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} set(true); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, () => set(false))); b.addEventListener('contextmenu', e => e.preventDefault()); };
    hold('#n5-hrg', v => gas = v); hold('#n5-hrb', v => brake = v);
    const kk = e => e.key.length === 1 ? e.key.toLowerCase() : e.key;
    keys('n5-hr', e => { const k = kk(e); if (k === 'ArrowRight' || k === 'd' || k === 'ArrowUp') { gas = true; e.preventDefault(); } else if (k === 'ArrowLeft' || k === 'a' || k === 'ArrowDown') { brake = true; e.preventDefault(); } },
      e => { const k = kk(e); if (k === 'ArrowRight' || k === 'd' || k === 'ArrowUp') gas = false; else if (k === 'ArrowLeft' || k === 'a' || k === 'ArrowDown') brake = false; });
    q('#n5-hrr').onclick = hillRider;
    const st = () => { q('#n5-hrs').textContent = S.dead ? (S.dead === 'flip' ? '💥 You flipped over!' : '⛽ Out of fuel!') + ` ${dist()} m. Press Restart.` : `📏 ${dist()} m  ·  🪙 ${coins}  ·  Best ${bestM} m`; };
    const items = () => {
      const k0 = Math.max(0, Math.floor((S.x - 300) / 64) - 1);
      for (let k = k0; k <= k0 + 6; k++) { const c = hrCoin(seed, k); if (c && !got.has('c' + k) && Math.hypot(c.x - S.x, c.y - S.y) < 30) { got.add('c' + k); coins++; beep([880]); } }
      const j0 = Math.max(0, Math.floor((S.x - 700) / 850) - 1);
      for (let j = j0; j <= j0 + 2; j++) { const c = hrCan(seed, j); if (!got.has('f' + j) && Math.hypot(c.x - S.x, c.y - S.y) < 32) { got.add('f' + j); S.fuel = Math.min(100, S.fuel + 45); beep([520, 700]); } }
    };
    const draw = () => {
      const tx = S.x - 110, ty = Math.min(0, 100 - S.y); camX += (tx - camX) * 0.2; camY += (ty - camY) * 0.1;
      const g = cx.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, '#74c0fc'); g.addColorStop(1, '#d0ebff'); cx.fillStyle = g; cx.fillRect(0, 0, CW, CH);
      cx.fillStyle = '#a5d8ff'; for (let i = -1; i < 4; i++) { const bx = i * 220 - (camX * 0.3) % 220; cx.beginPath(); cx.arc(bx + 80, 170 + camY * 0.5, 90, Math.PI, 0); cx.fill(); }
      cx.beginPath(); cx.moveTo(0, CH + 400); for (let sx = 0; sx <= CW + 4; sx += 4) cx.lineTo(sx, hrGround(seed, sx + camX) + camY); cx.lineTo(CW + 4, CH + 400); cx.closePath(); cx.fillStyle = '#8d6e3f'; cx.fill();
      cx.beginPath(); for (let sx = 0; sx <= CW + 4; sx += 4) { const y = hrGround(seed, sx + camX) + camY; sx ? cx.lineTo(sx, y) : cx.moveTo(sx, y); } cx.strokeStyle = '#51cf66'; cx.lineWidth = 6; cx.stroke();
      cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = '22px serif';
      for (let k = Math.max(0, Math.floor((camX - 300) / 64)); k < Math.floor((camX + CW - 300) / 64) + 2; k++) { const c = hrCoin(seed, k); if (c && !got.has('c' + k)) { cx.fillStyle = '#fab005'; cx.beginPath(); cx.arc(c.x - camX, c.y + camY, 8, 0, 7); cx.fill(); cx.fillStyle = '#fff3bf'; cx.fillRect(c.x - camX - 2, c.y + camY - 5, 3, 8); } }
      for (let j = Math.max(0, Math.floor((camX - 700) / 850) - 1); j < Math.floor((camX + CW - 700) / 850) + 2; j++) { const c = hrCan(seed, j); if (!got.has('f' + j)) cx.fillText('⛽', c.x - camX, c.y + camY); }
      cx.save(); cx.translate(S.x - camX, S.y + camY); cx.rotate(S.a);
      cx.fillStyle = '#e03131'; cx.fillRect(-26, -9, 52, 14); cx.fillStyle = '#1971c2'; cx.fillRect(-8, -21, 20, 12); cx.fillStyle = '#e7f5ff'; cx.fillRect(-5, -19, 14, 8); cx.font = '12px serif'; cx.fillText('🙂', 2, -14);
      for (const s of [-1, 1]) { cx.save(); cx.translate(s * HR.L, 0); cx.rotate(S.wheel); cx.fillStyle = '#212529'; cx.beginPath(); cx.arc(0, 0, HR.R, 0, 7); cx.fill(); cx.fillStyle = '#adb5bd'; cx.fillRect(-1.5, -HR.R + 2, 3, HR.R * 2 - 4); cx.fillRect(-HR.R + 2, -1.5, HR.R * 2 - 4, 3); cx.restore(); }
      cx.restore();
      cx.fillStyle = '#0006'; cx.fillRect(8, 8, 104, 14); cx.fillStyle = S.fuel < 25 ? '#e03131' : '#fab005'; cx.fillRect(10, 10, S.fuel, 10); cx.fillStyle = '#fff'; cx.font = 'bold 11px sans-serif'; cx.textAlign = 'left'; cx.fillText('⛽ FUEL', 120, 15);
      if (S.dead) { cx.fillStyle = '#000a'; cx.fillRect(0, CH / 2 - 30, CW, 60); cx.fillStyle = '#fff'; cx.font = 'bold 22px sans-serif'; cx.textAlign = 'center'; cx.fillText(S.dead === 'flip' ? 'Flipped! 💥' : 'Out of fuel! ⛽', CW / 2, CH / 2); }
    };
    loop('n5-hr', dt => {
      if (!S.dead) { hrStep(S, gas, brake, dt, seed); items(); const m = dist(); if (m > bestM) bestM = m; if (m >= 150 && !won) { won = true; win('You rode 150 metres!'); }
        if (S.dead && !fin) { fin = true; beep([200, 150, 100]); lsSet('n5.hr.best', bestM); } }
      draw(); st();
    });
    N5.hr = () => ({ S, seed, coins, setGas: v => gas = v, setBrake: v => brake = v });
    st();
  }

  // ===== 5. Rail Runner
  function railRunner() {
    clearTimers(); css();
    const CW = 360, CH = 480, HZ = 150, BOT = 430, LWD = 96, ZF = 80, SQ = rng(Date.now() & 0xffff);
    app.innerHTML = `<div class="n5-box" id="n5-rr"><h1>Rail Runner 🚆</h1><div class="n5-ins">Run down the tracks! Swipe or use arrows to change lane (left, right), jump over low barriers (up) and slide under high beams (down). Rail carts must be dodged. Keys: arrows, WASD, Space.</div><div class="n5-st" id="n5-rrs"></div>${cvHtml('n5-rrc', CW, CH)}<div class="n5-row"><button class="n5-b" data-m="L" type="button" aria-label="Left">◀</button><button class="n5-b" data-m="U" type="button" aria-label="Jump">▲ Jump</button><button class="n5-b" data-m="D" type="button" aria-label="Slide">▼ Slide</button><button class="n5-b" data-m="R" type="button" aria-label="Right">▶</button></div><div class="n5-row"><button class="n5-b" id="n5-rrr" type="button">🔄 Restart</button></div></div>`;
    const cv = q('#n5-rrc'), cx = cv.getContext('2d');
    let lane = 1, px = 1, jy = 0, jv = 0, slide = 0, obs = [], coins = [], nextZ = 30, dist = 0, got = 0, hearts = 3, inv = 0, over = false, won = false, t = 0, hurt = 0, spd = 14;
    const P = z => 1 / (1 + z * 0.07), Y = z => HZ + (BOT - HZ) * P(z), X = (l, z) => CW / 2 + l * LWD * P(z);
    const score = () => Math.floor(dist) + got * 10;
    const st = () => { q('#n5-rrs').textContent = over ? `💥 Crash! Score ${score()}. Press Restart.` : `Score ${score()}  ·  🪙 ${got}  ·  ${'❤️'.repeat(hearts)}`; };
    const act = m => { if (over) return; if (m === 'L') lane = Math.max(0, lane - 1); else if (m === 'R') lane = Math.min(2, lane + 1); else if (m === 'U') { if (jy <= 0.01) { jv = 10.5; slide = 0; beep([620]); } } else if (m === 'D') { if (jy > 0.01) jv = Math.min(jv, -16); else slide = 0.65; } };
    const spawnRow = () => {
      const diff = Math.min(1, t / 90), pat = rrPattern(SQ, diff), used = {};
      pat.forEach(o => { obs.push({ z: nextZ, lane: o.lane, type: o.type, judged: false }); used[o.lane] = 1; });
      for (let l = 0; l < 3; l++) if (!used[l] && SQ() < 0.55) for (let k = 0; k < 4; k++) coins.push({ z: nextZ - 6 + k * 3, lane: l });
      nextZ += Math.max(20, spd * 0.9);
    };
    const step = dt => {
      if (over) return; t += dt; spd = Math.min(34, 14 + t * 0.35); dist += spd * dt * 0.1;
      px += (lane - px) * Math.min(1, 14 * dt);
      if (jy > 0 || jv > 0) { jv -= 34 * dt; jy += jv * dt; if (jy <= 0) { jy = 0; jv = 0; } }
      if (slide > 0) slide = Math.max(0, slide - dt); if (inv > 0) inv -= dt;
      nextZ -= spd * dt; obs.forEach(o => o.z -= spd * dt); coins.forEach(c => c.z -= spd * dt);
      while (nextZ < ZF) spawnRow();
      obs.forEach(o => { if (!o.judged && o.z <= 0.5) { o.judged = true; if (Math.abs(px - o.lane) < 0.55) { const safe = o.type === 'L' ? jy > 0.5 : o.type === 'H' ? (slide > 0 && jy < 0.05) : false; if (!safe && inv <= 0) { hearts--; inv = 1.3; hurt = 0.3; beep([180, 120]); if (hearts <= 0) { over = true; beep([200, 150, 100]); } } } } });
      coins = coins.filter(c => { if (c.z <= 0.6 && c.z > -0.6 && Math.abs(px - c.lane) < 0.55 && jy < 0.9) { got++; beep([900]); return false; } return c.z > -2; });
      obs = obs.filter(o => o.z > -3);
      if (!won && score() >= 300) { won = true; win('Super run! 300 points!'); }
      st();
    };
    const draw = () => {
      const g = cx.createLinearGradient(0, 0, 0, HZ + 20); g.addColorStop(0, '#339af0'); g.addColorStop(1, '#d0ebff'); cx.fillStyle = g; cx.fillRect(0, 0, CW, HZ + 20);
      cx.fillStyle = '#74b816'; cx.fillRect(0, HZ, CW, CH - HZ); cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = '40px serif'; cx.fillText('⛰️', 60, HZ - 14); cx.fillText('⛰️', 250, HZ - 14); cx.fillText('☀️', 310, 40);
      cx.fillStyle = '#9a8f84'; cx.beginPath(); cx.moveTo(X(-1.55, 0), BOT + 50); cx.lineTo(X(1.55, 0), BOT + 50); cx.lineTo(CW / 2, HZ); cx.closePath(); cx.fill();
      cx.strokeStyle = '#f1f3f5'; cx.lineWidth = 3; for (const l of [-1, 0, 1]) for (const s of [-0.18, 0.18]) { cx.beginPath(); cx.moveTo(CW / 2 + (l + s) * LWD * 1.1, BOT + 50); cx.lineTo(CW / 2, HZ); cx.stroke(); }
      cx.strokeStyle = '#5c3d1e'; const so = (dist * 10) % 4; for (let z = ZF; z > -2; z -= 4) { const zz = z - so; if (zz < 0) continue; const p = P(zz), y = Y(zz); cx.lineWidth = Math.max(1, 4 * p); cx.beginPath(); cx.moveTo(CW / 2 - 1.55 * LWD * p, y); cx.lineTo(CW / 2 + 1.55 * LWD * p, y); cx.stroke(); }
      const items = [];
      for (let z = ZF; z > 0; z -= 12) { const zz = z - (dist * 10) % 12; if (zz > 0) { items.push({ z: zz, k: 'tree', s: -1 }); items.push({ z: zz + 6, k: 'tree', s: 1 }); } }
      obs.forEach(o => items.push({ z: o.z, k: 'o', o })); coins.forEach(c => items.push({ z: c.z, k: 'c', c }));
      items.sort((a, b) => b.z - a.z);
      for (const it of items) {
        if (it.z < -0.5 || it.z > ZF) continue; const p = P(Math.max(it.z, 0)), y = Y(Math.max(it.z, 0));
        if (it.k === 'tree') { cx.font = Math.floor(70 * p) + 'px serif'; cx.fillText('🌲', CW / 2 + it.s * 2.3 * LWD * p, y - 20 * p); }
        else if (it.k === 'c') { cx.fillStyle = '#fab005'; cx.beginPath(); cx.arc(X(it.c.lane - 1, it.z), y - 24 * p, 10 * p, 0, 7); cx.fill(); cx.fillStyle = '#fff3bf'; cx.fillRect(X(it.c.lane - 1, it.z) - 2 * p, y - 30 * p, 3 * p, 12 * p); }
        else { const o = it.o, x = X(o.lane - 1, it.z), w = 74 * p;
          if (o.type === 'L') { cx.fillStyle = '#e03131'; cx.fillRect(x - w / 2, y - 26 * p, w, 26 * p); cx.fillStyle = '#fff'; for (let k = 0; k < 3; k++) cx.fillRect(x - w / 2 + k * w / 3 + 3 * p, y - 22 * p, w / 6, 18 * p); }
          else if (o.type === 'H') { cx.fillStyle = '#495057'; cx.fillRect(x - w / 2, y - 70 * p, 7 * p, 70 * p); cx.fillRect(x + w / 2 - 7 * p, y - 70 * p, 7 * p, 70 * p); cx.fillStyle = '#fab005'; cx.fillRect(x - w / 2, y - 72 * p, w, 26 * p); cx.fillStyle = '#212529'; for (let k = 0; k < 4; k++) cx.fillRect(x - w / 2 + k * w / 4 + 2 * p, y - 72 * p, w / 8, 26 * p); }
          else { cx.fillStyle = '#1971c2'; cx.fillRect(x - w / 2, y - 80 * p, w, 80 * p); cx.fillStyle = '#a5d8ff'; cx.fillRect(x - w / 2 + 6 * p, y - 68 * p, w - 12 * p, 24 * p); cx.fillStyle = '#212529'; cx.fillRect(x - w / 2, y - 8 * p, w, 8 * p); } }
      }
      if (!(inv > 0 && Math.floor(t * 12) % 2)) { const pxs = X(px - 1, 0), py = BOT - jy * 60; cx.save(); cx.translate(pxs, py - 28); if (slide > 0) { cx.rotate(-Math.PI / 2); cx.translate(10, 0); } cx.font = '54px serif'; cx.fillText('🦘', 0, 0); cx.restore(); }
      if (hurt > 0) { hurt -= 0.016; cx.fillStyle = '#e0313155'; cx.fillRect(0, 0, CW, CH); }
      cx.fillStyle = '#fff'; cx.font = 'bold 20px sans-serif'; cx.textAlign = 'left'; cx.fillText(String(score()), 10, 22); cx.textAlign = 'center';
      if (over) { cx.fillStyle = '#000a'; cx.fillRect(0, CH / 2 - 40, CW, 80); cx.fillStyle = '#fff'; cx.font = 'bold 26px sans-serif'; cx.fillText('Crash! Score ' + score(), CW / 2, CH / 2); }
    };
    loop('n5-rr', dt => { step(dt); draw(); });
    qa('[data-m]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); act(b.dataset.m); }));
    let sx = 0, sy = 0; cv.addEventListener('pointerdown', e => { e.preventDefault(); sx = e.clientX; sy = e.clientY; });
    cv.addEventListener('pointerup', e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) act('U'); else act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); });
    keys('n5-rr', e => { const m = { ArrowLeft: 'L', a: 'L', ArrowRight: 'R', d: 'R', ArrowUp: 'U', w: 'U', ' ': 'U', ArrowDown: 'D', s: 'D' }[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (m) { e.preventDefault(); act(m); } });
    q('#n5-rrr').onclick = railRunner; st();
    N5.rr = () => ({ lane, hearts, score: score(), over, obs, act, jy, slide });
  }

  // ===== 6. Beat Jumper
  function beatJumper(li0) {
    clearTimers(); css();
    const CW = 360, CH = 200, T = 30, GY = 150, PX = 90; const li = clamp(+li0 || 0, 0, 3);
    const unl = +(lsGet('n5.bj.unlocked', 1)) || 1, prac = lsGet('n5.bj.practice', false) === true;
    app.innerHTML = `<div class="n5-box" id="n5-bj"><h1>Beat Jumper 🟦</h1><div class="n5-ins">Hold Space, tap or click to jump. Hop over spikes and gaps, land on blocks, and run over yellow pads for a big bounce. Reach the end flag! Practice mode saves checkpoints.</div><div class="n5-st" id="n5-bjs"></div>${cvHtml('n5-bjc', CW, CH)}<div class="n5-row"><button class="n5-b n5-big" id="n5-bjj" type="button">⬆ JUMP</button></div><div class="n5-lv" id="n5-bjl"></div><div class="n5-row"><button class="n5-b ${prac ? 'on' : ''}" id="n5-bjp" type="button">Practice: ${prac ? 'on' : 'off'}</button><button class="n5-b" id="n5-bjr" type="button">🔄 Restart</button></div></div>`;
    const cv = q('#n5-bjc'), cx = cv.getContext('2d'), lv = bjGen(li), d = BJ_LV[li]; let Pl = bjNew(0), held = false, att = 1, cpI = -1, beat = 0, done = false, flash = 0, deadT = 0, practice = prac, time = 0;
    q('#n5-bjl').innerHTML = BJ_LV.map((l, i) => `<button class="n5-b ${i === li ? 'on' : ''} ${i + 1 < unl ? 'done' : ''}" data-l="${i}" type="button" ${i + 1 > unl ? 'disabled' : ''}>${i + 1}</button>`).join('');
    qa('[data-l]').forEach(b => b.onclick = () => beatJumper(+b.dataset.l));
    const st = () => { q('#n5-bjs').textContent = done ? `🏆 Level ${li + 1} done in ${att} ${att === 1 ? 'try' : 'tries'}!` : `Level ${li + 1}: ${d.name}  ·  Try ${att}  ·  ${Math.min(100, Math.floor(Pl.x / lv.len * 100))}%`; };
    const respawn = () => { const cp = practice && cpI >= 0 ? lv.cps[cpI] : 0; Pl = bjNew(cp); if (!practice) cpI = -1; att++; deadT = 0; flash = 0; };
    const draw = () => {
      const g = cx.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, d.col[0]); g.addColorStop(1, d.col[1]); cx.fillStyle = g; cx.fillRect(0, 0, CW, CH);
      cx.fillStyle = '#ffffff22'; const pulse = Math.max(0, 1 - beat) * 10; for (let i = 0; i < 8; i++) { const bx = ((i * 60 - Pl.x * T * 0.3) % 480 + 480) % 480 - 60; cx.fillRect(bx, GY - 60 - (i % 3) * 20 - pulse, 30, 140); }
      const cam = Pl.x * T - PX, i0 = Math.floor(cam / T) - 1, i1 = i0 + 14;
      for (let i = i0; i <= i1; i++) { if (i < 0) continue; const h = i >= lv.H.length ? 0 : lv.H[i], x = i * T - cam;
        if (h >= 0) { cx.fillStyle = '#212529'; cx.fillRect(x, GY - h * T, T + 1, CH - GY + h * T); cx.fillStyle = '#fff'; cx.fillRect(x, GY - h * T, T + 1, 3); }
        if (lv.S[i]) { cx.fillStyle = '#f03e3e'; cx.beginPath(); cx.moveTo(x + 3, GY - h * T); cx.lineTo(x + T / 2, GY - h * T - T * 0.8); cx.lineTo(x + T - 3, GY - h * T); cx.closePath(); cx.fill(); }
        if (lv.P[i]) { cx.fillStyle = '#ffd43b'; cx.fillRect(x + 3, GY - 6, T - 6, 6); }
      }
      if (practice) lv.cps.forEach((c, k) => { cx.fillStyle = k <= cpI ? '#51cf66' : '#fff8'; const x = c * T - cam; cx.beginPath(); cx.moveTo(x, GY - 20); cx.lineTo(x + 7, GY - 10); cx.lineTo(x, GY); cx.lineTo(x - 7, GY - 10); cx.closePath(); cx.fill(); });
      const fx = lv.len * T - cam; cx.fillStyle = '#fff'; cx.fillRect(fx, GY - 90, 4, 90); cx.fillStyle = '#51cf66'; cx.fillRect(fx + 4, GY - 90, 30, 20);
      if (!Pl.dead) { const sy = GY - Pl.y * T; cx.save(); cx.translate(PX + BJ.W * T / 2, sy - BJ.W * T / 2); cx.rotate(Pl.on ? 0 : -(Pl.x * 5)); cx.fillStyle = '#ffd43b'; cx.fillRect(-12, -12, 24, 24); cx.strokeStyle = '#212529'; cx.lineWidth = 2; cx.strokeRect(-12, -12, 24, 24); cx.fillStyle = '#212529'; cx.fillRect(-6, -5, 4, 4); cx.fillRect(3, -5, 4, 4); cx.restore(); }
      else { cx.fillStyle = '#fff'; cx.font = 'bold 22px sans-serif'; cx.textAlign = 'center'; cx.fillText('💥 Crash!', CW / 2, 70); }
      cx.fillStyle = '#0005'; cx.fillRect(10, 8, CW - 20, 8); cx.fillStyle = '#51cf66'; cx.fillRect(10, 8, (CW - 20) * Math.min(1, Pl.x / lv.len), 8);
      if (flash > 0) { cx.fillStyle = `rgba(255,255,255,${flash})`; cx.fillRect(0, 0, CW, CH); flash = Math.max(0, flash - 0.05); }
      if (done) { cx.fillStyle = '#000a'; cx.fillRect(0, 70, CW, 60); cx.fillStyle = '#fff'; cx.font = 'bold 24px sans-serif'; cx.textAlign = 'center'; cx.fillText('Level complete! 🎉', CW / 2, 100); }
    };
    let acc = 0;
    loop('n5-bj', dt => {
      time += dt; beat += dt * 2; if (beat >= 1) { beat -= 1; if (!Pl.dead && !done) beep([Math.floor(time) % 2 ? 98 : 123]); }
      if (done) { draw(); return; }
      if (Pl.dead) { deadT += dt; if (deadT > 0.7) respawn(); draw(); st(); return; }
      acc += dt; while (acc >= 1 / 120) { acc -= 1 / 120; bjStep(Pl, lv, held, 1 / 120); if (Pl.dead || Pl.won) break; }
      if (practice) lv.cps.forEach((c, k) => { if (Pl.x > c && k > cpI) cpI = k; });
      if (Pl.dead) { beep([160, 110]); flash = 0.6; }
      if (Pl.won) { done = true; if (li + 2 > unl) lsSet('n5.bj.unlocked', Math.min(4, li + 2)); win('Level ' + (li + 1) + ' cleared!'); q('#n5-bjr').textContent = li < 3 ? '▶ Next level' : '🔁 Play again'; }
      draw(); st();
    });
    const jump = v => { held = v; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); jump(true); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => cv.addEventListener(n, () => jump(false)));
    const jb = q('#n5-bjj'); jb.addEventListener('pointerdown', e => { e.preventDefault(); try { jb.setPointerCapture(e.pointerId); } catch (x) {} jump(true); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => jb.addEventListener(n, () => jump(false)));
    const isJ = e => e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w';
    keys('n5-bj', e => { if (isJ(e)) { e.preventDefault(); jump(true); } }, e => { if (isJ(e)) jump(false); });
    q('#n5-bjp').onclick = () => { practice = !practice; lsSet('n5.bj.practice', practice); q('#n5-bjp').textContent = 'Practice: ' + (practice ? 'on' : 'off'); q('#n5-bjp').classList.toggle('on', practice); cpI = -1; };
    q('#n5-bjr').onclick = () => beatJumper(done ? (li < 3 ? li + 1 : 0) : li);
    st(); N5.bj = () => ({ Pl, lv, setHeld: v => held = v, practice, att });
  }

  // ===== 7. Jam Out
  function jamOut(li0) {
    clearTimers(); css();
    const li = clamp(+li0 || 0, 0, JAM_LEVELS.length - 1), unl = +(lsGet('n5.jam.unlocked', 1)) || 1, N = JAM_N;
    const cars = jamParse(JAM_LEVELS[li][0]), COL = ['#e03131', '#1971c2', '#2f9e44', '#f08c00', '#9c36b5', '#0c8599', '#d6336c', '#5c940d', '#e8590c', '#4263eb', '#868e96'];
    let pos = jamStart(cars), hist = [], moves = 0, done = false;
    app.innerHTML = `<div class="n5-box" id="n5-jm"><h1>Jam Out 🚗</h1><div class="n5-ins">Every car can only drive the way its arrow points. Tap a car to send it forward. Swipe it backwards to reverse. Clear the way so all cars drive out!</div><div class="n5-st" id="n5-jms"></div><div class="n5-jam" id="n5-jmb"></div><div class="n5-row"><button class="n5-b" id="n5-jmu" type="button">↩ Undo</button><button class="n5-b" id="n5-jmh" type="button">💡 Hint</button><button class="n5-b" id="n5-jmr" type="button">🔄 Restart</button></div><div class="n5-lv" id="n5-jml"></div></div>`;
    const board = q('#n5-jmb'), el = []; const ARW = { H: { 1: '▶', '-1': '◀' }, V: { 1: '▼', '-1': '▲' } };
    cars.forEach((c, i) => { const d = document.createElement('div'); d.className = 'n5-jc'; d.tabIndex = 0; d.dataset.i = i; d.setAttribute('role', 'button'); d.setAttribute('aria-label', 'Car ' + (i + 1) + ' facing ' + (c.o === 'H' ? (c.f > 0 ? 'right' : 'left') : (c.f > 0 ? 'down' : 'up'))); d.style.background = COL[i % COL.length];
      d.innerHTML = '<span>' + ARW[c.o][c.f] + '</span><span>🚗</span>'; board.appendChild(d); el.push(d); });
    const place = () => { cars.forEach((c, i) => { const d = el[i], p = pos[i], u = 100 / N, pp = p < 0 ? (c.f > 0 ? N + 1 : -c.len - 1) : p; d.style.left = (c.o === 'H' ? pp : c.c) * u + 0.6 + '%'; d.style.top = (c.o === 'H' ? c.r : pp) * u + 0.6 + '%'; d.style.width = (c.o === 'H' ? c.len * u - 1.2 : u - 1.2) + '%'; d.style.height = (c.o === 'V' ? c.len * u - 1.2 : u - 1.2) + '%'; d.classList.toggle('out', p < 0); d.style.pointerEvents = p < 0 ? 'none' : ''; }); };
    const st = () => { const left = pos.filter(p => p >= 0).length, par = JAM_LEVELS[li][1]; q('#n5-jms').textContent = done ? `🎉 Level ${li + 1} cleared in ${moves} moves (best ${par})!` : `Level ${li + 1}/${JAM_LEVELS.length}  ·  Moves ${moves}  ·  Cars left ${left}  ·  Best ${par}`; };
    const clearHint = () => el.forEach(d => d.classList.remove('hint'));
    const go = (i, dir) => {
      if (done || pos[i] < 0) return false; const np = jamMove(cars, pos, i, dir);
      if (np === pos[i]) { try { el[i].animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 200); } catch (e) {} beep([150]); return false; }
      clearHint(); hist.push(pos.slice()); pos[i] = np; moves++; beep(np < 0 ? [520, 700] : [380]); place();
      if (pos.every(v => v < 0)) { done = true; if (li + 2 > unl) lsSet('n5.jam.unlocked', Math.min(JAM_LEVELS.length, li + 2)); win('Traffic cleared!'); q('#n5-jmr').textContent = li < JAM_LEVELS.length - 1 ? '▶ Next level' : '🔁 First level'; }
      st(); return true;
    };
    let sx = 0, sy = 0, si = -1;
    board.addEventListener('pointerdown', e => { const c = e.target.closest('.n5-jc'); if (!c) return; si = +c.dataset.i; sx = e.clientX; sy = e.clientY; e.preventDefault(); });
    board.addEventListener('pointerup', e => { if (si < 0) return; const i = si, c = cars[i]; si = -1; const a = c.o === 'H' ? e.clientX - sx : e.clientY - sy;
      if (Math.abs(a) > 14 && a * c.f < 0) go(i, -c.f); else go(i, c.f); });
    board.addEventListener('pointercancel', () => { si = -1; });
    board.addEventListener('keydown', e => { const c = e.target.closest('.n5-jc'); if (!c) return; const i = +c.dataset.i; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i, e.shiftKey ? -cars[i].f : cars[i].f); } else if (e.key === 'Backspace') { e.preventDefault(); go(i, -cars[i].f); } });
    q('#n5-jmu').onclick = () => { if (!hist.length || done) return; clearHint(); pos = hist.pop(); moves = Math.max(0, moves - 1); place(); st(); };
    q('#n5-jmh').onclick = () => { if (done) return; clearHint(); const path = jamSolve(cars, pos, 60000); if (!path || !path.length) { q('#n5-jms').textContent = 'No hint here. Try Undo or Restart.'; return; } const h = path[0]; el[h[0]].classList.add('hint'); q('#n5-jms').textContent = `💡 Try the glowing car: ${h[1] === cars[h[0]].f ? 'tap it' : 'swipe it backwards'}.`; };
    q('#n5-jmr').onclick = () => jamOut(done ? (li < JAM_LEVELS.length - 1 ? li + 1 : 0) : li);
    q('#n5-jml').innerHTML = JAM_LEVELS.map((l, i) => `<button class="n5-b ${i === li ? 'on' : ''} ${i + 1 < unl ? 'done' : ''}" data-l="${i}" type="button" ${i + 1 > unl ? 'disabled' : ''}>${i + 1}</button>`).join('');
    qa('[data-l]').forEach(b => b.onclick = () => jamOut(+b.dataset.l));
    if (window.KAuto) KAuto.make({ host: '#n5-jm', before: '.n5-lv', step: () => { if (done) return 'stop'; const path = jamSolve(cars, pos, 60000); if (!path || !path.length) return 'stop'; clearHint(); return go(path[0][0], path[0][1]) ? true : 'stop'; } });
    place(); st(); N5.jam = () => ({ cars, pos: () => pos, go, done: () => done });
  }

  reg(4, ['🎹', 'Beat Tiles', 'Tap the dark tiles in time', '#212529', beatTiles]);
  reg(3, ['🧁', 'Cupcake Factory', 'Bake, upgrade, repeat', '#e64980', cupcakeFactory]);
  reg(3, ['🌻', 'Garden Defence', 'Plant defenders, stop the bugs', '#2f9e44', gardenDefence]);
  reg(3, ['🚙', 'Hill Rider', 'Climb hills, mind the fuel', '#1971c2', hillRider]);
  reg(3, ['🚆', 'Rail Runner', 'Dash, jump and slide', '#e8590c', railRunner]);
  reg(4, ['🟦', 'Beat Jumper', 'Hop spikes in rhythm', '#7048e8', beatJumper]);
  reg(2, ['🚗', 'Jam Out', 'Slide cars out of the jam', '#f08c00', jamOut]);
})();
