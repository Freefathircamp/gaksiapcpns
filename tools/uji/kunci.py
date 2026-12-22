# 500 silogisme dan 500 deret: pembahasan harus sejalan dengan kunci.
from uji import *
with sync_playwright() as pw:
    b=pw.chromium.launch();p=ctx(b,390,844,lama())
    print(json.dumps(p.evaluate("""()=>{let n=0,b=[],dn=0,db=[],tengah=null;const d=document.createElement('div');document.body.append(d);
    for(let s=1;s<=500;s++){const q=GEN.types.silogisme.make(GEN.util.rng(s*17),{});if(q){d.innerHTML=q.e;VIZ.hidupkan(d);const k=d.querySelector('.ket').textContent,j=q.o[q.k].replace(/<[^>]+>/g,''),m=k.match(/Jadi (.*)\\.$/);n++;
      const h=x=>x.toLowerCase().replace(/ (pasti|yang merupakan|adalah|merupakan|yang)(?= )/g,'');const bal=x=>{const y=h(x);return y};
      if(m){if(h(m[1])!==h(j))b.push([k,j])}else if(!/Tidak dapat/.test(j))b.push([k,j])}
      const r=GEN.types.deret.make(GEN.util.rng(s*31),{});d.innerHTML='<div data-tp="x"><div>'+r.q+'</div>'+r.e+'</div>';VIZ.hidupkan(d);const t=d.querySelector('.qt');if(t){dn++;if(t.textContent!==r.o[r.k])db.push([r.q,t.textContent,r.o[r.k]]);if(/gap/.test(r.q)&&!/gap[^,]*$/.test(r.q))tengah=tengah||'g:deret:'+s*31}}
    d.remove();return {venn:n,bedaVenn:b.length,contoh:b.slice(0,8),deret:dn,bedaDeret:db.slice(0,4),nb:db.length,tengah}}"""),ensure_ascii=False,indent=1)[:3500])
    b.close();print(er)
