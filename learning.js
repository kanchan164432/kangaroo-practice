/* Kangaroo Corner learning progress: skills, levels, badges, daily goal and a parent report.
 * Include-anywhere and failure-safe: add <script src="learning.js"></script> at the end of kids.html, arcade.html or study.html.
 * It watches the existing hooks (KPlay, KSpend.set, win, ARC.win) without editing any game. Everything is stored on this device
 * only, in localStorage key "kz.progress" (last 90 days of detail). Nothing is ever sent anywhere.
 * API: KProgress.mount(el), KProgress.summary(), KProgress.report(7), KProgress.suggest(3), KProgress.exportJSON(), KProgress.reset(). */
(function (root) {
  'use strict';
  var KEY = 'kz.progress', VER = 1, KEEP_DAYS = 90, MAX_GAMES = 300, MAX_RECENT = 30, MAX_BYTES = 150000;

  /* ---------------- skill areas ---------------- */
  var SKILLS = [
    { id: 'M', name: 'Maths', emoji: '🔢', color: '#e8590c', about: 'number sense, times tables, fractions, algebra' },
    { id: 'R', name: 'Reading & Words', emoji: '📚', color: '#1c7ed6', about: 'spelling, vocabulary, crosswords' },
    { id: 'E', name: 'Memory & Attention', emoji: '🧠', color: '#9c36b5', about: 'remembering, focus, quick reactions' },
    { id: 'L', name: 'Logic & Problem Solving', emoji: '🧩', color: '#2f9e44', about: 'puzzles, patterns, codes, planning' },
    { id: 'S', name: 'Spatial & Strategy', emoji: '♟️', color: '#f08c00', about: 'shapes, boards, aiming, thinking ahead' },
    { id: 'T', name: 'Typing & Coding', emoji: '⌨️', color: '#0c8599', about: 'keyboard skills, binary, code ideas' },
    { id: 'G', name: 'Science & Geography', emoji: '🌍', color: '#c2255c', about: 'animals, space, flags, the world' }
  ];

  /* Every Fun Zone game by age band (0 = ages 0-2 ... 6 = board games). Format: Name=skill letters (M R E L S T G). The play key is "Name/band". */
  var BANDS = [
    'Bubbles=E;Bash the keys=T;Peekaboo=E;Colours=R;Baby drum=E;Fish tank=E;Lights=L;Rocket tap=G;Balloon float=E;Farm friends=GR;Shape dance=S;Rain and rainbow=G;Little train=S;Flower garden=G;Moon and stars=G;Colouring=S',
    'ABC=R;123=M;Count it=M;Find it=R;Animals=G;Who says that=G;Pop it=M;Car race=E;Train=S;Which animal=GR;Colours=R;Shapes=S;Paint=S;Piano=E;More or less=M;Roller coaster=S;Rocket=G;Memory=E;Feed me=L;Match the shadow=S;Fireworks=E;Letter hunt=R;Match 3=L;Jigsaw=S;Spot the difference=E;Colouring=S',
    'Math Blast=M;Times tables=M;Spell it=R;Patterns=L;Memory=E;Clock time=M;Coin counter=M;Odd one out=L;Missing letter=R;Number order=M;Whack-a-mole=E;Snake=S;Hangman=R;Tic-tac-toe=S;Colour memory=E;Rhyme match=R;Rocket math=M;Shelf Sort=L;Ball Tubes=L;Shape Fit=S;Word Search=R;Picture Words=R;Slice It=E;Sky Hop=E;Lane Hop=E;Jam Out=L;Mole Mirror=E;Flappy=E;Breakout=S;Pong=S;Dino runner=E;Match 3=L;Jigsaw=S;Spot the difference=E;Rock paper scissors=S;Cricket=S',
    'Mental math=M;Number sequences=ML;Riddles=LR;Code breaker=L;Slide puzzle=LS;Word scramble=R;Sudoku 4x4=L;Tower of Hanoi=L;Fractions=M;Maze runner=S;Trivia=G;Connect 4=S;Hangman=R;Flood it=L;Shape maths=MS;Typing race=T;Space dodge=E;Block Fit=S;Wood Blocks=S;Colour Doors=LS;Mahjong Pairs=E;Tile Stack=L;Arrow Escape=L;Link Colours=L;Pipe Fix=LS;Cut the Cord=L;Marble Chain=E;Mini Crossword=R;Glow Worm=E;Blob Eat=S;Tower Drop=E;Cupcake Factory=M;Garden Defence=S;Hill Rider=E;Rail Runner=E;Snake Maths=M;Memory Dash=E;Cricket Quiz Over=M;Word Ladder Race=R;Tetris=S;Flappy=E;Breakout=S;Pong=S;Dino runner=E;Match 3=L;Jigsaw=S;Flags quiz=G;Rock paper scissors=S;Maze chase=S;Cricket=S',
    'Algebra=M;Primes factors=M;Sudoku 6 6=L;Lights out=L;Secret code=LT;Minesweeper=L;2048=ML;Make 24=M;Nonogram=L;Box pusher=LS;Word guess=R;Code breaker=L;Moon lander=GS;Land Grab=S;Beat Tiles=E;Beat Jumper=E;Minesweeper Tide=LE;2048 Gravity=ML;Daily Mashup=LE;Block obby=E;Peg puzzle=L;Tetris=S;Flappy=E;Breakout=S;Pong=S;Dino runner=E;Match 3=L;Flags quiz=G;Maze chase=S;Cricket=S',
    'Sudoku=L;15 puzzle=LS;Knights knaves=L;Probability=M;Calculus trig=M;Binary logic=TL;Nim=LS;Water jugs=LM;Futoshiki=L;Cryptarithm=ML;Rush Hour=LS;Othello=S;Orbit=GM;Kakurasu=L;Sokoban hard=LS;Tetris=S;Flappy=E;Breakout=S;Match 3=L;Solitaire=S;Flags quiz=G;Maze chase=S;Cricket=S;Gravity Flip=S;Slingshot Planets=GS;Drop and Bounce=GS;Gravity Runner=E;Tower Balance=SG',
    'Ludo=S;Snakes and Ladders=M;Spider Solitaire=SL;Free Cells=L;Pair Solitaire=M;Colour Cards=E;Trick Takers=S;Rummy Run=ML;Pool Table=GS;Property Trader=M;Word Tiles=R;Chess=S;Checkers=S;Gomoku=S;Mancala=MS;Battleship=LS;Dots and Boxes=S;Nine Men\'s Morris=S;Connect Four=S;Ultimate Tic-Tac-Toe=S;Dominoes=M;Backgammon=SM;Hex=S;Fox and Geese=S;Carrom=S'
  ];
  /* Brain Arcade tabs (keys "Arcade/<tab>"). ARC.win() is called with the game name. */
  var ARCADE = 'maths=M;hindi=R;cricket=S;catch=E;memory=E;spelling=R;dice-race=M;basketball=S;snake=S;2048=ML;simon=E;whack-a-mole=E;classics=S;leaderboard=';
  var ARC_NAME = { 'maths mastery': 'maths', 'hindi letters': 'hindi', 'dice race': 'dice-race', 'whack-a-mole': 'whack-a-mole', 'whack a mole': 'whack-a-mole' };
  /* Learning pages outside the Fun Zone: key "Page/<file name>" */
  var PAGES = { coding: 'T', fractions: 'M', 'daily-puzzle': 'L' };

  function norm(n) { return String(n == null ? '' : n).toLowerCase().replace(/[^a-z0-9]+/g, ''); }
  var BYBAND = [], BYNAME = {}, LIST = [], ARC = {};
  BANDS.forEach(function (s, b) {
    BYBAND[b] = {};
    s.split(';').forEach(function (p) {
      var i = p.lastIndexOf('='), n = p.slice(0, i), sk = p.slice(i + 1).split('');
      BYBAND[b][norm(n)] = sk; if (!BYNAME[norm(n)]) BYNAME[norm(n)] = sk; LIST.push({ n: n, b: b, sk: sk });
    });
  });
  ARCADE.split(';').forEach(function (p) { var i = p.indexOf('='); ARC[p.slice(0, i)] = p.slice(i + 1).split('').filter(Boolean); });

  /* Best guess for a game that is not in the table yet, so new games still count. */
  function guess(name, band) {
    var n = String(name).toLowerCase();
    if (/typing|keyboard|binary|python|coding|scratch/.test(n)) return ['T'];
    if (/math|sum|add|times|count|number|fraction|algebra|prime|coin|clock|money|percent/.test(n)) return ['M'];
    if (/word|spell|letter|read|rhyme|hangman|crossword|riddle|story|abc|alphabet/.test(n)) return ['R'];
    if (/memory|remember|recall|simon|mirror|dash/.test(n)) return ['E'];
    if (/flag|capital|planet|animal|science|space|geo|world|trivia|quiz|orbit|plant|body/.test(n)) return ['G'];
    if (/sudoku|logic|puzzle|code|pipe|lights|cipher|pattern|sort|maze/.test(n)) return ['L'];
    return [band != null && band <= 1 ? 'E' : 'S'];
  }

  /* Skill letters for a play key: "Chess/6", "Arcade/snake", "Study/deck/tt7", "Study/quiz/maths", "Page/coding". Always at least one, except the leaderboard tab. */
  function skillsFor(key) {
    key = String(key == null ? '' : key); var i = key.indexOf('/'), head = i < 0 ? key : key.slice(0, i), rest = i < 0 ? '' : key.slice(i + 1);
    if (head === 'Arcade') return ARC[rest] ? ARC[rest].slice() : ['S'];
    if (head === 'Study') {
      var p = rest.split('/'), id = p[1] || '';
      if (p[0] === 'quiz') return [id === 'maths' ? 'M' : id === 'english' ? 'R' : 'G'];
      if (/^tt/.test(id)) return ['M'];
      if (/^(spell|vocab|spanish|hindi|tamil|telugu|bengali|marathi|gujarati|kannada|malayalam|punjabi)/.test(id)) return ['R'];
      return ['G'];
    }
    if (head === 'Page') return PAGES[rest] ? [PAGES[rest]] : ['L'];
    var j = key.lastIndexOf('/'), name = j < 0 ? key : key.slice(0, j), band = j < 0 ? null : +key.slice(j + 1), nn = norm(name);
    var hit = (band != null && BYBAND[band] && BYBAND[band][nn]) || BYNAME[nn];
    return hit ? hit.slice() : guess(name, band);
  }

  /* ---------------- levels ---------------- */
  var LEVELS = [
    { name: 'Seedling', emoji: '🌱', min: 0 }, { name: 'Explorer', emoji: '🧭', min: 10 }, { name: 'Adventurer', emoji: '🥾', min: 40 },
    { name: 'Champion', emoji: '🏆', min: 120 }, { name: 'Legend', emoji: '🌟', min: 300 }
  ];
  function pts(r) { return r ? (+r.p || 0) + 3 * (+r.w || 0) : 0; }   // a play is 1 point, a win is 3 more
  function levelFor(points) {
    points = Math.max(0, +points || 0); var i = 0; while (i + 1 < LEVELS.length && points >= LEVELS[i + 1].min) i++;
    var L = LEVELS[i], N = LEVELS[i + 1];
    return { i: i, name: L.name, emoji: L.emoji, min: L.min, next: N ? N.min : null, nextName: N ? N.name : null, points: points,
      pct: N ? Math.round(100 * (points - L.min) / (N.min - L.min)) : 100 };
  }

  /* ---------------- dates, streaks ---------------- */
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function dayStr(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function addDays(s, n) { var a = s.split('-'), d = new Date(+a[0], +a[1] - 1, +a[2] + n, 12); return dayStr(d); }
  function active(day) { return !!day && ((+day.n || 0) > 0 || (+day.ts || 0) >= 60); }
  function streakOf(days, today) {
    var cur = 0, d = today;
    if (!active(days[d])) d = addDays(d, -1);            // today not played yet: yesterday keeps the streak alive
    while (active(days[d])) { cur++; d = addDays(d, -1); }
    return cur;
  }

  /* ---------------- daily goal ---------------- */
  var GOALS = [{ name: 'Easy', games: 2, mins: 5 }, { name: 'Standard', games: 3, mins: 10 }, { name: 'Super', games: 5, mins: 20 }];
  function goalState(day, gi) {
    var G = GOALS[gi] || GOALS[1], games = day && day.g ? day.g.length : 0, ts = (day && day.ts) || 0;
    return { preset: GOALS.indexOf(G), name: G.name, needGames: G.games, needMins: G.mins, games: games, mins: Math.floor(ts / 60),
      pct: Math.round(50 * Math.min(1, games / G.games) + 50 * Math.min(1, ts / (G.mins * 60))), done: games >= G.games && ts >= G.mins * 60 };
  }

  /* ---------------- data ---------------- */
  function empty() { return { v: VER, skills: {}, days: {}, games: {}, recent: [], badges: {}, lv: {}, tot: { p: 0, w: 0, s: 0 }, best: 0, goal: 1, goals: 0 }; }
  function sane(d) {
    if (!d || typeof d !== 'object' || d.v !== VER) return empty();
    var e = empty(); for (var k in e) if (d[k] == null || typeof d[k] !== typeof e[k] || Array.isArray(d[k]) !== Array.isArray(e[k])) d[k] = e[k];
    if (!(d.goal >= 0 && d.goal < GOALS.length)) d.goal = 1;
    return d;
  }
  function prune(d, today) {
    var cut = addDays(today, -KEEP_DAYS); for (var k in d.days) if (k < cut) delete d.days[k];
    var gk = Object.keys(d.games);
    if (gk.length > MAX_GAMES) { gk.sort(function (a, b) { return (d.games[b][2] || '') < (d.games[a][2] || '') ? -1 : 1; }); gk.slice(MAX_GAMES).forEach(function (k) { delete d.games[k]; }); }
    if (d.recent.length > MAX_RECENT) d.recent = d.recent.slice(-MAX_RECENT);
    if (JSON.stringify(d).length > MAX_BYTES) { var c2 = addDays(today, -45); for (var j in d.days) if (j < c2) delete d.days[j]; d.recent = d.recent.slice(-10); }
    return d;
  }
  function stats(d, today) {
    var tried = 0, lv = []; SKILLS.forEach(function (s) { var r = d.skills[s.id]; if (r && (r.p || r.w)) tried++; lv.push(levelFor(pts(r)).i); });
    var cur = streakOf(d.days, today);
    return { plays: d.tot.p, wins: d.tot.w, mins: Math.floor(d.tot.s / 60), games: Object.keys(d.games).length, tried: tried, streak: cur, best: Math.max(d.best || 0, cur),
      goals: d.goals, maxLevel: Math.max.apply(null, lv), minLevel: Math.min.apply(null, lv), lv: lv, maths: lv[0], words: lv[1] };
  }

  /* ---------------- badges: id, emoji, name, how, rule ---------------- */
  var BADGES = [
    ['first_play', '🌱', 'First steps', 'Played your first game', function (s) { return s.plays >= 1; }],
    ['plays25', '🎮', 'Game on', '25 plays', function (s) { return s.plays >= 25; }],
    ['plays100', '🕹️', 'Hundred plays', '100 plays', function (s) { return s.plays >= 100; }],
    ['plays500', '🚀', 'Rocket player', '500 plays', function (s) { return s.plays >= 500; }],
    ['first_win', '🏆', 'First win', 'Won a game', function (s) { return s.wins >= 1; }],
    ['wins10', '⭐', 'Ten wins', '10 wins', function (s) { return s.wins >= 10; }],
    ['wins50', '🌟', 'Fifty wins', '50 wins', function (s) { return s.wins >= 50; }],
    ['wins100', '💯', 'Hundred wins', '100 wins', function (s) { return s.wins >= 100; }],
    ['streak3', '🔥', 'On fire', '3 days in a row', function (s) { return s.best >= 3; }],
    ['streak7', '☄️', 'Super streak', '7 days in a row', function (s) { return s.best >= 7; }],
    ['streak30', '🌋', 'Unstoppable', '30 days in a row', function (s) { return s.best >= 30; }],
    ['skills3', '🧭', 'Skill explorer', 'Tried 3 skill areas', function (s) { return s.tried >= 3; }],
    ['skills7', '🌈', 'Rainbow learner', 'Tried all 7 skill areas', function (s) { return s.tried >= 7; }],
    ['games10', '🎲', 'Game sampler', '10 different games', function (s) { return s.games >= 10; }],
    ['games25', '🗺️', 'Game traveller', '25 different games', function (s) { return s.games >= 25; }],
    ['games50', '🏝️', 'Game collector', '50 different games', function (s) { return s.games >= 50; }],
    ['mins30', '⏱️', 'Half an hour', '30 minutes of play', function (s) { return s.mins >= 30; }],
    ['mins120', '⌛', 'Two hours', '2 hours of play', function (s) { return s.mins >= 120; }],
    ['mins600', '🕰️', 'Ten hours', '10 hours of play', function (s) { return s.mins >= 600; }],
    ['goal1', '🎯', 'Goal getter', 'Finished a daily goal', function (s) { return s.goals >= 1; }],
    ['goal7', '🎖️', 'Goal master', 'Finished 7 daily goals', function (s) { return s.goals >= 7; }],
    ['lv_exp', '⬆️', 'Level up', 'Reached Explorer in a skill', function (s) { return s.maxLevel >= 1; }],
    ['lv_adv', '🥾', 'Adventurer', 'Reached Adventurer in a skill', function (s) { return s.maxLevel >= 2; }],
    ['lv_champ', '👑', 'Champion', 'Reached Champion in a skill', function (s) { return s.maxLevel >= 3; }],
    ['lv_legend', '🦄', 'Legend', 'Reached Legend in a skill', function (s) { return s.maxLevel >= 4; }],
    ['maths_adv', '🔢', 'Maths adventurer', 'Adventurer in Maths', function (s) { return s.maths >= 2; }],
    ['words_adv', '📖', 'Word adventurer', 'Adventurer in Reading & Words', function (s) { return s.words >= 2; }],
    ['allround', '🧠', 'All-rounder', 'Explorer or better in all 7 skills', function (s) { return s.minLevel >= 1; }]
  ];
  function badgesEarned(s) { return BADGES.filter(function (b) { return b[4](s); }).map(function (b) { return b[0]; }); }

  /* ---------------- weekly report and suggestions ---------------- */
  function report(d, today, n) {
    n = n || 7; var rows = [], tot = {}, secs = 0, plays = 0, wins = 0; SKILLS.forEach(function (s) { tot[s.id] = { p: 0, w: 0, s: 0 }; });
    for (var i = n - 1; i >= 0; i--) {
      var ds = addDays(today, -i), x = d.days[ds] || {}, row = { date: ds, n: x.n || 0, ts: x.ts || 0, p: x.p || {}, w: x.w || {}, s: x.s || {} };
      rows.push(row); plays += row.n; secs += row.ts;
      SKILLS.forEach(function (s) { tot[s.id].p += row.p[s.id] || 0; tot[s.id].w += row.w[s.id] || 0; tot[s.id].s += row.s[s.id] || 0; });
    }
    var rank = SKILLS.map(function (s) { wins += tot[s.id].w; return { id: s.id, pts: pts(d.skills[s.id]), week: tot[s.id].p + 3 * tot[s.id].w }; });
    var strong = rank.filter(function (r) { return r.pts > 0; }).sort(function (a, b) { return b.pts - a.pts; })[0] || null;
    var weak = rank.slice().sort(function (a, b) { return a.pts - b.pts || a.week - b.week; }).filter(function (r) { return !strong || r.id !== strong.id; });
    return { days: rows, skills: tot, plays: plays, wins: wins, mins: Math.round(secs / 60), strongest: strong && strong.id, practise: weak.slice(0, 2).map(function (r) { return r.id; }), anyData: d.tot.p > 0 };
  }
  function hashStr(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h; }
  function suggest(d, today, n, targets) {
    n = n || 3; targets = targets || report(d, today, 7).practise; if (!targets.length) targets = SKILLS.map(function (s) { return s.id; });
    var bc = {}, recent = {};
    Object.keys(d.games).forEach(function (k) { var b = +k.slice(k.lastIndexOf('/') + 1); if (b >= 0 && b <= 6) bc[b] = (bc[b] || 0) + d.games[k][0]; });
    d.recent.slice(-12).forEach(function (r) { recent[r[1]] = 1; });
    var pref = Object.keys(bc).sort(function (a, b) { return bc[b] - bc[a]; })[0]; pref = pref == null ? 2 : +pref;
    var pool = LIST.map(function (g) {
      var hit = g.sk.filter(function (s) { return targets.indexOf(s) > -1; }).length;
      return { g: g, sc: hit ? hit * 10 - Math.abs(g.b - pref) * 2 - (recent[g.n + '/' + g.b] ? 6 : 0) - (g.b === 6 ? 1 : 0) + (hashStr(today + g.n + g.b) % 100) / 33 : -99 };
    }).filter(function (x) { return x.sc > -50; }).sort(function (a, b) { return b.sc - a.sc; });
    var out = [], seen = {};
    pool.forEach(function (x) { if (out.length >= n || seen[norm(x.g.n)]) return; seen[norm(x.g.n)] = 1; out.push(x.g); });
    return out.map(function (g) { return { name: g.n, band: g.b, skills: g.sk, key: g.n + '/' + g.b, href: 'kids.html#play=' + encodeURIComponent(g.b + '|' + g.n) }; });
  }

  var API = { SKILLS: SKILLS, LEVELS: LEVELS, GOALS: GOALS, BADGES: BADGES.map(function (b) { return { id: b[0], emoji: b[1], name: b[2], desc: b[3] }; }),
    skillsFor: skillsFor, levelFor: levelFor, points: pts, streakOf: streakOf, dayStr: dayStr, addDays: addDays, goalState: goalState, badgesEarned: badgesEarned,
    prune: prune, sane: sane, empty: empty, stats: stats, report: report, suggest: suggest, norm: norm, GAME_LIST: LIST, ARCADE_KEYS: Object.keys(ARC) };
  if (typeof module !== 'undefined' && module.exports && !root.document) { module.exports = API; return; }
  if (!root.document) return;
  if (root.KProgress && root.KProgress._v) return;   // included twice

  /* ===================== browser part: storage, capture, toast, card ===================== */
  var ls = null; try { ls = root.localStorage; } catch (e) { ls = null; }
  var mem = null, listeners = [];
  function now() { return KP._now ? KP._now() : new Date(); }
  function today() { return dayStr(now()); }
  function load() {
    var d = null; try { var t = ls && ls.getItem(KEY); if (t) d = JSON.parse(t); } catch (e) { d = null; }
    return sane(d || mem);
  }
  function save(d) { mem = d; try { if (ls) ls.setItem(KEY, JSON.stringify(d)); } catch (e) { /* full or blocked: keep in memory */ } }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function emit(t) { listeners.slice().forEach(function (f) { try { f(t); } catch (e) { /* ignore */ } }); try { root.dispatchEvent(new CustomEvent('kprogress', { detail: t })); } catch (e) { /* ignore */ } }

  /* toast: small, self-contained, one at a time */
  var tq = [], tbusy = false, tel = null;
  function css() {
    if (document.getElementById('kprog-css')) return;
    var s = document.createElement('style'); s.id = 'kprog-css';
    s.textContent = '#kprog-toast{position:fixed;left:50%;top:14px;transform:translate(-50%,-160%);z-index:2147483000;background:#fff;color:#222;border:3px solid #f59f00;border-radius:22px;padding:10px 18px;font:800 17px/1.3 system-ui,sans-serif;box-shadow:0 6px 20px #0005;max-width:92vw;text-align:center;transition:transform .35s;pointer-events:none}#kprog-toast.on{transform:translate(-50%,0)}' +
      '.kpc{background:#fff;border:2px solid #dbe2ff;border-radius:18px;padding:12px 14px;font-family:system-ui,sans-serif;color:#222;max-width:420px;box-sizing:border-box;box-shadow:0 2px 8px #0002}.kpc *{box-sizing:border-box}' +
      '.kpc h3{margin:0 0 6px;font-size:17px;display:flex;justify-content:space-between;align-items:center;gap:8px}.kpc h3 a{font-size:14px;font-weight:700;color:#364fc7;text-decoration:none;min-height:44px;display:inline-flex;align-items:center}' +
      '.kpc .kpr{display:flex;gap:6px 14px;flex-wrap:wrap;font-weight:700;font-size:15px;margin:4px 0}.kpc .kpm{height:14px;background:#e9ecff;border-radius:8px;overflow:hidden;margin:6px 0 2px}.kpc .kpm i{display:block;height:100%;background:#2f9e44;border-radius:8px;transition:width .4s}.kpc small{color:#555;font-size:13px}';
    document.head.appendChild(s);
  }
  function toast(msg) { tq.push(msg); if (!tbusy) nextToast(); }
  function nextToast() {
    var m = tq.shift(); if (!m) { tbusy = false; return; } tbusy = true;
    try {
      css(); if (!tel) { tel = document.createElement('div'); tel.id = 'kprog-toast'; tel.setAttribute('role', 'status'); tel.setAttribute('aria-live', 'polite'); document.body.appendChild(tel); }
      tel.textContent = m; void tel.offsetWidth; tel.classList.add('on');
      setTimeout(function () { tel.classList.remove('on'); setTimeout(nextToast, 450); }, 2600);
    } catch (e) { tbusy = false; }
  }

  /* after any change: look for level-ups, new badges and a finished goal, then save */
  function afterChange(d, why) {
    var td = today(), msgs = [];
    SKILLS.forEach(function (s) { var lv = levelFor(pts(d.skills[s.id])).i, old = d.lv[s.id] || 0; if (lv > old) msgs.push('Level up! ' + s.emoji + ' ' + s.name + ' is now ' + LEVELS[lv].name + ' ' + LEVELS[lv].emoji); d.lv[s.id] = Math.max(lv, old); });
    var day = d.days[td];
    if (day && !day.gd && goalState(day, d.goal).done) { day.gd = 1; d.goals++; msgs.push('🎯 Daily goal done! Great job!'); }
    var st = stats(d, td); d.best = Math.max(d.best || 0, st.best);
    badgesEarned(st).forEach(function (id) { if (!d.badges[id]) { d.badges[id] = td; var b = BADGES.filter(function (x) { return x[0] === id; })[0]; msgs.push('New badge: ' + b[1] + ' ' + b[2]); } });
    prune(d, td); save(d); msgs.forEach(toast); emit(why);
  }
  function dayRec(d) { var td = today(); return d.days[td] || (d.days[td] = { n: 0, ts: 0, p: {}, w: {}, s: {}, g: [] }); }
  function bump(d, day, sk, field, by) { sk.forEach(function (s) { var r = d.skills[s] || (d.skills[s] = { p: 0, w: 0, s: 0 }); r[field] += by; var m = day[field]; m[s] = (m[s] || 0) + by; }); }

  function recordPlay(key) {
    try {
      key = String(key || ''); var sk = key ? skillsFor(key) : []; if (!sk.length) return; var d = load(), day = dayRec(d);
      day.n++; d.tot.p++; if (day.g.indexOf(key) < 0 && day.g.length < 60) day.g.push(key); bump(d, day, sk, 'p', 1);
      var g = d.games[key] || (d.games[key] = [0, 0, '']); g[0]++; g[2] = today();
      d.recent.push([now().getTime(), key]); afterChange(d, 'play');
    } catch (e) { /* never break a game */ }
  }
  function recordWin(key) {
    try {
      if (root.KAutoUsed === true) return;          // an adult used Auto mode: this win is not the child's learning
      key = String(key || ''); var sk = key ? skillsFor(key) : []; if (!sk.length) return; var d = load(), day = dayRec(d);
      d.tot.w++; bump(d, day, sk, 'w', 1);
      var g = d.games[key] || (d.games[key] = [0, 0, '']); g[1]++; g[2] = today();
      afterChange(d, 'win');
    } catch (e) { /* ignore */ }
  }
  function recordSecs(key, secs) {
    try {
      var sk = key ? skillsFor(key) : []; if (!sk.length || !(secs > 0)) return; var d = load(), day = dayRec(d);
      day.ts += secs; d.tot.s += secs; bump(d, day, sk, 's', secs); afterChange(d, 'time');
    } catch (e) { /* ignore */ }
  }

  /* ---- hooks: wrap the existing globals once, defensively ---- */
  var cur = null, lastP = ['', 0], lastAct = Date.now(), studyOn = false, played = false;
  function curKey() {
    if (cur) return cur;
    try { var n = root.curGame; if (n && typeof n === 'string') return n.replace(/[&×]/g, '').replace(/\s+/g, ' ').trim() + '/9'; } catch (e) { /* ignore */ }
    return null;
  }
  function hook() {
    try {
      if (typeof root.KPlay === 'function' && !root.KPlay.__kp) {
        var op = root.KPlay;
        root.KPlay = function (key) {
          var r; try { r = op.apply(this, arguments); } catch (e) { /* ignore */ }
          try { cur = key || null; var t = Date.now(); if (key && !(lastP[0] === key && t - lastP[1] < 400)) { lastP = [key, t]; played = true; recordPlay(key); } } catch (e) { /* ignore */ }
          return r;
        };
        root.KPlay.__kp = 1;
      }
      if (root.KSpend && typeof root.KSpend.set === 'function' && !root.KSpend.set.__kp) {
        var os = root.KSpend.set; root.KSpend.set = function (k) { cur = k || null; return os.apply(this, arguments); }; root.KSpend.set.__kp = 1;
      }
      if (typeof root.win === 'function' && !root.win.__kp) {
        var ow = root.win; root.win = function () { try { recordWin(curKey()); } catch (e) { /* ignore */ } return ow.apply(this, arguments); }; root.win.__kp = 1;
      }
      if (root.ARC && typeof root.ARC.win === 'function' && !root.ARC.win.__kp) {
        var oa = root.ARC.win;
        root.ARC.win = function (name) {
          try { var k = ARC_NAME[String(name).toLowerCase()] || String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-'); recordWin('Arcade/' + k); } catch (e) { /* ignore */ }
          return oa.apply(this, arguments);
        };
        root.ARC.win.__kp = 1;
      }
    } catch (e) { /* ignore */ }
  }

  /* study.html has no hooks: follow the address (#deck/<id>, #quiz/<subject>/<grade>) and the "Good job" pop-up shown for right answers */
  function study() {
    if (!/study(\.html)?$/i.test(location.pathname) || studyOn) return; studyOn = true; var lastH = null, right = 0;
    function route() {
      if (lastH === location.hash) return; lastH = location.hash; var h = location.hash.replace(/^#/, '').split('/');
      if (h[0] === 'deck' && h[1]) { cur = 'Study/deck/' + h[1]; recordPlay(cur); }
      else if (h[0] === 'quiz' && h[1]) { cur = 'Study/quiz/' + h[1]; recordPlay(cur); } else cur = null;
    }
    root.addEventListener('hashchange', route); route();
    try {
      new MutationObserver(function (ms) {
        for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t && t.id === 'goodjob' && ms[i].type === 'childList') { right++; if (right % 3 === 0) recordWin(cur); } }
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) { /* ignore */ }
  }

  /* time on a game: counted only while the tab is visible and the child touched something in the last minute */
  function timer() {
    ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'scroll'].forEach(function (e) { root.addEventListener(e, function () { lastAct = Date.now(); }, { passive: true, capture: true }); });
    setInterval(function () {
      hook(); if (!cur || document.hidden || Date.now() - lastAct > 60000 || root.KAutoUsed === true) return; recordSecs(cur, 5);
    }, 5000);
  }

  /* ---- public helpers ---- */
  function summary() {
    var d = load(), td = today(), st = stats(d, td), sk = SKILLS.map(function (s) {
      var r = d.skills[s.id] || { p: 0, w: 0, s: 0 }, L = levelFor(pts(r));
      return { id: s.id, name: s.name, emoji: s.emoji, color: s.color, about: s.about, plays: r.p, wins: r.w, mins: Math.floor(r.s / 60), points: L.points, level: L };
    });
    var tp = sk.reduce(function (a, s) { return a + s.points; }, 0), top = sk.slice().sort(function (a, b) { return b.points - a.points; })[0];
    return { today: td, skills: sk, totals: { plays: st.plays, wins: st.wins, mins: st.mins, games: st.games, tried: st.tried }, streak: { current: st.streak, best: st.best },
      goal: goalState(d.days[td], d.goal), overall: { points: tp, level: 1 + Math.floor(Math.sqrt(tp / 4)) }, best: tp > 0 ? { id: top.id, name: top.name, emoji: top.emoji, level: top.level } : null,
      badges: BADGES.map(function (b) { return { id: b[0], emoji: b[1], name: b[2], desc: b[3], earned: d.badges[b[0]] || null }; }),
      recent: d.recent.slice(-10).reverse().map(function (r) { var k = r[1], i = k.lastIndexOf('/'); return { key: k, name: i < 0 ? k : k.slice(0, i), at: r[0] }; }) };
  }
  function mount(el) {
    try {
      if (typeof el === 'string') el = document.querySelector(el); if (!el) return null; css();
      var draw = function () {
        var s = summary(), g = s.goal, b = s.best;
        el.innerHTML = '<div class="kpc"><h3><span>🦘 My progress</span><a href="learning.html">See all →</a></h3>' +
          '<div class="kpr"><span>⭐ Level ' + s.overall.level + '</span><span>🔥 ' + s.streak.current + (s.streak.current === 1 ? ' day' : ' days') + '</span>' + (b ? '<span>' + b.emoji + ' ' + esc(b.name) + ': ' + esc(b.level.name) + '</span>' : '') + '</div>' +
          '<div class="kpm" role="progressbar" aria-label="Today\'s goal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + g.pct + '"><i style="width:' + g.pct + '%"></i></div>' +
          '<small>🎯 Today: ' + Math.min(g.games, g.needGames) + '/' + g.needGames + ' games, ' + Math.min(g.mins, g.needMins) + '/' + g.needMins + ' min' + (g.done ? ' ✔ Done!' : '') + '</small></div>';
      };
      draw(); listeners.push(draw); return { refresh: draw };
    } catch (e) { return null; }
  }
  function exportJSON() { return JSON.stringify({ app: 'Kangaroo Corner learning progress', exported: now().toISOString(), note: 'Stored on this device only.', data: load() }, null, 2); }
  function reset() { mem = null; try { if (ls) ls.removeItem(KEY); } catch (e) { /* ignore */ } emit('reset'); }
  function setGoal(i) { var d = load(); i = i | 0; if (i >= 0 && i < GOALS.length) { d.goal = i; var day = d.days[today()]; if (day) day.gd = goalState(day, i).done ? 1 : 0; save(d); emit('goal'); } return d.goal; }

  var KP = {}; for (var k in API) KP[k] = API[k];
  KP._v = VER; KP.recordPlay = recordPlay; KP.recordWin = recordWin; KP.recordSecs = recordSecs; KP.summary = summary; KP.mount = mount; KP.exportJSON = exportJSON;
  KP.reset = reset; KP.setGoal = setGoal; KP.get = load; KP.toast = toast; KP.hook = hook; KP.on = function (f) { listeners.push(f); };
  KP.report = function (n) { return report(load(), today(), n || 7); };
  KP.suggest = function (n) { return suggest(load(), today(), n || 3); };
  KP.current = function () { return cur; }; KP.setCurrent = function (k2) { cur = k2; };
  root.KProgress = KP;

  function start() {
    try {
      hook(); study(); timer();
      var f = location.pathname.replace(/^.*\//, '').replace(/\.html$/, '').toLowerCase();
      if (PAGES[f]) { cur = 'Page/' + f; recordPlay(cur); }
      /* a link straight into a game (kids.html#play=2|Math%20Blast, arcade.html#snake) may open before this script ran: count it once */
      setTimeout(function () {
        if (played || cur) return; var h = location.hash, m = /^#play=(.+)$/.exec(h), k = null;
        try { if (m) { var q = decodeURIComponent(m[1]).split('|'); if (/^\d$/.test(q[0]) && q[1]) k = q[1] + '/' + q[0]; } else if (/arcade(\.html)?$/i.test(location.pathname) && ARC[h.slice(1)]) k = 'Arcade/' + h.slice(1); } catch (e) { k = null; }
        if (k) { cur = k; recordPlay(k); }
      }, 1500);
      var t = 0, iv = setInterval(function () { hook(); if (++t > 40) clearInterval(iv); }, 250);   // scripts that load later (stats.js, gsearch.js) get wrapped too
    } catch (e) { /* ignore */ }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(typeof window !== 'undefined' ? window : globalThis);
