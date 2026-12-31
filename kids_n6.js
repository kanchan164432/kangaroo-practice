/* kids_n6.js: one original card game for Kangaroo Corner: Hearts (you and three computer players). Prefix n6- . No network, no money. */
(function () {
  const reg = (b, e) => { (window.KG = window.KG || {})[b] = ((window.KG || {})[b] || []).concat([e]); };
  const q = s => app.querySelector(s);
  const later = (f, ms) => timers.push(setTimeout(f, N6.fast ? 4 : ms));
  const hasRoot = id => !!document.getElementById(id);
  function css() {
    if (document.getElementById('n6-style')) return;
    const s = document.createElement('style'); s.id = 'n6-style';
    s.textContent = '.n6-box{max-width:520px;margin:0 auto;text-align:center}.n6-box h1{margin:4px 0}.n6-ins{font-size:clamp(13px,3.6vw,16px);margin:4px 0 8px}'
      + '.n6-st{font-size:clamp(14px,4vw,18px);font-weight:800;min-height:24px;margin:4px 0}.n6-sm{font-size:12px;margin:2px 0;min-height:16px;color:#fff}'
      + '.n6-row{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:8px 0}'
      + '.n6-b{font:inherit;font-size:clamp(15px,4.2vw,19px);min-width:48px;min-height:46px;border:0;border-radius:12px;background:#fff;box-shadow:0 4px 0 #0003;cursor:pointer;touch-action:manipulation;padding:0 12px;color:#222}'
      + '.n6-b:active{transform:translateY(3px);box-shadow:0 1px 0 #0003}.n6-b[disabled]{opacity:.45;cursor:default}'
      + '.n6-c{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;background:#fff;border:2px solid #868e96;border-radius:6px;color:#212529;font:inherit;font-weight:800;line-height:1.05;cursor:pointer;user-select:none;box-sizing:border-box;padding:1px;touch-action:manipulation;width:var(--w,46px);height:var(--h,64px);font-size:var(--f,18px)}'
      + '.n6-c i{font-style:normal}.n6-c.rd{color:#e03131}.n6-c.sel{outline:3px solid #fab005;transform:translateY(-6px);z-index:2}.n6-c.hint{box-shadow:0 0 0 3px #40c057}.n6-c.dim{opacity:.4}.n6-c.nw{border-color:#1c7ed6}'
      + '.n6-felt{background:#2f9e44;border-radius:14px;padding:6px 4px;margin:6px 0;color:#fff}'
      + '.n6-tb{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;align-items:center;justify-items:center}.n6-tb .n6-c,.n6-em{--w:clamp(42px,12vw,56px);--h:clamp(60px,17vw,80px);--f:clamp(15px,4.4vw,20px);cursor:default}'
      + '.n6-em{border:2px dashed #ffffff88;border-radius:6px;background:#0002;box-sizing:border-box;width:var(--w);height:var(--h);display:inline-block}'
      + '.n6-hand{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;padding:8px 0 2px}.n6-hand .n6-c{--w:clamp(40px,11.5vw,54px);--h:clamp(58px,16vw,76px);--f:clamp(15px,4.4vw,20px)}'
      + '.n6-pl{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;font-size:13px;margin:4px 0}.n6-pl span{background:#fff;border-radius:8px;padding:3px 8px;color:#222;font-weight:700}.n6-pl span.me{outline:3px solid #fab005}'
      + '.n6-felt{position:relative;overflow:hidden}.n6-hb{position:absolute;top:42%;left:-60%;white-space:nowrap;font-weight:900;font-size:clamp(18px,6vw,30px);color:#fff;background:#c92a2a;border:3px solid #fff;border-radius:12px;padding:6px 16px;z-index:5;pointer-events:none;box-shadow:0 4px 14px #0006;animation:n6-hb 2.5s ease-in-out forwards}@keyframes n6-hb{0%{left:-60%;transform:translateX(-50%)}25%,70%{left:50%;transform:translateX(-50%)}100%{left:160%;transform:translateX(-50%)}}.n6-mid{font-size:12px;font-weight:700}.n6-sh{animation:n6-sh .25s}@keyframes n6-sh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}'
      + '.n6-box{max-width:600px}.n6-felt{background:radial-gradient(ellipse at 50% 45%,#43b85f 0,#238a3c 62%,#17622a 100%);border:7px solid #8a5a2b;border-radius:34px;box-shadow:inset 0 0 0 3px #00000026,inset 0 0 40px #0006,0 8px 0 #5b3a18,0 12px 20px #0005;padding:12px 6px 10px}.n6-tb{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr) minmax(0,1fr);gap:2px 4px}.n6-tb .n6-c,.n6-em{--w:clamp(46px,13vw,66px);--h:clamp(66px,18.5vw,94px);--f:clamp(13px,3.6vw,18px)}.n6-s{display:flex;flex-direction:column;align-items:center;gap:4px}.n6-nm{display:inline-flex;align-items:center;gap:5px;background:#0000005c;border:2px solid #ffffff55;color:#fff;border-radius:999px;padding:2px 9px 2px 3px;font-size:clamp(11px,3vw,13px);font-weight:800;white-space:nowrap}.n6-nm.on{background:#f08c00;border-color:#fff;box-shadow:0 0 0 3px #ffe066,0 0 14px #ffd43b;animation:n6-pu 1s infinite alternate}@keyframes n6-pu{to{box-shadow:0 0 0 5px #ffe06688,0 0 20px #ffd43b}}.n6-av{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:#fff;font-size:16px}.n6-nm em{font-style:normal;background:#fff;color:#222;border-radius:8px;padding:0 6px;margin-left:2px}.n6-mn{display:inline-block;width:12px;height:17px;border-radius:2px;border:1px solid #fff;background:repeating-linear-gradient(45deg,#1c4fa8 0 3px,#2f6fd8 3px 6px);margin-left:2px;vertical-align:middle}.n6-tb .n6-c{box-shadow:0 5px 10px #0006}.n6-tb>div:nth-child(2) .n6-c{transform:rotate(-3deg)}.n6-tb>div:nth-child(4) .n6-c{transform:rotate(4deg)}.n6-tb>div:nth-child(6) .n6-c{transform:rotate(-4deg)}.n6-tb>div:nth-child(8) .n6-c{transform:rotate(2deg)}.n6-em{border:2px dashed #ffffff66;background:#0000001f}.n6-mid{background:#0000004d;border:2px solid #ffffff40;border-radius:16px;padding:6px 8px;color:#fff;line-height:1.35}.n6-c{position:relative;display:inline-block;background:linear-gradient(#fff,#f4f4f2);border:1px solid #9aa0a6;border-radius:8px;box-shadow:0 3px 6px #0004;padding:0;overflow:hidden;font-family:Georgia,serif}.n6-c .k{position:absolute;display:flex;flex-direction:column;align-items:center;line-height:.95;font-weight:700;font-size:var(--f)}.n6-c .k.a{top:4px;left:5px}.n6-c .k.z{bottom:4px;right:5px;transform:rotate(180deg)}.n6-c .k i{font-size:.9em;font-style:normal}.n6-c .p{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:calc(var(--f)*2.6);font-style:normal}.n6-c .r{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:calc(var(--f)*3.4);font-weight:900;opacity:.12;font-style:normal}.n6-hand{flex-wrap:nowrap;justify-content:center;padding:24px 6px 6px;gap:0;overflow:visible}.n6-hand .n6-c{--w:clamp(40px,11.6vw,70px);--h:clamp(58px,16.8vw,100px);--f:clamp(14px,4vw,20px);margin-left:calc(var(--w)*-.5);transform-origin:50% 130%;transform:translateY(var(--y,0)) rotate(var(--r,0deg));transition:transform .15s}.n6-hand .n6-c:first-child{margin-left:0}.n6-hand .n6-c:hover{transform:translateY(calc(var(--y,0px) - 10px)) rotate(var(--r,0deg))}.n6-hand .n6-c.sel{transform:translateY(-20px) rotate(var(--r,0deg));outline:3px solid #fab005}.n6-pl span{border-radius:999px}.n6-hand{margin-bottom:34px}.n6-nm{gap:3px;padding:2px 6px 2px 2px}.n6-av{width:22px;height:22px;font-size:14px}.n6-nm em{padding:0 4px}';
    document.head.appendChild(s);
  }

  //#LOGIC-START
  // Suits: 0 clubs, 1 diamonds, 2 spades, 3 hearts. Ranks 2..14 (14 = Ace). A card is {r, s}.
  const SU = ['♣', '♦', '♠', '♥'], RKN = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }, rk = r => RKN[r] || String(r);
  const isH = c => c.s === 3, isQS = c => c.s === 2 && c.r === 12;
  const pts = c => isH(c) ? 1 : isQS(c) ? 13 : 0;
  const nm = c => rk(c.r) + SU[c.s];
  const srt = (a, b) => a.s - b.s || a.r - b.r;
  const mk = () => { const d = []; for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) d.push({ r, s }); return d; };
  function shuf(a, rand) { a = a.slice(); const R = rand || Math.random; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function deal(rand) { const d = shuf(mk(), rand), h = [[], [], [], []]; d.forEach((c, i) => h[i % 4].push(c)); h.forEach(x => x.sort(srt)); return h; }
  const DIRS = ['left', 'right', 'across', 'none'];
  const passDir = hn => DIRS[(hn - 1) % 4];
  const passTarget = (p, dir) => dir === 'left' ? (p + 1) % 4 : dir === 'right' ? (p + 3) % 4 : dir === 'across' ? (p + 2) % 4 : p;
  // indices of the cards a hand may play. trick = [{p, c}], broken = hearts have been played, first = this is the first trick of the hand
  function legal(hand, trick, broken, first) {
    const all = hand.map((_, i) => i);
    if (!trick.length) {
      if (first) { const i = hand.findIndex(c => c.s === 0 && c.r === 2); return i >= 0 ? [i] : all; }
      if (!broken) { const nh = all.filter(i => !isH(hand[i])); if (nh.length) return nh; }
      return all;
    }
    const ls = trick[0].c.s, f = all.filter(i => hand[i].s === ls);
    if (f.length) return f;
    if (first) { const np = all.filter(i => !pts(hand[i])); if (np.length) return np; }
    return all;
  }
  function winner(trick) { let b = trick[0]; trick.forEach(t => { if (t.c.s === b.c.s && t.c.r > b.c.r) b = t; }); return b.p; }
  const sumPts = cards => cards.reduce((a, c) => a + pts(c), 0);
  // points added to each player at the end of a hand (taken = array of 4 arrays of cards); shooting the moon: the shooter gets 0 and the others 26
  function scoreHand(taken) {
    const raw = taken.map(sumPts), m = raw.indexOf(26);
    if (m >= 0) return { add: raw.map((_, i) => i === m ? 0 : 26), moon: m, raw };
    return { add: raw, moon: -1, raw };
  }
  // the computer picks three cards to pass
  function aiPass(hand) {
    const cnt = [0, 0, 0, 0]; hand.forEach(c => cnt[c.s]++);
    const hasQ = hand.some(isQS), lowSp = hand.filter(c => c.s === 2 && c.r < 12).length;
    return hand.map((c, i) => {
      let v = c.r;
      if (isQS(c)) v = 100; else if (c.s === 2 && c.r > 12) v = lowSp < 3 ? 80 : 6;
      else if (isH(c)) v = c.r >= 10 ? 30 + c.r : c.r / 2;
      else if (c.s === 2 && hasQ && c.r < 12) v -= 6;
      if (!isH(c) && !isQS(c) && cnt[c.s] <= 2) v += 12;
      return { i, v };
    }).sort((a, b) => b.v - a.v).slice(0, 3).map(x => x.i);
  }
  // the computer picks the index of a card to play. ctx = { broken, first, qsOut }
  function aiPlay(hand, trick, ctx) {
    const L = legal(hand, trick, ctx.broken, ctx.first); if (L.length === 1) return L[0];
    const C = i => hand[i], byR = (a, b) => C(a).r - C(b).r, hasQS = hand.some(isQS);
    if (!trick.length) {
      const sc = i => { const c = C(i); let v = c.r; if (isH(c)) v += 8; if (c.s === 2 && !ctx.qsOut) { if (isQS(c)) v += 30; else if (c.r >= 13) v += 20; } return v; };
      return L.slice().sort((a, b) => sc(a) - sc(b))[0];
    }
    const ls = trick[0].c.s, fol = L.filter(i => C(i).s === ls);
    if (fol.length) {
      const hi = Math.max(...trick.filter(t => t.c.s === ls).map(t => t.c.r)), last = trick.length === 3;
      const under = fol.filter(i => C(i).r < hi).sort(byR);
      if (under.length) { const qs = under.find(i => isQS(C(i))); if (qs !== undefined) return qs; return under[under.length - 1]; }
      const nq = fol.filter(i => !isQS(C(i))).sort(byR); if (!nq.length) return fol[0];
      return last ? nq[nq.length - 1] : nq[0];
    }
    const dang = i => { const c = C(i); if (isQS(c)) return 100; if (isH(c)) return 50 + c.r; if (c.s === 2 && c.r >= 13 && !ctx.qsOut) return 40 + c.r; return c.r; };
    return L.slice().sort((a, b) => dang(b) - dang(a))[0];
  }
  window.N6 = { fast: false, SU, mk, deal, legal, winner, pts, sumPts, scoreHand, aiPass, aiPlay, passDir, passTarget, isH, isQS, nm, shuf };
  //#LOGIC-END
  const N6 = window.N6;
  const btn = (id, t, extra) => `<button class="n6-b" id="${id}" type="button" ${extra || ''}>${t}</button>`;
  const cd = (c, cls, attr) => { const r = rk(c.r), su = SU[c.s], roy = c.r >= 11 && c.r <= 13; return `<button type="button" class="n6-c ${(c.s === 1 || c.s === 3) ? 'rd' : ''} ${cls || ''}" ${attr || ''} aria-label="${r} of ${['clubs', 'diamonds', 'spades', 'hearts'][c.s]}">${roy ? '<i class="r">' + r + '</i>' : ''}<span class="k a"><b>${r}</b><i>${su}</i></span><i class="p">${su}</i><span class="k z"><b>${r}</b><i>${su}</i></span></button>`; };
  const NAMES = ['You', 'West 🤖', 'North 🤖', 'East 🤖'], LIMIT = 50;

  function hearts() {
    clearTimers(); css();
    let hn = 0, hands = [[], [], [], []], taken = [[], [], [], []], trick = [], totals = [0, 0, 0, 0], turn = 0, broken = false, qsOut = false, trickNo = 0,
      phase = 'play', sel = new Set(), nw = [], hint = null, msg = '', lock = true, last = null;
    app.innerHTML = `<div class="n6-box" id="n6-h"><h1>Hearts ♥️</h1><div class="n6-ins">Four players, 13 cards each. Take as few points as you can: every heart is 1 point and the Queen of Spades ♠ is 13. Follow the suit that was led if you can. Whoever wins a trick collects its points. The lowest score wins when someone reaches ${LIMIT}.</div><div style="margin:4px 0"><button class="n6-b" id="n6-h-r" style="min-height:34px;font-size:14px">📖 Full rules</button></div><div id="n6-h-rp" style="display:none;text-align:left;background:#fff;color:#222;border-radius:12px;padding:10px 14px;margin:6px 0;font-size:clamp(13px,3.6vw,15px);line-height:1.45"><b>Goal:</b> finish with the fewest points. The game ends when someone reaches ${LIMIT}; the lowest score then wins.<br><b>Cards:</b> 4 players, 13 cards each. Ace is the highest card, 2 is the lowest.<br><b>Points:</b> every ♥ is 1 point and the Queen of Spades ♠ is 13. All other cards are 0. One hand has 26 points in total.<br><b>Passing:</b> at the start of each hand, pick 3 cards to pass. Hand 1 passes left, hand 2 right, hand 3 across, hand 4 none, then it repeats.<br><b>Starting:</b> whoever holds the 2♣ plays it first.<br><b>Playing a trick:</b> everyone plays one card. You must follow the suit that was led if you can. If you cannot, you may play any card (but not a ♥ or the Queen of Spades on the very first trick, if you have another card).<br><b>Winning a trick:</b> the highest card of the led suit wins and that player collects any points in it, then leads the next trick.<br><b>Hearts broken:</b> you cannot lead a ♥ until a heart has been played, unless you only have hearts.<br><b>Shooting the moon 🌙:</b> if one player takes <i>all</i> the hearts and the Queen of Spades, that player scores 0 and every other player gets 26. It is risky but very exciting!<br><b>Tip:</b> use 💡 Hint if you are not sure what to play.</div>
      <div class="n6-st" id="n6-h-s"></div><div class="n6-felt"><div class="n6-tb" id="n6-h-b"></div></div><div class="n6-hand" id="n6-h-h"></div><div class="n6-pl" id="n6-h-t"></div>
      <div class="n6-row">${btn('n6-h-p', 'Pass 3 cards ▶', 'style="display:none" disabled')}${btn('n6-h-x', 'Next hand ▶', 'style="display:none"')}${btn('n6-h-i', '💡 Hint')}${btn('n6-h-n', '🔄 New game')}</div></div>`;
    const heartBreak = () => {
      const f = app.querySelector('.n6-felt'); if (!f) return; const d = document.createElement('div'); d.className = 'n6-hb'; d.textContent = '💔 HEARTS BROKEN! 💔'; f.appendChild(d);
      setTimeout(() => d.remove(), 2600); try { beep([220, 165]); } catch (e) {}
    };
    const hp = () => taken.map(sumPts), first = () => trickNo === 0;
    const legalNow = () => legal(hands[0], trick, broken, first());
    const draw = () => {
      if (!hasRoot('n6-h')) return; const hpn = hp();
      const AV = ['🦘', '🦊', '🐼', '🐯'];
      const cell = p => { const c = trick.find(t => t.p === p); return `<div class="n6-s"><div class="n6-nm${phase === 'play' && turn === p ? ' on' : ''}"><span class="n6-av">${AV[p]}</span>${NAMES[p].replace(' 🤖', '')}<em>${totals[p]}</em>${p ? '<span class="n6-mn"></span>' + hands[p].length : ''}</div>${c ? cd(c.c, '', '') : '<div class="n6-em"></div>'}</div>`; };
      const dirTxt = hn ? { left: 'Passing left', right: 'Passing right', across: 'Passing across', none: 'No passing' }[passDir(hn)] : '';
      const mid = `<div class="n6-mid">Hand ${hn}<br>${dirTxt}<br>${broken ? '💔 Hearts broken' : '♥ Hearts not broken'}</div>`;
      q('#n6-h-b').innerHTML = ['<div></div>', cell(2), '<div></div>', cell(1), mid, cell(3), '<div></div>', cell(0), '<div></div>'].join('');
      const mine = phase === 'play' && turn === 0 && !lock, ok = new Set(mine ? legalNow() : hands[0].map((_, i) => i));
      q('#n6-h-h').innerHTML = hands[0].map((c, i) => cd(c, (phase === 'pass' ? '' : ok.has(i) ? '' : 'dim') + (sel.has(i) ? ' sel' : '') + (hint === i ? ' hint' : '') + (nw.some(x => x.r === c.r && x.s === c.s) ? ' nw' : ''), `data-i="${i}" style="--r:${((i - (hands[0].length - 1) / 2) * 2.6).toFixed(1)}deg;--y:${(Math.pow(i - (hands[0].length - 1) / 2, 2) * 0.35).toFixed(1)}px"`)).join('');
      q('#n6-h-s').textContent = msg;
      q('#n6-h-t').innerHTML = NAMES.map((n, i) => `<span class="${i === 0 ? 'me' : ''}">${n.replace(' 🤖', '')}: ${totals[i]}${phase === 'play' || phase === 'pass' ? ' (+' + hpn[i] + ')' : ''}</span>`).join('');
      const pb = q('#n6-h-p'); pb.style.display = phase === 'pass' ? '' : 'none'; pb.disabled = sel.size !== 3;
      q('#n6-h-x').style.display = phase === 'between' ? '' : 'none';
    };
    const startHand = () => {
      hn++; hands = N6.deal(); taken = [[], [], [], []]; trick = []; broken = false; qsOut = false; trickNo = 0; sel = new Set(); nw = []; hint = null; last = null;
      if (passDir(hn) === 'none') return beginPlay();
      phase = 'pass'; lock = true; msg = 'Choose 3 cards to pass ' + passDir(hn) + ', then tap Pass.'; draw();
    };
    const doPass = () => {
      const dir = passDir(hn), out = hands.map((h, p) => p === 0 ? [...sel].sort((a, b) => a - b) : aiPass(h)), moved = out.map((ix, p) => ix.map(i => hands[p][i]));
      hands = hands.map((h, p) => h.filter((_, i) => !out[p].includes(i)));
      moved.forEach((cs, p) => { const t = passTarget(p, dir); hands[t] = hands[t].concat(cs); });
      hands.forEach(h => h.sort(srt)); nw = moved[(0 + 4 - ((dir === 'left' ? 1 : dir === 'right' ? 3 : 2))) % 4]; sel = new Set(); hint = null;
      beep([330, 440]); beginPlay();
    };
    const beginPlay = () => {
      phase = 'play'; turn = hands.findIndex(h => h.some(c => c.s === 0 && c.r === 2)); hint = null;
      msg = turn === 0 ? 'You hold the 2♣, so you lead. Tap it.' : NAMES[turn] + ' leads the 2♣.'; draw();
      if (turn !== 0) cpuSoon(); else { lock = false; draw(); }
    };
    const cpuSoon = () => { lock = true; draw(); later(cpuPlay, 750); };
    const play = (p, i) => {
      const c = hands[p].splice(i, 1)[0]; trick.push({ p, c }); if (isH(c)) { if (!broken) heartBreak(); broken = true; } if (isQS(c)) qsOut = true;
      hint = null; beep([300 + p * 40]); turn = (p + 1) % 4;
    };
    const settle = () => {
      if (trick.length < 4) { if (turn === 0) { lock = false; msg = trick.length ? 'Your turn. Follow ' + SU[trick[0].c.s] + ' if you can.' : 'Your turn.'; draw(); } else cpuSoon(); return; }
      lock = true; const w = winner(trick), tp = sumPts(trick.map(t => t.c));
      msg = NAMES[w].replace(' 🤖', '') + (w === 0 ? ' take ' : ' takes ') + 'the trick' + (tp ? ' and ' + tp + ' point' + (tp > 1 ? 's' : '') : '') + '.'; draw();
      later(() => {
        if (!hasRoot('n6-h')) return; taken[w] = taken[w].concat(trick.map(t => t.c)); trick = []; trickNo++; turn = w;
        if (!hands[0].length) return endHand();
        if (w === 0) { lock = false; msg = 'You won it, so you lead.' + (broken ? '' : ' Hearts cannot lead until broken.'); draw(); } else { msg = NAMES[w] + ' leads.'; cpuSoon(); }
      }, 1200);
    };
    const endHand = () => {
      const r = scoreHand(taken); totals = totals.map((t, i) => t + r.add[i]); const tx = NAMES.map((n, i) => `${n.replace(' 🤖', '')} ${totals[i]}`).join(' · ');
      const moon = r.moon >= 0 ? (r.moon === 0 ? '🌙 You shot the moon! Everyone else gets 26. ' : '🌙 ' + NAMES[r.moon].replace(' 🤖', '') + ' shot the moon! You get 26. ') : '';
      lock = true;
      if (Math.max(...totals) >= LIMIT) {
        phase = 'over'; const low = Math.min(...totals), mine = totals[0] === low;
        msg = moon + (mine ? '🎉 You have the lowest score! ' : '😮 Not this time. ') + tx; draw(); if (mine) win('You won at Hearts!'); else beep([200, 150]); return;
      }
      phase = 'between'; msg = moon + 'Hand over. Scores: ' + tx; draw();
    };
    const cpuPlay = () => {
      if (!hasRoot('n6-h') || phase !== 'play') return; const p = turn; if (p === 0) { lock = false; return draw(); }
      const L = legal(hands[p], trick, broken, first()); let i = aiPlay(hands[p], trick, { broken, first: first(), qsOut }); if (!L.includes(i)) i = L[0];
      play(p, i); settle();
    };
    const why = c => {
      if (!trick.length) return first() ? 'The 2♣ must lead the first trick.' : 'Hearts cannot lead until a heart has been played.';
      if (c.s !== trick[0].c.s && hands[0].some(x => x.s === trick[0].c.s)) return 'You must follow suit: play a ' + SU[trick[0].c.s] + ' card.';
      return 'No hearts or the Queen of Spades on the first trick.';
    };
    q('#n6-h-h').onclick = e => {
      const el = e.target.closest('[data-i]'); if (!el) return; const i = +el.dataset.i;
      if (phase === 'pass') { if (sel.has(i)) sel.delete(i); else if (sel.size < 3) sel.add(i); hint = null; return draw(); }
      if (phase !== 'play' || lock || turn !== 0) return;
      if (!legalNow().includes(i)) { el.classList.add('n6-sh'); setTimeout(() => el.classList.remove('n6-sh'), 300); beep([160]); msg = why(hands[0][i]); return draw(); }
      play(0, i); lock = true; settle();
    };
    q('#n6-h-p').onclick = () => { if (phase === 'pass' && sel.size === 3) doPass(); };
    q('#n6-h-x').onclick = () => { if (phase === 'between') startHand(); };
    q('#n6-h-n').onclick = hearts;
    q('#n6-h-r').onclick = () => { const p = q('#n6-h-rp'), o = p.style.display === 'none'; p.style.display = o ? 'block' : 'none'; q('#n6-h-r').textContent = o ? '📖 Hide rules' : '📖 Full rules'; };
    q('#n6-h-i').onclick = () => {
      if (phase === 'pass') { sel = new Set(aiPass(hands[0])); return draw(); }
      if (phase === 'play' && !lock && turn === 0) { hint = aiPlay(hands[0], trick, { broken, first: first(), qsOut }); draw(); }
    };
    if (window.KAuto) KAuto.make({ host: '#n6-h', alive: () => hasRoot('n6-h'), step: () => {
      if (phase === 'over') return 'stop'; if (phase === 'between') { startHand(); return true; }
      if (phase === 'pass') { sel = new Set(aiPass(hands[0])); doPass(); return true; }
      if (lock || turn !== 0) return false;
      const L = legalNow(); let i = aiPlay(hands[0], trick, { broken, first: first(), qsOut }); if (!L.includes(i)) i = L[0];
      play(0, i); lock = true; settle(); return true; } });
    N6.live = { hands: () => hands, totals: () => totals, phase: () => phase, hn: () => hn, lock: () => lock, turn: () => turn, taken: () => taken, broken: () => broken, trickNo: () => trickNo };
    startHand();
  }

  reg(4, ['♥️', 'Hearts', 'Dodge the hearts and the Queen of Spades', '#c92a2a', hearts]);
})();
