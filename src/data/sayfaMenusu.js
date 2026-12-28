/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — SAYFA MENÜSÜ AYARI
   src/data/sayfaMenusu.js

   28 Aralık 2026 — ana menünün yeri ve sayfa geçişi (cihazda saklı):
     konum: "yan" (açılır yan menü) | "alt" (alttaki dallı çubuk) | "sol" (soldaki dallı çubuk)
     gecis: "cevir" (kitap sayfası gibi) | "yigin" (yığından) | "kisa" (yan menüde sayfa seçilince
            menü hemen kapanır) | "klasik" (eski düz yan menü; sayfa yerinde kalır) | "yok"
     kapan: yan menüde sayfa seçilince (geçiş bittikten sonra) menü kendiliğinden kapanır
   Alt ve sol çubuk basılı tutup sürüklenerek birbirine çevrilebilir (SayfaCubugu).
   ═══════════════════════════════════════════════════════════════════════════ */
import { useSyncExternalStore } from "react"

const ANAHTAR = "vukuf-sayfa-menusu"
const VARSAYILAN = { konum: "yan", gecis: "cevir", kapan: false }
const KONUMLAR = ["yan", "alt", "sol"], GECISLER = ["cevir", "yigin", "kisa", "klasik", "yok"]

let durum = (() => {
  try {
    const k = JSON.parse(localStorage.getItem(ANAHTAR) || "null") || {}
    return {
      konum: KONUMLAR.includes(k.konum) ? k.konum : VARSAYILAN.konum,
      gecis: GECISLER.includes(k.gecis) ? k.gecis : VARSAYILAN.gecis,
      kapan: k.kapan === true,
    }
  } catch { return { ...VARSAYILAN } }
})()
const dinleyiciler = new Set()
export function sayfaMenusuYaz(degisim) {
  durum = { ...durum, ...degisim }
  try { localStorage.setItem(ANAHTAR, JSON.stringify(durum)) } catch { /* yoksay */ }
  dinleyiciler.forEach(f => f())
}
export function useSayfaMenusu() {
  return useSyncExternalStore((f) => { dinleyiciler.add(f); return () => dinleyiciler.delete(f) }, () => durum, () => durum)
}
export const sayfaMenusuOku = () => durum
