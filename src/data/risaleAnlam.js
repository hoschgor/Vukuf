/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — RİSALE: KELİME ALTINDA ANLAM
   src/data/risaleAnlam.js

   Risale-i Nur'un 15 büyük eserinde kelimelerin o geçişteki anlamı, kelimeye eşlenmiş
   olarak hazır (src/data/risale-anlam/<kitapId>.json — araçla Söz neşrinin veritabanından
   üretildi: { a: [anlamlar], s: { sayfaNo: [söz, anlamNo, söz, anlamNo, …] } }, sayfa
   içi sırayla). Dosyalar paketle birlikte derlenir, her eser ayrı parça olarak yalnız
   gerektiğinde yüklenir (public klasörü / sunucu yönlendirmesi / önbellek sorunu olmaz). "Kelime altında anlam" açıkken her eşlenmiş kelimenin altına ilk anlamı
   yazılır (OkumaEkrani → MetinParcasi). Ayar cihazda saklanır, iki taraf da bu modülü okur.

   Eşleme metindeki konumla değil, SIRAYLA yapılır: sayfadaki sözler okuma ekranının
   kelimelerinde baştan sona aranır (ek almış kelime de tutar: "kâinat" → "kâinatın").
   Haşiye / dipnot işaretleri, noktalama ve satır ayrımı farkları böylece sorun olmaz;
   bulunamayan söz atlanır.
   ═══════════════════════════════════════════════════════════════════════════ */

import { useSyncExternalStore } from "react"

export const RISALE_ANLAM = new Set([
  "sozler", "mektubat", "lemalar", "sualar", "mesnevi-i-nuriye", "isaratul-icaz", "asa-yi-musa",
  "barla-lahikasi", "kastamonu-lahikasi", "emirdag-lahikasi", "iman-ve-kufur-muvazeneleri",
  "sikke-i-tasdik-i-gaybi", "muhakemat", "tarihce-i-hayat", "ilk-donem-eserleri",
])

// ── AYAR ────────────────────────────────────────────────────────────────────
const ANAHTAR = "vukuf-risale-alt-anlam"
const dinleyiciler = new Set()
const oku = () => { try { return localStorage.getItem(ANAHTAR) === "1" } catch { return false } }
export function altAnlamYaz(v) {
  try { localStorage.setItem(ANAHTAR, v ? "1" : "0") } catch { /* yoksay */ }
  dinleyiciler.forEach(f => f())
}
export function useAltAnlam() {
  return useSyncExternalStore(f => { dinleyiciler.add(f); return () => dinleyiciler.delete(f) }, oku, () => false)
}

/* KELİME ETKİSİ (22 Aralık 2026) — kelime altında anlam açıkken anlamlı kelimeler nasıl görünsün:
   "lugat"  : lügat açık (renkli, dokununca lügat penceresi)
   "renk"   : yalnız renkli (dokunma yok)
   "renksiz": renk yok; yalnız alttaki anlam (en hafif)
   "lugat" seçimi menüdeki lügat anahtarıyla aynıdır (OkumaEkrani ikisini birlikte günceller).
   Varsayılan okuma moduna göre: Sade → renksiz, Önerilen → renk, Tam → lügat. */
const ETKI_ANAHTAR = "vukuf-kelime-etki"
const ETKI_RENK_ANAHTAR = "vukuf-kelime-etki-renk"       // lügat kapanınca dönülecek seçim
export const KELIME_ETKILERI = [
  { id: "lugat", ad: "Lügat" },
  { id: "renk", ad: "Renk" },
  { id: "renksiz", ad: "Renksiz" },
]
const etkiDinleyiciler = new Set()
const etkiVarsayilan = () => {
  try {
    if (localStorage.getItem("vukuf-okuma-modu") === "onerilen") return "renk"
    if (localStorage.getItem("vukuf-sade-mode") === "true") return "renksiz"
  } catch { /* yoksay */ }
  return "lugat"
}
export function kelimeEtkiOku() {
  try { const v = localStorage.getItem(ETKI_ANAHTAR); if (KELIME_ETKILERI.some(e => e.id === v)) return v } catch { /* yoksay */ }
  return etkiVarsayilan()
}
/** Lügat kapatılınca dönülecek renk seçimi ("renk" | "renksiz") */
export function etkiRenkTercihi() {
  try { const v = localStorage.getItem(ETKI_RENK_ANAHTAR); if (v === "renk" || v === "renksiz") return v } catch { /* yoksay */ }
  const d = etkiVarsayilan()
  return d === "lugat" ? "renk" : d
}
export function kelimeEtkiYaz(v) {
  if (!KELIME_ETKILERI.some(e => e.id === v)) return
  try {
    localStorage.setItem(ETKI_ANAHTAR, v)
    if (v !== "lugat") localStorage.setItem(ETKI_RENK_ANAHTAR, v)
  } catch { /* yoksay */ }
  etkiDinleyiciler.forEach(f => f())
}
export function useKelimeEtki() {
  return useSyncExternalStore(f => { etkiDinleyiciler.add(f); return () => etkiDinleyiciler.delete(f) }, kelimeEtkiOku, () => "lugat")
}

// ── VERİ ────────────────────────────────────────────────────────────────────
const YUKLEYICILER = import.meta.glob("./risale-anlam/*.json")
const bellek = new Map()      // kitapId → Promise<veri|null>
let sonHata = ""
/** Son yükleme hatasının metni (ayar satırında gösterilir) */
export const anlamYuklemeHatasi = () => sonHata
export function risaleAnlamYukle(kitapId) {
  const yukle = RISALE_ANLAM.has(kitapId) && YUKLEYICILER[`./risale-anlam/${kitapId}.json`]
  if (!yukle) { sonHata = `veri dosyası pakette yok (src/data/risale-anlam/${kitapId}.json)`; return Promise.resolve(null) }
  if (!bellek.has(kitapId)) {
    bellek.set(kitapId, yukle()
      .then(m => m.default || m)
      .then(v => (v && v.s ? { a: v.a, s: v.s, _sayfa: new Map() } : null))
      .catch((e) => { sonHata = String((e && e.message) || e); bellek.delete(kitapId); return null }))
  }
  return bellek.get(kitapId)
}
/** Küçük eserlerde anlamlar sayfanın alındığı külliyat eserinden gelir: { _derleme: { eserId: veri } } */
export function derlemeAnlamYukle(eserler) {
  return Promise.all(eserler.map(e => risaleAnlamYukle(e).then(v => [e, v])))
    .then(l => { const var_ = l.filter(x => x[1]); return var_.length ? { _derleme: Object.fromEntries(var_) } : null })
}
// "çok, fazla" → "çok" · "gerçek; bir şeyin asıl mahiyeti" → "gerçek"
export const ilkAnlam = (a) => String(a).split(/[,;]/)[0].trim()

// ── KATLAMA ─────────────────────────────────────────────────────────────────
// Karşılaştırma için: işaretler, baştaki/sondaki noktalama atılır; şapka ve noktalı/noktasız
// harf farkı yok sayılır (iki kaynağın yazım ayrıntıları eşlemeyi bozmasın)
const katla = (s) => String(s || "")
  .replace(/⟦[^⟧]*⟧/g, "")
  .replace(/[’‘ʼ`´]/g, "'")
  .replace(/^[\s"'“”«»(\[{.,;:!?…–—-]+|[\s"“”«»)\]}.,;:!?…–—]+$/g, "")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLocaleLowerCase("tr").replace(/ı/g, "i")

/* ── SAYFA BULMA ────────────────────────────────────────────────────────────
   Veri Söz neşrinin sayfa numaralarıyla tutuluyor; okuma metninin numaraları kayık olabilir
   (ör. kapak/önsöz sayfaları farklı sayılmış). Önce bilinen kaymayla bakılır; tutmazsa
   yakın sayfalar, o da tutmazsa geniş bir aralık denenir. Ölçüt: aday sayfanın ilk
   sözlerinin kaçı okuma sayfasında geçiyor. Bulunan kayma kitap için hatırlanır. */
const ESIK = 0.55
function puan(veri, adayNo, katliMetin) {
  const ham = veri.s[String(adayNo)]
  if (!ham || !ham.length) return 0
  let bak = 0, var_ = 0
  for (let i = 0; i < ham.length && bak < 14; i += 2) {
    const ilk = katla(String(ham[i]).split(/\s+/)[0])
    if (ilk.length < 3) continue
    bak++
    if (katliMetin.includes(ilk)) var_++
  }
  return bak >= 3 ? var_ / bak : 0
}
function sayfaBul(veri, sayfaNo, metin) {
  const katli = katla(metin.replace(/\n/g, " ")).replace(/[⟦⟧]/g, "")
  const kayma = veri._kayma ?? 0
  const dene = (araliklar) => {
    let en = null, enP = 0
    for (const d of araliklar) {
      const p = puan(veri, sayfaNo + d, katli)
      if (p > enP) { enP = p; en = d }
    }
    return enP >= ESIK ? en : null
  }
  const yakin = [], genis = []
  for (let d = -3; d <= 3; d++) yakin.push(kayma + d)
  for (let d = -120; d <= 120; d++) genis.push(d)
  const bulunan = dene([kayma]) ?? dene(yakin) ?? dene(genis)
  if (bulunan == null) return null
  veri._kayma = bulunan
  return sayfaNo + bulunan
}

/** Okuma sayfasının [[söz, anlam], …] listesi (sayfa başına bir kez kurulur, aynı dizi döner) */
export function sayfaAnlamlari(veri, sayfaNo, metin = "", kaynak = null) {
  if (!veri) return null
  if (veri._derleme) return kaynak ? sayfaAnlamlari(veri._derleme[kaynak.eser], kaynak.sayfa, kaynak.metin) : null
  const k = String(sayfaNo)
  if (veri._sayfa.has(k)) return veri._sayfa.get(k)
  const no = metin ? sayfaBul(veri, Number(sayfaNo), metin) : Number(sayfaNo)
  const ham = no != null ? veri.s[String(no)] : null
  let liste = null
  if (ham && ham.length) {
    liste = []
    for (let i = 0; i + 1 < ham.length; i += 2) liste.push([ham[i], veri.a[ham[i + 1]] || ""])
  }
  veri._sayfa.set(k, liste)
  return liste
}

// ── EŞLEME ──────────────────────────────────────────────────────────────────
const PENCERE = 60            // bir söz için en çok bu kadar kelime ileri bakılır

/** Okuma ekranının satırları + sayfanın anlam listesi →
    Map("satır-kelime" → { soz, anlam, kok, ilk, son, uzunluk }). kok: sözün ilk kelimesinin anahtarı.
    ilk: sözün ilk kelimesi (alttaki anlam buna yazılır) · son: son kelimesi ·
    uzunluk: son kelimede sözün kapladığı harf sayısı (ek kısmı renklenmez).
    Kelimeler MetinParcasi ile aynı biçimde bölünür (⟦C⟧ ayıklanır, [n] birleştirilir, " "). */
export function anlamHaritasiKur(satirlar, liste) {
  const harita = new Map()
  if (!liste || !liste.length) return harita
  const jetonlar = []
  satirlar.forEach((satir, si) => {
    if (!satir || satir.startsWith("§")) return
    const g = satir.replace(/^⟦C⟧/, "").replace(/\[\s*(\d+)\s*\]/g, "[$1]")
    g.split(" ").forEach((w, ki) => { const k = katla(w); if (k) jetonlar.push({ k, anahtar: `${si}-${ki}` }) })
  })
  let j = 0
  for (const [soz, anlam] of liste) {
    if (!anlam) continue
    const parcaHam = soz.split(/\s+/).filter(Boolean)
    const parca = parcaHam.map(katla)
    if (!parca.length || parca.some(x => !x)) continue
    const son = Math.min(jetonlar.length - parca.length, j + PENCERE)
    for (let i = j; i <= son; i++) {
      let tutar = true
      for (let p = 0; p < parca.length && tutar; p++) {
        // Son kelime ek alabilir ("kâinat" → "kâinatın"); öncekiler tam tutmalı
        tutar = p === parca.length - 1 ? jetonlar[i + p].k.startsWith(parca[p]) : jetonlar[i + p].k === parca[p]
      }
      if (tutar) {
        for (let p = 0; p < parca.length; p++) {
          const a = jetonlar[i + p].anahtar
          if (!harita.has(a)) harita.set(a, { soz, anlam, kok: jetonlar[i].anahtar, ilk: p === 0, son: p === parca.length - 1, uzunluk: parcaHam[p].replace(/[.,;:!?]+$/, "").length })
        }
        j = i + parca.length
        break
      }
    }
  }
  return harita
}
