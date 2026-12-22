# Alur try out 110 soal: jawab, muat ulang di tengah, kumpulkan, cek skor.
from uji import *
with sync_playwright() as pw:
    b=pw.chromium.launch()
    p=ctx(b,360,740);p.screenshot(path='kosong.png',full_page=True)
    for h in ['#/progres','#/to','#/review','#/latihan']: ke(p,h,'k'+h[2:])
    p=ctx(b,390,844,lama())
    p.screenshot(path='home.png',full_page=True)
    for h in ['latihan','to','materi','materi/deret','materi/strategi','materi/analitis','bank','progres','review']: ke(p,'#/'+h,'h-'+h.replace('/','-'))
    p.evaluate("location.hash='#/to'");p.wait_for_timeout(900)
    p.click('[data-to=skd]');p.wait_for_timeout(400);p.screenshot(path='mulai.png');p.click('[data-v=ya]');p.wait_for_timeout(1200)
    print('soal',p.evaluate("JSON.parse(localStorage.getItem('skdprep.sesi')).ids.length"))
    n=p.locator('.no').count();print('nomor',n)
    p.click('.opt >> nth=1');p.click('#rg');p.screenshot(path='ujian.png');p.click('#nomor');p.wait_for_timeout(500);p.screenshot(path='nomor.png');p.click('.no >> nth=40');p.wait_for_timeout(500);p.screenshot(path='ujian41.png')
    # jawab semua lewat UI: kunci diketahui dari GEN/BANK
    kunci=p.evaluate("""async()=>{const B={};for(const f of ['bank-1','bank-2','bank-3','bank-4','bank-5','extras'])(await(await fetch(f+'.json')).json()).forEach(q=>B[q.id]=q);const S=JSON.parse(localStorage.getItem('skdprep.sesi'));return S.ids.map(id=>{let q=B[id];if(!q){const[,t,s,o]=id.split(':');const x={};if(o)o.split(',').forEach(k=>{const[a,b]=k.split('=');x[a]=b});q=GEN.types[t].make(GEN.util.rng(+s),x)}return q.s=='TKP'?q.sc.indexOf(5):q.k})}""")
    print(kunci[:10],None in kunci)
    # nomor 1 salah, 2 kosong, lainnya benar kecuali 31-60 salah
    p.evaluate("""async k=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<110;i++){document.querySelectorAll('.no')[i].click();if(i==1)continue;const bad=i==0||(i>=30&&i<50);document.querySelectorAll('.opt')[bad?(k[i]+1)%5:k[i]].click();}}""",kunci)
    # reload di tengah jalan, sesi harus tetap
    p.reload();p.wait_for_timeout(1200);print('setelah reload',p.locator('.no.d').count(),p.locator('.no.r').count())
    p.click('#fin');p.wait_for_timeout(400);p.screenshot(path='selesai.png');p.click('[data-v=ya]');p.wait_for_timeout(1800)
    p.screenshot(path='hasil.png',full_page=True)
    print(p.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('skdprep.v1')).tos.at(-1);return [s.sc,s.pass,s.rg,s.items.length]})()"), 'harap TWK 140 TIU 75 TKP 225')
    print('filter',p.eval_on_selector_all('#daftar [data-t]','e=>e.map(x=>x.textContent)'))
    p.click('#daftar [data-t=salah]');p.click('#daftar a >> nth=1');p.wait_for_timeout(900);p.screenshot(path='bahas.png',full_page=True)
    b.close()
print(er)
