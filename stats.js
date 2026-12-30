// Optional visitor counter (GoatCounter: no cookies, no personal data). Inactive until config.js has goatcounter: 'yourcode'.
(function () {
  const code = (window.CONFIG || {}).goatcounter;
  window.track = function () {};
  if (!code) return;
  const s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = 'https://' + code + '.goatcounter.com/count';
  document.head.appendChild(s);
  window.track = function (name) {
    const send = () => window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path: name, title: name, event: true });
    if (window.goatcounter && window.goatcounter.count) send(); else setTimeout(send, 1500);
  };
})();
// Site-wide feedback link in the menu (feedback.js sits next to this file).
(function () { const s = document.currentScript; if (!s || !s.src) return; const f = document.createElement('script'); f.defer = true; f.src = s.src.replace(/stats\.js(\?.*)?$/, 'feedback.js'); document.head.appendChild(f); })();
// Hover/focus pop-up styles for cards and tiles (pop.css sits next to this file).
(function () { const s = document.currentScript; if (!s || !s.src) return; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = s.src.replace(/stats\.js(\?.*)?$/, 'pop.css'); document.head.appendChild(l); })();
// "Designed by Pranshi" credit, bottom right, on the home page, Fun Zone and Brain Arcade. Taps pass through it.
(function () {
  const p = location.pathname.replace(/^.*\//, '').toLowerCase();
  if (!(p === '' || p === 'index.html' || p === 'kids.html' || p === 'arcade.html')) return;
  const add = () => {
    if (document.getElementById('pr-credit')) return;
    const d = document.createElement('div'); d.id = 'pr-credit'; d.textContent = '🎨 Designed by Pranshi ✨';
    d.style.cssText = 'position:fixed;right:10px;bottom:8px;z-index:50;pointer-events:none;font:900 clamp(16px,3.4vw,28px)/1.2 system-ui,sans-serif;color:#7b1fa2;background:#fff9;border-radius:16px;padding:4px 14px;text-shadow:0 1px 0 #fff;box-shadow:0 2px 8px #0003';
    document.body.appendChild(d);
  };
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();

// Time spent: seconds on screen and active (touch, mouse or key in the last minute) are added up per game or per page and sent to the play counter
// every 30 seconds. Only the game or page name and the seconds are sent. KSpend.set(name) says which game is open; set(null) goes back to the page.
(function () {
  window.KSpend = { set: function () {} };
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  const path = location.pathname.replace(/^\//, '').replace(/\.html$/, '').replace(/\/index$/, '').toLowerCase();
  if (/^admin/.test(path)) return;
  const pageKey = ('Page/' + (path || 'home')).replace(/[^a-z0-9\/-]/g, '-').slice(0, 34);
  let key = null, acc = 0, act = Date.now();
  const touch = () => { act = Date.now(); };
  ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'scroll'].forEach(e => addEventListener(e, touch, { passive: true, capture: true }));
  const flush = () => {
    const secs = Math.min(120, Math.round(acc)); if (secs < 1) return; acc = 0;
    try { fetch('https://kangaroo-play.kanchan164432.workers.dev/board/spend', { method: 'POST', body: JSON.stringify({ game: key || pageKey, secs }), keepalive: true }).catch(() => {}); } catch (e) {}
  };
  setInterval(() => { if (!document.hidden && Date.now() - act < 60000) acc += 5; }, 5000);
  setInterval(flush, 30000);
  addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  window.KSpend = { set: function (k) { flush(); key = k || null; } };
})();
