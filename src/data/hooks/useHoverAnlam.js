/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — ÜZERİNE GELİNCE ANLAM (fare kullanılan ekranlar)
   src/data/hooks/useHoverAnlam.js

   Kelime anlamı / lügat "gizli" iken fareyle kelimenin üstünde kısa bir süre durunca pencere
   açılır, ayrılınca kapanır. Dokunmatik ekranlarda devre dışıdır (hover: hover, pointer: fine).
   Fare hareketi React durumunu değiştirmez: yalnız gecikme dolunca bir kez açılır, ayrılınca
   bir kez kapanır; pencerenin üstüne geçilirse kapanma iptal edilir.
   ═══════════════════════════════════════════════════════════════════════════ */
import { useCallback, useEffect, useRef, useState } from "react"

const SORGU = "(hover: hover) and (pointer: fine)"

/** Cihaz fareyle mi kullanılıyor? (ekran değişince güncellenir) */
export function useHoverDestek() {
  const [var_, setVar] = useState(() => {
    try { return window.matchMedia(SORGU).matches } catch { return false }
  })
  useEffect(() => {
    let mq
    try { mq = window.matchMedia(SORGU) } catch { return undefined }
    const f = () => setVar(mq.matches)
    mq.addEventListener?.("change", f)
    return () => mq.removeEventListener?.("change", f)
  }, [])
  return var_
}

/** Kelime öğesinden, tıklama işleyicilerinin beklediği biçimde sahte olay üretir */
export function hoverOlayi(el) {
  const r = el.getBoundingClientRect()
  return { currentTarget: el, target: el, clientX: r.left + r.width / 2, clientY: r.bottom - 2, hover: true }
}

/** Açma/kapama zamanlayıcısı. ac(...args) gecikmeyle, kapat() ayrılınca kısa bir payla çağrılır. */
export function useHoverZamanlayici({ ac, kapat, acGecikme = 320, kapatGecikme = 220 }) {
  const t = useRef({ ac: 0, kapat: 0, acik: false })
  const acRef = useRef(ac), kapatRef = useRef(kapat)
  acRef.current = ac; kapatRef.current = kapat

  const gir = useCallback((...args) => {
    clearTimeout(t.current.kapat); clearTimeout(t.current.ac)
    t.current.ac = setTimeout(() => { t.current.acik = true; acRef.current(...args) }, acGecikme)
  }, [acGecikme])
  const cik = useCallback(() => {
    clearTimeout(t.current.ac)
    if (!t.current.acik) return
    clearTimeout(t.current.kapat)
    t.current.kapat = setTimeout(() => { t.current.acik = false; kapatRef.current() }, kapatGecikme)
  }, [kapatGecikme])
  const kal = useCallback(() => clearTimeout(t.current.kapat), [])   // pencerenin üstüne geçildi
  const iptal = useCallback(() => {   // tıklamayla sabitlendi ya da başka yoldan kapandı
    clearTimeout(t.current.ac); clearTimeout(t.current.kapat); t.current.acik = false
  }, [])
  useEffect(() => () => { clearTimeout(t.current.ac); clearTimeout(t.current.kapat) }, [])
  return { gir, cik, kal, iptal }
}
