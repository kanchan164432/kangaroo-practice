(function () {
  const BAND = 6;
  const css = document.createElement('style');
  css.textContent = `
  .kl-wrap{max-width:560px;margin:0 auto}
  .kl-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0;align-items:center}
  .kl-seat{display:flex;align-items:center;gap:10px;justify-content:space-between;background:#fff;border-radius:16px;padding:8px 12px;margin:8px auto;max-width:360px;box-shadow:0 4px 0 #0002;font-weight:700;font-size:clamp(16px,4.5vw,22px)}
  .kl-seat button{font:inherit;font-size:.85em;border:0;border-radius:12px;padding:8px 12px;background:#e9ecef;color:#222;cursor:pointer}
  .kl-turn{font-weight:800;font-size:clamp(16px,4.6vw,24px);color:#fff;border-radius:18px;padding:8px 12px;margin:6px 0;box-shadow:0 4px 0 #0003;transition:background .2s}
  .kl-bw{position:relative;width:min(96vw,520px);margin:6px auto}
  .kl-board{display:block;width:100%;aspect-ratio:1;margin:0;background:#fff;border-radius:10px;box-shadow:0 6px 0 #0003;touch-action:manipulation}
  .kl-t{transition:transform .14s linear;cursor:default}
  .kl-t text{font:800 .5px sans-serif;fill:#fff;text-anchor:middle;pointer-events:none}
  .kl-t .kl-in{transform-box:fill-box;transform-origin:center}
  .kl-t.leg{cursor:pointer}
  .kl-t.leg .kl-in{animation:kl-pulse .7s ease-in-out infinite}
  .kl-t.leg .kl-body{stroke:#ffd43b;stroke-width:.2}
  .kl-t.sel .kl-body{stroke:#111;stroke-width:.24}
  .kl-t.fin .kl-in{transform:scale(.6)}
  @keyframes kl-pulse{0%,100%{transform:scale(1.05)}50%{transform:scale(1.35)}}
  .kl-focus{position:fixed;inset:0;width:100vw;height:100%;max-width:none;margin:0;z-index:2147483000;overflow:auto;background:linear-gradient(#cfe8ff,#fdf6d8);display:flex;flex-direction:column;align-items:center;justify-content:center;overscroll-behavior:none;padding:6px;box-sizing:border-box;-webkit-user-select:none;user-select:none}
  .kl-focus .kl-bw{width:min(94vw,60vh)}
  .kl-focus .kl-log,.kl-focus .kl-small,.kl-focus #kl-auto,.kl-focus #kl-new,.kl-focus #kl-fb,.kl-focus h1{display:none}
  .kl-focus .kl-die{--s:clamp(48px,9vh,66px)}
  #kl-ub{display:none;position:fixed;right:10px;top:10px;z-index:2147483001;border:0;border-radius:14px;padding:10px 14px;font:800 15px inherit;background:#33316b;color:#fff;opacity:.85;overflow:hidden}
  .kl-focus #kl-ub{display:block}
  #kl-ub i{position:absolute;left:0;bottom:0;height:5px;width:0;background:#ffd43b}
  #kl-ub.hold i{width:100%;transition:width 1.4s linear}
  .kl-dieb{position:absolute;left:50%;top:50%;z-index:3;transform:translate(-50%,-50%) scale(1);transition:left .6s cubic-bezier(.3,.7,.3,1),top .6s cubic-bezier(.3,.7,.3,1),transform .6s;font:inherit;border:0;background:none;cursor:pointer;padding:0;display:flex;flex-direction:column;align-items:center;gap:4px;font-weight:800;font-size:clamp(15px,4vw,20px);color:#33316b}
  .kl-dieb.corner{transform:translate(-50%,-50%) scale(.62)}
  .kl-die{--s:clamp(52px,12vw,70px);width:var(--s);height:var(--s);perspective:380px;margin:0}
  #kl-lbl{display:block;min-height:1.4em;text-align:center;font-weight:800;color:#33316b}
  .kl-cube{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .45s cubic-bezier(.2,.8,.3,1)}
  .kl-die.rolling .kl-cube{transition:transform .13s linear}
  .kl-die.rolling{animation:kl-hop .5s ease-in-out infinite}
  .kl-f{position:absolute;inset:0;background:linear-gradient(145deg,#fff,#e6e6f0);border:3px solid #333;border-radius:14%;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:9%;backface-visibility:hidden;box-sizing:border-box}
  .kl-f i{width:72%;height:72%;border-radius:50%;margin:auto;background:transparent}
  .kl-f i.p{background:radial-gradient(circle at 35% 35%,#555,#111)}
  .kl-cube.blank .kl-f i{background:transparent}
  .kl-f1{transform:translateZ(calc(var(--s)/2))}
  .kl-f6{transform:rotateY(180deg) translateZ(calc(var(--s)/2))}
  .kl-f2{transform:rotateY(90deg) translateZ(calc(var(--s)/2))}
  .kl-f5{transform:rotateY(-90deg) translateZ(calc(var(--s)/2))}
  .kl-f3{transform:rotateX(90deg) translateZ(calc(var(--s)/2))}
  .kl-f4{transform:rotateX(-90deg) translateZ(calc(var(--s)/2))}
  .kl-dieb.ready .kl-die{filter:drop-shadow(0 0 8px #ffd43b) drop-shadow(0 0 4px #ffd43b)}
  @keyframes kl-hop{0%,100%{translate:0 0}50%{translate:0 -14px}}
  .kl-log{max-width:480px;margin:2px auto 8px;padding:0 8px;font-size:clamp(13px,3.4vw,16px);text-align:left;list-style:none}.kl-log li{padding:3px 8px;border-radius:8px;margin:2px 0;background:#f1f3f5}.kl-log li:first-child{font-weight:800;background:#fff3bf}.kl-log li.cap{background:#ffe3e3}
  .kl-msg{text-align:center;font-weight:700;min-height:1.5em;font-size:clamp(15px,4vw,20px);margin:4px 0}
  .kl-modes{flex-direction:column}.kl-modes .go{width:100%;max-width:420px;font-size:clamp(22px,6vw,34px);padding:14px 20px;min-height:64px}
  .kl-leave{min-height:48px;min-width:48px}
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
  // Fingerprint of the board for online play: the host sends it before every event, the joiner compares it with its own.
  const posHash = st => { let h = st.turn + 1; st.pos.forEach(a => a.forEach(x => { h = (h * 61 + x + 2) % 1000000007; })); return h; };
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
    if (window.KNet) KNet.leave();
    clearTimers(); let my = ++session;
    const live = () => my === session && root();
    let st = null, disp = null, phase = 'setup', L = [], sel = 0, tokEls = {}, msgEl, turnEl, dieEl, dieBtn, net = null;
    const isHuman = p => net ? true : cfg.types[p] === 'H';
    const label = p => net ? NAMES[st.colors[p]] + (p === net.me ? ' (You)' : net.bots && net.bots.has(p) ? ' 🤖' : ' (Friend)') : NAMES[st.colors[p]] + (isHuman(p) ? (cfg.types.slice(0, st.colors.length).filter(x => x === 'H').length === 1 ? ' (You)' : ' 🧒') : ' 🤖');
    const later = (f, ms) => timers.push(setTimeout(() => { if (live()) f(); }, ms));
    let auto = false;
    const mineNow = () => net ? st.turn === net.me : isHuman(st.turn);
    const autoStep = () => { // auto mode: roll and pick for me (only on my turns)
      if (!auto || !st || st.winner >= 0 || !mineNow()) return;
      if (phase === 'roll') later(() => { if (auto && phase === 'roll' && mineNow()) userRoll(true); }, 700);
      else if (phase === 'pick') later(() => { if (auto && phase === 'pick' && mineNow() && L.length) choose(aiPick(st, L, st.roll)); }, 700);
    };
    const setAuto = on => { auto = on; const b = document.getElementById('kl-auto'); if (b) { b.textContent = on ? '⚡ Auto: ON (tap to stop)' : '⚡ Auto: off'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.style.background = on ? '#fff3bf' : ''; } if (on) autoStep(); };
    const evs = []; const logEv = (m, cap) => { evs.unshift({ m, cap }); evs.length = Math.min(evs.length, 5); const el = document.getElementById('kl-log'); if (el) { el.innerHTML = ''; evs.forEach(e => { const li = document.createElement('li'); li.textContent = e.m; if (e.cap) li.className = 'cap'; el.appendChild(li); }); } };
    const say = m => { if (msgEl) msgEl.textContent = m; };

    function modeScreen() {
      if (window.KNet) KNet.leave();
      clearTimers(); my = ++session; phase = 'setup'; net = null;
      app.innerHTML = `<div id="kl-root" class="kl-wrap"><h1>Ludo 🎲</h1><div class="q">How do you want to play?</div>
        <div class="kl-row kl-modes"><button class="go" id="kl-mc" type="button">🤖 Play the computer</button>${window.KNet ? '<button class="go" id="kl-mf" type="button">👫 Play a friend online</button><button class="go" id="kl-mg" type="button">👨‍👩‍👧‍👦 Play 2 to 4 friends online</button>' : ''}</div>
        <div class="kl-small">Playing a friend online needs no sign-up and has no chat. You share a short code.</div></div>`;
      $('#kl-mc').onclick = setup; if (window.KNet) { $('#kl-mf').onclick = () => online(); $('#kl-mg').onclick = partyHome; }
    }
    function setup() {
      clearTimers(); my = ++session; phase = 'setup'; net = null;
      app.innerHTML = `<div id="kl-root" class="kl-wrap"><h1>Ludo 🎲</h1><div class="q">Who is playing?</div>
        <div class="kl-row" id="kl-n"></div><div id="kl-seats"></div>
        <div class="kl-small">Roll a 6 to leave home. Land on another colour to send it home. ★ and coloured start squares are safe. Bring all 4 home first!</div>
        <div class="kl-row"><button class="go" id="kl-start">▶ Play</button></div>
        <div class="kl-row"><button class="pill" id="kl-mode" type="button">⬅ Change how to play</button></div></div>`;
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
      draw(); $('#kl-start').onclick = () => start(); $('#kl-mode').onclick = modeScreen;
    }

    function start(starter, saved) {
      clearTimers(); const my2 = my = ++session;
      auto = false; evs.length = 0; { const lg = document.getElementById('kl-log'); if (lg) lg.innerHTML = ''; }
      st = newState(net ? (net.party ? seatColors(net.n) : [0, 2]) : seatColors(cfg.n)); st.turn = net && !net.party && starter === 1 ? 1 : 0;
      if (net) { net.seqOut = 0; net.seqIn = 0; net.inbox = []; }
      if (saved) { net.gameNo = saved.g; net.seqOut = saved.qo; net.seqIn = saved.qi; st.pos = saved.pos.map(a => a.slice()); st.turn = saved.t; st.winner = saved.w; }
      disp = st.pos.map(a => a.slice()); L = []; sel = 0; tokEls = {};
      app.innerHTML = `<div id="kl-root" class="kl-wrap"><button class="pill" id="kl-fb" type="button" title="Show only the game and lock it">🎯 Focus on the game</button><button id="kl-ub" type="button" aria-label="Hold to leave focus mode">🔒 Hold to exit<i></i></button><div class="kl-turn" id="kl-turn"></div><div class="kl-bw">${boardSvg()}<button class="kl-dieb" id="kl-roll" aria-label="Roll the dice"><div class="kl-die" id="kl-die"></div></button></div>
        <div class="kl-row"><span id="kl-lbl"></span></div>
        <div class="kl-msg" id="kl-msg" aria-live="polite"></div><ul class="kl-log" id="kl-log" aria-label="What happened"></ul>
        <div class="kl-small">Space or Enter rolls. Keys 1-4 or Left/Right then Enter pick a token.${net ? ' You are ' + NAMES[st.colors[net.me]] + '.' : ''}</div>
        <div class="kl-row" id="kl-end"></div>
        <div class="kl-row"><button class="pill" id="kl-auto" type="button" aria-pressed="false" title="Let the game roll the dice and move for you">⚡ Auto: off</button></div>
        <div class="kl-row">${net ? '<button class="pill kl-leave" id="kl-new" type="button">🚪 Leave game</button>' : '<button class="pill" id="kl-new">🔄 New game</button>'}</div></div>`;
      msgEl = $('#kl-msg'); turnEl = $('#kl-turn'); dieEl = $('#kl-die'); dieBtn = $('#kl-roll');
      { const root = $('#kl-root'), fb = $('#kl-fb'), ub = $('#kl-ub'); let ht = 0;
        const FS = document.fullscreenEnabled || document.webkitFullscreenEnabled;
        const isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
        const off = () => { root.classList.remove('kl-focus'); ub.classList.remove('hold'); if (isFs()) try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} };
        const onFs = () => { if (!isFs() && root.classList.contains('kl-focus') && !root.dataset.nofs) off(); };
        document.addEventListener('fullscreenchange', onFs); document.addEventListener('webkitfullscreenchange', onFs);
        fb.onclick = () => { root.classList.add('kl-focus'); root.dataset.nofs = ''; delete root.dataset.nofs; if (FS) try { const r = (root.requestFullscreen || root.webkitRequestFullscreen).call(root); if (r && r.catch) r.catch(() => {}); } catch (e) {} };
        const down = e => { e.preventDefault(); ub.classList.add('hold'); ht = setTimeout(off, 1400); };
        const up = () => { clearTimeout(ht); ub.classList.remove('hold'); };
        ub.addEventListener('pointerdown', down); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => ub.addEventListener(ev, up));
        ub.addEventListener('contextmenu', e => e.preventDefault()); }
      const tk = $('#kl-tk');
      st.pos.forEach((arr, p) => arr.forEach((_, t) => {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'kl-t');
        const c = st.colors[p];
        g.innerHTML = `<g class="kl-in"><circle r=".62" fill="transparent"/><circle class="kl-body" r=".42" fill="${HEX[c]}" stroke="#fff" stroke-width=".1"/><text y=".18">${t + 1}</text></g>`;
        g.onclick = () => tryMove(p, t); tk.appendChild(g); tokEls[p + '_' + t] = g;
      }));
      showDie(0); renderTokens(); { const ab = $('#kl-auto'); if (ab) { if (!net && cfg.types.slice(0, st.colors.length).filter(x => x === 'H').length > 1) ab.remove(); else ab.onclick = () => setAuto(!auto); } } $('#kl-new').onclick = net ? (net.party ? () => { partyClose(true); modeScreen(); } : () => KNet.leaveGame()) : setup; dieBtn.onclick = () => userRoll(true);
      const h = e => {
        if (!root()) return removeEventListener('keydown', h);
        if (e.ctrlKey || e.metaKey || e.altKey || phase === 'setup' || my2 !== session) return;
        const k = e.key;
        if (k === ' ' || k === 'Enter') {
          if (phase === 'roll' && isHuman(st.turn) && (!net || st.turn === net.me)) { e.preventDefault(); userRoll(false); }
          else if (phase === 'pick' && k === 'Enter') { e.preventDefault(); choose(L[sel]); }
          else if (phase !== 'over') e.preventDefault();
        } else if (phase === 'pick' && (k === 'ArrowLeft' || k === 'ArrowRight')) {
          e.preventDefault(); sel = (sel + (k === 'ArrowRight' ? 1 : L.length - 1)) % L.length; renderTokens();
        } else if (phase === 'pick' && /^[1-4]$/.test(k) && L.includes(+k - 1)) { e.preventDefault(); choose(+k - 1); }
      };
      addEventListener('keydown', h);
      persist();
      if (saved && st.winner >= 0) finish(st.winner);
      else if (saved && saved.r > 0) { st.roll = saved.r; showDie(st.roll); phase = 'rolling'; afterRoll(); } // a dice roll was made but not yet played
      else turnStart();
    }
    const FACE_ROT = ['', 'rotateY(-90deg)', 'rotateX(-90deg)', 'rotateX(90deg)', 'rotateY(90deg)', 'rotateY(180deg)'];
    let spin = 0;
    function showDie(v, tumble) {
      let cube = dieEl.firstChild;
      if (!cube || !cube.classList || !cube.classList.contains('kl-cube')) {
        dieEl.innerHTML = '<div class="kl-cube">' + [1, 2, 3, 4, 5, 6].map(n => `<div class="kl-f kl-f${n}">` + Array.from({ length: 9 }, (_, i) => `<i class="${FACES[n - 1].includes(i) ? 'p' : ''}"></i>`).join('') + '</div>').join('') + '</div>';
        cube = dieEl.firstChild;
      }
      cube.classList.toggle('blank', !v);
      if (tumble) { spin += 1; cube.style.transform = `rotateX(${spin * 140 + rnd(60)}deg) rotateY(${spin * 190 + rnd(60)}deg) rotateZ(${spin * 40}deg)`; return; }
      spin = 0;
      cube.style.transform = v ? FACE_ROT[v - 1] : 'rotateX(-24deg) rotateY(-30deg)'; // the number faces straight at the player
    }
    // The die lives on the board: it rolls in the centre, then glides to the corner of the player whose turn it is.
    function placeDie(corner) {
      if (!dieBtn) return;
      if (corner === undefined) { dieBtn.style.left = '50%'; dieBtn.style.top = '50%'; dieBtn.classList.remove('corner'); return; }
      const [bx, by] = YARD[corner];
      dieBtn.style.left = ((bx === 0 ? 0.7 : 14.3) / 15 * 100) + '%'; dieBtn.style.top = ((by === 0 ? 0.7 : 14.3) / 15 * 100) + '%'; dieBtn.classList.add('corner');
    }
    function renderTokens() {
      const groups = {};
      disp.forEach((arr, p) => arr.forEach((rel, t) => { const [x, y] = ptOf(st.colors[p], rel, t); (groups[x + ',' + y] = groups[x + ',' + y] || []).push([p, t, x, y, rel]); }));
      Object.values(groups).forEach(gr => gr.forEach(([p, t, x, y, rel], k) => {
        let dx = 0, dy = 0;
        if (gr.length > 1 && rel !== -1) { const a = 2 * Math.PI * k / gr.length; dx = Math.cos(a) * 0.2; dy = Math.sin(a) * 0.2; }
        const el = tokEls[p + '_' + t], isLeg = phase === 'pick' && p === st.turn && L.includes(t) && (!net || p === net.me);
        el.style.transform = `translate(${x + dx}px,${y + dy}px)`;
        el.setAttribute('class', 'kl-t' + (isLeg ? ' leg' : '') + (isLeg && L[sel] === t ? ' sel' : '') + (rel === 56 ? ' fin' : ''));
        if (isLeg) el.parentNode.appendChild(el);
      }));
    }
    function turnStart() {
      if (st.winner >= 0) return;
      const p = st.turn, c = st.colors[p]; phase = 'roll'; L = []; renderTokens();
      turnEl.style.background = HEX[c]; turnEl.style.color = c === 2 ? '#3a2a00' : '#fff';
      const mine = net ? p === net.me : isHuman(p);
      turnEl.textContent = DOT[c] + ' ' + label(p) + (net ? (mine ? ': your turn, roll the dice!' : net.bots && net.bots.has(p) ? ' is playing...' : ': waiting for your friend…') : isHuman(p) ? ': roll the dice!' : ' is playing...');
      dieEl.style.borderColor = HEX[c]; placeDie();
      dieBtn.classList.toggle('ready', mine); $('#kl-lbl').textContent = mine ? 'Tap the dice' : '';
      if (!isHuman(p)) later(() => roll(false), 800);
      if (net && net.bots && net.host && net.bots.has(p)) later(() => { if (phase === 'roll' && st.turn === p) hostRoll(1 + rnd(6)); }, 800);
      kick(); autoStep();
    }
    function roll(byClick, forced) {
      if (phase !== 'roll' || (byClick && !isHuman(st.turn))) return;
      phase = 'rolling'; dieBtn.classList.remove('ready'); $('#kl-lbl').textContent = ''; say(''); dieEl.classList.add('rolling'); beep([300, 380]);
      let i = 0; const v = forced || 1 + rnd(6); persist(v);
      const step = () => {
        if (i++ < 9) { showDie(1 + rnd(6), true); later(step, 130); }
        else { dieEl.classList.remove('rolling'); showDie(v); st.roll = v; afterRoll(); }
      };
      step();
    }
    function afterRoll() {
      const p = st.turn; L = legal(st, st.roll); { const cc = st.colors[p]; later(() => placeDie(cc), 700); }
      if (!L.length) { say(label(p) + ' rolled ' + st.roll + '. No move!'); logEv('🎲 ' + label(p) + ' rolled ' + st.roll + ' and could not move.'); later(() => { passTurn(st); persist(); turnStart(); }, 1000); return; }
      const same = L.every(t => st.pos[p][t] === st.pos[p][L[0]]);
      if (!isHuman(p)) { later(() => move(aiPick(st, L, st.roll)), 600); return; }
      if (L.length === 1 || same) { say('Moving...'); later(() => move(L[0]), 500); return; }
      if (net && net.bots && net.bots.has(p)) { phase = 'pick'; renderTokens(); if (net.host) later(() => { if (phase === 'pick' && st.turn === p) hostMove(aiPick(st, L, st.roll)); }, 700); return; }
      phase = 'pick'; sel = 0; renderTokens();
      say(net && st.turn !== net.me ? 'Waiting for your friend to pick a token…' : 'Pick a glowing token (click it or press ' + L.map(t => t + 1).join(', ') + ')'); kick(); autoStep();
    }
    function tryMove(p, t) { if (phase === 'pick' && p === st.turn && L.includes(t)) choose(t); }
    function move(t) {
      if (phase !== 'pick' && phase !== 'rolling') return;
      phase = 'busy'; L = []; renderTokens();
      const info = applyMove(st, t, st.roll), p = info.p, path = []; persist();
      if (info.from === -1) path.push(0); else for (let r = info.from + 1; r <= info.to; r++) path.push(r);
      let i = 0;
      const step = () => {
        if (i < path.length) { disp[p][t] = path[i++]; renderTokens(); beep([440 + i * 25]); later(step, 150); return; }
        let m = '';
        if (info.caps.length) { info.caps.forEach(([q, u]) => { disp[q][u] = -1; logEv('💥 ' + label(p) + ' cut ' + label(q) + "'s token. It goes back to the yard!", true); }); beep([300, 200, 150]); m = '💥 ' + label(p) + ' cut ' + label(info.caps[0][0]) + "'s token! Back to the yard! "; }
        renderTokens();
        if (info.won) return finish(p);
        if (info.to === 56) { m += 'Home! 🏠 '; logEv('🏠 ' + label(p) + ' got a token home!'); }
        if (info.extra) { m += 'Rolled a 6, roll again!'; logEv('🎲 ' + label(p) + ' rolled a 6 and goes again.'); }
        say(m);
        later(turnStart, info.caps.length ? 1800 : m ? 900 : 350);
      };
      step();
    }
    function finish(p) {
      phase = 'over'; const nm = NAMES[st.colors[p]];
      turnEl.style.background = HEX[st.colors[p]]; turnEl.style.color = st.colors[p] === 2 ? '#3a2a00' : '#fff'; turnEl.textContent = '🏆 ' + nm + ' wins!';
      if (net) {
        const me = p === net.me; turnEl.textContent = '🏆 ' + nm + (me ? ' wins! 🎉' : net.party ? ' wins!' : ' (your friend) wins!');
        say(me ? '🎉 You brought all 4 home!' : (net.party ? nm : 'Your friend') + ' brought all 4 home. Good game!');
        $('#kl-end').innerHTML = '<button class="go" id="kl-again" type="button">▶ Play again</button>'; $('#kl-again').onclick = playAgain;
        kick();
        if (me) win(nm + ' wins! Great job!');
        return;
      }
      say(isHuman(p) ? '🎉 You brought all 4 home!' : nm + ' (computer) wins this time. Try again!');
      $('#kl-end').innerHTML = '<button class="go" id="kl-again">▶ Play again</button>'; $('#kl-again').onclick = () => start();
      if (isHuman(p)) win(nm + ' wins! Great job!');
    }

    // ---------- online play (2 players: host = Red, friend = Yellow) ----------
    // The HOST is the referee: it makes every dice roll and sends it, so both screens always show the same game.
    // Messages: joiner -> host {k:'req'} (please roll), {k:'pick',t} (token), {k:'again'}, {k:'sync'};
    //           host -> joiner {k:'go',s} (start, s = who goes first), {k:'roll',n,v,h}, {k:'move',n,t,h}, {k:'snap',...}.
    // n counts events, h fingerprints the board before the event. Both sides then run the SAME rules code, so a mismatch in n or h
    // is caught and the host sends a full snapshot. Auto moves (only one possible token) are never sent: both sides do them.
    const ia = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
    const kick = () => { if (net) later(drain, 30); };
    // Nothing is played here unless it was sent: if the friend is away (refreshing) the host just waits.
    function hostRoll(v) { if (!tx({ k: 'roll', n: net.seqOut + 1, v, h: posHash(st) })) return; net.seqOut++; roll(false, v); }
    function hostMove(t) { if (!tx({ k: 'move', n: net.seqOut + 1, t, h: posHash(st) })) return; net.seqOut++; move(t); }
    // what is kept for a refresh: board, turn, a roll not yet played, event counters (h = 1 for the host)
    function persist(r) { if (net && !net.party && st && net.me >= 0) KNet.saveState({ h: net.host ? 1 : 0, g: net.gameNo, qo: net.seqOut, qi: net.seqIn, pos: st.pos, t: st.turn, r: r === undefined ? st.roll : r, w: st.winner }); }
    const ludoOk = s => !!s && typeof s === 'object' && (s.none === 1 ? s.h === 0 : (s.h === 0 || s.h === 1) && ia(s.g, 0, 1e6) && ia(s.qo, 0, 1e6) && ia(s.qi, 0, 1e6) && ia(s.t, 0, 1) && ia(s.r, 0, 6) && ia(s.w, -1, 1)
      && Array.isArray(s.pos) && s.pos.length === 2 && s.pos.every(a => Array.isArray(a) && a.length === 4 && a.every(x => ia(x, -1, 56))) && (s.w < 0 ? s.pos.every(a => !a.every(x => x === 56)) : s.r === 0 && s.pos[s.w].every(x => x === 56)));
    function hostSnap() { // the joiner is back (or the host came back): send the whole position so both screens agree again
      if (!net || !net.host || !st || phase === 'setup') return;
      if (phase === 'rolling' || phase === 'busy') return later(hostSnap, 200);
      tx(snapMsg());
    }
    function userRoll(byClick) {
      if (!net) return roll(byClick);
      if (phase !== 'roll' || st.turn !== net.me) return;
      if (net.host) hostRoll(1 + rnd(6));
      else if (tx({ k: 'req' }, 0)) { phase = 'waitroll'; dieBtn.classList.remove('ready'); $('#kl-lbl').textContent = ''; say('Rolling…'); }
      else say('Waiting for your friend to be back…');
    }
    function choose(t) {
      if (!net) return move(t);
      if (phase !== 'pick' || st.turn !== net.me || !L.includes(t)) return;
      if (net.host) hostMove(t);
      else if (tx({ k: 'pick', t }, 0)) { phase = 'waitmove'; renderTokens(); say('Moving…'); }
    }
    function playAgain() {
      if (!net || net.dead) return;
      if (net.host) { const g = net.gameNo + 1, s0 = net.party ? 0 : g % 2; if (!tx(net.party ? { k: 'go', s: 0, q: net.q } : { k: 'go', s: s0 })) return; net.gameNo = g; start(s0); }
      else say(tx({ k: 'again' }, 0) ? 'Asked your friend to start again…' : 'Your friend is away. Try again in a moment.');
    }
    let lastSync = 0;
    function resync() { net.inbox = []; if (Date.now() - lastSync < 1500) return; lastSync = Date.now(); tx({ k: 'sync' }, 0); }
    function ready(m) { // 'ok' = apply now, 'wait' = state still animating, 'drop' = not valid now
      const busy = phase === 'rolling' || phase === 'busy';
      if (net.host) {
        if (m.k === 'req') return phase === 'roll' ? (st.turn === them(m) && !(net.bots && net.bots.has(st.turn)) ? 'ok' : 'drop') : busy ? 'wait' : 'drop';
        if (m.k === 'pick') return phase === 'pick' && st.turn === them(m) && L.includes(m.t) && !(net.bots && net.bots.has(st.turn)) ? 'ok' : busy ? 'wait' : 'drop';
        if (m.k === 'again') return phase === 'over' ? 'ok' : 'drop';
        if (m.k === 'sync') return busy ? 'wait' : phase === 'setup' ? 'drop' : 'ok';
        return 'drop';
      }
      if (m.k === 'go' || m.k === 'snap') return 'ok';
      if (m.k === 'roll' || m.k === 'move') return busy ? 'wait' : 'ok';
      return 'drop';
    }
    function apply(m) {
      if (net.host) {
        if (m.k === 'req') hostRoll(1 + rnd(6));
        else if (m.k === 'pick') hostMove(m.t);
        else if (m.k === 'again') playAgain();
        else if (m.k === 'sync') tx(snapMsg(), net.party ? m.f : undefined);
        return;
      }
      if (m.k === 'go') { net.inbox = []; net.seqIn = 0; if (net.party) { if (P) P.started = true; net.q = m.q; net.n = m.q.length; net.me = m.q.indexOf(net.seat); net.bots = new Set(); if (net.me < 0) return; } start(m.s); return; }
      if (m.k === 'snap') {
        if (net.party && P) P.started = true;
        if (net.party && m.q) { net.q = m.q; net.n = m.q.length; net.me = m.q.indexOf(net.seat); net.bots = new Set(); for (let i = 0; i < net.n; i++) if (m.b >> i & 1) net.bots.add(i); }
        if (!st || phase === 'setup') start(m.u); // a refreshed joiner that never saw the start
        else if (net.party) { net.bots = new Set(); for (let i = 0; i < net.n; i++) if (m.b >> i & 1) net.bots.add(i); }
        clearTimers(); { const e = $('#kl-end'); if (e) e.innerHTML = ''; } net.seqIn = m.n; st.pos = m.p.map(a => a.slice()); st.turn = m.u; st.roll = m.r; st.winner = m.w; disp = st.pos.map(a => a.slice()); persist(m.r);
        dieEl.classList.remove('rolling'); L = []; say(''); renderTokens();
        if (st.winner >= 0) return finish(st.winner);
        if (st.roll > 0) { showDie(st.roll); phase = 'rolling'; afterRoll(); } else turnStart();
        return;
      }
      if (!st || m.n !== net.seqIn + 1 || m.h !== posHash(st)) return resync();
      if (m.k === 'roll') {
        if (phase !== 'roll' && phase !== 'waitroll') return resync();
        net.seqIn = m.n; phase = 'roll'; roll(false, m.v);
      } else if (m.k === 'move') {
        if ((phase !== 'pick' && phase !== 'waitmove') || !L.includes(m.t)) return resync();
        net.seqIn = m.n; phase = 'pick'; move(m.t);
      }
    }
    function drain() {
      if (!net || net.dead || my !== session) return;
      while (net.inbox.length) { const r = ready(net.inbox[0]); if (r === 'wait') return; const m = net.inbox.shift(); if (r === 'ok') apply(m); }
    }
    // strict checks of what the friend sent, before anything is queued
    function accept(d) {
      const k = d.k;
      if (net.host) {
        if (k === 'req' || k === 'again' || k === 'sync') return { k };
        if (k === 'pick' && ia(d.t, 0, 3)) return { k, t: d.t };
        return null;
      }
      if (k === 'go' && ia(d.s, 0, 1)) { if (!net.party) return { k, s: d.s }; return qOk(d.q) ? { k, s: d.s, q: d.q } : null; }
      if (k === 'snap' && net.party) { if (!qOk(d.q) || !ia(d.n, 0, 1e6) || !ia(d.u, 0, d.q.length - 1) || !ia(d.r, 0, 6) || !ia(d.w, -1, d.q.length - 1) || !ia(d.b, 0, 15) || !Array.isArray(d.p) || d.p.length !== d.q.length || !d.p.every(a => Array.isArray(a) && a.length === 4 && a.every(x => ia(x, -1, 56)))) return null; return d; }
      if ((k === 'roll' && ia(d.v, 1, 6) && ia(d.n, 1, 1e6) && ia(d.h, 0, 1e9 + 7)) || (k === 'move' && ia(d.t, 0, 3) && ia(d.n, 1, 1e6) && ia(d.h, 0, 1e9 + 7))) return d;
      if (k === 'snap' && ia(d.n, 0, 1e6) && ia(d.u, 0, 1) && ia(d.r, 0, 6) && ia(d.w, -1, 1) && Array.isArray(d.p) && d.p.length === 2 && d.p.every(a => Array.isArray(a) && a.length === 4 && a.every(x => ia(x, -1, 56)))) return d;
      return null;
    }

    // ---------- online play with 2 to 4 friends (a "party" room, relay /party/<code>) ----------
    // Same plan as above, but the HOST (seat 0) is the referee for everybody. Joiners send {k:'req'} / {k:'pick'} only to the host (to: 0);
    // the host sends roll / move / snap to all. If a friend's connection is gone for 20 seconds the host plays that colour as a computer.
    const PARTY = 'wss://kangaroo-play.kanchan164432.workers.dev/party/';
    const qOk = q => Array.isArray(q) && q.length >= 2 && q.length <= 4 && q.every((x, i) => ia(x, 0, 3) && (i === 0 || x > q[i - 1])) && q[0] === 0;
    const tx = (d, to) => net.party ? partySend(d, to) : KNet.send(d);
    const them = m => net.party ? m.pi : 1;
    function snapMsg() { const m = { k: 'snap', n: net.seqOut, p: st.pos, u: st.turn, r: st.roll, w: st.winner }; if (net.party) { m.q = net.q; m.b = [...net.bots].reduce((a, i) => a | 1 << i, 0); } return m; }
    let P = null; // the live party connection: { ws, code, seat, n, up, host, ended, ctx }
    function partySend(d, to) {
      try { if (P && P.ws && P.ws.readyState === 1) { const o = { t: 'm', d }; if (to !== undefined) o.to = to; P.ws.send(JSON.stringify(o)); return true; } } catch (e) {}
      return false;
    }
    function partyClose(bye) {
      if (!P) return; const c = P; P = null; c.ended = true; clearTimeout(c.rt); clearInterval(c.watch); (c.botT || []).forEach(clearTimeout);
      try { if (bye && c.ws.readyState === 1) { if (c.started && !c.host) c.ws.send('{"t":"m","to":0,"d":{"k":"lv"}}'); c.ws.send('{"t":"bye"}'); } c.ws.close(); } catch (e) {}
      if (net && net.party) net.dead = true;
    }
    const pcode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = 'Q'; for (let i = 0; i < 3; i++) c += A[rnd(A.length)]; return c; };
    function partyHome() {
      if (window.KNet) KNet.leave(); partyClose(true); clearTimers(); my = ++session; phase = 'setup'; net = null;
      app.innerHTML = `<div id="kl-root" class="kl-wrap"><h1>Ludo 🎲</h1><div class="q">Play with 2 to 4 friends online</div>
        <div class="kl-small">Each friend uses their own phone or computer. No sign-up and no chat. You share a short code.</div>
        <div class="kl-row"><button class="go" id="kl-pm" type="button">➕ Make a game</button></div>
        <div class="kl-row" id="kl-pn" hidden><button class="pill" data-n="2" type="button">2 players</button><button class="pill" data-n="3" type="button">3 players</button><button class="pill" data-n="4" type="button">4 players</button></div>
        <div class="kl-row"><input id="kl-pc" maxlength="4" autocomplete="off" autocapitalize="characters" aria-label="Game code" placeholder="CODE" style="font-size:26px;width:5.5em;text-align:center;text-transform:uppercase"><button class="go" id="kl-pj" type="button">🔑 Join</button></div>
        <div class="kl-small" id="kl-perr" role="status" style="color:#c92a2a"></div>
        <div class="kl-row"><button class="pill" id="kl-mode" type="button">⬅ Change how to play</button></div></div>`;
      $('#kl-mode').onclick = modeScreen;
      $('#kl-pm').onclick = () => { $('#kl-pn').hidden = false; };
      $('#kl-pn').querySelectorAll('button').forEach(b => b.onclick = () => partyConnect(pcode(), true, +b.dataset.n, 0));
      $('#kl-pj').onclick = () => { const c = $('#kl-pc').value.trim().toUpperCase(); if (!/^[A-HJ-NP-Z2-9]{4}$/.test(c)) { $('#kl-perr').textContent = 'The code has 4 letters or numbers.'; return; } partyConnect(c, false, 0, 0); };
    }
    const perr = txt => { const e = $('#kl-perr'); if (e) e.textContent = txt; };
    function partyConnect(code, host, n, tries) {
      partyClose(true); net = { party: true, me: -1, host, seqOut: 0, seqIn: 0, inbox: [], gameNo: 0, dead: false, n: n || 0, q: null, bots: new Set(), seat: host ? 0 : -1 };
      const ctx = net; let ws;
      try { ws = new WebSocket(PARTY + code + '?role=' + (host ? 'host&mig=1&n=' + n : 'join')); } catch (e) { return perr('Could not connect. Check your internet.'); }
      const c = P = { ws, code, seat: host ? 0 : -1, n, up: [], host, ended: false, ctx, started: false, down: [], botT: [] };
      const conn = setTimeout(() => { if (!c.ok && !c.ended) { partyClose(false); partyHome(); perr('Could not connect. Check your internet and try again.'); } }, 9000);
      c.watch = setInterval(() => { if (!root()) partyClose(true); }, 1000);
      ws.onmessage = ev => { if (P !== c) return; let o; try { o = JSON.parse(ev.data); } catch (e) { return; } onParty(c, o, conn, tries); };
      ws.onclose = () => { clearTimeout(conn); if (P === c && !c.ended) reconnect(c, 0); };
      ws.onerror = () => {};
    }
    function reconnect(c, k) {
      if (P !== c || c.ended) return;
      if (!c.ok) { partyClose(false); partyHome(); perr('Could not connect. Check your internet and try again.'); return; }
      if (k >= 22) { partyClose(false); net.dead = true; if (phase !== 'over') { phase = 'dead'; say('The connection was lost.'); if (!c.started) partyLobbyMsg('The connection was lost.'); } return; }
      say('Reconnecting…');
      c.rt = setTimeout(() => {
        if (P !== c || c.ended) return; let ws;
        try { ws = new WebSocket(PARTY + c.code + '?role=' + (c.host ? 'host' : 'join') + '&resume=1&seat=' + c.seat); } catch (e) { return reconnect(c, k + 1); }
        c.ws = ws; ws.onmessage = ev => { if (P !== c) return; let o; try { o = JSON.parse(ev.data); } catch (e) { return; } onParty(c, o, 0, 0); };
        ws.onclose = () => { if (P === c && !c.ended) reconnect(c, k + 1); }; ws.onerror = () => {};
      }, 2000);
    }
    const partyLobbyMsg = txt => { const e = $('#kl-pl'); if (e) e.textContent = txt; };
    function onParty(c, o, conn, tries) {
      const ctx = c.ctx;
      if (o.t === 'err') {
        clearTimeout(conn); const r = o.reason; c.ended = true;
        if (r === 'code-in-use' && c.host && tries < 6) { partyClose(false); return partyConnect(pcode(), true, c.n, tries + 1); }
        partyClose(false); if (c.ok) { net.dead = true; phase = phase === 'over' ? phase : 'dead'; return say(r === 'host-moved' ? 'Your friends carried on without you, and the computer plays your colour now. Tap Leave to go back.' : 'The game is not available any more.'); }
        partyHome(); return perr(r === 'room-full' ? 'That game is full or has already started.' : r === 'no-such-room' ? 'That code does not work. Check it, or ask for a new one.' : 'Could not start. Try again.');
      }
      if (o.t === 'hello') {
        clearTimeout(conn); const first = !c.ok; c.ok = true; c.seat = o.seat; c.n = o.n; c.up = o.up || []; net.seat = o.seat; net.n = o.n;
        if (first) return partyLobby(c);
        say(''); // a reconnect: the host sends everybody the board, a friend asks for it
        if (c.host) { if (c.started) later(hostSnap, 300); } else if (c.started) tx({ k: 'sync' }, 0);
        return;
      }
      if (o.t === 'host') { if (c.started && net && net.q && Number.isInteger(o.seat)) newHost(c, o.seat, o.old); return; }
      if (o.t === 'up') { const was = c.up; c.up = o.up || []; if (!c.started) return partyLobby(c); return partyPresence(c, was); }
      if (o.t === 'left') { c.ended = true; net.dead = true; clearTimers(); if (phase === 'over') { say('The host left.'); const a = $('#kl-again'); if (a) a.remove(); } else { phase = 'dead'; if (c.started) { say('The host left, so this game cannot go on. Tap Leave to play the computer instead.'); } else partyHome(), perr('The host left.'); } partyClose(false); return; }
      if (o.t === 'm' && o.d && typeof o.d === 'object') {
        if (net !== ctx || net.dead) return;
        const d = o.d, f = o.f;
        if (d.k === 'lv' && c.host && c.started && net.q) { const pi = net.q.indexOf(f); if (pi > 0) { clearTimeout(c.down[pi]); botSeat(pi, 'left the game'); } return; }
        if (!c.started && !(!c.host && (d.k === 'go' || d.k === 'snap'))) return;
        const m = accept(d); if (!m) return;
        if (c.host) { m.pi = net.q ? net.q.indexOf(f) : -1; m.f = f; if (m.pi < 0) return; }
        if (net.inbox.length >= 12) net.inbox.shift();
        net.inbox.push(m); drain();
      }
    }
    function partyLobby(c) {
      if (c.started) return;
      const seats = []; for (let i = 0; i < c.n; i++) seats.push(`<div class="kl-seat" style="border-left:14px solid ${HEX[i]}"><span>${DOT[i]} ${NAMES[i]}${i === c.seat ? ' (You)' : ''}</span><b>${c.up[i] ? '✅ Here' : '⏳ Waiting'}</b></div>`);
      const cnt = c.up.filter(Boolean).length;
      app.innerHTML = `<div id="kl-root" class="kl-wrap"><h1>Ludo 🎲</h1>
        ${c.host ? `<div class="q">Share this code with your friends</div><div style="font-size:clamp(40px,12vw,64px);font-weight:900;letter-spacing:.12em">${c.code}</div>
        <div class="kl-row"><button class="pill" id="kl-cp" type="button">📋 Copy code</button><button class="pill" id="kl-cl" type="button">🔗 Copy link</button></div>
        <div class="kl-small">Ask a grown-up before you share links. The code stops working after about 3 hours.</div>` : `<div class="q">You joined game ${c.code}</div><div class="kl-small">Wait for the host to start. You are ${NAMES[c.seat]}.</div>`}
        <div id="kl-seats">${seats.join('')}</div>
        <div class="kl-small" id="kl-pl" role="status"></div>
        <div class="kl-row">${c.host ? `<button class="go" id="kl-ps" type="button" ${cnt < 2 ? 'disabled' : ''}>▶ Start with ${cnt} players</button>` : ''}<button class="pill" id="kl-px" type="button">🚪 Leave</button></div></div>`;
      $('#kl-px').onclick = () => { partyClose(true); modeScreen(); };
      if (c.host) {
        $('#kl-cp').onclick = () => { try { navigator.clipboard.writeText(c.code); partyLobbyMsg('Code copied!'); } catch (e) { partyLobbyMsg('Code: ' + c.code); } };
        $('#kl-cl').onclick = () => { const u = location.origin + location.pathname.replace(/[^/]*$/, '') + 'kids.html#party=' + c.code; try { navigator.clipboard.writeText(u); partyLobbyMsg('Link copied!'); } catch (e) { partyLobbyMsg(u); } };
        $('#kl-ps').onclick = () => {
          const q = []; c.up.forEach((u, i) => { if (u) q.push(i); }); if (q.length < 2) return;
          try { c.ws.send('{"t":"lock"}'); } catch (e) {}
          c.started = true; net.q = q; net.n = q.length; net.me = 0; net.host = true; net.gameNo = 0; net.bots = new Set();
          tx({ k: 'go', s: 0, q }); start(0);
        };
      }
    }
    function botSeat(pi, why) { // the computer plays this seat from now on (host only)
      if (!net || !net.bots || net.bots.has(pi) || !st.colors) return; net.bots.add(pi); say(NAMES[st.colors[pi]] + ' ' + why + '. The computer plays for them.'); hostSnap();
      if (phase === 'roll' && st.turn === pi) later(() => { if (phase === 'roll' && st.turn === pi) hostRoll(1 + rnd(6)); }, 600);
      else if (phase === 'pick' && st.turn === pi) later(() => { if (phase === 'pick' && st.turn === pi) hostMove(aiPick(st, L, st.roll)); }, 600);
    }
    // the host left: the relay names the lowest seat still here as the new host. That friend's screen takes over the referee job
    // (it already has the same board, because every roll and move was sent to everybody) and the computer plays the old host's colour.
    function newHost(c, seat, old) {
      if (!net || net.dead || !st || !net.q) return;
      const pi = net.q.indexOf(seat), oi = net.q.indexOf(old); if (pi < 0) return;
      if (oi >= 0) net.bots.add(oi);
      const oldName = oi >= 0 ? NAMES[st.colors[oi]] : 'The old host', newName = NAMES[st.colors[pi]];
      if (seat !== c.seat) { say(`${oldName}'s player left. ${newName} runs the game now, and the computer plays ${oldName}.`); return; }
      c.host = true; net.host = true; net.seqOut = net.seqIn; net.inbox = [];
      say(`The host left. You run the game now, and the computer plays ${oldName}.`);
      if (phase === 'waitroll') phase = 'roll'; else if (phase === 'waitmove') phase = 'pick'; // my request to the old host is lost: play it myself
      if (phase === 'roll') turnStart();
      else if (phase === 'pick') { renderTokens(); if (net.bots.has(st.turn)) { const t0 = st.turn; later(() => { if (phase === 'pick' && st.turn === t0) hostMove(aiPick(st, L, st.roll)); }, 700); } }
      later(hostSnap, 600); // so every screen shows exactly this board, and knows which seats the computer plays
      later(() => { if (P !== c || !net.host) return; net.q.forEach((seat2, p2) => { if (p2 !== net.me && !net.bots.has(p2) && !c.up[seat2]) c.down[p2] = setTimeout(() => { if (P === c && !c.up[seat2]) botSeat(p2, 'is away'); }, 20000); }); }, 700);
    }
    function partyPresence(c, was) { // a seat went down or came back during the game
      if (!net || !net.q) return;
      net.q.forEach((seat, pi) => {
        const nowUp = !!c.up[seat], wasUp = !!was[seat]; if (pi === net.me) return;
        if (nowUp && !wasUp) { clearTimeout(c.down[pi]); if (c.host) { net.bots.delete(pi); later(hostSnap, 400); } say(NAMES[st.colors[pi]] + ' is back!'); }
        if (!nowUp && wasUp && !(c.host && net.bots.has(pi))) {
          say(NAMES[st.colors[pi]] + ' lost the connection…');
          if (c.host) c.down[pi] = setTimeout(() => { if (P !== c || c.up[seat]) return; botSeat(pi, 'is away'); }, 20000);
        }
      });
    }
    function online(code, saved) {
      if (!window.KNet) return;
      clearTimers(); my = ++session; phase = 'setup'; net = { me: -1, host: false, seqOut: 0, seqIn: 0, inbox: [], gameNo: 0, dead: false };
      const ctx = net;
      if (!saved) KNet.leave(); // a resumed game keeps its saved state: no leave()
      KNet.onPeer(role => {
        if (net !== ctx) return;
        net.host = role === 'host'; net.me = net.host ? 0 : 1;
        if (net.host) { net.gameNo = 0; start(0); KNet.send({ k: 'go', s: 0 }); }
        else KNet.saveState({ h: 0, none: 1 }); // the joiner has not seen the start yet
      });
      KNet.onResume(() => hostSnap());     // I refreshed and I am the host: tell the joiner where we are
      KNet.onFriendBack(() => hostSnap()); // the joiner refreshed or dropped: same
      KNet.onMessage(d => {
        if (net !== ctx || net.dead) return;
        const m = accept(d); if (!m) return;
        if (net.inbox.length >= 8) net.inbox.shift();
        net.inbox.push(m); drain();
      });
      // the friend left or dropped: this side becomes the referee and the computer plays the other colour, same rules code as the party bots
      KNet.onTakeover(() => {
        if (net !== ctx || net.dead || !st || phase === 'setup') return false;
        const bp = 1 - net.me; net.bots = new Set([bp]); net.host = true; net.inbox = [];
        if (phase === 'waitroll') phase = 'roll'; else if (phase === 'waitmove') phase = 'pick'; // my request to the old host is lost: ask again by playing it myself
        if (phase === 'roll') turnStart();
        else if (phase === 'pick') { renderTokens(); if (st.turn === bp) later(() => { if (phase === 'pick' && st.turn === bp) hostMove(aiPick(st, L, st.roll)); }, 700); }
        return true;
      });
      KNet.onLeft(why => {
        if (net !== ctx) return;
        net.dead = true; clearTimers();
        if (phase === 'over') { say(why === 'left' ? 'Your friend left.' : 'The connection was lost.'); const a = $('#kl-again'); if (a) a.remove(); return 'quiet'; }
        phase = 'dead';
      });
      const o = { onBack: modeScreen, alive: '#kl-root' };
      if (saved) {
        net.host = saved.h === 1; net.me = net.host ? 0 : 1;
        if (saved.none) app.innerHTML = '<div id="kl-root" class="kl-wrap"><h1>Ludo 🎲</h1><div class="q">Getting your game back…</div></div>'; else start(0, saved);
        KNet.rejoin(o); KNet.saveState(saved); // saved again: leave() in the menu had wiped it
      } else if (code != null) KNet.joinRoom(code, 'ludo', o); else KNet.open('ludo', o);
    }
    (window.KNetGames = window.KNetGames || {}).ludo = Object.assign(window.KNetGames.ludo || {}, { name: 'Ludo', emoji: '🎲', band: BAND, join: code => online(code), partyHome: () => partyHome(), partyJoin: code => { partyHome(); const i = $('#kl-pc'); if (i) { i.value = code; $('#kl-pj').click(); } }, resume: () => { const s = KNet.takeState(); if (ludoOk(s)) online(null, s); } });
    modeScreen();
  }
  (window.KNetGames = window.KNetGames || {}).ludo = Object.assign(window.KNetGames.ludo || {}, { name: 'Ludo', emoji: '🎲', band: BAND, join: null });

  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🎲', 'Ludo', '2 to 4 players, vs computer', '#e03131', ludo],
  ]);
})();
