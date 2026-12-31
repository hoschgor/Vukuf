/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — AÇILIŞ SAHNESİ (tam ekran)
   src/components/AcilisSahnesi.jsx

   Tuval + motor (data/acilisSahnesi.js). Tam sürümde ağacın dalları ekran kenarlarına uzanırken giriş çerçevesi
   (cetvel, köşebent, dallar) çizilir, kitap söner, rozet öne gelir: son kare eski giriş ekranının aynısıdır
   (çerçeve + 172 px rozet). Dokununca geçilir.
   Renkler temadan (zemin, vurgu); yalnız kitabın kendi renkleri sabit.
   WebGL2 yoksa onBitti(false) çağrılır; App eski giriş ekranına döner.
   ═══════════════════════════════════════════════════════════════════════════ */
import { useEffect, useRef, useState } from "react"
import { acilisMotoru } from "../data/acilisSahnesi"
import GirisCercevesi from "./GirisCercevesi"
import MushafYukleniyorRozeti from "./MushafYukleniyorRozeti"
import { useApp } from "../AppContext"

function rgb(renk, yedek) {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((renk || "").trim())
  if (m) { let h = m[1]; if (h.length === 3) h = h.split("").map(c => c + c).join(""); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)) }
  const r = /rgba?\(([^)]+)\)/.exec(renk || "")
  if (r) return r[1].split(",").slice(0, 3).map(v => parseFloat(v))
  return yedek
}
const ROZET = 172   // eski giriş ekranındaki boy

export default function AcilisSahnesi({ kisa = false, onBitti }) {
  const { theme } = useApp()
  const renkler = useRef(null)
  renkler.current = { zemin: rgb(theme.background, [243, 234, 215]), vurgu: rgb(theme.accent, [139, 94, 60]) }
  const tuval = useRef(null)
  const motor = useRef(null)
  const [cerceve, setCerceve] = useState(false)
  const [rozet, setRozet] = useState(false)
  const bitir = useRef(onBitti); bitir.current = onBitti

  useEffect(() => {
    const c = tuval.current
    let iptal = false
    const basla = () => {
      if (iptal) return
      motor.current = acilisMotoru(c, {
        kisa,
        ...renkler.current,
        olay: (ad) => {
          if (ad === "cerceve") setCerceve(true)
          else if (ad === "rozet") setRozet(true)
          else if (ad === "bitti") bitir.current?.(true)
        },
      })
      if (!motor.current) bitir.current?.(false)
      else window.__vukufAcilis = motor.current
    }
    // Harf atlası Vukuf yazı tipiyle çizilir; yazı tipi en çok 600 ms beklenir
    const yaziTipi = document.fonts?.load ? Promise.race([document.fonts.load("40px Vukuf"), new Promise(r => setTimeout(r, 600))]) : Promise.resolve()
    yaziTipi.then(basla, basla)
    return () => { iptal = true; motor.current?.durdur(); motor.current = null }
  }, [kisa])

  const boy = ROZET
  return (
    <div style={{ position: "fixed", inset: 0, background: theme.background }}>
      <canvas ref={tuval} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
      {cerceve && (
        <div style={{ position: "fixed", inset: 0, pointerEvents: "none" }}>
          <GirisCercevesi ac={theme.accent} />
        </div>
      )}
      <div style={{
        position: "absolute", left: "50%", top: "50%", width: boy, height: boy,
        marginLeft: -boy / 2, marginTop: -boy / 2, pointerEvents: "none",
        opacity: rozet ? 1 : 0, transform: rozet ? "scale(1)" : "scale(0.45)",
        transition: "opacity 0.8s ease, transform 1.1s cubic-bezier(.22,.61,.36,1)",
      }}>
        {rozet && <MushafYukleniyorRozeti size={boy} ac={theme.accent} halka={false} don />}
      </div>
    </div>
  )
}
