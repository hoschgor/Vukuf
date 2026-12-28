/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — MİNİK DAL ÇERÇEVE (sürükleme sırasında)
   src/components/MiniDalCerceve.jsx

   28 Aralık 2026 — sürüklenen satırı ve bırakma alanlarını kesik çizgi yerine minik bir dal
   sarar; belirince kenar boyunca hızla uzar, yapraklar açılır (data/dalCizim.js → cerceveCiz).
   Kap `position: relative` olmalı; dal kabın kenarından biraz dışarı taşar.
   kesik: kesik çizgili kenarın yerine kısa dal parçaları (ör. Kur'an Dinle → Kaldığınız yer).
   ═══════════════════════════════════════════════════════════════════════════ */
import { useLayoutEffect, useRef } from "react"
import { DAL_CSS, dalRenkleri, yaprakTanimi, cerceveCiz, kesikDalCiz } from "../data/dalCizim"

export default function MiniDalCerceve({ theme, olcek = 0.5, yaricap = 12, tasma = 4, buyusun = true, ms = 520, tohum = 7, kesik = false }) {
  const kapRef = useRef(null), svgRef = useRef(null), gRef = useRef(null)
  useLayoutEffect(() => {
    const kap = kapRef.current, svg = svgRef.current
    if (!kap || !svg) return
    yaprakTanimi(svg)
    let sonW = 0, sonH = 0
    const ciz = (ilk) => {
      const w = kap.offsetWidth, h = kap.offsetHeight
      if (!w || !h || (w === sonW && h === sonH)) return   // ölçü değişmediyse uzayan çizim bozulmasın
      sonW = w; sonH = h
      svg.setAttribute("width", w); svg.setAttribute("height", h)
      if (kesik) kesikDalCiz(gRef.current, svg, w, h, { olcek, r: yaricap, tohumNo: tohum, buyusun: ilk && buyusun })
      else cerceveCiz(gRef.current, svg, w, h, ilk && buyusun, { olcek, r: yaricap, ms, tohumNo: tohum })
    }
    ciz(true)
    const ro = new ResizeObserver(() => ciz(false))
    ro.observe(kap)
    return () => ro.disconnect()
  }, [olcek, yaricap, buyusun, ms, tohum, kesik])
  return (
    <span ref={kapRef} aria-hidden="true" className="vk-dal" style={{
      position: "absolute", inset: `${-tasma}px`, pointerEvents: "none", zIndex: 2,
      ...dalRenkleri(theme), "--vk-ac": theme.accent,
    }}>
      <style>{DAL_CSS}</style>
      <svg ref={svgRef} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><g ref={gRef} /></svg>
    </span>
  )
}
