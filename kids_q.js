(function () {
  const BAND = 6;
  const css = document.createElement('style');
  css.textContent = `
  .kq-wrap{max-width:520px;margin:0 auto;text-align:center}
  .kq-lv{display:flex;gap:6px;justify-content:center;margin:4px 0}
  .kq-lv .pill{font-size:clamp(13px,3.6vw,17px)}
  .kq-st{font-weight:800;font-size:clamp(14px,4vw,19px);min-height:1.6em;margin:4px 0}
  .kq-bd{--w:max(290px,min(94vw,480px,calc(100vh - 340px)));width:var(--w);margin:6px auto;touch-action:manipulation;user-select:none;-webkit-user-select:none}
  .kq-g8{display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);height:var(--w);border:3px solid #5c3d1e;box-sizing:content-box;border-radius:6px;overflow:hidden}
  .kq-c{position:relative;display:flex;align-items:center;justify-content:center;font-size:calc(var(--w)/8*.78);line-height:1;cursor:pointer;min-width:0}
  .kq-c.l{background:#f0d9b5}.kq-c.d{background:#b58863}
  .kq-c.lm{background:#f7ec7a}.kq-c.d.lm{background:#cdd05b}
  .kq-c.chk{background:radial-gradient(circle,#ff6b6b 30%,#e03131 80%)}
  .kq-c.sel{box-shadow:inset 0 0 0 4px #f59f00}
  .kq-c.cur{box-shadow:inset 0 0 0 3px #1971c2}.kq-c.sel.cur{box-shadow:inset 0 0 0 4px #f59f00,inset 0 0 0 7px #1971c2}
  .kq-c.t::after{content:'';position:absolute;width:30%;height:30%;border-radius:50%;background:#2b8a3ecc}
  .kq-c.x::after{content:'';position:absolute;inset:4%;border-radius:50%;border:4px solid #e03131cc;background:none;width:auto;height:auto}
  .kq-w{color:#fff;text-shadow:1px 1px 0 #333,-1px -1px 0 #333,1px -1px 0 #333,-1px 1px 0 #333}
  .kq-k{color:#1b1b1b;text-shadow:0 0 1px #fff8}
  .kq-pc{display:block;width:78%;height:78%;border-radius:50%;box-shadow:0 3px 0 #0006,inset 0 0 0 4px #ffffff55;font-style:normal;font-size:.5em;line-height:2.1;color:#ffd43b;text-align:center}
  .kq-pc.h{background:#e03131}.kq-pc.c{background:#343a40}
  .kq-rule{font-size:clamp(12px,3.2vw,14px);color:#495057;margin:6px 8px}
  .kq-modes{display:flex;flex-direction:column;align-items:center;gap:12px;margin:12px 0}.kq-modes .go{width:100%;max-width:420px;font-size:clamp(20px,5.6vw,30px);padding:14px 20px;min-height:64px}
  .kq-rm{font-size:clamp(16px,4.5vw,22px);padding:8px 18px;min-height:48px;margin-bottom:6px}
  .kq-gm{display:block;width:var(--w);height:auto;background:#e9c46a;border:3px solid #5c3d1e;border-radius:6px;box-sizing:content-box;cursor:pointer}
  `;
  document.head.appendChild(css);

  const LV = ['Easy', 'Medium', 'Hard'], lvl = { ch: 1, dk: 1, gm: 1 }, two = { ch: false, dk: false, gm: false };
  let keyFn = null;
  function lvBar(k) { return `<div class="kq-lv">${two[k] ? '' : LV.map((n, i) => `<button class="pill ${i === lvl[k] ? 'on' : ''}" data-l="${i}">${i + 1} ${n}</button>`).join('')}<button class="pill ${two[k] ? 'on' : ''}" data-t="1">👥 2 players</button></div>`; }
  function frame(id, k, title, rule, restart, online) {
    app.innerHTML = `<div class="kq-wrap" id="${id}"><h1>${title}</h1>${online ? '' : lvBar(k)}<div class="kq-st" id="${id}-st"></div><div class="kq-bd" id="${id}-bd"></div>${online ? `<button class="go kq-rm" id="${id}-rm" type="button" style="display:none">🔁 Play again</button>` : ''}<button class="go" id="${id}-again" type="button" style="font-size:clamp(16px,4.5vw,22px);padding:8px 18px;min-height:48px">${online ? 'Leave game' : 'New game (N)'}</button><div class="kq-rule">${rule}</div></div>`;
    app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { lvl[k] = +b.dataset.l; restart(); });
    app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { two[k] = !two[k]; restart(); });
    $('#' + id + '-again').onclick = restart;
  }
  // One keydown listener per game entry; it removes itself when the game is no longer on screen.
  function keys(id, fn) {
    if (keyFn) removeEventListener('keydown', keyFn);
    const h = e => { if (!$('#' + id)) return removeEventListener('keydown', h); if (e.ctrlKey || e.metaKey || e.altKey) return; fn(e); };
    keyFn = h; addEventListener('keydown', h);
  }
  const mkT = id => (fn, ms) => timers.push(setTimeout(() => { if ($('#' + id)) fn(); }, ms));
  // ---- Play a friend online (KNet). Both sides hold the same game and check every move with the game's own legality code.
  // The host plays first (white / red); on a rematch the colours swap. Only small numbers are sent: squares, ply count, promotion piece.
  function modeScreen(id, title, computer, online) {
    if (window.KNet) KNet.leave();
    clearTimers();
    if (!window.KNet) return computer();
    app.innerHTML = `<div class="kq-wrap" id="${id}-mode"><h1>${title}</h1><div class="q">How do you want to play?</div><div class="kq-modes"><button class="go" id="${id}-mc" type="button">🤖 Play the computer</button><button class="go" id="${id}-mf" type="button">👫 Play a friend online</button></div><div class="kq-rule">Playing a friend online needs no sign-up and has no chat. You share a short code. You each see your own pieces at the bottom.</div></div>`;
    $('#' + id + '-mc').onclick = computer; $('#' + id + '-mf').onclick = () => online();
  }
  // h: { id, cur(net), back(), begin(), recv(d), over(), draw() }. Returns the net object (me: 1 = white/red, -1 = black).
  // After a refresh: st = what qNetSt() accepted from the saved game; the screen is rebuilt by the caller, which then calls net.rejoin().
  const qSave = n => ({ h: n.host ? 1 : 0, gn: n.gameNo, ag: n.again ? 1 : 0, pa: n.peerAgain ? 1 : 0 });
  const qNetSt = s => s && typeof s === 'object' && (s.h === 0 || s.h === 1) && qint(s.gn, 0, 1e6) && (s.ag === 0 || s.ag === 1) && (s.pa === 0 || s.pa === 1) ? { host: s.h === 1, gameNo: s.gn, again: s.ag === 1, peerAgain: s.pa === 1 } : null;
  function qOnline(key, code, h, st) {
    const net = { me: 1, host: false, gameNo: 0, dead: false, started: false, again: false, peerAgain: false, note: '' };
    // the friend left or dropped: the computer plays their side (h.botMove plays one move if it is the computer's turn)
    net.kick = () => { clearTimeout(net.tk); net.tk = setTimeout(() => { if (h.cur(net) && net.bot && !net.dead && net.started) h.botMove(); }, 900); };
    const begin = () => { net.again = net.peerAgain = false; net.note = ''; net.me = ((net.host ? 0 : 1) + net.gameNo) % 2 === 0 ? 1 : -1; h.begin(); if (net.bot) net.kick(); };
    const check = () => { if (net.again && net.peerAgain) { net.gameNo++; begin(); } };
    net.ask = () => { if (net.dead || !h.over() || net.again) return; if (!KNet.send({ k: 'again' })) { net.note = 'Could not reach your friend.'; return h.draw(); } net.again = true; if (net.bot) net.peerAgain = true; h.save(); h.draw(); check(); };
    if (st) { Object.assign(net, st, { started: true }); net.me = ((net.host ? 0 : 1) + net.gameNo) % 2 === 0 ? 1 : -1; } else KNet.leave();
    KNet.onPeer(role => { if (!h.cur(net) || net.started) return; net.started = true; net.host = role === 'host'; begin(); });
    KNet.onMessage(d => {
      if (!h.cur(net) || net.dead || !net.started || !d || typeof d !== 'object') return;
      if (d.k === 'again') { if (h.over()) { net.peerAgain = true; h.save(); h.draw(); check(); } return; }
      h.recv(d);
    });
    KNet.onTakeover(() => { if (!h.cur(net) || !net.started || net.dead || !h.botMove) return false; net.bot = true; net.kick(); return true; });
    KNet.onLeft(why => {
      if (!h.cur(net)) return;
      net.dead = true; clearTimers();
      if (h.over()) { net.note = why === 'left' ? 'Your friend left.' : 'The connection was lost.'; h.draw(); return 'quiet'; }
    });
    const o = { onBack: h.back, alive: '#' + h.id };
    net.rejoin = () => KNet.rejoin(o);
    if (st) return net;
    if (code != null) KNet.joinRoom(code, key, o); else KNet.open(key, o);
    return net;
  }
  const DIR = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

  // ================= CHESS =================
  // ==ENGINE-CH==
  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6, MATE = 100000;
  const KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  const KG8 = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]], ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const FILES = 'abcdefgh', CR = { 63: 1, 56: 2, 7: 4, 0: 8 };
  // Board: index 0 = a8 ... 63 = h1. White pieces positive, black negative. castle bits: 1 WK, 2 WQ, 4 BK, 8 BQ.
  function fromFen(f) {
    const [pl, sd, ca, ep] = f.split(' '), b = new Int8Array(64), ks = [-1, -1]; let i = 0;
    for (const ch of pl) { if (ch === '/') continue; if (/\d/.test(ch)) { i += +ch; continue; } const lo = ch.toLowerCase(), t = 'pnbrqk'.indexOf(lo) + 1, v = ch === lo ? -t : t; b[i] = v; if (t === K) ks[v > 0 ? 0 : 1] = i; i++; }
    let c = 0; if (ca.includes('K')) c |= 1; if (ca.includes('Q')) c |= 2; if (ca.includes('k')) c |= 4; if (ca.includes('q')) c |= 8;
    return { b, side: sd === 'w' ? 1 : -1, castle: c, ep: ep && ep !== '-' ? (8 - +ep[1]) * 8 + FILES.indexOf(ep[0]) : -1, ks, half: 0 };
  }
  const startPos = () => fromFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -');
  function attacked(b, sq, by) {
    const r = sq >> 3, c = sq & 7, pr = by > 0 ? r + 1 : r - 1;
    if (pr >= 0 && pr < 8) for (const dc of [-1, 1]) { const cc = c + dc; if (cc >= 0 && cc < 8 && b[pr * 8 + cc] === by * P) return true; }
    for (const [dr, dc] of KN) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === by * N) return true; }
    for (const [dr, dc] of KG8) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === by * K) return true; }
    for (let k = 0; k < 8; k++) {
      const [dr, dc] = k < 4 ? DIAG[k] : ORTH[k - 4], t1 = k < 4 ? B : R; let rr = r + dr, cc = c + dc;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const v = b[rr * 8 + cc]; if (v) { if (v === by * t1 || v === by * Q) return true; break; } rr += dr; cc += dc; }
    }
    return false;
  }
  // Pseudo-legal moves. caps = captures (and promotions) only. allPromo = N, B, R and Q promotions (otherwise queen only).
  // Move: {f, t, pr (promotion piece or 0), fl (0 normal, 1 double push, 2 en passant, 3 castling)}
  function gen(pos, caps, allPromo) {
    const b = pos.b, s = pos.side, out = [], add = (f, t, pr, fl) => out.push({ f, t, pr: pr || 0, fl: fl || 0 });
    for (let f = 0; f < 64; f++) {
      const v = b[f]; if (!v || (v > 0) !== (s > 0)) continue; const t = Math.abs(v), r = f >> 3, c = f & 7;
      if (t === P) {
        const nr = r - s, last = nr === 0 || nr === 7;
        const prom = (to) => { if (last) for (const q of allPromo ? [Q, R, B, N] : [Q]) add(f, to, q); else add(f, to); };
        for (const dc of [-1, 1]) { const nc = c + dc; if (nc < 0 || nc > 7) continue; const to = nr * 8 + nc, x = b[to]; if (x && (x > 0) !== (s > 0)) prom(to); else if (!x && to === pos.ep) add(f, to, 0, 2); }
        const t1 = nr * 8 + c;
        if (!b[t1]) { if (!caps || last) prom(t1); if (!caps && r === (s > 0 ? 6 : 1) && !b[(nr - s) * 8 + c]) add(f, (nr - s) * 8 + c, 0, 1); }
      } else if (t === N || t === K) {
        for (const [dr, dc] of t === N ? KN : KG8) { const nr = r + dr, nc = c + dc; if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue; const to = nr * 8 + nc, x = b[to]; if (!x) { if (!caps) add(f, to); } else if ((x > 0) !== (s > 0)) add(f, to); }
        if (t === K && !caps) {
          const base = s > 0 ? 56 : 0, kb = s > 0 ? 1 : 4, qb = s > 0 ? 2 : 8;
          if (f === base + 4 && !attacked(b, f, -s)) {
            if ((pos.castle & kb) && !b[base + 5] && !b[base + 6] && b[base + 7] === s * R && !attacked(b, base + 5, -s)) add(f, base + 6, 0, 3);
            if ((pos.castle & qb) && !b[base + 3] && !b[base + 2] && !b[base + 1] && b[base] === s * R && !attacked(b, base + 3, -s)) add(f, base + 2, 0, 3);
          }
        }
      } else {
        for (const [dr, dc] of t === B ? DIAG : t === R ? ORTH : DIAG.concat(ORTH)) {
          let nr = r + dr, nc = c + dc;
          while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) { const to = nr * 8 + nc, x = b[to]; if (!x) { if (!caps) add(f, to); } else { if ((x > 0) !== (s > 0)) add(f, to); break; } nr += dr; nc += dc; }
        }
      }
    }
    return out;
  }
  function make(pos, m) {
    const b = pos.b, s = pos.side, v = b[m.f], av = Math.abs(v), u = { cap: b[m.t], castle: pos.castle, ep: pos.ep, half: pos.half, v, epc: 0 };
    b[m.t] = m.pr ? s * m.pr : v; b[m.f] = 0;
    if (m.fl === 2) { const cs = m.t + (s > 0 ? 8 : -8); u.epc = b[cs]; b[cs] = 0; }
    if (m.fl === 3) { const base = s > 0 ? 56 : 0; if (m.t > m.f) { b[base + 5] = b[base + 7]; b[base + 7] = 0; } else { b[base + 3] = b[base]; b[base] = 0; } }
    let c = pos.castle; if (av === K) { pos.ks[s > 0 ? 0 : 1] = m.t; c &= s > 0 ? 12 : 3; }
    c &= ~((CR[m.f] || 0) | (CR[m.t] || 0)); pos.castle = c;
    pos.ep = m.fl === 1 ? (m.f + m.t) >> 1 : -1; pos.side = -s; pos.half = (av === P || u.cap) ? 0 : pos.half + 1;
    return u;
  }
  function unmake(pos, m, u) {
    const b = pos.b, s = -pos.side; pos.side = s; b[m.f] = u.v; b[m.t] = u.cap;
    if (m.fl === 2) b[m.t + (s > 0 ? 8 : -8)] = u.epc;
    if (m.fl === 3) { const base = s > 0 ? 56 : 0; if (m.t > m.f) { b[base + 7] = b[base + 5]; b[base + 5] = 0; } else { b[base] = b[base + 3]; b[base + 3] = 0; } }
    if (Math.abs(u.v) === K) pos.ks[s > 0 ? 0 : 1] = m.f;
    pos.castle = u.castle; pos.ep = u.ep; pos.half = u.half;
  }
  const inCheck = pos => attacked(pos.b, pos.ks[pos.side > 0 ? 0 : 1], -pos.side);
  function legal(pos, allPromo) {
    const s = pos.side, out = [];
    for (const m of gen(pos, false, allPromo)) { const u = make(pos, m); if (!attacked(pos.b, pos.ks[s > 0 ? 0 : 1], -s)) out.push(m); unmake(pos, m, u); }
    return out;
  }
  function perft(pos, d) {
    if (d === 0) return 1; const ms = legal(pos, true); if (d === 1) return ms.length;
    let n = 0; for (const m of ms) { const u = make(pos, m); n += perft(pos, d - 1); unmake(pos, m, u); } return n;
  }
  const VAL = [0, 100, 320, 330, 500, 900, 0];
  function evalPos(pos) {
    const b = pos.b; let s = 0, big = 0;
    for (let i = 0; i < 64; i++) { const t = Math.abs(b[i]); if (t === R || t === Q) big++; }
    for (let i = 0; i < 64; i++) {
      const v = b[i]; if (!v) continue; const t = Math.abs(v), sg = v > 0 ? 1 : -1, r = i >> 3, c = i & 7, cen = 3.5 - Math.max(Math.abs(r - 3.5), Math.abs(c - 3.5)); let x = VAL[t];
      if (t === P) x += (sg > 0 ? 6 - r : r - 1) * 6 + (c > 1 && c < 6 ? 4 : 0);
      else if (t === N || t === B) x += cen * 10;
      else if (t === Q) x += cen * 3;
      else if (t === K) x += big >= 3 ? ((sg > 0 ? r === 7 : r === 0) ? 15 : -12 * (sg > 0 ? 7 - r : r)) + (c < 3 || c > 5 ? 10 : 0) : cen * 12;
      s += sg * x;
    }
    return pos.side > 0 ? s : -s;
  }
  function order(ms, b) { for (const m of ms) m.o = (b[m.t] ? 1000 + 10 * VAL[Math.abs(b[m.t])] - VAL[Math.abs(b[m.f])] / 10 : 0) + (m.pr ? 800 : 0); ms.sort((x, y) => y.o - x.o); }
  function quiesce(pos, alpha, beta, qd) {
    const st = evalPos(pos); if (st >= beta) return beta; if (qd <= 0) return st; if (st > alpha) alpha = st;
    const s = pos.side, ms = gen(pos, true, false); order(ms, pos.b);
    for (const m of ms) {
      const u = make(pos, m); if (attacked(pos.b, pos.ks[s > 0 ? 0 : 1], -s)) { unmake(pos, m, u); continue; }
      const v = -quiesce(pos, -beta, -alpha, qd - 1); unmake(pos, m, u); if (v >= beta) return beta; if (v > alpha) alpha = v;
    }
    return alpha;
  }
  function search(pos, d, alpha, beta, ply, q) {
    const chk = inCheck(pos); if (chk && ply < 8) d++;
    if (d <= 0) return q ? quiesce(pos, alpha, beta, 4) : evalPos(pos);
    const ms = legal(pos, false); if (!ms.length) return chk ? -MATE + ply : 0;
    if (pos.half >= 100) return 0;
    order(ms, pos.b);
    for (const m of ms) { const u = make(pos, m); const v = -search(pos, d - 1, -beta, -alpha, ply + 1, q); unmake(pos, m, u); if (v >= beta) return beta; if (v > alpha) alpha = v; }
    return alpha;
  }
  // level 0 easy (1 ply, sloppy), 1 medium (2 plies), 2 hard (4 plies + capture search)
  function chPick(pos, L) {
    const ms = shuffle(legal(pos, false)), depth = [1, 2, 4][L], tol = [60, 12, 0][L]; order(ms, pos.b);
    let best = -1e9; const sc = [];
    for (const m of ms) {
      const u = make(pos, m); const v = -search(pos, depth - 1, -1e9, tol ? 1e9 : -best + 0.5, 1, L === 2); unmake(pos, m, u);
      sc.push(v); if (v > best) best = v;
    }
    return pick(ms.filter((m, i) => sc[i] >= best - tol));
  }
  function insufficient(b) {
    const o = []; for (let i = 0; i < 64; i++) { const t = Math.abs(b[i]); if (t && t !== K) o.push(t); }
    return o.length === 0 || (o.length === 1 && (o[0] === N || o[0] === B));
  }
  const chKey = p => Array.prototype.join.call(p.b, ',') + p.side + p.castle + p.ep;
  const qint = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
  function chNew() { const pos = startPos(); return { pos, hist: [chKey(pos)], last: null, over: false, msg: '', moves: legal(pos, false), chk: false, mvs: [] }; }
  // Play move m and update the bookkeeping. Returns '' or how the game ended: mate, stale, fifty, insuf, rep.
  function chStep(g, m) {
    make(g.pos, m); g.last = m; g.hist.push(chKey(g.pos)); g.mvs.push(m.f + 64 * m.t + 4096 * (m.pr || 0));
    const ms = legal(g.pos, false), chk = inCheck(g.pos); g.moves = ms; g.chk = chk;
    let end = '';
    if (!ms.length) end = chk ? 'mate' : 'stale'; else if (g.pos.half >= 100) end = 'fifty'; else if (insufficient(g.pos.b)) end = 'insuf'; else if (g.hist.filter(k => k === g.hist[g.hist.length - 1]).length >= 3) end = 'rep';
    if (end) g.over = true; return end;
  }
  // A friend's message {k:'mv', n, f, t, p}: the matching legal move, or null. me = the colour (1 or -1) this player has.
  function chNetMove(g, d, me) {
    if (!d || d.k !== 'mv' || g.over || g.pos.side === me || !qint(d.n, 0, 1e6) || d.n !== g.hist.length - 1 || !qint(d.f, 0, 63) || !qint(d.t, 0, 63) || !qint(d.p, 0, 5)) return null;
    return legal(g.pos, true).find(m => m.f === d.f && m.t === d.t && m.pr === d.p) || null;
  }
  // ==/ENGINE==
  // Saved online chess game: the move list (f + 64 t + 4096 promo) is replayed on a fresh game, so the saved text stays small. null if anything is off.
  const chSave = (g, net) => Object.assign(qSave(net), { mv: g.mvs, msg: g.msg });
  function chRestore(s) {
    const ns = qNetSt(s); if (!ns || !Array.isArray(s.mv) || s.mv.length > 5000 || typeof s.msg !== 'string' || s.msg.length > 200) return null;
    const g = chNew();
    for (const x of s.mv) {
      if (!qint(x, 0, 64 * 64 * 6 - 1) || g.over) return null;
      const m = legal(g.pos, true).find(y => y.f === (x & 63) && y.t === ((x >> 6) & 63) && y.pr === x >> 12); if (!m) return null;
      chStep(g, m);
    }
    if (g.over) g.msg = s.msg || '🤝 Game over'; else ns.again = ns.peerAgain = false;
    return { g, ns };
  }
  const GL = ['', '♟', '♞', '♝', '♜', '♛', '♚'];

  function chess() {
    clearTimers(); const T = mkT('kq-ch'); let g = null, sel = -1, targets = [], cur = 52, kb = false, busy = false, net = null;
    const duo = () => !net && two.ch, fl = () => !!net && net.me === -1;
    function toMode() { net = null; g = null; modeScreen('kq-ch', 'Chess ♟️', () => { net = null; newGame(); }, online); }
    const save = () => { if (net && g && window.KNet) KNet.saveState(chSave(g, net)); };
    function newGame() { clearTimers(); g = chNew(); sel = -1; targets = []; busy = false; screen(); save(); }
    function screen() {
      bindKeys();
      const rule = (net ? 'Playing a friend online: you are ' + (net.me > 0 ? 'white' : 'black') + ' and your pieces are at the bottom. White moves first. ' : duo() ? 'Two players share this screen: White (bottom) moves first, then Black. ' : 'You are white (bottom). ') + 'Tap a piece, then a green dot. ' + (net ? 'Keys: arrows move, Enter or Space picks. ' : 'Keys: arrows move, Enter or Space picks, N = new game, 1 2 3 = level. ') + 'A pawn reaching the end becomes a queen.';
      frame('kq-ch', 'ch', 'Chess ♟️', rule, net ? () => KNet.leaveGame() : newGame, !!net);
      if (window.KAuto && !net && !two.ch) KAuto.make({ host: '#kq-ch', before: '.kq-rule', alive: () => $('#kq-ch'), step: () => { if (g.over) return 'stop'; if (busy || g.pos.side !== 1) return false; play(chPick(g.pos, Math.min(lvl.ch, 1)), false); return true; } });
      $('#kq-ch-bd').onclick = e => { const c = e.target.closest('.kq-c'); if (c) { kb = false; click(+c.dataset.q); } };
      if (net) $('#kq-ch-rm').onclick = () => net.ask();
      draw();
    }
    function status() {
      if (net) return (g.over ? g.msg : g.pos.side === net.me ? (g.chk ? 'Check! Save your king. ' : '') + 'Your move (' + (net.me > 0 ? 'white' : 'black') + ')' : (net.bot ? '🤖 The computer is playing…' : 'Waiting for your friend…') + (g.chk ? ' (check!)' : '')) + (net.note ? ' ' + net.note : '');
      return g.over ? g.msg : busy ? '🤖 Computer is thinking…' : duo() ? (g.pos.side > 0 ? 'Player 1 (white)' : 'Player 2 (black)') + (g.chk ? ': Check! Save your king.' : ': your move') : g.chk ? 'Check! Save your king. Your move.' : 'Your move (white)';
    }
    function draw() {
      const pos = g.pos, kingSq = g.chk ? pos.ks[pos.side > 0 ? 0 : 1] : -1, f = fl(); let h = '<div class="kq-g8">';
      for (let d = 0; d < 64; d++) {
        const i = f ? 63 - d : d, v = pos.b[i], cl = ['kq-c', ((i >> 3) + (i & 7)) % 2 ? 'd' : 'l'];
        if (g.last && (g.last.f === i || g.last.t === i)) cl.push('lm'); if (i === kingSq) cl.push('chk'); if (i === sel) cl.push('sel');
        if (targets.some(m => m.t === i)) cl.push(v ? 'x' : 't'); if (kb && i === cur) cl.push('cur');
        h += `<div class="${cl.join(' ')}" data-q="${i}" role="button" aria-label="${FILES[i & 7]}${8 - (i >> 3)}"><span class="${v > 0 ? 'kq-w' : 'kq-k'}">${v ? GL[Math.abs(v)] + '\uFE0E' : ''}</span></div>`;
      }
      $('#kq-ch-bd').innerHTML = h + '</div>';
      $('#kq-ch-st').textContent = status();
      const rm = net && $('#kq-ch-rm'); if (rm) { rm.style.display = g.over && !net.dead ? '' : 'none'; rm.textContent = net.again ? 'Waiting for your friend…' : '🔁 Play again'; }
    }
    function click(i) {
      if (g.over || busy || (net ? net.dead || g.pos.side !== net.me : !two.ch && g.pos.side !== 1)) return;
      const m = targets.find(x => x.t === i);
      if (m) return play(m, false);
      const v = g.pos.b[i]; if (v * g.pos.side > 0 && g.moves.some(x => x.f === i)) { sel = i; targets = g.moves.filter(x => x.f === i); } else { sel = -1; targets = []; }
      draw();
    }
    function play(m, remote) {
      const cap = g.pos.b[m.t] || m.fl === 2;
      if (net && !remote) { if (!KNet.send({ k: 'mv', n: g.hist.length - 1, f: m.f, t: m.t, p: m.pr })) { net.note = 'Could not reach your friend. Try again.'; sel = -1; targets = []; return draw(); } net.note = ''; }
      const end = chStep(g, m); sel = -1; targets = []; beep([cap ? 300 : 440]);
      if (end) {
        busy = false;
        const human = g.pos.side === -1, mine = net && -g.pos.side === net.me;
        g.msg = end === 'mate' ? (net ? (mine ? '🏆 Checkmate! You win!' : '🏆 Checkmate! Your friend wins this time!') : two.ch ? '🏆 Checkmate! ' + (human ? 'Player 1 (white)' : 'Player 2 (black)') + ' wins!' : human ? '🏆 Checkmate! You win!' : '🤖 Checkmate. The computer wins this time!') : '🤝 Draw (' + { stale: 'stalemate', fifty: '50 moves', insuf: 'not enough pieces', rep: 'same position 3 times' }[end] + ')';
        save(); draw(); if (end === 'mate' && (net ? mine : (human || two.ch))) win(net ? 'Checkmate! You beat your friend!' : two.ch ? (human ? 'Player 1' : 'Player 2') + ' wins by checkmate!' : 'Checkmate! You beat the computer!'); return;
      }
      if (g.pos.side === -1 && !two.ch && !net) { busy = true; draw(); T(() => { if (!g.over) play(chPick(g.pos, lvl.ch), false); }, 80); } else { busy = false; save(); draw(); if (net && net.bot) net.kick(); }
    }
    function remote(d) { if (!g || !net) return; const m = chNetMove(g, d, net.me); if (m) play(m, true); }
    const hooks = { id: 'kq-ch', cur: n => n === net, back: toMode, begin: newGame, recv: remote, botMove: () => { if (g && net && !g.over && g.pos.side !== net.me) play(chPick(g.pos, lvl.ch), true); }, over: () => !!g && g.over, draw: () => { if (g && $('#kq-ch-bd')) draw(); }, save };
    function online(code) { clearTimers(); g = null; sel = -1; targets = []; busy = false; kb = false; net = qOnline('chess', code, hooks); }
    // After a refresh: redraw the saved game for the same side and reconnect to the same room (moves are ignored until the friend is back). The mode screen wiped the saved game, so it is saved again.
    function resume() {
      const r = chRestore(KNet.takeState()); if (!r) return;
      clearTimers(); sel = -1; targets = []; busy = false; kb = false; g = r.g; net = qOnline('chess', null, hooks, r.ns); screen(); net.rejoin(); save();
    }
    const bindKeys = () => keys('kq-ch', e => {
      const d = DIR[e.key], k = e.key;
      if (d) { kb = true; const f = fl() ? -1 : 1; cur = Math.max(0, Math.min(7, (cur >> 3) + d[0] * f)) * 8 + Math.max(0, Math.min(7, (cur & 7) + d[1] * f)); draw(); }
      else if (k === 'Enter' || k === ' ') { kb = true; if (g.over) { if (!net) newGame(); } else click(cur); }
      else if (net) return; else if (k === 'n' || k === 'N') newGame(); else if (/^[1-3]$/.test(k)) { lvl.ch = +k - 1; newGame(); }
    });
    (window.KNetGames = window.KNetGames || {}).chess = Object.assign(window.KNetGames.chess || {}, { name: 'Chess', emoji: '♟️', band: BAND, join: code => online(code), resume });
    toMode();
  }

  // ================= CHECKERS (English draughts, 8x8) =================
  // ==ENGINE-DK==
  // 1 = human man (red, moves up), 2 = human king, -1 / -2 = computer. Dark squares are those with (row + col) odd.
  function dkStart() { const b = new Int8Array(64); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) { if (r < 3) b[r * 8 + c] = -1; else if (r > 4) b[r * 8 + c] = 1; } return b; }
  const DK4 = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  // All legal moves for side s as {path:[squares], caps:[squares]}. Captures are forced; multi-jumps must be completed.
  function dkGen(b, s) {
    const caps = [], quiet = [];
    for (let f = 0; f < 64; f++) {
      const v = b[f]; if (!v || (v > 0) !== (s > 0)) continue; const king = Math.abs(v) === 2, dirs = king ? DK4 : [[-s, -1], [-s, 1]];
      const dfs = (sq, path, capd) => {
        let any = false; const r = sq >> 3, c = sq & 7;
        for (const [dr, dc] of dirs) {
          const lr = r + 2 * dr, lc = c + 2 * dc; if (lr < 0 || lr > 7 || lc < 0 || lc > 7) continue;
          const mid = (r + dr) * 8 + c + dc, land = lr * 8 + lc, x = b[mid];
          if (!x || (x > 0) === (s > 0) || capd.includes(mid) || (b[land] && land !== f)) continue;
          any = true; const np = path.concat(land), nc = capd.concat(mid);
          if (!king && lr === (s > 0 ? 0 : 7)) caps.push({ path: np, caps: nc }); else dfs(land, np, nc);
        }
        if (!any && path.length > 1) caps.push({ path, caps: capd });
      };
      dfs(f, [f], []);
      for (const [dr, dc] of dirs) { const r = (f >> 3) + dr, c = (f & 7) + dc; if (r >= 0 && r < 8 && c >= 0 && c < 8 && !b[r * 8 + c]) quiet.push({ path: [f, r * 8 + c], caps: [] }); }
    }
    return caps.length ? caps : quiet;
  }
  function dkApply(b, m) {
    const n = b.slice(), f = m.path[0], e = m.path[m.path.length - 1]; let v = n[f]; n[f] = 0; for (const c of m.caps) n[c] = 0;
    if (Math.abs(v) === 1 && (e >> 3) === (v > 0 ? 0 : 7)) v *= 2; n[e] = v; return n;
  }
  function dkPerft(b, s, d) { if (d === 0) return 1; const ms = dkGen(b, s); if (d === 1) return ms.length; let n = 0; for (const m of ms) n += dkPerft(dkApply(b, m), -s, d - 1); return n; }
  // Score from the human point of view.
  function dkEval(b) {
    let s = 0; const hp = [], cp = [];
    for (let i = 0; i < 64; i++) {
      const v = b[i]; if (!v) continue; const r = i >> 3, c = i & 7, a = Math.abs(v), sg = v > 0 ? 1 : -1;
      let x = a === 1 ? 100 + (sg > 0 ? 7 - r : r) * 5 + ((sg > 0 ? r === 7 : r === 0) ? 8 : 0) : 175;
      x += (3.5 - Math.abs(c - 3.5)) * 2; s += sg * x; (sg > 0 ? hp : cp).push(i * 10 + a);
    }
    if (Math.abs(s) >= 60 && hp.length && cp.length) { // the side that is ahead hunts with its kings
      const lead = s > 0 ? hp : cp, foe = s > 0 ? cp : hp;
      for (const k of lead) if (k % 10 === 2) {
        const kq = (k - 2) / 10; let d = 99;
        for (const e of foe) { const q = (e - e % 10) / 10; d = Math.min(d, Math.max(Math.abs((kq >> 3) - (q >> 3)), Math.abs((kq & 7) - (q & 7)))); }
        s += (s > 0 ? 1 : -1) * (8 - d) * 3;
      }
    }
    return s;
  }
  function dkSearch(b, s, d, alpha, beta) {
    const ms = dkGen(b, s); if (!ms.length) return -10000 - d; if (d === 0) return s * dkEval(b);
    for (const m of ms) { const v = -dkSearch(dkApply(b, m), -s, d - 1, -beta, -alpha); if (v >= beta) return beta; if (v > alpha) alpha = v; }
    return alpha;
  }
  // level 0 easy (1 ply, random among decent), 1 medium (4 plies), 2 hard (7 plies). The computer is side -1 by default.
  function dkPick(b, L, s) {
    s = s || -1; const ms = shuffle(dkGen(b, s)), depth = [1, 4, 7][L], tol = [80, 0, 0][L]; let best = -1e9; const sc = [];
    for (const m of ms) { const v = -dkSearch(dkApply(b, m), -s, depth - 1, -1e9, tol ? 1e9 : -best + 0.5); sc.push(v); if (v > best) best = v; }
    return pick(ms.filter((m, i) => sc[i] >= best - tol));
  }
  function dkNew() { const b = dkStart(); return { b, side: 1, np: 0, ply: 0, over: false, msg: '', last: [], moves: dkGen(b, 1), mvs: [] }; }
  // Play move m for the side to move. Returns '' or 'win' (the mover wins: the other side cannot move) or 'draw'.
  function dkStep(g, m) {
    const who = g.side, man = Math.abs(g.b[m.path[0]]) === 1;
    g.b = dkApply(g.b, m); g.last = m.path; g.mvs.push(m.path); g.np = (man || m.caps.length) ? 0 : g.np + 1; g.ply++; g.side = -who; g.moves = dkGen(g.b, g.side);
    const end = !g.moves.length ? 'win' : g.np >= 80 ? 'draw' : ''; if (end) g.over = true; return end;
  }
  // A friend's message {k:'mv', n, p:[squares]}: the matching legal move, or null.
  function dkNetMove(g, d, me) {
    if (!d || d.k !== 'mv' || g.over || g.side === me || !qint(d.n, 0, 1e6) || d.n !== g.ply || !Array.isArray(d.p) || d.p.length < 2 || d.p.length > 13 || !d.p.every(x => qint(x, 0, 63))) return null;
    return g.moves.find(m => m.path.length === d.p.length && m.path.every((x, i) => x === d.p[i])) || null;
  }
  // ==/ENGINE==
  // Saved online checkers game: the list of move paths is replayed on a fresh game. null if anything is off.
  const dkSave = (g, net) => Object.assign(qSave(net), { mv: g.mvs, msg: g.msg });
  function dkRestore(s) {
    const ns = qNetSt(s); if (!ns || !Array.isArray(s.mv) || s.mv.length > 3000 || typeof s.msg !== 'string' || s.msg.length > 200) return null;
    const g = dkNew();
    for (const p of s.mv) {
      if (g.over || !Array.isArray(p) || p.length < 2 || p.length > 13 || !p.every(x => qint(x, 0, 63))) return null;
      const m = g.moves.find(y => y.path.length === p.length && y.path.every((x, i) => x === p[i])); if (!m) return null;
      dkStep(g, m);
    }
    if (g.over) g.msg = s.msg || '🤝 Game over'; else ns.again = ns.peerAgain = false;
    return { g, ns };
  }

  function checkers() {
    clearTimers(); const T = mkT('kq-dk'); let g = null, pre = [], busy = false, cur = 45, kb = false, net = null;
    const duo = () => !net && two.dk, fl = () => !!net && net.me === -1;
    function toMode() { net = null; g = null; modeScreen('kq-dk', 'Checkers 🔴', () => { net = null; newGame(); }, online); }
    const save = () => { if (net && g && window.KNet) KNet.saveState(dkSave(g, net)); };
    function newGame() { clearTimers(); g = dkNew(); pre = []; busy = false; screen(); save(); }
    function screen() {
      bindKeys();
      const rule = (net ? 'Playing a friend online: you are ' + (net.me > 0 ? 'red' : 'black') + ' and your pieces are at the bottom. Red goes first. ' : duo() ? 'Two players share this screen: Player 1 is red (bottom) and goes first, Player 2 is black. ' : 'You are red (bottom) and go first. ') + 'Jump over the other pieces: you MUST capture when you can, and keep jumping. Reach the far end to get a king (👑 moves both ways). ' + (net ? 'Keys: arrows, Enter or Space.' : 'Keys: arrows, Enter or Space, N = new game.');
      frame('kq-dk', 'dk', 'Checkers 🔴', rule, net ? () => KNet.leaveGame() : newGame, !!net);
      if (window.KAuto && !net && !two.dk) KAuto.make({ host: '#kq-dk', before: '.kq-rule', alive: () => $('#kq-dk'), step: () => { if (g.over) return 'stop'; if (busy || g.side !== 1) return false; apply(dkPick(g.b, Math.min(lvl.dk, 1), 1), false); return true; } });
      $('#kq-dk-bd').onclick = e => { const c = e.target.closest('.kq-c'); if (c) { kb = false; click(+c.dataset.q); } };
      if (net) $('#kq-dk-rm').onclick = () => net.ask();
      draw();
    }
    const cands = () => g.moves.filter(m => pre.every((q, i) => m.path[i] === q));
    const jump = () => g.moves[0] && g.moves[0].caps.length;
    function status() {
      if (net) return (g.over ? g.msg : g.side === net.me ? (jump() ? 'You must jump! ' : '') + 'Your move (' + (net.me > 0 ? 'red' : 'black') + ')' : net.bot ? '🤖 The computer is playing…' : 'Waiting for your friend…') + (net.note ? ' ' + net.note : '');
      return g.over ? g.msg : busy ? '🤖 Computer is thinking…' : duo() ? (jump() ? 'Must jump! ' : '') + (g.side === 1 ? 'Player 1 (red)' : 'Player 2 (black)') + ': your move' : (jump() ? 'You must jump! Your move.' : 'Your move (red)');
    }
    function draw() {
      const nexts = pre.length ? cands().map(m => m.path[pre.length]) : [], f = fl(), b = g.b; let h = '<div class="kq-g8">';
      for (let d = 0; d < 64; d++) {
        const i = f ? 63 - d : d, v = b[i], dark = ((i >> 3) + (i & 7)) % 2, cl = ['kq-c', dark ? 'd' : 'l'];
        if (g.last.includes(i)) cl.push('lm'); if (pre.includes(i)) cl.push('sel'); if (nexts.includes(i)) cl.push('t'); if (kb && i === cur) cl.push('cur');
        h += `<div class="${cl.join(' ')}" data-q="${i}">${v ? `<i class="kq-pc ${v > 0 ? 'h' : 'c'}">${Math.abs(v) === 2 ? '♚\uFE0E' : ''}</i>` : ''}</div>`;
      }
      $('#kq-dk-bd').innerHTML = h + '</div>';
      $('#kq-dk-st').textContent = status();
      const rm = net && $('#kq-dk-rm'); if (rm) { rm.style.display = g.over && !net.dead ? '' : 'none'; rm.textContent = net.again ? 'Waiting for your friend…' : '🔁 Play again'; }
    }
    function click(i) {
      if (g.over || busy || (net && (net.dead || g.side !== net.me))) return;
      if (!pre.length) { if (g.moves.some(m => m.path[0] === i)) pre = [i]; return draw(); }
      if (cands().some(m => m.path[pre.length] === i)) {
        pre.push(i); const done = cands().find(m => m.path.length === pre.length);
        if (done) return apply(done, false); return draw();
      }
      pre = pre.length === 1 && i !== pre[0] && g.moves.some(m => m.path[0] === i) ? [i] : []; draw();
    }
    function apply(m, remote) {
      if (net && !remote) { if (!KNet.send({ k: 'mv', n: g.ply, p: m.path })) { net.note = 'Could not reach your friend. Try again.'; pre = []; return draw(); } net.note = ''; }
      const who = g.side, end = dkStep(g, m); pre = []; beep([m.caps.length ? 300 : 440]);
      if (end === 'win') {
        const mine = net && who === net.me;
        g.msg = net ? (mine ? '🏆 You win! Your friend cannot move!' : '🏆 Your friend wins this time! You cannot move.') : two.dk ? '🏆 ' + (who === 1 ? 'Player 1 (red)' : 'Player 2 (black)') + ' wins! No moves left for the other side.' : who === 1 ? '🏆 You win! The computer cannot move!' : '🤖 The computer wins this time!';
        save(); draw(); if (net ? mine : (who === 1 || two.dk)) win(net ? 'You win at checkers!' : two.dk ? (who === 1 ? 'Player 1' : 'Player 2') + ' wins at checkers!' : 'You win at checkers!'); return;
      }
      if (end === 'draw') { g.msg = '🤝 Draw (no progress for 40 moves each)'; save(); draw(); return; }
      if (who === 1 && !two.dk && !net) { busy = true; draw(); T(() => { if (!g.over) apply(dkPick(g.b, lvl.dk, -1), false); }, 120); } else { busy = false; save(); draw(); if (net && net.bot) net.kick(); }
    }
    function remote(d) { if (!g || !net) return; const m = dkNetMove(g, d, net.me); if (m) apply(m, true); }
    const hooks = { id: 'kq-dk', cur: n => n === net, back: toMode, begin: newGame, recv: remote, botMove: () => { if (g && net && !g.over && g.side !== net.me) apply(dkPick(g.b, lvl.dk, g.side), true); }, over: () => !!g && g.over, draw: () => { if (g && $('#kq-dk-bd')) draw(); }, save };
    function online(code) { clearTimers(); g = null; pre = []; busy = false; kb = false; net = qOnline('checkers', code, hooks); }
    // After a refresh: redraw the saved game for the same side and reconnect to the same room (moves are ignored until the friend is back). The mode screen wiped the saved game, so it is saved again.
    function resume() {
      const r = dkRestore(KNet.takeState()); if (!r) return;
      clearTimers(); pre = []; busy = false; kb = false; g = r.g; net = qOnline('checkers', null, hooks, r.ns); screen(); net.rejoin(); save();
    }
    const bindKeys = () => keys('kq-dk', e => {
      const d = DIR[e.key], k = e.key;
      if (d) { kb = true; const f = fl() ? -1 : 1; cur = Math.max(0, Math.min(7, (cur >> 3) + d[0] * f)) * 8 + Math.max(0, Math.min(7, (cur & 7) + d[1] * f)); draw(); }
      else if (k === 'Enter' || k === ' ') { kb = true; if (g.over) { if (!net) newGame(); } else click(cur); }
      else if (net) return; else if (k === 'n' || k === 'N') newGame(); else if (/^[1-3]$/.test(k)) { lvl.dk = +k - 1; newGame(); }
    });
    (window.KNetGames = window.KNetGames || {}).checkers = Object.assign(window.KNetGames.checkers || {}, { name: 'Checkers', emoji: '🔴', band: BAND, join: code => online(code), resume });
    toMode();
  }

  // ================= GOMOKU (13 x 13, five in a row) =================
  // ==ENGINE-GM==
  const GN = 13, GD = [[0, 1], [1, 0], [1, 1], [1, -1]], GW = [0, 1, 12, 130, 1400, 100000];
  // The winning line (list of cells) if the stone just placed at i for p makes five or more, else null.
  function gmWin(b, i, p) {
    const r = (i / GN) | 0, c = i % GN;
    for (const [dr, dc] of GD) {
      const cells = [i]; for (const sg of [1, -1]) { let rr = r + dr * sg, cc = c + dc * sg; while (rr >= 0 && rr < GN && cc >= 0 && cc < GN && b[rr * GN + cc] === p) { cells.push(rr * GN + cc); rr += dr * sg; cc += dc * sg; } }
      if (cells.length >= 5) return cells;
    }
    return null;
  }
  // Threat score of player p putting a stone on empty cell i: sums every 5-cell window through i that holds no enemy stone.
  function gmLine(b, i, p) {
    const r = (i / GN) | 0, c = i % GN; let s = 0;
    for (const [dr, dc] of GD) for (let st = -4; st <= 0; st++) {
      let k = 0, ok = true;
      for (let j = 0; j < 5; j++) { const o = st + j, rr = r + dr * o, cc = c + dc * o; if (rr < 0 || rr >= GN || cc < 0 || cc >= GN) { ok = false; break; } const v = o === 0 ? p : b[rr * GN + cc]; if (v === -p) { ok = false; break; } if (v === p) k++; }
      if (ok) s += GW[k];
    }
    return s;
  }
  function gmCands(b) {
    const set = new Set(); let any = false;
    for (let i = 0; i < GN * GN; i++) if (b[i]) { any = true; const r = (i / GN) | 0, c = i % GN; for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < GN && cc >= 0 && cc < GN && !b[rr * GN + cc]) set.add(rr * GN + cc); } }
    if (any && !set.size) for (let i = 0; i < GN * GN; i++) if (!b[i]) set.add(i);
    return any ? [...set] : [(GN * GN - 1) / 2];
  }
  // level 0 easy (sloppy), 1 medium (threat heuristic), 2 hard (heuristic + looks at the opponent's best reply). me = colour of the computer.
  function gmPick(b, L, me) {
    me = me || -1; const op = -me, cs = gmCands(b), sc = cs.map(i => ({ i, a: gmLine(b, i, me), d: gmLine(b, i, op) }));
    const w = sc.find(x => x.a >= GW[5]); if (w) return w.i;
    const bl = sc.find(x => x.d >= GW[5]); if (bl && (L > 0 || Math.random() < 0.8)) return bl.i;
    const dw = L === 0 ? 0.6 : 1.05; for (const x of sc) x.v = x.a + x.d * dw + Math.random() * 2;
    sc.sort((x, y) => y.v - x.v);
    if (L === 0) return pick(sc.slice(0, 4)).i;
    if (L === 1) return sc[0].i;
    let best = null, bv = -1e18;
    for (const x of sc.slice(0, 8)) {
      b[x.i] = me; let rep = 0; for (const j of gmCands(b)) rep = Math.max(rep, gmLine(b, j, op)); b[x.i] = 0;
      const v = x.v - 0.35 * rep; if (v > bv) { bv = v; best = x.i; }
    }
    return best;
  }
  // ==/ENGINE==

  function gomoku() {
    clearTimers(); const T = mkT('kq-gm'); let b, last, over, msg, busy, line, cur = 84, kb = false, pl = 1;
    function newGame() {
      clearTimers(); b = new Int8Array(GN * GN); last = -1; over = false; msg = ''; busy = false; line = null; pl = 1;
      frame('kq-gm', 'gm', 'Gomoku ⚫⚪', (two.gm ? 'Two players share this screen: Player 1 is black and goes first, Player 2 is white. ' : 'You are black and go first. ') + 'Get five stones in a row (across, down or diagonal)' + (two.gm ? '.' : ' before the computer does.') + ' Keys: arrows move, Enter or Space places a stone, N = new game.', newGame);
      if (window.KAuto && !two.gm) KAuto.make({ host: '#kq-gm', before: '.kq-rule', alive: () => $('#kq-gm'), step: () => { if (over) return 'stop'; if (busy || pl !== 1) return false; place(gmPick(b, Math.min(lvl.gm, 1), 1), 1); return true; } });
      $('#kq-gm-bd').onclick = e => { const s = $('#kq-gm-bd svg'); if (!s) return; const rc = s.getBoundingClientRect(), c = Math.floor((e.clientX - rc.left) / rc.width * GN), r = Math.floor((e.clientY - rc.top) / rc.height * GN); if (r >= 0 && r < GN && c >= 0 && c < GN) { kb = false; click(r * GN + c); } };
      draw();
    }
    function draw() {
      let s = `<svg class="kq-gm" viewBox="0 0 ${GN} ${GN}" role="img" aria-label="Gomoku board">`;
      for (let i = 0; i < GN; i++) s += `<path d="M.5 ${i + .5}H${GN - .5}M${i + .5} .5V${GN - .5}" stroke="#5c3d1e" stroke-width=".05"/>`;
      for (const [r, c] of [[3, 3], [3, 9], [9, 3], [9, 9], [6, 6]]) s += `<circle cx="${c + .5}" cy="${r + .5}" r=".1" fill="#5c3d1e"/>`;
      for (let i = 0; i < GN * GN; i++) if (b[i]) { const x = (i % GN) + .5, y = ((i / GN) | 0) + .5; s += `<circle cx="${x}" cy="${y}" r=".43" fill="${b[i] > 0 ? '#212529' : '#f8f9fa'}" stroke="#212529" stroke-width=".04"/>`; if (i === last) s += `<circle cx="${x}" cy="${y}" r=".13" fill="#e03131"/>`; }
      if (line) for (const i of line) s += `<circle cx="${(i % GN) + .5}" cy="${((i / GN) | 0) + .5}" r=".5" fill="none" stroke="#e03131" stroke-width=".1"/>`;
      if (kb) s += `<rect x="${(cur % GN) + .06}" y="${((cur / GN) | 0) + .06}" width=".88" height=".88" fill="none" stroke="#1971c2" stroke-width=".1"/>`;
      $('#kq-gm-bd').innerHTML = s + '</svg>';
      $('#kq-gm-st').textContent = over ? msg : busy ? '🤖 Computer is thinking…' : two.gm ? (pl > 0 ? 'Player 1 (black ⚫): your move' : 'Player 2 (white ⚪): your move') : 'Your move (black ⚫)';
    }
    function place(i, p) {
      b[i] = p; last = i; beep([p > 0 ? 440 : 330]); const w = gmWin(b, i, p);
      if (w || !b.includes(0)) { over = true; busy = false; line = w; msg = w ? (two.gm ? '🏆 Five in a row! ' + (p > 0 ? 'Player 1 (black)' : 'Player 2 (white)') + ' wins!' : p > 0 ? '🏆 Five in a row! You win!' : '🤖 The computer made five. It wins this time!') : '🤝 Draw: the board is full'; draw(); if (w && (p > 0 || two.gm)) win(two.gm ? (p > 0 ? 'Player 1' : 'Player 2') + ' wins!' : 'Five in a row! You win!'); return; }
      if (two.gm) { pl = -p; draw(); return; }
      if (p > 0) { busy = true; draw(); T(() => { if (!over) place(gmPick(b, lvl.gm, -1), -1); }, 150); } else { busy = false; draw(); }
    }
    function click(i) { if (over || busy || b[i]) return; place(i, pl); }
    keys('kq-gm', e => {
      const d = DIR[e.key], k = e.key;
      if (d) { kb = true; cur = Math.max(0, Math.min(GN - 1, ((cur / GN) | 0) + d[0])) * GN + Math.max(0, Math.min(GN - 1, (cur % GN) + d[1])); draw(); }
      else if (k === 'Enter' || k === ' ') { kb = true; if (over) newGame(); else click(cur); }
      else if (k === 'n' || k === 'N') newGame(); else if (/^[1-3]$/.test(k)) { lvl.gm = +k - 1; newGame(); }
    });
    newGame();
  }

  (window.KNetGames = window.KNetGames || {}).chess = Object.assign(window.KNetGames.chess || {}, { name: 'Chess', emoji: '♟️', band: BAND, join: null });
  (window.KNetGames = window.KNetGames || {}).checkers = Object.assign(window.KNetGames.checkers || {}, { name: 'Checkers', emoji: '🔴', band: BAND, join: null });

  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['♟️', 'Chess', 'You vs computer, 3 levels', '#5c3d1e', chess],
    ['🔴', 'Checkers', 'Jump and make kings', '#c92a2a', checkers],
    ['⚫', 'Gomoku', 'Get five in a row', '#495057', gomoku],
  ]);
})();
