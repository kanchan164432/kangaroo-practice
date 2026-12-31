// Rocket games for the Kids Fun Zone: bands 0, 2, 3, 4, 5 (prefix kn-).
(function () {
  if (!document.getElementById('kn-css')) {
    const st = document.createElement('style'); st.id = 'kn-css';
    st.textContent = `.kn-sky{position:relative;height:min(64vh,400px);border-radius:30px;overflow:hidden;margin-top:10px;background:linear-gradient(#0b1033,#2b3a8a);cursor:pointer;user-select:none;touch-action:manipulation}
.kn-pl{position:absolute;top:10px;left:50%;transform:translateX(-50%);font-size:clamp(60px,18vw,110px);line-height:1}
.kn-rk{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);font-size:clamp(90px,28vw,170px);line-height:1;text-align:center}
.kn-fl{font-size:.5em;line-height:.8}.kn-sp{position:absolute;font-size:28px;pointer-events:none}
.kn-cv{display:block;margin:10px auto;width:100%;max-width:420px;border-radius:24px;background:#0b1033;touch-action:none}
.kn-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:6px 0;align-items:center}
.kn-b{font:inherit;font-size:clamp(22px,6vw,34px);border:0;border-radius:22px;padding:12px 22px;background:#5f7dff;color:#fff;box-shadow:0 6px 0 #0003;cursor:pointer;user-select:none;touch-action:none}
.kn-b:active{transform:translateY(4px);box-shadow:0 2px 0 #0003}.kn-v{font-size:clamp(22px,6vw,32px);min-width:3.2em;color:#fff}
.kn-trk{position:relative;width:90px;height:320px;border-radius:30px;background:linear-gradient(#0b1033,#2b3a8a);overflow:hidden;flex:none}
.kn-trk .kn-m{position:absolute;top:4px;left:50%;transform:translateX(-50%);font-size:46px}
.kn-trk .kn-r{position:absolute;left:50%;transform:translateX(-50%);font-size:46px;transition:bottom 1s ease-out}
.kn-res{min-height:2.4em;font-size:clamp(18px,4.6vw,26px);color:#fff;font-weight:bold}`;
    document.head.appendChild(st);
  }
  // Calls fn(e,true/false) for keydown/keyup while root is on screen; removes itself afterwards.
  function keys(root, fn) {
    const d = e => { if (!root.isConnected) return gone(); if (e.ctrlKey || e.metaKey || e.altKey) return; fn(e, true); };
    const u = e => { if (!root.isConnected) return gone(); fn(e, false); };
    const gone = () => { removeEventListener('keydown', d); removeEventListener('keyup', u); };
    addEventListener('keydown', d); addEventListener('keyup', u);
  }
  const hold = (el, set) => { const on = e => { e.preventDefault(); set(true); }, off = () => set(false);
    el.addEventListener('pointerdown', on); ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => el.addEventListener(t, off)); };
  const loop = (root, ms, f) => { let last = performance.now(); const iv = setInterval(() => { if (!root.isConnected) return clearInterval(iv); const n = performance.now(); const dt = Math.min(0.05, (n - last) / 1000); last = n; f(dt); }, ms); timers.push(iv); return iv; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ===== BAND 0: Rocket tap =====
  function rocketTap() {
    clearTimers(); let n = 0;
    const PL = ['🌕', '🪐', '🌍', '🌞', '🌑', '⭐', '🔴', '🟡'];
    app.innerHTML = `<h1>Rocket tap 🚀</h1><div class="say">Tap the rocket, or press any key!</div>
    <div class="kn-sky" id="kn-s0"><div class="kn-pl" id="kn-p0">🌕</div><div class="kn-rk" id="kn-r0">🚀<div class="kn-fl">🔥</div></div></div>`;
    const sky = $('#kn-s0'), P = $('#kn-p0'), R = $('#kn-r0');
    const zoom = () => {
      n++; R.animate([{ transform: 'translate(-50%,0) scale(1)', opacity: 1 }, { transform: 'translate(-50%,-250px) scale(1.15)', opacity: 1, offset: .6 }, { transform: 'translate(-50%,-340px) scale(.8)', opacity: 0, offset: .8 }, { transform: 'translate(-50%,0) scale(1)', opacity: 0, offset: .81 }, { transform: 'translate(-50%,0) scale(1)', opacity: 1 }], { duration: 1500, easing: 'ease-in' });
      R.lastChild.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.8,2.4)' }, { transform: 'scale(1)' }], { duration: 300, iterations: 4 });
      P.textContent = PL[n % PL.length]; P.animate([{ transform: 'translateX(-50%) scale(0) rotate(0)' }, { transform: 'translateX(-50%) scale(1) rotate(360deg)' }], { duration: 900, easing: 'ease-out' });
      sky.style.background = `linear-gradient(#0b1033,${COLORS[n % 8]}99)`;
      for (let i = 0; i < 12; i++) { const s = document.createElement('span'); s.className = 'kn-sp'; s.textContent = pick(['⭐', '✨', '🌟', '💫']); s.style.left = rnd(92) + '%'; s.style.top = rnd(85) + '%';
        sky.appendChild(s); s.animate([{ transform: 'scale(0)', opacity: 1 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 600 + rnd(600), delay: rnd(500), fill: 'both' }); timers.push(setTimeout(() => s.remove(), 1700)); }
      beep([180, 260, 380, 520, 700, 900]); if (n % 5 === 0) win('Whoosh!');
    };
    sky.onclick = zoom;
    keys(sky, (e, down) => { if (down && !e.repeat && !['Escape', 'Tab', 'Shift'].includes(e.key)) zoom(); });
  }

  // ===== BAND 2: Rocket math =====  PURE-START
  function mathQ(level) {
    const max = 10 + level * 4, add = rnd(2) === 0; let a = 1 + rnd(max), b = 1 + rnd(max);
    if (!add && a < b) { const t = a; a = b; b = t; }
    const ans = add ? a + b : a - b; return { text: `${a} ${add ? '+' : '−'} ${b} = ?`, ans };
  }
  // PURE-END
  function rocketMath() {
    clearTimers(); let fuel = 0; const OFF = [0, 4, 10][window.KLevel ? KLevel.get('Rocket math') : 0];
    app.innerHTML = `<h1>Rocket math 🚀</h1>${window.KLevel ? KLevel.html('Rocket math', ['Easy: small numbers', 'Medium', 'Hard: big numbers']) : ''}<div class="say">Right answers fuel the rocket. 8 right = the Moon!</div>
    <div class="kn-row"><div class="kn-trk"><div class="kn-m">🌕</div><div class="kn-r" id="kn-r2" style="bottom:4px">🚀</div></div>
    <div class="card" style="cursor:default;flex:1;min-width:200px"><div class="q" id="kn-f2">⛽ 0 / 8</div><div class="huge" id="kn-q2"></div></div></div><div class="choices" id="ch"></div>`;
    const ask = () => { const q = mathQ(fuel + OFF); $('#kn-q2').textContent = q.text; choices(q.ans, numOpts(q.ans, 5), '', () => {
      fuel++; $('#kn-f2').textContent = '⛽ ' + fuel + ' / 8'; $('#kn-r2').style.bottom = (4 + fuel * 33) + 'px';
      if (fuel >= 8) { $('#kn-q2').textContent = '🌕 Moon!'; $('#ch').innerHTML = ''; speak('You reached the Moon!'); timers.push(setTimeout(rocketMath, 2500)); } else ask(); }); };
    ask(); if (window.KLevel) KLevel.wire(app, 'Rocket math', rocketMath);
  }

  // ===== BAND 3: Space dodge =====
  function dodge() {
    clearTimers(); const W = 360, H = 480, KEY = 'kids.kn.dodge'; let best = +(localStorage.getItem(KEY) || 0);
    app.innerHTML = `<h1>Space dodge 🚀</h1><div class="say" id="kn-d3">◀ ▶ to steer. Dodge ☄️, grab ⭐! Best ${best}</div>
    <canvas class="kn-cv" id="kn-c3" width="${W}" height="${H}"></canvas><div class="kn-row"><button class="kn-b" id="kn-l3">◀</button><button class="kn-b" id="kn-r3">▶</button></div>`;
    const cv = $('#kn-c3'), cx = cv.getContext('2d'); let st = 'ready', t = 0, x = W / 2, lives = 3, score = 0, inv = 0, ast = [], stars = [], sa = 0, ss = 0, L = 0, Rr = 0;
    const em = (c, X, Y, s) => { cx.font = s + 'px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(c, X, Y); };
    const begin = () => { if (st === 'ready') st = 'play'; else if (st === 'lost') dodge(); };
    const end = ok => { st = ok ? 'won' : 'lost'; if (score > best) { best = score; localStorage.setItem(KEY, best); }
      if (ok) { win('You made it! Score ' + score); timers.push(setTimeout(dodge, 2500)); } else { speak('Oh no!'); beep([300, 200, 120]); } };
    const draw = () => { cx.fillStyle = '#0b1033'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#fff'; for (let i = 0; i < 30; i++) cx.fillRect((i * 97) % W, (i * 53 + t * 60) % H, 2, 2);
      ast.forEach(a => em('☄️', a.x, a.y, a.r * 2.4)); stars.forEach(s => em('⭐', s.x, s.y, 28)); if (st !== 'lost' && (inv <= 0 || Math.floor(inv * 10) % 2)) em('🚀', x, 432, 40);
      cx.fillStyle = '#fff'; cx.font = 'bold 22px sans-serif'; cx.textAlign = 'left'; cx.fillText('❤️'.repeat(lives) + '  ⭐ ' + score + '  ⏱ ' + Math.max(0, Math.ceil(30 - t)), 8, 22);
      cx.textAlign = 'center'; cx.font = 'bold 26px sans-serif'; if (st === 'ready') cx.fillText('Press SPACE or tap to start', W / 2, 240);
      if (st === 'lost') { cx.fillText('Crash! Score ' + score + ' (best ' + best + ')', W / 2, 220); cx.fillText('SPACE or tap to retry', W / 2, 260); }
      if (st === 'won') cx.fillText('You made it! 🎉', W / 2, 240); };
    loop(cv, 16, dt => {
      if (st === 'play') { t += dt; inv -= dt; x = clamp(x + (Rr - L) * 260 * dt, 20, W - 20); sa -= dt; ss -= dt;
        if (sa <= 0) { sa = Math.max(0.28, 0.7 - t * 0.012); const r = 12 + rnd(14); ast.push({ x: r + rnd(W - 2 * r), y: -r, r, vy: 120 + rnd(80) + t * 3, vx: rnd(61) - 30 }); }
        if (ss <= 0) { ss = 1.1; stars.push({ x: 20 + rnd(W - 40), y: -20, vy: 110 }); }
        ast.forEach(a => { a.y += a.vy * dt; a.x += a.vx * dt; if (inv <= 0 && Math.hypot(a.x - x, a.y - 432) < a.r * 0.9 + 14) { lives--; inv = 1.2; a.y = H + 99; beep([200, 150]); } });
        stars.forEach(s => { s.y += s.vy * dt; if (Math.hypot(s.x - x, s.y - 432) < 30) { score += 10; s.y = H + 99; beep([880, 1100]); } });
        ast = ast.filter(a => a.y < H + 60); stars = stars.filter(s => s.y < H + 40);
        if (lives <= 0) end(false); else if (t >= 30) end(true); }
      draw(); });
    hold($('#kn-l3'), v => { L = v ? 1 : 0; begin(); }); hold($('#kn-r3'), v => { Rr = v ? 1 : 0; begin(); });
    const mv = e => { if (e.buttons) { if (st === 'play') x = clamp((e.clientX - cv.getBoundingClientRect().left) * W / cv.clientWidth, 20, W - 20); } };
    cv.addEventListener('pointerdown', e => { begin(); mv(e); }); cv.addEventListener('pointermove', mv);
    keys(cv, (e, d) => { const k = e.key; if (k === 'ArrowLeft' || k === 'a') { L = d ? 1 : 0; if (d) begin(); } else if (k === 'ArrowRight' || k === 'd') { Rr = d ? 1 : 0; if (d) begin(); } else if (d && (k === ' ' || k === 'Enter')) begin(); });
  }

  // ===== BAND 4: Moon lander =====  PURE-START
  const LG = 460, LX0 = [70, 330, 200, 50, 350, 120, 300, 60], LVX = [0, -10, 15, 20, -20, 0, -15, 25], LPAD = [300, 90, 60, 330, 100, 320, 70, 340];
  const LT = 90, LSA = 40;
  function landerNew(L) { const i = L - 1; return { L, x: LX0[i], y: 40, vx: LVX[i], vy: 0, fuel: 120 - 4 * L, g: 24 + 3 * L, pad: LPAD[i], pw: 100 - 8 * L, state: 'fly' }; }
  function landerStep(s, inp) {
    const dt = 1 / 60; let th = 0, ax = 0;
    if (inp.u && s.fuel > 0) { th = LT; s.fuel -= 18 * dt; }
    if (s.fuel > 0) { if (inp.l) { ax -= LSA; s.fuel -= 6 * dt; } if (inp.r) { ax += LSA; s.fuel -= 6 * dt; } }
    if (s.fuel < 0) s.fuel = 0;
    s.vx += ax * dt; s.vy += (s.g - th) * dt; s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.x < 12) { s.x = 12; s.vx = 0; } if (s.x > 388) { s.x = 388; s.vx = 0; } if (s.y < 12) { s.y = 12; if (s.vy < 0) s.vy = 0; }
    if (s.y >= LG - 12) { s.y = LG - 12; s.state = (Math.abs(s.x - s.pad) <= s.pw / 2 && s.vy <= 30 && Math.abs(s.vx) <= 20) ? 'landed' : 'crashed'; }
    return s;
  }
  // PURE-END
  function lander() {
    clearTimers(); let level = 1, s, k = { u: 0, l: 0, r: 0 }, go = false;
    const W = 400, H = 500;
    app.innerHTML = `<h1>Moon lander 🌕</h1><div class="say" id="kn-s4"></div>
    <canvas class="kn-cv" id="kn-c4" width="${W}" height="${H}"></canvas>
    <div class="kn-row"><button class="kn-b" id="kn-l4">◀</button><button class="kn-b" id="kn-u4">🔥 Thrust</button><button class="kn-b" id="kn-r4">▶</button></div>`;
    const cv = $('#kn-c4'), cx = cv.getContext('2d'), sy = $('#kn-s4');
    const reset = () => { s = landerNew(level); go = false; sy.textContent = `Level ${level}: land softly on the green pad! (Space = thrust)`; };
    const draw = () => { cx.fillStyle = '#05071a'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#fff'; for (let i = 0; i < 40; i++) cx.fillRect((i * 83) % W, (i * 61) % 420, 2, 2);
      cx.fillStyle = '#9aa0b4'; cx.fillRect(0, LG, W, H - LG); cx.fillStyle = '#1dd1a1'; cx.fillRect(s.pad - s.pw / 2, LG, s.pw, 8);
      cx.save(); cx.translate(s.x, s.y); if (s.state === 'crashed') cx.fillStyle = '#ff6b6b'; else cx.fillStyle = '#eee'; cx.fillRect(-9, -12, 18, 16); cx.fillStyle = '#48dbfb'; cx.fillRect(-4, -8, 8, 6);
      cx.strokeStyle = '#eee'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(-9, 4); cx.lineTo(-13, 12); cx.moveTo(9, 4); cx.lineTo(13, 12); cx.stroke();
      if (k.u && s.fuel > 0 && s.state === 'fly') { cx.fillStyle = '#ff9f43'; cx.beginPath(); cx.moveTo(-5, 4); cx.lineTo(5, 4); cx.lineTo(0, 20 + rnd(8)); cx.fill(); } cx.restore();
      const ok = s.vy <= 30 && Math.abs(s.vx) <= 20; cx.font = 'bold 18px sans-serif'; cx.textAlign = 'left'; cx.fillStyle = '#fff'; cx.fillText('⛽ ' + Math.ceil(s.fuel), 8, 22);
      cx.fillStyle = ok ? '#1dd1a1' : '#ff6b6b'; cx.fillText('Speed ↓' + Math.round(s.vy) + ' →' + Math.round(s.vx) + (ok ? '  safe' : '  too fast'), 90, 22);
      if (s.state === 'crashed') { cx.textAlign = 'center'; cx.fillStyle = '#fff'; cx.font = 'bold 24px sans-serif'; cx.fillText('Crash! SPACE or tap to retry', W / 2, 250); } };
    reset();
    loop(cv, 1000 / 60, () => { if (s.state === 'fly' && go) { landerStep(s, k);
        if (s.state === 'landed') { sy.textContent = 'Perfect landing!'; if (level >= 8) { win('All 8 levels done!'); level = 1; } else { win('Soft landing!'); level++; } timers.push(setTimeout(reset, 2500)); } else if (s.state === 'crashed') { beep([200, 120]); } }
      draw(); });
    const set = (n, v) => { k[n] = v; if (v) { if (s.state === 'crashed') reset(); else go = true; } };
    hold($('#kn-l4'), v => set('l', v)); hold($('#kn-r4'), v => set('r', v)); hold($('#kn-u4'), v => set('u', v));
    cv.addEventListener('pointerdown', () => { if (s.state === 'crashed') reset(); });
    keys(cv, (e, d) => { const q = e.key; if (q === ' ' || q === 'ArrowUp' || q === 'w') set('u', d); else if (q === 'ArrowLeft' || q === 'a') set('l', d); else if (q === 'ArrowRight' || q === 'd') set('r', d); else if (d && q === 'Enter' && s.state === 'crashed') reset(); });
  }

  // ===== BAND 5: Orbit =====  PURE-START
  const OE = { n: 'Earth', e: '🌍', x: 200, y: 330, r: 28, gm: 30000 };
  const OL = [
    { t: { n: 'the Moon', e: '🌕', x: 330, y: 120, r: 18 }, o: [] },
    { t: { n: 'Mars', e: '🔴', x: 70, y: 90, r: 16 }, o: [] },
    { t: { n: 'Venus', e: '🟡', x: 200, y: 50, r: 16 }, o: [{ n: 'an asteroid planet', e: '🪨', x: 200, y: 180, r: 18, gm: 9000 }] },
    { t: { n: 'Saturn', e: '🪐', x: 340, y: 200, r: 18 }, o: [{ n: 'a rock', e: '🪨', x: 260, y: 230, r: 16, gm: 12000 }] },
    { t: { n: 'Neptune', e: '🔵', x: 60, y: 200, r: 16 }, o: [{ n: 'a rock', e: '🪨', x: 140, y: 120, r: 18, gm: 14000 }] },
    { t: { n: 'Jupiter', e: '🟠', x: 330, y: 60, r: 18 }, o: [{ n: 'a rock', e: '🪨', x: 260, y: 150, r: 20, gm: 15000 }] },
    { t: { n: 'Pluto', e: '⚪', x: 50, y: 50, r: 12 }, o: [{ n: 'a rock', e: '🪨', x: 120, y: 190, r: 18, gm: 12000 }, { n: 'a rock', e: '🪨', x: 220, y: 90, r: 16, gm: 9000 }] },
    { t: { n: 'the Sun', e: '☀️', x: 200, y: 40, r: 22 }, o: [{ n: 'a rock', e: '🪨', x: 140, y: 190, r: 18, gm: 12000 }, { n: 'a rock', e: '🪨', x: 270, y: 170, r: 18, gm: 12000 }] },
  ];
  function orbitSim(li, ang, pw) {
    const lv = OL[li], B = [OE].concat(lv.o), T = lv.t, a = ang * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), dt = 0.03;
    let x = OE.x + (OE.r + 1) * dx, y = OE.y + (OE.r + 1) * dy, vx = dx * pw, vy = dy * pw, minD = 1e9; const path = [[x, y]];
    for (let i = 0; i < 2000; i++) {
      let ax = 0, ay = 0; for (const b of B) { const rx = b.x - x, ry = b.y - y, d2 = rx * rx + ry * ry + 25, d = Math.sqrt(d2); ax += b.gm * rx / (d2 * d); ay += b.gm * ry / (d2 * d); }
      vx += ax * dt; vy += ay * dt; x += vx * dt; y += vy * dt; path.push([x, y]);
      const dT = Math.hypot(x - T.x, y - T.y); if (dT < minD) minD = dT; if (dT <= T.r + 3) return { path, res: 'hit', miss: 0 };
      for (const b of B) if (Math.hypot(x - b.x, y - b.y) <= b.r) return { path, res: 'crash', what: b.n, miss: minD - T.r };
      if (x < -80 || x > 480 || y < -80 || y > 480) return { path, res: 'lost', miss: minD - T.r };
    }
    return { path, res: 'lost', miss: minD - T.r };
  }
  // PURE-END
  function orbit() {
    clearTimers(); let li = 0, ang = 20, pw = 50, trail = null, idx = 0, busy = false, msg = 'Set angle and power, then launch!';
    const W = 400;
    app.innerHTML = `<h1>Orbit 🌍</h1><div class="say" id="kn-s5"></div><canvas class="kn-cv" id="kn-c5" width="${W}" height="${W}"></canvas>
    <div class="kn-row"><button class="kn-b" id="kn-am">◀</button><span class="kn-v" id="kn-av"></span><button class="kn-b" id="kn-ap">▶</button>
    <button class="kn-b" id="kn-pm">▼</button><span class="kn-v" id="kn-pv"></span><button class="kn-b" id="kn-pp">▲</button></div>
    <div class="kn-row"><button class="kn-b" id="kn-lc" style="background:#1dd1a1">🚀 Launch (Enter)</button></div><div class="kn-res" id="kn-rs"></div>`;
    const cv = $('#kn-c5'), cx = cv.getContext('2d');
    const em = (c, X, Y, s) => { cx.font = s + 'px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(c, X, Y); };
    const ui = () => { $('#kn-s5').textContent = `Level ${li + 1}/${OL.length}: reach ${OL[li].t.n} ${OL[li].t.e}! ◀▶ angle ▲▼ power`; $('#kn-av').textContent = ang + '°'; $('#kn-pv').textContent = pw; $('#kn-rs').textContent = msg; };
    const draw = () => { cx.fillStyle = '#0b1033'; cx.fillRect(0, 0, W, W); cx.fillStyle = '#fff'; for (let i = 0; i < 40; i++) cx.fillRect((i * 89) % W, (i * 47) % W, 2, 2);
      const lv = OL[li]; em(OE.e, OE.x, OE.y, OE.r * 2.2); lv.o.forEach(b => em(b.e, b.x, b.y, b.r * 2.2)); em(lv.t.e, lv.t.x, lv.t.y, lv.t.r * 2.2);
      if (trail) { cx.strokeStyle = '#feca57'; cx.lineWidth = 2; cx.beginPath(); for (let i = 0; i <= idx && i < trail.path.length; i++) cx.lineTo(trail.path[i][0], trail.path[i][1]); cx.stroke(); const p = trail.path[Math.min(idx, trail.path.length - 1)]; em('🚀', p[0], p[1], 20); }
      else { const a = ang * Math.PI / 180, L = 20 + pw * 0.9; cx.strokeStyle = '#ff6fb5'; cx.lineWidth = 3; cx.setLineDash([6, 6]); cx.beginPath(); cx.moveTo(OE.x, OE.y); cx.lineTo(OE.x + L * Math.sin(a), OE.y - L * Math.cos(a)); cx.stroke(); cx.setLineDash([]); } };
    const fin = () => { const r = trail; busy = false;
      if (r.res === 'hit') { msg = 'You reached ' + OL[li].t.n + '! 🎉'; ui(); win(msg); timers.push(setTimeout(() => { li = (li + 1) % OL.length; trail = null; busy = false; fl = false; msg = 'Set angle and power, then launch!'; ui(); }, 2500)); busy = true; return; }
      msg = r.res === 'crash' ? 'Crashed into ' + r.what + '. Closest to target: ' + Math.round(r.miss) + ' px.' : 'Flew past. Closest to target: ' + Math.round(r.miss) + ' px. Try again!'; ui(); };
    const launch = () => { if (busy) return; trail = orbitSim(li, ang, pw); idx = 0; busy = true; msg = 'Flying...'; ui(); beep([300, 500, 700]); };
    let fl = false;
    loop(cv, 30, () => { if (busy && trail && !fl) { idx += 5; if (idx >= trail.path.length - 1) { idx = trail.path.length - 1; fl = true; fin(); } } draw(); });
    const adj = (da, dp) => { if (busy) return; trail = null; fl = false; ang = (ang + da + 360) % 360; pw = clamp(pw + dp, 10, 100); ui(); };
    $('#kn-am').onclick = () => adj(-1, 0); $('#kn-ap').onclick = () => adj(1, 0); $('#kn-pm').onclick = () => adj(0, -1); $('#kn-pp').onclick = () => adj(0, 1); $('#kn-lc').onclick = () => { fl = false; launch(); };
    // drag on the board to aim: direction = where you point, power = how far from Earth
    let drag = false;
    const aimTo = e => { if (busy) return; const r = cv.getBoundingClientRect(), k = W / r.width, px = (e.clientX - r.left) * k - OE.x, py = (e.clientY - r.top) * k - OE.y;
      const d = Math.hypot(px, py); if (d < 4) return; trail = null; fl = false; ang = (Math.round(Math.atan2(px, -py) * 180 / Math.PI) + 360) % 360; pw = clamp(Math.round((d - 20) / 0.9), 10, 100); ui(); };
    cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', e => { if (busy) return; drag = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} aimTo(e); });
    cv.addEventListener('pointermove', e => { if (drag) aimTo(e); });
    const up = () => { drag = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    $('#kn-s5').insertAdjacentHTML('afterend', '<div class="say" style="font-size:.7em">Drag on the board to aim: where you point is the direction, and further from Earth is more power.</div>');
    keys(cv, (e, d) => { if (!d) return; const k = e.key, s = e.shiftKey ? 5 : 1;
      if (k === 'ArrowLeft') adj(-s, 0); else if (k === 'ArrowRight') adj(s, 0); else if (k === 'ArrowUp') adj(0, s); else if (k === 'ArrowDown') adj(0, -s); else if (k === 'Enter' || k === ' ') { fl = false; launch(); } });
    ui(); draw();
  }

  (window.KG = window.KG || {})[0] = ((window.KG || {})[0] || []).concat([['🚀', 'Rocket tap', 'Tap to zoom to planets!', '#364fc7', rocketTap]]);
  (window.KG = window.KG || {})[2] = ((window.KG || {})[2] || []).concat([['⛽', 'Rocket math', 'Fuel up and fly to the Moon', '#1c7ed6', rocketMath]]);
  (window.KG = window.KG || {})[3] = ((window.KG || {})[3] || []).concat([['☄️', 'Space dodge', 'Dodge asteroids, grab stars', '#5f3dc4', dodge]]);
  (window.KG = window.KG || {})[4] = ((window.KG || {})[4] || []).concat([['🌕', 'Moon lander', 'Land gently on the pad', '#495057', lander]]);
  (window.KG = window.KG || {})[5] = ((window.KG || {})[5] || []).concat([['🪐', 'Orbit', 'Aim a launch to a planet', '#0b7285', orbit]]);
})();
