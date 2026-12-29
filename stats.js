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
