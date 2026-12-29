// Site-wide feedback: adds "💬 Feedback" to the header menu and footer of every page (loaded by stats.js).
// Messages go to the owner's inbox through Web3Forms (config.js feedbackKey). No email or name is asked for.
(function () {
  if (/\/(kids|admin)\.html$/.test(location.pathname) || /\/kids\/?$/.test(location.pathname)) return; // the Fun Zone has its own per-game button
  const css = document.createElement('style');
  css.textContent = '#fbk-box{position:fixed;inset:0;background:#0007;display:flex;align-items:center;justify-content:center;z-index:9999;padding:12px}#fbk-box>div{background:#fff;color:#222;border-radius:18px;padding:18px;max-width:460px;width:100%;font:17px/1.4 system-ui,sans-serif}#fbk-box textarea,#fbk-box select{width:100%;box-sizing:border-box;font:inherit;margin:6px 0;padding:8px;border-radius:10px;border:2px solid #bbb}#fbk-box button{font:inherit;font-weight:700;min-height:48px;padding:0 18px;border-radius:12px;border:0;background:#1c7ed6;color:#fff;cursor:pointer;margin-right:8px}#fbk-box button.x{background:#e9ecef;color:#222}#fbk-float{position:fixed;right:12px;bottom:12px;z-index:9000;min-height:48px;padding:0 16px;border-radius:30px;border:0;background:#1c7ed6;color:#fff;font:700 16px system-ui,sans-serif;box-shadow:0 3px 10px #0004;cursor:pointer}';
  document.head.appendChild(css);
  function open(ev) {
    if (ev) ev.preventDefault();
    if (document.getElementById('fbk-box')) return;
    const F = (window.CONFIG || {}).feedbackKey, bx = document.createElement('div'); bx.id = 'fbk-box';
    bx.innerHTML = '<div role="dialog" aria-modal="true" aria-label="Feedback"><b>💬 Tell us what you think</b><div style="color:#555;font-size:15px">About this page: ' + document.title.replace(/[<>&]/g, '').slice(0, 80) + '</div>' +
      '<label for="fbk-t" style="display:block;margin-top:8px">What is it about?</label><select id="fbk-t"><option>Something is wrong</option><option>An idea</option><option>I love it</option><option>Something else</option></select>' +
      '<textarea id="fbk-m" rows="5" maxlength="800" aria-label="Your feedback" placeholder="Write anything. Please do not share personal information (names, emails, phone numbers)."></textarea>' +
      '<button id="fbk-s">Send</button><button class="x" id="fbk-c">Close</button><div id="fbk-r" role="status" style="margin-top:8px"></div></div>';
    document.body.appendChild(bx);
    const $ = s => bx.querySelector(s), close = () => bx.remove(); $('#fbk-c').onclick = close; bx.onclick = e => { if (e.target === bx) close(); }; $('#fbk-m').focus();
    bx.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    $('#fbk-s').onclick = async () => {
      const m = $('#fbk-m').value.trim(), r = $('#fbk-r'); if (!m) { r.textContent = 'Please write a few words first.'; return; }
      if (!F) { r.textContent = 'Feedback is not switched on yet.'; return; }
      const info = location.pathname + ' | ' + innerWidth + 'x' + innerHeight + ' | ' + ((navigator.userAgent.match(/(Chrome|Firefox|Safari)\/[\d.]+/) || [''])[0]);
      r.textContent = 'Sending...';
      try {
        const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: F, subject: 'Site feedback (' + $('#fbk-t').value + '): ' + document.title.slice(0, 60), from_name: 'Kangaroo Corner site', message: $('#fbk-t').value + '\n\n' + m + '\n\nPage: ' + info }) });
        if (!res.ok) throw 0; r.textContent = '✅ Thank you! We got it.'; $('#fbk-m').value = ''; setTimeout(close, 1800);
      } catch (e) { r.textContent = 'Could not send. Please try again later.'; }
    };
  }
  window.openFeedback = open;
  function mk(cls) { const a = document.createElement('a'); a.href = '#feedback'; a.textContent = '💬 Feedback'; if (cls) a.className = cls; a.onclick = open; return a; }
  function init() {
    let placed = false;
    const hd = document.querySelector('header.sh') || document.querySelector('body > header');
    if (hd) { const nav = hd.querySelector('nav'); const a = mk(); a.style.cssText = 'margin-left:14px;font-weight:700;cursor:pointer'; if (nav) hd.insertBefore(a, nav); else hd.appendChild(a); placed = true; }
    const sf = document.querySelector('.sf'); if (sf) { sf.appendChild(mk()); placed = true; }
    if (!placed) { const b = document.createElement('button'); b.id = 'fbk-float'; b.textContent = '💬 Feedback'; b.onclick = open; document.body.appendChild(b); }
    if (location.hash === '#feedback') open();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
