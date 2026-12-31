(function () {
  const BAND = 5;
  const css = document.createElement('style');
  css.textContent = `
  .kk-row{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0}
  .kk-b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:8px 12px;background:#e9ecef;color:#222;cursor:pointer;min-width:38px}
  .kk-b.on{background:#4c6ef5;color:#fff}
  .kk-msg{text-align:center;font-weight:700;min-height:1.4em;font-size:clamp(14px,3.6vw,18px);margin:4px 0}
  .kk-fg{display:grid;justify-content:center;margin:8px auto;user-select:none}
  .kk-fc{display:flex;align-items:center;justify-content:center;background:#fff;border:3px solid #adb5bd;border-radius:10px;font-weight:800;font-size:clamp(18px,6vw,32px);cursor:pointer;color:#364fc7}
  .kk-fc.gv{background:#e7f5ff;color:#111}.kk-fc.sel{border-color:#f59f00;box-shadow:0 0 0 3px #ffe066}.kk-fc.bad{background:#ffe3e3;color:#c92a2a}
  .kk-fs{display:flex;align-items:center;justify-content:center;font-weight:800;font-size:clamp(14px,4vw,22px);color:#868e96}
  .kk-eq{font:700 clamp(22px,7vw,40px) ui-monospace,Menlo,monospace;text-align:right;display:table;margin:6px auto}
  .kk-eq div{white-space:nowrap}.kk-eq .ln{border-top:4px solid #333;margin-top:2px}
  .kk-ch{display:inline-block;width:1.15em;text-align:center;position:relative;padding-bottom:.8em;border-radius:6px}
  .kk-ch i{position:absolute;left:0;right:0;bottom:0;font-style:normal;font-size:.62em;color:#e8590c}
  .kk-ch.sel{background:#ffe066}.kk-ch.bad i{color:#e03131;text-decoration:underline}
  .kk-lt{display:flex;flex-direction:column;align-items:center;width:46px;padding:4px;border-radius:10px;background:#fff;border:3px solid #adb5bd;font-weight:800;cursor:pointer}
  .kk-lt.sel{border-color:#f59f00;background:#fff3bf}.kk-lt.bad{border-color:#e03131}.kk-lt small{font-size:20px;color:#e8590c;min-height:24px}
  .kk-rb{position:relative;width:min(88vw,380px);aspect-ratio:1;margin:8px auto;background-color:#dee2e6;border-radius:10px;border:4px solid #495057;user-select:none;cursor:pointer;
    background-image:linear-gradient(#adb5bd 1px,transparent 1px),linear-gradient(90deg,#adb5bd 1px,transparent 1px);background-size:16.666% 16.666%}
  .kk-rc{position:absolute;box-sizing:border-box;border-radius:12px;border:3px solid rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;pointer-events:none;transition:left .15s,top .15s;font-size:clamp(14px,5vw,24px)}
  .kk-rc.sel{outline:4px solid #f59f00;z-index:2}
  .kk-ex{position:absolute;right:-34px;top:33.3%;height:16.6%;display:flex;align-items:center;font-size:22px}
  .kk-ob{display:grid;grid-template-columns:repeat(8,1fr);width:min(94vw,400px);aspect-ratio:1;margin:8px auto;background:#2b8a3e;border:4px solid #1b5e20;border-radius:8px;gap:2px;padding:2px;box-sizing:border-box;user-select:none}
  .kk-oc{background:#37b24d;display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative}
  .kk-oc.cur{outline:3px solid #ffd43b;outline-offset:-3px}.kk-oc.lg:after{content:'';width:22%;height:22%;border-radius:50%;background:rgba(255,255,255,.55)}
  .kk-oc.last{box-shadow:inset 0 0 0 3px #ff8787}
  .kk-modes{display:flex;flex-direction:column;align-items:center;gap:12px;margin:12px 0}#kk-on .kk-b{min-height:48px;min-width:48px}.kk-modes .go{width:100%;max-width:420px;min-height:64px;font-size:clamp(20px,5.5vw,30px)}
  .kk-d{width:80%;height:80%;border-radius:50%;box-shadow:0 2px 3px rgba(0,0,0,.5)}.kk-d.w{background:#fff}.kk-d.k{background:#212529}
  `;
  document.head.appendChild(css);
  const root = id => document.getElementById(id);
  // one keydown listener per game that removes itself when the game is not on screen
  const keys = (id, fn) => {
    const h = e => { if (!root(id)) return removeEventListener('keydown', h); if (e.ctrlKey || e.metaKey || e.altKey) return; fn(e); };
    addEventListener('keydown', h); return h;
  };
  const levelBar = (labels, cur, onPick) => {
    const bar = document.createElement('div'); bar.className = 'kk-row';
    labels.forEach((l, i) => { const b = document.createElement('button'); b.className = 'kk-b' + (i === cur ? ' on' : ''); b.textContent = l; b.onclick = () => onPick(i); bar.appendChild(b); });
    return bar;
  };
  const btns = list => { const row = document.createElement('div'); row.className = 'kk-row'; list.forEach(([t, f]) => { const b = document.createElement('button'); b.className = 'kk-b'; b.textContent = t; b.onclick = f; row.appendChild(b); }); return row; };
  const SM = 'font-size:clamp(13px,3.4vw,17px)';

  // ===================== 1. Futoshiki =====================
  let fuSize = 5;
  function fuCount(n, G, I, cap) {
    const g = Array(n * n).fill(0), at = Array.from({ length: n * n }, () => []);
    I.forEach(p => at[Math.max(p[0], p[1])].push(p));
    let cnt = 0;
    const rec = i => {
      if (cnt >= cap) return;
      if (i === n * n) { cnt++; return; }
      const r = (i / n) | 0, c = i % n;
      for (let v = 1; v <= n; v++) {
        if (G[i] !== undefined && G[i] !== v) continue;
        let ok = true;
        for (let k = 0; k < c && ok; k++) if (g[r * n + k] === v) ok = false;
        for (let k = 0; k < r && ok; k++) if (g[k * n + c] === v) ok = false;
        if (!ok) continue;
        g[i] = v;
        if (at[i].every(p => g[p[0]] < g[p[1]])) rec(i + 1);
        g[i] = 0;
      }
    };
    rec(0); return cnt;
  }
  function fuGen(n) {
    const g = Array(n * n).fill(0);
    const fill = i => {
      if (i === n * n) return true;
      const r = (i / n) | 0, c = i % n;
      for (const v of shuffle([...Array(n)].map((_, k) => k + 1))) {
        let ok = true;
        for (let k = 0; k < n; k++) if (g[r * n + k] === v || g[k * n + c] === v) ok = false;
        if (ok) { g[i] = v; if (fill(i + 1)) return true; g[i] = 0; }
      }
      return false;
    };
    fill(0);
    let I = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const a = r * n + c;
      if (c < n - 1) I.push(g[a] < g[a + 1] ? [a, a + 1] : [a + 1, a]);
      if (r < n - 1) I.push(g[a] < g[a + n] ? [a, a + n] : [a + n, a]);
    }
    const G = {}; g.forEach((v, i) => G[i] = v);
    for (const i of shuffle(g.map((_, i) => i))) { const v = G[i]; delete G[i]; if (fuCount(n, G, I, 2) !== 1) G[i] = v; }
    for (const p of shuffle(I)) { const J = I.filter(q => q !== p); if (fuCount(n, G, J, 2) === 1) I = J; }
    return { n, sol: g, G, I };
  }
  function futoshiki() {
    clearTimers();
    app.innerHTML = `<h1>Futoshiki 🔢</h1><div class="q" style="${SM}">Put 1 to N in every row and column once. The signs &lt; &gt; ∧ ∨ point to the smaller number. Keys: arrows move, digits fill, 0 clears, H hint.</div><div id="kk-fu"></div>`;
    const host = root('kk-fu'); let P, vals, sel, done;
    const start = () => { P = fuGen(fuSize); vals = Array(P.n * P.n).fill(0); for (const i in P.G) vals[i] = P.G[i]; sel = 0; done = false; draw(); };
    const bad = () => {
      const n = P.n, s = new Set();
      for (let i = 0; i < n * n; i++) if (vals[i]) for (let j = i + 1; j < n * n; j++) if (vals[j] === vals[i] && (((i / n) | 0) === ((j / n) | 0) || i % n === j % n)) { s.add(i); s.add(j); }
      P.I.forEach(p => { if (vals[p[0]] && vals[p[1]] && vals[p[0]] > vals[p[1]]) { s.add(p[0]); s.add(p[1]); } });
      return s;
    };
    const draw = () => {
      const n = P.n, B = bad(), m = 2 * n - 1, S = 'clamp(34px,11vw,60px)';
      host.innerHTML = '';
      host.appendChild(levelBar(['4×4', '5×5'], fuSize - 4, i => { fuSize = i + 4; start(); }));
      const gr = document.createElement('div'); gr.className = 'kk-fg';
      gr.style.gridTemplateColumns = Array.from({ length: m }, (_, k) => k % 2 ? `calc(${S}*.42)` : S).join(' ');
      gr.style.gridTemplateRows = gr.style.gridTemplateColumns;
      const find = (a, b) => P.I.find(q => (q[0] === a && q[1] === b) || (q[1] === a && q[0] === b));
      for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) {
        const d = document.createElement('div');
        if (r % 2 === 0 && c % 2 === 0) {
          const i = (r / 2) * n + c / 2; d.className = 'kk-fc' + (i in P.G ? ' gv' : '') + (B.has(i) ? ' bad' : '') + (i === sel ? ' sel' : '');
          d.textContent = vals[i] || ''; d.onclick = () => { sel = i; draw(); };
        } else {
          d.className = 'kk-fs';
          if (r % 2 === 0) { const a = r / 2 * n + (c - 1) / 2, p = find(a, a + 1); if (p) d.textContent = p[0] === a ? '<' : '>'; }
          else if (c % 2 === 0) { const a = (r - 1) / 2 * n + c / 2, p = find(a, a + n); if (p) d.textContent = p[0] === a ? '∧' : '∨'; }
        }
        gr.appendChild(d);
      }
      host.appendChild(gr);
      const msg = document.createElement('div'); msg.className = 'kk-msg'; host.appendChild(msg);
      const row = btns([...Array(n)].map((_, k) => [String(k + 1), () => put(k + 1)]).concat([['⌫', () => put(0)], ['💡 Hint', hint], ['🆕 New', start]]));
      host.appendChild(row);
      if (done) msg.textContent = 'Solved! 🎉';
      else if (vals.every(v => v) && B.size === 0) { done = true; msg.textContent = 'Solved! 🎉'; win('Puzzle solved!'); timers.push(setTimeout(start, 2600)); }
    };
    const put = v => { if (done || sel in P.G) return; vals[sel] = v; draw(); };
    const hint = () => { if (!done && !(sel in P.G)) { vals[sel] = P.sol[sel]; draw(); } };
    keys('kk-fu', e => {
      const n = P.n, k = e.key, N = n * n;
      if (/^[0-9]$/.test(k)) { if (+k <= n) put(+k); }
      else if (k === 'Backspace' || k === 'Delete') put(0);
      else if (k === 'h' || k === 'H') hint();
      else if (k === 'ArrowRight') { sel = (sel + 1) % N; draw(); } else if (k === 'ArrowLeft') { sel = (sel + N - 1) % N; draw(); }
      else if (k === 'ArrowDown') { sel = (sel + n) % N; draw(); } else if (k === 'ArrowUp') { sel = (sel + N - n) % N; draw(); }
    });
    start();
  }

  // ===================== 2. Cryptarithm =====================
  // number of solutions (capped) of  adds[0]+adds[1]+... = res  with distinct digits per letter, no leading zero
  function crCount(adds, res, cap) {
    const L = res.length, A = adds.map(w => [...w].reverse().join('')), R = [...res].reverse().join('');
    const cols = [], order = [];
    for (let c = 0; c < L; c++) { const ls = []; A.forEach(w => { if (c < w.length) ls.push(w[c]); }); ls.push(R[c]); cols.push(ls); ls.forEach(l => { if (!order.includes(l)) order.push(l); }); }
    const lead = new Set([...adds.map(w => w[0]), res[0]]), val = {}, used = Array(10).fill(false);
    const ok = () => {
      let carry = 0;
      for (let c = 0; c < L; c++) {
        if (!cols[c].every(l => l in val)) return true;
        let s = carry; A.forEach(w => { if (c < w.length) s += val[w[c]]; });
        if (s % 10 !== val[R[c]]) return false; carry = (s / 10) | 0;
      }
      return carry === 0;
    };
    let cnt = 0;
    const rec = i => {
      if (cnt >= cap) return;
      if (i === order.length) { cnt++; return; }
      const l = order[i];
      for (let d = lead.has(l) ? 1 : 0; d <= 9; d++) { if (used[d]) continue; used[d] = true; val[l] = d; if (ok()) rec(i + 1); delete val[l]; used[d] = false; }
    };
    rec(0); return cnt;
  }
  function crSolve(adds, res) {
    const letters = []; [...adds, res].forEach(w => [...w].forEach(l => { if (!letters.includes(l)) letters.push(l); }));
    const lead = new Set([...adds.map(w => w[0]), res[0]]), val = {}, used = Array(10).fill(false); let found = null;
    const num = w => +[...w].map(l => val[l]).join('');
    const rec = i => {
      if (found) return;
      if (i === letters.length) { if (adds.reduce((s, w) => s + num(w), 0) === num(res)) found = Object.assign({}, val); return; }
      for (let d = lead.has(letters[i]) ? 1 : 0; d <= 9; d++) if (!used[d]) { used[d] = true; val[letters[i]] = d; rec(i + 1); used[d] = false; }
    };
    rec(0); return found;
  }
  const CR_WORDS = [[['TO', 'GO', 'OUT'], ['SEND', 'MORE', 'MONEY'], ['EAT', 'THAT', 'APPLE']], [['CROSS', 'ROADS', 'DANGER'], ['FORTY', 'TEN', 'TEN', 'SIXTY'], ['BASE', 'BALL', 'GAMES'], ['SATURN', 'URANUS', 'PLANETS']]];
  function crGen(mode) {
    if (mode !== 1) {
      const ok = CR_WORDS[mode ? 1 : 0].filter(w => crCount(w.slice(0, -1), w[w.length - 1], 2) === 1);
      const w = pick(ok); return { adds: w.slice(0, -1), res: w[w.length - 1] };
    }
    const d = 4;
    for (let t = 0; t < 4000; t++) {
      const pool = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 7);
      const mk = () => { let s = ''; for (let k = 0; k < d; k++) s += pick(pool); return s; };
      const a = mk(), b = mk();
      if (a[0] === '0' || b[0] === '0') continue;
      const s = String(+a + +b), digs = new Set([...a, ...b, ...s]);
      if (digs.size < 6) continue;
      const lt = shuffle('ABCDEFGHJKLMNPQRSTUVWXYZ'.split('')), map = {}; [...digs].forEach((x, i) => map[x] = lt[i]);
      const tr = w => [...w].map(x => map[x]).join('');
      if (crCount([tr(a), tr(b)], tr(s), 2) === 1) return { adds: [tr(a), tr(b)], res: tr(s) };
    }
    return { adds: ['SEND', 'MORE'], res: 'MONEY' };
  }
  let crMode = 0;
  function crypt() {
    clearTimers();
    app.innerHTML = `<h1>Cryptarithm 🔐</h1><div class="q" style="${SM}">Each letter is a different digit 0-9. Make the sum true. The first letter of a number is never 0. Keys: press a letter, then a digit; ←/→ change letter; ⌫ clears.</div><div id="kk-cr"></div>`;
    const host = root('kk-cr'); let P, letters, sel, val, done;
    const start = () => {
      host.innerHTML = '<div class="kk-msg">Making a puzzle…</div>'; P = null;
      timers.push(setTimeout(() => { P = crGen(crMode); letters = []; [...P.adds, P.res].forEach(w => [...w].forEach(l => { if (!letters.includes(l)) letters.push(l); })); letters.sort(); sel = 0; val = {}; done = false; draw(); }, 30));
    };
    const dup = () => { const s = new Set(); letters.forEach(a => letters.forEach(b => { if (a !== b && a in val && val[a] === val[b]) s.add(a); })); return s; };
    const draw = () => {
      const D = dup(), cur = letters[sel], W = P.res.length + 1, lead = new Set([...P.adds, P.res].map(w => w[0]));
      const chs = w => { let h = ''; for (let k = 0; k < W - w.length; k++) h += '<span class="kk-ch"> </span>'; return h + [...w].map(l => `<span class="kk-ch${l === cur ? ' sel' : ''}${D.has(l) ? ' bad' : ''}">${l}<i>${l in val ? val[l] : ''}</i></span>`).join(''); };
      host.innerHTML = '';
      host.appendChild(levelBar(['Easy words', 'Number codes', 'Hard words'], crMode, i => { crMode = i; start(); }));
      const eq = document.createElement('div'); eq.className = 'kk-eq';
      eq.innerHTML = P.adds.map((w, i) => `<div>${i === P.adds.length - 1 ? '+' : '&nbsp;'}${chs(w)}</div>`).join('') + `<div class="ln">=${chs(P.res)}</div>`;
      host.appendChild(eq);
      const row = document.createElement('div'); row.className = 'kk-row';
      letters.forEach((l, i) => { const b = document.createElement('div'); b.className = 'kk-lt' + (i === sel ? ' sel' : '') + (D.has(l) ? ' bad' : ''); b.innerHTML = `${l}<small>${l in val ? val[l] : ''}</small>`; b.onclick = () => { sel = i; draw(); }; row.appendChild(b); });
      host.appendChild(row);
      const msg = document.createElement('div'); msg.className = 'kk-msg'; host.appendChild(msg);
      host.appendChild(btns([...Array(10)].map((_, d) => [String(d), () => put(d)]).concat([['⌫', () => put(-1)], ['💡 Hint', hint], ['🆕 New', start]])));
      if (!done && letters.every(l => l in val) && D.size === 0) {
        const num = w => +[...w].map(l => val[l]).join('');
        if (P.adds.reduce((s, w) => s + num(w), 0) === num(P.res) && ![...lead].some(l => val[l] === 0)) { done = true; msg.textContent = 'Correct! 🎉'; win('Code cracked!'); timers.push(setTimeout(start, 2600)); }
        else msg.textContent = 'Not quite. Keep trying!';
      }
    };
    const put = d => { if (done || !P) return; const l = letters[sel]; if (d < 0) delete val[l]; else val[l] = d; draw(); };
    const hint = () => {
      if (done || !P) return; const todo = letters.filter(l => val[l] !== crSolve(P.adds, P.res)[l]); if (!todo.length) return;
      const l = todo[0]; val[l] = crSolve(P.adds, P.res)[l]; sel = letters.indexOf(l); draw();
    };
    keys('kk-cr', e => {
      if (!P) return; const k = e.key;
      if (/^[0-9]$/.test(k)) put(+k);
      else if (k === 'Backspace' || k === 'Delete') put(-1);
      else if (k === 'ArrowRight') { sel = (sel + 1) % letters.length; draw(); } else if (k === 'ArrowLeft') { sel = (sel + letters.length - 1) % letters.length; draw(); }
      else if (/^[a-zA-Z]$/.test(k) && letters.includes(k.toUpperCase())) { sel = letters.indexOf(k.toUpperCase()); draw(); }
    });
    start();
  }

  // ===================== 3. Rush Hour =====================
  const RH_LABELS = 'ABCDEFGIJKLMOPQST'.split('');
  const RH_COL = ['#4c6ef5', '#12b886', '#f59f00', '#be4bdb', '#1098ad', '#e8590c', '#74b816', '#d6336c', '#495057', '#364fc7'];
  const rhGrid = (cars, st) => { const g = Array(36).fill(-1); cars.forEach((c, i) => { for (let k = 0; k < c.len; k++) g[c.h ? c.fix * 6 + st[i] + k : (st[i] + k) * 6 + c.fix] = i; }); return g; };
  function rhNext(cars, st) {
    const g = rhGrid(cars, st), out = [];
    cars.forEach((c, i) => {
      const cell = p => c.h ? c.fix * 6 + p : p * 6 + c.fix;
      for (let p = st[i] - 1; p >= 0 && g[cell(p)] < 0; p--) out.push([i, p]);
      for (let p = st[i] + 1; p + c.len <= 6 && g[cell(p + c.len - 1)] < 0; p++) out.push([i, p]);
    });
    return out;
  }
  // BFS: red car is index 0 and is solved at position 4. Returns {d, path} (one slide of any length = 1 move) or null.
  function rhSolve(cars, st0) {
    const key = s => s.join(''), prev = new Map([[key(st0), null]]), q = [st0]; let h = 0;
    while (h < q.length) {
      const s = q[h++];
      if (s[0] === 4) { const path = []; let k = key(s); while (prev.get(k)) { const p = prev.get(k); path.push(p.m); k = p.k; } return { d: path.length, path: path.reverse() }; }
      for (const m of rhNext(cars, s)) { const t = s.slice(); t[m[0]] = m[1]; const k = key(t); if (!prev.has(k)) { prev.set(k, { k: key(s), m }); q.push(t); } }
      if (q.length > 60000) return null;
    }
    return null;
  }
  const RH_LV = [[4, 8, 6], [9, 13, 8], [14, 99, 10]];
  function rhGen(lv) {
    const [lo, hi, N] = RH_LV[lv]; let best = null;
    for (let t = 0; t < 1500; t++) {
      const cars = [{ len: 2, h: true, fix: 2 }], st = [rnd(3)], g = Array(36).fill(false);
      for (let k = 0; k < 2; k++) g[12 + st[0] + k] = true;
      for (let a = 0, n = 0, want = N + rnd(3); a < 80 && n < want; a++) {
        const len = Math.random() < 0.7 ? 2 : 3, h = Math.random() < 0.5, fix = rnd(6), p = rnd(7 - len);
        if (h && fix === 2) continue;
        const cells = []; for (let k = 0; k < len; k++) cells.push(h ? fix * 6 + p + k : (p + k) * 6 + fix);
        if (cells.some(c => g[c])) continue;
        cells.forEach(c => g[c] = true); cars.push({ len, h, fix }); st.push(p); n++;
      }
      const r = rhSolve(cars, st); if (!r || r.d < 3) continue;
      if (r.d >= lo && r.d <= hi) return { cars, st, d: r.d };
      if (r.d <= hi && (!best || r.d > best.d)) best = { cars, st, d: r.d };
    }
    return best;
  }
  let rhLv = 0;
  function rush() {
    clearTimers();
    app.innerHTML = `<h1>Rush Hour 🚗</h1><div class="q" style="${SM}">Slide cars to free the red car so it can drive out on the right. Click a car, then click where to slide it. Keys: press the car letter, arrows slide, U undo, H hint, N new.</div><div id="kk-rh"></div>`;
    const host = root('kk-rh'); let P = null, st, sel, moves, hist, done;
    const start = () => {
      host.innerHTML = '<div class="kk-msg">Building a puzzle…</div>'; P = null;
      timers.push(setTimeout(() => { P = rhGen(rhLv); st = P.st.slice(); sel = 0; moves = 0; hist = []; done = false; P.lab = ['R']; for (let i = 1; i < P.cars.length; i++) P.lab.push(RH_LABELS[i - 1]); build(); }, 30));
    };
    const build = () => {
      host.innerHTML = '';
      host.appendChild(levelBar(['Easy', 'Medium', 'Hard'], rhLv, i => { rhLv = i; start(); }));
      const info = document.createElement('div'); info.className = 'kk-msg'; info.id = 'kk-ri'; host.appendChild(info);
      const bd = document.createElement('div'); bd.className = 'kk-rb'; bd.innerHTML = '<div class="kk-ex">➡️</div>';
      P.cars.forEach((c, i) => { const d = document.createElement('div'); d.className = 'kk-rc'; d.id = 'kk-rc' + i; d.style.background = i === 0 ? '#e03131' : RH_COL[(i - 1) % RH_COL.length]; d.textContent = i === 0 ? '🚗' : P.lab[i]; bd.appendChild(d); });
      bd.onclick = e => { const r = bd.getBoundingClientRect(), cl = v => Math.max(0, Math.min(5, v)); click(cl(Math.floor((e.clientY - r.top) / r.height * 6)) * 6 + cl(Math.floor((e.clientX - r.left) / r.width * 6))); };
      host.appendChild(bd);
      host.appendChild(btns([['↩ Undo', undo], ['💡 Hint', hint], ['🔁 Restart', () => { if (done) return; st = P.st.slice(); moves = 0; hist = []; place(); }], ['🆕 New', start]]));
      place();
    };
    const place = () => {
      const u = 100 / 6;
      P.cars.forEach((c, i) => { const d = root('kk-rc' + i), p = st[i] * u;
        d.style.left = (c.h ? p : c.fix * u) + '%'; d.style.top = (c.h ? c.fix * u : p) + '%'; d.style.width = (c.h ? c.len * u : u) + '%'; d.style.height = (c.h ? u : c.len * u) + '%'; d.classList.toggle('sel', i === sel); });
      const inf = root('kk-ri'); if (inf && !done) inf.textContent = `Moves: ${moves}  ·  Best possible: ${P.d}`;
    };
    const move = (i, p) => {
      if (done) return; hist.push([i, st[i]]); st[i] = p; moves++; place();
      if (st[0] === 4) { done = true; st[0] = 6; place(); root('kk-ri').textContent = moves <= P.d ? `Perfect! ${moves} moves 🏆` : `You did it in ${moves} moves!`; win('Free at last!'); timers.push(setTimeout(start, 2800)); }
    };
    const undo = () => { if (done || !hist.length) return; const [i, p] = hist.pop(); st[i] = p; moves--; place(); };
    const hint = () => { if (done) return; const r = rhSolve(P.cars, st); if (!r) return; const [i, p] = r.path[0], c = P.cars[i]; sel = i; place(); root('kk-ri').textContent = `Hint: slide ${i === 0 ? 'the red car' : P.lab[i]} ${c.h ? (p > st[i] ? 'right' : 'left') : (p > st[i] ? 'down' : 'up')}`; };
    const free = (i, p) => { const g = rhGrid(P.cars, st), c = P.cars[i]; if (p < 0 || p + c.len > 6) return false; for (let k = 0; k < c.len; k++) { const o = g[c.h ? c.fix * 6 + p + k : (p + k) * 6 + c.fix]; if (o >= 0 && o !== i) return false; } return true; };
    const slide = (i, p) => { if (p === st[i]) return; for (let q = Math.min(p, st[i]); q <= Math.max(p, st[i]); q++) if (!free(i, q)) return; move(i, p); };
    const click = cell => {
      if (done) return; const g = rhGrid(P.cars, st);
      if (g[cell] >= 0) { sel = g[cell]; return place(); }
      const c = P.cars[sel], r = (cell / 6) | 0, col = cell % 6;
      if (c.h && r === c.fix) slide(sel, col < st[sel] ? col : col - c.len + 1);
      else if (!c.h && col === c.fix) slide(sel, r < st[sel] ? r : r - c.len + 1);
    };
    if (window.KAuto) KAuto.make({ host: app, alive: () => !!root('kk-rh'), step: () => { if (!P) return false; if (done) return 'stop'; const r = rhSolve(P.cars, st); if (!r || !r.path.length) return false; const [i, p] = r.path[0]; sel = i; move(i, p); return true; } });
    keys('kk-rh', e => {
      if (!P) return; const k = e.key;
      if (k === 'u' || k === 'U') undo(); else if (k === 'h' || k === 'H') hint(); else if (k === 'n' || k === 'N') start();
      else if (/^[a-zA-Z]$/.test(k)) { const i = P.lab.indexOf(k.toUpperCase()); if (i >= 0) { sel = i; place(); } }
      else {
        const c = P.cars[sel], hz = k === 'ArrowRight' || k === 'ArrowLeft', vt = k === 'ArrowUp' || k === 'ArrowDown', dl = k === 'ArrowRight' || k === 'ArrowDown' ? 1 : -1;
        if (((c.h && hz) || (!c.h && vt)) && free(sel, st[sel] + dl)) move(sel, st[sel] + dl);
      }
    });
    start();
  }

  // ===================== 4. Othello =====================
  const ODIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const oFlips = (b, i, p) => {
    if (b[i]) return []; const r = (i / 8) | 0, c = i % 8, out = [];
    for (const [dr, dc] of ODIRS) {
      const run = []; let y = r + dr, x = c + dc;
      while (y >= 0 && y < 8 && x >= 0 && x < 8 && b[y * 8 + x] === -p) { run.push(y * 8 + x); y += dr; x += dc; }
      if (run.length && y >= 0 && y < 8 && x >= 0 && x < 8 && b[y * 8 + x] === p) out.push(...run);
    }
    return out;
  };
  const oMoves = (b, p) => { const m = []; for (let i = 0; i < 64; i++) if (!b[i] && oFlips(b, i, p).length) m.push(i); return m; };
  const oPlay = (b, i, p) => { const f = oFlips(b, i, p), n = b.slice(); n[i] = p; f.forEach(j => n[j] = p); return n; };
  const OW = (() => { const q = [[100, -20, 10, 5], [-20, -50, -2, -2], [10, -2, -1, -1], [5, -2, -1, -1]], w = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) w.push(q[r < 4 ? r : 7 - r][c < 4 ? c : 7 - c]); return w; })();
  const oEval = (b, p) => { let s = 0; for (let i = 0; i < 64; i++) s += OW[i] * b[i]; return s * p + 6 * (oMoves(b, p).length - oMoves(b, -p).length); };
  function oSearch(b, p, d, a, bt) { // negamax with alpha-beta: value for player p to move
    const ms = oMoves(b, p);
    if (!ms.length) {
      if (!oMoves(b, -p).length) return b.reduce((s, v) => s + v, 0) * p * 1000;
      return d <= 0 ? oEval(b, p) : -oSearch(b, -p, d - 1, -bt, -a);
    }
    if (d <= 0) return oEval(b, p);
    for (const m of ms) { const v = -oSearch(oPlay(b, m, p), -p, d - 1, -bt, -a); if (v >= bt) return v; if (v > a) a = v; }
    return a;
  }
  function oAI(b, lv) { // computer plays white (-1)
    const ms = oMoves(b, -1); if (lv === 0) return pick(ms);
    const d = lv === 1 ? 1 : 4; let best = [], bv = -1e9;
    for (const m of ms) { const v = -oSearch(oPlay(b, m, -1), 1, d - 1, -1e9, 1e9); if (v > bv) { bv = v; best = [m]; } else if (v === bv) best.push(m); }
    return pick(best);
  }
  let otLv = 1; const two = () => otLv === 3, pn = t => t === 1 ? 'Player 1 ⚫' : 'Player 2 ⚪';
  let otKeyH = null;
  function othelloLocal() {
    clearTimers(); if (otKeyH) removeEventListener('keydown', otKeyH);
    app.innerHTML = `<h1>Othello ⚫⚪</h1><div class="q" style="${SM}">You are black and go first (or pick 👥 2 players: Player 1 is black, Player 2 white). Play on a dotted square so you trap white discs in a line; they flip to black. Most discs wins. Keys: arrows move, Enter or Space places.</div><div id="kk-ot"></div>`;
    const host = root('kk-ot'); let b, turn, cur, over, last, note;
    const start = () => { clearTimers(); b = Array(64).fill(0); b[27] = b[36] = -1; b[28] = b[35] = 1; turn = 1; cur = 19; over = false; last = -1; note = two() ? "Player 1's move" : 'Your move'; step(); };
    const count = () => [b.filter(v => v === 1).length, b.filter(v => v === -1).length];
    const draw = () => {
      const lg = (turn === 1 || (two() && turn === -1)) && !over ? new Set(oMoves(b, turn)) : new Set(), [k, w] = count();
      host.innerHTML = ''; host.appendChild(levelBar(['Easy', 'Medium', 'Hard', '👥 2 players'], otLv, i => { otLv = i; start(); }));
      const m = document.createElement('div'); m.className = 'kk-msg'; m.textContent = `⚫ ${k}   ⚪ ${w}  ·  ${note}`; host.appendChild(m);
      const bd = document.createElement('div'); bd.className = 'kk-ob';
      for (let i = 0; i < 64; i++) { const c = document.createElement('div'); c.className = 'kk-oc' + (lg.has(i) ? ' lg' : '') + (i === cur ? ' cur' : '') + (i === last ? ' last' : ''); if (b[i]) c.innerHTML = `<div class="kk-d ${b[i] === 1 ? 'k' : 'w'}"></div>`; c.onclick = () => { cur = i; place(); }; bd.appendChild(c); }
      host.appendChild(bd); host.appendChild(btns([['🆕 New game', start]].concat(window.KNet ? [['⬅ Change how to play', othello]] : [])));
    };
    const place = () => {
      if ((turn !== 1 && !two()) || over) return draw();
      if (oFlips(b, cur, turn).length) { b = oPlay(b, cur, turn); last = cur; turn = -turn; note = two() ? pn(turn) + "'s move" : 'Computer thinks…'; step(); } else { note = 'Play on a dotted square'; draw(); }
    };
    const finish = () => {
      over = true; const [k, w] = count(); note = two() ? (k > w ? 'Player 1 (⚫) wins! 🎉' : k < w ? 'Player 2 (⚪) wins! 🎉' : 'A draw!') : k > w ? 'You win! 🎉' : k < w ? 'Computer wins. Try again!' : 'A draw!'; draw();
      if (two() ? k !== w : k > w) { win(two() ? (k > w ? 'Player 1 wins!' : 'Player 2 wins!') : 'You beat the computer!'); timers.push(setTimeout(start, 3000)); }
    };
    const step = () => {
      if (!root('kk-ot')) return; draw();
      const pm = oMoves(b, 1), am = oMoves(b, -1);
      if (!pm.length && !am.length) return finish();
      if (two()) {
        if (turn === 1 && !pm.length) { note = pn(1) + ' has no move: pass'; draw(); turn = -1; timers.push(setTimeout(step, 1000)); return; }
        if (turn === -1 && !am.length) { note = pn(-1) + ' has no move: pass'; draw(); turn = 1; timers.push(setTimeout(step, 1000)); return; }
        return;
      }
      if (turn === 1 && !pm.length) { note = 'You have no move: pass'; draw(); turn = -1; timers.push(setTimeout(step, 1000)); return; }
      if (turn === -1 && !am.length) { note = 'Computer has no move. Your turn'; turn = 1; return step(); }
      if (turn === -1) timers.push(setTimeout(() => { const m = oAI(b, otLv); b = oPlay(b, m, -1); last = m; turn = 1; note = 'Your move'; step(); }, 600));
    };
    otKeyH = keys('kk-ot', e => {
      const k = e.key, r = (cur / 8) | 0, c = cur % 8;
      if (k === 'ArrowRight') cur = r * 8 + (c + 1) % 8; else if (k === 'ArrowLeft') cur = r * 8 + (c + 7) % 8; else if (k === 'ArrowDown') cur = ((r + 1) % 8) * 8 + c; else if (k === 'ArrowUp') cur = ((r + 7) % 8) * 8 + c;
      else if (k === 'Enter' || k === ' ') return place(); else return;
      draw();
    });
    if (window.KAuto) KAuto.make({ host: app, alive: () => root('kk-ot'), step: () => {
      if (over) return 'stop'; if (two() || turn !== 1 || !oMoves(b, 1).length) return false;
      cur = oAI(b.map(v => -v), Math.min(otLv, 1)); place(); return true; } });
    start();
  }

  // ---------- Othello online (2 players: the host is black and goes first, the friend is white) ----------
  // Both screens hold the whole board (it is public) and run the SAME rules, so only moves are sent:
  //   host -> friend {k:'go'} (start); either way {k:'mv', n, i} (n counts that player's moves, i = square 0-63); friend -> host {k:'again'}.
  // Passes are worked out by both sides and never sent. Every incoming move is checked (turn, range, legal, game not over, n in order).
  const oia = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
  let otNet = null;
  function othelloOnline(code, saved) { // saved: the game kept across a refresh (then no new room is made, KNet.rejoin() is used)
    if (!window.KNet) return;
    clearTimers(); if (otKeyH) removeEventListener('keydown', otKeyH); otKeyH = null; if (!saved) KNet.leave();
    const ctx = otNet = { me: 0, host: false, dead: false };
    let b = null, turn = 1, over = false, last = -1, note = '', cur = 19, seqIn = 0, seqOut = 0, mine = []; // mine: my moves so far, so a lost one can be sent again
    const live = () => otNet === ctx;
    // the friend left or dropped: the computer plays their colour from the same position
    const botCol = () => -ctx.me;
    const botMove = () => {
      if (!live() || !ctx.bot || !b || over || turn !== botCol()) return;
      const m = oAI(botCol() === -1 ? b : b.map(v => -v), Math.min(otLv, 2)); if (!oia(m, 0, 63) || b[m] || !oFlips(b, m, botCol()).length) return;
      seqIn++; doMove(m, botCol());
    };
    const botKick = () => setTimeout(botMove, 800);
    const sendm = d => {
      const r = KNet.send(d);
      if (r && ctx.bot) {
        if (d.k === 'mv') botKick();
        else if (d.k === 'again') setTimeout(() => { if (live() && ctx.bot && over) { onMsg({ k: 'go' }); botKick(); } }, 400);
        else if (d.k === 'go') botKick();
      }
      return r;
    };
    KNet.onTakeover(() => { if (!live() || ctx.dead || !b) return false; ctx.bot = true; botKick(); return true; });
    const nm = p => p === ctx.me ? 'You' : 'Your friend';
    const count = () => [b.filter(v => v === 1).length, b.filter(v => v === -1).length];
    const draw = () => {
      const host = root('kk-on'); if (!host) return;
      const lg = b && turn === ctx.me && !over && !ctx.dead ? new Set(oMoves(b, turn)) : new Set(), [k, w] = b ? count() : [0, 0];
      host.innerHTML = '';
      const m = document.createElement('div'); m.className = 'kk-msg'; m.setAttribute('aria-live', 'polite'); m.textContent = `⚫ ${k}   ⚪ ${w}  ·  ${note}`; host.appendChild(m);
      const bd = document.createElement('div'); bd.className = 'kk-ob';
      for (let i = 0; i < 64; i++) { const c = document.createElement('div'); c.className = 'kk-oc' + (lg.has(i) ? ' lg' : '') + (i === cur ? ' cur' : '') + (i === last ? ' last' : ''); if (b && b[i]) c.innerHTML = `<div class="kk-d ${b[i] === 1 ? 'k' : 'w'}"></div>`; c.onclick = () => { cur = i; place(); }; bd.appendChild(c); }
      host.appendChild(bd);
      const row = [];
      if (over && !ctx.dead) row.push(['▶ Play again', again]);
      row.push(['🚪 Leave game', () => KNet.leaveGame()]);
      host.appendChild(btns(row));
    };
    const save = () => { if (b) KNet.saveState({ me: ctx.me, b, turn, over, last, seqIn, seqOut, mine }); };
    const screen = () => {
      app.innerHTML = `<h1>Othello ⚫⚪</h1><div class="q" style="${SM}">You are ${ctx.me === 1 ? 'black ⚫ and go first' : 'white ⚪ and go second'}. Play on a dotted square so you trap your friend's discs in a line; they flip to your colour. Most discs wins.</div><div id="kk-on"></div>`;
    };
    const start = () => {
      b = Array(64).fill(0); b[27] = b[36] = -1; b[28] = b[35] = 1; turn = 1; over = false; last = -1; cur = 19; seqIn = seqOut = 0; mine = [];
      screen(); note = turn === ctx.me ? 'Your move' : 'Waiting for your friend…'; draw(); save();
    };
    const finish = () => {
      over = true; const [k, w] = count(), mine = ctx.me === 1 ? k : w, theirs = ctx.me === 1 ? w : k;
      note = mine > theirs ? 'You win! 🎉' : mine < theirs ? 'Your friend wins. Good game!' : 'A draw!';
      if (mine > theirs) win('You beat your friend at Othello!');
    };
    // play square i for player p, then work out who moves next (a player with no move passes automatically)
    const doMove = (i, p) => {
      b = oPlay(b, i, p); last = i; turn = -p; note = turn === ctx.me ? 'Your move' : 'Waiting for your friend…';
      if (!oMoves(b, turn).length) {
        if (!oMoves(b, -turn).length) finish();
        else { note = nm(turn) + (turn === ctx.me ? ' have' : ' has') + ' no move: pass. ' + (-turn === ctx.me ? 'Your move' : 'Waiting for your friend…'); turn = -turn; }
      }
      draw(); save(); if (ctx.bot && !over && turn === botCol()) botKick();
    };
    function place() {
      if (!b || ctx.dead || over || turn !== ctx.me) return draw();
      if (!oFlips(b, cur, turn).length) { note = 'Play on a dotted square'; return draw(); }
      if (!sendm({ k: 'mv', n: seqOut + 1, i: cur })) { note = 'Could not reach your friend. Try again.'; return draw(); }
      seqOut++; mine.push(cur); doMove(cur, ctx.me);
    }
    function again() {
      if (!b || !over || ctx.dead) return;
      if (ctx.host) { if (sendm({ k: 'go' })) start(); else { note = 'Could not reach your friend. Try again.'; draw(); } }
      else { note = sendm({ k: 'again' }) ? 'Asked your friend to start again…' : 'Could not reach your friend. Try again.'; draw(); }
    }
    // strict checks of what the friend sent; anything odd is ignored
    function onMsg(d) {
      if (!live() || ctx.dead || !d || typeof d !== 'object') return;
      const k = d.k;
      if (k === 'go') { if (!ctx.host && (!b || over)) start(); return; }
      if (!b) return;
      if (k === 'sy') { if (oia(d.n, 0, 1e6)) for (let j = d.n; j < mine.length; j++) sendm({ k: 'mv', n: j + 1, i: mine[j] }); return; } // friend is missing some of my moves
      if (k === 'again') { if (ctx.host && over && sendm({ k: 'go' })) start(); return; }
      if (k !== 'mv' || over || turn !== -ctx.me || !oia(d.n, 1, 1e6) || d.n !== seqIn + 1 || !oia(d.i, 0, 63) || b[d.i] || !oFlips(b, d.i, -ctx.me).length) return;
      seqIn++; doMove(d.i, -ctx.me);
    }
    if (!saved) KNet.onPeer(role => {
      if (!live()) return;
      ctx.host = role === 'host'; ctx.me = ctx.host ? 1 : -1;
      if (ctx.host) { start(); sendm({ k: 'go' }); }
    });
    KNet.onMessage(onMsg);
    // the friend refreshed or came back: messages in the air may have been lost, so say how many of their moves I have (and restart them if they missed 'go')
    const resync = () => {
      if (!live() || ctx.dead || !b) return;
      if (ctx.host && !over && !seqIn) { sendm({ k: 'go' }); mine.forEach((i, j) => sendm({ k: 'mv', n: j + 1, i })); }
      sendm({ k: 'sy', n: seqIn });
    };
    KNet.onResume(resync); KNet.onFriendBack(resync);
    KNet.onLeft(why => {
      if (!live()) return;
      ctx.dead = true;
      if (b && over) { note = why === 'left' ? 'Your friend left.' : 'The connection was lost.'; draw(); return 'quiet'; }
    });
    const h = e => {
      if (!live() || !root('kk-on')) return removeEventListener('keydown', h);
      if (e.ctrlKey || e.metaKey || e.altKey || !b) return;
      const k = e.key, r = (cur / 8) | 0, c = cur % 8;
      if (k === 'ArrowRight') cur = r * 8 + (c + 1) % 8; else if (k === 'ArrowLeft') cur = r * 8 + (c + 7) % 8; else if (k === 'ArrowDown') cur = ((r + 1) % 8) * 8 + c; else if (k === 'ArrowUp') cur = ((r + 7) % 8) * 8 + c;
      else if (k === 'Enter' || k === ' ') return place(); else return;
      draw();
    };
    addEventListener('keydown', h);
    const o = { onBack: othello, alive: '#kk-on' };
    if (saved) { // a refreshed page: redraw the saved game, then get back into the same room
      ctx.me = saved.me; ctx.host = saved.me === 1; b = saved.b; turn = saved.turn; over = saved.over; last = saved.last; seqIn = saved.seqIn; seqOut = saved.seqOut; mine = saved.mine;
      screen(); const [k, w] = count(); note = over ? (ctx.me === 1 ? k > w : w > k) ? 'You win! 🎉' : k === w ? 'A draw!' : 'Your friend wins. Good game!' : turn === ctx.me ? 'Your move' : 'Waiting for your friend…'; draw();
      KNet.rejoin(o); save(); return; // (the room code is only known after rejoin, so save once more)
    }
    if (code != null) KNet.joinRoom(code, 'othello', o); else KNet.open('othello', o);
  }
  function otResume() { // the page was refreshed in an online game: check the saved game carefully, then rebuild it
    const s = KNet.takeState();
    if (!s || typeof s !== 'object' || (s.me !== 1 && s.me !== -1) || !Array.isArray(s.b) || s.b.length !== 64 || !s.b.every(v => v === 0 || v === 1 || v === -1)) return;
    if ((s.turn !== 1 && s.turn !== -1) || typeof s.over !== 'boolean' || !oia(s.last, -1, 63) || !oia(s.seqIn, 0, 1e6) || !oia(s.seqOut, 0, 1e6)) return;
    if (!Array.isArray(s.mine) || s.mine.length !== s.seqOut || !s.mine.every(i => oia(i, 0, 63))) return;
    othelloOnline(null, { me: s.me, b: s.b.slice(), turn: s.turn, over: s.over, last: s.last, seqIn: s.seqIn, seqOut: s.seqOut, mine: s.mine.slice() });
  }
  function othello() {
    if (!window.KNet) return othelloLocal();
    clearTimers(); if (otKeyH) removeEventListener('keydown', otKeyH); otKeyH = null; otNet = null; KNet.leave();
    (window.KNetGames = window.KNetGames || {}).othello = Object.assign(window.KNetGames.othello || {}, { name: 'Othello', emoji: '⚫', band: BAND, join: code => othelloOnline(code), resume: otResume });
    app.innerHTML = `<h1>Othello ⚫⚪</h1><div class="q">How do you want to play?</div>
      <div class="kk-modes"><button class="go" id="kk-mc" type="button">🤖 Play the computer</button><button class="go" id="kk-mf" type="button">👫 Play a friend online</button></div>
      <div class="q" style="${SM}">Playing a friend online needs no sign-up and has no chat. You share a short code.</div>`;
    root('kk-mc').onclick = othelloLocal; root('kk-mf').onclick = () => othelloOnline();
  }
  (window.KNetGames = window.KNetGames || {}).othello = Object.assign(window.KNetGames.othello || {}, { name: 'Othello', emoji: '⚫', band: BAND, join: null });

  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🔢', 'Futoshiki', 'Latin square with < and >', '#4c6ef5', futoshiki],
    ['🔐', 'Cryptarithm', 'Letters are secret digits', '#e8590c', crypt],
    ['🚗', 'Rush Hour', 'Slide cars, free the red one', '#e03131', rush],
    ['⚫', 'Othello', 'Beat the computer', '#2b8a3e', othello],
  ]);
})();
