/* 枠の中のボタンで外側の画面を動かす：takisawa-pages/go-1229/go.js */
(function(){
var W=window,D=document;if(W.parent===W||W.__tkGo)return;W.__tkGo=1;
var ok=false,P=Element.prototype,org=P.scrollIntoView,rd=W.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function say(m){m.tk='gz-go';m.w=W.innerWidth;try{W.parent.postMessage(m,'*')}catch(e){}}
W.addEventListener('message',function(e){if(e.source===W.parent&&e.data&&e.data.tk==='gz-ok')ok=true});
function hi(){if(!ok)say({hi:1,y:0})}
hi();W.addEventListener('load',function(){hi();setTimeout(hi,1500);setTimeout(hi,5000)});
function inner(t){for(var x=t.parentElement;x&&x!==D.body&&x!==D.documentElement;x=x.parentElement){var c=getComputedStyle(x);if(c.position==='fixed')return true;if(/auto|scroll/.test(c.overflowY)&&x.scrollHeight>x.clientHeight+2)return true}return false}
P.scrollIntoView=function(o){
var b=o&&typeof o==='object'?o.block||'start':o===false?'end':'start';
if(b==='nearest'||b==='end'||inner(this))return org.apply(this,arguments);
var y=pos(this,b),sm=!rd&&!!(o&&o.behavior==='smooth');say({y:y,s:sm});
if(!ok)return org.apply(this,arguments);mihari(this,b,y,sm)};
function pos(t,b){return Math.max(0,Math.round(t.getBoundingClientRect().top+W.pageYOffset-(parseFloat(getComputedStyle(t).scrollMarginTop)||0)-(b==='center'?60:0)))}
var tm=0;function stop(){clearInterval(tm)}
function mihari(t,b,y,sm){stop();var n=0;tm=setInterval(function(){if(++n>12)return stop();var z=pos(t,b);if(Math.abs(z-y)>6){y=z;say({y:y,s:sm})}},250)}
['touchstart','wheel','keydown','mousedown'].forEach(function(k){W.addEventListener(k,stop,{passive:true,capture:true})});
D.addEventListener('click',function(e){
if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey)return;
var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;
var h=a.getAttribute('href').slice(1),t;if(!h)return;
try{t=D.getElementById(h)||D.getElementById(decodeURIComponent(h))}catch(_){}
if(!t)return;e.preventDefault();t.scrollIntoView({behavior:rd?'auto':'smooth',block:'start'})});
})();