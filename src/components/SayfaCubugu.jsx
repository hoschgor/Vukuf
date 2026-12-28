/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — DALLI SAYFA ÇUBUĞU (ana menü altta ya da solda)
   src/components/SayfaCubugu.jsx

   28 Aralık 2026 — menü yan menü yerine altta ya da solda duran bir çubuk olabilir
   (Ayarlar → Ana menü). Çubuğun kenarını dal sarar; seçili sayfanın çevresinde dal halkası
   vardır. Başka sayfaya dokununca filiz çubuğun içinden yeni sayfaya uzanıp onu sarar ve
   sayfa doğrudan değişir (geçiş SayfaSahnesi'nde). Sığmayan sayfalar "Diğer"de: yan menüyü
   açar. Çubuk yarım saniye basılı tutulup sürüklenerek alttan sola / soldan alta taşınır.
   ═══════════════════════════════════════════════════════════════════════════ */
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { MoreHorizontal } from "lucide-react"
import { DAL_CSS, DAL_HIZ, dalRenkleri, yaprakTanimi, cerceveCiz, halkaKur, halkaSok, filizUzat, koyuTema } from "../data/dalCizim"

const S = (ms) => ms / DAL_HIZ
const ALT_H = 68, SOL_W = 70, SOL_ADIM = 62
const DIGER = "__diger"

function olcu() {
  const vw = window.innerWidth, vh = window.innerHeight
  return { vw, vh, altW: Math.min(vw - 28, 460), solKap: Math.max(4, Math.min(10, Math.floor((vh - 170) / SOL_ADIM))) }
}

export default function SayfaCubugu({ theme, konum, ogeler, altOgeler = [], aktifYol, gizli, onSec, onDiger, onKonum, mesgulMu }) {
  const [o, setO] = useState(olcu)
  useEffect(() => {
    const f = () => setO(olcu())
    window.addEventListener("resize", f)
    return () => window.removeEventListener("resize", f)
  }, [])
  const yatay = konum === "alt"
  const tum = [...ogeler, ...altOgeler]
  const kap = yatay ? 5 : o.solKap
  const yuvalar = tum.length <= kap ? tum : [...ogeler.slice(0, kap - 1), { path: DIGER, label: "Diğer", icon: MoreHorizontal }]
  const n = yuvalar.length
  const W = yatay ? o.altW : SOL_W
  const adim = yatay ? W / n : SOL_ADIM
  const H = yatay ? ALT_H : n * SOL_ADIM + 16
  const bul = yuvalar.findIndex(y => y.path === aktifYol)
  const aktif = bul >= 0 ? bul : (yuvalar[n - 1]?.path === DIGER ? n - 1 : -1)

  const svgRef = useRef(null), cerceveRef = useRef(null), filizRef = useRef(null), halkaRef = useRef(null)
  const halka = useRef(null), cizilen = useRef(-1), duzenRef = useRef("")
  const merkez = (i) => yatay ? [adim * (i + .5), H / 2] : [W / 2, 8 + adim * (i + .5)]
  const halkaNokta = (i) => {
    const [cx, cy] = merkez(i)
    const rx = yatay ? adim / 2 - 4 : W / 2 - 8, ry = yatay ? H / 2 - 9 : adim / 2 - 5, p = []
    const bas = yatay ? Math.PI / 2 : 0
    for (let j = 0; j <= 90; j++) {
      const t = j / 90, a = bas + Math.PI * 2 * 1.12 * t, kis = 1 - Math.max(0, t - .88) * 1.2, w = 1 + Math.sin(a * 5 + i) * .035
      p.push([cx + Math.cos(a) * rx * w * kis, cy + Math.sin(a) * ry * w * kis])
    }
    return p
  }

  useLayoutEffect(() => { if (svgRef.current) yaprakTanimi(svgRef.current) }, [])
  // Düzen değişince (konum, boyut, sayfa listesi) çerçeve dalı baştan uzar, halka yeniden sarılır
  const duzen = `${konum}|${W}|${H}|${yuvalar.map(y => y.path).join(",")}`
  useEffect(() => {
    if (!svgRef.current) return
    const ilk = duzenRef.current === ""
    const konumDegisti = !ilk && duzenRef.current.split("|")[0] !== konum
    duzenRef.current = duzen
    cerceveCiz(cerceveRef.current, svgRef.current, W, H, ilk || konumDegisti)
    filizRef.current.replaceChildren(); halkaRef.current.replaceChildren(); halka.current = null
    cizilen.current = aktif
    if (aktif >= 0) halka.current = halkaKur(halkaRef.current, halkaNokta(aktif), ilk || konumDegisti ? 700 : 0, 2.2, 31 + aktif, ilk || konumDegisti)
  }, [duzen])   // eslint-disable-line react-hooks/exhaustive-deps
  // Sayfa başka yoldan değişince halka yeni yerine sarılır
  useEffect(() => {
    if (aktif === cizilen.current || !halkaRef.current) return
    halkaSok(halka.current); halka.current = null
    cizilen.current = aktif
    if (aktif >= 0) halka.current = halkaKur(halkaRef.current, halkaNokta(aktif), 80, 2.2, 31 + aktif)
  }, [aktif])   // eslint-disable-line react-hooks/exhaustive-deps

  const tikla = (i) => {
    const y = yuvalar[i]
    if (mesgulMu && mesgulMu()) return
    if (y.path === DIGER) { onDiger(); return }
    if (i === aktif) return
    const once = aktif
    halkaSok(halka.current); halka.current = null
    let varis = 0
    if (once >= 0) {
      const pa = halkaNokta(once)[0], pb = halkaNokta(i)[0], yolu = []
      const adet = Math.max(2, Math.ceil(Math.abs(yatay ? pb[0] - pa[0] : pb[1] - pa[1]) / 3))
      for (let j = 0; j <= adet; j++) {
        const t = j / adet, dalga = Math.sin(t * Math.PI * Math.max(1, adet / 18)) * 1.6
        yolu.push(yatay ? [pa[0] + (pb[0] - pa[0]) * t, pa[1] + dalga] : [pa[0] + dalga, pa[1] + (pb[1] - pa[1]) * t])
      }
      varis = filizUzat(filizRef.current, yolu, i * 13 + once, !yatay)
    }
    halka.current = halkaKur(halkaRef.current, halkaNokta(i), varis, 2.2, 31 + i)
    cizilen.current = i
    onSec(y.path, { eksen: yatay ? "x" : "y", yon: once >= 0 ? Math.sign(i - once) : 1 })
  }

  // ── Dokunma: dokun → sayfa; yarım saniye bas → çubuğu taşı
  const iz = useRef(null)
  const [tasima, setTasima] = useState(null)      // { x, y, hedef }
  const bas = (e) => {
    const i = e.target.closest("[data-yuva]")?.dataset.yuva
    iz.current = { x: e.clientX, y: e.clientY, i: i != null ? +i : null, kip: null, ofX: 0, ofY: 0 }
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const r = e.currentTarget.getBoundingClientRect()
    iz.current.ofX = e.clientX - r.left; iz.current.ofY = e.clientY - r.top
    iz.current.z = setTimeout(() => {
      if (!iz.current || iz.current.kip) return
      iz.current.kip = "tasi"
      try { navigator.vibrate && navigator.vibrate(12) } catch { /* yoksay */ }
      setTasima({ x: iz.current.x - iz.current.ofX, y: iz.current.y - iz.current.ofY, hedef: konum })
    }, 450)
  }
  const hareket = (e) => {
    const t = iz.current
    if (!t) return
    if (!t.kip && Math.hypot(e.clientX - t.x, e.clientY - t.y) > 10) { clearTimeout(t.z); t.kip = "iptal" }
    if (t.kip !== "tasi") return
    const hedef = e.clientX < o.vw * 0.38 && e.clientY < o.vh - 150 ? "sol" : "alt"
    setTasima({ x: e.clientX - t.ofX, y: e.clientY - t.ofY, hedef })
  }
  const birak = () => {
    const t = iz.current
    iz.current = null
    if (!t) return
    clearTimeout(t.z)
    if (t.kip === "tasi") { const h = tasima?.hedef; setTasima(null); if (h && h !== konum) onKonum(h) }
    else if (!t.kip && t.i != null) tikla(t.i)
  }

  const ac = theme.accent
  const yerlesim = tasima
    ? { left: tasima.x, top: tasima.y, transform: "scale(1.04)", transition: "transform .3s" }
    : yatay
      ? { left: (o.vw - W) / 2, bottom: "calc(14px + env(safe-area-inset-bottom))" }
      : { left: "calc(10px + env(safe-area-inset-left))", top: Math.max(10, (o.vh - H) / 2) }
  const alanStil = (k) => {
    const alt = k === "alt", w = alt ? o.altW : SOL_W, h = alt ? ALT_H : n * SOL_ADIM + 16
    return {
      position: "fixed", zIndex: 289, borderRadius: "30px", pointerEvents: "none",
      border: `2px dashed ${ac}8c`, background: tasima?.hedef === k ? `${ac}33` : `${ac}14`, transition: "background .25s",
      width: w + 8, height: h + 8,
      ...(alt ? { left: (o.vw - w) / 2 - 4, bottom: "calc(10px + env(safe-area-inset-bottom))" } : { left: 6, top: Math.max(6, (o.vh - h) / 2 - 4) }),
    }
  }
  return createPortal(
    <>
      {tasima && <><div style={alanStil("alt")} /><div style={alanStil("sol")} /></>}
      <div
        role="navigation" aria-label="Ana menü"
        onPointerDown={bas} onPointerMove={hareket} onPointerUp={birak} onPointerCancel={birak}
        onContextMenu={(e) => e.preventDefault()}
        style={{
          position: "fixed", zIndex: 290, width: W, height: H, touchAction: "none", userSelect: "none", WebkitUserSelect: "none",
          WebkitTouchCallout: "none",
          opacity: gizli ? 0 : 1, pointerEvents: gizli ? "none" : "auto",
          transition: `opacity ${S(300)}ms`,
          ...yerlesim, ...dalRenkleri(theme), "--vk-ac": ac,
        }}>
        <style>{DAL_CSS}</style>
        <div style={{
          position: "absolute", inset: "3px", borderRadius: "30px",
          background: `${theme.surface}${koyuTema(theme) ? "cc" : "b8"}`,
          backdropFilter: "blur(12px) saturate(1.5)", WebkitBackdropFilter: "blur(12px) saturate(1.5)",
          boxShadow: koyuTema(theme) ? "0 10px 26px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.08)" : "0 10px 26px rgba(40,25,10,.2), inset 0 1px 0 rgba(255,255,255,.5)",
        }} />
        <svg ref={svgRef} className="vk-dal" width={W} height={H} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
          <g ref={cerceveRef} /><g ref={filizRef} /><g ref={halkaRef} />
        </svg>
        {yuvalar.map((y, i) => {
          const [cx, cy] = merkez(i), w = yatay ? adim : W, h = yatay ? H : adim
          const Ikon = y.icon, sec = i === aktif
          return (
            <div key={y.path} data-yuva={i} role="link" aria-current={sec ? "page" : undefined} title={y.label}
              style={{
                position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, cursor: "pointer",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "3px",
                color: sec ? ac : theme.textSecondary, fontWeight: sec ? 600 : 400, transition: "color .35s",
              }}>
              <Ikon size={21} />
              <small style={{ fontSize: "9.5px", whiteSpace: "nowrap", maxWidth: w - 6, overflow: "hidden", textOverflow: "ellipsis" }}>{y.label}</small>
            </div>
          )
        })}
      </div>
    </>,
    document.body,
  )
}
