(function(W,D){
'use strict';
var $=function(s,r){return (r||D).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s))};
var SP=function(){return W.innerWidth<1000};
var LINE='https://line.me/R/oaMessage/@743xtwzx/?text=';
function lineURL(t){return LINE+encodeURIComponent(t)}
var hT=0,h0=0;function tell(H,h){if(W.parent===W)return false;try{W.parent.postMessage({tk:"gz-h",h:Math.ceil(H)+4,w:W.innerWidth},"*")}catch(_){}if(H<=h-2)return true;if(!h0)h0=Date.now();var n=4000-(Date.now()-h0);if(n<=0)return false;clearTimeout(hT);hT=setTimeout(fit,n+50);return true}
function fit(){var w=W.innerWidth,z=(w>=1000&&w<1128)?w/1128:1,e=D.documentElement,m=D.querySelector('main'),h=W.innerHeight;
var set=function(){e.style.zoom=z<1?z.toFixed(4):''};set();
if(m&&(h>5000||W.parent!==W)){var q=D.createElement('div'),i,H;q.style.cssText='position:absolute;left:0;top:0;width:1px;height:1000px;visibility:hidden;pointer-events:none';D.body.appendChild(q);   /* 物差し：Chrome と Safari で、縮めた後の高さの返り方が違うため */
for(i=0;i<8;i++){H=m.getBoundingClientRect().height*1000*(z<1?+z.toFixed(4):1)/q.getBoundingClientRect().height;if(!i&&tell(H,h))break;if(H<=h-2)break;z=z*(h-4)/H;set()}
q.remove()}}
fit();W.addEventListener('resize',fit);W.addEventListener('load',function(){fit();setTimeout(fit,1500)});
/* 送っている途中で欄が伸びたとき（Safari）、枠からはみ出す分だけ縮め直す */
if(W.ResizeObserver){var fT=0,fM=D.querySelector('main');if(fM)new ResizeObserver(function(){clearTimeout(fT);fT=setTimeout(function(){var h=W.innerHeight;if((h>5000||W.parent!==W)&&fM.getBoundingClientRect().bottom+(W.pageYOffset||0)>0&&D.documentElement.scrollHeight>h+1)fit()},120)}).observe(fM)}
D.addEventListener('click',function(e){var b=e.target.closest('[data-go]');if(!b)return;var t=D.getElementById(b.getAttribute('data-go'));if(t){e.preventDefault();try{t.scrollIntoView({behavior:'smooth',block:'start'})}catch(_){t.scrollIntoView()}}});
var PEND=[];
function near(el,fn,m){if(!el)return;var done=false,go=function(){if(done)return;done=true;fn()};PEND.push({el:el,go:go});
if(!('IntersectionObserver' in W)){go();return}
var io=new IntersectionObserver(function(es){for(var i=0;i<es.length;i++)if(es[i].isIntersecting){io.disconnect();go();return}},{rootMargin:(m||800)+'px 0px'});
io.observe(el);var s=el.closest('section,.trust,.toc');s=s&&s.previousElementSibling;if(s)io.observe(s)}
function before(a,b){return !!(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING)}
function warm(){var imgs=$$('img[loading=lazy]').concat($$('.cs img.b')),k=0,busy=0,N=SP()?3:5;
function next(){while(busy<N&&k<imgs.length){var im=imgs[k++];PEND.forEach(function(p){if(before(p.el,im))p.go()});
if(im.getAttribute('src')&&im.complete&&im.naturalWidth)continue;busy++;var f=function(){busy--;next()};im.addEventListener('load',f,{once:true});im.addEventListener('error',f,{once:true});
if(!im.getAttribute('src')&&im.getAttribute('data-src'))im.src=im.getAttribute('data-src');else im.loading='eager'}
if(k>=imgs.length&&!busy)PEND.forEach(function(p){p.go()})}
next()}
W.addEventListener('load',function(){setTimeout(warm,SP()?1200:600)});
function ba(el){
var drag=false,used=false;
function set(x){var r=el.getBoundingClientRect();var p=Math.max(0,Math.min(100,(x-r.left)/r.width*100));el.style.setProperty('--p',p+'%')}
el.addEventListener('pointerdown',function(e){drag=true;used=true;el.__used=1;set(e.clientX);try{el.setPointerCapture(e.pointerId)}catch(_){}});
el.addEventListener('pointermove',function(e){if(drag)set(e.clientX)});
['pointerup','pointercancel','lostpointercapture'].forEach(function(n){el.addEventListener(n,function(){drag=false})});
el.addEventListener('keydown',function(e){var p=parseFloat(getComputedStyle(el).getPropertyValue('--p'))||50;if(e.key==='ArrowLeft')el.style.setProperty('--p',Math.max(0,p-5)+'%');if(e.key==='ArrowRight')el.style.setProperty('--p',Math.min(100,p+5)+'%')});
el.tabIndex=0;el.setAttribute('role','slider');el.setAttribute('aria-label','施工前と施工後を比べるつまみ');
}
$$('[data-ba]').forEach(ba);
(function(){var el=$('#heroBA');if(!el||W.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var img=el.querySelector('img');function go(){var t0=null,K=[[0,50],[600,28],[1300,72],[1900,50]];
function f(t){if(el.__used)return;if(!t0)t0=t;var e=t-t0,p=50;for(var i=1;i<K.length;i++)if(e<=K[i][0]){var a=K[i-1],b=K[i],u=(e-a[0])/(b[0]-a[0]);u=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;p=a[1]+(b[1]-a[1])*u;break}
if(e>K[K.length-1][0])p=50;el.style.setProperty('--p',p+'%');if(e<=K[K.length-1][0])requestAnimationFrame(f)}requestAnimationFrame(f)}
function st(){setTimeout(go,700)}if(img.complete)st();else img.addEventListener('load',st)})();
var BASE_A=100,SCAF=[20,24];
/* 屋根材の表（3D の欄と料金計算が同じ表を読む。元は yanezai-3d-1211/src/js/data.js）。r＝カバー工法の本体（100㎡・万円）、葺き替えは＋FADD、2001年ごろより前のコロニアルはさらに＋ABADD */
(function (W) {
var U = 'https://www.takisawaroof.com/';
var METAL = [
{ id: 'black', name: 'ブラック', hex: '#26272a' }, { id: 'pearlblack', name: 'パールブラック', hex: '#2a2e33' },
{ id: 'kogecha', name: 'コゲチャ', hex: '#35302e' }, { id: 'mocha', name: 'モカブラウン', hex: '#43352f' },
{ id: 'redbrown', name: 'レッドブラウン', hex: '#5c342f' }, { id: 'orange', name: 'オレンジ', hex: '#b85a3a' },
{ id: 'navy', name: 'ネイビーブルー', hex: '#232d42' }, { id: 'moss', name: 'モスグリーン', hex: '#364a44' },
{ id: 'ginguro', name: 'ギングロ', hex: '#555d61' }, { id: 'mattgray', name: 'マットグレー', hex: '#7b8480' },
{ id: 'rokusho', name: 'ロクショウ', hex: '#52968c' }, { id: 'gold', name: 'ゴールド', hex: '#8f8a78' },
{ id: 'greige', name: 'グレージュ', hex: '#8b8a80' }, { id: 'silver', name: 'マットシルバー', hex: '#9aa3a4' },
{ id: 'bluemetal', name: 'ブルーメタリック', hex: '#8aa0a3' }, { id: 'white', name: 'コットンホワイト', hex: '#e6e5da' }
];
var METAL_NOTE = '鋼板 SGL UNITE（日鉄鋼板）つや消しの16色';
W.YZ_DATA = {
order: ['yoko', 'teishaku', 'tate', 'kawarabo', 'oak', 'sky', 'classic', 'roman', 'yokodan', 'troof', 'tri110', 'tafron', 'omega', 'solar'],
mats: {
yoko: { name: '横葺き（長尺）', mk: 'セキノ興産 AT2段式｜ガルバリウム・SGL鋼板', r: [78, 94], kg: '約5kg/㎡', sl: '3寸勾配から', cv: 1, def: 'ginguro', cnote: METAL_NOTE, colors: METAL,
pts: ['岩手の屋根のスタンダード。軽く、雪に強く、費用と性能のバランスが良い', '屋根の端から端まで、<b>継ぎ目のない1本ものの板</b>で葺く。継ぎ目が少ないぶん、雨が入りにくい', '当社でいちばん多く葺いている屋根。雪がすべるので、雪止めと一緒に考えます'],
link: [U + 'bankin-yane', '横葺きの葺き方を、断面図と3Dで見る'] },
teishaku: { name: '横葺き（定尺）', mk: 'SGL鋼板など｜働き 横3,600×葺き足225mm', r: [78, 94], kg: '約5kg/㎡', sl: '', cv: 1, def: 'mocha', cnote: METAL_NOTE, colors: METAL,
pts: ['寸法の決まった板を、1段ごとに半分ずらして（千鳥）1枚ずつ重ねていく', '<b>段の高さ18mm</b>。長尺の横葺きより影がはっきり出て、重厚に見える', '1枚ずつ重ねるので、お住まいの形にきれいになじむ'],
link: [U + 'bankin-yane', '板金屋根の葺き方を、断面図と3Dで見る'], vid: ['v/ykd2-854.mp4', 'v/ykd2-1280.mp4'] },
tate: { name: '立平葺き', mk: 'ガルバリウム・SGL鋼板の縦葺き', r: [82, 98], kg: '約5kg/㎡', sl: '0.5寸勾配から', cv: 1, def: 'black', cnote: METAL_NOTE, colors: METAL,
pts: ['<b>ゆるい勾配（0.5寸〜）</b>でも葺ける縦葺き。ハゼで継ぐので雨に強く、雪も流れやすい', '軒先から棟まで1枚の板。心木を使わないので、瓦棒葺きより費用を抑えやすい', 'すっきりした見た目で、今ふうの住宅によく合う'],
link: [U + 'bankin-yane', '立平葺きの葺き方を、断面図と3Dで見る'] },
kawarabo: { name: '瓦棒葺き', mk: 'ガルバリウム・SGL鋼板の縦葺き｜455mmピッチ', r: [85, 102], kg: '約5kg/㎡', sl: '1寸勾配から', cv: 1, def: 'navy', cnote: METAL_NOTE, colors: METAL,
pts: ['盛岡でよく見る、昔ながらの板金屋根。<b>1寸のゆるい勾配</b>から葺ける', '455mmおきに瓦棒（山）が通る。板は軒先から棟まで1枚', '今の瓦棒屋根の上に、新しい瓦棒を重ねるカバー工法ができる'],
link: [U + 'bankin-yane', '瓦棒葺きの葺き方を、断面図と3Dで見る'] },
oak: { name: 'オークリッジ スーパー', sn: 'オークリッジ', mk: 'オーウェンスコーニング（アメリカ）｜アスファルトシングル', r: [88, 106], kg: '約12kg/㎡', sl: '2寸勾配から', cv: 1, def: 'brownwood',
pts: ['北米の住宅の<b>約70％</b>が使う、アスファルトシングルの定番', '表面の石粒で雪が落ちにくい。雨音が静かで、塗り替えもいらない', '当社は<b>300棟以上</b>を施工（2024年時点）。複雑な形の屋根にも納めやすい'],
link: [U + 'asphalt-shingle', 'アスファルトシングルのページを見る'], vid: ['v/oak-sp.mp4', 'v/oak-pc.mp4'],
colors: [
{ id: 'brownwood', name: 'ブラウンウッド', hex: '#462c1a' }, { id: 'onyx', name: 'オニキスブラック', hex: '#2f3133' },
{ id: 'estate', name: 'エステートグレー', hex: '#494944' }, { id: 'deserttan', name: 'デザートタン', hex: '#704f38' },
{ id: 'chateau', name: 'シャトーグリーン', hex: '#2f3f32' }, { id: 'terracotta', name: 'テラコッタブレンド', hex: '#6f412e' },
{ id: 'harbor', name: 'ハーバーブルー', hex: '#38495a' }] },
sky: { name: 'スカイメタルルーフ', mk: '伊藤忠建材｜石粒付きジンカリウム鋼板（Slate）', r: [93, 112], kg: '約6kg/㎡', sl: '2.5寸勾配から', cv: 1, def: 'charcoal',
pts: ['鋼板の表面に石粒を焼き付けた屋根材。<b>塗り替えがいらない</b>', '石粒のざらつきで、雪が一気に滑り落ちにくい', '製品保証30年（メーカー）。約6kg/㎡と軽く、カバー工法に向く'],
link: [U + 'maker-skymetal', 'スカイメタルルーフのページを見る'],
colors: [
{ id: 'charcoal', name: 'チャコール', hex: '#343437', tones: ['#232326', '#45454a'] }, { id: 'olive', name: 'オリーブ', hex: '#48553f', tones: ['#34402f', '#5a6a52'] },
{ id: 'teak', name: 'チーク', hex: '#46382f', tones: ['#33271f', '#5a4a40'] }] },
troof: { name: 'Tルーフ', mk: 'LIXIL｜石粒付きガルバリウム鋼板（クラシックR）', r: [109, 131], kg: '約6kg/㎡', sl: '', cv: 1, def: 'brown',
pts: ['石粒付きの鋼板。瓦のような深い陰影が出る', '表面の石粒で雪が落ちにくい。<b>塗り替えがいらない</b>', '基材30年・美観10年の保証（メーカー）。当社ではブラウン系を施工しています'],
link: [U + 'ishitsubu-kohan', '石粒付き鋼板のページを見る'],
colors: [{ id: 'charcoal', name: 'チャコール', hex: '#3f3e40', tones: ['#2a2a2c', '#525154'] }, { id: 'brown', name: 'ブラウン', hex: '#58402f', tones: ['#3c2b20', '#6e5441'] }, { id: 'green', name: 'グリーン', hex: '#434b3e', tones: ['#2f372c', '#566050'] }] },
classic: { name: 'クラシックタイル', mk: 'ディーズルーフィング｜石粒付きジンカリウム鋼板', r: [100, 120], kg: '約6.2kg/㎡', sl: '2.5寸勾配から', cv: 1, def: 'charcoal',
pts: ['石粒付きの鋼板。低い波の並ぶ、瓦のような陰影', '石粒の摩擦で、雪が一気に滑り落ちにくい。<b>塗り替えがいらない</b>', '製品保証30年（メーカー）。軽いので、カバー工法にも向く'],
link: [U + 'ishitsubu-kohan', '石粒付き鋼板のページを見る'],
colors: [{ id: 'charcoal', name: 'チャコール', hex: '#38383a', tones: ['#2b2b2b', '#4a4a49'] }, { id: 'marone', name: 'マローネ', hex: '#563f37', tones: ['#6a4539', '#3d2c27', '#7a4f3f'] }] },
roman: { name: 'ローマン', mk: 'ディーズルーフィング｜石粒付きジンカリウム鋼板', r: [102, 122], kg: '約6.6kg/㎡', sl: '2.5寸勾配から', cv: 1, def: 'tuscany',
pts: ['<b>S形の瓦の形</b>をした、石粒付きの鋼板。洋瓦の見た目で、重さは瓦の約1/7', '石粒の摩擦で、雪が一気に滑り落ちにくい。塗り替えもいらない', '製品保証30年（メーカー）。軽いので、今の屋根に重ねるカバー工法もできる'],
link: [U + 'ishitsubu-kohan', '石粒付き鋼板のページを見る'],
colors: [{ id: 'tuscany', name: 'タスカニー', hex: '#b85d38', cap: '#b05a36', tones: ['#a35636', '#c17e59', '#c16e4b', '#d9a583'] }] },
yokodan: { name: '横暖ルーフ', mk: 'ニチハ｜断熱材一体の金属屋根（横暖ルーフαS ちぢみ）', r: [103, 124], kg: '約5kg/㎡', sl: '2.5寸勾配から', cv: 1, def: 'cbrown',
pts: ['鋼板の裏に<b>断熱材（硬質ウレタンフォーム）</b>が一体。寒暖差の大きい地域に', 'ちぢみ塗装の、つやを抑えた落ち着いた表面', '塗膜15年・赤さび20年・穴あき25年の保証（メーカー）'],
link: [U + 'maker-nichiha', 'ニチハ 横暖ルーフのページを見る'],
colors: [
{ id: 'cblack', name: 'CブラックS', hex: '#2a2c30' }, { id: 'cbrown', name: 'CブラウンS', hex: '#3f302d' },
{ id: 'cgreen', name: 'CグリーンS', hex: '#23443a' }, { id: 'cblue', name: 'CブルーS', hex: '#1f4560' }, { id: 'cred', name: 'CレッドS', hex: '#7b3a40' }] },
tafron: { name: 'ウッドピース タフロン30', sn: 'タフロン30', mk: '吉岡（宮城県仙台市）｜フッ素鋼板の金属屋根', r: [164, 197], kg: '約5kg/㎡', sl: '2.5寸勾配から', cv: 1, def: 'palm',
pts: ['<b>段差15mm</b>の深い陰影と木目。金属なのに、のっぺりしない', '塗膜・変退色・穴あきに<b>30年の保証</b>（メーカー）', '軽い金属なので、今の屋根に重ねても建物の負担が小さい'],
link: [U + 'covertahuron30', 'タフロン30のページを見る'], vid: ['v/wp5d-854.mp4', 'v/wp5d-1280.mp4'],
colors: [{ id: 'cherry', name: 'チェリーブラウン', hex: '#493430' }, { id: 'palm', name: 'パームブラック', hex: '#373634' }, { id: 'cedar', name: 'シダーグレー', hex: '#595251' }] },
tri110: { name: 'スーパートライ110 タイプⅠ', sn: 'スーパートライ110', mk: '鶴弥（愛知県・三州瓦）｜平板の防災瓦', f: [130, 156], kg: '約43kg/㎡', sl: '4寸勾配から', cv: 0, def: 'coolblack',
pts: ['平らな形の防災瓦。瓦どうしをかみ合わせて、風と地震に強くしている', '釉薬をかけて約1,130℃で焼いた色。<b>塗り替えがいらない</b>', '重い屋根材なので、葺き替えのときは建物の強さも一緒に確かめます'],
link: [U + 'maker-tsuruya', '鶴弥の瓦のページを見る'],
colors: [
{ id: 'coolblack', name: 'クールブラック', hex: '#2e3033', gloss: 0.36 }, { id: 'antique', name: 'アンティックブラウンS', hex: '#4a3d36', gloss: 0.38 },
{ id: 'ginrin', name: '銀鱗', hex: '#5c5f68', gloss: 0.26, vary: 0.012 }, { id: 'coolbrown', name: 'クールブラウン', hex: '#5a4a3e', gloss: 0.38 },
{ id: 'tosty', name: 'トスティーブラウン', hex: '#7d6a5a', gloss: 0.4 }, { id: 'mattgreen', name: 'マットグリーン', hex: '#4d5540', gloss: 0.55 },
{ id: 'seiji', name: '青磁', hex: '#2f5a5c', gloss: 0.3 }, { id: 'red', name: 'ナチュラルレッド', hex: '#a85a3a', gloss: 0.42 }, { id: 'yellow', name: 'ナチュラルイエロー', hex: '#c08a55', gloss: 0.42 }] },
omega: { name: 'オメガ10', mk: 'エディリアンス（フランス）｜S形の粘土瓦', f: [190, 228], kg: '約48kg/㎡', sl: '4寸勾配から', cv: 0, def: 'vieuxtoits',
pts: ['1枚ごとに濃淡の出る、<b>フランスの輸入瓦</b>。寒冷地でも使えるS形', '塗った色ではなく、焼いた土の色。塗り替えがいらない', '社長の自宅の屋根も、この瓦（ヴュートワ）です'],
link: [U + 'maker-edilians', 'フランス瓦 オメガ10のページを見る'],
colors: [
{ id: 'vieuxtoits', name: 'ヴュートワ', hex: '#ad8e7c', vary: 0.03, mixP: 0.6, smoke: 0.6, tones: ['#d2c4b0', '#a9674a', '#8f6a52', '#c9b49a'] },
{ id: 'adhemar', name: 'テールダデマール', hex: '#b5804f', vary: 0.02, tones: ['#c79a66', '#9c7247', '#8f7a52'] },
{ id: 'mistral', name: 'ミストラル', hex: '#c79b80', vary: 0.02, smoke: 0.35, tones: ['#d8b59c', '#b98a6e'] },
{ id: 'paille', name: 'ニュアンセ パイーュ', hex: '#dba862', vary: 0.02, tones: ['#e8bf7c', '#cf9550'] },
{ id: 'vieilli', name: 'ヴィエイィ ニュアンセ', hex: '#a86232', vary: 0.03, mixP: 0.45, tones: ['#c97a3c', '#8f4a24', '#7a4226'] }] },
solar: { name: '太陽光ルーフ（Roof-1）', sn: '太陽光ルーフ', mk: 'モノクローム｜屋根一体型の太陽光パネル', solar: 1, kg: '約15kg/㎡', sl: '', cv: 1, def: 'black',
pw: '個別にお見積り', pn: 'パネルをのせる枚数と面で金額が決まります。パネルの定価は1枚27,000円（ブラック・税別。工事費と機器は別）。',
pc: 'のせる枚数で決まります。パネルの定価は1枚27,000円（税別・工事別）', pf: '今の屋根をはがす場合も、枚数を決めてお出しします。',
pts: ['<b>屋根そのものが発電する</b>、立平葺きの形の太陽光パネル。あと付けのような出っ張りがない', 'パネルは働き 幅386×長さ1,880mm。のせない面も、同じ幅・同じ長さの板で割り付けて、屋根全体をそろえる', '当社は認定施工店。社長の自宅にも5.2kWをのせています'],
link: [U + 'roof1', 'Roof-1のページを見る'],
colors: [{ id: 'black', name: 'ブラック', hex: '#17191c', glass: '#101c34' }, { id: 'silver', name: 'シルバー', hex: '#a4a8ac', glass: '#7c838b', glassRough: 0.3, glassMetal: 0.55, cell: 0.55 }] }
}
};
W.YZ_DATA.colorOf = function (id, cid) { var m = W.YZ_DATA.mats[id]; if (!m) return null; for (var i = 0; i < m.colors.length; i++) if (m.colors[i].id === cid) return m.colors[i]; for (i = 0; i < m.colors.length; i++) if (m.colors[i].id === m.def) return m.colors[i]; return m.colors[0]; };
})(window);
var YD=W.YZ_DATA,YZ={m:'tafron',c:YD.mats.tafron.def,i:'tafron'},yzDraw=null,FADD=[11,13],ABADD=[21,25],PAINT=[40,48];
var SHAPE={kiri:1,yose:1.1,kata:.95,iri:1.25},SLOPE={normal:1,steep:1.3,vsteep:1.5};
var SL={kiri:'切妻',yose:'寄棟',kata:'片流れ',iri:'入母屋・複雑な形'},SLL={normal:'ふつう',steep:'急（7〜9寸）',vsteep:'とても急（10寸〜）'};
var ML={slate:'コロニアル',slateold:'コロニアル（2001年ごろより前）',metal:'金属・トタン',kawara:'瓦'};
function area(st){var t=+st.size||30,fl=st.floors,floor=t*3.306,g=1,f;
  if(fl==='g'){f=floor*.85;g=1.25}else{fl=+fl;f=fl===1?floor:fl===2?floor*.85:floor*.4}
  return Math.max(30,Math.min(300,Math.round(f*1.2*g)))}
function calc(st){var A=area(st),k=(.25+.75*A/BASE_A)*SHAPE[st.shape]*SLOPE[st.slope],M=YD.mats[st.cover]||YD.mats.yoko,R=Math.round;
  var c=M.r||null,f=M.f||(c?[c[0]+FADD[0],c[1]+FADD[1]]:null);if(f&&st.mat==='slateold')f=[f[0]+ABADD[0],f[1]+ABADD[1]];
  return {A:A,cover:(st.mat==='kawara'||!c||!M.cv)?null:[R(c[0]*k),R(c[1]*k)],fuki:f?[R(f[0]*k),R(f[1]*k)]:null,paint:[R(PAINT[0]*k),R(PAINT[1]*k)]}}
function man(x){x=Math.round(x*10)/10;return (x%1===0?x.toFixed(0):x.toFixed(1))}
var CST={size:'30',floors:'2',shape:'kiri',slope:'normal',mat:'slate',cover:'yoko'};
function draw(){
  var r=calc(CST),M=YD.mats[CST.cover],co=YZ.i?YD.colorOf(CST.cover,M.def):YD.colorOf(YZ.m,YZ.c),sc='万＋足場'+SCAF[0]+'〜'+SCAF[1]+'万',T=function(t){return '<span style="font-size:15px;font-weight:700">'+t+'</span>'},lo,hi,flo,fhi,cm=$('#cM');
  $('#cA').textContent='屋根の面積 約'+r.A+'㎡（延べ床から推定）';
  if(cm)cm.textContent='新しい屋根材：'+M.name+'（'+co.name+'）';
  if(M.solar){$('#cCv').innerHTML=T(M.pw);$('#cCm').textContent=M.pc;$('#cFv').innerHTML=T(M.pw);$('#cFm').textContent=M.pf}
  else{
    if(r.cover){lo=r.cover[0]+SCAF[0];hi=r.cover[1]+SCAF[1];
      $('#cCv').innerHTML=lo+'〜'+hi+'<small>万円</small>';
      $('#cCm').textContent='本体'+r.cover[0]+'〜'+r.cover[1]+sc}
    else if(CST.mat==='kawara'){$('#cCv').innerHTML=T('瓦の上には重ねられません');$('#cCm').textContent='瓦屋根を新しくするなら、軽い金属屋根などへの葺き替えです。'}
    else{$('#cCv').innerHTML=T('重ねて葺けません');$('#cCm').textContent=M.name+'は重い瓦なので、今の屋根をはがす葺き替えで施工します。'}
    flo=r.fuki[0]+SCAF[0];fhi=r.fuki[1]+SCAF[1];
    $('#cFv').innerHTML=flo+'〜'+fhi+'<small>万円</small>';
    $('#cFm').textContent='本体'+r.fuki[0]+'〜'+r.fuki[1]+sc+(CST.mat==='slateold'?'（石綿の処分費を含む）':'')}
  var msg='【屋根リフォームの見積り相談】\nホームページの料金計算で出した条件です。\n・広さ：'+(CST.size)+'坪・'+({'1':'平屋','2':'2階建て','3':'3階建て','g':'2階建て＋1階の屋根'})[CST.floors]+'\n・屋根の形：'+SL[CST.shape]+'／傾き：'+SLL[CST.slope]+'\n・いまの屋根：'+ML[CST.mat]+'\n・新しい屋根材：'+M.name+'（色：'+co.name+'）'+
    (M.solar?'\n・太陽光ルーフは、のせる枚数を決めて見積り希望':'\n・葺き替え：'+flo+'〜'+fhi+'万円'+(r.cover?'\n・カバー工法：'+lo+'〜'+hi+'万円':''))+'\n\n住所（市町村まで）：\n屋根の写真があれば一緒に送ります。';
  $('#cL').href=lineURL(msg);
  if(yzDraw)yzDraw();
}
function seg(root,fn){$$('.seg',root).forEach(function(g){g.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;$$('button',g).forEach(function(x){x.classList.toggle('on',x===b)});fn(g.getAttribute('data-k'),b.getAttribute('data-v'))})})}
var calcEl=$('#calc');if(calcEl){seg(calcEl,function(k,v){if(k==='cover'){YZ.m=v;YZ.c=YD.mats[v].def}CST[k]=v;draw()});draw()}
(function(){var root=$('#dg');if(!root)return;
var ORDER=['mat','age','cond','stay','res'],st={},i=0,qs=$$('.dg-st>*',root),side=$$('.dg-side li',root);
var LBL={slate:'スレート',metal:'金属',kawara:'瓦',shingle:'シングル',unk:'わからない',a10:'10年未満',a20:'10〜20年',a30:'20〜30年',a31:'30年以上',fade:'色あせ',crack:'割れ・サビ',leak:'雨漏り',s10:'10年',s20:'20年',s30:'30年以上'};
function show(n){i=n;qs.forEach(function(q,k){q.classList.toggle('on',k===n)});side.forEach(function(li,k){li.classList.toggle('on',k===n);li.classList.toggle('ok',k<n);li.querySelector('em').textContent=k<n&&st[ORDER[k]]?LBL[st[ORDER[k]]]||'':''})}
function rec(){var m=st.mat,a=st.age,c=st.cond,s=st.stay,old=a==='a30'||a==='a31';
if(m==='kawara'){if(c==='fade'||(c==='unk'&&!old))return ['part','瓦そのものは長持ちします。色あせ程度なら、ズレや割れ、漆喰・棟の傷みを直す部分補修で十分なことが多いです。瓦の上にはカバー工法ができないので、全体を新しくするなら葺き替えになります。'];
return ['fuki','瓦屋根は塗装やカバー工法ができません。割れや雨漏りがある、築年数がたっているなら、瓦をおろして軽い金属屋根にする葺き替えで、雨漏りと地震の不安をまとめて解消できます。']}
if(c==='leak'){if((m==='slate'||m==='shingle')&&a!=='a31')return ['cover','雨漏りしていても、下地（野地板）が無事ならカバー工法で直せます。古いコロニアルは石綿を含むことがあり、はがさずに重ねれば処分費もかかりません。下地まで傷んでいれば、葺き替えをご提案します。'];
return ['fuki','雨漏りして年数もたっている屋根は、下地まで水が回っていることが多いです。古い屋根をはがして、下地から作り直す葺き替えが確実です。']}
if(m==='shingle')return ['cover','アスファルトシングルは、上から新しい屋根を重ねるカバー工法が一般的です。軽いので建物への負担も小さく済みます。'];
if(c==='fade'&&!old)return ['paint','色あせ・コケが中心で築20年未満なら、まだ塗装で守れる段階のことが多いです。必要のない工事は勧めません。割れが多い場合だけ、ほかの工事をご提案します。'];
if(c==='fade'&&old)return m==='metal'&&s==='s10'?['paint','金属の屋根で、住む年数が10年ほどなら、サビ止めからの塗装で十分なこともあります。サビの穴があれば、カバー工法か葺き替えです。']:['cover','築20年をこえると、見た目が色あせ程度でも、屋根材そのものが傷み始めています。塗装をくり返すより、カバー工法で一度に新しくするほうが、長い目で見て安く済むことが多い時期です。'];
if(c==='crack'){if(m==='metal'&&(a==='a31'||s==='s30'))return ['fuki','サビや浮きが出た古い金属屋根を、これから長く使うなら、下地から作り直す葺き替えがいちばん安心です。下地が健全なら、カバー工法で費用を抑える方法もあります。'];
return ['cover','割れ・サビ・浮きが出てきた屋根は、塗っても長持ちしにくい段階です。はがさずに重ねるカバー工法なら、葺き替えより費用と工期を抑えて、屋根を新しくできます。']}
if(!old)return ['paint','築20年未満で状態がわからないなら、まずは点検だけで十分なことも多いです。屋根に上がって、塗装で済むか、まだ何もしなくていいかをお伝えします。'];
return ['cover','築20年をこえた屋根でいちばん多いのは、今の屋根に重ねるカバー工法です。屋根を見てから、塗装で済むのか、葺き替えが要るのかを正直にお伝えします。']}
var NAME={paint:'塗装',cover:'カバー工法',fuki:'葺き替え',part:'部分補修'};
function result(){var r=rec(),m=r[0],c=calc({size:30,floors:'2',shape:'kiri',slope:'normal',mat:st.mat==='slate'&&(st.age==='a30'||st.age==='a31')?'slateold':'slate',cover:'yoko'}),p;
if(m==='cover')p=(c.cover[0]+SCAF[0])+'〜'+(c.cover[1]+SCAF[1])+'万円';else if(m==='fuki')p=(c.fuki[0]+SCAF[0])+'〜'+(c.fuki[1]+SCAF[1])+'万円';else p='屋根を見てお伝えします';
$('#dgM').textContent=NAME[m];$('#dgW').textContent=r[1];$('#dgP').textContent=p;
$('#dgL').href=lineURL('【屋根の30秒診断の結果】\n・いまの屋根：'+LBL[st.mat]+'\n・築年数：'+LBL[st.age]+'\n・状態：'+LBL[st.cond]+'\n・これから住む年数：'+LBL[st.stay]+'\n・診断：'+NAME[m]+'（目安 '+p+'）\n\n実際に見てもらえますか？\n住所（市町村まで）：')}
(function(){var L=(rec.toString().match(/'[^']{40,}'/g)||[]).sort(function(a,b){return b.length-a.length})[0];if(L){var w=$('#dgW');w.textContent=L.slice(1,-1);w.style.minHeight=w.offsetHeight+'px'}})();
root.addEventListener('click',function(e){var b=e.target.closest('.opts button');if(b){st[ORDER[i]]=b.getAttribute('data-v');if(ORDER[i+1]==='res')result();show(i+1);return}
if(e.target.closest('.dg-back')){if(i>0)show(i-1);return}if(e.target.closest('#dgR')){st={};show(0)}});
})();
(function(){var sc=$('#csc');if(!sc)return;
$('#flt')&&$('#flt').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var f=b.getAttribute('data-f');$$('#flt button').forEach(function(x){x.classList.toggle('on',x===b)});$$('.cs',sc).forEach(function(c){c.hidden=!(f==='all'||c.getAttribute('data-k')===f)});sc.scrollLeft=0});
function loadB(c){var i=c.querySelector('img.b');if(i&&!i.src&&i.getAttribute('data-src')){i.src=i.getAttribute('data-src')}}
sc.addEventListener('click',function(e){var p=e.target.closest('.ph');if(!p)return;var c=p.closest('.cs');loadB(c);c.classList.toggle('bf');var t=c.querySelector('.tg');t.textContent=c.classList.contains('bf')?'施工後を見る':'施工前を見る';c.querySelector('.st').textContent=c.classList.contains('bf')?'施工前':'施工後'});
sc.addEventListener('pointerover',function(e){var c=e.target.closest('.cs');if(c)loadB(c)});
$$('[data-sc]').forEach(function(b){b.addEventListener('click',function(){var r=b.closest('.rail').querySelector('.sc');r.scrollBy({left:(+b.getAttribute('data-sc'))*360*2,behavior:'smooth'})})});
})();
(function(){var t=$('#bxT');if(!t)return;var A=W.__A||{};
t.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;$$('button',t).forEach(function(x){x.classList.toggle('on',x===b)});
var a=A[b.getAttribute('data-a')],bb=A[b.getAttribute('data-b')],ia=$('#bxA'),ib=$('#bxB');
ia.removeAttribute('srcset');ib.removeAttribute('srcset');ia.src=SP()?a[0]:a[1];ib.src=SP()?bb[0]:bb[1];$('#bigBA').style.setProperty('--p','50%')})})();
(function(){var root=$('#yz');if(!root||!YD)return;
  var LI=$('#yzL'),LB=$$('button',LI),CC=$('#yzCc'),IN=$$('#yzI>div'),P=$('#yzP'),cv=$('#yzC'),S=$('#yzS'),SZ=$('#yzSz'),V=null,vid=null,view='over',light='sunny',lastM=null,lastK='',nearOK=false,prev=null,cmp=null,swT=0,OLDS=null;
  var FLN={'1':'平屋','2':'2階建て','3':'3階建て','g':'2階建て＋1階の屋根'},ON={oldslate:'色あせたコロニアル',totan:'さびたトタン'};
  var RM=W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function th(m,c){return 'yz2/th/'+m+'_'+c+'.webp'}
  function st(m,c){return 'yz2/st/'+m+'_'+c+'.webp'}
  function sn(m){return m.sn||m.name}
  function on(list,k,v){list.forEach(function(b){b.classList.toggle('on',b.getAttribute(k)===v)})}
  function poster(){var ps=$('#yzPs'),u=st(YZ.m,YZ.c);if(P.getAttribute('src')!==u){if(ps)ps.remove();P.src=u}}
  function chips(){var m=YD.mats[YZ.m];CC.innerHTML=m.colors.map(function(c){return '<button type="button" data-c="'+c.id+'" title="'+c.name+'" aria-label="'+c.name+'"'+(c.id===YZ.c?' class="on"':'')+' style="background-color:'+c.hex+(nearOK?';background-image:url('+th(YZ.m,c.id)+')':'')+'"></button>'}).join('');CC.scrollLeft=0}
  function stopV(){if(!vid)return;try{vid.pause()}catch(_){}vid.remove();vid=null;root.classList.remove('vd');$$('#yzI [data-vid]').forEach(function(b){b.textContent='施工を動画で見る'})}
  function vn(n){return n==='over'&&YD.mats[YZ.m].solar?'solar':n}
  function setV(n,dur){view=n;on($$('#yzV button'),'data-v',n);if(V)V.view(vn(n),dur)}
  /* 金額：前の数字から、すっと動かして止める */
  function num(el,a,unit,txt){
    if(el._r){cancelAnimationFrame(el._r);el._r=0}
    el.classList.toggle('tx',!a);if(!a){el._v=null;el.innerHTML=txt;return}
    var t=[a[0]+SCAF[0],a[1]+SCAF[1]],f=el._v,t0;el._v=t;
    function put(x,y){el.innerHTML=x+'〜'+y+unit}
    if(!f||RM||!nearOK||(f[0]===t[0]&&f[1]===t[1])){put(t[0],t[1]);return}
    el._r=requestAnimationFrame(function go(n){t0=t0||n;var k=Math.min(1,(n-t0)/650),e=1-Math.pow(1-k,3);put(Math.round(f[0]+(t[0]-f[0])*e),Math.round(f[1]+(t[1]-f[1])*e));el._r=k<1?requestAnimationFrame(go):0})}
  /* 横に流れる並びの中で、選んだボタンを見える所へ（ページは動かさない） */
  function reveal(box,b){if(!b||box.scrollWidth<=box.clientWidth+2)return;var r=b.getBoundingClientRect(),q=box.getBoundingClientRect();if(r.left<q.left+8||r.right>q.right-8)try{box.scrollBy({left:r.left-q.left-14,behavior:nearOK&&!RM?'smooth':'auto'})}catch(_){box.scrollLeft+=r.left-q.left-14}}
  function withM(id){var o={},k;for(k in CST)o[k]=CST[k];o.cover=id;return o}
  function cond(){return CST.size+'坪・'+FLN[CST.floors]}
  yzDraw=function(){if(YZ.i&&(YZ.m!==YZ.i||CST.cover===YZ.m))YZ.i=0;
    var m=YD.mats[YZ.m],c=YD.colorOf(YZ.m,YZ.c),r=calc(withM(YZ.m)),ch=lastM!==YZ.m,key,sg=$('.yzseg');YZ.c=c.id;key=YZ.m+'|'+YZ.c;
    if(lastK&&key!==lastK){prev=lastK.split('|');root.classList.remove('sw');clearTimeout(swT);void root.offsetWidth;root.classList.add('sw');swT=setTimeout(function(){root.classList.remove('sw')},600)}
    if(ch){stopV();chips();
      LB.forEach(function(b){var o=b.getAttribute('data-m')===YZ.m;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o?'true':'false');if(o)reveal(LI,b)});
      on(IN,'data-m',YZ.m);
      if(lastM&&V&&view==='over'&&(!!m.solar!==!!YD.mats[lastM].solar))V.view(vn('over'),1.2)}
    else on($$('button',CC),'data-c',YZ.c);
    LB.forEach(function(b){var id=b.getAttribute('data-m'),q,x,t;if(id===YZ.m){var im=b.querySelector('img'),u=th(YZ.m,YZ.c);if(im.getAttribute('src')!==u)im.src=u}
      if(YD.mats[id].solar)return;q=calc(withM(id));x=Math.min(q.cover?q.cover[0]:1e9,q.fuki?q.fuki[0]:1e9)+SCAF[0];t=x+'万円〜';q=b.querySelector('small');if(q.textContent!==t)q.textContent=t});
    $('#yzLn').textContent='お値打ちな順。'+cond()+(CST.shape!=='kiri'?'・'+SL[CST.shape]:'')+(CST.slope!=='normal'?'・傾き'+SLL[CST.slope]:'')+(SP()?'（足場込・税別）':'の目安（足場込み・税別）');
    $('#yzCn').textContent='色：'+c.name;$('#yzCm').textContent=m.cnote||(m.colors.length>1?'全'+m.colors.length+'色から選べます':'この1色です');
    $('#yzT').textContent=sn(m);$('#yzTc').textContent=c.name;$('#yzTi').style.background=c.hex;$('#yzCr').textContent=sn(m);
    if(key!==lastK){if(V){V.set(YZ.m,YZ.c).catch(function(){off()});if(cmp==='prev')other()}else poster()}
    lastM=YZ.m;lastK=key;
    $('#yzPm').textContent=m.name;on($$('button',SZ),'data-v',CST.size);
    $('#yzTl').textContent=m.solar?'パネルの枚数で決まります':(r.cover?'カバー工法':'葺き替え')+'｜'+cond();
    num($('#yzTp'),m.solar?null:(r.cover||r.fuki),'<em>万円</em>',m.pw||'');
    num($('#yzPc'),m.solar?null:r.cover,'<small>万円</small>',m.solar?m.pw:CST.mat==='kawara'?'瓦の上には重ねられません':'重ねて葺けません（葺き替えで）');
    num($('#yzPf'),m.solar?null:r.fuki,'<small>万円</small>',m.pw||'');
    $('#yzPn').textContent=m.solar?m.pn:'足場込み・税別の目安です。'+FLN[CST.floors]+'、屋根の形は'+SL[CST.shape]+'、傾きは'+SLL[CST.slope]+'、今の屋根は'+ML[CST.mat]+'で計算しています。';
    if(nearOK){var q2=r.cover||r.fuki;$('#yzSr').textContent=m.name+'、'+c.name+(m.solar?'、'+m.pw:'、'+(q2[0]+SCAF[0])+'〜'+(q2[1]+SCAF[1])+'万円')}
    if(sg){var km=YZ.i?CST.cover:YZ.m,mm=YD.mats[km],cc=YZ.i?YD.colorOf(km,mm.def):c;$('#cMn').textContent=mm.name;$('#cMc').textContent='色：'+cc.name;var ci=$('#cMi'),u3=th(km,cc.id);if(ci.getAttribute('src')!==u3)ci.src=u3;
      $$('button',sg).forEach(function(b){var o=b.getAttribute('data-v')===km;b.classList.toggle('on',o);if(o)reveal(sg,b)})}
  };
  LI.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var m=b.getAttribute('data-m');if(m===YZ.m&&!YZ.i){stopV();return}YZ.i=0;YZ.m=m;YZ.c=YD.mats[m].def;CST.cover=m;draw()});
  /* 押しそうな屋根材を先に用意して、押した瞬間に変わるように */
  LI.addEventListener('pointerover',function(e){var b=e.target.closest('button');if(b&&V&&e.pointerType==='mouse')V.prep(b.getAttribute('data-m'))});
  LI.addEventListener('pointerdown',function(e){var b=e.target.closest('button');if(b&&V)V.prep(b.getAttribute('data-m'))},{passive:true});
  CC.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;stopV();YZ.i=0;CST.cover=YZ.m;YZ.c=b.getAttribute('data-c');reveal(CC,b);draw()});
  SZ.addEventListener('click',function(e){var b=e.target.closest('button'),v;if(!b)return;v=b.getAttribute('data-v');CST.size=v;$$('#calc [data-k="size"] button').forEach(function(x){x.classList.toggle('on',x.getAttribute('data-v')===v)});draw()});
  $('#yzV').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;root.classList.add('used');setV(b.getAttribute('data-v'))});
  $('#yzLt').addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!V)return;light=b.getAttribute('data-l');on($$('#yzLt button'),'data-l',light);V.setLight(light)});
  $('#yzZ').addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!V)return;root.classList.add('used');V.zoom(+b.getAttribute('data-z'))});
  /* くらべる：左＝古い屋根、右＝選んだ屋根材。まん中の線を動かす */
  var CH=$('#yzCh'),cx=.5,dr=false,ca=0;
  function pos(x){cx=Math.max(0,Math.min(1,x));$('#yzCp').style.setProperty('--x',(cx*100).toFixed(2)+'%');CH.setAttribute('aria-valuenow',Math.round(cx*100));$('#yzCl').style.opacity=cx<.2?0:1;$('#yzCr').style.opacity=cx>.8?0:1;if(V&&cmp&&V.ready)V.setSplit(cx)}
  function sweep(){cancelAnimationFrame(ca);if(RM){pos(.5);return}var t0=0;ca=requestAnimationFrame(function go(n){if(dr)return;t0=t0||n;var k=Math.min(1,(n-t0)/1300),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;pos(.04+.46*e);if(k<1)ca=requestAnimationFrame(go)})}
  function other(){var k=cmp,id=k,c=OLDS&&OLDS[k],nm=ON[k];if(k==='prev'){if(!prev)return Promise.resolve();id=prev[0];c=YD.colorOf(prev[0],prev[1]);nm=sn(YD.mats[id])+'｜'+c.name}
    $('#yzCl').textContent=nm;on($$('#yzCs button'),'data-o',k);return V.setOther(id,c)}
  function cmpOn(k){if(!V)return;var first=!cmp;cmp=k;root.classList.add('cp','used');$('#yzCb').setAttribute('aria-pressed','true');$('#yzCb span').textContent='くらべるのをやめる';$('#yzCs [data-o="prev"]').style.display=prev?'':'none';
    if(first){V.ready=false;pos(.04)}
    var p=other();p.then(function(){if(cmp!==k)return;V.ready=true;if(first)sweep();else pos(cx)}).catch(cmpOff)}
  function cmpOff(){if(!cmp)return;cancelAnimationFrame(ca);cmp=null;root.classList.remove('cp');$('#yzCb').setAttribute('aria-pressed','false');$('#yzCb span').textContent='古い屋根とくらべる';if(V)V.clearOther()}
  $('#yzCb').addEventListener('click',function(){stopV();if(cmp)cmpOff();else{cmpOn(CST.mat==='metal'?'totan':'oldslate');if(SP()){var r=S.getBoundingClientRect();if(r.top<0)try{S.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'})}catch(_){}}}});
  $('#yzCs').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var k=b.getAttribute('data-o');if(k==='x')cmpOff();else cmpOn(k)});
  function mv(e){var r=S.getBoundingClientRect();pos((e.clientX-r.left)/r.width)}
  CH.addEventListener('pointerdown',function(e){dr=true;cancelAnimationFrame(ca);try{CH.setPointerCapture(e.pointerId)}catch(_){}mv(e);e.preventDefault()});
  CH.addEventListener('pointermove',function(e){if(dr)mv(e)});['pointerup','pointercancel','lostpointercapture'].forEach(function(n){CH.addEventListener(n,function(){dr=false})});
  CH.addEventListener('keydown',function(e){var d=e.key==='ArrowLeft'?-.04:e.key==='ArrowRight'?.04:0;if(d){e.preventDefault();cancelAnimationFrame(ca);pos(cx+d)}});
  $('#yzI').addEventListener('click',function(e){var b=e.target.closest('[data-vid]');if(!b)return;if(vid){stopV();return}
    var v=D.createElement('video'),s=b.getAttribute('data-vid').split('|');v.src=s[SP()?0:1];v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.autoplay=true;v.controls=true;v.preload='auto';
    S.appendChild(v);vid=v;if(v.play){var pr=v.play();if(pr&&pr.catch)pr.catch(function(){})}root.classList.add('vd');b.textContent='3Dに戻る';
    try{S.scrollIntoView({behavior:'smooth',block:'center'})}catch(_){}});
  /* 3D：WebGL が使える端末だけ。使えない端末・読めなかったときは、屋根材と色ごとの止め絵に切り替える */
  function gl(){try{var c=D.createElement('canvas'),g=c.getContext('webgl2');if(!g)return false;var x=g.getExtension('WEBGL_debug_renderer_info'),n=x?String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)||''):'',ok=!/swiftshader|llvmpipe|software/i.test(n),l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext();return ok}catch(_){return false}}
  function off(){cmpOff();root.classList.remove('ld');root.classList.remove('live');root.classList.add('no3d');V=null;poster()}
  /* 3D が出ていて、欄が見えたら1回だけ少し回す */
  var helloed=false;function hello(){if(helloed||!V||!root.classList.contains('live')||!root.classList.contains('seen'))return;helloed=true;if(!root.classList.contains('used')&&view==='over')V.hello(vn(view))}
  var booted=false;
  function boot(){if(booted)return;booted=true;var imp;nearOK=true;chips();
    if(!gl()){off();return}
    try{imp=new Function('u','return import(u)')}catch(_){off();return}
    root.classList.add('ld');
    imp(new URL('yz2/js/view.js',D.baseURI).href).then(function(md){OLDS=md.OLD;
      var v=md.createViewer(cv,{colorOf:YD.colorOf,on:{user:function(){root.classList.add('used');on($$('#yzV button'),'data-v','')},lost:off,busy:function(b){root.classList.toggle('ld',b)},view:function(n){view=n;on($$('#yzV button'),'data-v',n)}}});
      return v.set(YZ.m,YZ.c,{quick:true}).then(function(){v.cam.set(md.VIEWS[vn(view)]);return v.first()}).then(function(){V=v;W.__yz=v;V.set(YZ.m,YZ.c,{quick:true});root.classList.remove('ld');root.classList.add('live');hello();setTimeout(function(){if(V)V.warm()},900)})
    }).catch(function(e){if(W.console)console.warn('3D',e);off()})}
  yzDraw();
  if('IntersectionObserver' in W){var io2=new IntersectionObserver(function(es){for(var i=0;i<es.length;i++)if(es[i].isIntersecting){io2.disconnect();root.classList.add('seen');hello();return}},{threshold:.45});io2.observe(S)}else root.classList.add('seen');
  var sec=root.closest('section'),pv=sec&&sec.previousElementSibling;
  if('IntersectionObserver' in W){var io=new IntersectionObserver(function(es){for(var i=0;i<es.length;i++)if(es[i].isIntersecting){io.disconnect();boot();return}},{rootMargin:'600px 0px'});io.observe(sec||root);if(pv)io.observe(pv)}
  else boot();
})();
(function(){var rk=$('#rk');if(!rk)return;var DATA=null,key='price',sel=null;
function bars(n,y){var s='<span class="bar'+(y?' y':'')+'">';for(var i=1;i<=5;i++)s+='<i class="'+(i<=n?'f':'')+'"></i>';return s+'</span>'}
function rows(){var a=DATA.slice();a.sort(function(p,q){return key==='price'?(p.price-q.price)||(p.i-q.i):(q[key]-p[key])||(p.price-q.price)});
$('#rkR').innerHTML=a.map(function(x,k){return '<button class="rk-r'+(sel===x.i?' on':'')+'" data-i="'+x.i+'"><span class="n">'+(k+1)+'</span>'+x.svg+'<span class="nm"><b>'+x.name+'</b><span>'+x.note+'</span></span>'+bars(x.price,1)+bars(x.d)+bars(x.ins)+'<span class="xp">'+bars(x.v)+'</span></button>'}).join('')}
function det(i){sel=i;var x=DATA.filter(function(d){return d.i===i})[0];$$('.rk-r').forEach(function(r){r.classList.toggle('on',+r.getAttribute('data-i')===i)});
$('#rkD').innerHTML='<h4>'+x.name+'</h4><p class="nt">'+x.note+'</p><p class="yen num">'+x.yen+'<small>/㎡</small></p><dl><div><dt>寿命の目安</dt><dd>'+x.life+'</dd></div><div><dt>良いところ</dt><dd>'+x.mer+'</dd></div><div><dt>弱いところ</dt><dd>'+x.dem+'</dd></div><div><dt>こんな人に</dt><dd>'+x.rec+'</dd></div></dl>'}
near(rk,function(){fetch('r.json').then(function(r){return r.json()}).then(function(d){DATA=d;rows();det(5)}).catch(function(){})},1200);
rk.addEventListener('click',function(e){var s=e.target.closest('[data-s]');if(s&&DATA){key=s.getAttribute('data-s');$$('.rk-h button').forEach(function(b){b.classList.toggle('on',b===s)});rows();return}
var r=e.target.closest('.rk-r');if(r)det(+r.getAttribute('data-i'))});
})();
function tabs(bar,attr,stack){var b=$(bar),s=$(stack);if(!b||!s)return;b.addEventListener('click',function(e){var x=e.target.closest('button');if(!x)return;var v=x.getAttribute(attr);$$('button',b).forEach(function(y){y.classList.toggle('on',y===x)});$$(':scope>*',s).forEach(function(d){d.classList.toggle('on',d.getAttribute(attr)===v)})})}
tabs('#yrs','data-y','#yrS');tabs('#fqT','data-f','#fqS');
(function(){var r=$('#inst');if(!r)return;var s={amt:$('[data-k=amt] .on',r).getAttribute('data-v'),n:'12'};
function d(){var v=Math.round(+s.amt*1e4/+s.n/100)*100;$('#instV').textContent='約'+v.toLocaleString()+'円'}seg(r,function(k,v){s[k]=v;d()});d()})();
(function(){var v=$('#s3v');if(!v)return;var p=$('#s3p'),big=$('#s3b'),cs=$$('.s3c'),ts=cs.map(function(c){return parseFloat(c.getAttribute('data-t'))}),ld=false,up=false,RM=W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function load(){if(ld)return;ld=true;v.src=SP()?v.getAttribute('data-sd'):v.getAttribute('data-hd');v.load()}
  function play(){load();var q=v.play();if(q&&q.catch)q.catch(function(){})}
  function s3snd(v,b,play){var jumped=false,first=true;
    function upd(){var on=!v.muted;b.textContent=on?'🔇 音を消す':'🔊 音を出す';b.setAttribute('aria-pressed',on?'true':'false');b.classList.toggle('on',on)}
    b.addEventListener('click',function(e){e.stopPropagation();if(v.muted){v.muted=false;if(first&&!jumped&&(v.currentTime||0)>2){try{v.currentTime=0}catch(x){}}first=false;play()}else{v.muted=true}upd()});
    v.addEventListener('volumechange',upd);upd();return{jump:function(){jumped=true},unmute:function(){v.muted=false;first=false;upd()}}}
  var snd=s3snd(v,$('#s3s'),function(){up=false;play()});
  big.addEventListener('click',function(){up=false;snd.unmute();play()});
  v.addEventListener('play',function(){p.classList.add('on')});
  v.addEventListener('pause',function(){if(!v.seeking&&!v.ended&&v.getAttribute('data-auto')!=='1')up=true});
  v.addEventListener('ended',function(){p.classList.remove('on');big.firstChild.textContent='もう一度見る';up=true});
  cs.forEach(function(c,i){c.addEventListener('click',function(){up=false;snd.jump();load();var go=function(){try{v.currentTime=ts[i]}catch(e){}play()};if(v.readyState>=1)go();else v.addEventListener('loadedmetadata',go,{once:true})})});
  function tick(){var t=v.currentTime||0,k=0;for(var i=0;i<ts.length;i++)if(t>=ts[i]-.08)k=i;cs.forEach(function(c,i){var cur=(i===k)&&p.classList.contains('on');c.classList.toggle('cur',cur);var e=(i+1<ts.length?ts[i+1]:(v.duration||123.6)),w=cur?Math.max(0,Math.min(1,(t-ts[i])/(e-ts[i]))):0;c.firstChild.style.width=(w*100).toFixed(1)+'%'});if(k!==lk&&p.classList.contains('on')){lk=k;var bx=cs[k].parentNode;if(bx.scrollWidth>bx.clientWidth+2)bx.scrollTo({left:Math.max(0,cs[k].offsetLeft-bx.offsetLeft-16),behavior:'smooth'})}}var lk=-1;
  v.addEventListener('timeupdate',tick);v.addEventListener('seeked',tick);
  if('IntersectionObserver' in W&&!RM){new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){if(!up&&!v.ended){v.setAttribute('data-auto','');play()}}else if(!v.paused){v.setAttribute('data-auto','1');v.pause();setTimeout(function(){v.setAttribute('data-auto','')},60)}})},{threshold:.4}).observe(p)}
})();
(function(){var v=$('#ykv');if(!v)return;v.querySelector('.pl').addEventListener('click',function(){var e=D.createElement('video');e.src=SP()?'v/ykd2-854.mp4':'v/ykd2-1280.mp4';e.controls=true;e.muted=true;e.playsInline=true;e.setAttribute('playsinline','');e.autoplay=true;v.appendChild(e);e.play&&e.play().catch(function(){});this.remove()})})();
$$('iframe[data-src]').forEach(function(f){if(SP()&&f.getAttribute('data-sph'))f.style.height=f.getAttribute('data-sph')+'px';near(f,function(){f.src=f.getAttribute('data-src')},1200)});
})(window,document);
document.querySelectorAll('.oky-b').forEach(function(b){b.addEventListener('click',function(){var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+b.getAttribute('data-yt')+'?autoplay=1&rel=0&playsinline=1';f.title='オークリッジ スーパーを葺いている動画（YouTube）';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;b.replaceWith(f);});});