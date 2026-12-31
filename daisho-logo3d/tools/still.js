// 止め絵を書き出す
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});for(const t of ['light','dark']){const p=await b.newPage({viewport:{width:800,height:600}});await p.setContent(`<h1>x</h1><span data-ts3d="head" data-ts3d-tone="${t}" style="display:block;width:640px;height:445px"></span><script>window.__ts3dKeep=1;Object.defineProperty(window,'devicePixelRatio',{value:1})</script>`);
await p.addScriptTag({path:'/home/user/iwate-club-crawlers/daisho-logo3d/public/ts3d.js'});await p.waitForTimeout(1200);
const u=await p.evaluate(()=>{const l=__ts3dLogos[0];l.vis=false;l.a=-.3;l.t=9;l.pit=0;l.draw();return l.c.toDataURL('image/png')});fs.writeFileSync(`still-${t}.png`,Buffer.from(u.split(',')[1],'base64'))}
await b.close()})()
