/* 瓦棒葺き×カバー工法：3D動画の章、回せる模型、写真の入れ替え */
(function(){
var W=window,D=document,$=function(i){return D.getElementById(i)},RM=W.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches,SP=W.innerWidth<1000;
var root=$('kawarabo');if(!root)return;
/* 動画 */
(function(){
if(!$('kbVid'))return;
var CH={"s1": 0.0, "s2": 5.5, "s3": 9.0, "s5": 18.0, "s6": 22.667, "s7": 27.667, "s8": 36.5, "s9": 40.0, "end": 47.0},v=$('kbVid'),box=$('kbV'),cb=[].slice.call($('kbCh').children),pl=$('kbPl'),user=false,inv=false;
function load(){if(!v.src){v.src=v.getAttribute(SP?'data-sd':'data-hd');v.load()}}
function play(){load();var p=v.play();if(p&&p.catch)p.catch(function(){})}
v.addEventListener('playing',function(){box.classList.add('on');pl.setAttribute('aria-label','動画を止める')});v.addEventListener('pause',function(){if(!v.ended&&user)box.classList.remove('on');pl.setAttribute('aria-label','動画を再生する')});
pl.onclick=function(){user=true;if(v.paused)play();else v.pause()};
var T=cb.map(function(b){return CH[b.getAttribute('data-s')]||0});T.push(CH.end||1);
cb.forEach(function(b,i){b.onclick=function(){load();user=false;var go=function(){v.currentTime=T[i]+.04;play()};if(v.readyState>0)go();else v.addEventListener('loadedmetadata',go,{once:true})}});
var vr=0;function vt(){vr=0;var t=v.currentTime;cb.forEach(function(b,i){var p=Math.max(0,Math.min(1,(t-T[i])/(T[i+1]-T[i])));b.firstChild.style.setProperty('--p',p.toFixed(3));b.classList.toggle('on',p>0&&p<1)});if(!v.paused&&inv)vr=requestAnimationFrame(vt)}
v.addEventListener('playing',function(){if(!vr)vr=requestAnimationFrame(vt)});v.addEventListener('seeked',vt);
if(W.IntersectionObserver)new IntersectionObserver(function(a){inv=a[0].isIntersecting&&a[0].intersectionRatio>.45;if(inv){if(!user&&!RM)play();else if(!v.paused&&!vr)vr=requestAnimationFrame(vt)}else if(!v.paused){v.pause()}},{threshold:[0,.45,.6]}).observe(v);
})();
/* いちばん下：心木ありの動画。押したときだけ読み込む */
(function(){var o=$('kbO');if(!o)return;var v=$('kbOv');$('kbOb').onclick=function(){if(!v.src){v.src=v.getAttribute(SP?'data-sd':'data-hd');v.load()}o.classList.add('on');v.controls=true;var p=v.play();if(p&&p.catch)p.catch(function(){});v.focus({preventScroll:true})};
if(W.IntersectionObserver)new IntersectionObserver(function(a){if(!a[0].isIntersecting&&!v.paused)v.pause()}).observe(v)})();
/* 模型 */
var c=$('kbC'),x=c.getContext('2d'),NA=25,F={},st=1,ang=9,prev=null,fade=1,touched=false,cr=0,MB="kb/m3/",box3=c.parentNode;
if(SP){c.width=560;c.height=402}
function src(s,a){return MB+(SP?'s':'m')+s+'_'+(a<10?'0':'')+a+'.webp'}
function get(s,a){var k=s+'_'+a;if(!F[k]){var i=F[k]=new Image();i.decoding='async';i.onload=function(){i.ok=1;draw()};i.src=src(s,a)}return F[k]}
function near(s,a){for(var d=0;d<NA;d++){var i=F[s+'_'+(a-d)],j=F[s+'_'+(a+d)];if(i&&i.ok)return i;if(j&&j.ok)return j}}
function want(s){var o=[],i;for(i=0;i<NA;i++)o.push(i);o.sort(function(p,q){return Math.abs(p-ang)-Math.abs(q-ang)});o.forEach(function(a){get(s,a)})}
function draw(){if(cr)return;cr=requestAnimationFrame(function(){cr=0;var a=Math.round(ang),n=near(st,a),p=prev&&fade<1?near(prev,a):0;if(!n&&!p)return;x.clearRect(0,0,c.width,c.height);
 if(p){x.globalAlpha=1;x.drawImage(p,0,0,c.width,c.height)}if(n){x.globalAlpha=p?fade:1;var up=p&&st>prev?(1-fade)*(1-fade)*-c.height*.09:0;x.drawImage(n,0,up,c.width,c.height);x.globalAlpha=1}})}
function anim(ms,fn,end){if(RM){fn(1);end&&end();return}var t0=0;requestAnimationFrame(function f(t){t0=t0||t;var k=Math.min(1,(t-t0)/ms);fn(k);if(k<1)requestAnimationFrame(f);else end&&end()})}
var ns=[].slice.call($('kbNo').querySelectorAll('button')),ss=[].slice.call($('kbSt').children),nx=$('kbNx');
function step(n){if(n===st)return;prev=st;st=n;fade=0;want(n);
 ns.forEach(function(b,i){b.setAttribute('aria-pressed',i===n-1);b.classList.toggle('dn',i<n-1)});$('kbNo').style.setProperty('--w',(n-1)/(ns.length-1)*100+'%');ss.forEach(function(d,i){d.classList.toggle('on',i===n-1)});nx.textContent=n===ns.length?'はじめから見る':'次の工程へ';
 var go=function(){anim(420,function(k){fade=1-Math.pow(1-k,3);draw()},function(){fade=1;prev=null;draw()})},w=0;(function wait(){if(near(n,Math.round(ang))||w++>40)go();else setTimeout(wait,50)})()}
ns.forEach(function(b,i){b.setAttribute('aria-label',(i+1)+'番目の工程 '+ss[i].querySelector('h4').textContent);b.onclick=function(){step(i+1)}});nx.onclick=function(){step(st===ns.length?1:st+1)};
var dg=null;
box3.addEventListener('pointerdown',function(e){if(e.button>0)return;dg={x:e.clientX,a:ang,on:0};touched=true});
box3.addEventListener('pointermove',function(e){if(!dg)return;var d=e.clientX-dg.x;if(!dg.on){if(Math.abs(d)<5)return;dg.on=1;box3.classList.add('dr');try{box3.setPointerCapture(e.pointerId)}catch(_){}}ang=Math.max(0,Math.min(NA-1,dg.a-d/(SP?12:20)));draw()});
['pointerup','pointercancel'].forEach(function(t){box3.addEventListener(t,function(){dg=null;box3.classList.remove('dr')})});
c.addEventListener('keydown',function(e){var d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();touched=true;ang=Math.max(0,Math.min(NA-1,Math.round(ang)+d));draw()}});
/* 写真の壁：残りの現場を開く */
(function(){var b=$('kbWb'),w=$('kbW');if(b)b.onclick=function(){w.appendChild($('kbWt').content);w.hidden=false;b.style.display='none';w.querySelector('a').focus({preventScroll:true})}})();
/* 写真の入れ替え */
[].forEach.call(root.querySelectorAll('[data-kb-p]'),function(b){b.onclick=function(){b.classList.toggle('sw')}});
if(W.IntersectionObserver){
 new IntersectionObserver(function(a,o){if(a[0].isIntersecting){want(1);o.disconnect()}},{rootMargin:'900px 0px'}).observe(box3);
 new IntersectionObserver(function(a,o){if(a[0].intersectionRatio>.6){o.disconnect();[2,3,4].forEach(function(s,i){setTimeout(function(){want(s)},900*(i+1))});if(!touched&&!RM)anim(2600,function(k){if(touched)return;var e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;ang=9+Math.sin(e*Math.PI*2)*5;draw()})}},{threshold:[0,.6,1]}).observe(box3);
}else want(1);
})();
