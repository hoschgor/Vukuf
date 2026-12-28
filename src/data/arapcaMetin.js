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

// Hurûf-ı mukattaa (يٰسۤ, الۤمۤ): harf adlarıyla okunur; işaretli yazıldığında tanınır
const MUKATTAA = {
  "\u0627\u0644\u0645": "أَلِفْ لَامْ مِيمْ", "\u0627\u0644\u0645\u0635": "أَلِفْ لَامْ مِيمْ صَادْ", "\u0627\u0644\u0631": "أَلِفْ لَامْ رَا",
  "\u0627\u0644\u0645\u0631": "أَلِفْ لَامْ مِيمْ رَا", "\u0643\u0647\u064A\u0639\u0635": "كَافْ هَا يَا عَيْنْ صَادْ", "\u0637\u0647": "طَاهَا",
  "\u0637\u0633\u0645": "طَا سِينْ مِيمْ", "\u0637\u0633": "طَا سِينْ", "\u064A\u0633": "يَاسِينْ", "\u0635": "صَادْ", "\u062D\u0645": "حَامِيمْ",
  "\u0639\u0633\u0642": "عَيْنْ سِينْ قَافْ", "\u0642": "قَافْ", "\u0646": "نُونْ",
}
function mukattaa(t) {
  return t.replace(/(^|[\s\uFD3E\uFD3F(])([\u0621-\u064A\u0670\u06E4\u0653]+)(?=$|[\s\uFD3E\uFD3F).,\u060C*])/g, (m, b, w) => {
    if (!/[\u0670\u06E4\u0653]/.test(w)) return m
    const k = MUKATTAA[w.replace(/[\u0670\u06E4\u0653]/g, "")]
    return k ? b + k : m
  })
}

export function arapcaSeslendirmeMetni(s) {
  if (!s) return ""
  let t = String(s).normalize("NFKC")          // sunum biçimleri → harf; ﷺ → صلى الله عليه وسلم; ﷻ → جل جلاله
  t = mukattaa(t)
  t = t.replace(/\u06E1/g, "\u0652")            // mushaf sükûnu → sükûn
  t = t.replace(/\u06EA/g, "\u0650")            // Türk mushaf yazımındaki alt işaret (قَد۪يرٌ) uzun i'nin kesresi
  t = t.replace(/\u06E5/g, "\u0648").replace(/\u06E6/g, "\u064A")   // küçük vav / ye (uzatma) → harf
  t = t.replace(ATILACAK, "")
  t = t.replace(/\u0671/g, "\u0627")            // vasl elifi → elif
  // Lâm-elif bitişiğinin harekesi önüne düşmüş (ِلاَنْعَامِكُمْ, وَِلاَ): lâmın harekesidir
  t = t.replace(/(^|[\s\u064B-\u0650\u0652])([\u064E-\u0650])\u0644\u0627/g, "$1\u0644$2\u0627")
  t = t.replace(/(^|\s)[\u064B-\u0652\u0670]+/g, "$1")   // harfsiz kalmış işaretler (dizgi hatası)
  // Esre/ötre üstüne yazılmış üstün elif önceki harfin uzun "a"sıdır (هَذِٰهِ, إِلهِٰىَ)
  t = t.replace(/([\u0628-\u064A])\u064E?([\u0628-\u064A][\u064F\u0650])\u0670/g, "$1\u064E\u0627$2")
  // Osmanlı yazımı: "اْلاَخْضَرِ" — sükûnlu elif vasl işaretidir, ardındaki harekeli elif hemzedir (el-ahdar)
  t = t.replace(/\u0627\u0652\u0644\u0627([\u064E\u064F\u0650])/g, (m, h) => "\u0627\u0644\u0652" + (h === "\u0650" ? "\u0625" : "\u0623") + h)
  t = t.replace(/\u0627\u0652/g, "\u0627")
  // Elif + üstün elif: hemze + uzun a (اٰمَنُوا, قُرْاٰن) → medli elif
  t = t.replace(/([\u0628-\u064A])\u0627\u0670/g, "$1\u064E\u0622")   // harekesiz harf + اٰ (لاٰيَاتٍ → لَآيَاتٍ)
  t = t.replace(/\u0627\u0670/g, "\u0622")
  // Kelime başında harekeli elif hemzedir (اِنَّ, اَللّٰهُمَّ, لاَ اِلٰهَ); Kerîm vasl sanıp yutuyordu
  t = t.replace(/(^|[\s*\u060C])((?:[\u0648\u0641\u0628\u0643\u0644][\u064E\u0650])?)\u0627([\u064E\u064F\u0650])/g,
    (m, b, on, h) => b + on + (h === "\u0650" ? "\u0625" : "\u0623") + h)
  // Harekesi elifin ardına yazılmış harf (لاَ, اِلاَّ, بَياَنٌ): hareke o harfindir, önüne alınır
  t = t.replace(/([\u0628-\u064A])\u0627(\u064E\u0651?|\u0651)/g, "$1$2\u0627")
  // Harekeli ya da sükûnlu harften sonra harekeli elif hemzedir (لِاَنْعَام, لَاَمَّارَة, سَاَلَ, مَسْاَلَة)
  t = t.replace(/([\u064E-\u0650\u0652]\u0651?)\u0627([\u064E-\u0650])/g, (m, o, h) => o + (h === "\u0650" ? "\u0625" : "\u0623") + h)
  t = t.replace(/([\u064B-\u0652])\1+/g, "$1")   // aynı işaret iki kez yazılmış (نِعَمٍٍ)
  // Üstün elif: elif maksûre üstünde ya da önünde ise fetha (عَلٰى → عَلَى); başka yerde okunan uzun "a" → elif
  t = t.replace(/\u0649\u0670/g, FATHA + "\u0649").replace(/\u0670\u0649/g, FATHA + "\u0649")
  // Harekesiz ye üstünde/önünde üstün elif okunmayan ye'dir (ضُحٰيهَا → ضُحَاهَا); Kerîm "ye"yi okuyordu
  t = t.replace(/(^|\s|[\u064B-\u0652])\u064A\u0670/g, "$1\u064A\u064E\u0627")   // harekeden sonra ye ünsüzdür (قِيٰمَة → qiyâme)
  t = t.replace(/\u0670\u064A(?![\u064B-\u0652])/g, FATHA + "\u0627").replace(/\u064A\u0670/g, FATHA + "\u0627")
  t = t.replace(/\u064E?\u0670/g, FATHA + "\u0627")
  t = t.replace(/\u06CC/g, (m, i, str) => (/[\u0621-\u064A]/.test(str[i + 1] || "") ? "\u064A" : "\u0649"))   // Farsça ye
  t = t.replace(/[\u06A9\u06AA]/g, "\u0643")    // keşide kef → kef
  t = t.replace(/\s+/g, " ").trim()
  t = t.replace(/(\u064F\u0648|\u064E\u0648\u0652)\u0627(?![\u0621-\u0652])/g, "$1")   // çoğul vavından sonraki elif okunmaz (اٰمَنُوا)
  t = t.replace(/\u0650\u0649/g, "\u0650\u064A")   // kesreden sonra elif maksûre yazılmış uzun ī (يُحْيِى, فِى)
  t = t.replace(/\u0649(?=[\u064B-\u0652\u0621-\u064A])/g, "\u064A")   // harekeli / ortadaki ى ünsüz ye'dir (شَىْءٍ)
  // ALLAH LAFZI: her yazılışı (الله, اللّٰه, لِلّٰهِ, اللّٰهُمَّ) tek biçime → "al-lâh" (iki lâm + uzun a)
  t = t.replace(/\u0644(\u0650?)\u0644\u0651?\u064E?\u0627?\u0647(?=[\u064B-\u0650]?(?:$|[\s\u060C.*:!\u061F\u061B]|\u0645))/g, "\u0644$1\u0644\u0651\u064E\u0627\u0647")
  t = vasl(t.split(" ").map(sukunEkle)).join(" ")
  // ŞEDDE iki harf olarak yazılır (رَبُّ → رَبْبُ): Kerîm şeddeli harfi tek okuyup ardındaki harekeyi
  // uzatıyor ya da yutuyordu (rabūkum, inn, essmâ)
  t = t.replace(/([\u0628-\u064A])([\u064B-\u0650]?)\u0651([\u064B-\u0650]?)/g, "$1\u0652$1$2$3")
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
    if (!HARF_RE.test(h)) { if (HAREKE_RE.test(h) && h !== "\u0651") onceki = h; continue }   // şedde harekeyi örtmez (دِّي)
    const sonraki = w[i + 1] || ""
    const harekesiz = !HAREKE_RE.test(sonraki)
    const atla = /[\u0627\u0622\u0623\u0625\u0649\u0621\u0629]/.test(h) || i === lam
      || (h === "\u0648" && onceki === "\u064F") || (h === "\u064A" && onceki === "\u0650")
    if (harekesiz && !atla) c += "\u0652"
    onceki = harekesiz ? "" : onceki
  }
  return c
}
/** VASL: harekeli kelimeden sonra gelen "ال"nin elifi okunmaz, kelimeler birleşir; önceki kelime uzun
    ünlüyle bitiyorsa ünlü kısalır (يُحْيِي الْعِظَامَ → yuhyil-izâme), şemsî harfte lâm da okunmaz
    (فِي الشَّمْسِ → fiş-şemsi). Kerîm iki kelimeyi ayrı okuyup "yuhyiyel izam" diyordu. Tenvinle ya da
    sükûnla biten kelimeden sonra (yardımcı hareke ister) ve durak işaretinden sonra dokunulmaz. */
const SEMSI = "\u062A\u062B\u062F\u0630\u0631\u0632\u0633\u0634\u0635\u0636\u0637\u0638\u0644\u0646"
// Kelime başındaki harf-i tarif: "ال"den sonra sükûn, şeddeli harf ya da harekesiz harf (وَالِدَيْهِ değil)
const TARIF = /^\u0627\u0644(?:\u0652|\u064E?\u0651|\u0651\u064E?|(?=[\u0621-\u064A]))/
const DURAK = /^[*\u060C\u061B.\u061F!:]+$|[*\u060C\u061B.\u061F!:]$/
/** "ال" elifsiz olarak önündekine eklenir: şemsî harfte lâm düşer, harf şeddelenir; kamerîde lâm sükûnlu */
function tarifEkle(p, w) {
  let r = w.slice(1)
  const kalan = r.replace(/^\u0644\u0652?/, "")
  const harf = kalan[0] || ""
  if (/^\u0644\u064E?\u0651/.test(r)) { /* الَّيْل, الَّذِينَ: tek lâm şeddeli, olduğu gibi */ }
  else if (harf && SEMSI.includes(harf)) r = /\u0651/.test(kalan.slice(1, 3)) ? kalan : harf + "\u0651" + kalan.slice(1)
  else if (!/^\u0644\u0652/.test(r)) r = "\u0644\u0652" + r.slice(1)
  return p + r
}
function vasl(kelimeler) {
  const cikti = []
  for (let w of kelimeler) {
    if (HAREKE_RE.test(w)) {
      // Önek + harf-i tarif (بِالرَّجُلِ, بِاللّٰهِ): elif okunmaz; Kerîm "bi-â" diyordu
      const on = w.match(/^(?:[\u0648\u0641]\u064E)?[\u0628\u0643\u0648\u0641][\u064E\u0650](?=\u0627\u0644)/)
      if (on && TARIF.test(w.slice(on[0].length))) w = tarifEkle(on[0], w.slice(on[0].length))
    }
    const onceki = cikti[cikti.length - 1]
    if (HAREKE_RE.test(w)) { const b = w.replace(/^\u0623\u064E(?=\u0644)/, "\u0627"); if (TARIF.test(b)) w = b }   // "اَلْ" de harf-i tariftir
    if (onceki && TARIF.test(w) && /[\u064E-\u0650]\u0651?$|(?:\u064E\u0627|\u064E\u0649|\u0650\u064A|\u064F\u0648)$/.test(onceki)) {
      let p = onceki
      if (/[\u0627\u0649\u064A\u0648]$/.test(p)) p = p.slice(0, -1)   // uzun ünlü kısalır
      cikti[cikti.length - 1] = tarifEkle(p, w)
      continue
    }
    // Söz başında (ya da duraktan sonra) harf-i tarif: hemzeli "e" ile başlar (اَلسَّلَامُ → es-selâmu)
    if ((!onceki || DURAK.test(onceki)) && HAREKE_RE.test(w) && TARIF.test(w)) w = tarifEkle("\u0623\u064E", w)
    cikti.push(w)
  }
  return cikti
}
/** Durakta kelimenin vakıf hâli */
function vakif(w) {
  if (!HAREKE_RE.test(w)) return w   // harekesiz kelimeye dokunulmaz
  let t = w.replace(/\u0629\u064B$/, "\u0629")                       // ةً → (aşağıda) h
  t = t.replace(/\u064B[\u0627\u0649]?$/, "\u064E\u0627")          // ـًا / ـً → ـَا (nârâ)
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
