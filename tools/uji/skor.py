# Perkiraan skor di berbagai riwayat try out. Butuh Pillow.
from uji import *
import copy
def T(ty,sc,h,ans=None,kenal=None,ps=None):
    n=dict(skd=110,twk=30,tiu=35,tkp=45,lemah=30)[ty];ans=n if ans is None else ans
    s=dict(TWK=0,TIU=0,TKP=0,SKB=0);s.update(sc);s['total']=s['TWK']+s['TIU']+s['TKP']
    return dict(ts=int(time.time()*1000-h*36e5),type=ty,title=ty,sc=s,**{'pass':ps},dur=900,n=n,right=dict(TWK=0,TIU=0,TKP=0,SKB=0),items=[['SKD-005',1 if i<ans else -1,20] for i in range(n)],kenal=kenal or {})
B=lama();K={'latihan saja':[], 'mini TIU':[T('tiu',dict(TIU=95),5)],'mini TIU kurang':[T('tiu',dict(TIU=60),5)],
'campur':[T('skd',dict(TWK=70,TIU=70,TKP=170),90,ps=False),T('skd',dict(TWK=90,TIU=85,TKP=180),50,kenal=dict(TWK=22,TKP=10),ps=True),T('tiu',dict(TIU=110),5)],
'satu SKD':[T('skd',dict(TWK=90,TIU=85,TKP=180),50,ps=True)],'SKD ditinggal':[T('skd',dict(TWK=10,TIU=5,TKP=8),5,ans=9,ps=False)],'fokus lemah':[T('lemah',dict(TIU=120),4)]}
with sync_playwright() as pw:
    b=pw.chromium.launch();fs=[]
    for i,(n,t) in enumerate(list(K.items())+[('lama',None)]):
        d=copy.deepcopy(B)
        if t is not None: d['tos']=t
        c=b.new_context(viewport=dict(width=390,height=900));p=c.new_page();p.on('pageerror',lambda e:er.append((n,str(e)[:200])))
        p.goto(U);p.evaluate("d=>{localStorage.setItem('skdprep.v1',JSON.stringify(d));localStorage.setItem('gsc.tamu','1');location.hash='#/'}",dict(d,set={'nanti':1}));p.reload();p.wait_for_timeout(1700)
        print(n,'|',p.inner_text('h1'),'|',' / '.join(p.inner_text('.pita').split('\n')))
        p.screenshot(path=f'{OUT}/s{i}.png');p.evaluate("location.hash='#/progres'");p.wait_for_timeout(1000);print('   progres:',p.inner_text('h1'))
        if n in('latihan saja','mini TIU','campur','lama'): fs.append(i)
    b.close();print(er)
from PIL import Image
I=[Image.open(f'{OUT}/s{i}.png').convert('RGB') for i in fs];c=Image.new('RGB',(406*len(I),900),'#777')
for k,i in enumerate(I):c.paste(i,(k*406,0))
c.save(f'{OUT}/s.png')
