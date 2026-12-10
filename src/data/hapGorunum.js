/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — GERİ DÖN VE KÖPRÜ DÜĞMELERİNİN GÖRÜNÜMÜ
   src/data/hapGorunum.js

   İki düğme ailesi:
     • Geri dön (eser içinde, dönüş noktaları) — aç/kapa: donusNoktalari.js'teki ayar.
     • Köprü düğmeleri (başka ekrana dönüş: Aramaya / Kayıtlar'a / Geçmiş'e / Ana sayfaya dön)
       — aç/kapa burada; kapalıyken hiç gösterilmez.
   İkisinde de "Kendiliğinden kaybolsun": düğme belirlenen süre boyunca boyası azalarak
   (geri sayar gibi) durur, süre dolunca kaybolur. Yeni bir dönüş noktası / köprü gelince
   yeniden belirir. Ayar cihazda saklanır, bütün ekranlarda ortak.
   ═══════════════════════════════════════════════════════════════════════════ */

import { useSyncExternalStore } from "react"

const ANAHTAR = "vukuf-hap-gorunum"
export const KAYBOLMA_SURELERI = [3, 5, 8, 15, 30]
// Varsayılan: iki düğme de açık ve 8 sn sonra kendiliğinden kaybolur (geri dön açık/kapalı: donusNoktalari.js, varsayılan açık)
const VARSAYILAN = {
  kopru: { acik: true, sureli: true, sure: 8 },
  geri: { sureli: true, sure: 8 },
}
const duzelt = (v) => {
  const x = v && typeof v === "object" ? v : {}
  const parca = (p, d) => ({
    ...d, ...(p && typeof p === "object" ? p : {}),
    sure: KAYBOLMA_SURELERI.includes(p && p.sure) ? p.sure : d.sure,
  })
  return { kopru: parca(x.kopru, VARSAYILAN.kopru), geri: parca(x.geri, VARSAYILAN.geri) }
}
let durum = (() => { try { return duzelt(JSON.parse(localStorage.getItem(ANAHTAR) || "null")) } catch { return VARSAYILAN } })()
const dinleyiciler = new Set()

/** tur: "kopru" | "geri" · yama: { acik?, sureli?, sure? } */
export function hapGorunumYaz(tur, yama) {
  durum = duzelt({ ...durum, [tur]: { ...durum[tur], ...yama } })
  try { localStorage.setItem(ANAHTAR, JSON.stringify(durum)) } catch { /* yoksay */ }
  dinleyiciler.forEach(f => f())
}
export function useHapGorunum() {
  return useSyncExternalStore((f) => { dinleyiciler.add(f); return () => dinleyiciler.delete(f) }, () => durum, () => durum)
}
