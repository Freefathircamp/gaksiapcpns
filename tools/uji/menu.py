# Menu harian: isi untuk pengguna baru dan lama, tanda selesai, tetap sehari penuh, dan gabung dua perangkat.
from uji import *
M="()=>JSON.parse(localStorage.getItem('skdprep.v1')).menu"
def jawab(p,n):
    for i in range(n):
        p.click('.opt >> nth=0');p.wait_for_timeout(120);p.click('#next' if p.locator('#next').count() else '#fin');p.wait_for_timeout(180)
with sync_playwright() as pw:
    b=pw.chromium.launch()
    p=ctx(b,360,740);ke(p,'#/');p.evaluate("location.hash='#/latihan'");p.evaluate("localStorage.setItem('gsc.tamu','1')");ke(p,'#/','menu-baru')
    m=p.evaluate(M);print('baru:',[(x['j'],x['p'],x['k']) for x in m['item']],'| saran',p.locator('[data-menu-to]').count(),'(harap 0)')
    p=ctx(b,390,844,lama());ke(p,'#/','menu-lama');m=p.evaluate(M);print('lama:',[(x['j'],x['p'],x['n'],x['k']) for x in m['item']],'| saran',p.locator('[data-menu-to]').count())
    n=m['item'][0]['n'];p.click('[data-menu="0"] >> nth=0');p.wait_for_timeout(700);jawab(p,n);p.wait_for_timeout(1300)
    m2=p.evaluate(M);print('selesai pertama:',[bool(x.get('done')) for x in m2['item']],'| tombol',p.inner_text('#ml'));p.screenshot(path='menu-hasil.png')
    # ditinggal setelah 1 soal: tidak boleh dianggap selesai
    p.click('#ml');p.wait_for_timeout(700);jawab(p,1);p.evaluate("location.hash='#/'");p.wait_for_timeout(700);print('ditinggal:',[bool(x.get('done')) for x in p.evaluate(M)['item']])
    p.reload();p.wait_for_timeout(900);print('tetap setelah muat ulang:',[x['p'] for x in p.evaluate(M)['item']]==[x['p'] for x in m['item']])
    ke(p,'#/','menu-jalan');p.click('[data-menu="1"] >> nth=0');p.wait_for_timeout(700);print('dilanjut dari soal ke-2:',p.evaluate("Object.keys(JSON.parse(localStorage.getItem('skdprep.sesi')).a).length")==1)
    p.evaluate("()=>{const d=JSON.parse(localStorage.getItem('skdprep.v1'));d.menu.hari='2020-01-01';localStorage.setItem('skdprep.v1',JSON.stringify(d))}");p.goto(U);p.evaluate("location.hash='#/'");p.reload();p.wait_for_timeout(900)
    print('hari baru: disusun ulang',p.evaluate(M)['hari']!='2020-01-01',not any(x.get('done') for x in p.evaluate(M)['item']))
    print('gabung:',p.evaluate("""()=>{const i=(j,d)=>({j,p:j,done:d}),a={menu:{hari:'2026-01-02',item:[i('ulang',1),i('tiu',0)]}},b={menu:{hari:'2026-01-02',item:[i('ulang',0),i('tiu',1),i('skb',0)]}},c={menu:{hari:'2026-01-03',item:[i('tiu',0)]}},f=(x,y)=>{const m=AKUN.gabung(x,y,null).menu;return m.hari.slice(-2)+':'+m.item.map(z=>z.done?1:0).join('')};return [f(a,b),f(b,c),f(c,b),f(a,{}),f({},a)]}"""),"harap ['02:110', '03:0', '03:0', '02:10', '02:10']")
    for w,g in((360,True),(1280,False)): x=ctx(b,w,800,lama(),g);ke(x,'#/',f'menu-{w}')
    # jaringan lambat: pindah layar sebelum bank selesai dimuat tidak boleh menyusun menu dari bank kosong
    c=b.new_context(viewport=dict(width=390,height=844),service_workers='block');x=c.new_page()
    x.route('**/bank-3.json',lambda r:(time.sleep(1.5),r.continue_()));x.goto(U,wait_until='commit');x.wait_for_timeout(500)
    x.evaluate("localStorage.setItem('gsc.tamu','1');location.hash='#/latihan'");x.wait_for_timeout(200);x.evaluate("location.hash='#/'");x.wait_for_timeout(3500)
    print('jaringan lambat:',x.evaluate("JSON.parse(localStorage.getItem('skdprep.v1')||'{}').menu?.item.length"),'butir, harap 3')
    b.close()
print(er)
