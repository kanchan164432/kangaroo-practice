(function () {
  const BAND = 3;
  { const st = document.createElement('style');
    st.textContent = `.ki-b{display:grid;gap:4px;background:#1c4fb5;padding:8px;border-radius:18px;max-width:420px;margin:8px auto;box-shadow:0 6px 0 #0003}
.ki-c{aspect-ratio:1;border-radius:50%;background:#fff;transition:background .2s}
.ki-cols{display:grid;gap:4px;grid-template-columns:repeat(7,1fr);max-width:420px;margin:6px auto 0;padding:0 8px}
.ki-col{font:inherit;font-size:clamp(18px,5vw,26px);border:0;border-radius:12px;background:#ffd43b;padding:6px 0;cursor:pointer;box-shadow:0 4px 0 #0003}
.ki-col:disabled{opacity:.4}
.ki-key{font:inherit;font-size:clamp(18px,5vw,26px);width:clamp(34px,9.5vw,52px);height:clamp(40px,11vw,56px);border:0;border-radius:12px;margin:3px;background:#fff;box-shadow:0 4px 0 #0003;cursor:pointer}
.ki-key.ok{background:#8ce99a}.ki-key.no{background:#ffc9c9;opacity:.6}
.ki-w{font-size:clamp(30px,9vw,54px);letter-spacing:.12em;font-weight:800;margin:8px 0;word-break:break-all}
.ki-f{display:grid;gap:2px;max-width:380px;margin:8px auto;padding:6px;background:#fff;border-radius:14px;box-shadow:0 6px 0 #0003}
.ki-f i{aspect-ratio:1;border-radius:4px;transition:background .25s}
.ki-pal{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:8px}
.ki-pal button{font:inherit;font-size:clamp(20px,6vw,30px);font-weight:700;color:#fff;border:0;border-radius:16px;width:clamp(46px,13vw,64px);height:clamp(46px,13vw,64px);box-shadow:0 5px 0 #0003;cursor:pointer}
.ki-in{font:inherit;font-size:clamp(28px,8vw,44px);text-align:center;width:min(90%,420px);border:4px solid #7048e8;border-radius:20px;padding:8px;user-select:text;-webkit-user-select:text}
.ki-svg{max-width:300px;width:80%;height:auto}`;
    document.head.appendChild(st); }
  // one keydown listener per game, removed as soon as its root element is gone
  const onKeys = (rootId, fn) => { const h = e => { if (!document.getElementById(rootId)) return window.removeEventListener('keydown', h); if (e.ctrlKey || e.metaKey || e.altKey) return; fn(e); }; window.addEventListener('keydown', h); };
  const later = (f, ms) => timers.push(setTimeout(f, ms));

  // ---------- Connect 4 ----------
  const R = 6, C = 7;
  const c4drop = (b, c, p) => { for (let r = R - 1; r >= 0; r--) if (!b[r * C + c]) { b[r * C + c] = p; return r; } return -1; };
  function c4win(b) {
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const p = b[r * C + c]; if (!p) continue;
      for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const cells = []; for (let k = 0; k < 4; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr >= R || cc < 0 || cc >= C || b[rr * C + cc] !== p) break; cells.push(rr * C + cc); } if (cells.length === 4) return cells; } }
    return null;
  }
  function c4ai(b) {
    const ok = []; for (let c = 0; c < C; c++) if (!b[c]) ok.push(c);
    const tryWin = p => ok.find(c => { const t = b.slice(); c4drop(t, c, p); return c4win(t); });
    let m = tryWin(2); if (m === undefined) m = tryWin(1);
    if (m !== undefined) return m;
    const humanCanWin = t => { for (let d = 0; d < C; d++) if (!t[d]) { const u = t.slice(); c4drop(u, d, 1); if (c4win(u)) return true; } return false; };
    const safe = ok.filter(c => { const t = b.slice(); c4drop(t, c, 2); return !humanCanWin(t); });
    const pool = safe.length ? safe : ok, w = c => 4 - Math.abs(c - 3);
    const best = Math.max(...pool.map(w)); return pick(pool.filter(c => w(c) >= best - (Math.random() < .3 ? 1 : 0)));
  }
  let c4two = false;
  function connect4() {
    clearTimers(); const b = Array(R * C).fill(0); let busy = false, over = false, turn = 1; const two = c4two, nm = ['', two ? 'Player 1 🔴' : 'You 🔴', two ? 'Player 2 🟡' : 'Computer 🟡'];
    app.innerHTML = `<div id="ki-c4"><h1>Connect 4 🔴</h1><div class="items"><button class="pill ${two ? '' : 'on'}" data-m="0">🤖 vs Computer</button><button class="pill ${two ? 'on' : ''}" data-m="1">👥 2 players</button></div><div class="q">Get 4 in a row! Press 1 to 7 or tap a column.</div><div class="ki-cols">${[1, 2, 3, 4, 5, 6, 7].map(n => `<button class="ki-col" data-c="${n - 1}">${n}</button>`).join('')}</div><div class="ki-b" id="ki-bd" style="grid-template-columns:repeat(7,1fr)">${b.map(() => '<div class="ki-c"></div>').join('')}</div><div class="say" id="ki-s">${two ? 'Player 1 🔴 turn' : 'Your turn 🔴'}</div></div>`;
    app.querySelectorAll('[data-m]').forEach(x => x.onclick = () => { c4two = x.dataset.m === '1'; connect4(); });
    const cells = app.querySelectorAll('.ki-c'), say = t => $('#ki-s').textContent = t;
    const paint = () => b.forEach((p, i) => cells[i].style.background = p === 1 ? '#e03131' : p === 2 ? '#fcc419' : '#fff');
    const finish = () => { const w = c4win(b); if (!w && b.some(x => !x)) return false; over = true; w && w.forEach(i => cells[i].style.outline = '4px solid #2b8a3e');
      if (w && (two || b[w[0]] === 1)) { const p = b[w[0]]; say(two ? nm[p] + ' wins! 🎉' : 'You win! 🎉'); win(two ? nm[p] + ' wins!' : 'You win!'); later(connect4, 2600); } else { say(w ? 'Computer wins. Try again!' : 'A draw!'); later(connect4, 2600); } return true; };
    const play = c => { if (busy || over || b[c]) return; c4drop(b, c, turn); beep([turn === 1 ? 400 : 300]); paint(); if (finish()) return;
      if (two) { turn = 3 - turn; say(nm[turn] + ' turn'); return; }
      busy = true; say('Thinking... 🟡');
      later(() => { c4drop(b, c4ai(b), 2); beep([300]); paint(); busy = false; if (!finish()) say('Your turn 🔴'); }, 600); };
    app.querySelectorAll('.ki-col').forEach(x => x.onclick = () => play(+x.dataset.c));
    onKeys('ki-c4', e => { if (/^[1-7]$/.test(e.key)) play(+e.key - 1); });
  }

  // ---------- Hangman ----------
  const HW = { Animal: 'elephant giraffe penguin dolphin kangaroo butterfly crocodile hamster octopus squirrel leopard dinosaur'.split(' '), Food: 'pancake sandwich chocolate spaghetti pineapple strawberry broccoli popcorn pudding cucumber'.split(' '), Place: 'airport library mountain jungle volcano island castle desert harbour stadium'.split(' '), Thing: 'rocket bicycle umbrella telescope keyboard backpack lantern compass trumpet blanket'.split(' ') };
  function hangman() {
    clearTimers(); const cat = pick(Object.keys(HW)), word = pick(HW[cat]).toUpperCase(), got = new Set(), bad = new Set(); let over = false;
    const parts = ['😀', '👕', '💪', '💪', '🦵', '🦵'];
    app.innerHTML = `<div id="ki-hm"><h1>Hangman 🔤</h1><div class="q">Guess the ${cat} word. Type letters or tap them. 6 mistakes allowed.</div><div class="items" id="ki-hp"></div><div class="ki-w" id="ki-hw"></div><div id="ki-hk">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l => `<button class="ki-key" data-l="${l}">${l}</button>`).join('')}</div><div class="say" id="ki-hs"></div></div>`;
    const show = () => { $('#ki-hw').textContent = [...word].map(l => got.has(l) ? l : '_').join(' '); $('#ki-hp').textContent = '🪢' + parts.slice(0, bad.size).join('') + ' ' + '❤️'.repeat(6 - bad.size); };
    const guess = l => { if (over || got.has(l) || bad.has(l)) return; const k = app.querySelector(`[data-l="${l}"]`);
      if (word.includes(l)) { got.add(l); k.classList.add('ok'); beep([660]); } else { bad.add(l); k.classList.add('no'); beep([200]); }
      show();
      if ([...word].every(x => got.has(x))) { over = true; win('You got it!'); later(hangman, 2600); }
      else if (bad.size >= 6) { over = true; $('#ki-hs').textContent = 'The word was ' + word; speak('The word was ' + word); later(hangman, 3500); } };
    app.querySelectorAll('.ki-key').forEach(k => k.onclick = () => guess(k.dataset.l));
    onKeys('ki-hm', e => { if (/^[a-zA-Z]$/.test(e.key)) guess(e.key.toUpperCase()); });
    show();
  }

  // ---------- Flood it ----------
  const FC = ['#e03131', '#f08c00', '#2f9e44', '#1c7ed6', '#9c36b5', '#495057'], N = 9;
  const floodRegion = g => { const seen = new Set([0]), st = [0]; while (st.length) { const i = st.pop(), r = (i / N) | 0, c = i % N; for (const [a, d] of [[r > 0, -N], [r < N - 1, N], [c > 0, -1], [c < N - 1, 1]]) if (a && !seen.has(i + d) && g[i + d] === g[0]) { seen.add(i + d); st.push(i + d); } } return seen; };
  function floodMove(g, col) { const reg = floodRegion(g); reg.forEach(i => g[i] = col); }
  function floodGreedy(g0) { const g = g0.slice(); let n = 0; while (new Set(g).size > 1) { let bc = 0, bs = -1; for (let c = 0; c < FC.length; c++) { if (c === g[0]) continue; const t = g.slice(); floodMove(t, c); const s = floodRegion(t).size; if (s > bs) { bs = s; bc = c; } } floodMove(g, bc); n++; } return n; }
  function flood() {
    clearTimers(); const g = Array.from({ length: N * N }, () => rnd(6)), limit = floodGreedy(g) + 3; let left = limit, over = false;
    app.innerHTML = `<div id="ki-fl"><h1>Flood it 🌊</h1><div class="q">Fill the whole board with ONE colour. Pick colours (keys 1-6) to grow from the top-left corner.</div><div class="say" id="ki-fs"></div><div class="ki-f" style="grid-template-columns:repeat(${N},1fr)">${g.map(() => '<i></i>').join('')}</div><div class="ki-pal">${FC.map((c, i) => `<button style="background:${c}" data-k="${i}">${i + 1}</button>`).join('')}</div></div>`;
    const cells = app.querySelectorAll('.ki-f i'), paint = () => { g.forEach((c, i) => cells[i].style.background = FC[c]); $('#ki-fs').textContent = 'Moves left: ' + left; };
    const go = c => { if (over || c === g[0]) return; floodMove(g, c); left--; beep([300 + c * 60]); paint();
      if (new Set(g).size === 1) { over = true; win('You flooded it!'); later(flood, 2600); } else if (left <= 0) { over = true; $('#ki-fs').textContent = 'Out of moves. New board!'; later(flood, 2200); } };
    app.querySelectorAll('.ki-pal button').forEach(b => b.onclick = () => go(+b.dataset.k));
    onKeys('ki-fl', e => { if (/^[1-6]$/.test(e.key)) go(+e.key - 1); });
    paint();
  }

  // ---------- Geometry ----------
  function geoQ() {
    const t = rnd(5), a = 2 + rnd(8), b = 2 + rnd(7), u = 20, W = 220, H = 160; let svg, q, ans;
    const lab = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="16" fill="#33316b">${s}</text>`;
    const rect = (w, h) => `<rect x="30" y="30" width="${w * u}" height="${h * u}" fill="#a5d8ff" stroke="#1971c2" stroke-width="3"/>` + lab(30 + w * u / 2, 22, w) + lab(20, 34 + h * u / 2, h);
    if (t === 0) { q = 'What is the AREA of this rectangle?'; ans = a * b; svg = rect(a, b); }
    else if (t === 1) { q = 'What is the PERIMETER of this rectangle?'; ans = 2 * (a + b); svg = rect(a, b); }
    else if (t === 2) { const s = 2 + rnd(7); q = 'What is the AREA of this square?'; ans = s * s; svg = rect(s, s); }
    else if (t === 3) { const bb = 2 * (1 + rnd(5)), hh = 2 + rnd(7); q = 'What is the AREA of this right triangle?'; ans = bb * hh / 2; svg = `<polygon points="30,${30 + hh * u} ${30 + bb * u},${30 + hh * u} 30,30" fill="#ffd8a8" stroke="#e8590c" stroke-width="3"/>` + lab(30 + bb * u / 2, 46 + hh * u, bb) + lab(20, 34 + hh * u / 2, hh); }
    else { const w1 = 3 + rnd(4), h1 = 2 + rnd(3), w2 = 1 + rnd(w1 - 2), h2 = 1 + rnd(3); const ar = rnd(2) === 0; q = ar ? 'What is the AREA of this L-shape?' : 'What is the PERIMETER of this L-shape?';
      ans = ar ? w1 * h1 + w2 * h2 : 2 * (w1 + h1 + h2);
      svg = `<polygon points="30,30 ${30 + w1 * u},30 ${30 + w1 * u},${30 + h1 * u} ${30 + w2 * u},${30 + h1 * u} ${30 + w2 * u},${30 + (h1 + h2) * u} 30,${30 + (h1 + h2) * u}" fill="#b2f2bb" stroke="#2f9e44" stroke-width="3"/>` + lab(30 + w1 * u / 2, 22, w1) + lab(20, 34 + (h1 + h2) * u / 2, h1 + h2) + lab(30 + w1 * u + 14, 34 + h1 * u / 2, h1) + lab(30 + w2 * u + 14, 34 + (h1 + h2 / 2) * u, h2) + lab(30 + w2 * u / 2, 46 + (h1 + h2) * u, w2) + lab(30 + (w1 + w2) * u / 2, 24 + h1 * u, w1 - w2); }
    return { q, ans, svg: `<svg class="ki-svg" viewBox="0 0 ${W + 60} ${H + 80}">${svg}</svg>` };
  }
  function geometry() {
    clearTimers(); const g = geoQ(), opts = new Set([g.ans]); while (opts.size < 4) { const x = g.ans + rnd(13) - 6; if (x > 0) opts.add(x); }
    app.innerHTML = `<h1>Shape maths 📐</h1><div class="card" style="cursor:default">${g.svg}<div class="q">${g.q}</div><div class="q" style="font-size:.7em">Numbers are side lengths. Keys 1-4 pick an answer.</div></div><div class="choices" id="ch"></div>`;
    choices(g.ans, shuffle([...opts]), '', geometry);
  }

  // ---------- Typing race ----------
  const TW = 'jungle rocket planet bridge guitar monkey pencil window thunder pirate dragon puzzle castle garden yellow magnet cookie rabbit silver winter'.split(' ');
  function typing() {
    clearTimers(); const ws = shuffle(TW).slice(0, 8), key = 'kids.ki.type'; let i = 0, t0 = 0;
    app.innerHTML = `<div id="ki-ty"><h1>Typing race ⌨️</h1><div class="q">Type each word. 8 words, as fast as you can!</div><div class="card" style="cursor:default"><div class="ki-w" id="ki-tw"></div><input class="ki-in" id="ki-ti" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="type here"></div><div class="say" id="ki-ts"></div></div>`;
    const inp = $('#ki-ti'), best = +localStorage.getItem(key) || 0, show = () => { $('#ki-tw').textContent = ws[i]; $('#ki-ts').textContent = `Word ${i + 1} of 8` + (best ? ` | Best: ${best}s` : ''); };
    inp.focus(); show();
    inp.oninput = () => { if (!t0) t0 = Date.now(); const v = inp.value.toLowerCase().trim(); if (v === ws[i]) { inp.value = ''; beep([500 + i * 40]); i++;
      if (i >= 8) { const s = Math.round((Date.now() - t0) / 100) / 10; inp.disabled = true; let m = `Done in ${s} seconds!`; if (!best || s < best) { localStorage.setItem(key, s); m += ' New best!'; } $('#ki-ts').textContent = m; win(m); later(typing, 3500); } else show(); }
      else if (!ws[i].startsWith(v)) { inp.style.borderColor = '#e03131'; } else inp.style.borderColor = '#7048e8'; };
  }

  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🔴', 'Connect 4', 'Beat the computer', '#e03131', connect4],
    ['🔤', 'Hangman', 'Guess the secret word', '#7048e8', hangman],
    ['🌊', 'Flood it', 'One colour wins', '#1971c2', flood],
    ['📐', 'Shape maths', 'Area and perimeter', '#2f9e44', geometry],
    ['⌨️', 'Typing race', 'Type 8 words fast', '#e8590c', typing],
  ]);
})();
