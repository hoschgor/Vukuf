/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
import DalliCizgi from "./DalliCizgi"
import { useSayfaNoOlcegi } from "../data/arayuzOlcegi"
import MushafKelime from "./MushafKelime"
import AyetRozeti from "./AyetRozeti"
import KitapAyraci from "./KitapAyraci"
import SecdeKenar from "./SecdeKenar"
import SureBasligi from "./SureBasligi"
import Besmele from "./Besmele"
import SureSonu from "./SureSonu"
import { useRef, useEffect, useState, useMemo, memo } from "react"
import kelimeGrup from "../data/kelime-grup.json"
import kelimeObek from "../data/kelime-obek.json"
import { ayetTecvidOnbellek, TECVID_KURAL } from "../data/tecvid"
import { useTecvidAyar, tecvidImza } from "../data/tecvidAyar"
import { useOkunanGorunum, okunanHarfRengi } from "../data/okunanGorunum"
import { useHarekePayi, dalYuksekligi } from "../data/harekePayi"
import { useRenkliHareke, harekeRenkleri, useKelimeRenkleri, kelimeRenkHaritasi } from "../data/harekeRenk"
import { useHarekeFont, harekeFontKimligi } from "../data/harekeFont"
import OkunanDalSusu from "./OkunanDalSusu"
import { kelimeAnlamAl } from "../data/kuranKelimeVeri"
import ayetMeal from "../data/ayet-meal.json"
import { okumaRenkleri, ayetRengi, MEAL_FONT } from "../data/mealGorunum"
import DalCentik from "./DalCentik"
// GEÇİCİ — dönme teşhisi sayacı (ölçüm bitince silinecek)
// import { SAYAC as DONME_SAYAC } from "../data/donmeTeshis"   // ⏸ dönme teşhisi (yorumda)

// ── BİRLEŞİK KELİME GRUPLARI ───────────────────────────────────────────────
// quran.com'un TEK kelime saydığı yeri biz İKİ kelimeye bölmüşüz (176 grup,
// ör. Bakara 40'ta "يَا" + "بَنٖي"). İkisi de aynı anlamı taşır ve kelime kelime
// okuyucu onları tek birim sayar. Sayfada ayrı durdukları için "aynı anlam iki kez çıktı" gibi görünüyordu. Çözüm: grubu GÖRSEL OLARAK tek birim
// göstermek — aralarındaki boşluk kapanır, altlarına ortak ince bir bağ çizilir,
// birine dokununca ikisi birden vurgulanır.
// kelime-grup.json her ÜYE id'si için aynı `uyeler` listesini tutar.
function grupBilgisi(kelimeId) {
  const g = kelimeId ? kelimeGrup[kelimeId] : null
  const uyeler = g?.uyeler
  if (!uyeler || uyeler.length < 2) return null
  const i = uyeler.indexOf(kelimeId)
  if (i < 0) return null
  return {
    anahtar: uyeler.join("|"),
    konum: i === 0 ? "bas" : i === uyeler.length - 1 ? "son" : "orta",
  }
}

// ── ÖBEK (aynı anlamı paylaşan KOMŞU kelimeler) ────────────────────────────
// GRUPTAN FARKI: grup, quran.com'un tek kelimesini bizim ikiye böldüğümüz yer —
// orada boşluk kapanır, çünkü aslında tek kelime. ÖBEK ise gerçekten AYRI iki
// kelime; quran.com öbeğin anlamını ilk kelimeye yazdığı için (`فِي` →
// «yeryüzünde») ikisinde aynı anlam görünüyor. Anlamı değiştirmek denendi ve
// ölçümde çöktü (aynı edat başka yerde bambaşka işlevde), o yüzden ANLAMA
// DOKUNULMUYOR; yalnız ikisinin BİR ANLAMI PAYLAŞTIĞI belli ediliyor.
//
// BU YÜZDEN BOŞLUK KAPANMAZ, köşe yuvarlaması değişmez: kelimeler mushafta
// ayrı yazılıdır, bitiştirmek metni yanlış gösterir. Yalnız altlarına ortak
// ince bir bağ çizilir ve birine dokununca ikisi birden vurgulanır.
function obekBilgisi(kelimeId) {
  const o = kelimeId ? kelimeObek[kelimeId] : null
  const uyeler = o?.uyeler
  if (!uyeler || uyeler.length < 2) return null
  const i = uyeler.indexOf(kelimeId)
  if (i < 0) return null
  return {
    anahtar: uyeler.join("|"),
    konum: i === 0 ? "bas" : i === uyeler.length - 1 ? "son" : "orta",
  }
}

function arapcaRakamla(sayi) {
  const rakamlar = '٠١٢٣٤٥٦٧٨٩'
  return String(sayi).split('').map(d => rakamlar[parseInt(d)] || d).join('')
}

function MushafSayfa({
  sayfaNo,
  elemanlar = [],
  secimRengi = null,          // kelime/kalıp renklendirmede seçilenler: { renk, ids: "s:a:k,…" } → önizleme rengi
  // MEAL ALTINDA (15 Kasım 2026, data/mealGorunum.js): "k" kelime anlamı kelimenin altında,
  // "a" âyet meali âyetin altında, "r<tohum>" kelimeler rastgele renkli. KuranOkuma kurar
  // (ilgili meal kapalıysa ya da hıfz açıksa harfi koymaz). Boş = eskisi gibi.
  mealAltinda = "",
  sureler = [],
  theme,
  arapcaFont,
  yaziBoyutu = 20,
  satirAraligi,
  harfAraligi,
  player,
  aktifAyet,
  onKelimeTikla,
  onKelimeFare,   // (icinde, kelime, sure, ayet, el) — fareyle üzerine gelince anlam (KuranOkuma)
  onAyetTikla,
  onSureTikla,
  onKayitTikla,
  sayfaKayitlari = [],
  onYukseklikOlcum,
  kayitKonumModu = false,
  odakAyet = null,
  odakSure = null,
  odakAyrac = null,
  // isMobile ARTIK PROP. Eskiden burada da `useMediaQuery` çağrılıyordu; telefon
  // yan çevrilince 768 eşiği geçildiği için bayrak değişiyor ve bütün sayfalar +
  // bütün kelimeler yeniden çiziliyordu. Tek kaynak KuranOkuma'da, cihazın kısa
  // kenarına bakıyor ve dönmeyle DEĞİŞMİYOR.
  isMobile = false,
  cuzBaslangic = null,   // bu sayfa yeni bir CÜZ başlatıyorsa cüz no
  hizbBaslangic = null,  // bu sayfa yeni bir HİZB başlatıyorsa hizb no (cüz başı değilse)
  // KİTAP MODU (5 Kasım 2026): sayfa numarasını çerçeve (SayfaSusleri) gösteriyor → üstteki
  // küçük numara çizilmez. Kaydırmalı düzende hep false; orada hiçbir şey değişmedi.
  kitapModu = false,
  // Kitap modunda SOL sayfanın ayraçları solda ve aynalı (5 Kasım 2026 — sol sayfada ayraç yansıma gibi solda)
  ayracSol = false,
  // KELİME ETKİLEŞİMİ (10 Kasım 2026): kelime meali kapalıysa (hıfz da kapalıysa) kelime düz
  // metin gibi davranır — sarmalayıcı data-kelime="0" olur (OrtaMenu / SayfaKitabi / bar
  // dokunuşu yalnız "1"i etkileşimli sayar), imleç ve üzerine gelme vurgusu çıkar.
  // Sarmalayıcı ve özniteliğin KENDİSİ kalıyor: sureGit hizalaması onu arıyor.
  kelimeEtkilesimli = true,
  // Balonu açık kelime(ler)in kimlikleri, virgülle ("2:40:1,2:40:2") — yazı rengi değişir
  seciliKelime = "",
}) {
  // DONME_SAYAC.sayfa++   // ⏸ dönme teşhisi (yorumda)

  const fontSize = isMobile ? yaziBoyutu : yaziBoyutu + 2
  const sayfaNoOlcegi = useSayfaNoOlcegi()
  const lineHeight = satirAraligi || (isMobile ? 2.2 : 2.0) // Azaltıldı
  const kelimeAlt = mealAltinda.includes("k")
  const ayetAlt = mealAltinda.includes("a")
  const renkTohum = (/r(\d+)/.exec(mealAltinda) || [])[1]
  // "R<tohum>": âyet meali altında + âyetler rastgele renkli (Arapça ve meal aynı renk)
  const ayetTohum = (/R(\d+)/.exec(mealAltinda) || [])[1]
  const ayetRenk = (sureNo, ayetNo) => (ayetTohum ? ayetRengi(sureNo, ayetNo, Number(ayetTohum), theme.background) : null)

  /* HIFZ PERDESİ İÇİN KELİME SIRASI — her kelimenin ÂYET İÇİNDEKİ kaçıncı
     kelime olduğu. Perde "baştan n kelime açık" diye çalıştığı için bu sıra
     şart; kelimelerin kendi verisinde âyet içi indeks yok.
     ⚠ DİKKAT: kelimelere `data-sure`/`data-ayet` EKLENMEDİ. O ikisi yalnız
     âyet-sonu rozetinde duruyor ve `sureGit` hizalaması onları arıyor; kelimeye
     de eklenseydi `querySelector` ilk kelimeyi bulur, kusursuz çalışan gidiş
     davranışı değişirdi. Bu yüzden ayrı adlar: `data-hifz` ve `data-hs`. */
  const kelimeSirasi = useMemo(() => {
    const sira = new Map(), sayac = new Map()
    for (const el of elemanlar) {
      if (el.tip !== "kelime") continue
      const k = `${el.sure.id}:${el.ayet.no}`
      const n = (sayac.get(k) || 0) + 1
      sayac.set(k, n)
      sira.set(el.kelime.id, n)
    }
    return sira
  }, [elemanlar])

  /* RENKLİ TECVİD (7 Kasım 2026) — kapalıyken hiçbir şey hesaplanmaz. Açıkken her kelime için
     küme (harf) başına renk dizisi: kural motoru âyetin TAMAMINA bakar (sonraki kelimenin ilk
     harfi, âyet sonu), sayfa âyeti ortadan bölse bile bağlam doğru kalır. Ayar store'dan okunur;
     memo karşılaştırması bunu engellemez (store aboneliği bileşenin kendi durumu sayılır). */
  const tecvidAyar = useTecvidAyar()
  // Okunan âyetin görünümü (oynatıcı ayarı) — dal / bant / renk + harf rengi + hareket
  const okunanGorunumHam = useOkunanGorunum()
  // Harf rengi seçimi temaya göre gerçek renge çevrilip kelimelere gider (12 Kasım 2026)
  /* HAREKE PAYI (data/harekePayi.js): kelime kutusunda harekelerin altında kalan ölçülmüş yer.
     Okunan âyetin dalı bu yere sığdırılır; kelime meali altındaysa anlam yazısı hemen altından
     (dal açıksa dalın altından) başlar → ikisi de harekelerin üstüne binmez. */
  const altBos = useHarekePayi(arapcaFont, isMobile ? yaziBoyutu : yaziBoyutu + 2, satirAraligi || (isMobile ? 2.2 : 2.0))
  // Dal açıkken yer dar kalıyorsa (sık satır aralığı) bütün kelimelerin altına aynı ek pay
  // verilir → dal her zaman harekelerin altında kendi şeridinde; okunan âyet değişince düzen oynamaz
  const dalModu = okunanGorunumHam.altBant === "dal"
  const fsx = isMobile ? yaziBoyutu : yaziBoyutu + 2
  // Dal yazıya yakın durur: en derin işaretin hemen altından başlar (en derin kuyruklar seyrek
  // olduğu için ucuna hafifçe değebilir: tol). Boy yazının ~%34'ü; yer yetmezse bütün
  // kelimelere aynı ek pay (dalEk) → okunan âyet değişince düzen oynamaz.
  const tol = Math.round(fsx * 0.08)
  const dalHedef = altBos == null ? dalYuksekligi(null, fsx) : Math.max(9, Math.round(fsx * 0.34))
  const dalEk = dalModu && altBos != null ? Math.max(0, Math.ceil(dalHedef + 1 - tol - altBos)) : 0
  // Dalın kutu altından yüksekliği (dal yazının hemen altında dursun, kutunun dibinde değil)
  const dalAlt = altBos == null ? 0 : Math.max(0, Math.floor(altBos + dalEk - 1 + tol - dalHedef))
  const okunanGorunum = useMemo(
    () => ({ ...okunanGorunumHam, harfRengi: okunanHarfRengi(okunanGorunumHam.harfRenk, theme), dalBoy: dalHedef, dalEk, dalAlt }),
    [okunanGorunumHam, theme, dalHedef, dalEk, dalAlt])
  const anlamUst = altBos == null
    ? -fsx * 0.42
    // dal açıkken anlam dalın hemen altından, değilse en derin işaretin altından başlar
    // (eksi pay = dar satır aralığı: işaret kutudan taşıyor → anlam aşağı itilir)
    : dalModu ? -(dalAlt - 1) : -(altBos - 1)
  /* RENKLİ HAREKE + KELİME / KALIP RENKLERİ (15 Kasım 2026) — data/harekeRenk.js.
     Hareke katmanları aynı yazı tipinin tarayıcıda üretilen kopyalarıyla çiziliyor
     (data/harekeFont.js); kopyalar hazır değilse hiçbir şey değişmez. */
  const harekeAyar = useRenkliHareke()
  const harekeFontId = harekeFontKimligi(arapcaFont)
  const harekeFont = useHarekeFont(harekeFontId, harekeAyar.acik && !!harekeFontId)
  const harekeBoya = useMemo(() => {
    if (!harekeAyar.acik || !harekeFont || harekeFont.durum !== "hazir") return null
    const { ortak, gruplar } = harekeRenkleri(harekeAyar, theme)
    const a = harekeFont.aileler
    const farkli = harekeAyar.ozel && [...harekeFont.gruplar].some(g => gruplar[g] !== ortak)
    const katmanlar = farkli
      ? [...harekeFont.gruplar].map(g => [a[g], gruplar[g]])
      : [[a.hepsi, ortak]]
    return { taban: a.taban, katmanlar }
  }, [harekeAyar, harekeFont, theme])
  const kelimeKurallari = useKelimeRenkleri()
  // Tek kelime + çok kelimeli kalıp kuralları sayfanın kelime dizisi üzerinde (kalıp bitişik arar)
  const kelimeRenkleri = useMemo(() => kelimeRenkHaritasi(kelimeKurallari,
    elemanlar.filter(el => el.tip === "kelime" && el.kelime).map(el => ({ id: el.kelime.id, arabic: el.kelime.arabic }))),
  [kelimeKurallari, elemanlar])
  // Rastgele okuma renkleri (kelime anlamı altındayken, isteğe bağlı)
  const okumaRenkHaritasi = useMemo(() => (renkTohum
    ? okumaRenkleri(elemanlar.filter(el => el.tip === "kelime" && el.kelime).map(el => el.kelime.id), Number(renkTohum), theme.background)
    : null), [renkTohum, elemanlar, theme.background])
  const secimKume = useMemo(() => new Set(secimRengi?.ids ? secimRengi.ids.split(",") : []), [secimRengi?.ids])

  const tImza = tecvidImza(tecvidAyar)
  const tecvidRenkleri = useMemo(() => {
    if (!tImza) return null
    const acik = new Set(tImza.split(","))
    const harita = new Map()
    for (const el of elemanlar) {
      if (el.tip !== "kelime" || !el.ayet?.kelimeler) continue
      const kel = el.ayet.kelimeler
      const r = ayetTecvidOnbellek(`${el.sure.id}:${el.ayet.no}`, () => kel.map(k => k.arabic))
      const n = Number(String(el.kelime.id).split(":")[2]) - 1
      const wi = kel[n] && kel[n].id === el.kelime.id ? n : kel.findIndex(k => k.id === el.kelime.id)
      const satir = wi >= 0 ? r[wi] : null
      if (!satir) continue
      let var_ = false
      const renk = satir.map(id => {
        if (!id || !acik.has(id)) return null
        var_ = true
        return TECVID_KURAL[id].renk
      })
      if (var_) harita.set(el.kelime.id, renk)
    }
    return harita
  }, [elemanlar, tImza])

  const seciliKume = useMemo(() => new Set(seciliKelime ? seciliKelime.split(",") : []), [seciliKelime])

  // Secde ayetlerini topla
  const secdeAyetleriMap = new Map()
  elemanlar.forEach(el => {
    if (el.tip === "kelime" && el.kelime.secde) {
      const key = `${el.sure.id}:${el.ayet.no}`
      if (!secdeAyetleriMap.has(key)) {
        secdeAyetleriMap.set(key, { sureNo: el.sure.id, ayetNo: el.ayet.no })
      }
    }
  })
  const secdeAyetleri = [...secdeAyetleriMap.values()]

  // ── Elemanları grupla
  const gruplar = []
  let mevcutInlineElemanlar = []

  const inlineGrupKapat = () => {
    if (mevcutInlineElemanlar.length > 0) {
      gruplar.push({ tip: "inline", elemanlar: [...mevcutInlineElemanlar] })
      mevcutInlineElemanlar = []
    }
  }

  elemanlar.forEach((el) => {
    if (el.tip === "sure-baslik" || el.tip === "besmele" || el.tip === "sure-sonu") {
      inlineGrupKapat()
      gruplar.push({ tip: "block", eleman: el })
    } else {
      mevcutInlineElemanlar.push(el)
      // Âyet meali altında: her âyet kendi paragrafı, ardından meali
      if (ayetAlt && el.tip === "ayet-sonu") {
        inlineGrupKapat()
        gruplar.push({ tip: "meal", sure: el.sure, ayetNo: el.ayet.no })
      }
    }
  })
  inlineGrupKapat()

  const sayfaRef = useRef(null)
  const sonYukRef = useRef(0)
  // Hangi birleşik grubun üzerindeyiz — üyelerden birine değince ikisi de vurgulanır.
  const [hoverGrup, setHoverGrup] = useState(null)

  // Yükseklik ölçümünü yalnız GERÇEKTEN değişince bildir (her render'da değil).
  useEffect(() => {
    if (sayfaRef.current && onYukseklikOlcum) {
      const h = sayfaRef.current.offsetHeight
      if (Math.abs(h - sonYukRef.current) > 0.5) {
        sonYukRef.current = h
        onYukseklikOlcum(sayfaNo, h)
      }
    }
  })

  return (
    <div ref={sayfaRef} style={{
      position: "relative",
      width: "100%",
      margin: "0 auto",
      padding: isMobile ? "2px 12px" : "2px 32px",
      boxSizing: "border-box",
    }}>
      {sayfaKayitlari.map((kayit) => (
        <div
          key={kayit.id}
          style={{
            position: "absolute",
            top: `${(kayit.scrollY || 0) * 100}%`,   // ref yüksekliğine göre %
            ...(ayracSol ? { left: "4px" } : { right: "4px" }),
            zIndex: 50,
            pointerEvents: "auto",
            transform: ayracSol ? "translateY(-50%) scaleX(-1)" : "translateY(-50%)",
          }}
        >
          <KitapAyraci
            kayit={kayit}
            theme={theme}
            onTikla={() => onKayitTikla?.(kayit)}
            vurgulu={odakAyrac === kayit.id}
          />
        </div>
      ))}
      {/* Sayfa numarası */}
      {!kitapModu && <div style={{
        textAlign: "center",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "3px",
        marginBottom: isMobile ? 1 : 2,
        paddingTop: isMobile ? 1 : 2,
      }}>
        <DalliCizgi kapsam="kuran" yon="sol" cizgi={`linear-gradient(to right, transparent, ${theme.accent}40, transparent)`} renk={theme.accent} zemin={theme.background} olcek={sayfaNoOlcegi} />
        <span style={{
          fontFamily: "'Scheherazade New', serif",
          fontSize: `${Math.round((isMobile ? 8 : 10) * sayfaNoOlcegi * 10) / 10}px`,   // Ayarlar → Düğme boyutu → Sayfa numarası
          color: theme.accent,
          opacity: 0.4,
          padding: "0 6px",
          letterSpacing: "1px",
        }}>
          {sayfaNo}
        </span>
        <DalliCizgi kapsam="kuran" yon="sag" cizgi={`linear-gradient(to right, transparent, ${theme.accent}40, transparent)`} renk={theme.accent} zemin={theme.background} olcek={sayfaNoOlcegi} />
      </div>}

      {/* CÜZ / HİZB işareti — sayfa yeni bir cüz/hizb başlatıyorsa ortalı Arapça başlık.
          Cüz başı ise "الجزء N" (hizb başı da olduğundan cüz önceliklidir); yalnız hizb başı ise "الحزب N". */}
      {(cuzBaslangic != null || hizbBaslangic != null) && (() => {
        const cuz = cuzBaslangic != null
        const no = cuz ? cuzBaslangic : hizbBaslangic
        const kelime = cuz ? "الجزء" : "الحزب"
        const rakamRengi = theme.ayetNoRengi || theme.accent   // rakam → Âyet No rengi
        return (
          <div style={{
            width: "100%", display: "flex", alignItems: "center", justifyContent: "center",
            gap: isMobile ? "10px" : "14px",
            margin: `${fontSize * 0.22}px 0 ${fontSize * 0.34}px`, clear: "both",
          }}>
            <span style={{ flex: 1, maxWidth: "34%", height: "1px", background: `linear-gradient(to right, transparent, ${theme.accent}55)` }} />
            <span style={{
              // Cüz/Hizb başlığı SABİT güvenilir fontta çizilir: me_quran/Indopak/Nastaleeq
              // dikey metrikleri çok yüksek olduğundan lineHeight 1.1'de "الجزء" ve rakam
              // kırpılıp GÖRÜNMÜYORDU. Scheherazade normal metrikli (vakıf işaretlerinde de
              // kullandığımız güvenli font) → her okuma fontunda düzgün görünür.
              fontFamily: "'Scheherazade New', 'me_quran', serif",
              fontSize: `${Math.round(fontSize * 0.95)}px`,
              lineHeight: 1.35,
              direction: "rtl", whiteSpace: "nowrap",
              opacity: 0.92,
              display: "inline-flex", alignItems: "baseline", gap: "0.3em",
            }}>
              <span style={{ color: theme.accent }}>{kelime}</span>
              <span style={{ color: rakamRengi, fontWeight: 700 }}>{arapcaRakamla(no)}</span>
            </span>
            <span style={{ flex: 1, maxWidth: "34%", height: "1px", background: `linear-gradient(to left, transparent, ${theme.accent}55)` }} />
          </div>
        )
      })()}

      {/* Secde kenar rozeti */}
      {secdeAyetleri.length > 0 && (
        <SecdeKenar
          secdeAyetleri={secdeAyetleri}
          theme={theme}
          arapcaFont={arapcaFont}
          onTikla={(ayet) => {
            const sure = sureler.find(s => s.id === ayet.sureNo)
            if (sure) onAyetTikla?.(sure, ayet.ayetNo, null)
          }}
        />
      )}


      {/* Gruplar */}
      {gruplar.map((grup, gi) => {

        // BLOCK: sure başlığı
        if (grup.tip === "block" && grup.eleman.tip === "sure-baslik") {
          return (
            <div key={`baslik-${grup.eleman.sure.id}-${gi}`} style={{
              width: "100%",
              marginTop: gi > 0 ? fontSize * 0.3 : 0, // Azaltıldı
              marginBottom: fontSize * 0.15, // Azaltıldı
              clear: "both",
            }}>
              <SureBasligi
                sure={grup.eleman.sure}
                theme={theme}
                yaziBoyutu={fontSize}
                onTikla={(e) => onSureTikla?.(grup.eleman.sure, e)}
                player={player}
                vurgulu={odakSure?.id === grup.eleman.sure.id}
              />
            </div>
          )
        }

        // BLOCK: besmele
        if (grup.tip === "block" && grup.eleman.tip === "besmele") {
          const sureDetay = sureler.find(s => s.id === grup.eleman.sure.id)
          return (
            <div key={`besmele-${grup.eleman.sure.id}-${gi}`} style={{
              width: "100%",
              marginBottom: fontSize * 0.15, // Azaltıldı
              clear: "both",
            }}>
              <Besmele
                theme={theme}
                sureId={grup.eleman.sure.id}
                sureNo={grup.eleman.sure.id}
                ayetSayisi={sureDetay?.ayetSayisi}
                player={player}
                yaziBoyutu={fontSize}
              />
            </div>
          )
        }

        // MEAL — âyetin altında meali (Ayarlar → Meal → Âyet meali: Altında)
        if (grup.tip === "meal") {
          const m = ayetMeal[grup.sure.id]?.[grup.ayetNo]
          if (!m) return null
          const ar = ayetRenk(grup.sure.id, grup.ayetNo)
          const dalEn = Math.max(9, Math.round(fontSize * 0.34))
          return (
            <div key={`meal-${grup.sure.id}-${grup.ayetNo}`} className="vk-ayet-meal-alt" style={{
              position: "relative",
              direction: "ltr", textAlign: "left", width: "100%", boxSizing: "border-box",
              fontFamily: MEAL_FONT, fontSize: `${Math.max(12, Math.round(fontSize * 0.56))}px`,
              lineHeight: 1.6, color: ar || theme.textSecondary, whiteSpace: "pre-line",
              margin: `${-fontSize * 0.05}px 0 ${fontSize * 0.45}px`, padding: `${fontSize * 0.2}px ${fontSize * 0.35}px ${fontSize * 0.2}px ${dalEn + 7}px`,
              background: `${ar || theme.accent}${ar ? "0d" : "08"}`, borderRadius: "8px",
            }}>
              <DalCentik renk={ar || undefined} en={dalEn} sol={1} ust={3} alt={3} tohum={grup.ayetNo} style={ar ? undefined : { opacity: 0.7 }} />
              <span style={{ fontWeight: 700, color: ar || theme.ayetNoRengi || theme.accent, marginRight: "6px", fontSize: "0.9em" }}>{grup.ayetNo}.</span>{m}
            </div>
          )
        }

        // BLOCK: sure-sonu
        if (grup.tip === "block" && grup.eleman.tip === "sure-sonu") {
          return (
            <div key={`sure-sonu-${grup.eleman.sure.id}-${gi}`} style={{
              width: "100%",
              marginTop: fontSize * 0.15,
              marginBottom: fontSize * 0.15,
              clear: "both",
            }}>
              <SureSonu
                theme={theme}
                sure={grup.eleman.sure}
                player={player}
                yaziBoyutu={fontSize}
              />
            </div>
          )
        }
        // INLINE: tüm kelimeler ve ayet sonları tek akışta
        if (grup.tip === "inline") {
              const kelimeCiz = (el, index) => {
              const grup_ = grupBilgisi(el.kelime.id)
              // Öbek YALNIZ grup olmayan kelimelerde aranır: bir kelime
              // ikisine birden girerse iki bağ çizgisi üst üste biner.
              const obek_ = grup_ ? null : obekBilgisi(el.kelime.id)
              const okunuyor =
                aktifAyet?.sureNo === el.sure.id &&
                aktifAyet?.ayetNo === el.ayet.no &&
                !aktifAyet?.besmeleIcin
              // GİDİLEN ÂYET DE OKUNAN ÂYET GİBİ İŞARETLENİR.
              // Önce yalnız âyet sonu rozeti yanıp sönüyordu; sayfada bir yere
              // "gittim" hissi vermek için bu yetmiyordu, çünkü rozet âyetin
              // SONUNDA duruyor — göz âyetin kendisini değil bittiği yeri
              // buluyordu. Vurgu okuma modununkiyle aynı (MushafKelime `aktif`):
              // ayrı bir görünüm uydurmak yerine kullanıcının zaten tanıdığı
              // işaret kullanılıyor. `odakAyet` ~2,2 sn sonra temizlendiği için
              // vurgu da kendiliğinden sönüyor (background geçişi var).
              const odakta =
                odakAyet?.sureNo === el.sure.id &&
                odakAyet?.ayetNo === el.ayet.no
              const aktif = okunuyor || odakta

                return (
                <MushafKelime
                  hifzAnahtar={`${el.sure.id}:${el.ayet.no}`}
                  hifzSira={kelimeSirasi.get(el.kelime.id) || 1}
                  kelime={el.kelime}
                  position={el.position || (index + 1)}
                  aktif={aktif}
                  theme={theme}
                  arapcaFont={arapcaFont}
                  yaziBoyutu={fontSize}
                  lineHeight={lineHeight}
                  harfAraligi={harfAraligi}
                  isMobile={isMobile}
                  kayitKonumModu={kayitKonumModu}
                  etkilesimli={kelimeEtkilesimli}
                  secili={seciliKume.has(el.kelime.id)}
                  aktifGorunum={okunanGorunum}
                  tecvidRenk={tecvidRenkleri?.get(el.kelime.id) || null}
                  harekeBoya={harekeBoya}
                  kelimeRenk={(secimKume.has(String(el.kelime.id)) ? secimRengi.renk : null) || kelimeRenkleri.get(el.kelime.id) || null}
                  okumaRengi={okumaRenkHaritasi?.get(el.kelime.id) || ayetRenk(el.sure.id, el.ayet.no)}
                  grupKonum={grup_?.konum || null}
                  grupVurgu={!!grup_ && hoverGrup === grup_.anahtar}
                  obekKonum={obek_?.konum || null}
                  obekVurgu={!!obek_ && hoverGrup === obek_.anahtar}
                  onGrupHover={(icinde) =>
                    setHoverGrup(icinde
                      ? (grup_?.anahtar || obek_?.anahtar || null)
                      : null)}
                  onTikla={(kelime, e) => {
                    if (kayitKonumModu) return
                    onKelimeTikla?.(kelime, el.sure, el.ayet, e)
                  }}
                  onFare={onKelimeFare ? (icinde, dom) => onKelimeFare(icinde, el.kelime, el.sure, el.ayet, dom) : undefined}
                />
                )
              }
              // KELİME MEALİ ALTINDA — anlam yazısı harekelerin hemen altından başlar (ölçülen pay;
              // okunan âyetin dalı açıksa dal için yer bırakılır). Ardışık kelimelerin anlamı aynıysa
              // (birleşik kelime dahil) tek öbek olarak ortalanır.
              const anlamStil = (el) => ({
                display: "block", fontFamily: MEAL_FONT,
                fontSize: `${Math.max(9.5, Math.round(fontSize * 0.4 * 10) / 10)}px`, lineHeight: 1.2,
                color: okumaRenkHaritasi?.get(el.kelime.id) || ayetRenk(el.sure.id, el.ayet.no) || theme.textSecondary,
                textAlign: "center", whiteSpace: "normal", overflowWrap: "anywhere",
                maxWidth: `${Math.round(fontSize * 4.2)}px`, minHeight: "1.2em",
                marginTop: `${anlamUst}px`, marginBottom: `${fontSize * 0.28}px`, padding: "0 2px",
                letterSpacing: 0, wordSpacing: "normal", userSelect: "none",
              })
              let obekBas = null, obekAtla = null
              if (kelimeAlt) {
                const anlamMetni = (el) => {
                  const uy = kelimeGrup[el.kelime.id]?.uyeler
                  const ham = kelimeAnlamAl(uy ? uy[0] : el.kelime.id)
                  return (Array.isArray(ham) ? ham.filter(Boolean).join(" / ") : (ham || "")).trim()
                }
                // Büyük/küçük harf farkı aynı anlam sayılır ("Kitaptan" · "kitaptan")
                const esit = (x) => x.toLocaleLowerCase("tr")
                const E = grup.elemanlar
                obekBas = new Map(); obekAtla = new Set()
                for (let i = 0; i < E.length; i++) {
                  if (E[i].tip !== "kelime") continue
                  const a = anlamMetni(E[i])
                  if (!a) continue
                  let j = i
                  while (j + 1 < E.length && E[j + 1].tip === "kelime" && E[j + 1].sure.id === E[i].sure.id &&
                    E[j + 1].ayet.no === E[i].ayet.no && esit(anlamMetni(E[j + 1])) === esit(a)) j++
                  if (j > i) { obekBas.set(i, { son: j, anlam: a }); for (let k = i + 1; k <= j; k++) obekAtla.add(k) }
                  i = j
                }
              }
          return (
            <div
              key={`inline-${gi}`}
              style={{
                direction: "rtl",
                textAlign: "center",
                fontSize: `${fontSize}px`,
                lineHeight: lineHeight,
                fontFamily: arapcaFont,
                color: theme.text,
                letterSpacing: `${harfAraligi || 0}px`,   // harf aralığı buradan (kaptan) miras alınır → tüm kelimelere uygulanır
                paddingTop: `${fontSize * 0.15}px`, // Azaltıldı
                paddingBottom: arapcaFont.toLowerCase().includes('me_quran')
                  ? `${fontSize * 0.1}px`
                  : `${fontSize * 0.1}px`,
                marginBottom: fontSize * (isMobile ? 0.15 : 0.2), // ÇOK AZALTILDI (20'den 0.15'e)
                wordSpacing: "normal",
                whiteSpace: "normal",
                overflowWrap: "break-word",
                display: "block",
                width: "100%",
              }}
            >
              {grup.elemanlar.map((el, index) => {
                if (el.tip === "kelime") {
                  if (obekAtla && obekAtla.has(index)) return null
                  const ob = obekBas && obekBas.get(index)
                  if (ob) {
                    // ÖBEK: ardışık kelimelerin anlamı aynı → kelimeler yan yana, anlam bir kez,
                    // öbeğin ortasında (genişliği öbek belirler, anlam ona sarar)
                    const uyeler = grup.elemanlar.slice(index, ob.son + 1)
                    return (
                      <span key={`obek-${el.kelime.id}`}
                        style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", verticalAlign: "top", maxWidth: "100%" }}>
                        <span style={{ display: "inline-flex", alignItems: "flex-start" }}>
                          {uyeler.map((u, ui) => (
                            <span key={u.kelime.id} data-kelime={kelimeEtkilesimli ? "1" : "0"} style={{ display: "contents" }}>
                              {kelimeCiz(u, index + ui)}
                            </span>
                          ))}
                        </span>
                        <span className="vk-kelime-anlam" dir="ltr" style={{ ...anlamStil(el), width: 0, minWidth: "100%", maxWidth: "none" }}>{ob.anlam}</span>
                      </span>
                    )
                  }
                  return (
                    // data-kelime SARMALAYICI span → okuma alanı tık koruması kelimeyi tanısın
                    // (kelimeye dokununca bar durumu değişmesin). Ayrı attribute → sureGit'in
                    // [data-sure][data-ayet] hizalamasını ETKİLEMEZ. display:contents → düzeni bozmaz.
                    <span key={el.kelime.id} data-kelime={kelimeEtkilesimli ? "1" : "0"}
                      style={kelimeAlt
                        // Kelime meali altında: Arapça + altında anlamı tek sütun (15 Kasım 2026)
                        ? { display: "inline-flex", flexDirection: "column", alignItems: "center", verticalAlign: "top", maxWidth: "100%" }
                        : { display: "contents" }}>
                      {kelimeCiz(el, index)}
                      {kelimeAlt && (() => {
                        // Birleşik kelimede (kelime-grup) anlam ilk üyenin altında bir kez
                        const uy = kelimeGrup[el.kelime.id]?.uyeler
                        const ham = uy && uy[0] !== el.kelime.id ? null : kelimeAnlamAl(el.kelime.id)
                        const anlam = Array.isArray(ham) ? ham.filter(Boolean).join(" / ") : (ham || "")
                        return <span className="vk-kelime-anlam" dir="ltr" style={anlamStil(el)}>{anlam}</span>
                      })()}
                    </span>
                  )
                }

                if (el.tip === "ayet-sonu") {
                  // (Rozete vurgu vererek vakıf silinmesini önleme denemeleri — görünmez ve
                  //  görünür — işe yaramadı, kaldırıldı. Şimdiki yol KuranOkuma'da:
                  //  "VAKIF YENİDEN BOYAMA".)
                  return (
                    <span
                      key={`ayet-sonu-${el.sure.id}-${el.ayet.no}`}
                      data-sure={el.sure.id}      // EKLENDİ
                      data-ayet={el.ayet.no}      // EKLENDİ
                      onClick={(e) => {
                        if (kayitKonumModu) return
                        onAyetTikla?.(el.sure, el.ayet.no, e)
                      }}
                      style={{
                        display: "inline-block",
                        // AÇIK SIRA: rozet z 0, vakıf işaretli kelime z 1 (MushafKelime).
                        // Âyet sonundaki lâmelif işareti rozetin üstüne taşıyor; sıra
                        // tarayıcıya bırakılınca iPhone'da rozet işaretin üstüne
                        // boyanabiliyordu (odak büyümesinden sonra katmanlaşmış rozet).
                        // (Dönme teşhisinde bu katı kapatmak hızı DEĞİŞTİRMEDİ — ölçüldü; kaldı.)
                        position: "relative",
                        zIndex: 0,
                        WebkitTapHighlightColor: kayitKonumModu ? "transparent" : undefined,
                        cursor: kayitKonumModu ? "crosshair" : "pointer",
                        margin: `0 ${isMobile ? 1 : 2}px`,
                        userSelect: "none",
                        verticalAlign: "middle",
                        lineHeight: lineHeight,
                      }}
                      title={`${el.sure.isim} · ${el.ayet.no}. Âyet`}
                    >
                      <AyetRozeti
                        theme={theme}
                        sayi={el.ayet.no}
                        size={fontSize * 1.4}
                        ac={theme.ayetNoRengi || theme.accent}
                        aktif={odakAyet?.sureNo === el.sure.id && odakAyet?.ayetNo === el.ayet.no}
                      />
                      {/* ROZET DALI — isteğe bağlı; yalnız OKUNAN âyetin rozetinde */}
                      {okunanGorunum.rozetDal &&
                        aktifAyet?.sureNo === el.sure.id && aktifAyet?.ayetNo === el.ayet.no && !aktifAyet?.besmeleIcin && (
                        <OkunanDalSusu size={fontSize * 1.4} renk={theme.ayetNoRengi || theme.accent} hareket={okunanGorunum.hareket} />
                      )}
                    </span>
                  )
                }
                return null
              })}
            </div>
          )
        }

        return null
      })}

      {/* Sayfa alt çizgisi */}
      <div style={{
        marginTop: isMobile ? 2 : 4, // Azaltıldı
        height: "0px",
        background: `linear-gradient(to right, transparent, ${theme.accent}60, transparent)`,
        width: "100%",
      }} />
    </div>
  )
}

// ── PERFORMANS: Sayfayı yalnız KENDİ içeriği değişince yeniden çiz.
// Üst bileşen (KuranOkuma) her kaydırma/ses tick'inde yeniden render olunca, memo olmadan
// görünen TÜM sayfalar yeniden çiziliyordu → "yazı geç yükleniyor" jank'ı. Aşağıdaki
// karşılaştırma, fonksiyon prop'larının kimliğini (her render'da değişir) YOK SAYAR; vurgu/
// odak/oynatma değişimlerinde ise yalnız İLGİLİ sayfayı (o sûreyi içeren) yeniden çizer.
function sayfadaSureVar(elemanlar, sureNo) {
  return sureNo != null && (elemanlar || []).some(e => e.sure && e.sure.id === sureNo)
}

function mushafSayfaEsit(a, b) {
  if (
    a.sayfaNo !== b.sayfaNo ||
    a.elemanlar !== b.elemanlar ||
    a.sureler !== b.sureler ||
    a.theme !== b.theme ||
    a.arapcaFont !== b.arapcaFont ||
    a.yaziBoyutu !== b.yaziBoyutu ||
    a.satirAraligi !== b.satirAraligi ||
    a.harfAraligi !== b.harfAraligi ||
    a.kayitKonumModu !== b.kayitKonumModu ||
    a.isMobile !== b.isMobile ||
    a.cuzBaslangic !== b.cuzBaslangic ||
    a.hizbBaslangic !== b.hizbBaslangic ||
    a.kitapModu !== b.kitapModu ||
    a.ayracSol !== b.ayracSol ||
    a.kelimeEtkilesimli !== b.kelimeEtkilesimli ||
    a.mealAltinda !== b.mealAltinda ||
    a.kelimeVeriSurum !== b.kelimeVeriSurum
  ) return false

  // sayfaKayitlari her render'da YENİ dizi (filter) → referansla değil DEĞERLE karşılaştır
  const kayitImza = (arr) => (arr || []).map(k => `${k.id}:${k.scrollY || 0}:${k.baslik || ""}`).join("|")
  if (kayitImza(a.sayfaKayitlari) !== kayitImza(b.sayfaKayitlari)) return false

  // Okunan âyet vurgusu + oynatma durumu → yalnız ilgili sûreyi içeren sayfa
  const aK = a.aktifAyet ? `${a.aktifAyet.sureNo}:${a.aktifAyet.ayetNo}:${a.aktifAyet.besmeleIcin || 0}` : ""
  const bK = b.aktifAyet ? `${b.aktifAyet.sureNo}:${b.aktifAyet.ayetNo}:${b.aktifAyet.besmeleIcin || 0}` : ""
  const durumDegisti = (a.player && a.player.durum) !== (b.player && b.player.durum)
  if (aK !== bK || durumDegisti) {
    if (sayfadaSureVar(b.elemanlar, a.aktifAyet && a.aktifAyet.sureNo) ||
        sayfadaSureVar(b.elemanlar, b.aktifAyet && b.aktifAyet.sureNo)) return false
  }

  // Odak âyet (ok ile gidilen) → ilgili sayfa
  const oaA = a.odakAyet ? `${a.odakAyet.sureNo}:${a.odakAyet.ayetNo}` : ""
  const oaB = b.odakAyet ? `${b.odakAyet.sureNo}:${b.odakAyet.ayetNo}` : ""
  if (oaA !== oaB) {
    if (sayfadaSureVar(b.elemanlar, a.odakAyet && a.odakAyet.sureNo) ||
        sayfadaSureVar(b.elemanlar, b.odakAyet && b.odakAyet.sureNo)) return false
  }

  // Odak sûre (menüden gidilen sûre başlığı vurgusu) → ilgili sayfa
  const osA = a.odakSure ? `${a.odakSure.id}:${a.odakSure.nonce || 0}` : ""
  const osB = b.odakSure ? `${b.odakSure.id}:${b.odakSure.nonce || 0}` : ""
  if (osA !== osB) {
    if (sayfadaSureVar(b.elemanlar, a.odakSure && a.odakSure.id) ||
        sayfadaSureVar(b.elemanlar, b.odakSure && b.odakSure.id)) return false
  }

  // Seçili kelime (balonu açık) → yalnız o kelimenin sûresini içeren sayfa
  if (a.seciliKelime !== b.seciliKelime) {
    const sureOf = (k) => (k ? Number(String(k).split(":")[0]) : null)
    if (sayfadaSureVar(b.elemanlar, sureOf(a.seciliKelime)) ||
        sayfadaSureVar(b.elemanlar, sureOf(b.seciliKelime))) return false
  }

  // Kelime/kalıp renklendirme seçimi → seçilen kelimelerin sûrelerini içeren sayfalar
  const sA = a.secimRengi ? `${a.secimRengi.renk}|${a.secimRengi.ids}` : ""
  const sB = b.secimRengi ? `${b.secimRengi.renk}|${b.secimRengi.ids}` : ""
  if (sA !== sB) {
    const sureler = new Set([a.secimRengi, b.secimRengi].flatMap(x => (x?.ids ? x.ids.split(",") : [])).map(k => Number(k.split(":")[0])))
    for (const sn of sureler) if (sayfadaSureVar(b.elemanlar, sn)) return false
  }

  // Kayıt ayracı vurgusu → yalnız o ayracı içeren sayfa
  if (a.odakAyrac !== b.odakAyrac) {
    const kayitlar = b.sayfaKayitlari || []
    if (kayitlar.some(k => k.id === a.odakAyrac || k.id === b.odakAyrac)) return false
  }

  return true  // fonksiyon prop'ları ve player kimliği yok sayılır → gereksiz render yok
}

export default memo(MushafSayfa, mushafSayfaEsit)
