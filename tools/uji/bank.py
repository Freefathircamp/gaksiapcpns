"""Pemeriksa bank soal: python3 tools/uji/bank.py. Tidak butuh browser. Yang benar: galat []."""
import collections, difflib, glob, json, os, re
AKAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
galat, semua = [], []
def baca(f):
    d = json.load(open(f, encoding='utf8'))
    return d if isinstance(d, list) else sum((v for v in d.values() if isinstance(v, list)), [])
for f in sorted(glob.glob(os.path.join(AKAR, 'site', 'bank-*.json'))) + [os.path.join(AKAR, 'site', 'extras.json')]:
    semua += [(os.path.basename(f), q) for q in baca(f)]
soal = [q for _, q in semua]; baru = [q for f, q in semua if f == 'bank-5.json']
ganda = [i for i, n in collections.Counter(q['id'] for q in soal).items() if n > 1]
if ganda: galat.append(('id ganda', ganda))
for q in baru:
    g = lambda *x: galat.append((q['id'],) + x)
    if len(q['o']) != 5 or len({x.strip() for x in q['o']}) != 5: g('opsi harus 5 dan unik')
    if q['k'] not in range(5): g('k', q['k'])
    if not q['e'] or not q['q'] or not q.get('own'): g('isian kurang')
    if q['s'] == 'TKP':
        sc = q.get('sc') or []
        if sorted(sc) != [1, 2, 3, 4, 5] or sc[q['k']] != 5: g('sc', sc)
        if not q['e'].startswith('Urutan poin: ' + ' '.join(f'{c}={n}' for c, n in zip('ABCDE', sc))): g('urutan poin di e beda')
    elif not q.get('ref'): g('TWK tanpa ref')
    n = [len(x) for x in q['o']]
    if max(n) > 60 and max(n) > 1.75 * min(n): g('panjang opsi timpang', n)
    if '\u2014' in q['q'] + q['e'] + ''.join(q['o']): g('tanda pisah panjang')
# batang soal pendek ("kalimat yang tepat adalah...") wajar sama, jadi kuncinya ikut dibandingkan
rapi = lambda q: re.sub(r'\W+', ' ', (q['q'] + (' ' + q['o'][q['k']] * 2 if len(q['q']) < 90 else '')).lower())
for i, q in enumerate(baru):
    lain = [x for x in soal if x['s'] == q['s'] and x['id'] != q['id'] and (x['id'] < q['id'] or not x.get('own') or x not in baru)]
    for x in lain:
        r = difflib.SequenceMatcher(None, rapi(q), rapi(x)).ratio()
        if r > 0.72: galat.append(('mirip', q['id'], x['id'], round(r, 2)))
for s in ('TWK', 'TKP'):
    b = [q for q in baru if q['s'] == s]
    if not b: continue
    print(s, 'baru', len(b), 'dari', sum(q['s'] == s for q in soal), '| letak kunci', dict(sorted(collections.Counter('ABCDE'[q['k']] for q in b).items())),
          '| kunci terpanjang', round(100 * sum(len(q['o'][q['k']]) == max(map(len, q['o'])) for q in b) / len(b)), '%')
print('galat:', galat)
