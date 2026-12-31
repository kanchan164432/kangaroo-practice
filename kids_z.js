// Fun Zone extras: game registry, search, popular/new/recent, daily challenge + streak, sticker book + badges,
// install button (music: music.js, icons: art.js). Runs after every game file and kids2.js / kids_rules.js. Adds no globals.
(function () {
  const LS = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const SS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const clean = t => (t || '').replace(/[^\p{L}\p{N} .'-]/gu, ' ').trim().replace(/\s+/g, ' ').slice(0, 30);
  const esc = s => String(s).replace(/[<>&"]/g, '');
  const key = (b, n) => b + '|' + n;

  // ---------- registry of every game ----------
  const REG = [];
  for (let b = 0; b <= 6; b++) {
    showBand(b, true);
    app.querySelectorAll('.big').forEach(el => {
      const first = (el.firstChild && el.firstChild.textContent) || '', sm = el.querySelector('small');
      const em = (first.match(/^\s*(\p{Extended_Pictographic}\uFE0F?|\S)/u) || [, '🎮'])[1];
      REG.push({ b, name: clean(first), em, sub: sm ? sm.textContent : '', color: el.style.background || '#5f7dff', k: key(b, clean(first)) });
    });
  }
  const byKey = {}; REG.forEach(g => { byKey[g.k] = g; g.hid = window.FZ_HIDDEN.includes(g.name); });
  const VIS = () => REG.filter(g => !g.hid && g.b !== 5);   // band 5 shares the 13 to 99 menu with band 4
  function open(g) {
    showBand(g.b, true);
    const el = [...app.querySelectorAll('.big')].find(x => clean(x.firstChild && x.firstChild.textContent) === g.name);
    if (el) el.click();
  }

  // ---------- curated lists ----------
  const POPULAR = ['5|Sudoku', '6|Chess', '6|Ludo', '3|Tetris', '2|Match 3', '5|Match 3', '6|Carrom', '2|Cricket', '3|Flappy', '4|2048', '2|Snake', '6|Connect Four', '3|Maze chase', '1|Car race', '1|Roller coaster', '6|Snakes and Ladders'];
  const ORIG = ['Minesweeper Tide', 'Snake Maths', 'Memory Dash', 'Cricket Quiz Over', 'Word Ladder Race', '2048 Gravity', 'Mole Mirror', 'Daily Mashup'];
  const NEW = [...ORIG, 'Tetris', 'Flappy', 'Breakout', 'Pong', 'Dino runner', 'Match 3', 'Solitaire', 'Jigsaw', 'Spot the difference', 'Colouring', 'Flags quiz', 'Rock paper scissors', 'Maze chase', 'Carrom', 'Cricket'];

  // ---------- stats / stickers / streak ----------
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dayDiff = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 864e5);
  const daily = () => { let h = 0; const s = today(); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    const pool = VIS().filter(g => g.b >= 1 && g.b <= 5); return pool[h % pool.length]; };
  const streakNow = () => { const s = LS('kids.streak', { last: '', n: 0, best: 0 }); return s.last && dayDiff(s.last, today()) <= 1 ? s.n : 0; };

  function toast(html) {
    const t = document.createElement('div'); t.className = 'kz-toast'; t.innerHTML = html; document.body.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3200);
  }
  const w0 = win;
  win = function (m) {
    w0(m);
    const g = byKey[key(band, window.curGame || '')]; if (!g) return;
    const st = LS('kids.stickers', {}); const first = !st[g.k]; st[g.k] = (st[g.k] || 0) + 1; SS('kids.stickers', st);
    SS('kids.wins', LS('kids.wins', 0) + 1);
    let msg = first ? `${g.em} New sticker: ${esc(g.name)}!` : '';
    const d = LS('kids.daily', { date: '', done: false }), dg = daily();
    if (g === dg && !(d.date === today() && d.done)) {
      SS('kids.daily', { date: today(), done: true });
      const s = LS('kids.streak', { last: '', n: 0, best: 0 });
      s.n = s.last && dayDiff(s.last, today()) === 1 ? s.n + 1 : 1; s.last = today(); s.best = Math.max(s.best || 0, s.n); SS('kids.streak', s);
      msg += (msg ? '<br>' : '') + `🔥 Daily challenge done! ${s.n} day streak`;
    }
    if (msg) toast(msg);
  };

  // ---------- recent / played tracking ----------
  app.addEventListener('click', e => {
    const b = e.target.closest('.big'); if (!b || band === null) return;
    const k = key(band, clean(b.firstChild && b.firstChild.textContent)); if (!byKey[k]) return;
    const r = LS('kids.recent', []).filter(x => x !== k); r.unshift(k); SS('kids.recent', r.slice(0, 12));
    const p = LS('kids.played', {}); p[k] = (p[k] || 0) + 1; SS('kids.played', p);
  });

  // ---------- styles ----------
  const st = document.createElement('style');
  st.textContent = `
  .kz-mq{overflow:hidden;border-radius:14px;background:linear-gradient(90deg,#5f3dc4,#1c7ed6);color:#fff;margin:10px 0;padding:8px 0;white-space:nowrap}
  .kz-mqi{display:inline-block;animation:kzmq 38s linear infinite}.kz-mq:hover .kz-mqi{animation-play-state:paused}
  .kz-mqs{font-weight:800;margin:0 18px}.kz-mq button{border:0;background:rgba(255,255,255,.22);color:#fff;font:inherit;font-weight:700;border-radius:999px;padding:4px 12px;margin:0 6px;cursor:pointer}
  @keyframes kzmq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
  .kz-pop{position:fixed;right:-340px;top:38%;z-index:60;width:230px;text-align:left;border:0;border-radius:16px 0 0 16px;background:#5f3dc4;color:#fff;padding:12px 14px;font:inherit;box-shadow:0 6px 20px rgba(0,0,0,.3);cursor:pointer;opacity:0;transition:right .6s,opacity .8s}
  .kz-pop.on{right:0;opacity:1}.kz-pop b{font-size:1.05em}.kz-pop small{display:block;opacity:.85;margin-top:3px}
  header{flex-wrap:wrap;justify-content:center}
  @media(max-width:700px){header{padding:6px 8px;gap:6px}header button{width:46px!important;height:46px!important;font-size:22px!important}header #site{height:46px!important;font-size:15px!important;padding:0 11px!important}#stars{font-size:18px!important;min-width:52px}}
  .kz{max-width:760px;margin:14px auto;text-align:left}
  .kz h3{margin:16px 4px 6px;font-size:clamp(17px,4.5vw,22px)}
  .kz-search{width:100%;box-sizing:border-box;font:inherit;font-size:clamp(17px,4.5vw,22px);padding:12px 16px;border:3px solid #cfd8ff;border-radius:16px;outline:none}
  .kz-search:focus{border-color:#5f7dff}
  .kz-row{display:flex;gap:10px;overflow-x:auto;padding:4px 2px 10px;-webkit-overflow-scrolling:touch}
  .kz-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}
  .kz-chip{flex:0 0 auto;min-width:128px;max-width:170px;border:0;border-radius:16px;color:#fff;font:inherit;font-weight:700;font-size:15px;padding:10px 12px;cursor:pointer;text-align:center;line-height:1.2}
  .kz-grid .kz-chip{max-width:none}
  .kz-chip b{display:block;font-size:26px;margin-bottom:2px}
  .kz-chip small{display:block;font-weight:400;opacity:.9;font-size:12px}
  .kz-daily{display:flex;align-items:center;gap:12px;border-radius:20px;padding:14px 16px;color:#fff;background:linear-gradient(135deg,#ff8a00,#e52e71);cursor:pointer;border:0;font:inherit;width:100%;text-align:left}
  .kz-daily .e{font-size:42px}.kz-daily div{flex:1}.kz-daily small{display:block;opacity:.95}
  .kz-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#222;color:#fff;padding:12px 18px;border-radius:16px;z-index:80;text-align:center;font-size:clamp(15px,4vw,19px);transition:opacity .5s;box-shadow:0 6px 20px #0005}
  .kz-toast.out{opacity:0}
  #kz-book{position:fixed;inset:0;background:#0007;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px}
  #kz-book>div{background:#fff;border-radius:20px;padding:16px;max-width:620px;width:100%;max-height:90vh;overflow:auto}
  .kz-st{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:8px;margin-top:8px}
  .kz-st span{text-align:center;font-size:12px;line-height:1.1}.kz-st i{display:block;font-style:normal;font-size:30px}
  .kz-st .no{filter:grayscale(1);opacity:.25}
  .kz-bd{display:inline-block;margin:3px 4px;padding:6px 10px;border-radius:14px;background:#fff3bf;font-size:14px}
  .kz-bd.no{background:#eee;color:#999;filter:grayscale(1)}
  #kz-book button.kz-x{font:inherit;border:0;border-radius:14px;padding:10px 24px;background:#5f7dff;color:#fff;cursor:pointer;margin-top:12px}`;
  document.head.appendChild(st);

  // ---------- home page ----------
  const chip = (g, age) => `<button class="kz-chip" style="background:${g.color}" data-g="${esc(g.k)}"><b>${(window.KArt && KArt.svg(g.name, 46)) || g.em}</b>${esc(g.name)}<small>${esc(g.sub)}${age ? ' · ' + esc(BANDS[g.b].label) : ''}</small></button>`;
  function wire(root) { root.querySelectorAll('[data-g]').forEach(b => b.onclick = () => open(byKey[b.dataset.g])); }
  function decorate() {
    if (band !== null || !app.querySelector('.menu') || app.querySelector('.kz')) return;
    const dg = daily(), dd = LS('kids.daily', { date: '', done: false }), done = dd.date === today() && dd.done, sk = streakNow();
    const recent = LS('kids.recent', []).map(k => byKey[k]).filter(g => g && !g.hid).slice(0, 8);
    const pop = POPULAR.map(k => byKey[k]).filter(g => g && !g.hid);
    const nw = VIS().filter(g => NEW.includes(g.name) && g.b >= 1);
    const seen = new Set(), news = nw.filter(g => !seen.has(g.name) && seen.add(g.name));
    const box = document.createElement('div'); box.className = 'kz';
    const orig = ORIG.map(n => VIS().find(g => g.name === n)).filter(Boolean);
    const mq = orig.length ? `<div class="kz-mq" aria-label="New games you will not find anywhere else"><div class="kz-mqi">${[0, 1].map(() => '<span class="kz-mqs">🆕 New games you will not find anywhere else!</span>' + orig.map(g => `<button type="button" data-g="${esc(g.k)}">${g.em} ${esc(g.name)}</button>`).join('')).join('')}</div></div>` : '';
    box.innerHTML = `${mq}<input class="kz-search" id="kz-q" type="search" placeholder="🔍 Search ${VIS().length} games..." aria-label="Search games" autocomplete="off">
      <div id="kz-res"></div>
      <div id="kz-main">
      <button class="kz-daily" data-g="${esc(dg.k)}" style="margin-top:12px"><span class="e">${done ? '✅' : '🎯'}</span><div><b>Daily challenge: ${dg.em} ${esc(dg.name)}</b><small>${done ? 'Done today! Come back tomorrow.' : 'Win it today to grow your streak.'} ${sk ? '🔥 ' + sk + ' day streak' : ''}</small></div></button>
      ${recent.length ? `<h3>▶ Play again</h3><div class="kz-row">${recent.map(g => chip(g)).join('')}</div>` : ''}
      <h3>⭐ Popular</h3><div class="kz-row">${pop.map(g => chip(g)).join('')}</div>
      <h3>🆕 New games</h3><div class="kz-row">${news.map(g => chip(g)).join('')}</div>
      </div>`;
    app.querySelector('.menu').after(box); wire(box);
    if (orig.length && !sessionStorage.getItem('kz.newpop')) { sessionStorage.setItem('kz.newpop', '1');
      const p = document.createElement('button'); p.type = 'button'; p.className = 'kz-pop'; p.innerHTML = '🆕 <b>Try our new games!</b><small>' + esc(orig[0].name) + ', ' + esc(orig[1] ? orig[1].name : '') + ' and more</small>';
      p.onclick = () => { p.remove(); open(orig[Math.floor(Math.random() * orig.length)]); };
      document.body.appendChild(p); setTimeout(() => p.classList.add('on'), 1200); setTimeout(() => { p.classList.remove('on'); setTimeout(() => p.remove(), 900); }, 9000); }
    const q = box.querySelector('#kz-q'), res = box.querySelector('#kz-res'), main = box.querySelector('#kz-main');
    q.oninput = () => { const v = q.value.trim().toLowerCase();
      if (!v) { res.innerHTML = ''; main.style.display = ''; return; }
      const hits = VIS().filter(g => (g.name + ' ' + g.sub).toLowerCase().includes(v)); main.style.display = 'none';
      res.innerHTML = hits.length ? `<h3>${hits.length} found</h3><div class="kz-grid">${hits.map(g => chip(g, true)).join('')}</div>` : '<h3>No games found. Try another word.</h3>'; wire(res); };
  }
  const age0 = ageMenu; ageMenu = function () { age0(); decorate(); };

  // ---------- sticker book ----------
  function book() {
    if (document.getElementById('kz-book')) return;
    const stk = LS('kids.stickers', {}), wins = LS('kids.wins', 0), played = Object.keys(LS('kids.played', {})).length, s = LS('kids.streak', { best: 0 });
    const LV = [[0, 'Rookie 🐣'], [5, 'Player 🎮'], [15, 'Champion 🏅'], [30, 'Star 🌟'], [60, 'Hero 🦸'], [100, 'Legend 👑'], [200, 'Super legend 🚀']];
    let lv = LV[0], next = null; LV.forEach((x, i) => { if (wins >= x[0]) { lv = x; next = LV[i + 1] || null; } });
    const n = Object.keys(stk).length;
    const BD = [['🔥 3-day streak', (s.best || 0) >= 3], ['🔥 7-day streak', (s.best || 0) >= 7], ['🔥 30-day streak', (s.best || 0) >= 30], ['🎮 Played 10 games', played >= 10], ['🎮 Played 25 games', played >= 25], ['🎮 Played 50 games', played >= 50], ['🏆 25 stickers', n >= 25], ['🏆 50 stickers', n >= 50], ['🏆 100 stickers', n >= 100]];
    const bx = document.createElement('div'); bx.id = 'kz-book';
    bx.innerHTML = `<div><h2 style="margin:0">🏅 Sticker book</h2><p style="margin:6px 0"><b>${lv[1]}</b> · ${wins} wins${next ? ' · ' + (next[0] - wins) + ' more for ' + next[1] : ''}<br>${n} of ${VIS().length} stickers · best streak ${s.best || 0} days</p>
      <div>${BD.map(b => `<span class="kz-bd ${b[1] ? '' : 'no'}">${b[0]}</span>`).join('')}</div>
      <div class="kz-st">${VIS().map(g => `<span class="${stk[g.k] ? '' : 'no'}" title="${esc(g.name)}"><i>${g.em}</i>${esc(g.name)}</span>`).join('')}</div>
      <p class="muted" style="font-size:13px;margin:10px 0 0">Win a game to earn its sticker. Saved on this device.</p>
      <button class="kz-x">Close</button></div>`;
    document.body.appendChild(bx); bx.onclick = e => { if (e.target === bx || e.target.classList.contains('kz-x')) bx.remove(); };
  }

  // ---------- header buttons: sticker book, music, install ----------
  const hdr = document.querySelector('header'), snd = document.getElementById('snd');
  const mk = (id, txt, label, fn) => { const b = document.createElement('button'); b.id = id; b.textContent = txt; b.setAttribute('aria-label', label); b.title = label; b.onclick = fn; snd.before(b); return b; };
  mk('kz-bk', '🏅', 'Sticker book', book);
  // music now lives in music.js (original tunes, off by default, button beside the mute button)

  // install as an app
  let dp = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); dp = e; });
  const standalone = window.matchMedia && matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (!standalone) mk('kz-in', '📲', 'Install as an app', () => {
    if (dp) { dp.prompt(); dp = null; } else toast('To install: on iPhone tap Share, then Add to Home Screen.<br>On Android open the browser menu, then Install app.'); });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});

  // Home button: from a game it goes to that age's menu (as before); from an age menu it goes to the main home page (search, daily challenge).
  { const hm = document.getElementById('home'); let was = false;
    hm.addEventListener('click', () => { was = band !== null && !!app.querySelector('.menu .big') && !app.querySelector('.kz'); }, true);
    hm.addEventListener('click', () => { if (was) { was = false; ageMenu(); } }); }

  // Next-game recommendations: while a game is open, a panel at the top right suggests other games to play next.
  // Wide screens show it open, narrow screens show a small "Next game" button that opens it.
  { const css = document.createElement('style');
    css.textContent = `#kz-rel{position:fixed;top:64px;right:8px;z-index:60;width:200px;max-height:calc(100vh - 80px);overflow:auto;background:#fff;border-radius:16px;box-shadow:0 4px 16px #0004;padding:8px;display:none}
    #kz-rel.on{display:block}#kz-rel.shut .kz-rl{display:none}
    #kz-rel h3{margin:2px 0 6px;font-size:15px;display:flex;justify-content:space-between;align-items:center;cursor:pointer}
    #kz-rel .kz-chip{display:block;width:100%;max-width:none;margin:0 0 6px;text-align:left;padding:8px 10px;min-height:48px}
    #kz-rel .kz-chip b{display:inline;font-size:22px;margin:0 6px 0 0}#kz-rel .kz-chip small{display:block;font-size:11px}
    #kz-rel a{font-size:13px}
    @media(max-width:1100px){#kz-rel{width:170px;top:56px}}`;
    document.head.appendChild(css);
    // "What this builds": honest skill label for children's games (bands 0-3 only), data from learn-data.js
    const lrn = document.createElement('div'); lrn.id = 'kz-learn'; document.body.appendChild(lrn);
    const lcss = document.createElement('style');
    lcss.textContent = '#kz-learn{display:none;position:fixed;left:8px;bottom:8px;z-index:59;max-width:300px;background:#fff;border-radius:16px;box-shadow:0 2px 10px #0003;padding:6px 10px;font-size:13px;color:#1f2a6b}#kz-learn.on{display:block}#kz-learn summary{cursor:pointer;font-weight:700;min-height:32px;display:flex;align-items:center}#kz-learn ul{margin:4px 0;padding-left:18px}#kz-learn p{margin:4px 0}#kz-learn a{color:#1f2a6b}@media(max-width:700px){#kz-learn{max-width:calc(100vw - 16px)}}';
    document.head.appendChild(lcss);
    let lastLearn = '';
    const showLearn = g => {
      const L = window.KLearn;
      if (!g || !L || g.b > 3) { lrn.classList.remove('on'); lastLearn = ''; return; }
      if (lastLearn === g.k) return; lastLearn = g.k;
      const t = L.types[g.name + '@' + g.b] || L.types[g.name], tags = t && L.tags[t], ev = t && L.evid[t], note = L.band && L.band[g.b];
      if (!tags) { lrn.classList.remove('on'); return; }
      const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      lrn.innerHTML = '<details><summary>\uD83E\uDDE0 What this builds</summary><ul>' + tags.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
        (note ? '<p>' + esc(note) + '</p>' : '') + (ev ? '<p><small>' + esc(ev[0]) + ' <a href="learning-research.html#' + esc(ev[1]) + '" target="_blank" rel="noopener">Read the research</a></small></p>' : '') + '</details>';
      lrn.classList.add('on');
    };
    const rel = document.createElement('div'); rel.id = 'kz-rel'; document.body.appendChild(rel); let last = '', shut = null;
    // The address bar follows the game being played (kids.html#play=<band>|<name>), so each game has its own link,
    // Back works, and each game counts as its own page view in the visitor counter.
    // themed header strip above the game (art.js icons only; games without art show nothing extra)
    let sp = null, sk0 = '';
    const strip = g => {
      const ok = g && window.KArt && KArt.has(g.name);
      if (!ok) { if (sp) { sp.classList.remove('on'); sk0 = ''; } return; }
      if (!sp) { sp = document.createElement('div'); sp.id = 'kz-strip'; sp.setAttribute('aria-hidden', 'true'); const ly = document.getElementById('layout'); if (!ly) return; ly.before(sp); }
      if (sk0 !== g.k) { sk0 = g.k; sp.style.background = 'linear-gradient(90deg,' + KArt.color(g.name) + ',#1d1b4b)'; sp.innerHTML = KArt.svg(g.name, 40) + '<b>' + esc(g.name) + '</b><span>' + esc(g.sub) + '</span>'; }
      sp.classList.add('on'); };
    let urlKey = '';
    const urlFor = g => {
      const h = location.hash, keep = /^#(join|party|room)=/.test(h);
      if (!g) { if (urlKey && /^#play=/.test(h)) history.replaceState(null, '', location.pathname + location.search); urlKey = ''; if (window.KSpend) KSpend.set(null); return; }
      urlKey = g.k; if (window.KSpend) KSpend.set(g.name + '/' + g.b); if (keep) return;
      const want = '#play=' + encodeURIComponent(g.b + '|' + g.name);
      if (h !== want) { try { history.pushState(null, '', location.pathname + location.search + want); } catch (e) {} }
      try { if (window.KPlay) KPlay(g.name + '/' + g.b); } catch (e) {}
      try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: '/play/' + g.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + g.b, title: g.name }); } catch (e) {}
    };
    const upd = () => {
      const g = band !== null && window.curGame ? byKey[key(band, clean(window.curGame))] : null;
      if (!g || app.querySelector('.menu .big') || app.querySelector('.kz')) { strip(null); showLearn(null); rel.classList.remove('on'); last = ''; urlFor(null); return; }
      rel.classList.add('on');
      strip(g);
      if (urlKey !== g.k) urlFor(g);
      showLearn(g);
      if (shut === null) shut = innerWidth < 1100;
      if (last !== g.k) {
        last = g.k;
        const v = VIS(), i = REG.indexOf(g), pick = [];
        [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6].forEach(d => { const x = REG[i + d]; if (x && (x.hid || x.b === 5)) return; if (x && x.name !== g.name && pick.length < 4) pick.push(x); });
        for (let d = 1; pick.length < 5 && d < 60; d++) { const x = v[(i * 7 + d * 11) % v.length]; if (x && x !== g && x.name !== g.name && !pick.includes(x)) pick.push(x); }
        rel.innerHTML = `<h3 id="kz-rh">🎮 Play next <span>${shut ? '▾' : '▴'}</span></h3><div class="kz-rl">${pick.map(x => chip(x)).join('')}<a href="games/index.html">Search all games</a></div>`;
        wire(rel); rel.querySelector('#kz-rh').onclick = () => { shut = !shut; rel.classList.toggle('shut', shut); rel.querySelector('h3 span').textContent = shut ? '▾' : '▴'; };
      }
      rel.classList.toggle('shut', shut); };
    // another round of the same game (New game, Play again, restart buttons) counts as another play
    app.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (!b || !urlKey || !window.KPlay) return;
      if (/new game|play again|again|restart|replay|new round|try again|next game|🔄|🔁/i.test(b.textContent)) { const g = byKey[urlKey]; if (g) KPlay(g.name + '/' + g.b); } });
    new MutationObserver(upd).observe(app, { childList: true }); document.addEventListener('click', () => setTimeout(upd, 60)); }

  ageMenu();

  // Deep link from the game pages: kids.html#play=<band>|<game name> (url-encoded) opens that game straight away.
  // If the game is not found, nothing happens and the normal age menu stays on screen.
  const deepLink = () => {
    try {
      const m = /^#play=(.+)$/.exec(location.hash);
      if (!m) return;
      const v = decodeURIComponent(m[1]), i = v.indexOf('|'), b = i > 0 ? +v.slice(0, i) : NaN, g = byKey[key(b, clean(v.slice(i + 1)))] || ((b === 4 || b === 5) && byKey[key(6, clean(v.slice(i + 1)))]);
      if (g) open(g);
    } catch (e) {}
  };
  deepLink();
  addEventListener('hashchange', deepLink);
  // Friend-play invite links: kids.html#join=<CODE>&g=<game key> (kids_net.js). Opens the game and joins that room.
  if (window.KNet) {
    const opener = (b, n) => { const g = byKey[key(b, n)] || ((b === 4 || b === 5) && byKey[key(6, n)]); if (g) open(g); };
    // Ludo with 2 to 4 friends: kids.html#party=new (make a game) or #party=CODE (join)
    // Twenty-Eight / Twenty-Nine with 2 to 4 people: #party=NEW28, #party=NEW29, or a code starting with N (Twenty-Eight) or P (Twenty-Nine)
    const kt = () => { const m = /^#party=(NEW28|NEW29|[NP][A-HJ-NP-Z2-9]{3})$/i.exec(location.hash); if (!m) return false; const v = m[1].toUpperCase(), n = v === 'NEW28' || v[0] === 'N' ? 28 : 29, name = n === 28 ? 'Twenty-Eight' : 'Twenty-Nine'; opener(4, name); history.replaceState(null, '', location.pathname + location.search);
      const g = (window.TW && TW.party && TW.party[n]) || null; if (g) { if (/^NEW/.test(v)) g.home(); else g.join(v); } return true; };
    const kp = () => { if (kt()) return true; const m = /^#party=([A-Za-z0-9]{3,4})$/.exec(location.hash); if (!m) return false; opener(6, 'Ludo'); const g = (window.KNetGames || {}).ludo || {}; const v = m[1].toUpperCase(); history.replaceState(null, '', location.pathname + location.search);
      if (v === 'NEW' && g.partyHome) g.partyHome(); else if (g.partyJoin) g.partyJoin(v); return true; };
    const kj = () => kp() || KNet.handleHash(opener);
    // a refreshed page that was in a friend game goes back into it (an invite link in the address bar wins)
    if (!kj() && KNet.handleResume) KNet.handleResume(opener);
    addEventListener('hashchange', kj);
  }
})();

// Full screen button: kids can play without the browser bars. Hidden where the browser cannot do it (iPhone Safari).
(function () {
  const de = document.documentElement, nm = document.getElementById('nm');
  const can = de.requestFullscreen || de.webkitRequestFullscreen;
  if (!nm || !can) return;
  const on = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const b = document.createElement('button'); b.id = 'kz-fs'; b.type = 'button';
  const draw = () => { b.textContent = on() ? '✕' : '⛶'; b.title = on() ? 'Leave full screen (or press Esc)' : 'Full screen'; b.setAttribute('aria-label', on() ? 'Leave full screen' : 'Full screen'); };
  b.onclick = () => { try { if (on()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { const r = (de.requestFullscreen || de.webkitRequestFullscreen).call(de); if (r && r.catch) r.catch(() => {}); } } catch (e) {} };
  document.addEventListener('fullscreenchange', draw); document.addEventListener('webkitfullscreenchange', draw);
  draw(); nm.before(b);
})();
