/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — ESERİN ÜZERİNE GELİNCE (yalnız fareli cihazlar)
   src/components/EserHover.jsx

   Kitaplıkta bir eserin üzerine gelince kapağı ince bir dal sarar, üzerinden yaldız ışığı geçer;
   eserin adı da süslü bir levhada büyük olarak yazılır. Risale-i Nûr eserlerinde Liva yazısı.

   Kitaplıkta bir kez çizilir, kapaklar tek tek dinlenmez. Kapağa data-eser="<id>" yazmak yeterli:
     data-eser-tip yok      → dal + levha
     data-eser-tip="sade"   → yalnız dal (adı zaten yanında büyük yazan kapak)
     data-eser-tip="sirt"   → yalnız levha (raftaki kitap sırtı)
   ═══════════════════════════════════════════════════════════════════════════ */
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { kategoriler, kitaplar, eserFontu } from "../data/kitaplar"
import { kuranKitabiGetir } from "../data/okumaKayit"
import { useFare } from "./HoverSus"
import MiniDalCerceve from "./MiniDalCerceve"
import { DAL_CSS, dalRenkleri, yaprakTanimi, dalCiz, yaprak, filizle, buyut, koyuTema } from "../data/dalCizim"

const BEKLE = 110        // ms: fare raftan geçip giderken açılmasın
const UST_SINIR = 62     // üst barın altı

const CSS = `
.vk-eser-katman { transition: opacity .16s ease; }
.vk-eser-katman[data-kapan="1"] { opacity: 0; }
@keyframes vkEserLevha { from { opacity: 0; transform: translateY(var(--vk-kay)) scale(.96) } to { opacity: 1; transform: none } }
@keyframes vkEserYazi { from { clip-path: inset(-20% 100% -20% 0) } to { clip-path: inset(-20% -5% -20% 0) } }
@keyframes vkEserIsik { from { transform: translateX(-130%) skewX(-18deg) } to { transform: translateX(330%) skewX(-18deg) } }
@keyframes vkEserBelir { from { opacity: 0 } to { opacity: 1 } }
.vk-eser-levha { animation: vkEserLevha .26s cubic-bezier(.2,.9,.3,1.15) both; }
.vk-eser-yazi { animation: vkEserYazi .5s cubic-bezier(.4,0,.2,1) .06s both; }
.vk-eser-alt { animation: vkEserBelir .35s ease .3s both; }
@keyframes vkEserHat { from { clip-path: inset(-30% 0 -30% 100%) } to { clip-path: inset(-30% -5% -30% -5%) } }
.vk-eser-hat { animation: vkEserHat .7s cubic-bezier(.4,0,.2,1) both; }
.vk-eser-isik { animation: vkEserIsik .95s cubic-bezier(.4,0,.3,1) .12s both; }
@media (prefers-reduced-motion: reduce) { .vk-eser-levha, .vk-eser-yazi, .vk-eser-alt, .vk-eser-hat { animation: none } .vk-eser-isik { display: none } }`

// ﷻ ve ﷺ her yazı tipinde yok; Vukuf yazısıyla ve biraz büyük yazılır
const isaretli = (metin) => String(metin).split(/([ﷺﷻ])/).map((p, i) => (i % 2
  ? <span key={i} style={{ fontFamily: "Vukuf, 'Scheherazade New', serif", fontSize: "1.35em", lineHeight: 0, verticalAlign: "-0.12em", margin: "0 1px", fontWeight: 400 }}>{p}</span> : p))

const eserBul = (id) => kitaplar.find(k => k.id === id) || (id === "kuran" ? kuranKitabiGetir(kategoriler) : null)

// Kapağın ekrandaki yeri; "contain" görsel kutusundan küçük çizilir, dal çizilen kısmı sarmalı
function yerAl(el) {
  const r = el.getBoundingClientRect()
  if (el.tagName !== "IMG" || !el.naturalWidth || getComputedStyle(el).objectFit !== "contain") return { x: r.left, y: r.top, w: r.width, h: r.height }
  const o = Math.min(r.width / el.naturalWidth, r.height / el.naturalHeight)
  const w = el.naturalWidth * o, h = el.naturalHeight * o
  return { x: r.left + (r.width - w) / 2, y: r.top + (r.height - h) / 2, w, h }
}

// Adın altındaki süs: ortadaki baklavadan iki yana uzayan dal
function AltDal({ en }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const svg = ref.current
    svg.innerHTML = ""
    yaprakTanimi(svg)
    const c = en / 2
    for (const yon of [-1, 1]) {
      const L = c - 12
      const x = (t) => c + yon * (9 + L * t), y = (t) => 9 + Math.sin(t * Math.PI * 2.4) * 2.4 * (1 - t * 0.5)
      let d = ""
      for (let i = 0; i <= 24; i++) d += `${i ? "L" : "M"}${x(i / 24).toFixed(1)} ${y(i / 24).toFixed(1)}`
      const dal = dalCiz(svg, d, 1.3)
      buyut(dal.yollar, dal.uzunluk, 480, 120)
      ;[0.2, 0.38, 0.56, 0.74, 0.97].forEach((t, i) => {
        const yan = i % 2 ? 1 : -1, ileri = yon > 0 ? 0 : 180
        filizle(yaprak(svg, x(t), y(t), t > 0.9 ? ileri : ileri + yan * yon * 42, 7.5 - t * 1.6), 160 + t * 420, 280)
      })
    }
  }, [en])
  return (
    <svg width={en} height="18" viewBox={`0 0 ${en} 18`} style={{ display: "block", margin: "0 auto", overflow: "visible" }}>
      <g ref={ref} />
      <path d={`M${en / 2} 3.6L${en / 2 + 4.6} 9L${en / 2} 14.4L${en / 2 - 4.6} 9Z`} fill="var(--vk-ac)" />
    </svg>
  )
}

export default function EserHover({ theme }) {
  const fare = useFare()
  const [acik, setAcik] = useState(null)       // { el, kitap, tip, w, h }
  const [kapan, setKapan] = useState(false)
  const aktif = useRef(null), dalRef = useRef(null), levhaRef = useRef(null)
  const [yaziEn, setYaziEn] = useState(0)

  useEffect(() => {
    if (!fare) return
    try { document.fonts?.load("34px LivaNur"); document.fonts?.load("44px 'Vukuf Nesih'", "ق") } catch { /* yoksay */ }
    let z = 0, bekleyen = null
    const kapat = () => {
      clearTimeout(z); bekleyen = null
      if (!aktif.current) return
      aktif.current = null
      setKapan(true)
      z = setTimeout(() => setAcik(null), 170)
    }
    const gez = (e) => {
      if (e.pointerType !== "mouse" || e.buttons) return
      const el = e.target?.closest?.("[data-eser]") || null
      if (el === aktif.current || (el && el === bekleyen)) return
      if (!el) { kapat(); return }
      const kitap = eserBul(el.dataset.eser)
      if (!kitap) { kapat(); return }
      clearTimeout(z)
      bekleyen = el
      z = setTimeout(() => {
        bekleyen = null
        if (!el.isConnected) return
        aktif.current = el
        const r = yerAl(el)
        setKapan(false)
        setAcik({ el, kitap, tip: el.dataset.eserTip || "", w: r.w, h: r.h })
      }, aktif.current ? 50 : BEKLE)
    }
    const ayril = (e) => { if (!e.relatedTarget) kapat() }
    document.addEventListener("pointermove", gez, { passive: true })
    document.addEventListener("pointerdown", kapat, true)
    document.addEventListener("pointerout", ayril)
    window.addEventListener("blur", kapat)
    return () => {
      clearTimeout(z); aktif.current = null
      document.removeEventListener("pointermove", gez)
      document.removeEventListener("pointerdown", kapat, true)
      document.removeEventListener("pointerout", ayril)
      window.removeEventListener("blur", kapat)
    }
  }, [fare])

  // Açıkken kapağı izler (kapak yükselirken, raf kayarken birlikte gider)
  useLayoutEffect(() => {
    if (!acik) return
    const levha = levhaRef.current, dal = dalRef.current
    let kare = 0, ustte = null
    const yaz = () => {
      if (!acik.el.isConnected) { aktif.current = null; setAcik(null); return }
      const r = yerAl(acik.el)
      if (dal) dal.style.transform = `translate(${r.x}px, ${r.y}px)`
      if (levha) {
        const w = levha.offsetWidth, h = levha.offsetHeight
        if (ustte === null) {
          ustte = r.y - h - 16 >= UST_SINIR
          levha.style.setProperty("--vk-kay", ustte ? "8px" : "-8px")
        }
        const x = Math.max(10, Math.min(window.innerWidth - w - 10, r.x + r.w / 2 - w / 2))
        levha.style.transform = `translate(${Math.round(x)}px, ${Math.round(ustte ? r.y - h - 16 : Math.min(r.y + r.h + 14, window.innerHeight - h - 10))}px)`
      }
      kare = requestAnimationFrame(yaz)
    }
    yaz()
    return () => cancelAnimationFrame(kare)
  }, [acik, yaziEn])

  const yaziRef = useRef(null)
  useLayoutEffect(() => { if (yaziRef.current) setYaziEn(Math.round(Math.max(150, Math.min(340, yaziRef.current.offsetWidth * 0.86)))) }, [acik])

  if (!fare || !acik) return null
  const { kitap, tip } = acik
  const risaleFont = eserFontu(kitap)
  const koyu = koyuTema(theme)
  return createPortal(
    <div className="vk-eser-katman" data-kapan={kapan ? "1" : "0"} aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: 90, pointerEvents: "none", overflow: "hidden" }}>
      <style>{CSS}{DAL_CSS}</style>
      {tip !== "sirt" && (
        <div key={`d-${kitap.id}`} ref={dalRef} style={{ position: "absolute", left: 0, top: 0, width: `${acik.w}px`, height: `${acik.h}px` }}>
          <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: "2px 6px 6px 2px" }}>
            <div className="vk-eser-isik" style={{ position: "absolute", top: "-10%", bottom: "-10%", left: 0, width: "38%", background: "linear-gradient(90deg, transparent, rgba(255,226,150,.5), transparent)", mixBlendMode: "screen" }} />
          </div>
          <MiniDalCerceve theme={theme} olcek={acik.w > 160 ? 1 : 0.66} yaricap={acik.w > 160 ? 12 : 7} tasma={acik.w > 160 ? 9 : 6} ms={620} tohum={11} />
        </div>
      )}
      {tip !== "sade" && (
        <div key={`l-${kitap.id}`} ref={levhaRef} style={{ position: "absolute", left: 0, top: 0, maxWidth: "min(460px, calc(100vw - 20px))" }}>
          <div className="vk-eser-levha vk-dal" style={{
            ...dalRenkleri(theme), "--vk-ac": theme.accent,
            padding: "14px 26px 13px", borderRadius: "14px", textAlign: "center",
            background: theme.surface, border: `1px solid ${theme.accent}59`,
            boxShadow: `inset 0 0 0 3px ${theme.surface}, inset 0 0 0 4px ${theme.accent}2e, 0 14px 34px rgba(0,0,0,${koyu ? 0.55 : 0.28})`,
          }}>
            {kitap.hat && (
              <div className="vk-eser-hat" dir="rtl" lang="ar" style={{ fontFamily: "'Vukuf Nesih', Vukuf, 'Scheherazade New', serif", fontSize: "44px", lineHeight: 1.5, color: theme.accent }}>{kitap.hat}</div>
            )}
            <span ref={yaziRef} className="vk-eser-yazi" style={{
              display: "inline-block", color: theme.accent,
              fontFamily: risaleFont || "PlayfairDisplay, serif", fontWeight: risaleFont ? 400 : 700,
              fontSize: risaleFont ? "40px" : "25px", lineHeight: risaleFont ? 1.12 : 1.25, textWrap: "balance",
            }}>{kitap.baslik}</span>
            <div style={{ height: "18px", margin: "5px 0 4px" }}>{yaziEn > 0 && <AltDal key={yaziEn} en={yaziEn} />}</div>
            {(kitap.aciklama || kitap.yazar) && (
              <div className="vk-eser-alt" style={{ fontSize: kitap.hat ? "13.5px" : "12.5px", lineHeight: kitap.hat ? 1.85 : 1.45, color: theme.textSecondary, maxWidth: kitap.hat ? "370px" : "340px", margin: "0 auto", textWrap: "balance" }}>
                {isaretli(kitap.aciklama || kitap.yazar)}
              </div>
            )}
          </div>
        </div>
      )}
    </div>, document.body)
}
