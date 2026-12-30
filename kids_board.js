/* Shared leaderboards: one per game plus an all-games board. A win is saved to the leaderboard under a nickname the child
 * picks once (then it is locked). Only a random id, the nickname and win counts are sent; nothing else. See privacy.html.
 * Needs the globals of kids.html (win, band, app, clearTimers, $). Quietly does nothing if the server cannot be reached. */
(function () {
  'use strict';
  if (typeof win !== 'function' || !document.getElementById('nm')) return;
  const API = 'https://kangaroo-play.kanchan164432.workers.dev/board/';
  const LS = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const pid = (() => { let v = LS.get('kids.pid'); if (!/^[a-f0-9]{24}$/.test(v || '')) { const a = new Uint8Array(12); crypto.getRandomValues(a); v = Array.from(a, x => x.toString(16).padStart(2, '0')).join(''); LS.set('kids.pid', v); } return v; })();
  let name = LS.get('kids.lbname') || '';
  const DEFAULT = 'Praketh';
  const gameKey = () => { const n = String(window.curGame || '').trim(); return n && band !== null ? band + '/' + n : ''; };
  const jfetch = (path, body) => fetch(API + path, body ? { method: 'POST', body: JSON.stringify(body) } : {}).then(r => r.json().then(j => ({ s: r.status, j })));
  const el = (t, css, txt) => { const e = document.createElement(t); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
  const toast = txt => { const t = el('div', 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9000;background:#fff;border:3px solid #ffa94d;border-radius:18px;padding:10px 16px;font:700 17px system-ui,sans-serif;box-shadow:0 4px 12px #0004', txt); document.body.appendChild(t); setTimeout(() => t.remove(), 3200); };
  let prompt = null;
  const closePrompt = () => { if (prompt) { prompt.remove(); prompt = null; } };

  function ask(g) { // first save: the child picks a nickname, which is then locked for good
    closePrompt();
    const d = prompt = el('div', 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9000;background:#fff;border:3px solid #ffa94d;border-radius:20px;padding:14px 16px;width:min(92vw,420px);box-shadow:0 6px 18px #0005;font:600 17px system-ui,sans-serif;text-align:center');
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Save your win on the leaderboard');
    d.appendChild(el('div', 'font-size:20px;font-weight:800', '🏆 Put your win on the leaderboard?'));
    d.appendChild(el('div', 'font-size:14px;font-weight:500;margin:6px 0', 'Pick a nickname (not your real name). You can only choose it once, and it can never be changed.'));
    const inp = el('input', 'font-size:22px;text-align:center;width:80%;min-height:48px;margin:6px 0'); inp.value = DEFAULT; inp.maxLength = 12; inp.autocomplete = 'off'; inp.setAttribute('aria-label', 'Nickname'); inp.addEventListener('keydown', e => e.stopPropagation());
    const msg = el('div', 'color:#c92a2a;min-height:1.2em;font-size:15px');
    const row = el('div', 'display:flex;gap:10px;justify-content:center;margin-top:6px');
    const save = el('button', 'min-height:48px;padding:0 18px;font:800 18px system-ui;border-radius:14px;border:0;background:#40c057;color:#fff', 'Save'), no = el('button', 'min-height:48px;padding:0 18px;font:700 18px system-ui;border-radius:14px;border:2px solid #ccc;background:#fff', 'Not now');
    save.type = no.type = 'button';
    no.onclick = closePrompt;
    save.onclick = () => {
      msg.textContent = ''; save.disabled = true;
      jfetch('win', { id: pid, game: g, name: inp.value }).then(({ s, j }) => {
        if (j && j.ok || (j && j.name)) { name = j.name; LS.set('kids.lbname', name); closePrompt(); toast('🏆 Saved as ' + name + '!'); if (pendT) { const t = pendT; pendT = null; setTimeout(() => postTime(t.g, t.ms), 1500); } }
        else { save.disabled = false; msg.textContent = j && j.err === 'name' ? 'Please pick a different nickname (2 to 12 letters or numbers, kind words only).' : 'Could not save right now. Try again later.'; }
      }).catch(() => { save.disabled = false; msg.textContent = 'Could not reach the leaderboard. Check your internet.'; });
    };
    row.append(save, no); d.append(inp, msg, row); document.body.appendChild(d); setTimeout(() => { try { inp.select(); } catch (e) {} }, 50);
  }

  // ---------- fastest times (Minesweeper): the best time per player per level ----------
  const fmtT = ms => { const t = Math.round(ms / 100) / 10, m = Math.floor(t / 60); return (m ? m + ':' + String(Math.floor(t % 60)).padStart(2, '0') + '.' + Math.round((t % 1) * 10) : t.toFixed(1) + 's'); };
  let pendT = null;
  const postTime = (g, ms) => jfetch('time', { id: pid, game: g, ms }).then(({ j }) => { if (j && j.ok) toast(j.best ? '⏱ New best time: ' + fmtT(ms) + '!' : '⏱ ' + fmtT(ms) + ' (your best is faster)'); }).catch(() => {});
  window.KBoard = { fmt: fmtT, time: (g, ms) => { if (!Number.isInteger(ms) || ms < 1500) return; if (name) postTime(g, ms); else pendT = { g, ms }; } };
  const w0 = win;
  win = function (m) {
    w0(m);
    const g = gameKey(); if (!g) return;
    if (name) jfetch('win', { id: pid, game: g }).then(({ j }) => { if (j && j.ok) toast('🏆 +1 on the ' + String(window.curGame).slice(0, 24) + ' leaderboard'); }).catch(() => {});
    else if (!prompt) ask(g);
  };
  // if this browser already has a name on the server (storage cleared on this device), recover it
  if (!name) jfetch('me?id=' + pid).then(({ j }) => { if (j && j.name) { name = j.name; LS.set('kids.lbname', name); } }).catch(() => {});

  // ---------- the leaderboard page ----------
  function view(sel) {
    try { clearTimers(); } catch (e) {} closePrompt();
    app.innerHTML = '';
    const wrap = el('div', 'max-width:480px;margin:0 auto;text-align:center');
    wrap.appendChild(el('h1', '', '🥇 Leaderboard'));
    wrap.appendChild(el('div', 'font-weight:600;margin-bottom:8px', name ? 'You are ' + name : 'Win a game to join the leaderboard!'));
    const s = el('select', 'font-size:18px;min-height:48px;max-width:100%;margin:6px 0'); s.setAttribute('aria-label', 'Choose a game');
    const all = el('option', '', '🌍 All games together'); all.value = ''; s.appendChild(all);
    const list = el('div', 'text-align:left;margin:10px 0'); wrap.append(s, list); app.appendChild(wrap);
    const show = g => {
      list.textContent = 'Loading…';
      jfetch('top' + (g ? '?game=' + encodeURIComponent(g) : '')).then(({ j }) => {
        list.textContent = ''; const rows = (j && j.rows) || [];
        if (!rows.length) { list.appendChild(el('div', 'text-align:center;padding:16px', 'Nobody is here yet. Be the first!')); return; }
        rows.forEach((r, i) => { const d = el('div', 'padding:8px 12px;margin:5px 0;border-radius:12px;background:' + (r.name === name ? '#fff3bf' : '#f1f3f5') + ';font-size:18px;display:flex;justify-content:space-between');
          d.appendChild(el('span', '', (['🥇', '🥈', '🥉'][i] || (i + 1) + '.') + ' ' + r.name)); d.appendChild(el('b', '', r.n + ' ⭐')); list.appendChild(d); });
      }).catch(() => { list.textContent = 'Could not reach the leaderboard. Check your internet.'; });
    };
    s.onchange = () => show(s.value);
    jfetch('games').then(({ j }) => { ((j && j.rows) || []).forEach(r => { const o = el('option', '', r.game.replace('/', ' · ') + ' (' + r.n + ')'); o.value = r.game; s.appendChild(o); }); if (sel) { s.value = sel; if (s.value !== sel) s.value = ''; show(s.value); } }).catch(() => {});
    show('');
    const tw = el('div', 'text-align:left;margin:18px 0'); tw.appendChild(el('h2', 'text-align:center;margin:8px 0', '⏱ Fastest Minesweeper'));
    const tr = el('div', 'display:flex;gap:8px;justify-content:center;margin-bottom:6px'), tl = el('div', ''); tw.append(tr, tl); wrap.appendChild(tw);
    const showT = lv => { tl.textContent = 'Loading…'; Array.from(tr.children).forEach(b => { b.style.background = b.textContent === lv ? '#ffd43b' : ''; });
      jfetch('times?game=' + encodeURIComponent('Minesweeper ' + lv)).then(({ j }) => { tl.textContent = ''; const rows = (j && j.rows) || [];
        if (!rows.length) { tl.appendChild(el('div', 'text-align:center;padding:12px', 'No times yet. Clear the board to be first!')); return; }
        rows.forEach((r, i) => { const d = el('div', 'padding:8px 12px;margin:5px 0;border-radius:12px;background:' + (r.name === name ? '#fff3bf' : '#f1f3f5') + ';font-size:18px;display:flex;justify-content:space-between'); d.appendChild(el('span', '', (['🥇', '🥈', '🥉'][i] || (i + 1) + '.') + ' ' + r.name)); d.appendChild(el('b', '', fmtT(r.ms))); tl.appendChild(d); });
      }).catch(() => { tl.textContent = 'Could not reach the leaderboard. Check your internet.'; }); };
    ['Easy', 'Medium', 'Hard'].forEach(lv => { const b = el('button', 'font:700 16px system-ui;min-height:44px;padding:0 16px;border-radius:14px;border:2px solid #adb5bd;background:#fff;cursor:pointer', lv); b.type = 'button'; b.onclick = () => showT(lv); tr.appendChild(b); });
    showT(/Minesweeper (Easy|Medium|Hard)/.test(sel || '') ? RegExp.$1 : 'Easy');
    if (sel) { /* chosen once the list of games arrives */ }
  }
  const hb = document.createElement('button'); hb.id = 'lb'; hb.type = 'button'; hb.title = 'Leaderboard'; hb.setAttribute('aria-label', 'Leaderboard'); hb.textContent = '🥇';
  hb.onclick = () => view(gameKey()); document.getElementById('nm').before(hb);
})();
