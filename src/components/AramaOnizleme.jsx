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
   ÖNCEKİ / SONRAKİ SONUÇ (20 Aralık 2026): onOnceki / onSonraki verilirse önizleme sağa sola
   sürüklenerek (ya da başlıktaki oklarla, ← → tuşlarıyla) komşu sonuca geçer. Sürüklerken
   komşu sonucun kısa önizlemesi yanından girer; bırakışta hız da hesaba katılır.
   ═══════════════════════════════════════════════════════════════════════════ */

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { BookOpen, Minimize2, Eye, ChevronLeft, ChevronRight } from "lucide-react"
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
    bul(satir) → { bas, son } | null · onKucult · onAc · acEtiket · yukseklik (kutu boyu)
    onOnceki / onSonraki (yoksa geçiş yok) · sira / toplam (başlıkta "3 / 120")
    komsu(yon) → komşu sonuç ({ kitapAd, sayfaNo, onizleme }) · girdi: yeni açıldıysa içerik hafifçe belirir */
export default function AramaOnizleme({ theme, sayfalar, sonuc, bul, onKucult, onAc, isMobile, acEtiket = "Kitapta aç", yukseklik,
  onOnceki, onSonraki, sira, toplam, komsu, girdi = false }) {
  const kutuRef = useRef(null)
  const rayRef = useRef(null)
  const cb = useRef({}); cb.current = { onOnceki, onSonraki }
  const [golge, setGolge] = useState(false)
  // Sağa sola sürükleme (yatay yön ilk 10 px'te belirlenir; dikey kaydırma bozulmaz)
  useEffect(() => {
    const el = rayRef.current
    if (!el || (!onOnceki && !onSonraki)) return
    let bas = null, yatay = null, dx = 0, kare = 0, izler = [], bitti = false, surukledi = false
    const yaz = () => { kare = 0; const f = dx < 0 ? cb.current.onSonraki : cb.current.onOnceki; el.style.transform = `translate3d(${dx * (f ? 1 : 0.18)}px,0,0)` }
    const asagi = (e) => {
      if (bitti || (e.pointerType === "mouse" && e.button !== 0) || e.target.closest?.("button, input, a")) return
      bas = { x: e.clientX, y: e.clientY, id: e.pointerId }; yatay = null; dx = 0; izler = [{ x: e.clientX, t: e.timeStamp }]
    }
    const hareket = (e) => {
      if (!bas || e.pointerId !== bas.id) return
      const ddx = e.clientX - bas.x, ddy = e.clientY - bas.y
      if (yatay === null) {
        if (Math.abs(ddx) < 10 && Math.abs(ddy) < 10) return
        yatay = Math.abs(ddx) > Math.abs(ddy) * 1.4
        if (!yatay) { bas = null; return }
        try { el.setPointerCapture(e.pointerId) } catch { /* yoksay */ }
        el.style.willChange = "transform"; setGolge(true)
      }
      dx = ddx
      izler.push({ x: e.clientX, t: e.timeStamp })
      while (izler.length > 2 && e.timeStamp - izler[0].t > 100) izler.shift()
      if (!kare) kare = requestAnimationFrame(yaz)
    }
    const yukari = (e) => {
      if (!bas || e.pointerId !== bas.id) return
      const y = yatay; bas = null; yatay = null
      if (!y) return
      surukledi = true; setTimeout(() => { surukledi = false }, 50)
      if (kare) { cancelAnimationFrame(kare); kare = 0 }
      const a = izler[0], b = izler[izler.length - 1]
      const hiz = b && a && b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0
      const f = dx < 0 ? cb.current.onSonraki : cb.current.onOnceki
      const en = el.offsetWidth || 1
      if (f && (Math.abs(dx) > Math.min(80, en * 0.25) || (Math.abs(hiz) > 0.35 && Math.abs(dx) > 18 && Math.sign(hiz) === Math.sign(dx)))) {
        bitti = true
        const yol = (en + 16) * (dx < 0 ? -1 : 1)
        const sure = Math.round(Math.min(280, Math.max(140, Math.abs(yol - dx) / Math.max(Math.abs(hiz), 1.3))))
        el.style.transition = `transform ${sure}ms cubic-bezier(.2,.75,.3,1)`
        el.style.transform = `translate3d(${yol}px,0,0)`
        setTimeout(() => f(), sure)
      } else {
        el.style.transition = "transform .3s cubic-bezier(.25,.9,.3,1)"; el.style.transform = ""
        setTimeout(() => { el.style.transition = ""; el.style.willChange = ""; setGolge(false) }, 320)
      }
    }
    const tik = (e) => { if (surukledi) { e.stopPropagation(); e.preventDefault() } }
    const iptal = () => { if (bas && yatay) { el.style.transition = "transform .3s ease"; el.style.transform = ""; setTimeout(() => setGolge(false), 320) } bas = null; yatay = null }
    const tus = (e) => {
      if (document.activeElement?.matches?.("input, textarea, select, [contenteditable='true']")) return
      if (e.key === "ArrowRight" && cb.current.onSonraki) cb.current.onSonraki()
      else if (e.key === "ArrowLeft" && cb.current.onOnceki) cb.current.onOnceki()
    }
    el.addEventListener("pointerdown", asagi); el.addEventListener("pointermove", hareket)
    el.addEventListener("pointerup", yukari); el.addEventListener("pointercancel", iptal)
    el.addEventListener("click", tik, true); window.addEventListener("keydown", tus)
    return () => {
      if (kare) cancelAnimationFrame(kare)
      el.removeEventListener("pointerdown", asagi); el.removeEventListener("pointermove", hareket)
      el.removeEventListener("pointerup", yukari); el.removeEventListener("pointercancel", iptal)
      el.removeEventListener("click", tik, true); window.removeEventListener("keydown", tus)
    }
  }, [!!onOnceki, !!onSonraki]) // eslint-disable-line react-hooks/exhaustive-deps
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

  const gecis = !!(onOnceki || onSonraki)
  const okDugme = (yon, f) => (
    <button onClick={f || undefined} disabled={!f} aria-label={yon < 0 ? "Önceki sonuç" : "Sonraki sonuç"} title={yon < 0 ? "Önceki sonuç" : "Sonraki sonuç"}
      style={{ width: "28px", height: "28px", borderRadius: "50%", flexShrink: 0, padding: 0, display: "flex", alignItems: "center", justifyContent: "center",
        border: `1px solid ${f ? `${theme.accent}66` : theme.border}`, background: "transparent", color: f ? theme.accent : `${theme.textSecondary}66`, cursor: f ? "pointer" : "default" }}>
      {yon < 0 ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
    </button>
  )
  // Sürüklerken yanından giren komşu sonuç (kısa önizleme)
  const hayalet = (yon) => {
    const k = golge && komsu ? komsu(yon) : null
    if (!k) return null
    const m = bul ? bul(k.onizleme || "") : null
    return (
      <div aria-hidden="true" style={{
        position: "absolute", top: 0, bottom: 0, width: "100%", [yon > 0 ? "left" : "right"]: "calc(100% + 16px)",
        borderRadius: "12px", border: `1px solid ${theme.accent}55`, background: theme.surface, overflow: "hidden", pointerEvents: "none",
      }}>
        <div style={{ padding: "8px 10px", borderBottom: `1px solid ${theme.border}`, background: `${theme.accent}0d`, fontSize: "12px", color: theme.accent }}>
          <b>{k.kitapAd}</b> <span style={{ color: theme.textSecondary }}>· s. {k.sayfaNo}</span>
          {sira != null && toplam != null && <span style={{ float: "right", color: theme.textSecondary }}>{sira + yon} / {toplam}</span>}
        </div>
        <div style={{ padding: "14px 16px", fontSize: "15px", lineHeight: 1.75, color: theme.text }}>
          {m ? <>{k.onizleme.slice(0, m.bas)}<mark style={{ background: `${theme.accent}33`, color: "inherit", borderRadius: "3px" }}>{k.onizleme.slice(m.bas, m.son)}</mark>{k.onizleme.slice(m.son)}</> : k.onizleme}
        </div>
      </div>
    )
  }

  return (
    <div style={{ position: "relative", overflow: "hidden", borderRadius: "12px" }}>
    <div ref={rayRef} style={{ position: "relative", touchAction: gecis ? "pan-y" : undefined }}>
    {hayalet(-1)}{hayalet(1)}
    <div style={{ borderRadius: "12px", border: `1px solid ${theme.accent}55`, background: theme.surface, overflow: "hidden", boxShadow: "0 4px 18px rgba(0,0,0,0.08)",
      animation: girdi ? "vk-aro-gir .18s ease-out" : undefined }}>
      {girdi && <style>{`@keyframes vk-aro-gir { from { opacity: .55 } to { opacity: 1 } }`}</style>}
      {/* Başlık: dar yerde iki satıra iner (gezinme + başlık / düğmeler), sığarsa tek satır */}
      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "6px 8px", padding: "8px 10px", borderBottom: `1px solid ${theme.border}`, background: `${theme.accent}0d` }}>
        <div style={{ flex: "1 1 170px", minWidth: 0, display: "flex", alignItems: "center", gap: "8px" }}>
          {gecis && okDugme(-1, onOnceki)}
          {gecis && sira != null && toplam != null && (
            <span style={{ flexShrink: 0, fontSize: "11.5px", color: theme.accent, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{sira}/{toplam}</span>
          )}
          {gecis && okDugme(1, onSonraki)}
          <span style={{ flex: 1, minWidth: 0, fontSize: "12px", color: theme.accent, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            <b>{sonuc.kitapAd}</b> <span style={{ color: theme.textSecondary }}>· s. {ustSayfa}</span>
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginLeft: "auto" }}>
          <button onClick={onKucult} style={dugme(false)} title="Önizlemeyi küçült, sonuçlara devam" aria-label="Küçült">
            <Minimize2 size={14} /> Küçült
          </button>
          <button onClick={onAc} style={dugme(true)} title="Bu yere git">
            <BookOpen size={14} /> {acEtiket}
          </button>
        </div>
      </div>
      <div ref={kutuRef} onScroll={kaydir}
        style={{
          // relative: satırların offsetTop'u bu kutuya göre ölçülür (bulunan satıra kaydırma)
          position: "relative",
          height: yukseklik || (isMobile ? "58vh" : "min(62vh, 560px)"), overflowY: "auto", overscrollBehavior: "contain",
          padding: "14px 16px 24px", fontSize: "15px", lineHeight: 1.75, color: theme.text,
          overflowWrap: "anywhere", WebkitOverflowScrolling: "touch",
          // Kutu kendi kaydırma kutusu: yatay sürükleme tarayıcıya değil bize kalsın
          touchAction: gecis ? "pan-y" : undefined,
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
    </div>
    </div>
  )
}
