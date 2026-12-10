/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — KUR'ÂN KELİME VERİSİ (tembel)
   src/data/kuranKelimeVeri.js

   Kelime anlamları (kelime-anlam.json, ~2 MB) ve Arapça lügat (arapca-lugat.json, ~1 MB)
   Kur'ân ekranının parçasına gömülüydü: ekran her açılışta ~3 MB veriyi ayrıştırmadan
   çizilemiyordu. Artık ayrı parça; ekran açılırken arkada iner.
   "Kelime meali altında" açıksa sayfa anlamlarla birlikte çizilsin diye (sonradan gelince
   satırlar uzayıp sayfa kaymasın) App, Kur'ân ekranını bu veri gelene kadar bekletir
   (kelimeAltBekle). Kapalıysa beklenmez; dokunulan kelimenin anlamı veri gelince bulunur.
   ═══════════════════════════════════════════════════════════════════════════ */

import { useSyncExternalStore } from "react"

let kelimeAnlam = {}, arapcaLugat = {}, surum = 0, yukleme = null
const dinleyiciler = new Set()

export function kelimeVeriYukle() {
  if (!yukleme) {
    yukleme = Promise.all([import("./kelime-anlam.json"), import("./arapca-lugat.json")])
      .then(([a, l]) => {
        kelimeAnlam = a.default || a
        arapcaLugat = l.default || l
        surum++
        dinleyiciler.forEach(f => f())
      })
      .catch(() => { yukleme = null })   // çevrimdışı ve önbellekte yok: sonraki açılışta yeniden denenir
  }
  return yukleme
}

export const kelimeVeriHazir = () => surum > 0
export const kelimeAnlamAl = (id) => (id ? kelimeAnlam[id] : undefined)
export const arapcaLugatAl = (k) => arapcaLugat[k]
export const arapcaLugatAnahtarlari = () => Object.keys(arapcaLugat)

/** Veri gelince artan sayı (çizimi tazelemek için) */
export function useKelimeVeriSurum() {
  return useSyncExternalStore((f) => { dinleyiciler.add(f); return () => dinleyiciler.delete(f) }, () => surum, () => surum)
}

/** Kelime meali "altında" gösteriliyorsa veriyi bekle (sayfa sonradan kaymasın); değilse beklemeden geç */
export function kelimeAltBekle() {
  let alt = false
  try {
    const g = JSON.parse(localStorage.getItem("vukuf-meal-gorunum") || "null")
    alt = localStorage.getItem("vukuf-kelime-meali") === "true" && !!g && g.kelime === "altinda"
  } catch { /* yoksay */ }
  return alt ? kelimeVeriYukle() : null
}
