/* kids_new.js: eight original games made for Kangaroo Corner by mixing ideas. Prefix kn- */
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
  function css() {
    if (document.getElementById('kn-style')) return;
    const s = document.createElement('style'); s.id = 'kn-style';
    s.textContent = '.kn-box{max-width:480px;margin:0 auto;text-align:center}.kn-box h1{margin:4px 0}.kn-ins{font-size:clamp(13px,3.6vw,17px);margin:4px 0 8px}'
      + '.kn-st{font-size:clamp(14px,4vw,19px);font-weight:800;min-height:26px;margin:4px 0}'
      + '.kn-g{display:grid;gap:3px;margin:6px auto;max-width:min(100%,420px);user-select:none;touch-action:none}'
      + '.kn-c{aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:8px;background:#91a7ff;font-weight:800;font-size:clamp(14px,4.4vw,22px);cursor:pointer;color:#222;min-width:0}'
      + '.kn-c.op{background:#e7f5ff;cursor:default}.kn-c.fd{background:#c5d3e8;color:#888}.kn-c.bm{background:#ff8787}.kn-c.sn{background:#51cf66}.kn-c.hd{background:#2f9e44}.kn-c.it{background:#ffe066}.kn-c.bad{background:#ff8787}'
      + '.kn-c.t2{background:#fff3bf}.kn-c.t4{background:#ffe066}.kn-c.t8{background:#ffc078}.kn-c.t16{background:#ff922b;color:#fff}.kn-c.t32{background:#ff6b6b;color:#fff}.kn-c.t64{background:#f06595;color:#fff}.kn-c.t128{background:#cc5de8;color:#fff}.kn-c.t256{background:#845ef7;color:#fff}.kn-c.t512{background:#339af0;color:#fff}'
      + '.kn-row{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:8px 0}'
      + '.kn-b{font:inherit;font-size:clamp(18px,5vw,24px);min-width:56px;min-height:52px;border:0;border-radius:14px;background:#fff;box-shadow:0 4px 0 #0003;cursor:pointer;touch-action:manipulation;padding:0 14px;color:#222}'
      + '.kn-b:active{transform:translateY(3px);box-shadow:0 1px 0 #0003}.kn-b.on{background:#ffd43b}.kn-b[disabled]{opacity:.45}'
      + '.kn-big{font-size:clamp(20px,6vw,30px);min-width:90px}.kn-q{font-size:clamp(26px,8vw,44px);font-weight:800;margin:10px 0}'
      + '.kn-lane{display:grid;gap:2px;margin:6px auto;max-width:min(100%,300px)}.kn-lane div{aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:clamp(18px,6vw,30px);background:#e9ecff;border-radius:6px}'
      + '.kn-trk{display:flex;flex-wrap:wrap;gap:3px;justify-content:center;margin:6px auto;max-width:min(100%,440px)}.kn-trk div{width:clamp(34px,10vw,56px);height:clamp(34px,10vw,56px);border-radius:8px;background:#e9ecff;display:flex;align-items:center;justify-content:center;font-size:clamp(11px,3vw,16px);position:relative}'
      + '.kn-trk div.fin{background:#ffd43b}.kn-trk b{font-size:clamp(18px,5vw,28px);position:absolute;left:2px;top:0}'
      + '.kn-l{display:inline-block;margin:3px;min-width:46px;min-height:50px;font:inherit;font-size:24px;font-weight:800;border:0;border-radius:12px;background:#fff;box-shadow:0 4px 0 #0003;cursor:pointer;color:#222}.kn-l[disabled]{opacity:.35}'
      + '.kn-w{font-size:clamp(26px,8vw,40px);letter-spacing:6px;min-height:50px;font-weight:800}'
      + '.kn-bar{position:relative;height:30px;max-width:340px;margin:10px auto;background:#dee2e6;border-radius:15px;overflow:hidden}.kn-bar i{position:absolute;top:0;bottom:0;background:#51cf66}.kn-bar u{position:absolute;top:0;bottom:0;width:6px;background:#e03131;text-decoration:none}'
      + '.kn-sh{animation:kn-sh .25s}@keyframes kn-sh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}';
    document.head.appendChild(s);
  }
  const hasRoot = id => !!document.getElementById(id);
  const swipe = (el, fn) => { let sx = 0, sy = 0; el.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', e => { const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); }, { passive: true }); };

  //#LOGIC-START
  const WORDS = [['🐱', 'CAT'], ['🐶', 'DOG'], ['🐟', 'FISH'], ['🌞', 'SUN'], ['🌙', 'MOON'], ['⭐', 'STAR'], ['🌳', 'TREE'], ['🏠', 'HOUSE'], ['🚗', 'CAR'], ['📖', 'BOOK'], ['🍎', 'APPLE'], ['🍌', 'BANANA'], ['🐸', 'FROG'], ['🦁', 'LION'], ['🐴', 'HORSE'], ['🍰', 'CAKE'], ['🌧️', 'RAIN'], ['🚲', 'BIKE'], ['⚽', 'BALL'], ['🐝', 'BEE'], ['🦆', 'DUCK'], ['🐮', 'COW'], ['🌸', 'FLOWER'], ['🎹', 'PIANO'], ['🚀', 'ROCKET'], ['🍕', 'PIZZA'], ['👑', 'CROWN'], ['🏀', 'HOOP']].filter(w => w[1].length >= 3 && w[1].length <= 6);
  const dayNo = () => { const d = new Date(); return d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate(); };
  // 2048 Gravity: slide a row to one side and merge equal neighbours (returns the new row and the points)
  function slideRow(row, dir) { // dir -1 left, 1 right
    const a = dir < 0 ? row.slice() : row.slice().reverse(), t = a.filter(Boolean), o = []; let s = 0;
    for (let i = 0; i < t.length; i++) { if (t[i] === t[i + 1]) { o.push(t[i] * 2); s += t[i] * 2; i++; } else o.push(t[i]); }
    while (o.length < a.length) o.push(0);
    return [dir < 0 ? o : o.reverse(), s];
  }
  // tiles fall down, equal tiles that land on each other merge, and it repeats until nothing changes. Returns points and chain length.
  function settle(G) {
    const R = G.length, C = G[0].length; let pts = 0, chain = 0;
    for (let guard = 0; guard < 40; guard++) {
      let moved = false;
      for (let c = 0; c < C; c++) { const col = []; for (let r = R - 1; r >= 0; r--) if (G[r][c]) col.push(G[r][c]); for (let r = R - 1, k = 0; r >= 0; r--, k++) { const v = k < col.length ? col[k] : 0; if (G[r][c] !== v) moved = true; G[r][c] = v; } }
      let merged = false;
      for (let c = 0; c < C; c++) for (let r = R - 1; r > 0; r--) { if (G[r][c] && G[r][c] === G[r - 1][c]) { G[r][c] *= 2; pts += G[r][c]; G[r - 1][c] = 0; merged = true; } }
      if (merged) chain++;
      if (!moved && !merged) break;
    }
    return { pts, chain };
  }
  const snakeSeq = (m, k) => m * (k + 1);
  window.KNew = { slideRow, settle, snakeSeq, WORDS };
  //#LOGIC-END

  // ===== 1. Minesweeper Tide: numbers fade after 3 seconds
  function tide() {
    clearTimers(); css();
    const N = 9, M = 10, NN = 81; let mine = null, cnt = [], open = Array(NN).fill(0), flag = Array(NN).fill(0), until = Array(NN).fill(0), over = false, fm = false;
    app.innerHTML = '<div class="kn-box" id="kn-t"><h1>Minesweeper Tide 🌊</h1><div class="kn-ins">Like Minesweeper, but the numbers fade away after 3 seconds. Remember them! Tap a square to open it.</div><div class="kn-st" id="kn-ts"></div><div class="kn-g" id="kn-tg" style="grid-template-columns:repeat(9,1fr)"></div><div class="kn-row"><button class="kn-b" id="kn-tf" type="button">🚩 Flag mode: off</button><button class="kn-b" id="kn-tn" type="button">🔄 New game</button></div></div>';
    const nb = i => { const r = Math.floor(i / N), c = i % N, o = []; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const rr = r + y, cc = c + x; if ((y || x) && rr >= 0 && rr < N && cc >= 0 && cc < N) o.push(rr * N + cc); } return o; };
    const draw = () => {
      if (!hasRoot('kn-t')) return; const now = Date.now(); let fresh = false;
      q('#kn-ts').textContent = '💣 ' + (M - flag.reduce((a, b) => a + b, 0)) + (over && mine && !open.every((v, i) => v || mine[i]) ? '   Boom! Press New game' : '');
      q('#kn-tg').innerHTML = Array.from({ length: NN }, (_, i) => {
        let cl = 'kn-c', tx = '';
        if (open[i]) { cl += ' op'; if (cnt[i]) { if (now < until[i] || over) tx = cnt[i]; else { cl += ' fd'; tx = '·'; fresh = fresh || false; } } }
        else if (over && mine && mine[i] && !flag[i]) { cl += ' bm'; tx = '💣'; } else if (flag[i]) tx = '🚩';
        return `<div class="${cl}" data-i="${i}">${tx}</div>`;
      }).join('');
    };
    const act = i => {
      if (over || flag[i] && !fm || open[i]) return; if (fm) { if (!open[i]) { flag[i] ^= 1; beep([440]); draw(); } return; }
      if (!mine) { const ban = new Set([i, ...nb(i)]); mine = Array(NN).fill(0); shuffle([...Array(NN).keys()].filter(x => !ban.has(x))).slice(0, M).forEach(x => mine[x] = 1); cnt = mine.map((_, x) => nb(x).filter(j => mine[j]).length); }
      if (mine[i]) { over = true; beep([150, 100, 80]); return draw(); }
      const stack = [i]; open[i] = 1; until[i] = Date.now() + 3000;
      while (stack.length) { const c = stack.pop(); if (cnt[c] === 0) nb(c).forEach(j => { if (!open[j] && !flag[j]) { open[j] = 1; until[j] = Date.now() + 3000; stack.push(j); } }); }
      beep([380]); draw(); later(draw, 3100);
      if (open.reduce((a, b) => a + b, 0) === NN - M) { over = true; draw(); q('#kn-ts').textContent = '🎉 You cleared the tide!'; win('You cleared the minefield!'); later(tide, 2800); }
    };
    q('#kn-tg').onclick = e => { const c = e.target.closest('[data-i]'); if (c) act(+c.dataset.i); };
    q('#kn-tf').onclick = () => { fm = !fm; q('#kn-tf').textContent = '🚩 Flag mode: ' + (fm ? 'ON' : 'off'); q('#kn-tf').classList.toggle('on', fm); };
    q('#kn-tn').onclick = tide; draw();
  }

  // ===== 2. Snake Maths: eat the multiples in order, wrong numbers shrink you
  function snakeMaths() {
    clearTimers(); css();
    const SLV = window.KLevel ? KLevel.get('Snake Maths') : 1, N = 12, M = pick([[2, 5, 10], [2, 3, 4, 5], [6, 7, 8, 9]][SLV]), NEED = 8; let snake = [[5, 6], [4, 6], [3, 6]], dir = [1, 0], nd = [1, 0], k = 0, items = [], over = false, go = false;
    app.innerHTML = '<div class="kn-box" id="kn-s"><h1>Snake Maths 🐍</h1>' + (window.KLevel ? KLevel.html('Snake Maths', ['Easy: 2, 5, 10 times tables', 'Medium: 2 to 5', 'Hard: 6 to 9']) : '') + '<div class="kn-ins" id="kn-si"></div><div class="kn-st" id="kn-ss"></div><div class="kn-g" id="kn-sg" style="grid-template-columns:repeat(12,1fr)"></div><div class="kn-row"><button class="kn-b" data-d="U" type="button">▲</button></div><div class="kn-row"><button class="kn-b" data-d="L" type="button">◀</button><button class="kn-b" data-d="D" type="button">▼</button><button class="kn-b" data-d="R" type="button">▶</button></div><div class="kn-row"><button class="kn-b" id="kn-sn" type="button">🔄 New game</button></div></div>';
    q('#kn-si').textContent = `Eat the multiples of ${M} in order: ${M}, ${M * 2}, ${M * 3}... Eating a wrong number shrinks your tail! Press an arrow to start. Arrows, WASD or swipe.`;
    const free = () => { for (let t = 0; t < 200; t++) { const x = rnd(N), y = rnd(N); if (!snake.some(s => s[0] === x && s[1] === y) && !items.some(s => s.x === x && s.y === y)) return [x, y]; } return null; };
    const fill = () => {
      const want = snakeSeq(M, k); if (!items.some(i => i.n === want)) { const p = free(); if (p) items.push({ x: p[0], y: p[1], n: want }); }
      while (items.length < 3) { const p = free(); if (!p) break; let n; do { n = snakeSeq(M, Math.max(0, k + rnd(5) - 2)) + (Math.random() < .5 ? 0 : (rnd(2) ? 1 : -1)); } while (n === want || n < 1 || items.some(i => i.n === n)); items.push({ x: p[0], y: p[1], n }); }
    };
    const draw = () => {
      if (!hasRoot('kn-s')) return; const cells = Array.from({ length: N * N }, () => ['kn-c', '']);
      snake.forEach((s, i) => { cells[s[1] * N + s[0]] = [i ? 'kn-c sn' : 'kn-c hd', i ? '' : '🐍']; });
      items.forEach(i => { cells[i.y * N + i.x] = ['kn-c it', i.n]; });
      q('#kn-sg').innerHTML = cells.map(c => `<div class="${c[0]}">${c[1]}</div>`).join('');
      q('#kn-ss').textContent = `Next: ${snakeSeq(M, k)}   ·   ${k} of ${NEED} eaten   ·   length ${snake.length}`;
    };
    const end = (msg, good) => { over = true; q('#kn-ss').textContent = msg; if (good) { win('You ate every number!'); later(snakeMaths, 2800); } else beep([200, 150, 100]); };
    const step = () => {
      if (over || !go || !hasRoot('kn-s')) return; dir = nd; const h = [snake[0][0] + dir[0], snake[0][1] + dir[1]];
      if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N) return end('💥 You hit the wall. Press New game.');
      if (snake.some(s => s[0] === h[0] && s[1] === h[1])) return end('💥 You bit yourself. Press New game.');
      snake.unshift(h); const it = items.findIndex(i => i.x === h[0] && i.y === h[1]);
      if (it < 0) snake.pop();
      else if (items[it].n === snakeSeq(M, k)) { items.splice(it, 1); k++; beep([520, 660]); if (k >= NEED) { fill(); draw(); return end('🎉 Done!', true); } }
      else { items.splice(it, 1); snake.pop(); snake.pop(); beep([160]); if (snake.length < 1) return end('😵 Your snake vanished. Press New game.'); }
      fill(); draw();
    };
    const turn = d => { const v = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }[d]; if (v && !(v[0] === -dir[0] && v[1] === -dir[1] && snake.length > 1)) { nd = v; go = true; } };
    fill(); draw(); every(step, 300);
    qa('[data-d]').forEach(b => b.onclick = () => turn(b.dataset.d)); q('#kn-sn').onclick = snakeMaths; if (window.KLevel) KLevel.wire(app, 'Snake Maths', snakeMaths);
    keys('kn-s', e => { const m = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', w: 'U', s: 'D', a: 'L', d: 'R', W: 'U', S: 'D', A: 'L', D: 'R' }[e.key]; if (m) { e.preventDefault(); turn(m); } });
    swipe(q('#kn-sg'), turn);
  }

  // ===== 3. Memory Dash: watch a colour pattern, dodge falling things, then repeat the pattern
  function memoryDash() {
    clearTimers(); css();
    const COL = ['🔴', '🟢', '🔵', '🟡'], ROUNDS = [2, 3, 5][window.KLevel ? KLevel.get('Memory Dash') : 1]; let round = 0, pat = [], pos = 0, phase = 'idle', hearts = 3, lane = 2, objs = [], tick = 0;
    app.innerHTML = '<div class="kn-box" id="kn-m"><h1>Memory Dash 🧠</h1>' + (window.KLevel ? KLevel.html('Memory Dash', ['Easy: 2 rounds', 'Medium: 3 rounds', 'Hard: 5 rounds']) : '') + '<div class="kn-ins">1. Watch the colours. 2. Dodge the falling rocks! 3. Repeat the colours from memory. Clear ' + ROUNDS + ' rounds.</div><div class="kn-st" id="kn-ms"></div><div class="kn-q" id="kn-mq" style="min-height:1.3em"></div><div class="kn-lane" id="kn-ml" style="grid-template-columns:repeat(5,1fr)"></div><div class="kn-row" id="kn-mb"></div><div class="kn-row"><button class="kn-b kn-big" id="kn-mg" type="button">▶ Start</button></div></div>';
    const st = t => { q('#kn-ms').textContent = t; };
    const lanes = () => { const g = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) g.push(r === 5 && c === lane ? '🦘' : objs.some(o => o.r === r && o.c === c) ? '🪨' : ''); q('#kn-ml').innerHTML = phase === 'dodge' ? g.map(x => `<div>${x}</div>`).join('') : ''; };
    const buttons = on => { q('#kn-mb').innerHTML = COL.map((c, i) => `<button class="kn-b kn-big" data-c="${i}" type="button" ${on ? '' : 'disabled'}>${c}</button>`).join(''); qa('[data-c]').forEach(b => b.onclick = () => press(+b.dataset.c)); };
    const fail = t => { phase = 'over'; clearTimers(); st(t + ' Press Start to try again.'); q('#kn-mg').disabled = false; q('#kn-mg').textContent = '🔄 Try again'; q('#kn-mq').textContent = ''; q('#kn-ml').innerHTML = ''; buttons(false); beep([200, 150]); };
    const watch = () => { phase = 'watch'; pat.push(rnd(4)); while (pat.length < 2 + round) pat.push(rnd(4)); st(`Round ${round + 1} of ${ROUNDS}: watch the colours`); buttons(false); let i = 0;
      const show = () => { if (!hasRoot('kn-m')) return; if (i >= pat.length) { q('#kn-mq').textContent = ''; return later(dodge, 500); } q('#kn-mq').textContent = COL[pat[i]]; beep([300 + pat[i] * 120]); i++; later(() => { q('#kn-mq').textContent = ''; later(show, 250); }, 650); };
      later(show, 400); };
    const dodge = () => { phase = 'dodge'; objs = []; lane = 2; hearts = 3; tick = 0; q('#kn-mq').textContent = '❤️❤️❤️'; st('Dodge the rocks! Left and right keys, or tap the left or right half'); lanes();
      const id = every(() => { if (!hasRoot('kn-m') || phase !== 'dodge') return clearInterval(id); tick++;
        objs.forEach(o => o.r++); if (objs.some(o => o.r === 5 && o.c === lane)) { hearts--; beep([150]); q('#kn-mq').textContent = '❤️'.repeat(Math.max(0, hearts)) || '💔'; }
        objs = objs.filter(o => o.r < 5 || false); if (tick % 3 === 0 || Math.random() < .2) objs.push({ r: 0, c: rnd(5) });
        if (hearts <= 0) { clearInterval(id); return fail('💥 The rocks got you.'); }
        if (tick >= 16) { clearInterval(id); phase = 'repeat'; pos = 0; q('#kn-ml').innerHTML = ''; q('#kn-mq').textContent = '🧠'; st(`Now repeat the ${pat.length} colours in order`); buttons(true); return; }
        lanes(); }, 420); };
    const press = i => { if (phase !== 'repeat') return; if (pat[pos] !== i) return fail('❌ Wrong colour.'); beep([300 + i * 120]); pos++; q('#kn-mq').textContent = COL[i];
      if (pos >= pat.length) { round++; if (round >= ROUNDS) { phase = 'won'; st('🎉 All rounds cleared!'); win('Super memory!'); later(memoryDash, 2800); return; } st('✅ Right! Next round...'); buttons(false); later(watch, 1000); } };
    const move = d => { if (phase !== 'dodge') return; lane = Math.max(0, Math.min(4, lane + d)); lanes(); };
    if (window.KLevel) KLevel.wire(app, 'Memory Dash', memoryDash);
    q('#kn-mg').onclick = () => { clearTimers(); round = 0; pat = []; q('#kn-mg').disabled = true; watch(); };
    q('#kn-ml').onclick = e => { const r = q('#kn-ml').getBoundingClientRect(); move(e.clientX < r.left + r.width / 2 ? -1 : 1); };
    keys('kn-m', e => { if (e.key === 'ArrowLeft' || e.key === 'a') { e.preventDefault(); move(-1); } else if (e.key === 'ArrowRight' || e.key === 'd') { e.preventDefault(); move(1); } else if (phase === 'repeat' && '1234'.includes(e.key)) press(+e.key - 1); });
    buttons(false);
  }

  // ===== 4. Cricket Quiz Over: answer the sum to swing. Big answers fly for six.
  function cricketQuiz() {
    clearTimers(); css(); const TARGET = 30; let balls = 6, runs = 0, outs = 0, cur = null, lock = false;
    app.innerHTML = `<div class="kn-box" id="kn-c"><h1>Cricket Quiz Over 🏏</h1><div class="kn-ins">Each ball is a sum. Answer right to hit: an answer of 30 or more is a SIX, smaller is a FOUR. A wrong answer is OUT (2 outs and you lose). Score ${TARGET} in 6 balls!</div><div class="kn-st" id="kn-cs"></div><div class="kn-q" id="kn-cq"></div><div class="kn-row" id="kn-co"></div><div class="kn-st" id="kn-cm" style="min-height:1.6em"></div><div class="kn-row"><button class="kn-b" id="kn-cn" type="button">🔄 New over</button></div></div>`;
    const sum = () => { const k = rnd(3); let a, b, ans, t; if (k === 0) { a = 2 + rnd(8); b = 2 + rnd(8); ans = a * b; t = `${a} × ${b}`; } else if (k === 1) { a = 10 + rnd(40); b = 5 + rnd(40); ans = a + b; t = `${a} + ${b}`; } else { a = 30 + rnd(60); b = 3 + rnd(25); ans = a - b; t = `${a} − ${b}`; } return { t, ans }; };
    const ask = () => {
      if (!hasRoot('kn-c')) return; q('#kn-cs').textContent = `Runs ${runs}/${TARGET}  ·  Balls left ${balls}  ·  Outs ${outs}/2`;
      if (runs >= TARGET) { q('#kn-cm').textContent = '🏆 You chased it down!'; win('What a chase!'); later(cricketQuiz, 2800); return; }
      if (balls <= 0 || outs >= 2) { q('#kn-cm').textContent = outs >= 2 ? '😵 Two outs. Try a new over!' : `Over finished with ${runs}. Try a new over!`; q('#kn-co').innerHTML = ''; q('#kn-cq').textContent = ''; return; }
      cur = sum(); lock = false; q('#kn-cq').textContent = cur.t + ' = ?'; const o = new Set([cur.ans]); while (o.size < 3) { const d = cur.ans + (rnd(2) ? 1 : -1) * (1 + rnd(9)); if (d > 0) o.add(d); }
      q('#kn-co').innerHTML = shuffle([...o]).map(v => `<button class="kn-b kn-big" data-a="${v}" type="button">${v}</button>`).join('');
      qa('[data-a]').forEach(b => b.onclick = () => hit(+b.dataset.a));
    };
    const hit = v => { if (lock) return; lock = true; balls--;
      if (v === cur.ans) { const r = cur.ans >= 30 ? 6 : 4; runs += r; q('#kn-cm').textContent = r === 6 ? `${cur.ans}! Huge hit: SIX! 🚀` : `${cur.ans}! Cracked for FOUR 🏏`; beep(r === 6 ? [523, 784, 1047] : [440, 600]); }
      else { outs++; q('#kn-cm').textContent = `❌ ${cur.ans} was the answer. OUT!`; beep([180, 120]); }
      later(ask, 1100); };
    q('#kn-cn').onclick = cricketQuiz; ask();
  }

  // ===== 5. Word Ladder Race: a dice race where every landing is a spelling challenge
  function wordRace() {
    clearTimers(); css(); const END = 24; let me = 0, cpu = 0, busy = false, cw = null, fin = false;
    app.innerHTML = '<div class="kn-box" id="kn-w"><h1>Word Ladder Race 🎲</h1><div class="kn-ins">Roll the dice and move. When you land, spell the word to jump forward by its number of letters. First to square 24 wins!</div><div class="kn-st" id="kn-ws"></div><div class="kn-trk" id="kn-wt"></div><div id="kn-wp"></div><div class="kn-row"><button class="kn-b kn-big" id="kn-wr" type="button">🎲 Roll</button><button class="kn-b" id="kn-wn" type="button">🔄 New game</button></div></div>';
    const st = t => { q('#kn-ws').textContent = t; };
    const track = () => { q('#kn-wt').innerHTML = Array.from({ length: END + 1 }, (_, i) => `<div class="${i === END ? 'fin' : ''}">${i === 0 ? 'Start' : i === END ? '🏁' : i}${me === i ? '<b style="left:auto;right:2px">🦘</b>' : ''}${cpu === i ? '<b>🤖</b>' : ''}</div>`).join(''); };
    const finish = who => { busy = true; fin = true; if (who === 'me') { st('🎉 You won the race!'); win('You won the race!'); later(wordRace, 2800); } else { st('🤖 The robot won. Try again!'); beep([200, 150]); } };
    const challenge = () => { const w = pick(WORDS), word = w[1], scr = shuffle(word.split('').map((c, i) => [c, i])); let got = ''; cw = { word, g: () => got };
      q('#kn-wp').innerHTML = `<div class="kn-q">${w[0]}</div><div class="kn-w" id="kn-ww">${'_ '.repeat(word.length)}</div><div id="kn-wl">${scr.map((c, i) => `<button class="kn-l" data-i="${i}" type="button">${c[0]}</button>`).join('')}</div><div class="kn-row"><button class="kn-b" id="kn-wsk" type="button">Skip word</button></div>`;
      st('Spell the word to jump ' + word.length + ' squares!');
      qa('.kn-l').forEach(b => b.onclick = () => { const c = scr[+b.dataset.i][0]; if (c === word[got.length]) { got += c; b.disabled = true; q('#kn-ww').textContent = (got + '_'.repeat(word.length - got.length)).split('').join(' '); beep([400 + got.length * 60]);
        if (got === word) { q('#kn-wp').innerHTML = ''; me = Math.min(END, me + word.length); track(); if (me >= END) return finish('me'); later(cpuTurn, 900); } } else { b.classList.add('kn-sh'); setTimeout(() => b.classList.remove('kn-sh'), 300); beep([160]); } });
      q('#kn-wsk').onclick = () => { q('#kn-wp').innerHTML = ''; later(cpuTurn, 400); }; };
    const cpuTurn = () => { if (!hasRoot('kn-w')) return; const r = 1 + rnd(6); cpu = Math.min(END, cpu + r); let t = `🤖 rolled ${r}`; if (cpu < END && Math.random() < .6) { cpu = Math.min(END, cpu + 3 + rnd(3)); t += ' and spelled a word'; } track(); st(t + '. Your turn!'); if (cpu >= END) return finish('cpu'); busy = false; q('#kn-wr').disabled = false; };
    q('#kn-wr').onclick = () => { if (busy) return; busy = true; q('#kn-wr').disabled = true; const r = 1 + rnd(6); me = Math.min(END, me + r); track(); beep([500]); st(`🎲 You rolled ${r}`); if (me >= END) return finish('me'); later(challenge, 700); };
    q('#kn-wn').onclick = wordRace; track(); st('Press Roll to start!');
    if (window.KAuto) KAuto.make({ host: '#kn-w', alive: () => hasRoot('kn-w'), step: () => {
      if (fin) return 'stop';
      const ls = qa('#kn-wp .kn-l:not([disabled])');
      if (ls.length && cw) { const ch = cw.word[cw.g().length], b = ls.find(x => x.textContent === ch); if (b) { b.click(); return true; } return false; }
      const r = q('#kn-wr'); if (!busy && r && !r.disabled) { r.click(); return true; } return false; } });
  }

  // ===== 6. 2048 Gravity: slide sideways, tiles fall, falling tiles merge in chains
  function gravity2048() {
    clearTimers(); css(); const R = 5, C = 5; let G = Array.from({ length: R }, () => Array(C).fill(0)), score = 0, over = false;
    app.innerHTML = '<div class="kn-box" id="kn-g"><h1>2048 Gravity 🍂</h1><div class="kn-ins">Slide the tiles left or right. Then gravity pulls them down, and tiles that land on an equal tile merge, sometimes in a chain! Make 256.</div><div class="kn-st" id="kn-gs"></div><div class="kn-g" id="kn-gg" style="grid-template-columns:repeat(5,1fr)"></div><div class="kn-row"><button class="kn-b kn-big" data-m="L" type="button">◀</button><button class="kn-b kn-big" data-m="R" type="button">▶</button><button class="kn-b" id="kn-gn" type="button">🔄 New game</button></div></div>';
    const draw = (msg) => { q('#kn-gg').innerHTML = G.map(r => r.map(v => `<div class="kn-c ${v ? 't' + Math.min(v, 512) : ''}" style="${v ? '' : 'background:#e9ecff'}">${v || ''}</div>`).join('')).join(''); q('#kn-gs').textContent = (msg || 'Slide left or right') + `  ·  Score ${score}`; };
    const spawn = () => { const cols = []; for (let c = 0; c < C; c++) if (!G[0][c]) cols.push(c); if (!cols.length) return false; G[0][pick(cols)] = Math.random() < .85 ? 2 : 4; settle(G); return true; };
    const stuck = () => { for (let c = 0; c < C; c++) if (!G[0][c]) return false; for (let r = 0; r < R; r++) for (let c = 0; c < C - 1; c++) if (G[r][c] === G[r][c + 1]) return false; return true; };
    const move = d => { if (over) return; const before = JSON.stringify(G); G = G.map(row => { const o = slideRow(row, d); score += o[1]; return o[0]; });
      const s = settle(G); score += s.pts; if (JSON.stringify(G) === before) return draw('That did not move anything');
      beep(s.chain > 1 ? [440, 660, 880] : [400]); spawn(); const hi = Math.max(...G.flat());
      if (hi >= 256) { over = true; draw('🎉 You made ' + hi + '!'); win('You made 256!'); later(gravity2048, 2800); return; }
      if (stuck()) { over = true; draw('No more moves. Press New game.'); beep([200, 150]); return; }
      draw(s.chain > 1 ? `🔥 Chain of ${s.chain}!` : ''); };
    spawn(); spawn(); spawn(); draw();
    qa('[data-m]').forEach(b => b.onclick = () => move(b.dataset.m === 'L' ? -1 : 1)); q('#kn-gn').onclick = gravity2048;
    keys('kn-g', e => { if (e.key === 'ArrowLeft' || e.key === 'a') { e.preventDefault(); move(-1); } else if (e.key === 'ArrowRight' || e.key === 'd') { e.preventDefault(); move(1); } });
    swipe(q('#kn-gg'), d => { if (d === 'L') move(-1); else if (d === 'R') move(1); });
  }

  // ===== 7. Mole Mirror: tap the hole opposite the mole
  function moleMirror() {
    clearTimers(); css(); let score = 0, left = 30, at = -1, started = false, live = false, speed = 1500;
    app.innerHTML = '<div class="kn-box" id="kn-o"><h1>Mole Mirror 🐹</h1><div class="kn-ins">The mole pops up in one hole. Tap the OPPOSITE hole, on the other side of the middle! Score 12 in 30 seconds.</div><div class="kn-st" id="kn-os"></div><div class="kn-g" id="kn-og" style="grid-template-columns:repeat(3,1fr);max-width:300px"></div><div class="kn-row"><button class="kn-b kn-big" id="kn-oa" type="button">▶ Start</button></div></div>';
    const draw = () => { q('#kn-og').innerHTML = Array.from({ length: 9 }, (_, i) => `<div class="kn-c" data-h="${i}" style="font-size:clamp(28px,9vw,48px);background:${i === at ? '#d9a066' : '#a5873f55'}">${i === at ? '🐹' : '🕳️'}</div>`).join(''); q('#kn-os').textContent = `Time ${left}  ·  Score ${score}/12`; };
    const pop = () => { if (!hasRoot('kn-o') || !started) return; at = rnd(9); live = true; draw(); speed = Math.max(700, speed - 25); const mine = at; later(() => { if (live && at === mine && started) { live = false; at = -1; score = Math.max(0, score - 0); draw(); later(pop, 250); } }, speed); };
    q('#kn-og').onclick = e => { const c = e.target.closest('[data-h]'); if (!c || !started || !live) return; const h = +c.dataset.h;
      if (h === 8 - at) { score++; live = false; at = -1; beep([600]); draw(); later(pop, 200); } else { score = Math.max(0, score - 1); live = false; at = -1; beep([150]); c.classList.add('kn-sh'); draw(); later(pop, 400); } };
    q('#kn-oa').onclick = () => { clearTimers(); started = true; score = 0; left = 30; speed = 1500; q('#kn-oa').disabled = true; draw(); pop();
      const id = every(() => { if (!hasRoot('kn-o')) return clearInterval(id); left--; if (left <= 0) { clearInterval(id); started = false; live = false; at = -1; draw(); q('#kn-oa').disabled = false; q('#kn-oa').textContent = '🔄 Play again';
        if (score >= 12) { q('#kn-os').textContent = `🎉 ${score} points. You win!`; win('Mirror master!'); } else q('#kn-os').textContent = `Time up: ${score} points. You need 12!`; return; } q('#kn-os').textContent = `Time ${left}  ·  Score ${score}/12`; }, 1000); };
    draw();
  }

  // ===== 8. Daily Mashup: each day two mini challenges are mixed together
  const MICRO = { maths: 'Maths', timing: 'Timing', letters: 'Spelling', memory: 'Memory' };
  function dailyMashup() {
    clearTimers(); css(); const ks = Object.keys(MICRO), pairs = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) pairs.push([ks[i], ks[j]]);
    const day = dayNo(), pr = pairs[day % pairs.length], ORD = [pr[0], pr[1], pr[0], pr[1], pr[0], pr[1]]; let rd = 0, ok = 0;
    app.innerHTML = `<div class="kn-box" id="kn-d"><h1>Daily Mashup 🎲</h1><div class="kn-ins">Today's mix: <b>${MICRO[pr[0]]}</b> + <b>${MICRO[pr[1]]}</b>. Six quick rounds, switching between the two. Get 4 right to win. A new mix tomorrow!</div><div class="kn-st" id="kn-ds"></div><div id="kn-dp"></div><div class="kn-row"><button class="kn-b kn-big" id="kn-dg" type="button">▶ Start</button></div></div>`;
    const st = t => { q('#kn-ds').textContent = t; };
    const done = good => { if (!hasRoot('kn-d')) return; if (good) { ok++; beep([520, 700]); } else beep([170]); rd++; st(`Round ${Math.min(rd + 1, 6)} of 6  ·  Right ${ok}`); q('#kn-dp').innerHTML = `<div class="kn-q">${good ? '✅' : '❌'}</div>`; later(next, 800); };
    const next = () => { if (!hasRoot('kn-d')) return; if (rd >= 6) { q('#kn-dg').disabled = false; q('#kn-dg').textContent = '🔄 Play again'; q('#kn-dp').innerHTML = ''; if (ok >= 4) { st(`🎉 ${ok} of 6! You beat today's mix.`); win("You beat today's mix!"); } else st(`${ok} of 6. You need 4. Try again!`); return; }
      st(`Round ${rd + 1} of 6  ·  ${MICRO[ORD[rd]]}  ·  Right ${ok}`); MICROS[ORD[rd]](q('#kn-dp'), done); };
    q('#kn-dg').onclick = () => { clearTimers(); rd = 0; ok = 0; q('#kn-dg').disabled = true; next(); }; st('Press Start!');
  }
  const opts = (el, vals, right, cb) => { el.insertAdjacentHTML('beforeend', `<div class="kn-row">${vals.map(v => `<button class="kn-b kn-big" data-o="${v}" type="button">${v}</button>`).join('')}</div>`); let used = false; el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { if (used) return; used = true; cb(String(b.dataset.o) === String(right)); }); };
  const MICROS = {
    maths(el, cb) { const a = 3 + rnd(8), b = 3 + rnd(8), ans = a * b, o = new Set([ans]); while (o.size < 3) { const d = ans + (rnd(2) ? 1 : -1) * (1 + rnd(8)); if (d > 0) o.add(d); } el.innerHTML = `<div class="kn-q">${a} × ${b} = ?</div>`; opts(el, shuffle([...o]), ans, cb); },
    letters(el, cb) { const w = pick(WORDS), i = rnd(w[1].length), ans = w[1][i], o = new Set([ans]); while (o.size < 3) o.add(String.fromCharCode(65 + rnd(26))); el.innerHTML = `<div class="kn-q">${w[0]}</div><div class="kn-w">${w[1].split('').map((c, j) => j === i ? '_' : c).join(' ')}</div>`; opts(el, shuffle([...o]), ans, cb); },
    memory(el, cb) { const E = shuffle(['🐱', '🚗', '🍎', '⭐', '🐟', '🎈', '🌙', '🍕']).slice(0, 4), ans = E[rnd(4)]; el.innerHTML = `<div class="kn-q">${E.join(' ')}</div>`; later(() => { if (!el.isConnected) return; el.innerHTML = '<div class="kn-q">Which one was there?</div>'; const o = shuffle([ans, ...['🐻', '🚀', '🍩', '🌈', '🦆'].slice(0, 2)]); opts(el, o, ans, cb); }, 1500); },
    timing(el, cb) { const lo = 25 + rnd(40), w = 22, id = { v: 0 }; let x = 0, dir = 1; el.innerHTML = `<div class="kn-ins">Tap STOP when the red line is in the green!</div><div class="kn-bar"><i style="left:${lo}%;width:${w}%"></i><u id="kn-tu" style="left:0"></u></div><div class="kn-row"><button class="kn-b kn-big" id="kn-ts2" type="button">STOP</button></div>`;
      id.v = every(() => { if (!el.isConnected) return clearInterval(id.v); x += dir * 3; if (x >= 98 || x <= 0) dir = -dir; const u = el.querySelector('#kn-tu'); if (u) u.style.left = x + '%'; }, 30);
      el.querySelector('#kn-ts2').onclick = () => { clearInterval(id.v); cb(x >= lo - 2 && x <= lo + w); }; }
  };

  reg(4, ['🌊', 'Minesweeper Tide', 'Numbers fade away', '#1c7ed6', tide]);
  reg(3, ['🐍', 'Snake Maths', 'Eat the numbers in order', '#2b8a3e', snakeMaths]);
  reg(3, ['🧠', 'Memory Dash', 'Remember, dodge, repeat', '#9c36b5', memoryDash]);
  reg(3, ['🏏', 'Cricket Quiz Over', 'Answer to hit sixes', '#e8590c', cricketQuiz]);
  reg(3, ['🔤', 'Word Ladder Race', 'Dice race plus spelling', '#0c8599', wordRace]);
  reg(4, ['🍂', '2048 Gravity', 'Tiles fall and chain', '#c92a2a', gravity2048]);
  reg(2, ['🐹', 'Mole Mirror', 'Tap the opposite hole', '#a5673f', moleMirror]);
  reg(4, ['🎲', 'Daily Mashup', 'A new mix every day', '#5f3dc4', dailyMashup]);
})();
