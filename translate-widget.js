// Floating "Translate" tab on the left edge. Opens a slide-in panel with translate.kanchankumari.com.
// The page is loaded only when the panel is first opened. Nothing is sent before that.
(function () {
  if (window.__kcTranslate) return; window.__kcTranslate = 1;
  var URL = 'https://translate.kanchankumari.com/';
  var css = document.createElement('style');
  css.textContent = '#kct-tab{position:fixed;left:0;top:45%;z-index:9998;background:#1f6feb;color:#fff;border:0;border-radius:0 12px 12px 0;padding:12px 8px;font:700 15px/1.1 system-ui,sans-serif;cursor:pointer;box-shadow:2px 2px 8px #0004;writing-mode:vertical-rl;transform:rotate(180deg);letter-spacing:.5px}' +
    '#kct-tab{writing-mode:vertical-rl;transform:none}' +
    '#kct-panel{position:fixed;left:0;top:0;bottom:0;width:min(440px,100vw);z-index:9999;background:#fff;box-shadow:4px 0 18px #0006;transform:translateX(-105%);transition:transform .25s;display:flex;flex-direction:column}' +
    '#kct-panel.open{transform:none}' +
    '#kct-bar{display:flex;align-items:center;gap:10px;padding:8px 12px;background:#1f6feb;color:#fff;font:700 16px system-ui,sans-serif}' +
    '#kct-bar a{color:#fff;font-weight:600;font-size:14px;margin-left:auto}#kct-bar button{background:#fff3;border:0;color:#fff;font-size:20px;border-radius:8px;width:38px;height:38px;cursor:pointer}' +
    '#kct-panel iframe{flex:1;border:0;width:100%}' +
    '@media(max-width:600px){#kct-tab{top:auto;bottom:14px;writing-mode:horizontal-tb;border-radius:0 24px 24px 0;padding:11px 14px 11px 10px}}' +
    '@media print{#kct-tab,#kct-panel{display:none!important}}';
  document.head.appendChild(css);
  var tab = document.createElement('button'); tab.id = 'kct-tab'; tab.type = 'button'; tab.textContent = '🌐 Translate'; tab.setAttribute('aria-label', 'Open the translator');
  var panel = document.createElement('div'); panel.id = 'kct-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Translator');
  var bar = document.createElement('div'); bar.id = 'kct-bar';
  var title = document.createElement('span'); title.textContent = '🌐 Translate and learn languages';
  var link = document.createElement('a'); link.href = URL; link.target = '_blank'; link.rel = 'noopener'; link.textContent = 'Open full page';
  var x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', 'Close the translator');
  bar.append(title, link, x); panel.appendChild(bar);
  var frame = null;
  function open() { if (!frame) { frame = document.createElement('iframe'); frame.title = 'Translator'; frame.allow = 'microphone; clipboard-write'; frame.referrerPolicy = 'no-referrer'; frame.src = URL; panel.appendChild(frame); } panel.classList.add('open'); tab.style.display = 'none'; }
  function close() { panel.classList.remove('open'); tab.style.display = ''; }
  tab.onclick = open; x.onclick = close;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) close(); });
  document.body.append(tab, panel);
})();
