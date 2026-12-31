// Kids Fun Zone, age band 4 (13 to 14), extra games: Nonogram, Sokoban, Word guess, Code breaker.
(function () {
  const BAND = 4;
  if (!document.getElementById('kj-css')) {
    const st = document.createElement('style'); st.id = 'kj-css';
    st.textContent = `
.kj-ins{font-size:clamp(15px,3.6vw,21px);font-weight:700;color:#444;margin:4px auto 8px;max-width:640px}
.kj-msg{font-size:clamp(18px,4.5vw,26px);font-weight:800;color:#c2255c;min-height:1.4em;margin:4px}
.kj-pill{font:inherit;font-weight:800;font-size:clamp(15px,4vw,20px);border:0;border-radius:16px;padding:8px 14px;margin:3px;background:#364fc7;color:#fff;cursor:pointer;box-shadow:0 4px 0 #0003}
.kj-pill.on{background:#e8590c}
.kj-nt{border-collapse:separate;border-spacing:2px;margin:8px auto;user-select:none}
.kj-nt td{padding:0}
.kj-nt .rc{text-align:right;padding-right:6px;font-weight:800;font-size:clamp(12px,3.4vw,18px);color:#364fc7;white-space:nowrap}
.kj-nt .cc{vertical-align:bottom;text-align:center;font-weight:800;font-size:clamp(12px,3.4vw,18px);color:#364fc7;line-height:1.15;padding-bottom:4px}
.kj-nc{width:clamp(26px,7.5vw,44px);height:clamp(26px,7.5vw,44px);background:#fff;border:2px solid #adb5bd;border-radius:5px;cursor:pointer;display:flex;align-items:center;justify-content:center;font-weight:800;color:#e03131;font-size:clamp(14px,4vw,24px)}
.kj-nc.f{background:#364fc7;border-color:#2b3f9e}.kj-nc.cur{outline:4px solid #f59f00;z-index:1}
.kj-nc.m3{border-right-width:4px}.kj-nc.b3{border-bottom-width:4px}
.kj-sk{display:grid;gap:0;margin:8px auto;width:max-content;max-width:100%}
.kj-sc{width:clamp(28px,8vw,48px);height:clamp(28px,8vw,48px);display:flex;align-items:center;justify-content:center;font-size:clamp(20px,6vw,34px);border-radius:6px}
.kj-sc.fl{background:#e9ecef}.kj-sc.gl{background:#fff3bf}.kj-sc.wl{background:#495057}
.kj-wr{display:flex;gap:5px;justify-content:center;margin:5px 0}
.kj-wt{width:clamp(44px,13vw,60px);height:clamp(44px,13vw,60px);display:flex;align-items:center;justify-content:center;border:3px solid #adb5bd;border-radius:8px;background:#fff;font-weight:800;font-size:clamp(24px,7vw,34px);text-transform:uppercase}
.kj-wt.g,.kj-wk.g{background:#2f9e44;border-color:#2f9e44;color:#fff}.kj-wt.y,.kj-wk.y{background:#f59f00;border-color:#f59f00;color:#fff}.kj-wt.x,.kj-wk.x{background:#868e96;border-color:#868e96;color:#fff}
.kj-wk{font:inherit;font-weight:800;font-size:clamp(14px,4vw,20px);min-width:clamp(26px,7.8vw,40px);height:clamp(38px,10vw,48px);border:0;border-radius:7px;background:#dee2e6;cursor:pointer;margin:2px;text-transform:uppercase;padding:0 4px}
.kj-mr{display:flex;align-items:center;gap:6px;justify-content:center;margin:4px 0}
.kj-mp{width:clamp(36px,10vw,50px);height:clamp(36px,10vw,50px);border-radius:50%;border:3px solid #adb5bd;background:#f1f3f5;color:#fff;font-weight:800;font-size:clamp(16px,4.5vw,24px);display:flex;align-items:center;justify-content:center;font-family:inherit;padding:0;cursor:pointer}
.kj-fb{display:grid;grid-template-columns:repeat(2,14px);gap:3px;margin-left:6px}
.kj-fb i{width:14px;height:14px;border-radius:50%;background:#dee2e6;display:block}.kj-fb i.k{background:#212529}.kj-fb i.w{background:#fff;border:2px solid #212529;box-sizing:border-box}
`;
    document.head.appendChild(st);
  }
  const slots = {};
  const bind = (key, rootId, fn) => {
    if (slots[key]) window.removeEventListener('keydown', slots[key]);
    const h = e => { if (!document.getElementById(rootId)) { window.removeEventListener('keydown', h); slots[key] = null; return; } fn(e); };
    slots[key] = h; window.addEventListener('keydown', h);
  };
  const later = (f, ms) => timers.push(setTimeout(f, ms));

  // PURE-BEGIN
  function lineOpts(clue, known) {
    const n = known.length, out = [];
    const rec = (b, pos, arr) => {
      if (b === clue.length) { for (let i = pos; i < n; i++) if (known[i] === 1) return; out.push(arr.concat(new Array(n - pos).fill(0))); return; }
      const L = clue[b]; let rest = 0; for (let k = b + 1; k < clue.length; k++) rest += clue[k] + 1;
      for (let s = pos; s + L + rest <= n; s++) {
        let ok = true; for (let i = pos; i < s; i++) if (known[i] === 1) { ok = false; break; }
        if (!ok) break;
        for (let i = s; i < s + L; i++) if (known[i] === 0) { ok = false; break; }
        if (!ok) continue;
        const a = arr.concat(new Array(s - pos).fill(0), new Array(L).fill(1)); let np = s + L;
        if (b < clue.length - 1) { if (known[np] === 1) continue; a.push(0); np++; }
        rec(b + 1, np, a);
      }
    };
    rec(0, 0, []); return out;
  }
  const runs = line => { const r = []; let c = 0; line.forEach(v => { if (v === 1) c++; else { if (c) r.push(c); c = 0; } }); if (c) r.push(c); return r; };
  const colOf = (g, j) => g.map(r => r[j]);
  function nonoSolvable(rc, cc, n) { // pure line logic: true if the clues alone fix every cell (so the solution is unique)
    const g = Array.from({ length: n }, () => new Array(n).fill(-1));
    for (let ch = true; ch;) {
      ch = false;
      for (let t = 0; t < 2 * n; t++) {
        const isRow = t < n, k = isRow ? t : t - n, known = isRow ? g[k].slice() : colOf(g, k);
        const opts = lineOpts(isRow ? rc[k] : cc[k], known); if (!opts.length) return false;
        for (let i = 0; i < n; i++) { if (known[i] !== -1) continue; const v = opts[0][i]; if (opts.every(o => o[i] === v)) { if (isRow) g[k][i] = v; else g[i][k] = v; ch = true; } }
      }
    }
    return g.every(r => r.every(v => v !== -1));
  }
  function makeNono(n, rndf) {
    for (let tries = 0; tries < 3000; tries++) {
      const sol = Array.from({ length: n }, () => Array.from({ length: n }, () => rndf() < 0.58 ? 1 : 0));
      const rc = sol.map(runs), cc = sol[0].map((_, j) => runs(colOf(sol, j)));
      if (rc.some(r => !r.length) || cc.some(r => !r.length)) continue;
      if (nonoSolvable(rc, cc, n)) return { sol, rc, cc };
    }
    return null;
  }
  function wordScore(guess, ans) { // 'g' right place, 'y' elsewhere, 'x' absent; repeated letters handled
    const res = new Array(5).fill('x'), left = {};
    for (let i = 0; i < 5; i++) { if (guess[i] === ans[i]) res[i] = 'g'; else left[ans[i]] = (left[ans[i]] || 0) + 1; }
    for (let i = 0; i < 5; i++) if (res[i] === 'x' && left[guess[i]] > 0) { res[i] = 'y'; left[guess[i]]--; }
    return res;
  }
  function codeScore(code, guess) { // [right colour and place, right colour wrong place]
    let k = 0; const cc = {}, gc = {};
    code.forEach((c, i) => { if (c === guess[i]) k++; else { cc[c] = (cc[c] || 0) + 1; gc[guess[i]] = (gc[guess[i]] || 0) + 1; } });
    let w = 0; for (const c in gc) w += Math.min(gc[c], cc[c] || 0);
    return [k, w];
  }
  const SOKO = [
    ['#####', '#@$.#', '#####'],
    ['######', '#    #', '# $@.#', '#  $ #', '#  . #', '######'],
    ['####', '# .#', '#  ###', '#*@  #', '#  $ #', '#  ###', '####'],
    ['########', '#      #', '# .**$@#', '#      #', '#####  #', '    ####'],
    ['  ####', '###  ####', '#     $ #', '# #  #$ #', '# . .#@ #', '#########'],
    [' #######', ' #     #', ' # .$. #', '## $@$ ##', '#  .$.  #', '#       #', '#########'],
  ];
  function sokoParse(rows) {
    const w = Math.max(...rows.map(r => r.length)), walls = new Set(), goals = new Set(), boxes = new Set(); let p = 0;
    rows.forEach((r, y) => { for (let x = 0; x < w; x++) { const c = r[x] || ' ', i = y * w + x;
      if (c === '#') walls.add(i); if (c === '.' || c === '*' || c === '+') goals.add(i); if (c === '$' || c === '*') boxes.add(i); if (c === '@' || c === '+') p = i; } });
    return { w, h: rows.length, walls, goals, boxes, p };
  }
  function sokoMove(L, s, d) { // d: [dx,dy]; returns new state {p, boxes} or null if blocked
    const w = L.w, x = s.p % w + d[0], y = Math.floor(s.p / w) + d[1];
    if (x < 0 || x >= w || y < 0 || y >= L.h) return null;
    const t = y * w + x; if (L.walls.has(t)) return null;
    const boxes = new Set(s.boxes);
    if (boxes.has(t)) {
      const bx = x + d[0], by = y + d[1]; if (bx < 0 || bx >= w || by < 0 || by >= L.h) return null;
      const b = by * w + bx; if (L.walls.has(b) || boxes.has(b)) return null;
      boxes.delete(t); boxes.add(b);
    }
    return { p: t, boxes };
  }
  const sokoWon = (L, s) => [...s.boxes].every(b => L.goals.has(b));
  function sokoSolve(L, cap) { // BFS, returns number of moves or -1
    const key = s => s.p + ':' + [...s.boxes].sort((a, b) => a - b).join(','), start = { p: L.p, boxes: L.boxes };
    const seen = new Set([key(start)]); let q = [start], depth = 0;
    while (q.length && seen.size < (cap || 3e6)) {
      const nq = [];
      for (const s of q) { if (sokoWon(L, s)) return depth;
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = sokoMove(L, s, d); if (!n) continue; const k = key(n); if (!seen.has(k)) { seen.add(k); nq.push(n); } } }
      q = nq; depth++;
    }
    return -1;
  }
  // PURE-END

  // ---------- 1. Nonogram ----------
  function nonogram() {
    clearTimers(); const N = 8; let g = makeNono(N, Math.random), st, cx = 0, cy = 0, cross = false, done = false;
    const fresh = () => { g = makeNono(N, Math.random); st = Array.from({ length: N }, () => new Array(N).fill(0)); done = false; cx = cy = 0; draw(); };
    const draw = () => {
      app.innerHTML = `<h1>🖼️ Nonogram</h1><div class="kj-ins">Numbers tell how many squares in a row are filled. Find the hidden picture! Arrows move, Space fills, X crosses out.</div>
      <div id="kj-nono"><table class="kj-nt"><tr><td></td>${g.cc.map(c => `<td class="cc">${(c.length ? c : [0]).join('<br>')}</td>`).join('')}</tr>
      ${g.rc.map((r, y) => `<tr><td class="rc">${r.join(' ')}</td>${g.cc.map((_, x) => `<td><div class="kj-nc${x % 4 === 3 && x < N - 1 ? ' m3' : ''}${y % 4 === 3 && y < N - 1 ? ' b3' : ''}" data-x="${x}" data-y="${y}"></div></td>`).join('')}</tr>`).join('')}</table>
      <button class="kj-pill" id="kj-md">${cross ? '✖ Cross mode' : '✏️ Fill mode'}</button><button class="kj-pill" id="kj-new">🔄 New picture</button><div class="kj-msg" id="kj-m"></div></div>`;
      $('#kj-md').onclick = () => { cross = !cross; $('#kj-md').textContent = cross ? '✖ Cross mode' : '✏️ Fill mode'; };
      $('#kj-new').onclick = fresh;
      app.querySelectorAll('.kj-nc').forEach(c => { c.onclick = e => { cx = +c.dataset.x; cy = +c.dataset.y; mark(e.shiftKey || cross ? 2 : 1); }; c.oncontextmenu = e => { e.preventDefault(); cx = +c.dataset.x; cy = +c.dataset.y; mark(2); }; });
      paint();
    };
    const paint = () => app.querySelectorAll('.kj-nc').forEach(c => { const x = +c.dataset.x, y = +c.dataset.y, v = st[y][x];
      c.className = c.className.replace(/ ?\b(f|cur)\b/g, '') + (v === 1 ? ' f' : '') + (x === cx && y === cy && !done ? ' cur' : ''); c.textContent = v === 2 ? '✖' : ''; });
    const mark = v => { if (done) return; st[cy][cx] = st[cy][cx] === v ? 0 : v; paint(); check(); };
    const check = () => {
      const ok = g.rc.every((r, y) => runs(st[y].map(v => v === 1 ? 1 : 0)).join() === r.join()) && g.cc.every((c, x) => runs(colOf(st, x).map(v => v === 1 ? 1 : 0)).join() === c.join());
      if (ok) { done = true; paint(); $('#kj-m').textContent = '🎉 Picture found!'; win('You found the picture!'); later(fresh, 2800); }
    };
    st = Array.from({ length: N }, () => new Array(N).fill(0)); draw();
    bind('n', 'kj-nono', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
      if (d) { e.preventDefault(); cx = (cx + d[0] + N) % N; cy = (cy + d[1] + N) % N; paint(); }
      else if (k === ' ' || k === 'Enter') { e.preventDefault(); mark(1); } else if (k === 'x' || k === 'X' || k === 'z' || k === 'Z') mark(2);
    });
  }

  // ---------- 2. Sokoban ----------
  function sokoban() {
    clearTimers(); let lv = 0, L, s, hist, done;
    const load = () => { L = sokoParse(SOKO[lv]); s = { p: L.p, boxes: L.boxes }; hist = []; done = false; draw(); };
    const draw = () => {
      let cells = ''; for (let i = 0; i < L.w * L.h; i++) {
        const wl = L.walls.has(i), bx = s.boxes.has(i), gl = L.goals.has(i), me = s.p === i;
        cells += `<div class="kj-sc ${wl ? 'wl' : gl ? 'gl' : 'fl'}">${wl ? '' : me ? '🤖' : bx ? (gl ? '✅' : '📦') : gl ? '⭕' : ''}</div>`;
      }
      app.innerHTML = `<h1>📦 Box pusher</h1><div class="kj-ins">Push every 📦 onto a ⭕. You can only push, never pull! Arrows or WASD move, U undoes, R restarts.</div>
      <div id="kj-sok"><div class="kj-sm" style="font-weight:800">Level ${lv + 1} of ${SOKO.length} &nbsp; Moves: ${hist.length}</div>
      <div class="kj-sk" style="grid-template-columns:repeat(${L.w},auto)">${cells}</div>
      <button class="kj-pill" id="kj-u">↩️ Undo</button><button class="kj-pill" id="kj-r">🔁 Restart</button><button class="kj-pill" id="kj-pv">◀</button><button class="kj-pill" id="kj-nx">▶</button><div class="kj-msg">${done ? '🎉 Solved!' : ''}</div>
      <div><button class="kj-pill" data-d="0,-1">⬆️</button></div><div><button class="kj-pill" data-d="-1,0">⬅️</button><button class="kj-pill" data-d="0,1">⬇️</button><button class="kj-pill" data-d="1,0">➡️</button></div></div>`;
      $('#kj-u').onclick = undo; $('#kj-r').onclick = load; $('#kj-pv').onclick = () => { lv = (lv + SOKO.length - 1) % SOKO.length; load(); }; $('#kj-nx').onclick = () => { lv = (lv + 1) % SOKO.length; load(); };
      app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => step(b.dataset.d.split(',').map(Number)));
    };
    const undo = () => { if (done || !hist.length) return; s = hist.pop(); draw(); };
    const step = d => {
      if (done) return; const n = sokoMove(L, s, d); if (!n) { beep([200]); return; }
      hist.push(s); s = n; done = sokoWon(L, s); draw();
      if (done) { win('Level solved!'); later(() => { lv = (lv + 1) % SOKO.length; load(); }, 2800); }
    };
    load();
    bind('s', 'kj-sok', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
      const d = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] }[k];
      if (d) { e.preventDefault(); step(d); } else if (k === 'u') undo(); else if (k === 'r') load();
    });
  }

  // ---------- 3. Word guess ----------
  const WORDS5 = ('about above actor adult after again agree ahead alarm album alive allow alone along angry apple april arrow aside asked awake award aware badge baker beach beard beast begin being below bench birth black blade blame blank blind block blood board boast bonus bound brain brave bread break brick bride brief bring broad brown brush build bunch cabin candy carry catch cause chain chair chalk charm chart chase cheap check cheek cheer chess chest chief child chill choir civil claim class clean clear clerk click cliff climb clock close cloth cloud clown coach coast color count court cover crack craft crane crash crazy cream crowd crown crush curve daily dance dealt death debut delay depth dirty dozen draft drain drama dream dress drift drink drive eager early earth eight elbow empty enjoy enter equal error event every exact extra faint fairy faith false fancy fault feast fence fever field fifth fight final flame flash fleet float flood floor flour fluid focus force forth found frame fresh front frost fruit funny ghost giant given glass globe glory grace grade grain grand grant grape grass great green greet grill group guard guess guest guide habit happy heart heavy hello honey horse hotel house human humor ideal image inbox index inner input issue ivory jelly jewel joint judge juice jumbo kayak knife knock label large laser later laugh layer learn least leave lemon level light limit linen liver lobby local logic loose lucky lunch magic major maple march match maybe mayor meant medal media melon mercy metal meter might minor mixed model money month moral motor mount mouse mouth movie music nerve never newly night noble noise north novel nurse ocean offer often olive onion opera orbit order other outer owner paint panel paper party pasta patch pause peace pearl phone photo piano piece pilot pitch pizza place plain plane plant plate plaza point polar pound power press price pride prime print prize proof proud pulse punch pupil queen quest quick quiet quite radio raise range rapid ratio reach ready relax reply rider ridge right rival river roast robot rocky rough round route royal rural salad sauce scale scare scene scope score scout sense serve seven shade shake shape share sharp sheep sheet shelf shell shift shine shirt shoes shoot shore short shout sight silly since sixth skate skill sleep slice slide small smart smile smoke snack snake solar solid solve sound south space spare speak speed spell spend spice spike spoon sport spray squad stack staff stage stair stamp stand start state steam steel steep stick still stone stood store storm story strip study stuff style sugar suite sunny super sweet swift swing sword table taste teach thank theme thick thing think third three throw thumb tiger tight timer title toast today tooth topic torch total touch tough tower toxic trace track trade trail train treat trend trial tribe trick truck truly trust truth twice uncle under union unity until upper upset urban usual valid value video virus visit vital vivid voice waste watch water wheel where which while white whole whose width woman world worry worth would wound write wrong young youth zebra').split(' ');
  const WORDS_BY = {
    3: 'ant arm bag bat bay bed bee big bit bow box bug bus cab can cap car cat cow cry cup cut dad day den dig dip dog dot dry ear egg eye fan fig fit fly fog fox fun gap gem gum hat hen hop hot hug hut ice ink jam jar jaw jet joy key kid kit lap leg lid lip log lot map mat mix mop mud nap net nod nut oak oil old owl pad pan pea pen pet pie pig pin pit pot ram rat ray red rib rod row rug run sad sea sew shy sip sit sky sum sun tag tan tap ten tie tin tip toe top toy tub van vet wag wax way web wet wig win yes zip zoo'.split(' '),
    4: 'ball band bank barn bear beat bell bike bird blue boat bone book boot bowl cake calm camp card care cave city clap clay clip coat cold cook cool corn crab crow cube dark dawn deer desk dish dive door drum duck dust farm fast fish flag flat foot fork frog game gate gift goat gold hair hand hill hold home hope horn jump kind king kite lake lamp leaf lion list lock luck milk moon nest nine nose pace park path pear pink play pond rain read ring road rock roof room rose sand seed ship shoe sing skip slow snow sock song star swim tail team tent tree tuna wall wave wind wing wolf wood yard year zero zone fire food fall farm girl glad grow hawk idea jazz keep lend mail nice open pail rice sail soap tiger'.split(' ').filter(w => w.length === 4),
    5: WORDS5,
    6: 'animal basket beach bridge bright butter button candle carrot castle cherry circle clever cookie corner cotton dinner doctor dragon engine famous farmer flower forest friend garden ginger golden guitar hammer  island jacket jungle kitten ladder  letter little market monkey mother  orange pencil pepper pillow planet pocket  rabbit rocket school shadow silver simple spider spring square summer sunset target ticket tunnel turtle window winter yellow zipper'.split(' ').filter(w => /^[a-z]{6}$/.test(w)),
    7: 'balloon blanket cabbage captain chicken  compass   dolphin   feather  holiday journey kitchen lantern monster morning   pancake picture  popcorn present rainbow      sunrise  thunder traffic trumpet tractor  village          pumpkin penguin dancing diamond cricket brother crayons fishing   kingdom machine  mystery     '.split(' ').filter(w => /^[a-z]{7}$/.test(w))
  };
  WORDS_BY[3] = [...new Set(WORDS_BY[3])]; WORDS_BY[4] = [...new Set(WORDS_BY[4])];
  function wordGame() {
    clearTimers(); let ans, rows, cur, done, keys, L = 5, WL = WORDS5;
    const lvl = () => window.KLevel ? KLevel.get('Word guess') : 1;
    const hardLen = () => { try { const v = +localStorage.getItem('kz.wlen'); return v >= 5 && v <= 7 ? v : 5; } catch (e) { return 5; } };
    const fresh = () => { const lv = lvl(); L = lv === 0 ? 3 : lv === 1 ? 4 : hardLen(); WL = WORDS_BY[L]; ans = pick(WL); rows = []; cur = ''; done = false; keys = {}; draw(); };
    const draw = (msg) => {
      let h = ''; for (let r = 0; r < 6; r++) { const sc = rows[r] ? wordScore(rows[r], ans) : null, w = rows[r] || (r === rows.length ? cur : '');
        h += `<div class="kj-wr">${Array.from({ length: L }, (_, i) => i).map(i => `<div class="kj-wt ${sc ? sc[i] : ''}">${w[i] || ''}</div>`).join('')}</div>`; }
      const kb = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((row, i) => `<div>${i === 2 ? '<button class="kj-wk" data-k="Enter">⏎</button>' : ''}${[...row].map(c => `<button class="kj-wk ${keys[c] || ''}" data-k="${c}">${c}</button>`).join('')}${i === 2 ? '<button class="kj-wk" data-k="Backspace">⌫</button>' : ''}</div>`).join('');
      const lp = lvl() === 2 ? `<div class="kl-lv" id="kj-wl">${[5, 6, 7].map(n => `<button type="button" data-n="${n}"${n === L ? ' class="on"' : ''}>${n} letters</button>`).join('')}</div>` : '';
      app.innerHTML = `<h1>🔤 Word guess</h1>${window.KLevel ? KLevel.html('Word guess', ['Easy: 3 letters', 'Medium: 4 letters', 'Hard: 5-7 letters']) : ''}${lp}<div class="kj-ins">Guess the secret ${L}-letter word in 6 tries. 🟩 right spot, 🟨 wrong spot, grey: not in the word. Type, then press Enter.</div>
      <div id="kj-word">${h}<div class="kj-msg">${msg || ''}</div>${kb}<button class="kj-pill" id="kj-new">🔄 New word</button></div>`;
      $('#kj-new').onclick = fresh;
      if (window.KLevel) KLevel.wire(app, 'Word guess', fresh);
      app.querySelectorAll('#kj-wl button').forEach(b => { b.onclick = () => { try { localStorage.setItem('kz.wlen', b.dataset.n); } catch (e) {} fresh(); }; });
      app.querySelectorAll('.kj-wk').forEach(b => { b.onmousedown = e => e.preventDefault(); b.onclick = () => key(b.dataset.k); });
    };
    const key = k => {
      if (done) return;
      if (k === 'Backspace') cur = cur.slice(0, -1);
      else if (k === 'Enter') {
        if (cur.length < L) return draw('Need ' + L + ' letters');
        if (L === 5 && !WL.includes(cur)) return draw('Not in my word list');
        const sc = wordScore(cur, ans), rank = { x: 0, y: 1, g: 2 };
        [...cur].forEach((c, i) => { if (!keys[c] || rank[sc[i]] > rank[keys[c]]) keys[c] = sc[i]; });
        rows.push(cur); const g = cur; cur = '';
        if (g === ans) { done = true; draw('🎉 You got it!'); win('You got the word!'); later(fresh, 2800); }
        else if (rows.length === 6) { done = true; draw('The word was ' + ans.toUpperCase()); later(fresh, 3800); }
        else draw();
        return;
      } else if (/^[a-z]$/.test(k) && cur.length < L) cur += k;
      draw();
    };
    fresh();
    bind('w', 'kj-word', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
      if (k === 'Enter' || k === 'Backspace') { e.preventDefault(); key(k); } else if (/^[a-zA-Z]$/.test(k)) key(k.toLowerCase()); });
  }

  // ---------- 4. Code breaker ----------
  const PEGS = ['#e03131', '#f08c00', '#2f9e44', '#1971c2', '#9c36b5', '#0b7285'];
  function codeBreaker() {
    clearTimers(); let code, rows, cur, done; const LV = window.KLevel ? KLevel.get('Code breaker') : 1, LEN = [3, 4, 5][LV], NC = [4, 6, 6][LV], IDX = Array.from({ length: LEN }, (_, i) => i);
    const fresh = () => { code = IDX.map(() => rnd(NC)); rows = []; cur = []; done = false; draw(); };
    const peg = (c, id) => `<div class="kj-mp" style="${c === undefined ? '' : 'background:' + PEGS[c] + ';border-color:' + PEGS[c]}">${c === undefined ? '' : c + 1}</div>`;
    const draw = msg => {
      const fb = sc => `<div class="kj-fb">${IDX.map(i => `<i class="${i < sc[0] ? 'k' : i < sc[0] + sc[1] ? 'w' : ''}"></i>`).join('')}</div>`;
      const hist = rows.map(r => `<div class="kj-mr">${r.g.map(c => peg(c)).join('')}${fb(r.s)}</div>`).join('');
      const now = done ? '' : `<div class="kj-mr">${IDX.map(i => peg(cur[i])).join('')}</div>`;
      app.innerHTML = `<h1>🔐 Code breaker</h1>${window.KLevel ? KLevel.html('Code breaker', ['Easy: 3 pegs, 4 colours', 'Medium: 4 pegs, 6 colours', 'Hard: 5 pegs, 6 colours']) : ''}<div class="kj-ins">Crack the secret code of ${LEN} colours (colours can repeat). ⚫ = right colour in the right place, ⚪ = right colour, wrong place. 10 tries. Keys 1-${NC}, Backspace, Enter.</div>
      <div id="kj-cb">${hist}${now}<div class="kj-msg">${msg || ''}</div>
      <div>${PEGS.slice(0, NC).map((c, i) => `<button class="kj-mp" style="display:inline-flex;background:${c};border-color:${c};margin:3px" data-c="${i}">${i + 1}</button>`).join('')}</div>
      <button class="kj-pill" data-a="b">⌫</button><button class="kj-pill" data-a="e">✔ Check</button><button class="kj-pill" data-a="n">🔄 New code</button><div class="kj-sm" style="font-weight:800">Try ${Math.min(rows.length + 1, 10)} of 10</div></div>`;
      if (window.KLevel) KLevel.wire(app, 'Code breaker', codeBreaker);
      app.querySelectorAll('[data-c]').forEach(b => { b.onmousedown = e => e.preventDefault(); b.onclick = () => add(+b.dataset.c); });
      app.querySelectorAll('[data-a]').forEach(b => { b.onmousedown = e => e.preventDefault(); b.onclick = () => ({ b: back, e: submit, n: fresh })[b.dataset.a](); });
    };
    const add = c => { if (done || cur.length >= LEN) return; cur.push(c); draw(); };
    const back = () => { if (done) return; cur.pop(); draw(); };
    const submit = () => {
      if (done) return; if (cur.length < LEN) return draw('Pick ' + LEN + ' colours');
      const s = codeScore(code, cur); rows.push({ g: cur, s }); cur = [];
      if (s[0] === LEN) { done = true; draw('🎉 Code cracked!'); win('You cracked the code!'); later(fresh, 2800); }
      else if (rows.length === 10) { done = true; draw('The code was ' + code.map(c => c + 1).join(' ')); later(fresh, 3800); }
      else draw();
    };
    fresh();
    bind('c', 'kj-cb', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
      if (/^[1-9]$/.test(k) && +k <= NC) add(+k - 1); else if (k === 'Backspace') { e.preventDefault(); back(); } else if (k === 'Enter') { e.preventDefault(); submit(); } });
  }

  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🖼️', 'Nonogram', 'Number clues hide a picture', '#364fc7', nonogram],
    ['📦', 'Box pusher', 'Push boxes onto the goals', '#e8590c', sokoban],
    ['🔤', 'Word guess', 'Find the secret word', '#2f9e44', wordGame],
    ['🔐', 'Code breaker', 'Crack the colour code', '#9c36b5', codeBreaker],
  ]);
})();
