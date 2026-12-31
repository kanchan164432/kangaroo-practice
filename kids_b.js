(function () {
  const BAND = 2;
  const st = document.createElement('style');
  st.textContent = `.kb-row{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:14px 0}
.kb-coin{width:clamp(60px,17vw,88px);aspect-ratio:1;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;font-size:clamp(18px,5vw,28px);box-shadow:inset -5px -5px 0 #0003,0 4px 0 #0003;border:4px solid #fff8;animation:pop .35s ease-out}
.kb-t{font:inherit;font-size:clamp(46px,13vw,80px);width:clamp(70px,20vw,110px);aspect-ratio:1;border:0;border-radius:24px;background:#fff;box-shadow:0 6px 0 #0003;cursor:pointer}
.kb-t:active{transform:translateY(5px)}
.kb-n{font:inherit;font-weight:800;font-size:clamp(30px,9vw,52px);width:clamp(64px,18vw,100px);aspect-ratio:1;border:0;border-radius:22px;color:#fff;box-shadow:0 6px 0 #0003;cursor:pointer}
.kb-n.used{opacity:.25;pointer-events:none}
.kb-ord{font-size:clamp(24px,6vw,38px);font-weight:700;min-height:1.4em;color:#e8590c}
.kb-g{display:grid;grid-template-columns:repeat(3,clamp(80px,24vw,130px));gap:10px;justify-content:center;margin:12px 0}
.kb-h{font:inherit;font-size:clamp(40px,12vw,70px);aspect-ratio:1;border:0;border-radius:50%;background:radial-gradient(#3b2a1a 55%,#8b5a2b 58%);box-shadow:0 6px 0 #0003;cursor:pointer;position:relative;color:#fff}
.kb-h small{position:absolute;right:8px;bottom:2px;font-size:14px;opacity:.6}
.kb-blank{display:inline-block;min-width:.7em;border-bottom:6px solid #e8590c;color:#e8590c}`;
  document.head.appendChild(st);
  const mine = id => document.getElementById(id);
  const seg = s => Array.from(new Intl.Segmenter().segment(s), x => x.segment);

  // ---------- 1. Coin counter ----------
  const COINS = [[1, 'penny', '#b5651d'], [5, 'nickel', '#868e96'], [10, 'dime', '#5c7cfa'], [25, 'quarter', '#495057'], [100, 'dollar', '#e8a200']];
  const fmt = c => c < 100 ? c + 'c' : '$' + (c / 100).toFixed(2);
  function coinRound(lv) {
    let cs, total; lv = lv === undefined ? 1 : lv; const cap = [100, 200, 300][lv];
    do { cs = Array.from({ length: [2 + rnd(2), 3 + rnd(4), 5 + rnd(4)][lv] }, () => pick(lv === 0 ? COINS.slice(0, 3) : COINS)); total = cs.reduce((s, c) => s + c[0], 0); } while (total >= cap || total < 6);
    const opts = [total];
    shuffle([5, -5, 10, -10, 25, -25, 1, -1, 15, 20]).forEach(d => { if (opts.length < 4 && total + d > 0 && total + d < cap && !opts.includes(total + d)) opts.push(total + d); });
    return { cs, total, opts: shuffle(opts.map(fmt)) };
  }
  function coins() {
    clearTimers(); const r = coinRound(window.KLevel ? KLevel.get('Coin counter') : 1);
    app.innerHTML = `<h1>Coin counter 🪙</h1>${window.KLevel ? KLevel.html('Coin counter', ['Easy: small coins', 'Medium', 'Hard: more coins']) : ''}<div class="q">Add up the coins. How much money?</div><div class="card"><div class="kb-row">${r.cs.map(c => `<div class="kb-coin" style="background:${c[2]}" title="${c[1]}">${c[0] < 100 ? c[0] + 'c' : '$1'}</div>`).join('')}</div></div><div class="choices" id="ch"></div>`;
    choices(fmt(r.total), r.opts, '', coins); if (window.KLevel) KLevel.wire(app, 'Coin counter', coins);
  }

  // ---------- 2. Odd one out ----------
  const CATS = [['fruits', '🍎🍌🍇🍓🍊🍉🍒'], ['animals', '🐶🐱🐮🐷🐑🐴🐸'], ['vehicles', '🚗🚌🚓🚑🚜🚲🚂'], ['tools', '🔨🔧🪚🪛🧰✂️'], ['sea creatures', '🐟🐙🦀🐬🐳🦈🐠'], ['vegetables', '🥕🌽🥦🍅🥔🧅🥒'], ['birds', '🦆🦉🐔🦅🦜🐧🦢'], ['sports things', '⚽🏀🏈🎾🏐⚾🏓'], ['clothes', '👕👖🧦🧢👗🧤🧣'], ['space things', '🌙⭐🪐☀️🚀☄️🛰️'], ['music things', '🎸🥁🎹🎺🎻🎤🎷'], ['insects', '🐝🦋🐞🐜🦗🐛🦟']].map(([n, s]) => [n, seg(s)]);
  const INTR = ['🍕', '🧸', '📚', '⏰', '🎁', '🕯️', '🪑', '🛏️', '🔑', '🎈', '🧲', '☂️'];
  function odd() {
    clearTimers(); const cat = pick(CATS), others = CATS.filter(c => c !== cat);
    const pool = [].concat(INTR, ...others.map(c => c[1])).filter(x => !cat[1].includes(x));
    const bad = pick(pool), row = shuffle(shuffle(cat[1]).slice(0, 3).concat(bad)), id = 'kb-odd' + Date.now();
    app.innerHTML = `<h1>Odd one out 🔍</h1><div class="q">Three of these are the same kind. Tap the odd one! (keys 1-4)</div><div class="card" id="${id}"><div class="kb-row">${row.map(e => `<button class="kb-t" data-e="${e}">${e}</button>`).join('')}</div></div>`;
    let done = false; const bs = [...document.querySelectorAll('#' + id + ' .kb-t')];
    const tap = b => { if (done || !b) return; if (b.dataset.e === bad) { done = true; win(); timers.push(setTimeout(odd, 2500)); } else { shakeEl(b); beep([200, 160]); } };
    bs.forEach(b => b.onclick = () => tap(b));
    const key = e => { if (!mine(id)) return removeEventListener('keydown', key); if (/^[1-4]$/.test(e.key)) tap(bs[+e.key - 1]); };
    addEventListener('keydown', key);
  }

  // ---------- 3. Missing letter ----------
  const MW = [['DOG', '🐶'], ['CAT', '🐱'], ['SUN', '☀️'], ['BUS', '🚌'], ['CAR', '🚗'], ['PIG', '🐷'], ['COW', '🐮'], ['HEN', '🐔'], ['BEE', '🐝'], ['FOX', '🦊'], ['OWL', '🦉'], ['BAT', '🦇'], ['EGG', '🥚'], ['CUP', '☕'], ['HAT', '🎩'], ['KEY', '🔑'], ['BED', '🛏️'], ['MOON', '🌙'], ['STAR', '⭐'], ['FISH', '🐟'], ['FROG', '🐸'], ['DUCK', '🦆'], ['BEAR', '🐻'], ['TREE', '🌳'], ['CAKE', '🍰'], ['BOOK', '📖'], ['SHIP', '🚢'], ['DRUM', '🥁'], ['BALL', '⚽'], ['LION', '🦁'], ['APPLE', '🍎'], ['TRAIN', '🚂'], ['HORSE', '🐴'], ['PIZZA', '🍕'], ['HOUSE', '🏠'], ['CLOCK', '⏰'], ['SNAKE', '🐍'], ['ROBOT', '🤖'], ['TIGER', '🐯'], ['PLANE', '✈️'], ['MONKEY', '🐵'], ['ORANGE', '🍊'], ['ROCKET', '🚀'], ['BANANA', '🍌'], ['FLOWER', '🌸']];
  function missing() {
    clearTimers(); const [w, p] = pick(MW), pos = rnd(w.length), L = w[pos], id = 'kb-ml' + Date.now();
    const opts = [L]; while (opts.length < 4) { const x = String.fromCharCode(65 + rnd(26)); if (!opts.includes(x)) opts.push(x); }
    const shown = [...w].map((c, i) => i === pos ? '<span class="kb-blank">&nbsp;</span>' : c).join(' ');
    app.innerHTML = `<h1>Missing letter ✏️</h1><div class="card" id="${id}"><div class="pic">${p}</div><div class="huge" style="font-size:clamp(50px,14vw,100px);letter-spacing:.1em">${shown}</div></div><div class="q">Type the missing letter, or tap it!</div><div class="choices" id="ch"></div>`;
    choices(L, shuffle(opts), '', missing); const ch = mine('ch'); let done = false;
    ch.addEventListener('click', e => { if (e.target.textContent === L) done = true; });
    const key = e => { if (!mine(id)) return removeEventListener('keydown', key); if (e.ctrlKey || e.metaKey || e.altKey || !/^[a-z]$/i.test(e.key) || done) return;
      const K = e.key.toUpperCase();
      if (K === L) { done = true; [...ch.children].find(b => b.textContent === L).click(); } else { beep([200, 160]); shakeEl([...ch.children].find(x => x.textContent === K) || mine(id)); } };
    addEventListener('keydown', key);
  }

  // ---------- 4. Number order ----------
  let nround = 0;
  function order() {
    clearTimers(); nround++; const LV = window.KLevel ? KLevel.get('Number order') : 1, n = [4, 5 + rnd(2), 7][LV], max = LV === 0 ? 20 : LV === 2 ? 999 : nround > 3 ? 999 : 99, asc = nround % 2 === 1, id = 'kb-no' + Date.now(), nums = new Set();
    while (nums.size < n) nums.add(1 + rnd(max));
    const arr = shuffle([...nums]), goal = [...nums].sort((a, b) => asc ? a - b : b - a); let next = 0;
    app.innerHTML = `<h1>Number order 🔢</h1>${window.KLevel ? KLevel.html('Number order', ['Easy: 4 small numbers', 'Medium', 'Hard: 7 big numbers']) : ''}<div class="q">Tap the numbers from <b>${asc ? 'smallest to biggest' : 'biggest to smallest'}</b>! (keys 1-${n} pick by position)</div><div class="card" id="${id}"><div class="kb-row" id="${id}t">${arr.map((v, i) => `<button class="kb-n" style="background:${COLORS[(i * 3) % 8]}">${v}</button>`).join('')}</div><div class="kb-ord" id="${id}o">&nbsp;</div></div>`;
    const bs = [...document.querySelectorAll('#' + id + 't .kb-n')], tap = i => { const b = bs[i]; if (!b || next >= n || b.classList.contains('used')) return;
      if (+b.textContent === goal[next]) { b.classList.add('used'); next++; beep([300 + next * 70]); mine(id + 'o').textContent = goal.slice(0, next).join(' → ');
        if (next === n) { win(); timers.push(setTimeout(order, 2500)); } } else { shakeEl(b); beep([200, 160]); } };
    bs.forEach((b, i) => b.onclick = () => tap(i)); if (window.KLevel) KLevel.wire(app, 'Number order', order);
    const key = e => { if (!mine(id)) return removeEventListener('keydown', key); if (/^[1-7]$/.test(e.key)) tap(+e.key - 1); };
    addEventListener('keydown', key);
  }

  // ---------- 5. Whack-a-mole ----------
  function mole() {
    clearTimers(); const id = 'kb-mo' + Date.now(), LV = window.KLevel ? KLevel.get('Whack-a-mole') : 0, UP = [1000, 800, 600][LV], BK = 'kids.bestMole' + (LV ? '.' + LV : ''), best = +localStorage.getItem(BK) || 0;
    app.innerHTML = `<h1>Whack-a-mole 🐹</h1>${window.KLevel ? KLevel.html('Whack-a-mole', ['Easy: slow moles', 'Medium', 'Hard: quick moles']) : ''}<div class="q">Hit the mole when it pops up! Click it, or press keys 1-9 (like a keypad).</div><div class="say" id="${id}s">Press start!</div><div class="kb-g" id="${id}"></div><div><button class="go" id="${id}b" style="font-size:28px;padding:12px 30px">▶ Start</button> <span class="q">Best: ${best}</span></div>`;
    const g = mine(id), hs = []; let score = 0, left = 0, up = -1, on = false, tok = 0, tick = 0;
    for (let i = 0; i < 9; i++) { const h = document.createElement('button'); h.className = 'kb-h'; h.innerHTML = `<span></span><small>${7 - 3 * Math.floor(i / 3) + i % 3}</small>`; h.onclick = () => hit(i); g.appendChild(h); hs.push(h); }
    const show = () => { const s = mine(id + 's'); if (s && on) s.textContent = `⏱ ${left}   ⭐ ${score}`; };
    const hide = () => { if (up >= 0) hs[up].firstChild.textContent = ''; up = -1; };
    function hit(i) { if (!on) return; if (i === up) { hide(); tok++; score++; beep([600, 800]); show(); timers.push(setTimeout(pop, 250)); } else beep([160]); }
    function pop() { if (!on || !mine(id)) return; hide(); let k; do { k = rnd(9); } while (k === up); up = k; hs[k].firstChild.textContent = '🐹'; const my = ++tok;
      timers.push(setTimeout(() => { if (my !== tok || !on) return; hide(); timers.push(setTimeout(pop, 250 + rnd(250))); }, UP)); }
    function end() { on = false; tok++; hide(); const s = mine(id + 's'); if (!s) return;
      if (score > best) { localStorage.setItem(BK, score); s.textContent = `New best: ${score}! 🏆`; win('New best score!'); } else { s.textContent = `Time up! Score: ${score}`; beep([300, 250, 200]); }
      const b = mine(id + 'b'); b.textContent = '▶ Again'; b.style.display = ''; b.onclick = mole; }
    mine(id + 'b').onclick = e => { on = true; score = 0; left = 30; e.target.style.display = 'none'; show(); pop();
      tick = setInterval(() => { if (!mine(id)) return clearInterval(tick); left--; show(); if (left <= 0) { clearInterval(tick); end(); } }, 1000); timers.push(tick); };
    if (window.KLevel) KLevel.wire(app, 'Whack-a-mole', mole);
    const key = e => { if (!mine(id)) return removeEventListener('keydown', key); if (/^[1-9]$/.test(e.key)) { const k = +e.key - 1; hit(6 - 3 * Math.floor(k / 3) + k % 3); } };
    addEventListener('keydown', key);
  }

  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🪙', 'Coin counter', 'Add up the money', '#f08c00', coins],
    ['🔍', 'Odd one out', 'Which one does not fit?', '#7048e8', odd],
    ['✏️', 'Missing letter', 'Finish the word', '#e64980', missing],
    ['🔢', 'Number order', 'Smallest to biggest', '#1c7ed6', order],
    ['🐹', 'Whack-a-mole', '30 seconds, hit them all', '#2f9e44', mole],
  ]);
})();
