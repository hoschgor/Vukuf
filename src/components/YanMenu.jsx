/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — YAN MENÜ (açılır ana menü)
   src/components/YanMenu.jsx

   28 Aralık 2026 — sayfa sahnesiyle birlikte (SayfaSahnesi): menü solda, sayfanın kendisi
   eğik kart olarak sağda. Seçili sayfanın satırını dal sarar; başka sayfa seçince dal menünün
   kenarından yeni satıra uzanır, kart yeni sayfaya geçer, menü açık kalır. Seçili sayfayı
   yeniden seçmek, çarpı, karta ya da boş yere dokunmak menüyü kapatır.
   ═══════════════════════════════════════════════════════════════════════════ */
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import { DAL_CSS, DAL_HIZ, dalRenkleri, yaprakTanimi, noktalar, dalgala, halkaKur, halkaSok, filizUzat } from "../data/dalCizim"
import { menuGenisligi, SAHNE_Z } from "./SayfaSahnesi"

const S = (ms) => ms / DAL_HIZ
const EASE = "cubic-bezier(.32,.72,0,1)"

export default function YanMenu({ theme, ogeler, altOgeler = [], aktifYol, acik, onSec, onKapat, mesgulMu, klasik = false }) {
  const tum = [...ogeler, ...altOgeler.map(o => ({ ...o, sonda: true }))]
  const bulunan = tum.findIndex(o => o.path === aktifYol)
  const [secili, setSecili] = useState(bulunan)
  const listeRef = useRef(null), svgRef = useRef(null), halkaRef = useRef(null), filizRef = useRef(null)
  const ogeRef = useRef([])
  const halka = useRef(null), cizilen = useRef(-1)

  const halkaNokta = (i) => {
    const o = ogeRef.current[i]
    if (!o) return null
    const x = o.offsetLeft - 3, y = o.offsetTop + 1, w = o.offsetWidth + 6, h = o.offsetHeight - 2, r = h / 2
    const d = `M${x} ${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + r}`
    const n = dalgala(noktalar(svgRef.current, d), .9, 22)
    for (let k = 1; k <= 6; k++) { const p = n[k]; n.push([p[0] + 2.2 * k / 6, p[1] + 1.6 * k / 6]) }   // uç biraz içe biner
    return n
  }
  const halkaCiz = (i, gecikme, buyusun = true) => {
    halkaSok(halka.current, true); halka.current = null
    cizilen.current = i
    const n = i >= 0 ? halkaNokta(i) : null
    if (n) halka.current = halkaKur(halkaRef.current, n, gecikme, 1.9, 11 + i, buyusun)
  }

  // Dışarıdan (başka yoldan) sayfa değişince seçim izlenir
  useEffect(() => { setSecili(bulunan) }, [bulunan])
  useLayoutEffect(() => { if (svgRef.current) yaprakTanimi(svgRef.current) }, [])
  // Açılınca halka, satırlar geldikten sonra uzar; kapanınca çekilir
  useEffect(() => {
    if (acik) {
      filizRef.current && filizRef.current.replaceChildren()
      halkaRef.current && halkaRef.current.replaceChildren()
      halka.current = null
      halkaCiz(secili, 320 + Math.max(0, secili) * 32)
    } else { halkaSok(halka.current, true); halka.current = null; cizilen.current = -1 }
  }, [acik])   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (acik && secili !== cizilen.current) halkaCiz(secili, 0, true)
  }, [secili])   // eslint-disable-line react-hooks/exhaustive-deps

  const tikla = (i) => {
    if (mesgulMu && mesgulMu()) return
    if (i === secili) { onKapat(); return }
    const once = secili
    const pa = once >= 0 ? halkaNokta(once) : null, pb = halkaNokta(i)
    halkaSok(halka.current); halka.current = null
    let varis = 0
    if (pa && pb) {
      const a = pa[0], b = pb[0], n = [], adet = Math.max(2, Math.ceil(Math.abs(b[1] - a[1]) / 3))
      for (let k = 0; k <= adet; k++) { const t = k / adet; n.push([a[0] - Math.sin(t * Math.PI) * 5 + Math.sin(t * Math.PI * Math.max(1, adet / 14)) * 1.4, a[1] + (b[1] - a[1]) * t]) }
      varis = filizUzat(filizRef.current, n, once * 7 + i, true)
    }
    if (pb) halka.current = halkaKur(halkaRef.current, pb, varis, 1.9, 11 + i)
    cizilen.current = i
    setSecili(i)
    onSec(tum[i].path, once >= 0 ? Math.sign(i - once) : 1)
  }

  // Klasik: eski düz çekmece (240 px, zeminli, soldan kayar); sayfa yerinde kalır
  const gen = klasik ? 240 : menuGenisligi()
  return createPortal(
    <nav aria-label="Ana menü" aria-hidden={!acik} onClick={(e) => { if (e.target === e.currentTarget || e.target === listeRef.current) onKapat() }}
      style={{
        position: "fixed", left: 0, top: 0, bottom: 0, width: `${gen}px`, zIndex: SAHNE_Z.menu,
        display: "flex", flexDirection: "column", pointerEvents: acik ? "auto" : "none", visibility: acik ? "visible" : "hidden",
        transition: klasik
          ? `transform .28s ${EASE}, visibility 0s ${acik ? "0s" : ".28s"}`
          : `visibility 0s ${acik ? "0s" : `${S(600)}ms`}`,
        ...(klasik ? {
          background: theme.surface, borderRight: `1px solid ${theme.border}`, boxShadow: "4px 0 18px rgba(0,0,0,0.12)",
          transform: acik ? "none" : "translateX(-100%)",
        } : null),
        paddingTop: "calc(env(safe-area-inset-top) + 34px)", paddingBottom: "calc(env(safe-area-inset-bottom) + 18px)",
        ...dalRenkleri(theme), "--vk-ac": theme.accent,
      }}>
      <style>{DAL_CSS}</style>
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 12px 0 22px", marginBottom: "18px",
        opacity: acik ? 1 : 0, transform: acik ? "none" : "translateX(-24px)",
        transition: `opacity ${S(350)}ms, transform ${S(600)}ms ${EASE}`, transitionDelay: acik ? `${S(80)}ms` : "0ms",
      }}>
        <span style={{ color: theme.accent, fontWeight: 700, letterSpacing: "4px", fontSize: "18px" }}>VUKUF</span>
        <button onClick={onKapat} aria-label="Menüyü kapat" style={{
          width: "34px", height: "34px", borderRadius: "50%", border: `1px solid ${theme.border}`, background: `${theme.surface}b3`,
          color: theme.accent, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0,
          transform: acik ? "none" : "rotate(-90deg) scale(.6)", transition: `transform ${S(600)}ms ${EASE}`,
        }}><X size={18} /></button>
      </div>
      <div ref={listeRef} style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", overflowY: "auto", overflowX: "hidden", overscrollBehavior: "contain", minHeight: 0 }}>
        <svg ref={svgRef} className="vk-dal" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none", opacity: acik ? 1 : 0, transition: `opacity ${S(220)}ms` }}>
          <g ref={filizRef} /><g ref={halkaRef} />
        </svg>
        {tum.map((o, i) => {
          const Ikon = o.icon, sec = i === secili
          const gec = acik ? 60 + i * 32 : (tum.length - i) * 15
          return (
            <button key={o.path} ref={el => { ogeRef.current[i] = el }} onClick={() => tikla(i)} aria-current={sec ? "page" : undefined}
              style={{
                position: "relative", display: "flex", alignItems: "center", gap: "13px", minHeight: "46px", margin: o.sonda ? "auto 12px 2px" : "0 12px 2px",
                padding: "0 14px", borderRadius: "14px", cursor: "pointer", border: "none", background: "transparent", textAlign: "left",
                color: sec ? theme.accent : theme.text, fontWeight: sec ? 600 : 400, fontSize: "15px", fontFamily: "inherit", flexShrink: 0,
                opacity: acik ? 1 : 0, transform: acik ? "none" : "translateX(-28px)",
                transition: `opacity ${S(300)}ms, transform ${S(500)}ms ${EASE}, color .3s`, transitionDelay: `${S(gec)}ms`,
              }}>
              <Ikon size={18} style={{ flexShrink: 0 }} />
              <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{o.label}</span>
            </button>
          )
        })}
      </div>
    </nav>,
    document.body,
  )
}
