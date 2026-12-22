# Multi-user terhadap wrangler dev di port 8787, database uji harus baru.
import uji,sqlite3,glob,time,json
from uji import *
uji.U='http://localhost:8787/';U=uji.U
def db(q,*a):
    f=[x for x in glob.glob(OUT+'/st/v3/d1/**/*.sqlite',recursive=True) if 'metadata' not in x][0]
    c=sqlite3.connect(f,timeout=10);r=c.execute(q,a).fetchall();c.commit();c.close();return r
def isi(p,e,s,tab=None):
    if tab: p.click(f'#fm [data-m={tab}]')
    p.fill('#fe',e);p.fill('#fp',s);p.click('#fk')
LS="k=>localStorage.getItem(k)"
with sync_playwright() as pw:
    b=pw.chromium.launch()
    # pengunjung baru
    p=ctx(b,390,844);print('awal',p.evaluate('location.hash'),p.inner_text('h1'));p.screenshot(path='d0.png',full_page=True)
    # validasi
    isi(p,'salah','12345678');print('galat:',p.inner_text('#fg'));isi(p,'a@b.co','123');print('galat:',p.inner_text('#fg'))
    # pemilik lama dengan data tamu
    a=ctx(b,390,844,lama());print('pemilik:',a.inner_text('h1'),'| ajakan',a.locator('text=Ambil kursi').count());a.screenshot(path='d1.png')
    a.click('button:text-is("Ambil kursi")');a.wait_for_timeout(900);isi(a,'Pemilik@contoh.id','rahasia-banget');a.wait_for_timeout(3500)
    print('A',a.inner_text('#toast'),'|',a.inner_text('h1'));A=json.loads(a.evaluate(LS,'gsc.akun'));a.wait_for_timeout(1500)
    print('kunci lokal',a.evaluate("Object.keys(localStorage).sort()"),'versi',db('select versi,length(data) from progres'))
    print('akun',db('select nama,kursi,total,hari_n,runtun,length(sandi) from akun'), 'sandi asli tersimpan?', 'rahasia' in str(db('select * from akun')))
    # perangkat kedua
    c=ctx(b,1280,800);c.click('#km');isi(c,'pemilik@contoh.id','salah-dong');c.wait_for_timeout(1500);print('salah sandi:',c.inner_text('#fg'))
    isi(c,'pemilik@contoh.id','rahasia-banget');c.wait_for_timeout(4000);print('B:',c.inner_text('h1'))
    t=lambda x:json.loads(x.evaluate(LS,'skdprep.v1:'+A['id']))
    print('data sama', t(a)['cat']==t(c)['cat'], len(t(c)['tos']))
    # dua perangkat jalan bersamaan lalu digabung
    for x,n in((a,3),(c,2)):
        x.evaluate("location.hash='#/latihan'");x.wait_for_timeout(900);x.click('[data-p="tiu:deret"]');x.wait_for_timeout(900)
        for i in range(n): x.click('.opt >> nth=0');x.wait_for_timeout(250);x.click('#next');x.wait_for_timeout(250)
        print('sinkron',x.evaluate('AKUN.sinkron()'))
    print('a',a.evaluate('AKUN.sinkron()'),sum(v['n'] for v in t(a)['cat'].values()),'c',sum(v['n'] for v in t(c)['cat'].values()),'server',db('select versi from progres'))
    print('jawaban unik gabungan',len(t(c)['ans']))
    # tambah pendaftar lain untuk ruang
    for i in range(12):
        q=b.new_context();r=q.request.post(U+'api/daftar',data=dict(email=f'u{i}@x.id',kunci=('%064x'%(i+7))),headers={'origin':'http://localhost:8787'});
        if r.status!=201: print('daftar',i,r.status,r.text())
    now=int(time.time()*1000);hr=time.strftime('%Y-%m-%d',time.gmtime(time.time()+7*3600))
    for k,(id,) in enumerate(db("select id from akun where email like 'u%'")): db('update akun set terakhir=?,hari=?,hari_n=?,runtun=?,total=? where id=?',now-[0,60e3,2e7,1e8,2e8,3.5e8,1e5,9e4][k%8],hr,[12,45,0,30,8,0,72,5][k%8],k,k*90,id)
    time.sleep(11);p.evaluate("location.hash='#/materi'");p.wait_for_timeout(500);p.evaluate("location.hash='#/depan'");p.wait_for_timeout(2500);p.screenshot(path='d2.png',full_page=True)
    r=p.evaluate("fetch('/api/ruang').then(r=>r.text())");print('email bocor?', '@' in r, r[:260])
    w=ctx(b,1280,900,None,True);w.wait_for_timeout(1500);w.screenshot(path='d3.png',full_page=True)
    s=ctx(b,360,700);print('meluber 360',s.evaluate('[document.documentElement.scrollWidth,innerWidth]'))
    # halaman akun
    a.evaluate("location.hash='#/akun'");a.wait_for_timeout(1800);a.screenshot(path='d4.png',full_page=True);n0=a.inner_text('#nm');a.click('#ac');a.wait_for_timeout(700);print('acak',n0,'->',a.inner_text('#nm'));a.click('#tp');a.wait_for_timeout(600);print('tampil',db("select tampil from akun where email='pemilik@contoh.id'"))
    # keamanan
    q=b.new_context().request;print('tanpa origin',q.post(U+'api/masuk',data={}).status,'| origin lain',q.post(U+'api/masuk',data={},headers={'origin':'https://jahat.id'}).status,'| progres tanpa login',q.get(U+'api/progres').status,'| 404',q.get(U+'api/x').status)
    print('batas masuk',[q.post(U+'api/masuk',data=dict(email='u1@x.id',kunci='0'*64),headers={'origin':'http://localhost:8787'}).status for _ in range(13)])
    db('delete from coba')
    db("update akun set terakhir=? where email='pemilik@contoh.id'",now-6*864e5)
    print('cron',q.get('http://localhost:8787/__scheduled?cron=17+*+*+*+*').status if 0 else '');import urllib.request;print(urllib.request.urlopen('http://localhost:8787/cdn-cgi/handler/scheduled?cron=17+*+*+*+*').read())
    print('sisa pemilik',db("select count(*) from akun where email='pemilik@contoh.id'"),db('select count(*) from progres'),db('select count(*) from sesi'))
    a.evaluate("location.hash='#/'");a.reload();a.wait_for_timeout(3000);print('A setelah dicabut:',a.inner_text('.form b >> nth=0'));a.screenshot(path='d5.png');a.click('button:text-is("Masuk atau daftar")');a.wait_for_timeout(900);isi(a,'pemilik@contoh.id','sandi-baru-99','daftar');a.wait_for_timeout(4000)
    A2=json.loads(a.evaluate(LS,'gsc.akun'));print('daftar ulang, tos',len(json.loads(a.evaluate(LS,'skdprep.v1:'+A2['id']))['tos']),'server',db('select versi from progres'))
    a.evaluate("location.hash='#/akun'");a.wait_for_timeout(1200);a.click('#kl');a.click('[data-v=ya]');a.wait_for_timeout(2500);print('keluar',a.evaluate('location.hash'),a.evaluate("Object.keys(localStorage).sort()"))
    # tanpa akun
    p.click('#tk');p.wait_for_timeout(900);print('tamu',p.evaluate('location.hash'),p.inner_text('h1'))
    # ingat saya: dimatikan = keluar begitu browser ditutup, dinyalakan = tetap masuk dan email terisi
    db('delete from coba')
    def tutup(x):
        # browser ditutup: kue tanpa tanggal kedaluwarsa dan sessionStorage hilang
        st=x.context.storage_state();st['cookies']=[k for k in st['cookies'] if k['expires']>0];x.context.close()
        y=b.new_context(viewport=dict(width=390,height=844),storage_state=st,service_workers='block').new_page();y.on('pageerror',lambda e:er.append(str(e)[:200]));y.goto(U);y.wait_for_timeout(2500);return y
    habis=lambda x:[k['expires']>0 for k in x.context.cookies() if k['name']=='sesi']
    s=ctx(b,390,844);s.fill('#fp','abc');print('petunjuk:',s.inner_text('#fc'),'(kurang 5)');s.uncheck('#fi');print('ket:',s.inner_text('#fik'));s.screenshot(path='i0.png',full_page=True)
    isi(s,'sebentar@x.id','rahasia-banget');s.wait_for_timeout(3500)
    s.evaluate("location.hash='#/latihan'");s.wait_for_timeout(900);s.click('[data-p="tiu:deret"]');s.wait_for_timeout(900);s.click('.opt >> nth=0');s.wait_for_timeout(300)
    print('kue menetap?',habis(s),'(False) sinkron',s.evaluate('AKUN.sinkron()'),'setelah sinkron',habis(s),'(False)')
    s.reload();s.wait_for_timeout(1500);print('muat ulang masih masuk',s.evaluate('!!AKUN.info'),'(True)')
    s=tutup(s);print('ditutup:',s.evaluate('location.hash'),s.evaluate("Object.keys(localStorage).sort()"),'sisa jawaban',s.evaluate("Object.keys(JSON.parse(localStorage.getItem('skdprep.v1')||'{}').cat||{}).length"),'(#/depan, tanpa data akun, 0) email terisi:',repr(s.input_value('#fe')),"('')")
    s.click('#fm [data-m=masuk]');s.wait_for_timeout(900);isi(s,'sebentar@x.id','rahasia-banget');s.wait_for_timeout(4000)
    print('ingat: kue menetap?',habis(s),'(True)');s=tutup(s);print('ditutup, masih masuk',s.evaluate('!!AKUN.info'),'(True)',s.evaluate('location.hash'))
    s.evaluate('AKUN.keluar()');s.evaluate("location.hash='#/depan'");s.reload();s.wait_for_timeout(1500);print('halo lagi:',s.inner_text('h1'),'| email terisi',s.input_value('#fe'),'| tab',s.inner_text('#fk'));s.screenshot(path='i1.png',full_page=True)
    # progres yang belum terkirim tidak boleh ikut hilang
    s.uncheck('#fi');s.fill('#fp','rahasia-banget');s.click('#fk');s.wait_for_timeout(4000);s.context.route('**/api/progres',lambda r:r.abort())
    s.evaluate("location.hash='#/latihan'");s.wait_for_timeout(900);s.click('[data-p="tiu:deret"]');s.wait_for_timeout(900);s.click('.opt >> nth=0');s.wait_for_timeout(300)
    s=tutup(s);print('belum terkirim lalu ditutup, data masih ada',s.evaluate("Object.keys(localStorage).some(k=>k.startsWith('skdprep.v1:'))"),'(True) minta masuk',s.evaluate('AKUN.putus'))
    b.close()
print(er)
