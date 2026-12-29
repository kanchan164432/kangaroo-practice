/* My Progress: reads (never writes) what other Kangaroo Corner pages saved in this browser's localStorage,
   and shows it as cards, badges and suggestions. Nothing is sent anywhere. The only thing this page ever
   changes is the optional "clear my data" button, which removes keys that start with the prefixes in PREFIXES. */
(function (root) {
  'use strict';

  /* Every key prefix the site uses for learner data. The clear button removes only keys starting with these. */
  var PREFIXES = [
    ['kids.', 'Fun Zone: play name, wins, stickers, streak, daily challenge, best scores, tips seen'],
    ['ky.', 'Gravity puzzles: stars per level, best runner and tower scores'],
    ['kc.study.', 'Study: flash-card boxes, quiz best scores, grade choice'],
    ['kc.daily.', 'Daily Puzzles: results history, streaks, best streaks, contrast setting'],
    ['kc.typing.', 'Typing: lesson and speed-test bests'],
    ['kc.code.', 'Coding: lessons done, quiz best, saved code drafts'],
    ['kc.create.', 'Create: saved pixel-art pictures'],
    ['kc.sky.', 'Sky: last chosen place']
  ];

  /* ---------- safe helpers ---------- */
  function num(v, d) { v = typeof v === 'string' && v.trim() !== '' ? Number(v) : v; return typeof v === 'number' && isFinite(v) ? v : (d || 0); }
  function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }
  function keysOf(o) { return isObj(o) ? Object.keys(o) : []; }
  function makeReader(storage) {
    function raw(k) { try { return storage.getItem(k); } catch (e) { return null; } }
    return {
      raw: raw,
      get: function (k) { var r = raw(k); if (r === null || r === undefined) return null; try { return JSON.parse(r); } catch (e) { return null; } },
      keys: function (prefix) {
        var out = [], n = 0, i, k;
        try { n = storage.length || 0; } catch (e) { n = 0; }
        for (i = 0; i < n; i++) { try { k = storage.key(i); } catch (e) { k = null; } if (typeof k === 'string' && k.indexOf(prefix) === 0) out.push(k); }
        return out.sort();
      }
    };
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dateStr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function addDays(s, n) { var d = parseDate(s); if (!d) return null; d.setDate(d.getDate() + n); return dateStr(d); }
  function dayDiff(a, b) { var x = parseDate(a), y = parseDate(b); return x && y ? Math.round((y - x) / 864e5) : 99999; }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  /* ---------- daily puzzle streaks (same rules as daily-puzzle.js) ---------- */
  var DAILY_NAMES = { word: 'Word Guess', target: 'Target Numbers', grid: 'Number Grid' };
  function qualifies(id, e) {
    if (!isObj(e) || !e.done || e.replay) return false;
    if (id === 'word') return !!e.won;
    if (id === 'target') return !e.gaveUp && num(e.dist, 99) <= 5;
    return e.won !== false && !e.gaveUp;
  }
  function streakFrom(id, hist, today) {
    var d = today, n = 0, guard = 0;
    if (!qualifies(id, hist[d])) d = addDays(d, -1);
    while (d && guard++ < 4000 && qualifies(id, hist[d])) { n++; d = addDays(d, -1); }
    return n;
  }
  function longestRun(id, hist) {
    var days = Object.keys(hist).filter(function (k) { return qualifies(id, hist[k]) && parseDate(k); }).sort(), best = 0, run = 0, i;
    for (i = 0; i < days.length; i++) { run = i > 0 && addDays(days[i - 1], 1) === days[i] ? run + 1 : 1; if (run > best) best = run; }
    return best;
  }

  /* ---------- collect: turns localStorage into a plain model ---------- */
  function collect(storage, now) {
    var R = makeReader(storage), today = dateStr(now || new Date()), M = {}, i, k, v;

    // Fun Zone (kids_z.js, kids2.js, kids_*.js)
    var nameRaw = R.raw('kids.name');
    var stickers = R.get('kids.stickers'), played = R.get('kids.played'), streak = R.get('kids.streak'), dd = R.get('kids.daily'), stats = R.get('kids.stats');
    var fun = M.fun = {
      name: typeof nameRaw === 'string' && nameRaw.trim() ? nameRaw.trim().slice(0, 20) : '',
      wins: Math.max(0, Math.floor(num(R.get('kids.wins')))),
      stickers: keysOf(stickers).filter(function (x) { return num(stickers[x]) > 0; }).length,
      gamesPlayed: keysOf(played).filter(function (x) { return num(played[x]) > 0; }).length,
      streak: 0, bestStreak: 0, dailyDoneToday: false, daysVisited: 0,
      best: {}
    };
    if (isObj(streak)) {
      fun.streak = typeof streak.last === 'string' && dayDiff(streak.last, today) <= 1 ? Math.max(0, Math.floor(num(streak.n))) : 0;
      fun.bestStreak = Math.max(0, Math.floor(num(streak.best)), fun.streak);
    }
    fun.dailyDoneToday = isObj(dd) && dd.date === today && dd.done === true;
    fun.daysVisited = isObj(stats) && isObj(stats.days) ? Object.keys(stats.days).length : 0;
    ['kids.best:Maths sprint best score', 'kids.bestMole:Whack-a-mole best score', 'kids.best2048:2048 best score', 'kids.snakebest:Snake best score', 'kids.kn.dodge:Dodge best score'].forEach(function (p) {
      var kk = p.split(':')[0], n = Math.floor(num(R.get(kk))); if (n > 0) fun.best[p.split(':')[1]] = n;
    });
    var tr = num(R.get('kids.ki.type')); fun.typingRaceSeconds = tr > 0 ? tr : 0;

    // Gravity puzzles (kids_y.js): arrays of 0-3 stars per level, plus two high scores
    var grav = M.gravity = { levels: 0, stars: 0, perfect: 0, run: 0, tower: 0 };
    ['ky.flip', 'ky.orb', 'ky.drop'].forEach(function (kk) {
      var a = R.get(kk);
      if (Array.isArray(a)) a.forEach(function (s) { s = Math.min(3, Math.max(0, Math.floor(num(s)))); if (s > 0) { grav.levels++; grav.stars += s; if (s === 3) grav.perfect++; } });
    });
    grav.run = Math.max(0, num(R.get('ky.run'))); grav.tower = Math.max(0, Math.round(num(R.get('ky.tower')) * 10) / 10);

    // Study (study.js): kc.study.leitner.<deck> {cardIndex: box 1-3}, kc.study.best.<subject>.<grade> = score out of 10
    var study = M.study = { decksReviewed: 0, cardsMastered: 0, cardsLearning: 0, quizzes: [], quizzesDone: 0, perfect: 0, bestScore: 0 };
    R.keys('kc.study.leitner.').forEach(function (kk) {
      var s = R.get(kk); if (!isObj(s)) return; study.decksReviewed++;
      keysOf(s).forEach(function (c) { if (s[c] === 3) study.cardsMastered++; else if (s[c] === 2) study.cardsLearning++; });
    });
    R.keys('kc.study.best.').forEach(function (kk) {
      var m = /^kc\.study\.best\.([a-z]+)\.(\d{1,2})$/.exec(kk), sc = R.get(kk);
      if (!m || typeof sc !== 'number' || !isFinite(sc) || sc < 0) return;
      sc = Math.min(10, Math.floor(sc)); study.quizzes.push({ subject: m[1], grade: +m[2], score: sc });
      study.quizzesDone++; if (sc >= 10) study.perfect++; if (sc > study.bestScore) study.bestScore = sc;
    });

    // Daily Puzzles (daily-puzzle.js): kc.daily.<puzzle>.hist = {date: entry}, kc.daily.<puzzle>.best = number. Found by prefix scan.
    var daily = M.daily = { puzzles: [], played: 0, bestStreak: 0, currentStreak: 0, doneToday: 0 };
    R.keys('kc.daily.').forEach(function (kk) {
      var m = /^kc\.daily\.([A-Za-z0-9_-]+)\.hist$/.exec(kk); if (!m) return;
      var id = m[1], h = R.get(kk); if (!isObj(h)) return;
      var played = 0, wins = 0;
      keysOf(h).forEach(function (d) { var e = h[d]; if (isObj(e) && e.done && !e.replay) { played++; if (qualifies(id, e)) wins++; } });
      var cur = streakFrom(id, h, today), best = Math.max(Math.floor(num(R.get('kc.daily.' + id + '.best'))), longestRun(id, h), cur);
      daily.puzzles.push({ id: id, name: DAILY_NAMES[id] || cap(id.replace(/[-_]+/g, ' ')), played: played, wins: wins, streak: cur, best: best, doneToday: qualifies(id, h[today]) || (isObj(h[today]) && !!h[today].done && !h[today].replay) });
    });
    daily.puzzles.forEach(function (p) { daily.played += p.played; daily.bestStreak = Math.max(daily.bestStreak, p.best); daily.currentStreak = Math.max(daily.currentStreak, p.streak); if (p.doneToday) daily.doneToday++; });

    // Typing (typing.js): kc.typing.lesson.<id> and kc.typing.speed.<seconds> = {w: wpm, a: accuracy %, d: date}
    var typing = M.typing = { lessonsDone: 0, lessonsTotal: 18, bestWpm: 0, bestAcc: 0, speed: {} };
    R.keys('kc.typing.').forEach(function (kk) {
      var o = R.get(kk), m = /^kc\.typing\.(lesson|speed)\.(.+)$/.exec(kk);
      if (!m || !isObj(o)) return; var w = Math.max(0, num(o.w)), a = Math.min(100, Math.max(0, num(o.a)));
      if (m[1] === 'lesson') typing.lessonsDone++;
      else typing.speed[m[2]] = { w: w, a: a };
      if (w > typing.bestWpm) typing.bestWpm = w;
      if (a > typing.bestAcc) typing.bestAcc = a;
    });
    typing.lessonsDone = Math.min(typing.lessonsDone, typing.lessonsTotal);

    // Coding (coding.js): kc.code.done = {lessonId: 1}, kc.code.quizBest = number
    var done = R.get('kc.code.done');
    M.coding = { lessonsDone: keysOf(done).filter(function (x) { return x !== 'ai-quiz'; }).length, aiQuizDone: isObj(done) && !!done['ai-quiz'], quizBest: Math.max(0, Math.floor(num(R.get('kc.code.quizBest')))), drafts: R.keys('kc.code.draft.').length };

    // Create (create.js): kc.create.pixel16 / pixel32 = array of colours
    var pix = 0; R.keys('kc.create.pixel').forEach(function (kk) { if (Array.isArray(R.get(kk))) pix++; });
    M.create = { pictures: pix };

    // Which sections have real activity (name, settings and visit counters do not count)
    M.active = {
      fun: fun.wins > 0 || fun.stickers > 0 || fun.gamesPlayed > 0 || fun.bestStreak > 0 || Object.keys(fun.best).length > 0 || fun.typingRaceSeconds > 0,
      gravity: grav.levels > 0 || grav.run > 0 || grav.tower > 0,
      study: study.decksReviewed > 0 || study.quizzesDone > 0,
      daily: daily.played > 0,
      typing: typing.lessonsDone > 0 || Object.keys(typing.speed).length > 0,
      coding: M.coding.lessonsDone > 0 || M.coding.aiQuizDone || M.coding.quizBest > 0,
      create: pix > 0
    };
    M.sectionsActive = Object.keys(M.active).filter(function (x) { return M.active[x]; }).length;
    M.hasData = M.sectionsActive > 0;
    M.today = today;
    return M;
  }

  /* ---------- badges: each unlocks from real saved data ---------- */
  function badges(M) {
    var f = M.fun, g = M.gravity, s = M.study, d = M.daily, t = M.typing, c = M.coding;
    function b(id, icon, name, rule, ok, prog) { return { id: id, icon: icon, name: name, rule: rule, earned: !!ok, progress: ok ? '' : prog }; }
    function of(n, goal) { return Math.min(n, goal) + ' of ' + goal; }
    return [
      b('first-win', '🎮', 'First win', 'Win one game in the Fun Zone.', f.wins >= 1, of(f.wins, 1)),
      b('ten-wins', '🏅', '10 wins', 'Win 10 games in the Fun Zone.', f.wins >= 10, of(f.wins, 10)),
      b('sticker-10', '🌟', 'Sticker collector', 'Collect 10 different game stickers.', f.stickers >= 10, of(f.stickers, 10)),
      b('fun-streak-3', '🔥', 'Fun Zone 3-day streak', 'Finish the daily challenge 3 days in a row.', f.bestStreak >= 3, of(f.bestStreak, 3)),
      b('gravity-first', '🧲', 'Gravity explorer', 'Solve one gravity puzzle level.', g.levels >= 1, of(g.levels, 1)),
      b('gravity-3', '🌌', 'Gravity master', 'Solve a gravity level with 3 stars.', g.perfect >= 1, of(g.perfect, 1)),
      b('daily-first', '🧩', 'Puzzle starter', 'Finish a daily puzzle.', d.played >= 1, of(d.played, 1)),
      b('daily-streak-3', '🔥', '3-day puzzle streak', 'Solve a daily puzzle 3 days in a row.', d.bestStreak >= 3, of(d.bestStreak, 3)),
      b('daily-streak-7', '🔥', '7-day puzzle streak', 'Solve a daily puzzle 7 days in a row.', d.bestStreak >= 7, of(d.bestStreak, 7)),
      b('daily-10', '🗓️', 'Puzzle regular', 'Finish 10 daily puzzles.', d.played >= 10, of(d.played, 10)),
      b('quiz-first', '📝', 'First quiz', 'Finish one Study quiz.', s.quizzesDone >= 1, of(s.quizzesDone, 1)),
      b('quiz-100', '💯', 'Perfect score', 'Score 10 out of 10 in a Study quiz.', s.perfect >= 1, 'Best so far: ' + s.bestScore + ' out of 10'),
      b('decks-10', '📚', '10 decks reviewed', 'Review cards in 10 different flash-card decks.', s.decksReviewed >= 10, of(s.decksReviewed, 10)),
      b('cards-50', '🧠', '50 cards mastered', 'Get 50 flash cards into the top box.', s.cardsMastered >= 50, of(s.cardsMastered, 50)),
      b('type-lesson', '⌨️', 'First typing lesson', 'Finish one typing lesson.', t.lessonsDone >= 1, of(t.lessonsDone, 1)),
      b('type-20', '🚲', '20 words a minute', 'Reach 20 words per minute.', t.bestWpm >= 20, 'Best so far: ' + Math.round(t.bestWpm)),
      b('type-40', '🚗', '40 words a minute', 'Reach 40 words per minute.', t.bestWpm >= 40, 'Best so far: ' + Math.round(t.bestWpm)),
      b('type-60', '🚀', '60 words a minute', 'Reach 60 words per minute.', t.bestWpm >= 60, 'Best so far: ' + Math.round(t.bestWpm)),
      b('type-all', '🎹', 'All typing lessons', 'Finish all ' + t.lessonsTotal + ' typing lessons.', t.lessonsDone >= t.lessonsTotal, of(t.lessonsDone, t.lessonsTotal)),
      b('code-first', '💻', 'First code lesson', 'Finish one coding lesson.', c.lessonsDone >= 1, of(c.lessonsDone, 1)),
      b('code-10', '🤖', 'Junior coder', 'Finish 10 coding lessons.', c.lessonsDone >= 10, of(c.lessonsDone, 10)),
      b('pixel', '🎨', 'Pixel artist', 'Save a pixel-art picture.', M.create.pictures >= 1, of(M.create.pictures, 1)),
      b('allround', '🦘', 'All-rounder', 'Try 4 different parts of the site.', M.sectionsActive >= 4, of(M.sectionsActive, 4))
    ];
  }

  /* ---------- gentle suggestions, only real pages ---------- */
  function suggestions(M) {
    var out = [], a = M.active;
    function add(icon, title, text, href) { out.push({ icon: icon, title: title, text: text, href: href }); }
    if (!M.hasData) {
      add('🎮', 'Play a Fun Zone game', 'Win a game to earn your first sticker.', 'kids.html');
      add('📚', 'Try a Study quiz', 'Ten questions with a printable certificate.', 'study.html');
      add('🧩', 'Solve today\u2019s puzzle', 'A fresh word and number puzzle every day.', 'daily-puzzle.html');
      add('⌨️', 'Learn to type', 'Short lessons from the home row.', 'typing.html');
      return out;
    }
    if (M.daily.puzzles.length && M.daily.doneToday < M.daily.puzzles.length && M.daily.puzzles.length > 0) add('🧩', 'Today\u2019s puzzles', M.daily.currentStreak > 0 ? 'Keep your streak of ' + M.daily.currentStreak + ' going.' : 'Start a new streak today.', 'daily-puzzle.html');
    if (!a.daily) add('🧩', 'Solve today\u2019s puzzle', 'A fresh word and number puzzle every day.', 'daily-puzzle.html');
    if (a.fun && !M.fun.dailyDoneToday) add('🎯', 'Today\u2019s Fun Zone challenge', M.fun.streak > 0 ? 'Keep your ' + M.fun.streak + '-day streak alive.' : 'Finish it to start a streak.', 'kids.html');
    if (!a.fun) add('🎮', 'Play a Fun Zone game', 'Win a game to earn your first sticker.', 'kids.html');
    if (!a.gravity) add('🧲', 'Try the gravity puzzles', 'In the Fun Zone, open the 15 to 99 section and look for the gravity games.', 'kids.html');
    if (!a.study) add('📚', 'Try a Study quiz or flash cards', 'Pick a subject and grade, then earn a certificate.', 'study.html');
    else if (M.study.perfect === 0) add('💯', 'Aim for 10 out of 10', 'Retake a quiz to go for a perfect score.', 'study.html');
    if (!a.typing) add('⌨️', 'Learn to type', 'Short lessons from the home row.', 'typing.html');
    else if (M.typing.bestWpm < 40) add('🚗', 'Beat your typing speed', 'Try the 60 second test and aim for 40 words a minute.', 'typing.html');
    if (!a.coding) add('💻', 'Write your first code', 'Gentle lessons that run right in the page.', 'coding.html');
    if (!a.create) add('🎨', 'Make some pixel art', 'Draw, then save it on this device.', 'create.html');
    out.push({ icon: '🖨️', title: 'Printable worksheets', text: 'Maths practice sheets with answer keys.', href: 'worksheets.html' });
    return out.slice(0, 5);
  }

  /* ---------- summary cards: only what exists ---------- */
  function cards(M) {
    var out = [], f = M.fun, g = M.gravity, s = M.study, d = M.daily, t = M.typing, c = M.coding;
    function add(icon, label, value, note) { out.push({ icon: icon, label: label, value: String(value), note: note || '' }); }
    if (f.wins > 0) add('⭐', 'Fun Zone wins', f.wins, 'Each win earns a star.');
    if (f.stickers > 0) add('🏅', 'Stickers', f.stickers, 'Different games won.');
    if (f.bestStreak > 0) add('🔥', 'Fun Zone streak', f.streak + (f.streak === 1 ? ' day' : ' days'), 'Best: ' + f.bestStreak);
    if (f.gamesPlayed > 0) add('🎮', 'Games played', f.gamesPlayed, 'Different games.');
    if (g.levels > 0) add('🧲', 'Gravity levels solved', g.levels, g.stars + ' stars in all.');
    if (g.run > 0) add('🏃', 'Gravity Runner best', Math.round(g.run), 'Best run score.');
    if (g.tower > 0) add('🏗️', 'Tower best', g.tower + ' m', 'Tallest tower.');
    if (d.played > 0) add('🧩', 'Daily puzzles finished', d.played, d.puzzles.map(function (p) { return p.name + ' ' + p.played; }).join(', '));
    if (d.puzzles.length && (d.currentStreak > 0 || d.bestStreak > 0)) add('🔥', 'Puzzle streak', d.currentStreak + (d.currentStreak === 1 ? ' day' : ' days'), 'Best: ' + d.bestStreak);
    if (s.quizzesDone > 0) add('📝', 'Quizzes completed', s.quizzesDone, s.perfect + ' perfect. Best score ' + s.bestScore + ' out of 10.');
    if (s.decksReviewed > 0) add('📚', 'Decks reviewed', s.decksReviewed, s.cardsMastered + ' cards mastered.');
    if (t.bestWpm > 0) add('⌨️', 'Best typing speed', Math.round(t.bestWpm) + ' WPM', 'Accuracy up to ' + Math.round(t.bestAcc) + '%.');
    if (t.lessonsDone > 0) add('🎹', 'Typing lessons', t.lessonsDone + ' of ' + t.lessonsTotal, '');
    if (f.typingRaceSeconds > 0) add('🏁', 'Typing race best', f.typingRaceSeconds + ' s', '8 words, Fun Zone.');
    if (c.lessonsDone > 0) add('💻', 'Coding lessons', c.lessonsDone, 'Finished.');
    if (c.quizBest > 0) add('🤖', 'AI quiz best', c.quizBest, 'Correct answers.');
    if (M.create.pictures > 0) add('🎨', 'Pixel pictures saved', M.create.pictures, '');
    Object.keys(f.best).forEach(function (k) { add('🏆', k.replace(' best score', ''), f.best[k], 'Best score.'); });
    return out;
  }

  /* ---------- clear: removes only keys starting with PREFIXES (both storages) ---------- */
  function clearKeys(storage, prefixes) {
    var list = [], n = 0, i, k, j;
    try { n = storage.length || 0; } catch (e) { n = 0; }
    for (i = 0; i < n; i++) {
      try { k = storage.key(i); } catch (e) { k = null; }
      if (typeof k !== 'string') continue;
      for (j = 0; j < prefixes.length; j++) if (k.indexOf(prefixes[j]) === 0) { list.push(k); break; }
    }
    list.forEach(function (x) { try { storage.removeItem(x); } catch (e) { /* ignore */ } });
    return list.length;
  }

  var api = { PREFIXES: PREFIXES, collect: collect, badges: badges, suggestions: suggestions, cards: cards, clearKeys: clearKeys, streakFrom: streakFrom, longestRun: longestRun };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (!root.document) return;

  /* ================= page ================= */
  var doc = root.document;
  function $(id) { return doc.getElementById(id); }
  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function store() { try { return root.localStorage; } catch (e) { return null; } }

  var model = null;
  function render() {
    var ls = store(), M;
    try { M = ls ? collect(ls) : collect({ length: 0, key: function () { return null; }, getItem: function () { return null; } }); } catch (e) { M = collect({ length: 0, key: function () { return null; }, getItem: function () { return null; } }); }
    model = M;
    var title = M.fun.name ? 'Progress for ' + M.fun.name : 'My Progress';
    $('who').textContent = title;
    $('pdate').textContent = 'Summary printed on ' + M.today;

    var empty = $('empty'); empty.hidden = M.hasData;
    var cs = cards(M), grid = $('cards'); grid.textContent = '';
    cs.forEach(function (c) {
      var d = el('div', 'pc'); d.appendChild(el('div', 'pe', c.icon)); var b = el('div', 'pb');
      b.appendChild(el('div', 'pl', c.label)); b.appendChild(el('div', 'pv', c.value)); if (c.note) b.appendChild(el('div', 'pn', c.note));
      d.appendChild(b); grid.appendChild(d);
    });
    $('cardsWrap').hidden = !cs.length;

    var bs = badges(M), earned = bs.filter(function (x) { return x.earned; }), bl = $('badges'); bl.textContent = '';
    $('bcount').textContent = earned.length + ' of ' + bs.length + ' badges unlocked';
    bs.forEach(function (x) {
      var li = el('li', 'bd' + (x.earned ? ' got' : ' no'));
      li.appendChild(el('span', 'bi', x.earned ? x.icon : '🔒'));
      var t = el('span', 'bt'); t.appendChild(el('b', '', x.name));
      t.appendChild(el('span', 'br', x.rule + (x.earned ? ' Unlocked.' : ' (' + x.progress + ')')));
      li.appendChild(t); bl.appendChild(li);
    });

    var sg = suggestions(M), sl = $('next'); sl.textContent = '';
    sg.forEach(function (x) {
      var a = el('a', 'card nx'); a.href = x.href;
      a.appendChild(el('span', 'pe', x.icon)); var b = el('span', 'pb'); b.appendChild(el('b', '', x.title)); b.appendChild(el('span', 'pn', x.text));
      a.appendChild(b); sl.appendChild(a);
    });
  }

  function init() {
    var ul = $('prefixes'); PREFIXES.forEach(function (p) { var li = el('li'); li.appendChild(el('code', '', p[0] + '*')); li.appendChild(doc.createTextNode(' ' + p[1])); ul.appendChild(li); });
    render();
    $('printBtn').addEventListener('click', function () { try { root.print(); } catch (e) { /* ignore */ } });
    var box = $('confirmBox'), ask = $('clearAsk'), msg = $('clearMsg');
    ask.addEventListener('click', function () { box.hidden = false; ask.hidden = true; $('clearNo').focus(); });
    $('clearNo').addEventListener('click', function () { box.hidden = true; ask.hidden = false; ask.focus(); });
    $('clearYes').addEventListener('click', function () {
      var n = 0;
      try { n += clearKeys(root.localStorage, PREFIXES.map(function (p) { return p[0]; })); } catch (e) { /* ignore */ }
      try { n += clearKeys(root.sessionStorage, PREFIXES.map(function (p) { return p[0]; })); } catch (e) { /* ignore */ }
      box.hidden = true; ask.hidden = false;
      msg.textContent = n ? 'Done. Removed ' + n + ' saved items from this device.' : 'There was nothing to remove.';
      render();
    });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
