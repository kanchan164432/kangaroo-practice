// Shared difficulty picker for the Fun Zone games: Easy / Medium / Hard (the choice is remembered per game).
//   KLevel.get('Game name') -> 0, 1 or 2      KLevel.html('Game name') -> the buttons      KLevel.wire(root, 'Game name', restart)
(function () {
  var NAMES = ['Easy', 'Medium', 'Hard'], ICON = ['🌱', '🌿', '🔥'], key = function (g) { return 'kz.lvl.' + g; };
  var st = document.createElement('style'); st.textContent = '.kl-lv{display:flex;gap:6px;justify-content:center;margin:6px 0;flex-wrap:wrap}.kl-lv button{font:700 14px system-ui,sans-serif;border:2px solid #33316b;background:#fff;color:#33316b;border-radius:999px;padding:6px 14px;cursor:pointer;touch-action:manipulation}.kl-lv button.on{background:#33316b;color:#fff}';
  document.head.appendChild(st);
  window.KLevel = {
    names: NAMES,
    get: function (g) { try { var v = +localStorage.getItem(key(g)); return v >= 0 && v <= 2 ? v : 0; } catch (e) { return 0; } },
    set: function (g, v) { try { localStorage.setItem(key(g), String(v)); } catch (e) {} },
    html: function (g, labels) { var c = this.get(g); return '<div class="kl-lv" role="group" aria-label="Difficulty">' + NAMES.map(function (n, i) { return '<button type="button" data-lv="' + i + '"' + (i === c ? ' class="on" aria-pressed="true"' : '') + '>' + ICON[i] + ' ' + (labels ? labels[i] : n) + '</button>'; }).join('') + '</div>'; },
    wire: function (root, g, restart) { var self = this; (root || document).querySelectorAll('.kl-lv button').forEach(function (b) { b.onclick = function () { self.set(g, +b.dataset.lv); restart(); }; }); }
  };
})();
