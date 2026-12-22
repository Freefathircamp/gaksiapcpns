# Tawaran muat ulang saat versi baru tayang. Menyajikan salinan site/ sendiri supaya sw.js bisa diganti di tengah jalan.
import uji,re,shutil,threading,functools,http.server
from uji import *
A=os.path.join(os.path.dirname(os.path.abspath(uji.__file__)),'../../site');B=OUT+'/salinan'
shutil.rmtree(B,ignore_errors=True);shutil.copytree(A,B)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self):
        if TAHAN and TAHAN in self.path: return self.send_error(404)  # server yang belum rata
        super().do_GET()
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8124),functools.partial(H,directory=B)).serve_forever,daemon=True).start()
TAHAN='';V=re.search(r'r/([0-9a-f]+)/app',open(B+'/index.html').read())[1]
def naik(n,index=True):
    # rilis baru: folder kode baru di samping yang lama, lalu sw.js dan (kalau sudah rata) halamannya
    global V
    N=n*10;shutil.copytree(B+'/r/'+V,B+'/r/'+N);L=V
    for g in ['sw.js']+(['index.html'] if index else []):
        s=open(B+'/'+g).read();open(B+'/'+g,'w').write(s.replace(L,N))
    V=N
with sync_playwright() as pw:
    b=pw.chromium.launch();c=b.new_context(viewport=dict(width=360,height=780));p=c.new_page();p.on('pageerror',lambda e:er.append(str(e)[:200]))
    tampil=lambda:p.locator('#versi').is_visible();cek=lambda:p.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>1)')
    p.goto('http://127.0.0.1:8124/');p.wait_for_timeout(2500);print('kunjungan pertama',tampil(),'(False)')
    p.click('#tk');p.wait_for_timeout(500);p.reload();p.wait_for_timeout(1200);print('versi sama',tampil(),'(False)')
    naik('8');cek();p.wait_for_timeout(2500);print('versi baru',tampil(),'(True)');p.screenshot(path='v0.png')
    print('kotak',p.evaluate("(()=>{const r=document.querySelector('#versi').getBoundingClientRect(),n=document.querySelector('nav').getBoundingClientRect();return [r.left,r.right,r.bottom,n.top].map(Math.round)})()"),'(di dalam 0-360, di atas menu)')
    with p.expect_navigation(): p.click('#versi button')
    p.wait_for_timeout(1500);print('setelah muat ulang',tampil(),'(False)')
    p.evaluate("location.hash='#/latihan'");p.wait_for_timeout(900);p.click('[data-p="tiu:deret"]');p.wait_for_timeout(900)
    naik('7');cek();p.wait_for_timeout(2500);print('sedang mengerjakan soal',tampil(),'(False)')
    p.evaluate("location.hash='#/'");p.wait_for_timeout(900);print('keluar dari soal',tampil(),'(True)')
    pakai=lambda q:q.evaluate("document.querySelector('script[src$=\"app.js\"]').getAttribute('src')")
    p.reload();p.wait_for_timeout(1500);print('satu versi:',pakai(p),'harap r/7777777777/app.js | isi cache',p.evaluate("caches.keys().then(async k=>[k,(await (await caches.open(k[0])).keys()).map(x=>x.url).filter(x=>x.includes('/r/')&&!x.includes('/r/7777777777/')).length])"),"harap [['skd-7777777777'], 0]")
    # sw.js baru sudah sampai, halamannya masih yang lama: jangan dipasang
    lama_='7'*10;naik('6',index=False);p.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>1,()=>0)");p.wait_for_timeout(1800);p.reload();p.wait_for_timeout(1500)
    print('halaman belum rata:',pakai(p),'harap r/7777777777/app.js |',tampil(),'(False)')
    s=open(B+'/index.html').read();open(B+'/index.html','w').write(s.replace(lama_,V));cek();p.wait_for_timeout(2500);print('sesudah rata:',tampil(),'(True)')
    # pengunjung baru: halaman baru sudah ada, kodenya belum. Harus pulih sendiri
    TAHAN='/r/'+V;q=b.new_context(viewport=dict(width=360,height=780)).new_page();q.goto('http://127.0.0.1:8124/');q.wait_for_timeout(1000);print('kode belum rata: halaman',q.evaluate("document.documentElement.style.visibility"),'harap hidden');TAHAN='';q.wait_for_timeout(4000)
    print('pulih sendiri:',q.locator('#fk').is_visible(),q.evaluate("getComputedStyle(document.body).fontFamily.includes('Jakarta')"),'harap True True')
    b.close()
print(er)
