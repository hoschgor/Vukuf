/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — KATLANIR BÖLÜM (accordion satırı)
   src/components/Katlanir.jsx

   Ayarlar panelindeki bölümleri açılır çekmeceye çevirir: başlık satırı her
   zaman görünür, içerik yalnız açıkken çizilir.

   ── TASARIM KARARLARI ──────────────────────────────────────────────────────
   • ÖZET BAŞLIKTA. Sağdaki küçük yazı ("38.4 GB ayrıldı", "61 kayıt") bölümü
     AÇMADAN önemli sayıyı gösterir. Amaç, kullanıcının bilgiye ulaşmak için
     çekmece açmak zorunda kalmaması — panel sade dursun ama kör olmasın.
   • YÜKSEKLİK ANİMASYONU YOK, bilerek. İçeriğin yüksekliği önceden bilinmediği
     için `max-height` ile animasyon ya içeriği kırpar ya da abartılı bir tavan
     ister; ikisi de daha önce bu projede sorun çıkardı (Arama.jsx'teki sonuç
     çekmecesinde 2000px sınırı uzun listeleri kesiyordu). Onun yerine içerik
     açılırken kısa bir opaklık + kayma geçişi var; ölçüye hiç dokunulmuyor.
   • İÇERİK KAPALIYKEN HİÇ ÇİZİLMİYOR (`{acik && children}`). Böylece kapalı
     bölümlerdeki efektler/ölçümler de çalışmıyor — panel hafif kalıyor.
   • Kapsayıcı `AltSayfa` her render'da kaydırılabilirliği yeniden ölçtüğü için
     açılıp kapanma onun sürükleme davranışını bozmaz; burada ek iş gerekmiyor.
   ═══════════════════════════════════════════════════════════════════════════ */

import { ChevronLeft, ChevronRight } from "lucide-react"
import CekmeceOku from "./CekmeceOku"
import { SayfaKosesi, Kandil } from "./HoverSus"

/* KİTAP KİPİ (18 Aralık 2026) — ana menü Ayarlar'ında akordiyonda birden çok çekmecenin
   alt alta açılması karışık duruyordu. `kitap` verilince bölümler bir fihrist gibi
   listeleniyor; birine girilince öbürleri gizleniyor, bölüm yeni bir sayfa gibi açılıyor
   ve başlığı (geri düğmesiyle) üste yapışıyor. İçerideki alt çekmeceler (ör. Veriler)
   eskisi gibi akordiyon kalıyor. kitap = { gizli, ust, sira, kenar } — ust: geri düğmesinin adı; kenar: yapışkan
   başlığın panel kenarına uzanması (px). */
const KITAP_STIL = `
@keyframes kt-sayfa { from { opacity: 0; transform: perspective(1100px) rotateY(-9deg) translateX(22px) } to { opacity: 1; transform: none } }
@keyframes kt-fihrist { from { opacity: 0; transform: translateX(-12px) } to { opacity: 1; transform: none } }
.kt-sayfa { animation: kt-sayfa .26s cubic-bezier(.2,.7,.3,1); transform-origin: left center }
.kt-satir { animation: kt-fihrist .2s ease both }
.kt-satir:hover { background: var(--kt-uzeri) }
.kt-satir:active { transform: scale(.985) }
.kt-geri:hover { background: var(--kt-uzeri) }
@media (prefers-reduced-motion: reduce) { .kt-sayfa, .kt-satir { animation: none } }
`

function KitapSatiri({ theme, Ikon, baslik, ozet, onAc, sira }) {
  return (
    <button
      className="kt-satir"
      onClick={onAc}
      aria-expanded={false}
      style={{
        "--kt-uzeri": `${theme.accent}0d`,
        animationDelay: `${Math.min(sira || 0, 10) * 18}ms`,
        width: "100%", display: "flex", alignItems: "center", gap: "12px",
        padding: "11px 6px", margin: 0, background: "none", border: "none",
        borderBottom: `1px solid ${theme.border}`, borderRadius: 0,
        cursor: "pointer", fontFamily: "inherit", textAlign: "left", color: theme.text,
        transition: "background .15s ease, transform .1s ease",
      }}
    >
      {Ikon && (
        <span aria-hidden="true" style={{
          width: "32px", height: "32px", borderRadius: "10px", flexShrink: 0,
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          background: `${theme.accent}14`, color: theme.accent,
          boxShadow: `inset 0 0 0 1px ${theme.accent}22`,
        }}><Ikon size={15} /></span>
      )}
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "2px" }}>
        <span style={{ fontSize: "14.5px", fontWeight: 500 }}>{baslik}</span>
        {ozet && (
          <span style={{
            fontSize: "11.5px", color: theme.textSecondary,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>{ozet}</span>
        )}
      </span>
      <ChevronRight size={16} aria-hidden="true" className="vk-cok" data-acik="0" style={{ flexShrink: 0, color: theme.textSecondary, opacity: 0.7 }} />
      <SayfaKosesi renk={theme.accent} zemin={theme.background} />
    </button>
  )
}

// Bölüm sayfasının başı: geri · simge + başlık · süs çizgisi. Kaydırırken üstte kalır.
function KitapBasligi({ theme, Ikon, baslik, ust, onAc, kenar = 20 }) {
  const cizgi = (yon) => ({
    flex: 1, height: "1px",
    background: `linear-gradient(to ${yon}, transparent, ${theme.accent}66)`,
  })
  return (
    <div style={{
      position: "sticky", top: 0, zIndex: 2,
      margin: `0 -${kenar}px`, padding: `2px ${kenar}px 8px`,
      background: theme.surface,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "6px", minHeight: "40px" }}>
        <button
          className="kt-geri"
          onClick={onAc}
          aria-label={`${ust || "Geri"} listesine dön`}
          title={ust ? `${ust} listesine dön` : "Geri"}
          style={{
            "--kt-uzeri": `${theme.accent}14`,
            display: "inline-flex", alignItems: "center", gap: "2px",
            padding: "6px 10px 6px 4px", margin: 0, border: "none", borderRadius: "999px",
            background: "none", color: theme.textSecondary, cursor: "pointer",
            fontFamily: "inherit", fontSize: "12.5px", flexShrink: 0,
            transition: "background .15s ease",
          }}
        >
          <ChevronLeft size={18} />
          {ust}
          <Kandil renk={theme.accent} />
        </button>
        <button
          onClick={onAc}
          aria-expanded={true}
          style={{
            flex: 1, minWidth: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
            padding: "6px 0", margin: 0, border: "none", background: "none", cursor: "pointer",
            fontFamily: "inherit", color: theme.accent,
          }}
        >
          {Ikon && <Ikon size={16} style={{ flexShrink: 0 }} />}
          <span style={{ fontSize: "16px", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{baslik}</span>
        </button>
        {/* Başlık ortada kalsın diye geri düğmesi kadar boşluk (görünmez) */}
        <span aria-hidden="true" style={{ visibility: "hidden", display: "inline-flex", alignItems: "center", gap: "2px", padding: "6px 10px 6px 4px", fontSize: "12.5px", flexShrink: 0 }}>
          <ChevronLeft size={18} />{ust}
        </span>
      </div>
      <div aria-hidden="true" style={{ display: "flex", alignItems: "center", gap: "8px", padding: "0 18px" }}>
        <span style={cizgi("right")} />
        <span style={{ width: "6px", height: "6px", transform: "rotate(45deg)", background: theme.accent, opacity: 0.75, flexShrink: 0 }} />
        <span style={cizgi("left")} />
      </div>
    </div>
  )
}

// stil / className (11 Kasım 2026): yatay Ayarlar'da açılan bölüm öne alınıyor (order), Navbar verir
export default function Katlanir({ theme, ikon: Ikon, baslik, ozet, acik, onAc, children, stil, className, kitap }) {
  if (kitap) {
    if (kitap.gizli) return null
    if (!acik) return <><style>{KITAP_STIL}</style><KitapSatiri theme={theme} Ikon={Ikon} baslik={baslik} ozet={ozet} onAc={onAc} sira={kitap.sira} /></>
    return (
      <div className="kt-sayfa" style={stil}>
        <style>{KITAP_STIL}</style>
        <KitapBasligi theme={theme} Ikon={Ikon} baslik={baslik} ust={kitap.ust} onAc={onAc} kenar={kitap.kenar} />
        <div style={{ padding: "10px 2px 14px" }}>{children}</div>
      </div>
    )
  }
  return (
    <div className={className} style={{ borderBottom: `1px solid ${theme.border}`, ...stil }}>
      <button
        onClick={onAc}
        aria-expanded={acik}
        style={{
          width: "100%", display: "flex", alignItems: "center", gap: "9px",
          padding: "13px 4px", background: "none", border: "none",
          cursor: "pointer", fontFamily: "inherit", textAlign: "left",
          color: acik ? theme.accent : theme.text,
        }}
      >
        {Ikon && <Ikon size={14} style={{ flexShrink: 0, opacity: 0.8 }} />}
        <span style={{ flex: 1, minWidth: 0, fontSize: "14px", fontWeight: 500 }}>
          {baslik}
        </span>
        {ozet && (
          <span style={{
            flexShrink: 0, fontSize: "11px", color: theme.textSecondary,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            maxWidth: "45%",
          }}>{ozet}</span>
        )}
        <CekmeceOku acik={acik} theme={theme} boyut={16} />
      </button>

      {acik && (
        <div className="katlanir-ic" style={{ padding: "0 2px 14px" }}>
          {children}
        </div>
      )}

      <style>{`
        @keyframes katlanir-ac { from { opacity: 0; transform: translateY(-4px) } to { opacity: 1; transform: none } }
        .katlanir-ic { animation: katlanir-ac 0.18s ease }
      `}</style>
    </div>
  )
}
