/* 屋根リフォーム：小ページの行き来と、3Dのヒーロー */
(function(){
var W=window,D=document,FR=W.parent!==W,RM=W.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches,SP=W.innerWidth<1000;
var me=D.documentElement.getAttribute('data-p')||'',WH={"shindan": "", "genba": "", "guide": "", "colocover": "cover", "gallery": "cover", "cases": "cover", "inside": "cover", "ba": "fukikae", "snow": "fukikae", "kawarabo": "kawarabo", "colonial": "colonial", "materials": "zairyo", "price": "zairyo", "hikaku": "zairyo", "flow": "nagare", "pay": "nagare", "why": "nagare", "faq": "nagare", "rel": "nagare"};   /* WH：どの欄がどのページにあるか */
function say(m){if(FR)try{W.parent.postMessage(m,'*')}catch(_){}}
/* 外側（公式サイト）と話す：いまどのページかを伝え、住所（?p=）と「戻る」をまかせる */
var ack=false,wait=0,main=D.querySelector('main'),url=function(p,h){return(p||'index')+'.html'+(h?'#'+h:'')};
W.addEventListener('message',function(e){var m=e.data;if(e.source!==W.parent||!m)return;if(m.tk==='gz-p-ok')ack=true;else if(m.tk==='gz-goto'&&/^[a-z]*$/.test(m.p||'')){clearTimeout(wait);if((m.p||'')!==me)location.replace(url(m.p,/^[\w-]*$/.test(m.h||'')?m.h:''))}});
function hello(){say({tk:'gz-p',p:me,t:D.title,h:location.hash?1:0})}
hello();W.addEventListener('pageshow',function(e){if(e.persisted){main.style.opacity='';hello()}});
function go(p,h){clearTimeout(wait);main.style.transition='opacity .12s';main.style.opacity='.35';if(ack){say({tk:'gz-nav',to:p,h:h||''});wait=setTimeout(function(){location.href=url(p,h)},3000)}else{if(!h)main.scrollIntoView({block:'start'});wait=setTimeout(function(){location.href=url(p,h)},40)}}
D.addEventListener('click',function(e){
 if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey)return;
 var a=e.target.closest('[data-pg]');if(a){e.preventDefault();var p=a.getAttribute('data-pg');if(p===me&&!a.getAttribute('data-h'))main.scrollIntoView({block:'start',behavior:'smooth'});else go(p,a.getAttribute('data-h'));return}
 var b=e.target.closest('[data-go]');if(b){var g=b.getAttribute('data-go');if(!D.getElementById(g)&&WH[g]!=null){e.preventDefault();go(WH[g],g)}}});
/* ほかのページから欄を指定して来たとき */
var hs=location.hash.slice(1),ht=hs&&D.getElementById(hs),us=0;if(ht){['touchstart','wheel','keydown','mousedown'].forEach(function(k){W.addEventListener(k,function(){us=1},{passive:true,capture:true})});[60,450,1100].forEach(function(n){setTimeout(function(){if(!us)ht.scrollIntoView({block:'start'})},n)})}
/* いまいるページの見出しが見えるところまで横に送る */
var cu=D.querySelector('.pn [aria-current]');if(cu){var bx=cu.parentNode;bx.scrollLeft=Math.max(0,cu.offsetLeft-bx.offsetLeft-40)}
/* 触る前に読んでおく */
var pf={};function pre(p){if(pf[p]||p===me)return;pf[p]=1;var l=D.createElement('link');l.rel='prefetch';l.href=(p||'index')+'.html';D.head.appendChild(l)}
['pointerenter','touchstart','focusin'].forEach(function(k){D.addEventListener(k,function(e){var a=e.target.closest&&e.target.closest('[data-pg]');if(a)pre(a.getAttribute('data-pg'))},{passive:true,capture:true})});
/* ---- オークリッジの色 ---- */
var ok=D.querySelector('.tko-g');if(ok)ok.addEventListener('click',function(e){var b=e.target.closest('button');if(b)[].forEach.call(ok.children,function(c){c.setAttribute('aria-pressed',c===b)})});
/* 施工前の小さい写真：押すと入れ替わる */
[].forEach.call(D.querySelectorAll('[data-sw]'),function(b){b.onclick=function(){var w=b.classList.toggle('sw');b.setAttribute('aria-pressed',w)}});
/* 診断の結果に合わせて、カバー工法か葺き替えのページへ */
var dm=D.getElementById('dgM'),dt=D.getElementById('dgT');if(dm&&dt&&W.MutationObserver)new MutationObserver(function(){var t=dm.textContent,p={'カバー工法':'cover','葺き替え':'fukikae'}[t];dt.hidden=!p;if(p){dt.setAttribute('data-pg',p);dt.href=dt.href.replace(/p=\w+/,'p='+p);dt.textContent=t+'のページを見る'}}).observe(dm,{childList:true,characterData:true,subtree:true});
/* ---- 3Dのヒーロー ---- */
var H=D.querySelector('.h3');if(!H)return;
var V={},cur=H.getAttribute('data-k')||'c',one=H.classList.contains('solo'),touched=false,seen=false,
 ST={c:[['いまのコロニアル',0],['ルーフィング',.52],['板金の屋根',2.0],['棟と雪止め',4.4]],f:[['屋根をはがす',0],['新しい板',2.42],['防水シート',3.67],['新しい屋根',4.58],['雪止め',5.9]]},LEN={c:5.5,f:6.5};
[].forEach.call(H.querySelectorAll('video'),function(v){V[v.getAttribute('data-k')]=v;
 v.addEventListener('ended',function(){tick();if(!one&&!touched&&v===V.c)setTimeout(function(){if(!touched&&cur==='c')sel('f',true)},1500)});
 v.addEventListener('playing',function(){if(v===V[cur]){Object.keys(V).forEach(function(k){V[k].classList.toggle('on',V[k]===v)});run()}})});
function load(v){if(!v.getAttribute('src')){v.src=v.getAttribute(SP?'data-sp':'data-pc');v.load()}}
var sl=H.querySelector('.h3-s'),segs=[];
function steps(){sl.innerHTML='';segs=ST[cur].map(function(s,i){var e=i+1<ST[cur].length?ST[cur][i+1][1]:LEN[cur],l=D.createElement('li'),b=D.createElement('button');b.type='button';b.innerHTML='<i></i>'+s[0];l.appendChild(b);sl.appendChild(l);b.onclick=function(){touched=true;seek(s[1])};return{l:l,a:s[1],e:e}})}
var raf=0;function tick(){raf=0;var v=V[cur],t=v.ended?LEN[cur]:v.currentTime||0;segs.forEach(function(s,i){var p=Math.max(0,Math.min(1,(t-s.a)/(s.e-s.a)));s.l.style.setProperty('--p',p.toFixed(3));s.l.classList.toggle('on',t>=s.a&&(t<s.e||i===segs.length-1))});if(!v.paused&&!v.ended)run()}
function run(){if(!raf)raf=requestAnimationFrame(tick)}
function play(){var v=V[cur];load(v);var p=v.play();if(p&&p.catch)p.catch(function(){})}
function seek(t){var v=V[cur];load(v);var g=function(){v.currentTime=t+.02;play()};if(v.readyState>0)g();else v.addEventListener('loadedmetadata',g,{once:true})}
function sel(k,auto){cur=k;[].forEach.call(H.querySelectorAll('.h3-c a'),function(b){b.classList.toggle('on',b.getAttribute('data-k')===k)});steps();if(RM&&auto)return;Object.keys(V).forEach(function(o){if(o!==k)V[o].pause()});seek(0)}
/* PC：カードに乗せると、その工事の3Dが動く */
[].forEach.call(H.querySelectorAll('.h3-c a'),function(b){['pointerenter','focus'].forEach(function(n){b.addEventListener(n,function(e){if(e.pointerType==='touch'||SP)return;touched=true;if(cur!==b.getAttribute('data-k'))sel(b.getAttribute('data-k'))})})});
steps();tick();
if(!RM&&W.IntersectionObserver)new IntersectionObserver(function(a){var i=a[0].isIntersecting;if(i&&!seen){seen=true;setTimeout(play,650);if(!one)setTimeout(function(){load(V.f)},2600)}else if(!i&&!V[cur].paused)V[cur].pause();else if(i&&seen&&V[cur].paused&&!V[cur].ended&&V[cur].currentTime>.1)play()},{threshold:.2}).observe(H.querySelector('.h3-v'));
})();
