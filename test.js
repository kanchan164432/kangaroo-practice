// Tests the code script and that the browser-side hash (Web Crypto PBKDF2) matches Node's. Test-only values.
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process'), crypto = require('crypto'), assert = require('assert');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kp-')); fs.copyFileSync('approve.js', path.join(tmp, 'approve.js'));
const run = (...a) => cp.spawnSync('node', ['approve.js', ...a], { cwd: tmp, encoding: 'utf8' });
const derive = async c => Buffer.from(await crypto.webcrypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 100000, salt: new TextEncoder().encode('kp-code') }, await crypto.webcrypto.subtle.importKey('raw', new TextEncoder().encode(c), 'PBKDF2', false, ['deriveBits']), 256)).toString('hex');
const read = () => JSON.parse(fs.readFileSync(path.join(tmp, 'codes.js'), 'utf8').replace(/^window\.USERS = /, '').replace(/;\s*$/, ''));
(async () => {
  assert.equal(run().status, 1);
  const r = run('--new', 'Test Kid'); assert.equal(r.status, 0);
  const shown = /: ([A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4})/.exec(r.stdout)[1], code = shown.replace(/-/g, '');
  const f = fs.readFileSync(path.join(tmp, 'codes.js'), 'utf8'), users = read(), hs = Object.keys(users);
  assert.equal(hs.length, 1); assert.equal(users[hs[0]], 'Test Kid'); assert.ok(!f.includes(code), 'code itself is not stored');
  assert.equal(hs[0], await derive(code), 'browser and node hashes agree');
  assert.notEqual(hs[0], await derive('AAAAAAAAAAAA'), 'wrong code differs');
  const r2 = run('--new', 'Second'); const c2 = /: ([A-Z2-9-]{14})/.exec(r2.stdout)[1]; assert.notEqual(c2.replace(/-/g, ''), code, 'codes are unique'); assert.equal(Object.keys(read()).length, 2);
  assert.equal(run('--remove', 'Test Kid').status, 0); assert.deepEqual(Object.values(read()), ['Second']);
  console.log('ALL TESTS PASSED');
})().catch(e => { console.error('FAIL', e); process.exit(1); });

// variants
{
  const assert = require('assert'); global.window = {}; require('./questions.js'); require('./variants.js');
  const V = window.VARIANTS, ids = new Set(V.map(v => v.id));
  assert.equal(V.length, 400); assert.equal(ids.size, 400);
  for (const q of window.QUESTIONS) assert.equal(V.filter(v => v.parent === q.id).length, 10, q.id);
  for (const v of V) { assert.equal(new Set([v.correct, ...v.wrong]).size, 5, v.id); assert.equal(v.wrong.length, 4, v.id); }
  console.log('variants OK');
}

// papers
{
  const assert = require('assert'); global.window = {}; require('./papers.js');
  const P = window.PAPERS; assert.equal(P.length, 2328);
  assert.equal(new Set(P.map(q => q.id)).size, 2328);
  for (let l = 0; l <= 5; l++) for (let k = 1; k <= (l === 0 ? 12 : 17); k++) assert.equal(P.filter(q => q.level === l && q.paper === k).length, 24, `L${l} paper ${k}`);
  for (const q of P) { assert.equal(new Set([q.correct, ...q.wrong]).size, 5, q.id); assert.ok(q.explain, q.id); }
  console.log('papers OK');
}

// practice sets: 4 per paper question, same 24 questions per paper, all distinct from the original
{
  const assert = require('assert'); global.window = {}; delete require.cache[require.resolve('./papers.js')]; require('./papers.js'); require('./practice.js');
  const O = window.PAPERS, R = window.PRACTICE; assert.equal(R.length, O.length * 4);
  assert.equal(new Set(R.map(q => q.id)).size, R.length);
  const orig = new Map(O.map(q => [`${q.level}|${q.paper}|${q.n}`, q]));
  for (const q of R) {
    const o = orig.get(`${q.level}|${q.paper}|${q.n}`); assert.ok(o, q.id); assert.notEqual(q.q, o.q, q.id + ' same text as original');
    assert.equal(new Set([q.correct, ...q.wrong]).size, 5, q.id); assert.ok(q.set >= 1 && q.set <= 4, q.id);
  }
  console.log('practice sets OK');
}

// kdf.js fallback gives the same hash as Web Crypto (used on plain HTTP, where crypto.subtle is missing)
{
  const assert = require('assert'), k = require('./kdf.js'), e = new TextEncoder();
  for (const c of ['ABCDEFGHJKLM', '23456789PQRS']) assert.equal(k.pbkdf2(e.encode(c), e.encode('kp-code'), 100000), crypto.pbkdf2Sync(c, 'kp-code', 100000, 32, 'sha256').toString('hex'));
  console.log('kdf OK');
}

// generated pages: structured data, headings, labels, links, sitemap, colour contrast, service worker (run `node gen-game-pages.js` first)
{
  const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
  const SITE = 'https://kangaroo.kanchankumari.com/';
  const gp = fs.readdirSync('games').filter(f => /\.html$/.test(f)).map(f => 'games/' + f).concat(['how-we-make-games.html', 'offline.html']);
  const hubs = require('./gen-hub-pages.js').HUBS.map(h => 'games/' + h.slug + '.html');
  assert.equal(hubs.length, 16, 'hub pages');
  const faqSeen = new Map(), exists = u => fs.existsSync(u) || (u.endsWith('/') && fs.existsSync(path.join(u, 'index.html')));
  const bad = [];
  gp.forEach(f => {
    const h = fs.readFileSync(f, 'utf8'), where = f + ': ';
    const blocks = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1])); // throws if it does not parse
    const nodes = blocks.flatMap(b => b['@graph'] || [b]), types = nodes.map(n => n['@type']);
    const url = f === 'offline.html' ? null : SITE + f;
    if (url) { assert.ok(h.includes('<link rel="canonical" href="' + url + '">'), where + 'canonical'); assert.ok(h.includes('property="og:url" content="' + url + '"'), where + 'og:url'); }
    assert.equal((h.match(/<h1[ >]/g) || []).length, 1, where + 'one h1');
    assert.ok(/<label class="gsl" for="gs">/.test(h) && h.includes('id="gs"'), where + 'labelled search box');
    assert.ok(h.includes('href="#main"') && h.includes('<main class="sm" id="main"'), where + 'skip link and main');
    assert.ok(h.includes('<footer') && h.includes('<nav aria-label="Footer">'), where + 'footer landmark');
    assert.ok(!/<img(?![^>]*\balt=)/.test(h), where + 'img alt');
    const heads = [...h.matchAll(/<h([1-6])[ >]/g)].map(m => +m[1]); heads.forEach((n, i) => { if (i) assert.ok(n <= heads[i - 1] + 1, where + 'heading order h' + heads[i - 1] + ' to h' + n); });
    if (f === 'offline.html') return;
    assert.ok(types.includes('BreadcrumbList'), where + 'BreadcrumbList');
    const isGame = /^games\//.test(f) && f !== 'games/index.html' && !hubs.includes(f);
    if (isGame) {
      const g = nodes.find(n => n['@type'] === 'VideoGame'); assert.ok(g, where + 'VideoGame');
      assert.equal(g.applicationCategory, 'Game', where); assert.equal(g.offers.price, '0', where); assert.equal(g.isAccessibleForFree, true, where); assert.equal(g.inLanguage, 'en', where);
      assert.ok(!('aggregateRating' in g) && !('review' in g), where + 'no invented ratings');
      assert.ok(types.includes('FAQPage'), where + 'FAQPage');
    }
    if (hubs.includes(f)) assert.ok(types.includes('ItemList') && types.includes('FAQPage') && types.includes('CollectionPage'), where + 'hub ld');
    nodes.filter(n => n['@type'] === 'FAQPage').forEach(n => { assert.ok(n.mainEntity.length >= (hubs.includes(f) ? 3 : 1), where + 'faq size'); n.mainEntity.forEach(q => { if (faqSeen.has(q.name) && faqSeen.get(q.name) !== f) bad.push('duplicate FAQ question "' + q.name + '" in ' + f + ' and ' + faqSeen.get(q.name)); faqSeen.set(q.name, f); }); });
    // internal links
    [...h.matchAll(/(?:href|src)="([^"#?]+)(?:[#?][^"]*)?"/g)].map(m => m[1]).filter(u => !/^(https?:|mailto:|tel:|data:|javascript:)/.test(u)).forEach(u => {
      if (!exists(path.join(path.dirname(f), u))) bad.push(f + ': broken link ' + u); });
  });
  assert.deepEqual(bad.slice(0, 5), [], 'link or FAQ problems (' + bad.length + ')');
  // sitemap: every loc is a real file, every games page and hub is listed, lastmod present and valid
  const sm = fs.readFileSync('sitemap.xml', 'utf8'), locs = [...sm.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?<\/url>/g)];
  assert.ok(locs.length > 300, 'sitemap size');
  const miss = [];
  locs.forEach(m => { assert.ok(m[1].startsWith(SITE), m[1]); assert.ok(/^\d{4}-\d\d-\d\d$/.test(m[2] || ''), 'lastmod ' + m[1]); const p = m[1].slice(SITE.length) || 'index.html'; if (!fs.existsSync(p)) miss.push(p); });
  assert.deepEqual(miss, [], 'sitemap URLs without a file');
  const listed = new Set(locs.map(m => m[1].slice(SITE.length)));
  gp.filter(f => f !== 'offline.html').forEach(f => assert.ok(listed.has(f), 'not in sitemap: ' + f));
  assert.equal(new Set(locs.map(m => m[1])).size, locs.length, 'sitemap has duplicates');
  assert.ok(!listed.has('admin.html') && !listed.has('offline.html'));
  // colour contrast (WCAG AA 4.5:1 for text, 3:1 for large text and focus rings) of the generated page CSS
  const lum = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4)); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  [['#ffffff', '#3b5bdb', 4.5, 'header text'], ['#222222', '#f4f6ff', 4.5, 'body text'], ['#666666', '#f4f6ff', 4.5, 'muted text'], ['#555555', '#ffffff', 4.5, 'card small text'], ['#1f2a6b', '#ffffff', 4.5, 'card link'],
   ['#2b3a8c', '#e9ecff', 4.5, 'fact pills'], ['#c92a2a', '#f4f6ff', 4.5, 'error text'], ['#ffffff', '#2b8a3e', 3, 'play button (large bold text)'], ['#1f2a6b', '#f4f6ff', 3, 'focus ring'], ['#ffffff', '#3b5bdb', 3, 'focus ring in header'], ['#0000ee', '#f4f6ff', 4.5, 'default link']]
    .forEach(([fg, bg, min, what]) => assert.ok(ratio(fg, bg) >= min, what + ' contrast ' + ratio(fg, bg).toFixed(2)));
  // service worker: parses, has a version and never handles POST or cross-origin requests
  const sw = fs.readFileSync('sw.js', 'utf8'); new vm.Script(sw);
  assert.ok(/const VERSION = '[^']+'/.test(sw) && sw.includes("r.method !== 'GET'") && sw.includes('u.origin !== location.origin'), 'sw rules');
  assert.ok(sw.includes('offline.html') && fs.existsSync('offline.html'), 'offline page');
  const yml = fs.readFileSync('.github/workflows/pages.yml', 'utf8');
  ['how-we-make-games.html', 'offline.html', 'sw.js', 'sitemap.xml', 'site.css', 'music.js', 'music.css', 'art.js'].forEach(f => assert.ok(yml.includes(f), 'pages.yml copies ' + f));
  console.log('generated pages OK: ' + gp.length + ' pages, ' + hubs.length + ' hubs, ' + faqSeen.size + ' unique FAQ questions, ' + locs.length + ' sitemap URLs');
}
