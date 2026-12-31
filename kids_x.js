/* kids_x.js: Carrom (board games) and Cricket (bands 2-5). Prefix kx- */
(function () {
  const reg = (b, e) => { (window.KG = window.KG || {})[b] = ((window.KG || {})[b] || []).concat([e]); };
  function fit() { if (innerWidth < 700) { const t = app.getBoundingClientRect().top + scrollY - 6; if (t > 0) scrollTo(0, t); } }
  function css() {
    if (document.getElementById('kx-style')) return;
    const s = document.createElement('style'); s.id = 'kx-style';
    s.textContent = '.kx-box{max-width:440px;margin:0 auto;text-align:center}.kx-box canvas{width:min(100%,420px);height:auto;aspect-ratio:var(--kxa,1);touch-action:none;border-radius:12px;display:block;margin:6px auto;background:#222;user-select:none;-webkit-user-select:none}'
      + '.kx-row{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:6px 0}.kx-row input[type=range]{width:min(70%,300px)}'
      + '.kx-st{font-size:clamp(14px,4vw,18px);font-weight:800;min-height:24px}.kx-pmw{height:16px;width:min(100%,420px);margin:4px auto;background:#ddd;border-radius:8px;overflow:hidden}'
      + '#kx-pm{height:100%;width:0;background:linear-gradient(90deg,#51cf66,#fcc419,#fa5252)}.kx-box .go{font-size:clamp(18px,5vw,26px);padding:10px 22px}.kx-box .txt{font-size:clamp(12px,3.4vw,15px)}';
    document.head.appendChild(s);
  }

  //#LOGIC-START
  const PK = [[14, 14], [386, 14], [14, 386], [386, 386]], PRAD = 21, WL = 12, WH = 388, RC = 11, RS = 13, FR = 0.982;
  const mk = (x, y, t) => ({ x, y, vx: 0, vy: 0, t, r: t === 's' ? RS : RC, m: t === 's' ? 1.6 : 1 });
  function layout() {
    const it = [mk(200, 200, 'q')];
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; it.push(mk(200 + 24 * Math.cos(a), 200 + 24 * Math.sin(a), k % 2 ? 'w' : 'b')); }
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; it.push(mk(200 + 47 * Math.cos(a), 200 + 47 * Math.sin(a), k % 2 ? 'w' : 'b')); }
    return it;
  }
  function newG() { return { items: layout(), pk: { w: 0, b: 0 }, q: { state: 'board', by: null }, turn: 'w', ev: [] }; }
  function stepWorld(G) {
    const its = G.items;
    for (let k = 0; k < 4; k++) {
      for (const o of its) { o.x += o.vx / 4; o.y += o.vy / 4; }
      for (let i = its.length - 1; i >= 0; i--) {
        const o = its[i];
        for (const p of PK) if (Math.hypot(o.x - p[0], o.y - p[1]) < PRAD) { its.splice(i, 1); G.ev.push(o.t); break; }
      }
      for (const o of its) {
        if (o.x < WL + o.r) { o.x = WL + o.r; o.vx = Math.abs(o.vx) * 0.8; } else if (o.x > WH - o.r) { o.x = WH - o.r; o.vx = -Math.abs(o.vx) * 0.8; }
        if (o.y < WL + o.r) { o.y = WL + o.r; o.vy = Math.abs(o.vy) * 0.8; } else if (o.y > WH - o.r) { o.y = WH - o.r; o.vy = -Math.abs(o.vy) * 0.8; }
      }
      for (let i = 0; i < its.length; i++) for (let j = i + 1; j < its.length; j++) {
        const a = its[i], b = its[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), md = a.r + b.r;
        if (d < md && d > 1e-4) {
          const nx = dx / d, ny = dy / d, ov = md - d, tm = a.m + b.m;
          a.x -= nx * ov * b.m / tm; a.y -= ny * ov * b.m / tm; b.x += nx * ov * a.m / tm; b.y += ny * ov * a.m / tm;
          const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rv < 0) { const j2 = -1.92 * rv / (1 / a.m + 1 / b.m); a.vx -= j2 * nx / a.m; a.vy -= j2 * ny / a.m; b.vx += j2 * nx / b.m; b.vy += j2 * ny / b.m; }
        }
      }
    }
    let moving = false;
    for (const o of its) { o.vx *= FR; o.vy *= FR; if (Math.hypot(o.vx, o.vy) < 0.06) o.vx = o.vy = 0; else moving = true; }
    return moving;
  }
  function spawn(G, t) {
    const ok = (x, y) => x > 30 && x < 370 && y > 30 && y < 370 && G.items.every(o => Math.hypot(o.x - x, o.y - y) >= 2 * RC + 1);
    for (let rad = 0; rad < 160; rad += 6) for (let a = 0; a < 6.28; a += 0.4) {
      const x = 200 + rad * Math.cos(a), y = 200 + rad * Math.sin(a);
      if (ok(x, y)) { G.items.push(mk(x, y, t)); return; }
      if (rad === 0) break;
    }
    G.items.push(mk(200, 200, t));
  }
  // Applies the finished shot of side G.turn. Returns {extra, winner, msg}
  function resolve(G) {
    const s = G.turn, ev = G.ev, wasPend = G.q.state === 'pending', foul = ev.includes('s'); let got = false, qNow = false, msg = '';
    for (const t of ev) {
      if (t === 'q') { G.q = { state: 'pending', by: s }; qNow = true; }
      else if (t === 'w' || t === 'b') { G.pk[t]++; if (t === s) { got = true; if (G.q.state === 'pending' && G.q.by === s && !foul) G.q.state = 'covered'; } }
    }
    if (qNow && !foul && (got || G.pk[s] >= 9)) G.q.state = 'covered';
    let extra;
    if (foul) {
      msg = 'Foul! Striker fell in a pocket.';
      if (G.q.state === 'pending') { G.q = { state: 'board', by: null }; spawn(G, 'q'); msg += ' Queen is back.'; }
      if (G.pk[s] > 0) { G.pk[s]--; spawn(G, s); msg += ' One piece returned.'; }
      extra = false;
    } else if (G.q.state === 'pending') {
      if (wasPend) { G.q = { state: 'board', by: null }; spawn(G, 'q'); msg = 'Queen not covered, she goes back.'; extra = false; }
      else { msg = 'Queen! Pocket one of yours to cover her.'; extra = true; }
    } else { extra = got; if (qNow && G.q.state === 'covered') msg = 'Queen covered!'; }
    let winner = null; const done = G.q.state === 'covered', o = s === 'w' ? 'b' : 'w';
    if (done && G.pk[s] >= 9) winner = s; else if (done && G.pk[o] >= 9) winner = o;
    if (!extra) G.turn = o;
    G.ev = [];
    return { extra, winner, msg };
  }
  const segDist = (o, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1; let t = ((o.x - ax) * dx + (o.y - ay) * dy) / l2; t = Math.max(0, Math.min(1, t));
    return Math.hypot(o.x - (ax + t * dx), o.y - (ay + t * dy));
  };
  const baseY = s => s === 'b' ? 60 : 340;
  const strikerFree = (G, x, y) => G.items.every(o => Math.hypot(o.x - x, o.y - y) > RS + o.r + 0.5);
  // Computer / test player: returns {x, dx, dy, v} (dx,dy unit direction, v launch speed)
  function aiPlan(G, diff, s) {
    const y = baseY(s), sg = s === 'b' ? 1 : -1, qOk = diff > 0 || G.items.every(o => o.t !== s);
    const own = G.items.filter(o => o.t === s || (o.t === 'q' && qOk)); let best = null;
    const noise = [0.1, 0.035, 0.008][diff], freeXs = [];
    for (let x = 75; x <= 325; x += 12.5) if (strikerFree(G, x, y)) freeXs.push(x);
    if (!freeXs.length) freeXs.push(200);
    if (!(diff === 0 && Math.random() > 0.65)) for (const x of freeXs) for (const t of own) for (const p of PK) {
      const ux = p[0] - t.x, uy = p[1] - t.y, L = Math.hypot(ux, uy), nx = ux / L, ny = uy / L;
      const gx = t.x - nx * (RS + t.r), gy = t.y - ny * (RS + t.r), dx = gx - x, dy = gy - y, S = Math.hypot(dx, dy);
      if (dy * sg <= 0 || S < 1) continue;
      const cut = (dx * nx + dy * ny) / S; if (cut < 0.4) continue;
      if (gx < WL + RS || gx > WH - RS || gy < WL + RS || gy > WH - RS) continue;
      let bad = false;
      for (const o of G.items) {
        if (o === t) continue;
        if (segDist(o, x, y, gx, gy) < RS + o.r) bad = true; else if (diff > 0 && segDist(o, t.x, t.y, p[0], p[1]) < t.r + o.r - 1) bad = true;
        if (bad) break;
      }
      if (bad) continue;
      const sc = cut * 100 - (S + L) * 0.08 + (t.t === 'q' ? 5 : 0) + (diff === 0 ? Math.random() * 80 : 0);
      if (!best || sc > best.sc) best = { sc, x, gx, gy, S, L, cut };
    }
    let ax, ay, v, x;
    if (best) {
      x = best.x; ax = best.gx - x; ay = best.gy - y;
      v = ((best.L * 0.018 + 1.3) / (1.1 * best.cut) + best.S * 0.018) * (diff === 0 ? 0.7 + Math.random() * 0.7 : 1 + (Math.random() - 0.5) * 0.1);
    } else {
      x = freeXs[rnd(freeXs.length)]; const t = own.length ? pick(own) : { x: 200, y: 200 };
      ax = t.x - x; ay = t.y - y; if (ay * sg <= 0) { ax = 0; ay = sg; } v = 6 + Math.random() * 5;
    }
    const l = Math.hypot(ax, ay) || 1; let a = Math.atan2(ax / l, ay / l * sg) + (Math.random() - 0.5) * 2 * noise;
    a = Math.max(-1.35, Math.min(1.35, a));
    return { x, dx: Math.sin(a), dy: Math.cos(a) * sg, v: Math.max(4, Math.min(14, v)) };
  }
  function fire(G, x, y, dx, dy, v, side) { const o = mk(x, y, 's'); o.vx = dx * v; o.vy = dy * v; o.side = side; G.items.push(o); G.ev = []; }
  // Cricket logic: e = tap time minus ideal hit time (seconds, negative = early), h = half width of the "perfect" window
  function judge(e, h) {
    const a = Math.abs(e);
    if (a <= h) return { r: 6, t: 'SIX! 🎉' };
    if (a <= 2 * h) return { r: 4, t: 'FOUR! 🏏' };
    if (a <= 3.2 * h) return { r: 2, t: 'Two runs!' };
    if (e > 0) return { r: 1, t: 'Late edge, 1 run' };
    if (e >= -6 * h) return { out: true, caught: true, t: 'Caught! OUT 😱' };
    return { r: 0, t: 'Too early! Dot ball' };
  }
  const CK = { 2: { T: 2.1, h: 0.11, tg: [8, 5], w: 4 }, 3: { T: 1.7, h: 0.09, tg: [13, 6], w: 3 }, 4: { T: 1.4, h: 0.075, tg: [18, 7], w: 3 }, 5: { T: 1.15, h: 0.06, tg: [23, 8], w: 3 } };
  //#LOGIC-END

  // ---------------- CARROM ----------------
  let cDiff = 1;
  function carrom() {
    clearTimers(); css(); fit();
    const G = newG(); let mode = 'aim', aim = 0, sx = 200, meter = null, drag = null, msg = '', over = false;
    G.st = true;
    app.innerHTML = '<div class="card kx-box" id="kx-cr" style="--kxa:1"><div class="q">🎯 Carrom: pocket all 9 ⚪ first!</div>'
      + '<div class="kx-row" id="kx-df">' + ['Easy', 'Medium', 'Hard'].map((n, i) => '<button class="pill' + (i === cDiff ? ' on' : '') + '" data-d="' + i + '">' + n + '</button>').join('') + '</div>'
      + '<div class="kx-st" id="kx-st"></div><canvas id="kx-cv" width="800" height="800"></canvas>'
      + '<div class="kx-row"><span>Slide striker</span><input type="range" id="kx-sl" min="70" max="330" value="200" aria-label="Slide striker"></div>'
      + '<div class="kx-pmw"><div id="kx-pm"></div></div>'
      + '<div class="kx-row"><button class="pill" id="kx-l" aria-label="Aim left">◀</button><button class="go" id="kx-sh">🎯 Shoot</button><button class="pill" id="kx-r" aria-label="Aim right">▶</button></div>'
      + '<div class="kx-row"><button class="go" id="kx-again" hidden>Play again</button></div><div class="txt">Slide the striker, then drag back from it like a slingshot and let go. Keys: ◀ ▶ aim, A/D slide, Space = start power, Space again = shoot.</div></div>';
    const root = $('#kx-cr'), cv = $('#kx-cv'), cx = cv.getContext('2d'), st = $('#kx-st'), pm = $('#kx-pm'), sl = $('#kx-sl'), sh = $('#kx-sh');
    cx.scale(2, 2);
    const sfree = () => strikerFree(G, sx, 340);
    function status() {
      const qt = G.q.state === 'board' ? '👑 on board' : G.q.state === 'pending' ? '👑 cover it!' : '👑 covered';
      st.textContent = (over ? msg : (mode === 'aim' ? '👉 Your turn. ' : mode === 'ai' ? '🤖 Computer is aiming... ' : '') + msg) + '  | You ⚪ ' + G.pk.w + '/9  Computer ⚫ ' + G.pk.b + '/9  ' + qt;
    }
    function doFire(pw) {
      if (mode !== 'aim' || over) return;
      if (!sfree()) { msg = 'A coin is under the striker, slide it a bit.'; status(); return; }
      fire(G, sx, 340, Math.sin(aim), -Math.cos(aim), 3 + pw * 11.5, 'w'); G.st = false; mode = 'roll'; msg = ''; meter = null; sh.textContent = '🎯 Shoot'; status();
    }
    function aiMove() {
      if (!root.isConnected || over) return;
      const pl = aiPlan(G, cDiff, 'b'); G.st = { x: pl.x, y: 60 }; status();
      timers.push(setTimeout(() => { if (!root.isConnected) return; fire(G, pl.x, 60, pl.dx, pl.dy, pl.v, 'b'); G.st = false; mode = 'roll'; msg = ''; status(); }, 650));
    }
    function nextTurn() {
      if (G.turn === 'w') { mode = 'aim'; G.st = true; } else { mode = 'ai'; G.st = null; timers.push(setTimeout(aiMove, 900)); }
      status();
    }
    function endShot() {
      G.items = G.items.filter(o => o.t !== 's'); const side = G.turn, r = resolve(G); msg = r.msg;
      if (r.winner) {
        over = true; mode = 'over'; G.st = false;
        if (r.winner === 'w') { msg = '🏆 You win!'; win('You win the carrom!'); } else { msg = '🤖 Computer wins. You lost, try again!'; beep([250, 180, 120]); }
        $('#kx-again').hidden = false; status(); return;
      }
      if (r.extra && !msg) msg = side === 'w' ? 'Pocketed! Shoot again.' : 'Computer shoots again.';
      nextTurn();
    }
    function canvasXY(e) { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) * 400 / b.width, y: (e.clientY - b.top) * 400 / b.height }; }
    function dragUpd(e) {
      const p = canvasXY(e), vx = sx - p.x, vy = 340 - p.y, len = Math.hypot(vx, vy);
      if (vy > -3) { drag.pow = 0; return; }
      aim = Math.max(-1.3, Math.min(1.3, Math.atan2(vx, -vy))); drag.pow = Math.min(len, 110) / 110; drag.p = p;
    }
    cv.onpointerdown = e => { if (mode !== 'aim') return; drag = { pow: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} dragUpd(e); };
    cv.onpointermove = e => { if (drag) dragUpd(e); };
    cv.onpointerup = () => { if (!drag) return; const pw = drag.pow; drag = null; if (pw > 0.1) doFire(pw); };
    cv.onpointercancel = () => { drag = null; };
    sl.oninput = () => { sx = +sl.value; };
    const shootKey = () => {
      if (mode !== 'aim') return;
      if (!meter) { meter = { t0: performance.now() }; sh.textContent = '🔥 Fire now!'; }
      else doFire(Math.max(0.15, 0.5 - 0.5 * Math.cos((performance.now() - meter.t0) / 450)));
    };
    sh.onclick = shootKey; $('#kx-again').onclick = carrom;
    $('#kx-l').onclick = () => { aim = Math.max(-1.3, aim - 0.05); };
    $('#kx-r').onclick = () => { aim = Math.min(1.3, aim + 0.05); };
    $('#kx-df').onclick = e => { const d = e.target.getAttribute && e.target.getAttribute('data-d'); if (d !== null && d !== undefined) { cDiff = +d; carrom(); } };
    function key(e) {
      if (!root.isConnected) { window.removeEventListener('keydown', key); return; }
      if (mode !== 'aim') return; const k = e.key, tg = e.target;
      if (k === 'ArrowLeft') { aim = Math.max(-1.3, aim - 0.04); e.preventDefault(); }
      else if (k === 'ArrowRight') { aim = Math.min(1.3, aim + 0.04); e.preventDefault(); }
      else if (k === 'a' || k === 'A') { sx = Math.max(70, sx - 6); sl.value = sx; }
      else if (k === 'd' || k === 'D') { sx = Math.min(330, sx + 6); sl.value = sx; }
      else if (k === ' ' || k === 'Enter') { if (tg && tg.closest && tg.closest('button')) return; e.preventDefault(); shootKey(); }
    }
    if (window.KAuto) KAuto.make({ host: root, alive: () => root.isConnected, step: () => {
      if (over) return 'stop'; if (mode !== 'aim') return false;
      const pl = aiPlan(G, Math.min(cDiff, 1), 'w'); sx = pl.x; sl.value = sx; aim = Math.atan2(pl.dx, -pl.dy);
      fire(G, pl.x, 340, pl.dx, pl.dy, pl.v, 'w'); G.st = false; mode = 'roll'; msg = ''; meter = null; sh.textContent = '🎯 Shoot'; status(); return true; } });
    window.addEventListener('keydown', key);
    function draw() {
      const c = cx; c.clearRect(0, 0, 400, 400);
      c.fillStyle = '#7a4a1e'; c.fillRect(0, 0, 400, 400); c.fillStyle = '#f0d29a'; c.fillRect(WL, WL, WH - WL, WH - WL);
      c.strokeStyle = '#b5651d'; c.lineWidth = 2; c.beginPath(); c.arc(200, 200, 44, 0, 7); c.moveTo(214, 200); c.arc(200, 200, 14, 0, 7); c.stroke();
      for (const y of [60, 340]) { c.beginPath(); c.moveTo(62, y - 14); c.lineTo(338, y - 14); c.moveTo(62, y + 14); c.lineTo(338, y + 14); c.stroke(); c.fillStyle = '#e03131'; for (const x of [62, 338]) { c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); } }
      c.fillStyle = '#111'; for (const p of PK) { c.beginPath(); c.arc(p[0], p[1], PRAD, 0, 7); c.fill(); }
      const dots = (o, fill, ring) => { c.beginPath(); c.arc(o.x, o.y, o.r, 0, 7); c.fillStyle = fill; c.fill(); c.strokeStyle = ring; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.arc(o.x, o.y, o.r * 0.55, 0, 7); c.stroke(); };
      for (const o of G.items) dots(o, o.t === 'w' ? '#fffdf5' : o.t === 'b' ? '#2b2b2b' : o.t === 'q' ? '#e03131' : (o.side === 'b' ? '#ff922b' : '#4dabf7'), o.t === 'w' ? '#888' : '#000');
      let sp = null; if (G.st === true) sp = { x: sx, y: 340, r: RS }; else if (G.st && G.st.x) sp = { x: G.st.x, y: G.st.y, r: RS };
      if (sp) {
        dots(sp, mode === 'aim' ? '#4dabf7' : '#ff922b', '#000');
        if (mode === 'aim') {
          if (!sfree()) { c.strokeStyle = '#e03131'; c.lineWidth = 3; c.beginPath(); c.arc(sp.x, sp.y, RS + 4, 0, 7); c.stroke(); }
          const dx = Math.sin(aim), dy = -Math.cos(aim); c.setLineDash([6, 6]); c.strokeStyle = '#1c7ed6'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(sp.x + dx * 16, sp.y + dy * 16); c.lineTo(sp.x + dx * 150, sp.y + dy * 150); c.stroke(); c.setLineDash([]);
          if (drag && drag.p && drag.pow) { c.strokeStyle = '#e03131'; c.lineWidth = 3; c.beginPath(); c.moveTo(sp.x, sp.y); c.lineTo(drag.p.x, drag.p.y); c.stroke(); }
        }
      }
    }
    let pk0 = 0;
    (function frame(now) {
      if (!root.isConnected) return;
      if (document.hidden) { requestAnimationFrame(frame); return; }
      if (meter) pm.style.width = Math.round((0.5 - 0.5 * Math.cos((now - meter.t0) / 450)) * 100) + '%'; else if (drag) pm.style.width = Math.round(drag.pow * 100) + '%'; else pm.style.width = '0';
      if (mode === 'roll') { const mv = stepWorld(G); if (G.ev.length > pk0) { beep([G.ev[G.ev.length - 1] === 's' ? 200 : 450]); pk0 = G.ev.length; } if (!mv) { pk0 = 0; endShot(); } }
      draw(); requestAnimationFrame(frame);
    })(performance.now());
    status();
  }

  // ---------------- CRICKET ----------------
  function cricket(band) {
    clearTimers(); css(); fit();
    const P = CK[band], target = P.tg[0] + rnd(P.tg[1]);
    let runs = 0, wk = 0, balls = 0, state = 'idle', msg = '', dl = null, hit = null, batT = -1e9, nextAt = 0;
    app.innerHTML = '<div class="card kx-box" id="kx-ck" style="--kxa:1.333"><div class="q">🏏 Cricket: chase ' + target + ' in 2 overs!</div><div class="kx-st" id="kx-st"></div>'
      + '<canvas id="kx-cv2" width="800" height="600"></canvas><div class="kx-row"><button class="go" id="kx-hit">🏏 HIT!</button><button class="go" id="kx-again2" hidden>Play again</button></div>'
      + '<div class="txt">Tap the pitch, press HIT or Space when the ball is inside the glowing ring. Perfect timing = 6!</div></div>';
    const root = $('#kx-ck'), cv = $('#kx-cv2'), cx = cv.getContext('2d'), st = $('#kx-st'); cx.scale(2, 2);
    const stat = () => { st.textContent = 'Runs ' + runs + '/' + wk + ' · Target ' + target + ' · Balls left ' + (12 - balls); };
    const pos = (p, d) => ({ x: 200 + d.s0 * (1 - p) + d.fx * p + d.sw * Math.sin(p * Math.PI), y: 80 + 170 * Math.pow(p, 1.5), r: 3 + 11 * Math.pow(p, 1.5) });
    function bowl(now) {
      const g = pick([1, 1, 0.85, 1.25]); dl = { T: P.T * (0.8 + Math.random() * 0.45), g, s0: rnd(41) - 20, fx: rnd(25) - 12, sw: rnd(41) - 20, t0: now + 900 };
      dl.tHit = dl.T * Math.pow(0.9, 1 / g); state = 'run'; msg = ''; hit = null;
    }
    function finish(res, now, e) {
      balls++; runs += res.r || 0; if (res.out) wk++; msg = res.t; state = 'res'; hit = null;
      if (res.r > 0 || res.caught) hit = { t0: now, dir: e < 0 ? -1 : 1, r: res.r || 0, p: pos(0.9, dl) };
      stat();
      if (runs >= target) { state = 'done'; msg += ' You won!'; beep([600, 800, 1000]); timers.push(setTimeout(() => win('You chased it down!'), 600), setTimeout(() => { if (root.isConnected) cricket(band); }, 4500)); $('#kx-again2').hidden = false; return; }
      if (wk >= P.w || balls >= 12) { state = 'done'; msg += wk >= P.w ? ' All out! You lost.' : ' Overs over! You lost.'; beep([250, 180, 120]); $('#kx-again2').hidden = false; return; }
      beep(res.out ? [220, 160] : res.r >= 4 ? [600, 800] : res.r > 0 ? [450] : [300]); nextAt = now + 1500;
    }
    function bat() {
      const now = performance.now();
      if (state === 'idle') { bowl(now); return; }
      if (state !== 'fly') return;
      batT = now; const e = (now - dl.t0) / 1000 - dl.tHit; finish(judge(e, P.h), now, e);
    }
    $('#kx-hit').onpointerdown = e => { e.preventDefault(); bat(); };
    $('#kx-again2').onclick = () => cricket(band);
    cv.onpointerdown = e => { e.preventDefault(); bat(); };
    function key(e) {
      if (!root.isConnected) { window.removeEventListener('keydown', key); return; }
      if (e.key === ' ' || e.key === 'Enter') { if (e.target && e.target.closest && e.target.closest('button') && e.target.id !== 'kx-hit') return; e.preventDefault(); if (!e.repeat) bat(); }
    }
    window.addEventListener('keydown', key);
    function draw(now) {
      const c = cx; c.fillStyle = '#74c0fc'; c.fillRect(0, 0, 400, 60); c.fillStyle = '#51a350'; c.fillRect(0, 60, 400, 240);
      c.fillStyle = '#d8b56a'; c.beginPath(); c.moveTo(172, 70); c.lineTo(228, 70); c.lineTo(292, 300); c.lineTo(108, 300); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(130, 262); c.lineTo(270, 262); c.moveTo(176, 80); c.lineTo(224, 80); c.stroke();
      c.font = '16px serif'; c.textAlign = 'center'; c.fillText('🧍', 60, 120); c.fillText('🧍', 340, 130); c.fillText('🧍', 90, 200); c.fillText('🧍', 310, 215);
      c.strokeStyle = '#6b3e12'; c.lineWidth = 3; for (const x of [192, 200, 208]) { c.beginPath(); c.moveTo(x, 252); c.lineTo(x, 278); c.stroke(); }
      const run = state === 'run' ? Math.max(0, 1 - (dl.t0 - now) / 900) : 1; c.font = '20px serif'; c.fillText('🏃', 200, 52 + 10 * run);
      const hp = pos(0.9, dl || { s0: 0, fx: 0, sw: 0 });
      c.strokeStyle = 'rgba(255,255,0,' + (0.5 + 0.4 * Math.sin(now / 150)) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(hp.x, hp.y, hp.r + 10, 0, 7); c.stroke();
      let bp = null;
      if (state === 'fly' || (state === 'res' && !hit && dl)) bp = pos(Math.pow(Math.min(1, (now - dl.t0) / 1000 / dl.T), dl.g), dl);
      if (hit) { const k = Math.min(1, (now - hit.t0) / 700); if (k < 1) { const ex = hit.p.x - hit.dir * (60 + hit.r * 28), ey = hit.p.y - 60 - hit.r * 20; bp = { x: hit.p.x + (ex - hit.p.x) * k, y: hit.p.y + (ey - hit.p.y) * k - 40 * Math.sin(k * Math.PI), r: hit.p.r * (1 - 0.7 * k) }; } }
      if (bp) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(bp.x, Math.min(285, bp.y + bp.r), bp.r, bp.r / 3, 0, 0, 7); c.fill(); c.fillStyle = '#e03131'; c.beginPath(); c.arc(bp.x, bp.y, bp.r, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1; c.stroke(); }
      c.save(); c.translate(240, 262); c.rotate(-0.6 + 1.9 * Math.min(1, (now - batT) / 250)); c.font = '44px serif'; c.fillText('🏏', 0, 0); c.restore();
      c.font = '30px serif'; c.fillText('🧑', 215, 290);
      if (msg) { c.font = 'bold 24px sans-serif'; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(10, 120, 380, 40); c.fillStyle = '#fff'; c.fillText(msg, 200, 148); }
      if (state === 'idle') { c.font = 'bold 22px sans-serif'; c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 4; c.strokeText('Tap to start!', 200, 190); c.fillText('Tap to start!', 200, 190); }
    }
    let lastF = performance.now();
    (function frame(now) {
      if (!root.isConnected) return;
      const gap = now - lastF; lastF = now;
      if (gap > 200) { if (dl) dl.t0 += gap; nextAt += gap; if (hit) hit.t0 += gap; } // tab was hidden: freeze the ball
      if (state === 'run' && now >= dl.t0) state = 'fly';
      if (state === 'fly' && (now - dl.t0) / 1000 >= dl.T) finish({ out: true, t: 'Bowled! OUT 😱' }, now, 1);
      if (state === 'res' && now >= nextAt) bowl(now);
      draw(now); requestAnimationFrame(frame);
    })(performance.now());
    stat();
  }

  reg(6, ['🎯', 'Carrom', 'Slingshot the striker', '#c2791a', carrom]);
  for (const b of [2, 3, 4, 5]) reg(b, ['🏏', 'Cricket', 'Time your shot, chase runs', '#2f9e44', () => cricket(b)]);
})();
