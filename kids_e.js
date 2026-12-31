(function () {
  const BAND = 5;
  // ---------- shared helpers ----------
  const st = document.createElement('style');
  st.textContent = `
.ke-card{background:#fff;border-radius:22px;padding:14px 16px;margin:8px auto;max-width:720px;text-align:center;color:#222}
.ke-q{font-size:clamp(14px,3.4vw,19px);color:#555;margin-bottom:6px}
.ke-pz{font-size:clamp(19px,4.6vw,30px);line-height:1.6;font-weight:700;color:#222}
.ke-pz sup,.ke-pz sub{font-size:.6em}
.ke-m{font-family:ui-monospace,Menlo,Consolas,monospace;letter-spacing:1px}
.ke-ex{min-height:2.6em;font-size:clamp(14px,3.3vw,19px);font-weight:700;color:#2b8a3e;text-align:center;margin:10px auto;max-width:720px}
.ke-ch .tile{font-size:clamp(14px,3.6vw,22px);width:auto;height:auto;aspect-ratio:auto;min-height:64px;padding:10px 14px}
.ke-sdg{display:grid;grid-template-columns:repeat(9,1fr);width:min(94vw,440px);margin:8px auto;border:3px solid #222;background:#fff}
.ke-sc{aspect-ratio:1;border:1px solid #bbb;background:#fff;font:700 clamp(15px,4.6vw,26px) system-ui,sans-serif;padding:0;cursor:pointer;color:#1c7ed6;min-width:0}
.ke-sc.g{color:#212529;background:#f1f3f5}.ke-sc.r3{border-right:3px solid #222}.ke-sc.b3{border-bottom:3px solid #222}
.ke-sc.h{background:#fff3bf}.ke-sc.s{background:#a5d8ff}.ke-sc.w{background:#ffa8a8}
.ke-np{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px auto;max-width:460px}
.ke-k,.ke-btn{border:0;border-radius:12px;background:#364fc7;color:#fff;font:700 clamp(15px,4vw,20px) system-ui,sans-serif;padding:8px 12px;min-width:40px;cursor:pointer}
.ke-btn{background:#e8590c}.ke-btn:disabled{opacity:.4}
.ke-msg{text-align:center;font-weight:700;font-size:clamp(14px,3.5vw,19px);min-height:1.6em;color:#222}
.ke-fg{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;width:min(92vw,380px);margin:10px auto}
.ke-ft{aspect-ratio:1;border:0;border-radius:14px;font:800 clamp(22px,7vw,38px) system-ui,sans-serif;color:#fff;cursor:pointer;padding:0}
.ke-ft.z{visibility:hidden}
.ke-nmw{display:flex;gap:clamp(10px,4vw,34px);justify-content:center;align-items:flex-end;margin:10px auto;min-height:230px}
.ke-pc{display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px 8px;border-radius:12px}
.ke-pc.cur{background:#ffec99}
.ke-st{border:3px solid transparent;background:#dee2e6;border-radius:50%;font-size:clamp(20px,6vw,32px);cursor:pointer;width:clamp(42px,12vw,58px);height:clamp(42px,12vw,58px);padding:0}
.ke-st.sel{background:#ff8787;border-color:#c92a2a}
.ke-wjw{display:flex;gap:clamp(20px,8vw,60px);justify-content:center;align-items:flex-end;margin:10px auto}
.ke-jug{width:clamp(70px,22vw,100px);border:4px solid #495057;border-top:none;border-radius:0 0 16px 16px;position:relative;background:#fff;overflow:hidden}
.ke-lv{position:absolute;left:0;right:0;bottom:0;background:#4dabf7;transition:height .3s}
.ke-jt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:22px;color:#222}
.ke-bar{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px auto;max-width:560px}`;
  document.head.appendChild(st);

  const txt = h => String(h).replace(/<[^>]+>/g, '');
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const fr = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
  const frS = f => (f.n < 0 ? '−' : '') + Math.abs(f.n) + (f.d === 1 ? '' : '/' + f.d);
  const frAdd = (x, y) => fr(x.n * y.d + y.n * x.d, x.d * y.d);
  const fmul = (x, m) => fr(x.n * m, x.d);
  const sg = n => (n < 0 ? '−' : '') + Math.abs(n);
  const lin = r => r < 0 ? `x + ${-r}` : `x − ${r}`;
  const fact = n => n < 2 ? 1 : n * fact(n - 1);
  const nPr = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r *= n - i; return r; };
  const nCr = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  // 4 options: the correct one plus distinct (by visible text) wrong ones; cands first, then fill(k)
  function mkOpts(correct, cands, fill) {
    const out = [correct], seen = new Set([txt(correct)]);
    const add = c => { c = String(c); if (!seen.has(txt(c))) { seen.add(txt(c)); out.push(c); } };
    shuffle(cands).forEach(c => out.length < 4 && add(c));
    for (let k = 1; out.length < 4 && k < 80; k++) add(fill(k));
    return shuffle(out);
  }
  // polynomial {exp: coef} to html with <sup>
  function polyStr(p) {
    const es = Object.keys(p).map(Number).filter(e => p[e] !== 0).sort((a, b) => b - a);
    if (!es.length) return '0';
    return es.map((e, i) => {
      const c = p[e], a = Math.abs(c), co = (a === 1 && e > 0) ? '' : a, x = e === 0 ? '' : e === 1 ? 'x' : `x<sup>${e}</sup>`;
      return (i ? (c < 0 ? ' − ' : ' + ') : (c < 0 ? '−' : '')) + co + x;
    }).join('');
  }
  // multiple-choice quiz round: gen() -> {q, correct, opts, expl} (html strings)
  function quiz(title, hint, gen) {
    clearTimers(); let d;
    for (let t = 0; t < 40; t++) { d = gen(); const tx = d.opts.map(txt); if (tx.length >= 2 && new Set(tx).size === tx.length && tx.includes(txt(d.correct))) break; }
    app.innerHTML = `<h1>${title}</h1><div class="ke-card"><div class="ke-q">${hint}</div><div class="ke-pz">${d.q}</div></div><div class="ke-ch"><div class="choices" id="ch"></div></div><div class="ke-ex" id="ke-ex"></div>`;
    const correct = txt(d.correct);
    choices(correct, d.opts, '', () => timers.push(setTimeout(() => quiz(title, hint, gen), 1500)));
    $('#ch').addEventListener('click', e => { const b = e.target.closest('.tile'); if (b && b.textContent === correct) $('#ke-ex').innerHTML = '✅ ' + d.expl; });
  }

  // ================= 1. Sudoku =================
  function sdCount(g, lim) {
    const R = Array(9).fill(0), C = Array(9).fill(0), B = Array(9).fill(0);
    for (let i = 0; i < 81; i++) if (g[i]) { const b = 1 << g[i], r = (i / 9) | 0, c = i % 9; R[r] |= b; C[c] |= b; B[((r / 3) | 0) * 3 + ((c / 3) | 0)] |= b; }
    let n = 0;
    const go = () => {
      let best = -1, bm = 0, bc = 10;
      for (let i = 0; i < 81; i++) if (!g[i]) {
        const r = (i / 9) | 0, c = i % 9, bx = ((r / 3) | 0) * 3 + ((c / 3) | 0), m = ~(R[r] | C[c] | B[bx]) & 0x3FE;
        let k = 0, t = m; while (t) { k++; t &= t - 1; }
        if (k === 0) return; if (k < bc) { bc = k; best = i; bm = m; if (k === 1) break; }
      }
      if (best < 0) { n++; return; }
      const r = (best / 9) | 0, c = best % 9, bx = ((r / 3) | 0) * 3 + ((c / 3) | 0);
      for (let d = 1; d <= 9; d++) if (bm & (1 << d)) {
        g[best] = d; R[r] |= 1 << d; C[c] |= 1 << d; B[bx] |= 1 << d;
        go();
        g[best] = 0; R[r] &= ~(1 << d); C[c] &= ~(1 << d); B[bx] &= ~(1 << d);
        if (n >= lim) return;
      }
    };
    go(); return n;
  }
  function sdMake(givens) {
    const grp = () => shuffle([0, 1, 2]).flatMap(a => shuffle([0, 1, 2]).map(b => a * 3 + b));
    const rows = grp(), cols = grp(), dig = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]), sol = [];
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) sol[r * 9 + c] = dig[(3 * (rows[r] % 3) + ((rows[r] / 3) | 0) + cols[c]) % 9];
    const g = sol.slice(), t0 = Date.now(); let left = 81;
    for (const i of shuffle([...Array(81).keys()])) {
      if (left <= givens || Date.now() - t0 > 600) break;
      const v = g[i]; g[i] = 0; if (sdCount(g, 2) === 1) left--; else g[i] = v;
    }
    return { sol, g };
  }
  let sdLevel = 'Medium';
  function sudoku() {
    clearTimers();
    const { sol, g } = sdMake({ Easy: 38, Medium: 32, Hard: 27 }[sdLevel]);
    const given = g.map(v => v > 0), cur = g.slice(); let sel = cur.indexOf(0), wrong = new Set(), done = false;
    app.innerHTML = `<h1>Sudoku 🔲</h1><div id="ke-sd"><div class="ke-q" style="text-align:center">Every row, column and 3×3 box needs 1 to 9. Type numbers, arrow keys move, Backspace clears.</div>
      <div class="ke-np">${['Easy', 'Medium', 'Hard'].map(l => `<button class="pill${l === sdLevel ? ' on' : ''}" data-l="${l}">${l}</button>`).join('')}</div>
      <div class="ke-sdg" id="ke-sdg"></div><div class="ke-np" id="ke-np">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="ke-k" data-n9="${n}">${n}</button>`).join('')}<button class="ke-k" data-n9="0">⌫</button></div>
      <div class="ke-np"><button class="ke-btn" id="ke-chk">✔ Check</button><button class="ke-btn" id="ke-new" style="background:#868e96">🔄 New</button></div><div class="ke-msg" id="ke-sdm"></div></div>`;
    const root = $('#ke-sd'), msg = t => $('#ke-sdm').textContent = t;
    const draw = () => {
      const sv = sel >= 0 ? cur[sel] : 0;
      $('#ke-sdg').innerHTML = cur.map((v, i) => `<button class="ke-sc${given[i] ? ' g' : ''}${i % 9 % 3 === 2 && i % 9 < 8 ? ' r3' : ''}${((i / 9) | 0) % 3 === 2 && i < 72 ? ' b3' : ''}${i === sel ? ' s' : (sv && v === sv ? ' h' : '')}${wrong.has(i) ? ' w' : ''}" data-c="${i}">${v || ''}</button>`).join('');
    };
    const setVal = (i, v) => {
      if (done || i < 0 || given[i]) return; cur[i] = v; wrong.delete(i); beep([300 + v * 30]); draw();
      if (cur.every(x => x)) { if (cur.every((x, k) => x === sol[k])) { done = true; msg('Solved!'); win('Sudoku solved! Brilliant!'); timers.push(setTimeout(sudoku, 2500)); } else msg('All filled, but something is wrong. Press Check!'); }
    };
    $('#ke-sdg').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { sel = +b.dataset.c; draw(); } };
    $('#ke-np').onclick = e => { const b = e.target.closest('[data-n9]'); if (b) setVal(sel, +b.dataset.n9); };
    root.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { sdLevel = b.dataset.l; sudoku(); });
    $('#ke-new').onclick = sudoku;
    if (window.KAuto) KAuto.make({ host: '#ke-sd', alive: () => root.isConnected, step: () => { if (done) return 'stop'; const i = cur.findIndex((v, k) => v !== sol[k]); if (i < 0) return false; sel = i; setVal(i, sol[i]); return true; } });
    $('#ke-chk').onclick = () => { wrong = new Set(); cur.forEach((v, i) => { if (v && v !== sol[i]) wrong.add(i); }); draw(); msg(wrong.size ? `${wrong.size} cell${wrong.size > 1 ? 's are' : ' is'} wrong (red).` : 'No mistakes so far. Keep going!'); };
    const key = e => {
      if (!root.isConnected) return removeEventListener('keydown', key);
      if (e.ctrlKey || e.metaKey || e.altKey || done) return; const k = e.key;
      if (/^[1-9]$/.test(k)) setVal(sel, +k);
      else if (k === 'Backspace' || k === 'Delete' || k === '0') setVal(sel, 0);
      else if (k.startsWith('Arrow')) { e.preventDefault(); if (sel < 0) sel = 0; else { const r = (sel / 9) | 0, c = sel % 9; sel = { ArrowLeft: c > 0 ? sel - 1 : sel, ArrowRight: c < 8 ? sel + 1 : sel, ArrowUp: r > 0 ? sel - 9 : sel, ArrowDown: r < 8 ? sel + 9 : sel }[k]; } draw(); }
    };
    addEventListener('keydown', key); draw();
  }

  // ================= 2. 15 puzzle =================
  function fifteen() {
    clearTimers(); const N = [3, 4, 5][window.KLevel ? KLevel.get('15 puzzle') : 1], NN = N * N, t = [...Array(NN - 1).keys()].map(i => i + 1).concat(0); let z = NN - 1, moves = 0, done = false;
    const nb = i => { const r = (i / N) | 0, c = i % N, o = []; if (r > 0) o.push(i - N); if (r < N - 1) o.push(i + N); if (c > 0) o.push(i - 1); if (c < N - 1) o.push(i + 1); return o; };
    const solved = () => t.every((v, i) => v === (i + 1) % NN);
    do { let prev = -1; for (let k = 0; k < [60, 250, 400][N - 3]; k++) { const n = pick(nb(z).filter(x => x !== prev)); [t[z], t[n]] = [t[n], t[z]]; prev = z; z = n; } } while (solved());
    app.innerHTML = `<h1>15 puzzle 🧱</h1>${window.KLevel ? KLevel.html('15 puzzle', ['Easy: 3x3', 'Medium: 4x4', 'Hard: 5x5']) : ''}<div id="ke-fp"><div class="ke-q" style="text-align:center">Slide the tiles into order 1 to ${NN - 1}. Click a tile, or press an arrow key to slide a tile that way.</div><div class="ke-msg" id="ke-fm">Moves: 0</div><div class="ke-fg" id="ke-fg" style="grid-template-columns:repeat(${N},1fr)"></div><div class="ke-np"><button class="ke-btn" id="ke-fn">🔀 New shuffle</button></div></div>`;
    const root = $('#ke-fp');
    const draw = () => { $('#ke-fg').innerHTML = t.map((v, i) => `<button class="ke-ft${v ? '' : ' z'}" data-t="${i}" style="background:${COLORS[v % 8]}">${v || ''}</button>`).join(''); $('#ke-fm').textContent = 'Moves: ' + moves; };
    const move = i => {
      if (done || !nb(z).includes(i)) return; [t[z], t[i]] = [t[i], t[z]]; z = i; moves++; beep([300 + moves % 8 * 40]); draw();
      if (solved()) { done = true; win('You solved the puzzle in ' + moves + ' moves!'); timers.push(setTimeout(fifteen, 2800)); }
    };
    $('#ke-fg').onclick = e => { const b = e.target.closest('[data-t]'); if (b) move(+b.dataset.t); };
    $('#ke-fn').onclick = fifteen; if (window.KLevel) KLevel.wire(app, '15 puzzle', fifteen);
    const key = e => {
      if (!root.isConnected) return removeEventListener('keydown', key);
      const r = (z / N) | 0, c = z % N, d = { ArrowLeft: c < N - 1 ? z + 1 : -1, ArrowRight: c > 0 ? z - 1 : -1, ArrowUp: r < N - 1 ? z + N : -1, ArrowDown: r > 0 ? z - N : -1 }[e.key];
      if (d !== undefined) { e.preventDefault(); if (d >= 0) move(d); }
    };
    addEventListener('keydown', key); draw();
  }

  // ================= 3. Knights and knaves =================
  const KN = ['A', 'B', 'C'];
  const knPair = (s, o) => [
    [`${KN[o]} is a knave`, a => !a[o]], [`${KN[o]} is a knight`, a => a[o]], ['we are both knights', a => a[s] && a[o]],
    ['at least one of us is a knave', a => !a[s] || !a[o]], [`${KN[o]} and I are the same type`, a => a[s] === a[o]],
    [`${KN[o]} and I are different types`, a => a[s] !== a[o]], ['we are both knaves', a => !a[s] && !a[o]], [`I am a knave or ${KN[o]} is a knight`, a => !a[s] || a[o]]];
  const knTri = [['exactly one of us is a knight', a => a.filter(x => x).length === 1], ['at least two of us are knaves', a => a.filter(x => !x).length >= 2], ['all of us are knaves', a => a.every(x => !x)]];
  function knGen() {
    for (;;) {
      const n = Math.random() < 0.5 ? 2 : 3, sts = [];
      for (let s = 0; s < n; s++) { const o = pick([...Array(n).keys()].filter(x => x !== s)); sts.push(n === 3 && Math.random() < 0.3 ? pick(knTri) : pick(knPair(s, o))); }
      const sols = []; for (let m = 0; m < 1 << n; m++) { const a = KN.slice(0, n).map((_, i) => !!(m >> i & 1)); if (a.every((v, i) => v === sts[i][1](a))) sols.push(a); }
      if (sols.length === 1) return { n, sts, sol: sols[0] };
    }
  }
  const knS = a => a.map((v, i) => `${KN[i]} is a ${v ? 'knight' : 'knave'}`).join(', ');
  function knights() {
    quiz('Knights and knaves 🏰', '🛡️ Knights always tell the truth. 🃏 Knaves always lie. Who is who?', () => {
      const { n, sts, sol } = knGen(), all = [];
      for (let m = 0; m < 1 << n; m++) all.push(knS(KN.slice(0, n).map((_, i) => !!(m >> i & 1))));
      const correct = knS(sol);
      return { q: sts.map((s, i) => `<div>${KN[i]} says: “${s[0]}.”</div>`).join(''), correct, opts: mkOpts(correct, all, () => all[0]),
        expl: sol.map((v, i) => `${KN[i]} is a ${v ? 'knight, so the statement is true' : 'knave, so the statement is false'}`).join('; ') + '.' };
    });
  }

  // ================= 4. Probability and combinatorics =================
  function probGen() {
    const kind = rnd(6);
    if (kind === 0) { // two dice
      const atLeast = Math.random() < 0.4, s = atLeast ? 8 + rnd(4) : 2 + rnd(11); let c = 0;
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (atLeast ? a + b >= s : a + b === s) c++;
      const f = fr(c, 36);
      return { q: `Two fair dice are rolled. What is the probability that the sum is ${atLeast ? 'at least ' : ''}${s}?`, correct: frS(f),
        opts: mkOpts(frS(f), [fr(c + 1, 36), c > 1 ? fr(c - 1, 36) : fr(c + 2, 36), fr(c, 12), fr(1, s), fr(c + 2, 36)].map(frS), k => frS(fr((c + k) % 36 + 1, 36))), expl: `${c} of the 36 equally likely outcomes work: ${c}/36 = ${frS(f)}.` };
    }
    if (kind === 1) { // balls
      const cols = ['red', 'blue', 'green'], cnt = [3 + rnd(4), 2 + rnd(4), 1 + rnd(4)], n = cnt[0] + cnt[1] + cnt[2], den = n * (n - 1), t = rnd(3);
      const same = cnt.reduce((a, c) => a + c * (c - 1), 0), same2 = cnt.reduce((a, c) => a + c * c, 0), x = rnd(3);
      let num, wr, what;
      if (t === 0) { num = cnt[x] * (cnt[x] - 1); wr = cnt[x] * cnt[x]; what = `both balls are ${cols[x]}`; }
      else if (t === 1) { num = same; wr = same2; what = 'both balls are the same colour'; }
      else { num = den - same; wr = n * n - same2; what = 'the two balls are different colours'; }
      const f = fr(num, den);
      return { q: `A bag has ${cnt[0]} red, ${cnt[1]} blue and ${cnt[2]} green balls. Two are drawn without replacement. What is the probability that ${what}?`, correct: frS(f),
        opts: mkOpts(frS(f), [fr(wr, n * n), fr(num + 2, den), fr(num - 2 > 0 ? num - 2 : num + 4, den), fr(num, n * n)].map(frS), k => frS(fr(k, den))), expl: `Favourable ordered pairs: ${num} out of ${n}×${n - 1} = ${den}, so ${frS(f)}.` };
    }
    if (kind === 2) { // letters
      const w = pick(['BANANA', 'APPLE', 'LEVEL', 'COFFEE', 'TOMATO', 'SUCCESS', 'BALLOON', 'MISSISSIPPI', 'PEPPER', 'GOOGLE', 'MAMMAL']), cn = {};
      w.split('').forEach(ch => cn[ch] = (cn[ch] || 0) + 1);
      const reps = Object.values(cn).filter(v => v > 1), ans = fact(w.length) / reps.reduce((a, v) => a * fact(v), 1);
      return { q: `How many different arrangements are there of the letters of the word ${w}?`, correct: String(ans),
        opts: mkOpts(String(ans), [fact(w.length), ans * 2, ans % 2 === 0 ? ans / 2 : ans + 10, fact(w.length - 1), ans + w.length], k => ans + 10 * k), expl: `${w.length}! ÷ (${reps.map(v => v + '!').join(' × ')}) = ${ans}.` };
    }
    if (kind === 3) { // committee
      const n = 6 + rnd(5), k = 2 + rnd(3), ord = Math.random() < 0.3, ans = ord ? nPr(n, 2) : nCr(n, k);
      return { q: ord ? `A club has ${n} members. In how many ways can a president and a vice-president be chosen?` : `A club has ${n} members. In how many ways can a committee of ${k} be chosen?`, correct: String(ans),
        opts: mkOpts(String(ans), ord ? [nCr(n, 2), n * 2, n * n, nPr(n, 3)] : [nPr(n, k), nCr(n, k + 1), nCr(n + 1, k), n * k], j => ans + j * 5), expl: ord ? `Order matters: ${n} × ${n - 1} = ${ans}.` : `C(${n},${k}) = ${ans}.` };
    }
    if (kind === 4) { // round table
      const n = 4 + rnd(4), pair = Math.random() < 0.4, ans = pair ? 2 * fact(n - 2) : fact(n - 1);
      return { q: pair ? `${n} friends sit round a circular table. In how many ways can they sit if two particular friends must sit together?` : `In how many ways can ${n} people sit round a circular table? (Rotations count as the same.)`, correct: String(ans),
        opts: mkOpts(String(ans), [fact(n), fact(n - 1) * (pair ? 2 : 1), fact(n - 2), fact(n - 1) / 2 + 1, 2 * fact(n - 1)], j => ans + 6 * j), expl: pair ? `Glue the pair: (${n - 1} − 1)! = ${fact(n - 2)} circle arrangements × 2 orders = ${ans}.` : `Fix one person, arrange the rest: (${n}−1)! = ${ans}.` };
    }
    const N = pick([6, 7, 8, 10]), k = 2 + rnd(3), per = nPr(N, k), tot = Math.pow(N, k), f = fr(tot - per, tot);
    return { q: `${k} people each pick one of ${N} equally likely options (like dice with ${N} faces). What is the probability that at least two pick the same?`, correct: frS(f),
      opts: mkOpts(frS(f), [fr(per, tot), fr(1, N), fr(k, N), fr(tot - per + 1, tot), fr(per + 1, tot)].map(frS), j => frS(fr(j, tot))),
      expl: `P(all different) = ${Array.from({ length: k }, (_, i) => N - i).join('×')} / ${N}^${k} = ${frS(fr(per, tot))}, so 1 − ${frS(fr(per, tot))} = ${frS(f)}.` };
  }
  const probability = () => quiz('Probability and counting 🎲', 'Work it out exactly. Fractions are in simplest form.', probGen);

  // ================= 5. Calculus and trig =================
  function trigVal(isSin, d) {
    const S = ['0', '1/2', '√2/2', '√3/2', '1'], C = ['1', '√3/2', '√2/2', '1/2', '0'], i = { 0: 0, 30: 1, 45: 2, 60: 3, 90: 4 };
    let sign, ref; if (d <= 90) { sign = 1; ref = d; } else if (d <= 180) { sign = isSin ? 1 : -1; ref = 180 - d; } else if (d <= 270) { sign = -1; ref = d - 180; } else { sign = isSin ? -1 : 1; ref = 360 - d; }
    const m = (isSin ? S : C)[i[ref]]; return (sign < 0 && m !== '0' ? '−' : '') + m;
  }
  const NZ = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6];
  function calcGen() {
    const kind = rnd(5);
    if (kind === 0) { // derivative
      const p = {}; shuffle([0, 1, 2, 3, 4, 5]).slice(0, 3).forEach(e => p[e] = pick(NZ));
      const es = Object.keys(p).map(Number).filter(e => e > 0), d = {}, m = f => { const o = {}; es.forEach(e => { const r = f(e, p[e]); o[r[0]] = (o[r[0]] || 0) + r[1]; }); return polyStr(o); };
      es.forEach(e => d[e - 1] = p[e] * e); const flip = {}; es.forEach((e, i) => flip[e - 1] = p[e] * e * (i === 0 ? -1 : 1)); const bump = Object.assign({}, d); bump[es[0] - 1] += 1;
      const correct = polyStr(d);
      return { q: `d/dx ( ${polyStr(p)} ) = ?`, correct, opts: mkOpts(correct, [m((e, c) => [e, c * e]), m((e, c) => [e - 1, c]), polyStr(flip), polyStr(bump), m((e, c) => [e - 1, c * (e - 1)])], k => polyStr(Object.assign({}, d, { 0: (d[0] || 0) + k }))),
        expl: `Power rule: d/dx of cx<sup>n</sup> is cn·x<sup>n−1</sup>, so the answer is ${correct}.` };
    }
    if (kind === 1) { // definite integral
      const p = {}; shuffle([0, 1, 2, 3]).slice(0, 2).forEach(e => p[e] = pick([-4, -3, -2, -1, 1, 2, 3, 4])); const lo = rnd(3), hi = lo + 1 + rnd(2);
      const F = x => Object.keys(p).reduce((a, e) => frAdd(a, fmul(fr(p[e], +e + 1), Math.pow(x, +e + 1))), fr(0, 1)), v = frAdd(F(hi), fmul(F(lo), -1));
      const correct = frS(v);
      return { q: `∫<sub>${lo}</sub><sup>${hi}</sup> ( ${polyStr(p)} ) dx = ?`, correct, opts: mkOpts(correct, [frS(frAdd(v, fr(1, 1))), frS(frAdd(v, fr(-1, 1))), frS(fmul(v, -1)), frS(F(hi)), frS(fmul(v, 2))], k => frS(frAdd(v, fr(k, 2)))),
        expl: `Antiderivative F(x) = ${Object.keys(p).map(e => frS(fr(p[e], +e + 1)) + 'x^' + (+e + 1)).join(' + ')}; F(${hi}) − F(${lo}) = ${frS(F(hi))} − ${frS(F(lo))} = ${correct}.` };
    }
    if (kind === 2) { // trig exact value
      const deg = pick([0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]), isSin = Math.random() < 0.5, v = trigVal(isSin, deg);
      const g = gcd(deg, 180), a = deg / g, b = 180 / g, ang = Math.random() < 0.5 ? deg + '°' : (deg === 0 ? '0' : (a === 1 ? '' : a) + 'π' + (b === 1 ? '' : '/' + b));
      const all = ['0', '1/2', '√2/2', '√3/2', '1'].flatMap(s => s === '0' ? ['0'] : [s, '−' + s]);
      return { q: `${isSin ? 'sin' : 'cos'}( ${ang} ) = ?`, correct: v, opts: mkOpts(v, all, k => all[k % all.length]), expl: `Use the reference angle and the quadrant sign: ${isSin ? 'sin' : 'cos'} ${deg}° = ${v}.` };
    }
    if (kind === 3) { // limits
      const t = rnd(4);
      if (t === 0) { const p = pick(NZ.filter(x => Math.abs(x) < 6)), q = pick(NZ.filter(x => Math.abs(x) < 6 && x !== p)), ans = p - q;
        return { q: `lim<sub>x→${sg(p)}</sub> ( ${polyStr({ 2: 1, 1: -(p + q), 0: p * q })} ) / ( ${polyStr({ 1: 1, 0: -p })} ) = ?`, correct: sg(ans), opts: mkOpts(sg(ans), [sg(ans + 1), sg(ans - 1), sg(q - p), sg(p + q), sg(2 * p), '0'], k => sg(ans + k * 2)),
          expl: `Factor the top: (${lin(p)})(${lin(q)}) / (${lin(p)}) = ${lin(q)}, and at x = ${sg(p)} that is ${sg(ans)}.` }; }
      if (t === 1) { const a = 1 + rnd(4), ans = 3 * a * a;
        return { q: `lim<sub>x→${a}</sub> ( x<sup>3</sup> − ${a * a * a} ) / ( x − ${a} ) = ?`, correct: String(ans), opts: mkOpts(String(ans), [a * a, 3 * a, a * a * a, 2 * a * a, ans + a], k => ans + k), expl: `x³ − ${a}³ = (x − ${a})(x² + ${a}x + ${a * a}); at x = ${a} that is ${ans}.` }; }
      if (t === 2) { const a = 1 + rnd(6), d = 1 + rnd(6), b = 1 + rnd(5), e = 1 + rnd(5), f = fr(a, d);
        return { q: `lim<sub>x→∞</sub> ( ${polyStr({ 2: a, 1: b })} ) / ( ${polyStr({ 2: d, 0: e })} ) = ?`, correct: frS(f), opts: mkOpts(frS(f), [frS(fr(d, a)), String(a), '0', '∞', frS(fr(b, d))], k => frS(fr(a + k, d))), expl: `Divide by x²: only the x² coefficients survive, ${a}/${d} = ${frS(f)}.` }; }
      return { q: `lim<sub>x→0</sub> sin(x) / x = ?`, correct: '1', opts: shuffle(['0', '1', '∞', '−1']), expl: 'This is the standard limit: sin(x)/x → 1 as x → 0.' };
    }
    const p = pick(NZ), q = pick(NZ.filter(x => Math.abs(x) !== Math.abs(p))), a = 1 + rnd(3);
    const rt = (x, y) => { const [l, h] = [x, y].sort((u, v) => u - v); return `x = ${sg(l)} or x = ${sg(h)}`; }, c = rt(p, q);
    return { q: `Solve ${polyStr({ 2: a, 1: -a * (p + q), 0: a * p * q })} = 0`, correct: c, opts: mkOpts(c, [rt(-p, -q), rt(p, -q), rt(-p, q)], k => rt(p + k, q)),
      expl: `${a > 1 ? 'Divide by ' + a + ', then factor' : 'Factor'}: (${lin(p)})(${lin(q)}) = 0, so ${c}.` };
  }
  const calculus = () => quiz('Calculus and trig ∫', 'Exact answers only. Powers use the small raised number.', calcGen);

  // ================= 6. Binary, hex and logic =================
  const b8 = n => n.toString(2).padStart(8, '0'), h2 = n => n.toString(16).toUpperCase().padStart(2, '0');
  const flips = (n, f) => shuffle([0, 1, 2, 3, 4, 5, 6, 7]).map(j => f(n ^ (1 << j)));
  const GATE = { AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b) };
  const gEv = (t, v) => typeof t === 'string' ? v[t] : t.not ? 1 - gEv(t.not, v) : GATE[t.op](gEv(t.l, v), gEv(t.r, v));
  const gStr = (t, v) => typeof t === 'string' ? (v ? v[t] : t) : t.not ? `NOT ${gStr(t.not, v)}` : `(${gStr(t.l, v)} ${t.op} ${gStr(t.r, v)})`;
  function gTrace(t, v, out) { if (typeof t === 'string') return; if (t.not) gTrace(t.not, v, out); else { gTrace(t.l, v, out); gTrace(t.r, v, out); } out.push(`${gStr(t, v)} = ${gEv(t, v)}`); }
  function bitGen() {
    const kind = rnd(6), n = 16 + rnd(240), m = 16 + rnd(240);
    if (kind === 0) return { q: `Convert decimal ${n} to 8-bit binary.`, correct: b8(n), opts: mkOpts(b8(n), flips(n, b8), k => b8((n + k) & 255)), expl: `${n} = ${b8(n)} (add the place values 128, 64, 32, 16, 8, 4, 2, 1 that are switched on).` };
    if (kind === 1) return { q: `Convert binary <span class="ke-m">${b8(n)}</span> to decimal.`, correct: String(n), opts: mkOpts(String(n), flips(n, String), k => (n + k) & 255), expl: `Add the place values of the 1 bits: ${n}.` };
    if (kind === 2) return { q: `Convert hexadecimal 0x${h2(n)} to decimal.`, correct: String(n), opts: mkOpts(String(n), [n + 16, n - 16, n + 1, n - 1, n ^ 15].filter(x => x >= 0 && x < 256).map(String), k => (n + 7 * k) & 255), expl: `0x${h2(n)} = ${n >> 4} × 16 + ${n & 15} = ${n}.` };
    if (kind === 3) return { q: `Convert decimal ${n} to hexadecimal.`, correct: h2(n), opts: mkOpts(h2(n), flips(n, h2), k => h2((n + k) & 255)), expl: `${n} = ${n >> 4} × 16 + ${n & 15}, which is ${h2(n)} in hex.` };
    if (kind === 4) {
      const op = pick(['AND', 'OR', 'XOR']), r = GATE[op](n, m), alt = ['AND', 'OR', 'XOR'].map(o => b8(GATE[o](n, m)));
      return { q: `<span class="ke-m">${b8(n)}<br>${op} ${b8(m)}</span><br>= ?`, correct: b8(r), opts: mkOpts(b8(r), alt.concat(flips(r, b8)), k => b8(r ^ (1 << (k % 8)))), expl: `${op} works bit by bit: the result is ${b8(r)}.` };
    }
    const ops = Object.keys(GATE), o1 = pick(ops), o2 = pick(ops), s = rnd(3);
    const tree = s === 0 ? { op: o2, l: { op: o1, l: 'A', r: 'B' }, r: 'C' } : s === 1 ? { op: o1, l: 'A', r: { op: o2, l: 'B', r: 'C' } } : { op: o1, l: { not: 'A' }, r: { op: o2, l: 'B', r: 'C' } };
    if (Math.random() < 0.5) {
      const v = { A: rnd(2), B: rnd(2), C: rnd(2) }, r = gEv(tree, v), steps = []; gTrace(tree, v, steps);
      return { q: `Output = ${gStr(tree)}<br>A = ${v.A}, B = ${v.B}, C = ${v.C}. What is the output?`, correct: String(r), opts: ['0', '1'], expl: steps.join('; ') + '.' };
    }
    let cnt = 0; for (let i = 0; i < 8; i++) cnt += gEv(tree, { A: i >> 2 & 1, B: i >> 1 & 1, C: i & 1 });
    return { q: `Output = ${gStr(tree)}<br>For how many of the 8 input combinations of A, B, C is the output 1?`, correct: String(cnt), opts: mkOpts(String(cnt), [cnt + 1, cnt - 1, cnt + 2, cnt - 2].filter(x => x >= 0 && x <= 8).map(String), k => (cnt + k) % 9), expl: `Check all 8 rows of the truth table: ${cnt} give 1.` };
  }
  const bits = () => quiz('Binary, hex and logic 💻', 'Convert, compute bits, or follow the logic gates.', bitGen);

  // ================= 7. Nim =================
  function nim() {
    clearTimers(); const piles = [0, 0, 0].map(() => 3 + rnd(5)), xr = () => piles.reduce((a, b) => a ^ b, 0), left = () => piles.reduce((a, b) => a + b, 0);
    let turn = xr() !== 0 || Math.random() < 0.2 ? 'me' : 'cpu', over = false, sel = { p: 0, n: 1 };
    app.innerHTML = `<h1>Nim 🪨</h1>${window.KLevel ? KLevel.html('Nim', ['Easy: computer slips', 'Medium', 'Hard: no slips']) : ''}<div id="ke-nm"><div class="ke-q" style="text-align:center">Take turns removing stones from ONE pile. Whoever takes the LAST stone wins! Click a stone to pick it and all above it, or use ← → ↑ ↓, then Space.</div>
      <div class="ke-msg" id="ke-nmm"></div><div class="ke-nmw" id="ke-nmw"></div><div class="ke-np"><button class="ke-btn" id="ke-take">Take</button><button class="ke-k" id="ke-hint">💡 Hint</button><button class="ke-btn" id="ke-again" style="background:#2b8a3e;display:none">▶ Play again</button></div></div>`;
    const root = $('#ke-nm'), msg = t => $('#ke-nmm').textContent = t;
    const fixSel = () => { if (!piles[sel.p]) sel.p = Math.max(0, piles.findIndex(x => x > 0)); sel.n = Math.min(Math.max(sel.n, 1), piles[sel.p] || 1); };
    const draw = () => {
      fixSel();
      $('#ke-nmw').innerHTML = piles.map((s, p) => `<div class="ke-pc${turn === 'me' && !over && p === sel.p ? ' cur' : ''}"><b>Pile ${p + 1}</b>${Array.from({ length: s }, (_, k) => s - 1 - k).map(j => `<button class="ke-st${turn === 'me' && !over && p === sel.p && j >= s - sel.n ? ' sel' : ''}" data-p="${p}" data-j="${j}">🪨</button>`).join('')}</div>`).join('');
      $('#ke-take').textContent = `Take ${sel.n} from pile ${sel.p + 1}`; $('#ke-take').disabled = turn !== 'me' || over; $('#ke-again').style.display = over ? '' : 'none';
    };
    const end = won => { over = true; draw(); if (won) { msg('You took the last stone, you win! 🎉'); win('You took the last stone! You win!'); } else { msg('I took the last stone this time. Want to try again?'); beep([300, 220]); } };
    const cpu = () => {
      if (over) return; const x = xr(); let p, n;
      if (x && Math.random() >= [0.5, 0.2, 0][window.KLevel ? KLevel.get('Nim') : 2]) { p = piles.findIndex(s => (s ^ x) < s); n = piles[p] - (piles[p] ^ x); } else { p = pick([0, 1, 2].filter(i => piles[i] > 0)); n = 1 + rnd(piles[p]); }
      piles[p] -= n; beep([260]); msg(`I took ${n} from pile ${p + 1}. Your turn!`);
      if (!left()) return end(false); turn = 'me'; sel = { p: piles.findIndex(s => s > 0), n: 1 }; draw();
    };
    const take = () => {
      if (turn !== 'me' || over) return; piles[sel.p] -= sel.n; beep([520]);
      if (!left()) return end(true); turn = 'cpu'; msg('I am thinking…'); draw(); timers.push(setTimeout(cpu, 1000));
    };
    $('#ke-nmw').onclick = e => { const b = e.target.closest('[data-j]'); if (b && turn === 'me' && !over) { const p = +b.dataset.p; sel = { p, n: piles[p] - +b.dataset.j }; draw(); } };
    $('#ke-take').onclick = take; $('#ke-again').onclick = nim; if (window.KLevel) KLevel.wire(app, 'Nim', nim);
    $('#ke-hint').onclick = () => { if (turn !== 'me' || over) return; const x = xr(); if (x) { const p = piles.findIndex(s => (s ^ x) < s); sel = { p, n: piles[p] - (piles[p] ^ x) }; msg(`Try taking ${sel.n} from pile ${p + 1}.`); draw(); } else msg('No sure move now. Take 1 and hope I slip up!'); };
    const key = e => {
      if (!root.isConnected) return removeEventListener('keydown', key);
      if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, sp = k === ' ' || k === 'Enter';
      if (!(k.startsWith('Arrow') || sp || /^h$/i.test(k))) return; e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      if (over) { if (sp) nim(); return; } if (turn !== 'me') return;
      if (sp) return take(); if (/^h$/i.test(k)) return $('#ke-hint').click();
      const live = [0, 1, 2].filter(i => piles[i] > 0);
      if (k === 'ArrowLeft' || k === 'ArrowRight') { const i = live.indexOf(sel.p), d = k === 'ArrowRight' ? 1 : -1; sel = { p: live[(i + d + live.length) % live.length], n: 1 }; }
      else sel.n += k === 'ArrowUp' ? 1 : -1;
      draw();
    };
    addEventListener('keydown', key); draw();
    if (turn === 'cpu') { msg('I go first…'); timers.push(setTimeout(cpu, 1000)); } else msg('You go first!');
  }

  // ================= 8. Water jugs =================
  function wjBfs(A, B, t) {
    const seen = new Map([['0,0', 0]]), q = [[0, 0]];
    while (q.length) {
      const [a, b] = q.shift(), d = seen.get(a + ',' + b); if (a === t || b === t) return d;
      const x = Math.min(a, B - b), y = Math.min(b, A - a);
      for (const [u, v] of [[A, b], [a, B], [0, b], [a, 0], [a - x, b + x], [a + y, b - y]]) { const k = u + ',' + v; if (!seen.has(k)) { seen.set(k, d + 1); q.push([u, v]); } }
    }
    return -1;
  }
  const WJ = [[3, 5, 4], [5, 7, 6], [4, 9, 6], [7, 11, 2], [5, 8, 3], [3, 7, 5], [6, 10, 8], [4, 7, 5], [5, 9, 7], [3, 11, 7]].map(([A, B, t]) => [A, B, t, wjBfs(A, B, t)]).filter(p => p[3] >= 2);
  function jugs() {
    clearTimers(); const [A, B, T, best] = pick(WJ); let a = 0, b = 0, moves = 0, done = false;
    app.innerHTML = `<h1>Water jugs 🛢️</h1><div id="ke-wj"><div class="ke-q" style="text-align:center">Measure exactly <b>${T} litres</b> in either jug. Best possible: ${best} moves. Keys 1 to 6, R resets.</div><div class="ke-msg" id="ke-wjm"></div><div class="ke-wjw" id="ke-wjw"></div>
      <div class="ke-bar">${['1 Fill A', '2 Fill B', '3 Empty A', '4 Empty B', '5 Pour A→B', '6 Pour B→A'].map((l, i) => `<button class="ke-btn" data-m="${i}">${l}</button>`).join('')}<button class="ke-k" id="ke-wjr">↺ Reset (R)</button></div></div>`;
    const root = $('#ke-wj');
    const draw = () => { $('#ke-wjw').innerHTML = [['A', A, a], ['B', B, b]].map(([n, c, v]) => `<div style="text-align:center;font-weight:700">Jug ${n} (${c} L)<div class="ke-jug" style="height:${c * 20}px"><div class="ke-lv" style="height:${v / c * 100}%"></div><div class="ke-jt">${v}</div></div></div>`).join(''); $('#ke-wjm').textContent = `Moves: ${moves}`; };
    const act = i => {
      if (done) return; const x = Math.min(a, B - b), y = Math.min(b, A - a), r = [[A, b], [a, B], [0, b], [a, 0], [a - x, b + x], [a + y, b - y]][i];
      if (r[0] === a && r[1] === b) return; [a, b] = r; moves++; beep([330 + moves % 6 * 30]); draw();
      if (a === T || b === T) { done = true; win(moves === best ? `Perfect! ${moves} moves is the best possible!` : `You did it in ${moves} moves!`); timers.push(setTimeout(jugs, 2800)); }
    };
    root.onclick = e => { const m = e.target.closest('[data-m]'); if (m) act(+m.dataset.m); };
    const reset = () => { if (!done) { a = b = moves = 0; draw(); } }; $('#ke-wjr').onclick = reset;
    const key = e => {
      if (!root.isConnected) return removeEventListener('keydown', key);
      if (e.ctrlKey || e.metaKey || e.altKey) return; if (/^[1-6]$/.test(e.key)) act(+e.key - 1); else if (/^r$/i.test(e.key)) reset();
    };
    addEventListener('keydown', key); draw();
    const wjNext = () => { const nx = (s, i) => { const [p, q] = s, x = Math.min(p, B - q), y = Math.min(q, A - p); return [[A, q], [p, B], [0, q], [p, 0], [p - x, q + x], [p + y, q - y]][i]; };
      const seen = new Map([[a + ',' + b, -1]]), Q = [[a, b]]; while (Q.length) { const s = Q.shift(); if (s[0] === T || s[1] === T) { let k = s[0] + ',' + s[1], f = -1; while (seen.get(k) && seen.get(k).i !== undefined) { f = seen.get(k).i; k = seen.get(k).k; } return f; }
        for (let i = 0; i < 6; i++) { const n = nx(s, i), k = n[0] + ',' + n[1]; if (!seen.has(k)) { seen.set(k, { i, k: s[0] + ',' + s[1] }); Q.push(n); } } } return -1; };
    if (window.KAuto) KAuto.make({ host: '#ke-wj', step: () => { if (done) return 'stop'; const i = wjNext(); if (i < 0) return 'stop'; act(i); return true; } });
  }

  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🔲', 'Sudoku', 'Classic 9x9, three levels', '#364fc7', sudoku],
    ['🧱', '15 puzzle', 'Slide tiles into order', '#e8590c', fifteen],
    ['🏰', 'Knights & knaves', 'Truth-tellers and liars', '#862e9c', knights],
    ['🎲', 'Probability', 'Dice, bags, counting', '#2b8a3e', probability],
    ['∫', 'Calculus & trig', 'Derivatives, limits, angles', '#c92a2a', calculus],
    ['💻', 'Binary & logic', 'Bits, hex and gates', '#1971c2', bits],
    ['🪨', 'Nim', 'Take the last stone', '#5f3dc4', nim],
    ['🛢️', 'Water jugs', 'Measure the exact amount', '#0b7285', jugs],
  ]);
})();
