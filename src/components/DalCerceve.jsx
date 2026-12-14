/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — DAL ÇERÇEVE
   src/components/DalCerceve.jsx

   Kartın kenarını dolaşan minik dal (düz çerçeve çizgisi yerine). Kabın ölçüsü izlenir,
   dal o ölçüye göre çizilir (data/okunanDal.js → dalCerceve): yuvarlak köşeler, hafif dalgalı
   gövde, dışa bakan yapraklar, köşelerde çiçek / tomurcuk. "Dallar hafifçe salınsın" ayarına uyar.
   Kap `position: relative` olmalı; dal kenarın üstünden geçer, yapraklar dışa taşar.
   BOY DEĞİŞİRKEN (14 Aralık 2026): kart açılıp içi dolarken eski ölçüdeki dal %100 gerilip bir an
   çerçevenin içinde görünüyordu. Artık ölçü değişince dal solar; ölçü 140 ms durulunca yeni
   ölçüde çizilip yumuşakça belirir.
   ═══════════════════════════════════════════════════════════════════════════ */

import { useLayoutEffect, useMemo, useRef, useState } from "react"
import { useApp } from "../AppContext"
import { dalCerceve } from "../data/okunanDal"
import { useOkunanGorunum } from "../data/okunanGorunum"

const PAY = 9

/** renk: yoksa vurgu rengi · yaricap: kabın köşe yarıçapı (px) · tohum: desen çeşidi */
export default function DalCerceve({ renk, yaricap = 18, tohum = 0 }) {
  const { theme } = useApp()
  const { hareket } = useOkunanGorunum()
  const ref = useRef(null)
  const [olcu, setOlcu] = useState(null)
  const [gizli, setGizli] = useState(true)
  useLayoutEffect(() => {
    const kap = ref.current?.parentElement
    if (!kap) return
    let son = null, zaman = null
    const otur = () => { zaman = null; setOlcu(son); setGizli(false) }
    const olc = () => {
      const w = kap.offsetWidth, h = kap.offsetHeight
      if (son && son[0] === w && son[1] === h) return
      son = [w, h]
      setGizli(true)
      clearTimeout(zaman)
      zaman = setTimeout(otur, 140)
    }
    olc()
    let ro = null
    try { ro = new ResizeObserver(olc); ro.observe(kap) } catch { /* yoksay */ }
    return () => { clearTimeout(zaman); try { ro && ro.disconnect() } catch { /* yoksay */ } }
  }, [])
  const r = renk || theme.accent
  const uri = useMemo(() => (olcu && olcu[0] > 40 && olcu[1] > 40
    ? dalCerceve(olcu[0], olcu[1], r, theme.background, theme.text, { r: yaricap, pay: PAY, tohum, hareket: !!hareket })
    : null), [olcu, r, theme.background, theme.text, yaricap, tohum, hareket])
  return (
    <span ref={ref} aria-hidden="true" style={{
      position: "absolute", inset: `-${PAY}px`, pointerEvents: "none", zIndex: 2,
      background: uri ? `url("${uri}") 0 0 / 100% 100% no-repeat` : "none",
      opacity: gizli ? 0 : 1, transition: gizli ? "none" : "opacity .25s ease",
    }} />
  )
}
