/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — HAREKE PAYI (kelimenin altında harekelere değmeyen boşluk)
   src/data/harekePayi.js

   Okunan âyetin alt dalı ve "kelime meali altında" yazısı kelime kutusunun altına
   çiziliyor. Sabit ölçülerle (yazı boyutunun katı) çizilince esre, tenvin, ي / ج
   kuyrukları gibi alta inen işaretlerin üstüne biniyordu; ne kadar yer kaldığı yazı
   tipine ve satır aralığına bağlı. Burada GERÇEKTEN ölçülüyor: aynı yazı tipi/boyut/satır
   aralığıyla gizli bir kelime kutusu kurulur, taban çizgisinin kutudaki yeri ve alta
   inen işaretlerin en derin noktası (canvas ölçümü) bulunur:
     altBos = kutunun altı − en derin işaret   (px; satır aralığı darsa eksi: işaret kutudan taşar)
   Yazı tipi sonradan yüklenirse yeniden ölçülür.
   ═══════════════════════════════════════════════════════════════════════════ */

import { useSyncExternalStore } from "react"
import { DAL_BOY } from "./okunanDal"

// Alta en çok inen işaret ve harfler: esre, esre tenvini, uzun esre, ي / ح / م kuyrukları — verideki yazımla.
// (17 Aralık 2026) Örnekteki "جِيٍّ" (yâ kuyruğu altında esre tenvini, veride neredeyse yok) ölçüyü tek başına
// ~%20 derinleştiriyor, dal bütün âyetlerde harekelerden uzak kalıyordu → örnekten çıkarıldı; Arap yazımı
// (ٱ إ) de veride olmadığı için Diyanet yazımına çevrildi. Klasik'te 46 → 35 px, Nesih'te 32 → 26 px (50 px yazıda).
const ORNEK = "بِسْمِ الرَّح۪يمِ فِي مُبِينٍ يَوْمِ الدّ۪ينِ اِيَّاكَ وَاِنَّ اِلٰى الْكِتَابِ حِينٍ جِهَادٍ خِلَافٍ بِّ"

let surum = 0
const dinleyiciler = new Set()
const bellek = new Map()
if (typeof document !== "undefined" && document.fonts && document.fonts.addEventListener) {
  // Yazı tipi gelince ölçüler değişir → yeniden ölç
  document.fonts.addEventListener("loadingdone", () => { bellek.clear(); surum++; dinleyiciler.forEach(f => f()) })
}
let tuval = null

/** font: CSS font-family · fs: px · lh: satır aralığı (çarpan) → altBos (px) */
export function harekePayiOlc(font, fs, lh) {
  if (typeof document === "undefined" || !document.body) return null
  const anahtar = `${font}|${fs}|${lh}|${surum}`
  if (bellek.has(anahtar)) return bellek.get(anahtar)
  let sonuc = null
  try {
    const kap = document.createElement("div")
    kap.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;direction:rtl;white-space:nowrap"
    kap.style.fontFamily = font
    kap.style.fontSize = `${fs}px`
    const kutu = document.createElement("span")
    kutu.style.cssText = `display:inline-block;line-height:${lh};padding-bottom:2px`
    kutu.textContent = ORNEK
    const taban = document.createElement("span")
    taban.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline"
    kutu.appendChild(taban)
    kap.appendChild(kutu)
    document.body.appendChild(kap)
    const k = kutu.getBoundingClientRect(), t = taban.getBoundingClientRect()
    document.body.removeChild(kap)
    tuval = tuval || document.createElement("canvas")
    const ctx = tuval.getContext("2d")
    ctx.font = `${fs}px ${font}`
    ctx.direction = "rtl"
    const inis = ctx.measureText(ORNEK).actualBoundingBoxDescent || fs * 0.35
    sonuc = Math.round((k.bottom - t.top - inis) * 10) / 10
  } catch { sonuc = null }
  bellek.set(anahtar, sonuc)
  return sonuc
}

export function useHarekePayi(font, fs, lh) {
  const s = useSyncExternalStore((f) => { dinleyiciler.add(f); return () => dinleyiciler.delete(f) }, () => surum, () => surum)
  void s
  return harekePayiOlc(font, fs, lh)
}

/** Okunan âyetin alt dalının boyu: harekelere değmeyecek kadar (en az 4 px), en çok eski boy */
export function dalYuksekligi(altBos, fs) {
  const tam = Math.max(9, Math.round(fs * DAL_BOY))
  if (altBos == null) return tam
  return Math.max(4, Math.min(tam, Math.floor(altBos - 1)))
}
