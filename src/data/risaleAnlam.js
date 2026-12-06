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

// ── VERİ ────────────────────────────────────────────────────────────────────
const YUKLEYICILER = import.meta.glob("./risale-anlam/*.json")
const bellek = new Map()      // kitapId → Promise<veri|null>
export function risaleAnlamYukle(kitapId) {
  const yukle = RISALE_ANLAM.has(kitapId) && YUKLEYICILER[`./risale-anlam/${kitapId}.json`]
  if (!yukle) return Promise.resolve(null)
  if (!bellek.has(kitapId)) {
    bellek.set(kitapId, yukle()
      .then(m => m.default || m)
      .then(v => (v && v.s ? { a: v.a, s: v.s, _sayfa: new Map() } : null))
      .catch(() => { bellek.delete(kitapId); return null }))
  }
  return bellek.get(kitapId)
}
/** Sayfanın [[söz, ilkAnlam], …] listesi (aynı dizi döner → bileşenlerde useMemo tutar) */
export function sayfaAnlamlari(veri, sayfaNo) {
  if (!veri) return null
  const k = String(sayfaNo)
  if (veri._sayfa.has(k)) return veri._sayfa.get(k)
  const ham = veri.s[k]
  let liste = null
  if (ham && ham.length) {
    liste = []
    for (let i = 0; i + 1 < ham.length; i += 2) liste.push([ham[i], ilkAnlam(veri.a[ham[i + 1]] || "")])
  }
  veri._sayfa.set(k, liste)
  return liste
}
// "çok, fazla" → "çok" · "gerçek; bir şeyin asıl mahiyeti" → "gerçek"
export const ilkAnlam = (a) => String(a).split(/[,;]/)[0].trim()

// ── EŞLEME ──────────────────────────────────────────────────────────────────
const PENCERE = 60            // bir söz için en çok bu kadar kelime ileri bakılır
const katla = (s) => String(s || "")
  .replace(/⟦H\d+⟧/g, "")
  .replace(/[’‘ʼ`´]/g, "'")
  .replace(/^[\s"'“”«»(\[{.,;:!?…–—-]+|[\s"“”«»)\]}.,;:!?…–—]+$/g, "")
  .toLocaleLowerCase("tr")

/** Okuma ekranının satırları + sayfanın anlam listesi → Map("satır-kelime" → anlam).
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
    const parca = soz.split(/\s+/).map(katla).filter(Boolean)
    if (!parca.length) continue
    const son = Math.min(jetonlar.length - parca.length, j + PENCERE)
    for (let i = j; i <= son; i++) {
      let tutar = true
      for (let p = 0; p < parca.length && tutar; p++) tutar = jetonlar[i + p].k.startsWith(parca[p])
      if (tutar) {
        if (!harita.has(jetonlar[i].anahtar)) harita.set(jetonlar[i].anahtar, anlam)
        j = i + parca.length
        break
      }
    }
  }
  return harita
}
