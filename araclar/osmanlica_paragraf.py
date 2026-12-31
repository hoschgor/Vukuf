# بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
# وَبِهِ نَسْتَعِينُ *
"""Kaynak Osmanlıca satırları projedeki Latin satırlarla eşler (sözlük isabeti + uzunluk, sıralı DP).

1:1, 1:2, 2:1, 1:3, 3:1, 2:2 eşleşmelerine ve atlamalara izin verir. Haşiyeler (⟦Hn⟧) Latin satırın ardına eklenir,
dipnot satırları (§) atılır. Atlanan satırlar ve zayıf eşler ekrana yazılır; isabet oranı 0,15 altı eşler yazılmaz.
Kullanım: python osmanlica_paragraf.py osm.txt eser-metin.json "başlangıç" "bitiş|-" sozluk.tsv cikti.tsv
"""
import json, re, sys, unicodedata
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from osmanlica_hizala import anahtar, sozluk_oku, belirt, LAT_NOKTA, OSM_NOKTA, ARAP

osm_yol, json_yol, bas, son, soz_yol, cik = sys.argv[1:7]
d = json.load(open(json_yol))
satirlar = []
for sf in d:
    has = sf.get('hasiyeler') or {}
    ss = [s for s in sf['metin'].split('\n') if s.strip() and not s.startswith('§')]
    for k, s in enumerate(ss):
        ekler = [has[n] for n in re.findall(r'⟦H(\d+)⟧', s) if n in has]
        s = re.sub(r'⟦H\d+⟧', '', s)
        s = re.sub(r'\s*\[ ?\d+ ?\]', '', s).strip()
        if k == 0 and satirlar and (not re.search(r'[.!?:"”»)…]$', satirlar[-1]) or s[:1].islower()):
            satirlar[-1] += ' ' + s
        else:
            satirlar.append(s)
        satirlar += ekler
satirlar = [unicodedata.normalize('NFC', s) for s in satirlar]
i0 = next(i for i, s in enumerate(satirlar) if s.startswith(bas))
i1 = next(i for i in range(i0 + 1, len(satirlar)) if satirlar[i].startswith(son)) if son != '-' else len(satirlar)
L = [re.sub(r'\s+', ' ', re.sub(r'[\u0600-\u06FF][\u0600-\u06FF\u064B-\u0670\s،*ۤ]*', ' ', s)).strip() for s in satirlar[i0:i1]]
L = [s for s in L if s]

O = [unicodedata.normalize('NFC', l.strip().replace('(حاشيه)', '').strip()) for l in open(osm_yol, encoding='utf-8')]
O = [o for o in O if o]

soz = sozluk_oku(soz_yol)
HAREKE = re.compile('[\u064B-\u065F\u0670\u200c\u0654]')
def yal(w): return HAREKE.sub('', w)
soz_y = {k: {yal(x) for x in v} for k, v in soz.items()}
Lw = [[w for w in belirt(s, LAT_NOKTA) if not ARAP.search(w)] for s in L]
Ow = [{yal(w) for w in belirt(o, OSM_NOKTA)} for o in O]
On = [len(belirt(o, OSM_NOKTA)) for o in O]

def deger(li, lj, oi, oj):
    ws = [w for x in range(li, lj) for w in Lw[x]]
    oset = set().union(*Ow[oi:oj])
    h = sum(1 for w in ws if soz_y.get(anahtar(w), set()) & oset)
    on = sum(On[oi:oj])
    return h - 0.15 * abs(len(ws) - on) - 1.0

n, m = len(L), len(O)
NEG = -1e9
dp = [[NEG] * (m + 1) for _ in range(n + 1)]
geri = [[None] * (m + 1) for _ in range(n + 1)]
dp[0][0] = 0
ADIM = [(1, 1), (1, 2), (2, 1), (1, 3), (3, 1), (2, 2)]
for i in range(n + 1):
    for j in range(m + 1):
        if dp[i][j] <= NEG: continue
        for di, dj in ADIM:
            if i + di <= n and j + dj <= m:
                v = dp[i][j] + deger(i, i + di, j, j + dj)
                if v > dp[i + di][j + dj]: dp[i + di][j + dj] = v; geri[i + di][j + dj] = (di, dj)
        if i < n and dp[i][j] - 0.5 > dp[i + 1][j]: dp[i + 1][j] = dp[i][j] - 0.5; geri[i + 1][j] = (1, 0)
        if j < m and dp[i][j] - 0.5 > dp[i][j + 1]: dp[i][j + 1] = dp[i][j] - 0.5; geri[i][j + 1] = (0, 1)
i, j, out = n, m, []
while i or j:
    di, dj = geri[i][j]
    out.append((i - di, i, j - dj, j))
    i, j = i - di, j - dj
out.reverse()
cikti, atla = [], []
for a, b, c, e in out:
    if a < b and c < e:
        ws = sum(len(Lw[x]) for x in range(a, b))
        h = deger(a, b, c, e) + 1.0 + 0.15 * abs(ws - sum(On[c:e]))
        oran = h / max(ws, 1)
        cikti.append((oran, ' '.join(L[a:b]), ' '.join(O[c:e])))
    elif a < b: atla.append('LAT  ' + ' / '.join(L[a:b])[:120])
    else: atla.append('OSM  ' + ' / '.join(O[c:e])[:120])
print(len(L), 'latin satır,', len(O), 'osmanlıca satır →', len(cikti), 'eş')
cikti = [c for c in cikti if c[0] >= 0.15]
open(cik, "w", encoding="utf-8").write("".join(f"{lt}\t{ot}\n" for _, lt, ot in cikti))
for x in atla: print('ATLANDI', x)
for o, lt, ot in cikti:
    if o < 0.35: print(f'ZAYIF {o:.2f}', lt[:70], '|', ot[:60])
