/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — EKSTRALAR ORTAK KART (açılır bölüm), düğme biçimi
   src/components/EkstraKart.jsx

   4 Kasım 2026: Ekstralar.jsx'ten ayrıldı — Namaz & Hatim takibi
   (components/NamazHatimTakibi.jsx) de aynı kartı kullanıyor.
   ═══════════════════════════════════════════════════════════════════════════ */

import { useCallback, useState } from "react"
import { ChevronDown } from "lucide-react"
import DalCerceve from "./DalCerceve"
import { dalSeridi, DAL_ORAN } from "../data/okunanDal"
import CekmeceOku from "./CekmeceOku"

// ── AÇILIR BÖLÜMLER ──────────────────────────────────────────────────────────
// Hangi kartın açık olduğu cihazda saklanır; başlangıçta yalnız Namaz Vakitleri açık.
export const BOLUM_ANAHTAR = "vukuf-ekstralar-bolumler"
const VARSAYILAN_ACIK = { namaz: true }
const bolumleriOku = () => { try { return JSON.parse(localStorage.getItem(BOLUM_ANAHTAR) || "{}") || {} } catch { return {} } }
export function useBolum(id) {
  const [acik, setAcik] = useState(() => { const m = bolumleriOku(); return id in m ? !!m[id] : !!VARSAYILAN_ACIK[id] })
  const degis = useCallback(() => {
    setAcik(a => {
      const y = !a
      try { const m = bolumleriOku(); m[id] = y; localStorage.setItem(BOLUM_ANAHTAR, JSON.stringify(m)) } catch { /* yoksay */ }
      return y
    })
  }, [id])
  return [acik, degis]
}

// ── ORTAK KART ───────────────────────────────────────────────────────────────
// `bolum` = [acik, degis] verilirse başlık dokunulabilir olur, içerik yalnız açıkken çizilir.
// `ozet`: kapalıyken başlığın altında görünen kısa bilgi (verilmezse `alt`).
/* AÇIK KART BAŞLIĞI — sade; üç düzen (duzen):
   "orta": kitaptaki bölüm başlığı gibi ortalı, iki yanında kısa dal (başlık ve alt yazı kısaysa)
   "sade": solda simge, başlık ve alt yazı; altında ince dal ayracı (yazı uzunsa)
   "etiket": başlık çerçevenin üst kenarına oturan küçük levha (Yardım konuları)
   Verilmezse yazı uzunluğuna göre "orta" ya da "sade" seçilir. Kenarı dolaşan dal: DalCerceve. */
const ORTA_BASLIK_EN_COK = 24, ORTA_ALT_EN_COK = 44
const dalSerit = (renk, theme, en) => {
  const boy = Math.max(4, Math.round(en / DAL_ORAN))
  return { height: `${boy}px`, background: `url("${dalSeridi(renk, theme.background, theme.text, 1)}") 0 0 / ${en}px ${boy}px repeat-x` }
}

// sus / ozet: kapalı satır ve eski çağrılar için (açık başlıkta silüet kullanılmıyor)
export function Kart({ theme, Ikon, baslik, alt, ozet, bolum, duzen, children }) {
  const acilir = !!bolum
  const acik = acilir ? bolum[0] : true
  const altMetin = acik ? alt : (ozet ?? alt)
  const ac = theme.accent
  /* KAPALI KART (24 Kasım 2026): yan menü satırı gibi sade — çerçevesiz, düz simge, başlık ve
     kısa özet, sade ok. Süslü görünüm (pafta, şemse, çiçek dalı) yalnız açık kartta. */
  if (acilir && !acik) {
    return (
      <section style={{ margin: "0 0 2px" }}>
        <h2 style={{ margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>
          <button onClick={bolum[1]} aria-expanded={false} className="vk-kart-satir"
            style={{
              width: "100%", display: "flex", alignItems: "center", gap: "16px", padding: "9px 10px", margin: 0,
              background: "none", border: "none", borderRadius: "10px", cursor: "pointer", textAlign: "left",
              fontFamily: "inherit", color: theme.text, "--vk-satir-zemin": `${theme.text}0d`,
            }}>
            <Ikon size={22} strokeWidth={1.8} color={theme.text} style={{ flexShrink: 0 }} />
            <span style={{ minWidth: 0, flex: 1, display: "block" }}>
              <span style={{ display: "block", fontSize: "15px", fontWeight: 500, color: theme.text }}>{baslik}</span>
              {altMetin && (
                <span style={{ display: "block", fontSize: "11.5px", color: theme.textSecondary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginTop: "1px" }}>{altMetin}</span>
              )}
            </span>
            <ChevronDown size={18} color={theme.textSecondary} aria-hidden="true" style={{ flexShrink: 0 }} />
          </button>
        </h2>
        <style>{`.vk-kart-satir:hover, .vk-kart-satir:focus-visible { background: var(--vk-satir-zemin) !important; outline: none }`}</style>
      </section>
    )
  }

  const tur = duzen || (String(baslik || "").length <= ORTA_BASLIK_EN_COK && String(altMetin || "").length <= ORTA_ALT_EN_COK ? "orta" : "sade")
  const ok = acilir && (
    <span aria-hidden="true" style={{ width: "28px", height: "28px", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <CekmeceOku acik theme={theme} boyut={18} />
    </span>
  )
  const altYazi = altMetin && (
    <span style={{ display: "block", fontSize: "12px", marginTop: "2px", color: theme.textSecondary, lineHeight: 1.4 }}>{altMetin}</span>
  )
  let baslikIci, ustBosluk = "12px 0 16px"
  if (tur === "orta") {
    baslikIci = (
      <span style={{ position: "relative", display: "block", width: "100%", textAlign: "center", padding: "12px 38px 6px" }}>
        {ok && <span style={{ position: "absolute", right: "8px", top: "10px" }}>{ok}</span>}
        <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
          <span aria-hidden="true" style={{ flex: "0 1 50px", minWidth: 0, ...dalSerit(ac, theme, 150), transform: "scaleX(-1)" }} />
          <Ikon size={18} color={ac} strokeWidth={1.9} style={{ flexShrink: 0 }} />
          <span style={{ fontSize: "16.5px", fontWeight: 700, color: acilir ? ac : theme.text, lineHeight: 1.3, whiteSpace: "nowrap" }}>{baslik}</span>
          <span aria-hidden="true" style={{ flex: "0 1 50px", minWidth: 0, ...dalSerit(ac, theme, 150) }} />
        </span>
        {altYazi}
      </span>
    )
  } else if (tur === "etiket") {
    ustBosluk = "26px 0 16px"
    baslikIci = (
      <>
        <span style={{
          position: "absolute", left: "14px", top: "-17px", zIndex: 3, maxWidth: "calc(100% - 28px)",
          display: "flex", alignItems: "center", gap: "8px", padding: "5px 13px 5px 10px", borderRadius: "999px",
          background: theme.surface, border: `1px solid ${ac}55`, boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
        }}>
          <Ikon size={16} color={ac} strokeWidth={1.9} style={{ flexShrink: 0 }} />
          <span style={{ fontSize: "14.5px", fontWeight: 700, color: acilir ? ac : theme.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{baslik}</span>
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%", padding: "20px 8px 2px 12px" }}>
          <span style={{ flex: 1, minWidth: 0 }}>{altYazi}</span>{ok}
        </span>
      </>
    )
  } else {
    baslikIci = (
      <span style={{ display: "block", width: "100%" }}>
        <span style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 8px 9px 12px" }}>
          <Ikon size={24} color={ac} strokeWidth={1.8} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "block", fontSize: "16px", fontWeight: 700, color: acilir ? ac : theme.text, lineHeight: 1.3 }}>{baslik}</span>
            {altYazi}
          </span>
          {ok}
        </span>
        <span aria-hidden="true" style={{ display: "block", margin: "0 12px", ...dalSerit(ac, theme, 220) }} />
      </span>
    )
  }
  const baslikStil = {
    position: tur === "etiket" ? "static" : "relative", width: "100%", display: "flex", alignItems: "center", padding: 0, margin: 0,
    borderRadius: "15px", textAlign: "left", fontFamily: "inherit", color: "inherit", background: "transparent", border: "none",
  }
  return (
    <section style={{
      position: "relative", background: theme.surface, border: "1px solid transparent", borderRadius: "18px",
      padding: "3px", margin: acilir ? ustBosluk : "4px 0 18px",
      boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
    }}>
      {/* Çerçeve: düz çizgiler yerine kenarı dolaşan dal */}
      <DalCerceve yaricap={18} tohum={String(baslik || "").length} />
      {acilir ? (
        <h2 style={{ margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>
          <button onClick={bolum[1]} aria-expanded={acik} style={{ ...baslikStil, cursor: "pointer" }}>
            {baslikIci}
          </button>
        </h2>
      ) : (
        <div style={baslikStil}>{baslikIci}</div>
      )}
      {acik && <div style={{ padding: "10px 11px 11px" }}>{children}</div>}
    </section>
  )
}
export const dugmeStil = (theme, birincil) => ({
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px",
  padding: "9px 14px", borderRadius: "10px", fontFamily: "inherit", fontSize: "13px", fontWeight: 600,
  cursor: "pointer", textDecoration: "none",
  border: `1px solid ${birincil ? theme.accent : theme.border}`,
  background: birincil ? theme.accent : "transparent", color: birincil ? "#fff" : theme.text,
})

