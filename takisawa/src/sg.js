/* 施工ギャラリー：屋根の形に並ぶ写真。写真は公式サイト（wixstatic）のものを直接表示する */
(function(){
var W=window,D=document,R=D.querySelector('[data-sg]');if(!R||R.__sg)return;R.__sg=1;
var DATA=/*DATA*/[];
var CFG={only:R.getAttribute('data-only')||'',first:+R.getAttribute('data-first')||0};
if(CFG.only)DATA=DATA.filter(function(e){return e.k===CFG.only});
var LD=(R.getAttribute('data-lead')||'').split(',').map(Number);
var RM=W.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches,SP=function(){return W.innerWidth<1000};
var q=function(s){return R.querySelector(s)},el=function(t,c,h){var e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var U=function(id,w,h,k,f){return'https://static.wixstatic.com/media/'+id+'/v1/'+(f?'fit':'fill')+'/w_'+w+',h_'+h+',al_c,q_'+(k||80)+',enc_auto/x.jpg'};
var TH=function(id){return U(id,340,290,74)};
var KN={f:'葺き替え',c:'カバー工法'},SN={b:'施工前',w:'工事中',a:'完成'};
var CL=[['black','黒','#23242a'],['gray','グレー','#7d8189'],['brown','茶','#6b4634'],['red','赤','#a52a33'],['orange','オレンジ','#cf7527'],['blue','青','#2f4f86'],['green','緑','#4d7a5c'],['white','白','#e6e8ea']];
var F={k:'all',c:''},cur=DATA[0],view=-1;
/* ---- 並べる写真 ---- */
function photos(){
 var L=DATA.filter(function(e){return(F.k==='all'||F.k==='w'||F.k==='ba'&&e.ba||F.k===e.k)&&(!F.c||e.c===F.c)}),by={},ord=[],i,p;
 L.forEach(function(e){(by[e.c]=by[e.c]||[]).push(e)});               /* 色がかたよらないように順番に取る */
 for(i=0;ord.length<L.length;i++)CL.forEach(function(c){var a=by[c[0]];if(a&&a[i])ord.push(a[i])});
 if(LD[0])ord.sort(function(a,b){var i=LD.indexOf(a.i),j=LD.indexOf(b.i);return(i<0?99:i)-(j<0?99:j)});   /* このページの主役の現場を先に */
 var out=[],q=ord.map(function(e){
  var a=[],w=[],m=[];e.p.forEach(function(x,n){(x[1]==='w'?w:x[1]==='a'?a:m).push({e:e,n:n})});
  if(F.k==='w')return w;if(F.k==='ba')return a.slice(0,1);
  var r=[];while(a.length||w.length){if(a.length)r.push(a.shift());if(a.length)r.push(a.shift());if(w.length)r.push(w.shift())}return r});
 for(i=0,p=1;p;i++){p=0;q.forEach(function(r){if(r[i]){out.push(r[i]);p=1}})}
 return out;
}
/* ---- 絞り込み ---- */
var fb=q('[data-sg-f]'),ks=CFG.only?[['all','すべて'],['ba','施工前とくらべる'],['w','工事中']]:[['all','すべて'],['f','葺き替え'],['c','カバー工法'],['w','工事中']];
ks.forEach(function(k){var b=el('button','k',k[1]);b.type='button';b.setAttribute('aria-pressed',k[0]==='all');b.onclick=function(){F.k=k[0];if(!photos().length)F.c='';sync();lay(1)};b._k=k[0];fb.appendChild(b)});
var cw=el('div','sg-cl','<span>屋根の色</span>');fb.appendChild(cw);
CL.forEach(function(c){if(!DATA.some(function(e){return e.c===c[0]}))return;var b=el('button','','<i style="--c:'+c[2]+'"></i>');b.type='button';b.title=c[1];b.setAttribute('aria-label','屋根の色 '+c[1]);b._c=c[0];
 b.onclick=function(){F.c=F.c===c[0]?'':c[0];if(!photos().length)F.k='all';sync();lay(1)};cw.appendChild(b)});
function sync(){[].forEach.call(fb.querySelectorAll('.k'),function(b){b.setAttribute('aria-pressed',b._k===F.k)});[].forEach.call(cw.querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',b._c===F.c)})}
/* ---- 大きい写真 ---- */
var P=q('[data-sg-p]'),B=q('[data-sg-b]'),I=q('[data-sg-i]');
var lb1=el('span','sg-lb l'),lb2=el('span','sg-lb r','完成'),hl=el('div','sg-hl');
hl.tabIndex=0;hl.setAttribute('role','slider');hl.setAttribute('aria-label','施工前と完成をくらべる線');hl.setAttribute('aria-valuemin',0);hl.setAttribute('aria-valuemax',100);
P.appendChild(lb1);P.appendChild(lb2);P.appendChild(hl);
var pos=50,pa=0;
function setP(v){pos=Math.max(0,Math.min(100,v));P.style.setProperty('--p',pos+'%');hl.setAttribute('aria-valuenow',Math.round(pos))}
function sweep(){cancelAnimationFrame(pa);if(RM){setP(50);return}var t0=0;setP(96);pa=requestAnimationFrame(function f(t){t0=t0||t;var k=Math.min(1,(t-t0)/1100);k=1-Math.pow(1-k,3);setP(96-46*k);if(k<1)pa=requestAnimationFrame(f)})}
function layer(x,c){
 var d=el('div','ly in '+(c||'')+(x[2]?' pt':'')),s=SP(),im=new Image();d.style.backgroundImage='url("'+TH(x[0])+'")';im.alt='';im.decoding='async';im.draggable=false;
 im.style.opacity=0;im.onload=function(){im.style.opacity=1};im.src=x[2]?U(x[0],s?800:1200,s?600:860,82,1):s?U(x[0],820,615,80):U(x[0],1240,886,82);d.appendChild(im);return d}
function put(ls){var old=[].slice.call(P.querySelectorAll('.ly'));ls.forEach(function(l){P.insertBefore(l,lb1)});setTimeout(function(){old.forEach(function(o){o.remove()})},RM?0:360)}
function show(n){
 view=n;var e=cur,b=e.p.filter(function(x){return x[1]==='b'})[0],a=e.p.filter(function(x){return x[1]==='a'})[0],nm=(e.a?e.a+'の':'')+KN[e.k];
 if(n<0){P.classList.add('cmp');put([layer(a),layer(b,'bf')]);lb1.textContent='施工前';P.setAttribute('role','group');P.setAttribute('aria-label',nm+'　施工前と完成の写真');sweep()}
 else{cancelAnimationFrame(pa);P.classList.remove('cmp');put([layer(e.p[n])]);lb1.textContent=SN[e.p[n][1]];P.setAttribute('role','img');P.setAttribute('aria-label',nm+'　'+SN[e.p[n][1]]+'の写真')}
 [].forEach.call(B.children,function(c){c.setAttribute('aria-pressed',c._n===n);if(c._n===n&&B.scrollWidth>B.clientWidth)B.scrollTo({left:c.offsetLeft-B.offsetLeft-60,behavior:RM?'auto':'smooth'})});
 mark();
}
function info(e){
 var r=[];if(e.e)r.push(['金額',e.e,'y']);if(e.r)r.push(['もとの屋根',(e.y?'築'+e.y+'年 ':'')+e.r]);else if(e.y)r.push(['築年数','築'+e.y+'年']);if(e.d)r.push(['工期',e.d]);if(e.m)r.push(['使った材料',e.m]);
 return'<p class="sg-kd" style="margin:0"><b class="'+e.k+'">'+KN[e.k]+'</b>'+esc(e.a||'')+'</p><h3 class="sg-h">'+esc(e.h)+'</h3><dl class="sg-dl">'+r.map(function(x){return'<div class="'+(x[2]||'')+'"><dt>'+x[0]+'</dt><dd>'+esc(x[1])+'</dd></div>'}).join('')+'</dl><a class="sg-lk" target="_top" href="'+esc(e.u)+'">この工事の記事を読む</a><div class="sg-nv"><button type="button">前の現場</button><button type="button">次の現場</button></div>';
}
function open(e,n){
 cur=e;B.innerHTML='';
 if(e.ba){var b0=e.p.filter(function(x){return x[1]==='b'})[0],a0=e.p.filter(function(x){return x[1]==='a'})[0],c=el('button','','<div class="c2"><img alt="" src="'+TH(b0[0])+'"><img alt="" src="'+TH(a0[0])+'"></div>くらべる');c.type='button';c._n=-1;c.onclick=function(){show(-1)};B.appendChild(c)}
 e.p.forEach(function(x,i){var c=el('button','','<img alt="" loading="lazy" src="'+TH(x[0])+'">'+SN[x[1]]);c.type='button';c._n=i;c.onclick=function(){show(i)};B.appendChild(c)});
 I.innerHTML=info(e);
 var nv=I.querySelectorAll('.sg-nv button');nv[0].onclick=function(){step(-1)};nv[1].onclick=function(){step(1)};
 show(n==null?(e.ba?-1:e.p.findIndex(function(x){return x[1]==='a'})):n);
}
function step(d){var L=[],s={};photos().forEach(function(p){if(!s[p.e.i]){s[p.e.i]=1;L.push(p.e)}});var i=L.indexOf(cur);open(L[(i+d+L.length)%L.length]||L[0])}
/* スライダー */
var dg=null;
P.addEventListener('pointerdown',function(e){if(!P.classList.contains('cmp')||e.button>0)return;dg={x:e.clientX,y:e.clientY,on:e.pointerType==='mouse'};cancelAnimationFrame(pa);if(dg.on){try{P.setPointerCapture(e.pointerId)}catch(_){}mvP(e)}});
function mvP(e){var r=P.getBoundingClientRect();setP((e.clientX-r.left)/r.width*100)}
P.addEventListener('pointermove',function(e){if(!dg)return;if(!dg.on){if(Math.abs(e.clientX-dg.x)<5)return;dg.on=true;try{P.setPointerCapture(e.pointerId)}catch(_){}}mvP(e)});
['pointerup','pointercancel'].forEach(function(t){P.addEventListener(t,function(e){if(dg&&t==='pointerup'&&!dg.on)mvP(e);dg=null})});
hl.addEventListener('keydown',function(e){var d={ArrowLeft:-4,ArrowRight:4,Home:-100,End:100}[e.key];if(d){e.preventDefault();cancelAnimationFrame(pa);setP(pos+d)}});
/* ---- 屋根 ---- */
var RF=q('[data-sg-r]'),PL=el('div','sg-pl'),MV=el('div','sg-mv'),CT=el('div','sg-ct');
RF.innerHTML='<svg class="sg-mt" viewBox="0 0 1280 134" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 134V104l70-8 88-14 74 5 96-22 72-6 64-17 58-15 47-20 24-3 20 9 34 6 41 21 58 14 66 22 82 13 74 17 96 4 92 12 124 3v29z" fill="#2a303b" opacity=".9"/><path d="M0 134v-13l150-9 170 6 190-11 210 9 240-6 320 11v13z" fill="#1e2128"/></svg>';
PL.appendChild(el('div','sg-rg'));PL.appendChild(MV);RF.appendChild(PL);RF.appendChild(el('div','sg-ev'));RF.appendChild(CT);
RF.setAttribute('role','group');RF.setAttribute('aria-label','施工写真。左右の矢印キーで選べます');
var ic=function(d){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'};
var ps=el('button','ps'),bl=el('button','',ic('M15 5l-7 7 7 7')),br=el('button','',ic('M9 5l7 7-7 7'));bl.setAttribute('aria-label','左の写真へ');br.setAttribute('aria-label','右の写真へ');[ps,bl,br].forEach(function(b){b.type='button';CT.appendChild(b)});
var auto=!RM;function pl(){ps.textContent=auto?'止める':'動かす'}pl();ps.onclick=function(){auto=!auto;pl();kick()};
var G={},T=[],off=0,vx=0,tgt=null,vis=false,near=false,hov=false,raf=0,last=0;
function geo(){var s=SP(),w=W.innerWidth;G=s?{rows:3,w:138,h:112,gx:3,gy:-7,m:1.32}:{rows:4,w:238,h:192,gx:4,gy:-12,m:1.4};G.sx=G.w+G.gx;G.sy=G.h+G.gy;G.vw=RF.clientWidth||w;PL.style.setProperty('--h',G.rows*G.sy-G.gy+'px');RF.style.setProperty('--w',G.w+'px');RF.style.setProperty('--th',G.h+'px');G.half=G.vw*G.m/2+G.sx}
function lay(an){
 geo();var L=photos(),n=L.length,cs={};L.forEach(function(p){cs[p.e.i]=1});
 q('[data-sg-n]').innerHTML='<b>'+n+'</b>枚　'+Object.keys(cs).length+'現場';
 var need=Math.ceil(2*G.half/G.sx)+2,cols=Math.max(Math.ceil(n/G.rows),need),tot=cols*G.rows,fr=D.createDocumentFragment();
 MV.textContent='';T=[];off=0;vx=0;tgt=null;G.L=cols*G.sx;
 for(var i=0;i<tot;i++){var p=L[i<n?i:(i+(n>>1))%n],r=G.rows-1-i%G.rows,c=Math.floor(i/G.rows),b=el('button','sg-tl');
  b.type='button';b.tabIndex=-1;b.style.top=r*G.sy+'px';b.style.zIndex=G.rows-r;
  if(i>=n)b.setAttribute('aria-hidden','true');
  b.setAttribute('aria-label',(p.e.a?p.e.a+' ':'')+KN[p.e.k]+' '+SN[p.e.p[p.n][1]]+'の写真を大きく見る');
  b.innerHTML='<img alt="" draggable="false"><span>'+esc(p.e.a||KN[p.e.k])+(p.e.p[p.n][1]==='w'?'　工事中':p.e.a?'　'+KN[p.e.k]:'')+'</span>';
  var t={b:b,im:(b.style.backgroundColor='#'+p.e.p[p.n][3],b.firstChild),p:p,x:c*G.sx+(r%2?G.sx/2:0),k:null,r:r,i:i};b._t=t;T.push(t);fr.appendChild(b)}
 MV.appendChild(fr);T[0].b.tabIndex=0;place();mark();
 if(an&&!RM&&W.Element.prototype.animate)T.forEach(function(t){if(Math.abs(t.X)>G.half)return;   /* 軒先から棟へ、1段ずつ葺く */
  var d=(G.rows-1-t.r)*110+(t.X/G.half+1)*150;t.b.animate([{opacity:0,transform:t.tf+' translateY(-46px) scale(1.05)'},{opacity:1,transform:t.tf}],{duration:380,delay:d,easing:'cubic-bezier(.2,.8,.25,1)',fill:'backwards'})});
 kick();
}
function place(){
 var h=G.half,L=G.L,mid=G.vw/2;MV.style.transform='translate3d('+(mid+off).toFixed(2)+'px,0,0)';
 for(var i=0;i<T.length;i++){var t=T[i],x=t.x+off,k=-Math.floor((x+L/2)/L);t.X=x+k*L;
  if(k!==t.k){t.k=k;t.tf='translate3d('+(t.x+k*L-G.w/2)+'px,0,0)';t.b.style.transform=t.tf}
  var v=Math.abs(t.X)<h;if(v!==t.v){t.v=v;t.b.style.visibility=v?'visible':'hidden'}
  if(near&&!t.s&&Math.abs(t.X)<h+G.sx*3){t.s=1;t.im.onload=function(){this.className='ok'};t.im.src=TH(t.p.e.p[t.p.n][0])}}
}
function mark(){T.forEach(function(t){var on=t.p.e===cur&&(view<0?t.p.e.p[t.p.n][1]==='a'&&t.p.n===t.p.e.p.findIndex(function(x){return x[1]==='a'}):t.p.n===view);if(on!==t.on){t.on=on;t.b.classList.toggle('on',on)}})}
function tick(t){raf=0;var dt=Math.min(48,t-last||16);last=t;
 if(!dr){if(tgt!=null){var d=tgt-off;off+=d*(1-Math.pow(.0025,dt/1000*2));if(Math.abs(d)<.4){off=tgt;tgt=null}}
  else if(Math.abs(vx)>.01){off+=vx*dt;vx*=Math.pow(.0035,dt/1000)}
  else if(auto&&!hov)off-=dt*(SP()?.014:.022)}
 place();if(vis&&(dr||tgt!=null||Math.abs(vx)>.01||auto&&!hov))raf=requestAnimationFrame(tick)}
function kick(){if(!raf&&vis){last=performance.now();raf=requestAnimationFrame(tick)}else if(!vis)place()}
var dr=null,mvd=false;
RF.addEventListener('pointerdown',function(e){if(e.button>0||e.target.closest('.sg-ct'))return;mvd=false;dr={x:e.clientX,o:off,lx:e.clientX,t:e.timeStamp,c:0};vx=0;tgt=null;kick()});
RF.addEventListener('pointermove',function(e){if(!dr)return;var d=e.clientX-dr.x;if(!dr.c){if(Math.abs(d)<6)return;dr.c=1;mvd=true;dr.x=e.clientX;d=0;RF.classList.add('dr');try{RF.setPointerCapture(e.pointerId)}catch(_){}}
 off=dr.o+d*1.12;var dt=e.timeStamp-dr.t;if(dt>0){vx=vx*.6+(e.clientX-dr.lx)*1.12/dt*.4;dr.lx=e.clientX;dr.t=e.timeStamp}kick()});
['pointerup','pointercancel'].forEach(function(t){RF.addEventListener(t,function(e){if(!dr)return;if(e.timeStamp-dr.t>90)vx=0;vx=Math.max(-2.6,Math.min(2.6,vx));dr=null;RF.classList.remove('dr');kick()})});
RF.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')hov=true});RF.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){hov=false;kick()}});
bl.onclick=function(){tgt=(tgt==null?off:tgt)+G.sx*3;vx=0;kick()};br.onclick=function(){tgt=(tgt==null?off:tgt)-G.sx*3;vx=0;kick()};
var pv=1;
RF.addEventListener('click',function(e){var b=e.target.closest('.sg-tl');if(!b)return;if(mvd){mvd=false;e.preventDefault();return}pick(b._t)});
function pick(t){
 var e=t.p.e,x=e.p[t.p.n],isA=t.p.n===e.p.findIndex(function(y){return y[1]==='a'}),r0=t.b.getBoundingClientRect();
 open(e,e.ba&&isA?-1:t.p.n);
 if(!RM&&W.Element.prototype.animate){var z=R.getBoundingClientRect(),r1=P.getBoundingClientRect(),f=el('img','sg-fly');f.alt='';f.src=TH(x[0]);f.style.cssText='left:'+(r1.left-z.left)+'px;top:'+(r1.top-z.top)+'px;width:'+r1.width+'px;height:'+r1.height+'px;transform-origin:0 0';R.appendChild(f);
  var a=f.animate([{transform:'translate('+(r0.left-r1.left)+'px,'+(r0.top-r1.top)+'px) scale('+r0.width/r1.width+','+r0.height/r1.height+')'},{transform:'none'}],{duration:460,easing:'cubic-bezier(.3,.75,.2,1)'});a.onfinish=function(){f.animate([{opacity:1},{opacity:0}],{duration:180}).onfinish=function(){f.remove()}};setTimeout(function(){f.remove()},900)}
 if(pv<.72)try{q('[data-sg-s]').scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})}catch(_){}
}
RF.addEventListener('keydown',function(e){var b=e.target.closest('.sg-tl');if(!b)return;var i=b._t.i,n={ArrowRight:i+G.rows,ArrowLeft:i-G.rows,ArrowUp:i+1,ArrowDown:i-1}[e.key];if(n==null)return;e.preventDefault();var t=T[(n+T.length)%T.length];b.tabIndex=-1;t.b.tabIndex=0;var c=off-t.X;off=c;vx=0;tgt=null;auto=false;pl();place();t.b.focus({preventScroll:true})});
if(W.IntersectionObserver){
 new IntersectionObserver(function(a){if(a[0].isIntersecting&&!near){near=true;place()}},{rootMargin:'1500px 0px'}).observe(RF);
 new IntersectionObserver(function(a){vis=a[0].isIntersecting;if(vis){near=true;kick()}},{rootMargin:'60px 0px'}).observe(RF);
 new IntersectionObserver(function(a){pv=a[a.length-1].intersectionRatio},{threshold:[0,.25,.5,.72,.9,1]}).observe(P);
 var st=0;new IntersectionObserver(function(a,o){if(a[0].isIntersecting&&!st){st=1;o.disconnect();open(cur)}},{rootMargin:'1400px 0px'}).observe(P);
}else{near=vis=true;open(cur)}
cur=photos()[0].e;if(CFG.first)DATA.forEach(function(e){if(e.i===CFG.first)cur=e});
var lw=W.innerWidth,rt;W.addEventListener('resize',function(){if(W.innerWidth===lw)return;lw=W.innerWidth;clearTimeout(rt);rt=setTimeout(function(){lay(0);ifh()},180)});
lay(0);
/* 携帯：説明欄の高さを一番長い現場に合わせ、切り替えてもページが動かないようにする */
function ifh(){I.style.removeProperty('--ifh');if(!SP())return;var x=el('div','sg-if'),m=0;x.style.cssText='position:absolute;visibility:hidden;left:0;min-height:0;width:'+I.clientWidth+'px';I.parentNode.appendChild(x);DATA.forEach(function(e){x.innerHTML=info(e);m=Math.max(m,x.offsetHeight)});x.remove();I.style.setProperty('--ifh',m+'px')}
ifh();
R.__sgAPI={open:open,data:DATA,photos:photos};
})();
