/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — AÇILIŞ SAHNESİ (tam ekran)
   src/components/AcilisSahnesi.jsx

   Tuval + motor (data/acilisSahnesi.js). Asıl giriş çizimi (çerçeve + 172 px rozet) baştan görünmez durur; noktaları
   motora hedef olur (data/acilisHedef.js), zerreler üstüne inince belirir. Son kare eski giriş ekranının aynısıdır.
   Dokununca geçilir.
   Renkler temadan (zemin, vurgu); yalnız kitabın kendi renkleri sabit.
   WebGL2 yoksa onBitti(false) çağrılır; App eski giriş ekranına döner.
   ═══════════════════════════════════════════════════════════════════════════ */
import { useEffect, useRef, useState } from "react"
import { acilisMotoru, BITIS } from "../data/acilisSahnesi"
import { hedefOrnekle } from "../data/acilisHedef"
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
/* Her açılışta bitişlerden biri rastgele gelir (kitap galaksiye çözülür ya da satırlar çerçeveyi çizer) */
const rastgeleBitis = () => { const l = Object.keys(BITIS); return l[Math.floor(Math.random() * l.length)] }

const ROZET = 172   // eski giriş ekranındaki boy

/* Asıl giriş çizimi: rozetin halkası ancak görünür olunca dönmeye başlar (zerreler duran hâline iner) */
export function GirisCizimi({ kapRef, ac }) {
  return (
    <div ref={kapRef} className="vk-acilis-ortu" style={{ position: "absolute", inset: 0, opacity: 0, pointerEvents: "none" }}>
      <style>{`.vk-acilis-ortu:not([data-tam]) .vk-rozet-don { animation-play-state: paused; }`}</style>
      <GirisCercevesi ac={ac} canli={false} />
      <div data-acilis-rozet style={{ position: "absolute", left: "50%", top: "50%", width: ROZET, height: ROZET, marginLeft: -ROZET / 2, marginTop: -ROZET / 2 }}>
        <MushafYukleniyorRozeti size={ROZET} ac={ac} halka={false} don />
      </div>
    </div>
  )
}
export function ortuYaz(kap, o) {
  if (!kap) return
  kap.style.opacity = o
  if (o >= 1) kap.dataset.tam = ""; else delete kap.dataset.tam
}

export default function AcilisSahnesi({ onBitti }) {
  const [bitis] = useState(rastgeleBitis)   // sahne sürerken değişmez
  const { theme } = useApp()
  const renkler = useRef(null)
  renkler.current = { zemin: rgb(theme.background, [243, 234, 215]), vurgu: rgb(theme.accent, [139, 94, 60]) }
  const tuval = useRef(null), cizim = useRef(null), motor = useRef(null)
  const bitir = useRef(onBitti); bitir.current = onBitti

  useEffect(() => {
    let iptal = false, zaman = 0
    const basla = () => {
      if (iptal) return
      const m = motor.current = acilisMotoru(tuval.current, {
        bitis, ...renkler.current,
        ortu: (o) => ortuYaz(cizim.current, o),
        olay: (ad) => { if (ad === "bitti") bitir.current?.(true) },
      })
      if (!m) { bitir.current?.(false); return }
      window.__vukufAcilis = m
      // Çerçeve ilk 1,5 sn'de yeniden ölçülebiliyor (iPhone'da güvenli alan geç oturuyor); noktalar ondan sonra alınır
      zaman = setTimeout(() => hedefOrnekle(cizim.current, tuval.current).then(l => { if (!iptal) m.hedefKur(l) }), 1900)
    }
    // Harf atlası Vukuf yazı tipiyle çizilir; yazı tipi en çok 600 ms beklenir
    const yaziTipi = document.fonts?.load ? Promise.race([document.fonts.load("40px Vukuf"), new Promise(r => setTimeout(r, 600))]) : Promise.resolve()
    yaziTipi.then(basla, basla)
    return () => { iptal = true; clearTimeout(zaman); motor.current?.durdur(); motor.current = null }
  }, [bitis])

  return (
    <div style={{ position: "fixed", inset: 0, background: theme.background }}>
      <canvas ref={tuval} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
      <GirisCizimi kapRef={cizim} ac={theme.accent} />
    </div>
  )
}
