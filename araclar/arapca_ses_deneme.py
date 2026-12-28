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


MUKATTAA = {
    "\u0627\u0644\u0645": "أَلِفْ لَامْ مِيمْ", "\u0627\u0644\u0645\u0635": "أَلِفْ لَامْ مِيمْ صَادْ", "\u0627\u0644\u0631": "أَلِفْ لَامْ رَا",
    "\u0627\u0644\u0645\u0631": "أَلِفْ لَامْ مِيمْ رَا", "\u0643\u0647\u064A\u0639\u0635": "كَافْ هَا يَا عَيْنْ صَادْ", "\u0637\u0647": "طَاهَا",
    "\u0637\u0633\u0645": "طَا سِينْ مِيمْ", "\u0637\u0633": "طَا سِينْ", "\u064A\u0633": "يَاسِينْ", "\u0635": "صَادْ", "\u062D\u0645": "حَامِيمْ",
    "\u0639\u0633\u0642": "عَيْنْ سِينْ قَافْ", "\u0642": "قَافْ", "\u0646": "نُونْ",
}


def mukattaa(t):
    """arapcaMetin.js mukattaa ile aynı"""
    def f(m):
        b, w = m.group(1), m.group(2)
        if not re.search("[\u0670\u06E4\u0653]", w):
            return m.group(0)
        k = MUKATTAA.get(re.sub("[\u0670\u06E4\u0653]", "", w))
        return b + k if k else m.group(0)
    return re.sub("(^|[\\s\uFD3E\uFD3F(])([\u0621-\u064A\u0670\u06E4\u0653]+)(?=$|[\\s\uFD3E\uFD3F).,\u060C*])", f, t)


def _hemze(h):
    return "\u0625" if h == "\u0650" else "\u0623"


def seslendirme_metni(s: str) -> str:
    t = unicodedata.normalize("NFKC", s or "")
    t = mukattaa(t)
    t = t.replace("\u06E1", "\u0652")
    t = t.replace("\u06EA", "\u0650")
    t = t.replace("\u06E5", "\u0648").replace("\u06E6", "\u064A")
    t = ATILACAK.sub("", t)
    t = t.replace("\u0671", "\u0627")
    t = re.sub("(^|[\\s\u064B-\u0650\u0652])([\u064E-\u0650])\u0644\u0627", "\\1\u0644\\2\u0627", t)
    t = re.sub("(^|\\s)[\u064B-\u0652\u0670]+", "\\1", t)
    t = re.sub("([\u0628-\u064A])\u064E?([\u0628-\u064A][\u064F\u0650])\u0670", "\\1\u064E\u0627\\2", t)
    t = re.sub("\u0627\u0652\u0644\u0627([\u064E\u064F\u0650])", lambda m: "\u0627\u0644\u0652" + _hemze(m.group(1)) + m.group(1), t)
    t = t.replace("\u0627\u0652", "\u0627")
    t = re.sub("([\u0628-\u064A])\u0627\u0670", "\\1\u064E\u0622", t)
    t = t.replace("\u0627\u0670", "\u0622")
    t = re.sub("(^|[\\s*\u060C])((?:[\u0648\u0641\u0628\u0643\u0644][\u064E\u0650])?)\u0627([\u064E\u064F\u0650])",
               lambda m: m.group(1) + m.group(2) + _hemze(m.group(3)) + m.group(3), t)
    t = re.sub("([\u0628-\u064A])\u0627(\u064E\u0651?|\u0651)", "\\1\\2\u0627", t)
    t = re.sub("([\u064E-\u0650\u0652]\u0651?)\u0627([\u064E-\u0650])", lambda m: m.group(1) + _hemze(m.group(2)) + m.group(2), t)
    t = re.sub("([\u064B-\u0652])\\1+", "\\1", t)
    t = t.replace("\u0649\u0670", FATHA + "\u0649").replace("\u0670\u0649", FATHA + "\u0649")
    t = re.sub("(^|\\s|[\u064B-\u0652])\u064A\u0670", "\\1\u064A\u064E\u0627", t)
    t = re.sub("\u0670\u064A(?![\u064B-\u0652])", FATHA + "\u0627", t).replace("\u064A\u0670", FATHA + "\u0627")
    t = re.sub("\u064E?\u0670", FATHA + "\u0627", t)
    t = "".join(("\u064A" if HARF.match(t[i + 1] if i + 1 < len(t) else "") else "\u0649") if c == "\u06CC" else c for i, c in enumerate(t))
    t = re.sub("[\u06A9\u06AA]", "\u0643", t)
    t = re.sub(r"\s+", " ", t).strip()
    t = re.sub("(\u064F\u0648|\u064E\u0648\u0652)\u0627(?![\u0621-\u0652])", "\\1", t)
    t = t.replace("\u0650\u0649", "\u0650\u064A")
    t = re.sub("\u0649(?=[\u064B-\u0652\u0621-\u064A])", "\u064A", t)
    t = re.sub("\u0644(\u0650?)\u0644\u0651?\u064E?\u0627?\u0647(?=[\u064B-\u0650]?(?:$|[\\s\u060C.*:!\u061F\u061B]|\u0645))",
               "\u0644\\1\u0644\u0651\u064E\u0627\u0647", t)
    t = " ".join(vasl([sukun_ekle(w) for w in t.split(" ")]))
    t = re.sub("([\u0628-\u064A])([\u064B-\u0650]?)\u0651([\u064B-\u0650]?)", "\\1\u0652\\1\\2\\3", t)
    t = re.sub("([\u0621-\u064A][\u0621-\u0652]*)(?=\\s*(?:[*\u060C\u061B.\u061F!:]|$))", lambda m: vakif(m.group(1)), t)
    t = re.sub(r"\s*\*+\s*", "\u060C ", t)
    t = re.sub("^\u060C\\s*", "", t)
    t = re.sub("(\u060C\\s*)+$", "", t).strip()
    return t


HAREKE = re.compile("[\u064B-\u0652]")


def sukun_ekle(w: str) -> str:
    """arapcaMetin.js sukunEkle ile aynı"""
    harf = len(HARF.findall(w)); hareke = len(HAREKE.findall(w))
    if harf < 2 or hareke < harf * 0.5:
        return w
    m = re.match("^(?:[\u0648\u0641\u0628\u0643\u0644][\u064E\u0650]?)?\u0627\u0644", w)
    lam = (len(m.group(0)) if m else 0) - 1
    c, onceki = "", ""
    for i, h in enumerate(w):
        c += h
        if not HARF.match(h):
            if HAREKE.match(h) and h != "\u0651":
                onceki = h
            continue
        sonraki = w[i + 1] if i + 1 < len(w) else ""
        harekesiz = not HAREKE.match(sonraki)
        atla = h in "\u0627\u0622\u0623\u0625\u0649\u0621\u0629" or i == lam or (h == "\u0648" and onceki == "\u064F") or (h == "\u064A" and onceki == "\u0650")
        if harekesiz and not atla:
            c += "\u0652"
        onceki = "" if harekesiz else onceki
    return c


SEMSI = "\u062A\u062B\u062F\u0630\u0631\u0632\u0633\u0634\u0635\u0636\u0637\u0638\u0644\u0646"
TARIF = re.compile("^\u0627\u0644(?:\u0652|\u064E?\u0651|\u0651\u064E?|(?=[\u0621-\u064A]))")
DURAK = re.compile("^[*\u060C\u061B.\u061F!:]+$|[*\u060C\u061B.\u061F!:]$")


def tarif_ekle(p, w):
    """arapcaMetin.js tarifEkle ile aynı"""
    r = w[1:]
    kalan = re.sub("^\u0644\u0652?", "", r, count=1)
    harf = kalan[0] if kalan else ""
    if re.match("^\u0644\u064E?\u0651", r):
        pass
    elif harf and harf in SEMSI:
        r = kalan if "\u0651" in kalan[1:3] else harf + "\u0651" + kalan[1:]
    elif not re.match("^\u0644\u0652", r):
        r = "\u0644\u0652" + r[1:]
    return p + r


def vasl(kelimeler):
    """arapcaMetin.js vasl ile aynı"""
    cikti = []
    for w in kelimeler:
        if HAREKE.search(w):
            on = re.match("^(?:[\u0648\u0641]\u064E)?[\u0628\u0643\u0648\u0641][\u064E\u0650](?=\u0627\u0644)", w)
            if on and TARIF.match(w[len(on.group(0)):]):
                w = tarif_ekle(on.group(0), w[len(on.group(0)):])
        onceki = cikti[-1] if cikti else None
        if HAREKE.search(w):
            b = re.sub("^\u0623\u064E(?=\u0644)", "\u0627", w, count=1)
            if TARIF.match(b):
                w = b
        if onceki and TARIF.match(w) and re.search("[\u064E-\u0650]\u0651?$|(?:\u064E\u0627|\u064E\u0649|\u0650\u064A|\u064F\u0648)$", onceki):
            p = onceki
            if re.search("[\u0627\u0649\u064A\u0648]$", p):
                p = p[:-1]
            cikti[-1] = tarif_ekle(p, w)
            continue
        if (not onceki or DURAK.search(onceki)) and HAREKE.search(w) and TARIF.match(w):
            w = tarif_ekle("\u0623\u064E", w)
        cikti.append(w)
    return cikti


def vakif(w: str) -> str:
    """arapcaMetin.js vakif ile aynı"""
    if not HAREKE.search(w):
        return w
    t = re.sub("\u0629\u064B$", "\u0629", w)
    t = re.sub("\u064B[\u0627\u0649]?$", "\u064E\u0627", t)
    t = re.sub("[\u064B-\u0650\u0652]*(\u0651?)[\u064B-\u0650\u0652]*$", "\\1", t, count=1)
    t = re.sub("\u0629(\u0651?)$", "\u0647", t)
    if re.search("[\u0628-\u064A]$", t) and not re.search("[\u0627\u0648\u0649\u064A]$", t):
        t += "\u0652"
    return t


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


def silma_ornek_ses() -> Path:
    """Paketle gelen örnek ses; pakette yoksa (pip paketi taşımıyor olabilir) depodan bir kez indirilir"""
    import importlib.util
    for kok in (importlib.util.find_spec("silma_tts").submodule_search_locations or []):
        bulunan = list(Path(kok).rglob("ar.ref.24k.wav"))
        if bulunan:
            return bulunan[0]
    hedef = CIKTI_KOK / "silma-ornek-ses.wav"
    if not hedef.exists():
        import urllib.request
        CIKTI_KOK.mkdir(parents=True, exist_ok=True)
        adres = "https://raw.githubusercontent.com/SILMA-AI/silma-tts/main/src/silma_tts/infer/ref_audio_samples/ar.ref.24k.wav"
        print(f"· SILMA örnek sesi indiriliyor: {adres}")
        urllib.request.urlretrieve(adres, hedef)
    return hedef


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
        ref_ses = str(silma_ornek_ses())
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
    a.add_argument("--motor", default="kerim")   # SILMA ve Azure denendi, seçilmedi; istenirse --motor kerim,silma
    a.add_argument("--ref-ses"); a.add_argument("--ref-metin")
    a.add_argument("--kerim-model")
    a.add_argument("--azure-ses", default="ar-SA-HamedNeural")
    a.add_argument("--metin", help="tek bir ibareyi Kerîm'le seslendirip çalar (düzeltmeleri hızlı denemek için)")
    g = a.parse_args()
    if g.metin:
        uret = kerim_hazirla(g.kerim_model)
        if not uret:
            return
        sade = seslendirme_metni(g.metin)
        dosya = CIKTI_KOK / "tek-deneme.wav"
        CIKTI_KOK.mkdir(parents=True, exist_ok=True)
        uret(sade, dosya)
        print(f"Okunan: {sade}\nSes: {dosya}")
        os.system(f"pw-play '{dosya}' 2>/dev/null || paplay '{dosya}' 2>/dev/null || aplay -q '{dosya}'")
        return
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
                if "401" in str(e) or "403" in str(e):   # anahtar/bölge yanlış: ötekiler de olmaz
                    print(f"· {ad}: anahtar ya da bölge geçersiz, bu motor bırakıldı")
                    break
    sayfa_yaz(dizin, secim, motorlar)
    print(f"Karşılaştırma: {dizin / 'index.html'}")


if __name__ == "__main__":
    main()
