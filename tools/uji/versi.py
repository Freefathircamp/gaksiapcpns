# Tawaran muat ulang saat versi baru tayang. Menyajikan salinan site/ sendiri supaya sw.js bisa diganti di tengah jalan.
import uji,shutil,threading,functools,http.server
from uji import *
A=os.path.join(os.path.dirname(os.path.abspath(uji.__file__)),'../../site');B=OUT+'/salinan'
shutil.rmtree(B,ignore_errors=True);shutil.copytree(A,B)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8124),functools.partial(H,directory=B)).serve_forever,daemon=True).start()
def naik(n):
    s=open(B+'/sw.js').read();open(B+'/sw.js','w').write(s.replace("skd-v","skd-v"+n,1))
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
    b.close()
print(er)
