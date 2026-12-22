# Semua generator soal, ekspor/hapus/impor, layar 360px dan laptop.
from uji import *
def sesi(p,ids,mode='belajar',kind='latihan',a=None):
    p.evaluate("""([ids,mode,kind])=>{const n=Date.now();localStorage.setItem('skdprep.sesi',JSON.stringify({kind,type:null,title:'Uji',ids,i:0,a:{},rg:{},t:{},mode,start:n,dur:0,rec:{},done:false}))}""",[ids,mode,kind])
    p.evaluate("history.replaceState(null,'','#/sesi')");p.reload();p.wait_for_timeout(1000)
with sync_playwright() as pw:
    b=pw.chromium.launch();p=ctx(b,390,844,lama())
    # semua generator: banyak seed, cek pembahasan hidup tanpa galat dan jawaban deret cocok
    r=p.evaluate("""()=>{const o={galat:[],deret:0,deretBeda:[],venn:0,gviz:0,kosong:0,akhirVenn:{}};const d=document.createElement('div');document.body.append(d);
    for(const t of Object.keys(GEN.types))for(let s=1;s<=160;s++){let q;try{q=GEN.types[t].make(GEN.util.rng(s*31),{});if(!q){o.kosong++;continue}
      d.innerHTML='<div data-tp="'+q.tp+'"><div>'+q.q+'</div><div class="e">'+q.e+'</div></div>';const w=d.querySelector('.dvwrap');VIZ.hidupkan(d);
      if(w){o.deret++;const a=w.querySelector('.qt');if(!a||a.textContent!==q.o[q.k].replace(/<[^>]+>/g,''))o.deretBeda.push([q.tp,a&&a.textContent,q.o[q.k]])}
      if(q.e.includes('canvas')){o.venn++;const k=d.querySelector('.ket').textContent.replace(/(Semua sisa|Irisan|Tanda|Cocokkan).*/,'$1');o.akhirVenn[k]=(o.akhirVenn[k]||0)+1}
      if(q.e.includes('gviz')){o.gviz++;if(!d.querySelector('.poss .sel'))o.galat.push([t,s,'papan kosong'])}
      d.querySelectorAll('[data-a="0"]').forEach(x=>{});d.querySelectorAll('[data-a="-1"]').forEach(x=>{for(let i=0;i<20;i++)x.click()});d.querySelectorAll('[data-a="1"]').forEach(x=>{for(let i=0;i<20;i++)x.click()});
    }catch(e){o.galat.push([t,s,String(e)])}}d.remove();o.deretBeda=o.deretBeda.slice(0,6).concat(o.deretBeda.length);return o}""")
    print(json.dumps(r,ensure_ascii=False)[:2500])
    # kesimpulan venn harus sejalan dengan kunci: cek yang tegas
    r=p.evaluate("""()=>{let n=0,b=[];const d=document.createElement('div');document.body.append(d);for(let s=1;s<=400;s++){const q=GEN.types.silogisme.make(GEN.util.rng(s*17),{});if(!q)continue;d.innerHTML=q.e;VIZ.hidupkan(d);const k=d.querySelector('.ket').textContent,j=q.o[q.k].replace(/<[^>]+>/g,'');const m=k.match(/Jadi (.*)\\.$/);if(m){n++;const t=m[1].toLowerCase().replace(/pasti /g,'').replace(/ yang /g,' ');const u=j.toLowerCase().replace(/ (adalah|merupakan|yang merupakan) /g,' ').replace(/ yang /g,' ').replace(/ adalah /g,' ').replace(/ merupakan /g,' ');if(t!==u)b.push([k,j])}else if(!/Tidak dapat/.test(j))b.push([k,j])}d.remove();return [n,b.length,b.slice(0,6)]}""")
    print(json.dumps(r,ensure_ascii=False,indent=1)[:2500])
    seeds=p.evaluate("""()=>{const c=(t,f)=>{for(let s=1;s<900;s++){const q=GEN.types[t].make(GEN.util.rng(s),{});if(q&&f(q))return 'g:'+t+':'+s}};return [c('deret',q=>/lv|dl l2/.test(q.e)),c('silogisme',q=>/Sebagian/.test(q.q)),c('analitis',q=>/bundar/i.test(q.tp)),c('analitis',q=>/Jadwal/.test(q.tp)),c('figural',q=>/seri/.test(q.tp)),c('figural',q=>/analogi/.test(q.tp)),'SKD-039']}""")
    print(seeds);sesi(p,seeds)
    for i in range(len(seeds)):
        if i==4: p.click('.banding summary');p.wait_for_timeout(300);p.screenshot(path='v4a.png',full_page=True)
        p.click('.opt >> nth=1');p.wait_for_timeout(700)
        if i in(2,3): [p.click('[data-a="1"]') for _ in range(6)];p.wait_for_timeout(400)
        p.screenshot(path=f'v{i}.png',full_page=True)
        o=p.evaluate("[document.documentElement.scrollWidth,innerWidth]");
        if o[0]>o[1]: er.append(('v',i,o))
        if i<len(seeds)-1:p.click('#next');p.wait_for_timeout(300)
    p.click('#nomor');p.wait_for_timeout(400);p.screenshot(path='vn.png');p.click('[data-v=selesai]');p.wait_for_timeout(1500);p.screenshot(path='vh.png',full_page=True)
    # dua kali benar keluar antrean
    print('antrean', p.evaluate("Object.keys(JSON.parse(localStorage.getItem('skdprep.v1')).wrong).length"))
    # ekspor, hapus, impor
    ke(p,'#/progres')
    with p.expect_download() as d: p.click('#exp')
    d.value.save_as('cad.json');a=p.evaluate("localStorage.getItem('skdprep.v1')")
    p.click('#rst');p.click('[data-v=ya]');p.wait_for_timeout(1000);print('setelah hapus',p.evaluate("Object.keys(JSON.parse(localStorage.getItem('skdprep.v1')).cat).length"))
    p.set_input_files('#imp','cad.json');p.wait_for_timeout(1500);n=p.evaluate("localStorage.getItem('skdprep.v1')");A,N=json.loads(a),json.loads(n);print('impor sama',A['cat']==N['cat'] and A['tos']==N['tos'] and A['wrong']==N['wrong'])
    ke(p,'#/latihan','lat2');p.click('[data-t=TWK]');p.wait_for_timeout(300);p.screenshot(path='lat3.png');p.click('[data-m=kuis]');p.click('[data-p^="grp:TWK|Panca"]');p.wait_for_timeout(1200);p.screenshot(path='kuis.png')
    p.evaluate("history.back()");p.wait_for_timeout(900);ke(p,'#/bank');p.fill('#bq','raid');p.wait_for_timeout(300);p.click('#bl [data-id] >> nth=0');p.wait_for_timeout(200);p.screenshot(path='bank2.png')
    ke(p,'#/review','rev2')
    # laptop gelap
    q=ctx(b,1280,800,lama(),True)
    q.screenshot(path='L0.png');ke(q,'#/progres','L1');ke(q,'#/materi/strategi','L2',False);ke(q,'#/latihan','L3',False)
    q.evaluate("location.hash='#/to'");q.wait_for_timeout(900);q.click('[data-ht] >> nth=0');q.wait_for_timeout(1500);q.screenshot(path='L4.png');
    q.evaluate("location.hash='#/to'");q.wait_for_timeout(900);q.click('[data-to=skb]');q.click('[data-v=ya]');q.wait_for_timeout(1200);q.keyboard.press('b');q.keyboard.press('ArrowRight');q.wait_for_timeout(300);q.screenshot(path='L5.png')
    s=ctx(b,360,640,lama())
    for h in ['','latihan','to','materi/strategi','materi/skb','materi/twk','progres','bank','review']: ke(s,'#/'+h)
    sesi(s,seeds)
    for i in range(6):
        s.click('.opt >> nth=0');s.wait_for_timeout(400);o=s.evaluate("[document.documentElement.scrollWidth,innerWidth]")
        if o[0]>o[1]: er.append(('360',i,o))
        s.click('#next');s.wait_for_timeout(250)
    b.close()
print(er)
