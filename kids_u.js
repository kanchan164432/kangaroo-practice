(function () {
  const reg = (b, e) => { (window.KG = window.KG || {})[b] = ((window.KG || {})[b] || []).concat([e]); };
  const css = document.createElement('style');
  css.textContent = `
  .ku-wrap{max-width:460px;margin:0 auto;text-align:center}
  .ku-i{font-size:clamp(13px,3.6vw,16px);color:#495057;margin:2px 8px}
  .ku-st{font-weight:800;font-size:clamp(16px,4.4vw,22px);min-height:1.4em;margin:2px 0}
  .ku-cv{display:block;margin:4px auto;border-radius:12px;border:3px solid #343a40;touch-action:none;user-select:none;-webkit-user-select:none;background:#fff}
  .ku-row{display:flex;gap:8px;justify-content:center;margin:6px 0}
  .ku-b{font:inherit;font-size:clamp(22px,6vw,30px);border:0;border-radius:16px;padding:10px 0;width:clamp(52px,17vw,76px);background:#5f7dff;color:#fff;box-shadow:0 4px 0 #0003;touch-action:manipulation;user-select:none;-webkit-user-select:none;cursor:pointer}
  .ku-b:active{transform:translateY(3px);box-shadow:none}
  .ku-cw{position:relative;width:fit-content;margin:4px auto}.ku-cw .ku-cv{margin:0}
  .ku-b.ku-again{position:absolute;left:50%;top:62%;transform:translateX(-50%);width:auto;min-height:48px;padding:10px 24px;font-size:clamp(18px,5vw,22px);background:#2f9e44;white-space:nowrap}
  .ku-b.ku-again:active{transform:translateX(-50%) translateY(3px)}`;
  document.head.appendChild(css);

  let keyH = null;
  // Build the shell; returns {root, cv, ctx, st, W, H}
  function shell(title, instr, W, H, cssW, extra) {
    clearTimers();
    if (keyH) { removeEventListener('keydown', keyH); removeEventListener('keyup', keyH); keyH = null; }
    app.innerHTML = `<div class="ku-wrap"><h1>${title}</h1><div class="ku-i">${instr}</div><div class="ku-st"></div><div class="ku-cw"><canvas class="ku-cv" style="width:${cssW}"></canvas><button class="ku-b ku-again" hidden>Play again</button></div>${extra || ''}</div>`;
    const root = app.firstChild, cv = root.querySelector('canvas'), dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = { root, cv, ctx, W, H, lock: 0, again: null, ended: false, was: false, btn: root.querySelector('.ku-again'), ok: () => performance.now() > g.lock, st: t => { root.querySelector('.ku-st').textContent = t; } };
    g.btn.addEventListener('click', () => { if (g.again) g.again(); });
    if (innerWidth < 700) { const t = app.getBoundingClientRect().top + scrollY - 6; if (t > 0) scrollTo(0, t); }
    return g;
  }
  // key handler: removes itself when the game is gone
  function keys(root, down, up) {
    const h = e => {
      if (!root.isConnected) { removeEventListener('keydown', h); removeEventListener('keyup', h); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
      (e.type === 'keydown' ? down : up || (() => {}))(e.key, e);
    };
    keyH = h; addEventListener('keydown', h); addEventListener('keyup', h);
  }
  // g.ended is set by ovl(..., true) each frame while a game-over / win screen shows; the Play again button follows it
  function loop(g, fn) {
    let last = performance.now();
    const f = t => {
      if (!g.root.isConnected) return;
      if (document.hidden) { last = t; requestAnimationFrame(f); return; } // paused while the tab is hidden
      const dt = Math.min(0.05, (t - last) / 1000); last = t; g.ended = false; fn(dt);
      if (g.ended && !g.was) g.lock = performance.now() + 600; g.was = g.ended; g.btn.hidden = !g.ended;
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }
  const px = (g, e) => { const r = g.cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * g.W, (e.clientY - r.top) / r.height * g.H]; };
  const ovl = (g, a, b, end) => {
    if (end) g.ended = true;
    const c = g.ctx; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, g.H / 2 - 50, g.W, 100);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 26px sans-serif'; c.fillText(a, g.W / 2, g.H / 2 - 14); c.font = '16px sans-serif'; c.fillText(b, g.W / 2, g.H / 2 + 20);
  };
  const emo = (c, s, x, y, size) => { c.font = size + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
  const later = (root, fn, ms) => timers.push(setTimeout(() => { if (root.isConnected) fn(); }, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ============================ TETRIS ============================
  const SH = [[[1, 1, 1, 1]], [[1, 1], [1, 1]], [[0, 1, 0], [1, 1, 1]], [[0, 1, 1], [1, 1, 0]], [[1, 1, 0], [0, 1, 1]], [[1, 0, 0], [1, 1, 1]], [[0, 0, 1], [1, 1, 1]]];
  const TC = ['#15aabf', '#fab005', '#be4bdb', '#40c057', '#fa5252', '#4c6ef5', '#fd7e14'];
  const rot = m => m[0].map((_, i) => m.map(r => r[i]).reverse());
  function tetris(b) {
    const C = 20, COLS = 10, ROWS = 20, base = { 3: 0.85, 4: 0.65, 5: 0.5 }[b] || 0.8;
    const btn = (k, s) => `<button class="ku-b" data-k="${k}">${s}</button>`;
    const g = shell('Tetris 🧱', 'Clear 10 lines! Tap: turn. Swipe: move / drop. Keys: arrows, Up turns, Space drops.', COLS * C, ROWS * C, 'min(56vw,220px)',
      `<div class="ku-row">${btn('l', '◀')}${btn('r', '▶')}${btn('t', '⟳')}${btn('d', '⬇')}${btn('h', '⏬')}</div>`);
    const { ctx, cv, root } = g;
    let grid, cur, bag, lines, acc, state; // state: play / over / won
    const fits = (m, x, y) => m.every((r, j) => r.every((v, i) => !v || (x + i >= 0 && x + i < COLS && y + j < ROWS && (y + j < 0 || !grid[y + j][x + i]))));
    const next = () => { if (!bag.length) bag = shuffle([0, 1, 2, 3, 4, 5, 6]); const k = bag.pop(), m = SH[k]; cur = { m, c: k + 1, x: Math.floor((COLS - m[0].length) / 2), y: 0 }; if (!fits(m, cur.x, 0)) { state = 'over'; beep([200, 150]); } };
    const reset = () => { grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0)); bag = []; lines = 0; acc = 0; state = 'play'; next(); g.st('Lines 0 / 10'); };
    const lock = () => {
      cur.m.forEach((r, j) => r.forEach((v, i) => { if (v && cur.y + j >= 0) grid[cur.y + j][cur.x + i] = cur.c; }));
      let n = 0; grid = grid.filter(r => { if (r.every(v => v)) { n++; return false; } return true; });
      while (grid.length < ROWS) grid.unshift(Array(COLS).fill(0));
      if (!n) beep([180]); if (n) { lines += n; beep([400 + n * 100]); g.st('Lines ' + lines + ' / 10'); }
      if (lines >= 10) { state = 'won'; win('Ten lines! You are a Tetris star!'); } else next();
    };
    const mv = dx => { if (state === 'play' && fits(cur.m, cur.x + dx, cur.y)) cur.x += dx; };
    const turn = () => { if (state !== 'play') return; const m = rot(cur.m); for (const k of [0, -1, 1, -2, 2]) if (fits(m, cur.x + k, cur.y)) { cur.m = m; cur.x += k; return; } };
    const down = () => { if (state !== 'play') return; if (fits(cur.m, cur.x, cur.y + 1)) { cur.y++; return; } lock(); acc = 0; };
    const drop = () => { if (state !== 'play') return; while (fits(cur.m, cur.x, cur.y + 1)) cur.y++; lock(); acc = 0; };
    const act = k => ({ l: () => mv(-1), r: () => mv(1), t: turn, d: down, h: drop }[k] || (() => {}))();
    const again = () => { if (state !== 'play' && g.ok()) reset(); }; g.again = reset;
    root.querySelectorAll('.ku-b').forEach(x => x.addEventListener('pointerdown', e => { e.preventDefault(); if (state !== 'play') { again(); return; } act(x.dataset.k); }));
    const KM = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 't', ArrowDown: 'd', ' ': 'h' };
    keys(root, k => { if (state !== 'play') { if (k === ' ' || k === 'Enter') again(); return; } if (KM[k]) act(KM[k]); });
    let sx, sy, moved, sw = false;
    cv.addEventListener('pointerdown', e => { if (state !== 'play') { again(); return; } [sx, sy] = px(g, e); moved = 0; sw = true; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!sw) return; const [x] = px(g, e), t = Math.trunc((x - sx) / (C * 1.1)); while (moved < t) { mv(1); moved++; } while (moved > t) { mv(-1); moved--; } });
    cv.addEventListener('pointerup', e => { if (!sw) return; sw = false; const [x, y] = px(g, e), dx = x - sx, dy = y - sy;
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) turn(); else if (dy > 50 && dy > Math.abs(dx) * 1.5) drop(); });
    reset();
    loop(g, dt => {
      if (state === 'play') { acc += dt; const iv = Math.max(0.12, base - lines * 0.035); if (acc >= iv) { acc = 0; down(); } }
      ctx.fillStyle = '#212529'; ctx.fillRect(0, 0, g.W, g.H);
      const cell = (x, y, c) => { ctx.fillStyle = TC[c - 1]; ctx.fillRect(x * C + 1, y * C + 1, C - 2, C - 2); };
      grid.forEach((r, y) => r.forEach((v, x) => { if (v) cell(x, y, v); }));
      if (state !== 'over') cur.m.forEach((r, j) => r.forEach((v, i) => { if (v) cell(cur.x + i, cur.y + j, cur.c); }));
      if (state === 'won') ovl(g, '🎉 10 lines!', 'You did it!', true);
      if (state === 'over') ovl(g, 'Game over', 'You lost this one', true);
    });
  }

  // ============================ FLAPPY ============================
  function flappy(b) {
    const gap = { 2: 195, 3: 170, 4: 150, 5: 130 }[b], spd = { 2: 90, 3: 110, 4: 130, 5: 150 }[b];
    const g = shell('Flappy 🐦', 'Tap the screen or press Space/Up to flap. Fly through the gaps. Score 10 to win!', 320, 480, 'min(88vw,320px,calc((100vh - 190px)*.667))');
    const { ctx, cv, root } = g; const BX = 80;
    let y, vy, pipes, score, state;
    const reset = () => { y = 240; vy = 0; pipes = []; score = 0; state = 'ready'; g.st('Score 0 / 10'); };
    g.again = () => reset();
    const flap = () => { if (state === 'over' || state === 'won') { if (g.ok()) reset(); return; } state = 'play'; vy = -300; beep([600]); };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); flap(); });
    keys(root, k => { if (k === ' ' || k === 'ArrowUp') flap(); });
    reset();
    loop(g, dt => {
      if (state === 'play') {
        vy += 900 * dt; y += vy * dt; if (y < 12) { y = 12; vy = 0; }
        if (!pipes.length || pipes[pipes.length - 1].x < 130) pipes.push({ x: 340, gy: 80 + Math.random() * (320 - gap), p: false });
        pipes.forEach(p => { p.x -= spd * dt; if (!p.p && p.x + 26 < BX) { p.p = true; score++; g.st('Score ' + score + ' / 10'); beep([700]); } });
        pipes = pipes.filter(p => p.x > -60);
        let hit = y > 480 - 28 - 12;
        pipes.forEach(p => { if (BX + 11 > p.x && BX - 11 < p.x + 52 && (y - 11 < p.gy || y + 11 > p.gy + gap)) hit = true; });
        if (score >= 10) { state = 'won'; win('Ten gaps! Great flying!'); later(root, () => { if (state === 'won') reset(); }, 2500); }
        else if (hit) { state = 'over'; beep([200, 150]); }
      } else if (state === 'ready') y = 240 + Math.sin(performance.now() / 250) * 8;
      ctx.fillStyle = '#74c0fc'; ctx.fillRect(0, 0, 320, 480);
      pipes.forEach(p => { ctx.fillStyle = '#40c057'; ctx.fillRect(p.x, 0, 52, p.gy); ctx.fillRect(p.x, p.gy + gap, 52, 480 - p.gy - gap); ctx.fillStyle = '#2b8a3e'; ctx.fillRect(p.x - 3, p.gy - 14, 58, 14); ctx.fillRect(p.x - 3, p.gy + gap, 58, 14); });
      ctx.fillStyle = '#e8c07a'; ctx.fillRect(0, 480 - 28, 320, 28);
      ctx.save(); ctx.translate(BX, y); ctx.rotate(clamp(vy / 600, -0.5, 0.9)); emo(ctx, '🐦', 0, 0, 30); ctx.restore();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 40px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(score, 160, 50);
      if (state === 'ready') ovl(g, 'Tap to fly!', 'Space or Up also works');
      if (state === 'over') ovl(g, 'Game over! Score ' + score, 'You lost this one', true);
      if (state === 'won') ovl(g, '🎉 You win!', 'New round soon...', true);
    });
  }

  // ============================ BREAKOUT ============================
  function breakout(b) {
    const BW = { 2: 96, 3: 76, 4: 64, 5: 54 }[b], ROWS = { 2: 3, 3: 4, 4: 5, 5: 6 }[b], SP = { 2: 200, 3: 260, 4: 300, 5: 330 }[b];
    const g = shell('Breakout 🧱', 'Slide the bat with your finger, mouse or arrow keys. Break every brick! 3 lives. Tap/Space to launch.', 320, 420, 'min(88vw,340px,calc((100vh - 190px)*.76))');
    const { ctx, cv, root } = g; const BY = 396, R = 6, held = {};
    let bat, ball, bricks, lives, state;
    const reset = () => {
      bat = 160; lives = 3; state = 'stuck'; ball = { x: 160, y: BY - R - 1, vx: 0, vy: 0 };
      const w = (320 - 12) / 7; bricks = [];
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < 7; c++) bricks.push({ x: 6 + c * w, y: 44 + r * 20, w: w - 3, h: 16, c: COLORS[r % 8] });
      g.st('Lives ' + '❤️'.repeat(lives));
    };
    const launch = () => { if (state === 'stuck') { state = 'play'; ball.vx = SP * (Math.random() < 0.5 ? -0.35 : 0.35); ball.vy = -Math.sqrt(SP * SP - ball.vx * ball.vx); } else if ((state === 'over' || state === 'won') && g.ok()) reset(); };
    g.again = () => reset();
    cv.addEventListener('pointerdown', e => { e.preventDefault(); launch(); bat = clamp(px(g, e)[0], BW / 2, 320 - BW / 2); });
    cv.addEventListener('pointermove', e => { bat = clamp(px(g, e)[0], BW / 2, 320 - BW / 2); });
    keys(root, k => { if (k === ' ' || k === 'Enter') launch(); held[k] = true; }, k => { held[k] = false; });
    reset();
    loop(g, dt => {
      if (held.ArrowLeft) bat = Math.max(BW / 2, bat - 400 * dt); if (held.ArrowRight) bat = Math.min(320 - BW / 2, bat + 400 * dt);
      if (state === 'stuck') { ball.x = bat; ball.y = BY - R - 1; }
      if (state === 'play') {
        const sp = Math.hypot(ball.vx, ball.vy), n = Math.ceil(sp * dt / 4);
        for (let s = 0; s < n && state === 'play'; s++) {
          ball.x += ball.vx * dt / n; ball.y += ball.vy * dt / n;
          if (ball.x < R) { ball.x = R; ball.vx = Math.abs(ball.vx); } if (ball.x > 320 - R) { ball.x = 320 - R; ball.vx = -Math.abs(ball.vx); } if (ball.y < R) { ball.y = R; ball.vy = Math.abs(ball.vy); }
          if (ball.vy > 0 && ball.y + R >= BY && ball.y + R <= BY + 14 && Math.abs(ball.x - bat) <= BW / 2 + R) {
            const o = clamp((ball.x - bat) / (BW / 2), -1, 1) * 1.05, sp2 = Math.min(Math.hypot(ball.vx, ball.vy) * 1.01, SP * 1.35); ball.vx = sp2 * Math.sin(o); ball.vy = -sp2 * Math.cos(o); ball.y = BY - R; beep([300]);
          }
          for (const br of bricks) {
            if (br.dead) continue; const cx = clamp(ball.x, br.x, br.x + br.w), cy = clamp(ball.y, br.y, br.y + br.h);
            if ((ball.x - cx) ** 2 + (ball.y - cy) ** 2 < R * R) {
              br.dead = true; beep([500 + rnd(300)]);
              if (Math.abs(ball.x - (br.x + br.w / 2)) / br.w > Math.abs(ball.y - (br.y + br.h / 2)) / br.h) ball.vx = (ball.x < br.x + br.w / 2 ? -1 : 1) * Math.abs(ball.vx); else ball.vy = (ball.y < br.y + br.h / 2 ? -1 : 1) * Math.abs(ball.vy);
              break;
            }
          }
          if (bricks.every(x => x.dead)) { state = 'won'; win('All bricks smashed!'); later(root, () => { if (state === 'won') reset(); }, 2500); }
          else if (ball.y > 420 + R) { lives--; beep([200, 150]); if (lives <= 0) { state = 'over'; g.st('Lives 💔'); } else { state = 'stuck'; g.st('Lives ' + '❤️'.repeat(lives)); } }
        }
      }
      ctx.fillStyle = '#1b1f3b'; ctx.fillRect(0, 0, 320, 420);
      bricks.forEach(br => { if (!br.dead) { ctx.fillStyle = br.c; ctx.fillRect(br.x, br.y, br.w, br.h); } });
      ctx.fillStyle = '#fff'; ctx.fillRect(bat - BW / 2, BY, BW, 10); ctx.beginPath(); ctx.arc(ball.x, ball.y, R, 0, 7); ctx.fill();
      if (state === 'stuck') { ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Tap or Space to launch', 160, 300); }
      if (state === 'over') ovl(g, 'Game over', 'You lost this one', true);
      if (state === 'won') ovl(g, '🎉 You win!', 'New round soon...', true);
    });
  }

  // ============================ PONG ============================
  function pong(b) {
    const AS = { 2: 75, 3: 140, 4: 215 }[b], ERR = { 2: 90, 3: 50, 4: 20 }[b], BW = { 2: 88, 3: 72, 4: 62 }[b];
    const g = shell('Pong 🏓', 'Move your bat (bottom) with your finger, mouse or arrow keys. First to 5 wins!', 320, 420, 'min(88vw,340px,calc((100vh - 190px)*.76))');
    const { ctx, cv, root } = g; const held = {};
    let me, ai, ball, ps, as, wait, state, off;
    const serve = dir => { ball = { x: 160, y: 210, vx: (Math.random() - 0.5) * 120, vy: 200 * dir }; wait = 0.9; off = (Math.random() - 0.5) * ERR * 2; };
    const reset = () => { me = 160; ai = 160; ps = 0; as = 0; state = 'play'; serve(1); g.st('You 0 : 0 Computer'); };
    g.again = () => reset();
    cv.addEventListener('pointerdown', e => { e.preventDefault(); if (state !== 'play') { if (g.ok()) reset(); return; } me = clamp(px(g, e)[0], BW / 2, 320 - BW / 2); });
    cv.addEventListener('pointermove', e => { me = clamp(px(g, e)[0], BW / 2, 320 - BW / 2); });
    keys(root, k => { if ((k === ' ' || k === 'Enter') && state !== 'play' && g.ok()) reset(); held[k] = true; }, k => { held[k] = false; });
    reset();
    const bounce = (bx, dir) => { const o = clamp((ball.x - bx) / (BW / 2), -1, 1), sp = Math.min(Math.hypot(ball.vx, ball.vy) + 12, 340); ball.vx = sp * Math.sin(o); ball.vy = dir * sp * Math.cos(o); off = (Math.random() - 0.5) * ERR * 2; beep([dir > 0 ? 330 : 440]); };
    const point = who => {
      if (who) ps++; else as++; beep(who ? [600, 800] : [250]); g.st('You ' + ps + ' : ' + as + ' Computer');
      if (ps >= 5) { state = 'won'; win('You beat the computer!'); later(root, () => { if (state === 'won') reset(); }, 2500); }
      else if (as >= 5) { state = 'over'; beep([250, 180, 120]); } else serve(who ? 1 : -1);
    };
    loop(g, dt => {
      if (held.ArrowLeft) me = Math.max(BW / 2, me - 380 * dt); if (held.ArrowRight) me = Math.min(320 - BW / 2, me + 380 * dt);
      if (state === 'play') {
        const tx = ball.vy < 0 ? ball.x + off : 160; ai = clamp(ai + clamp(tx - ai, -AS * dt, AS * dt), BW / 2, 320 - BW / 2);
        if (wait > 0) wait -= dt; else {
          const sp = Math.hypot(ball.vx, ball.vy), n = Math.ceil(sp * dt / 4);
          for (let s = 0; s < n && state === 'play'; s++) {
            ball.x += ball.vx * dt / n; ball.y += ball.vy * dt / n;
            if (ball.x < 6) { ball.x = 6; ball.vx = Math.abs(ball.vx); } if (ball.x > 314) { ball.x = 314; ball.vx = -Math.abs(ball.vx); }
            if (ball.vy > 0 && ball.y + 6 >= 392 && ball.y + 6 <= 406 && Math.abs(ball.x - me) <= BW / 2 + 6) { ball.y = 386; bounce(me, -1); }
            if (ball.vy < 0 && ball.y - 6 <= 28 && ball.y - 6 >= 14 && Math.abs(ball.x - ai) <= BW / 2 + 6) { ball.y = 34; bounce(ai, 1); }
            if (ball.y > 430) point(false); else if (ball.y < -10) point(true);
          }
        }
      }
      ctx.fillStyle = '#0b7285'; ctx.fillRect(0, 0, 320, 420); ctx.fillStyle = '#fff4'; for (let x = 0; x < 320; x += 24) ctx.fillRect(x, 208, 12, 4);
      ctx.fillStyle = '#ffd43b'; ctx.fillRect(ai - BW / 2, 18, BW, 10); ctx.fillStyle = '#fff'; ctx.fillRect(me - BW / 2, 392, BW, 10);
      ctx.beginPath(); ctx.arc(ball.x, ball.y, 6, 0, 7); ctx.fill();
      if (state === 'over') ovl(g, 'You lost', 'The computer won', true);
      if (state === 'won') ovl(g, '🎉 You win!', 'New round soon...', true);
    });
  }

  // ============================ DINO RUNNER ============================
  function dino(b) {
    const SP0 = { 2: 165, 3: 230, 4: 290 }[b], GY = 150, birds = b >= 3;
    const g = shell('Dino runner 🦖', 'Tap or press Space/Up to jump over the cacti. Down ducks under birds. Pass 15 to win!', 420, 180, 'min(92vw,420px)',
      '<div class="ku-row"><button class="ku-b" data-k="j" style="width:auto;padding:10px 26px">Jump</button><button class="ku-b" data-k="d" style="width:auto;padding:10px 26px;background:#7048e8">Duck</button></div>');
    const { ctx, cv, root } = g; let dy, vy, duck, obs, score, speed, state, dist, nextGap;
    const reset = () => { dy = 0; vy = 0; duck = false; obs = []; score = 0; speed = SP0; state = 'ready'; dist = 0; nextGap = 120; g.st('Passed 0 / 15'); };
    g.again = () => reset();
    const jump = () => { if (state === 'over' || state === 'won') { if (g.ok()) reset(); return; } state = 'play'; if (dy === 0) { vy = 620; beep([500]); } };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); jump(); });
    const bj = root.querySelector('[data-k=j]'), bd = root.querySelector('[data-k=d]');
    bj.addEventListener('pointerdown', e => { e.preventDefault(); jump(); });
    bd.addEventListener('pointerdown', e => { e.preventDefault(); duck = true; }); bd.addEventListener('pointerup', () => { duck = false; }); bd.addEventListener('pointerleave', () => { duck = false; });
    keys(root, k => { if (k === ' ' || k === 'ArrowUp') jump(); if (k === 'ArrowDown') duck = true; }, k => { if (k === 'ArrowDown') duck = false; });
    reset();
    loop(g, dt => {
      if (state === 'play') {
        if (dy > 0 || vy > 0) { vy -= (duck ? 3600 : 1800) * dt; dy += vy * dt; if (dy <= 0) { dy = 0; vy = 0; } }
        dist += speed * dt;
        const last = obs[obs.length - 1];
        if (!last || 420 - last.x >= nextGap) {
          if (birds && Math.random() < 0.25 && score >= 2) obs.push({ x: 430, w: 30, h: 20, top: 100, bird: true });
          else { const n = 1 + (Math.random() < 0.3 ? 1 : 0), h = 30 + rnd(16); obs.push({ x: 430, w: Math.round(h * 0.55) * n, h, top: GY - h, n }); }
          nextGap = speed * (0.95 + Math.random() * 0.7) + 70;
        }
        obs.forEach(o => { o.x -= speed * dt; if (!o.p && o.x + o.w < 50) { o.p = true; score++; speed += 3; beep([800]); g.st('Passed ' + score + ' / 15'); } });
        obs = obs.filter(o => o.x > -60);
        const dk = duck && dy === 0, dh = dk ? 18 : 34, dw = dk ? 34 : 24, top = GY - dy - dh;
        const hit = obs.some(o => 53 + dw - 6 > o.x + 3 && 53 < o.x + o.w - 3 && top + 3 < o.top + o.h && top + dh > o.top + 3);
        if (score >= 15) { state = 'won'; win('Fifteen obstacles! Run, dino, run!'); later(root, () => { if (state === 'won') reset(); }, 2500); }
        else if (hit) { state = 'over'; beep([200, 150]); }
      }
      ctx.fillStyle = '#e7f5ff'; ctx.fillRect(0, 0, 420, 180); ctx.fillStyle = '#e8c07a'; ctx.fillRect(0, GY, 420, 30);
      ctx.fillStyle = '#b08a4a'; for (let x = -(dist % 60); x < 420; x += 60) ctx.fillRect(x, GY + 10, 14, 3);
      const dk = duck && dy === 0; emo(ctx, '🦖', 62, GY - dy - (dk ? 11 : 18), dk ? 28 : 38);
      obs.forEach(o => { if (o.bird) emo(ctx, '🦅', o.x + 15, o.top + 10, 30); else for (let i = 0; i < o.n; i++) emo(ctx, '🌵', o.x + o.w / o.n * (i + 0.5), o.top + o.h / 2, o.h * 1.05); });
      if (state === 'ready') ovl(g, 'Tap to run!', 'Space or Up also works');
      if (state === 'over') ovl(g, 'Game over! Passed ' + score, 'You lost this one', true);
      if (state === 'won') ovl(g, '🎉 You win!', 'New round soon...', true);
    });
  }

  [3, 4, 5].forEach(b => reg(b, ['🧱', 'Tetris', 'Falling blocks', '#7048e8', () => tetris(b)]));
  [2, 3, 4, 5].forEach(b => reg(b, ['🐦', 'Flappy', 'Tap to fly through gaps', '#1c7ed6', () => flappy(b)]));
  [2, 3, 4, 5].forEach(b => reg(b, ['🏏', 'Breakout', 'Smash all the bricks', '#e8590c', () => breakout(b)]));
  [2, 3, 4].forEach(b => reg(b, ['🏓', 'Pong', 'Beat the computer to 5', '#0b7285', () => pong(b)]));
  [2, 3, 4].forEach(b => reg(b, ['🦖', 'Dino runner', 'Jump over the cacti', '#2f9e44', () => dino(b)]));
})();
