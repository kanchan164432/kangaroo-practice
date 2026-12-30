(function(){var i=document.getElementById('gs'),r=document.getElementById('gsr'),D=window.GAME_INDEX||[];if(!i||!r)return;
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
i.addEventListener('input',function(){var q=i.value.trim().toLowerCase();if(!q){r.innerHTML='';return}
var w=q.split(/\s+/),m=D.filter(function(g){var h=(g[0]+' '+g[3]).toLowerCase();return w.every(function(x){return h.indexOf(x)>-1})});
m.sort(function(a,b){return (b[0].toLowerCase().indexOf(q)===0)-(a[0].toLowerCase().indexOf(q)===0)});
r.innerHTML=m.length?m.slice(0,24).map(function(g){return '<li><a href="'+g[2]+'"><span class="em" aria-hidden="true">'+esc(g[1])+'</span><span>'+esc(g[0])+'<small>'+esc(g[3])+'</small></span></a></li>'}).join(''):'<li>No game found. Try another word.</li>'});
i.addEventListener('keydown',function(e){if(e.key==='Enter'){var a=r.querySelector('a');if(a)location.href=a.getAttribute('href')}})})();
