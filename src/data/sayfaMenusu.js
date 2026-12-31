/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — SAYFA MENÜSÜ AYARI
   src/data/sayfaMenusu.js

   28 Aralık 2026 — ana menünün yeri ve sayfa geçişi (cihazda saklı), birbirinden bağımsız seçenekler:
     konum:   "yan" (açılır yan menü) | "alt" (alttaki dallı çubuk) | "sol" (soldaki dallı çubuk)
     stil:    yan menünün görünüşü — "onizleme" (sayfa eğik kart olarak yanda) | "klasik" (düz panel)
     secince: önizlemeli yan menüde sayfa seçilince — "acik" | "kapan" (geçişten sonra) | "hemen"
     efekt:   sayfa geçişi — "cevir" (kitap sayfası gibi) | "yigin" (yığından) | "yok"
   SayfaSahnesi'nin okuduğu "gecis" ve "kapan" bunlardan türetilir (eski kayıtlar da çevrilir).
   Alt ve sol çubuk basılı tutup sürüklenerek birbirine çevrilebilir (SayfaCubugu).
   ═══════════════════════════════════════════════════════════════════════════ */
import { useSyncExternalStore } from "react"

const ANAHTAR = "vukuf-sayfa-menusu"
const SECENEK = {
  konum: ["yan", "alt", "sol"], stil: ["onizleme", "klasik"],
  secince: ["acik", "kapan", "hemen"], efekt: ["cevir", "yigin", "yok"],
}
const VARSAYILAN = { konum: "yan", stil: "onizleme", secince: "kapan", efekt: "yigin" }   // yalnız hiç seçim yapılmamış cihazda geçerli

/** Saklanan seçeneklerden sahnenin kullandığı geçiş türü */
function turet(m) {
  const yan = m.konum === "yan"
  const gecis = yan && m.stil === "klasik" ? "klasik" : yan && m.secince === "hemen" ? "kisa" : m.efekt
  return { ...m, gecis, kapan: yan && m.stil === "onizleme" && m.secince === "kapan" }
}

let durum = (() => {
  try {
    const k = JSON.parse(localStorage.getItem(ANAHTAR) || "null") || {}
    // Eski biçim: { gecis: cevir|yigin|kisa|klasik|yok, kapan }
    if (!k.efekt && k.gecis) {
      k.stil = k.gecis === "klasik" ? "klasik" : "onizleme"
      k.secince = k.gecis === "kisa" ? "hemen" : k.kapan ? "kapan" : "acik"
      k.efekt = ["cevir", "yigin", "yok"].includes(k.gecis) ? k.gecis : "cevir"
    }
    const m = {}
    for (const [alan, liste] of Object.entries(SECENEK)) m[alan] = liste.includes(k[alan]) ? k[alan] : VARSAYILAN[alan]
    return turet(m)
  } catch { return turet({ ...VARSAYILAN }) }
})()
const dinleyiciler = new Set()
export function sayfaMenusuYaz(degisim) {
  durum = turet({ ...durum, ...degisim })
  const { konum, stil, secince, efekt } = durum
  try { localStorage.setItem(ANAHTAR, JSON.stringify({ konum, stil, secince, efekt })) } catch { /* yoksay */ }
  dinleyiciler.forEach(f => f())
}
export function useSayfaMenusu() {
  return useSyncExternalStore((f) => { dinleyiciler.add(f); return () => dinleyiciler.delete(f) }, () => durum, () => durum)
}
export const sayfaMenusuOku = () => durum
