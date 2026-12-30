/* kids_n4.js: seven original arcade games for Kangaroo Corner. Prefix n4- */
(function () {
  const reg = (b, e) => { (window.KG = window.KG || {})[b] = ((window.KG || {})[b] || []).concat([e]); };
  const R = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let KH = null, KU = null;
  function keys(rootId, fn) { // fn(key, isDown, event): return true to stop the page scrolling. Removes itself when the game is gone.
    if (KH) removeEventListener('keydown', KH); if (KU) removeEventListener('keyup', KU);
    const done = () => { removeEventListener('keydown', KH); removeEventListener('keyup', KU); KH = KU = null; };
    KH = e => { if (!document.getElementById(rootId)) { done(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return; if (fn(e.key, true, e)) e.preventDefault(); };
    KU = e => { if (!document.getElementById(rootId)) { done(); return; } fn(e.key, false, e); };
    addEventListener('keydown', KH); addEventListener('keyup', KU);
  }
  function css() {
    if (document.getElementById('n4-style')) return;
    const s = document.createElement('style'); s.id = 'n4-style';
    s.textContent = '.n4-box{max-width:480px;margin:0 auto;text-align:center}.n4-box h1{margin:4px 0}.n4-ins{font-size:clamp(13px,3.6vw,16px);margin:4px 0 6px}'
      + '.n4-st{font-size:clamp(14px,4vw,18px);font-weight:800;min-height:26px;margin:4px 0}'
      + '.n4-cv{display:block;width:100%;height:auto;max-width:480px;margin:0 auto;border-radius:12px;touch-action:none;user-select:none;-webkit-user-select:none;background:#222;box-shadow:0 4px 12px #0003}'
      + '.n4-row{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:8px 0}'
      + '.n4-b{font:inherit;font-size:clamp(18px,5vw,22px);min-width:56px;min-height:52px;border:0;border-radius:14px;background:#fff;box-shadow:0 4px 0 #0003;cursor:pointer;touch-action:manipulation;padding:0 14px;color:#222;user-select:none;-webkit-user-select:none}'
      + '.n4-b:active{transform:translateY(3px);box-shadow:0 1px 0 #0003}.n4-pb{min-width:64px}';
    document.head.appendChild(s);
  }
  const lsGet = k => { try { return +localStorage.getItem(k) || 0; } catch (e) { return 0; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const hearts = n => '❤️'.repeat(Math.max(0, n)) + '🖤'.repeat(Math.max(0, 3 - n));
  const DK = { arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down' };
  const dk = k => DK[String(k).toLowerCase()] || null;

  //#LOGIC-START
  // Land Grab: every trail cell of this player becomes theirs, then every cell that the outside cannot reach becomes theirs too.
  function claimArea(own, trail, W, H, id) {
    const n = W * H; let gain = 0;
    for (let i = 0; i < n; i++) if (trail[i] === id) { trail[i] = 0; if (own[i] !== id) { own[i] = id; gain++; } }
    const out = new Uint8Array(n), st = [];
    const push = i => { if (!out[i] && own[i] !== id) { out[i] = 1; st.push(i); } };
    for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
    for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
    while (st.length) { const i = st.pop(), x = i % W, y = (i / W) | 0; if (x > 0) push(i - 1); if (x < W - 1) push(i + 1); if (y > 0) push(i - W); if (y < H - 1) push(i + W); }
    for (let i = 0; i < n; i++) if (!out[i] && own[i] !== id) { own[i] = id; gain++; }
    return gain;
  }
  // distance from a point to a segment is at most r
  function segHitsCircle(ax, ay, bx, by, cx, cy, r) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    let t = l2 ? ((cx - ax) * dx + (cy - ay) * dy) / l2 : 0; t = Math.max(0, Math.min(1, t));
    const px = ax + t * dx - cx, py = ay + t * dy - cy; return px * px + py * py <= r * r;
  }
  // Blob Eat: a bigger blob eats a smaller one when it covers most of it
  const canEat = (a, b) => a.r > b.r * 1.12 && Math.hypot(a.x - b.x, a.y - b.y) < a.r - b.r * 0.35;
  const mergeR = (r1, r2) => Math.sqrt(r1 * r1 + r2 * r2 * 0.9);
  // Sky Hop: a falling player lands on a platform when the feet cross its top
  const landsOn = (prevFeet, feet, vy, px, pl, half) => vy > 0 && prevFeet <= pl.y + 1 && feet >= pl.y && Math.abs(px - pl.x) <= pl.w / 2 + half;
  // Tower Drop: ring.s holds 12 slices (0 gap, 1 safe, 2 red). Which slice is in front of the ball when the tower is turned by rot degrees?
  const sliceIdx = (rot, off) => (((Math.floor((-rot + (off || 0)) / 30)) % 12) + 12) % 12;
  function sliceAt(ring, rot) { // worst slice under a small width around the ball: red beats safe beats gap
    let worst = 0; for (const off of [-5, 0, 5]) worst = Math.max(worst, ring.s[sliceIdx(rot, off)]); return worst;
  }
  // Lane Hop: objects in a lane move in a loop of length LL. Left edge of object k at time t:
  const LL = 560;
  const laneObjX = (l, k, t) => ((((l.objs[k].x0 + l.dir * l.speed * t) % LL) + LL) % LL) - 100;
  function laneHit(l, t, px, half) {
    for (let k = 0; k < l.objs.length; k++) { const x = laneObjX(l, k, t), w = l.objs[k].w; for (const xx of [x, x - LL]) if (px + half > xx && px - half < xx + w) return true; }
    return false;
  }
  window.KN4 = { claimArea, segHitsCircle, canEat, mergeR, landsOn, sliceIdx, sliceAt, laneObjX, laneHit, LL };
  //#LOGIC-END

  // ---------- shared UI helpers ----------
  const PADS = { up: '▲', down: '▼', left: '◀', right: '▶' };
  function shell(id, title, how, W, H, pad) {
    clearTimers(); css();
    const pb = (pad || []).map(k => `<button class="n4-b n4-pb" data-k="${k}" type="button" aria-label="${k}">${PADS[k]}</button>`).join('');
    app.innerHTML = `<div class="n4-box" id="${id}"><h1>${title}</h1><div class="n4-ins">${how}</div><div class="n4-st" id="${id}-st"></div><canvas class="n4-cv" id="${id}-cv" width="${W * 2}" height="${H * 2}"></canvas>${pb ? `<div class="n4-row">${pb}</div>` : ''}<div class="n4-row"><button class="n4-b" id="${id}-rs" type="button">🔄 Restart</button></div></div>`;
    const cv = document.getElementById(id + '-cv'), cx = cv.getContext('2d'); cx.scale(2, 2);
    return { id, root: document.getElementById(id), cv, cx, W, H, st: document.getElementById(id + '-st'), rs: document.getElementById(id + '-rs') };
  }
  function bindPad(o, down, up) {
    o.root.querySelectorAll('[data-k]').forEach(b => {
      const k = b.dataset.k;
      b.addEventListener('pointerdown', e => { e.preventDefault(); down(k); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, () => up(k)));
    });
  }
  function loop(root, fn) {
    let last = performance.now();
    (function f(now) { if (!root.isConnected) return; const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; if (!document.hidden) fn(dt, now / 1000); requestAnimationFrame(f); })(last);
  }
  const pt = (o, e) => { const r = o.cv.getBoundingClientRect(); return [(e.clientX - r.left) * o.W / r.width, (e.clientY - r.top) * o.H / r.height]; };
  function swipe4(o, fn) { // pointer swipes in four directions; keeps firing while the finger keeps moving
    let sx = 0, sy = 0, on = false;
    o.cv.addEventListener('pointerdown', e => { on = true; [sx, sy] = pt(o, e); try { o.cv.setPointerCapture(e.pointerId); } catch (x) { } });
    o.cv.addEventListener('pointermove', e => { if (!on) return; const [x, y] = pt(o, e), dx = x - sx, dy = y - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return; fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); sx = x; sy = y; });
    ['pointerup', 'pointercancel'].forEach(ev => o.cv.addEventListener(ev, () => { on = false; }));
  }
  function overlay(cx, W, H, t1, t2) {
    cx.fillStyle = 'rgba(0,0,0,.55)'; cx.fillRect(0, 0, W, H); cx.textAlign = 'center'; cx.fillStyle = '#fff';
    cx.font = '800 30px system-ui,sans-serif'; cx.fillText(t1, W / 2, H / 2 - 6); cx.font = '600 16px system-ui,sans-serif'; cx.fillText(t2, W / 2, H / 2 + 22); cx.textAlign = 'left';
  }
  function circ(cx, x, y, r, c) { cx.fillStyle = c; cx.beginPath(); cx.arc(x, y, r, 0, 6.2832); cx.fill(); }
  function eyes(cx, x, y, a, r) { // two eyes looking along angle a
    for (const s of [-1, 1]) { const ex = x + Math.cos(a + s * 0.7) * r * 0.55, ey = y + Math.sin(a + s * 0.7) * r * 0.55; circ(cx, ex, ey, r * 0.28, '#fff'); circ(cx, ex + Math.cos(a) * r * 0.1, ey + Math.sin(a) * r * 0.1, r * 0.14, '#111'); }
  }
  function turnTo(a, tgt, m) { let d = tgt - a; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; return a + (Math.abs(d) < m ? d : Math.sign(d) * m); }
  const once = fn => { let d = false; return (...a) => { if (!d) { d = true; fn(...a); } }; };

  // ===== 1. Land Grab
  function landGrab() {
    const GW = 30, GH = 40, CS = 12, W = GW * CS, H = GH * CS, BK = 'n4-lg-best', GOAL = 0.4;
    const o = shell('n4-lg', 'Land Grab 🟦', 'Steer your blue dot with the arrows, W A S D, the buttons or a swipe. Go out, then come back to your land to claim everything you circled. Pink and orange rivals can cut your trail! Claim 40% to win.', W, H, ['up', 'left', 'down', 'right']);
    const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], NAMES = ['up', 'right', 'down', 'left'], COL = ['', '#339af0', '#f06595', '#ff922b'], DARK = ['', '#1864ab', '#a61e4d', '#d9480f'];
    const own = new Uint8Array(GW * GH), trail = new Uint8Array(GW * GH), cnt = [0, 0, 0, 0], win1 = once(() => win('You claimed 40% of the land!'));
    const S = { own, trail, cnt, lives: 3, over: false, won: false, ents: [], t: 0, best: lsGet(BK) };
    const carve = (id, cx0, cy0) => { for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const xx = clamp(cx0 + x, 0, GW - 1), yy = clamp(cy0 + y, 0, GH - 1); own[yy * GW + xx] = id; } };
    const recount = () => { cnt.fill(0); for (let i = 0; i < own.length; i++) cnt[own[i]]++; };
    const mk = (id, x, y, bot) => ({ id, x, y, d: -1, nd: -1, hasTrail: false, acc: 0, dead: 0, len: 0, leg: 0, homing: false, bot });
    S.ents = [mk(1, 4, GH - 5, false), mk(2, 4, 4, true), mk(3, GW - 5, 4, true)];
    S.ents.forEach(e => carve(e.id, e.x, e.y)); recount();
    S.ents[1].d = 1; S.ents[2].d = 3;
    const byId = id => S.ents[id - 1];
    const okDir = (e, d) => { const nx = e.x + DX[d], ny = e.y + DY[d]; return !(nx < 0 || ny < 0 || nx >= GW || ny >= GH) && trail[ny * GW + nx] !== e.id; };
    function respawn(e) {
      const cells = []; for (let i = 0; i < own.length; i++) if (own[i] === e.id) cells.push(i);
      if (!cells.length) { const x = 3 + rnd(GW - 6), y = 3 + rnd(GH - 6); carve(e.id, x, y); recount(); e.x = x; e.y = y; } else { const c = pick(cells); e.x = c % GW; e.y = (c / GW) | 0; }
      e.d = e.bot ? rnd(4) : -1; e.nd = -1; e.hasTrail = false; e.homing = false;
    }
    function kill(e) {
      for (let i = 0; i < trail.length; i++) if (trail[i] === e.id) trail[i] = 0;
      e.hasTrail = false; e.homing = false; e.d = -1; e.dead = e.bot ? 2.5 : 0.7;
      if (!e.bot) { S.lives--; beep([180, 120]); if (S.lives <= 0) { S.over = true; lsSet(BK, S.best); } }
    }
    function towardHome(e, valid) {
      let best = 1e9, bx = -1, by = -1;
      for (let k = 0; k < own.length; k++) if (own[k] === e.id) { const x = k % GW, y = (k / GW) | 0, dd = Math.abs(x - e.x) + Math.abs(y - e.y); if (dd < best) { best = dd; bx = x; by = y; } }
      if (bx < 0) return -1; let bd = -1, bs = 1e9;
      for (const d of valid) { const dd = Math.abs(e.x + DX[d] - bx) + Math.abs(e.y + DY[d] - by); if (dd < bs) { bs = dd; bd = d; } }
      return bd;
    }
    function aiPick(e) {
      if (!cnt[e.id]) { carve(e.id, clamp(e.x, 1, GW - 2), clamp(e.y, 1, GH - 2)); recount(); }
      const home = own[e.y * GW + e.x] === e.id;
      const valid = [0, 1, 2, 3].filter(d => okDir(e, d) && (!e.hasTrail || e.d < 0 || (d + 2) % 4 !== e.d));
      if (!valid.length) return;
      for (const d of valid) if (trail[(e.y + DY[d]) * GW + e.x + DX[d]] === 1 && Math.random() < 0.75) { e.d = d; return; } // cut the player's trail
      const nOwn = d => own[(e.y + DY[d]) * GW + e.x + DX[d]] === e.id;
      if (home && !e.hasTrail) {
        if (e.d >= 0 && valid.includes(e.d) && nOwn(e.d) && Math.random() < 0.85) return;
        const out = valid.filter(d => !nOwn(d)); e.d = pick(out.length ? out : valid); e.len = 2 + rnd(5); e.leg = 0; e.homing = false; return;
      }
      e.len--;
      if (e.len <= 0 && !e.homing) { e.leg++; if (e.leg >= 3) e.homing = true; else { const side = [(e.d + 1) % 4, (e.d + 3) % 4].filter(d => valid.includes(d)); if (side.length) e.d = pick(side); e.len = 2 + rnd(5); } }
      if (e.homing) { const h = towardHome(e, valid); if (h >= 0) e.d = h; }
      if (!valid.includes(e.d)) e.d = pick(valid);
    }
    function stepEnt(e) {
      if (e.bot) aiPick(e);
      else if (e.nd >= 0) { if (!(e.hasTrail && (e.nd + 2) % 4 === e.d)) e.d = e.nd; e.nd = -1; }
      if (e.d < 0) return;
      const nx = e.x + DX[e.d], ny = e.y + DY[e.d]; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) return;
      const i = ny * GW + nx, t = trail[i];
      if (t === e.id) { kill(e); return; }
      if (t) kill(byId(t));
      e.x = nx; e.y = ny;
      if (own[i] === e.id) {
        if (e.hasTrail) { claimArea(own, trail, GW, GH, e.id); e.hasTrail = false; e.homing = false; recount(); if (!e.bot) { beep([520, 780]); S.best = Math.max(S.best, Math.round(cnt[1] / own.length * 100)); } }
      } else { trail[i] = e.id; e.hasTrail = true; }
    }
    const pct = () => Math.round(cnt[1] / own.length * 100);
    function status() { o.st.textContent = `Land ${pct()}% of 40%  ·  ${hearts(S.lives)}  ·  Best ${S.best}%` + (S.ents[0].d < 0 && !S.over ? '  ·  Press an arrow to go' : ''); }
    function draw() {
      const cx = o.cx; cx.fillStyle = '#e9ecef'; cx.fillRect(0, 0, W, H);
      for (let i = 0; i < own.length; i++) { const x = (i % GW) * CS, y = ((i / GW) | 0) * CS; if (own[i]) { cx.fillStyle = COL[own[i]]; cx.globalAlpha = own[i] === 1 ? 0.9 : 0.75; cx.fillRect(x, y, CS, CS); } if (trail[i]) { cx.globalAlpha = 0.5; cx.fillStyle = COL[trail[i]]; cx.fillRect(x + 2, y + 2, CS - 4, CS - 4); } }
      cx.globalAlpha = 1;
      for (const e of S.ents) { if (e.dead > 0) continue; const x = e.x * CS + CS / 2, y = e.y * CS + CS / 2; circ(cx, x, y, CS * 0.62, '#fff'); circ(cx, x, y, CS * 0.5, DARK[e.id]); circ(cx, x - 2, y - 1, 1.8, '#fff'); circ(cx, x + 2, y - 1, 1.8, '#fff'); }
      if (S.won) overlay(cx, W, H, '🎉 You win!', 'Press Restart to play again'); else if (S.over) overlay(cx, W, H, 'Game over', 'Press Restart to try again');
    }
    function frame(dt) {
      S.t += dt;
      if (!S.over) for (const e of S.ents) {
        if (e.dead > 0) { e.dead -= dt; if (e.dead <= 0) respawn(e); continue; }
        e.acc += dt; const iv = e.bot ? 0.16 : 0.12;
        while (e.acc >= iv && !S.over) { e.acc -= iv; stepEnt(e); }
      }
      if (!S.over && !cnt[1]) { carve(1, S.ents[0].x, S.ents[0].y); recount(); }
      if (!S.over && cnt[1] / own.length >= GOAL) { S.over = S.won = true; lsSet(BK, S.best); win1(); }
      status(); draw();
    }
    const dir = k => { const d = NAMES.indexOf(k); if (d >= 0 && !S.over) S.ents[0].nd = d; };
    keys('n4-lg', (k, down, e) => { const d = dk(k); if (!d) return false; if (down) dir(d); return true; });
    bindPad(o, dir, () => { }); swipe4(o, dir);
    o.rs.onclick = landGrab; window.KN4.cur = S; loop(o.root, frame); status(); draw();
  }

  // ===== 2. Glow Worm
  function glowWorm() {
    const W = 360, H = 480, WW = 1400, WH = 1400, SP = 9, BK = 'n4-gw-best', GOAL = 30;
    const o = shell('n4-gw', 'Glow Worm 🪱', 'Slide your finger or mouse where you want to go, or use the left and right arrows. Eat the glowing dots to grow. Do not bump into another worm\'s body! Reach length 30 to win.', W, H);
    const win1 = once(() => win('Your glow worm grew to 30!'));
    const S = { worms: [], food: [], over: false, won: false, t: 0, best: lsGet(BK), held: {}, aim: null };
    function mkWorm(i, bot, len) {
      const x = R(150, WW - 150), y = R(150, WH - 150), a = R(0, 6.28), segs = [];
      for (let k = 0; k < len; k++) segs.push({ x: x - Math.cos(a) * SP * k, y: y - Math.sin(a) * SP * k });
      return { id: i, bot, x, y, a, tgt: a, segs, hue: bot ? (i * 47 + 20) % 360 : 150, alive: true, dead: 0, eaten: 0, prot: bot ? 0 : 1.5, think: 0 };
    }
    const newFood = () => ({ x: R(30, WW - 30), y: R(30, WH - 30), r: 4, h: rnd(360), v: 1 });
    for (let i = 0; i < 170; i++) S.food.push(newFood());
    S.worms.push(mkWorm(0, false, 8)); for (let i = 1; i <= 7; i++) S.worms.push(mkWorm(i, true, 8 + rnd(10)));
    const P = S.worms[0];
    function kill(w) {
      w.alive = false; w.dead = 3;
      for (let k = 0; k < w.segs.length; k += 2) S.food.push({ x: w.segs[k].x + R(-4, 4), y: w.segs[k].y + R(-4, 4), r: 6, h: w.hue, v: 2 });
      while (S.food.length > 360) S.food.shift();
      if (!w.bot) { S.over = true; S.best = Math.max(S.best, P.segs.length); lsSet(BK, S.best); beep([200, 150, 100]); }
    }
    function steerBot(w) {
      let ax = 0, ay = 0, bd = 260 * 260, bf = null;
      for (const f of S.food) { const dx = f.x - w.x, dy = f.y - w.y, d = dx * dx + dy * dy; if (d < bd) { bd = d; bf = f; } }
      if (bf) { const d = Math.sqrt(bd) || 1; ax += (bf.x - w.x) / d; ay += (bf.y - w.y) / d; } else { ax += Math.cos(w.a); ay += Math.sin(w.a); }
      for (const v of S.worms) {
        if (v === w || !v.alive) continue;
        for (let j = 0; j < v.segs.length; j += 2) { const s = v.segs[j], dx = s.x - w.x, dy = s.y - w.y, d2 = dx * dx + dy * dy; if (d2 < 75 * 75) { const d = Math.sqrt(d2) || 1; if ((dx * Math.cos(w.a) + dy * Math.sin(w.a)) / d > -0.3) { const k = (75 - d) / 75 * 5; ax -= dx / d * k; ay -= dy / d * k; } } }
      }
      if (w.x < 90) ax += 2; if (w.x > WW - 90) ax -= 2; if (w.y < 90) ay += 2; if (w.y > WH - 90) ay -= 2;
      w.tgt = Math.atan2(ay, ax);
    }
    function frame(dt) {
      S.t += dt;
      if (!S.over) {
        if (S.held.left) P.tgt -= 3.2 * dt; if (S.held.right) P.tgt += 3.2 * dt;
        if (S.aim) P.tgt = Math.atan2(S.aim[1] - H / 2, S.aim[0] - W / 2);
        P.prot = Math.max(0, P.prot - dt);
        for (const w of S.worms) {
          if (!w.alive) { w.dead -= dt; if (w.dead <= 0 && w.bot) { const n = mkWorm(w.id, true, 8); S.worms[w.id] = n; } continue; }
          if (w.bot) { w.think -= dt; if (w.think <= 0) { steerBot(w); w.think = 0.12; } }
          w.a = turnTo(w.a, w.tgt, (w.bot ? 3.6 : 4.4) * dt);
          const sp = w.bot ? 88 : 98; w.x = clamp(w.x + Math.cos(w.a) * sp * dt, 8, WW - 8); w.y = clamp(w.y + Math.sin(w.a) * sp * dt, 8, WH - 8);
          w.segs[0].x = w.x; w.segs[0].y = w.y;
          for (let i = 1; i < w.segs.length; i++) { const p = w.segs[i - 1], s = w.segs[i], dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d > SP) { const k = (d - SP) / d; s.x += dx * k; s.y += dy * k; } }
          for (const f of S.food) if (Math.abs(f.x - w.x) < 16 && Math.abs(f.y - w.y) < 16 && Math.hypot(f.x - w.x, f.y - w.y) < 16) {
            w.eaten += f.v; if (w.eaten >= 2) { w.eaten -= 2; const l = w.segs[w.segs.length - 1]; w.segs.push({ x: l.x, y: l.y }); }
            if (f.v > 1) { f.dead = true; } else { f.x = R(30, WW - 30); f.y = R(30, WH - 30); }
            if (!w.bot) beep([300 + rnd(300)]);
          }
        }
        S.food = S.food.filter(f => !f.dead); while (S.food.length < 170) S.food.push(newFood());
        for (const w of S.worms) {
          if (!w.alive || w.prot > 0) continue;
          for (const v of S.worms) { if (v === w || !v.alive) continue; let hit = false; for (let j = 0; j < v.segs.length; j++) if (Math.hypot(v.segs[j].x - w.x, v.segs[j].y - w.y) < 11) { hit = true; break; } if (hit) { kill(w); break; } }
        }
        if (P.alive && P.segs.length >= GOAL && !S.won) { S.won = true; win1(); }
        S.best = Math.max(S.best, P.segs.length);
      }
      draw(); o.st.textContent = `Length ${P.segs.length} of ${GOAL}  ·  Best ${S.best}` + (S.won ? '  ·  🎉 You win! Keep going!' : '');
    }
    function draw() {
      const cx = o.cx, ox = P.x - W / 2, oy = P.y - H / 2;
      cx.fillStyle = '#05081c'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#0d1440'; cx.fillRect(-ox, -oy, WW, WH);
      cx.strokeStyle = '#ffffff12'; cx.lineWidth = 1; cx.beginPath(); for (let x = -((ox % 60) + 60) % 60; x < W; x += 60) { cx.moveTo(x, 0); cx.lineTo(x, H); } for (let y = -((oy % 60) + 60) % 60; y < H; y += 60) { cx.moveTo(0, y); cx.lineTo(W, y); } cx.stroke();
      cx.strokeStyle = '#ff6b6b'; cx.lineWidth = 3; cx.strokeRect(-ox, -oy, WW, WH);
      for (const f of S.food) { const x = f.x - ox, y = f.y - oy; if (x < -10 || y < -10 || x > W + 10 || y > H + 10) continue; cx.globalAlpha = 0.25; circ(cx, x, y, f.r * 2, `hsl(${f.h},100%,60%)`); cx.globalAlpha = 1; circ(cx, x, y, f.r, `hsl(${f.h},100%,70%)`); }
      for (const w of S.worms) {
        if (!w.alive) continue; const rad = 6 + Math.min(3, w.segs.length / 25);
        for (let i = w.segs.length - 1; i >= 0; i--) { const s = w.segs[i], x = s.x - ox, y = s.y - oy; if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue; if (i % 2 === 0) { cx.globalAlpha = 0.2; circ(cx, x, y, rad + 4, `hsl(${w.hue},100%,60%)`); cx.globalAlpha = 1; } circ(cx, x, y, rad, `hsl(${w.hue},90%,${i === 0 ? 65 : 52 + (i % 4) * 2}%)`); }
        if (w.id === 0 && w.prot > 0) { cx.globalAlpha = 0.5 + 0.5 * Math.sin(S.t * 14); cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.beginPath(); cx.arc(w.x - ox, w.y - oy, rad + 6, 0, 6.28); cx.stroke(); cx.globalAlpha = 1; }
        eyes(cx, w.x - ox, w.y - oy, w.a, rad + 2);
      }
      if (S.over) overlay(cx, W, H, 'Oh no! You bumped', `Length ${P.segs.length}. Press Restart`);
    }
    const setAim = e => { S.aim = pt(o, e); };
    o.cv.addEventListener('pointerdown', e => { setAim(e); try { o.cv.setPointerCapture(e.pointerId); } catch (x) { } });
    o.cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) setAim(e); });
    keys('n4-gw', (k, down) => { const d = dk(k); if (d !== 'left' && d !== 'right') return false; if (down) S.aim = null; S.held[d] = down; return true; });
    o.rs.onclick = glowWorm; window.KN4.cur = S; loop(o.root, frame); draw();
  }

  // ===== 3. Blob Eat
  function blobEat() {
    const W = 360, H = 480, WW = 1600, WH = 1600, BK = 'n4-be-best', GOAL = 55;
    const o = shell('n4-be', 'Blob Eat 🟣', 'Move your finger or mouse and your blob follows. Eat the small dots and blobs smaller than you. Bigger blobs will eat YOU, so run away! Reach size 55 to win. Arrow keys work too.', W, H);
    const win1 = once(() => win('Your blob is huge!'));
    const COLS = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#38d9a9', '#4dabf7', '#9775fa', '#f783ac', '#a9e34b'];
    const S = { blobs: [], dots: [], over: false, won: false, t: 0, best: lsGet(BK), aim: null, held: {} };
    const mkDot = () => ({ x: R(20, WW - 20), y: R(20, WH - 20), c: pick(COLS) });
    for (let i = 0; i < 230; i++) S.dots.push(mkDot());
    const mkBlob = (i, bot, r, avoid) => { let x, y, n = 0; do { x = R(r, WW - r); y = R(r, WH - r); n++; } while (avoid && n < 20 && Math.hypot(x - avoid.x, y - avoid.y) < 350); return { id: i, bot, x, y, r, c: bot ? COLS[i % COLS.length] : '#845ef7', alive: true, dead: 0, tx: x, ty: y, think: 0 }; };
    S.blobs.push(mkBlob(0, false, 16)); for (let i = 1; i <= 14; i++) S.blobs.push(mkBlob(i, true, R(8, 34), S.blobs[0]));
    const P = S.blobs[0];
    function think(b) {
      let best = null, bd = 1e12, flee = null, fd = 1e12; const sight = 160 + b.r * 2;
      for (const v of S.blobs) { if (v === b || !v.alive) continue; const d = Math.hypot(v.x - b.x, v.y - b.y);
        if (v.r > b.r * 1.1 && d < sight && d < fd) { fd = d; flee = v; } else if (b.r > v.r * 1.15 && d < sight * 1.3 && d < bd) { bd = d; best = v; } }
      if (flee) { b.tx = b.x - (flee.x - b.x); b.ty = b.y - (flee.y - b.y); return; }
      if (best) { b.tx = best.x; b.ty = best.y; return; }
      let dd = 280 * 280, bt = null; for (const d of S.dots) { const q2 = (d.x - b.x) ** 2 + (d.y - b.y) ** 2; if (q2 < dd) { dd = q2; bt = d; } }
      if (bt) { b.tx = bt.x; b.ty = bt.y; } else if (Math.hypot(b.tx - b.x, b.ty - b.y) < 20) { b.tx = R(50, WW - 50); b.ty = R(50, WH - 50); }
      if (b.x < 80) b.tx = b.x + 200; if (b.x > WW - 80) b.tx = b.x - 200; if (b.y < 80) b.ty = b.y + 200; if (b.y > WH - 80) b.ty = b.y - 200;
    }
    const scaleOf = () => clamp(22 / P.r + 0.25, 0.4, 1.2);
    function frame(dt) {
      S.t += dt;
      if (!S.over) {
        let ax = 0, ay = 0, mag = 0;
        if (S.held.left || S.held.right || S.held.up || S.held.down) { ax = (S.held.right ? 1 : 0) - (S.held.left ? 1 : 0); ay = (S.held.down ? 1 : 0) - (S.held.up ? 1 : 0); mag = 1; }
        else if (S.aim) { ax = S.aim[0] - W / 2; ay = S.aim[1] - H / 2; const d = Math.hypot(ax, ay); mag = clamp(d / 50, 0, 1); }
        const al = Math.hypot(ax, ay) || 1;
        for (const b of S.blobs) {
          if (!b.alive) { b.dead -= dt; if (b.dead <= 0 && b.bot) { const n = mkBlob(b.id, true, R(8, Math.min(60, P.r * 1.4 + 10)), P); S.blobs[b.id] = n; } continue; }
          let vx, vy, m = 1;
          if (!b.bot) { vx = ax / al; vy = ay / al; m = mag; } else { b.think -= dt; if (b.think <= 0) { think(b); b.think = 0.2; } const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy) || 1; vx = dx / d; vy = dy / d; m = d < 8 ? 0 : 0.9; }
          const sp = 200 / (1 + b.r / 38) * m; b.x = clamp(b.x + vx * sp * dt, b.r, WW - b.r); b.y = clamp(b.y + vy * sp * dt, b.r, WH - b.r);
          for (const d of S.dots) if (Math.abs(d.x - b.x) < b.r && Math.abs(d.y - b.y) < b.r && Math.hypot(d.x - b.x, d.y - b.y) < b.r) { b.r = Math.sqrt(b.r * b.r + 12); d.x = R(20, WW - 20); d.y = R(20, WH - 20); d.c = pick(COLS); if (!b.bot) beep([500 + rnd(300)]); }
        }
        for (const a of S.blobs) for (const b of S.blobs) {
          if (a === b || !a.alive || !b.alive) continue;
          if (canEat(a, b)) { a.r = Math.min(260, mergeR(a.r, b.r)); b.alive = false; b.dead = 2.2; if (!b.bot) { S.over = true; S.best = Math.max(S.best, Math.round(P.r)); lsSet(BK, S.best); beep([200, 150, 100]); } else if (!a.bot) beep([440, 660]); }
        }
        S.best = Math.max(S.best, Math.round(P.r));
        if (P.alive && P.r >= GOAL && !S.won) { S.won = true; win1(); }
      }
      draw(); o.st.textContent = `Size ${Math.round(P.r)} of ${GOAL}  ·  Best ${S.best}` + (S.won ? '  ·  🎉 You win! Keep eating!' : '');
    }
    function draw() {
      const cx = o.cx, sc = scaleOf(), ox = P.x - W / 2 / sc, oy = P.y - H / 2 / sc;
      cx.fillStyle = '#f1f3f5'; cx.fillRect(0, 0, W, H);
      cx.save(); cx.scale(sc, sc); cx.translate(-ox, -oy);
      cx.fillStyle = '#fff'; cx.fillRect(0, 0, WW, WH); cx.strokeStyle = '#dee2e6'; cx.lineWidth = 1.5 / sc; cx.beginPath();
      for (let x = 0; x <= WW; x += 80) { cx.moveTo(x, 0); cx.lineTo(x, WH); } for (let y = 0; y <= WH; y += 80) { cx.moveTo(0, y); cx.lineTo(WW, y); } cx.stroke();
      cx.strokeStyle = '#fa5252'; cx.lineWidth = 6; cx.strokeRect(0, 0, WW, WH);
      const vw = W / sc, vh = H / sc;
      for (const d of S.dots) { if (d.x < ox - 10 || d.y < oy - 10 || d.x > ox + vw + 10 || d.y > oy + vh + 10) continue; circ(cx, d.x, d.y, 4, d.c); }
      const order = S.blobs.filter(b => b.alive).sort((a, b) => a.r - b.r);
      for (const b of order) {
        if (b.x + b.r < ox || b.y + b.r < oy || b.x - b.r > ox + vw || b.y - b.r > oy + vh) continue;
        circ(cx, b.x, b.y, b.r, b.c); cx.strokeStyle = 'rgba(0,0,0,.25)'; cx.lineWidth = Math.max(2, b.r * 0.08); cx.beginPath(); cx.arc(b.x, b.y, b.r - cx.lineWidth / 2, 0, 6.28); cx.stroke();
        if (b === P) { cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.beginPath(); cx.arc(b.x, b.y, b.r + 2, 0, 6.28); cx.stroke(); }
        const ang = b.bot ? Math.atan2(b.ty - b.y, b.tx - b.x) : (S.aim ? Math.atan2(S.aim[1] - H / 2, S.aim[0] - W / 2) : 0); eyes(cx, b.x, b.y, ang, b.r * 0.8);
      }
      cx.restore();
      if (S.over) overlay(cx, W, H, 'You got eaten!', `Size ${Math.round(P.r)}. Press Restart`);
    }
    o.cv.addEventListener('pointerdown', e => { S.aim = pt(o, e); try { o.cv.setPointerCapture(e.pointerId); } catch (x) { } });
    o.cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) S.aim = pt(o, e); });
    keys('n4-be', (k, down) => { const d = dk(k); if (!d) return false; S.held[d] = down; return true; });
    o.rs.onclick = blobEat; window.KN4.cur = S; loop(o.root, frame); draw();
  }

  // ===== 4. Slice It
  function sliceIt() {
    const W = 360, H = 480, G = 760, BK = 'n4-si-best', GOAL = 40;
    const o = shell('n4-si', 'Slice It 🍉', 'Fruit flies up! Press and swipe across it to slice it. Do not slice the bombs 💣. Three missed fruits or bombs and you are out. Slice many at once for a combo! Score 40 to win.', W, H);
    const win1 = once(() => win('Fruit slicing champion!'));
    const FR = ['🍉', '🍎', '🍊', '🍋', '🍇', '🍓', '🍍', '🥝', '🍑', '🍐'];
    const S = { items: [], halves: [], bits: [], trail: [], texts: [], score: 0, lives: 3, over: false, won: false, t: 0, spawn: 0.6, combo: { n: 0, t: -9 }, down: false, last: null, flash: 0, best: lsGet(BK) };
    function spawn() {
      const n = 1 + (Math.random() < 0.45 ? 1 : 0) + (Math.random() < 0.15 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const bomb = Math.random() < 0.16 && S.score > 2, x = R(50, W - 50), h = R(280, 400);
        S.items.push({ x, y: H + 30, vx: (W / 2 - x) * R(0.15, 0.5), vy: -Math.sqrt(2 * G * h), r: 27, bomb, e: bomb ? '💣' : pick(FR), rot: 0, vr: R(-4, 4), done: false });
      }
    }
    function sliceHit(it) {
      it.done = true;
      if (it.bomb) { S.lives--; S.flash = 0.35; beep([120, 90]); S.texts.push({ x: it.x, y: it.y, s: 'BOOM! -1', t: 1 }); for (let i = 0; i < 14; i++) S.bits.push({ x: it.x, y: it.y, vx: R(-260, 260), vy: R(-260, 100), c: pick(['#ffa94d', '#ff6b6b', '#ffd43b']), t: 0.6 }); }
      else {
        S.score++; beep([500 + rnd(400)]);
        S.halves.push({ x: it.x, y: it.y, vx: it.vx - 90, vy: it.vy * 0.4, e: it.e, rot: it.rot, vr: -3, side: 0 }, { x: it.x, y: it.y, vx: it.vx + 90, vy: it.vy * 0.4, e: it.e, rot: it.rot, vr: 3, side: 1 });
        for (let i = 0; i < 8; i++) S.bits.push({ x: it.x, y: it.y, vx: R(-180, 180), vy: R(-200, 60), c: pick(['#ff6b6b', '#ffa8a8', '#fff3bf']), t: 0.5 });
        const c = S.combo; if (S.t - c.t < 0.3) c.n++; else c.n = 1; c.t = S.t;
      }
      if (S.lives <= 0) { S.over = true; lsSet(BK, S.best); }
    }
    function blade(x1, y1, x2, y2) { for (const it of S.items) if (!it.done && segHitsCircle(x1, y1, x2, y2, it.x, it.y, it.r)) sliceHit(it); }
    function frame(dt) {
      S.t += dt; S.flash = Math.max(0, S.flash - dt);
      if (!S.over) {
        S.spawn -= dt; if (S.spawn <= 0) { spawn(); S.spawn = Math.max(0.5, 1.25 - S.score * 0.015) + R(0, 0.3); }
        for (const it of S.items) { it.vy += G * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt; if (it.x < it.r) it.vx = Math.abs(it.vx); if (it.x > W - it.r) it.vx = -Math.abs(it.vx);
          if (!it.done && it.y > H + 40 && it.vy > 0) { it.done = true; if (!it.bomb) { S.lives--; S.texts.push({ x: clamp(it.x, 30, W - 30), y: H - 30, s: 'Missed!', t: 1 }); beep([160]); if (S.lives <= 0) { S.over = true; lsSet(BK, S.best); } } } }
        const c = S.combo; if (c.n >= 2 && S.t - c.t > 0.3) { S.score += c.n; S.texts.push({ x: W / 2, y: H / 2, s: `Combo x${c.n}! +${c.n}`, t: 1.2 }); beep([600, 800, 1000]); c.n = 0; } else if (c.n === 1 && S.t - c.t > 0.3) c.n = 0;
        if (S.score >= GOAL && !S.won) { S.won = true; win1(); }
        S.best = Math.max(S.best, S.score);
      }
      S.items = S.items.filter(i => !i.done && i.y < H + 80);
      for (const h of S.halves) { h.vy += G * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt; } S.halves = S.halves.filter(h => h.y < H + 60);
      for (const b of S.bits) { b.vy += G * 0.6 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; } S.bits = S.bits.filter(b => b.t > 0);
      for (const t of S.texts) { t.t -= dt; t.y -= 20 * dt; } S.texts = S.texts.filter(t => t.t > 0);
      S.trail = S.trail.filter(p => S.t - p.t < 0.25);
      draw(); o.st.textContent = `Score ${S.score} of ${GOAL}  ·  ${hearts(S.lives)}  ·  Best ${S.best}` + (S.won ? '  ·  🎉 You win!' : '');
    }
    function draw() {
      const cx = o.cx, g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5f3dc4'); g.addColorStop(1, '#e599f7'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      cx.textAlign = 'center'; cx.textBaseline = 'middle';
      for (const it of S.items) { cx.save(); cx.translate(it.x, it.y); cx.rotate(it.rot); cx.font = '46px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; cx.fillText(it.e, 0, 2); cx.restore(); }
      for (const h of S.halves) { cx.save(); cx.translate(h.x, h.y); cx.rotate(h.rot); cx.beginPath(); cx.rect(h.side ? 0 : -30, -30, 30, 60); cx.clip(); cx.font = '46px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; cx.fillText(h.e, 0, 2); cx.restore(); }
      for (const b of S.bits) { cx.globalAlpha = clamp(b.t * 2, 0, 1); circ(cx, b.x, b.y, 3, b.c); } cx.globalAlpha = 1;
      for (let i = 1; i < S.trail.length; i++) { const a = S.trail[i - 1], b = S.trail[i]; cx.globalAlpha = clamp(1 - (S.t - b.t) / 0.25, 0, 1); cx.strokeStyle = '#fff'; cx.lineWidth = 6; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); } cx.globalAlpha = 1;
      cx.font = '800 20px system-ui,sans-serif'; for (const t of S.texts) { cx.globalAlpha = clamp(t.t * 2, 0, 1); cx.fillStyle = '#fff'; cx.fillText(t.s, t.x, t.y); } cx.globalAlpha = 1;
      if (S.flash > 0) { cx.fillStyle = `rgba(255,255,255,${S.flash * 2})`; cx.fillRect(0, 0, W, H); }
      cx.textAlign = 'left'; cx.textBaseline = 'alphabetic';
      if (S.over) overlay(cx, W, H, 'Game over', `Score ${S.score}. Press Restart`);
    }
    o.cv.addEventListener('pointerdown', e => { S.down = true; const [x, y] = pt(o, e); S.last = [x, y]; S.trail.push({ x, y, t: S.t }); try { o.cv.setPointerCapture(e.pointerId); } catch (z) { } });
    o.cv.addEventListener('pointermove', e => { if (!S.down || S.over) return; const [x, y] = pt(o, e); if (S.last) blade(S.last[0], S.last[1], x, y); S.last = [x, y]; S.trail.push({ x, y, t: S.t }); });
    ['pointerup', 'pointercancel'].forEach(ev => o.cv.addEventListener(ev, () => { S.down = false; S.last = null; }));
    o.rs.onclick = sliceIt; window.KN4.cur = S; loop(o.root, frame); draw();
  }

  // ===== 5. Sky Hop
  function skyHop() {
    const W = 360, H = 540, G = 1400, JUMP = 640, SPRING = 1020, BK = 'n4-sh-best', GOAL = 250;
    const o = shell('n4-sh', 'Sky Hop 🦘', 'Keep hopping up! Use the left and right arrows, the buttons, or press the left or right half of the screen. Bounce on the platforms, red springs fling you high, and blue ones slide. Reach 250 to win.', W, H, ['left', 'right']);
    const win1 = once(() => win('You hopped to the sky!'));
    const S = { p: { x: W / 2, y: H - 80, vy: -JUMP, face: 1, sq: 0 }, plats: [], cam: 0, top: 0, startY: H - 80, minY: H - 80, over: false, won: false, t: 0, held: {}, ptr: 0, best: lsGet(BK), lastT: 0 };
    S.cam = S.p.y - H * 0.6; S.plats.push({ x: W / 2, y: H - 40, w: 70, t: 0, base: W / 2, amp: 0, ph: 0, sp: false, gone: false });
    S.top = H - 40;
    const score = () => Math.max(0, Math.floor((S.startY - S.minY) / 10));
    function gen() {
      while (S.top > S.cam - 100) {
        const sc = score(), gap = R(55, 70 + Math.min(40, sc / 6)); S.top -= gap;
        let t = 0; const r = Math.random(); if (sc > 15 && r < Math.min(0.3, sc / 900)) t = 1; else if (sc > 40 && r > 1 - Math.min(0.2, sc / 1500) && S.lastT !== 2) t = 2;
        const w = 60 + (Math.random() < 0.3 ? 12 : 0) - Math.min(14, sc / 25), x = R(w / 2 + 6, W - w / 2 - 6);
        S.plats.push({ x, y: S.top, w, t, base: x, amp: t === 1 ? R(40, 90) : 0, ph: R(0, 6), sp: t === 0 && Math.random() < 0.07, gone: false }); S.lastT = t;
      }
    }
    gen();
    function frame(dt) {
      S.t += dt; const p = S.p;
      if (!S.over) {
        let dir = (S.held.right ? 1 : 0) - (S.held.left ? 1 : 0); if (!dir) dir = S.ptr;
        p.x += dir * 240 * dt; if (dir) p.face = dir; if (p.x < -12) p.x = W + 12; if (p.x > W + 12) p.x = -12;
        const prev = p.y; p.vy += G * dt; p.y += p.vy * dt; p.sq = Math.max(0, p.sq - dt * 4);
        for (const pl of S.plats) if (pl.t === 1) pl.x = clamp(pl.base + Math.sin(S.t * 1.4 + pl.ph) * pl.amp, pl.w / 2, W - pl.w / 2);
        for (const pl of S.plats) if (!pl.gone && landsOn(prev, p.y, p.vy, p.x, pl, 12)) {
          p.y = pl.y; p.sq = 1; if (pl.sp) { p.vy = -SPRING; beep([500, 800, 1100]); } else { p.vy = -JUMP; beep([420]); } if (pl.t === 2) pl.gone = true; break;
        }
        for (const pl of S.plats) if (pl.gone) { pl.y += 500 * dt; }
        S.minY = Math.min(S.minY, p.y); if (p.y < S.cam + H * 0.4) S.cam = p.y - H * 0.4;
        gen(); S.plats = S.plats.filter(pl => pl.y < S.cam + H + 60);
        const sc = score(); if (sc > S.best) { S.best = sc; lsSet(BK, sc); }
        if (sc >= GOAL && !S.won) { S.won = true; win1(); }
        if (p.y > S.cam + H + 40) { S.over = true; lsSet(BK, S.best); beep([200, 150, 100]); }
      }
      draw(); o.st.textContent = `Height ${score()} of ${GOAL}  ·  Best ${S.best}` + (S.won ? '  ·  🎉 You win! Keep going!' : '');
    }
    function draw() {
      const cx = o.cx, g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#74c0fc'); g.addColorStop(1, '#e7f5ff'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      cx.fillStyle = '#ffffffaa'; for (let i = 0; i < 5; i++) { const cy = (((i * 173 + 40 - S.cam * 0.2) % (H + 80)) + (H + 80)) % (H + 80) - 40, cxx = (i * 97 + 30) % W; cx.beginPath(); cx.ellipse(cxx, cy, 34, 12, 0, 0, 6.28); cx.ellipse(cxx + 18, cy - 8, 22, 12, 0, 0, 6.28); cx.fill(); }
      for (const pl of S.plats) { const y = pl.y - S.cam, c = pl.t === 1 ? '#339af0' : pl.t === 2 ? '#c08457' : '#51cf66';
        cx.fillStyle = c; cx.beginPath(); if (cx.roundRect) cx.roundRect(pl.x - pl.w / 2, y, pl.w, 12, 6); else cx.rect(pl.x - pl.w / 2, y, pl.w, 12); cx.fill(); cx.fillStyle = '#0002'; cx.fillRect(pl.x - pl.w / 2 + 4, y + 8, pl.w - 8, 3);
        if (pl.t === 2) { cx.strokeStyle = '#6b4423'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(pl.x - 6, y); cx.lineTo(pl.x - 2, y + 12); cx.moveTo(pl.x + 8, y); cx.lineTo(pl.x + 4, y + 12); cx.stroke(); }
        if (pl.sp) { cx.fillStyle = '#e03131'; cx.fillRect(pl.x - 8, y - 8, 16, 8); cx.fillStyle = '#fff'; cx.fillRect(pl.x - 8, y - 5, 16, 2); } }
      const p = S.p; cx.save(); cx.translate(p.x, p.y - S.cam - 16); cx.scale(p.face * (1 + p.sq * 0.15), 1 - p.sq * 0.15); cx.font = '34px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('🦘', 0, 0); cx.restore(); cx.textAlign = 'left'; cx.textBaseline = 'alphabetic';
      if (S.over) overlay(cx, W, H, 'You fell!', `Height ${score()}. Press Restart`);
    }
    o.cv.addEventListener('pointerdown', e => { S.ptr = pt(o, e)[0] < W / 2 ? -1 : 1; try { o.cv.setPointerCapture(e.pointerId); } catch (x) { } });
    o.cv.addEventListener('pointermove', e => { if (S.ptr) S.ptr = pt(o, e)[0] < W / 2 ? -1 : 1; });
    ['pointerup', 'pointercancel'].forEach(ev => o.cv.addEventListener(ev, () => { S.ptr = 0; }));
    keys('n4-sh', (k, down) => { const d = dk(k); if (d !== 'left' && d !== 'right') return false; S.held[d] = down; return true; });
    bindPad(o, k => { S.held[k] = true; }, k => { S.held[k] = false; });
    o.rs.onclick = skyHop; window.KN4.cur = S; loop(o.root, frame); draw();
  }

  // ===== 6. Tower Drop
  function towerDrop() {
    const W = 360, H = 480, CXT = 180, TR = 95, SPC = 72, TH = 13, BR = 10, G = 1800, BK = 'n4-td-best';
    const o = shell('n4-td', 'Tower Drop 🗼', 'Turn the tower with the left and right arrows, the buttons, or by dragging across it. Drop the ball through the gaps. Red parts pop the ball! Land on the gold floor to finish a level. Clear 3 levels to win.', W, H, ['left', 'right']);
    const win1 = once(() => win('You cleared the tower!'));
    const S = { level: 1, rings: [], rot: 0, ball: { y: 40, vy: 0 }, cam: 0, lives: 3, score: 0, over: false, won: false, t: 0, held: {}, drag: null, inv: 0, flash: 0, msg: '', msgT: 0, wait: 0, best: lsGet(BK), lastY: 40 };
    function build(level) {
      const n = Math.min(26, 7 + level * 3), rings = [];
      for (let k = 0; k < n; k++) {
        const s = Array(12).fill(1), gaps = Math.max(1, 3 - Math.floor(level / 2)) + (Math.random() < 0.3 ? 1 : 0), reds = Math.min(5, 1 + level + (k > 2 ? 1 : 0));
        let g0 = rnd(12); for (let i = 0; i < gaps; i++) s[(g0 + i) % 12] = 0;
        let c = 0; while (c < reds && k > 0) { const i = rnd(12); if (s[i] === 1) { s[i] = 2; c++; } else if (!s.includes(1)) break; }
        rings.push({ y: 200 + k * SPC, s, hue: (level * 60 + k * 8) % 360, passed: false, fin: false });
      }
      rings.push({ y: 200 + n * SPC, s: Array(12).fill(1), hue: 48, passed: false, fin: true });
      return rings;
    }
    function startLevel() { S.rings = build(S.level); S.ball = { y: 40, vy: 0 }; S.cam = 0; S.lastY = 40; S.rot = rnd(360); S.inv = 0.5; S.wait = 0; }
    startLevel();
    function say(m, t) { S.msg = m; S.msgT = t || 1.4; }
    function frame(dt) {
      S.t += dt; S.flash = Math.max(0, S.flash - dt); S.msgT = Math.max(0, S.msgT - dt); S.inv = Math.max(0, S.inv - dt);
      if (!S.over) {
        if (S.held.left) S.rot += 170 * dt; if (S.held.right) S.rot -= 170 * dt;
        if (S.wait > 0) { S.wait -= dt; if (S.wait <= 0) { S.level++; startLevel(); } }
        else {
          const b = S.ball; b.vy = Math.min(820, b.vy + G * dt); const pb = b.y + BR; b.y += b.vy * dt; const nb = b.y + BR;
          for (const r of S.rings) {
            if (b.vy > 0 && pb <= r.y + 1 && nb >= r.y) {
              const t = sliceAt(r, S.rot);
              if (t === 0) continue;
              if (t === 2 && S.inv <= 0) { S.lives--; S.flash = 0.5; beep([160, 110]); if (S.lives <= 0) { S.over = true; S.best = Math.max(S.best, S.score); lsSet(BK, S.best); } else { b.y = r.y - 45; b.vy = 0; S.inv = 1; say('Ouch! Try again'); } break; }
              b.y = r.y - BR; b.vy = -430; beep([r.fin ? 900 : 350]);
              if (r.fin) { S.score += 5; if (S.level >= 3) { if (!S.won) { S.won = true; win1(); } say('Level ' + S.level + ' clear! You win!', 2); } else say('Level ' + S.level + ' clear!', 2); S.wait = 1.6; b.vy = -300; }
              break;
            }
          }
          for (const r of S.rings) if (!r.passed && !r.fin && b.y > r.y + TH) { r.passed = true; S.score++; S.lastY = r.y - 50; }
          S.cam = Math.max(S.cam, b.y - 170);
        }
        S.best = Math.max(S.best, S.score);
      }
      draw(); o.st.textContent = `Level ${S.level}  ·  Score ${S.score}  ·  ${hearts(S.lives)}  ·  Best ${S.best}` + (S.won ? '  ·  🎉' : '');
    }
    function draw() {
      const cx = o.cx, g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#364fc7'); g.addColorStop(1, '#7048e8'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      cx.fillStyle = '#ced4da'; cx.fillRect(CXT - 26, 0, 52, H); cx.fillStyle = '#adb5bd'; cx.fillRect(CXT + 8, 0, 18, H);
      for (const r of S.rings) {
        const y = r.y - S.cam; if (y < -20 || y > H + 20) continue;
        for (let i = 0; i < 12; i++) {
          if (!r.s[i]) continue;
          let a0 = ((((i * 30 + S.rot + 180) % 360) + 360) % 360) - 180, a1 = a0 + 30; if (a1 < -90 || a0 > 90) continue; a0 = Math.max(a0, -90); a1 = Math.min(a1, 90);
          const x0 = CXT + TR * Math.sin(a0 * Math.PI / 180), x1 = CXT + TR * Math.sin(a1 * Math.PI / 180), mid = (a0 + a1) / 2, sh = 1 - Math.abs(mid) / 140;
          cx.fillStyle = r.s[i] === 2 ? `hsl(0,80%,${40 * sh + 12}%)` : r.fin ? `hsl(48,95%,${55 * sh + 8}%)` : `hsl(${r.hue},70%,${55 * sh + 8}%)`; cx.fillRect(x0, y, x1 - x0 + 0.6, TH);
          cx.fillStyle = '#fff4'; cx.fillRect(x0, y, x1 - x0 + 0.6, 3);
        }
      }
      const by = S.ball.y - S.cam; circ(cx, CXT, by + BR + 2, BR * 0.9, '#0003'); circ(cx, CXT, by, BR, '#fff'); circ(cx, CXT - 3, by - 3, BR * 0.35, '#ffe3e3'); circ(cx, CXT + 3, by - 1, 2, '#111'); circ(cx, CXT - 3, by - 1, 2, '#111');
      if (S.msgT > 0) { cx.textAlign = 'center'; cx.fillStyle = '#fff'; cx.font = '800 26px system-ui,sans-serif'; cx.fillText(S.msg, W / 2, 60); cx.textAlign = 'left'; }
      if (S.flash > 0) { cx.fillStyle = `rgba(255,0,0,${S.flash * 0.6})`; cx.fillRect(0, 0, W, H); }
      if (S.over) overlay(cx, W, H, 'Game over', `Score ${S.score}. Press Restart`);
    }
    o.cv.addEventListener('pointerdown', e => { S.drag = pt(o, e)[0]; try { o.cv.setPointerCapture(e.pointerId); } catch (x) { } });
    o.cv.addEventListener('pointermove', e => { if (S.drag === null) return; const x = pt(o, e)[0]; S.rot += (x - S.drag) * 0.9; S.drag = x; });
    ['pointerup', 'pointercancel'].forEach(ev => o.cv.addEventListener(ev, () => { S.drag = null; }));
    keys('n4-td', (k, down) => { const d = dk(k); if (d !== 'left' && d !== 'right') return false; S.held[d] = down; return true; });
    bindPad(o, k => { S.held[k] = true; }, k => { S.held[k] = false; });
    o.rs.onclick = towerDrop; window.KN4.cur = S; loop(o.root, frame); draw();
  }

  // ===== 7. Lane Hop
  function laneHop() {
    const W = 360, H = 480, CELL = 40, COLS = 9, BK = 'n4-lh-best', GOAL = 30;
    const o = shell('n4-lh', 'Lane Hop 🐥', 'Hop forward as far as you can! Tap, press the up arrow or swipe up to hop. Dodge the cars, ride the logs over the water, and never get left behind. Reach 30 rows to win.', W, H, ['left', 'up', 'down', 'right']);
    const win1 = once(() => win('You hopped 30 rows!'));
    const S = { lanes: [], px: 4 * CELL + 20, pr: 1, max: 1, cam: 0, hop: null, queue: null, started: false, over: false, won: false, why: '', t: 0, best: lsGet(BK) };
    function genLane(i) {
      const prev = S.lanes[i - 1], lvl = Math.min(1, i / 60); let type = 'grass';
      if (i >= 3) { const r = Math.random(); type = r < 0.3 ? 'grass' : r < 0.68 ? 'road' : 'river'; if (prev && prev.type === type && prev.run >= (type === 'road' ? 3 : type === 'river' ? 2 : 3)) type = 'grass'; }
      const lane = { type, dir: Math.random() < 0.5 ? -1 : 1, objs: [], trees: new Set(), speed: 0, run: prev && prev.type === type ? prev.run + 1 : 1 };
      if (type === 'grass' && i >= 3) { const n = rnd(4); for (let k = 0; k < n; k++) lane.trees.add(rnd(COLS)); }
      else if (type === 'road') { lane.speed = R(50, 110) + lvl * 60; const n = 1 + rnd(3); for (let k = 0; k < n; k++) { const w = Math.random() < 0.25 ? 80 : 44; lane.objs.push({ w, e: w > 50 ? '🚚' : pick(['🚗', '🚕', '🚙']), x0: k * LL / n + R(0, Math.max(0, LL / n - w - 90)) }); } }
      else if (type === 'river') { lane.speed = R(35, 70) + lvl * 30; const n = 2 + rnd(2); for (let k = 0; k < n; k++) { const w = R(84, 130); lane.objs.push({ w, x0: k * LL / n + R(0, Math.max(0, LL / n - w - 50)) }); } }
      return lane;
    }
    const ensure = n => { while (S.lanes.length <= n) S.lanes.push(genLane(S.lanes.length)); };
    ensure(20);
    const colOf = px => clamp(Math.round((px - 20) / CELL), 0, COLS - 1);
    function die(why) { if (S.over) return; S.over = true; S.why = why; S.best = Math.max(S.best, S.max); lsSet(BK, S.best); beep([200, 140, 90]); }
    function startHop(dc, dr) {
      const nr = S.pr + dr; if (nr < 0) return; ensure(nr + 14); const lane = S.lanes[nr]; let tx = S.px + dc * CELL;
      if (tx < 20 - 1 || tx > W - 20 + 1) return;
      if (lane.type === 'grass') { const c = colOf(tx); if (lane.trees.has(c)) return; tx = c * CELL + 20; }
      S.hop = { t: 0, fx: S.px, tx, fr: S.pr, tr: nr }; S.started = true; beep([380 + nr % 5 * 40]);
    }
    function input(k) {
      if (S.over) return;
      const m = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] }[k]; if (!m) return;
      if (S.hop) S.queue = m; else startHop(m[0], m[1]);
    }
    function frame(dt) {
      S.t += dt;
      if (!S.over) {
        if (S.hop) {
          const h = S.hop; h.t += dt / 0.11; S.px = h.fx + (h.tx - h.fx) * Math.min(1, h.t);
          if (h.t >= 1) { S.px = h.tx; S.pr = h.tr; S.hop = null; const lane = S.lanes[S.pr];
            if (S.pr > S.max) { S.max = S.pr; if (S.max > S.best) { S.best = S.max; lsSet(BK, S.best); } if (S.max >= GOAL && !S.won) { S.won = true; win1(); } }
            if (lane.type === 'river' && !laneHit(lane, S.t, S.px, 8)) die('Splash! You fell in the water.');
            else if (lane.type === 'road' && laneHit(lane, S.t, S.px, 13)) die('Bonk! A car hit you.');
            if (!S.over && S.queue) { const m = S.queue; S.queue = null; startHop(m[0], m[1]); } }
        } else {
          const lane = S.lanes[S.pr];
          if (lane.type === 'river') { if (!laneHit(lane, S.t, S.px, 8)) die('Splash! You fell in the water.'); else { S.px += lane.dir * lane.speed * dt; if (S.px < -4 || S.px > W + 4) die('You were swept away!'); } }
          else if (lane.type === 'road' && laneHit(lane, S.t, S.px, 13)) die('Bonk! A car hit you.');
        }
        const target = S.pr - 3; if (S.cam < target) S.cam += (target - S.cam) * Math.min(1, dt * 6);
        if (S.started) S.cam += (0.2 + 0.004 * S.max) * dt;
        if (S.pr < S.cam - 0.3 && !S.over) die('Too slow! Keep hopping forward.');
        ensure(Math.ceil(S.cam) + 15);
      }
      draw(); o.st.textContent = `Rows ${S.max} of ${GOAL}  ·  Best ${S.best}` + (S.won ? '  ·  🎉 You win! Keep going!' : '') + (S.over ? '  ·  ' + S.why : '');
    }
    function draw() {
      const cx = o.cx; cx.fillStyle = '#69db7c'; cx.fillRect(0, 0, W, H); cx.textAlign = 'center'; cx.textBaseline = 'middle';
      const r0 = Math.max(0, Math.floor(S.cam) - 1);
      for (let r = r0; r <= Math.ceil(S.cam) + 13; r++) {
        const lane = S.lanes[r]; if (!lane) continue; const y = H - (r - S.cam + 1) * CELL;
        if (lane.type === 'grass') { cx.fillStyle = r % 2 ? '#8ce99a' : '#69db7c'; cx.fillRect(0, y, W, CELL); cx.font = '30px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; for (const c of lane.trees) cx.fillText('🌳', c * CELL + 20, y + 22); }
        else if (lane.type === 'road') { cx.fillStyle = '#495057'; cx.fillRect(0, y, W, CELL); cx.fillStyle = '#ffffff55'; for (let x = 0; x < W; x += 40) cx.fillRect(x + 6, y + CELL - 2, 22, 2);
          for (let k = 0; k < lane.objs.length; k++) { const ob = lane.objs[k], x = laneObjX(lane, k, S.t); for (const xx of [x, x - LL]) { if (xx > W || xx + ob.w < 0) continue; cx.save(); cx.translate(xx + ob.w / 2, y + 22); if (lane.dir > 0) cx.scale(-1, 1); cx.font = (ob.w > 50 ? 50 : 34) + 'px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; cx.fillText(ob.e, 0, 0); cx.restore(); } } }
        else { cx.fillStyle = '#4dabf7'; cx.fillRect(0, y, W, CELL); cx.fillStyle = '#ffffff44'; for (let x = (S.t * 12 * lane.dir % 60 + 60) % 60 - 60; x < W; x += 60) cx.fillRect(x, y + 10, 24, 2);
          for (let k = 0; k < lane.objs.length; k++) { const ob = lane.objs[k], x = laneObjX(lane, k, S.t); for (const xx of [x, x - LL]) { if (xx > W || xx + ob.w < 0) continue; cx.fillStyle = '#a5673f'; cx.beginPath(); if (cx.roundRect) cx.roundRect(xx, y + 5, ob.w, CELL - 10, 10); else cx.rect(xx, y + 5, ob.w, CELL - 10); cx.fill(); cx.fillStyle = '#7d4a26'; for (let s = 14; s < ob.w - 6; s += 22) cx.fillRect(xx + s, y + 9, 3, CELL - 18); } } }
      }
      const py = H - (S.pr - S.cam + 1) * CELL, h = S.hop ? Math.sin(Math.min(1, S.hop.t) * Math.PI) * 12 : 0, fy = S.hop ? py - (S.hop.tr - S.hop.fr) * CELL * Math.min(1, S.hop.t) : py;
      circ(cx, S.px, fy + 32, 10, '#0003'); cx.font = '32px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; cx.fillText('🐥', S.px, fy + 20 - h);
      cx.textAlign = 'left'; cx.textBaseline = 'alphabetic';
      if (S.over) overlay(cx, W, H, 'Game over', `${S.why} Rows ${S.max}.`);
    }
    keys('n4-lh', (k, down) => { const d = dk(k); if (!d) { if (k === ' ' && down) { input('up'); return true; } return false; } if (down) input(d); return true; });
    bindPad(o, input, () => { });
    let sx = 0, sy = 0, on = false;
    o.cv.addEventListener('pointerdown', e => { on = true; [sx, sy] = pt(o, e); });
    o.cv.addEventListener('pointerup', e => { if (!on) return; on = false; const [x, y] = pt(o, e), dx = x - sx, dy = y - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) input('up'); else input(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); });
    o.cv.addEventListener('pointercancel', () => { on = false; });
    o.rs.onclick = laneHop; window.KN4.cur = S; loop(o.root, frame); draw();
  }

  reg(4, ['🟦', 'Land Grab', 'Claim land, dodge rivals', '#1c7ed6', landGrab]);
  reg(3, ['🪱', 'Glow Worm', 'Eat glow, avoid bumps', '#2b8a3e', glowWorm]);
  reg(3, ['🟣', 'Blob Eat', 'Eat or be eaten', '#7048e8', blobEat]);
  reg(2, ['🍉', 'Slice It', 'Swipe the fruit', '#e03131', sliceIt]);
  reg(2, ['🦘', 'Sky Hop', 'Hop up forever', '#1098ad', skyHop]);
  reg(3, ['🗼', 'Tower Drop', 'Spin and fall', '#5f3dc4', towerDrop]);
  reg(2, ['🐥', 'Lane Hop', 'Hop roads and rivers', '#f08c00', laneHop]);
})();
