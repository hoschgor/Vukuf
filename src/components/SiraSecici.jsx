/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — SIRA SEÇİCİ (sûre menüsü ve içindekiler için küçük, sade seçici)
   src/components/SiraSecici.jsx

   15 Ekim 2026. Tek satır: soluk "Sıra" etiketi + üç küçük çip + (olağan sıradan
   farklıysa) "Sıfırla". Sıfırla onay İSTEMEZ — tek dokunuşla olağan sıraya döner.
   İsteğe bağlı `not`: seçili sıranın altında tek satırlık soluk açıklama.
   İsteğe bağlı `basaAl`: seçilen çip kayarak en sola gelir; çipler sığmazsa şerit yana kayar, "Sıra"
   etiketi yazılmaz, "Sıfırla" simge olur (dar menüde dört seçenek sığsın).
   ═══════════════════════════════════════════════════════════════════════════ */

import { useLayoutEffect, useRef } from "react"
import { RotateCcw } from "lucide-react"
import SecimSusu, { secimCerceve } from "./SecimSusu"

export default function SiraSecici({ theme, secenekler, deger, varsayilan, onSec, olcek = 1, not, basaAl = false }) {
  const ac = theme.accent
  const serit = useRef(null), cipler = useRef({}), yerler = useRef(null)
  const sirali = basaAl ? [...secenekler].sort((a, b) => (b.id === deger) - (a.id === deger)) : secenekler
  // Çiplerin eski ve yeni yeri ölçülüp aradaki yol kayarak alınır
  useLayoutEffect(() => {
    if (!basaAl || !serit.current) return
    const eski = yerler.current
    serit.current.scrollLeft = 0
    yerler.current = Object.fromEntries(Object.entries(cipler.current).filter(([, e]) => e).map(([k, e]) => [k, e.offsetLeft]))
    if (!eski || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    for (const [k, x] of Object.entries(yerler.current)) {
      const fark = (eski[k] ?? x) - x
      if (Math.abs(fark) > 1) cipler.current[k].animate?.([`translateX(${fark}px)`, "none"].map(transform => ({ transform, zIndex: k === deger ? 2 : 1, ...(k === deger ? { background: theme.surface } : null) })), { duration: 380, easing: "cubic-bezier(.3,.8,.3,1)" })
    }
  }, [deger, basaAl, olcek, secenekler.length])   // eslint-disable-line react-hooks/exhaustive-deps
  const sec = (id) => {
    // Şerit kaydırılmışken seçilirse animasyon görünen yerden başlar
    const kay = serit.current?.scrollLeft || 0
    if (basaAl && kay && yerler.current) for (const k in yerler.current) yerler.current[k] -= kay
    onSec(id)
  }
  const px = (n) => `${Math.round(n * olcek)}px`
  return (
    <div style={{ padding: `${px(7)} ${px(10)} ${px(8)}`, borderBottom: `1px solid ${theme.border}` }}>
      <div role="radiogroup" aria-label="Sıralama" style={{ display: "flex", alignItems: "center", gap: px(6) }}>
        {!basaAl && <span style={{ fontSize: px(10.5), color: theme.textSecondary, marginRight: px(2), flexShrink: 0 }}>Sıra</span>}
        {/* basaAl: kayan şerit; iç boşluk seçili çipin filizi kırpılmasın diye */}
        <div ref={serit} style={basaAl ? { position: "relative", flex: 1, minWidth: 0, overflowX: "auto", overflowY: "hidden", scrollbarWidth: "none", padding: "9px", margin: "-9px 0 -9px -9px", overscrollBehaviorX: "contain",
          maskImage: "linear-gradient(to right, #000 calc(100% - 12px), transparent)", WebkitMaskImage: "linear-gradient(to right, #000 calc(100% - 12px), transparent)" } : { minWidth: 0 }}>
        <div style={{
          ...(basaAl ? { width: "max-content" } : null),
          display: "flex", gap: "2px", padding: "2px", borderRadius: "999px",
          background: `${ac}10`, border: `1px solid ${ac}22`, minWidth: 0,
        }}>
          {sirali.map(s => {
            const secili = s.id === deger
            return (
              <button key={s.id} ref={e => { cipler.current[s.id] = e }} role="radio" aria-checked={secili} onClick={() => sec(s.id)}
                title={s.ipucu || undefined}
                style={{
                  padding: `${px(3)} ${px(10)}`, borderRadius: "999px", border: "none", cursor: "pointer",
                  fontFamily: "inherit", fontSize: px(11), fontWeight: secili ? 700 : 500, whiteSpace: "nowrap",
                  background: "transparent", color: secili ? ac : theme.textSecondary,
                  transition: "background .15s, color .15s",
                  ...secimCerceve(theme, secili),
                }}><SecimSusu sec={secili} theme={theme} dal={false} />{s.ad}</button>
            )
          })}
        </div>
        </div>
        {deger !== varsayilan && (
          <button onClick={() => sec(varsayilan)} title="Olağan sıraya dön" aria-label="Olağan sıraya dön"
            style={{
              marginLeft: "auto", background: "none", border: "none", cursor: "pointer", flexShrink: 0,
              fontFamily: "inherit", fontSize: px(11), color: theme.textSecondary, padding: `${px(2)} ${px(2)}`,
            }}>{basaAl ? <RotateCcw size={Math.round(14 * olcek)} style={{ display: "block" }} /> : "Sıfırla"}</button>
        )}
      </div>
      {not && (
        <div style={{ fontSize: px(10), color: theme.textSecondary, opacity: 0.85, marginTop: px(5), lineHeight: 1.4 }}>{not}</div>
      )}
    </div>
  )
}
