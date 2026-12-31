(function () {
  'use strict';
  if (!document.getElementById('kw-css')) {
    const s = document.createElement('style'); s.id = 'kw-css';
    s.textContent = `
.kw-g{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;max-width:340px;margin:8px auto;background:#fff;border-radius:20px;padding:8px;box-shadow:0 6px 0 #0002}
.kw-c{font:inherit;font-size:clamp(28px,9vw,46px);aspect-ratio:1;border:3px solid transparent;border-radius:14px;background:#f1f3f5;cursor:pointer;padding:0;line-height:1}
.kw-c.kw-f{border-color:#2f9e44;background:#d3f9d8}
.kw-sv{display:block;width:min(100%,360px);margin:8px auto;background:#fff;border-radius:24px;box-shadow:0 6px 0 #0002}
.kw-r{fill:#fff;stroke:#33316b;stroke-width:3;stroke-linejoin:round;cursor:pointer}
.kw-r:focus,.kw-r.kw-sel{outline:none;stroke:#e8590c;stroke-width:6}
.kw-pal{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}
.kw-sw{width:44px;height:44px;border-radius:50%;border:4px solid #fff;box-shadow:0 3px 0 #0003;cursor:pointer;padding:0}
.kw-sw.on{outline:5px solid #33316b}
.kw-b{font:inherit;font-size:clamp(18px,5vw,24px);border:0;border-radius:22px;padding:10px 20px;margin:4px;background:#ffb84d;color:#33316b;box-shadow:0 5px 0 #0003;cursor:pointer}
.kw-b:active{transform:translateY(4px);box-shadow:0 1px 0 #0003}
.kw-t .choices .tile{width:auto;min-width:120px;max-width:100%;aspect-ratio:auto;padding:16px 18px;font-size:clamp(18px,5vw,26px)}
.kw-arena{font-size:clamp(50px,16vw,96px);display:flex;justify-content:center;align-items:center;gap:14px;margin:8px 0;min-height:1.2em}
.kw-arena small{font-size:.3em;opacity:.6}
.kw-rb{font:inherit;font-size:clamp(40px,13vw,72px);width:clamp(86px,27vw,130px);border:0;border-radius:26px;background:#fff;box-shadow:0 7px 0 #0003;cursor:pointer;margin:6px;padding:6px 0 4px;line-height:1.1}
.kw-rb small{display:block;font-size:14px;color:#33316b}
.kw-rb:active{transform:translateY(5px);box-shadow:0 2px 0 #0003}
.kw-cv{display:block;margin:6px auto;border-radius:14px;touch-action:none;box-shadow:0 6px 0 #0003}
.kw-dp{display:grid;grid-template-columns:repeat(3,56px);grid-template-rows:repeat(2,56px);gap:6px;justify-content:center;margin:6px auto}
.kw-cw{position:relative;width:fit-content;margin:0 auto}.kw-cw .kw-cv{margin:4px auto}
.kw-again{position:absolute;left:50%;top:62%;transform:translateX(-50%);min-height:48px;padding:10px 24px;white-space:nowrap}.kw-again:active{transform:translateX(-50%) translateY(4px)}
.kw-dp button{font:inherit;font-size:28px;border:0;border-radius:18px;background:#fff;box-shadow:0 5px 0 #0003;cursor:pointer;touch-action:manipulation}
.kw-dp button:active{transform:translateY(4px)}`;
    document.head.appendChild(s);
  }
  const reg = (b, e) => { (window.KG = window.KG || {})[b] = ((window.KG || {})[b] || []).concat([e]); };
  // One keydown listener per game; it removes itself as soon as the game's root is gone.
  // Enter/Space on a focused kw- element clicks it (the page's global handler blocks the native click).
  const keys = (root, fn) => {
    const h = e => {
      if (!root.isConnected) return removeEventListener('keydown', h);
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const A = document.activeElement;
      if ((e.key === 'Enter' || e.key === ' ') && A && root.contains(A) && /(^|\s)kw-/.test(A.getAttribute('class') || '')) { A.dispatchEvent(new MouseEvent('click', { bubbles: true })); return; }
      fn(e);
    };
    addEventListener('keydown', h);
  };
  const later = (f, ms) => timers.push(setTimeout(f, ms));

  // ---------------- 1. Spot the difference ----------------
  const SP = ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🐦','🦆','🦉','🐢','🐙','🍎','🍌','🍇','🍓','🌸','⭐','🚗','⚽'];
  function spotScene(cells, n) {
    const a = Array.from({ length: cells }, () => pick(SP)), b = a.slice();
    const d = shuffle(Array.from({ length: cells }, (_, i) => i)).slice(0, n);
    d.forEach(i => { let x; do x = pick(SP); while (x === a[i]); b[i] = x; });
    return { a, b, d };
  }
  function spot(band) {
    clearTimers(); const SL = window.KLevel ? KLevel.get('Spot the difference') : 1, n = (band === 1 ? [2, 3, 5] : [3, 5, 8])[SL], sc = spotScene((band === 1 ? [8, 12, 16] : [12, 16, 24])[SL], n); let found = new Set(), done = false;
    app.innerHTML = `<h1>Spot the difference 🔍</h1>${window.KLevel ? KLevel.html('Spot the difference', ['Easy: fewer', 'Medium', 'Hard: more, bigger']) : ''}<div class="q" id="kw-sp">Find <b id="kw-n">${n}</b> differences. Tap them!</div>
    <div class="kw-g" id="kw-A"></div><div class="kw-g" id="kw-B"></div>`;
    const root = $('#kw-sp'), cells = [[], []]; if (window.KLevel) KLevel.wire(app, 'Spot the difference', () => spot(band));
    ['A', 'B'].forEach((L, k) => { const g = $('#kw-' + L); (k ? sc.b : sc.a).forEach((e, i) => { const c = document.createElement('button'); c.className = 'kw-c'; c.textContent = e; c.setAttribute('aria-label', 'picture ' + (i + 1)); cells[k][i] = c;
      c.onclick = () => {
        if (done || found.has(i)) return;
        if (!sc.d.includes(i)) { shakeEl(c); beep([200, 160]); return; }
        found.add(i); cells[0][i].classList.add('kw-f'); cells[1][i].classList.add('kw-f'); beep([600 + found.size * 80]); $('#kw-n').textContent = n - found.size;
        if (found.size === n) { done = true; win('You found them all!'); later(() => spot(band), 2500); }
      }; g.appendChild(c); }); });
  }

  // ---------------- 2. Colouring ----------------
  const PICS = [
    ['<rect x="8" y="8" width="184" height="184" rx="24"/>', '<polygon points="100,22 120,78 180,78 132,113 150,172 100,138 50,172 68,113 20,78 80,78"/>', '<circle cx="160" cy="45" r="14"/>'],
    ['<ellipse cx="90" cy="100" rx="58" ry="38"/>', '<polygon points="142,100 188,68 188,132"/>', '<polygon points="70,64 92,34 118,66"/>', '<circle cx="62" cy="92" r="8"/>', '<circle cx="28" cy="48" r="12"/>'],
    ['<rect x="94" y="118" width="12" height="72"/>', '<ellipse cx="130" cy="160" rx="24" ry="10"/>', '<circle cx="100" cy="36" r="22"/>', '<circle cx="132" cy="60" r="22"/>', '<circle cx="120" cy="96" r="22"/>', '<circle cx="80" cy="96" r="22"/>', '<circle cx="68" cy="60" r="22"/>', '<circle cx="100" cy="68" r="18"/>'],
    ['<rect x="50" y="100" width="100" height="80"/>', '<polygon points="38,100 100,44 162,100"/>', '<rect x="88" y="132" width="24" height="48"/>', '<rect x="60" y="112" width="22" height="22"/>', '<rect x="118" y="112" width="22" height="22"/>', '<circle cx="168" cy="32" r="18"/>'],
    ['<polygon points="60,100 82,62 130,62 152,100"/>', '<rect x="18" y="100" width="164" height="46" rx="12"/>', '<polygon points="70,98 86,70 100,70 100,98"/>', '<polygon points="108,98 108,70 124,70 140,98"/>', '<circle cx="58" cy="150" r="19"/>', '<circle cx="142" cy="150" r="19"/>']
  ];
  const PAL = COLORS.concat(['#8d5524', '#495057']);
  function colouring(band) {
    clearTimers(); const list = band === 0 ? PICS.slice(0, 3) : PICS; colouring.i = colouring.i === undefined ? 0 : (colouring.i + 1) % list.length; const pic = list[colouring.i];
    let cur = null, selR = null, painted = new Set(), won = false;
    app.innerHTML = `<h1>Colouring 🎨</h1><div class="q" id="kw-co">Tap a colour, then tap the picture!</div>
    <svg class="kw-sv" viewBox="0 0 200 200" id="kw-svg">${pic.map((r, i) => r.replace(/^<(\w+)/, `<$1 class="kw-r" data-r="${i}" tabindex="0" role="button" aria-label="part ${i + 1}"`)).join('')}</svg>
    <div class="kw-pal">${PAL.map((c, i) => `<button class="kw-sw" style="background:${c}" data-c="${c}" aria-label="colour ${i + 1}"></button>`).join('')}</div>
    <div><button class="kw-b" id="kw-clr">🧽 Clear</button><button class="kw-b" id="kw-nx">Next picture ▶</button></div>`;
    const root = $('#kw-co'), regs = [...app.querySelectorAll('.kw-r')], sws = [...app.querySelectorAll('.kw-sw')];
    const paint = (r, c) => { r.style.fill = c; painted.add(+r.dataset.r); if (painted.size === regs.length && !won) { won = true; win('Beautiful colours!'); } };
    const onRegion = r => { if (cur) paint(r, cur); else { if (selR) selR.classList.remove('kw-sel'); selR = r; r.classList.add('kw-sel'); } };
    const onColour = i => { cur = PAL[i]; sws.forEach((s, k) => s.classList.toggle('on', k === i)); if (selR) { paint(selR, cur); selR.classList.remove('kw-sel'); selR = null; } };
    regs.forEach(r => r.addEventListener('click', () => onRegion(r)));
    sws.forEach((s, i) => s.onclick = () => onColour(i));
    const clear = () => { regs.forEach(r => { r.style.fill = ''; r.classList.remove('kw-sel'); }); painted.clear(); selR = null; won = false; };
    $('#kw-clr').onclick = clear; $('#kw-nx').onclick = () => colouring(band);
    keys(root, e => { const k = e.key.toLowerCase(); if (/^[0-9]$/.test(k)) { const i = k === '0' ? 9 : +k - 1; if (i < PAL.length) onColour(i); } else if (k === 'n') $('#kw-nx').click(); else if (k === 'c') clear(); });
    speak('Tap a colour, then tap the picture!');
  }

  // ---------------- 3. Flags quiz ----------------
  // [country, flag, capital] roughly easy to hard
  const FL = [['France','🇫🇷','Paris'],['Italy','🇮🇹','Rome'],['Spain','🇪🇸','Madrid'],['Germany','🇩🇪','Berlin'],['United Kingdom','🇬🇧','London'],['Ireland','🇮🇪','Dublin'],
    ['Portugal','🇵🇹','Lisbon'],['Netherlands','🇳🇱','Amsterdam'],['Greece','🇬🇷','Athens'],['Egypt','🇪🇬','Cairo'],['India','🇮🇳','New Delhi'],['China','🇨🇳','Beijing'],
    ['Japan','🇯🇵','Tokyo'],['Australia','🇦🇺','Canberra'],['Canada','🇨🇦','Ottawa'],['United States','🇺🇸','Washington, D.C.'],['Brazil','🇧🇷','Brasília'],['Mexico','🇲🇽','Mexico City'],
    ['Argentina','🇦🇷','Buenos Aires'],['Russia','🇷🇺','Moscow'],['Sweden','🇸🇪','Stockholm'],['Norway','🇳🇴','Oslo'],['Denmark','🇩🇰','Copenhagen'],['Finland','🇫🇮','Helsinki'],
    ['Poland','🇵🇱','Warsaw'],['Austria','🇦🇹','Vienna'],['Switzerland','🇨🇭','Bern'],['Belgium','🇧🇪','Brussels'],['New Zealand','🇳🇿','Wellington'],['South Korea','🇰🇷','Seoul'],
    ['Thailand','🇹🇭','Bangkok'],['Turkey','🇹🇷','Ankara'],['Kenya','🇰🇪','Nairobi'],['Nigeria','🇳🇬','Abuja'],['Saudi Arabia','🇸🇦','Riyadh'],['Cuba','🇨🇺','Havana'],
    ['Indonesia','🇮🇩','Jakarta'],['Pakistan','🇵🇰','Islamabad'],['Bangladesh','🇧🇩','Dhaka'],['Nepal','🇳🇵','Kathmandu'],['Vietnam','🇻🇳','Hanoi'],['Philippines','🇵🇭','Manila'],
    ['Peru','🇵🇪','Lima'],['Chile','🇨🇱','Santiago'],['Colombia','🇨🇴','Bogotá'],['Ukraine','🇺🇦','Kyiv'],['Czechia','🇨🇿','Prague'],['Hungary','🇭🇺','Budapest'],
    ['Morocco','🇲🇦','Rabat'],['Ethiopia','🇪🇹','Addis Ababa'],['Ghana','🇬🇭','Accra'],['Iran','🇮🇷','Tehran'],['Iraq','🇮🇶','Baghdad'],['Malaysia','🇲🇾','Kuala Lumpur'],
    ['Jamaica','🇯🇲','Kingston'],['Iceland','🇮🇸','Reykjavik'],['Afghanistan','🇦🇫','Kabul'],['Mongolia','🇲🇳','Ulaanbaatar'],['Venezuela','🇻🇪','Caracas'],['Uganda','🇺🇬','Kampala'],
    ['Romania','🇷🇴','Bucharest'],['Croatia','🇭🇷','Zagreb'],['Jordan','🇯🇴','Amman'],['Lebanon','🇱🇧','Beirut'],['Qatar','🇶🇦','Doha'],['Bhutan','🇧🇹','Thimphu'],
    ['Cambodia','🇰🇭','Phnom Penh'],['Uruguay','🇺🇾','Montevideo'],['Ecuador','🇪🇨','Quito']];
  // Returns { prompt, big, opts (4, distinct), correct, text }
  function flagQ(b, last) {
    const pool = b === 3 ? FL.slice(0, 36) : b === 4 ? FL.slice(0, 56) : FL.slice(20);
    let c; do c = pick(pool); while (c === last && pool.length > 1);
    const others = shuffle(FL.filter(x => x !== c)).slice(0, 3), all = shuffle([c].concat(others));
    let mode = b === 4 ? 'cap' : b === 3 ? pick(['flag', 'country']) : pick(['cap', 'capc']);
    if (mode === 'flag') return { c, prompt: 'Which flag is ' + c[0] + '?', big: '', opts: all.map(x => x[1]), correct: c[1], text: false };
    if (mode === 'country') return { c, prompt: 'Which country has this flag?', big: c[1], opts: all.map(x => x[0]), correct: c[0], text: true };
    if (mode === 'cap') return { c, prompt: 'What is the capital of ' + c[0] + '?', big: c[1], opts: all.map(x => x[2]), correct: c[2], text: true };
    return { c, prompt: c[2] + ' is the capital of which country?', big: '', opts: all.map(x => x[0]), correct: c[0], text: true };
  }
  function flags(b) {
    clearTimers(); const q = flagQ(b, flags.last); flags.last = q.c;
    app.innerHTML = `<div id="kw-fq" class="${q.text ? 'kw-t' : ''}"><h1>Flags quiz 🌍</h1><div class="card" style="cursor:default"><div class="q">${q.prompt}</div>${q.big ? `<div class="huge">${q.big}</div>` : ''}</div><div class="choices" id="ch"></div></div>`;
    choices(q.correct, q.opts, '', () => flags(b));
  }

  // ---------------- 4. Rock paper scissors ----------------
  const RP = [['✊', 'Rock', 'R'], ['✋', 'Paper', 'P'], ['✌️', 'Scissors', 'S']];
  const rpsResult = (p, c) => p === c ? 0 : (p - c + 3) % 3 === 1 ? 1 : -1; // 1 = player wins
  function rps() {
    clearTimers(); let ps = 0, cs = 0, busy = false;
    app.innerHTML = `<h1>Rock paper scissors ✊</h1><div class="q" id="kw-rp">First to 3 wins! Tap or press R, P, S.</div>
    <div class="say" id="kw-sc">You 0 : 0 Computer</div><div class="kw-arena"><span id="kw-y">❔</span><small>vs</small><span id="kw-m">❔</span></div><div class="q" id="kw-ms">&nbsp;</div>
    <div>${RP.map((r, i) => `<button class="kw-rb" data-m="${i}" aria-label="${r[1]}">${r[0]}<small>${r[1]} (${r[2]})</small></button>`).join('')}</div>`;
    const root = $('#kw-rp');
    const play = p => {
      if (busy) return; busy = true; $('#kw-y').textContent = RP[p][0]; $('#kw-m').textContent = '🤔'; $('#kw-ms').innerHTML = '&nbsp;'; beep([330, 330]);
      later(() => {
        const c = rnd(3), r = rpsResult(p, c); $('#kw-m').textContent = RP[c][0];
        if (r > 0) ps++; else if (r < 0) cs++;
        $('#kw-sc').textContent = `You ${ps} : ${cs} Computer`;
        $('#kw-ms').textContent = r === 0 ? 'Same! Go again.' : r > 0 ? `${RP[p][1]} beats ${RP[c][1]}! 🎉` : `${RP[c][1]} beats ${RP[p][1]}.`;
        if (ps === 3) { win('You beat the computer!'); later(rps, 2800); }
        else if (cs === 3) { $('#kw-ms').textContent = 'The computer won this time. Try again!'; beep([250, 200]); later(rps, 2800); }
        else busy = false;
      }, 600);
    };
    app.querySelectorAll('.kw-rb').forEach(b => b.onclick = () => play(+b.dataset.m));
    keys(root, e => { const i = 'rps'.indexOf(e.key.toLowerCase()); if (i >= 0 && e.key.length === 1) play(i); });
  }

  // ---------------- 5. Maze chase ----------------
  const MZ = ['###############', '#......#......#', '#.####.#.####.#', '#.............#', '#.##.##.##.##.#', '#....#...#....#', '#.##.#.G.#.##.#', '#.##.#####.##.#',
    '#.............#', '#.####.#.####.#', '#......P......#', '#.............#', '###############'];
  const GC = ['#ff4d4d', '#ff9ff3', '#48dbfb'];
  function maze(b) {
    clearTimers();
    const COLS = MZ[0].length, ROWS = MZ.length, gsp = { 3: 2.8, 4: 3.6, 5: 4.4 }[b], ng = b === 3 ? 2 : 3, chase = { 3: .35, 4: .5, 5: .7 }[b];
    const open = (x, y) => y >= 0 && y < ROWS && x >= 0 && x < COLS && MZ[y][x] !== '#';
    const dot = MZ.map(r => [...r].map(ch => ch === '.')); let left = dot.flat().filter(Boolean).length;
    app.innerHTML = `<h1 style="font-size:clamp(22px,6vw,34px);margin:2px">Maze chase 👻</h1><div class="q" id="kw-mz" style="font-size:clamp(15px,4vw,22px);margin:2px 8px">Eat every dot. Dodge the ghosts!</div><div class="say" id="kw-hud" style="font-size:clamp(20px,5vw,28px);margin:2px"></div><div class="kw-cw"><canvas class="kw-cv" id="kw-cv"></canvas><button class="kw-b kw-again" id="kw-again" hidden>Play again</button></div><div class="q" id="kw-mm" style="font-size:clamp(16px,4.5vw,24px);margin:2px 0">Swipe, tap arrows or press arrow keys to start</div>
    <div class="kw-dp"><span></span><button data-d="0,-1" aria-label="up" class="kw-d">▲</button><span></span><button data-d="-1,0" aria-label="left" class="kw-d">◀</button><button data-d="0,1" aria-label="down" class="kw-d">▼</button><button data-d="1,0" aria-label="right" class="kw-d">▶</button></div>`;
    const root = $('#kw-mz'), cv = $('#kw-cv'), ctx = cv.getContext('2d'), dpr = window.devicePixelRatio || 1;
    const W = Math.max(200, Math.min(420, (app.clientWidth || 320) - 16, (innerHeight - 290) * 15 / 13)), cs = W / COLS, H = cs * ROWS;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    if (innerWidth < 700) { const t = app.getBoundingClientRect().top + scrollY - 6; if (t > 0) scrollTo(0, t); }
    let lives = 3, state = 'play', endAt = 0, elapsed = 0, want = null, face = 0, p, gh, last = performance.now();
    const spawn = () => { p = { x: 7, y: 10, dx: 0, dy: 0, t: 0, sp: 5.5 }; gh = [[7, 6], [6, 6], [8, 6]].slice(0, ng).map((c, i) => ({ x: c[0], y: c[1], dx: 0, dy: 0, t: 0, sp: gsp, delay: 1500 + i * 2200 })); elapsed = 0; want = null; };
    spawn();
    const hud = () => { $('#kw-hud').textContent = '❤️'.repeat(lives) + ' 🟡 ' + left; };
    const msg = t => { $('#kw-mm').textContent = t; };
    const move = (e, dt, choose, arrive) => {
      let rem = dt * e.sp;
      for (let g = 0; g < 10 && rem > 0; g++) {
        if (!e.dx && !e.dy) { choose(e); if (!e.dx && !e.dy) return; }
        const need = 1 - e.t; if (rem < need) { e.t += rem; return; }
        rem -= need; e.x += e.dx; e.y += e.dy; e.t = 0; arrive(e); choose(e);
      }
    };
    const pchoose = e => { if (want && open(e.x + want[0], e.y + want[1])) { e.dx = want[0]; e.dy = want[1]; } else if (!open(e.x + e.dx, e.y + e.dy)) { e.dx = e.dy = 0; } if (e.dx || e.dy) face = Math.atan2(e.dy, e.dx); };
    const parrive = e => { if (dot[e.y][e.x]) { dot[e.y][e.x] = false; left--; hud(); if (left % 8 === 0) beep([700]); if (left === 0) { state = 'won'; endAt = performance.now() + 600; $('#kw-again').hidden = false; msg('You ate every dot! 🎉'); win('You ate every dot!'); later(() => { if (root.isConnected && state === 'won') maze(b); }, 4000); } } };
    const inRoom = g => g.y >= 5 && g.y <= 6 && g.x >= 6 && g.x <= 8;
    const gchoose = g => {
      let o = shuffle([[1, 0], [-1, 0], [0, 1], [0, -1]]).filter(d => open(g.x + d[0], g.y + d[1]) && !(d[0] === -g.dx && d[1] === -g.dy && (g.dx || g.dy)));
      if (!o.length) o = [[-g.dx, -g.dy]];
      const room = inRoom(g);
      if (room || Math.random() < chase) {
        const tx = room ? 7 : Math.round(p.x + p.dx * p.t), ty = room ? 3 : Math.round(p.y + p.dy * p.t);
        o.sort((a, c) => Math.abs(g.x + a[0] - tx) + Math.abs(g.y + a[1] - ty) - Math.abs(g.x + c[0] - tx) - Math.abs(g.y + c[1] - ty));
        g.dx = o[0][0]; g.dy = o[0][1];
      } else { const d = pick(o); g.dx = d[0]; g.dy = d[1]; }
    };
    const setWant = (dx, dy) => {
      want = [dx, dy];
      if ((p.dx || p.dy) && p.dx === -dx && p.dy === -dy) { p.x += p.dx; p.y += p.dy; p.t = 1 - p.t; p.dx = -p.dx; p.dy = -p.dy; face = Math.atan2(p.dy, p.dx); }
      else if (!p.dx && !p.dy) pchoose(p);
      if (state === 'play' && $('#kw-mm').textContent.startsWith('Swipe')) msg('');
    };
    const hit = () => {
      if (state !== 'play') return;
      const px = p.x + p.dx * p.t, py = p.y + p.dy * p.t;
      if (!gh.some(g => elapsed >= g.delay && Math.hypot(g.x + g.dx * g.t - px, g.y + g.dy * g.t - py) < 0.7)) return;
      lives--; hud(); beep([250, 180, 120]); state = 'pause';
      if (lives <= 0) { state = 'over'; endAt = performance.now() + 600; $('#kw-again').hidden = false; msg('Game over! You lost.'); }
      else { msg('Ouch! ' + lives + (lives === 1 ? ' life' : ' lives') + ' left'); later(() => { spawn(); state = 'play'; msg(''); }, 1100); }
    };
    const draw = now => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#10163a'; ctx.fillRect(0, 0, W, H);
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        if (MZ[y][x] === '#') { ctx.fillStyle = '#3b4bdc'; ctx.fillRect(x * cs + 1, y * cs + 1, cs - 2, cs - 2); }
        else if (dot[y][x]) { ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc((x + .5) * cs, (y + .5) * cs, cs * .11, 0, 7); ctx.fill(); }
      }
      const cx = (p.x + p.dx * p.t + .5) * cs, cy = (p.y + p.dy * p.t + .5) * cs, r = cs * .42, m = .05 + .3 * Math.abs(Math.sin(now / 110));
      ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, face + m, face + 2 * Math.PI - m); ctx.closePath(); ctx.fill();
      gh.forEach((g, i) => {
        const x = (g.x + g.dx * g.t + .5) * cs, y = (g.y + g.dy * g.t + .5) * cs, q = cs * .42;
        ctx.fillStyle = GC[i]; ctx.beginPath(); ctx.arc(x, y, q, Math.PI, 0); ctx.lineTo(x + q, y + q); ctx.lineTo(x + q * .5, y + q * .6); ctx.lineTo(x, y + q); ctx.lineTo(x - q * .5, y + q * .6); ctx.lineTo(x - q, y + q); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff'; [-.4, .4].forEach(o => { ctx.beginPath(); ctx.arc(x + o * q, y - q * .15, q * .27, 0, 7); ctx.fill(); });
        ctx.fillStyle = '#10163a'; [-.4, .4].forEach(o => { ctx.beginPath(); ctx.arc(x + o * q + Math.sign(p.x - g.x) * q * .1, y - q * .15, q * .13, 0, 7); ctx.fill(); });
      });
      if (state === 'over' || state === 'won') { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, H / 2 - cs * 1.6, W, cs * 3.2); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold ' + Math.round(cs * 1.1) + 'px sans-serif'; ctx.fillText(state === 'won' ? '🎉 You win!' : 'Game over', W / 2, H / 2 - cs * .5); ctx.font = Math.round(cs * .6) + 'px sans-serif'; ctx.fillText(state === 'won' ? 'You ate every dot' : 'The ghosts got you', W / 2, H / 2 + cs * .4); }
    };
    const iv = setInterval(() => {
      if (!root.isConnected) { clearInterval(iv); return; }
      const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now;
      if (document.hidden) return; // paused while the tab is hidden
      if (state === 'play') { elapsed += dt * 1000; move(p, dt, pchoose, parrive); if (state === 'play') { gh.forEach(g => { if (elapsed >= g.delay) move(g, dt, gchoose, () => {}); }); hit(); } }
      draw(now);
    }, 16); timers.push(iv);
    $('#kw-again').onclick = () => { if (performance.now() > endAt) maze(b); };
    hud(); draw(last);
    app.querySelectorAll('.kw-d').forEach(bt => { const d = bt.dataset.d.split(',').map(Number); bt.addEventListener('pointerdown', e => { e.preventDefault(); setWant(d[0], d[1]); }); bt.addEventListener('click', () => setWant(d[0], d[1])); });
    let sx = null, sy = null;
    cv.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
    cv.addEventListener('pointermove', e => { if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) { if (Math.abs(dx) > Math.abs(dy)) setWant(dx > 0 ? 1 : -1, 0); else setWant(0, dy > 0 ? 1 : -1); sx = e.clientX; sy = e.clientY; } });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => cv.addEventListener(t, () => { sx = null; }));
    keys(root, e => { const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (d) { e.preventDefault(); setWant(d[0], d[1]); } });
  }

  reg(1, ['🔍', 'Spot the difference', 'Find 3 differences', '#e8590c', () => spot(1)]);
  reg(2, ['🔍', 'Spot the difference', 'Find 5 differences', '#e8590c', () => spot(2)]);
  reg(0, ['🎨', 'Colouring', 'Paint the picture', '#f06595', () => colouring(0)]);
  reg(1, ['🎨', 'Colouring', 'Paint the picture', '#f06595', () => colouring(1)]);
  [3, 4, 5].forEach(b => reg(b, ['🌍', 'Flags quiz', 'Flags and capitals', '#1c7ed6', () => flags(b)]));
  [2, 3].forEach(b => reg(b, ['✊', 'Rock paper scissors', 'Beat the computer', '#7048e8', rps]));
  [3, 4, 5].forEach(b => reg(b, ['👻', 'Maze chase', 'Eat dots, dodge ghosts', '#364fc7', () => maze(b)]));
})();
