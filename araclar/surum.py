#!/usr/bin/env python3
# بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
# وَبِهِ نَسْتَعِينُ *
"""Vukuf — sürüm damgası ve sürüm notları (yayinla betiği çağırır).

Kullanım:  python3 araclar/surum.py "Birinci not; ikinci not"
  • public/sw.js'deki SURUM'u bugüne göre artırır (GG-AA-YYYY-N).
  • Notlar ";" ya da satır sonuyla ayrılır (en çok 6); imlâ ve noktalama düzeltilir:
    fazla boşluk, noktalama öncesi boşluk, cümle başı büyük harf (Türkçe i/İ), sonda nokta,
    sık yapılan yazım yanlışları (her şey, ya da, hâle…).
  • NOTLAR: bu sürümün notları. GECMIS: son 40 sürümün notları (yeniden eskiye) — birkaç sürüm
    atlayan kullanıcı, "Neler yeni?" altında aradaki bütün notları görür.
  • İlk çalıştırmada GECMIS satırını ve işçinin SURUM yanıtına "gecmis"i kendisi ekler.
Çıktının ilk satırı yeni sürüm damgasıdır (yayinla commit mesajında kullanır)."""
import json, re, sys
from datetime import date
from pathlib import Path

SW = Path(__file__).resolve().parent.parent / "public" / "sw.js"
AZAMI_NOT, AZAMI_GECMIS = 6, 40

# Sık yapılan yazım yanlışları (TDK) — kelime sınırında, küçük harfle aranır
SOZLUK = [
    (r"\bherşey", "her şey"), (r"\bbirşey", "bir şey"), (r"\bhiç bir\b", "hiçbir"),
    (r"\byada\b", "ya da"), (r"\bbir çok\b", "birçok"), (r"\bherhangibir\b", "herhangi bir"),
    (r"\bsözkonusu\b", "söz konusu"), (r"\bfarket", "fark et"), (r"\bhale (getir|gel)", r"hâle \1"),
    (r"\bbirkac\b", "birkaç"), (r"\bmenu\b", "menü"),
]

def tr_buyuk(h):
    return {"i": "İ", "ı": "I"}.get(h, h.upper())

def duzelt(t):
    t = re.sub(r"\s+", " ", t).strip().strip(" ;,")
    if not t:
        return ""
    t = re.sub(r"\s+([.,;:!?…)])", r"\1", t)          # noktalama öncesi boşluk olmaz
    t = re.sub(r"\(\s+", "(", t)
    t = re.sub(r"([,;:])(?=[^\s\d])", r"\1 ", t)       # sonrası bir boşluk (1,5 gibi sayılar hariç)
    t = re.sub(r"([.!?])(?=[A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû])", r"\1 ", t)
    t = re.sub(r"\.{4,}", "…", t).replace("...", "…")
    t = re.sub(r"(?<![.…])\.{2}(?!\.)", ".", t)
    for desen, yeni in SOZLUK:
        t = re.sub(desen, yeni, t, flags=re.IGNORECASE)
    # Cümle başları büyük harf
    t = tr_buyuk(t[0]) + t[1:]
    t = re.sub(r"([.!?…]\s+)(\w)", lambda m: m.group(1) + tr_buyuk(m.group(2)), t)
    if t[-1] not in ".!?…":
        t += "."
    return t

def notlari_ayir(metin):
    parcalar = re.split(r"[;\n]+", metin or "")
    l = [duzelt(p) for p in parcalar]
    return [p for p in l if p][:AZAMI_NOT]

def main():
    kaynak = SW.read_text(encoding="utf-8")
    m = re.search(r'const SURUM = "(\d{2})-(\d{2})-(\d{4})-(\d+)"', kaynak)
    if not m:
        sys.exit("sw.js içinde SURUM bulunamadı")
    eski = "-".join(m.groups())
    bugun = date.today().strftime("%d-%m-%Y")
    n = int(m.group(4)) + 1 if f"{m.group(1)}-{m.group(2)}-{m.group(3)}" == bugun else 1
    yeni = f"{bugun}-{n}"
    notlar = notlari_ayir(" ".join(sys.argv[1:]))

    # Geçmiş: varsa oku; yoksa eski sürümün notlarıyla başlat
    g = re.search(r"^const GECMIS = (\[.*\])$", kaynak, re.M)
    if g:
        gecmis = json.loads(g.group(1))
    else:
        gecmis = []
        mn = re.search(r"^const NOTLAR = (\[.*\])$", kaynak, re.M)
        if mn:
            try:
                eskiler = [duzelt(x) for x in json.loads(mn.group(1)) if str(x).strip()]
                if eskiler:
                    gecmis = [{"surum": eski, "notlar": eskiler}]
            except json.JSONDecodeError:
                pass
    gecmis = [k for k in gecmis if k.get("surum") != yeni]
    if notlar:
        gecmis.insert(0, {"surum": yeni, "notlar": notlar})
    gecmis = gecmis[:AZAMI_GECMIS]

    j = lambda v: json.dumps(v, ensure_ascii=False, separators=(", ", ": "))
    kaynak = kaynak.replace(m.group(0), f'const SURUM = "{yeni}"', 1)
    if re.search(r"^const NOTLAR = .*$", kaynak, re.M):
        kaynak = re.sub(r"^const NOTLAR = .*$", lambda _: f"const NOTLAR = {j(notlar)}", kaynak, count=1, flags=re.M)
    else:
        kaynak = kaynak.replace(f'const SURUM = "{yeni}"', f'const SURUM = "{yeni}"\nconst NOTLAR = {j(notlar)}', 1)
    gecmis_satiri = f"const GECMIS = {j(gecmis)}"
    if g:
        kaynak = re.sub(r"^const GECMIS = .*$", lambda _: gecmis_satiri, kaynak, count=1, flags=re.M)
    else:
        kaynak = re.sub(r"^(const NOTLAR = .*)$", lambda mm: mm.group(1) + "\n// Son sürümlerin notları (yeniden eskiye) — birkaç sürüm atlayan kullanıcı aradakilerin hepsini görür\n" + gecmis_satiri, kaynak, count=1, flags=re.M)
    # İşçinin SURUM yanıtı notları ve geçmişi de göndersin
    kaynak = re.sub(r"postMessage\(\{ surum: SURUM(?:, notlar: NOTLAR)?(?:, gecmis: GECMIS)? \}\)",
                    "postMessage({ surum: SURUM, notlar: NOTLAR, gecmis: GECMIS })", kaynak)
    SW.write_text(kaynak, encoding="utf-8")
    print(yeni)
    for x in notlar:
        print("  •", x)

if __name__ == "__main__":
    main()
