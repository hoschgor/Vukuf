/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* DALLI ÇİZGİ (20 Aralık 2026) — sayfa numarasının iki yanındaki çizgi. Çizgi ekrana ilk kez
   girdiğinde üzerinden bir dal geçer: rakamın yanından dışa doğru büyür, yaprakları açılır,
   sonra 8 saniyede yavaşça solarak yerini yine sade çizgiye bırakır. Her çizgi bir kez oynar; hareketi azalt
   ayarında oynamaz. Tek bir IntersectionObserver bütün çizgileri izler.
   Hızlı geçilirken oynamaz (kaydırma hızlıysa ya da çizgi kısa sürede ekrandan çıktıysa); çizgi
   izlenmeye devam eder, yavaş geçilen bir anda oynar. Büyüme, yalnız transform ile yapılan bir
   perde açılışıdır (çizim her karede yeniden boyanmaz) → kaydırma takılmaz.
   yon: "sol" (rakamın solundaki çizgi, dal sağdan sola büyür) | "sag" */
import { useEffect, useRef, useState } from "react"
import { dalPaleti } from "./DalSusu"

const STIL_ID = "vk-dalli-cizgi-stil"
const SURE = 8000        // büyüme (0,9 sn) + yavaş solma; toplam 8 sn
function stilKur() {
  if (typeof document === "undefined" || document.getElementById(STIL_ID)) return
  const s = document.createElement("style")
  s.id = STIL_ID
  s.textContent = `@keyframes vk-dc-perde { from { transform: translate3d(var(--p), 0, 0) } to { transform: translate3d(0, 0, 0) } }
@keyframes vk-dc-yaprak { 0% { transform: scale(0); opacity: 0 } 60% { transform: scale(1.15); opacity: 1 } 100% { transform: scale(1); opacity: 1 } }
@keyframes vk-dc-sol { 0%, 16% { opacity: 1 } 100% { opacity: 0 } }
.vk-dc-svg { animation: vk-dc-sol ${SURE}ms cubic-bezier(.4,0,.6,1) forwards; will-change: opacity }
.vk-dc-perde { animation: vk-dc-perde 900ms cubic-bezier(.3,.7,.3,1) forwards; will-change: transform }
.vk-dc-yaprak { transform-box: fill-box; transform-origin: 0% 50%; transform: scale(0); animation: vk-dc-yaprak 420ms ease-out forwards }`
  document.head.appendChild(s)
}

let gozcu = null
const bekleyenler = new Map()
function izle(el, f) {
  if (typeof IntersectionObserver === "undefined") return () => {}
  if (!gozcu) {
    gozcu = new IntersectionObserver((girdiler) => {
      for (const g of girdiler) {
        if (!g.isIntersecting) continue
        const cb = bekleyenler.get(g.target)
        if (cb) cb()
      }
    }, { threshold: 0.9 })
  }
  bekleyenler.set(el, f); gozcu.observe(el)
  return () => { bekleyenler.delete(el); gozcu && gozcu.unobserve(el) }
}
function birakIzle(el) { bekleyenler.delete(el); gozcu && gozcu.unobserve(el) }

// Kaydırma hızı (px/sn): bütün kaydırılan kutular dinlenir (yakalama evresi, pasif)
let hiz = 0, sonY = new WeakMap(), sonT = 0, sonKaydirma = 0
function hizIzle() {
  if (typeof window === "undefined" || hizIzle.kuruldu) return
  hizIzle.kuruldu = true
  window.addEventListener("scroll", (e) => {
    const el = e.target === document ? document.scrollingElement : e.target
    if (!el || typeof el.scrollTop !== "number") return
    const t = performance.now(), y = el.scrollTop + el.scrollLeft, onceki = sonY.get(el)
    if (onceki != null && t - sonT > 0) hiz = Math.abs(y - onceki) / ((t - sonT) / 1000) * 0.6 + hiz * 0.4
    sonY.set(el, y); sonT = t; sonKaydirma = t
  }, { capture: true, passive: true })
}
const yavasMi = () => performance.now() - sonKaydirma > 160 || hiz < 700
const ekrandaMi = (el) => { const b = el.getBoundingClientRect(); return b.width > 0 && b.top >= 0 && b.bottom <= window.innerHeight && b.left < window.innerWidth && b.right > 0 }

const azHareket = () => { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches } catch { return false } }

export default function DalliCizgi({ yon = "sag", renk, zemin, cizgi, style }) {
  const ref = useRef(null)
  const [oyna, setOyna] = useState(null)      // { en } — oynarken
  useEffect(() => {
    const el = ref.current
    if (!el || azHareket()) return
    stilKur(); hizIzle()
    let z = 0, bek = 0
    // Görününce kısa bir süre beklenir: hâlâ ekrandaysa ve kaydırma yavaşsa oynar
    const birak = izle(el, () => {
      clearTimeout(bek)
      bek = setTimeout(() => {
        if (!ekrandaMi(el) || !yavasMi()) return
        birakIzle(el)
        requestAnimationFrame(() => setOyna({ en: el.offsetWidth }))
        z = setTimeout(() => setOyna(null), SURE + 200)
      }, 220)
    })
    return () => { birak(); clearTimeout(z); clearTimeout(bek) }
  }, [])
  return (
    <div ref={ref} style={{ flex: 1, height: "1px", position: "relative", background: cizgi, ...style }}>
      {oyna && oyna.en > 24 && <Dal en={oyna.en} yon={yon} renk={renk} zemin={zemin} />}
    </div>
  )
}

function Dal({ en, yon, renk, zemin }) {
  const { dal } = dalPaleti(renk, zemin)
  const H = 16, o = H / 2
  // Rakamın yanından (iç uç) dışa doğru: sağdaki çizgide soldan sağa, soldakinde sağdan sola
  const x = (t) => (yon === "sag" ? t : en - t)
  const adim = 26, A = 2.6
  let d = `M${x(0)} ${o}`
  for (let t = 0; t < en; t += adim) {
    const t1 = Math.min(en, t + adim)
    d += ` Q${x(t + adim / 2)} ${o + ((t / adim) % 2 ? A : -A) * 1.6} ${x(t1)} ${o}`
  }
  const yapraklar = []
  for (let t = 14, i = 0; t < en - 8; t += 19, i++) {
    const ust = i % 2 === 0
    const aci = (yon === "sag" ? 0 : 180) + (ust ? -38 : 38) * (yon === "sag" ? 1 : -1)
    yapraklar.push({ x: x(t), y: o + (ust ? -1 : 1), aci, gecik: Math.round((t / en) * 820) })
  }
  // Perde: dış kutu rakam tarafından dışa açılır, iç kutu tersine kayarak dalı yerinde tutar
  const p = yon === "sag" ? -en : en
  return (
    <div className="vk-dc-svg" aria-hidden="true" style={{ position: "absolute", left: 0, top: -o - 4, width: en, height: H + 8, pointerEvents: "none" }}>
    <div className="vk-dc-perde" style={{ "--p": `${p}px`, width: en, height: H + 8, overflow: "hidden" }}>
    <div className="vk-dc-perde" style={{ "--p": `${-p}px`, width: en, height: H + 8 }}>
    <svg width={en} height={H + 8} viewBox={`0 -4 ${en} ${H + 8}`} style={{ display: "block", overflow: "visible" }}>
      <path d={d} fill="none" stroke={dal} strokeWidth="1.1" strokeLinecap="round" />
      {yapraklar.map((y, i) => (
        <g key={i} transform={`translate(${y.x} ${y.y}) rotate(${y.aci})`}>
          <path className="vk-dc-yaprak" d="M0 0 Q3.5 -2.4 7.5 0 Q3.5 2.4 0 0Z" fill={dal} fillOpacity=".55" stroke={dal} strokeWidth=".5"
            style={{ animationDelay: `${y.gecik}ms` }} />
        </g>
      ))}
      {/* dış uçta gonca */}
      <circle className="vk-dc-yaprak" cx={x(en - 2)} cy={o} r="2.1" fill={dal} fillOpacity=".8" style={{ animationDelay: "820ms" }} />
    </svg>
    </div>
    </div>
    </div>
  )
}
