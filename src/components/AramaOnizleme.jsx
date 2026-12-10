/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — ARAMA SONUCU ÖNİZLEMESİ (kitabın içindeymiş gibi kaydırılır)
   src/components/AramaOnizleme.jsx

   Arama → kitap sonuçlarında bir kartın "Önizle" düğmesiyle açılır. Bulunan satırın
   sayfası ve komşu sayfalar aynı kutuda okunur; kutunun başına / sonuna yaklaşınca önceki
   ve sonraki sayfalar eklenir (başa eklemede okunan yer kaymaz). Bulunan satır vurgulu,
   aranan söz her satırda işaretli.
   Düğmeler: "Küçült" (önizleme kapanır, sonuç listesine devam) · "Kitapta aç" (okuma ekranının
   kendi aramasında "Oraya git"). Kartlardaki göz düğmesi: OnizleDugmesi (aşağıda).
   Dipnot satırları (§…) ve okuma ekranının biçim işaretleri (⟦C⟧, ⟦H1⟧ …) gösterilmez.
   ═══════════════════════════════════════════════════════════════════════════ */

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { BookOpen, Minimize2, Eye } from "lucide-react"
import DalCentik from "./DalCentik"

const EK = 2                 // kenara yaklaşınca eklenen sayfa sayısı
const KENAR_PX = 260         // kenara bu kadar yaklaşınca yeni sayfa gelir
const temizle = (s) => s.replace(/⟦[^⟧]*⟧/g, "")

function Satir({ metin, bul, hedef, theme }) {
  const m = bul ? bul(metin) : null
  return (
    <p dir="auto" data-hedef={hedef ? "1" : undefined}
      style={{
        position: hedef ? "relative" : undefined,
        margin: "0 0 0.55em", padding: hedef ? "4px 8px 4px 18px" : 0, borderRadius: "8px",
        background: hedef ? `${theme.accent}14` : "transparent",
      }}>
      {hedef && <DalCentik en={11} sol={2} ust={3} alt={3} />}
      {m ? (
        <>
          {metin.slice(0, m.bas)}
          <mark style={{ background: `${theme.accent}33`, color: "inherit", borderRadius: "3px", padding: "0 1px" }}>{metin.slice(m.bas, m.son)}</mark>
          {metin.slice(m.son)}
        </>
      ) : metin}
    </p>
  )
}

/* GÖZ DÜĞMESİ — sonuç kartında önizlemeyi açar. Fareli cihazda kartın üzerine gelinince
   (ya da klavyeyle odaklanınca) belirir, göz yormasın; dokunmatikte hep görünür.
   Kart öğesine `className="vk-onizle-kart"` verilir. */
const STIL_ID = "vk-onizle-stil"
function stilKur() {
  if (typeof document === "undefined" || document.getElementById(STIL_ID)) return
  const st = document.createElement("style")
  st.id = STIL_ID
  st.textContent = `@media (hover: hover) and (pointer: fine) {
  .vk-onizle-kart .vk-onizle-dugme { opacity: 0; transition: opacity .15s ease; }
  .vk-onizle-kart:hover .vk-onizle-dugme, .vk-onizle-kart:focus-within .vk-onizle-dugme { opacity: 1; }
}`
  document.head.appendChild(st)
}
export function OnizleDugmesi({ theme, onClick, title = "Önizle" }) {
  stilKur()
  return (
    <button className="vk-onizle-dugme" onClick={(e) => { e.stopPropagation(); onClick() }} title={title} aria-label={title}
      style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center", width: "44px", height: "28px",
        borderRadius: "999px", flexShrink: 0, padding: 0, cursor: "pointer",
        border: `1px solid ${theme.accent}55`, background: `${theme.accent}12`, color: theme.accent,
      }}>
      <Eye size={18} />
    </button>
  )
}

/** sayfalar: kitabın [{ sayfa, metin }] dizisi · sonuc: { kitapAd, sayfaNo, satirIdx }
    bul(satir) → { bas, son } | null · onKucult · onAc · acEtiket · yukseklik (kutu boyu) */
export default function AramaOnizleme({ theme, sayfalar, sonuc, bul, onKucult, onAc, isMobile, acEtiket = "Kitapta aç", yukseklik }) {
  const kutuRef = useRef(null)
  const hedefIdx = Math.max(0, sayfalar.findIndex(s => s.sayfa === sonuc.sayfaNo))
  const [aralik, setAralik] = useState(() => [Math.max(0, hedefIdx - 1), Math.min(sayfalar.length - 1, hedefIdx + 1)])
  const oncekiBoy = useRef(null)
  const [ustSayfa, setUstSayfa] = useState(sonuc.sayfaNo)

  // Açılışta bulunan satır kutunun üst üçte birine gelir
  useLayoutEffect(() => {
    const kutu = kutuRef.current
    const h = kutu?.querySelector("[data-hedef]")
    if (kutu && h) kutu.scrollTop = Math.max(0, h.offsetTop - kutu.clientHeight * 0.3)
  }, [])
  // Başa sayfa eklenince okunan yer yerinde kalsın
  useLayoutEffect(() => {
    const kutu = kutuRef.current
    if (kutu && oncekiBoy.current != null) {
      kutu.scrollTop += kutu.scrollHeight - oncekiBoy.current
      oncekiBoy.current = null
    }
  }, [aralik[0]])   // eslint-disable-line react-hooks/exhaustive-deps

  const kaydir = () => {
    const kutu = kutuRef.current
    if (!kutu) return
    const [b, s] = aralik
    if (kutu.scrollTop < KENAR_PX && b > 0) {
      oncekiBoy.current = kutu.scrollHeight
      setAralik([Math.max(0, b - EK), s])
    } else if (kutu.scrollHeight - kutu.scrollTop - kutu.clientHeight < KENAR_PX && s < sayfalar.length - 1) {
      setAralik([b, Math.min(sayfalar.length - 1, s + EK)])
    }
    // Üstte görünen sayfa (başlıktaki "s. N")
    const ust = kutu.getBoundingClientRect().top + 8
    let no = null
    for (const el of kutu.querySelectorAll("[data-sayfa]")) {
      if (el.getBoundingClientRect().bottom > ust) { no = el.getAttribute("data-sayfa"); break }
    }
    if (no != null) setUstSayfa(v => (String(v) === no ? v : no))
  }
  useEffect(() => { kaydir() }, [aralik[1]])   // eslint-disable-line react-hooks/exhaustive-deps

  const dugme = (vurgu) => ({
    display: "inline-flex", alignItems: "center", gap: "6px", padding: "7px 12px", borderRadius: "999px",
    border: `1px solid ${vurgu ? theme.accent : theme.border}`, background: vurgu ? theme.accent : theme.surface,
    color: vurgu ? "#fff" : theme.text, fontSize: "12.5px", fontWeight: 600, fontFamily: "inherit", cursor: "pointer", flexShrink: 0,
  })

  return (
    <div style={{ borderRadius: "12px", border: `1px solid ${theme.accent}55`, background: theme.surface, overflow: "hidden", boxShadow: "0 4px 18px rgba(0,0,0,0.08)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 10px", borderBottom: `1px solid ${theme.border}`, background: `${theme.accent}0d` }}>
        <span style={{ flex: 1, minWidth: 0, fontSize: "12px", color: theme.accent, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          <b>{sonuc.kitapAd}</b> <span style={{ color: theme.textSecondary }}>· s. {ustSayfa}</span>
        </span>
        <button onClick={onKucult} style={dugme(false)} title="Önizlemeyi küçült, sonuçlara devam">
          <Minimize2 size={14} /> Küçült
        </button>
        <button onClick={onAc} style={dugme(true)} title="Bu yere git">
          <BookOpen size={14} /> {acEtiket}
        </button>
      </div>
      <div ref={kutuRef} onScroll={kaydir}
        style={{
          // relative: satırların offsetTop'u bu kutuya göre ölçülür (bulunan satıra kaydırma)
          position: "relative",
          height: yukseklik || (isMobile ? "58vh" : "min(62vh, 560px)"), overflowY: "auto", overscrollBehavior: "contain",
          padding: "14px 16px 24px", fontSize: "15px", lineHeight: 1.75, color: theme.text,
          overflowWrap: "anywhere", WebkitOverflowScrolling: "touch",
        }}>
        {aralik[0] > 0 && <div style={{ textAlign: "center", fontSize: "11px", color: theme.textSecondary, paddingBottom: "8px" }}>⋯</div>}
        {sayfalar.slice(aralik[0], aralik[1] + 1).map((sf, i) => {
          const pi = aralik[0] + i
          const satirlar = (sf.metin || "").split("\n")
          return (
            <div key={sf.sayfa} data-sayfa={sf.sayfa}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", margin: i ? "18px 0 12px" : "0 0 10px", color: theme.textSecondary, fontSize: "11px" }}>
                <span style={{ flex: 1, height: "1px", background: theme.border }} />s. {sf.sayfa}<span style={{ flex: 1, height: "1px", background: theme.border }} />
              </div>
              {satirlar.map((s, si) => {
                if (!s.trim() || s.startsWith("§")) return null
                return <Satir key={si} metin={temizle(s)} bul={bul} theme={theme} hedef={pi === hedefIdx && si === sonuc.satirIdx} />
              })}
            </div>
          )
        })}
        {aralik[1] >= sayfalar.length - 1 && (
          <div style={{ textAlign: "center", fontSize: "11px", color: theme.textSecondary, paddingTop: "10px" }}>Kitabın sonu</div>
        )}
      </div>
    </div>
  )
}
