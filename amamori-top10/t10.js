(function(){
var R=document.getElementById('t10');if(!R)return;
var W=window,Z=/*ZOOM*/{},map=R.querySelector('.t10-map'),cam=R.querySelector('.t10-cam'),fuyu=R.querySelector('.t10-fuyu'),cur=1,z=false,ok=false;
var rd=W.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function all(s){return [].slice.call(R.querySelectorAll(s))}
/* 枠の外（Wixのページ）を動かしてもらう */
W.addEventListener('message',function(e){if(e.source===W.parent&&e.data&&e.data.tk==='gz-ok')ok=true});
function say(m){if(W.parent===W)return;m.tk='gz-go';m.w=W.innerWidth;try{W.parent.postMessage(m,'*')}catch(e){}}
function hi(){if(!ok)say({hi:1,y:0})}
hi();W.addEventListener('load',function(){hi();setTimeout(hi,1500)});
function go(t){say({y:Math.max(0,Math.round(t.getBoundingClientRect().top+W.pageYOffset-8)),s:!rd});if(!ok)t.scrollIntoView({behavior:rd?'auto':'smooth',block:'start'})}
function snow(){if(fuyu.dataset.src){fuyu.src=fuyu.dataset.src;fuyu.removeAttribute('data-src')}}
function shoot(){
 var k=Z[cur],s=z?k[2]:1,f=function(c){return z?Math.min(0,Math.max(1-s,.5-c*s))*100:0};
 cam.style.transform='translate('+f(k[0])+'%,'+f(k[1])+'%) scale('+s+')';
 map.style.setProperty('--z',s);map.classList.toggle('is-z',z);
 R.querySelector('.t10-zm').setAttribute('aria-pressed',z);
 var tx=f(k[0])/100,ty=f(k[1])/100;   /* 画面の外・ボタンの下に来た番号は消す */
 all('.t10-pin').forEach(function(p){var x=parseFloat(p.style.left)/100*s+tx,y=parseFloat(p.style.top)/100*s+ty;p.classList.toggle('is-off',z&&!p.classList.contains('is-on')&&(x<.05||x>.95||y<.06||y>.94||(x>.56&&y>.82)))});
}
function pick(n,zoom){
 cur=(n+9)%10+1;z=zoom;
 all('[data-n]').forEach(function(e){var on=+e.getAttribute('data-n')===cur;e.classList.toggle('is-on',on);if(e.tagName==='BUTTON')e.setAttribute('aria-pressed',on)});
 if(cur===9)snow();map.classList.toggle('is-fuyu',cur===9);shoot();
}
R.addEventListener('click',function(e){
 var b=e.target.closest('button');if(!b)return;
 if(b.classList.contains('t10-zm')){z=!z;shoot();return}
 if(b.classList.contains('t10-nv')){pick(cur+(b.classList.contains('t10-nv--n')?1:-1),true);return}
 var n=+b.getAttribute('data-n');if(!n)return;
 pick(n,true);if(b.classList.contains('t10-row')&&W.innerWidth<900)go(map);
});
/* 絵を横にはらうと、となりの順位へ */
var x0,y0;map.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
map.addEventListener('touchend',function(e){var t=e.changedTouches[0],dx=t.clientX-x0;if(Math.abs(dx)>45&&Math.abs(dx)>1.6*Math.abs(t.clientY-y0))pick(cur+(dx<0?1:-1),true)},{passive:true});
/* 冬の絵は、このセクションが近づいてから読む */
if(W.IntersectionObserver)new IntersectionObserver(function(a,o){if(a[0].isIntersecting){o.disconnect();setTimeout(snow,2500)}}).observe(map);
})();
