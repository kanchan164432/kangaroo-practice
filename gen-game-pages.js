// Builds games/<slug>.html for every Fun Zone game plus games/index.html.
// Usage: node gen-game-pages.js [--list]
// Games are found by loading the kids_*.js files in a Node vm with a stub browser (they only register
// entries into window.KG at load time), plus the built-in 3-5 list in kids.html and BASE in kids2.js.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = __dirname;
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

const BANDS = [
  { id: 0, label: '0 to 2', age: 'ages 0 to 2', title: 'Ages 0 to 2' },
  { id: 1, label: '3 to 5', age: 'ages 3 to 5', title: 'Ages 3 to 5' },
  { id: 2, label: '6 to 8', age: 'ages 6 to 8', title: 'Ages 6 to 8' },
  { id: 3, label: '9 to 12', age: 'ages 9 to 12', title: 'Ages 9 to 12' },
  { id: 4, label: '13 to 14', age: 'ages 13 to 14', title: 'Ages 13 to 14' },
  { id: 5, label: '15 to 99', age: 'ages 15 and up', title: 'Ages 15 and up' },
  { id: 6, label: 'Board games', age: 'any age', title: 'Board games (any age)' }];

// same cleaning as kids_z.js so deep links match the registry names
const clean = t => (t || '').replace(/[^\p{L}\p{N} .'-]/gu, ' ').trim().replace(/\s+/g, ' ').slice(0, 30);

function loadGames() {
  const deep = () => { const f = function () {}; const p = new Proxy(f, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : (k === 'length' ? 0 : p), apply: () => p, construct: () => p, set: () => true }); return p; };
  const D = deep(), win = { KG: {} };
  const ctx = { COLORS: ['#ff6b6b', '#ff9f43', '#feca57', '#1dd1a1', '#48dbfb', '#5f7dff', '#c56cf0', '#ff6fb5'], window: win, document: D,
    localStorage: { getItem: () => null, setItem() {} }, sessionStorage: { getItem: () => null, setItem() {} }, navigator: {}, location: { hash: '', search: '' },
    console: { log() {}, warn() {}, error() {} }, setTimeout() {}, setInterval() {}, clearTimeout() {}, clearInterval() {}, requestAnimationFrame() {}, addEventListener() {},
    matchMedia: () => D, speechSynthesis: D, Math, Date, JSON, Array, Object, String, Number, Set, Map };
  Object.assign(win, ctx); win.window = win; vm.createContext(ctx);
  fs.readdirSync(ROOT).filter(f => /^kids_([a-y]|new|n[1-6])\.js$/.test(f)).sort().forEach(f => {
    try { vm.runInContext(rd(f), ctx, { filename: f, timeout: 3000 }); } catch (e) { throw new Error('could not load ' + f + ': ' + e.message); } });
  const list = [];
  const add = (b, e, n, s) => list.push({ band: b, emoji: String(e).trim(), name: String(n).trim(), sub: String(s).trim() });
  // band 1 built-ins live in kids.html menu()
  const kh = rd('kids.html'); const m1 = kh.slice(kh.indexOf('function menu()'), kh.indexOf('function abc()'));
  const builtin = []; m1.replace(/data-go="[^"]+">(\S+)\s+([^<]+)<small>([^<]*)<\/small>/g, (_, e, n, s) => builtin.push([e, n, s]));
  // BASE in kids2.js (bands 2 and 3)
  const k2 = rd('kids2.js'); const base = { 2: [], 3: [] };
  const bs = k2.slice(k2.indexOf('const BASE'), k2.indexOf('// ---------- helpers'));
  let cur = 2; bs.split('\n').forEach(l => { if (/^\s*3: \[/.test(l)) cur = 3; l.replace(/\['([^']*)',\s*'([^']*)',\s*'([^']*)'/g, (_, e, n, s) => base[cur].push([e, n, s])); });
  for (let b = 0; b <= 6; b++) {
    (b === 1 ? builtin : base[b] || []).forEach(x => add(b, x[0], x[1], x[2]));
    ((win.KG || {})[b] || []).forEach(x => add(b, x[0], x[1], x[2]));
  }
  return list;
}


// ---------- text for kids_rules.js (the how-to-play help) ----------
function loadRules() {
  const R = []; rd('kids_rules.js').replace(/^\s+\['([^']*)', '((?:[^'\\]|\\.)*)'\]/gm, (m, k, t) => { R.push([k, t.replace(/\\'/g, "'")]); });
  return R;
}
const rulesFor = (R, name) => { // longest rule key that matches the start of a word in the name wins
  const n = name.toLowerCase(); let best = null;
  R.forEach(r => { if (new RegExp('\\b' + r[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(n) && (!best || r[0].length > best[0].length)) best = r; });
  return best && best[1];
};

// ---------- helpers ----------
const SITE = 'https://kangaroo.kanchankumari.com/';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = n => n.toLowerCase().replace(/×/g, 'x').replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const FREE = { '@type': 'Offer', price: '0', priceCurrency: 'USD', availability: 'https://schema.org/InStock' };
const BSLUG = ['ages-0-2', 'ages-3-5', 'ages-6-8', 'ages-9-12', 'ages-13-14', 'ages-15-plus', 'board-games'];
const AGE_SHORT = ['ages 0-2', 'ages 3-5', 'ages 6-8', 'ages 9-12', 'ages 13-14', 'ages 15+', 'all ages'];
const AGE_LONG = ['ages 0 to 2', 'ages 3 to 5', 'ages 6 to 8', 'ages 9 to 12', 'ages 13 to 14', 'ages 15 and up', 'all ages'];
const AGES = [[0, 2], [3, 5], [6, 8], [9, 12], [13, 14], [15, null], [null, null]];
const TYPE_LABEL = { tiny: 'Play and explore', learn: 'Early learning', maths: 'Maths', words: 'Words and spelling', memory: 'Memory', logic: 'Logic and puzzle', arcade: 'Arcade', board: 'Board game', cards: 'Card game', creative: 'Creative play', quiz: 'Quiz', puzzle: 'Puzzle' };
const BAND_INTRO = [
  'Cause-and-effect play for the very youngest: tap, bang and watch things happen. No scores, nothing to lose.',
  'Early learning for pre-schoolers: letters, numbers, shapes, colours and animals with spoken help, plus a few simple puzzles.',
  'Maths, spelling, memory and classic arcade games for early readers, with plenty of quick wins.',
  'Mental maths, logic puzzles, word games and bigger arcade and strategy games for upper primary and middle school.',
  'Harder puzzles and maths such as algebra, prime factors, Sudoku and Minesweeper for teenagers.',
  'Expert puzzles for anyone: big Sudoku, logic puzzles, calculus and binary questions and card patience.',
  'Classic two-player and versus-the-computer games that work for any age, from Ludo and Snakes and Ladders to Chess.'];

// ---------- shared page shell (also used by gen-hub-pages.js for the hub, trust and offline pages) ----------
// o.base is the path back to the site root: '../' for pages in games/ (default), '' for root pages.
function pageHead(o) {
  const B = o.base === undefined ? '../' : o.base;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)}</title><meta property="og:site_name" content="Kangaroo Corner"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${o.url}"><meta property="og:image" content="${SITE}og-image.png?v=2"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(o.title)}"><meta name="twitter:description" content="${esc(o.desc)}"><meta name="twitter:image" content="${SITE}og-image.png?v=2">
<meta name="description" content="${esc(o.desc)}">
<meta name="theme-color" content="#3b5bdb">${o.noindex ? '\n<meta name="robots" content="noindex">' : ''}
<link rel="canonical" href="${o.url}">
<link rel="icon" href="${B}icon-192.png" type="image/png"><link rel="manifest" href="${B}manifest.webmanifest">${o.prefetch ? '\n<link rel="prefetch" href="' + o.prefetch + '">' : ''}
<link rel="stylesheet" href="${B}site.css">
<style>
.skip{position:absolute;left:-9999px;top:0;background:#fff;color:#1f2a6b;padding:12px 18px;font-weight:700;z-index:100}.skip:focus{left:8px;top:8px}
:focus-visible{outline:3px solid #1f2a6b;outline-offset:2px}.sh :focus-visible{outline-color:#fff}
.sh{background:#3b5bdb}.sh nav{display:contents}.bad-t{color:#c92a2a}
.sh a,.sf a{display:inline-flex;align-items:center;min-height:48px}
.crumbs{margin:4px 0 0;font-size:.95em}.crumbs a{display:inline-flex;align-items:center;min-height:48px;padding:0 4px}
.play{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;max-width:440px;min-height:72px;margin:18px 0;font-size:clamp(24px,7vw,32px);font-weight:800;background:#2b8a3e;color:#fff;text-decoration:none;border-radius:20px;box-shadow:0 5px 0 #1b5e2b}
.play:hover,.play:focus{background:#237032}
.facts{display:flex;flex-wrap:wrap;gap:8px;padding:0;list-style:none;margin:8px 0}.facts li{background:#e9ecff;color:#2b3a8c;border-radius:20px;padding:6px 14px}
.tips li{margin:.4em 0}
.links{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;padding:0;list-style:none;margin:10px 0}
.links a{display:flex;align-items:center;gap:8px;min-height:56px;padding:8px 12px;background:#fff;border-radius:14px;box-shadow:0 2px 6px #0002;color:#1f2a6b;text-decoration:none;font-weight:600}
.links a:hover,.links a:focus{box-shadow:0 3px 10px #0004}
.links small{display:block;font-weight:400;color:#555;font-size:.82em}.links .em{font-size:26px;line-height:1}
.ladder li,.dl li{margin:.4em 0}.faq h3{font-size:1.05em;margin:.9em 0 .2em}.faq p{margin:.2em 0}.parent{background:#f4f6ff;border-left:5px solid #5f7dff;padding:8px 12px;border-radius:8px}
.gsw{max-width:860px;margin:10px auto 0;padding:0 14px}.gsl{display:block;font-weight:700;margin-bottom:4px}.gsw input{width:100%;box-sizing:border-box;min-height:48px;font-size:1.05em;padding:8px 14px;border:2px solid #3b5bdb;border-radius:14px}
.nav2 a{display:inline-flex;align-items:center;min-height:48px;margin-right:14px}
</style>${o.ld ? '\n<script type="application/ld+json">' + JSON.stringify(o.ld).replace(/</g, '\\u003c') + '</script>' : ''}</head>
<body>
<a class="skip" href="#main">Skip to main content</a>
<header class="sh"><nav aria-label="Main sections"><a class="brand" href="${B}index.html">🦘 Kangaroo Corner</a><a href="${B}kids.html">🎮 Fun Zone</a><a href="${B}study.html">📚 Study</a><a href="${B}tools.html">🧮 Tools</a><a href="${B}coding.html">💻 Coding</a><a href="${B}create.html">🎨 Create</a></nav></header>
<div class="gsw" role="search"><label class="gsl" for="gs">🔍 Search all games</label><input id="gs" type="search" placeholder="Type a game, like chess or snake" autocomplete="off"><ul class="links" id="gsr" aria-live="polite"></ul></div>
<main class="sm" id="main" tabindex="-1">
`;
}
function pageFoot(B) {
  const G = B === '' ? 'games/' : '';
  return `
</main>
<footer class="sf"><nav aria-label="Footer"><a href="${B}index.html">All sections</a><a href="${B}games/index.html">All games</a><a href="${B}how-we-make-games.html">How we make games</a><a href="${B}about.html">About</a><a href="${B}popular.html">Most played</a><a href="${B}privacy.html">Privacy</a><a href="${B}contact.html">Contact</a></nav></footer>
<script defer src="${G}search-index.js"></script><script defer src="${G}gamesearch.js"></script><script defer src="${B}config.js"></script><script defer src="${B}stats.js"></script>
<script defer src="${B}translate-widget.js"></script>
<script>if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('${B}sw.js').catch(function(){})</script></body></html>
`;
}

function build(write) {
  const list = loadGames(), C = require('./gen-game-content.js'), R = loadRules(), XG = require('./gen-game-extra.js');
  const count = {}; list.forEach(g => count[g.name] = (count[g.name] || 0) + 1);
  const used = new Set(), qCount = {};
  list.forEach(g => {
    const c = C[g.name + '@' + g.band] || C[g.name]; if (!c) throw new Error('no content for ' + g.name);
    g.type = c[0]; g.intro = c[1]; g.how = c[2] || rulesFor(R, g.name); g.tips = c[3];
    if (!g.how) throw new Error('no how-to-play text for ' + g.name);
    g.slug = slugify(g.name) + (count[g.name] > 1 ? '-' + BSLUG[g.band] : '');
    if (used.has(g.slug)) throw new Error('duplicate slug ' + g.slug); used.add(g.slug);
    if (count[g.name] > 1) { // same name in several age lists: make each page say which entry it is
      g.intro += ` This page covers the ${AGE_LONG[g.band]} entry, which the Fun Zone menu describes as "${g.sub.replace(/[.!\s]+$/, '')}".`;
      g.how += ` Stars and stickers for the ${AGE_LONG[g.band]} entry are counted on their own, separate from the other age lists.`;
    }
    g.x = XG.get(g.name, g.band); if (!g.x) throw new Error('no extra content for ' + g.name + '@' + g.band);
    g.x.f.forEach(q => qCount[q[0]] = (qCount[q[0]] || 0) + 1);
    g.path = 'games/' + g.slug + '.html'; g.url = SITE + g.path;
    g.link = '../kids.html#play=' + encodeURIComponent(g.band + '|' + clean(g.name));
    g.sub = g.sub.replace(/[.!\s]+$/, '');
  });
  const head = pageHead, foot = pageFoot('../');
  const crumbLd = items => ({ '@type': 'BreadcrumbList', itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: x[1] })) });
  const files = {};
  const hubHtml = hs => hs.length ? `<h2>Game collections</h2>
<p class="nav2">${hs.map(h => `<a href="${h.slug}.html">${h.emoji} ${esc(h.h1)}</a>`).join(' ')}</p>
` : '';
  const ARC = require('./gen-arcade-data.js').map(a => ({ slug: 'arcade-' + a[0], name: a[1], emoji: a[2], tab: a[3], type: a[4], intro: a[5], how: a[6], tips: a[7], parent: a[8], faq: a[9], hash: a[0] }));
  const HUB = require('./gen-hub-pages.js').buildHubs({ list, ARC, SITE, head, foot, crumbLd });
  Object.assign(files, HUB.files);
  const MORE = require('./gen-game-more.js');
  const moreHtml = nm => { const m = MORE[nm]; if (!m) return '';
    return `<h2>${esc(nm)} rules in detail</h2>
<ol class="ladder">${m.r.map(t => `<li>${esc(t)}</li>`).join('')}</ol>
<h2>A little history</h2>
<p>${esc(m.h)}</p>
` + (m.o ? `<h2>Play ${esc(nm)} with a friend online</h2>
<p>You can play ${esc(nm)} against a friend on another phone, tablet or computer. One player taps the online button in the game and shares a short 4-letter code, and the other types it in on the <a href="../friends.html">Play with Friends</a> page. There is no sign-up, no chat and no names, only the moves are shared, and the code stops working after about three hours.</p>
` : ''); };

  list.forEach((g, gi) => {
    const nm = g.name, ageS = AGE_SHORT[g.band], ageL = AGE_LONG[g.band];
    const titles = [`${nm}: free online game (${ageS}) | Kangaroo Corner`, `${nm}: free game (${ageS}) | Kangaroo Corner`, `${nm} (${ageS}) | Kangaroo Corner`];
    const title = titles.find(t => t.length <= 64); if (!title) throw new Error('title too long: ' + nm);
    const descs = [`Play ${nm} free online (${ageS}). ${g.sub}. How to play, tips and similar games. No ads, no sign-up.`, `Play ${nm} free online (${ageS}). ${g.sub}. How to play and tips. No ads.`, `Play ${nm} free online (${ageS}). ${g.sub}. No ads.`];
    const desc = descs.find(t => t.length <= 158); if (!desc) throw new Error('desc too long: ' + nm);
    // similar games: same type first, nearest age band first, rotated a little so pages do not all list the same games
    const pool = list.filter(x => x !== g && x.name !== g.name && x.type === g.type).sort((a, b) => Math.abs(a.band - g.band) - Math.abs(b.band - g.band) || a.name.localeCompare(b.name));
    let sim = pool.slice(0, 4); const rest = pool.slice(4);
    for (let k = 0; k < 2 && rest.length; k++) sim.push(rest[(gi * 7 + k * 5) % rest.length]);
    sim = sim.filter((x, i, a) => a.indexOf(x) === i);
    if (sim.length < 4) list.filter(x => x !== g && x.name !== g.name && x.band === g.band && !sim.includes(x)).slice(0, 4 - sim.length).forEach(x => sim.push(x));
    const others = list.filter(x => x !== g && x.name === g.name);
    const bl = list.filter(x => x.band === g.band), bi = bl.indexOf(g), nb = [bl[bi - 1], bl[bi + 1]].filter(Boolean).map(x => x.name);
    const near = nb.length ? 'next to ' + nb.map(esc).join(' and ') : 'in its own list';
    const age = AGES[g.band];
    const game = { '@type': 'VideoGame', '@id': g.url + '#game', name: nm, description: g.intro, url: g.url, image: SITE + 'og-image.png?v=2', inLanguage: 'en', isAccessibleForFree: true, gamePlatform: 'Web browser', applicationCategory: 'Game', operatingSystem: 'Any (runs in a web browser)', offers: FREE,
      publisher: { '@type': 'Organization', name: 'Kangaroo Corner', url: SITE }, potentialAction: { '@type': 'PlayAction', target: SITE + 'kids.html#play=' + encodeURIComponent(g.band + '|' + clean(g.name)) } };
    if (age[0] !== null) game.typicalAgeRange = age[0] + '-' + (age[1] === null ? '' : age[1]);
    if (age[0] !== null) game.audience = Object.assign({ '@type': 'PeopleAudience', suggestedMinAge: age[0] }, age[1] !== null ? { suggestedMaxAge: age[1] } : {});
    const xs = g.x, faq = xs.f.map(q => [qCount[q[0]] > 1 ? q[0].replace(/\?$/, '') + (q[0].includes(nm) ? '' : ' in ' + nm) + (count[nm] > 1 ? ' (' + ageS + ')' : '') + '?' : q[0], q[1]]); // questions must be unique across pages
    if (others.length) { const mine = (XG.BANDINFO[nm] || {})[g.band]; if (!mine) throw new Error('no band info for ' + nm + '@' + g.band); faq.push([`How is the ${ageL} version of ${nm} different from the other ages?`, mine + ' ' + others.map(o => 'The ' + AGE_LONG[o.band] + ' page is at ' + o.slug + '.html.').join(' ')]); }
    const faqLd = { '@type': 'FAQPage', mainEntity: faq.map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) };
    const ld = { '@context': 'https://schema.org', '@graph': [game, faqLd, crumbLd([['Kangaroo Corner', SITE], ['Fun Zone', SITE + 'kids.html'], ['All games', SITE + 'games/index.html'], [nm, g.url]])] };
    const tips = g.tips.map(t => `<li>${esc(t)}</li>`).join('');
    const otherHtml = others.length ? `<h2>${esc(nm)} for other ages</h2>
<p>The Fun Zone has more than one ${esc(nm)} game. This page is for ${ageL}, where it sits ${near}. ${esc((XG.BANDINFO[nm] || {})[g.band] || '')} You can also open ${others.map(o => `<a href="${o.slug}.html">${esc(nm)} for ${AGE_LONG[o.band]}</a>`).join(', ')}.</p>
` : '';
    const body = `<nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> › <a href="../kids.html">Fun Zone</a> › <a href="index.html">All games</a> › <span aria-current="page">${esc(nm)}</span></nav>
<h1>${g.emoji} ${esc(nm)}</h1>
<p class="lead">${esc(g.intro)}</p>
<a class="play" href="${g.link}" aria-label="Play ${esc(nm)} now">▶ Play now</a>
<noscript><p class="bad-t">The game needs JavaScript. Please turn it on in your browser.</p></noscript>
<ul class="facts" aria-label="Game facts"><li>Age: ${ageL}</li><li>${TYPE_LABEL[g.type]}</li><li>Free, no ads, no sign-up</li></ul>

<h2>How to play ${esc(nm)}</h2>
<p>${esc(g.how)}</p>

<h2>What ${esc(nm)} builds</h2>
<ul class="tips">${xs.s.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
<p class="parent"><strong>Parents:</strong> ${esc(xs.p)}</p>

<h2>Tips</h2>
<ul class="tips">${tips}</ul>

<h2>Strategy guide</h2>
<ul class="tips">${xs.t.map(t => `<li>${esc(t)}</li>`).join('')}</ul>

${moreHtml(nm)}<h2>Ways to play it better each time</h2>
<ol class="ladder">${xs.l.map(t => `<li>${esc(t)}</li>`).join('')}</ol>

<h2>Questions about ${esc(nm)}</h2>
<div class="faq">${faq.map(q => `<h3>${esc(q[0])}</h3><p>${esc(q[1])}</p>`).join('')}</div>

${otherHtml}<h2>Similar games</h2>
<ul class="links">${sim.map(x => `<li><a href="${x.slug}.html"><span class="em" aria-hidden="true">${x.emoji}</span><span>${esc(x.name)}<small>${AGE_SHORT[x.band]}: ${esc(x.sub)}</small></span></a></li>`).join('')}</ul>

${hubHtml(HUB.hubsOf(nm))}<h2>More to explore</h2>
<p class="nav2"><a href="index.html">All Fun Zone games by age</a> <a href="../kids.html">Fun Zone home</a> <a href="../study.html">Study: flash cards and quizzes</a> <a href="../index.html">Kangaroo Corner home</a></p>
<p class="muted">Your stars and stickers stay on this device only. Nothing is sent anywhere when you play.</p>`;
    files[g.path] = head({ title, desc, url: g.url, ld, prefetch: '../kids.html' }) + body + foot;
    g.title = title; g.desc = desc;
  });

  // ---------- Brain Arcade pages ----------
  ARC.forEach((a, ai) => {
    a.path = 'games/' + a.slug + '.html'; a.url = SITE + a.path; a.link = '../arcade.html#' + a.hash;
    const title = `${a.name}: free Brain Arcade game | Kangaroo Corner`, desc = `Play ${a.name} free online. ${a.intro.replace(/\.$/, '')}. No ads, no sign-up.`.slice(0, 158);
    const sim = ARC.filter(x => x !== a).sort((x, y) => (x.type === a.type ? -1 : 0) - (y.type === a.type ? -1 : 0) || ((ARC.indexOf(x) - ai + 12) % 12) - ((ARC.indexOf(y) - ai + 12) % 12)).slice(0, 4);
    const faqLd = { '@type': 'FAQPage', mainEntity: a.faq.map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) };
    const game = { '@type': 'VideoGame', '@id': a.url + '#game', name: a.name, description: a.intro, url: a.url, image: SITE + 'og-image.png?v=2', inLanguage: 'en', isAccessibleForFree: true, gamePlatform: 'Web browser', applicationCategory: 'Game', operatingSystem: 'Any (runs in a web browser)', offers: FREE, publisher: { '@type': 'Organization', name: 'Kangaroo Corner', url: SITE }, potentialAction: { '@type': 'PlayAction', target: SITE + 'arcade.html#' + a.hash } };
    const ld = { '@context': 'https://schema.org', '@graph': [game, faqLd, crumbLd([['Kangaroo Corner', SITE], ['All games', SITE + 'games/index.html'], [a.name, a.url]])] };
    files[a.path] = head({ title, desc, url: a.url, ld }) + `<nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> › <a href="index.html">All games</a> › <span aria-current="page">${esc(a.name)}</span></nav>
<h1>${a.emoji} ${esc(a.name)}</h1>
<p class="lead">${esc(a.intro)}</p>
<a class="play" href="${a.link}" aria-label="Play ${esc(a.name)} now">▶ Play now</a>
<noscript><p class="bad-t">The game needs JavaScript. Please turn it on in your browser.</p></noscript>
<ul class="facts" aria-label="Game facts"><li>Brain Arcade</li><li>${esc(a.type)}</li><li>Free, no sign-up</li></ul>

<h2>How to play ${esc(a.name)}</h2>
<p>${esc(a.how)}</p>

<h2>Tips</h2>
<ul class="tips">${a.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
<p class="parent"><strong>Parents:</strong> ${esc(a.parent)}</p>

<h2>Questions about ${esc(a.name)}</h2>
<div class="faq">${a.faq.map(q => `<h3>${esc(q[0])}</h3><p>${esc(q[1])}</p>`).join('')}</div>

<h2>More Brain Arcade games</h2>
<ul class="links">${sim.map(x => `<li><a href="${x.slug}.html"><span class="em" aria-hidden="true">${x.emoji}</span><span>${esc(x.name)}<small>${esc(x.type)}</small></span></a></li>`).join('')}</ul>

${hubHtml(HUB.hubsOf(a.name, a.slug))}<h2>More to explore</h2>
<p class="nav2"><a href="index.html">All games</a> <a href="../arcade.html">Brain Arcade home</a> <a href="../kids.html">Fun Zone</a> <a href="../index.html">Kangaroo Corner home</a></p>
<p class="muted">Your scores stay on this device only. Nothing is sent anywhere when you play.</p>` + foot;
  });
  const total = list.length + ARC.length;
  files['games/search-index.js'] = 'window.GAME_INDEX=' + JSON.stringify(list.map(g => [g.name, g.emoji, g.slug + '.html', AGE_SHORT[g.band] + ': ' + g.sub, 'kids.html#play=' + encodeURIComponent(g.band + '|' + clean(g.name))]).concat(ARC.map(a => [a.name, a.emoji, a.slug + '.html', 'Brain Arcade: ' + a.type, 'arcade.html#' + a.hash]))) + ';\n';

  // ---------- index ----------
  const idxUrl = SITE + 'games/index.html';
  const idxTitle = `All Fun Zone Games: ${total} Free Online Games | Kangaroo Corner`;
  const idxDesc = `Browse all ${total} free games by age, including the Brain Arcade: toddler play, early learning, maths, puzzles, arcade and board games. No ads and no sign-up.`;
  const idxLd = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', '@id': idxUrl + '#page', name: 'All Fun Zone games', url: idxUrl, description: idxDesc, inLanguage: 'en', isAccessibleForFree: true,
      mainEntity: { '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: g.url, name: g.name })) } },
    crumbLd([['Kangaroo Corner', SITE], ['Fun Zone', SITE + 'kids.html'], ['All games', idxUrl]])] };
  const bandHtml = BANDS.map(b => {
    const gs = list.filter(g => g.band === b.id);
    return `<h2 id="${BSLUG[b.id]}">${b.title} <span class="muted">(${gs.length} games)</span></h2>
<p>${BAND_INTRO[b.id]}</p>
<ul class="links">${gs.map(g => `<li><a href="${g.slug}.html"><span class="em" aria-hidden="true">${g.emoji}</span><span>${esc(g.name)}<small>${esc(g.sub)}</small></span></a></li>`).join('')}</ul>`;
  }).join('\n');
  const jump = BANDS.map(b => `<a class="pill" style="display:inline-flex;align-items:center;min-height:48px;text-decoration:none" href="#${BSLUG[b.id]}">${esc(b.id === 6 ? 'Board games' : AGE_SHORT[b.id].replace('ages ', ''))}</a>`).join(' ');
  files['games/index.html'] = head({ title: idxTitle, desc: idxDesc, url: idxUrl, ld: idxLd }) + `<nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> › <a href="../kids.html">Fun Zone</a> › <span aria-current="page">All games</span></nav>
<h1>🎮 All Fun Zone games</h1>
<p class="lead">${total} free games for every age, from tap-and-play for toddlers to chess and calculus puzzles. Pick an age group, open a game page to read how it works, then press Play now.</p>
<p><a class="play" href="../kids.html">▶ Open the Fun Zone</a></p>
<p class="row" aria-label="Jump to an age group">${jump}</p>
<p>Each game has its own page with the rules in plain words and a few tips. Playing happens inside the Fun Zone, so scores, stars and stickers are saved together in your own browser. There are no adverts, nothing to buy and no account to make.</p>
<h2 id="collections">Game collections</h2>
<p>Hand-picked collections by topic and age.</p>
<ul class="links">${HUB.HUBS.map(h => `<li><a href="${h.slug}.html"><span class="em" aria-hidden="true">${h.emoji}</span><span>${esc(h.h1)}<small>${h.items.length} games</small></span></a></li>`).join('')}</ul>
${bandHtml}
<h2 id="arcade">Brain Arcade <span class="muted">(${ARC.length} games)</span></h2>
<p>Quick skill games from the Brain Arcade: maths, letters, memory and reflexes.</p>
<ul class="links">${ARC.map(a => `<li><a href="${a.slug}.html"><span class="em" aria-hidden="true">${a.emoji}</span><span>${esc(a.name)}<small>${esc(a.type)}</small></span></a></li>`).join('')}</ul>
<h2>Other things to do here</h2>
<p class="nav2"><a href="../kids.html">Fun Zone home</a> <a href="../study.html">Study: flash cards and quizzes</a> <a href="../tools.html">Online calculators</a> <a href="../coding.html">Coding</a> <a href="../popular.html">Most played games</a> <a href="../how-we-make-games.html">How our games are made</a> <a href="../index.html">Kangaroo Corner home</a></p>` + foot;
  const HP = require('./gen-hub-pages.js'), root = { SITE, crumbLd, head: pageHead, foot: pageFoot('') };
  files['how-we-make-games.html'] = HP.buildTrust(root);
  files['offline.html'] = HP.buildOffline(root);
  return { files, list };
}

function main() {
  const { files, list } = build();
  const dir = path.join(ROOT, 'games'); fs.mkdirSync(dir, { recursive: true });
  // remove pages from an earlier run that no longer have a game
  fs.readdirSync(dir).filter(f => /\.html$/.test(f) && !files['games/' + f]).forEach(f => fs.unlinkSync(path.join(dir, f)));
  Object.keys(files).forEach(p => fs.writeFileSync(path.join(ROOT, p), files[p]));
  const mArg = process.argv.find(a => a.startsWith('--manifest='));
  const paths = Object.keys(files).sort((a, b) => a === 'games/index.html' ? -1 : b === 'games/index.html' ? 1 : a.localeCompare(b));
  if (mArg) fs.writeFileSync(mArg.slice(11), paths.join('\n') + '\n');
  console.log('games: ' + list.length + ', pages written: ' + paths.length);
  require('./gen-sitemap.js').write();
}

if (require.main === module) {
  if (process.argv.includes('--list')) { const g = loadGames(); console.log(g.length); g.forEach(x => console.log(x.band + '|' + x.emoji + '|' + x.name + '|' + x.sub)); }
  else main();
}
module.exports = { loadGames, clean, BANDS, build };
