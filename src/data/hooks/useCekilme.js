/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — OYNATICININ KENARA ÇEKİLMESİ (simge görünümü kapalıyken otomatik gizleme)
   src/data/hooks/useCekilme.js

   tip "sure": süre dolunca çekilir; bilgi şeridi gibi ekrana dokununca ya da hızlı kaydırınca
   geri gelir ve süre yeniden başlar.
   tip "kaydirma": aşağı kaydırınca çekilir, yukarı kaydırınca geri gelir; en üstte hep görünür.
   Yalnız elle kaydırma sayılır (tekerlek / parmak / tuş): okunan yeri takip eden kendiliğinden
   kaydırma oynatıcıyı çekmez. Yalnız büyük kaydırma alanları izlenir (paneller, listeler değil).
   etkin: false iken görünür kalır · durdur: true iken (ayar kutusu açık vb.) görünür kalır ·
   dokunus: oynatıcıya dokunuldukça artan sayı (süre yeniden başlar) ·
   baslangic: okuma yeniden başladıkça değişen değer (görünür olur, kısa süre kaydırma sayılmaz)
   ═══════════════════════════════════════════════════════════════════════════ */
import { useEffect, useRef, useState } from "react"

const YON_ESIK = 28

export default function useCekilme({ etkin, tip, sn = 8, durdur = false, dokunus = 0, baslangic = 0 }) {
  const [cekildi, setCekildi] = useState(false)
  const [tazele, setTazele] = useState(0)
  const baslamaRef = useRef(0)

  useEffect(() => { if (!etkin || durdur) setCekildi(false) }, [etkin, durdur])
  useEffect(() => { baslamaRef.current = performance.now(); setCekildi(false) }, [baslangic])

  // Süre dolunca
  useEffect(() => {
    if (!etkin || tip !== "sure" || cekildi || durdur) return
    const t = setTimeout(() => setCekildi(true), Math.max(1, sn) * 1000)
    return () => clearTimeout(t)
  }, [etkin, tip, sn, cekildi, durdur, dokunus, tazele])

  // Elle kaydırma izleyicisi (iki şekil için ortak)
  useEffect(() => {
    if (!etkin) return
    let elle = 0, son = null, birikim = 0
    const el_ = () => { elle = performance.now() }
    const goster = () => { setCekildi(false); setTazele(n => n + 1) }
    const kaydi = (e) => {
      const simdi = performance.now()
      if (simdi - elle > 900 || simdi - baslamaRef.current < 1500) return
      const el = e.target === document ? (document.scrollingElement || document.documentElement) : e.target
      if (!el || typeof el.scrollTop !== "number") return
      if (el.clientHeight < (window.innerHeight || 0) * 0.5 || el.scrollHeight < el.clientHeight + 200) return
      const y = el.scrollTop
      if (!son || son.el !== el) { son = { el, y, t: simdi }; birikim = 0; return }
      const d = y - son.y, dt = simdi - son.t
      son.y = y; son.t = simdi
      if (tip === "sure") {
        if (dt > 0 && dt < 250 && Math.abs(d) / dt > 1.6) goster()      // ~1600 px/sn üstü
        return
      }
      if (y <= 4) { birikim = 0; setCekildi(false); return }
      if (!d) return
      if (Math.sign(d) !== Math.sign(birikim)) birikim = 0
      birikim += d
      if (birikim >= YON_ESIK) setCekildi(true)
      else if (birikim <= -YON_ESIK) setCekildi(false)
    }
    // Süreli: ekrana dokununca geri gelir
    const tik = () => { if (tip === "sure") goster() }
    window.addEventListener("scroll", kaydi, { capture: true, passive: true })
    document.addEventListener("click", tik, true)
    for (const o of ["wheel", "touchmove", "keydown"]) window.addEventListener(o, el_, { capture: true, passive: true })
    return () => {
      window.removeEventListener("scroll", kaydi, { capture: true })
      document.removeEventListener("click", tik, true)
      for (const o of ["wheel", "touchmove", "keydown"]) window.removeEventListener(o, el_, { capture: true })
    }
  }, [etkin, tip])

  return etkin && !durdur && cekildi
}
