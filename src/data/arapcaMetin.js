/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — ARAPÇA METNİ SESLENDİRMEYE HAZIRLAMA
   src/data/arapcaMetin.js

   28 Aralık 2026 — eserlerdeki Arapça ibareler ses motoruna olduğu gibi veriliyordu; Kerîm
   (Piper + espeak-ng) birçoğunu yanlış okuyordu. Metinde mushaf yazımına özgü ve sunum
   biçimli karakterler var (ölçüldü, ~2,1 milyon Arapça karakter içinde): sunum biçimleri
   (U+FExx, ~25 bin), üstün elif (ٰ ~16 bin), vakıf ve küçük işaretler (۪ ۤ ۜ ۙ ۚ …), ﷺ / ﷻ bağları.
   Fonemleyici bunları tanımadığı için harf atlıyor ya da yanlış hece kuruyordu. Burada okunuşa
   göre sade Arapçaya çevrilir; ekrandaki metne dokunulmaz. Aynı metin ileride hazır üretilmiş
   seslerin anahtarı olarak da kullanılacak (seslendirmeAnahtari).
   ═══════════════════════════════════════════════════════════════════════════ */

const FATHA = "\u064E"
// Vakıf, secde ve süsleme işaretleri: okunuşa etkisi yok
const ATILACAK = /[\u06D6-\u06E0\u06E2-\u06E4\u06E7-\u06ED\u0610-\u061A\u0640\uFEFF\u200C-\u200F\uFD3E\uFD3F]/g

export function arapcaSeslendirmeMetni(s) {
  if (!s) return ""
  let t = String(s).normalize("NFKC")          // sunum biçimleri → harf; ﷺ → صلى الله عليه وسلم; ﷻ → جل جلاله
  t = t.replace(/\u06E1/g, "\u0652")            // mushaf sükûnu → sükûn
  t = t.replace(/\u06EA/g, "\u0650")            // Türk mushaf yazımındaki alt işaret (قَد۪يرٌ) uzun i'nin kesresi
  t = t.replace(/\u06E5/g, "\u0648").replace(/\u06E6/g, "\u064A")   // küçük vav / ye (uzatma) → harf
  t = t.replace(ATILACAK, "")
  t = t.replace(/\u0671/g, "\u0627")            // vasl elifi → elif
  // Üstün elif: elif maksûre üstünde ya da önünde ise fetha (عَلٰى → عَلَى); başka yerde okunan uzun "a" → elif
  t = t.replace(/\u0649\u0670/g, FATHA + "\u0649").replace(/\u0670\u0649/g, FATHA + "\u0649")
  t = t.replace(/\u064E?\u0670/g, FATHA + "\u0627")
  t = t.replace(/\u06CC/g, (m, i, str) => (/[\u0621-\u064A]/.test(str[i + 1] || "") ? "\u064A" : "\u0649"))   // Farsça ye
  t = t.replace(/[\u06A9\u06AA]/g, "\u0643")    // keşide kef → kef
  t = t.replace(/\s+/g, " ").trim()
  return t
}

/** Hazır üretilmiş ses dosyalarının anahtarı: seslendirme metninin kısa özeti (FNV-1a 64 bit, 16 hane) */
export function seslendirmeAnahtari(s) {
  const t = arapcaSeslendirmeMetni(s)
  let h1 = 0x811c9dc5, h2 = 0x01000193
  for (let i = 0; i < t.length; i++) {
    const c = t.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0
    h2 = Math.imul(h2 ^ c, 0x811c9dc5) >>> 0
  }
  return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0")
}
