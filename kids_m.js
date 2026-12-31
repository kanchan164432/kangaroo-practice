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
  // Fingerprint for online play: the host sends it with every roll, the friend compares it with its own board.
  const snHash = (a, b, u) => ((a * 131 + b) * 7 + u + 1) % 1000000007;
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
  .km-modes{display:flex;flex-direction:column;align-items:center;gap:10px;margin:10px 0}.km-modes .go{width:100%;max-width:420px;font-size:clamp(22px,6vw,34px);padding:14px 20px;min-height:64px}
  .km-leave{min-height:48px;min-width:48px}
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
    if (window.KNet) KNet.leave();
    clearTimers();
    if (keyFn) removeEventListener('keydown', keyFn);
    let count = 2, seats = [true, false, true, true], bonus = true, stage = 'mode', st = null, busy = false, myKey, net = null;
    const mine = i => net ? i === net.me : st.pl[i].human;
    const bon = () => net ? true : bonus;
    const names = i => i === 0 && seats[0] && typeof kidName === 'string' && kidName ? kidName.slice(0, 10) : (seats[i] ? 'Player ' : 'Robot ') + (i + 1);
    const T = (fn, ms) => timers.push(setTimeout(() => { if ($('#km-root')) fn(); }, ms));

    function modeScreen() {
      if (window.KNet) KNet.leave();
      clearTimers(); stage = 'mode'; net = null; busy = false;
      app.innerHTML = `<div class="km-wrap" id="km-root"><h1>Snakes and Ladders 🐍🪜</h1><div class="q">How do you want to play?</div>
      <div class="km-modes"><button class="go" id="km-mc" type="button">🤖 Play the computer</button>${window.KNet ? '<button class="go" id="km-mf" type="button">👫 Play a friend online</button>' : ''}</div>
      <div class="km-rule">Playing a friend online needs no sign-up and has no chat. You share a short code.</div></div>`;
      $('#km-mc').onclick = setup; if (window.KNet) $('#km-mf').onclick = () => online();
    }
    function setup() {
      clearTimers(); net = null; stage = 'setup'; busy = false;
      app.innerHTML = `<div class="km-wrap" id="km-root"><h1>Snakes and Ladders 🐍🪜</h1><div class="q">Who plays? Press 1 to 4 for players.</div>
      <div class="km-pl">${[1, 2, 3, 4].map(n => `<button class="pill ${n === count ? 'on' : ''}" data-n="${n}" style="font-size:20px">${n} player${n > 1 ? 's' : ''}</button>`).join('')}</div>
      <div>${Array.from({ length: count }, (_, i) => `<button class="big km-seat" data-s="${i}" style="background:${COL[i]}">${EMO[i]} ${names(i)}: ${seats[i] ? 'Human 🙂' : 'Computer 🤖'}</button>`).join('')}</div>
      <div class="km-pl"><button class="pill ${bonus ? 'on' : ''}" id="km-bonus">6 gives an extra turn: ${bonus ? 'ON' : 'OFF'}</button></div>
      <button class="go km-roll km-start">Start! (Space)</button><div class="km-rule">Tap a name to switch Human or Computer.</div>
      <div class="km-pl"><button class="pill km-leave" id="km-mode" type="button">⬅ Change how to play</button></div></div>`;
      app.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { count = +b.dataset.n; setup(); });
      app.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { seats[+b.dataset.s] = !seats[+b.dataset.s]; setup(); });
      $('#km-bonus').onclick = () => { bonus = !bonus; setup(); };
      $('.km-start').onclick = () => start(); $('#km-mode').onclick = modeScreen;
    }
    const ruleText = () => `Land exactly on 100 to win. Roll too big? You stay put. ${bon() ? 'A 6 gives you another turn.' : 'No extra turns.'} 🪜 up, 🐍 down.`;

    // keep the game safe across a page refresh: the position AFTER the current roll, so a refresh mid-animation loses nothing
    function save(v) {
      if (!net || !st || net.me < 0) return;
      const pos = [st.pl[0].pos, st.pl[1].pos]; let cur = st.cur, over = st.over;
      if (v) { const r = applyTurn(pos[cur], v, true); pos[cur] = r.end; if (r.won) over = true; else if (!r.extra) cur = 1 - cur; }
      KNet.saveState({ me: net.me, gn: net.gameNo, so: net.seqOut, si: net.seqIn, pos, cur, over });
    }
    function start(first, rs) {
      clearTimers();
      st = net ? { pl: [0, 1].map(i => ({ name: i === net.me ? 'You' : 'Friend', human: true, pos: 0 })), cur: first ? 1 : 0, over: false }
        : { pl: Array.from({ length: count }, (_, i) => ({ name: names(i), human: seats[i], pos: 0 })), cur: 0, over: false };
      stage = 'play'; busy = false; if (net) { net.inbox = []; net.seqIn = rs ? rs.si : 0; net.seqOut = rs ? rs.so : 0; net.waiting = false; }
      if (rs) { st.pl[0].pos = rs.pos[0]; st.pl[1].pos = rs.pos[1]; st.cur = rs.cur; }
      app.innerHTML = `<div class="km-wrap" id="km-root">${boardSvg()}<div class="km-status" id="km-st"></div>
      <div><span class="km-dice" id="km-dice">${SQ[5]}</span><button class="go km-roll" id="km-roll">Roll 🎲 (Space)</button></div>
      <div class="km-pl" id="km-pl"></div><div class="km-rule">${ruleText()}</div><div id="km-end"></div>${net ? '<div class="km-pl"><button class="pill km-leave" id="km-lv" type="button">🚪 Leave game</button></div>' : ''}</div>`;
      $('#km-roll').onclick = () => { if (!busy && !st.over && mine(st.cur)) userRoll(); };
      if (!net && window.KAuto) KAuto.make({ host: '#km-root', before: '#km-end', alive: () => $('#km-root'), step: () => { if (st.over) return 'stop'; if (busy || !mine(st.cur)) return false; userRoll(); return true; } });
      if (net) $('#km-lv').onclick = () => KNet.leaveGame();
      drawToks();
      if (rs && rs.over) over(rs.pos[0] === 100 ? 0 : 1, true); else { turn(); if (!rs) save(); }
    }
    function tokXY(i, pos) { const o = [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]][i]; if (pos === 0) return [8 + i * 9, 105]; const [x, y] = ctr(pos); return [x + o[0] + 0, y + o[1] + 1]; }
    function drawToks() {
      const g = $('#km-toks'); if (!g.children.length) g.innerHTML = st.pl.map((p, i) => `<g class="km-tok" id="km-t${i}"><circle r="2.6" fill="${COL[i]}" stroke="#fff" stroke-width=".5"/><text y="1.4" font-size="3.6" text-anchor="middle">${EMO[i]}</text></g>`).join('');
      st.pl.forEach((p, i) => place(i, p.pos));
    }
    function place(i, pos, jump) { const [x, y] = tokXY(i, pos), t = $('#km-t' + i); t.classList.toggle('jump', !!jump); t.style.transform = `translate(${x}px,${y}px)`; }
    function list() { $('#km-pl').innerHTML = st.pl.map((p, i) => `<span class="km-p ${i === st.cur && !st.over ? 'on' : ''}" style="color:${COL[i]}">${EMO[i]} ${p.name} ${p.human ? '' : '🤖'} ${p.pos || 'start'}</span>`).join(''); }
    function turn() {
      if (st.over || (net && busy)) return; const p = st.pl[st.cur], m = mine(st.cur); list();
      $('#km-st').innerHTML = net ? `${EMO[st.cur]} <span style="color:${COL[st.cur]}">${m ? 'Your turn' : "Your friend's turn"}</span>${m ? ': press Space!' : ' (waiting…)'}`
        : `${EMO[st.cur]} <span style="color:${COL[st.cur]}">${p.name}'s turn</span>${p.human ? ': press Space!' : ' (computer)'}`;
      $('#km-roll').disabled = !m || (net && net.waiting); $('#km-roll').style.opacity = m ? 1 : .4;
      if (!net && !p.human) T(roll, 900);
      if (net) kick();
    }
    function roll(forced) {
      busy = true; const v = forced || rnd(6) + 1, d = $('#km-dice'); d.classList.add('spin'); $('#km-roll').disabled = true;
      let k = 0; const tick = () => { d.textContent = SQ[rnd(6)]; beep([300 + rnd(300)]); if (++k < 8) T(tick, 70); else { d.classList.remove('spin'); d.textContent = SQ[v - 1]; T(() => move(v), 350); } }; tick();
    }
    function move(v) {
      const i = st.cur, p = st.pl[i], r = applyTurn(p.pos, v, bon());
      $('#km-st').innerHTML = `${EMO[i]} ${p.name} rolled a <b>${v}</b>${r.path.length ? '' : ' (too big, stays)'}`;
      let k = 0; const step = () => {
        if (k < r.path.length) { p.pos = r.path[k++]; place(i, p.pos); list(); T(step, 230); return; }
        if (r.jump) { beep(r.jump === 'ladder' ? [523, 659, 784, 988] : [440, 330, 247, 185]); $('#km-st').innerHTML = r.jump === 'ladder' ? `🪜 Ladder! Up to ${r.end}!` : `🐍 Snake! Down to ${r.end}!`; T(() => { p.pos = r.end; place(i, p.pos, true); list(); T(finish, 1100); }, 500); } else finish();
      };
      const finish = () => {
        if (r.won) return over(i);
        if (!r.extra) st.cur = (st.cur + 1) % st.pl.length; else $('#km-st').innerHTML = '🎉 A six! Roll again!';
        busy = false; T(turn, r.extra ? 600 : 200); if (net) kick();
      };
      step();
    }
    function over(i, quiet) {
      st.over = true; stage = 'end'; busy = false; list(); const p = st.pl[i];
      $('#km-roll').disabled = true;
      if (net) {
        const me = i === net.me; $('#km-st').innerHTML = me ? '🏆 You win!' : '🏆 Your friend wins!';
        $('#km-end').innerHTML = '<button class="go km-roll km-again" type="button">Play again (Space)</button>'; $('.km-again').onclick = playAgain;
        if (!quiet) { if (me) win('You win! Hooray!'); else beep([330, 262, 196]); }
        return;
      }
      $('#km-st').innerHTML = p.human ? `🏆 ${p.name} wins!` : `🤖 ${p.name} wins this time!`;
      $('#km-end').innerHTML = '<button class="go km-roll km-again">Play again (Space)</button>';
      $('.km-again').onclick = setup;
      if (p.human) win(p.name + ' wins! Hooray!'); else beep([330, 262, 196]);
    }

    // ---------- online play (2 players: host = 🚀, friend = 🐸) ----------
    // The HOST rolls every dice and sends the number; both screens then run the same rules code, so they always match.
    // Messages: friend -> host {k:'req'} (please roll), {k:'again'}, {k:'sync'};  host -> friend {k:'go',s}, {k:'roll',n,v,h}, {k:'snap',n,a,b,u}.
    // n counts rolls and h fingerprints the board before the roll; if either is off the friend asks for a snapshot.
    const ia = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
    const kick = () => { if (net) T(drain, 30); };
    const hnow = () => snHash(st.pl[0].pos, st.pl[1].pos, st.cur);
    function hostRoll() { const v = rnd(6) + 1; if (!KNet.send({ k: 'roll', n: net.seqOut + 1, v, h: hnow() })) return; net.seqOut++; save(v); roll(v); }
    function userRoll() {
      if (!net) return roll();
      if (busy || st.over || st.cur !== net.me || net.waiting || !KNet.connected) return;
      if (net.host) hostRoll();
      else { net.waiting = true; $('#km-roll').disabled = true; $('#km-st').textContent = 'Rolling…'; if (!KNet.send({ k: 'req' })) { net.waiting = false; $('#km-st').textContent = 'Could not reach your friend.'; $('#km-roll').disabled = false; } }
    }
    function playAgain() {
      if (!net || net.dead) return;
      if (net.host) { if (!KNet.connected) return; net.gameNo++; const s = net.gameNo % 2; start(s); KNet.send({ k: 'go', s }); }
      else { $('#km-st').textContent = 'Asked your friend to start again…'; KNet.send({ k: 'again' }); }
    }
    let lastSync = 0;
    function resync() { net.inbox = net.inbox.filter(x => x.k === 'go'); if (Date.now() - lastSync < 1500) return; lastSync = Date.now(); KNet.send({ k: 'sync' }); }
    function ready(m) { // 'ok' = apply now, 'wait' = still animating, 'drop' = not valid now
      if (net.host) {
        if (!st) return 'drop';
        if (m.k === 'req') return st.over ? 'drop' : busy ? 'wait' : st.cur === 1 ? 'ok' : 'drop';
        if (m.k === 'again') return st.over ? 'ok' : 'drop';
        if (m.k === 'sync') return busy ? 'wait' : 'ok';
        return 'drop';
      }
      if (m.k === 'go' || m.k === 'snap') return 'ok';
      if (m.k === 'roll') return busy ? 'wait' : 'ok';
      return 'drop';
    }
    const snap = () => KNet.send({ k: 'snap', n: net.seqOut, a: st.pl[0].pos, b: st.pl[1].pos, u: st.cur });
    function apply(m) {
      if (net.host) {
        if (m.k === 'req') hostRoll(); else if (m.k === 'again') playAgain();
        else if (m.k === 'sync') snap();
        return;
      }
      if (m.k === 'go') { start(m.s); return; }
      if (m.k === 'snap') {
        if (st.over) return;
        clearTimers(); busy = false; net.waiting = false; net.inbox = []; net.seqIn = m.n;
        st.pl[0].pos = m.a; st.pl[1].pos = m.b; st.cur = m.u; stage = 'play';
        st.pl.forEach((q, i) => place(i, q.pos)); save();
        if (m.a === 100 || m.b === 100) return over(m.a === 100 ? 0 : 1);
        return turn();
      }
      if (!st || st.over) return;
      if (m.n !== net.seqIn + 1 || m.h !== hnow()) return resync();
      net.seqIn = m.n; net.waiting = false; save(m.v); roll(m.v);
    }
    function drain() {
      if (!net || net.dead) return;
      while (net.inbox.length) { const r = ready(net.inbox[0]); if (r === 'wait') return; const m = net.inbox.shift(); if (r === 'ok') apply(m); }
    }
    // strict checks of what the friend sent, before anything is queued
    function accept(d) {
      const k = d.k;
      if (net.host) return k === 'req' || k === 'again' || k === 'sync' ? { k } : null;
      if (k === 'go' && ia(d.s, 0, 1)) return { k, s: d.s };
      if (k === 'roll' && ia(d.v, 1, 6) && ia(d.n, 1, 1e6) && ia(d.h, 0, 1e9 + 7)) return d;
      if (k === 'snap' && ia(d.n, 0, 1e6) && ia(d.a, 0, 100) && ia(d.b, 0, 100) && ia(d.u, 0, 1) && !(d.a === 100 && d.b === 100)) return d;
      return null;
    }
    function online(code) {
      if (!window.KNet) return;
      clearTimers(); stage = 'mode'; busy = false;
      net = { me: -1, host: false, seqOut: 0, seqIn: 0, inbox: [], gameNo: 0, dead: false, waiting: false };
      const ctx = net;
      KNet.leave();
      KNet.onPeer(role => {
        if (net !== ctx) return;
        net.host = role === 'host'; net.me = net.host ? 0 : 1;
        if (net.host) { net.gameNo = 0; start(0); KNet.send({ k: 'go', s: 0 }); }
      });
      hook(ctx);
      const o = { onBack: modeScreen, alive: '#km-root' };
      if (code != null) KNet.joinRoom(code, 'snakes', o); else KNet.open('snakes', o);
    }
    function hook(ctx) { // message, friend-left and friend-back handlers (shared with resume)
      KNet.onMessage(d => {
        if (net !== ctx || net.dead) return;
        const m = accept(d); if (!m) return;
        if (net.inbox.length >= 8) net.inbox.shift();
        net.inbox.push(m); drain();
      });
      KNet.onFriendBack(() => { if (net === ctx && !net.dead && net.waiting && !busy) { net.waiting = false; turn(); } }); // our roll request may have been lost
      // the friend left or dropped: turn their rocket/frog into the computer and carry on from the same squares
      KNet.onTakeover(() => {
        if (net !== ctx || !st || net.me < 0 || stage !== 'play' || st.over) return false;
        const me = net.me; net = null; bonus = true; count = 2;
        st.pl.forEach((p, i) => { p.human = i === me; p.name = i === me ? (typeof kidName === 'string' && kidName ? kidName.slice(0, 10) : 'Player') : 'Computer'; });
        if (!busy) { clearTimers(); turn(); } else list();
        return true;
      });
      KNet.onLeft(why => {
        if (net !== ctx) return;
        net.dead = true; clearTimers();
        if (st && st.over) { $('#km-st').textContent = why === 'left' ? 'Your friend left.' : 'The connection was lost.'; const a = $('.km-again'); if (a) a.remove(); return 'quiet'; }
        stage = 'dead';
      });
    }
    // after a page refresh: rebuild the online game from the saved position, then rejoin the same room
    function resume() {
      const s = KNet.takeState();
      if (!s || typeof s !== 'object' || !ia(s.me, 0, 1) || !ia(s.gn, 0, 1e6) || !ia(s.so, 0, 1e6) || !ia(s.si, 0, 1e6) || !Array.isArray(s.pos) || s.pos.length !== 2 || !ia(s.pos[0], 0, 100) || !ia(s.pos[1], 0, 100)
        || !ia(s.cur, 0, 1) || typeof s.over !== 'boolean' || s.over !== (s.pos[0] === 100 || s.pos[1] === 100) || (s.pos[0] === 100 && s.pos[1] === 100)) return;
      clearTimers();
      net = { me: s.me, host: s.me === 0, seqOut: s.so, seqIn: s.si, inbox: [], gameNo: s.gn, dead: false, waiting: false };
      const ctx = net;
      hook(ctx); start(0, s);
      KNet.onResume(() => { if (net === ctx) { if (net.host) snap(); else KNet.send({ k: 'sync' }); } }); // make sure both boards match after a roll that may have been lost
      KNet.rejoin({ onBack: modeScreen, alive: '#km-root' });
      save(); // rejoin() cleared the stored copy; put it back
    }
    myKey = e => {
      if (!$('#km-root')) return removeEventListener('keydown', myKey);
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const go = e.key === ' ' || e.code === 'Space' || e.key === 'Enter';
      if (stage === 'mode' || stage === 'dead') return;
      if (stage === 'setup') {
        if (/^[1-4]$/.test(e.key)) { count = +e.key; setup(); } else if (go && !document.activeElement.classList.contains('km-seat')) start();
      } else if (stage === 'play') { if (go && !busy && !st.over && mine(st.cur)) userRoll(); }
      else if (stage === 'end' && go) { if (net) playAgain(); else setup(); }
    };
    keyFn = myKey; addEventListener('keydown', myKey);
    (window.KNetGames = window.KNetGames || {}).snakes = Object.assign(window.KNetGames.snakes || {}, { name: 'Snakes and Ladders', emoji: '🐍', band: BAND, join: code => online(code), resume });
    modeScreen();
  }
  (window.KNetGames = window.KNetGames || {}).snakes = Object.assign(window.KNetGames.snakes || {}, { name: 'Snakes and Ladders', emoji: '🐍', band: BAND, join: null });

  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🐍', 'Snakes and Ladders', '1 to 4 players, 6 = extra turn', '#2b8a3e', snakesAndLadders],
  ]);
})();
