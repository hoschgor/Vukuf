# بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
# وَبِهِ نَسْتَعِينُ *
"""
VUKUF — ARAPÇA SES DENEMESİ (28 Aralık 2026)
araclar/arapca_ses_deneme.py

Bir eserin Arapça ibarelerinden örnek seçip aynı metni üç motorla seslendirir ve kulakla
karşılaştırmak için bir sayfa (index.html) yazar:
  • Kerîm  — şimdiki ses (Piper ar_JO-kareem-medium), sade Arapçaya çevrilmiş metinle
  • SILMA  — açık kaynak (Apache-2.0), F5-TTS, ekran kartıyla bilgisayarda
  • Azure  — Microsoft'un Arapça sinir ağı sesi (bulut, anahtar gerekir)
Hangi motor kuruluysa o kullanılır; kurulu olmayan atlanır.

Metin, uygulamadaki src/data/arapcaMetin.js ile birebir aynı biçimde sadeleştirilir; anahtar da
aynı (ileride hazır üretilmiş sesler bu anahtarla bulunacak).

Kullanım (proje kökünde):
  python araclar/arapca_ses_deneme.py --kitap sozler --adet 30
  python araclar/arapca_ses_deneme.py --kitap sozler --motor silma --ref-ses ses.wav --ref-metin "…"
Çıktı depo dışında: ~/Projeler/vukuf-ses-deneme/<kitap>/ (git'e girmez).

Azure anahtarı dosyaya yazılmaz; ortam değişkeninden okunur:
  set -x AZURE_TTS_KEY …   set -x AZURE_TTS_REGION westeurope     (fish)
"""
import argparse, html, json, os, random, re, sys, unicodedata, wave
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
CIKTI_KOK = Path.home() / "Projeler" / "vukuf-ses-deneme"

# ── src/data/arapcaMetin.js ile aynı sadeleştirme ─────────────────────────
FATHA = "\u064E"
ATILACAK = re.compile("[\u06D6-\u06E0\u06E2-\u06E4\u06E7-\u06ED\u0610-\u061A\u0640\uFEFF\u200C-\u200F\uFD3E\uFD3F]")
HARF = re.compile("[\u0621-\u064A]")


def seslendirme_metni(s: str) -> str:
    t = unicodedata.normalize("NFKC", s or "")
    t = t.replace("\u06E1", "\u0652")
    t = t.replace("\u06EA", "\u0650")
    t = t.replace("\u06E5", "\u0648").replace("\u06E6", "\u064A")
    t = ATILACAK.sub("", t)
    t = t.replace("\u0671", "\u0627")
    t = t.replace("\u0649\u0670", FATHA + "\u0649").replace("\u0670\u0649", FATHA + "\u0649")
    t = re.sub("\u064E?\u0670", FATHA + "\u0627", t)
    t = "".join(("\u064A" if HARF.match(t[i + 1] if i + 1 < len(t) else "") else "\u0649") if c == "\u06CC" else c for i, c in enumerate(t))
    t = re.sub("[\u06A9\u06AA]", "\u0643", t)
    return re.sub(r"\s+", " ", t).strip()


def anahtar(s: str) -> str:
    """FNV-1a benzeri iki 32 bitlik özet (arapcaMetin.js seslendirmeAnahtari ile aynı)"""
    t = seslendirme_metni(s)
    h1, h2 = 0x811C9DC5, 0x01000193
    # JS charCodeAt UTF-16 birimleriyle çalışır
    birimler = []
    for ch in t:
        cp = ord(ch)
        if cp > 0xFFFF:
            cp -= 0x10000
            birimler += [0xD800 + (cp >> 10), 0xDC00 + (cp & 0x3FF)]
        else:
            birimler.append(cp)
    for c in birimler:
        h1 = ((h1 ^ c) * 0x01000193) & 0xFFFFFFFF
        h2 = ((h2 ^ c) * 0x811C9DC5) & 0xFFFFFFFF
    return f"{h1:08x}{h2:08x}"


# ── İbare seçimi ──────────────────────────────────────────────────────────
ARAP = re.compile("[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]")
LATIN = re.compile("[A-Za-zÇĞİÖŞÜçğıöşüâîû]")
ARAP_OBEK = re.compile("[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF][\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF\u064B-\u065F\u0670\\s]*")
ISARET = re.compile(r"\[\s*\d+\s*\]|⟦H\d+⟧")


def ibareler(kitap: str):
    yol = KOK / "public" / "kitap-metin" / f"{kitap}-metin.json"
    if not yol.exists():
        sys.exit(f"Bulunamadı: {yol}")
    sayfalar = json.loads(yol.read_text(encoding="utf-8"))
    gorulen, liste = set(), []
    for sf in sayfalar:
        for satir in (sf.get("metin") or "").split("\n"):
            satir = ISARET.sub("", satir).strip()
            if not ARAP.search(satir):
                continue
            parcalar = [satir] if not LATIN.search(satir) else [m.group(0).strip() for m in ARAP_OBEK.finditer(satir)]
            for p in parcalar:
                if len(HARF.findall(p)) < 6:
                    continue
                k = anahtar(p)
                if k in gorulen:
                    continue
                gorulen.add(k)
                liste.append({"anahtar": k, "metin": p, "soyle": seslendirme_metni(p), "sayfa": sf.get("sayfa")})
    return liste


def ornek_sec(liste, adet, tohum=7):
    """Kısa, orta ve uzun ibarelerden dengeli örnek"""
    r = random.Random(tohum)
    kisa = [x for x in liste if len(x["soyle"]) < 60]
    orta = [x for x in liste if 60 <= len(x["soyle"]) < 160]
    uzun = [x for x in liste if len(x["soyle"]) >= 160]
    secim = []
    for grup, pay in ((kisa, 0.4), (orta, 0.4), (uzun, 0.2)):
        secim += r.sample(grup, min(len(grup), max(1, round(adet * pay))))
    return secim[:adet]


# ── Motorlar ──────────────────────────────────────────────────────────────
def kerim_hazirla(model_yolu):
    try:
        from piper_tts import PiperVoice
    except ImportError:
        try:
            from piper import PiperVoice
        except ImportError:
            print("· Kerîm atlandı (pip install piper-tts)")
            return None
    if not model_yolu:
        parca_dizin = KOK / "public" / "ses" / "kerim"
        # Yalnız sayı uzantılı parçalar (.0 .1 …), sayı sırasıyla; .onnx.json modele eklenmemeli
        # (ilk denemede eklenip "Protobuf parsing failed" verdi)
        parcalar = sorted((p for p in parca_dizin.glob("ar_JO-kareem-medium.onnx.*") if p.suffix[1:].isdigit()),
                          key=lambda p: int(p.suffix[1:]))
        if not parcalar:
            print("· Kerîm atlandı (public/ses/kerim parçaları yok; --kerim-model ile .onnx verilebilir)")
            return None
        model_yolu = CIKTI_KOK / "ar_JO-kareem-medium.onnx"
        beklenen = sum(p.stat().st_size for p in parcalar)
        if not model_yolu.exists() or model_yolu.stat().st_size != beklenen:   # bozuk/eksik birleşim yeniden yapılır
            CIKTI_KOK.mkdir(parents=True, exist_ok=True)
            with open(model_yolu, "wb") as f:
                for p in parcalar:
                    f.write(p.read_bytes())
            (CIKTI_KOK / "ar_JO-kareem-medium.onnx.json").write_bytes((parca_dizin / "ar_JO-kareem-medium.onnx.json").read_bytes())
    ses = PiperVoice.load(str(model_yolu))

    def uret(metin, dosya):
        with wave.open(str(dosya), "wb") as wf:
            if hasattr(ses, "synthesize_wav"):
                ses.synthesize_wav(metin, wf)
            else:
                ses.synthesize(metin, wf)
    return uret


def silma_hazirla(ref_ses, ref_metin):
    try:
        from silma_tts.api import SilmaTTS
    except ImportError:
        print("· SILMA atlandı (pip install silma-tts; ffmpeg gerekir)")
        return None
    # Sayı/kısaltma normalleştiricisi (NeMo) Arapça ibarelerde gereksiz; kapalıyken pynini'ye ihtiyaç kalmıyor
    tts = SilmaTTS(enable_normalizer=False)
    if not ref_ses:
        # Paketle gelen örnek ses yalnız deneme içindir (ticari kullanılmaz); gerçek üretimde izinli bir ses verilmeli
        import silma_tts
        ref_ses = str(Path(silma_tts.__file__).parent / "infer" / "ref_audio_samples" / "ar.ref.24k.wav")
        ref_metin = "ويدقق النظر في القرآن الكريم وسائر الكتب السماوية ويتبع مسالك الرسل العظام عليهم الصلاة والسلام."

    def uret(metin, dosya):
        harekeli = len(re.findall("[\u064B-\u0652]", metin)) >= len(HARF.findall(metin)) * 0.5
        # Harekeli metne otomatik harekeleme uygulanmaz (metindeki harekeler esas)
        tts.infer(ref_file=ref_ses, ref_text=ref_metin, gen_text=metin, file_wave=str(dosya), seed=1234, speed=0.95,
                  nfe_step=32, force_tashkeel=not harekeli, normalize_numbers=False)
    return uret


def azure_hazirla(ses_adi):
    anahtar_ = os.environ.get("AZURE_TTS_KEY"), os.environ.get("AZURE_TTS_REGION")
    if not all(anahtar_):
        print("· Azure atlandı (AZURE_TTS_KEY ve AZURE_TTS_REGION ortam değişkenleri yok)")
        return None
    import urllib.request
    key, bolge = anahtar_
    adres = f"https://{bolge}.tts.speech.microsoft.com/cognitiveservices/v1"

    def uret(metin, dosya):
        ssml = (f"<speak version='1.0' xml:lang='ar-SA'><voice name='{ses_adi}'><prosody rate='-8%'>"
                f"{html.escape(metin)}</prosody></voice></speak>")
        istek = urllib.request.Request(adres, data=ssml.encode("utf-8"), method="POST", headers={
            "Ocp-Apim-Subscription-Key": key, "Content-Type": "application/ssml+xml",
            "X-Microsoft-OutputFormat": "audio-24khz-96kbitrate-mono-mp3", "User-Agent": "vukuf-deneme"})
        with urllib.request.urlopen(istek, timeout=60) as y:
            Path(dosya).write_bytes(y.read())
    return uret


# ── Karşılaştırma sayfası ─────────────────────────────────────────────────
def sayfa_yaz(dizin: Path, secim, motorlar):
    satirlar = []
    for x in secim:
        hucreler = ""
        for m, u in motorlar:
            ad = f"{m}/{x['anahtar']}.{u}"
            hucreler += f"<td><audio controls preload=none src='{ad}'></audio></td>" if (dizin / ad).exists() else "<td>—</td>"
        satirlar.append(f"<tr><td class=ar>{html.escape(x['metin'])}<small>s. {x['sayfa']} · {x['anahtar']}</small></td>{hucreler}</tr>")
    bas = "".join(f"<th>{m.capitalize()}</th>" for m, _ in motorlar)
    (dizin / "index.html").write_text(f"""<!doctype html><meta charset=utf-8><title>Arapça ses denemesi</title>
<style>body{{font-family:sans-serif;background:#f4ecd8;color:#3b2f2f;margin:20px}}table{{border-collapse:collapse;width:100%}}
td,th{{border-bottom:1px solid #d4b896;padding:10px;vertical-align:middle}}td.ar{{direction:rtl;font-size:22px;font-family:'Amiri','Scheherazade New',serif;width:45%}}
small{{display:block;direction:ltr;font-size:11px;color:#6b4c3b;font-family:sans-serif}}audio{{width:230px}}</style>
<h2>Arapça ses denemesi</h2><table><tr><th>İbare</th>{bas}</tr>{''.join(satirlar)}</table>""", encoding="utf-8")


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--kitap", default="sozler")
    a.add_argument("--adet", type=int, default=30)
    a.add_argument("--motor", default="kerim,silma,azure")
    a.add_argument("--ref-ses"); a.add_argument("--ref-metin")
    a.add_argument("--kerim-model")
    a.add_argument("--azure-ses", default="ar-SA-HamedNeural")
    g = a.parse_args()
    liste = ibareler(g.kitap)
    secim = ornek_sec(liste, g.adet)
    toplam = sum(len(x["soyle"]) for x in liste)
    print(f"{g.kitap}: {len(liste)} farklı Arapça ibare, {toplam:,} karakter (sade metin). Örnek: {len(secim)}")
    dizin = CIKTI_KOK / g.kitap
    dizin.mkdir(parents=True, exist_ok=True)
    (dizin / "ornekler.json").write_text(json.dumps(secim, ensure_ascii=False, indent=1), encoding="utf-8")
    istenen = g.motor.split(",")
    motorlar = []
    for ad, uzanti, kur in (("kerim", "wav", lambda: kerim_hazirla(g.kerim_model)),
                             ("silma", "wav", lambda: silma_hazirla(g.ref_ses, g.ref_metin)),
                             ("azure", "mp3", lambda: azure_hazirla(g.azure_ses))):
        if ad not in istenen:
            continue
        try:
            uret = kur()
        except Exception as e:   # bir motor kurulamazsa ötekiler sürsün
            print(f"· {ad} kurulamadı: {e}")
            uret = None
        if not uret:
            continue
        (dizin / ad).mkdir(exist_ok=True)
        motorlar.append((ad, uzanti))
        for i, x in enumerate(secim, 1):
            dosya = dizin / ad / f"{x['anahtar']}.{uzanti}"
            if dosya.exists():
                continue
            try:
                uret(x["soyle"], dosya)
                print(f"  {ad} {i}/{len(secim)}")
            except Exception as e:   # tek ibare bozulursa deneme sürsün
                print(f"  {ad} {i}: HATA {e}")
    sayfa_yaz(dizin, secim, motorlar)
    print(f"Karşılaştırma: {dizin / 'index.html'}")


if __name__ == "__main__":
    main()
