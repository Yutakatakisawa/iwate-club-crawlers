"""ページに施工ギャラリー等を差し込む。使い方: build_page.py reform|tafron 元のindex.html 出力先フォルダ"""
import sys,os,re,hashlib,json
H=os.path.dirname(os.path.abspath(__file__))
rd=lambda p:open(os.path.join(H,p),encoding='utf-8').read()
def one(s,a,b):
    if s.count(a)!=1: raise SystemExit(f'差し込み位置が見つからない/複数ある: {a[:60]!r} x{s.count(a)}')
    return s.replace(a,b)
def put(out,name,txt):
    h=hashlib.sha1(txt.encode()).hexdigest()[:10]; b,e=name.rsplit('.',1); f=f'g/{b}-{h}.{e}'
    os.makedirs(os.path.join(out,'g'),exist_ok=True); open(os.path.join(out,f),'w',encoding='utf-8').write(txt); return f
def main(kind,src,out):
    s=open(src,encoding='utf-8').read()
    if 'data-sg' in s: raise SystemExit('すでに差し込み済み')
    js=rd('sg.js').replace('/*DATA*/[]',open(os.path.join(H,'../out/gallery.json'),encoding='utf-8').read())
    css=put(out,'sg.css',re.sub(r'\n\s*','\n',rd('sg.css'))); jsf=put(out,'sg.js',js)
    sec=rd('sg.html'); links=f'<link rel="stylesheet" href="{css}">'; scr=f'<script src="{jsf}" defer></script>'
    if kind=='reform':
        kb=rd('kb.html') if '--nokb' not in sys.argv else ''; A=json.loads(rd('assets.json'))
        if '--novideo' in sys.argv: kb=re.sub(r' <div class="kb-v" id="kbV">.*?\n </div>\n\n','',kb,flags=re.S)
        for k in ('POSTER','HD','SD'): kb=kb.replace('@'+k+'@',A[k])
        if kb: links+=f'\n<link rel="stylesheet" href="{put(out,"kb.css",re.sub(chr(10)+r"[ ]+",chr(10),rd("kb.css")))}">'; scr+=f'\n<script src="{put(out,"kb.js",rd("kb.js").replace("/*CH*/{}",json.dumps(A["CH"])).replace("/*MB*/'kb/'",json.dumps(A["MB"])))}" defer></script>'
        m=re.search(r'<!-- =+ 屋根材を3Dで選ぶ',s)
        if not m: raise SystemExit('materials の目印がない')
        s=s[:m.start()]+'<!-- ============ 施工ギャラリー（屋根の形に並ぶ写真） ============ -->\n'+sec+'\n\n'+kb+'\n\n'+s[m.start():]
        s=one(s,'<button data-go="methods">2つの工事</button>','<button data-go="methods">2つの工事</button><button data-go="gallery">施工ギャラリー</button>'+('<button data-go="kawarabo">瓦棒葺きの方へ</button>' if kb else ''))
    if kind=='tafron':
        sec=one(sec,'data-first="33"','data-first="47" data-only="c"')
        sec=one(sec,'屋根いちめんの、<br class="sg-sp"><em>施工ギャラリー</em>。','カバー工法の、<br class="sg-sp"><em>施工ギャラリー</em>。')
        sec=one(sec,'葺き替えとカバー工法の現場で撮った写真を、屋根の形に並べました。','はがさずに重ねた屋根の写真を、屋根の形に並べました。タフロン30のほか、立平葺きや横葺きの現場もあります。')
        links+='\n<style>.sg{scroll-margin-top:40px}.sg .sg-st{scroll-margin-top:60px}.localnav .ln{margin-left:auto;margin-right:16px;color:#f5f5f7;text-decoration:none;font-size:13px;font-weight:600;padding:12px 0}</style>'
        s=one(s,'  <!-- WORD REVEAL -->','<!-- ============ カバー工法の施工ギャラリー ============ -->\n'+sec+'\n\n  <!-- WORD REVEAL -->')
        s=one(s,'<a class="pill" href="#cta">相談する</a>','<a class="ln" href="#gallery">施工写真</a><a class="pill" href="#cta">相談する</a>')
    if kind=='reform':   # 枠（Wix）に必要な高さを知らせる。枠が伸びるのを待つあいだ（4秒）は縮めない。伸びなければ今までどおり縮めて収める
        s=one(s,'function fit(){','var hT=0,h0=0;function tell(H,h){if(W.parent===W)return false;try{W.parent.postMessage({tk:"gz-h",h:Math.ceil(H)+4,w:W.innerWidth},"*")}catch(_){}if(H<=h-2)return true;if(!h0)h0=Date.now();var n=4000-(Date.now()-h0);if(n<=0)return false;clearTimeout(hT);hT=setTimeout(fit,n+50);return true}\nfunction fit(){')
        s=one(s,'if(H<=h-2)break;z=z*(h-4)/H;set()','if(!i&&tell(H,h))break;if(H<=h-2)break;z=z*(h-4)/H;set()')
    s=one(s,'</head>',links+'\n</head>'); i=s.rindex('</body>'); s=s[:i]+scr+'\n'+s[i:]
    open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(s); print(kind,'index.html',len(s.encode()),css,jsf)
def manifest(kind,src,out):
    """公開中の index.html からの差分と、新しいファイルの一覧を deploy/ に書く（ページ全体は置かない）"""
    import difflib
    h=lambda t:hashlib.sha1(t).hexdigest()
    a=open(src,encoding='utf-8').read(); b=open(os.path.join(out,'index.html'),encoding='utf-8').read(); al,bl=a.splitlines(True),b.splitlines(True); ops=[]; pos=[0]
    for l in al: pos.append(pos[-1]+len(l))
    for t,i,j,k,m in difflib.SequenceMatcher(None,al,bl,autojunk=False).get_opcodes():
        if t=='equal': continue
        o,n=''.join(al[i:j]),''.join(bl[k:m]); p=0
        while p<min(len(o),len(n)) and o[p]==n[p]: p+=1
        q=0
        while q<min(len(o),len(n))-p and o[-1-q]==n[-1-q]: q+=1
        ops.append([pos[i]+p,len(o)-p-q,n[p:len(n)-q]])
    r=a
    for p,d,t in reversed(ops): r=r[:p]+t+r[p+d:]
    assert r==b,'差分から元に戻らない'
    n={}
    for r,_,fs in os.walk(out):
        for f in fs:
            p=os.path.relpath(os.path.join(r,f),out)
            if p!='index.html': n[p]=h(open(os.path.join(r,f),'rb').read())
    json.dump({'index':{'from':h(a.encode()),'to':h(b.encode()),'ops':ops},'files':dict(sorted(n.items()))},open(os.path.join(H,'../deploy',kind+'-new.json'),'w'),ensure_ascii=False,indent=0)
    print(kind,'差分',len(ops),'か所  新しいファイル',len(n))
if __name__=='__main__':
    main(*sys.argv[1:4])
    if '--release' in sys.argv: manifest(*sys.argv[1:4])
