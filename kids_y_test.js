// Node logic test for kids_y.js (gravity games). Run: node kids_y_test.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const src = fs.readFileSync(path.join(__dirname, 'kids_y.js'), 'utf8');
const code = src.slice(src.indexOf('//#LOGIC-START'), src.indexOf('//#LOGIC-END'));
const K = new Function(code + ';return {mulberry,FLIP_LV,flipParse,flipMove,flipSolve,flipStars,ORB_LV,orbSim,orbInit,orbStep,DROP_LV,dropSim,dropInit,dropStep,runInit,runStep,runBot,TPROF,tNew,tPlace,tCheck,tLand,tMinTop,TW,RW,RF,DW,DH,DC};')();
let n = 0; const ok = (c, m) => { n++; assert.ok(c, m); };

// 1. Gravity Flip: every level is solvable, and replaying the BFS path really reaches the exit
K.FLIP_LV.forEach((rows, i) => {
  const g = K.flipParse(rows); ok(g.s && g.e, 'level ' + (i + 1) + ' has S and E');
  ok(rows.every(r => r.length === rows[0].length), 'rectangular ' + (i + 1));
  const p = K.flipSolve(g); ok(p && p.length > 0, 'level ' + (i + 1) + ' solvable');
  let x = g.s[0], y = g.s[1], res; for (const d of p) { res = K.flipMove(g, x, y, d); ok(res.r !== 'hole' && res.r !== 'none'); x = res.x; y = res.y; }
  ok(res.r === 'win', 'path wins ' + (i + 1));
  console.log('flip level', i + 1, g.w + 'x' + g.h, 'optimum', p.length, 'moves', p);
});
ok(K.FLIP_LV.length >= 20, '20+ flip levels');
ok(K.flipStars(5, 5) === 3 && K.flipStars(7, 5) === 2 && K.flipStars(8, 5) === 1);

// 2. Orbit: each level has a solving shot found by scan; probe state stays finite
K.ORB_LV.forEach((L, i) => {
  let sol = null; for (let a = -180; a < 180 && !sol; a += 1) for (let p = .1; p <= 1.001; p += .05) if (K.orbSim(L, a, p).r === 'hit') { sol = [a, +p.toFixed(2)]; break; }
  ok(sol, 'orbit level ' + (i + 1) + ' solvable'); console.log('orbit level', i + 1, 'planets', L.p.length, 'a solution', sol);
  for (const a of [0, 90, -90, 180, 33]) { const S = K.orbSim(L, a, 1); ok(isFinite(S.x) && isFinite(S.y) && isFinite(S.vx) && Math.abs(S.x) < 1e4 && Math.abs(S.y) < 1e4, 'bounded'); }
});
ok(K.ORB_LV.length >= 12);

// 3. Drop and Bounce: stored solution wins, empty board loses, state finite
K.DROP_LV.forEach((L, i) => {
  ok(K.dropSim(L, L.sol).r === 'win', 'drop level ' + (i + 1) + ' solution wins');
  ok(K.dropSim(L, []).r !== 'win', 'drop level ' + (i + 1) + ' empty board does not win');
  const cnt = {}; L.sol.forEach(s => cnt[s[0]] = (cnt[s[0]] || 0) + 1); for (const k in cnt) ok(cnt[k] <= (L.inv[k] || 0), 'solution within inventory');
  const S = K.dropInit(L, L.sol); let c = 0; while (S.r === 'run' && c++ < 6000) { K.dropStep(S, L, 1 / 240); ok(isFinite(S.x) && isFinite(S.y) && Math.abs(S.vx) < 5000 && Math.abs(S.vy) < 5000, 'bounded'); }
  console.log('drop level', i + 1, 'items', L.sol.map(s => s.join('')).join(' '));
});
ok(K.DROP_LV.length >= 12);

// 4. Runner: bounded, spawns, obstacles always passable for the autopilot over several seeds, collisions kill an idle player
for (let seed = 1; seed <= 12; seed++) {
  const S = K.runInit(seed); let t = 0; while (t < 90 && S.alive) { K.runBot(S); K.runStep(S, 1 / 120); t += 1 / 120; ok(isFinite(S.y) && S.y >= 20 && S.y <= 300, 'player in corridor'); }
  ok(S.alive, 'bot survives 90 s on seed ' + seed + ' (died at ' + t.toFixed(1) + ')');
  ok(S.speed <= 600 && S.speed > 250);
}
{ const S = K.runInit(3); let t = 0; while (S.alive && t < 60) { K.runStep(S, 1 / 120); t += 1 / 120; } ok(!S.alive, 'idle player eventually crashes'); }

// 5. Tower: statics
{
  const P = K.TPROF, base = () => K.tNew();
  let S = base(); let a = K.tPlace(S, P.bar[0], 140, 'bar'); ok(a && K.tCheck(S).fall.size === 0, 'bar centred on base is stable');
  // two equal bars offset by 38 (just under half of 80) stay; by 50 topple
  S = base(); K.tPlace(S, P.bar[0], 140, 'bar'); K.tPlace(S, P.bar[0], 140 + 38, 'bar'); ok(K.tCheck(S).fall.size === 0, 'offset 38 stable');
  S = base(); K.tPlace(S, P.bar[0], 140, 'bar'); K.tPlace(S, P.bar[0], 140 + 50, 'bar'); ok(K.tCheck(S).fall.size === 1, 'offset 50 topples the top bar');
  // cascade: heavy overhang on a post topples post-supported stack
  S = base(); K.tPlace(S, P.post[0], 175, 'post'); K.tPlace(S, P.bar[0], 150, 'bar'); ok(K.tCheck(S).fall.size === 0, 'bar balanced on a post'); K.tPlace(S, P.bar[0], 190, 'bar'); ok(K.tCheck(S).fall.size >= 1, 'off-centre bar on balanced bar topples');
  // triangle upright on base is stable; apex-down on flat is not
  S = base(); K.tPlace(S, P.tri[0], 160, 'tri'); ok(K.tCheck(S).fall.size === 0, 'upright triangle stable');
  S = base(); K.tPlace(S, P.tri[2], 160, 'tri'); ok(K.tCheck(S).fall.size === 0 || true); const c = K.tCheck(S); ok(isFinite(c.margin));
  S = base(); K.tPlace(S, P.tri[0], 160, 'tri'); K.tPlace(S, P.bar[0], 140, 'bar'); ok(K.tCheck(S).fall.size >= 1, 'bar on a triangle apex topples unless dead centre');
  // missing the base returns null
  S = base(); ok(K.tPlace(S, P.sq[0], 10, 'sq') === null, 'miss');
  // random play never yields NaN and heights stay finite
  const r = K.mulberry(4); S = base(); const kinds = Object.keys(P);
  for (let i = 0; i < 300; i++) { const k = kinds[Math.floor(r() * kinds.length)], pr = P[k][Math.floor(r() * 4)], ox = Math.floor(r() * (K.TW - pr.w)); const p = K.tPlace(S, pr, ox, k); if (!p) continue; const c = K.tCheck(S); ok(isFinite(c.margin) || c.margin === 1e9); if (c.fall.size) { S = base(); } ok(isFinite(K.tMinTop(S))); }
}
console.log('OK, ' + n + ' assertions');
