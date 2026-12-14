/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — DAL ÇERÇEVE
   src/components/DalCerceve.jsx

   Kartın kenarını dolaşan minik dal (düz çerçeve çizgisi yerine). Kabın ölçüsü izlenir,
   dal o ölçüye göre çizilir (data/okunanDal.js → dalCerceve): yuvarlak köşeler, hafif dalgalı
   gövde, dışa bakan yapraklar, köşelerde çiçek / tomurcuk. "Dallar hafifçe salınsın" ayarına uyar.
   Kap `position: relative` olmalı; dal kenarın üstünden geçer, yapraklar dışa taşar.

   UZAYARAK / ÇEKİLEREK (14 Aralık 2026): boy değişince dal silinip yeniden çizilmez.
     • Uzarken: alt kenar kalkar, yan dallar yeni boya uzar, alt kenar köşelerden ortaya kapanır.
     • Kısalırken: alt kenar kalkar, yan dallar yukarı çekilir, alt kenar yeniden kapanır.
   Desen boydan bağımsız (okunanDal.js) olduğu için üst kısım iki boyda da birebir aynı.
   Yeni çizim önce çözülür (decode), sonra eskisinin yerine konur; resim kendi piksel ölçüsünde
   gösterilir (esnetilmez). Esnetme ve çözülmeden gösterme, değişim anında üstte eski dalın
   sınırını bir an gösteriyordu.
   ═══════════════════════════════════════════════════════════════════════════ */

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { useApp } from "../AppContext"
import { dalCerceve } from "../data/okunanDal"
import { useOkunanGorunum } from "../data/okunanGorunum"

const PAY = 9
const AZ_HAREKET = (() => {
  try { return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches } catch { return false }
})()
// Resmi göstermeden önce çöz (en çok 400 ms bekle)
function coz(uri) {
  return new Promise((bitti) => {
    let oldu = false
    const son = () => { if (!oldu) { oldu = true; bitti() } }
    setTimeout(son, 400)
    try {
      const im = new Image()
      im.onload = son; im.onerror = son
      im.src = uri
      if (im.decode) im.decode().then(son, son)
    } catch { son() }
  })
}
const sureHesap = (px) => Math.min(0.9, Math.max(0.3, Math.abs(px) / 650))

/** renk: yoksa vurgu rengi · yaricap: kabın köşe yarıçapı (px) · tohum: desen çeşidi */
export default function DalCerceve({ renk, yaricap = 18, tohum = 0 }) {
  const { theme } = useApp()
  const { hareket } = useOkunanGorunum()
  const ref = useRef(null)
  const bant = yaricap + 2 * PAY
  // g: gösterilen çizim { uri, w, h } · a: gövdenin açık yüksekliği · b: alt bant açık mı
  const [g, setG] = useState(null)
  const [m, setM] = useState({ a: 0, aSn: 0, b: false, bSn: 0, bGec: 0 })
  const r = renk || theme.accent
  const uretRef = useRef(null)
  uretRef.current = (w, h) => dalCerceve(w, h, r, theme.background, theme.text, { r: yaricap, pay: PAY, tohum, hareket: !!hareket })
  const durum = useRef({ g: null, a: 0, sira: 0, zaman: 0 })

  // Ölçü değişimi → sıralı geçiş
  useLayoutEffect(() => {
    const kap = ref.current?.parentElement
    if (!kap) return
    const d = durum.current
    let son = null
    const mYaz = (x) => { if ("a" in x) d.a = x.a; setM(o => ({ ...o, ...x })) }
    const gYaz = (y) => { d.g = y; setG(y) }
    const gec = async (w, h) => {
      const sira = ++d.sira
      clearTimeout(d.zaman)
      const hedef = Math.max(0, h + 2 * PAY - bant)
      const uri = w > 40 && h > 40 ? uretRef.current(w, h) : null
      const yeni = uri ? { uri, w, h } : null
      const eski = d.g
      if (!yeni) { gYaz(null); return }
      if (AZ_HAREKET || !eski) {
        await coz(uri); if (sira !== d.sira) return
        gYaz(yeni)
        if (AZ_HAREKET) { mYaz({ a: hedef, aSn: 0, b: true, bSn: 0, bGec: 0 }); return }
        // İlk görünüş: üst banttan aşağı sarar
        mYaz({ a: bant, aSn: 0, b: false, bSn: 0, bGec: 0 })
        requestAnimationFrame(() => requestAnimationFrame(() => {
          if (sira !== d.sira) return
          const aSn = sureHesap(hedef - bant)
          mYaz({ a: hedef, aSn, b: true, bSn: 0.45, bGec: aSn * 0.85 })
        }))
        return
      }
      if (h >= eski.h) {
        // UZADI: alt bant kalkar, yeni çizim (çözülünce) eski açıklıkla konur, gövde uzar
        mYaz({ b: false, bSn: 0, bGec: 0 })
        await coz(uri); if (sira !== d.sira) return
        gYaz(yeni)
        requestAnimationFrame(() => requestAnimationFrame(() => {
          if (sira !== d.sira) return
          const aSn = sureHesap(hedef - d.a)
          mYaz({ a: hedef, aSn, b: true, bSn: 0.45, bGec: aSn * 0.85 })
        }))
      } else {
        // KISALDI: alt bant kalkar, eski çizimin gövdesi yeni boya çekilir; sonra yeni çizim + alt bant
        const hazir = coz(uri)
        const aSn = sureHesap(d.a - hedef)
        mYaz({ b: false, bSn: 0, bGec: 0 })
        requestAnimationFrame(() => { if (sira === d.sira) mYaz({ a: hedef, aSn }) })
        await Promise.all([hazir, new Promise(t => { d.zaman = setTimeout(t, aSn * 1000) })])
        if (sira !== d.sira) return
        gYaz(yeni)
        mYaz({ a: hedef, aSn: 0 })
        requestAnimationFrame(() => requestAnimationFrame(() => { if (sira === d.sira) mYaz({ b: true, bSn: 0.4, bGec: 0 }) }))
      }
    }
    const olc = () => {
      const w = kap.offsetWidth, h = kap.offsetHeight
      if (son && son[0] === w && son[1] === h) return
      son = [w, h]
      gec(w, h)
    }
    olc()
    let ro = null
    try { ro = new ResizeObserver(olc); ro.observe(kap) } catch { /* yoksay */ }
    return () => { d.sira++; clearTimeout(d.zaman); try { ro && ro.disconnect() } catch { /* yoksay */ } }
  }, [bant])

  // Renk / tema / salınım değişince aynı ölçüde yeniden çiz (geçişsiz)
  const ilk = useRef(true)
  useEffect(() => {
    if (ilk.current) { ilk.current = false; return }
    const d = durum.current
    if (!d.g) return
    const y = { uri: uretRef.current(d.g.w, d.g.h), w: d.g.w, h: d.g.h }
    d.g = y; setG(y)
  }, [r, theme.background, theme.text, yaricap, tohum, hareket])

  const zemin = g ? `url("${g.uri}") 0 0 / ${g.w + 2 * PAY}px ${g.h + 2 * PAY}px no-repeat` : "none"
  const katman = { position: "absolute", left: 0, top: 0, right: 0, bottom: 0, background: zemin, overflow: "visible" }
  const dolu = "linear-gradient(#000, #000)"
  const egri = "cubic-bezier(.3,.6,.4,1)"
  // Gövde maskesi yukarıdan ölçülür; çizim kartın altına taşabilir (kısalırken) → katman çizim boyunda
  const yuks = g ? g.h + 2 * PAY : 0
  const govde = {
    ...katman, bottom: "auto", height: `${yuks}px`,
    maskImage: dolu, WebkitMaskImage: dolu, maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat",
    maskPosition: "0 0", WebkitMaskPosition: "0 0",
    maskSize: `100% ${m.a}px`, WebkitMaskSize: `100% ${m.a}px`,
    transition: m.aSn ? `mask-size ${m.aSn}s ${egri}, -webkit-mask-size ${m.aSn}s ${egri}` : "none",
  }
  const genis = m.b ? "51%" : "0%"
  const altBant = {
    ...katman, bottom: "auto", height: `${yuks}px`,
    maskImage: `${dolu}, ${dolu}`, WebkitMaskImage: `${dolu}, ${dolu}`,
    maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat",
    maskPosition: "left bottom, right bottom", WebkitMaskPosition: "left bottom, right bottom",
    maskSize: `${genis} ${bant}px, ${genis} ${bant}px`, WebkitMaskSize: `${genis} ${bant}px, ${genis} ${bant}px`,
    transition: m.bSn ? `mask-size ${m.bSn}s ease-out ${m.bGec}s, -webkit-mask-size ${m.bSn}s ease-out ${m.bGec}s` : "none",
  }
  return (
    <span ref={ref} aria-hidden="true" style={{ position: "absolute", inset: `-${PAY}px`, pointerEvents: "none", zIndex: 2 }}>
      {g && <span style={govde} />}
      {g && <span style={altBant} />}
    </span>
  )
}
