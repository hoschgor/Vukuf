/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — DALLI SAYFA ÇUBUĞU (ana menü altta ya da solda)
   src/components/SayfaCubugu.jsx

   28 Aralık 2026 — menü yan menü yerine altta ya da solda duran bir çubuk olabilir
   (Ayarlar → Ana menü). Çubuğun kenarını dal sarar; seçili sayfanın çevresinde dal halkası
   vardır. Başka sayfaya dokununca filiz çubuğun içinden yeni sayfaya uzanıp onu sarar ve
   sayfa doğrudan değişir (geçiş SayfaSahnesi'nde). Sığmayan sayfalar için çubuğun içi
   kaydırılır (altta yatay, solda dikey; uçlarda solma ipucu). Çubuk yarım saniye basılı
   tutulup sürüklenerek alttan sola / soldan alta taşınır. Altta iken sayfada sağa-sola
   kaydırmak da sonraki / önceki sayfaya geçer (gizli düğme gibi).
   ═══════════════════════════════════════════════════════════════════════════ */
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import MiniDalCerceve from "./MiniDalCerceve"
import { DAL_CSS, DAL_HIZ, dalRenkleri, yaprakTanimi, cerceveCiz, halkaKur, halkaSok, filizUzat, koyuTema } from "../data/dalCizim"

const S = (ms) => ms / DAL_HIZ
const ALT_H = 68, SOL_W = 70, SOL_ADIM = 62
const YUMUSAK = (t) => 1 - Math.pow(1 - t, 3)

function olcu() {
  const vw = window.innerWidth, vh = window.innerHeight
  return { vw, vh, altW: Math.min(vw - 28, 460), solKap: Math.max(4, Math.min(10, Math.floor((vh - 170) / SOL_ADIM))) }
}

export default function SayfaCubugu({ theme, konum, ogeler, altOgeler = [], aktifYol, gizli, onSec, onKonum, mesgulMu }) {
  const [o, setO] = useState(olcu)
  useEffect(() => {
    const f = () => setO(olcu())
    window.addEventListener("resize", f)
    return () => window.removeEventListener("resize", f)
  }, [])
  const yatay = konum === "alt"
  const yuvalar = [...ogeler, ...altOgeler]
  const n = yuvalar.length
  const gorunen = Math.max(1, Math.min(n, yatay ? 5 : o.solKap))
  const W = yatay ? o.altW : SOL_W
  const adim = yatay ? W / gorunen : SOL_ADIM
  const H = yatay ? ALT_H : gorunen * SOL_ADIM + 16
  // İç şerit: bütün sayfalar; görünen pencereden uzunsa kaydırılır
  const icW = yatay ? n * adim : W, icH = yatay ? H : n * SOL_ADIM + 16
  const azami = Math.max(0, yatay ? icW - W : icH - H)
  const aktif = yuvalar.findIndex(y => y.path === aktifYol)

  const svgRef = useRef(null), cerceveSvgRef = useRef(null), cerceveRef = useRef(null), filizRef = useRef(null), halkaRef = useRef(null)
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

  // ── İç şeridin kaydırılması (transform; tepki hızlı olsun diye React dışında)
  const icRef = useRef(null), kapRef = useRef(null), kay = useRef({ d: 0, anim: 0 })
  const solma = (d) => {
    const k = kapRef.current
    if (!k) return
    const yon = yatay ? "to right" : "to bottom", bas = d > 1, son = d < azami - 1
    const m = !bas && !son ? "none" : `linear-gradient(${yon}, ${bas ? "transparent" : "#000"} 0, #000 26px, #000 calc(100% - 26px), ${son ? "transparent" : "#000"} 100%)`
    k.style.maskImage = m; k.style.webkitMaskImage = m
  }
  const uygula = (d) => {
    kay.current.d = d
    if (icRef.current) icRef.current.style.transform = yatay ? `translateX(${-d}px)` : `translateY(${-d}px)`
    solma(d)
  }
  const kaydirAnim = (hedef, ms = 320) => {
    cancelAnimationFrame(kay.current.anim)
    const bas = kay.current.d, t0 = performance.now()
    hedef = Math.max(0, Math.min(azami, hedef))
    if (Math.abs(hedef - bas) < .5) { uygula(hedef); return }
    const adimF = (t) => {
      const p = Math.min(1, (t - t0) / ms)
      uygula(bas + (hedef - bas) * YUMUSAK(p))
      if (p < 1) kay.current.anim = requestAnimationFrame(adimF)
    }
    kay.current.anim = requestAnimationFrame(adimF)
  }
  // Seçili sayfa pencerenin dışındaysa ortaya getirilir
  const gorunurYap = (i, anim = true) => {
    if (i < 0 || !azami) { uygula(0); return }
    const bas = i * adim + (yatay ? 0 : 8), pencere = yatay ? W : H, d = kay.current.d
    if (bas >= d && bas + adim <= d + pencere) { solma(d); return }
    const hedef = bas - (pencere - adim) / 2
    if (anim) kaydirAnim(hedef); else uygula(Math.max(0, Math.min(azami, hedef)))
  }
  useLayoutEffect(() => { uygula(Math.max(0, Math.min(azami, kay.current.d))); gorunurYap(aktif, false) }, [konum, W, H, n])   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => cancelAnimationFrame(kay.current.anim), [])

  useLayoutEffect(() => {
    if (svgRef.current) yaprakTanimi(svgRef.current)
    if (cerceveSvgRef.current) yaprakTanimi(cerceveSvgRef.current)
  }, [])
  // Düzen değişince (konum, boyut, sayfa listesi) çerçeve dalı baştan uzar, halka yeniden sarılır
  const duzen = `${konum}|${W}|${H}|${yuvalar.map(y => y.path).join(",")}`
  useEffect(() => {
    if (!svgRef.current) return
    const ilk = duzenRef.current === ""
    const konumDegisti = !ilk && duzenRef.current.split("|")[0] !== konum
    duzenRef.current = duzen
    cerceveCiz(cerceveRef.current, cerceveSvgRef.current, W, H, ilk || konumDegisti)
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
    gorunurYap(aktif)
  }, [aktif])   // eslint-disable-line react-hooks/exhaustive-deps

  const tikla = (i) => {
    const y = yuvalar[i]
    if (mesgulMu && mesgulMu()) return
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
    gorunurYap(i)
    onSec(y.path, { eksen: yatay ? "x" : "y", yon: once >= 0 ? Math.sign(i - once) : 1 })
  }

  // ── SAYFADA SAĞA-SOLA KAYDIRMA (altta): sola kaydırınca sonraki, sağa kaydırınca önceki sayfa.
  // Yatay kayan alanlar (raflar, şeritler), yazı alanları, kaydırıcılar, açık pencereler ve ekran
  // kenarları (iOS geri hareketi) hariç; dikey kaydırmaya dönen hareket iptal olur.
  const tiklaRef = useRef(null), aktifRef = useRef(aktif), etkinRef = useRef(false)
  aktifRef.current = aktif
  etkinRef.current = yatay && !gizli
  useEffect(() => {
    let bas = null
    const yatayKayar = (el) => {
      for (let e = el; e && e !== document.body; e = e.parentElement) {
        if (e.closest && e.closest("[data-kaydirma-disi]")) return true
        if (e.scrollWidth > e.clientWidth + 2) {
          const ox = getComputedStyle(e).overflowX
          if (ox === "auto" || ox === "scroll") return true
        }
      }
      return false
    }
    const basla = (e) => {
      bas = null
      if (!etkinRef.current || e.touches.length !== 1) return
      const t = e.touches[0], hedef = e.target
      if (t.clientX < 22 || t.clientX > window.innerWidth - 22) return
      if (!(hedef instanceof Element) || hedef.closest('[role="navigation"], input, textarea, select, [contenteditable="true"], [role="slider"]')) return
      if (document.querySelector('[aria-modal="true"]') || yatayKayar(hedef)) return
      bas = { x: t.clientX, y: t.clientY, z: performance.now() }
    }
    const surdur = (e) => {
      if (!bas) return
      const t = e.touches[0]
      if (Math.abs(t.clientY - bas.y) > 34 && Math.abs(t.clientY - bas.y) > Math.abs(t.clientX - bas.x)) bas = null
    }
    const bitir = (e) => {
      const b = bas
      bas = null
      if (!b || !etkinRef.current) return
      const t = e.changedTouches[0], dx = t.clientX - b.x, dy = t.clientY - b.y
      if (performance.now() - b.z > 700 || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2.2) return
      const i = aktifRef.current + (dx < 0 ? 1 : -1)
      if (aktifRef.current < 0 || i < 0 || i >= n) return
      tiklaRef.current && tiklaRef.current(i)
    }
    document.addEventListener("touchstart", basla, { passive: true })
    document.addEventListener("touchmove", surdur, { passive: true })
    document.addEventListener("touchend", bitir, { passive: true })
    const iptal = () => { bas = null }
    document.addEventListener("touchcancel", iptal, { passive: true })
    return () => {
      document.removeEventListener("touchstart", basla); document.removeEventListener("touchmove", surdur)
      document.removeEventListener("touchend", bitir); document.removeEventListener("touchcancel", iptal)
    }
  }, [n])

  // ── Dokunma: dokun → sayfa; çubuk boyunca sürükle → kaydır; yarım saniye bas → çubuğu taşı
  const iz = useRef(null)
  const [tasima, setTasima] = useState(null)      // { x, y, hedef }
  const bas = (e) => {
    const i = e.target.closest("[data-yuva]")?.dataset.yuva
    cancelAnimationFrame(kay.current.anim)
    iz.current = { x: e.clientX, y: e.clientY, i: i != null ? +i : null, kip: null, ofX: 0, ofY: 0, d0: kay.current.d, iz: [[performance.now(), yatay ? e.clientX : e.clientY]] }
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
    const ana = yatay ? e.clientX - t.x : e.clientY - t.y
    if (!t.kip && Math.hypot(e.clientX - t.x, e.clientY - t.y) > 8) {
      clearTimeout(t.z)
      t.kip = azami > 0 && Math.abs(ana) >= Math.abs(yatay ? e.clientY - t.y : e.clientX - t.x) ? "kaydir" : "iptal"
    }
    if (t.kip === "kaydir") {
      // Uçlarda lastik gibi direnç
      let d = t.d0 - ana
      if (d < 0) d = d / 3; else if (d > azami) d = azami + (d - azami) / 3
      uygula(d)
      t.iz.push([performance.now(), yatay ? e.clientX : e.clientY])
      if (t.iz.length > 6) t.iz.shift()
      return
    }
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
    else if (t.kip === "kaydir") {
      // Fırlatma: son hareketin hızıyla biraz daha gider, en yakın sayfaya oturur
      const a = t.iz[0], b = t.iz[t.iz.length - 1], sure = Math.max(16, b[0] - a[0])
      const hiz = (b[1] - a[1]) / sure
      const hedef = Math.round((kay.current.d - hiz * 220) / adim) * adim
      kaydirAnim(hedef, 380)
    }
    else if (!t.kip && t.i != null) tikla(t.i)
  }

  tiklaRef.current = tikla
  const ac = theme.accent
  const yerlesim = tasima
    ? { left: tasima.x, top: tasima.y, transform: "scale(1.04)", transition: "transform .3s" }
    : yatay
      ? { left: (o.vw - W) / 2, bottom: "calc(14px + env(safe-area-inset-bottom))" }
      : { left: "calc(10px + env(safe-area-inset-left))", top: Math.max(10, (o.vh - H) / 2) }
  const alanStil = (k) => {
    const alt = k === "alt", w = alt ? o.altW : SOL_W, h = alt ? ALT_H : Math.min(n, o.solKap) * SOL_ADIM + 16
    return {
      position: "fixed", zIndex: 289, borderRadius: "30px", pointerEvents: "none",
      background: tasima?.hedef === k ? `${ac}2e` : `${ac}10`, transition: "background .25s",
      width: w + 8, height: h + 8,
      ...(alt ? { left: (o.vw - w) / 2 - 4, bottom: "calc(10px + env(safe-area-inset-bottom))" } : { left: 6, top: Math.max(6, (o.vh - h) / 2 - 4) }),
    }
  }
  return createPortal(
    <>
      {/* Bırakma alanları: kesik çizgi yerine minik dal sarar */}
      {tasima && ["alt", "sol"].map(k => (
        <div key={k} style={alanStil(k)}><MiniDalCerceve theme={theme} olcek={0.6} yaricap={k === "alt" ? 30 : 28} tasma={0} tohum={k === "alt" ? 5 : 9} /></div>
      ))}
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
        <svg ref={cerceveSvgRef} className="vk-dal" width={W} height={H} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
          <g ref={cerceveRef} />
        </svg>
        <div ref={kapRef} style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: "32px" }}>
        <div ref={icRef} style={{ position: "absolute", left: 0, top: 0, width: icW, height: icH, willChange: "transform" }}>
        <svg ref={svgRef} className="vk-dal" width={icW} height={icH} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
          <g ref={filizRef} /><g ref={halkaRef} />
        </svg>
        {yuvalar.map((y, i) => {
          const [cx, cy] = merkez(i), w = yatay ? adim : W, h = yatay ? H : adim
          const Ikon = y.icon, sec = i === aktif
          return (
            <div key={y.path} data-yuva={i} role="link" aria-current={sec ? "page" : undefined} aria-label={y.label}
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
        </div>
      </div>
    </>,
    document.body,
  )
}
