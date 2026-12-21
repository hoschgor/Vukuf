/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — AYAR KARTI ve ELMAS ÇİZGİ (21 Aralık 2026)
   src/components/AyarKarti.jsx

   "Altta bilgi şeridi" ve Gezinme ayarları iç içe anahtarlar, sol çizgili girintiler ve
   sarılan süre hapları yüzünden panelde aykırı duruyordu. Yerine:
     • AyarKarti — solda ayarın küçük önizlemesi (şerit, düğme), başlık, tek satır açıklama ve
       anahtar; açıkken altında, ortasında elmas olan ince ayırıcıdan sonra ayrıntı.
     • ElmasCizgi — seçenekler tek çizgi üstünde elmas işaretler; seçili olan büyük ve dolu.
       Birbirine bağlı anahtar + seçim (ör. "Kendiliğinden kaybolsun" + süre) tek sıraya iner.
   ═══════════════════════════════════════════════════════════════════════════ */

import IosSwitch from "./IosSwitch"
import { rafPaleti } from "./rafGorselleri"

export function AyarKarti({ theme, onizleme, baslik, aciklama, acik, onDegis, yazi = 13, altYazi = 11, children }) {
  const ac = theme.accent
  return (
    <div style={{
      border: `1px solid ${ac}${acik ? "33" : "1f"}`, borderRadius: "12px",
      background: `${ac}${acik ? "08" : "03"}`, transition: "background .2s ease, border-color .2s ease",
      overflow: "hidden",
    }}>
      <div onClick={() => onDegis(!acik)} role="switch" aria-checked={acik} style={{
        display: "flex", alignItems: "center", gap: "10px", padding: "9px 10px", cursor: "pointer",
      }}>
        {onizleme && (
          <span aria-hidden="true" style={{
            width: "38px", height: "30px", flexShrink: 0, borderRadius: "8px", position: "relative",
            border: `1px solid ${ac}30`, background: theme.background, overflow: "hidden",
            opacity: acik ? 1 : 0.55, transition: "opacity .2s ease",
          }}>{onizleme}</span>
        )}
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: "block", fontSize: `${yazi}px`, fontWeight: 600, color: theme.text }}>{baslik}</span>
          {aciklama && <span style={{ display: "block", fontSize: `${altYazi}px`, color: theme.textSecondary, lineHeight: 1.35, marginTop: "1px" }}>{aciklama}</span>}
        </span>
        <IosSwitch acik={acik} theme={theme} boyut={0.78} />
      </div>
      {acik && children && (
        <div style={{ padding: "0 10px 10px" }}>
          <div aria-hidden="true" style={{ display: "flex", alignItems: "center", gap: "6px", margin: "0 6px 8px" }}>
            <span style={{ flex: 1, height: "1px", background: `linear-gradient(to right, transparent, ${ac}44)` }} />
            <span style={{ width: "5px", height: "5px", transform: "rotate(45deg)", background: ac, opacity: 0.6 }} />
            <span style={{ flex: 1, height: "1px", background: `linear-gradient(to left, transparent, ${ac}44)` }} />
          </div>
          {children}
        </div>
      )}
    </div>
  )
}

/** secenekler: [{ id, ad }] · etiket: çizginin üstündeki küçük başlık (isteğe bağlı) */
export function ElmasCizgi({ theme, etiket, secenekler, secili, onSec, yazi = 11 }) {
  const ac = theme.accent
  const altin = rafPaleti(theme).gold
  const yarim = `${50 / secenekler.length}%`
  return (
    <div>
      {etiket && <div style={{ fontSize: `${yazi - 0.5}px`, letterSpacing: "0.08em", color: theme.textSecondary, margin: "0 2px 4px" }}>{etiket}</div>}
      <div role="radiogroup" aria-label={etiket} style={{ position: "relative", display: "flex" }}>
        {/* İşaretleri birleştiren çizgi: ilk ve son işaretin ortası arası */}
        <span aria-hidden="true" style={{
          position: "absolute", top: "11px", left: yarim, right: yarim, height: "1px",
          background: `linear-gradient(to right, ${ac}33, ${ac}77, ${ac}33)`,
        }} />
        {secenekler.map(s => {
          const sec = s.id === secili
          return (
            <button key={s.id} role="radio" aria-checked={sec} onClick={() => onSec(s.id)} style={{
              flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: "5px",
              padding: "4px 0 2px", margin: 0, border: "none", background: "none", cursor: "pointer", fontFamily: "inherit",
              position: "relative",
            }}>
              <span style={{ height: "14px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{
                  width: sec ? "11px" : "7px", height: sec ? "11px" : "7px", transform: "rotate(45deg)",
                  background: sec ? ac : theme.surface, border: `1px solid ${sec ? ac : `${ac}88`}`,
                  boxShadow: sec ? `0 0 0 2px ${theme.surface}, 0 0 0 3px ${altin}` : "none",
                  transition: "all .2s ease",
                }} />
              </span>
              <span style={{
                fontSize: `${yazi}px`, lineHeight: 1.2, whiteSpace: "nowrap", maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis",
                color: sec ? ac : theme.textSecondary, fontWeight: sec ? 700 : 500,
              }}>{s.ad}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ── ÖNİZLEMELER (kartın solundaki küçük ekran) ─────────────────────────── */
export function SeritOnizleme({ theme }) {
  const ac = theme.accent
  return (
    <>
      {[7, 12, 17].map(y => <span key={y} style={{ position: "absolute", left: "6px", right: "6px", top: `${y - 3}px`, height: "1.5px", borderRadius: "1px", background: `${theme.text}22` }} />)}
      <span style={{
        position: "absolute", left: "7px", right: "7px", bottom: "3px", height: "6px", borderRadius: "999px",
        border: `1px solid ${ac}88`, background: theme.surface, display: "flex", alignItems: "center", justifyContent: "center", gap: "2.5px",
      }}>
        {[0, 1, 2].map(i => <span key={i} style={{ width: "2px", height: "2px", borderRadius: "50%", background: ac }} />)}
      </span>
    </>
  )
}
export function HapOnizleme({ theme, Ikon }) {
  const ac = theme.accent
  return (
    <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{
        display: "inline-flex", alignItems: "center", gap: "2px", padding: "2px 6px", borderRadius: "999px",
        border: `1px solid ${ac}88`, background: theme.surface, color: ac,
      }}>
        {Ikon && <Ikon size={10} />}
        <span style={{ width: "9px", height: "2px", borderRadius: "1px", background: `${ac}88` }} />
      </span>
    </span>
  )
}
