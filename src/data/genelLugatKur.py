# بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
# وَبِهِ نَسْتَعِينُ *
# Kullanım: python3 genelLugatKur.py osmanlica-sozluk.jsonl  (pip: wordfreq) → genel-lugat.json, yaygin-kelimeler.json
# Osmanlıca→Türkçe sözlükten (TurkOpenDataOrg/Ottoman2Turkish_dictionary, Apache-2.0)
# Risale dışı eserlerin lügatini ve yaygın kelime listesini üretir.
import json, re, sys, unicodedata
from wordfreq import zipf_frequency as zf, top_n_list

def trlower(s): return s.replace('İ', 'i').replace('I', 'ı').lower()
def katla(s):
    s = trlower(s)
    s = re.sub(r"[’‘ʼ'`´\"]", "", s)
    s = s.replace('â', 'a').replace('î', 'i').replace('û', 'u')
    return s.strip(" .,;:!?()[]")

# "ı" ile başlayan gerçek kelimeler (ırmak, ışık, ısı…); geri kalan ı-parçaları önceki kelimenin ekidir
I_BAS = ('ışı', 'ışık', 'ırma', 'ısı', 'ısla', 'ılı', 'ıss', 'ızga', 'ıhla', 'ıspa', 'ısır', 'ırk', 'ıra', 'ıtır', 'ılga', 'ılım', 'ıska')
SESLI = set("aeıioöuüâîû")
def birlestir_ciftmi(l, r, sonraki):
    """l ile r (ı/ğ/ş/ç/ö/ü ile başlayan parça) tek kelimenin ayrılmış iki yarısı mı"""
    ll, rr = trlower(l), trlower(r)
    if not ll[-1:].isalpha() or not rr: return False
    if rr[0] == 'ğ': return True
    if len(ll) == 1 and ll not in SESLI: return True              # "ç ıkma", "k ısır"
    if len(rr) == 1: return True                                  # "incinmi ş", "abal ı"
    zl, zr, zlr = zf(ll, 'tr'), zf(rr, 'tr'), zf(ll + rr, 'tr')
    if zlr >= 3.0 and zlr >= min(zl, zr) - 0.5: return True       # "kar ışık" → karışık
    if rr[0] == 'ı' and (not rr.startswith(I_BAS) or zl == 0): return True    # ı-parçası önceki kelimenin eki
    if zr < 1.0: return True                                      # "yeti şmesine"
    return zlr > 0 and (len(rr) <= 3 or zr < 3.0)

def birlestir(t):
    # PDF'ten gelen "hat ırlama", "do ğruluğun", "ç ıkma" ayrılmaları (kelime kelime, art arda)
    parca = t.split(" ")
    # Önce tek ünsüz harfi ardındaki parçayla birleştir ("yola ç ıkma" → "yola çıkma")
    on = []
    i = 0
    while i < len(parca):
        p = parca[i]
        if len(p) == 1 and trlower(p) not in SESLI and p.isalpha() and i + 1 < len(parca) and parca[i + 1][:1] in "ığşçöü":
            on.append(p + parca[i + 1]); i += 2; continue
        on.append(p); i += 1
    parca = on
    out = []
    for p in parca:
        if out and p and p[0] in "ığşçöü" and re.match(r"^\w+$", re.sub(r"[^\w]+$", "", p) or "x") \
                and re.search(r"\w$", out[-1]) and birlestir_ciftmi(re.findall(r"\w+$", out[-1])[0], re.sub(r"[^\w]+$", "", p), None):
            out[-1] = out[-1] + p
        else:
            out.append(p)
    return " ".join(out)

# Kaynaktaki yazım hataları ve yanlış eklenmiş anlamlar (gözle bulundu)
DUZELT = {"klluk": "kulluk"}
AT_ANLAM = {"ilah": {"ve benzerleri, ve diğerleri"}}
def anlamlar(a):
    a = birlestir(a.strip())
    for y, d in DUZELT.items(): a = re.sub(r"\b%s\b" % y, d, a)
    parcalar = [p for p in re.split(r"(?:^|\s)\d+\s*[.)-]\s*", a) if p.strip()]
    out = []
    for p in parcalar:
        p = re.sub(r"\s+", " ", p).strip(" .;:")
        if p and p not in out: out.append(p)
    return out

rows = []
for l in open(sys.argv[1], encoding='utf-8'):
    m = json.loads(l)['messages']; u = m[1]['content']; a = m[2]['content']
    w = re.match(r"^'(.*)' kelimesinin anlamı nedir\?$", u); am = re.match(r"^'(.*)' kelimesinin anlamı: (.*)$", a, re.S)
    if w and am: rows.append((w.group(1), am.group(2)))

sozluk = {}
for w, a in rows:
    w = birlestir(w)
    w = re.sub(r"\s*-\s*", "-", w)          # "âb - ı adâlet" → "âb-ı adâlet"
    w = re.sub(r"\s+", " ", w).strip()
    k = katla(w)
    if not k or len(k) < 2: continue
    ss = [x for x in anlamlar(a) if x not in AT_ANLAM.get(k, ())]
    if not ss: continue
    if all(re.match(r"^(bk|bkz)\.", s) for s in ss): continue   # yalnız göndermeli kayıt
    hedef = sozluk.setdefault(k, [])
    for s in ss:
        if s not in hedef: hedef.append(s)

cikti = {k: "; ".join(v) for k, v in sorted(sozluk.items())}
json.dump(cikti, open('genel-lugat.json', 'w'), ensure_ascii=False, separators=(',', ':'))

# Yaygın (günlük) kelime biçimleri: Risale dışı eserlerde bunlar ve kökleri lügatte işaretlenmez
yaygin = sorted({katla(w) for w in top_n_list('tr', 60000) if zf(w, 'tr') >= 4.5 and re.match(r"^[a-zçğıöşüâîû]+$", w)})
json.dump(yaygin, open('yaygin-kelimeler.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(rows), len(cikti), len(yaygin))
