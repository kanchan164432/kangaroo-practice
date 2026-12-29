(function () {
  const BAND = 6;
  // ENGINE START
  const LADDERS = { 3: 22, 5: 28, 11: 26, 20: 41, 27: 56, 36: 55, 51: 72, 71: 91 };
  const SNAKES = { 17: 7, 48: 30, 54: 33, 62: 19, 76: 58, 87: 49, 93: 73, 98: 79 };
  // Square n (1-100) -> row r (0 = bottom) and column c (0 = left). Rows alternate direction (serpentine).
  function cellRC(n) { const r = Math.floor((n - 1) / 10); let c = (n - 1) % 10; if (r % 2) c = 9 - c; return { r, c }; }
  // Returns a list of problems (empty list = layout is valid).
  function checkLayout(L, S) {
    const bad = [], starts = new Set();
    for (const k of [...Object.keys(L), ...Object.keys(S)].map(Number)) { if (starts.has(k)) bad.push('two on square ' + k); starts.add(k); }
    for (const [a, b] of Object.entries(L)) { if (+a <= 1 || +a >= 100 || b > 100 || b <= +a) bad.push('ladder ' + a); if (S[b] !== undefined || L[b] !== undefined) bad.push('ladder top chain ' + b); }
    for (const [a, b] of Object.entries(S)) { if (+a <= 1 || +a >= 100 || b < 1 || b >= +a) bad.push('snake ' + a); if (S[b] !== undefined || L[b] !== undefined) bad.push('snake tail chain ' + b); }
    return bad;
  }
  // Move from square pos with a dice roll. Too big a roll for the finish: stay put (exact roll needed).
  function moveFor(pos, roll) {
    const t = pos + roll; if (t > 100) return { path: [], land: pos, end: pos, jump: null };
    const path = []; for (let i = pos + 1; i <= t; i++) path.push(i);
    let end = t, jump = null;
    if (LADDERS[t]) { end = LADDERS[t]; jump = 'ladder'; } else if (SNAKES[t]) { end = SNAKES[t]; jump = 'snake'; }
    return { path, land: t, end, jump };
  }
  function applyTurn(pos, roll, bonus) { const m = moveFor(pos, roll); m.won = m.end === 100; m.extra = !!bonus && roll === 6 && !m.won; return m; }
  // ENGINE END

  const css = document.createElement('style');
  css.textContent = `
  .km-wrap{max-width:520px;margin:0 auto;text-align:center}
  .km-board{width:min(94vw,500px,calc(100vh - 330px));min-width:290px;height:auto;display:block;margin:4px auto;background:#fff;border:3px solid #0b7285;border-radius:10px}
  .km-tok{transition:transform .22s ease-in-out}.km-tok.jump{transition:transform .9s ease-in-out}
  .km-status{font-weight:800;font-size:clamp(15px,4vw,20px);min-height:1.5em;margin:4px 0}
  .km-dice{display:inline-block;width:1.3em;height:1.3em;line-height:1.3em;font-size:clamp(44px,12vw,64px);background:#fff;border-radius:14px;border:3px solid #333;vertical-align:middle;margin:0 10px}
  .km-dice.spin{animation:km-sp .3s linear infinite}@keyframes km-sp{50%{transform:rotate(20deg) scale(1.1)}}
  .km-pl{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0}
  .km-p{padding:4px 10px;border-radius:14px;background:#f1f3f5;border:3px solid transparent;font-weight:700;font-size:clamp(12px,3.3vw,15px)}
  .km-p.on{border-color:#f59f00;background:#fff3bf}
  .km-roll{font-size:clamp(18px,5vw,26px)!important;padding:8px 18px!important;margin:0!important}
  .km-rule{font-size:clamp(12px,3.2vw,14px);color:#495057;margin:4px 8px}
  .km-seat{font-size:clamp(14px,4vw,18px)!important;padding:8px 14px!important;margin:4px;min-width:0!important;width:auto!important}
  `;
  document.head.appendChild(css);

  const EMO = ['🚀', '🐸', '🐱', '🐶'], COL = ['#e03131', '#2f9e44', '#1971c2', '#f08c00'];
  const SQ = '⚀⚁⚂⚃⚄⚅';
  const ctr = n => { const { r, c } = cellRC(n); return [c * 10 + 5, (9 - r) * 10 + 5]; };
  let keyFn = null;

  function boardSvg() {
    let s = '<svg class="km-board" id="km-board" viewBox="0 0 100 110" role="img" aria-label="Snakes and ladders board">';
    for (let n = 1; n <= 100; n++) { const { r, c } = cellRC(n); s += `<rect x="${c * 10}" y="${(9 - r) * 10}" width="10" height="10" fill="${(r + c) % 2 ? '#fff3bf' : '#d3f9d8'}" stroke="#adb5bd" stroke-width=".3"/><text x="${c * 10 + 1}" y="${(9 - r) * 10 + 3.4}" font-size="3" font-weight="700" fill="#495057">${n}</text>`; }
    s += '<text x="60" y="108.5" font-size="4.5" font-weight="800" fill="#0b7285">START</text>';
    for (const [a, b] of Object.entries(LADDERS)) {
      const [x1, y1] = ctr(+a), [x2, y2] = ctr(b), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), px = -dy / L * 1.3, py = dx / L * 1.3;
      s += `<g stroke="#8d5524" stroke-linecap="round" opacity=".9"><line x1="${x1 + px}" y1="${y1 + py}" x2="${x2 + px}" y2="${y2 + py}" stroke-width="1"/><line x1="${x1 - px}" y1="${y1 - py}" x2="${x2 - px}" y2="${y2 - py}" stroke-width="1"/>`;
      const k = Math.max(2, Math.round(L / 4.5)); for (let i = 1; i < k; i++) { const t = i / k; s += `<line x1="${x1 + dx * t + px}" y1="${y1 + dy * t + py}" x2="${x1 + dx * t - px}" y2="${y1 + dy * t - py}" stroke-width=".8"/>`; }
      s += '</g>';
    }
    const sc = ['#7048e8', '#e8590c', '#c2255c', '#0b7285', '#5f3dc4', '#d6336c', '#087f5b', '#e67700']; let si = 0;
    for (const [a, b] of Object.entries(SNAKES)) {
      const [x1, y1] = ctr(+a), [x2, y2] = ctr(b), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; let d = '';
      for (let i = 0; i <= 24; i++) { const t = i / 24, w = Math.sin(t * Math.PI * 3.5) * 2.4 * (1 - t * .5); d += (i ? 'L' : 'M') + (x1 + dx * t + nx * w).toFixed(2) + ' ' + (y1 + dy * t + ny * w).toFixed(2); }
      s += `<path d="${d}" fill="none" stroke="${sc[si++ % 8]}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><text x="${x1}" y="${y1 + 2}" font-size="6" text-anchor="middle">🐍</text>`;
    }
    return s + '<g id="km-toks"></g></svg>';
  }

  function snakesAndLadders() {
    clearTimers();
    if (keyFn) removeEventListener('keydown', keyFn);
    let count = 2, seats = [true, false, true, true], bonus = true, stage = 'setup', st = null, busy = false, myKey;
    const names = i => i === 0 && seats[0] && typeof kidName === 'string' && kidName ? kidName.slice(0, 10) : (seats[i] ? 'Player ' : 'Robot ') + (i + 1);
    const T = (fn, ms) => timers.push(setTimeout(() => { if ($('#km-root')) fn(); }, ms));

    function setup() {
      stage = 'setup';
      app.innerHTML = `<div class="km-wrap" id="km-root"><h1>Snakes and Ladders 🐍🪜</h1><div class="q">Who plays? Press 1 to 4 for players.</div>
      <div class="km-pl">${[1, 2, 3, 4].map(n => `<button class="pill ${n === count ? 'on' : ''}" data-n="${n}" style="font-size:20px">${n} player${n > 1 ? 's' : ''}</button>`).join('')}</div>
      <div>${Array.from({ length: count }, (_, i) => `<button class="big km-seat" data-s="${i}" style="background:${COL[i]}">${EMO[i]} ${names(i)}: ${seats[i] ? 'Human 🙂' : 'Computer 🤖'}</button>`).join('')}</div>
      <div class="km-pl"><button class="pill ${bonus ? 'on' : ''}" id="km-bonus">6 gives an extra turn: ${bonus ? 'ON' : 'OFF'}</button></div>
      <button class="go km-roll km-start">Start! (Space)</button><div class="km-rule">Tap a name to switch Human or Computer.</div></div>`;
      app.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { count = +b.dataset.n; setup(); });
      app.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { seats[+b.dataset.s] = !seats[+b.dataset.s]; setup(); });
      $('#km-bonus').onclick = () => { bonus = !bonus; setup(); };
      $('.km-start').onclick = start;
    }
    const ruleText = () => `Land exactly on 100 to win. Roll too big? You stay put. ${bonus ? 'A 6 gives you another turn.' : 'No extra turns.'} 🪜 up, 🐍 down.`;

    function start() {
      st = { pl: Array.from({ length: count }, (_, i) => ({ name: names(i), human: seats[i], pos: 0 })), cur: 0, over: false }; stage = 'play'; busy = false;
      app.innerHTML = `<div class="km-wrap" id="km-root">${boardSvg()}<div class="km-status" id="km-st"></div>
      <div><span class="km-dice" id="km-dice">${SQ[5]}</span><button class="go km-roll" id="km-roll">Roll 🎲 (Space)</button></div>
      <div class="km-pl" id="km-pl"></div><div class="km-rule">${ruleText()}</div><div id="km-end"></div></div>`;
      $('#km-roll').onclick = () => { if (!busy && !st.over && st.pl[st.cur].human) roll(); };
      drawToks(); turn();
    }
    function tokXY(i, pos) { const o = [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]][i]; if (pos === 0) return [8 + i * 9, 105]; const [x, y] = ctr(pos); return [x + o[0] + 0, y + o[1] + 1]; }
    function drawToks() {
      const g = $('#km-toks'); if (!g.children.length) g.innerHTML = st.pl.map((p, i) => `<g class="km-tok" id="km-t${i}"><circle r="2.6" fill="${COL[i]}" stroke="#fff" stroke-width=".5"/><text y="1.4" font-size="3.6" text-anchor="middle">${EMO[i]}</text></g>`).join('');
      st.pl.forEach((p, i) => place(i, p.pos));
    }
    function place(i, pos, jump) { const [x, y] = tokXY(i, pos), t = $('#km-t' + i); t.classList.toggle('jump', !!jump); t.style.transform = `translate(${x}px,${y}px)`; }
    function list() { $('#km-pl').innerHTML = st.pl.map((p, i) => `<span class="km-p ${i === st.cur && !st.over ? 'on' : ''}" style="color:${COL[i]}">${EMO[i]} ${p.name} ${p.human ? '' : '🤖'} ${p.pos || 'start'}</span>`).join(''); }
    function turn() {
      if (st.over) return; const p = st.pl[st.cur]; list();
      $('#km-st').innerHTML = `${EMO[st.cur]} <span style="color:${COL[st.cur]}">${p.name}'s turn</span>${p.human ? ': press Space!' : ' (computer)'}`;
      $('#km-roll').disabled = !p.human; $('#km-roll').style.opacity = p.human ? 1 : .4;
      if (!p.human) T(roll, 900);
    }
    function roll() {
      busy = true; const v = rnd(6) + 1, d = $('#km-dice'); d.classList.add('spin'); $('#km-roll').disabled = true;
      let k = 0; const tick = () => { d.textContent = SQ[rnd(6)]; beep([300 + rnd(300)]); if (++k < 8) T(tick, 70); else { d.classList.remove('spin'); d.textContent = SQ[v - 1]; T(() => move(v), 350); } }; tick();
    }
    function move(v) {
      const i = st.cur, p = st.pl[i], r = applyTurn(p.pos, v, bonus);
      $('#km-st').innerHTML = `${EMO[i]} ${p.name} rolled a <b>${v}</b>${r.path.length ? '' : ' (too big, stays)'}`;
      let k = 0; const step = () => {
        if (k < r.path.length) { p.pos = r.path[k++]; place(i, p.pos); list(); T(step, 230); return; }
        if (r.jump) { beep(r.jump === 'ladder' ? [523, 659, 784, 988] : [440, 330, 247, 185]); $('#km-st').innerHTML = r.jump === 'ladder' ? `🪜 Ladder! Up to ${r.end}!` : `🐍 Snake! Down to ${r.end}!`; T(() => { p.pos = r.end; place(i, p.pos, true); list(); T(finish, 1100); }, 500); } else finish();
      };
      const finish = () => {
        if (r.won) return over(i);
        if (!r.extra) st.cur = (st.cur + 1) % st.pl.length; else $('#km-st').innerHTML = '🎉 A six! Roll again!';
        busy = false; T(turn, r.extra ? 600 : 200);
      };
      step();
    }
    function over(i) {
      st.over = true; stage = 'end'; list(); const p = st.pl[i];
      $('#km-roll').disabled = true;
      $('#km-st').innerHTML = p.human ? `🏆 ${p.name} wins!` : `🤖 ${p.name} wins this time!`;
      $('#km-end').innerHTML = '<button class="go km-roll km-again">Play again (Space)</button>';
      $('.km-again').onclick = setup;
      if (p.human) win(p.name + ' wins! Hooray!'); else beep([330, 262, 196]);
    }
    myKey = e => {
      if (!$('#km-root')) return removeEventListener('keydown', myKey);
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const go = e.key === ' ' || e.code === 'Space' || e.key === 'Enter';
      if (stage === 'setup') {
        if (/^[1-4]$/.test(e.key)) { count = +e.key; setup(); } else if (go && !document.activeElement.classList.contains('km-seat')) start();
      } else if (stage === 'play') { if (go && !busy && !st.over && st.pl[st.cur].human) roll(); }
      else if (stage === 'end' && go) setup();
    };
    keyFn = myKey; addEventListener('keydown', myKey);
    setup();
  }

  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🐍', 'Snakes and Ladders', '1 to 4 players, 6 = extra turn', '#2b8a3e', snakesAndLadders],
  ]);
})();
