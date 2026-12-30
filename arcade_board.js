/* Brain Arcade leaderboard. A finished game (or a right answer in the quiz games) adds 1 to the player's count for that game.
 * Same nickname, random id and server as the Fun Zone leaderboard (see privacy.html). Quietly does nothing if the server cannot be reached. */
(function () {
  'use strict';
  var A = window.ARC; if (!A) return;
  var API = 'https://kangaroo-play.kanchan164432.workers.dev/board/';
  var $ = function (i) { return document.getElementById(i); };
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var pid = get('kids.pid');
  if (!/^[a-f0-9]{24}$/.test(pid || '')) { var a = new Uint8Array(12); crypto.getRandomValues(a); pid = Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); set('kids.pid', pid); }
  var name = get('kids.lbname') || '', last = 0, prompt = null;
  function jf(path, body) { return fetch(API + path, body ? { method: 'POST', body: JSON.stringify(body) } : {}).then(function (r) { return r.json(); }); }
  function el(t, css, txt) { var e = document.createElement(t); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; }
  function toast(txt) { var t = el('div', 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9000;background:#fff;border:3px solid #ffa94d;border-radius:18px;padding:10px 16px;font:700 17px system-ui,sans-serif', txt); t.setAttribute('role', 'status'); document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600); }
  function ask(g) {
    if (prompt) return;
    var d = prompt = el('div', 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9000;background:#fff;border:3px solid #ffa94d;border-radius:20px;padding:14px 16px;width:min(92vw,420px);box-shadow:0 6px 18px #0004;text-align:center;font-family:system-ui,sans-serif');
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Save your score on the leaderboard');
    d.appendChild(el('div', 'font-size:20px;font-weight:800', '🏆 Put your score on the leaderboard?'));
    d.appendChild(el('div', 'font-size:14px;margin:6px 0', 'Pick a nickname (not your real name). You can only choose it once, and it can never be changed.'));
    var inp = el('input', 'font-size:22px;text-align:center;width:80%;min-height:48px;margin:6px 0'); inp.value = 'Praketh'; inp.maxLength = 12; inp.autocomplete = 'off'; inp.setAttribute('aria-label', 'Nickname');
    var msg = el('div', 'color:#c92a2a;min-height:1.2em;font-size:15px'), row = el('div', 'display:flex;gap:10px;justify-content:center;margin-top:6px');
    var save = el('button', 'min-height:48px;padding:0 18px;font:800 18px system-ui;border-radius:14px;border:0;background:#40c057;color:#fff', 'Save'), no = el('button', 'min-height:48px;padding:0 18px;font:700 18px system-ui;border-radius:14px;border:0;background:#dee2e6', 'Not now');
    save.type = no.type = 'button';
    function close() { if (prompt) { prompt.remove(); prompt = null; } }
    no.onclick = close;
    save.onclick = function () {
      msg.textContent = ''; save.disabled = true;
      jf('win', { id: pid, game: g, name: inp.value }).then(function (j) {
        if (j && (j.ok || j.name)) { name = j.name; set('kids.lbname', name); close(); toast('🏆 Saved as ' + name + '!'); }
        else { save.disabled = false; msg.textContent = j && j.err === 'name' ? 'Please pick a different nickname (2 to 12 letters or numbers, kind words only).' : 'Could not save right now. Try again later.'; }
      }).catch(function () { save.disabled = false; msg.textContent = 'Could not reach the leaderboard. Check your internet.'; });
    };
    row.appendChild(save); row.appendChild(no); d.appendChild(inp); d.appendChild(msg); d.appendChild(row); document.body.appendChild(d);
  }
  A.win = function (game) {
    var g = 'Arcade/' + game, now = Date.now(); if (now - last < 9000) return; last = now;
    if (name) jf('win', { id: pid, game: g }).then(function (j) { if (j && j.ok) toast('🏆 +1 on the ' + game + ' leaderboard'); }).catch(function () {});
    else ask(g);
  };
  if (!name) jf('me?id=' + pid).then(function (j) { if (j && j.name) { name = j.name; set('kids.lbname', name); } }).catch(function () {});

  var sel = $('lbsel'), list = $('lblist');
  function show(g) {
    list.textContent = 'Loading…';
    jf('top?game=' + encodeURIComponent(g)).then(function (j) {
      list.textContent = ''; var rows = (j && j.rows) || [];
      if (!rows.length) { list.appendChild(el('div', 'text-align:center;padding:16px', 'Nobody is here yet. Be the first!')); return; }
      rows.forEach(function (r, i) { var d = el('div', 'padding:8px 12px;margin:5px 0;border-radius:12px;font-size:18px;display:flex;justify-content:space-between;text-align:left;background:' + (r.name === name ? '#fff3bf' : '#f1f3f5'));
        d.appendChild(el('span', '', (['🥇', '🥈', '🥉'][i] || (i + 1) + '.') + ' ' + r.name)); d.appendChild(el('b', '', r.n + ' ⭐')); list.appendChild(d); });
    }).catch(function () { list.textContent = 'Could not reach the leaderboard. Check your internet.'; });
  }
  ['Maths Mastery', 'Hindi Letters', 'Cricket', 'Catch', 'Memory', 'Spelling', 'Dice Race', 'Basketball', 'Snake', 'Simon', 'Whack-a-Mole'].forEach(function (n) { var o = el('option', '', n); o.value = 'Arcade/' + n; sel.appendChild(o); });
  sel.onchange = function () { show(sel.value); };
  $('t14').addEventListener('click', function () { $('lbwho').textContent = name ? 'You are ' + name : 'Finish a game to join the leaderboard!'; show(sel.value); });
})();
