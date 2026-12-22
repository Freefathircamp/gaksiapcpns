# Dasar semua uji: data contoh, pembuka halaman, dan pemindah layar.
# Gambar dan database uji ditaruh di UJI_OUT (bawaan /tmp/gsc-uji), bukan di repo.
import json,time,sys,random,os
OUT=os.environ.get('UJI_OUT','/tmp/gsc-uji');os.makedirs(OUT,exist_ok=True);os.chdir(OUT)
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8123/'
er=[]
def lama():
    # data format versi lama
    now=int(time.time()*1000);D=864e5;import datetime as dt
    days={};random.seed(3)
    for i in range(80):
        d=dt.date.today()-dt.timedelta(days=i);v=random.choice([0,12,25,38,60,110]);
        if v: days[d.isoformat()]=v
    cat={'TIU:deret':dict(n=138,c=57,t=11300,p=285),'TIU:logika':dict(n=96,c=50,t=6100,p=250),'TIU:analitis':dict(n=62,c=22,t=8100,p=110),'TIU:figural':dict(n=54,c=24,t=2600,p=120),'TIU:numerik':dict(n=110,c=67,t=8700,p=335),'TIU:verbal':dict(n=45,c=35,t=1200,p=175),'TWK':dict(n=140,c=91,t=6000,p=455),'TKP':dict(n=200,c=110,t=7000,p=840),'SKB:Infrastruktur/Jaringan/Cloud':dict(n=40,c=19,t=2300,p=95)}
    sk=[(70,55,158),(60,70,164),(80,65,171),(85,75,169),(90,85,178),(95,75,187)]
    tos=[dict(ts=now-(50-i*9)*D,type='skd',title='Try Out SKD lengkap',sc=dict(TWK=a,TIU=b,TKP=c,SKB=0,total=a+b+c),**{'pass':a>=65 and b>=80 and c>=166},dur=5400,n=3,right=dict(TWK=1,TIU=1,TKP=1,SKB=0),items=[['SKD-005',1,30],['g:deret:77',1,60],['SKD-039',4,20]]) for i,(a,b,c) in enumerate(sk)]
    return dict(ans={'SKD-005':dict(n=2,c=1,l=now,x=1),'SKD-039':dict(n=1,c=1,l=now,x=4)},cat=cat,wrong={'SKD-005':dict(ts=now-20*D,b=1),'g:deret:77':dict(ts=now-9*D,b=0),'SKB-IR-005':dict(ts=now-2*D,b=0),'g:analitis:123':dict(ts=now-D,b=0)},tos=tos,days=days,seed=99,set={})
def ctx(b,w,h,data=None,gelap=False,tema=None):
    c=b.new_context(viewport=dict(width=w,height=h),color_scheme='dark' if gelap else 'light',service_workers='block',accept_downloads=True)
    p=c.new_page();p.on('pageerror',lambda e:er.append((w,str(e)[:300])));p.on('console',lambda m:m.type=='error' and er.append((w,m.text[:200])))
    p.goto(U)
    if data is not None:
        p.evaluate("d=>localStorage.setItem('skdprep.v1',JSON.stringify(d))",data);p.reload()
    p.wait_for_timeout(1500);return p
def ke(p,h,n=None,full=True):
    p.evaluate("h=>location.hash=h",h);p.wait_for_timeout(1300)
    o=p.evaluate("()=>[document.documentElement.scrollWidth,innerWidth]")
    if o[0]>o[1]: er.append((h,'meluber',o))
    if n: p.screenshot(path=n+'.png',full_page=full)
