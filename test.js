// Tests the approve script and that the browser-side hash (Web Crypto PBKDF2) matches Node's. Test-only values.
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process'), crypto = require('crypto'), assert = require('assert');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kp-')); fs.copyFileSync('approve.js', path.join(tmp, 'approve.js'));
const run = (...a) => cp.spawnSync('node', ['approve.js', ...a], { cwd: tmp, encoding: 'utf8' });
const derive = async (id, pw) => { const key = await crypto.webcrypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  return Buffer.from(await crypto.webcrypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 100000, salt: new TextEncoder().encode('kp:' + id) }, key, 256)).toString('hex'); };
(async () => {
  const h = await derive('kid_1', 'correct horse');
  assert.equal(h, crypto.pbkdf2Sync('correct horse', 'kp:kid_1', 100000, 32, 'sha256').toString('hex'), 'browser and node hashes agree');
  assert.equal(run('bad request').status, 1); assert.equal(run('Kid@x.com:' + h).status, 1, 'emails rejected');
  assert.equal(run(`kid_1:${h}`).status, 0);
  const f = fs.readFileSync(path.join(tmp, 'codes.js'), 'utf8'), users = JSON.parse(f.replace(/^window\.USERS = /, '').replace(/;\s*$/, ''));
  assert.equal(users.kid_1, h); assert.ok(!f.includes('correct horse'), 'password not stored');
  assert.notEqual(users.kid_1, await derive('kid_1', 'wrong password'), 'wrong password differs');
  assert.notEqual(users.kid_1, await derive('kid_2', 'correct horse'), 'salted by login ID');
  assert.equal(run('--remove', 'kid_1').status, 0); assert.deepEqual(JSON.parse(fs.readFileSync(path.join(tmp, 'codes.js'), 'utf8').replace(/^window\.USERS = /, '').replace(/;\s*$/, '')), {});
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
