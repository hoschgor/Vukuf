/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — ANA MENÜNÜN YERİ VE SAYFA GEÇİŞİ (Ayarlar → Ana menü)
   src/components/SayfaMenusuAyari.jsx
   ═══════════════════════════════════════════════════════════════════════════ */
import SecimSusu, { secimCerceve } from "./SecimSusu"
import IosSwitch from "./IosSwitch"
import { useSayfaMenusu, sayfaMenusuYaz } from "../data/sayfaMenusu"

const KONUMLAR = [
  ["yan", "Yan menü", "Üstteki menü düğmesiyle açılır"],
  ["alt", "Altta", "Sayfalar alttaki çubukta"],
  ["sol", "Solda", "Sayfalar soldaki çubukta"],
]
const GECISLER = [
  ["cevir", "Sayfa çevirme", "Kitap sayfası gibi"],
  ["yigin", "Yığından", "Yeni sayfa yığından gelir"],
  ["kisa", "Kısa", "Seçince menü kapanır"],
  ["klasik", "Klasik", "Eski düz yan menü"],
  ["yok", "Kapalı", "Animasyonsuz geçiş"],
]

export const sayfaMenusuOzeti = (m) =>
  `${KONUMLAR.find(k => k[0] === m.konum)?.[1] || ""} · ${GECISLER.find(g => g[0] === m.gecis)?.[1].toLocaleLowerCase("tr") || ""}`

export default function SayfaMenusuAyari({ theme }) {
  const m = useSayfaMenusu()
  const grup = (baslik, secenekler, deger, alan) => (
    <div style={{ margin: "4px 4px 12px" }}>
      <div style={{ fontSize: "11px", letterSpacing: "1.2px", textTransform: "uppercase", color: theme.textSecondary, margin: "0 0 6px 2px" }}>{baslik}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
        {secenekler.map(([k, ad, aciklama]) => {
          const sec = deger === k
          return (
            <button key={k} onClick={() => sayfaMenusuYaz({ [alan]: k })} aria-pressed={sec} style={{
              flex: "1 1 30%", minWidth: "88px", padding: "7px 8px", borderRadius: "9px", fontFamily: "inherit", cursor: "pointer", textAlign: "left",
              border: `1px solid ${sec ? theme.accent : theme.border}`, background: sec ? `${theme.accent}14` : "transparent",
              ...secimCerceve(theme, sec),
            }}>
              <SecimSusu sec={sec} theme={theme} />
              <span style={{ display: "block", fontSize: "12.5px", fontWeight: sec ? 700 : 500, color: sec ? theme.accent : theme.text }}>{ad}</span>
              <span style={{ display: "block", fontSize: "10.5px", color: theme.textSecondary, lineHeight: 1.35, marginTop: "2px" }}>{aciklama}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
  return (
    <>
      {grup("Menünün yeri", KONUMLAR, m.konum, "konum")}
      {m.konum !== "yan" && (
        <div style={{ fontSize: "12px", color: theme.textSecondary, lineHeight: 1.5, margin: "-4px 6px 12px" }}>
          Sığmayan sayfalar için çubuğun içi parmakla kaydırılabilir. Çubuk yarım saniye basılı tutulup sürüklenerek alttan sola ya da soldan alta taşınabilir.{m.konum === "alt" && " Altta iken sayfada sola kaydırınca sonraki, sağa kaydırınca önceki sayfaya geçilir."}
        </div>
      )}
      {grup("Sayfa geçişi", GECISLER, m.gecis, "gecis")}
      {/* Kısa ve Klasik zaten kapanır; çubuklarda yan menü yok */}
      {m.konum === "yan" && m.gecis !== "kisa" && m.gecis !== "klasik" && (
        <div role="button" aria-pressed={m.kapan} onClick={() => sayfaMenusuYaz({ kapan: !m.kapan })}
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "14px", padding: "4px 6px 12px", cursor: "pointer" }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: "15px", color: theme.text, fontWeight: 500 }}>Sayfa seçilince menü kapansın</div>
            <div style={{ fontSize: "12px", color: theme.textSecondary, marginTop: "2px" }}>
              {m.kapan ? "Geçiş bitince menü kendiliğinden kapanır, sayfa tam ekrana döner." : "Menü açık kalır; başka sayfalara da bakılabilir."}
            </div>
          </div>
          <IosSwitch acik={m.kapan} theme={theme} />
        </div>
      )}
    </>
  )
}
