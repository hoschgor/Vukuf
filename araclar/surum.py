# بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
# وَبِهِ نَسْتَعِينُ *
# Yayın öncesi sürüm damgası ve sürüm notları — public/sw.js'ye yazar.
#   python3 araclar/surum.py "Güncelle düğmesine efekt; sürüm notları eklendi"
# • SURUM GG-AA-YYYY-N biçiminde: bugünün tarihiyse N bir artar, değilse bugün-1 olur.
# • Notlar ";" ya da satır sonuyla maddelere ayrılır (en çok 6); sw.js'deki NOTLAR dizisine
#   yazılır, uygulamadaki "Yeni sürüm hazır" çubuğunda "Neler yeni?" altında görünür.
# • Not verilmezse NOTLAR boşaltılır (eski sürümün notları yeni sürüme taşınmasın).
# • İlk çalıştırmada sw.js'ye NOTLAR satırını ve sayfaya notları ileten cevabı ekler.
import datetime, json, os, re, sys

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SW = os.path.join(KOK, "public", "sw.js")


def main():
    metin = open(SW, encoding="utf-8").read()

    m = re.search(r'const SURUM = "(\d{2})-(\d{2})-(\d{4})-(\d+)"', metin)
    if not m:
        sys.exit("sw.js içinde SURUM satırı bulunamadı")
    bugun = datetime.date.today()
    eski = datetime.date(int(m.group(3)), int(m.group(2)), int(m.group(1)))
    sira = int(m.group(4)) + 1 if eski == bugun else 1
    yeni_surum = f"{bugun:%d-%m-%Y}-{sira}"
    metin = metin[:m.start()] + f'const SURUM = "{yeni_surum}"' + metin[m.end():]

    ham = "\n".join(sys.argv[1:])
    notlar = [n.strip(" -•\t") for n in re.split(r"[;\n]", ham)]
    notlar = [n for n in notlar if n][:6]
    satir = "const NOTLAR = " + json.dumps(notlar, ensure_ascii=False)

    if re.search(r"^const NOTLAR = .*$", metin, flags=re.M):
        metin = re.sub(r"^const NOTLAR = .*$", lambda _: satir, metin, count=1, flags=re.M)
    else:
        # İlk kurulum: SURUM satırının hemen altına
        yer = metin.index(f'const SURUM = "{yeni_surum}"') + len(f'const SURUM = "{yeni_surum}"')
        aciklama = ("\n// Sürüm notları: araclar/surum.py yazar; sayfadaki \"Yeni sürüm hazır\" çubuğu "
                    "bekleyen işçiden SURUM mesajıyla alır\n")
        metin = metin[:yer] + aciklama + satir + metin[yer:]

    eski_cevap = "olay.ports[0].postMessage({ surum: SURUM })"
    if eski_cevap in metin:
        metin = metin.replace(eski_cevap, "olay.ports[0].postMessage({ surum: SURUM, notlar: NOTLAR })", 1)
    elif "notlar: NOTLAR" not in metin:
        sys.exit("sw.js'de SURUM cevabı bulunamadı; elle bakmak gerekiyor")

    open(SW, "w", encoding="utf-8").write(metin)
    print(yeni_surum)
    for n in notlar:
        print("  •", n)


main()
