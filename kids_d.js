// Kids Fun Zone, age band 4 (13 to 14): algebra, primes, sudoku, lights out, caesar, minesweeper, 2048, make 24.
(function () {
  const BAND = 4;
  if (!document.getElementById('kd-css')) {
    const st = document.createElement('style'); st.id = 'kd-css';
    st.textContent = `
.kd-ins{font-size:clamp(15px,3.6vw,21px);font-weight:700;color:#444;margin:4px auto 8px;max-width:640px}
.kd-eq{font-size:clamp(30px,8vw,54px);font-weight:800;color:#364fc7;margin:10px 0;font-family:Georgia,serif}
.kd-sm{font-size:clamp(14px,3.5vw,20px);font-weight:800;color:#555;margin:4px}
.kd-g{display:grid;gap:3px;margin:8px auto;width:max-content;max-width:100%;touch-action:none;user-select:none}
.kd-c{display:flex;align-items:center;justify-content:center;background:#fff;border:2px solid #adb5bd;border-radius:6px;font-weight:800;cursor:pointer;box-sizing:border-box}
.kd-t{border:0;border-radius:14px;color:#fff;font-weight:800;font-size:clamp(18px,5vw,28px);padding:10px 14px;margin:3px;min-width:clamp(44px,12vw,64px);cursor:pointer;font-family:inherit}
.kd-t:disabled{opacity:.3;cursor:default}
.kd-sd .kd-c{width:clamp(40px,11vw,60px);height:clamp(40px,11vw,60px);font-size:clamp(22px,6vw,32px)}
.kd-sd .kd-c.gv{background:#e9ecef;color:#212529}.kd-sd .kd-c.us{color:#1971c2}.kd-sd .kd-c.bad{color:#e03131;background:#ffe3e3}
.kd-sd .kd-c.sel{outline:4px solid #f59f00;z-index:1}
.kd-lo .kd-c{width:clamp(48px,14vw,72px);height:clamp(48px,14vw,72px);border-radius:12px;background:#343a40;border-color:#212529}
.kd-lo .kd-c.on{background:#ffd43b;border-color:#f08c00;box-shadow:0 0 14px #ffd43b}
.kd-lo .kd-c.cur{outline:4px solid #4dabf7}
.kd-ms .kd-c{width:var(--cs);height:var(--cs);font-size:calc(var(--cs) * .5);background:#74c0fc;border-radius:5px}
.kd-ms .kd-c.op{background:#f1f3f5;cursor:default}.kd-ms .kd-c.cur{outline:4px solid #f59f00}.kd-ms .kd-c.bm{background:#ff8787}
.kd-4 .kd-c{width:clamp(62px,19vw,96px);height:clamp(62px,19vw,96px);font-size:clamp(22px,7vw,38px);border-radius:10px;border:0;background:#cdc1b4;cursor:default}
.kd-strip{font-family:monospace;font-size:clamp(11px,2.9vw,17px);font-weight:800;letter-spacing:1px;word-break:break-all;line-height:1.5}
.kd-in{font-size:clamp(20px,5vw,30px);padding:10px 14px;border-radius:14px;border:3px solid #4dabf7;text-transform:uppercase;width:min(90vw,420px);text-align:center;box-sizing:border-box}
.kd-ex{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;min-height:56px;font-size:clamp(24px,6vw,38px);font-weight:800;background:#fff;border-radius:14px;padding:8px;margin:8px auto;max-width:560px;align-items:center}
`;
    document.head.appendChild(st);
  }
  const K = {}, g = id => document.getElementById(id);
  // one window keydown handler per game; it removes itself when the game's root is gone
  function bindKey(name, root, fn) {
    if (K[name]) removeEventListener('keydown', K[name]);
    const h = e => {
      if (!g(root)) { removeEventListener('keydown', h); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      fn(e);
    };
    K[name] = h; addEventListener('keydown', h);
  }
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const ARR = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a), lcm = (a, b) => a / gcd(a, b) * b;
  const isPrime = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const nFactors = n => { let c = 0; for (let d = 1; d <= n; d++) if (n % d === 0) c++; return c; };
  // answer plus 3 distinct wrong numbers (> 0, from extras first, then close numbers)
  function distOpts(ans, extras) {
    const s = [ans];
    extras.concat([1, -1, 2, -2, 3, -3, 4, 5].map(d => ans + d)).forEach(v => { if (s.length < 4 && v > 0 && !s.includes(v)) s.push(v); });
    return shuffle(s);
  }
  // ---------------------------------------------------------------- 1. algebra
  const sg = b => (b < 0 ? '− ' : '+ ') + Math.abs(b);
  function genAlg(level) {
    const r = (a, b) => a + rnd(b - a + 1), x0 = r(2, level < 1 ? 12 : 15);
    const B = [
      [() => { const a = r(2, 20); return [`x + ${a} = ${x0 + a}`, x0]; }, () => { const a = r(2, 20); return [`x − ${a} = ${x0 - a}`, x0]; }],
      [() => { const a = r(2, 9); return [`${a}x = ${a * x0}`, x0]; }, () => { const a = r(2, 6), k = r(2, 9), b = r(1, 9); return [`x/${a} + ${b} = ${k + b}`, a * k]; },
        () => { const a = r(2, 6), b = r(2, 12); return [`${a}x + ${b} = ${a * x0 + b}`, x0]; }],
      [() => { const a = r(2, 8), b = r(1, 12); return [`${a}x − ${b} = ${a * x0 - b}`, x0]; }, () => { const a = r(2, 7), b = r(1, 6); return [`${a}(x + ${b}) = ${a * (x0 + b)}`, x0]; },
        () => { const a = r(2, 6), k = r(2, 9), b = r(2, 9); return [`x/${a} − ${b} = ${k - b}`, a * k]; }],
      [() => { const c = r(2, 5), a = c + r(1, 5), b = r(1, 9), d = (a - c) * x0 + b; return [`${a}x + ${b} = ${c}x ${sg(d)}`, x0]; },
        () => { const a = r(2, 6), b = r(2, 6), c = r(2, 9); return [`${a}(x + ${b}) − ${c} = ${a * (x0 + b) - c}`, x0]; },
        () => { const b = r(2, 6), c = r(3, 9), a = r(1, 9); return [`(x + ${a})/${b} = ${c}`, b * c - a]; },
        () => { const c = r(2, 4), a = c + r(1, 3), b = r(1, 5), d = (a - c) * x0 + a * b; return [`${a}(x + ${b}) = ${c}x ${sg(d)}`, x0]; }]
    ][level];
    return pick(B)();
  }
  function algebra() {
    clearTimers(); let solved = [0, 3, 6][window.KLevel ? KLevel.get('Algebra') : 0];
    const next = () => {
      const level = Math.min(3, Math.floor(solved / 3)), [eq, x] = genAlg(level);
      const o = [x]; shuffle([x + 1, x - 1, x + 2, x - 2, x + 3, x - 3, -x]).forEach(v => { if (o.length < 4 && !o.includes(v)) o.push(v); });
      app.innerHTML = `<div id="kd-alg"><h1>Algebra 🧮</h1>${window.KLevel ? KLevel.html('Algebra', ['Easy: start simple', 'Medium: start harder', 'Hard: start tough']) : ''}<div class="kd-ins">Solve for x. Level ${level + 1} of 4. Press 1 to 4 to answer.</div><div class="card"><div class="kd-eq">${eq}</div><div class="q">x = ?</div></div><div class="choices" id="ch"></div></div>`;
      choices(x, shuffle(o), '', () => { solved++; next(); }); if (window.KLevel) KLevel.wire(app, 'Algebra', algebra);
    };
    next();
  }
  // ---------------------------------------------------------------- 2. primes and factors
  const PR = [2, 3, 5, 7];
  function genNum() {
    const t = rnd(5);
    if (t === 0) {
      const ps = []; for (let n = 11; n < 100; n++) if (isPrime(n)) ps.push(n);
      const cs = []; for (let n = 21; n < 100; n++) if (!isPrime(n) && n % 2 && n % 5) cs.push(n);
      const p = pick(ps); return ['Which of these is prime?', p, shuffle([p, ...shuffle(cs).slice(0, 3)])];
    }
    if (t === 1) { const n = pick([12, 16, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 50, 54, 60, 72, 84, 90, 96, 100]), a = nFactors(n); return [`How many factors does ${n} have?`, a, distOpts(a, [a * 2, a + 1, a - 1])]; }
    if (t === 2) { const q = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 7], [5, 7], [2, 7]]), g0 = 2 + rnd(11), a = g0 * q[0], b = g0 * q[1], h = gcd(a, b); return [`What is the HCF (GCD) of ${a} and ${b}?`, h, distOpts(h, [h * 2, Math.max(1, h - 1), Math.round(h / 2) || 1, Math.min(a, b)].filter(v => v !== h))]; }
    if (t === 3) { let a, b; do { a = 3 + rnd(13); b = 3 + rnd(13); } while (a === b || gcd(a, b) === 1 || a % b === 0 || b % a === 0); const l = lcm(a, b); return [`What is the LCM of ${a} and ${b}?`, l, distOpts(l, [a * b, l * 2, l + gcd(a, b), l - gcd(a, b)].filter(v => v !== l))]; }
    let f; do { f = []; for (let i = 2 + rnd(3); i--;) f.push(pick(PR)); } while (f.reduce((p, v) => p * v, 1) > 400);
    f.sort((a, b) => a - b); const n = f.reduce((p, v) => p * v, 1), S = a => a.slice().sort((x, y) => x - y).join(' × '), ans = S(f), set = new Set([ans]);
    for (let tries = 0; set.size < 4 && tries < 200; tries++) {
      let d = f.slice(), m = rnd(3);
      if (m === 0) d[rnd(d.length)] = pick(PR); else if (m === 1 && d.length > 1) { const i = rnd(d.length); const x = d.splice(i, 1)[0]; const j = rnd(d.length); d[j] *= x; } else if (m === 2) d.push(pick(PR));
      const s = S(d); if (s !== ans && !(d.every(isPrime) && d.reduce((p, v) => p * v, 1) === n)) set.add(s);
    }
    for (let k = 2; set.size < 4; k++) set.add(S(f.concat([k * 11])));
    return [`Which is the prime factorisation of ${n}?`, ans, shuffle([...set])];
  }
  function primes() {
    clearTimers();
    const next = () => {
      const [q, a, o] = genNum();
      app.innerHTML = `<div id="kd-pr"><h1>Primes &amp; factors 🔐</h1><div class="kd-ins">Pick the right answer (keys 1 to 4).</div><div class="card"><div class="q">${q}</div></div><div class="choices" id="ch"></div></div>`;
      choices(a, o, '', next);
    };
    next();
  }
  // ---------------------------------------------------------------- 3. sudoku 6x6 (boxes 2 high x 3 wide)
  function cands(b, i) {
    const r = Math.floor(i / 6), c = i % 6, u = new Set();
    for (let k = 0; k < 6; k++) { u.add(b[r * 6 + k]); u.add(b[k * 6 + c]); }
    const r0 = r - r % 2, c0 = c - c % 3; for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) u.add(b[(r0 + y) * 6 + c0 + x]);
    return [1, 2, 3, 4, 5, 6].filter(v => !u.has(v));
  }
  function countSol(b, lim) {
    let best = -1, bc = null;
    for (let i = 0; i < 36; i++) if (!b[i]) { const c = cands(b, i); if (!bc || c.length < bc.length) { best = i; bc = c; if (c.length < 2) break; } }
    if (best < 0) return 1;
    let n = 0; for (const v of bc) { b[best] = v; n += countSol(b, lim - n); b[best] = 0; if (n >= lim) break; }
    return n;
  }
  function genSudoku() {
    const rows = shuffle([0, 1, 2]).flatMap(band => shuffle([0, 1]).map(k => band * 2 + k)), cols = shuffle([0, 1]).flatMap(s => shuffle([0, 1, 2]).map(k => s * 3 + k)), dg = shuffle([1, 2, 3, 4, 5, 6]);
    const sol = []; rows.forEach(r => cols.forEach(c => sol.push(dg[(3 * (r % 2) + Math.floor(r / 2) + c) % 6])));
    const p = sol.slice(); let givens = 36;
    for (const i of shuffle([...Array(36).keys()])) { if (givens <= 15) break; const v = p[i]; p[i] = 0; if (countSol(p.slice(), 2) === 1) givens--; else p[i] = v; }
    return { sol, p };
  }
  function sudoku() {
    clearTimers(); const { sol, p } = genSudoku(), cur = p.slice(); let sel = p.findIndex(v => !v), done = false;
    app.innerHTML = `<div id="kd-sdr"><h1>Sudoku 🔲</h1><div class="kd-ins">Fill every row, column and 2×3 box with 1 to 6. Arrow keys move, press 1-6 to write, 0 or Backspace to erase. Red = wrong.</div><div class="kd-g kd-sd" id="kd-sdg" style="grid-template-columns:repeat(6,auto)"></div><div id="kd-sdp"></div></div>`;
    const draw = () => {
      g('kd-sdg').innerHTML = ''; cur.forEach((v, i) => {
        const d = document.createElement('div'); d.className = 'kd-c ' + (p[i] ? 'gv' : v ? (v !== sol[i] ? 'bad' : 'us') : '') + (i === sel ? ' sel' : '');
        d.textContent = v || ''; const r = Math.floor(i / 6), c = i % 6;
        if (c % 3 === 2 && c < 5) d.style.marginRight = '5px';
        if (r % 2 === 1 && r < 5) d.style.marginBottom = '5px';
        d.onclick = () => { sel = i; draw(); }; g('kd-sdg').appendChild(d);
      });
      if (!done && cur.every((v, i) => v === sol[i])) { done = true; win('Sudoku solved!'); later(sudoku, 2800); }
    };
    const put = v => { if (done || sel < 0 || p[sel]) return; cur[sel] = v; beep([300 + v * 60]); draw(); };
    for (let v = 1; v <= 6; v++) { const b = document.createElement('button'); b.className = 'kd-t'; b.style.background = COLORS[v]; b.textContent = v; b.onclick = () => put(v); g('kd-sdp').appendChild(b); }
    const eb = document.createElement('button'); eb.className = 'kd-t'; eb.style.background = '#868e96'; eb.textContent = '⌫'; eb.onclick = () => put(0); g('kd-sdp').appendChild(eb);
    if (window.KAuto) KAuto.make({ host: '#kd-sdr', step: () => { if (done) return 'stop'; const i = cur.findIndex((v, k) => v !== sol[k]); if (i < 0) return false; sel = i; put(sol[i]); return true; } });
    draw();
    bindKey('sd', 'kd-sdr', e => {
      if (/^[1-6]$/.test(e.key)) put(+e.key); else if (e.key === '0' || e.key === 'Backspace' || e.key === 'Delete') put(0);
      else if (paused && e.key !== 'p' && e.key !== 'P') return;
      if (ARR[e.key]) { e.preventDefault(); const [dr, dc] = ARR[e.key], r = Math.max(0, Math.min(5, Math.floor(sel / 6) + dr)), c = Math.max(0, Math.min(5, sel % 6 + dc)); sel = r * 6 + c; draw(); }
    });
  }
  // ---------------------------------------------------------------- 4. lights out 5x5
  const loNb = i => { const r = Math.floor(i / 5), c = i % 5, o = [i]; if (r > 0) o.push(i - 5); if (r < 4) o.push(i + 5); if (c > 0) o.push(i - 1); if (c < 4) o.push(i + 1); return o; };
  function genLights(p) { let a; p = p || .4; do { a = Array(25).fill(0); for (let i = 0; i < 25; i++) if (Math.random() < p) loNb(i).forEach(j => a[j] ^= 1); } while (!a.some(v => v)); return a; }
  function lights() {
    clearTimers(); const a = genLights([.12, .4, .65][window.KLevel ? KLevel.get('Lights out') : 1]); let cur = 12, moves = 0, done = false;
    app.innerHTML = `<div id="kd-lor"><h1>Lights out 💡</h1>${window.KLevel ? KLevel.html('Lights out', ['Easy: few lights', 'Medium', 'Hard: many lights']) : ''}<div class="kd-ins">Press a light: it and its 4 neighbours flip. Turn them ALL off. Arrow keys move, Space or Enter presses.</div><div class="kd-sm" id="kd-lom"></div><div class="kd-g kd-lo" id="kd-log" style="grid-template-columns:repeat(5,auto)"></div><button class="go" id="kd-lon">🔄 New game</button></div>`;
    const draw = () => {
      g('kd-lom').textContent = 'Moves: ' + moves; g('kd-log').innerHTML = '';
      a.forEach((v, i) => { const d = document.createElement('div'); d.className = 'kd-c' + (v ? ' on' : '') + (i === cur ? ' cur' : ''); d.textContent = v ? '💡' : ''; d.onclick = () => { cur = i; press(); }; g('kd-log').appendChild(d); });
    };
    const press = () => {
      if (done) return; loNb(cur).forEach(j => a[j] ^= 1); moves++; beep([260 + (moves % 6) * 50]); draw();
      if (!a.some(v => v)) { done = true; win('All lights off in ' + moves + ' moves!'); later(lights, 2800); }
    };
    g('kd-lon').onclick = lights; if (window.KLevel) KLevel.wire(app, 'Lights out', lights); draw();
    let plan = [];
    const loPlan = () => { const M = a.map((v, i) => { const r = Array(26).fill(0); loNb(i).forEach(j => r[j] = 1); r[25] = v; return r; }), pv = []; let row = 0;
      for (let c = 0; c < 25 && row < 25; c++) { const p = M.findIndex((r, i) => i >= row && r[c]); if (p < 0) continue; [M[row], M[p]] = [M[p], M[row]]; for (let i = 0; i < 25; i++) if (i !== row && M[i][c]) for (let k = 0; k < 26; k++) M[i][k] ^= M[row][k]; pv.push(c); row++; }
      for (let i = row; i < 25; i++) if (M[i][25]) return []; return pv.filter((c, i) => M[i][25]); };
    if (window.KAuto) KAuto.make({ host: '#kd-lor', step: () => { if (done) return 'stop'; if (!a.some(v => v)) return false; if (!plan.length) plan = loPlan(); if (!plan.length) return 'stop'; cur = plan.shift(); press(); return true; } });
    bindKey('lo', 'kd-lor', e => {
      if (ARR[e.key]) { e.preventDefault(); const [dr, dc] = ARR[e.key], r = Math.max(0, Math.min(4, Math.floor(cur / 5) + dr)), c = Math.max(0, Math.min(4, cur % 5 + dc)); cur = r * 5 + c; draw(); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(); }
    });
  }
  // ---------------------------------------------------------------- 5. caesar cipher
  const PH = ['HELLO', 'SECRET CODE', 'PUZZLE', 'KANGAROO', 'MATH IS FUN', 'GOOD JOB', 'BRAIN POWER', 'HIDDEN TREASURE', 'SPACE ROCKET', 'JUNGLE', 'PYTHON', 'DRAGON', 'CHOCOLATE', 'THINK TWICE', 'ALGEBRA', 'GALAXY', 'ROBOT', 'MYSTERY', 'DETECTIVE', 'LIGHTNING', 'SUPER STAR', 'WELL DONE', 'KEEP GOING', 'CLEVER FOX', 'PIRATE SHIP', 'VOLCANO', 'RAINBOW', 'COMPUTER', 'ADVENTURE', 'FRIENDSHIP', 'MOUNTAIN', 'ELEPHANT'];
  const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', caesar = (t, s) => t.replace(/[A-Z]/g, ch => AL[(AL.indexOf(ch) + s) % 26]);
  function cipher() {
    clearTimers(); const ph = pick(PH), sh = 1 + rnd(25), coded = caesar(ph, sh); let done = false;
    const top = AL.split('').map((_, i) => AL[(i + sh) % 26]).join(' '), bot = AL.split('').join(' ');
    app.innerHTML = `<div id="kd-cr"><h1>Secret code 🔡</h1><div class="kd-ins">Every letter was moved ${sh} step${sh > 1 ? 's' : ''} forward in the alphabet. Move each back to read the message. Type it and press Enter.</div>
    <div class="card"><div class="kd-sm">shift = ${sh}</div><div class="huge" style="font-size:clamp(28px,8vw,56px);letter-spacing:3px;font-family:monospace">${coded}</div></div>
    <div class="card"><div class="kd-sm">Cipher wheel: find the coded letter in the top row, the real letter is below it.</div><div class="kd-strip"><span style="color:#e03131">${top}</span><br>${bot}</div></div>
    <input class="kd-in" id="kd-ci" placeholder="type the message" autocomplete="off" autocapitalize="off" spellcheck="false"><div><button class="go" id="kd-ck">✔ Check</button> <button class="pill" id="kd-cc">Show 4 choices</button></div><div class="kd-sm" id="kd-cm"></div><div class="choices" id="ch"></div></div>`;
    const ok = () => { if (done) return; done = true; win('You cracked the code!'); later(cipher, 2800); };
    const norm = s => s.toUpperCase().replace(/[^A-Z]/g, '');
    const check = () => { if (done) return; if (norm(g('kd-ci').value) === norm(ph)) ok(); else { g('kd-cm').textContent = 'Not yet, check the wheel again!'; shakeEl(g('kd-ci')); beep([200, 160]); } };
    g('kd-ck').onclick = check;
    g('kd-ci').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') check(); }); // keeps spaces typeable
    g('kd-cc').onclick = () => {
      const o = shuffle([ph, ...shuffle(PH.filter(x => x !== ph)).slice(0, 3)]);
      choices(ph, o, '', () => { }); g('kd-cc').remove();
      g('ch').querySelectorAll('.tile').forEach(b => { b.style.fontSize = 'clamp(14px,3.6vw,22px)'; b.addEventListener('click', () => { if (b.textContent === ph && !done) { done = true; later(cipher, 2800); } }); });
    };
    g('kd-ci').focus();
  }
  // ---------------------------------------------------------------- 6. minesweeper
  let msLevel = 0, msNG = (() => { try { return localStorage.getItem('kd.ng') !== '0'; } catch (e) { return true; } })();
  const MSL = [{ n: 'Easy', N: 9, M: 10, cs: 'min(48px,calc((100vw - 52px) / 9 - 4px))' }, { n: 'Medium', N: 12, M: 28, cs: 'min(40px,calc((100vw - 52px) / 12 - 4px))' }, { n: 'Hard', N: 16, M: 55, cs: 'min(34px,calc((100vw - 52px) / 16 - 4px))' }];
  // No-guess boards: the board is made only if a solver (single-number and pair rules, no guessing) can clear it from the first click.
  function msNb(N) { return i => { const r = Math.floor(i / N), c = i % N, o = []; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const rr = r + y, cc = c + x; if ((y || x) && rr >= 0 && rr < N && cc >= 0 && cc < N) o.push(rr * N + cc); } return o; }; }
  function msSolvable(mine, N, M, start) {
    const NN = N * N, nb = msNb(N), NBS = []; for (let i = 0; i < NN; i++) NBS.push(nb(i));
    const cnt = mine.map((_, i) => NBS[i].filter(j => mine[j]).length);
    const st = new Uint8Array(NN); // 0 unknown, 1 open, 2 known mine
    let opened = 0; const q = [];
    const openCell = i => { if (st[i] !== 0) return; st[i] = 1; opened++; if (cnt[i] === 0) NBS[i].forEach(j => { if (st[j] === 0) q.push(j); }); while (q.length) openCell(q.pop()); };
    openCell(start);
    for (let guard = 0; guard < 400; guard++) {
      if (opened === NN - M) return true;
      let prog = false; const cons = [];
      for (let i = 0; i < NN; i++) if (st[i] === 1 && cnt[i] > 0) {
        let r = cnt[i]; const U = []; NBS[i].forEach(j => { if (st[j] === 2) r--; else if (st[j] === 0) U.push(j); });
        if (!U.length) continue;
        if (r === 0) { U.forEach(j => openCell(j)); prog = true; continue; }
        if (r === U.length) { U.forEach(j => { st[j] = 2; }); prog = true; continue; }
        cons.push([U, r]);
      }
      if (prog) continue;
      outer: for (let a = 0; a < cons.length; a++) for (let b = 0; b < cons.length; b++) {
        if (a === b) continue; const [UA, ra] = cons[a], [UB, rb] = cons[b];
        if (UA.length >= UB.length || !UA.every(x => UB.includes(x))) continue;
        const D = UB.filter(x => !UA.includes(x)), rd = rb - ra;
        if (rd === 0) { D.forEach(j => openCell(j)); prog = true; break outer; }
        if (rd === D.length) { D.forEach(j => { st[j] = 2; }); prog = true; break outer; }
      }
      if (!prog) return false;
    }
    return opened === NN - M;
  }
  function msGen(N, M, cur, maxMs) {
    const NN = N * N, nb = msNb(N), ban = new Set([cur, ...nb(cur)]), cand = [...Array(NN).keys()].filter(i => !ban.has(i));
    const t0 = Date.now(); let tries = 0, mine;
    do { tries++; mine = Array(NN).fill(0); for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; } cand.slice(0, M).forEach(i => mine[i] = 1); if (msSolvable(mine, N, M, cur)) return { mine, tries, ok: true }; } while (Date.now() - t0 < maxMs);
    return { mine, tries, ok: false };
  }
  function mines() {
    const N = MSL[msLevel].N, M = MSL[msLevel].M, NN = N * N, nb = i => { const r = Math.floor(i / N), c = i % N, o = []; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const rr = r + y, cc = c + x; if ((y || x) && rr >= 0 && rr < N && cc >= 0 && cc < N) o.push(rr * N + cc); } return o; };
    clearTimers(); let mine = null, cnt = [], open = Array(NN).fill(0), flag = Array(NN).fill(0), over = false, fm = false, cur = Math.floor(NN / 2), t0 = 0, tEnd = 0, tInt = 0, paused = 0, pAt = 0;
    app.innerHTML = `<div id="kd-msr"><h1>Minesweeper 💣</h1><div class="kd-ins">Open every safe square. A number = mines touching it. Right-click, F key or 🚩 mode puts a flag. Arrows move, Space opens.</div><div class="kd-row" id="kd-msl">${MSL.map((l, i) => `<button class="pill" data-l="${i}" type="button" style="${i === msLevel ? 'background:#ffd43b' : ''}">${l.n}</button>`).join(' ')}</div><div class="kd-row"><button class="pill" id="kd-ng" type="button" aria-pressed="${msNG}" title="Every board can be cleared by logic, with no guessing">🧠 No-guess boards: ${msNG ? 'ON' : 'off'}</button></div><div class="kd-sm" id="kd-ngn" style="font-weight:700">${msNG ? '✅ Every board can be solved by logic. No guessing needed, so please do not guess: look for the numbers that tell you for sure.' : 'No-guess boards are off, so some boards may need a guess.'}</div><div class="kd-sm" id="kd-msi"></div><div class="kd-sm" id="kd-mst" style="font-weight:800">⏱ 0:00</div><div class="kd-g kd-ms" id="kd-msg" style="--cs:${MSL[msLevel].cs};grid-template-columns:repeat(${N},auto)"></div><button class="pill" id="kd-msf">🚩 Flag mode: off</button> <button class="pill" id="kd-msp" type="button" disabled>⏸ Pause</button> <button class="pill" id="kd-msn">🔄 New game</button></div>`;
    const NC = ['', '#1c7ed6', '#2f9e44', '#e03131', '#5f3dc4', '#c2255c', '#0c8599', '#212529', '#868e96'];
    const draw = () => {
      g('kd-msi').textContent = '💣 ' + (M - flag.reduce((a, b) => a + b, 0)) + (over && mine && !open.every((v, i) => v || mine[i]) ? '   Boom! Press New game' : '');
      g('kd-msg').innerHTML = ''; for (let i = 0; i < NN; i++) {
        const d = document.createElement('div'), isM = mine && mine[i]; d.className = 'kd-c' + (open[i] ? ' op' : '') + (i === cur ? ' cur' : '') + (over && isM && !flag[i] ? ' bm' : '');
        if (open[i] && cnt[i]) { d.textContent = cnt[i]; d.style.color = NC[cnt[i]]; } else if (over && isM && !flag[i]) d.textContent = '💣'; else if (over && flag[i] && !isM) d.textContent = '❌'; else if (flag[i]) d.textContent = '🚩';
        d.onclick = () => { cur = i; act(); }; d.oncontextmenu = e => { e.preventDefault(); cur = i; toggle(); }; g('kd-msg').appendChild(d);
      }
    };
    const tt = () => { const e = g('kd-mst'); if (!e) { clearInterval(tInt); return; } const ms = (tEnd || Date.now()) - t0, s = Math.floor(ms / 1000); e.textContent = '⏱ ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + (tEnd ? '.' + Math.floor((ms % 1000) / 100) : ''); };
    const toggle = () => { if (paused || over || open[cur]) return; flag[cur] ^= 1; beep([440]); draw(); };
    const act = () => {
      if (over || paused) return; if (fm) return toggle(); if (open[cur] || flag[cur]) return;
      if (!mine) { const ban = new Set([cur, ...nb(cur)]); { const gm = msNG ? msGen(N, M, cur, 700) : null; if (gm && gm.ok) mine = gm.mine; else { mine = Array(NN).fill(0); shuffle([...Array(NN).keys()].filter(i => !ban.has(i))).slice(0, M).forEach(i => mine[i] = 1); } } cnt = mine.map((_, i) => nb(i).filter(j => mine[j]).length); t0 = Date.now(); tInt = setInterval(tt, 250); g('kd-msp').disabled = false; }
      if (mine[cur]) { over = true; tEnd = Date.now(); clearInterval(tInt); tt(); g('kd-msp').disabled = true; beep([150, 100, 80]); return draw(); }
      const q = [cur]; open[cur] = 1; while (q.length) { const i = q.pop(); if (cnt[i] === 0) nb(i).forEach(j => { if (!open[j] && !flag[j]) { open[j] = 1; q.push(j); } }); }
      beep([380]); draw();
      if (open.reduce((a, b) => a + b, 0) === NN - M) { over = true; tEnd = Date.now(); clearInterval(tInt); tt(); g('kd-msp').disabled = true; g('kd-msi').textContent = '🎉 Cleared in ' + g('kd-mst').textContent.replace('⏱ ', '') + '!'; if (window.KBoard) KBoard.time('Minesweeper ' + MSL[msLevel].n, tEnd - t0); win('You cleared the minefield!'); later(mines, 2800); }
    };
    const setFm = v => { fm = v; g('kd-msf').textContent = '🚩 Flag mode: ' + (fm ? 'ON' : 'off'); g('kd-msf').style.background = fm ? '#ffd43b' : ''; };
    const pz = () => { if (over || !mine) return; const b = g('kd-msp'), gr = g('kd-msg');
      if (!paused) { paused = 1; pAt = Date.now(); clearInterval(tInt); gr.style.cssText += ';filter:blur(9px) grayscale(.6);opacity:.45;pointer-events:none;user-select:none'; { const ov = document.createElement('div'); ov.id = 'kd-pov'; ov.textContent = '⏸ Paused'; const r = gr.getBoundingClientRect(), p = gr.offsetParent || document.body, pr = p.getBoundingClientRect(); ov.style.cssText = 'position:absolute;z-index:5;display:flex;align-items:center;justify-content:center;font:800 28px sans-serif;color:#1f2a6b;text-shadow:0 1px 6px #fff;pointer-events:none;left:' + (r.left - pr.left) + 'px;top:' + (r.top - pr.top) + 'px;width:' + r.width + 'px;height:' + r.height + 'px'; p.appendChild(ov); } g('kd-msi').textContent = '⏸ Paused. The board is faded so moves are hidden. Press Resume to continue.'; b.textContent = '▶ Resume'; }
      else { paused = 0; t0 += Date.now() - pAt; tInt = setInterval(tt, 250); gr.style.filter = ''; gr.style.opacity = ''; gr.style.pointerEvents = ''; gr.style.userSelect = ''; { const ov = document.getElementById('kd-pov'); if (ov) ov.remove(); } b.textContent = '⏸ Pause'; draw(); } };
    g('kd-msp').onclick = pz;
    g('kd-ng').onclick = () => { msNG = !msNG; try { localStorage.setItem('kd.ng', msNG ? '1' : '0'); } catch (e) {} clearInterval(tInt); mines(); }; g('kd-msf').onclick = () => setFm(!fm); g('kd-msn').onclick = () => { clearInterval(tInt); mines(); }; g('kd-msl').querySelectorAll('[data-l]').forEach(b => { b.onclick = () => { msLevel = +b.dataset.l; clearInterval(tInt); mines(); }; }); draw();
    bindKey('ms', 'kd-msr', e => {
      if (ARR[e.key]) { e.preventDefault(); const [dr, dc] = ARR[e.key]; cur = Math.max(0, Math.min(N - 1, Math.floor(cur / N) + dr)) * N + Math.max(0, Math.min(N - 1, cur % N + dc)); draw(); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); act(); }
      else if (e.key === 'f' || e.key === 'F') setFm(!fm);
      else if (e.key === 'p' || e.key === 'P') pz();
    });
  }
  // ---------------------------------------------------------------- 7. 2048
  function slideLine(v) {
    const t = v.filter(Boolean), o = []; let s = 0;
    for (let i = 0; i < t.length; i++) { if (t[i] === t[i + 1]) { o.push(t[i] * 2); s += t[i] * 2; i++; } else o.push(t[i]); }
    while (o.length < 4) o.push(0); return [o, s];
  }
  function lines(d) {
    const L = []; for (let a = 0; a < 4; a++) { const l = [0, 1, 2, 3].map(b => d === 'L' || d === 'R' ? a * 4 + b : b * 4 + a); L.push(d === 'R' || d === 'D' ? l.reverse() : l); } return L;
  }
  function game2048() {
    clearTimers(); const b = Array(16).fill(0); let score = 0, best = +localStorage.getItem('kids.best2048') || 0, over = false, rewarded = false;
    app.innerHTML = `<div id="kd-4r"><h1>2048 🔢</h1><div class="kd-ins">Slide with the arrow keys (or swipe, or the buttons). Equal tiles merge. Reach 512!</div><div class="kd-sm" id="kd-4s"></div><div class="kd-g kd-4" id="kd-4g" style="grid-template-columns:repeat(4,auto)"></div>
    <div><button class="kd-t" style="background:#4dabf7" data-d="L">◀</button><button class="kd-t" style="background:#4dabf7" data-d="U">▲</button><button class="kd-t" style="background:#4dabf7" data-d="D">▼</button><button class="kd-t" style="background:#4dabf7" data-d="R">▶</button></div>
    <div id="kd-4o"></div><button class="pill" id="kd-4n">🔄 New game</button></div>`;
    const BG = { 2: '#eee4da', 4: '#ede0c8', 8: '#f2b179', 16: '#f59563', 32: '#f67c5f', 64: '#f65e3b', 128: '#edcf72', 256: '#edcc61', 512: '#edc850', 1024: '#edc53f', 2048: '#edc22e' };
    const add = () => { const e = b.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (e.length) b[pick(e)] = Math.random() < .9 ? 2 : 4; };
    const canMove = () => b.some((v, i) => !v || (i % 4 < 3 && v === b[i + 1]) || (i < 12 && v === b[i + 4]));
    const draw = () => {
      g('kd-4s').textContent = 'Score: ' + score + '   Best: ' + best; g('kd-4g').innerHTML = '';
      b.forEach(v => { const d = document.createElement('div'); d.className = 'kd-c'; if (v) { d.textContent = v; d.style.background = BG[v] || '#3c3a32'; d.style.color = v <= 4 ? '#776e65' : '#fff'; if (v > 512) d.style.fontSize = 'clamp(16px,5vw,28px)'; } g('kd-4g').appendChild(d); });
      g('kd-4o').innerHTML = over ? '<div class="kd-sm" style="color:#e03131;font-size:28px">Game over! 😮</div>' : '';
    };
    const move = d => {
      if (over) return; let ch = false;
      lines(d).forEach(idx => { const [o, s] = slideLine(idx.map(i => b[i])); score += s; idx.forEach((i, k) => { if (b[i] !== o[k]) ch = true; b[i] = o[k]; }); });
      if (!ch) return; add(); beep([200 + Math.log2(Math.max(...b)) * 40]);
      if (score > best) { best = score; localStorage.setItem('kids.best2048', best); }
      if (!rewarded && Math.max(...b) >= 512) { rewarded = true; win('You made 512!'); }
      if (!canMove()) over = true; draw();
    };
    add(); add(); draw();
    app.querySelectorAll('[data-d]').forEach(x => x.onclick = () => move(x.dataset.d)); g('kd-4n').onclick = game2048;
    const gb = g('kd-4g'); let t0 = null;
    gb.addEventListener('touchstart', e => { t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
    gb.addEventListener('touchend', e => { if (!t0) return; const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]; t0 = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 25) return; move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); }, { passive: true });
    bindKey('g4', 'kd-4r', e => {
      const m = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D', a: 'L', d: 'R', w: 'U', s: 'D' }[e.key];
      if (m) { e.preventDefault(); move(m); } else if (e.key === 'Enter' && over) { e.preventDefault(); game2048(); }
    });
  }
  // ---------------------------------------------------------------- 8. make 24
  const fr = (n, d) => { if (d < 0) { n = -n; d = -d; } const k = gcd(n, d) || 1; return [n / k, d / k]; };
  function solve24(items) {
    if (items.length === 1) return items[0].n === 24 * items[0].d ? items[0].s : null;
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const rest = items.filter((_, k) => k !== i && k !== j), a = items[i], b = items[j], c = [];
      const mk = (n, d, s) => { const [x, y] = fr(n, d); c.push({ n: x, d: y, s }); };
      mk(a.n * b.d + b.n * a.d, a.d * b.d, `(${a.s} + ${b.s})`); mk(a.n * b.n, a.d * b.d, `(${a.s} × ${b.s})`);
      mk(a.n * b.d - b.n * a.d, a.d * b.d, `(${a.s} − ${b.s})`); mk(b.n * a.d - a.n * b.d, a.d * b.d, `(${b.s} − ${a.s})`);
      if (b.n) mk(a.n * b.d, a.d * b.n, `(${a.s} ÷ ${b.s})`);
      if (a.n) mk(b.n * a.d, b.d * a.n, `(${b.s} ÷ ${a.s})`);
      for (const x of c) { const r = solve24(rest.concat([x])); if (r) return r; }
    }
    return null;
  }
  const solution24 = nums => { const s = solve24(nums.map(v => ({ n: v, d: 1, s: String(v) }))); return s && s.replace(/^\((.*)\)$/, '$1'); };
  // tiny parser over tokens ['3','+','(', ...]; returns [n,d] or null
  function evalTokens(t) {
    let p = 0;
    const ex = () => { let v = tm(); while (v && (t[p] === '+' || t[p] === '−')) { const o = t[p++], w = tm(); if (!w) return null; v = o === '+' ? fr(v[0] * w[1] + w[0] * v[1], v[1] * w[1]) : fr(v[0] * w[1] - w[0] * v[1], v[1] * w[1]); } return v; };
    const tm = () => { let v = fc(); while (v && (t[p] === '×' || t[p] === '÷')) { const o = t[p++], w = fc(); if (!w) return null; if (o === '×') v = fr(v[0] * w[0], v[1] * w[1]); else { if (!w[0]) return null; v = fr(v[0] * w[1], v[1] * w[0]); } } return v; };
    const fc = () => { const x = t[p]; if (x === '(') { p++; const v = ex(); if (!v || t[p] !== ')') return null; p++; return v; } if (/^\d+$/.test(x || '')) { p++; return [+x, 1]; } return null; };
    const v = ex(); return v && p === t.length ? v : null;
  }
  function check24(tokens, nums) {
    const used = tokens.filter(x => /^\d+$/.test(x)).map(Number).sort((a, b) => a - b);
    if (used.join() !== nums.slice().sort((a, b) => a - b).join()) return 'Use each of the four numbers exactly once.';
    const v = evalTokens(tokens); if (!v) return 'That expression is not valid.';
    return v[0] === 24 && v[1] === 1 ? true : 'That makes ' + (v[1] === 1 ? v[0] : v[0] + '/' + v[1]) + ', not 24.';
  }
  const pools24 = [[], [], []];
  function set24(lv) {
    lv = lv === undefined ? 1 : lv; const pool24 = pools24[lv], hi = [5, 9, 13][lv];
    if (!pool24.length) { while (pool24.length < [30, 30, 4][lv]) { const n = [0, 0, 0, 0].map(() => 1 + rnd(hi)); if (solution24(n)) pool24.push(n); } }
    return pool24.splice(rnd(pool24.length), 1)[0];
  }
  function make24() {
    clearTimers(); const nums = set24(window.KLevel ? KLevel.get('Make 24') : 1); let tok = [], done = false;
    app.innerHTML = `<div id="kd-24r"><h1>Make 24 🎯</h1>${window.KLevel ? KLevel.html('Make 24', ['Easy: numbers 1-5', 'Medium: 1-9', 'Hard: 1-13']) : ''}<div class="kd-ins">Use all four numbers once each, with + − × ÷ and brackets, to make exactly 24. Tap tiles or type, Enter to check.</div><div class="kd-ex" id="kd-24e"></div>
    <div id="kd-24n"></div><div id="kd-24o"></div><div><button class="go" id="kd-24k">= Check</button> <button class="pill" id="kd-24s">💡 Show a solution</button></div><div class="kd-sm" id="kd-24m"></div></div>`;
    const draw = () => {
      g('kd-24e').textContent = tok.map(x => x.s).join(' ') || '…';
      g('kd-24n').querySelectorAll('button').forEach((b, i) => b.disabled = tok.some(x => x.i === i));
    };
    const push = (s, i) => { if (done) return; tok.push({ s, i }); draw(); };
    nums.forEach((v, i) => { const b = document.createElement('button'); b.className = 'kd-t'; b.style.background = COLORS[(i * 2) % 8]; b.textContent = v; b.onclick = () => push(String(v), i); g('kd-24n').appendChild(b); });
    ['+', '−', '×', '÷', '(', ')', '⌫', 'C'].forEach(s => { const b = document.createElement('button'); b.className = 'kd-t'; b.style.background = '#495057'; b.textContent = s; b.onclick = () => { if (s === '⌫') { tok.pop(); draw(); } else if (s === 'C') { tok = []; draw(); } else push(s, -1); }; g('kd-24o').appendChild(b); });
    const go = () => {
      if (done) return; const r = check24(tok.map(x => x.s), nums);
      if (r === true) { done = true; g('kd-24m').textContent = '✅ Yes! That is 24!'; win('Exactly 24!'); later(make24, 2800); } else { g('kd-24m').textContent = r; shakeEl(g('kd-24e')); beep([200, 160]); }
    };
    if (window.KLevel) KLevel.wire(app, 'Make 24', make24);
    g('kd-24k').onclick = go; g('kd-24s').onclick = () => { g('kd-24m').textContent = 'One way: ' + solution24(nums) + ' = 24'; };
    draw();
    bindKey('m24', 'kd-24r', e => {
      const k = e.key, map = { '+': '+', '-': '−', '*': '×', 'x': '×', '/': '÷', '(': '(', ')': ')' };
      if (/^[1-9]$/.test(k)) { const i = nums.findIndex((v, j) => v === +k && !tok.some(x => x.i === j)); if (i >= 0) push(k, i); }
      else if (map[k]) { e.preventDefault(); push(map[k], -1); }
      else if (k === 'Backspace') { e.preventDefault(); tok.pop(); draw(); }
      else if (k === 'Enter' || k === '=') { e.preventDefault(); go(); }
    });
  }
  if (window.KD_TEST) window.KD_TEST.api = { msSolvable, msGen, genAlg, genNum, genSudoku, countSol, genLights, loNb, caesar, PH, slideLine, lines, solution24, check24, evalTokens, set24, isPrime, nFactors, gcd, lcm };
  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🧮', 'Algebra', 'Solve for x', '#4263eb', algebra],
    ['🔐', 'Primes & factors', 'HCF, LCM, primes', '#7048e8', primes],
    ['🔲', 'Sudoku 6×6', 'Numbers 1 to 6', '#1098ad', sudoku],
    ['💡', 'Lights out', 'Switch all lights off', '#f08c00', lights],
    ['🔡', 'Secret code', 'Crack the Caesar cipher', '#c2255c', cipher],
    ['💣', 'Minesweeper', 'Find the mines', '#2f9e44', mines],
    ['🔢', '2048', 'Slide and merge tiles', '#e8590c', game2048],
    ['🎯', 'Make 24', 'Four numbers, make 24', '#e03131', make24],
  ]);
})();
