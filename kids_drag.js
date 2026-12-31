// Drag and drop for tap-then-tap games. A drag is turned into the same two taps the game already understands:
// tap the piece you picked up, then tap where you let go. A plain tap still works exactly as before, and keyboard play is untouched.
// Games are listed in KDrag.games. Each entry:
//   root   selector of the game's container          src   what can be picked up (inside root)
//   ghost(el, {x,y}) elements that follow the finger (HTML or SVG)     tgt   valid places to drop (default: another src)
//   drop   instead of tgt: dropping on this selector just taps the piece (e.g. play a card onto the felt)
//   can(el, {x,y})  false = this piece is not draggable (covered card, opponent piece)
//   ready(root, el)  checked after the first tap: false = the game did not pick the piece up, so do not tap again
//   act(el, t, root, ctx)  full control: ctx.fire(node), ctx.at() = element under the finger, ctx.x / ctx.y; return true when handled
//   css    selector for the pieces that get touch-action:none (default: src); self: true = may drop on the piece itself
(function () {
  var SEL = '[stroke="#f59f00"]';
  var G = [
    { root: '#kc-hp', src: '.kc-peg', ghost: function (el) { var d = el.querySelectorAll('.kc-d'); return d.length ? [d[d.length - 1]] : null; }, tgt: '.kc-peg' },
    { root: '#n3-fc', src: '.n3-felt [data-col][data-i],.n3-felt [data-h].n3-c', ghost: runGhost, tgt: '[data-col],[data-h],[data-f]' },
    { root: '#n6-h', src: '.n6-hand .n6-c', ghost: one, drop: '.n6-felt' },
    { root: '#tw-g', src: '.tw-hand .tw-c', can: notDim, ghost: one, drop: '.tw-felt' },
    // card games
    { root: '#n3-sp', src: '#n3-sp-b [data-col][data-i]', can: function (el) { return !el.classList.contains('bk'); }, ghost: runGhost, tgt: '[data-col]', ready: sel('.n3-c.sel') },
    { root: '#n3-ps', src: '#n3-ps-b [data-i]', can: notDim, ghost: one, drop: '#n3-ps-w' },
    { root: '#n3-cc', src: '#n3-cc-h [data-i]', can: notDim, ghost: one, drop: '.n3-felt' },
    { root: '#n3-tt', src: '#n3-tt-h [data-i]', can: notDim, ghost: one, drop: '.n3-felt' },
    { root: '#n3-rm', src: '#n3-rm-h [data-i],#n3-rm-dk,#n3-rm-dp', ghost: one, act: rummy },
    { root: '#n3-wt', src: '#n3-wt-r [data-ri]', can: function (el) { return !el.classList.contains('gone'); }, ghost: one, tgt: '#n3-wt-b .n3-wc:not(.n3-wt)', ready: sel('#n3-wt-r .sel') },
    { root: '#kv-sol', src: '.kv-k[data-ix]', ghost: function (el) { var p = el.parentNode; if (!p || String(el.dataset.pl)[0] !== 't') return [el]; var cs = [].slice.call(p.children); return cs.slice(cs.indexOf(el)); }, tgt: '[data-pl]:not([data-pl="s"]):not([data-pl="w"])', ready: sel('.kv-k.sel') },
    // board games
    { root: '#kq-ch', src: '.kq-c', css: '.kq-c:has(.kq-w:not(:empty)),.kq-c:has(.kq-k:not(:empty))', can: function (el) { return !!(el.firstElementChild && el.firstElementChild.textContent); }, ghost: function (el) { return [el.firstElementChild]; }, tgt: '.kq-c', ready: sel('.kq-c.sel') },
    { root: '#kq-dk', src: '.kq-c', css: '.kq-c:has(.kq-pc)', can: function (el) { return !!el.querySelector('.kq-pc'); }, ghost: function (el) { return [el.querySelector('.kq-pc')]; }, tgt: '.kq-c', ready: sel('.kq-c.sel') },
    { root: '#kt-root', src: '#kt-fg [data-f]', css: '#kt-fg', can: function (el) { return el.querySelectorAll('circle').length > 1; }, ghost: function (el) { var c = el.querySelectorAll('circle'), t = el.querySelector('text'); return t ? [c[1], t] : [c[1]]; }, tgt: '[data-f]', ready: function (r, el) { return /\uD83E\uDD8A/.test(el.textContent) || !!r.querySelector(SEL); } },
    { root: '#kt-root', src: '#kt-bg [data-pt]', css: '#kt-bg', can: function (el) { return el.dataset.pt !== 'off' && !!topChecker(el); }, ghost: function (el) { return [topChecker(el)]; }, tgt: '[data-pt]', ready: sel(SEL) },
    { root: '#kr-n', src: '.kr-pt[data-pt]', css: '.kr-svg', can: function (el) { return !!pieceOf(el); }, ghost: function (el) { return [pieceOf(el)]; }, tgt: '.kr-pt[data-pt]', ready: sel(SEL.replace('f59f00', 'fcc419')) },
    { root: '#kk-rh', src: '.kk-rb', can: function (el, p) { return !!carAt(el, p); }, ghost: function (el, p) { return [carAt(el, p)]; }, act: rush },
    { root: '#kp-pg', src: '.kp-c.p', ghost: one, tgt: '.kp-c', ready: sel('.kp-c.s') },
    { root: '#sg', src: '.sl:not(.blank)', ghost: one, act: slide },
    { root: '#ks-dmr', src: '.ks-hb.pl', ghost: one, act: dominoes },
    // pick up from one place, put into another
    { root: '#n1-ss', src: '.n1-it:not(.empty)', ghost: one, tgt: '.n1-shelf', ready: sel('.n1-it.on') },
    { root: '#n1-bt', src: '.n1-tube', can: function (el) { return !!el.querySelector('.n1-ball'); }, ghost: function (el) { var b = el.querySelectorAll('.n1-ball'); return [b[b.length - 1]]; }, tgt: '.n1-tube', ready: sel('.n1-tube.on') },
    { root: '#n1-mj', src: '.n1-mt', can: function (el) { return !el.classList.contains('blk'); }, ghost: one, tgt: '.n1-mt', ready: sel('.n1-mt.sl') },
    { root: '#n1-bf', src: '.n1-pc[data-p]', ghost: mini, act: blocks },
    { root: '#n1-wb', src: '.n1-pc[data-p]', ghost: mini, act: blocks },
    { root: '#n2-sf', src: '.n2-pc', ghost: function (el) { var m = el.querySelector('.n2-pm'); return [m || el]; }, act: shapeFit },
    { root: '#ke-wj', src: '.ke-jug', ghost: one, act: jugs }
  ];
  function one(el) { return [el]; }
  // rush hour: the cars ignore the pointer and the board works out the car from where you tap, so find the car under the finger
  function carAt(el, p) { var f = null; [].forEach.call(el.querySelectorAll('.kk-rc'), function (c) { if (inside(c.getBoundingClientRect(), p.x, p.y)) f = c; }); return f; }
  function mini(el) { return [el.querySelector('.n1-mini') || el]; }
  function notDim(el) { return !el.classList.contains('dim'); }
  function sel(q) { return function (r) { return !!r.querySelector(q); }; }
  function runGhost(el) { var col = el.closest('.n3-col'); if (!col || el.dataset.i == null) return [el]; var cs = [].slice.call(col.children), i = cs.indexOf(el); return cs.slice(i); }
  function inside(r, x, y) { return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }
  // backgammon: the checker drawn on top of a point (or the bar); the clickable point is a transparent rectangle
  function topChecker(el) {
    var svg = el.ownerSVGElement, r = el.getBoundingClientRect(), hit = null; if (!svg) return null;
    [].forEach.call(svg.querySelectorAll('circle[r=".43"]'), function (c) { var b = c.getBoundingClientRect(); if (inside(r, b.left + b.width / 2, b.top + b.height / 2)) hit = c; });
    return hit;
  }
  // nine men's morris: the piece drawn under a clickable point
  function pieceOf(el) {
    var svg = el.ownerSVGElement, hit = null; if (!svg) return null;
    [].forEach.call(svg.querySelectorAll('circle[r="15"]'), function (c) { if (c.getAttribute('cx') === el.getAttribute('cx') && c.getAttribute('cy') === el.getAttribute('cy')) hit = c; });
    return hit;
  }
  // rush hour: the cars slide along their row or column, so drag the car and it goes as many squares as you moved it
  function rush(el, t, root, c) {
    var car = carAt(el, { x: c.x0, y: c.y0 }); if (!car) return false;
    var bd = el.getBoundingClientRect(), s = bd.width / 6, b = car.getBoundingClientRect(), h = b.width > b.height;
    var n = Math.round(((h ? c.x - c.x0 : c.y - c.y0)) / s); if (!n) return false;
    var a0 = Math.round(((h ? b.left : b.top) - (h ? bd.left : bd.top)) / s), len = Math.round((h ? b.width : b.height) / s);
    var to = n > 0 ? a0 + len - 1 + n : a0 + n; to = Math.max(0, Math.min(5, to)); if (to >= a0 && to < a0 + len) return false;
    var x = h ? bd.left + (to + .5) * s : b.left + b.width / 2, y = h ? b.top + b.height / 2 : bd.top + (to + .5) * s, busy = false;
    [].forEach.call(el.querySelectorAll('.kk-rc'), function (o) { if (o !== car && inside(o.getBoundingClientRect(), x, y)) busy = true; });
    c.fire(el); if (!busy) fire(el, x, y); return true;
  }
  // slide puzzle: the empty square is invisible (so it is never under the finger): moving the tile onto it, or even towards it, slides the tile
  function slide(el, t, root, c) {
    var bl = root.querySelector('.sl.blank'); if (!bl) return false; var r = bl.getBoundingClientRect(), s = r.width * .25;
    if (!inside({ left: r.left - s, right: r.right + s, top: r.top - s, bottom: r.bottom + s }, c.x, c.y)) return false; c.fire(el); return true;
  }
  // rummy: drag a hand card onto the discard pile to throw it; drag the deck or discard pile onto your hand to take a card
  function rummy(el, t, root, c) {
    if (el.id === 'n3-rm-dk' || el.id === 'n3-rm-dp') { if (!t.closest('#n3-rm-h')) return false; c.fire(el); return true; }
    if (!t.closest('#n3-rm-d')) return false;
    if (!el.classList.contains('sel')) c.fire(el);
    var b = root.querySelector('#n3-rm-x'); if (b && !b.disabled) c.fire(b); return true;
  }
  // dominoes: drop a tile on the chain; if it fits both ends, the half you drop on decides
  function dominoes(el, t, root, c) {
    var ch = t.closest('#ks-dc'); if (!ch) return false; c.fire(el);
    var p = root.querySelectorAll('#ks-da .pill'); if (p.length === 2) { var r = ch.getBoundingClientRect(); c.fire(p[c.x < r.left + r.width / 2 ? 0 : 1]); } return true;
  }
  // block puzzles: pick the shape, tap the board (shows where it lands), tap again to drop it
  function blocks(el, t, root, c) {
    if (!t.closest('[data-r]')) return false; c.fire(el);
    var a = c.at(); if (!a || !a.closest('[data-r]')) return true; c.fire(a);
    if (root.querySelector('.n1-bc.ok')) { a = c.at(); if (a && a.closest('[data-r]')) c.fire(a); } return true;
  }
  // shape fit: pick the piece (a tap on a picked piece would turn it), then tap the board
  function shapeFit(el, t, root, c) {
    if (!t.closest('.n2-sc')) return false; if (!el.classList.contains('sel')) c.fire(el);
    var a = c.at(); if (a && a.closest('.n2-sc')) c.fire(a); return true;
  }
  // water jugs: drag one jug onto the other to pour
  function jugs(el, t, root, c) {
    var to = t.closest('#ke-wjw > div'), from = el.closest('#ke-wjw > div'); if (!to || !from || to === from) return false;
    var kids = [].slice.call(from.parentNode.children), b = root.querySelector('[data-m="' + (kids.indexOf(from) === 0 ? 4 : 5) + '"]'); if (b) c.fire(b); return true;
  }
  var st = document.createElement('style');
  st.textContent = '.kdrag-g{position:fixed;z-index:9999;pointer-events:none;margin:0!important;transform:rotate(-4deg) scale(1.06);filter:drop-shadow(0 10px 8px #0006)}.kdrag-g>*{position:absolute;left:0;margin:0!important}.kdrag-src{opacity:.35}';
  G.forEach(function (g) { st.textContent += (g.css || g.src).split(',').map(function (s) { return g.root + ' ' + s; }).join(',') + '{touch-action:none;-webkit-user-select:none;user-select:none}'; });
  // one rule per game so a browser that cannot parse :has only loses that game's rule
  var all = st.textContent; st.textContent = '';
  all.split('}').forEach(function (r) { if (r) { try { st.appendChild(document.createTextNode(r + '}')); } catch (e) {} } });
  document.head.appendChild(st);
  var app = document.getElementById('app'), cur = null, swallow = 0;
  if (!app) return;
  function match(t, pt) { for (var i = 0; i < G.length; i++) { var g = G[i], r = t.closest(g.root); if (r) { var s = t.closest(g.src); if (s && r.contains(s) && (!g.can || g.can(s, pt))) return { g: g, el: s, root: r }; } } return null; }
  // a synthetic click at a point, so games that work out the square from the click position still work
  function fire(el, x, y) { if (!el) return; el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: x || 0, clientY: y || 0 })); }
  var CP = ['fontSize', 'fontFamily', 'fontWeight', 'color', 'lineHeight', 'textShadow', 'textAlign'];
  function clone(p, b) {
    if (p instanceof SVGElement && p.tagName.toLowerCase() !== 'svg') { // an SVG piece: give it a little svg of its own
      var bb = p.getBBox(), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('viewBox', bb.x + ' ' + bb.y + ' ' + (bb.width || 1) + ' ' + (bb.height || 1)); s.setAttribute('width', b.width); s.setAttribute('height', b.height); s.style.overflow = 'visible';
      s.appendChild(p.cloneNode(true)); return s;
    }
    var k = p.cloneNode(true), cs = getComputedStyle(p); CP.forEach(function (n) { k.style[n] = cs[n]; });
    k.style.setProperty('--w', b.width + 'px'); k.style.setProperty('--h', b.height + 'px'); k.style.setProperty('--f', cs.fontSize); k.style.transform = 'none'; k.removeAttribute('id'); return k;
  }
  app.addEventListener('pointerdown', function (e) {
    if (e.button > 0 || cur) return; var m = match(e.target, { x: e.clientX, y: e.clientY }); if (!m || m.el.disabled) return;
    cur = { m: m, x: e.clientX, y: e.clientY, id: e.pointerId, on: false, ghost: null, dx: 0, dy: 0 };
  }, true);
  function start(e) {
    var c = cur, parts = c.m.g.ghost(c.m.el, { x: c.x, y: c.y }); if (!parts || !parts.length || !parts[0]) { cur = null; return; }
    var b0 = parts[0].getBoundingClientRect(), box = document.createElement('div'); box.className = 'kdrag-g';
    box.style.width = b0.width + 'px'; box.style.height = b0.height + 'px';
    var h = 0; parts.forEach(function (p) { var b = p.getBoundingClientRect(), k = clone(p, b); k.style.position = 'absolute'; k.style.top = (b.top - b0.top) + 'px'; k.style.width = b.width + 'px'; k.style.height = b.height + 'px'; k.style.left = (b.left - b0.left) + 'px'; box.appendChild(k); h = Math.max(h, b.bottom - b0.top); });
    box.style.height = h + 'px'; document.body.appendChild(box);
    c.ghost = box; c.dx = Math.max(0, Math.min(b0.width, c.x - b0.left)); c.dy = Math.max(0, Math.min(h, c.y - b0.top)); c.on = true; c.parts = parts; parts.forEach(function (p) { p.classList.add('kdrag-src'); });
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
    c.ghost.remove(); c.parts.forEach(function (p) { p.classList.remove('kdrag-src'); }); swallow = Date.now() + 150;
    if (!t) return; var g = c.m.g, x = e.clientX, y = e.clientY, el = c.m.el, root = c.m.root;
    var ctx = { x: x, y: y, x0: c.x, y0: c.y, at: function () { return document.elementFromPoint(x, y); }, fire: function (n) { fire(n, n === el ? c.x : x, n === el ? c.y : y); } };
    if (g.act) { g.act(el, t, root, ctx); return; }
    if (g.drop) { if (t.closest(g.drop)) ctx.fire(el); return; }
    var tg = t.closest(g.tgt || g.src); if (!tg || !root.contains(tg) || (tg === el && !g.self)) return;
    ctx.fire(el); if (g.ready && !g.ready(root, el)) return;
    var again = ctx.at(), tg2 = again && again.closest(g.tgt || g.src); if (again && !root.contains(again)) return; ctx.fire(tg2 && root.contains(tg2) ? tg2 : tg);
  }
  document.addEventListener('pointermove', mv, { passive: false });
  document.addEventListener('pointerup', function (e) { fin(e, false); }, true);
  document.addEventListener('pointercancel', function (e) { fin(e, true); }, true);
  document.addEventListener('click', function (e) { if (Date.now() < swallow && e.isTrusted) { e.stopPropagation(); e.preventDefault(); } }, true);
  window.KDrag = { games: G };
})();
