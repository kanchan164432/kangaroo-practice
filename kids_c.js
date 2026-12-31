// Kids Fun Zone, ages 9-12 (band 3): Sudoku 4x4, Tower of Hanoi, Fractions, Maze runner, Trivia.
(function () {
  const BAND = 3;
  { const st = document.createElement('style');
    st.textContent = `.kc-b{font:inherit;font-size:clamp(22px,6vw,34px);font-weight:700;border:0;border-radius:16px;min-width:clamp(48px,13vw,66px);padding:8px 10px;margin:4px;background:#5f7dff;color:#fff;box-shadow:0 5px 0 #0003;cursor:pointer}
.kc-b:active{transform:translateY(4px);box-shadow:0 1px 0 #0003}
.kc-b.alt{background:#868e96}
.kc-hint{font-size:clamp(16px,3.6vw,22px);color:#495057;margin:4px 8px}
.kc-sud{display:grid;grid-template-columns:repeat(4,1fr);width:min(88vw,340px);margin:10px auto;border:4px solid #343a40;border-radius:10px;overflow:hidden;background:#fff}
.kc-c{aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:clamp(30px,9vw,52px);font-weight:700;border:1px solid #adb5bd;cursor:pointer;color:#1971c2}
.kc-c.fx{color:#212529;background:#e9ecef}.kc-c.r1{border-right:3px solid #343a40}.kc-c.b1{border-bottom:3px solid #343a40}
.kc-c.sel{background:#ffe066}.kc-c.bad{color:#e03131;background:#ffe3e3}
.kc-pegs{display:flex;justify-content:center;gap:clamp(6px,3vw,24px);margin:14px auto;max-width:640px}
.kc-peg{flex:1;height:clamp(170px,40vw,240px);display:flex;flex-direction:column-reverse;align-items:center;padding-bottom:6px;border-radius:14px;background:#fff;position:relative;cursor:pointer;box-shadow:0 5px 0 #0002;border:4px solid #fff}
.kc-peg:before{content:"";position:absolute;bottom:0;width:10px;height:100%;background:#8d6e63;border-radius:6px;z-index:0}
.kc-peg.sel{border-color:#ffd43b}
.kc-peg b{position:absolute;top:2px;left:8px;color:#868e96;font-size:18px}
.kc-d{height:clamp(22px,5vw,32px);border-radius:12px;margin-top:3px;z-index:1;box-shadow:0 2px 0 #0003}
.kc-d.up{transform:translateY(-14px);outline:3px solid #ffd43b}
.kc-mz{display:grid;margin:10px auto;border:3px solid #343a40;background:#fff;width:max-content}
.kc-m{display:flex;align-items:center;justify-content:center;box-sizing:border-box;border:0 solid #343a40}
.kc-pad{display:grid;grid-template-columns:repeat(3,auto);justify-content:center;gap:2px}
.kc-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:10px;max-width:640px;margin:10px auto}
.kc-o{font:inherit;font-size:clamp(18px,4.5vw,26px);font-weight:700;border:0;border-radius:18px;padding:14px 10px;background:#5f7dff;color:#fff;box-shadow:0 5px 0 #0003;cursor:pointer}
.kc-o.ok{background:#2f9e44}.kc-o.no{background:#e03131}`;
    document.head.appendChild(st); }

  // Run fn on keydown while the game root #id is on screen; removes itself when it leaves (token guards re-entry).
  function onKeys(id, fn) {
    const tok = String(Math.random()), r = document.getElementById(id); r.dataset.tok = tok;
    const h = e => { const el = document.getElementById(id); if (!el || el.dataset.tok !== tok) return removeEventListener('keydown', h);
      if (e.ctrlKey || e.metaKey || e.altKey) return; fn(e); };
    addEventListener('keydown', h);
  }
  const shk = el => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); timers.push(setTimeout(() => el.classList.remove('shake'), 450)); };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;

  // ---------- 1. Sudoku 4x4 ----------
  function sudokuSolutions(g, limit) {   // count solutions of a 4x4 grid (0 = empty), stop at limit
    const i = g.indexOf(0); if (i < 0) return 1;
    const r = Math.floor(i / 4), c = i % 4; let n = 0;
    for (let d = 1; d <= 4 && n < limit; d++) {
      let ok = true;
      for (let k = 0; k < 4; k++) if (g[r * 4 + k] === d || g[k * 4 + c] === d) ok = false;
      const br = r - r % 2, bc = c - c % 2;
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) if (g[(br + a) * 4 + bc + b] === d) ok = false;
      if (ok) { g[i] = d; n += sudokuSolutions(g, limit - n); g[i] = 0; }
    }
    return n;
  }
  function sudokuMake() {
    const rows = shuffle([0, 1]).concat(shuffle([2, 3])), cols = shuffle([0, 1]).concat(shuffle([2, 3]));
    if (rnd(2)) rows.push(...rows.splice(0, 2)); if (rnd(2)) cols.push(...cols.splice(0, 2));
    const dig = shuffle([1, 2, 3, 4]), sol = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) sol.push(dig[(2 * (rows[r] % 2) + Math.floor(rows[r] / 2) + cols[c]) % 4]);
    const puz = sol.slice(); let removed = 0; const want = 8 + rnd(3);
    for (const i of shuffle([...Array(16).keys()])) { if (removed >= want) break;
      const v = puz[i]; puz[i] = 0; if (sudokuSolutions(puz.slice(), 2) === 1) removed++; else puz[i] = v; }
    return { sol, puz };
  }
  function sudoku() {
    clearTimers();
    app.innerHTML = `<h1>Sudoku 🔲</h1><div class="kc-hint">Fill every row, column and 2x2 box with 1 2 3 4. Arrows move, keys 1-4 type, Backspace erases.</div><div id="kc-sud" class="kc-sud"></div><div id="kc-sp"></div>`;
    let P, cur, sel, done;
    const draw = () => {
      $('#kc-sud').innerHTML = cur.map((v, i) => { const r = Math.floor(i / 4), c = i % 4;
        return `<div class="kc-c${P.puz[i] ? ' fx' : ''}${c === 1 ? ' r1' : ''}${r === 1 ? ' b1' : ''}${i === sel ? ' sel' : ''}${v && v !== P.sol[i] ? ' bad' : ''}" data-i="${i}">${v || ''}</div>`; }).join('');
      document.querySelectorAll('#kc-sud .kc-c').forEach(el => el.onclick = () => { if (!done) { sel = +el.dataset.i; draw(); } });
    };
    const put = d => { if (done || P.puz[sel]) return; cur[sel] = d; draw();
      if (cur.every((v, i) => v === P.sol[i])) { done = true; win('You solved the puzzle!'); timers.push(setTimeout(round, 2500)); } else if (d && d !== P.sol[sel]) beep([200, 160]); };
    const round = () => { P = sudokuMake(); cur = P.puz.slice(); sel = cur.findIndex(v => !v); done = false; draw(); };
    $('#kc-sp').innerHTML = [1, 2, 3, 4].map(d => `<button class="kc-b" data-d="${d}">${d}</button>`).join('') + `<button class="kc-b alt" data-d="0">⌫</button>`;
    document.querySelectorAll('#kc-sp .kc-b').forEach(b => b.onclick = () => put(+b.dataset.d));
    if (window.KAuto) KAuto.make({ host: '#kc-sp', step: () => { if (done || !P) return done ? 'stop' : false; const i = cur.findIndex((v, k) => v !== P.sol[k]); if (i < 0) return false; sel = i; put(P.sol[i]); return true; } });
    onKeys('kc-sud', e => {
      if (/^[1-4]$/.test(e.key)) return put(+e.key);
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') { e.preventDefault(); return put(0); }
      const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
      if (d && !done) { e.preventDefault(); const r = Math.floor(sel / 4) + d[0], c = sel % 4 + d[1]; if (r >= 0 && r < 4 && c >= 0 && c < 4) { sel = r * 4 + c; draw(); } }
    });
    round();
  }

  // ---------- 2. Tower of Hanoi ----------
  function hanoi() {
    clearTimers(); const LV = window.KLevel ? KLevel.get('Tower of Hanoi') : 0, n = [3, 5, 7][LV], min = Math.pow(2, n) - 1;
    const pegs = [[...Array(n).keys()].map(i => n - i), [], []]; let hold = -1, moves = 0, done = false;
    app.innerHTML = `<h1>Tower of Hanoi 🗼</h1>${window.KLevel ? KLevel.html('Tower of Hanoi', ['Easy: 3 discs', 'Medium: 5 discs', 'Hard: 7 discs']) : ''}<div class="kc-hint">Move all discs to the 3rd peg. Only a smaller disc can sit on a bigger one. Click a peg or press 1 2 3.</div>
      <div class="q" id="kc-hn"></div><div class="kc-pegs" id="kc-hp"></div>`;
    if (window.KLevel) KLevel.wire(app, 'Tower of Hanoi', hanoi);
    const draw = () => {
      $('#kc-hn').textContent = `Moves: ${moves}   Best possible: ${min}   Discs: ${n}`;
      $('#kc-hp').innerHTML = pegs.map((p, i) => `<div class="kc-peg${i === hold ? ' sel' : ''}" data-p="${i}"><b>${i + 1}</b>${p.map((d, k) =>
        `<div class="kc-d${i === hold && k === p.length - 1 ? ' up' : ''}" style="width:${30 + d * 60 / n}%;background:${COLORS[d % 8]}"></div>`).join('')}</div>`).join('');
      document.querySelectorAll('#kc-hp .kc-peg').forEach(el => el.onclick = () => tap(+el.dataset.p));
    };
    const tap = i => {
      if (done) return;
      if (hold < 0) { if (pegs[i].length) { hold = i; beep([440]); draw(); } else shk(document.querySelectorAll('.kc-peg')[i]); return; }
      if (i === hold) { hold = -1; draw(); return; }
      const d = pegs[hold][pegs[hold].length - 1], t = pegs[i];
      if (t.length && t[t.length - 1] < d) { beep([200, 160]); shk(document.querySelectorAll('.kc-peg')[i]); return; }
      t.push(pegs[hold].pop()); hold = -1; moves++; beep([523]); draw();
      if (pegs[2].length === n) { done = true; win(moves === min ? 'Perfect! The fewest moves!' : 'You moved the tower!');
        timers.push(setTimeout(() => hanoi(), 2500)); }
    };
    onKeys('kc-hp', e => { if (/^[1-3]$/.test(e.key)) tap(+e.key - 1); });
    draw();
    const hnNext = (k, t) => { const at = pegs.findIndex(p => p.includes(k)); if (at === t) return k > 1 ? hnNext(k - 1, t) : null;
      const o = 3 - at - t; if (k > 1 && ![...Array(k - 1).keys()].every(i => pegs[o].includes(i + 1))) return hnNext(k - 1, o); return [at, t]; };
    if (window.KAuto) KAuto.make({ host: app, step: () => { if (done) return 'stop'; const m = hnNext(n, 2); if (!m) return false; if (hold >= 0) tap(hold); tap(m[0]); tap(m[1]); return true; } });
  }

  // ---------- 3. Fractions and percent ----------
  const frac = (a, b) => `${a}/${b}`;
  function distinctNums(ans, spread, fmt) {   // 4 distinct positive numbers including ans
    const s = new Set([ans]); let guard = 0;
    while (s.size < 4 && guard++ < 200) { const x = ans + (rnd(2 * spread + 1) - spread); if (x > 0 && x !== ans) s.add(x); }
    for (let x = 1; s.size < 4; x++) s.add(ans + x);
    return shuffle([...s]).map(fmt);
  }
  function fracQuestion(lv) {
    const t = lv === 0 ? pick([1, 2]) : lv === 2 ? pick([0, 3, 4, 5]) : rnd(6);
    if (t === 0) { const p = pick([10, 20, 25, 50, 75, 5, 30, 40]); let n; do { n = (1 + rnd(20)) * 20; } while ((n * p) % 100);
      const a = n * p / 100; return { q: `What is ${p}% of ${n}?`, a: String(a), o: distinctNums(a, Math.max(4, Math.round(a / 3)), String) }; }
    if (t === 1) { const b = pick([2, 3, 4, 5, 6, 8, 10]), a = 1 + rnd(b - 1), n = b * (2 + rnd(8)), r = n / b * a;
      return { q: `What is ${frac(a, b)} of ${n}?`, a: String(r), o: distinctNums(r, Math.max(4, Math.round(r / 3)), String) }; }
    if (t === 2) { let a, b, c, d; do { b = 2 + rnd(9); d = 2 + rnd(9); a = 1 + rnd(b - 1); c = 1 + rnd(d - 1); } while (a * d === b * c);
      const A = frac(a, b), B = frac(c, d); return { q: 'Which fraction is bigger?', a: a * d > b * c ? A : B, o: shuffle([A, B]) }; }
    if (t === 3) { let p, q; do { q = 2 + rnd(8); p = 1 + rnd(q - 1); } while (gcd(p, q) !== 1); const k = 2 + rnd(4);
      const outs = new Set([frac(p, q)]); let g = 0; while (outs.size < 4 && g++ < 300) { const qq = 2 + rnd(9), pp = 1 + rnd(qq - 1);
        if (gcd(pp, qq) === 1 && pp * q !== p * qq) outs.add(frac(pp, qq)); }
      return { q: `Simplify ${frac(p * k, q * k)}`, a: frac(p, q), o: shuffle([...outs]) }; }
    if (t === 4) { const d = pick([2, 4, 5, 10, 20, 25]), n = 1 + rnd(d - 1), r = n * 100 / d;
      return { q: `Write ${frac(n, d)} as a percent`, a: r + '%', o: distinctNums(r, 15, x => x + '%') }; }
    let d, a, b; do { d = 5 + rnd(8); a = 1 + rnd(d - 2); b = 1 + rnd(d - 1 - a); } while (gcd(a + b, d) !== 1 || a + b >= d);
    const s = a + b, outs = new Set([frac(s, d)]);
    [frac(s, 2 * d), frac(s + 1, d), frac(s - 1, d), frac(a * b, d), frac(s + 2, d), frac(s, d + 1)].forEach(x => { if (outs.size < 4 && !x.startsWith('0/')) outs.add(x); });
    return { q: `${frac(a, d)} + ${frac(b, d)} = ?`, a: frac(s, d), o: shuffle([...outs]) };
  }
  function fractions() {
    clearTimers();
    app.innerHTML = `<h1>Fractions ➗</h1>${window.KLevel ? KLevel.html('Fractions', ['Easy: parts and bigger', 'Medium: a mix', 'Hard: percent and simplify']) : ''}<div class="card" style="cursor:default"><div class="q" id="kc-fq"></div></div><div class="choices" id="ch"></div>`;
    const Q = fracQuestion(window.KLevel ? KLevel.get('Fractions') : undefined); if (window.KLevel) KLevel.wire(app, 'Fractions', fractions); $('#kc-fq').textContent = Q.q;
    choices(Q.a, Q.o, '', fractions);
    document.querySelectorAll('#ch .tile').forEach(b => { b.style.width = 'auto'; b.style.aspectRatio = 'auto'; b.style.padding = '14px 22px'; b.style.fontSize = 'clamp(24px,6vw,38px)'; });
  }

  // ---------- 4. Maze runner ----------
  function mazeMake(n) {   // perfect maze, recursive backtracker; w[i] = {N,E,S,W}, 1 = wall
    const w = Array.from({ length: n * n }, () => ({ N: 1, E: 1, S: 1, W: 1 })), seen = new Set([0]), st = [0];
    const D = [['N', 0, -1, 'S'], ['E', 1, 0, 'W'], ['S', 0, 1, 'N'], ['W', -1, 0, 'E']];
    while (st.length) { const i = st[st.length - 1], x = i % n, y = Math.floor(i / n);
      const nb = D.filter(d => { const nx = x + d[1], ny = y + d[2]; return nx >= 0 && ny >= 0 && nx < n && ny < n && !seen.has(ny * n + nx); });
      if (!nb.length) { st.pop(); continue; }
      const d = pick(nb), j = (y + d[2]) * n + x + d[1]; w[i][d[0]] = 0; w[j][d[3]] = 0; seen.add(j); st.push(j); }
    return w;
  }
  function maze(n) {
    clearTimers(); n = n || [7, 9, 13][window.KLevel ? KLevel.get('Maze runner') : 1];
    app.innerHTML = `<h1>Maze runner 🌀</h1>${window.KLevel ? KLevel.html('Maze runner', ['Easy: small maze', 'Medium', 'Hard: big maze']) : ''}<div class="kc-hint">Reach the 🏁 with the arrow keys (or the buttons). Size ${n}x${n}.</div><div id="kc-mz" class="kc-mz"></div>
      <div class="kc-pad"><span></span><button class="kc-b" data-k="ArrowUp">▲</button><span></span><button class="kc-b" data-k="ArrowLeft">◀</button><button class="kc-b" data-k="ArrowDown">▼</button><button class="kc-b" data-k="ArrowRight">▶</button></div>`;
    const W = mazeMake(n), cs = Math.max(18, Math.min(34, Math.floor(Math.min(innerWidth - 80, 480) / n))); let pos = 0, done = false;
    const mz = $('#kc-mz'); mz.style.gridTemplateColumns = `repeat(${n},${cs}px)`;
    const draw = () => { mz.innerHTML = W.map((c, i) => `<div class="kc-m" style="width:${cs}px;height:${cs}px;font-size:${Math.round(cs * .72)}px;border-width:${c.N ? 2 : 0}px ${c.E ? 2 : 0}px ${c.S ? 2 : 0}px ${c.W ? 2 : 0}px">${i === pos ? '🧑' : i === n * n - 1 ? '🏁' : ''}</div>`).join(''); };
    const go = k => { if (done) return; const d = { ArrowUp: ['N', 0, -1], ArrowRight: ['E', 1, 0], ArrowDown: ['S', 0, 1], ArrowLeft: ['W', -1, 0] }[k]; if (!d) return;
      if (W[pos][d[0]]) { beep([180]); return; }
      pos += d[1] + d[2] * n; beep([300 + (pos % 5) * 40]); draw();
      if (pos === n * n - 1) { done = true; win('You found the way out!'); timers.push(setTimeout(() => maze(Math.min(15, n + 2)), 2500)); } };
    if (window.KLevel) KLevel.wire(app, 'Maze runner', () => maze());
    document.querySelectorAll('.kc-pad .kc-b').forEach(b => b.onclick = () => go(b.dataset.k));
    onKeys('kc-mz', e => { if (e.key.startsWith('Arrow')) { e.preventDefault(); go(e.key); } });
    draw();
  }

  // ---------- 5. Trivia ----------
  const FACTS = [   // [question, correct, wrong1, wrong2, wrong3]
    ['Which planet is closest to the Sun?', 'Mercury', 'Venus', 'Earth', 'Mars'],
    ['Which is the largest planet in our solar system?', 'Jupiter', 'Saturn', 'Neptune', 'Earth'],
    ['Which planet is called the Red Planet?', 'Mars', 'Venus', 'Mercury', 'Jupiter'],
    ['How many planets are in our solar system?', '8', '7', '9', '10'],
    ['What is the name of Earth\'s natural satellite?', 'The Moon', 'Phobos', 'Titan', 'The Sun'],
    ['Who was the first person to walk on the Moon?', 'Neil Armstrong', 'Yuri Gagarin', 'John Glenn', 'Isaac Newton'],
    ['Which planet is famous for its bright rings?', 'Saturn', 'Mars', 'Mercury', 'Earth'],
    ['What is at the centre of our solar system?', 'The Sun', 'The Moon', 'Earth', 'Jupiter'],
    ['What is the name of the galaxy we live in?', 'The Milky Way', 'Andromeda', 'Whirlpool', 'Sombrero'],
    ['What kind of object is the Sun?', 'A star', 'A planet', 'A moon', 'A comet'],
    ['Which is the largest animal in the world?', 'Blue whale', 'African elephant', 'Giraffe', 'Great white shark'],
    ['Which is the fastest land animal?', 'Cheetah', 'Lion', 'Horse', 'Elephant'],
    ['Which mammal lays eggs?', 'Platypus', 'Dolphin', 'Kangaroo', 'Rabbit'],
    ['What is a baby kangaroo called?', 'Joey', 'Cub', 'Pup', 'Calf'],
    ['How many legs does a spider have?', '8', '6', '10', '4'],
    ['How many legs does an insect have?', '6', '4', '8', '10'],
    ['Which is the tallest animal in the world?', 'Giraffe', 'Elephant', 'Camel', 'Horse'],
    ['Which of these birds cannot fly?', 'Penguin', 'Eagle', 'Owl', 'Parrot'],
    ['What does a caterpillar turn into?', 'A butterfly', 'A beetle', 'A bee', 'A spider'],
    ['Dolphins are what kind of animal?', 'Mammals', 'Fish', 'Reptiles', 'Birds'],
    ['What do bees make?', 'Honey', 'Milk', 'Silk', 'Butter'],
    ['Which is the largest ocean on Earth?', 'Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean'],
    ['On which continent is the Sahara Desert?', 'Africa', 'Asia', 'South America', 'Australia'],
    ['What is the capital of France?', 'Paris', 'Rome', 'Madrid', 'Berlin'],
    ['What is the capital of Japan?', 'Tokyo', 'Seoul', 'Beijing', 'Kyoto'],
    ['What is the capital of India?', 'New Delhi', 'Mumbai', 'Kolkata', 'Chennai'],
    ['How many continents are there?', '7', '5', '6', '8'],
    ['Which is the highest mountain above sea level?', 'Mount Everest', 'K2', 'Kilimanjaro', 'Mont Blanc'],
    ['What is the capital of Australia?', 'Canberra', 'Sydney', 'Melbourne', 'Perth'],
    ['Which is the coldest continent?', 'Antarctica', 'Africa', 'Europe', 'Australia'],
    ['In which country are the pyramids of Giza?', 'Egypt', 'Mexico', 'India', 'Peru'],
    ['What is the capital of the United States?', 'Washington, D.C.', 'New York', 'Los Angeles', 'Chicago'],
    ['Which country is shaped like a boot?', 'Italy', 'Spain', 'Greece', 'France'],
    ['At what temperature does water freeze?', '0°C', '10°C', '50°C', '100°C'],
    ['At what temperature does water boil at sea level?', '100°C', '60°C', '80°C', '150°C'],
    ['Which gas do plants take in to make their food?', 'Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium'],
    ['Which gas do people need to breathe to live?', 'Oxygen', 'Helium', 'Hydrogen', 'Neon'],
    ['How many bones does an adult human have?', '206', '106', '300', '150'],
    ['What is H2O more commonly called?', 'Water', 'Salt', 'Air', 'Sugar'],
    ['What force pulls things down towards the Earth?', 'Gravity', 'Magnetism', 'Friction', 'Wind'],
    ['What is the hardest natural substance?', 'Diamond', 'Gold', 'Iron', 'Quartz'],
    ['How many colours are in a rainbow?', '7', '5', '6', '8'],
    ['What did the ancient Egyptians build as tombs for their kings?', 'Pyramids', 'Castles', 'Windmills', 'Lighthouses'],
    ['Who wrote Romeo and Juliet?', 'William Shakespeare', 'Charles Dickens', 'Mark Twain', 'Roald Dahl'],
    ['Which scientist is famous for the laws of gravity and motion?', 'Isaac Newton', 'Thomas Edison', 'Galileo', 'Marie Curie'],
    ['What did the Wright brothers build and fly?', 'An airplane', 'A car', 'A submarine', 'A telephone'],
    ['Who painted the Mona Lisa?', 'Leonardo da Vinci', 'Pablo Picasso', 'Vincent van Gogh', 'Claude Monet'],
    ['In which year did India become independent?', '1947', '1935', '1950', '1962'],
    ['In which year did the Titanic sink?', '1912', '1905', '1920', '1931'],
  ];
  function trivia() {
    clearTimers();
    app.innerHTML = `<h1>Trivia 🌍</h1><div class="kc-hint">10 questions. Click an answer or press 1 2 3 4. Score 8 or more to win a star!</div><div id="kc-tv"></div>`;
    const Q = shuffle(FACTS).slice(0, 10); let i = 0, score = 0, locked = false, end = false;
    const show = () => {
      end = false; locked = false; const f = Q[i], o = shuffle(f.slice(1));
      $('#kc-tv').innerHTML = `<div class="card" style="cursor:default"><div class="kc-hint">Question ${i + 1} of 10 &nbsp; ⭐ ${score}</div><div class="q">${f[0]}</div></div>
        <div class="kc-opts">${o.map((t, k) => `<button class="kc-o" data-t="${t.replace(/"/g, '&quot;')}">${k + 1}. ${t}</button>`).join('')}</div>`;
      document.querySelectorAll('#kc-tv .kc-o').forEach(b => b.onclick = () => pickA(b));
    };
    const pickA = b => { if (locked) return; locked = true; const f = Q[i], ok = b.dataset.t === f[1];
      b.classList.add(ok ? 'ok' : 'no');
      if (ok) { score++; beep([660, 880]); } else { beep([200, 160]); document.querySelectorAll('#kc-tv .kc-o').forEach(x => { if (x.dataset.t === f[1]) x.classList.add('ok'); }); }
      timers.push(setTimeout(() => { i++; i < 10 ? show() : finish(); }, ok ? 900 : 1800)); };
    const finish = () => { end = true; const good = score >= 8;
      $('#kc-tv').innerHTML = `<div class="card" style="cursor:default"><div class="huge">${score}/10</div><div class="q">${good ? 'Brilliant! You are a trivia star!' : 'Good try! Get 8 to win a star.'}</div></div><button class="go" id="kc-again">Play again</button>`;
      $('#kc-again').onclick = trivia; if (good) win('Brilliant! ' + score + ' out of 10!'); };
    onKeys('kc-tv', e => {
      if (end && (e.key === ' ' || e.key === 'Enter')) return trivia();
      if (!end && /^[1-4]$/.test(e.key)) { const b = document.querySelectorAll('#kc-tv .kc-o')[+e.key - 1]; if (b) pickA(b); } });
    show();
  }

  window.KG = window.KG || {};
  window.KG[BAND] = (window.KG[BAND] || []).concat([
    ['🔲', 'Sudoku 4x4', 'Fill the grid with 1 to 4', '#1971c2', sudoku],
    ['🗼', 'Tower of Hanoi', 'Move the discs to peg 3', '#e8590c', () => hanoi()],
    ['➗', 'Fractions', 'Fractions and percent', '#9c36b5', fractions],
    ['🌀', 'Maze runner', 'Find the way out', '#2f9e44', () => maze()],
    ['🌍', 'Trivia', '10 fun facts, win at 8', '#0c8599', trivia],
  ]);
})();
