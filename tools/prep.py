import csv, json, re, sys
src, out = sys.argv[1], sys.argv[2]
rows = list(csv.DictReader(open(src, encoding='utf-8')))
# skor TKP yang tidak tercantum di sumber: diisi perkiraan (urutan nilai), ditandai est
EST = {
 'SKD-036': 'E5 C4 D3 A2 B1', 'SKD-037': 'D5 C4 B3 A2 E1', 'SKD-038': 'A5 E4 B3 D2 C1', 'SKD-039': 'E5 D4 A3 C2 B1',
 'SKD-040': 'C5 E4 B3 A2 D1', 'SKD-041': 'A5 B4 D3 C2 E1', 'SKD-042': 'D5 A4 B3 E2 C1', 'SKD-043': 'E5 D4 A3 C2 B1',
 'SKD-044': 'D5 E4 A3 C2 B1', 'SKD-045': 'D5 A4 E3 C2 B1',
}
def cluster(t):
    t = t.lower()
    if 'deret' in t or 'pola huruf' in t: return 'deret'
    if 'silogisme' in t or 'logika' in t: return 'logika'
    if 'induktif' in t: return 'induktif'
    if 'analitis' in t: return 'analitis'
    return 'numerik'
out_rows = []
for x in rows:
    o = [x['opsi_' + c] for c in 'abcde']
    k = 'ABCDE'.index(x['kunci'].strip())
    it = {'id': x['id'], 'j': x['jenis_tes'], 's': x['subkategori'], 'tp': x['topik'], 'd': 3 if x['tingkat_kesulitan'] == 'Sangat Sulit' else 2,
          'src': x['sumber'], 'url': x['url_sumber'], 'q': x['soal'], 'o': o, 'k': k, 'e': x['pembahasan'], 'rel': x['catatan_relevansi']}
    if x['subkategori'] == 'TIU': it['cl'] = cluster(x['topik'])
    if x['subkategori'] == 'TKP':
        p = x['pembahasan']; d = {}
        for a, b in re.findall(r'\b([A-E])\s*=?\s*([1-5])\b', p):
            d.setdefault(a, int(b))
        if len(d) == 5 and d[x['kunci']] == 5:
            it['sc'] = [d[c] for c in 'ABCDE']
        else:
            e = dict((m[0], int(m[1])) for m in EST[x['id']].split())
            it['sc'] = [e[c] for c in 'ABCDE']; it['est'] = 1
            assert e[x['kunci']] == 5
    out_rows.append(it)
json.dump(out_rows, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out_rows))
