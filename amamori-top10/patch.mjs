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
