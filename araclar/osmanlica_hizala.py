# بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
# وَبِهِ نَسْتَعِينُ *
"""Paragraf eşli Latin–Osmanlıca metinden kelime çiftleri çıkarır.

Ünsüz iskeleti benzerliği ve sözlükteki çiftlerle tek yönlü (sıralı) hizalama yapar;
1:1, 1:2, 2:1, 1:3 eşleşmelerine ve atlamalara izin verir.
Kullanım: python osmanlica_hizala.py paralel.tsv sozluk.tsv  → yeni çiftleri ve şüphelileri yazar.
"""
import re
import sys
import unicodedata

ZWNJ = "\u200c"
LAT_NOKTA = re.compile(r"[.,;:!?()\[\]…—–]+|(?<!\w)-|-(?!\w)")   # tire kelime içinde kalır (izafet: Hâlık-ı Rahîm)
OSM_NOKTA = re.compile(r"[.,;:!?()\[\]…‥،؛؟—–\-]+")
TIRNAK = re.compile(r"[\"“”‘’«»]")
ARAP = re.compile(r"[\u0600-\u06FF]")


def anahtar(s: str) -> str:
    """Sözlük arama anahtarı: küçük harf; düzeltme işareti, kesme ve boşluk yok sayılır."""
    s = s.replace("İ", "i").replace("I", "ı").lower()
    s = unicodedata.normalize("NFD", s)
    s = re.sub("[\u0300\u0301\u0302\u0307]", "", s)   # yalnız düzeltme/vurgu işaretleri; ç ş ğ ö ü kalır
    s = unicodedata.normalize("NFC", s)
    s = re.sub(r"[’'`ʼ\s]", "", s)   # tire kalır: izafet (gaflet-i) ile belirtme eki (gafleti) ayrı
    return s


LAT_SINIF = {"b": "B", "p": "B", "c": "C", "ç": "C", "d": "T", "t": "T", "g": "K", "ğ": "K", "k": "K", "q": "K",
             "f": "F", "l": "L", "m": "M", "n": "N", "r": "R", "s": "S", "ş": "Ş", "z": "Z", "j": "Z"}
OSM_SINIF = {"ب": "B", "پ": "B", "ت": "T", "ط": "T", "د": "T", "ة": "T", "ث": "S", "س": "S", "ص": "S", "ش": "Ş",
             "ج": "C", "چ": "C", "ذ": "Z", "ز": "Z", "ض": "Z", "ظ": "Z", "ژ": "Z", "غ": "K", "ق": "K", "ك": "K",
             "گ": "K", "ڭ": "N", "ف": "F", "ل": "L", "م": "M", "ن": "N", "ر": "R"}


def lat_iskelet(w):
    return "".join(LAT_SINIF.get(c, "") for c in anahtar(w))


def osm_iskelet(w):
    w = unicodedata.normalize("NFKC", w)
    out = []
    for i, c in enumerate(w):
        k = OSM_SINIF.get(c, "")
        if c == "ّ" and out:   # şedde: önceki ünsüz iki kez
            k = out[-1]
        out.append(k)
    return "".join(out)


def lev(a, b):
    if not a: return len(b)
    if not b: return len(a)
    p = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        q = [i]
        for j, cb in enumerate(b, 1):
            q.append(min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (ca != cb)))
        p = q
    return p[-1]


def benzerlik(la, os_):
    a, b = lat_iskelet(la), osm_iskelet(os_)
    if not a and not b: return 0.7
    return 1 - lev(a, b) / max(len(a), len(b), 1)


def sozluk_oku(yol):
    d = {}
    for l in open(yol, encoding="utf-8"):
        if l.startswith("#") or not l.strip(): continue
        p = l.rstrip("\n").split("\t")
        if len(p) >= 2: d.setdefault(anahtar(re.sub(r"\s*\([^)]*\)", "", p[0])), set()).add(p[1])   # "(onun)" gibi notlar anahtara girmez
    return d


def belirt(s, desen):
    return [t.strip("'’") for t in desen.sub(" ", TIRNAK.sub("", s)).split() if t.strip("'’")]


def hizala(lat, osm, soz):
    L = [t for t in belirt(lat, LAT_NOKTA) if not ARAP.search(t)]
    O = belirt(osm, OSM_NOKTA)
    n, m = len(L), len(O)
    INF = 1e9
    dp = [[INF] * (m + 1) for _ in range(n + 1)]
    geri = [[None] * (m + 1) for _ in range(n + 1)]
    dp[0][0] = 0

    def maliyet(lt, ot):
        bil = soz.get(anahtar(lt))
        if bil and ot in bil: return 0.0
        return (1 - benzerlik(lt, ot)) * 1.2

    for i in range(n + 1):
        for j in range(m + 1):
            if dp[i][j] >= INF: continue
            adim = []
            if i < n and j < m: adim.append((1, 1, maliyet(L[i], O[j])))
            if i < n and j + 1 < m: adim.append((1, 2, maliyet(L[i], O[j] + " " + O[j + 1]) + 0.15))
            if i < n and j + 2 < m: adim.append((1, 3, maliyet(L[i], " ".join(O[j:j + 3])) + 0.3))
            if i + 1 < n and j < m: adim.append((2, 1, maliyet(L[i] + " " + L[i + 1], O[j]) + 0.15))
            if i < n: adim.append((1, 0, 1.0))
            if j < m: adim.append((0, 1, 1.0))
            for di, dj, c in adim:
                if dp[i][j] + c < dp[i + di][j + dj]:
                    dp[i + di][j + dj] = dp[i][j] + c
                    geri[i + di][j + dj] = (di, dj)
    i, j, ciftler = n, m, []
    while i or j:
        di, dj = geri[i][j]
        if di and dj:
            lt, ot = " ".join(L[i - di:i]), " ".join(O[j - dj:j])
            ciftler.append((lt, ot, benzerlik(lt, ot), ot in soz.get(anahtar(lt), ())))
        i, j = i - di, j - dj
    return ciftler[::-1]


if __name__ == "__main__":
    par, soz_yol = sys.argv[1], sys.argv[2]
    soz = sozluk_oku(soz_yol)
    for l in open(par, encoding="utf-8"):
        if l.startswith("#") or not l.strip(): continue
        p = l.rstrip("\n").split("\t")
        for lt, ot, b, bilinen in hizala(p[0], p[1], soz):
            print(f"{'=' if bilinen else ('+' if b >= 0.6 else '?')}\t{b:.2f}\t{lt}\t{ot}")
