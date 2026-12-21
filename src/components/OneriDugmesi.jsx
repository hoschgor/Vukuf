/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — ÖNERİ DÜĞMELERİ (21 Aralık 2026)
   src/components/OneriDugmesi.jsx

   Dokunulabilir / öneri veren düğmeler için iki stil:
     • birincil — "Kartuş": sûre başlıklarındaki gibi iki ucu sivri, dolu vurgu zemini.
       Yalnız üst ve alt düz kenarları boyunca çok ince altın dal; uçlar boş kalır.
     • ikincil — zeminsiz; çevresi kesik çizgi yerine baştan sona ince dalla çizilir
       (düğmenin ölçüsüne göre köşeleri de dolaşan tek yol).
   Birincildeki dal tekrarlanan küçük SVG karosu (CSS arka planı).
   ═══════════════════════════════════════════════════════════════════════════ */

import { useLayoutEffect, useRef, useState } from "react"
import { rafPaleti } from "./rafGorselleri"

const svgUrl = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`

// Yatay dal karosu (16×6): dalgalı sap, biri üstte biri altta iki yaprak
function yatayDal(renk, kalin = 0.75) {
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="16" height="6" viewBox="0 0 16 6">`
    + `<path d="M0 3 C3 1.4 5 1.4 8 3 S13 4.6 16 3" fill="none" stroke="${renk}" stroke-width="${kalin}" stroke-linecap="round"/>`
    + `<path d="M4 2.2 q1.6 -2 3.4 -1.4 q-1.4 1.6 -3.4 1.4z" fill="${renk}" fill-opacity=".75"/>`
    + `<path d="M12 3.8 q1.6 2 3.4 1.4 q-1.4 -1.6 -3.4 -1.4z" fill="${renk}" fill-opacity=".75"/>`
    + `</svg>`)
}
// Açık vurgu renginde (koyu temalar) yazı ve dal koyu olsun
function acikMi(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || "")
  if (!m) return false
  const n = parseInt(m[1], 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.42
}

/* ÇEVRE DALI — yuvarlak köşeli dikdörtgenin çevresi boyunca dalgalı ince sap ve sırayla iki yana
   açılan minik yapraklar. Yol, düğmenin ölçüsüne göre bir kez hesaplanır. */
function cevreNoktasi(s, w, h, r) {
  const d = [w - 2 * r, Math.PI * r / 2, h - 2 * r, Math.PI * r / 2, w - 2 * r, Math.PI * r / 2, h - 2 * r, Math.PI * r / 2]
  let i = 0
  while (i < 7 && s > d[i]) { s -= d[i]; i++ }
  const yay = (cx, cy, a0) => { const a = a0 + s / r; return [cx + r * Math.cos(a), cy + r * Math.sin(a), a + Math.PI / 2] }
  switch (i) {
    case 0: return [r + s, 0, 0]
    case 1: return yay(w - r, r, -Math.PI / 2)
    case 2: return [w, r + s, Math.PI / 2]
    case 3: return yay(w - r, h - r, 0)
    case 4: return [w - r - s, h, Math.PI]
    case 5: return yay(r, h - r, Math.PI / 2)
    case 6: return [0, h - r - s, -Math.PI / 2]
    default: return yay(r, r, Math.PI)
  }
}
function CevreDali({ w, h, renk }) {
  const r = Math.min(10, h / 2), L = 2 * (w - 2 * r) + 2 * (h - 2 * r) + 2 * Math.PI * r
  const dalga = L / Math.max(4, Math.round(L / 15)), A = 0.9
  const nokta = (s) => {
    const [x, y, t] = cevreNoktasi(s, w, h, r)
    const k = A * Math.sin(2 * Math.PI * s / dalga)          // dışa doğru sapma (normal: t - 90°)
    return [x + Math.sin(t) * k, y - Math.cos(t) * k, t]
  }
  let yol = ""
  for (let s = 0; s <= L; s += 1) { const [x, y] = nokta(s); yol += `${yol ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}` }
  const yapraklar = []
  for (let k = 0, s = dalga / 4; s < L; s += dalga / 2, k++) {
    const [x, y, t] = nokta(s)
    const dis = k % 2 === 0
    const a = t + (dis ? -0.7 : 0.7) + (dis ? 0 : Math.PI)
    const uz = 3.4, en = 1.3, tx = x + uz * Math.cos(a), ty = y + uz * Math.sin(a)
    const mx = (x + tx) / 2, my = (y + ty) / 2, nx = -Math.sin(a) * en, ny = Math.cos(a) * en
    yapraklar.push(`M${x.toFixed(1)} ${y.toFixed(1)}Q${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}Q${(mx - nx).toFixed(1)} ${(my - ny).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}Z`)
  }
  return (
    <svg aria-hidden="true" width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <path d={yol} fill="none" stroke={renk} strokeWidth="0.75" strokeLinecap="round" />
      <path d={yapraklar.join("")} fill={renk} fillOpacity="0.75" />
    </svg>
  )
}

// İkincil düğmede içerideki simgeler vurgu renginde (yazı metin renginde kalır)
const STIL_ID = "vk-oneri-stil"
function stilKur() {
  if (typeof document === "undefined" || document.getElementById(STIL_ID)) return
  const st = document.createElement("style")
  st.id = STIL_ID
  st.textContent = `.vk-oneri-ikincil > svg.lucide { color: var(--vk-oneri-ac) }
.vk-oneri:not(:disabled):active { transform: scale(.97) }`
  document.head.appendChild(st)
}

const KARTUS = "polygon(12px 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 12px 100%, 0 50%)"

/** tur: "birincil" | "ikincil" · diğer özellikler düğmeye geçer */
// as="a": bağlantı olarak (ör. dış sayfaya giden öneri)
export default function OneriDugmesi({ tur = "birincil", theme, children, style, disabled, className, as: Etiket = "button", ...props }) {
  const ac = theme.accent
  stilKur()
  const ref = useRef(null)
  const [olcu, setOlcu] = useState(null)
  useLayoutEffect(() => {
    if (tur !== "ikincil" || !ref.current) return
    const el = ref.current
    const olc = () => setOlcu(o => (o && o.w === el.offsetWidth && o.h === el.offsetHeight ? o : { w: el.offsetWidth, h: el.offsetHeight }))
    olc()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(olc); ro.observe(el)
    return () => ro.disconnect()
  }, [tur])
  if (tur === "birincil") {
    const koyu = acikMi(ac)
    const altin = koyu ? `${theme.background}aa` : rafPaleti(theme).gold
    const serit = (yer) => ({
      position: "absolute", left: "15px", right: "15px", [yer]: "2px", height: "6px", pointerEvents: "none",
      backgroundImage: yatayDal(altin), backgroundRepeat: "repeat-x", backgroundPosition: "center",
      transform: yer === "bottom" ? "scaleY(-1)" : undefined, opacity: 0.9,
    })
    return (
      <Etiket lang="tr" disabled={disabled} {...props} className={`vk-oneri${className ? ` ${className}` : ""}`} style={{
        position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "7px",
        padding: "11px 26px", border: "none", borderRadius: 0, clipPath: KARTUS, WebkitClipPath: KARTUS,
        background: ac, color: koyu ? theme.background : "#fff", fontFamily: "inherit", fontSize: "12.5px", fontWeight: 700,
        letterSpacing: "0.1em", textTransform: "uppercase", whiteSpace: "nowrap", textDecoration: "none", boxSizing: "border-box",
        cursor: disabled ? "default" : "pointer", opacity: disabled ? 0.5 : 1,
        transition: "transform .12s ease, filter .15s ease",
        ...style,
      }}>
        <span aria-hidden="true" style={serit("top")} />
        <span aria-hidden="true" style={serit("bottom")} />
        {children}
      </Etiket>
    )
  }
  return (
    <Etiket ref={ref} lang="tr" disabled={disabled} {...props} className={`vk-oneri vk-oneri-ikincil${className ? ` ${className}` : ""}`} style={{
      "--vk-oneri-ac": ac,
      position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "7px",
      padding: "10px 15px", border: "none", borderRadius: "10px", background: "transparent",
      color: theme.text, fontFamily: "inherit", fontSize: "13px", fontWeight: 600, whiteSpace: "nowrap", textDecoration: "none", boxSizing: "border-box",
      cursor: disabled ? "default" : "pointer", opacity: disabled ? 0.5 : 1,
      ...style,
    }}>
      {olcu && olcu.w > 0 && <CevreDali w={olcu.w} h={olcu.h} renk={`${ac}cc`} />}
      {children}
    </Etiket>
  )
}
