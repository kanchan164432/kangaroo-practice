/* Search every game from any screen: a round button at the bottom left opens a search box. Used by the Fun Zone, Brain Arcade and Play with Friends. */
(function(){
var b=document.createElement('button');b.id='gsb';b.textContent='🔍';b.setAttribute('aria-label','Search all games');b.title='Search all games';
var st=document.createElement('style');st.textContent='#gsb{position:fixed;right:12px;bottom:64px;z-index:65;width:52px;height:52px;border-radius:50%;border:0;background:#5f7dff;color:#fff;font-size:24px;cursor:pointer;box-shadow:0 3px 10px #0005}#gso{position:fixed;inset:0;z-index:2147483100;background:#0008;display:flex;justify-content:center;align-items:flex-start;padding:12px}#gso>div{background:#fff;border-radius:18px;padding:14px;width:100%;max-width:560px;max-height:90vh;overflow:auto;color:#222}#gso input{width:100%;box-sizing:border-box;min-height:48px;font-size:18px;padding:8px 14px;border:2px solid #5f7dff;border-radius:14px}#gso ul{list-style:none;margin:10px 0 0;padding:0}#gso a{display:flex;align-items:center;gap:10px;min-height:52px;padding:6px 10px;border-radius:12px;color:#1f2a6b;text-decoration:none;font-weight:600}#gso a:hover,#gso a:focus{background:#e9ecff}#gso small{display:block;font-weight:400;color:#555}#gso .e{font-size:26px}#gso .x{float:right;border:0;background:#eee;border-radius:12px;min-height:40px;padding:0 14px;font:inherit;cursor:pointer}';
document.head.appendChild(st);document.body.appendChild(b);
var D=null,ov=null;
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function load(cb){if(D)return cb();var s=document.createElement('script');s.src='games/search-index.js';s.onload=function(){D=window.GAME_INDEX||[];cb()};s.onerror=function(){D=[];cb()};document.head.appendChild(s)}
function close(){if(ov){ov.remove();ov=null}}
function open(){if(ov)return;ov=document.createElement('div');ov.id='gso';ov.innerHTML='<div role="dialog" aria-label="Search games"><button class="x" type="button">Close</button><b>🔍 Search all games</b><input type="search" placeholder="Type a game, like chess or snake" autocomplete="off" aria-label="Search games"><ul aria-live="polite"></ul></div>';document.body.appendChild(ov);
var i=ov.querySelector('input'),r=ov.querySelector('ul');i.focus();
ov.onclick=function(e){if(e.target===ov||e.target.className==='x'||e.target.closest('a'))setTimeout(close,50)};
function go(){var q=i.value.trim().toLowerCase();if(!q){r.innerHTML='';return}
load(function(){var w=q.split(/\s+/),m=D.filter(function(g){var h=(g[0]+' '+g[3]).toLowerCase();return w.every(function(x){return h.indexOf(x)>-1})});
m.sort(function(a,c){return (c[0].toLowerCase().indexOf(q)===0)-(a[0].toLowerCase().indexOf(q)===0)});
r.innerHTML=m.length?m.slice(0,30).map(function(g){return '<li><a href="'+g[4]+'"><span class="e" aria-hidden="true">'+esc(g[1])+'</span><span>'+esc(g[0])+'<small>'+esc(g[3])+'</small></span></a></li>'}).join(''):'<li>No game found. Try another word.</li>'})}
i.addEventListener('input',go);i.addEventListener('keydown',function(e){if(e.key==='Enter'){var a=r.querySelector('a');if(a){a.click()}}if(e.key==='Escape')close()});load(function(){})}
b.onclick=open;document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});

/* Play counter: counts each time a game is opened, every time, even by the same player (no names, no ids). Shown on popular.html. */
window.KPlay=function(key){try{if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname))return;
fetch('https://kangaroo-play.kanchan164432.workers.dev/board/play',{method:'POST',body:JSON.stringify({game:key}),keepalive:true}).catch(function(){})}catch(e){}};
/* Zoom: make the game bigger or smaller (saved on this device). Applies to the game area on the Fun Zone and Brain Arcade. */
var T=document.getElementById('app')||document.getElementById('main');
if(T){var L=[0.7,0.85,1,1.25,1.5,1.75,2,2.5],z=2;try{var sv=localStorage.getItem('kids.zoom2');if(sv!==null){var ix=L.indexOf(+sv);if(ix>=0)z=ix}else{var o=+localStorage.getItem('kids.zoom')||0;z=Math.min(L.length-1,o+2)}}catch(e){}
var zs=document.createElement('style');zs.textContent='#gzm{position:fixed;right:12px;bottom:124px;z-index:65;display:flex;flex-direction:column;gap:6px;align-items:center}#gzm button{width:52px;height:52px;border-radius:50%;border:0;background:#2b8a3e;color:#fff;font-size:24px;font-weight:800;cursor:pointer;box-shadow:0 3px 10px #0005}#gzm button:disabled{opacity:.4}#gzm span{background:#fff;border-radius:10px;padding:1px 8px;font-size:13px;font-weight:700;box-shadow:0 2px 6px #0003}';
document.head.appendChild(zs);
var bx=document.createElement('div');bx.id='gzm';bx.innerHTML='<button type="button" id="gz-p" aria-label="Zoom in, make the game bigger" title="Bigger">+</button><span id="gz-l"></span><button type="button" id="gz-m" aria-label="Zoom out, make the game smaller" title="Smaller">\u2212</button>';document.body.appendChild(bx);
function ap(){T.style.zoom=L[z]===1?'':L[z];document.getElementById('gz-l').textContent=Math.round(L[z]*100)+'%';document.getElementById('gz-p').disabled=z>=L.length-1;document.getElementById('gz-m').disabled=z<=0;try{localStorage.setItem('kids.zoom2',L[z])}catch(e){}if(window.KZoomUpd)window.KZoomUpd(Math.round(L[z]*100),z>=L.length-1,z<=0)}
document.getElementById('gz-p').onclick=function(){if(z<L.length-1){z++;ap()}};document.getElementById('gz-m').onclick=function(){if(z>0){z--;ap()}};window.KZoom={step:function(d){var n=z+d;if(n>=0&&n<L.length){z=n;ap()}},pct:function(){return Math.round(L[z]*100)}};ap()}
})();
