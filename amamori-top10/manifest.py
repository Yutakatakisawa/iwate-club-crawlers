import hashlib,json,glob,os
D=os.path.dirname(os.path.abspath(__file__)); h=lambda p:hashlib.sha1(open(f'{D}/{p}','rb').read()).hexdigest()
add={'service':['add/add.css']+[f'add/svc-{k}.html' for k in ('ima','chosa','kouji')],'sendai':['add/add.css']+[f'add/sen-{k}.html' for k in ('basho','chosa','kouji')]}
n=['img/house-1200.webp','img/cut-800.webp','img/cut-1200.webp']
s=['img/house-1200.webp','img/cut-800.webp','img/cut-1200.webp','img/house-2000.webp','img/house-fuyu-1400.webp']+[f'img/s{i}.webp' for i in (1,2,3,4,6,7,8,9,10)]
r=['img/house-1200.webp','img/house-fuyu-1200.webp']+[f'img/z{i}.webp' for i in range(1,11)]
json.dump({'base':{'a.html':'7a870f0d71721dd24c25f2e3fa62a9de54b16b1e','index.html':'4a2f238ec19648d15b4dc4ef3a45b087f087c69b'},'service':s,'rank':r,'sendai':n,'add':add,'files':{p:h(p) for p in sorted(set(s+r+add['service']+add['sendai']+['patch.mjs','ranking.html','rank-parts.json']))}},open(f'{D}/manifest.json','w'),indent=1)
