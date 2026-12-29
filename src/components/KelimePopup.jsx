/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
import { MEAL_FONT } from "../data/mealGorunum"
import { useEffect, useRef, useState } from "react"
import { useEkranIcinde, BALONCUK_MAX_BOY } from "../data/hooks/useEkranIcinde"
import { Play, Pause, X, Link2, Type, Brackets, ScanSearch, EyeOff } from "lucide-react"
import { tecvidAyikla, ozelOkuyusAyikla } from "./MushafKelime"
// KELİME SESİ ARTIK ORTAK MODÜLDE (29 Eylül 2026) — bkz. data/kelimeSes.js:
//  • tek çalar: baloncuk kapanınca ses DURUYOR (eskiden arkadan çalmaya devam
//    ediyordu), iki kelimeye art arda dokununca iki ses üst üste binmiyor;
//  • eşleme tablosu (kelime-mapping.json, 1,7 MB) tembel — Kur'ân sayfası
//    açılırken ayrıştırılmıyor, baloncuk açılınca önden isteniyor;
//  • hıfz modu da aynı modülü kullanabilecek (sıra hesabı tek yerde).
import { eslemeYukle, kelimeSesCal, kelimeSesDurdur, useKelimeCaliyor } from "../data/kelimeSes"

// Baloncuktaki Arapça yazı boyutu. Tecvid simgelerinin konumu buna oranlıdır
// (mushaf sayfasındaki formülün aynısı), bu yüzden tek yerde tutuluyor.
const ARAPCA_BOYUT = 26

export default function KelimePopup({
  kelime, konum, player, sureNo, ayetNo, theme, onKapat,
  // MUSHAFTA SEÇİLİ FONTUN AYNISI. Eskiden burada "'KFGQPC Uthmanic Script HAFS'"
  // yazılıydı — projede BÖYLE BİR AİLE YÜKLENMİYOR (yüklenen ad 'KFGQPC Uthmanic').
  // Yani baloncuk sessizce jenerik `serif`e düşüyordu; onarılmış fontun bütün
  // kazanımları (uni0656 alt-elif konturu, Osmanlı işaretleri) baloncukta yoktu:
  // aşağı uzatmalar bozuk, işaretler noktalı-daire ◌ olarak çiziliyordu.
  arapcaFont = "'KFGQPC Uthmanic', serif",
  // SARF — kelime-sarf.json kaydı: { tur, kip, cati, sahis, cins, sayi, etiket, zamir }
  // Kaynak Quranic Arabic Corpus morfolojisi; yazılıştan ÇIKARILMIYOR, etiketli
  // kaynaktan bağlanıyor (تَقُولُ hem "o (kadın) der" hem "sen dersin" olabilir —
  // tahminle ayrılamaz). Yoksa satır hiç çizilmez.
  sarf = null,
  // SES DÜĞMELERİ (19 Aralık 2026) — { kelime, ayet }: Ayarlar → Öge Görüntüleme → Kelime penceresi
  sesDugmeleri = { kelime: true, ayet: true },
  // İNCELEME (21 Aralık 2026): Kelime penceresi ayarında açıksa kelime buradan İnceleme panelinde açılır
  onInceleme = null,
  // Kelime mealini kapatma (21 Aralık 2026): başta açık gelen meal rahatsız ederse buradan kapanır
  onMealKapat = null,
  mealFont,
  // Fareyle açılmış pencere (29 Aralık 2026): arka perde yok, fare pencereden çıkınca kapanır
  hover = false, onFareGir, onFareCik,
}) {
  const [kapatSor, setKapatSor] = useState(false)
  // Bu baloncuğun kelimesi — çalan sesin kime ait olduğunu tanımak için
  const sesAnahtar = kelime ? `${sureNo}:${ayetNo}:${kelime.id || kelime.position || ""}` : null
  const kelimeCaliyor = useKelimeCaliyor(sesAnahtar)

  // Eşleme tablosu baloncuk açılınca önden istenir: dokununca beklemeden
  // (iOS'un "dokunuş içinde çal" kuralını bozmadan) çalabilsin.
  useEffect(() => { eslemeYukle().catch(() => {}) }, [])
  // Baloncuk KAPANINCA ya da başka kelimeye geçince çalan kelime susar.
  useEffect(() => () => kelimeSesDurdur(), [sesAnahtar])
  // Ekran içinde kalsın — yatayda (kısa ekran) baloncuk taşıyordu (bkz. useEkranIcinde)
  const kutuRef = useRef(null)
  const yer = useEkranIcinde(kutuRef, kelime ? konum : null)

  if (!kelime) return null

  // ── BİRLEŞİK KELİME ─────────────────────────────────────────────
  // quran.com'un TEK kelime saydığı yeri biz iki kelimeye bölmüşsek (176 grup),
  // baloncuk bunları tek birim gösterir: Arapça zaten birleşik geliyor (kelime.ham),
  // burada bir de kaç parçadan oluştuğu söylenir ve SES doğru sıradan çalınır.
  const uyeler = Array.isArray(kelime.grupUyeleri) ? kelime.grupUyeleri : null
  const birlesik = !!(uyeler && uyeler.length > 1)
  // Ses sırası kelimeSes.js'te (eşleme tablosu → birleşikte ilk üye → konum).
  const sesVar = !!(kelime.id || kelime.position || birlesik)

  // ── TECVİD / KIRAAT İŞARETLERİ ──────────────────────────────────
  // Mushaf sayfasıyla AYNI işlev (MushafKelime'den geliyor): işaret metinden
  // çıkarılır, kuralı belirten küçük renkli simge overlay olarak çizilir.
  // Çıkarılmazsa fontlar bu kodları bozuk ◌ (noktalı daire) glifine düşürüyor —
  // baloncukta görülen "minik yuvarlak" tam olarak buydu.
  const { metin: tecvidsiz, tecvidler } = tecvidAyikla({
    id: kelime.id,
    arabic: kelime.ham,
  })
  // ── ÖZEL OKUYUŞ (kasr / medd / nûn-i sağîre) ────────────────────
  // U+08D1 ve U+08D2'nin Unicode glifi GERÇEKTEN daire (LARGE CIRCLE BELOW).
  // Yani font bozuk çizmiyor; baloncukta görünen yuvarlak buydu. Sayfadaki gibi
  // metinden çıkarılıp yerine قصر / مد / ن etiketi çiziliyor. Ayırma işlevi
  // MushafKelime'de, tablolarla aynı yerde — üç ayrı kopya tutulmuyor.
  const { metin: arapcaMetin, ozeller } = ozelOkuyusAyikla(tecvidsiz)
  // Etiketler alta yazılıyor; kutunun alt dolgusu ona göre büyür.
  const altEtiketVar = ozeller.length > 0

  const ayetCaliniyor =
    player?.durum === "caliyor" &&
    player?.aktifAyet?.sureNo === sureNo &&
    player?.aktifAyet?.ayetNo === ayetNo

  const ayetDuraklatildi =
    player?.durum === "duraklatildi" &&
    player?.aktifAyet?.sureNo === sureNo &&
    player?.aktifAyet?.ayetNo === ayetNo

  function kelimeTikla() {
    if (!sesVar) return
    if (kelimeCaliyor) { kelimeSesDurdur(); return }
    // Ana player'ı duraklat
    if (player?.durum === "caliyor") player.duraklat()
    kelimeSesCal({
      sureNo, ayetNo, anahtar: sesAnahtar,
      kelime: { id: kelime.id, grupUyeleri: uyeler, position: kelime.position },
    })
  }

  function ayetTikla() {
    if (!player) return
    if (ayetCaliniyor) {
      player.duraklat()
    } else if (ayetDuraklatildi) {
      player.devamEt()
    } else {
      // Kelime sesini durdur
      kelimeSesDurdur()
      player.ayetCal(sureNo, ayetNo)
    }
  }

  const butonStil = (aktif) => ({
    display: "flex", alignItems: "center", gap: "5px",
    padding: "5px 10px", borderRadius: "20px", cursor: "pointer",
    border: `1px solid ${theme.accent}40`,
    background: aktif ? theme.accent : `${theme.accent}18`,
    color: aktif ? "#fff" : theme.accent,
    fontSize: "11px", fontWeight: "500",
    transition: "all 0.15s",
  })

  const anlamlar = kelime.anlamlar?.length ? kelime.anlamlar : null

  // Çekim etiketi YALNIZ fiillerde ve YALNIZ tam çıkarılmışsa gösterilir.
  // (Fiil olup şahıs bilgisi olmayan kayıtlarda `etiket` üretilmiyor —
  // yarım bilgi göstermektense hiç göstermemek evlâ.)
  // Çatı (edilgen) da eklenir — 15 Kasım 2026, Ayarlar → Meal → Morfoloji bilgisi
  const sarfEtiket = sarf?.tur === "fiil" && sarf?.etiket ? `Fiil · ${sarf.etiket}${sarf.cati ? ` · ${sarf.cati}` : ""}` : null

  return (
    <>
      {/* Backdrop */}
      {!hover && <div onClick={onKapat} style={{ position: "fixed", inset: 0, zIndex: 299 }} />}

      {/* Popup */}
      <div ref={kutuRef} onMouseEnter={hover ? onFareGir : undefined} onMouseLeave={hover ? onFareCik : undefined} style={{
        position: "fixed",
        left: yer ? yer.left : konum.x,
        top: yer ? yer.top : konum.y,
        zIndex: 300,
        background: theme.surface,
        border: `1px solid ${theme.border}`,
        borderRadius: "14px",
        padding: "14px 16px",
        maxWidth: "260px",
        minWidth: "180px",
        maxHeight: BALONCUK_MAX_BOY,
        overflowY: "auto",
        boxShadow: "0 4px 24px rgba(0,0,0,0.15)",
      }}>

        {/* ── Üst: Arapça + okunuş + kapat ─────────────────────────────
            Okunuş Arapçanın ALTINA, aynı blokta duruyor: ayrı bir satır gibi
            değil, başlığın parçası gibi okunsun diye. */}
        <div style={{
          display: "flex", alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: "8px", gap: "8px",
        }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            {/* Arapça kutusu — tecvid simgeleri buna göre konumlanır.
                ALT DOLGU ŞART: alt-elif (U+0656), kasr/med halkaları (U+08D1/08D2)
                ve bazı harflerin kuyruğu taban çizgisinin ALTINA taşıyor. Baloncuk
                `overflowY:auto` olduğu için dolgu olmadan bunlar kırpılıyordu —
                mushaf sayfasındaki aşağı-uzatma düzeltmesinin baloncuktaki karşılığı. */}
            <div style={{
              position: "relative",
              display: "inline-block",
              paddingTop: `${ARAPCA_BOYUT * 0.30}px`,
              paddingBottom: `${ARAPCA_BOYUT * (altEtiketVar ? 0.72 : 0.34)}px`,
              lineHeight: 1,
            }}>
              <span style={{
                fontFamily: arapcaFont,
                fontSize: `${ARAPCA_BOYUT}px`,
                color: theme.accent,
                direction: "rtl",
                lineHeight: 1.05,
                display: "inline-block",
                whiteSpace: "nowrap",
              }}>
                {arapcaMetin}
              </span>

              {/* Tecvid simgeleri — mushaf sayfasındaki konum formülünün aynısı:
                  kutunun DİKEY MERKEZİNE göre, ait olduğu harfin hizasında. */}
              {tecvidler.map((t, ti) => (
                <span
                  key={`tv-${ti}`}
                  title={t.ad}
                  style={{
                    position: "absolute",
                    left: `${t.sol ?? 50}%`,
                    top: "50%",
                    transform: `translate(-50%, -50%) translateY(${t.yer === "ust" ? "-" : ""}${ARAPCA_BOYUT * (t.yer === "ust" ? 0.66 : 0.56)}px)`,
                    fontSize: `${ARAPCA_BOYUT * 0.34}px`,
                    lineHeight: 1,
                    color: t.renk,
                    fontFamily: "'Scheherazade New', serif",
                    fontWeight: 700,
                    pointerEvents: "none",
                    whiteSpace: "nowrap",
                    zIndex: 3,
                  }}
                >
                  {t.sembol}
                </span>
              ))}

              {/* Özel okuyuş etiketleri — kelimenin ALTINDA, ait olduğu harfin
                  hizasında. Sayfadaki ile aynı renk ve aynı kısaltmalar. */}
              {ozeller.map((oz, oi) => (
                <span
                  key={`oz-${oi}`}
                  title={oz.ad}
                  style={{
                    position: "absolute",
                    left: `${oz.sol ?? 50}%`,
                    bottom: `${ARAPCA_BOYUT * 0.06}px`,
                    transform: "translateX(-50%)",
                    fontSize: `${ARAPCA_BOYUT * 0.42}px`,
                    lineHeight: 1,
                    color: oz.renk,
                    fontFamily: "'Scheherazade New', serif",
                    pointerEvents: "none",
                    whiteSpace: "nowrap",
                    zIndex: 3,
                  }}
                >
                  {oz.sembol}
                </span>
              ))}
            </div>

            {/* Okunuş — Arapçanın hemen altında, soluk ve küçük: bilgi olarak var
                ama gözü anlamdan çalmıyor. Sözlükte okunuş yoksa satır hiç çizilmez. */}
            {kelime.okunus && (
              <div style={{
                fontSize: "11.5px",
                color: theme.textSecondary,
                fontStyle: "italic",
                letterSpacing: "0.2px",
                lineHeight: 1.3,
                marginTop: "1px",
                wordBreak: "break-word",
              }}>
                {kelime.okunus}
              </div>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "2px", flexShrink: 0 }}>
            {onMealKapat && (
              <button onClick={() => setKapatSor(v => !v)} title="Kelime mealini kapat" aria-label="Kelime mealini kapat" aria-expanded={kapatSor} style={{
                background: kapatSor ? `${theme.accent}18` : "none", border: "none", borderRadius: "999px",
                cursor: "pointer", color: kapatSor ? theme.accent : theme.textSecondary,
                display: "flex", padding: "3px", opacity: kapatSor ? 1 : 0.75,
              }}>
                <EyeOff size={13} />
              </button>
            )}
            <button onClick={onKapat} aria-label="Kapat" style={{
              background: "none", border: "none",
              cursor: "pointer", color: theme.textSecondary,
              display: "flex", padding: "2px",
            }}>
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Kelime mealini kapatma onayı: yanlışlıkla dokunuşta hemen kapanmasın */}
        {kapatSor && (
          <div style={{
            display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap",
            padding: "7px 9px", margin: "0 0 10px", borderRadius: "10px",
            background: `${theme.accent}10`, border: `1px dashed ${theme.accent}55`,
          }}>
            <span style={{ flex: "1 1 120px", fontSize: "11.5px", lineHeight: 1.4, color: theme.text }}>
              Kelime meali kapatılsın mı?
              <span style={{ display: "block", fontSize: "10.5px", color: theme.textSecondary }}>Ayarlar → Meal'den yeniden açılabilir.</span>
            </span>
            <span style={{ display: "flex", gap: "6px" }}>
              <button onClick={() => setKapatSor(false)} style={{ ...butonStil(false), background: "transparent" }}>Vazgeç</button>
              <button onClick={() => onMealKapat()} style={butonStil(true)}>Kapat</button>
            </span>
          </div>
        )}

        {/* Rozetler: birleşik kelime + fiil çekimi. Aynı satırda, sarabilir. */}
        {(birlesik || sarfEtiket || kelime.obek) && (
          <div style={{
            display: "flex", flexWrap: "wrap", gap: "5px", marginBottom: "8px",
          }}>
            {/* Birleşik kelime — iki kelime tek anlam taşıyor, okuyucu da bunları
                tek birim sayar; "aynı anlam iki kez çıktı" gibi görünmesin. */}
            {birlesik && (
              <span style={{
                display: "inline-flex", alignItems: "center", gap: "4px",
                fontSize: "10px", color: theme.accent,
                background: `${theme.accent}14`,
                border: `1px solid ${theme.accent}30`,
                borderRadius: "999px", padding: "2px 7px",
              }}>
                <Link2 size={10} />
                {uyeler.length} kelime birlikte
              </span>
            )}

            {/* ÖBEK ANLAMI — komşu kelimeyle PAYLAŞILAN anlam.
                quran.com öbeğin karşılığını öbeğin ilk kelimesine yazıyor
                (`فِي` → «yeryüzünde»); bu yüzden aynı anlam komşu kelimede de
                görünüyor. Anlamı değiştirmek yerine (ölçüldü: aynı edat başka
                yerde bambaşka işlevde) durumu AÇIKLIYORUZ. */}
            {kelime.obek && (
              <span
                title={`Bu anlam ${kelime.obek.uyeSayisi} kelimenin tamamına ait: ${kelime.obek.ar}`}
                style={{
                  display: "inline-flex", alignItems: "center", gap: "4px",
                  fontSize: "10px", color: theme.textSecondary,
                  background: `${theme.textSecondary}12`,
                  border: `1px solid ${theme.border}`,
                  borderRadius: "999px", padding: "2px 7px",
                }}
              >
                <Brackets size={10} />
                {kelime.obek.uyeSayisi} kelimelik öbeğin anlamı
              </span>
            )}

            {/* FİİL ÇEKİMİ — "De ki" ile "Dediler ki"yi, eril ile dişili ayırt
                ettiren satır. Vurgu renginde DEĞİL, soluk: asıl iş anlamda,
                bu yardımcı bilgi. */}
            {sarfEtiket && (
              <span
                title="Fiil çekimi (şahıs · sayı · cins · kip)"
                style={{
                  display: "inline-flex", alignItems: "center", gap: "4px",
                  fontSize: "10px", color: theme.textSecondary,
                  background: `${theme.textSecondary}12`,
                  border: `1px solid ${theme.border}`,
                  borderRadius: "999px", padding: "2px 7px",
                }}
              >
                <Type size={10} />
                {sarfEtiket}
              </span>
            )}
          </div>
        )}

        {/* Anlamlar — madde işareti olarak "1." yerine içi dolu sağ ok.
            Satır başı hizalı kalsın diye her madde flex satırı; ok sabit
            genişlikte, metin sarınca ok hizasının altına kaymaz. */}
        <div style={{
          fontSize: "13px", color: theme.text,
          lineHeight: "1.7", marginBottom: "12px",
          fontFamily: mealFont || MEAL_FONT,
        }}>
          {anlamlar
            ? anlamlar.map((a, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "7px" }}>
                  {/* Ok METİN GLİFİ DEĞİL, SVG. Sebebi ölçüldü: ▸ / ▶ gibi glifler
                      fonttan fonta hem boyut hem taban çizgisi bakımından çok
                      değişiyor; ok ya küçük kalıyor ya satırın ortasına oturmuyordu.
                      SVG'de boyut kesin, dikey ortalama da kutuyu ilk satırın
                      yüksekliğine (1.7em) sabitleyip içinde ortalayarak yapılıyor. */}
                  <span
                    aria-hidden="true"
                    style={{
                      flexShrink: 0,
                      width: "10px",
                      height: "1.7em",          // ilk satırın kutu yüksekliği
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      userSelect: "none",
                    }}
                  >
                    <svg width="10" height="12" viewBox="0 0 10 12">
                      <polygon points="0,0 10,6 0,12" fill={theme.accent} />
                    </svg>
                  </span>
                  <span style={{ flex: 1, minWidth: 0 }}>{a}</span>
                </div>
              ))
            : <span style={{ color: theme.textSecondary, fontSize: "12px" }}>
                Anlam bulunamadı
              </span>
          }
        </div>

        {/* Alt: ses butonları (ikisi de gizliyse satır hiç çizilmez) */}
        {(sesDugmeleri.kelime || sesDugmeleri.ayet || onInceleme) && <div style={{
          borderTop: `1px solid ${theme.border}`,
          paddingTop: "10px",
          display: "flex", alignItems: "center",
          justifyContent: "space-between", gap: "8px",
        }}>
          {/* Kelime sesi */}
          {sesDugmeleri.kelime ? (
            <button onClick={kelimeTikla} style={butonStil(kelimeCaliyor)}
              title={kelimeCaliyor ? "Durdur" : "Kelimeyi dinle"}>
              {kelimeCaliyor ? <Pause size={10} /> : <Play size={10} />}
              Kelime
            </button>
          ) : <span />}

          {onInceleme && (
            <button onClick={onInceleme} style={butonStil(false)} title="Kelimeyi İnceleme panelinde aç">
              <ScanSearch size={11} />
              İncele
            </button>
          )}

          {/* Ayet sesi */}
          {sesDugmeleri.ayet ? (
            <button onClick={ayetTikla} style={butonStil(ayetCaliniyor)}
              title={ayetCaliniyor ? "Duraklat" : "Âyeti dinle"}>
              {ayetCaliniyor ? <Pause size={10} /> : <Play size={10} />}
              Âyet
            </button>
          ) : <span />}
        </div>}
      </div>
    </>
  )
}
