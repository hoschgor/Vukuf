/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* SEÇİM SÜSÜ (20 Aralık 2026) — menülerdeki seçili / açık ögelerin çerçevesi. İnternette sık
   görülen "vurgu renginde dolgu + kenarlık" yerine uygulamaya özgü görünüm: kartın kenarına sarılan ince dallar (Kitaplık modundaki dalların hafif hâli, DalSusu);
   kenar çizgisi yok, çiçekler altın renginde.
   Kullanım: kartın stiline ...secimCerceve(theme, sec) eklenir, ilk çocuk olarak
   <SecimSusu sec={sec} theme={theme} /> konur. Dal yalnız yeterince büyük kartlarda çizilir;
   küçük ya da sık dizilmiş ögelerde köşe filizi (kısa sürgün + altın çiçek) kullanılır. */
import { useLayoutEffect, useRef, useState } from "react"
import DalSusu, { dalPaleti } from "./DalSusu"
import { rafPaleti } from "./rafGorselleri"

const STIL_ID = "vk-secim-susu-stil"
function stilKur() {
  if (typeof document === "undefined" || document.getElementById(STIL_ID)) return
  const s = document.createElement("style")
  s.id = STIL_ID
  s.textContent = `@keyframes vk-secim-gir { from { opacity: 0 } to { opacity: 1 } }
.vk-secim-gir { animation: vk-secim-gir .45s ease both }
@media (prefers-reduced-motion: reduce) { .vk-secim-gir { animation: none } }`
  document.head.appendChild(s)
}

/** Seçili kartın kenarı: ŞEFFAF çerçeve — çizgi ve dolgu yok, kenarı yalnız dallar sarar
    (20 Aralık 2026: altın çift cetvel kaldırıldı; altın renk dalların çiçeklerine geçti). */
export function secimCerceve(theme, sec) {
  if (!sec) return { position: "relative", isolation: "isolate" }
  return { position: "relative", isolation: "isolate", background: "transparent", border: "1px solid transparent", boxShadow: "none" }
}

/* KÖŞE FİLİZİ — dal çizilemeyecek kadar küçük ya da sık dizilmiş ögelerde seçimi gösterir:
   sol üst köşeden çıkan kısa bir filiz, iki yaprak ve altın çiçek; sağ altta küçük gonca. */
function KoseFilizi({ en, boy, dal, altin, zemin }) {
  const yaprak = (x, y, a, L = 6.5, W = 2.3) => {
    const tx = x + L * Math.cos(a), ty = y + L * Math.sin(a), mx = (x + tx) / 2, my = (y + ty) / 2
    const nx = -Math.sin(a) * W, ny = Math.cos(a) * W
    return `M${x} ${y}Q${mx + nx} ${my + ny} ${tx} ${ty}Q${mx - nx} ${my - ny} ${x} ${y}Z`
  }
  const cicek = (cx, cy, r) => [0, 72, 144, 216, 288].map(d => (
    <ellipse key={d} cx="0" cy={-r * 0.95} rx={r * 0.55} ry={r * 0.95} transform={`translate(${cx} ${cy}) rotate(${d + 10})`}
      fill={altin} fillOpacity="0.75" stroke={dal} strokeWidth="0.5" />
  ))
  return (
    <svg width={en + 16} height={boy + 16} aria-hidden="true"
      style={{ position: "absolute", left: -8, top: -8, overflow: "visible", pointerEvents: "none" }}>
      {/* sol üst: köşeyi saran kısa sürgün */}
      <path d={`M8 ${Math.min(boy * 0.75, 30) + 8} C 3 ${Math.min(boy * 0.4, 18) + 8}, 5 9, 14 5 C 22 2, ${Math.min(en * 0.35, 42) + 8} 4, ${Math.min(en * 0.45, 54) + 8} 7`}
        fill="none" stroke={dal} strokeWidth="1.1" strokeLinecap="round" />
      <path d={yaprak(5.5, Math.min(boy * 0.5, 22) + 8, Math.PI * 1.1)} fill={zemin} />
      <path d={yaprak(5.5, Math.min(boy * 0.5, 22) + 8, Math.PI * 1.1)} fill={dal} fillOpacity=".35" stroke={dal} strokeWidth=".6" />
      <path d={yaprak(Math.min(en * 0.3, 34) + 8, 4.2, -Math.PI * 0.35)} fill={zemin} />
      <path d={yaprak(Math.min(en * 0.3, 34) + 8, 4.2, -Math.PI * 0.35)} fill={dal} fillOpacity=".35" stroke={dal} strokeWidth=".6" />
      <g>{cicek(9.5, 9.5, 3.2)}<circle cx="9.5" cy="9.5" r="1.3" fill={altin} /></g>
      {/* sağ alt: gonca */}
      <path d={`M${en + 8} ${boy - 4} C ${en + 10} ${boy + 2}, ${en + 6} ${boy + 6}, ${en} ${boy + 8}`} fill="none" stroke={dal} strokeWidth="1" strokeLinecap="round" />
      <circle cx={en + 8.5} cy={boy - 5.5} r="2.2" fill={altin} fillOpacity=".9" />
    </svg>
  )
}

/** sec: seçili mi · yaricap: kartın köşe yarıçapı · sayfa: kartın durduğu zemin (dışarıdaki yaprak altı) */
// dal={false}: sık dizilmiş listelerde (yapraklar komşu ögeye taşmasın) yalnız köşe filizi
export default function SecimSusu({ sec, theme, yaricap = 10, yogunluk = 0.4, zemin, sayfa, enAz = 150, boyAz = 38, dal = true }) {
  const ref = useRef(null)
  const [olcu, setOlcu] = useState(null)
  useLayoutEffect(() => {
    if (!sec) return
    stilKur()
    const el = ref.current && ref.current.parentElement
    if (!el) return
    const olc = () => setOlcu(o => (o && o.en === el.offsetWidth && o.boy === el.offsetHeight ? o : { en: el.offsetWidth, boy: el.offsetHeight }))
    olc()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(olc)
    ro.observe(el)
    return () => ro.disconnect()
  }, [sec])
  if (!sec) return null
  const ciz = dal && olcu && olcu.en >= enAz && olcu.boy >= boyAz
  const altin = rafPaleti(theme).gold
  const z = zemin || theme.surface
  return (
    <span ref={ref} className="vk-secim-gir" aria-hidden="true"
      style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, pointerEvents: "none", zIndex: -1 }}>
      {ciz && <DalSusu en={olcu.en} boy={olcu.boy} renk={theme.accent} zemin={z} sayfa={sayfa || z} yaricap={yaricap} yogunluk={yogunluk} cicekRengi={altin} />}
      {olcu && !ciz && <KoseFilizi en={olcu.en} boy={olcu.boy} dal={dalPaleti(theme.accent, sayfa || z).dal} altin={altin} zemin={z} />}
    </span>
  )
}
