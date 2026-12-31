/* KNet: "Play with a friend" for two children, no sign-up, no accounts, no chat.
 * It joins two browsers in a tiny room on the relay (play-relay/) and passes small JSON messages between them.
 * Nothing personal is sent: no names, no free text. Every incoming message is cleaned and checked before a game sees it.
 *
 * HOW A BOARD GAME ADOPTS IT (about 10 lines)
 *   1. Register the game so the explainer lists it and the invite link can open it (order of script files does not matter):
 *        (window.KNetGames = window.KNetGames || {}).connect4 = { name: 'Connect Four', emoji: '🔴', band: 6, join: null };
 *      The name must equal the game's name on its menu button. Inside the game function set
 *        window.KNetGames.connect4.join = code => online(code);   // called by invite links (#join=CODE&g=connect4)
 *   2. In the game's start screen add a "Play a friend online" button that calls
 *        KNet.leave();                                   // clears old handlers and any old room
 *        KNet.onPeer(role => { ... });                   // friend arrived (role is 'host' or 'join'); host usually starts the game
 *        KNet.onMessage(d => { ... });                   // d is a cleaned object, never trust it further: check ranges
 *        KNet.onLeft(why => { ... });                    // 'left' | 'lost'; return 'quiet' to hide the built-in "friend left" box
 *        KNet.open('connect4', { onBack: menuFn });      // shows "Make a room / I have a code" (or KNet.createRoom / KNet.joinRoom)
 *   3. Send moves with KNet.send({ k: 'move', c: 3 }). Keep it small (under 380 characters), numbers and short words only.
 *      Make ONE side (the host, KNet.role === 'host') the referee for anything random, and send the result, never ask both to roll.
 *   4. Add a "Leave game" button that calls KNet.leaveGame() (leaves the room and calls onBack).
 *
 * KEEPING THE GAME ACROSS A REFRESH (and short signal drops)
 *   a. After every change to the game (your move, or a move you received) call KNet.saveState(obj). obj is plain JSON
 *      (numbers, strings, arrays, objects) holding EVERYTHING needed to redraw the game and carry on, including which side you are
 *      and whose turn it is, and private things like your own hand or fleet. It is kept in this tab's sessionStorage only.
 *   b. Inside the game function, next to .join, also set  window.KNetGames.key.resume = () => { ... }  which
 *        const s = KNet.takeState();        // the saved object, or null (then do nothing and return)
 *        ...rebuild the online game screen from s with the same handlers as a normal online game (no new game!)...
 *        KNet.onResume(() => { ... });      // optional: friend is connected again after the refresh (e.g. ask for a sync)
 *        KNet.rejoin({ onBack: menuFn });   // reconnects to the same room, same side. Must be called or the saved game is dropped
 *      Do NOT call KNet.leave() inside resume (it would erase the saved game). KNet.onFriendBack(fn) is optional: the friend came back.
 *   c. While the friend is away KNet.send() returns false; do NOT play a move locally when send fails.
 * API
 *   KNet.open(game, opts)            start panel: Make a room / I have a code / How does this work?
 *   KNet.createRoom(game, opts)      host: makes a code, connects, shows the code, Copy code, Copy link, Share
 *   KNet.joinRoom(code, game, opts)  join with a typed or linked code (checks it gently, accepts dashes and spaces)
 *   opts: { container: element (default #app), onBack: function called by every "Back" button }
 *   KNet.onPeer(fn) KNet.onMessage(fn) KNet.onLeft(fn)   one handler each, replaced on every call, cleared by leave()
 *   KNet.send(obj) -> true/false     KNet.leave()     KNet.leaveGame()
 *   KNet.role ('host'|'join'|'')     KNet.connected (both players are in)
 *   KNet.explain()                   the "Play with a friend" help pop-up (also on the 👫 header button)
 *   KNet.games()                     list of registered games [{key,name,emoji}]
 *   KNet.handleHash(openByName)      called by kids_z.js: opens #join=CODE&g=KEY links
 *   KNet.fmt(code), KNet.normalise(text), KNet.clean(obj)   small helpers (also used by tests)
 * Messages are only relayed to the other player: the relay never stores them. Codes are never logged or stored.
 */
(function () {
  'use strict';
  const RELAY = 'wss://kangaroo-play.kanchan164432.workers.dev/room/';
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const PUBLIC = 'https://kangaroo.kanchankumari.com/kids.html';
  const CONNECT_MS = 12000, HOST_WAIT_MS = 20 * 60 * 1000, PING_MS = 25000, MAX_MSG = 380;

  let ws = null, role = '', code = '', game = '', O = {}, H = {}, hello = false, peer = false, ended = false, tries = 0;
  let resuming = false, fresh = false, recon = 0, tRecon = 0, banEl = null;
  // ---------- COMPUTER TAKEOVER: when the friend leaves or drops, a game may turn the friend's seat into the computer ----------
  // A game registers KNet.onTakeover(fn). fn(why) returns true if it switched itself to play against the computer from the exact
  // position (why = 'left' | 'away' | 'lost'). While botted, KNet.send() quietly succeeds and KNet.connected is true, so the
  // game's own code keeps working; the game plays the computer's moves locally. Games without fn keep the old behaviour.
  const AWAY_MS = 20000;
  let botted = false, tAway = 0, noteEl = null, tNote = 0;
  function note(txt) {
    if (!document.body) return;
    if (noteEl) noteEl.remove(); clearTimeout(tNote);
    noteEl = document.createElement('div'); noteEl.id = 'kn-note'; noteEl.setAttribute('role', 'status');
    noteEl.style.cssText = 'position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:9500;background:#d3f9d8;border:3px solid #40c057;border-radius:18px;padding:10px 16px;font:700 17px system-ui,sans-serif;box-shadow:0 4px 12px #0004;text-align:center;max-width:92vw';
    noteEl.textContent = txt; document.body.appendChild(noteEl);
    tNote = setTimeout(() => { if (noteEl) { noteEl.remove(); noteEl = null; } }, 7000);
  }
  function tryTake(why) {
    if (botted) return true;
    if (!H.take) return false;
    let r = false; try { r = !!H.take(why); } catch (e) { r = false; }
    if (r) botted = true;
    return r;
  }
  const NOTE = { left: '👋 Your friend left, so the computer is playing their turns now.', away: '📶 Your friend\'s connection dropped, so the computer is playing their turns now.', lost: '📶 The connection dropped, so the computer is playing your friend now.' };
  // ---------- keep the game across a refresh: session + saved game state live in sessionStorage (this tab only) ----------
  const SK = 'kn.sess', GK = 'kn.state';
  const ss = { get: k => { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del: k => { try { sessionStorage.removeItem(k); } catch (e) {} } };
  let pend = null; // what a refreshed page found; kept until the game takes it (leave() clears storage, not this)
  { const a = ss.get(SK), b = ss.get(GK); if (a && b && a.code === b.code && a.game === b.game && /^[A-HJ-NP-Z2-9]{4,6}$/.test(a.code || '') && (a.role === 'host' || a.role === 'join')) pend = { sess: a, state: b.s }; }
  const saveSession = () => { if (!lobby) ss.set(SK, { code, role, game }); };
  const saveState = obj => { if (lobby || !code || !game) return; try { const j = JSON.stringify({ code, game, s: obj }); if (j.length < 40000) sessionStorage.setItem(GK, j); } catch (e) {} };
  const clearSession = () => { ss.del(SK); ss.del(GK); };
  function banner(txt, leaveBtn) {
    if (!document.body) return;
    if (!banEl) { banEl = document.createElement('div'); banEl.id = 'kn-away'; banEl.setAttribute('role', 'status'); banEl.style.cssText = 'position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:9500;background:#fff3bf;border:3px solid #fab005;border-radius:18px;padding:10px 16px;font:700 17px system-ui,sans-serif;box-shadow:0 4px 12px #0004;text-align:center;max-width:92vw'; document.body.appendChild(banEl); }
    banEl.textContent = txt;
    if (leaveBtn) { const b = document.createElement('button'); b.type = 'button'; b.textContent = '⬅ Leave game'; b.style.cssText = 'display:block;margin:8px auto 0;min-height:44px;padding:0 16px;font:700 16px system-ui;border-radius:12px;border:2px solid #aaa;background:#fff;cursor:pointer'; b.onclick = () => leaveGame(); banEl.appendChild(b); }
  }
  const unbanner = () => { if (banEl) { banEl.remove(); banEl = null; } };
  // ROOM mode: one room for a whole session; any game can be picked inside it (see the ROOM section below)
  let lobby = false, atts = { mine: '', theirs: '', fired: false }, LH = {}, opener = null, chipEl = null;
  let tConn = 0, tWait = 0, tPing = 0, tWatch = 0, modalEl = null;
  const games = () => Object.keys(window.KNetGames || {}).map(k => ({ key: k, name: window.KNetGames[k].name, emoji: window.KNetGames[k].emoji }));
  const esc = s => String(s).replace(/[<>&"']/g, '');
  const box = () => O.container || document.getElementById('app');

  // ---------- codes ----------
  // The first letter of a code says which game it is for, so a friend can type just the code on the "Play with Friends" page.
  const GCH = { ludo: 'L', tictactoe: 'T', connect4: 'C', checkers: 'K', chess: 'H', snakes: 'S', dominoes: 'D', backgammon: 'B', hex: 'X', foxgeese: 'F', othello: 'U', battleship: 'W', mancala: 'M', carrom: 'R', room: 'Z' };
  const gameOfCode = c => Object.keys(GCH).find(k => GCH[k] === String(c || '')[0]) || '';
  const genCode = g => { const a = new Uint8Array(4); crypto.getRandomValues(a); const c = Array.from(a, x => ALPHA[x & 31]); if (GCH[g]) c[0] = GCH[g]; return c.join(''); }; // 256 is a multiple of 32: no bias
  const fmt = c => c;
  function normalise(raw) {
    const s = String(raw == null ? '' : raw).toUpperCase().replace(/[\s\-_.]/g, '');
    if (!s) return { ok: false, msg: 'Type the code your friend sent you.' };
    if (/[^A-Z0-9]/.test(s)) return { ok: false, msg: 'Codes only have letters and numbers. Check it with your friend.' };
    if (/[01OI]/.test(s)) return { ok: false, msg: 'Codes never use the letters O or I, or the numbers 0 or 1. Look again, or ask your friend.' };
    if (s.length < 4) return { ok: false, msg: 'That code is too short. It has 4 letters and numbers, like K7M2.' };
    if (s.length > 4) return { ok: false, msg: 'That code is too long. It has 4 letters and numbers, like K7M2.' };
    return { ok: true, code: s };
  }
  const link = () => lobby ? (location.hostname === 'kangaroo.kanchankumari.com' ? PUBLIC : location.origin + location.pathname) + '#room=' + code : (location.hostname === 'kangaroo.kanchankumari.com' ? PUBLIC : location.origin + location.pathname) + '#join=' + code + '&g=' + encodeURIComponent(game);

  // ---------- strict cleaning of incoming data: numbers, booleans, short safe words, small arrays and objects only ----------
  const BAD_KEY = /^(__proto__|constructor|prototype)$/;
  function clean(v, depth) {
    depth = depth || 0;
    if (typeof v === 'number') return isFinite(v) && Math.abs(v) < 1e9 ? v : undefined;
    if (typeof v === 'boolean') return v;
    if (typeof v === 'string') return v.length <= 16 && /^[A-Za-z0-9_-]*$/.test(v) ? v : undefined;
    if (depth >= 3 || v === null || typeof v !== 'object') return undefined;
    if (Array.isArray(v)) {
      if (v.length > 16) return undefined;
      const out = []; for (const x of v) { const c = clean(x, depth + 1); if (c === undefined) return undefined; out.push(c); } return out;
    }
    const keys = Object.keys(v); if (keys.length > 8) return undefined;
    const out = {}; for (const k of keys) {
      if (BAD_KEY.test(k) || !/^[A-Za-z0-9_]{1,8}$/.test(k)) return undefined;
      const c = clean(v[k], depth + 1); if (c === undefined) return undefined; out[k] = c;
    }
    return out;
  }

  // ---------- styles ----------
  const css = document.createElement('style');
  css.textContent = `
  .kn-wrap{max-width:520px;margin:0 auto;padding:6px 10px;text-align:center}
  .kn-wrap h2{font-size:clamp(22px,6vw,32px);margin:8px 0;outline:none}
  .kn-code{font-weight:900;letter-spacing:.12em;font-size:clamp(40px,13vw,72px);background:#fff;border:4px dashed #5f7dff;border-radius:22px;padding:10px 6px;margin:10px auto;color:#33316b;user-select:all;font-family:ui-monospace,Menlo,Consolas,monospace}
  .kn-row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:10px 0}
  .kn-btn{font:inherit;font-weight:800;font-size:clamp(16px,4.4vw,20px);min-height:48px;min-width:48px;padding:10px 18px;border:0;border-radius:16px;background:#5f7dff;color:#fff;box-shadow:0 4px 0 #0003;cursor:pointer}
  .kn-btn.big{font-size:clamp(20px,5.5vw,28px);min-height:64px;padding:12px 24px;width:100%;max-width:380px}
  .kn-btn.alt{background:#fff;color:#33316b;border:3px solid #cfd8ff}
  .kn-btn.good{background:#1dd1a1}
  .kn-btn:focus-visible,.kn-in:focus-visible,.kn-link:focus-visible{outline:4px solid #ffd43b;outline-offset:2px}
  .kn-link{font:inherit;background:none;border:0;color:#3b5bdb;text-decoration:underline;cursor:pointer;min-height:44px;min-width:44px;padding:8px 12px;font-size:clamp(15px,4vw,18px)}
  .kn-in{font:inherit;font-weight:800;font-size:clamp(28px,9vw,44px);letter-spacing:.12em;text-align:center;text-transform:uppercase;width:100%;max-width:380px;box-sizing:border-box;min-height:64px;border:4px solid #cfd8ff;border-radius:18px;padding:6px 8px;font-family:ui-monospace,Menlo,Consolas,monospace}
  .kn-wait{font-weight:800;font-size:clamp(18px,5vw,24px);margin:12px 0;animation:kn-p 1.6s ease-in-out infinite}
  @keyframes kn-p{50%{opacity:.5}}
  .kn-msg{min-height:1.5em;font-weight:700;font-size:clamp(15px,4vw,19px);margin:6px 0}
  .kn-msg.bad{color:#c92a2a}
  .kn-small{font-size:clamp(13px,3.6vw,16px);opacity:.85;margin:6px 8px}
  .kn-ov{position:fixed;inset:0;background:#0008;z-index:200;display:flex;align-items:center;justify-content:center;padding:10px}
  .kn-dlg{background:#fff;color:#222;border-radius:22px;max-width:520px;width:100%;max-height:92vh;overflow-y:auto;padding:16px 18px;box-sizing:border-box;text-align:left;font-size:clamp(16px,4.2vw,19px);line-height:1.4;position:relative}
  .kn-dlg h2{margin:0 52px 8px 0;font-size:clamp(20px,5.5vw,26px)}
  .kn-dlg ol,.kn-dlg ul{margin:6px 0;padding-left:1.3em}.kn-dlg li{margin:5px 0}
  .kn-x{position:absolute;top:8px;right:8px;width:48px;height:48px;border-radius:50%;border:0;background:#e9ecef;font-size:24px;cursor:pointer;color:#222}
  .kn-dlg .kn-row{justify-content:flex-end}
  `;
  document.head.appendChild(css);

  // ---------- modal helper: focus trap, Esc closes, Tab stays inside, focus returns ----------
  function modal(html, label, onClose, opt) {
    closeModal();
    const prev = document.activeElement, ov = document.createElement('div'); ov.className = 'kn-ov';
    ov.innerHTML = `<div class="kn-dlg" role="dialog" aria-modal="true" aria-label="${esc(label)}">${opt && opt.noX ? '' : '<button class="kn-x" type="button" aria-label="Close">✕</button>'}${html}</div>`;
    document.body.appendChild(ov);
    const dlg = ov.firstChild;
    const done = () => { if (modalEl !== ov) return; modalEl = null; ov.remove(); if (prev && prev.focus && document.contains(prev)) try { prev.focus(); } catch (e) {} if (onClose) onClose(); };
    ov._close = done; ov._kill = () => { if (modalEl === ov) modalEl = null; ov.remove(); }; modalEl = ov;
    const foc = () => Array.from(dlg.querySelectorAll('button,[href],input,[tabindex]:not([tabindex="-1"])')).filter(x => !x.disabled && x.offsetParent !== null);
    ov.addEventListener('keydown', e => {
      e.stopPropagation(); // keep game key handlers (Space/Enter) away from the pop-up
      if (e.key === 'Escape') { e.preventDefault(); done(); }
      else if (e.key === 'Tab') { const f = foc(); if (!f.length) return; const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); } }
    }, true);
    ov.addEventListener('mousedown', e => { if (e.target === ov && !(opt && opt.noBackdrop)) done(); });
    const x = dlg.querySelector('.kn-x'); if (x) x.onclick = done;
    const f = foc(); (f.find(b => b.dataset.first) || f[0] || dlg).focus();
    return { close: done, el: dlg };
  }
  function closeModal() { if (modalEl && modalEl._kill) modalEl._kill(); modalEl = null; }

  // ---------- explainer ----------
  function explain() {
    const g = games(), list = g.length ? g.map(x => `<li>${esc(x.emoji || '🎲')} ${esc(x.name)}</li>`).join('') : '<li>More games soon</li>';
    const m = modal(`<h2>👫 Play with a friend</h2>
      <ol>
        <li>🎲 One of you picks the game and taps <b>“Play a friend online”</b>.</li>
        <li>🔑 You get a code (and a link). Send it to your friend on WhatsApp, text or email.</li>
        <li>🔗 Your friend opens the link, or taps <b>“I have a code”</b> and types it.</li>
        <li>🎉 Play! Take turns. Leave any time.</li>
      </ol>
      <b>Good to know</b>
      <ul>
        <li>No sign-up, no chat, and no names are shared.</li>
        <li>The code stops working after about 3 hours.</li>
        <li>Ask a grown-up before you share links.</li>
        <li>Works on phones and computers.</li>
        <li>Only some games have this. Right now:<ul>${list}</ul></li>
      </ul>
      <div class="kn-row"><button class="kn-btn" type="button" data-first="1" id="kn-got">Got it!</button></div>`, 'Play with a friend');
    m.el.querySelector('#kn-got').onclick = m.close;
  }

  // ---------- panel views ----------
  function view(html, focusSel) {
    const c = box(); if (!c) return;
    c.innerHTML = `<div id="kn-root" class="kn-wrap" role="region" aria-label="Play with a friend">${html}</div>`;
    const el = c.querySelector(focusSel || '#kn-h'); if (el) try { el.focus({ preventScroll: true }); } catch (e) {}
    const how = c.querySelector('#kn-how'); if (how) how.onclick = explain;
    const back = c.querySelector('#kn-back'); if (back) back.onclick = () => { leave(); if (O.onBack) O.onBack(); };
    return c;
  }
  function viewStart(g) { game = g; pendingGame = g; viewFriends(); }
  function viewFriends(msg) {
    const list = friendsGet();
    const rows = list.map(f => `<div class="kn-row"><button class="kn-btn big good" type="button" data-f="${esc(f.code)}">👫 ${f.name ? esc(f.name) + ' · ' : 'Friend · '}${esc(fmt(f.code))}</button><button class="kn-btn alt" type="button" data-x="${esc(f.code)}" aria-label="Take this friend off the list">✖</button></div>`).join('');
    const c = view(`<h2 id="kn-h" tabindex="-1">👫 Play with friends</h2>
      ${msg ? '<div class="kn-msg bad" role="alert">' + esc(msg) + '</div>' : ''}
      ${list.length ? '<p class="kn-small">Your friends. Tap one to play again. No code needed.</p>' + rows : '<p class="kn-small">No sign-up. No chat. Make one room, share its code once, then play any game together. The room stays for a week.</p>'}
      <div class="kn-row"><button class="kn-btn big${list.length ? '' : ' good'}" id="kn-mk" type="button">🆕 Make a new room</button></div>
      <div class="kn-row"><button class="kn-btn big" id="kn-hv" type="button">🔑 I have a code</button></div>
      <div class="kn-row"><button class="kn-link" id="kn-how" type="button">How does this work?</button><button class="kn-btn alt" id="kn-back" type="button">⬅ Back</button></div>`);
    if (!c) return;
    c.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => resumeFriend(b.dataset.f, O); });
    c.querySelectorAll('[data-x]').forEach(b => { b.onclick = () => { friendForget(b.dataset.x); viewFriends(); }; });
    c.querySelector('#kn-mk').onclick = () => createLobby(O);
    c.querySelector('#kn-hv').onclick = () => viewJoin('');
  }
  function friendsHub(opts) { if (opts) O = opts; closeModal(); game = ''; pendingGame = ''; viewFriends(); }
  function viewFriendWait() {
    const f = friendsGet().find(x => x.code === code);
    view(`<h2 id="kn-h" tabindex="-1">⏳ Waiting for ${f && f.name ? esc(f.name) : 'your friend'}…</h2><div class="kn-wait" role="status">They need to open Play with friends and tap you in their list. This room stays for a week.</div>
      <div class="kn-row"><button class="kn-btn alt" id="kn-back" type="button">⬅ Back</button></div>`);
  }
  function viewJoin(msg, val) {
    const c = view(`<h2 id="kn-h" tabindex="-1">🔑 Type your friend’s code</h2>
      <p class="kn-small">It has 4 letters and numbers, like K7M2. Dashes and spaces are fine.</p>
      <div class="kn-row"><input class="kn-in" id="kn-in" aria-label="Game code" aria-describedby="kn-m" maxlength="14" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" inputmode="text" value="${esc(val || '')}"></div>
      <div class="kn-msg bad" id="kn-m" role="alert"></div>
      <div class="kn-row"><button class="kn-btn big good" id="kn-go" type="button">▶ Join</button></div>
      <div class="kn-row"><button class="kn-link" id="kn-how" type="button">How does this work?</button><button class="kn-btn alt" id="kn-back" type="button">⬅ Back</button></div>`, '#kn-in');
    if (!c) return;
    const inp = c.querySelector('#kn-in'), m = c.querySelector('#kn-m'); m.textContent = msg || '';
    inp.addEventListener('keydown', e => e.stopPropagation());
    inp.addEventListener('input', () => { const u = inp.value.toUpperCase(); if (u !== inp.value) inp.value = u; m.textContent = ''; });
    const go = () => { const n = normalise(inp.value); if (!n.ok) { m.textContent = n.msg; inp.focus(); return; } (n.code[0] === 'Z' ? joinLobby(n.code, O) : joinRoom(n.code, game, O)); };
    c.querySelector('#kn-go').onclick = go;
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  }
  const spell = c => c.split('').join(' ');
  function viewHost() {
    const share = navigator.share ? '<button class="kn-btn" id="kn-sh" type="button">📤 Share</button>' : '';
    const c = view(`<h2 id="kn-h" tabindex="-1">Your ${lobby ? 'room' : 'game'} code</h2>
      <div class="kn-code" aria-label="Your game code is ${spell(code)}">${fmt(code)}</div>
      <div class="kn-row"><button class="kn-btn" id="kn-cc" type="button">📋 Copy code</button><button class="kn-btn" id="kn-cl" type="button">🔗 Copy link</button>${share}</div>
      <div class="kn-msg" id="kn-cm" role="status" aria-live="polite"></div>
      <div class="kn-wait" role="status">⏳ Waiting for your friend…</div>
      <p class="kn-small">Send the code or the link to your friend. Ask a grown-up before you share links. ${lobby ? 'The room stays open for a week, so next time you will not need a code.' : 'The code stops working after about 3 hours.'}</p>
      <div class="kn-row"><button class="kn-link" id="kn-how" type="button">How does this work?</button><button class="kn-btn alt" id="kn-back" type="button">⬅ Cancel</button></div>`);
    if (!c) return;
    const note = t => { const e = c.querySelector('#kn-cm'); if (e) e.textContent = t; };
    c.querySelector('#kn-cc').onclick = () => copy(fmt(code)).then(ok => note(ok ? 'Code copied!' : 'Could not copy. Please type it out.'));
    c.querySelector('#kn-cl').onclick = () => copy(link()).then(ok => note(ok ? 'Link copied!' : 'Could not copy the link. Share the code instead.'));
    const sh = c.querySelector('#kn-sh');
    if (sh) sh.onclick = () => { try { navigator.share({ title: 'Play with me!', text: 'Come and play a game with me! Open the link, or use the code ' + fmt(code) + '.', url: link() }).catch(() => {}); } catch (e) {} };
  }
  function viewWaitStart() { view(`<h2 id="kn-h" tabindex="-1">✅ You are in!</h2><div class="kn-wait" role="status">⏳ Getting the game ready…</div>
    <div class="kn-row"><button class="kn-btn alt" id="kn-back" type="button">⬅ Leave</button></div>`); }
  function viewConnecting() { view(`<h2 id="kn-h" tabindex="-1">Connecting…</h2><div class="kn-wait" role="status">⏳ One moment</div>
    <div class="kn-row"><button class="kn-btn alt" id="kn-back" type="button">⬅ Cancel</button></div>`); }
  function viewError(msg, again) {
    view(`<h2 id="kn-h" tabindex="-1">Oh no</h2><div class="kn-msg bad" role="alert" style="font-size:clamp(17px,4.6vw,22px)">${esc(msg)}</div>
      <div class="kn-row">${again ? '<button class="kn-btn good" id="kn-again" type="button">🔁 Try again</button>' : ''}<button class="kn-btn alt" id="kn-back" type="button">⬅ Back</button></div>`);
    const a = box() && box().querySelector('#kn-again'); if (a) a.onclick = again;
  }
  function copy(t) {
    const fb = () => { try { const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-999px;top:0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok; } catch (e) { return false; } };
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(() => true, () => fb());
    return Promise.resolve(fb());
  }

  // ---------- friends kept for a week (device only): so the same two players never type a code again ----------
  const FK = 'kids.friends', WEEK = 7 * 864e5; let friendResume = false, pendingGame = '';
  const myName = () => { try { return (localStorage.getItem('kids.lbname') || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 12); } catch (e) { return ''; } };
  const friendsGet = () => { try { const a = JSON.parse(localStorage.getItem(FK) || '[]'); return Array.isArray(a) ? a.filter(f => f && /^[A-HJ-NP-Z2-9]{4}$/.test(f.code || '') && (f.role === 'host' || f.role === 'join') && Date.now() - f.at < WEEK) : []; } catch (e) { return []; } };
  const friendsPut = a => { try { localStorage.setItem(FK, JSON.stringify(a.slice(0, 12))); } catch (e) {} };
  function friendSave(c, r) { const a = friendsGet(); if (a.some(f => f.code === c)) return; a.unshift({ code: c, role: r, at: Date.now(), name: '' }); friendsPut(a); }
  function friendName(c, n) { const a = friendsGet(), f = a.find(x => x.code === c); if (f && n && f.name !== n) { f.name = n; friendsPut(a); } }
  function friendForget(c) { friendsPut(friendsGet().filter(f => f.code !== c)); }
  // ---------- connection ----------
  // ---------- optional move timer: off by default; it only runs when BOTH players switch it on ----------
  // It is a clock that restarts every time a move goes either way. It never forces a move: at zero it only says "Time's up".
  const TM_SECS = 30; let tmMine = false, tmTheirs = false, tmLast = 0, tmEl = null, tmInt = 0, tmZero = 0;
  const tmRaw = on => { try { if (ws && ws.readyState === 1 && peer) ws.send(JSON.stringify({ t: 'm', d: { k: 'knTimer', on: on ? 1 : 0 } })); } catch (e) {} };
  function tmDraw() {
    if (!tmEl) return;
    const run = tmMine && tmTheirs; let txt = '⏱ Timer: off', bg = '#fff', col = '#333';
    if (tmMine && !tmTheirs) txt = '⏱ Waiting for your friend to switch on the timer…';
    else if (run) {
      const left = Math.ceil(TM_SECS - (Date.now() - tmLast) / 1000);
      if (left > 0) { txt = '⏱ ' + left + 's'; if (left <= 10) { bg = '#ffe3e3'; col = '#c92a2a'; } tmZero = 0; }
      else { if (!tmZero) tmZero = Date.now(); txt = Date.now() - tmZero > 8000 ? '⏱ Timer on' : "⏰ Time's up! Please move"; bg = '#fff3bf'; }
    } else if (tmTheirs) txt = '⏱ Your friend wants a timer. Tap to switch on';
    tmEl.textContent = txt; tmEl.style.background = bg; tmEl.style.color = col;
    tmEl.setAttribute('aria-pressed', tmMine ? 'true' : 'false');
  }
  function tmShow() {
    if (tmEl || !document.body) return;
    tmEl = document.createElement('button'); tmEl.type = 'button'; tmEl.id = 'kn-tm';
    tmEl.title = 'Optional move timer. It only runs if both players switch it on.';
    tmEl.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:9000;min-height:44px;padding:8px 14px;border:2px solid #5f7dff;border-radius:22px;font:700 16px system-ui,sans-serif;box-shadow:0 2px 8px #0003;cursor:pointer;max-width:70vw';
    tmEl.onclick = () => { tmMine = !tmMine; tmLast = Date.now(); tmRaw(tmMine); tmDraw(); };
    document.body.appendChild(tmEl); tmDraw(); tmInt = setInterval(tmDraw, 500);
  }
  function tmHide() { clearInterval(tmInt); tmInt = 0; if (tmEl) tmEl.remove(); tmEl = null; tmMine = tmTheirs = false; tmZero = 0; }
  function tmIncoming(d) { tmTheirs = d.on === 1; tmLast = Date.now(); tmDraw(); }
  function stopTimers() { clearTimeout(tAway); tAway = 0; clearTimeout(tConn); clearTimeout(tWait); clearInterval(tPing); clearInterval(tWatch); tConn = tWait = tPing = tWatch = 0; }
  function teardown() {
    stopTimers();
    if (ws) { const s = ws; ws = null; s.onopen = s.onmessage = s.onclose = s.onerror = null; try { s.close(1000, 'bye'); } catch (e) {} }
    peer = hello = ended = false; tmHide(); lobby = false; atts = { mine: '', theirs: '', fired: false }; if (chipEl) { chipEl.remove(); chipEl = null; }
  }
  function gameLeave() { botted = false; try { if (atts.mine && ws && ws.readyState === 1 && peer) ws.send(JSON.stringify({ t: 'm', d: { k: 'kEnd' } })); } catch (e) {} H = {}; game = ''; atts = { mine: '', theirs: atts.theirs, fired: false }; tmHide(); closeModal(); }
  function leaveRoom() { friendForget(code); lobby = false; leave(); }
  function leave() { if (lobby && ws && hello) return gameLeave(); botted = false; try { if (ws && ws.readyState === 1 && hello) ws.send('{"t":"bye"}'); } catch (e) {} clearTimeout(tRecon); recon = 0; resuming = false; fresh = false; friendResume = false; pendingGame = ''; unbanner(); clearSession(); teardown(); H = {}; role = ''; code = ''; closeModal(); }
  function leaveGame() { if (lobby && ws && hello) { gameLeave(); showRoom(); return; } const b = O.onBack; leave(); if (b) b(); }

  function connect(r, c, res, keep) {
    teardown(); botted = false; role = r; code = c;
    let s; try { s = new WebSocket(RELAY + c + '?role=' + (r === 'host' ? 'host' : 'join') + (res ? '&resume=1' : '') + (keep ? '&keep=1' : '')); } catch (e) { return fail('connect'); }
    ws = s;
    tConn = setTimeout(() => { if (ws === s && !hello) fail('timeout'); }, CONNECT_MS);
    s.onmessage = ev => { if (ws === s) fromRelay(ev.data); };
    s.onclose = () => { if (ws === s) closed(); };
    s.onerror = () => {};
    // if the game screen is gone (Home button, another game) leave quietly so the friend is told
    tWatch = setInterval(() => { if (!lobby && !document.querySelector('#kn-root,' + (O.alive || '#__none'))) leave(); }, 1000);
  }
  function fromRelay(raw) {
    if (typeof raw !== 'string' || raw.length > 600) return;
    let o; try { o = JSON.parse(raw); } catch (e) { return; }
    if (!o || typeof o !== 'object') return;
    if (o.t === 'hello') {
      hello = true; clearTimeout(tConn); tConn = 0; recon = 0;
      tPing = setInterval(() => { try { if (ws && ws.readyState === 1) ws.send('{"t":"ping"}'); } catch (e) {} }, PING_MS);
      if (o.resumed) { if (friendResume) viewFriendWait(); /* else: back in the same room, wait quietly for the friend, no new screen */ }
      else if (role === 'host') { viewHost(); tWait = setTimeout(() => { if (!peer) { teardown(); viewError('Nobody joined for a while, so this code was closed. Make a new one.', () => createRoom(game, O)); } }, HOST_WAIT_MS); }
      else viewWaitStart();
    } else if (o.t === 'peer') {
      peer = true; clearTimeout(tWait); tWait = 0; unbanner(); const wasResuming = resuming, wasFresh = fresh, wasFR = friendResume; resuming = false; fresh = false; friendResume = false;
      if (lobby && wasFR) { lobbyPeer(true); return; }
      if (wasResuming) { saveSession(); tmShow(); if (tmMine) tmRaw(true); const f = wasFresh ? H.resume : H.back; if (f) try { f(role); } catch (e) {} return; }
      if (lobby) { lobbyPeer(role === 'host'); return; }
      if (role === 'join') viewWaitStart();
      saveSession(); tmShow(); if (tmMine) tmRaw(true);
      if (H.peer) try { H.peer(role); } catch (e) {}
    } else if (o.t === 'away') {
      peer = false; if (!friendResume) banner("📶 Your friend's connection dropped. Waiting for them to come back…", true);
      clearTimeout(tAway); tAway = 0;
      if (H.take && !friendResume && !botted) tAway = setTimeout(() => { tAway = 0; if (!peer && !ended && ws) takeNow('away'); }, AWAY_MS);
    } else if (o.t === 'back') {
      if (lobby && friendResume) { peer = true; friendResume = false; resuming = false; lobbyPeer(); return; }
      clearTimeout(tAway); tAway = 0;
      if (botted) { peer = true; return; }
      peer = true; unbanner(); tmLast = Date.now(); if (tmMine) tmRaw(true); if (H.back) try { H.back(role); } catch (e) {}
    } else if (o.t === 'left') {
      if (botted) return;
      lostFriend('left');
    } else if (o.t === 'err') {
      const why = o.reason; ended = true;
      if (lobby && friendResume) { friendResume = false; resuming = false; friendForget(code); teardown(); return viewError('That room has closed, so it was taken off your list. Make a new room, or ask your friend for a new code.', () => viewFriends()); }
      if (resuming) { resuming = false; clearSession(); unbanner(); teardown(); return lostFriend('lost'); }
      if (why === 'code-in-use' && role === 'host' && tries < 3) { tries++; return connect('host', genCode(game)); }
      teardown();
      viewError(why === 'no-such-room' ? 'That code did not work. Check it with your friend. They need to make the room first, and codes stop working after about 3 hours.'
        : why === 'room-full' ? 'That room already has two players. Ask your friend to make a new code.'
        : 'Something went wrong. Please try again.', role === 'host' ? () => createRoom(game, O) : null);
    } else if (o.t === 'm') {
      if (!peer) return; const d = clean(o.d); if (d === undefined || d === null || typeof d !== 'object' || Array.isArray(d)) return;
      if (d.k === 'knTimer') { tmIncoming(d); return; }
      if (d.k === 'kAtt') { atts.theirs = typeof d.g === 'string' ? d.g : ''; attCheck(); return; }
      if (d.k === 'kPick') { if (lobby && LH.pick && typeof d.g === 'string') LH.pick(d.g); return; }
      if (d.k === 'kName') { if (lobby && typeof d.n === 'string') friendName(code, d.n.replace(/[^A-Za-z0-9]/g, '').slice(0, 12)); return; }
      if (d.k === 'kEnd') { const was = atts.mine; atts.theirs = ''; if (lobby && was) friendEndedGame(); return; }
      tmLast = Date.now(); tmZero = 0;
      if (H.msg) try { H.msg(d); } catch (e) {}
    }
  }
  function fail() { // no answer from the relay in time (this was missing before: the "Connecting…" screen could hang)
    if (resuming) { teardown(); peer = false; resuming = true; return tryReconnect(); }
    teardown(); viewError(role === 'join' ? 'Could not connect. Check your internet, then check the code with your friend.' : 'Could not connect. Check your internet and try again.', role === 'host' ? () => createRoom(game, O) : null);
  }
  function closed() {
    ws = null; stopTimers();
    if (ended) return;
    if (peer || resuming) { peer = false; resuming = true; return tryReconnect(); }
    if (hello && role === 'host') return viewError('The connection was lost, so this code stopped working. Make a new one.', () => createRoom(game, O));
    viewError(role === 'join' ? 'Could not connect. Check your internet, then check the code with your friend.' : 'Could not connect. Check your internet and try again.', role === 'host' ? () => createRoom(game, O) : null);
  }
  function tryReconnect() { // signal dropped or phone slept: keep trying to get back into the same room for about a minute
    clearTimeout(tRecon); recon++;
    if (recon > 9) { recon = 0; resuming = false; unbanner(); clearSession(); return lostFriend('lost'); }
    banner('📶 Connection lost. Trying to reconnect…', true);
    tRecon = setTimeout(() => { if (ended || !role || !code) return; connect(role, code, true); }, recon === 1 ? 400 : 5000);
  }
  // switch to the computer for good (2-player games): tell the relay we are done, drop the connection, keep the game on screen
  function takeNow(why) {
    if (lobby) { if (!tryTake(why)) return false; unbanner(); note(NOTE[why] || NOTE.left); return true; }
    if (!tryTake(why)) return false;
    try { if (ws && ws.readyState === 1 && hello) ws.send('{"t":"bye"}'); } catch (e) {}
    clearTimeout(tRecon); recon = 0; resuming = false; fresh = false; friendResume = false; unbanner(); clearSession();
    const keep = botted; teardown(); botted = keep; ended = true;
    note(NOTE[why] || NOTE.left); return true;
  }
  function lostFriend(why) {
    if (!lobby && takeNow(why)) return;
    if (lobby && why === 'left') friendForget(code);
    clearTimeout(tRecon); unbanner(); clearSession(); teardown(); ended = true;
    const r = H.left ? (function () { try { return H.left(why); } catch (e) { return undefined; } })() : undefined;
    if (r === 'quiet') return;
    const m = modal(`<h2>${why === 'left' ? '👋 Your friend left' : '📶 The connection was lost'}</h2>
      <p>${why === 'left' ? 'The game has ended.' : 'Your game could not carry on. This can happen if the internet drops.'}</p>
      <div class="kn-row"><button class="kn-btn good" type="button" data-first="1" id="kn-bk">Back to the menu</button></div>`, 'Game ended', () => { leave(); if (O.onBack) O.onBack(); }, { noBackdrop: true });
    m.el.querySelector('#kn-bk').onclick = m.close;
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || !ws) return;
    if (hello && ws.readyState !== 1) closed(); // phone slept: find out now, not later
  });

  function createRoom(g, opts) {
    if (lobby && ws && peer) return attach(g, opts);
    if (opts) O = opts; game = g || game; tries = 0; closeModal();
    viewConnecting(); connect('host', genCode(game));
  }
  function joinRoom(raw, g, opts) {
    if (lobby && ws && peer) return attach(g, opts);
    if (opts) O = opts; game = g || game; closeModal();
    const n = normalise(raw);
    if (!n.ok) return viewJoin(n.msg, String(raw || '').slice(0, 14));
    viewConnecting(); connect('join', n.code);
  }
  // after a refresh: the game screen is built again, then it calls KNet.rejoin() to get back into the same room
  function rejoin(opts) {
    const p = pend; pend = null; if (!p) return false;
    if (opts) O = opts; game = p.sess.game; ended = false; resuming = true; fresh = true; recon = 0; role = p.sess.role; code = p.sess.code; saveSession();
    banner('🔄 Getting back into your game…', true); connect(p.sess.role, p.sess.code, true); return true;
  }
  function takeState() { return pend ? pend.state : null; }
  function open(g, opts) { if (lobby && ws && peer) return attach(g, opts); if (opts) O = opts; closeModal(); viewStart(g); }
  function send(obj) {
    if (botted) return true;
    if (!ws || ws.readyState !== 1 || !peer) return false;
    const d = clean(obj); if (d === undefined) return false;
    const s = JSON.stringify({ t: 'm', d }); if (s.length > MAX_MSG) return false;
    try { ws.send(s); tmLast = Date.now(); tmZero = 0; return true; } catch (e) { return false; }
  }


  // ---------- ROOM: make one room, then pick any game inside it ----------
  // The room is a normal relay room (code starts with Z). While it is open, a game that calls KNet.open / createRoom / joinRoom does not
  // make a new code: it "attaches" to the room. Both players must open the same game; when both have, the game's onPeer(role) fires.
  const ROOMGAMES = [['ludo', 'Ludo', '🎲', 6], ['tictactoe', 'Tic-tac-toe', '❌', 2], ['connect4', 'Connect 4', '🔴', 3], ['checkers', 'Checkers', '⚪', 6], ['chess', 'Chess', '♟️', 6], ['snakes', 'Snakes and Ladders', '🐍', 6], ['dominoes', 'Dominoes', '🁣', 6], ['backgammon', 'Backgammon', '🎯', 6], ['hex', 'Hex', '⬢', 6], ['foxgeese', 'Fox and Geese', '🦊', 6], ['othello', 'Othello', '⚫', 5], ['battleship', 'Battleship', '🚢', 6], ['mancala', 'Mancala', '🥜', 6]];
  const rawSend = d => { try { if (ws && ws.readyState === 1 && peer) { ws.send(JSON.stringify({ t: 'm', d })); return true; } } catch (e) {} return false; };
  function attCheck() { if (atts.mine && atts.mine === atts.theirs && !atts.fired) { atts.fired = true; unbanner(); const f = H.peer; if (f) setTimeout(() => { try { f(role); } catch (e) {} }, 0); } }
  function attach(g, opts) {
    if (opts) O = opts; game = g || game; atts.mine = game; atts.fired = false; closeModal();
    const nm = (ROOMGAMES.find(x => x[0] === game) || [0, 'the game'])[1];
    rawSend({ k: 'kAtt', g: game });
    if (!(atts.theirs === game)) view(`<h2 id="kn-h" tabindex="-1">⏳ ${esc(nm)}</h2><div class="kn-wait" role="status">Waiting for your friend to open ${esc(nm)}…</div><p class="kn-small">They will see a message asking them to join.</p>
      <div class="kn-row"><button class="kn-btn alt" id="kn-rm" type="button">👫 Back to the room</button></div>`, '#kn-h');
    const b = box() && box().querySelector('#kn-rm'); if (b) b.onclick = () => { gameLeave(); showRoom(); };
    attCheck();
  }
  function friendEndedGame() {
    if (takeNow('left')) return;
    const r = H.left ? (function () { try { return H.left('left'); } catch (e) { return undefined; } })() : undefined;
    gameLeave();
    if (r === 'quiet') return;
    const m = modal(`<h2>👋 Your friend left the game</h2><p>You are still in the room. Pick another game, or play this one again.</p>
      <div class="kn-row"><button class="kn-btn good" type="button" data-first="1" id="kn-bk">Back to the room</button></div>`, 'Game ended', () => showRoom(), { noBackdrop: true });
    m.el.querySelector('#kn-bk').onclick = m.close;
  }
  function openGame(key) {
    const g = ROOMGAMES.find(x => x[0] === key); if (!g) return;
    closeModal();
    if (opener) opener(g[3], g[1]);
    const reg = (window.KNetGames || {})[key];
    if (reg && typeof reg.join === 'function') reg.join(code); else showRoom('That game could not start. Pick another one.');
  }
  function pickGame(key) { rawSend({ k: 'kPick', g: key }); openGame(key); }
  function showRoom(note) {
    if (!lobby) return;
    if (atts.mine) gameLeave(); else { H = {}; game = ''; }
    try { if (typeof window.clearTimers === 'function') window.clearTimers(); } catch (e) {}
    const grid = ROOMGAMES.map(g => `<button class="kn-btn alt" type="button" data-g="${g[0]}" style="min-height:76px;display:flex;flex-direction:column;align-items:center;gap:2px"><span style="font-size:30px">${g[2]}</span>${esc(g[1])}</button>`).join('');
    const c = view(`<h2 id="kn-h" tabindex="-1">👫 You are in a room together</h2>
      <p class="kn-small">${note ? esc(note) : 'Pick a game. Your friend will be asked to join it. You can come back here to pick another game any time.'}</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin:10px 0">${grid}</div>
      <div class="kn-row"><button class="kn-btn alt" id="kn-lv" type="button">🚪 Leave the room</button></div>`);
    if (!c) return;
    c.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => pickGame(b.dataset.g); });
    c.querySelector('#kn-lv').onclick = () => { leaveRoom(); if (O.onBack) O.onBack(); };
    chip();
  }
  function chip() {
    if (chipEl || !document.body) return;
    chipEl = document.createElement('button'); chipEl.type = 'button'; chipEl.id = 'kn-chip'; chipEl.textContent = '👫 Room: pick a game';
    chipEl.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:9000;min-height:44px;padding:8px 14px;border:2px solid #5f7dff;border-radius:22px;font:700 16px system-ui,sans-serif;background:#fff;color:#33316b;cursor:pointer;box-shadow:0 3px 8px #0003';
    chipEl.onclick = () => showRoom(); document.body.appendChild(chipEl);
  }
  function lobbyPeer(auto) { LH.pick = key => {
      const g = ROOMGAMES.find(x => x[0] === key); if (!g) return;
      const m = modal(`<h2>${g[2]} Your friend picked ${esc(g[1])}</h2><p>Do you want to play?</p>
        <div class="kn-row"><button class="kn-btn alt" type="button" id="kn-no">Not now</button><button class="kn-btn good" type="button" data-first="1" id="kn-yes">Play!</button></div>`, 'Friend picked a game', null, { noBackdrop: true });
      m.el.querySelector('#kn-no').onclick = m.close; m.el.querySelector('#kn-yes').onclick = () => { m.close(); if (atts.mine) gameLeave(); openGame(key); };
    }; showRoom(); friendSave(code, role); { const n = myName(); if (n) rawSend({ k: 'kName', n }); }
    if (pendingGame && auto) { const g = pendingGame; pendingGame = ''; setTimeout(() => { if (lobby && peer) pickGame(g); }, 300); } }
  function createLobby(opts) { if (opts) O = opts; closeModal(); game = 'room'; tries = 0; friendResume = false; viewConnecting(); connect('host', genCode('room'), false, true); lobby = true; }
  function resumeFriend(c, opts) { const f = friendsGet().find(x => x.code === c); if (!f) return viewFriends(); if (opts) O = opts; closeModal(); game = 'room'; tries = 0; friendResume = true; resuming = true; fresh = false; recon = 0; viewConnecting(); connect(f.role, f.code, true); lobby = true; role = f.role; code = f.code; }
  function joinLobby(raw, opts) { if (opts) O = opts; closeModal(); friendResume = false; const n = normalise(raw); game = 'room'; if (!n.ok) return viewJoin(n.msg, String(raw || '').slice(0, 14)); viewConnecting(); connect('join', n.code); lobby = true; }

  // ---------- invite links: kids.html#join=CODE&g=ludo ----------
  let suppressAuto = false;
  function handleHash(openByName) {
    try {
      const h = location.hash; opener = openByName;
      if (/^#room=/.test(h)) { const rc = h.slice(6, 26); history.replaceState(null, '', location.pathname + location.search); const ob = { onBack: () => { location.href = location.pathname; } }; if (rc.toLowerCase() === 'new') createLobby(ob); else if (rc.toLowerCase() === 'hub') friendsHub(ob); else joinLobby(rc, ob); return true; }
      if (!/^#join=/.test(h)) return false;
      const p = new URLSearchParams(h.slice(1)), c = (p.get('join') || '').slice(0, 20), key = (p.get('g') || gameOfCode(c) || 'ludo').toLowerCase();
      const reg = (window.KNetGames || {})[key];
      history.replaceState(null, '', location.pathname + location.search); // the code does not stay in the address bar or history
      if (!reg) return false;
      suppressAuto = true; setTimeout(() => { suppressAuto = false; }, 3000);
      openByName(reg.band == null ? 6 : reg.band, reg.name);
      if (typeof reg.join === 'function') reg.join(c);
      return true;
    } catch (e) { return false; }
  }

  // called by kids_z.js on page load: if this tab was in a friend game, open that game again and let it resume
  function handleResume(openByName) {
    try {
      if (!pend) return false;
      const reg = (window.KNetGames || {})[pend.sess.game];
      if (!reg || reg.band == null) { pend = null; clearSession(); return false; }
      suppressAuto = true; setTimeout(() => { suppressAuto = false; }, 3000);
      openByName(reg.band, reg.name);
      if (typeof reg.resume === 'function' && pend) { reg.resume(); }
      if (pend) { pend = null; clearSession(); return false; } // the game did not take it
      return true;
    } catch (e) { pend = null; return false; }
  }

  // ---------- header button + first-time pop-up ----------
  const SEEN = 'kids.friendhelpseen';
  const nm = document.getElementById('nm');
  if (nm) {
    const b = document.createElement('button'); b.id = 'kn-help'; b.type = 'button'; b.title = 'Play with a friend'; b.setAttribute('aria-label', 'Play with a friend: how it works'); b.textContent = '👫';
    b.onclick = () => { if (!modalEl) explain(); }; nm.before(b);
  }
  const cleanName = t => (t || '').replace(/[^\p{L}\p{N} .'-]/gu, ' ').trim().replace(/\s+/g, ' ');
  const appEl = document.getElementById('app');
  if (appEl) appEl.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.big'); if (!b || suppressAuto) return;
    const n = cleanName(b.firstChild && b.firstChild.textContent);
    if (!games().some(g => g.name === n)) return;
    let seen = false; try { seen = !!localStorage.getItem(SEEN); } catch (x) {}
    if (seen) return;
    let n2 = 0; const tm = setInterval(() => { // wait until the normal how-to-play box (if any) is closed
      n2++;
      if (n2 > 120 || suppressAuto || modalEl || cleanName(window.curGame) !== n) { clearInterval(tm); return; }
      if (document.getElementById('hp-box')) return;
      clearInterval(tm); try { localStorage.setItem(SEEN, '1'); } catch (x) {}
      explain();
    }, 500);
  });

  window.KNet = {
    open, createRoom, joinRoom, createLobby, joinLobby, friendsHub, resumeFriend, leaveRoom, send, leave, leaveGame, explain, handleHash, handleResume, rejoin, takeState, saveState, games, fmt, normalise, clean, gameOfCode,
    onPeer: f => { H.peer = f; }, onMessage: f => { H.msg = f; }, onLeft: f => { H.left = f; }, onResume: f => { H.resume = f; }, onFriendBack: f => { H.back = f; },
    get role() { return role; }, get connected() { return botted || !!(ws && peer); }, get botted() { return botted; }, onTakeover: f => { H.take = f; }
  };
})();
