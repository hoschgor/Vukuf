/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — DAL ÇERÇEVE
   src/components/DalCerceve.jsx

   Kartın kenarını dolaşan minik dal (düz çerçeve çizgisi yerine). Kabın ölçüsü izlenir,
   dal o ölçüye göre çizilir (data/okunanDal.js → dalCerceve): yuvarlak köşeler, hafif dalgalı
   gövde, dışa bakan yapraklar, köşelerde çiçek / tomurcuk. "Dallar hafifçe salınsın" ayarına uyar.
   Kap `position: relative` olmalı; dal kenarın üstünden geçer, yapraklar dışa taşar.

   UZAYARAK SARMA (14 Aralık 2026): kart açılıp uzarken dal silinip yeniden çizilmesin; alt kenar
   kalkar, yan dallar yeni boya doğru uzar, sonra alt kenar köşelerden ortaya doğru kapanır.
   Desen boydan bağımsız üretildiği için (okunanDal.js) üst kısım yerinde kalır. İki katman:
     • gövde: alt bant hariç her yer; maskenin boyu uzayarak açılır
     • alt bant: köşe yayları + alt kenar; iki yandan ortaya açılır (gövde bitince)
   Kart kısalırsa beklemeden yeni boyda çizilir.
   ═══════════════════════════════════════════════════════════════════════════ */

import { useLayoutEffect, useMemo, useRef, useState } from "react"
import { useApp } from "../AppContext"
import { dalCerceve } from "../data/okunanDal"
import { useOkunanGorunum } from "../data/okunanGorunum"

const PAY = 9
const AZ_HAREKET = (() => {
  try { return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches } catch { return false }
})()

/** renk: yoksa vurgu rengi · yaricap: kabın köşe yarıçapı (px) · tohum: desen çeşidi */
export default function DalCerceve({ renk, yaricap = 18, tohum = 0 }) {
  const { theme } = useApp()
  const { hareket } = useOkunanGorunum()
  const ref = useRef(null)
  const [olcu, setOlcu] = useState(null)
  // a: gövdenin açık yüksekliği (px) · aSn: uzama süresi · b: alt bant açık mı · bSn/bGec: kapanma süresi/gecikmesi
  const [m, setM] = useState({ a: 0, aSn: 0, b: false, bSn: 0, bGec: 0 })
  const bant = yaricap + 2 * PAY
  useLayoutEffect(() => {
    const kap = ref.current?.parentElement
    if (!kap) return
    let son = null, kare = 0
    const olc = () => {
      const w = kap.offsetWidth, h = kap.offsetHeight
      if (son && son[0] === w && son[1] === h) return
      const eski = son
      son = [w, h]
      setOlcu([w, h])
      const hedef = Math.max(0, h + 2 * PAY - bant)
      cancelAnimationFrame(kare)
      if (AZ_HAREKET || (eski && h <= eski[1] + 1)) {   // kısaldı (ya da hareket azaltılmış): hemen tam
        setM({ a: hedef, aSn: 0, b: true, bSn: 0, bGec: 0 })
        return
      }
      // Uzadı ya da ilk açılış: alt bant hemen kalkar; gövde (ilkte üst banttan) yeni boya uzar
      const bas = eski ? null : bant
      const mesafe = eski ? h - eski[1] : hedef - bant
      const aSn = Math.min(0.9, Math.max(0.3, mesafe / 650))
      setM(x => ({ a: bas ?? x.a, aSn: bas != null ? 0 : x.aSn, b: false, bSn: 0, bGec: 0 }))
      kare = requestAnimationFrame(() => {
        kare = requestAnimationFrame(() => setM({ a: hedef, aSn, b: true, bSn: 0.45, bGec: aSn * 0.85 }))
      })
    }
    olc()
    let ro = null
    try { ro = new ResizeObserver(olc); ro.observe(kap) } catch { /* yoksay */ }
    return () => { cancelAnimationFrame(kare); try { ro && ro.disconnect() } catch { /* yoksay */ } }
  }, [bant])
  const r = renk || theme.accent
  const uri = useMemo(() => (olcu && olcu[0] > 40 && olcu[1] > 40
    ? dalCerceve(olcu[0], olcu[1], r, theme.background, theme.text, { r: yaricap, pay: PAY, tohum, hareket: !!hareket })
    : null), [olcu, r, theme.background, theme.text, yaricap, tohum, hareket])
  const zemin = uri ? `url("${uri}") 0 0 / 100% 100% no-repeat` : "none"
  const katman = { position: "absolute", inset: 0, background: zemin }
  const dolu = "linear-gradient(#000, #000)"
  const govdeMaske = {
    maskImage: dolu, WebkitMaskImage: dolu, maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat",
    maskPosition: "0 0", WebkitMaskPosition: "0 0",
    maskSize: `100% ${m.a}px`, WebkitMaskSize: `100% ${m.a}px`,
    transition: m.aSn ? `mask-size ${m.aSn}s cubic-bezier(.3,.6,.4,1), -webkit-mask-size ${m.aSn}s cubic-bezier(.3,.6,.4,1)` : "none",
  }
  const bantGenis = m.b ? "51%" : "0%"
  const bantMaske = {
    maskImage: `${dolu}, ${dolu}`, WebkitMaskImage: `${dolu}, ${dolu}`,
    maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat",
    maskPosition: "left bottom, right bottom", WebkitMaskPosition: "left bottom, right bottom",
    maskSize: `${bantGenis} ${bant}px, ${bantGenis} ${bant}px`, WebkitMaskSize: `${bantGenis} ${bant}px, ${bantGenis} ${bant}px`,
    transition: m.bSn ? `mask-size ${m.bSn}s ease-out ${m.bGec}s, -webkit-mask-size ${m.bSn}s ease-out ${m.bGec}s` : "none",
  }
  return (
    <span ref={ref} aria-hidden="true" style={{ position: "absolute", inset: `-${PAY}px`, pointerEvents: "none", zIndex: 2 }}>
      <span style={{ ...katman, ...govdeMaske }} />
      <span style={{ ...katman, ...bantMaske }} />
    </span>
  )
}
