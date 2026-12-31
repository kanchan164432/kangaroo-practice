// Drag and drop for tap-then-tap games. A drag is turned into the same two taps the game already understands:
// tap the piece you picked up, then tap where you let go. A plain tap still works exactly as before.
// Games are listed in KDrag.games: { root, src (what can be picked up), ghost(el) (what follows the finger), drop (optional: 'felt' = only tap the piece) }.
(function () {
  var G = [
    { root: '#kc-hp', src: '.kc-peg', ghost: function (el) { var d = el.querySelectorAll('.kc-d'); return d.length ? [d[d.length - 1]] : null; }, tgt: '.kc-peg' },
    { root: '#n3-fc', src: '.n3-felt [data-col][data-i],.n3-felt [data-h].n3-c', ghost: runGhost, tgt: '[data-col],[data-h],[data-f]' },
    { root: '#n6-h', src: '.n6-hand .n6-c', ghost: one, drop: '.n6-felt' }
  ];
  function one(el) { return [el]; }
  function runGhost(el) { var col = el.closest('.n3-col'); if (!col || el.dataset.i == null) return [el]; var cs = [].slice.call(col.children), i = cs.indexOf(el); return cs.slice(i); }
  var st = document.createElement('style');
  st.textContent = '.kdrag-g{position:fixed;z-index:9999;pointer-events:none;margin:0!important;transform:rotate(-4deg) scale(1.06);filter:drop-shadow(0 10px 8px #0006)}.kdrag-g>*{position:absolute;left:0;margin:0!important}.kdrag-src{opacity:.35}';
  G.forEach(function (g) { st.textContent += g.root + ' ' + g.src.split(',').join(',' + g.root + ' ') + '{touch-action:none}'; });
  document.head.appendChild(st);
  var app = document.getElementById('app'), cur = null, swallow = 0;
  if (!app) return;
  function match(t) { for (var i = 0; i < G.length; i++) { var g = G[i], r = t.closest(g.root); if (r) { var s = t.closest(g.src); if (s && r.contains(s)) return { g: g, el: s, root: r }; } } return null; }
  app.addEventListener('pointerdown', function (e) {
    if (e.button > 0 || cur) return; var m = match(e.target); if (!m || m.el.disabled) return;
    cur = { m: m, x: e.clientX, y: e.clientY, id: e.pointerId, on: false, ghost: null, dx: 0, dy: 0 };
  }, true);
  function start(e) {
    var c = cur, parts = c.m.g.ghost(c.m.el); if (!parts || !parts.length) { cur = null; return; }
    var b0 = parts[0].getBoundingClientRect(), box = document.createElement('div'); box.className = 'kdrag-g';
    box.style.width = b0.width + 'px'; box.style.height = b0.height + 'px';
    var h = 0; parts.forEach(function (p) { var b = p.getBoundingClientRect(), k = p.cloneNode(true); k.style.top = (b.top - b0.top) + 'px'; k.style.width = b.width + 'px'; k.style.height = b.height + 'px'; k.style.left = (b.left - b0.left) + 'px'; k.style.transform = 'none'; k.removeAttribute('id'); box.appendChild(k); h = Math.max(h, b.bottom - b0.top); });
    box.style.height = h + 'px'; document.body.appendChild(box);
    c.ghost = box; c.dx = c.x - b0.left; c.dy = c.y - b0.top; c.on = true; c.parts = parts; parts.forEach(function (p) { p.classList.add('kdrag-src'); });
    try { c.m.root.setPointerCapture && document.body.setPointerCapture && 0; } catch (x) {}
  }
  function mv(e) {
    if (!cur || e.pointerId !== cur.id) return;
    if (!cur.on) { if (Math.abs(e.clientX - cur.x) + Math.abs(e.clientY - cur.y) < 8) return; start(e); if (!cur) return; }
    e.preventDefault(); cur.ghost.style.left = (e.clientX - cur.dx) + 'px'; cur.ghost.style.top = (e.clientY - cur.dy) + 'px';
  }
  function fin(e, cancel) {
    if (!cur || e.pointerId !== cur.id) return; var c = cur; cur = null;
    if (!c.on) return;
    c.ghost.style.display = 'none'; var t = cancel ? null : document.elementFromPoint(e.clientX, e.clientY);
    c.ghost.remove(); c.parts.forEach(function (p) { p.classList.remove('kdrag-src'); }); swallow = Date.now() + 400;
    if (!t) return; var g = c.m.g;
    if (g.drop) { if (t.closest(g.drop)) c.m.el.click(); return; }
    var tg = t.closest(g.tgt || g.src); if (!tg || !c.m.root.contains(tg) || tg === c.m.el) return;
    c.m.el.click(); setTimeout(function () { var again = document.elementFromPoint(e.clientX, e.clientY); (again && again.closest(g.tgt || g.src) || tg).click(); }, 0);
  }
  document.addEventListener('pointermove', mv, { passive: false });
  document.addEventListener('pointerup', function (e) { fin(e, false); }, true);
  document.addEventListener('pointercancel', function (e) { fin(e, true); }, true);
  document.addEventListener('click', function (e) { if (Date.now() < swallow && e.isTrusted) { e.stopPropagation(); e.preventDefault(); } }, true);
  window.KDrag = { games: G };
})();
