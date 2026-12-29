/* For Parents & Teachers: live certificate and reward chart, printed with the browser's own print. */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  var PRE = ['Reading star', 'Maths whiz', 'Super speller', 'Coding hero', 'Kindness', 'Great effort'];
  var pre = $('c-pre'), custom = $('c-custom'), wrap = $('c-custom-wrap');
  PRE.forEach(function (p) { var o = document.createElement('option'); o.value = p; o.textContent = p; pre.appendChild(o); });
  var oc = document.createElement('option'); oc.value = '__custom'; oc.textContent = 'Write my own...'; pre.appendChild(oc);

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var now = new Date();
  $('c-date').value = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());

  function niceDate(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    if (!m) return '';
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    try { return d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return v; }
  }
  function certRender() {
    var isC = pre.value === '__custom';
    wrap.hidden = !isC;
    $('v-name').textContent = $('c-name').value.trim() || 'Your Name';
    $('v-ach').textContent = isC ? (custom.value.trim() || 'Something wonderful') : pre.value;
    $('v-date').textContent = niceDate($('c-date').value);
    $('v-by').textContent = $('c-by').value.trim() || '\u00a0';
  }
  ['c-name', 'c-pre', 'c-custom', 'c-date', 'c-by'].forEach(function (id) {
    $(id).addEventListener('input', certRender); $(id).addEventListener('change', certRender);
  });

  function chartRender() {
    var n = parseInt($('r-days').value, 10) || 7, g = $('r-goal').value.trim(), nm = $('r-name').value.trim(), pz = $('r-prize').value.trim();
    $('rv-title').textContent = nm ? nm + "'s Reward Chart" : 'My Reward Chart';
    $('rv-goal').textContent = g || 'My goal';
    $('rv-prize').textContent = pz ? 'Reward: ' + pz : '';
    var grid = $('rv-grid'); grid.textContent = '';
    grid.setAttribute('data-n', n);
    for (var i = 1; i <= n; i++) {
      var c = document.createElement('div'); c.className = 'ch-cell';
      var t = document.createElement('span'); t.textContent = 'Day ' + i;
      var s = document.createElement('i'); s.setAttribute('aria-hidden', 'true');
      c.appendChild(t); c.appendChild(s); grid.appendChild(c);
    }
  }
  ['r-name', 'r-goal', 'r-days', 'r-prize'].forEach(function (id) {
    $(id).addEventListener('input', chartRender); $(id).addEventListener('change', chartRender);
  });

  function printWhich(w) {
    document.body.setAttribute('data-print', w);
    var done = function () { document.body.removeAttribute('data-print'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(function () { window.print(); }, 50);
  }
  $('c-print').addEventListener('click', function () { certRender(); printWhich('cert'); });
  $('r-print').addEventListener('click', function () { chartRender(); printWhich('chart'); });

  certRender(); chartRender();
})();
