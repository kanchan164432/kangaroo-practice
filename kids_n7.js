/* kids_n7.js: two original card games for Kangaroo Corner: Twenty-Eight and Twenty-Nine (four players in two partnerships: you and North against West and East).
   Prefix tw- . No money. Online play (2 to 4 people, the rest are computers) uses the "party" rooms of the play relay; the host's page is the referee and
   sends every seat only that seat's own cards. */
(function () {
  const reg = (b, e) => { (window.KG = window.KG || {})[b] = ((window.KG || {})[b] || []).concat([e]); };
  const q = s => app.querySelector(s);
  const hasRoot = id => !!document.getElementById(id);
  const BASE_CSS = ".tw-box{max-width:520px;margin:0 auto;text-align:center}.tw-box h1{margin:4px 0}.tw-ins{font-size:clamp(13px,3.6vw,16px);margin:4px 0 8px}.tw-st{font-size:clamp(14px,4vw,18px);font-weight:800;min-height:24px;margin:4px 0}.tw-sm{font-size:12px;margin:2px 0;min-height:16px;color:#fff}.tw-row{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:8px 0}.tw-b{font:inherit;font-size:clamp(15px,4.2vw,19px);min-width:48px;min-height:46px;border:0;border-radius:12px;background:#fff;box-shadow:0 4px 0 #0003;cursor:pointer;touch-action:manipulation;padding:0 12px;color:#222}.tw-b:active{transform:translateY(3px);box-shadow:0 1px 0 #0003}.tw-b[disabled]{opacity:.45;cursor:default}.tw-c{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;background:#fff;border:2px solid #868e96;border-radius:6px;color:#212529;font:inherit;font-weight:800;line-height:1.05;cursor:pointer;user-select:none;box-sizing:border-box;padding:1px;touch-action:manipulation;width:var(--w,46px);height:var(--h,64px);font-size:var(--f,18px)}.tw-c i{font-style:normal}.tw-c.rd{color:#e03131}.tw-c.sel{outline:3px solid #fab005;transform:translateY(-6px);z-index:2}.tw-c.hint{box-shadow:0 0 0 3px #40c057}.tw-c.dim{opacity:.4}.tw-c.nw{border-color:#1c7ed6}.tw-felt{background:#2f9e44;border-radius:14px;padding:6px 4px;margin:6px 0;color:#fff}.tw-tb{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;align-items:center;justify-items:center}.tw-tb .tw-c,.tw-em{--w:clamp(42px,12vw,56px);--h:clamp(60px,17vw,80px);--f:clamp(15px,4.4vw,20px);cursor:default}.tw-em{border:2px dashed #ffffff88;border-radius:6px;background:#0002;box-sizing:border-box;width:var(--w);height:var(--h);display:inline-block}.tw-hand{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;padding:8px 0 2px}.tw-hand .tw-c{--w:clamp(40px,11.5vw,54px);--h:clamp(58px,16vw,76px);--f:clamp(15px,4.4vw,20px)}.tw-pl{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;font-size:13px;margin:4px 0}.tw-pl span{background:#fff;border-radius:8px;padding:3px 8px;color:#222;font-weight:700}.tw-pl span.me{outline:3px solid #fab005}.tw-felt{position:relative;overflow:hidden}.tw-hb{position:absolute;top:42%;left:-60%;white-space:nowrap;font-weight:900;font-size:clamp(18px,6vw,30px);color:#fff;background:#c92a2a;border:3px solid #fff;border-radius:12px;padding:6px 16px;z-index:5;pointer-events:none;box-shadow:0 4px 14px #0006;animation:tw-hb 2.5s ease-in-out forwards}@keyframes tw-hb{0%{left:-60%;transform:translateX(-50%)}25%,70%{left:50%;transform:translateX(-50%)}100%{left:160%;transform:translateX(-50%)}}.tw-mid{font-size:12px;font-weight:700}.tw-sh{animation:tw-sh .25s}@keyframes tw-sh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}.tw-box{max-width:600px}.tw-felt{background:radial-gradient(ellipse at 50% 45%,#43b85f 0,#238a3c 62%,#17622a 100%);border:7px solid #8a5a2b;border-radius:34px;box-shadow:inset 0 0 0 3px #00000026,inset 0 0 40px #0006,0 8px 0 #5b3a18,0 12px 20px #0005;padding:12px 6px 10px}.tw-tb{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr) minmax(0,1fr);gap:2px 4px}.tw-tb .tw-c,.tw-em{--w:clamp(46px,13vw,66px);--h:clamp(66px,18.5vw,94px);--f:clamp(13px,3.6vw,18px)}.tw-s{display:flex;flex-direction:column;align-items:center;gap:4px}.tw-nm{display:inline-flex;align-items:center;gap:5px;background:#0000005c;border:2px solid #ffffff55;color:#fff;border-radius:999px;padding:2px 9px 2px 3px;font-size:clamp(11px,3vw,13px);font-weight:800;white-space:nowrap}.tw-nm.on{background:#f08c00;border-color:#fff;box-shadow:0 0 0 3px #ffe066,0 0 14px #ffd43b;animation:tw-pu 1s infinite alternate}@keyframes tw-pu{to{box-shadow:0 0 0 5px #ffe06688,0 0 20px #ffd43b}}.tw-av{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:#fff;font-size:16px}.tw-nm em{font-style:normal;background:#fff;color:#222;border-radius:8px;padding:0 6px;margin-left:2px}.tw-mn{display:inline-block;width:12px;height:17px;border-radius:2px;border:1px solid #fff;background:repeating-linear-gradient(45deg,#1c4fa8 0 3px,#2f6fd8 3px 6px);margin-left:2px;vertical-align:middle}.tw-tb .tw-c{box-shadow:0 5px 10px #0006}.tw-tb>div:nth-child(2) .tw-c{transform:rotate(-3deg)}.tw-tb>div:nth-child(4) .tw-c{transform:rotate(4deg)}.tw-tb>div:nth-child(6) .tw-c{transform:rotate(-4deg)}.tw-tb>div:nth-child(8) .tw-c{transform:rotate(2deg)}.tw-em{border:2px dashed #ffffff66;background:#0000001f}.tw-mid{background:#0000004d;border:2px solid #ffffff40;border-radius:16px;padding:6px 8px;color:#fff;line-height:1.35}.tw-c{position:relative;display:inline-block;background:linear-gradient(#fff,#f4f4f2);border:1px solid #9aa0a6;border-radius:8px;box-shadow:0 3px 6px #0004;padding:0;overflow:hidden;font-family:Georgia,serif}.tw-c .k{position:absolute;display:flex;flex-direction:column;align-items:center;line-height:.95;font-weight:700;font-size:var(--f)}.tw-c .k.a{top:4px;left:5px}.tw-c .k.z{bottom:4px;right:5px;transform:rotate(180deg)}.tw-c .k i{font-size:.9em;font-style:normal}.tw-c .p{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:calc(var(--f)*2.6);font-style:normal}.tw-c .r{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:calc(var(--f)*3.4);font-weight:900;opacity:.12;font-style:normal}.tw-hand{flex-wrap:nowrap;justify-content:center;padding:24px 6px 6px;gap:0;overflow:visible}.tw-hand .tw-c{--w:clamp(40px,11.6vw,70px);--h:clamp(58px,16.8vw,100px);--f:clamp(14px,4vw,20px);margin-left:calc(var(--w)*-.5);transform-origin:50% 130%;transform:translateY(var(--y,0)) rotate(var(--r,0deg));transition:transform .15s}.tw-hand .tw-c:first-child{margin-left:0}.tw-hand .tw-c:hover{transform:translateY(calc(var(--y,0px) - 10px)) rotate(var(--r,0deg))}.tw-hand .tw-c.sel{transform:translateY(-20px) rotate(var(--r,0deg));outline:3px solid #fab005}.tw-pl span{border-radius:999px}.tw-hand{margin-bottom:34px}.tw-nm{gap:3px;padding:2px 6px 2px 2px}.tw-av{width:22px;height:22px;font-size:14px}.tw-nm em{padding:0 4px}";
  function css() {
    if (document.getElementById('tw-style')) return;
    const s = document.createElement('style'); s.id = 'tw-style';
    s.textContent = BASE_CSS
      + '.tw-hand{margin-bottom:10px;padding-top:22px}.tw-hand .tw-c{--w:clamp(48px,13.4vw,86px);--h:clamp(70px,19.4vw,124px);--f:clamp(15px,4.2vw,24px);margin-left:calc(var(--w)*-.3)}.tw-hand .tw-c:first-child{margin-left:0}'
      + '.tw-c.win{outline:3px solid #ffd43b}.tw-c.tr{box-shadow:0 0 0 3px #fa5252,0 5px 10px #0006}.tw-c.hint{box-shadow:0 0 0 4px #40c057,0 0 14px #40c057}'
      + '.tw-nm em.bd{background:#ffd43b}.tw-nm em.pa{background:#dee2e6;color:#666}'
      + '.tw-mid{font-size:clamp(11px,3vw,13px);font-weight:700;line-height:1.4}.tw-mid b{color:#ffe066}'
      + '.tw-act{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin:6px 0;min-height:48px}'
      + '.tw-act .tw-b.go{background:#fab005;font-weight:800}.tw-act .tw-b.hint,.tw-su.hint{outline:4px solid #40c057}.tw-bv{font-size:26px;font-weight:900;min-width:44px;text-align:center;color:#212529}'
      + '.tw-su{font-size:30px;min-width:60px;min-height:56px}.tw-su.rd{color:#e03131}'
      + '.tw-hb{position:absolute;top:42%;left:-60%;white-space:nowrap;font-weight:900;font-size:clamp(18px,6vw,30px);color:#fff;background:#1c7ed6;border:3px solid #fff;border-radius:12px;padding:6px 16px;z-index:5;pointer-events:none;box-shadow:0 4px 14px #0006;animation:tw-hb 2.6s ease-in-out forwards}.tw-hb.mar{background:#e8590c}@keyframes tw-hb{0%{left:-60%;transform:translateX(-50%)}25%,70%{left:50%;transform:translateX(-50%)}100%{left:160%;transform:translateX(-50%)}}'
      + '.tw-gp{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;font-size:13px;margin:4px 0}.tw-gp span{background:#fff;border-radius:999px;padding:3px 10px;color:#222;font-weight:700}.tw-gp span.me{outline:3px solid #fab005}'
      + '.tw-sm{font-size:12px;margin:2px 0;color:#444}.tw-seat{display:flex;justify-content:space-between;align-items:center;gap:8px;background:#fff;color:#222;border-radius:12px;padding:8px 12px;margin:6px auto;max-width:360px;font-weight:700}'
      + '.tw-code{font-size:clamp(40px,12vw,64px);font-weight:900;letter-spacing:.12em}.tw-inp{font-size:26px;width:5.5em;text-align:center;text-transform:uppercase;border:2px solid #868e96;border-radius:10px;padding:4px}'
      + '.tw-box .kl-lv{margin:2px 0}.tw-st{min-height:2.6em}';
    document.head.appendChild(s);
  }

  //#LOGIC-START
  // Suits: 0 clubs, 1 diamonds, 2 spades, 3 hearts. Ranks 7..14 (11 J, 12 Q, 13 K, 14 A). A card is {r, s}. Strength high to low: J 9 A 10 K Q 8 7.
  const SU = ['♣', '♦', '♠', '♥'], SNM = ['clubs', 'diamonds', 'spades', 'hearts'], RKN = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }, rk = r => RKN[r] || String(r);
  const STR = { 11: 8, 9: 7, 14: 6, 10: 5, 13: 4, 12: 3, 8: 2, 7: 1 }, PT = { 11: 3, 9: 2, 14: 1, 10: 1 };
  const pts = c => PT[c.r] || 0, st = c => STR[c.r], cid = c => c.s * 8 + c.r - 7, fid = i => ({ s: i >> 3, r: (i & 7) + 7 }), nm = c => rk(c.r) + SU[c.s];
  const sumPts = cs => cs.reduce((a, c) => a + pts(c), 0);
  const srt = (a, b) => a.s - b.s || st(b) - st(a);
  const mk = () => { const d = []; for (let s = 0; s < 4; s++) for (let r = 7; r <= 14; r++) d.push({ r, s }); return d; };
  function shuf(a, rand) { a = a.slice(); const R = rand || Math.random; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const VAR = { 28: { n: 28, min: 14, max: 28, total: 28, mar: false, last: 0, name: 'Twenty-Eight' }, 29: { n: 29, min: 15, max: 29, total: 29, mar: true, last: 1, name: 'Twenty-Nine' } };
  const GOAL = 6, PHN = ['bid', 'trump', 'play', 'between', 'over'];
  const mask = ids => ids.reduce((m, i) => (m | (1 << i)) >>> 0, 0), unmask = m => { const r = []; for (let i = 0; i < 32; i++) if ((m >>> i) & 1) r.push(i); return r; };

  // ----- the table (kept by the host, or by the only person in a game with computers) -----
  function newState(vn, rand) { return { vn, V: VAR[vn], R: rand || Math.random, dealer: 3, deal: 0, game: [0, 0], phase: 'idle', evn: 0, ev: null, over: false, winSide: -1, hands: [[], [], [], []], rest: [[], [], [], []], played: [], trick: [], bd: null, bidder: -1, trump: -1, open: false, pts: [0, 0], tk: [0, 0], tn: 0, marSide: -1, marBy: -1, asked: -1, pend: false, lastT: null, forced: false, turn: 0, first: 0 }; }
  const ev = (S, c, a, b) => { S.evn++; S.ev = [c, a === undefined ? 0 : a, b === undefined ? 0 : b]; };
  function startDeal(S) {
    S.deal++; S.dealer = (S.dealer + 1) % 4; S.first = (S.dealer + 1) % 4;
    const d = shuf(mk(), S.R); S.hands = [0, 1, 2, 3].map(p => d.slice(p * 4, p * 4 + 4).sort(srt)); S.rest = [0, 1, 2, 3].map(p => d.slice(16 + p * 4, 20 + p * 4));
    S.phase = 'bid'; S.turn = S.first; S.bd = { high: 0, who: -1, out: [false, false, false, false], vals: [0, 0, 0, 0] }; S.bidder = -1; S.trump = -1; S.open = false; S.trick = []; S.tn = 0; S.pts = [0, 0]; S.tk = [0, 0];
    S.marSide = -1; S.marBy = -1; S.asked = -1; S.pend = false; S.lastT = null; S.forced = false; S.played = []; ev(S, 1, S.dealer);
  }
  const target = S => S.bd && S.bd.high ? S.bd.high + (S.marSide < 0 ? 0 : S.marSide === S.bidder % 2 ? -4 : 4) : 0;
  function winnerOf(trick) { // a trump counts only if it was played after the trump was shown (live)
    let b = null; trick.forEach(t => { if (t.live && (!b || !b.live || st(t.c) > st(b.c))) b = t; });
    if (b) return b.p; b = trick[0]; trick.forEach(t => { if (t.c.s === trick[0].c.s && st(t.c) > st(b.c)) b = t; }); return b.p;
  }
  // indexes of the cards a hand may play. mustTrump = this player just asked for the trump (so plays a trump if there is one)
  function legalIdx(hand, trick, mustTrump, trump) {
    const all = hand.map((_, i) => i); if (!trick.length) return all;
    const f = all.filter(i => hand[i].s === trick[0].c.s); if (f.length) return f;
    if (mustTrump && trump >= 0) { const t = all.filter(i => hand[i].s === trump); if (t.length) return t; }
    return all;
  }
  const canAskV = v => v.phase === 'play' && !v.pend && v.turn === v.me && !v.open && v.trick.length > 0 && !v.hand.some(c => c.s === v.trick[0].c.s);
  const canMarryV = v => VAR[v.vn].mar && v.phase === 'play' && !v.pend && v.turn === v.me && v.open && v.marSide < 0 && v.tk[v.me % 2] > 0 && v.trump >= 0 && v.hand.some(c => c.s === v.trump && c.r === 13) && v.hand.some(c => c.s === v.trump && c.r === 12);
  // what one seat is allowed to know: its own cards, the table, the bids; the trump only if it chose it or it has been shown
  function viewOf(S, p) {
    return { vn: S.vn, me: p, hand: S.hands[p].slice(), cnt: S.hands.map(h => h.length), phase: S.phase, turn: S.turn, bd: { high: S.bd ? S.bd.high : 0, who: S.bd ? S.bd.who : -1, out: S.bd ? S.bd.out.slice() : [false, false, false, false], vals: S.bd ? S.bd.vals.slice() : [0, 0, 0, 0] },
      bidder: S.bidder, trump: (S.open || p === S.bidder) ? S.trump : -1, open: S.open, trick: S.trick.map(t => ({ p: t.p, c: t.c, live: t.live })), tn: S.tn, pts: S.pts.slice(), tk: S.tk.slice(), played: S.played.slice(),
      marSide: S.marSide, marBy: S.marBy, asked: S.asked, pend: S.pend, game: S.game.slice(), deal: S.deal, dealer: S.dealer, target: target(S), forced: S.forced, over: S.over, winSide: S.winSide, evn: S.evn, ev: S.ev ? S.ev.slice() : null, lastT: S.lastT ? { w: S.lastT.w, pt: S.lastT.pt, cs: S.lastT.cs.slice() } : null };
  }
  function endBid(S) { S.bidder = S.bd.who; S.phase = 'trump'; S.turn = S.bidder; ev(S, 4, S.bidder, S.bd.high); return true; }
  function nextBidder(S, p) {
    const act = [0, 1, 2, 3].filter(i => !S.bd.out[i]);
    if (act.length === 1) { const w = act[0]; if (S.bd.who < 0) { S.bd.high = S.V.min; S.bd.who = w; S.bd.vals[w] = S.V.min; S.forced = true; } return endBid(S); }
    for (let k = 1; k <= 4; k++) { const x = (p + k) % 4; if (!S.bd.out[x]) { S.turn = x; return true; } }
    return false;
  }
  function endDeal(S) {
    const bs = S.bidder % 2, tg = target(S), made = S.pts[bs] >= tg; S.game[bs] += made ? 1 : -1; S.phase = 'between'; ev(S, 10, made ? 1 : 0, bs);
    for (let sd = 0; sd < 2; sd++) { if (S.game[sd] >= GOAL) { S.over = true; S.winSide = sd; } else if (S.game[sd] <= -GOAL) { S.over = true; S.winSide = 1 - sd; } }
    if (S.over) { S.phase = 'over'; ev(S, 11, S.winSide); }
  }
  function settle(S) {
    const w = winnerOf(S.trick), tp = sumPts(S.trick.map(t => t.c)), sd = w % 2; S.pts[sd] += tp; S.tk[sd]++; S.tn++;
    let bonus = 0; if (S.tn === 8 && S.V.last) { S.pts[sd] += S.V.last; bonus = S.V.last; }
    S.lastT = { w, pt: tp + bonus, cs: S.trick.map(t => t.p * 32 + cid(t.c)) }; S.trick.forEach(t => S.played.push(cid(t.c))); S.trick = []; S.pend = false; S.turn = w; ev(S, 8, w, tp + bonus);
    if (S.tn === 8) endDeal(S);
  }
  // one action by one seat. a = {t:'bid',v} {t:'pass'} {t:'trump',s} {t:'card',i:cardId} {t:'ask'} {t:'marry'} {t:'settle'} {t:'next'}. Returns false (and changes nothing) when it is not allowed.
  function act(S, p, a) {
    if (!a || typeof a !== 'object' || S.over || !(p >= 0 && p < 4)) return false;
    const ph = S.phase;
    if (a.t === 'next') { if (ph !== 'between') return false; startDeal(S); return true; }
    if (ph === 'bid') {
      if (p !== S.turn) return false;
      if (a.t === 'bid') { const v = a.v, lo = S.bd.high ? S.bd.high + 1 : S.V.min; if (!Number.isInteger(v) || v < lo || v > S.V.max) return false; S.bd.high = v; S.bd.who = p; S.bd.vals[p] = v; ev(S, 2, p, v); if (v === S.V.max) return endBid(S); return nextBidder(S, p); }
      if (a.t === 'pass') { S.bd.out[p] = true; S.bd.vals[p] = -1; ev(S, 3, p); return nextBidder(S, p); }
      return false;
    }
    if (ph === 'trump') {
      if (p !== S.bidder || a.t !== 'trump') return false; const s = a.s;
      if (!Number.isInteger(s) || s < 0 || s > 3 || !S.hands[p].some(c => c.s === s)) return false;
      S.trump = s; S.hands = S.hands.map((h, i) => h.concat(S.rest[i]).sort(srt)); S.rest = [[], [], [], []]; S.phase = 'play'; S.turn = S.first; ev(S, 5, p); return true;
    }
    if (ph === 'play') {
      if (S.pend) { if (a.t === 'settle') { settle(S); return true; } return false; }
      if (p !== S.turn) return false;
      const v = viewOf(S, p);
      if (a.t === 'ask') { if (!canAskV(v)) return false; S.open = true; S.asked = p; ev(S, 6, p, S.trump); return true; }
      if (a.t === 'marry') { if (!canMarryV(v)) return false; S.marSide = p % 2; S.marBy = p; ev(S, 9, p); return true; }
      if (a.t === 'card') {
        const h = S.hands[p], i = h.findIndex(c => cid(c) === a.i); if (i < 0 || !legalIdx(h, S.trick, S.asked === p, S.trump).includes(i)) return false;
        const c = h.splice(i, 1)[0], lead = S.trick.length === 0;
        if (!S.open && p === S.bidder && c.s === S.trump && (lead || c.s !== S.trick[0].c.s)) { S.open = true; ev(S, 7, p, S.trump); } // the bidder plays a trump to lead or to cut: everyone sees it
        S.trick.push({ p, c, live: S.open && c.s === S.trump }); S.asked = -1;
        if (S.trick.length === 4) S.pend = true; else S.turn = (p + 1) % 4; return true;
      }
    }
    return false;
  }

  // ----- the computer players. They are only ever given a seat's view (viewOf), never the table, so they cannot see another hand. lvl: 0 easy, 1 medium, 2 hard -----
  let K = { a: 7.5, p: 1.0, n: 1.5, s: 0.3, j: 1 }; // strength estimate, tuned by simulation
  function estBid(hand, s) {
    const tr = hand.filter(c => c.s === s), p4 = sumPts(hand), sj = tr.reduce((a, c) => a + st(c), 0), top = hand.filter(c => c.s !== s && st(c) >= 7).length;
    return K.a + K.p * p4 + K.n * tr.length + K.s * sj + K.j * top;
  }
  function bestSuit(hand, lvl, R) {
    let best = -1, bv = -1e9; for (let s = 0; s < 4; s++) { const tr = hand.filter(c => c.s === s); if (!tr.length) continue; const v = lvl === 0 ? tr.length * 3 + R() * 2 : estBid(hand, s) + R() * 0.01; if (v > bv) { bv = v; best = s; } } return best;
  }
  function aiBid(v, lvl, R) {
    const V = VAR[v.vn], high = v.bd.high, lo = high ? high + 1 : V.min; if (lo > V.max) return { t: 'pass' };
    let e = Math.floor(estBid(v.hand, bestSuit(v.hand, 1, R)) + (lvl === 0 ? -1 - Math.floor(R() * 3) : 0));
    const partnerHigh = high && v.bd.who % 2 === v.me % 2;
    if (partnerHigh && e < high + 3) return { t: 'pass' };
    if (e >= lo) return { t: 'bid', v: Math.min(V.max, lvl === 2 && high && e >= lo + 3 && !partnerHigh ? lo + 1 : lo) };
    return { t: 'pass' };
  }
  function aiAct(v, lvl, R) {
    R = R || Math.random;
    if (v.phase === 'bid') return aiBid(v, lvl, R);
    if (v.phase === 'trump') return { t: 'trump', s: bestSuit(v.hand, lvl, R) };
    if (v.phase === 'between') return { t: 'next' };
    if (v.phase !== 'play') return null;
    if (v.pend) return { t: 'settle' };
    const H = v.hand, card = i => ({ t: 'card', i: cid(H[i]) });
    if (canMarryV(v) && (lvl > 0 || R() < 0.6)) return { t: 'marry' };
    const L = legalIdx(H, v.trick, v.asked === v.me, v.trump), ask = canAskV(v);
    if (L.length === 1 && !ask) return card(L[0]);
    const seen = new Set(H.map(cid)); v.trick.forEach(t => seen.add(cid(t.c))); if (lvl === 2) v.played.forEach(i => seen.add(i));
    const boss = c => { for (let r = 7; r <= 14; r++) { const x = { r, s: c.s }; if (!seen.has(cid(x)) && st(x) > st(c)) return false; } return true; };
    const trumpHeld = v.trump >= 0 ? L.filter(i => H[i].s === v.trump) : [];
    const lowest = ix => ix.slice().sort((a, b) => (st(H[a]) - st(H[b])) || (pts(H[a]) - pts(H[b])))[0];
    const junkV = i => pts(H[i]) * 10 + st(H[i]) + (v.trump >= 0 && v.me === v.bidder && H[i].s === v.trump && !v.open ? 30 : 0);
    const junk = ix => ix.slice().sort((a, b) => junkV(a) - junkV(b))[0];
    const smear = ix => ix.slice().sort((a, b) => (pts(H[b]) - pts(H[a])) || (st(H[a]) - st(H[b])))[0];
    if (lvl === 0 && R() < 0.35 && !ask) return card(L[Math.floor(R() * L.length)]);
    if (!v.trick.length) { // leading
      if (lvl === 0) return card(L[Math.floor(R() * L.length)]);
      const bs = L.filter(i => boss(H[i]) && !(v.me === v.bidder && !v.open && H[i].s === v.trump));
      if (bs.length) return card(bs.sort((a, b) => pts(H[b]) - pts(H[a]) || st(H[b]) - st(H[a]))[0]);
      const non = L.filter(i => !(H[i].s === v.trump && (v.me === v.bidder || v.open))), pool = non.length ? non : L;
      const len = s => H.filter(c => c.s === s).length, pick = pool.slice().sort((a, b) => (len(H[b].s) - len(H[a].s)) || (junkV(a) - junkV(b)))[0]; return card(pick === undefined ? L[0] : pick);
    }
    const led = v.trick[0].c.s, cur = winnerOf(v.trick), curT = v.trick.find(t => t.p === cur), partnerWin = cur % 2 === v.me % 2, tp = sumPts(v.trick.map(t => t.c)), last = v.trick.length === 3;
    const beats = i => { const c = H[i]; if (curT.live) return c.s === v.trump && v.open && st(c) > st(curT.c); if (c.s === v.trump && v.open && c.s !== led) return true; return c.s === led && st(c) > st(curT.c); };
    const follow = L.filter(i => H[i].s === led);
    if (follow.length && follow.length === L.length) { // following suit
      if (lvl === 0) return card(R() < 0.5 ? lowest(L) : L[Math.floor(R() * L.length)]);
      const win = L.filter(beats);
      if (partnerWin) return card((last || (!curT.live && boss(curT.c))) ? smear(L) : junk(L));
      if (win.length && (last || tp >= 1 || lvl === 2)) { const bw = win.filter(i => boss(H[i])); return card((!last && bw.length) ? lowest(bw) : lowest(win)); }
      return card(junk(L));
    }
    // cannot follow the suit that was led
    if (v.asked === v.me) { const win = L.filter(beats); return card(win.length ? lowest(win) : (trumpHeld.length ? lowest(trumpHeld) : junk(L))); }
    const wantCut = tp >= 1 || (lvl === 2 && (trumpHeld.length >= 3 || (v.vn === 29 && v.tn === 7)));
    if (v.open || (v.me === v.bidder && trumpHeld.length)) {
      if (lvl === 0 && R() < 0.4) return card(junk(L));
      if (partnerWin && (last || (!curT.live && boss(curT.c)))) { const nt = L.filter(i => H[i].s !== v.trump); return card(smear(nt.length ? nt : L)); }
      const win = trumpHeld.filter(beats);
      if (!partnerWin && win.length && wantCut) return card(lowest(win));
      const nt = L.filter(i => H[i].s !== v.trump || !v.open); return card(junk(nt.length ? nt : L));
    }
    if (ask) { // trump not shown yet and this player is not the bidder
      const bidderSide = v.bidder % 2 === v.me % 2; let go;
      if (lvl === 0) go = R() < 0.35; else if (!bidderSide) go = !partnerWin && tp >= 1; else go = !partnerWin && tp >= 2;
      if (go) return { t: 'ask' };
    }
    const nt = L.filter(i => !(v.trump >= 0 && H[i].s === v.trump && v.me === v.bidder)); const pool = nt.length ? nt : L;
    if (partnerWin && (last || (!curT.live && boss(curT.c)))) return card(smear(pool));
    return card(junk(pool));
  }
  window.TW = { fast: false, VAR, SU, GOAL, mk, shuf, newState, startDeal, act, viewOf, aiAct, legalIdx, canAskV, canMarryV, winnerOf, target, estBid, cid, fid, pts, st, nm, sumPts, mask, unmask, srt, K: () => K, setK: k => { K = Object.assign(K, k); } };
  //#LOGIC-END
  const TW = window.TW;
  const NM = ['You', 'West', 'North', 'East'], AV = ['🦘', '🦊', '🐼', '🐯'], POS = [0, 2, 1, 3]; // POS: relay seat -> table position (with two people, the second one is your partner). It is its own inverse.
  const ia = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
  const SUITN = ['Clubs', 'Diamonds', 'Spades', 'Hearts'];
  const cd = (c, cls, attr) => { const r = rk(c.r), su = SU[c.s], roy = c.r >= 11 && c.r <= 13; return `<button type="button" class="tw-c ${(c.s === 1 || c.s === 3) ? 'rd' : ''} ${cls || ''}" ${attr || ''} aria-label="${r} of ${SNM[c.s]}">${roy ? '<i class="r">' + r + '</i>' : ''}<span class="k a"><b>${r}</b><i>${su}</i></span><i class="p">${su}</i><span class="k z"><b>${r}</b><i>${su}</i></span></button>`; };
  const btn = (id, t, extra, cls) => `<button class="tw-b ${cls || ''}" id="${id}" type="button" ${extra || ''}>${t}</button>`;

  // ----- what is sent to one seat (never another seat's cards) and the checks on the receiving side -----
  function pack(v, bm) {
    return { k: 'v', vn: v.vn, me: v.me, h: mask(v.hand.map(cid)), c: v.cnt.join(''), ph: PHN.indexOf(v.phase), t: v.turn, b: [v.bd.high, v.bd.who, v.bd.out.reduce((m, x, i) => m | (x ? 1 << i : 0), 0)].concat(v.bd.vals), br: v.bidder, tr: v.trump, o: v.open ? 1 : 0,
      tk: v.trick.map(t => t.p * 64 + cid(t.c) * 2 + (t.live ? 1 : 0)), tn: v.tn, pt: v.pts, tw: v.tk, pl: mask(v.played), m: v.marSide, mb: v.marBy, a: v.asked, pd: v.pend ? 1 : 0, g: v.game, d: v.deal, dl: v.dealer, tg: v.target, f: v.forced ? 1 : 0, ow: v.winSide, n: v.evn, e: v.ev || [0, 0, 0],
      lt: v.lastT ? [v.lastT.w, v.lastT.pt].concat(v.lastT.cs) : 0, bm };
  }
  function unpack(d, seat) {
    try {
      if (!d || d.k !== 'v' || (d.vn !== 28 && d.vn !== 29) || d.me !== POS[seat] || !ia(d.ph, 0, 4) || !ia(d.t, 0, 3) || !ia(d.br, -1, 3) || !ia(d.tr, -1, 3) || !ia(d.tn, 0, 8) || !ia(d.m, -1, 1) || !ia(d.mb, -1, 3) || !ia(d.a, -1, 3) || !ia(d.d, 0, 1e5) || !ia(d.dl, 0, 3) || !ia(d.tg, 0, 40) || !ia(d.ow, -1, 1) || !ia(d.n, 0, 1e7) || !ia(d.bm, 0, 15)) return null;
      if (typeof d.c !== 'string' || !/^[0-8]{4}$/.test(d.c) || !ia(d.h, 0, 4294967295) || !ia(d.pl, 0, 4294967295)) return null;
      const A2 = (x, lo, hi) => Array.isArray(x) && x.length === 2 && x.every(y => ia(y, lo, hi));
      if (!Array.isArray(d.b) || d.b.length !== 7 || !ia(d.b[0], 0, 29) || !ia(d.b[1], -1, 3) || !ia(d.b[2], 0, 15) || !d.b.slice(3).every(y => ia(y, -1, 29)) || !A2(d.pt, 0, 40) || !A2(d.tw, 0, 8) || !A2(d.g, -9, 9)) return null;
      if (!Array.isArray(d.tk) || d.tk.length > 4 || !d.tk.every(y => ia(y, 0, 255)) || !Array.isArray(d.e) || d.e.length !== 3 || !d.e.every(y => ia(y, -9, 99))) return null;
      if (d.lt && !(Array.isArray(d.lt) && d.lt.length === 6 && ia(d.lt[0], 0, 3) && ia(d.lt[1], 0, 40) && d.lt.slice(2).every(y => ia(y, 0, 127)))) return null;
      const hand = unmask(d.h).map(fid).sort(srt);
      return { vn: d.vn, me: d.me, hand, cnt: d.c.split('').map(Number), phase: PHN[d.ph], turn: d.t, bd: { high: d.b[0], who: d.b[1], out: [0, 1, 2, 3].map(i => !!(d.b[2] >> i & 1)), vals: d.b.slice(3) }, bidder: d.br, trump: d.tr, open: !!d.o,
        trick: d.tk.map(x => ({ p: x >> 6, c: fid((x >> 1) & 31), live: !!(x & 1) })), tn: d.tn, pts: d.pt, tk: d.tw, played: unmask(d.pl), marSide: d.m, marBy: d.mb, asked: d.a, pend: !!d.pd, game: d.g, deal: d.d, dealer: d.dl, target: d.tg, forced: !!d.f, over: d.ph === 4, winSide: d.ow, evn: d.n, ev: d.e,
        lastT: d.lt ? { w: d.lt[0], pt: d.lt[1], cs: d.lt.slice(2) } : null, bm: d.bm };
    } catch (e) { return null; }
  }
  const encA = a => a.t === 'bid' ? { a: 'b', v: a.v } : a.t === 'pass' ? { a: 'p' } : a.t === 'trump' ? { a: 't', s: a.s } : a.t === 'card' ? { a: 'c', i: a.i } : a.t === 'ask' ? { a: 'k' } : a.t === 'marry' ? { a: 'm' } : a.t === 'next' ? { a: 'n' } : null;
  function decA(d) {
    if (!d || d.k !== 'a') return null;
    if (d.a === 'b' && ia(d.v, 1, 29)) return { t: 'bid', v: d.v }; if (d.a === 'p') return { t: 'pass' }; if (d.a === 't' && ia(d.s, 0, 3)) return { t: 'trump', s: d.s };
    if (d.a === 'c' && ia(d.i, 0, 31)) return { t: 'card', i: d.i }; if (d.a === 'k') return { t: 'ask' }; if (d.a === 'm') return { t: 'marry' }; if (d.a === 'n') return { t: 'next' }; return null;
  }
  TW.pack = pack; TW.unpack = unpack; TW.encA = encA; TW.decA = decA; TW.relay = 'wss://kangaroo-play.kanchan164432.workers.dev/party/'; TW.POS = POS; TW.party = {};

  function rulesHTML(VR) {
    const m = VR.mar;
    return `<b>Goal:</b> four people play in two partnerships. You and North (across the table) play against West and East. In each deal one partnership bids to win a number of points; they win a game point if they reach it and lose one if they do not. First side to ${GOAL} game points wins (a side that falls to -${GOAL} loses).<br>
<b>Cards:</b> 32 cards: 7, 8, 9, 10, J, Q, K, A in four suits. From highest to lowest: <b>J, 9, A, 10, K, Q, 8, 7</b>.<br>
<b>Points in the cards:</b> J = 3, 9 = 2, A = 1, 10 = 1, all other cards 0. That makes 28 points in every deal${m ? '. In Twenty-Nine the side that wins the last (eighth) trick also gets 1 extra point, so there are 29 points to win' : ''}.<br>
<b>Dealing:</b> each player first gets 4 cards. The player to the left of the dealer speaks first.<br>
<b>Bidding:</b> a bid is the number of points your partnership promises to win. The lowest bid is ${VR.min} and the highest is ${VR.max}. Each bid must be higher than the one before. If you pass you are out of the bidding for this deal. When everyone else has passed, the highest bidder is the <b>bidder</b>. If everyone passes, the last player has to bid ${VR.min}.<br>
<b>Trump:</b> the bidder looks at the first 4 cards and secretly chooses a trump suit that is in those cards. The other 4 cards are then dealt, so everyone has 8.<br>
<b>Playing:</b> 8 tricks. The player to the left of the dealer leads the first trick. Everyone plays one card and you must follow the suit that was led if you can. The highest card of the led suit wins the trick, unless a trump has been played (see below). The winner leads next, and their side keeps the points in the trick.<br>
<b>The hidden trump:</b> nobody except the bidder knows the trump at first. If you cannot follow suit you may press <b>Ask for trump</b>: the trump is shown to everyone, and you must play a trump card if you have one (otherwise any card). You may also just throw any card without asking; a card of the trump suit that is thrown before the trump is shown does not count as a trump. If the bidder leads a trump card, or plays one because they cannot follow suit, the trump is shown too. Once it is shown, anyone who cannot follow suit may play a trump to win the trick (the highest trump wins) or throw any card.<br>
${m ? `<b>Royal marriage 👑:</b> if you hold both the King and the Queen of the trump suit, the trump has been shown, and your side has already won a trick, you can declare the marriage on your turn. If the bidder's side declares it, their goal goes <b>down by 4</b>. If the other side declares it, the bidder's goal goes <b>up by 4</b>. It can be declared once per deal.<br>` : ''}<b>Scoring:</b> after the 8 tricks the bidder's side counts its points. If they reached the bid${m ? ' (changed by the marriage, if there was one)' : ''}, they get +1 game point; if not, they get -1. The other side's game points do not change. Then the next deal starts with the next dealer.<br>
<b>Tip:</b> J and 9 of a suit are the most valuable cards. Use 💡 Hint if you are not sure, and ⚡ Auto to let the game play your seat.`;
  }

  function twenty(vn, start) {
    clearTimers(); css();
    const VR = VAR[vn], G = VR.name, ICON = vn === 28 ? '🎴' : '👑';
    const C = { vn, mode: 'solo', S: null, V: null, bots: new Set([1, 2, 3]), humans: new Set([0]), lvl: window.KLevel ? KLevel.get(G) : 1, seenEvn: null, hint: null, bidV: 0, net: null, sentAt: 0, sentEvn: -1, dt: 0, note: '', bm: 14, screen: '' };
    TW.live = C;
    const alive = () => TW.live === C && (!C.screen || hasRoot('tw-g'));
    const setT = (f, ms) => { const id = setTimeout(f, TW.fast ? 2 : ms); timers.push(id); return id; };
    const shell = inner => { C.screen = 'other'; app.innerHTML = `<div class="tw-box" id="tw-g"><h1>${G} ${ICON}</h1>${inner}</div>`; };
    const bmOf = () => [...C.bots].reduce((a, i) => a | 1 << i, 0);

    // ---------- drawing (always from a seat's view, never from the table) ----------
    const banner = (txt, cls) => { const f = app.querySelector('.tw-felt'); if (!f) return; const d = document.createElement('div'); d.className = 'tw-hb ' + (cls || ''); d.textContent = txt; f.appendChild(d); setTimeout(() => d.remove(), 2700); try { beep([260, 330]); } catch (e) {} };
    const nameOf = (V, p) => NM[(p - V.me + 4) % 4];
    const evText = V => {
      const [c, a, b] = V.ev || [0, 0, 0], me = V.me, N = nameOf(V, a), you = a === me, mySide = me % 2;
      if (c === 1) return `New deal. ${nameOf(V, a)} ${you ? 'dealt' : 'dealt'}.`;
      if (c === 2) return `${N} ${you ? 'bid' : 'bids'} ${b}.`;
      if (c === 3) return `${N} ${you ? 'pass' : 'passes'}.`;
      if (c === 4) return `${N} ${you ? 'win' : 'wins'} the bidding at ${b}.${V.forced ? ' Everyone else passed, so the last player had to bid.' : ''}`;
      if (c === 5) return you ? 'You chose the trump in secret.' : `${N} chose the trump in secret.`;
      if (c === 6) return `${N} ${you ? 'asked' : 'asked'} for the trump: it is ${SU[b]} ${SUITN[b]}!`;
      if (c === 7) return `${N} ${you ? 'showed' : 'showed'} the trump: ${SU[b]} ${SUITN[b]}!`;
      if (c === 8) return `${N} ${you ? 'take' : 'takes'} the trick${b ? ' (+' + b + ')' : ''}.`;
      if (c === 9) return `👑 ${N} ${you ? 'declare' : 'declares'} the Royal Marriage! ${a % 2 === V.bidder % 2 ? 'The bid goal goes down by 4.' : 'The bid goal goes up by 4.'}`;
      if (c === 10) { const bs = b, mine = bs === mySide; return `${mine ? 'Your side' : 'The other side'} ${a ? 'made' : 'missed'} the bid: ${V.pts[bs]} points, needed ${V.target}. ${mine ? (a ? 'You get +1 game point.' : 'You lose 1 game point.') : (a ? 'They get +1 game point.' : 'They lose 1 game point.')}`; }
      if (c === 11) return a === mySide ? '🎉 Your side wins the game!' : '😮 The other side wins the game.';
      return '';
    };
    const turnText = V => {
      const me = V.me;
      if (V.phase === 'bid') return V.turn === me ? `Your bid. ${V.bd.high ? 'The bid is ' + V.bd.high + ' (' + nameOf(V, V.bd.who) + ').' : 'Nobody has bid yet.'}` : `${nameOf(V, V.turn)} is thinking…`;
      if (V.phase === 'trump') return V.bidder === me ? 'Choose the trump suit. Keep it secret!' : `${nameOf(V, V.bidder)} is choosing the trump…`;
      if (V.phase === 'play') {
        if (V.pend) return '';
        if (V.turn !== me) return `${nameOf(V, V.turn)} is playing…`;
        if (V.asked === me) return 'Play a trump card if you have one.';
        if (canAskV(V)) return 'You cannot follow suit. Ask for the trump, or throw any card.';
        return V.trick.length ? `Your turn. Follow ${SU[V.trick[0].c.s]} if you can.` : 'Your lead.';
      }
      if (V.phase === 'between') return 'Press Next deal.';
      return '';
    };
    const draw = () => {
      if (!alive() || C.screen !== 'table') return; const V = C.V; if (!V) return;
      const me = V.me, mySide = me % 2, ph = V.phase, online = C.mode !== 'solo', pos = s => (me + s) % 4;
      if (ph === 'over') { if (!C.won && V.winSide === mySide) { C.won = 1; try { win('You won at ' + G + '!'); } catch (x) {} } } else C.won = 0;
      const cell = p => {
        const s = (p - me + 4) % 4, t = V.trick.find(x => x.p === p), tag = online && p !== me ? ((C.bm >> p & 1) ? ' 🤖' : ' 🧑') : '';
        const on = ph === 'bid' || ph === 'play' ? (V.pend ? false : V.turn === p) : ph === 'trump' && V.bidder === p;
        let em = ''; if (ph === 'bid') em = V.bd.vals[p] > 0 ? `<em class="bd">${V.bd.vals[p]}</em>` : V.bd.vals[p] < 0 ? '<em class="pa">pass</em>' : ''; else if (V.bidder === p) em = `<em class="bd">★ ${V.bd.high}</em>`;
        const win = V.pend && winnerOf(V.trick) === p;
        return `<div class="tw-s"><div class="tw-nm${on ? ' on' : ''}"><span class="tw-av">${AV[s]}</span>${NM[s]}${tag}${em}${p !== me ? '<span class="tw-mn"></span>' + V.cnt[p] : ''}</div>${t ? cd(t.c, (t.live ? 'tr ' : '') + (win ? 'win' : ''), '') : '<div class="tw-em"></div>'}</div>`;
      };
      const lines = [`Deal ${V.deal} · <b>${VR.n}</b>`];
      if (ph === 'bid') lines.push(V.bd.high ? `Bid <b>${V.bd.high}</b> (${nameOf(V, V.bd.who)})` : 'No bid yet');
      else { lines.push(`Bid <b>${V.bd.high}</b> · ${nameOf(V, V.bidder)}`); if (ph === 'play') lines.push(`Needs <b>${V.target}</b>`); lines.push(V.trump >= 0 ? `Trump <b>${SU[V.trump]}</b>${V.open ? '' : ' (secret)'}` : 'Trump ❓ hidden'); }
      if (ph === 'play' || ph === 'between' || ph === 'over') lines.push(`Us ${V.pts[mySide]} · Them ${V.pts[1 - mySide]}`);
      if (V.marSide >= 0) lines.push('👑 Marriage ' + (V.marSide === V.bidder % 2 ? '−4' : '+4'));
      q('#tw-b').innerHTML = ['<div></div>', cell(pos(2)), '<div></div>', cell(pos(1)), `<div class="tw-mid">${lines.join('<br>')}</div>`, cell(pos(3)), '<div></div>', cell(me), '<div></div>'].join('');
      const myPlay = ph === 'play' && V.turn === me && !V.pend, ok = myPlay ? new Set(legalIdx(V.hand, V.trick, V.asked === me, V.trump).map(i => cid(V.hand[i]))) : null, n = V.hand.length;
      q('#tw-h').innerHTML = V.hand.map((c, i) => cd(c, (ok && !ok.has(cid(c)) ? 'dim' : '') + (C.hint && C.hint.card === cid(c) ? ' hint' : ''), `data-i="${cid(c)}" style="--r:${((i - (n - 1) / 2) * 2.6).toFixed(1)}deg;--y:${(Math.pow(i - (n - 1) / 2, 2) * 0.35).toFixed(1)}px"`)).join('');
      q('#tw-s').textContent = C.note || ((evText(V) + ' ' + turnText(V)).trim());
      // the buttons for what you can do now
      let a = '';
      const lo = V.bd.high ? V.bd.high + 1 : VR.min;
      if (ph === 'bid' && V.turn === me) {
        if (lo <= VR.max) { if (C.bidV < lo || C.bidV > VR.max) C.bidV = lo; a = btn('tw-bm', '−', 'data-a="minus" aria-label="Lower the bid"') + `<span class="tw-bv" id="tw-bv">${C.bidV}</span>` + btn('tw-bp', '+', 'data-a="plus" aria-label="Raise the bid"') + btn('tw-bb', 'Bid ' + C.bidV, 'data-a="bid"', 'go' + (C.hint && C.hint.bid ? ' hint' : '')); }
        a += btn('tw-bs', 'Pass', 'data-a="pass"', C.hint && C.hint.pass ? 'hint' : '');
      } else if (ph === 'trump' && V.bidder === me) {
        a = [0, 1, 2, 3].map(s => btn('tw-su' + s, SU[s], `data-a="trump" data-s="${s}" aria-label="Trump: ${SUITN[s]}" ${V.hand.some(c => c.s === s) ? '' : 'disabled'}`, 'tw-su ' + (s === 1 || s === 3 ? 'rd ' : '') + (C.hint && C.hint.s === s ? 'hint' : ''))).join('');
      } else if (myPlay) {
        if (canAskV(V)) a += btn('tw-ak', V.bidder === me ? '🂠 Show trump' : '🂠 Ask for trump', 'data-a="ask"', 'go' + (C.hint && C.hint.ask ? ' hint' : ''));
        if (canMarryV(V)) a += btn('tw-mr', '👑 Declare marriage', 'data-a="marry"', 'go' + (C.hint && C.hint.marry ? ' hint' : ''));
      } else if (ph === 'between') a = btn('tw-nx', 'Next deal ▶', 'data-a="next"', 'go');
      else if (ph === 'over') a = C.mode === 'join' ? '<span class="tw-sm">Waiting for the host to start a new game…</span>' : btn('tw-ag', '🔄 Play again', 'data-a="again"', 'go');
      q('#tw-a').innerHTML = a;
      const g = V.game; q('#tw-t').innerHTML = `<span class="me">You + North: ${g[mySide]}</span><span>West + East: ${g[1 - mySide]}</span><span>First to ${GOAL}</span>`;
    };
    const onView = () => {
      const V = C.V; C.hint = null; C.note = '';
      if (C.screen !== 'table') table();
      if (C.seenEvn !== null && V.evn !== C.seenEvn && V.ev) { const c = V.ev[0]; if (c === 6 || c === 7) banner('🎴 TRUMP IS ' + SU[V.ev[2]] + ' ' + SUITN[V.ev[2]].toUpperCase() + '!', ''); else if (c === 9) banner('👑 ROYAL MARRIAGE!', 'mar'); }
      C.seenEvn = V.evn; draw();
    };

    // ---------- the table: solo (computers) or host (computers plus friends) ----------
    const pub = () => { if (!alive() || !C.S) return; C.V = TW.viewOf(C.S, 0); if (C.mode === 'host') broadcast(); onView(); drive(); };
    function cpu(p) {
      if (!alive() || !C.S) return; const S = C.S; if ((S.phase === 'trump' ? S.bidder : S.turn) !== p || S.pend || !C.bots.has(p) || S.over || S.phase === 'between') return;
      const v = TW.viewOf(S, p); let a = null; try { a = aiAct(v, C.lvl, Math.random); } catch (e) { console.error(e); }
      if (!a || !act(S, p, a)) {
        let ok = false;
        if (S.phase === 'bid') ok = act(S, p, { t: 'pass' }) || act(S, p, { t: 'bid', v: S.bd.high ? S.bd.high + 1 : VR.min });
        else if (S.phase === 'trump') ok = [0, 1, 2, 3].some(s => act(S, p, { t: 'trump', s }));
        else { const L = legalIdx(S.hands[p], S.trick, S.asked === p, S.trump); ok = act(S, p, { t: 'card', i: cid(S.hands[p][L[0]]) }); }
        if (!ok) return;
      }
      pub();
    }
    function drive() {
      clearTimeout(C.dt); if (!alive() || C.mode === 'join' || !C.S || C.S.over) return; const S = C.S;
      if (S.phase === 'play' && S.pend) { C.dt = setT(() => { if (alive() && C.S === S && S.pend) { act(S, 0, { t: 'settle' }); pub(); } }, 1300); return; }
      const p = S.phase === 'trump' ? S.bidder : (S.phase === 'bid' || S.phase === 'play') ? S.turn : -1;
      if (p >= 0 && C.bots.has(p)) C.dt = setT(() => cpu(p), S.phase === 'play' ? 800 : 950);
    }
    const startSolo = () => { C.mode = 'solo'; C.bots = new Set([1, 2, 3]); C.humans = new Set([0]); C.bm = 14; C.S = TW.newState(vn); startDeal(C.S); C.seenEvn = null; C.screen = ''; pub(); };
    // one action by this page's player
    function humanAct(a) {
      if (!alive() || !C.V) return false;
      if (C.mode === 'join') { const m = encA(a); if (!m) return false; m.k = 'a'; if (!psend(m, 0)) { C.note = 'Waiting for the connection…'; draw(); return false; } C.sentAt = Date.now(); C.sentEvn = C.V.evn; return true; }
      if (a.t === 'again') { newGameHost(); return true; }
      if (!C.S) return false; const ok = act(C.S, 0, a); if (ok) pub(); return ok;
    }
    const why = (V, id) => {
      const c = fid(id), led = V.trick[0] && V.trick[0].c.s;
      if (V.asked === V.me) return 'You asked for the trump, so you must play a trump card.';
      if (V.trick.length && c.s !== led && V.hand.some(x => x.s === led)) return `You must follow suit: play a ${SU[led]} card.`;
      return 'You cannot play that card now.';
    };
    const shake = el => { if (!el) return; el.classList.add('tw-sh'); setTimeout(() => el.classList.remove('tw-sh'), 300); };
    const note = t => { C.note = t; draw(); };

    // ---------- the screen ----------
    function table() {
      C.screen = 'table'; const online = C.mode !== 'solo';
      const lv = !online && window.KLevel ? KLevel.html(G, ['Easy: relaxed computers', 'Medium', 'Hard: sharp computers']) : '';
      app.innerHTML = `<div class="tw-box" id="tw-g"><h1>${G} ${ICON}</h1><div class="tw-ins">Four players in two partnerships: you and North against West and East. Bid how many points your side will win (${VR.min} to ${VR.max}), the bidder secretly picks the trump, then play 8 tricks. J = 3 points, 9 = 2, A = 1, 10 = 1. Follow suit if you can. First side to ${GOAL} game points wins.</div>
        <div style="margin:4px 0"><button class="tw-b" id="tw-r" type="button" style="min-height:34px;font-size:14px">📖 Full rules</button></div><div id="tw-rp" style="display:none;text-align:left;background:#fff;color:#222;border-radius:12px;padding:10px 14px;margin:6px 0;font-size:clamp(13px,3.6vw,15px);line-height:1.45">${rulesHTML(VR)}</div>${lv}
        <div class="tw-st" id="tw-s" role="status" aria-live="polite"></div><div class="tw-felt"><div class="tw-tb" id="tw-b"></div></div><div class="tw-hand" id="tw-h"></div><div class="tw-act" id="tw-a"></div><div class="tw-gp" id="tw-t"></div>
        <div class="tw-row" id="tw-c">${btn('tw-i', '💡 Hint')}${online ? btn('tw-n', C.mode === 'host' ? '🚪 End game' : '🚪 Leave game') : btn('tw-n', '🔄 New game') + btn('tw-f', '👫 Friends')}</div></div>`;
      if (window.KLevel && !online) KLevel.wire(app, G, () => twenty(vn));
      q('#tw-r').onclick = () => { const p = q('#tw-rp'), o = p.style.display === 'none'; p.style.display = o ? 'block' : 'none'; q('#tw-r').textContent = o ? '📖 Hide rules' : '📖 Full rules'; };
      q('#tw-h').onclick = e => {
        const el = e.target.closest('[data-i]'); if (!el || !C.V) return; const V = C.V, id = +el.dataset.i;
        if (V.phase !== 'play' || V.turn !== V.me || V.pend) return;
        if (!legalIdx(V.hand, V.trick, V.asked === V.me, V.trump).includes(V.hand.findIndex(c => cid(c) === id))) { shake(el); try { beep([160]); } catch (x) {} return note(why(V, id)); }
        if (humanAct({ t: 'card', i: id })) { try { beep([300]); } catch (x) {} }
      };
      q('#tw-a').onclick = e => {
        const el = e.target.closest('[data-a]'); if (!el || el.disabled || !C.V) return; const V = C.V, k = el.dataset.a, lo = V.bd.high ? V.bd.high + 1 : VR.min;
        if (k === 'minus') { C.bidV = Math.max(lo, C.bidV - 1); return draw(); } if (k === 'plus') { C.bidV = Math.min(VR.max, C.bidV + 1); return draw(); }
        if (k === 'bid') return void humanAct({ t: 'bid', v: C.bidV }); if (k === 'pass') return void humanAct({ t: 'pass' });
        if (k === 'trump') return void humanAct({ t: 'trump', s: +el.dataset.s }); if (k === 'ask') return void humanAct({ t: 'ask' }); if (k === 'marry') return void humanAct({ t: 'marry' });
        if (k === 'next') return void humanAct({ t: 'next' }); if (k === 'again') return void humanAct({ t: 'again' });
      };
      q('#tw-i').onclick = () => {
        const V = C.V; if (!V) return; const mine = V.phase === 'bid' ? V.turn === V.me : V.phase === 'trump' ? V.bidder === V.me : V.phase === 'play' && V.turn === V.me && !V.pend;
        if (!mine) { C.hint = null; return note('Wait for your turn, then press Hint.'); }
        const a = aiAct(V, 2, () => 0.5); if (!a) return;
        if (a.t === 'card') { C.hint = { card: a.i }; C.note = '💡 Try the green card.'; }
        else if (a.t === 'bid') { C.hint = { bid: 1 }; C.bidV = a.v; C.note = `💡 Your hand looks good for a bid of ${a.v}.`; }
        else if (a.t === 'pass') { C.hint = { pass: 1 }; C.note = '💡 This hand is not strong enough to bid. Pass.'; }
        else if (a.t === 'trump') { C.hint = { s: a.s }; C.note = `💡 ${SUITN[a.s]} is your best trump suit.`; }
        else if (a.t === 'ask') { C.hint = { ask: 1 }; C.note = '💡 Ask for the trump: the other side is winning this trick.'; }
        else if (a.t === 'marry') { C.hint = { marry: 1 }; C.note = '💡 Declare the Royal Marriage!'; }
        draw();
      };
      q('#tw-n').onclick = () => { if (C.mode === 'solo') twenty(vn); else leave(); };
      if (q('#tw-f')) q('#tw-f').onclick = partyHome;
      if (window.KAuto) KAuto.make({ host: '#tw-g', before: '#tw-c', alive: () => alive() && C.screen === 'table', step: () => {
        const V = C.V; if (!V) return false; if (V.phase === 'over') return 'stop';
        const mine = V.phase === 'between' || (V.phase === 'bid' ? V.turn === V.me : V.phase === 'trump' ? V.bidder === V.me : V.phase === 'play' && V.turn === V.me && !V.pend);
        if (!mine) return false; if (C.mode === 'join' && C.sentEvn === V.evn && Date.now() - C.sentAt < 1500) return false;
        const a = aiAct(V, Math.max(1, C.lvl), Math.random); return a ? humanAct(a) : false; } });
    }

    // ---------- playing with other people: a "party" room on the relay (2 to 4 seats; the host's page is the referee) ----------
    const psend = (d, to) => { try { const n = C.net; if (n && n.ws && n.ws.readyState === 1) { const o = { t: 'm', d }; if (to !== undefined) o.to = to; n.ws.send(JSON.stringify(o)); return true; } } catch (e) {} return false; };
    function pclose(bye) { const n = C.net; if (!n) return; C.net = null; n.ended = true; clearTimeout(n.rt); clearInterval(n.watch); (n.down || []).forEach(clearTimeout); try { if (bye && n.ws.readyState === 1) { if (n.started && !n.host) n.ws.send('{"t":"m","to":0,"d":{"k":"lv"}}'); n.ws.send('{"t":"bye"}'); } n.ws.close(); } catch (e) {} }
    function leave() { pclose(true); C.mode = 'solo'; twenty(vn); }
    const pcode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = vn === 28 ? 'N' : 'P'; for (let i = 0; i < 3; i++) c += A[Math.floor(Math.random() * A.length)]; return c; };
    const perr = t => { const e = q('#tw-perr'); if (e) e.textContent = t; };
    function partyHome() {
      pclose(true); clearTimeout(C.dt); C.mode = 'solo'; C.S = null; C.V = null;
      shell(`<div class="tw-ins2" style="font-weight:800;margin:6px 0">Play with 2 to 4 people online</div><div class="tw-sm">Each person uses their own phone or computer. No sign-up and no chat. You share a short code. Seats that nobody takes are played by the computer. Two people play as partners.</div>
        <div class="tw-row">${btn('tw-pm', '➕ Make a game', '', 'go')}</div><div class="tw-row" id="tw-pn" hidden>${[2, 3, 4].map(n => btn('tw-pn' + n, n + ' people', `data-n="${n}"`)).join('')}</div>
        <div class="tw-row"><input class="tw-inp" id="tw-pc" maxlength="4" autocomplete="off" autocapitalize="characters" aria-label="Game code" placeholder="CODE">${btn('tw-pj', '🔑 Join', '', 'go')}</div>
        <div class="tw-sm" id="tw-perr" role="status" style="color:#c92a2a;min-height:1.4em"></div><div class="tw-row">${btn('tw-px', '⬅ Play with computers')}</div>`);
      q('#tw-pm').onclick = () => { q('#tw-pn').hidden = false; };
      q('#tw-pn').querySelectorAll('button').forEach(b => b.onclick = () => connect(pcode(), true, +b.dataset.n, 0));
      q('#tw-pj').onclick = () => { const c = q('#tw-pc').value.trim().toUpperCase(); if (!/^[A-HJ-NP-Z2-9]{4}$/.test(c)) return perr('The code has 4 letters or numbers.'); if (c[0] !== (vn === 28 ? 'N' : 'P')) return perr('That code is for ' + (vn === 28 ? 'Twenty-Nine' : 'Twenty-Eight') + '. Open that game to join it.'); connect(c, false, 0, 0); };
      q('#tw-px').onclick = () => twenty(vn);
    }
    function connect(code, host, n, tries) {
      pclose(true); let ws; C.mode = host ? 'host' : 'join'; C.S = null; C.V = null; C.seenEvn = null;
      try { ws = new WebSocket(TW.relay + code + '?role=' + (host ? 'host&n=' + n : 'join')); } catch (e) { return fail('Could not connect. Check your internet.'); }
      const c = C.net = { ws, code, seat: host ? 0 : -1, n, up: [], host, ended: false, started: false, ok: false, down: [] };
      const conn = setTimeout(() => { if (!c.ok && !c.ended) fail('Could not connect. Check your internet and try again.'); }, 9000);
      c.watch = setInterval(() => { if (!alive()) pclose(true); }, 1000);
      ws.onmessage = ev => { if (C.net !== c) return; let o; try { o = JSON.parse(ev.data); } catch (e) { return; } onParty(c, o, conn, tries); };
      ws.onclose = () => { clearTimeout(conn); if (C.net === c && !c.ended) reconnect(c, 0); };
      ws.onerror = () => {};
    }
    const fail = t => { pclose(false); partyHome(); perr(t); };
    function reconnect(c, k) {
      if (C.net !== c || c.ended) return;
      if (!c.ok) return fail('Could not connect. Check your internet and try again.');
      if (k >= 22) { pclose(false); C.note = 'The connection was lost.'; if (C.screen === 'table') draw(); else { const e = q('#tw-pl'); if (e) e.textContent = 'The connection was lost.'; } return; }
      C.note = 'Reconnecting…'; if (C.screen === 'table') draw();
      c.rt = setTimeout(() => {
        if (C.net !== c || c.ended) return; let ws;
        try { ws = new WebSocket(TW.relay + c.code + '?role=' + (c.host ? 'host' : 'join') + '&resume=1&seat=' + c.seat); } catch (e) { return reconnect(c, k + 1); }
        c.ws = ws; ws.onmessage = ev => { if (C.net !== c) return; let o; try { o = JSON.parse(ev.data); } catch (e) { return; } onParty(c, o, 0, 0); };
        ws.onclose = () => { if (C.net === c && !c.ended) reconnect(c, k + 1); }; ws.onerror = () => {};
      }, 2000);
    }
    function onParty(c, o, conn, tries) {
      if (o.t === 'err') {
        clearTimeout(conn); const r = o.reason; c.ended = true;
        if (r === 'code-in-use' && c.host && tries < 6) { pclose(false); return connect(pcode(), true, c.n, tries + 1); }
        pclose(false); if (c.ok) { C.note = 'The game is not available any more.'; return draw(); }
        partyHome(); return perr(r === 'room-full' ? 'That game is full or has already started.' : r === 'no-such-room' ? 'That code does not work. Check it, or ask for a new one.' : 'Could not start. Try again.');
      }
      if (o.t === 'hello') {
        clearTimeout(conn); const first = !c.ok; c.ok = true; c.seat = o.seat; c.n = o.n; c.up = o.up || [];
        if (first) return lobby(c);
        C.note = ''; if (C.screen === 'table') draw();
        if (c.host) { if (c.started) setT(broadcast, 300); } else if (c.started) psend({ k: 'sync' }, 0);
        return;
      }
      if (o.t === 'up') { const was = c.up; c.up = o.up || []; if (!c.started) return lobby(c); return presence(c, was); }
      if (o.t === 'left') { c.ended = true; clearTimeout(C.dt); pclose(false); if (C.screen === 'table') { C.note = 'The host left, so this game cannot go on. Tap Leave game to play the computer instead.'; draw(); q('#tw-a').innerHTML = ''; } else partyHome(), perr('The host left.'); return; }
      if (o.t === 'm' && o.d && typeof o.d === 'object') {
        if (C.net !== c) return;
        if (c.host) { // a friend wants to do something: only that seat's own turn is accepted
          if (!c.started || !ia(o.f, 1, 3)) return; const pos = POS[o.f];
          if (o.d.k === 'sync') return sendView(o.f);
          if (o.d.k === 'lv') { clearTimeout(c.down[o.f]); if (C.humans.has(pos) && !C.bots.has(pos)) { C.bots.add(pos); C.note = nameOf(C.V, pos) + ' left. The computer plays for them.'; pub(); } return; }
          const a = decA(o.d); if (!a || !C.humans.has(pos) || C.bots.has(pos) || !C.S) return;
          if (act(C.S, pos, a)) pub(); else sendView(o.f); return;
        }
        const v = unpack(o.d, c.seat); if (!v || v.vn !== vn) return;
        c.started = true; C.V = v; C.bm = o.d.bm; onView();
      }
    }
    function lobby(c) {
      if (c.started) return;
      const seatName = i => i === 0 ? 'You (host)' : i === 1 ? 'Partner (sits across)' : 'Opponent';
      const seats = []; for (let i = 0; i < c.n; i++) seats.push(`<div class="tw-seat"><span>${AV[(POS[i])]} ${i === c.seat ? (i === 0 ? 'You (host)' : 'You') : (c.host ? seatName(i) : i === 0 ? 'Host' : 'Friend ' + i)}</span><b>${c.up[i] ? '✅ Here' : '⏳ Waiting'}</b></div>`);
      const cnt = c.up.filter(Boolean).length;
      shell(`${c.host ? `<div class="tw-ins2" style="font-weight:800">Share this code with your friends</div><div class="tw-code">${c.code}</div>
        <div class="tw-row">${btn('tw-cp', '📋 Copy code')}${btn('tw-cl', '🔗 Copy link')}</div><div class="tw-sm">Ask a grown-up before you share links. The code stops working after about 3 hours.</div>` : `<div class="tw-ins2" style="font-weight:800">You joined game ${c.code}</div><div class="tw-sm">Wait for the host to start.${c.seat === 1 ? ' You play as the host\'s partner.' : ' You play against the host.'}</div>`}
        <div id="tw-seats">${seats.join('')}</div><div class="tw-sm" id="tw-pl" role="status"></div>
        <div class="tw-row">${c.host ? btn('tw-ps', `▶ Start with ${cnt} people`, cnt < 2 ? 'disabled' : '', 'go') : ''}${btn('tw-px', '🚪 Leave')}</div>`);
      q('#tw-px').onclick = () => { pclose(true); twenty(vn); };
      if (c.host) {
        const m = t => { const e = q('#tw-pl'); if (e) e.textContent = t; };
        q('#tw-cp').onclick = () => { try { navigator.clipboard.writeText(c.code); m('Code copied!'); } catch (e) { m('Code: ' + c.code); } };
        q('#tw-cl').onclick = () => { const u = location.origin + location.pathname.replace(/[^/]*$/, '') + 'kids.html#party=' + c.code; try { navigator.clipboard.writeText(u); m('Link copied!'); } catch (e) { m(u); } };
        q('#tw-ps').onclick = () => {
          const hs = new Set([0]); for (let i = 1; i < c.n; i++) if (c.up[i]) hs.add(POS[i]); if (hs.size < 2) return;
          try { c.ws.send('{"t":"lock"}'); } catch (e) {}
          c.started = true; C.humans = hs; C.bots = new Set([0, 1, 2, 3].filter(p => !hs.has(p))); C.bm = bmOf(); C.mode = 'host'; C.S = TW.newState(vn); startDeal(C.S); C.seenEvn = null; C.screen = ''; pub();
        };
      }
    }
    function sendView(seat) { if (C.S && C.mode === 'host') psend(pack(TW.viewOf(C.S, POS[seat]), bmOf()), seat); }
    function broadcast() { const n = C.net; if (!n || !C.S) return; C.bm = bmOf(); for (let i = 1; i < n.n; i++) if (C.humans.has(POS[i]) && n.up[i]) sendView(i); }
    function newGameHost() { if (C.mode !== 'host' || !C.S) return twenty(vn); C.S = TW.newState(vn); startDeal(C.S); C.seenEvn = null; pub(); }
    function presence(c, was) { // a friend's connection went down, or came back, during the game
      if (!c.host || !C.S) return;
      for (let i = 1; i < c.n; i++) {
        const pos = POS[i]; if (!C.humans.has(pos)) continue; const up = !!c.up[i], wasUp = !!was[i];
        if (up && !wasUp) { clearTimeout(c.down[i]); C.bots.delete(pos); C.note = ''; pub(); }
        if (!up && wasUp) { C.note = nameOf(C.V, pos) + ' lost the connection…'; draw(); clearTimeout(c.down[i]); c.down[i] = setT(() => { if (C.net !== c || c.up[i]) return; C.bots.add(pos); C.note = nameOf(C.V, pos) + ' is away. The computer plays for them.'; pub(); }, 20000); }
      }
    }
    TW.party[vn] = { home: partyHome, join: code => { partyHome(); const i = q('#tw-pc'); if (i) { i.value = code; q('#tw-pj').click(); } } };
    if (start === 'party') partyHome(); else startSolo();
  }

  reg(4, ['🎴', 'Twenty-Eight', 'Partners bid, hide the trump and win tricks (J, 9, A, 10 count)', '#1c7ed6', () => twenty(28)]);
  reg(4, ['👑', 'Twenty-Nine', 'Like Twenty-Eight, with the Royal Marriage bonus', '#e8590c', () => twenty(29)]);
})();
