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
  // Lâm-elif bitişiğinde hareke elifin ardına yazılmış (لاَ, اِلاَّ): lâmın harekesidir, önüne alınır
  t = t.replace(/\u0644\u0627([\u064B-\u0651]+)/g, "\u0644$1\u0627")
  // Üstün elif: elif maksûre üstünde ya da önünde ise fetha (عَلٰى → عَلَى); başka yerde okunan uzun "a" → elif
  t = t.replace(/\u0649\u0670/g, FATHA + "\u0649").replace(/\u0670\u0649/g, FATHA + "\u0649")
  // Harekesiz ye üstünde/önünde üstün elif okunmayan ye'dir (ضُحٰيهَا → ضُحَاهَا); Kerîm "ye"yi okuyordu
  t = t.replace(/\u0670\u064A(?![\u064B-\u0652])/g, FATHA + "\u0627").replace(/\u064A\u0670/g, FATHA + "\u0627")
  t = t.replace(/\u064E?\u0670/g, FATHA + "\u0627")
  t = t.replace(/\u06CC/g, (m, i, str) => (/[\u0621-\u064A]/.test(str[i + 1] || "") ? "\u064A" : "\u0649"))   // Farsça ye
  t = t.replace(/[\u06A9\u06AA]/g, "\u0643")    // keşide kef → kef
  t = t.replace(/\s+/g, " ").trim()
  t = t.split(" ").map(sukunEkle).join(" ")
  // VAKIF: "*" ve noktalama duraklarında son kelime kurala göre durularak okunur (son hareke/tenvin düşer,
  // ًا → ā, ة → h), "*" kısa bir duraklama olur (Arapça virgül)
  t = t.replace(/([\u0621-\u064A][\u0621-\u0652]*)(?=\s*(?:[*\u060C\u061B.\u061F!:]|$))/g, vakif)
  t = t.replace(/\s*\*+\s*/g, "\u060C ").replace(/^\u060C\s*/, "").replace(/(\u060C\s*)+$/, "").trim()
  return t
}

const HAREKE_RE = /[\u064B-\u0652]/
const HARF_RE = /[\u0621-\u064A]/
/** Harekeli kelimede harekesi olmayan ünsüze sükûn konur (Kerîm harekesiz harfe hareke uyduruyordu).
    Elifler, med harfleri (ُو / ِي) ve baştaki "ال"nin lâmı (şemsî harflerde okunmaz) hariç. */
function sukunEkle(w) {
  const harf = [...w].filter(c => HARF_RE.test(c)).length
  const hareke = [...w].filter(c => HAREKE_RE.test(c)).length
  if (harf < 2 || hareke < harf * 0.5) return w
  const lam = (w.match(/^(?:[\u0648\u0641\u0628\u0643\u0644][\u064E\u0650]?)?\u0627\u0644/) || [""])[0].length - 1
  let c = ""
  let onceki = ""   // önceki harfin harekesi
  for (let i = 0; i < w.length; i++) {
    const h = w[i]
    c += h
    if (!HARF_RE.test(h)) { if (HAREKE_RE.test(h)) onceki = h; continue }
    const sonraki = w[i + 1] || ""
    const harekesiz = !HAREKE_RE.test(sonraki)
    const atla = /[\u0627\u0622\u0623\u0625\u0649\u0621\u0629]/.test(h) || i === lam
      || (h === "\u0648" && onceki === "\u064F") || (h === "\u064A" && onceki === "\u0650")
    if (harekesiz && !atla) c += "\u0652"
    onceki = harekesiz ? "" : onceki
  }
  return c
}
/** Durakta kelimenin vakıf hâli */
function vakif(w) {
  if (!HAREKE_RE.test(w)) return w   // harekesiz kelimeye dokunulmaz
  let t = w.replace(/\u064B([\u0627\u0649])$/, "\u064E$1")          // ـًا → ـَا (ā okunur)
  t = t.replace(/[\u064B-\u0650\u0652]*(\u0651?)[\u064B-\u0650\u0652]*$/, "$1")   // son hareke/tenvin düşer, şedde kalır
  t = t.replace(/\u0629(\u0651?)$/, "\u0647")                        // ة → h
  if (/[\u0628-\u064A]$/.test(t) && !/[\u0627\u0648\u0649\u064A]$/.test(t)) t += "\u0652"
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
