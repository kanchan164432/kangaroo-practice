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
