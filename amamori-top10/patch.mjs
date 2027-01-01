// 2つのページの差し替え。元のページが想定と1文字でも違えば止まる（知らない更新を消さないため）
import {createHash} from 'node:crypto';
export const sha=b=>createHash('sha1').update(b).digest('hex');
const once=(s,re,to,n=1)=>{const m=s.match(new RegExp(re.source,re.flags.includes('g')?re.flags:re.flags+'g'))||[];if(m.length!==n)throw Error(`一致 ${m.length} 件（${n} のはず）: ${re}`);return s.replace(re,to)};
export const service=(html,section)=>once(html,/<section class="am-sec am-sec--dark" id="ranking">[\s\S]*?<\/section>/,()=>section);
export function rank(html,p){
 let s=once(html,/(<div class="ar-map">)<svg[\s\S]*?<\/svg>/,(_,a)=>a+p.hero),i=0;
 s=once(s,/<svg role="img" aria-label="家の図。[^"]*" xmlns="[^"]*" viewBox="-224\.1 -443\.1 646\.1 524\.2">[\s\S]*?<\/svg>/g,()=>p.mini[i++],10);
 s=once(s,/<main class="ar">/,()=>`<style id="tk-3d">${p.css}</style>\n<main class="ar">`);
 return once(s,/<script>window\.AR_SPOTS=/,()=>`<script id="tk-3d-js">${p.js}</script>\n<script>window.AR_SPOTS=`);
}
// 2027-01 の追加分。a={css,'svc-ima','svc-chosa','svc-kouji'} / {css,'sen-basho','sen-chosa','sen-kouji'}
const st=a=>`<style id="tk-add">\n${a.css}</style>\n`,bf=(s,tag,h)=>{if(s.split(tag).length!==2)throw Error('差し込む場所がない: '+tag);return s.replace(tag,()=>h+'\n'+tag)};
export function serviceAdd(s,a){
 let sv;s=once(s,/  <h3 class="am-sub">タキサワヤネコウギョウの雨漏り調査<\/h3>\s*(<div class="am-survey">\s*<div>[\s\S]*?<\/div>\s*<img [^>]*>\s*<\/div>)\n/,(_,b)=>(sv=b,''));
 s=bf(s,'<section class="am-sec am-sec--snow" id="bubun">',st(a)+a['svc-ima']);
 return bf(s,'<section class="am-sec" id="flow">',a['svc-chosa'].replace('@@SURVEY@@',()=>sv)+'\n'+a['svc-kouji']);
}
export function sendaiAdd(s,a){
 if(s.includes('id="tk-add"'))return s;
 s=bf(s,'<section class="am-sec" id="cases">',st(a)+a['sen-basho']+'\n'+a['sen-chosa']);
 return bf(s,'<section class="am-sec am-sec--snow" id="repair">',a['sen-kouji']);
}
