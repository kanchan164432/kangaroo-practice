/* All-time stars, kept on this device only (localStorage). Every win adds one star to today's count for the age section
 * (band) it was earned in. Nothing here is sent anywhere. Shows: all-time total in the header, a "My stars" page with
 * today / this week / this month / this year / all time, and a split by age section. */
(function () {
  'use strict';
  if (typeof win !== 'function' || !document.getElementById('nm') || typeof BANDS === 'undefined') return;
  const KEY = 'kids.starlog', KEEP_DAYS = 800;
  const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && typeof v === 'object' && v.days) return v; } catch (e) {} return { all: {}, days: {} }; };
  const save = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
  const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const sum = o => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);
  const el = (t, css, txt) => { const e = document.createElement(t); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
  // totals for the current day, week (Monday to Sunday), month, year
  function totals(L, band) {
    const now = new Date(), today = ymd(now), mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    const wk = ymd(mon), mo = today.slice(0, 7), yr = today.slice(0, 4), t = { day: 0, week: 0, month: 0, year: 0 };
    for (const [d, b] of Object.entries(L.days)) {
      const n = band == null ? sum(b) : (+b[band] || 0);
      if (d === today) t.day += n; if (d >= wk && d <= today) t.week += n; if (d.slice(0, 7) === mo) t.month += n; if (d.slice(0, 4) === yr) t.year += n;
    }
    t.all = band == null ? sum(L.all) : (+L.all[band] || 0); return t;
  }
  const chip = el('div', 'font-size:18px;background:#fff;border-radius:30px;padding:6px 14px;box-shadow:0 4px 0 #0002;cursor:pointer;font-weight:700', '🌟 0');
  chip.id = 'kz-stars'; chip.setAttribute('role', 'button'); chip.tabIndex = 0; chip.setAttribute('aria-label', 'My stars: all-time total. Open the star history');
  const draw = () => { const L = load(); const all = sum(L.all); chip.textContent = '🌟 ' + all; chip.title = 'All-time stars' + (band != null ? ' (this age section: ' + (+L.all[band] || 0) + ')' : '') + '. Tap for your star history.'; };
  const w0 = win;
  win = function (m) {
    w0(m);
    if (band === null || band === undefined) return;
    const L = load(), d = ymd(new Date()); L.days[d] = L.days[d] || {}; L.days[d][band] = (+L.days[d][band] || 0) + 1; L.all[band] = (+L.all[band] || 0) + 1;
    const keys = Object.keys(L.days).sort(); if (keys.length > KEEP_DAYS) keys.slice(0, keys.length - KEEP_DAYS).forEach(k => delete L.days[k]);
    save(L); draw();
  };
  function view() {
    try { clearTimers(); } catch (e) {}
    const L = load(), a = totals(L), wrap = el('div', 'max-width:520px;margin:0 auto;text-align:center');
    app.innerHTML = ''; wrap.appendChild(el('h1', '', '🌟 My stars'));
    wrap.appendChild(el('div', 'font-size:clamp(40px,12vw,64px);font-weight:900;color:#e67700', '🌟 ' + a.all)); wrap.appendChild(el('div', 'font-weight:600;margin-bottom:10px', 'stars in all, saved on this device'));
    const grid = el('div', 'display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:10px 0');
    [['Today', a.day], ['This week', a.week], ['This month', a.month], ['This year', a.year]].forEach(([k, v]) => { const c = el('div', 'background:#fff;border-radius:16px;padding:12px;box-shadow:0 3px 0 #0002'); c.appendChild(el('div', 'font-size:28px;font-weight:800', '⭐ ' + v)); c.appendChild(el('div', 'font-size:16px', k)); grid.appendChild(c); });
    wrap.appendChild(grid); wrap.appendChild(el('h2', 'margin-top:18px', 'Stars in each age section'));
    BANDS.filter(b => !b.hide).forEach(b => { const t = totals(L, b.id), cur = band === b.id || (b.id === 4 && band === 5);
      if (b.id === 4) { const u = totals(L, 5); ['all', 'day', 'week', 'month', 'year'].forEach(k => { t[k] = (t[k] || 0) + (u[k] || 0); }); }
      const r = el('div', 'display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 14px;margin:6px 0;border-radius:14px;font-size:18px;background:' + (cur ? '#fff3bf' : '#f1f3f5'));
      r.appendChild(el('span', 'text-align:left', b.emoji + ' ' + b.label)); r.appendChild(el('span', 'font-size:15px;color:#555', 'today ' + t.day + ' · week ' + t.week + ' · month ' + t.month)); r.appendChild(el('b', '', '⭐ ' + t.all)); wrap.appendChild(r); });
    { const t = totals(L, 'study'); if (t.all) { const r = el('div', 'display:flex;justify-content:space-between;gap:8px;padding:10px 14px;margin:6px 0;border-radius:14px;font-size:18px;background:#f1f3f5'); r.appendChild(el('span', '', '📚 Study')); r.appendChild(el('b', '', '🌟 ' + t.all)); wrap.appendChild(r); } }
    wrap.appendChild(el('div', 'font-size:14px;color:#555;margin:14px 0', 'A star is added each time you win a game or answer a Study question right. They are kept in this browser on this device. If you clear your browser data or use another device, the count starts again.'));
    app.appendChild(wrap);
  }
  chip.onclick = view; chip.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); view(); } };
  document.getElementById('stars').after(chip); draw();
  // keep the chip current when the age section changes
  new MutationObserver(draw).observe(app, { childList: true });
})();
