# Ruang ujian dan papan peringkat terhadap wrangler dev di port 8787. Semua angka harapan ditulis di sebelahnya.
import uji,sqlite3,glob,time,datetime as dt
from uji import *
uji.U='http://localhost:8787/';U=uji.U;H={'origin':'http://localhost:8787'}
def db(q,*a):
    f=[x for x in glob.glob(OUT+'/st/v3/d1/**/*.sqlite',recursive=True) if 'metadata' not in x][0]
    c=sqlite3.connect(f,timeout=10);r=c.execute(q,a).fetchall();c.commit();c.close();return r
wib=dt.datetime.now(dt.timezone.utc)+dt.timedelta(hours=7);hr=wib.date().isoformat();kmrn=(wib.date()-dt.timedelta(days=1)).isoformat()
senin=(wib.date()-dt.timedelta(days=wib.weekday())).isoformat();lalu=(wib.date()-dt.timedelta(days=wib.weekday()+7)).isoformat();now=int(time.time()*1000)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])  # ruang 3D butuh WebGL
    # 40 orang = 4 ruang berisi 12; didaftarkan langsung ke database supaya tidak kena batas pendaftaran per IP
    awal=db('select coalesce(max(kursi),0) from akun')[0][0]
    for i in range(40):
        db('insert into akun(id,email,nama,kursi,garam,sandi,dibuat,terakhir,total,hari,hari_n,runtun,gaya,minggu,poin,to_skor,ikut_to,tampil) values(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',f'p{i}',f'p{i}@contoh.id',f'Orang {i}',awal+i+1,'x','x',now,now-[0,3e7,60e3,2e8,0,3.4e8][i%6],i*10,hr if i%3 else kmrn,i%5*7,i%9,-1 if i%2 else i%6,senin if i!=39 else lalu,400-i*8 if i!=39 else 9999,300+i,1 if i%2 else 0,0 if i==0 else 1)
    time.sleep(11)
    r=b.new_context().request;R=r.get(U+'api/ruang?no=1').json();print('ruang 1 (harap 10-12 orang, banyak 4):',len(R['orang']),'orang, banyak',R['banyak'],'kursi',R['orang'][0]['kursi'],'-',R['orang'][-1]['kursi'],'| gaya sah',all(0<=x['gaya']<6 for x in R['orang']))
    print('ruang tanpa nomor:',r.get(U+'api/ruang').json()['no'],'| nomor ngawur:',r.get(U+'api/ruang?no=999').json()['no'],r.get(U+'api/ruang?no=abc').status)
    P=r.get(U+'api/papan').json();print('tanpa akun:',{k:(len(v['isi']),v['saya']) for k,v in P.items()})
    print('poin:',[(x['nama'],x['nilai']) for x in P['poin']['isi'][:3]],'harap Orang 1 98, Orang 2 96, Orang 3 94 (Orang 0 sembunyi, Orang 39 minggu lalu)')
    print('to:',P['to']['isi'][0]['nama'],P['to']['isi'][0]['nilai'],'harap Orang 39 339');t=r.get(U+'api/papan').text();print('email/id bocor?','@' in t or '"id"' in t or 'kursi' in t)
    # pengguna sungguhan: daftar, kerjakan soal, cek poin di papan
    p=ctx(b,390,844);p.fill('#fe','baru@contoh.id');p.fill('#fp','rahasia-banget');p.click('#fk');p.wait_for_timeout(3500)
    # 200 benar 40 salah = 190 poin, plus try out terbaik 357
    p.evaluate("""([h,d])=>{const k=AKUN.laci(),o=Object.assign({ans:{},cat:{},wrong:{},tos:[],days:{},seed:1,set:{}},JSON.parse(localStorage.getItem(k)||'{}'));o.poin={[h]:{b:200,s:40},'2020-01-01':{b:999,s:0}};o.days[h]=240;o.tos=[{ts:1,type:'skd',title:'x',sc:{TWK:95,TIU:75,TKP:187,SKB:0,total:357},pass:false,dur:1,n:0}];localStorage.setItem(k,JSON.stringify(o))}""",[hr,0]);p.reload();p.wait_for_timeout(1500)
    ke(p,'#/papan');p.wait_for_timeout(1500);print('kirim:',db("select minggu=?,poin,to_skor,ikut_to from akun where email='baru@contoh.id'",senin),'harap [(1, 760, 357, 0)]')
    time.sleep(10);p.reload();p.wait_for_timeout(2500);print('baris sendiri:',p.locator('.pp-saya').all_inner_texts());p.screenshot(path='papan-poin.png',full_page=True)
    gerak="()=>{const d=()=>['o-a2','o-buih','o-camar','o-sorot'].map(c=>{const e=document.querySelector('.'+c);return (e.getAttribute('d')||'')+e.getAttribute('transform')});const a=d();return new Promise(r=>setTimeout(()=>{const b=d();r(b.filter((x,i)=>x!==a[i]).length)},700))}"
    print('ombak bergerak:',p.evaluate(gerak),'harap 4 | pose dayung',p.locator('.pp-kapal image').count(),'harap 11');p.emulate_media(reduced_motion='reduce');ke(p,'#/');ke(p,'#/papan');p.wait_for_timeout(800);print('gerak dimatikan:',p.evaluate(gerak),'harap 0');p.emulate_media(reduced_motion='no-preference')
    p.click('[data-papan=to]');p.wait_for_timeout(500);print('try out sebelum ikut: baris sendiri',p.locator('.pp-saya').count(),'harap 0');p.click('[data-ikut="1"]');p.wait_for_timeout(1800);print('sesudah ikut:',p.locator('.pp-saya').all_inner_texts());p.screenshot(path='papan-to.png',full_page=True)
    p.click('[data-papan=runtun]');p.wait_for_timeout(500);p.screenshot(path='papan-runtun.png',full_page=True)
    # kartu di Beranda: tiga teratas, posisi sendiri di dalam atau di luar tiga besar, belum punya poin, papan kosong
    ke(p,'#/','beranda-390');p.wait_for_timeout(1200);print('kartu:',p.inner_text('#juara').replace('\n',' '),'| harap Kamu 190 nomor 1');print('menu bawah:',p.locator('#nav a:visible').count(),'harap 5')
    print('kartu lain:',p.evaluate("()=>{const o=(n)=>({nama:'<b>x',nilai:n,gaya:0,saya:false}),f=(d)=>{const e=document.createElement('div');e.innerHTML=VIZ.juara(d);return [e.querySelectorAll('li').length,(e.querySelector('.pj-aku')||{}).textContent,(e.querySelector('.pj-ket')||{}).textContent]};return [f({isi:[o(9),o(9),o(7),o(6)],saya:{pos:17,nilai:2},akun:true}),f({isi:[o(9)],saya:null,akun:true}),f({isi:[],saya:null,akun:false})]}"),"harap 4 baris dengan Peringkat 17, 1 baris dengan 'belum punya poin', 0 baris dengan 'Masih kosong'")
    p.click('.pj-buka');p.wait_for_timeout(900);print('buka papan:',p.evaluate('location.hash'))
    # angka ngawur dibatasi server
    p.evaluate("()=>fetch('/api/progres',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({versi:JSON.parse(localStorage.getItem('gsc.akun')).versi,data:'js:{}',ringkas:{minggu:'2020-01-06',poin:1e12,to:99999,runtun:-5}})}).then(r=>r.status)");print('dibatasi:',db("select minggu,poin,to_skor,runtun from akun where email='baru@contoh.id'"),"harap [('', 0, 550, 0)]")
    # gaya
    q=ctx(b,390,844);q.fill('#fe','gaya@contoh.id');q.fill('#fp','rahasia-banget');q.click('#fk');q.wait_for_timeout(3500);ke(q,'#/akun');q.click('[data-gaya="4"]');q.wait_for_timeout(700);print('gaya:',db("select gaya from akun where email='gaya@contoh.id'"),q.get_attribute('[data-gaya="4"]','aria-pressed'));q.screenshot(path='akun-gaya.png',full_page=True)
    ke(q,'#/ruang','ruang-390');q.click('#kk');q.wait_for_timeout(1200);print('kursiku:',q.inner_text('#rket').replace('\n',' | '));q.screenshot(path='ruang-kursiku.png',full_page=True)
    q.click('[data-ruang="1"]');q.wait_for_timeout(1200);print('pindah ruang:',q.locator('#rtab [aria-pressed=true]').inner_text(),q.locator('.r3-nm').count(),'nama di kursi, 3D:',q.locator('#ruang canvas').count(),'harap 1')
    ke(q,'#/','ruang-beranda');q.locator('#ruang').scroll_into_view_if_needed();q.wait_for_timeout(600);q.screenshot(path='ruang-ringkas.png')
    # laptop: rel samping tetap diam saat digulir, menu tambahan tampil
    p.set_viewport_size(dict(width=1366,height=800))
    for h,n in(('#/akun','akun'),('#/ruang','ruang-akun'),('#/','beranda')): ke(p,h);p.wait_for_timeout(1300);p.screenshot(path=f'{n}-1366.png',full_page=True)
    p.mouse.wheel(0,600);p.wait_for_timeout(400);print('laptop:',p.locator('#nav a:visible').count(),'harap 7, posisi menu setelah gulir',p.evaluate("[Math.round(document.querySelector('#nav').getBoundingClientRect().top),scrollY>300]"),'harap [80, True]')
    for w,g in((360,True),(1280,False)):
        x=ctx(b,w,800,None,g);x.evaluate("localStorage.setItem('gsc.tamu','1')")
        for h,n in(('#/depan','depan'),('#/ruang','ruang'),('#/papan','papan')): ke(x,h,f'{n}-{w}')
    # tanpa WebGL: daftar nama yang bisa diketuk
    x=ctx(b,360,800);x.add_init_script("const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)}");x.evaluate("localStorage.setItem('gsc.tamu','1')");x.reload();x.wait_for_timeout(1000);ke(x,'#/ruang');x.wait_for_timeout(800)
    x.click('.r3-daftar button');print('tanpa WebGL:',x.locator('.r3-daftar button').count(),'nama |',x.inner_text('#rket').replace('\n',' | '));x.screenshot(path='ruang-daftar.png',full_page=True)
    # poin: soal yang sama cuma sekali sehari, dan gabungan dua perangkat
    print('gabung poin:',p.evaluate("()=>{const f=(b,s)=>({poin:{'2026-01-05':{b,s}}}),k=(o)=>Object.values(o.poin['2026-01-05']).join('/');return [k(AKUN.gabung(f(13,4),f(15,2),f(10,2))),k(AKUN.gabung(f(13,4),f(15,2),null)),k(AKUN.gabung(f(3,1),{},f(0,0)))]}"),"harap ['18/4', '13/4', '3/1']")
    b.close()
print(er)
