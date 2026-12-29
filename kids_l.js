(function () {
  const BAND = 6;
  const css = document.createElement('style');
  css.textContent = `
  .kl-wrap{max-width:560px;margin:0 auto}
  .kl-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0;align-items:center}
  .kl-seat{display:flex;align-items:center;gap:10px;justify-content:space-between;background:#fff;border-radius:16px;padding:8px 12px;margin:8px auto;max-width:360px;box-shadow:0 4px 0 #0002;font-weight:700;font-size:clamp(16px,4.5vw,22px)}
  .kl-seat button{font:inherit;font-size:.85em;border:0;border-radius:12px;padding:8px 12px;background:#e9ecef;color:#222;cursor:pointer}
  .kl-turn{font-weight:800;font-size:clamp(16px,4.6vw,24px);color:#fff;border-radius:18px;padding:8px 12px;margin:6px 0;box-shadow:0 4px 0 #0003;transition:background .2s}
  .kl-board{display:block;width:min(96vw,520px);aspect-ratio:1;margin:6px auto;background:#fff;border-radius:10px;box-shadow:0 6px 0 #0003;touch-action:manipulation}
  .kl-t{transition:transform .14s linear;cursor:default}
  .kl-t text{font:800 .5px sans-serif;fill:#fff;text-anchor:middle;pointer-events:none}
  .kl-t .kl-in{transform-box:fill-box;transform-origin:center}
  .kl-t.leg{cursor:pointer}
  .kl-t.leg .kl-in{animation:kl-pulse .7s ease-in-out infinite}
  .kl-t.leg .kl-body{stroke:#ffd43b;stroke-width:.2}
  .kl-t.sel .kl-body{stroke:#111;stroke-width:.24}
  .kl-t.fin .kl-in{transform:scale(.6)}
  @keyframes kl-pulse{0%,100%{transform:scale(1.05)}50%{transform:scale(1.35)}}
  .kl-dieb{font:inherit;border:0;background:none;cursor:pointer;padding:4px;display:flex;flex-direction:column;align-items:center;gap:4px;font-weight:800;font-size:clamp(15px,4vw,20px);color:#33316b}
  .kl-die{width:clamp(64px,18vw,84px);aspect-ratio:1;background:#fff;border-radius:16px;border:5px solid #333;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:8%;box-shadow:0 5px 0 #0003}
  .kl-die.rolling{animation:kl-roll .18s linear infinite}
  .kl-die i{width:70%;height:70%;border-radius:50%;margin:auto;background:transparent}
  .kl-die i.p{background:#222}
  .kl-dieb.ready .kl-die{outline:6px solid #ffd43b}
  @keyframes kl-roll{0%{transform:rotate(-12deg)}50%{transform:rotate(12deg) scale(1.08)}100%{transform:rotate(-12deg)}}
  .kl-msg{text-align:center;font-weight:700;min-height:1.5em;font-size:clamp(15px,4vw,20px);margin:4px 0}
  .kl-small{font-size:clamp(13px,3.4vw,16px);opacity:.8;margin:4px 8px}
  `;
  document.head.appendChild(css);

  //ENGINE-START
  // 52 ring squares. Colours: 0 red, 1 green, 2 yellow, 3 blue. A token's progress ("rel"):
  // -1 in the yard, 0..50 on the ring (0 = its own start square), 51..55 home column, 56 finished.
  const START = [0, 13, 26, 39], SAFE = new Set([0, 13, 26, 39, 8, 21, 34, 47]);
  const RING = [];
  const seg = (r, c, dr, dc, n) => { for (let i = 0; i < n; i++) RING.push([r + dr * i, c + dc * i]); };
  seg(6, 1, 0, 1, 5); seg(5, 6, -1, 0, 6); seg(0, 7, 0, 1, 2); seg(1, 8, 1, 0, 5); seg(6, 9, 0, 1, 6); seg(7, 14, 1, 0, 2);
  seg(8, 13, 0, -1, 5); seg(9, 8, 1, 0, 6); seg(14, 7, 0, -1, 2); seg(13, 6, -1, 0, 5); seg(8, 5, 0, -1, 6); seg(7, 0, -1, 0, 2);
  const cellOf = (color, rel) => {
    if (rel <= 50) return RING[(START[color] + rel) % 52];
    const i = rel - 51;
    return [[7, 1 + i], [1 + i, 7], [7, 13 - i], [13 - i, 7]][color];
  };
  const newState = colors => ({ colors, pos: colors.map(() => [-1, -1, -1, -1]), turn: 0, roll: 0, winner: -1 });
  const absSq = (st, p, rel) => (START[st.colors[p]] + rel) % 52;
  function legal(st, roll, p = st.turn) {
    const r = [];
    st.pos[p].forEach((x, t) => { if (x === -1) { if (roll === 6) r.push(t); } else if (x < 56 && x + roll <= 56) r.push(t); });
    return r;
  }
  function victims(st, p, rel) {
    if (rel > 50) return [];
    const a = absSq(st, p, rel); if (SAFE.has(a)) return [];
    const v = [];
    st.pos.forEach((arr, q) => { if (q !== p) arr.forEach((x, t) => { if (x >= 0 && x <= 50 && absSq(st, q, x) === a) v.push([q, t]); }); });
    return v;
  }
  function applyMove(st, t, roll) {
    const p = st.turn, from = st.pos[p][t], to = from === -1 ? 0 : from + roll;
    const caps = victims(st, p, to);
    caps.forEach(([q, u]) => { st.pos[q][u] = -1; });
    st.pos[p][t] = to;
    const won = st.pos[p].every(x => x === 56); if (won) st.winner = p;
    const extra = roll === 6 && !won;
    if (!won && !extra) st.turn = (p + 1) % st.colors.length;
    st.roll = 0;
    return { p, t, from, to, caps, extra, won };
  }
  function passTurn(st) { st.turn = (st.turn + 1) % st.colors.length; st.roll = 0; }
  function danger(st, p, rel) {
    if (rel < 0 || rel > 50) return false;
    const a = absSq(st, p, rel); if (SAFE.has(a)) return false;
    return st.pos.some((arr, q) => q !== p && arr.some(x => x >= 0 && x <= 50 && (a - absSq(st, q, x) + 52) % 52 >= 1 && (a - absSq(st, q, x) + 52) % 52 <= 6));
  }
  // finish > capture > leave home > safe squares / escape danger > advance the leading token
  function aiPick(st, L, roll) {
    const p = st.turn; let best = -1e9, bt = L[0];
    L.forEach(t => {
      const from = st.pos[p][t], to = from === -1 ? 0 : from + roll; let s = 0;
      if (to === 56) s += 1000;
      const caps = victims(st, p, to); if (caps.length) s += 500 + 40 * caps.length;
      if (from === -1) s += 300;
      if (to > 50) s += 60; else if (SAFE.has(absSq(st, p, to))) s += 50;
      if (danger(st, p, from)) s += 70;
      if (danger(st, p, to)) s -= 90;
      s += to + from * 0.5 + Math.random() * 3;
      if (s > best) { best = s; bt = t; }
    });
    return bt;
  }
  //ENGINE-END

  const NAMES = ['Red', 'Green', 'Yellow', 'Blue'], HEX = ['#e03131', '#2f9e44', '#f59f00', '#1971c2'];
  const TINT = ['#ffc9c9', '#b2f2bb', '#ffec99', '#a5d8ff'], DOT = ['🔴', '🟢', '🟡', '🔵'];
  const YARD = [[0, 0], [9, 0], [9, 9], [0, 9]];
  const FIN = [[6.85, 7.5], [7.5, 6.85], [8.15, 7.5], [7.5, 8.15]];
  const FACES = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const cfg = { n: 4, types: ['H', 'C', 'C', 'C'] };
  const root = () => document.getElementById('kl-root');
  let session = 0;
  const seatColors = n => n === 2 ? [0, 2] : n === 3 ? [0, 1, 2] : [0, 1, 2, 3];
  const ptOf = (color, rel, t) => {
    if (rel === -1) return [YARD[color][0] + 2 + (t % 2) * 2, YARD[color][1] + 2 + (t >> 1) * 2];
    if (rel === 56) return FIN[color];
    const c = cellOf(color, rel); return [c[1] + 0.5, c[0] + 0.5];
  };

  function boardSvg() {
    let s = '<svg viewBox="0 0 15 15" class="kl-board" role="img" aria-label="Ludo board">';
    YARD.forEach(([bx, by], c) => {
      s += `<rect x="${bx}" y="${by}" width="6" height="6" fill="${HEX[c]}"/><rect x="${bx + 1}" y="${by + 1}" width="4" height="4" rx=".5" fill="#fff"/>`;
      for (let t = 0; t < 4; t++) s += `<circle cx="${bx + 2 + (t % 2) * 2}" cy="${by + 2 + (t >> 1) * 2}" r=".6" fill="${TINT[c]}" stroke="${HEX[c]}" stroke-width=".1"/>`;
    });
    const cell = (r, c, fill) => `<rect x="${c}" y="${r}" width="1" height="1" fill="${fill}" stroke="#868e96" stroke-width=".05"/>`;
    RING.forEach(([r, c], i) => { const k = START.indexOf(i); s += cell(r, c, k >= 0 ? HEX[k] : '#fff'); });
    for (let col = 0; col < 4; col++) for (let rel = 51; rel <= 55; rel++) { const [r, c] = cellOf(col, rel); s += cell(r, c, TINT[col]); }
    [8, 21, 34, 47].forEach(i => { const [r, c] = RING[i]; s += `<text x="${c + 0.5}" y="${r + 0.78}" font-size=".8" text-anchor="middle" fill="#868e96">★</text>`; });
    s += `<polygon points="6,6 6,9 7.5,7.5" fill="${HEX[0]}"/><polygon points="6,6 9,6 7.5,7.5" fill="${HEX[1]}"/><polygon points="9,6 9,9 7.5,7.5" fill="${HEX[2]}"/><polygon points="6,9 9,9 7.5,7.5" fill="${HEX[3]}"/>`;
    return s + '<g id="kl-tk"></g></svg>';
  }

  function ludo() {
    clearTimers(); let my = ++session;
    const live = () => my === session && root();
    let st = null, disp = null, phase = 'setup', L = [], sel = 0, tokEls = {}, msgEl, turnEl, dieEl, dieBtn;
    const isHuman = p => cfg.types[p] === 'H';
    const label = p => NAMES[st.colors[p]] + (isHuman(p) ? (cfg.types.slice(0, st.colors.length).filter(x => x === 'H').length === 1 ? ' (You)' : ' 🧒') : ' 🤖');
    const later = (f, ms) => timers.push(setTimeout(() => { if (live()) f(); }, ms));
    const say = m => { if (msgEl) msgEl.textContent = m; };

    function setup() {
      clearTimers(); my = ++session; phase = 'setup';
      app.innerHTML = `<div id="kl-root" class="kl-wrap"><h1>Ludo 🎲</h1><div class="q">Who is playing?</div>
        <div class="kl-row" id="kl-n"></div><div id="kl-seats"></div>
        <div class="kl-small">Roll a 6 to leave home. Land on another colour to send it home. ★ and coloured start squares are safe. Bring all 4 home first!</div>
        <div class="kl-row"><button class="go" id="kl-start">▶ Play</button></div></div>`;
      const draw = () => {
        const nb = $('#kl-n'); nb.innerHTML = '';
        [2, 3, 4].forEach(n => { const b = document.createElement('button'); b.className = 'pill' + (cfg.n === n ? ' on' : ''); b.textContent = n + ' players'; b.onclick = () => { cfg.n = n; draw(); }; nb.appendChild(b); });
        const cols = seatColors(cfg.n), box = $('#kl-seats'); box.innerHTML = '';
        cols.forEach((c, p) => {
          const d = document.createElement('div'); d.className = 'kl-seat'; d.style.borderLeft = '14px solid ' + HEX[c];
          const b = document.createElement('button'); b.textContent = cfg.types[p] === 'H' ? '🧒 Human' : '🤖 Computer';
          b.onclick = () => { cfg.types[p] = cfg.types[p] === 'H' ? 'C' : 'H'; draw(); };
          d.innerHTML = `<span>${DOT[c]} ${NAMES[c]}</span>`; d.appendChild(b); box.appendChild(d);
        });
      };
      draw(); $('#kl-start').onclick = start;
    }

    function start() {
      clearTimers(); const my2 = my = ++session;
      st = newState(seatColors(cfg.n)); disp = st.pos.map(a => a.slice()); L = []; sel = 0; tokEls = {};
      app.innerHTML = `<div id="kl-root" class="kl-wrap"><div class="kl-turn" id="kl-turn"></div>${boardSvg()}
        <div class="kl-row"><button class="kl-dieb" id="kl-roll" aria-label="Roll the dice"><div class="kl-die" id="kl-die"></div><span id="kl-lbl"></span></button></div>
        <div class="kl-msg" id="kl-msg" aria-live="polite"></div>
        <div class="kl-small">Space or Enter rolls. Keys 1-4 or Left/Right then Enter pick a token.</div>
        <div class="kl-row" id="kl-end"></div>
        <div class="kl-row"><button class="pill" id="kl-new">🔄 New game</button></div></div>`;
      msgEl = $('#kl-msg'); turnEl = $('#kl-turn'); dieEl = $('#kl-die'); dieBtn = $('#kl-roll');
      const tk = $('#kl-tk');
      st.pos.forEach((arr, p) => arr.forEach((_, t) => {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'kl-t');
        const c = st.colors[p];
        g.innerHTML = `<g class="kl-in"><circle r=".62" fill="transparent"/><circle class="kl-body" r=".42" fill="${HEX[c]}" stroke="#fff" stroke-width=".1"/><text y=".18">${t + 1}</text></g>`;
        g.onclick = () => tryMove(p, t); tk.appendChild(g); tokEls[p + '_' + t] = g;
      }));
      showDie(0); renderTokens(); $('#kl-new').onclick = setup; dieBtn.onclick = () => roll(true);
      const h = e => {
        if (!root()) return removeEventListener('keydown', h);
        if (e.ctrlKey || e.metaKey || e.altKey || phase === 'setup' || my2 !== session) return;
        const k = e.key;
        if (k === ' ' || k === 'Enter') {
          if (phase === 'roll' && isHuman(st.turn)) { e.preventDefault(); roll(false); }
          else if (phase === 'pick' && k === 'Enter') { e.preventDefault(); move(L[sel]); }
          else if (phase !== 'over') e.preventDefault();
        } else if (phase === 'pick' && (k === 'ArrowLeft' || k === 'ArrowRight')) {
          e.preventDefault(); sel = (sel + (k === 'ArrowRight' ? 1 : L.length - 1)) % L.length; renderTokens();
        } else if (phase === 'pick' && /^[1-4]$/.test(k) && L.includes(+k - 1)) { e.preventDefault(); move(+k - 1); }
      };
      addEventListener('keydown', h);
      turnStart();
    }
    function showDie(v) {
      dieEl.innerHTML = Array.from({ length: 9 }, (_, i) => `<i class="${v && FACES[v - 1].includes(i) ? 'p' : ''}"></i>`).join('');
    }
    function renderTokens() {
      const groups = {};
      disp.forEach((arr, p) => arr.forEach((rel, t) => { const [x, y] = ptOf(st.colors[p], rel, t); (groups[x + ',' + y] = groups[x + ',' + y] || []).push([p, t, x, y, rel]); }));
      Object.values(groups).forEach(gr => gr.forEach(([p, t, x, y, rel], k) => {
        let dx = 0, dy = 0;
        if (gr.length > 1 && rel !== -1) { const a = 2 * Math.PI * k / gr.length; dx = Math.cos(a) * 0.2; dy = Math.sin(a) * 0.2; }
        const el = tokEls[p + '_' + t], isLeg = phase === 'pick' && p === st.turn && L.includes(t);
        el.style.transform = `translate(${x + dx}px,${y + dy}px)`;
        el.setAttribute('class', 'kl-t' + (isLeg ? ' leg' : '') + (isLeg && L[sel] === t ? ' sel' : '') + (rel === 56 ? ' fin' : ''));
        if (isLeg) el.parentNode.appendChild(el);
      }));
    }
    function turnStart() {
      if (st.winner >= 0) return;
      const p = st.turn, c = st.colors[p]; phase = 'roll'; L = []; renderTokens();
      turnEl.style.background = HEX[c]; turnEl.style.color = c === 2 ? '#3a2a00' : '#fff';
      turnEl.textContent = DOT[c] + ' ' + label(p) + (isHuman(p) ? ': roll the dice!' : ' is playing...');
      dieEl.style.borderColor = HEX[c];
      dieBtn.classList.toggle('ready', isHuman(p)); $('#kl-lbl').textContent = isHuman(p) ? 'Tap the dice' : '';
      if (!isHuman(p)) later(() => roll(false), 800);
    }
    function roll(byClick) {
      if (phase !== 'roll' || (byClick && !isHuman(st.turn))) return;
      phase = 'rolling'; dieBtn.classList.remove('ready'); $('#kl-lbl').textContent = ''; say(''); dieEl.classList.add('rolling'); beep([300, 380]);
      let i = 0; const v = 1 + rnd(6);
      const step = () => {
        if (i++ < 8) { showDie(1 + rnd(6)); later(step, 70); }
        else { dieEl.classList.remove('rolling'); showDie(v); st.roll = v; afterRoll(); }
      };
      step();
    }
    function afterRoll() {
      const p = st.turn; L = legal(st, st.roll);
      if (!L.length) { say(label(p) + ' rolled ' + st.roll + '. No move!'); later(() => { passTurn(st); turnStart(); }, 1000); return; }
      const same = L.every(t => st.pos[p][t] === st.pos[p][L[0]]);
      if (!isHuman(p)) { later(() => move(aiPick(st, L, st.roll)), 600); return; }
      if (L.length === 1 || same) { say('Moving...'); later(() => move(L[0]), 500); return; }
      phase = 'pick'; sel = 0; say('Pick a glowing token (click it or press ' + L.map(t => t + 1).join(', ') + ')'); renderTokens();
    }
    function tryMove(p, t) { if (phase === 'pick' && p === st.turn && L.includes(t)) move(t); }
    function move(t) {
      if (phase !== 'pick' && phase !== 'rolling') return;
      phase = 'busy'; L = []; renderTokens();
      const info = applyMove(st, t, st.roll), p = info.p, path = [];
      if (info.from === -1) path.push(0); else for (let r = info.from + 1; r <= info.to; r++) path.push(r);
      let i = 0;
      const step = () => {
        if (i < path.length) { disp[p][t] = path[i++]; renderTokens(); beep([440 + i * 25]); later(step, 150); return; }
        let m = '';
        if (info.caps.length) { info.caps.forEach(([q, u]) => { disp[q][u] = -1; }); beep([300, 200, 150]); m = 'Captured! Back to the yard! '; }
        renderTokens();
        if (info.won) return finish(p);
        if (info.to === 56) m += 'Home! 🏠 ';
        if (info.extra) m += 'Rolled a 6, roll again!';
        say(m);
        later(turnStart, m ? 900 : 350);
      };
      step();
    }
    function finish(p) {
      phase = 'over'; const nm = NAMES[st.colors[p]];
      turnEl.style.background = HEX[st.colors[p]]; turnEl.style.color = st.colors[p] === 2 ? '#3a2a00' : '#fff'; turnEl.textContent = '🏆 ' + nm + ' wins!';
      say(isHuman(p) ? '🎉 You brought all 4 home!' : nm + ' (computer) wins this time. Try again!');
      $('#kl-end').innerHTML = '<button class="go" id="kl-again">▶ Play again</button>'; $('#kl-again').onclick = start;
      if (isHuman(p)) win(nm + ' wins! Great job!');
    }
    setup();
  }

  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🎲', 'Ludo', '2 to 4 players, vs computer', '#e03131', ludo],
  ]);
})();
