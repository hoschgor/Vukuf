/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — KUR'AN DİNLE (Ekstralar) — kâriler, kaynaklar, uygulama geneli çalar
   src/data/kuranDinle.jsx

   11 Kasım 2026 — Ekstralar'da Kur'an Dinle: tam hatim kaydı olan kâriler (ör. İsmail Biçer), otomatik kapanma ve sürekli çalma. Kârinin kaydı hangi biçimdeyse (cüz / sûre / âyet) o seçenek açık, öbürleri koyu belirteçle kapalı; indirme yok, doğrudan akış.

   KAYNAKLAR (hepsi doğrudan akış; cihaza bir şey indirilmez):
   • way2quran.com — İsmail Biçer, sûre sûre (001–114.mp3). CORS açık (gerçek cihazda doğrulandı, 11 Kasım 2026).
   • Internet Archive (archive.org) — hatim kayıtları. Dosya adları kayıttan kayda
     farklı (cuz01.mp3, 01.mp3, 001Fatiha.mp3, "Abese.mp3", "… Bakara Suresi (256kbit).mp3")
     → liste ÇALIŞIRKEN archive.org'un metadata API'sinden alınır, dosya adından
     cüz / sûre numarası çıkarılır. Kayıtta bulunmayan cüz/sûre listede kapalı görünür.
     Yalnız .mp3 seçilir (İshak Danış'ın asılları Apple Lossless .m4a — çoğu tarayıcı
     çalamaz; archive.org'un ürettiği .mp3 kopyası kullanılıyor).
   • Diyanet Kur'an portalı — âyet âyet (Kur'ân oynatıcısındaki Türk kâriler).
     Ses dosyaları CORP same-site → eleman CORS kipinde (sesKaynagiAta).

   ÇALAR uygulama kökünde (App.jsx → <KuranDinleSaglayici>, radyonun içinde): Ekstralar'dan
   çıkınca susmaz, öbür ekranlarda küçük hap (components/MiniKuranDinle.jsx) görünür.
   Kur'ân oynatıcısı ya da radyo başlarsa Kur'an Dinle duraklar; Kur'an Dinle başlarsa
   Kur'ân oynatıcısı duraklar, radyo kapanır — iki ses üst üste binmez.
   KALDIĞI YER cihazda saklanır ("vukuf-kuran-dinle-son"): uzun cüz kayıtlarında
   dakikasıyla birlikte; kart "Kaldığınız yerden devam" önerir. Oturum oturum geçmiş:
   "vukuf-kuran-dinle-gecmis" (Son dinlenenler çekmecesi).
   ═══════════════════════════════════════════════════════════════════════════ */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { useOynatici } from "./oynatici"
import { useRadyo } from "./radyo"
import { zamanlayiciOlustur, useZamanlayici } from "./otomatikDurdurma"
import { DIYANET_SES_URL, sesKaynagiAta } from "./hooks/useAudioPlayer"
import { SURE_ADLARI, sureAdi } from "./sureAdlari"
import { disSesKaydet, disSesBirak } from "./disSes"
import { simdiCalanBirak } from "./simdiCalan"
import { ekstraSesBagla } from "./ekstraSes"

// ── SABİTLER ─────────────────────────────────────────────────────────────────
// Sûre başına âyet sayıları (Hafs) — uygulamanın meal verisinden sayıldı (toplam 6236)
export const AYET_SAYILARI = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98, 135,
  112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88, 75, 85,
  54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96, 29, 22, 24, 13,
  14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42,
  29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19, 5, 8, 8, 11,
  11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
]

export const TURLER = [
  { id: "cuz",  ad: "Cüz" },
  { id: "sure", ad: "Sûre" },
  { id: "ayet", ad: "Âyet" },
]

const p2 = (n) => String(n).padStart(2, "0")
const p3 = (n) => String(n).padStart(3, "0")
const arsivSayfa = (kimlik) => `https://archive.org/details/${kimlik}`

/* KÂRİLER — `kaynaklar` hangi biçimde okuduğunu söyler (cuz / sure / ayet).
   tip "sablon": adres numaradan kurulur. tip "arsiv": archive.org kaydı (esle: dosya
   adından numara nasıl çıkar — "cuz" | "numara" | "ad"). tip "diyanet": âyet âyet. */
export const KARILER = [
  { id: "ismail-bicer", ad: "İsmail Biçer", kaynaklar: {
      sure: { tip: "sablon", url: (n) => `https://media.way2quran.com/ismail-bicer/hafs-an-asim/${p3(n)}.mp3`,
              kaynak: "way2quran.com", sayfa: "https://way2quran.com/" } } },
  { id: "fatih-collak", ad: "Fatih Çollak", alt: "ve 70 hafız · hatim", kaynaklar: {
      cuz: { tip: "arsiv", kimlik: "fatihcollakve70hafizlihatimmp3", esle: "cuz", dua: "000-Hatim-Duasi.mp3",
             yedek: (n) => `cuz${p2(n)}.mp3` } } },
  { id: "mehmet-emin-ay", ad: "Mehmet Emin Ay", alt: "hatim", kaynaklar: {
      cuz: { tip: "arsiv", kimlik: "Mehmet-Emin-Ay-Cuz-Hatim-Arapca", esle: "cuz",
             yedek: (n) => `Mehmet-Emin-Ay-cuz${p2(n)}.mp3` } } },
  { id: "abdulkadir-sehitoglu", ad: "Abdulkadir Şehitoğlu", alt: "hatim", kaynaklar: {
      cuz: { tip: "arsiv", kimlik: "Abdulkadir-Sehitoglu-Hatim", esle: "cuz",
             yedek: (n) => `Abdulkadir-Sehitoglu-cuz${p2(n)}.mp3` } } },
  { id: "ihsan-atasoy", ad: "İhsan Atasoy", alt: "hatim", kaynaklar: {
      cuz: { tip: "arsiv", kimlik: "IhsanAtasoyHatim", esle: "cuz", yedek: (n) => `${p2(n)}.mp3` } } },
  { id: "davut-kaya", ad: "Davut Kaya", kaynaklar: {
      sure: { tip: "arsiv", kimlik: "davut-kaya-hatim", esle: "numara" },
      ayet: { tip: "diyanet", kimlik: "ar_davutkaya" } } },
  { id: "tayyar-altikulac", ad: "Tayyar Altıkulaç", kaynaklar: {
      sure: { tip: "arsiv", kimlik: "tayyar_altikulac_sure_sure_hatim", esle: "ad" },
      ayet: { tip: "diyanet", kimlik: "ar_TayyarAltikulac" } } },
  { id: "ishak-danis", ad: "İshak Danış", kaynaklar: {
      sure: { tip: "arsiv", kimlik: "ishakdanissureler", esle: "ad" },
      ayet: { tip: "diyanet", kimlik: "ar_ishakdemir" } } },
  { id: "osman-sahin", ad: "Osman Şahin", kaynaklar: {
      ayet: { tip: "diyanet", kimlik: "ar_osmanSahin" } } },
  { id: "mehmet-cevik", ad: "Mehmet Çevik", kaynaklar: {
      ayet: { tip: "diyanet", kimlik: "ar_mehmetcevik" } } },
  // 12 Kasım 2026 — Mahmoud Ali Al Banna eklendi.
  // Sûre sûre way2quran (Hafs, 114 sûre, 320 kbps); âyet âyet everyayah (32 kbps — Kur'ân
  // oynatıcısındaki kayıt).
  { id: "mahmoud-ali-al-banna", ad: "Mahmoud Ali Al-Banna", kaynaklar: {
      sure: { tip: "way2", slug: "mahmoud-ali-al-banna", rivayet: "hafs-an-asim" },
      ayet: { tip: "everyayah", klasor: "mahmoud_ali_al_banna_32kbps" } } },
  // 12 Kasım 2026 — İslam Sobhi (way2quran) ana listeye eklendi.
  // Hangi sûrelerin olduğu kâri dizininden okunur (dizinde yoksa hepsi açık görünür).
  { id: "islam-sobhi", ad: "İslam Sobhi", kaynaklar: {
      sure: { tip: "way2", slug: "islam-sobhi", rivayet: "hafs-an-asim" } } },
]

/* ── WAY2QURAN ARAMASI — EK KÂRİLER (12 Kasım 2026) ─────────────────────────
   Seçili kârilere dokunmadan, way2quran'daki öbür kârileri arayıp uygulamada çalabilmek.
   way2quran'ın açık bir API'si yok, sayfaları da başka siteden okunamıyor (CORS); ses
   dosyaları ise her siteye açık (media.way2quran.com, ACAO *). Bu yüzden kâri DİZİNİ bir kez
   üretilip uygulamayla yayınlanıyor: public/way2quran-kariler.json (araclar/way2quran_dizin.py).
   Biçim: [{ s: slug, a: ad, r: { rivayet: 114 | [sûre no…] | { n: 114|[…], f: { no: "dosya" } } } }]
   — 114 = tam. `f`: dosya adı alışılmış "NNN" değilse (12 Kasım 2026: İslam Sobhi'de çoğu
   sûre "1.mp3", "8.mp3" diye dolgusuz; birinde "037-001.mp3" ek parça) o sûrenin gerçek adı.
   Aramadan seçilen kâri "ek kâri" olarak cihazda saklanır (son 8), listede ayrı çiplerde durur;
   kayıtlı kâriler değişmez. Kimlik: "way2:<slug>:<rivayet>". */
export const WAY2_DIZIN = "/way2quran-kariler.json"
// Dizindeki değer → { sureler: Set | null (tam), dosya: { no: "ad" } | null }
export function way2KapsamCoz(v) {
  if (Array.isArray(v)) return { sureler: new Set(v), dosya: null }
  if (v && typeof v === "object") {
    return {
      sureler: Array.isArray(v.n) ? new Set(v.n) : null,
      dosya: v.f && typeof v.f === "object" ? v.f : null,
    }
  }
  return { sureler: null, dosya: null }
}
// Kayıtlı way2 kârilerinin kapsamı dizinden öğrenilir: "slug|rivayet" → { sureler, dosya }
const way2Kapsam = new Map()
const kapsamAnahtar = (k) => `${k.slug}|${k.rivayet}`
function way2KapsamAl(k) {
  const a = kapsamAnahtar(k)
  if (way2Kapsam.has(a)) return Promise.resolve(way2Kapsam.get(a))
  return way2Dizin().then(d => {
    const x = d.find(y => y.s === k.slug)
    const c = way2KapsamCoz(x && x.r ? x.r[k.rivayet] : null)
    way2Kapsam.set(a, c)
    return c
  })
}
// Kapsam eldeyse hemen: aramadan eklenen kâride kendi üstünde (k.kapsam), kayıtlıda dizinden
function way2KapsamEl(k) {
  if (k.kapsam !== undefined) return k._kapsam || (k._kapsam = way2KapsamCoz(k.kapsam))
  return way2Kapsam.get(kapsamAnahtar(k)) || null
}
const way2KapsamHemen = (k) => way2KapsamEl(k)?.sureler || null
let dizinSozu = null
export function way2Dizin() {
  if (!dizinSozu) {
    dizinSozu = fetch(WAY2_DIZIN)
      .then(r => {
        const tur = (r.headers.get("content-type") || "").toLowerCase()
        if (!r.ok || tur.includes("text/html")) throw new Error("dizin yok")
        return r.json()
      })
      .then(j => {
        if (!Array.isArray(j)) throw new Error("bozuk")
        return j.filter(x => x && typeof x.s === "string" && x.r && typeof x.r === "object")
      })
      .catch(e => { dizinSozu = null; throw e })
  }
  return dizinSozu
}

const RIVAYET_ADLARI = {
  "hafs-an-asim": "Hafs", "warsh-an-nafi": "Verş", "qalun-an-nafi": "Kâlûn", "shubah-an-asim": "Şu'be",
  "al-duri-an-abi-amr": "Dûrî (Ebû Amr)", "al-susi-an-abi-amr": "Sûsî", "al-bazzi-an-ibn-kathir": "Bezzî",
  "qunbul-an-ibn-kathir": "Kunbül", "khalaf-an-hamzah": "Halef", "khallad-an-hamzah": "Hallâd",
  "al-duri-an-al-kisai": "Dûrî (Kisâî)", "hisham-an-ibn-amir": "Hişâm", "ibn-dhakwan-an-ibn-amir": "İbn Zekvân",
}
export function rivayetAdi(slug) {
  if (RIVAYET_ADLARI[slug]) return RIVAYET_ADLARI[slug]
  return String(slug || "").split("-").filter(Boolean).map(w => w[0].toLocaleUpperCase("tr-TR") + w.slice(1)).join(" ")
}

const EK_ANAHTAR = "vukuf-kuran-dinle-ek"
const EK_EN_COK = 40          // 14 Kasım 2026: aramadan eklenenler artık ana listede → sınır genişletildi
function ekOku() {
  try {
    const l = JSON.parse(localStorage.getItem(EK_ANAHTAR) || "[]")
    if (Array.isArray(l)) return l.filter(e => e && typeof e.slug === "string" && typeof e.rivayet === "string")
  } catch { /* yoksay */ }
  return []
}
let ekListe = ekOku()
const ekDinleyici = new Set()
const ekYay = (l) => {
  ekListe = l
  try { localStorage.setItem(EK_ANAHTAR, JSON.stringify(l)) } catch { /* yoksay */ }
  ekDinleyici.forEach(f => f())
}
export const ekKimlik = (e) => `way2:${e.slug}:${e.rivayet}`
const ekBellek = new Map()
function ekNesne(e) {
  const id = ekKimlik(e)
  const o = ekBellek.get(id)
  if (o && o._e === e) return o
  const n = {
    id, ad: e.ad || e.slug, alt: rivayetAdi(e.rivayet), ek: true, _e: e,
    // kapsam: dizindeki değer (eski kayıtlarda yalnız `sureler` dizisi vardı)
    kaynaklar: { sure: { tip: "way2", slug: e.slug, rivayet: e.rivayet, kapsam: e.kapsam !== undefined ? e.kapsam : (Array.isArray(e.sureler) ? e.sureler : 114) } },
  }
  ekBellek.set(id, n)
  return n
}
export function useEkKariler() {
  const l = useSyncExternalStore((f) => { ekDinleyici.add(f); return () => ekDinleyici.delete(f) }, () => ekListe, () => ekListe)
  return useMemo(() => l.map(ekNesne), [l])
}
// Aramadan seçilen kâriyi başa ekle (varsa öne al); kimliğini döndür
export function ekKariEkle(e) {
  const y = { slug: e.slug, ad: e.ad, rivayet: e.rivayet, kapsam: e.kapsam !== undefined ? e.kapsam : 114 }
  const id = ekKimlik(y)
  ekYay([y, ...ekListe.filter(x => ekKimlik(x) !== id)].slice(0, EK_EN_COK))
  return id
}
export function ekKariSil(id) { ekYay(ekListe.filter(x => ekKimlik(x) !== id)) }

/* KÂRİ LİSTESİ DÜZENİ (14 Kasım 2026) — aramada bulunan kâri listeye eklenir; varsayılanlar gizlenir ya da sıralanır; kalabalık liste çekmeceye kapanır.
   Depo "vukuf-kuran-dinle-kari-duzen" = { sira: [id…], gizli: [id…], kapali: bool }.
   sira: kayıtlı + aramadan eklenen kârilerin birlikte sırası (Ekstralar'daki gibi; yeni
   eklenen kâri sırada yoksa varsayılan yerine girer) · gizli: listede görünmeyenler ·
   kapali: çekmece kapalı (yalnız seçili kâri görünür). */
const DUZEN_ANAHTAR = "vukuf-kuran-dinle-kari-duzen"
function duzenOku() {
  try {
    const v = JSON.parse(localStorage.getItem(DUZEN_ANAHTAR) || "null")
    if (v && typeof v === "object") {
      return {
        sira: Array.isArray(v.sira) ? v.sira.filter(x => typeof x === "string") : [],
        gizli: Array.isArray(v.gizli) ? v.gizli.filter(x => typeof x === "string") : [],
        kapali: !!v.kapali,
      }
    }
  } catch { /* bozuk kayıt */ }
  return { sira: [], gizli: [], kapali: false }
}
let kariDuzen = duzenOku()
const duzenDinleyici = new Set()
export function kariDuzenYaz(yama) {
  kariDuzen = { ...kariDuzen, ...yama }
  try { localStorage.setItem(DUZEN_ANAHTAR, JSON.stringify(kariDuzen)) } catch { /* yoksay */ }
  duzenDinleyici.forEach(f => f())
}
export function useKariDuzen() {
  return useSyncExternalStore((f) => { duzenDinleyici.add(f); return () => duzenDinleyici.delete(f) }, () => kariDuzen, () => kariDuzen)
}
export function kariGizleDegis(id) {
  const g = kariDuzen.gizli.includes(id) ? kariDuzen.gizli.filter(x => x !== id) : [...kariDuzen.gizli, id]
  kariDuzenYaz({ gizli: g })
}
// Kayıtlı sıra + varsayılan sıra → görünen sıra (bilinmeyenler atılır, yeniler yerine girer)
export function kariSirala(kayitli, varsayilan) {
  const bilinen = new Set(varsayilan)
  const l = (kayitli || []).filter((x, i, a) => bilinen.has(x) && a.indexOf(x) === i)
  varsayilan.forEach((id, i) => {
    if (l.includes(id)) return
    let yer = 0
    for (let j = i - 1; j >= 0; j--) { const k = l.indexOf(varsayilan[j]); if (k >= 0) { yer = k + 1; break } }
    l.splice(yer, 0, id)
  })
  return l
}

// Dizinde arama: ad ya da kimlik (slug) içinde sorgunun bütün kelimeleri (Türkçe/aksan duyarsız)
const aramaMetni = (x) => (sade(x.a) + " " + sade(String(x.s).replace(/-/g, " "))).replace(/[^a-z0-9 ]/g, "")
export function way2Ara(dizin, sorgu, sinir = 40) {
  const kel = sade(sorgu).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean)
  if (!kel.length || !Array.isArray(dizin)) return []
  const sonuc = []
  for (const x of dizin) {
    const m = x._m || (x._m = aramaMetni(x))
    if (kel.every(k => m.includes(k))) { sonuc.push(x); if (sonuc.length >= sinir) break }
  }
  return sonuc
}

export const kariBul = (id) => {
  if (!id) return null
  const k = KARILER.find(x => x.id === id)
  if (k) return k
  const e = ekListe.find(x => ekKimlik(x) === id)
  return e ? ekNesne(e) : null
}

export function kaynakBilgisi(k) {
  if (!k) return null
  if (k.tip === "arsiv") return { ad: "Internet Archive", sayfa: arsivSayfa(k.kimlik) }
  if (k.tip === "diyanet") return { ad: "Diyanet Kur'an portalı", sayfa: "https://kuran.diyanet.gov.tr/" }
  if (k.tip === "way2") return { ad: "way2quran.com", sayfa: `https://way2quran.com/tr/reciters/${k.slug}` }
  if (k.tip === "everyayah") return { ad: "EveryAyah", sayfa: "https://everyayah.com/" }
  return { ad: k.kaynak, sayfa: k.sayfa }
}

// ── SÛRE ADI → NUMARA (archive.org dosya adları için) ────────────────────────
const sade = (s) => String(s || "")
  .toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/ı/g, "i")
const anahtar = (s) => sade(s).replace(/[^a-z]/g, "")
const AD_TABLOSU = (() => {
  const m = new Map()
  SURE_ADLARI.forEach((ad, i) => {
    const ana = ad.replace(/\(.*?\)/g, "")
    m.set(anahtar(ana), i + 1)
    const ic = /\((.*?)\)/.exec(ad)
    if (ic) m.set(anahtar(ic[1]), i + 1)
  })
  // Kayıtlarda görülen ya da yaygın başka yazılışlar
  const ek = { lukman: 31, hasir: 59, saf: 61, muzemmil: 73, mudessir: 74, serh: 94, insirah: 94,
    yasinisserif: 36, yasinserif: 36, alaa: 87, kiyamet: 75, tekasur: 102, berae: 9, leheb: 111 }
  for (const [k, v] of Object.entries(ek)) if (!m.has(k)) m.set(k, v)
  return m
})()
const ATILAN = /\b(suresi|sure|surah|kbit|kbps|ishak|danis|tayyar|altikulac|hafiz)\b/g
/* SÛRE ARAMASI (12 Kasım 2026). Yazılanın
   harfleri sadeleşir (Türkçe büyük/küçük, şapka, kesme, tire, boşluk yok sayılır): "ALİ İMRAN",
   "al-i imran", "âl-i İmrân" hepsi aynı. Ad ya da bilinen öbür adı (Gâfir, Şerh, Lokman…) ile ve
   sûre numarasıyla bulunur; adın başı tutanlar öne alınır. Dönüş: [sûre no…] */
export function sureAra(sorgu) {
  const ham = String(sorgu || "").trim()
  if (!ham) return []
  const sayi = /^\d{1,3}$/.test(ham) ? +ham : null
  const q = anahtar(ham)
  const tam = [], bas = [], ic = []
  if (sayi && sayi >= 1 && sayi <= 114) tam.push(sayi)
  if (q) {
    const adlar = Array.from({ length: 114 }, () => [])
    for (const [k, no] of AD_TABLOSU) adlar[no - 1].push(k)
    for (let i = 0; i < 114; i++) {
      const no = i + 1
      if (no === sayi) continue
      if (adlar[i].includes(q)) tam.push(no)
      else if (adlar[i].some(k => k.startsWith(q))) bas.push(no)
      else if (adlar[i].some(k => k.includes(q))) ic.push(no)
    }
  }
  return [...tam, ...bas, ...ic]
}

export function sureAdindanNo(metin) {
  const s = sade(metin).replace(/\(.*?\)/g, " ").replace(/\d+/g, " ").replace(ATILAN, " ")
  const k = s.replace(/[^a-z]/g, "")
  return AD_TABLOSU.get(k) || null
}

// ── ARŞİV LİSTESİ (archive.org metadata API) ─────────────────────────────────
const LISTE_ANAHTAR = "vukuf-kuran-dinle-liste"      // { kimlik: { t, dosyalar:[ad…] } } — yalnız dosya adları
const LISTE_OMRU = 7 * 24 * 3600 * 1000
const bellek = new Map()                              // kimlik → Promise<string[]>
const hazir = new Map()                               // kimlik → string[] (eşzamanlı erişim)

function listeOku(kimlik) {
  try {
    const t = JSON.parse(localStorage.getItem(LISTE_ANAHTAR) || "{}")[kimlik]
    if (t && Array.isArray(t.dosyalar) && Date.now() - t.t < LISTE_OMRU) return t.dosyalar
  } catch { /* yoksay */ }
  return null
}
function listeYaz(kimlik, dosyalar) {
  try {
    const t = JSON.parse(localStorage.getItem(LISTE_ANAHTAR) || "{}")
    t[kimlik] = { t: Date.now(), dosyalar }
    localStorage.setItem(LISTE_ANAHTAR, JSON.stringify(t))
  } catch { /* yoksay */ }
}

export function arsivDosyalari(kimlik) {
  if (hazir.has(kimlik)) return Promise.resolve(hazir.get(kimlik))
  const kayitli = listeOku(kimlik)
  if (kayitli) { hazir.set(kimlik, kayitli); return Promise.resolve(kayitli) }
  if (bellek.has(kimlik)) return bellek.get(kimlik)
  const p = fetch(`https://archive.org/metadata/${encodeURIComponent(kimlik)}/files`)
    .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json() })
    .then(j => {
      const liste = (j && (j.result || j.files)) || []
      const adlar = liste.map(f => f && f.name).filter(ad => typeof ad === "string" && /\.mp3$/i.test(ad))
      if (!adlar.length) throw new Error("bos")
      hazir.set(kimlik, adlar); listeYaz(kimlik, adlar)
      return adlar
    })
    .catch(e => { bellek.delete(kimlik); throw e })
  bellek.set(kimlik, p)
  return p
}

/* Dosya adlarından numara → dosya adı eşlemi. Aynı parçanın birden çok .mp3'ü varsa
   (ör. "cuz01.mp3", "cuz01_vbr.mp3", "cuz01_64kb.mp3") ekisiz olan seçilir. */
const eslemBellek = new Map()
export function arsivEslemi(k, dosyalar) {
  const anah = `${k.kimlik}|${k.esle}`
  const onceki = eslemBellek.get(anah)
  if (onceki && onceki.kaynak === dosyalar) return onceki.harita
  const harita = new Map()
  const puanlar = new Map()
  for (const ad of dosyalar) {
    const taban = ad.replace(/^.*\//, "").replace(/\.mp3$/i, "")
    if (k.dua && ad === k.dua) continue
    let no = null
    if (k.esle === "cuz") {
      const m = /cuz\D{0,2}0*(\d{1,2})/i.exec(taban) || /^0*(\d{1,2})(?:_|$)/.exec(taban)
      no = m ? +m[1] : null
      if (!(no >= 1 && no <= 30)) no = null
    } else if (k.esle === "numara") {
      const m = /^0*(\d{1,3})/.exec(taban)
      no = m ? +m[1] : null
      if (!(no >= 1 && no <= 114)) no = null
    } else if (k.esle === "ad") {
      no = sureAdindanNo(taban.replace(/_(64kb|vbr)$/i, ""))
    }
    if (!no) continue
    const puan = /_64kb$/i.test(taban) ? 1 : /_vbr$/i.test(taban) ? 2 : 3
    if (!harita.has(no) || puanlar.get(no) < puan) { harita.set(no, ad); puanlar.set(no, puan) }
  }
  if (k.dua && dosyalar.includes(k.dua)) harita.set("dua", k.dua)
  eslemBellek.set(anah, { kaynak: dosyalar, harita })
  return harita
}
const arsivUrl = (kimlik, ad) => `https://archive.org/download/${kimlik}/${ad.split("/").map(encodeURIComponent).join("/")}`

/* Bir kâri + tür için parça listesi: [{ no, ad, var }] — `var:false` olanlar kapalı çizilir.
   durum: "hazir" | "yukleniyor" | "hata". Arşiv listesi alınamazsa ve kaydın bilinen bir
   dosya kalıbı varsa (yedek) liste yine de verilir (hepsi açık). */
export function parcaSayisi(tur) { return tur === "cuz" ? 30 : 114 }

export function parcaAdi(tur, no, ayet) {
  if (no === "dua") return "Hatim duası"
  if (tur === "cuz") return `${no}. Cüz`
  if (tur === "sure") return `${sureAdi(no)} Sûresi`
  if (ayet === 0) return `${sureAdi(no)} · Besmele`
  return `${sureAdi(no)} · ${ayet}. âyet`
}

// Eşzamanlı: liste hazırsa URL'yi hemen verir (iPhone'da dokunuş anında play() için şart)
function urlHemen(kari, tur, no, ayet) {
  const k = kari?.kaynaklar?.[tur]
  if (!k) return { url: null }
  if (k.tip === "sablon") return { url: k.url(no) }
  if (k.tip === "way2") {
    const c = way2KapsamEl(k)
    if (!c) return { bekle: true }                   // kayıtlı kâri: dosya adları dizinden gelecek
    return { url: `https://media.way2quran.com/${k.slug}/${k.rivayet}/${encodeURIComponent((c.dosya && c.dosya[no]) || p3(no))}.mp3` }
  }
  if (k.tip === "everyayah") {
    const a = ayet === 0 ? 1 : ayet, s = ayet === 0 ? 1 : no      // besmele: Fâtiha 1
    return { url: `https://everyayah.com/data/${k.klasor}/${p3(s)}${p3(a)}.mp3` }
  }
  if (k.tip === "diyanet") {
    const a = ayet === 0 ? 1 : ayet, s = ayet === 0 ? 1 : no      // besmele: Fâtiha 1 (oynatıcıdaki gibi)
    return { url: `${DIYANET_SES_URL}/${k.kimlik}/${Number(s)}_${Number(a)}.mp3` }
  }
  if (k.tip === "arsiv") {
    const dosyalar = hazir.get(k.kimlik) || listeOku(k.kimlik)
    if (!dosyalar) return { bekle: true }
    hazir.set(k.kimlik, dosyalar)
    const ad = arsivEslemi(k, dosyalar).get(no)
    return { url: ad ? arsivUrl(k.kimlik, ad) : null }
  }
  return { url: null }
}
async function urlBekle(kari, tur, no, ayet) {
  const k = kari?.kaynaklar?.[tur]
  const h = urlHemen(kari, tur, no, ayet)
  if (!h.bekle) return h.url
  if (k.tip === "way2") {
    // Dizin alınamazsa alışılmış "NNN.mp3" adıyla denenir
    try { await way2KapsamAl(k) } catch { way2Kapsam.set(kapsamAnahtar(k), { sureler: null, dosya: null }) }
    return urlHemen(kari, tur, no, ayet).url
  }
  try {
    await arsivDosyalari(k.kimlik)
    return urlHemen(kari, tur, no, ayet).url
  } catch {
    if (no === "dua") return k.dua ? arsivUrl(k.kimlik, k.dua) : null
    return k.yedek ? arsivUrl(k.kimlik, k.yedek(no)) : null
  }
}

// Parça listesi için kanca (kart kullanır)
export function useParcaListesi(kari, tur) {
  const k = kari?.kaynaklar?.[tur] || null
  const [s, setS] = useState(0)                       // liste gelince yeniden çiz
  const [deneme, setDeneme] = useState(0)             // "Tekrar dene"
  const [hata, setHata] = useState(null)
  // way2 kâri (kayıtlı): eksik sûreler varsa dizinden öğrenilir; dizin yoksa hepsi açık kalır
  useEffect(() => {
    if (!k || k.tip !== "way2" || k.kapsam !== undefined) return
    let iptal = false
    way2KapsamAl(k).then(() => { if (!iptal) setS(x => x + 1) }).catch(() => {})
    return () => { iptal = true }
  }, [k])
  useEffect(() => {
    setHata(null)
    if (!k || k.tip !== "arsiv") return
    let iptal = false
    arsivDosyalari(k.kimlik).then(() => { if (!iptal) setS(x => x + 1) })
      .catch(() => { if (!iptal) setHata(k.yedek ? "yedek" : "hata") })
    return () => { iptal = true }
  }, [k, deneme])
  const tekrar = useCallback(() => { setHata(null); setDeneme(x => x + 1) }, [])
  return useMemo(() => {
    if (!k) return { durum: "yok", parcalar: [] }
    if (tur === "ayet") return { durum: "hazir", parcalar: SURE_ADLARI.map((_, i) => ({ no: i + 1, var: true })) }
    const sayi = parcaSayisi(tur)
    const hepsi = (v) => Array.from({ length: sayi }, (_, i) => ({ no: i + 1, var: v }))
    if (k.tip === "sablon") return { durum: "hazir", parcalar: hepsi(true) }
    if (k.tip === "way2") {
      const var_ = way2KapsamHemen(k)
      return { durum: "hazir", parcalar: hepsi(true).map(p => ({ ...p, var: !var_ || var_.has(p.no) })) }
    }
    const dosyalar = hazir.get(k.kimlik) || listeOku(k.kimlik)
    if (dosyalar) {
      const h = arsivEslemi(k, dosyalar)
      const l = hepsi(false).map(p => ({ ...p, var: h.has(p.no) }))
      if (h.has("dua")) l.push({ no: "dua", var: true })
      return { durum: "hazir", parcalar: l, tekrar }
    }
    if (hata === "yedek") {
      const l = hepsi(true)
      if (k.dua) l.push({ no: "dua", var: true })
      return { durum: "hazir", parcalar: l, yedek: true, tekrar }
    }
    if (hata) return { durum: "hata", parcalar: [], tekrar }
    return { durum: "yukleniyor", parcalar: [], tekrar }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, tur, s, hata, tekrar])
}

// Kayıtta bu parça var mı (liste henüz bilinmiyorsa "var" sayılır)
function parcaVarMi(kari, tur) {
  const k = kari?.kaynaklar?.[tur]
  if (!k) return () => false
  let harita = null
  if (k.tip === "arsiv") {
    const d = hazir.get(k.kimlik) || listeOku(k.kimlik)
    if (d) harita = arsivEslemi(k, d)
  }
  if (k.tip === "way2") harita = way2KapsamHemen(k)
  return (n) => (n === "dua" ? (harita ? harita.has("dua") : !!k.dua) : (!harita ? true : harita.has(n)))
}

/* ÇALMA LİSTESİ (15 Kasım 2026) — sürekli çalmanın altında çalma listesi: birden çok sûre ya da cüz eklenir, "Kalanını sıraya göre ekle" ile tamamlanır; liste yeniden açılıp genişletilebilir.
   "vukuf-kuran-dinle-calma-listesi" = { acik, sure: { parcalar, kalan }, cuz: { parcalar, kalan } }
   Sûre ve cüz için ayrı liste. Sıra: seçilenler (seçiliş sırasıyla) + `kalan` açıksa listede
   olmayan bütün parçalar doğal sırayla. Liste açıkken çalan parça listedeyse bitince
   listedeki sıradaki (kayıtta olan) parça çalar; liste bitince durur.
   (14 Aralık 2026) `dongu`: liste bitince başa dönülür. `rastgele`: liste karışık sırayla çalar;
   döngüde her turda yeniden karıştırılır. İkisi de kapalıysa liste bir kez çalıp durur. */
const CALMA_LISTESI_ANAHTAR = "vukuf-kuran-dinle-calma-listesi"
const LISTE_BOS = { acik: false, sure: { parcalar: [], kalan: false, dongu: false, rastgele: false }, cuz: { parcalar: [], kalan: false, dongu: false, rastgele: false } }
function listeDuzelt(v) {
  const t = (x) => ({ parcalar: Array.isArray(x?.parcalar) ? x.parcalar.filter(n => Number.isInteger(n) || n === "dua") : [], kalan: !!x?.kalan, dongu: !!x?.dongu, rastgele: !!x?.rastgele })
  return { acik: !!v?.acik, sure: t(v?.sure), cuz: t(v?.cuz) }
}
let calmaListesi = (() => { try { return listeDuzelt(JSON.parse(localStorage.getItem(CALMA_LISTESI_ANAHTAR) || "null") || LISTE_BOS) } catch { return LISTE_BOS } })()
const listeDinleyici = new Set()
export function calmaListesiYaz(yama) {
  calmaListesi = listeDuzelt({ ...calmaListesi, ...yama })
  try { localStorage.setItem(CALMA_LISTESI_ANAHTAR, JSON.stringify(calmaListesi)) } catch { /* yoksay */ }
  listeDinleyici.forEach(f => f())
}
export function useCalmaListesi() {
  return useSyncExternalStore((f) => { listeDinleyici.add(f); return () => listeDinleyici.delete(f) }, () => calmaListesi, () => calmaListesi)
}
/** Listedeki çalış sırası (kalan dahil) */
export function listeSirasi(tur, l = calmaListesi) {
  const t = l[tur]
  if (!t) return []
  const sira = [...t.parcalar]
  if (t.kalan) {
    for (let n = 1; n <= parcaSayisi(tur); n++) if (!sira.includes(n)) sira.push(n)
  }
  return sira
}
// Rastgele kipte karışık sıra bellekte tutulur; liste değişince ya da çalan parça sırada yoksa
// çalan parça başa alınarak yeniden karıştırılır.
let karisik = { imza: "", sira: [] }
function karistir(dizi, bas) {
  const a = dizi.filter(n => n !== bas)
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return bas !== undefined && dizi.includes(bas) ? [bas, ...a] : a
}
function calisSirasi(tur, no) {
  const sira = listeSirasi(tur)
  if (!calmaListesi[tur]?.rastgele) return sira
  const imza = tur + ":" + sira.join(",")
  if (karisik.imza !== imza || !karisik.sira.includes(no)) karisik = { imza, sira: karistir(sira, no) }
  return karisik.sira
}
/** "Listeyi çal" için ilk parça: rastgele kipte seçililerden rastgele biri */
export function listeIlki(tur, varMi) {
  const sira = listeSirasi(tur).filter(varMi)
  if (!sira.length) return undefined
  if (!calmaListesi[tur]?.rastgele) return sira[0]
  return sira[Math.floor(Math.random() * sira.length)]
}
// Çalan parça listedeyse listedeki komşu (kayıtta olan); liste dışıysa undefined.
// Döngü açıksa uçtan öbür uca geçilir (rastgelede yeni tur yeniden karıştırılır).
function listeKomsusu(kari, tur, no, yon) {
  if (!calmaListesi.acik || tur === "ayet") return undefined
  let sira = calisSirasi(tur, no)
  const i = sira.indexOf(no)
  if (i < 0) return undefined
  const varMi = parcaVarMi(kari, tur)
  for (let j = i + yon; j >= 0 && j < sira.length; j += yon) if (varMi(sira[j])) return sira[j]
  if (!calmaListesi[tur]?.dongu) return null
  if (calmaListesi[tur].rastgele && yon > 0 && sira.length > 1) {
    // Yeni tur: aynı parça arka arkaya gelmesin diye sona alınır
    const yeni = karistir(sira, undefined)
    if (yeni[0] === no) yeni.push(yeni.shift())
    karisik = { imza: karisik.imza, sira: yeni }
    sira = yeni
    for (const n of sira) if (n !== no && varMi(n)) return n
    return varMi(no) ? no : null
  }
  const bas = yon > 0 ? 0 : sira.length - 1
  for (let k = 0, j = bas; k < sira.length; k++, j += yon) if (varMi(sira[j])) return sira[j]
  return null
}

// Sıradaki (ya da önceki) mevcut parça; yoksa null
function komsuParca(kari, tur, no, yon) {
  const k = kari?.kaynaklar?.[tur]
  if (!k) return null
  const sayi = parcaSayisi(tur)
  const varMi = parcaVarMi(kari, tur)
  const duaVar = varMi("dua")
  if (yon > 0) {
    if (no === "dua") return null
    for (let n = no + 1; n <= sayi; n++) if (varMi(n)) return n
    return duaVar ? "dua" : null
  }
  const bas = no === "dua" ? sayi : no - 1
  for (let n = bas; n >= 1; n--) if (varMi(n)) return n
  return null
}
// Âyet kipinde sıradaki âyet: besmele (0) → 1 → … → son; sûre bitince sıradaki sûrenin başı
const besmeleli = (s) => s !== 1 && s !== 9
function sonrakiAyet(s, a, surekli) {
  if (a < AYET_SAYILARI[s - 1]) return { parca: s, ayet: a + 1 }
  if (!surekli || s >= 114) return null
  return { parca: s + 1, ayet: besmeleli(s + 1) ? 0 : 1 }
}
function oncekiAyet(s, a) {
  if (a > 1) return { parca: s, ayet: a - 1 }
  if (a === 1 && besmeleli(s)) return { parca: s, ayet: 0 }
  if (s <= 1) return null
  return { parca: s - 1, ayet: AYET_SAYILARI[s - 2] }
}

// ── KALDIĞI YER, SÜREKLİ ÇALMA ───────────────────────────────────────────────
const SON_ANAHTAR = "vukuf-kuran-dinle-son"
const SUREKLI_ANAHTAR = "vukuf-kuran-dinle-surekli"
export function sonKonumOku() {
  try {
    const v = JSON.parse(localStorage.getItem(SON_ANAHTAR) || "null")
    if (v && kariBul(v.kariId) && v.tur && v.parca != null) return v
  } catch { /* yoksay */ }
  return null
}
function sonKonumYaz(v) {
  try { localStorage.setItem(SON_ANAHTAR, JSON.stringify({ ...v, t: Date.now() })) } catch { /* yoksay */ }
  gecmisGuncelle(v)
}

/* SON DİNLENENLER: her dinleme oturumu ayrı satır (oturum kimliği baslat'ta verilir; sürekli
   çalma, sonraki/önceki ve "Devam" aynı oturumu sürdürür). Bir parça yanlışlıkla baştan
   başlatılırsa eski satır yerinde kalır; yeni oturum onu geçince (aynı parça, daha ileri)
   eskisi silinir. Saklanan (sakli) satırlar sınıra ve silinmeye girmez. */
const GECMIS_ANAHTAR = "vukuf-kuran-dinle-gecmis"
const GECMIS_SINIR = 20
const gecmisDinleyici = new Set()
let gecmis = (() => {
  try {
    const l = JSON.parse(localStorage.getItem(GECMIS_ANAHTAR) || "null")
    if (Array.isArray(l)) return l.filter(x => x && x.oturum && x.tur && x.parca != null)
    const s = JSON.parse(localStorage.getItem(SON_ANAHTAR) || "null")   // ilk açılış: eski "kaldığınız yer"
    if (s && s.kariId && s.tur && s.parca != null) return [{ ...s, oturum: s.oturum || "eski", t: s.t || Date.now() }]
  } catch { /* yoksay */ }
  return []
})()
function gecmisYay(l) {
  gecmis = l
  try { localStorage.setItem(GECMIS_ANAHTAR, JSON.stringify(l)) } catch { /* yoksay */ }
  gecmisDinleyici.forEach(f => f())
}
const ilerleme = (x) => (x.bitti ? Infinity : x.tur === "ayet" ? (x.ayet || 0) : (x.zaman || 0))
function gecmisGuncelle(v) {
  if (!v || !v.oturum) return
  const eski = gecmis.find(x => x.oturum === v.oturum)
  const y = {
    oturum: v.oturum, kariId: v.kariId, tur: v.tur, parca: v.parca, ayet: v.ayet ?? null,
    zaman: v.zaman || 0, t: Date.now(), ...(v.bitti ? { bitti: true } : {}), ...(eski && eski.sakli ? { sakli: true } : {}),
  }
  let l = [y, ...gecmis.filter(x => x.oturum !== y.oturum)]
  l = l.filter(x => x === y || x.sakli ||
    !(x.kariId === y.kariId && x.tur === y.tur && x.parca === y.parca && ilerleme(x) <= ilerleme(y)))
  let n = 0
  l = l.filter(x => x.sakli || ++n <= GECMIS_SINIR)
  gecmisYay(l)
}
export function useDinleGecmisi() {
  return useSyncExternalStore((f) => { gecmisDinleyici.add(f); return () => gecmisDinleyici.delete(f) }, () => gecmis, () => gecmis)
}
export function gecmisSakla(oturum, sakli) { gecmisYay(gecmis.map(x => (x.oturum === oturum ? { ...x, sakli: !!sakli } : x))) }
// Dönüş: silineni eski yerine koyan geri alma işlevi
export function gecmisSil(oturum) {
  const i = gecmis.findIndex(x => x.oturum === oturum), k = gecmis[i]
  gecmisYay(gecmis.filter(x => x.oturum !== oturum))
  return () => { if (!k || gecmis.some(x => x.oturum === oturum)) return; const y = [...gecmis]; y.splice(Math.min(i, y.length), 0, k); gecmisYay(y) }
}
export function gecmisTemizle() { gecmisYay(gecmis.filter(x => x.sakli)) }
const yeniOturum = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/* SAKLANANLAR (14 Aralık 2026) — eskiden geçmişteki oturuma "saklı" işareti konuyordu; dinlenince
   aynı oturum ilerlediği için kaydın yeri değişiyor ve çalarken listeden düşüyordu. Artık saklanan
   kayıt oturumdan bağımsız, sabit bir yer işareti: saklarken "kaldığım yer" ya da "bölüm başı"
   seçilir (bas). Dokununca yeni bir oturumla o yerden başlar; kayıt değişmez, listede kalır. */
const SAKLI_ANAHTAR = "vukuf-kuran-dinle-saklananlar"
const sakliDinleyici = new Set()
let saklananlar = (() => {
  try {
    const l = JSON.parse(localStorage.getItem(SAKLI_ANAHTAR) || "null")
    if (Array.isArray(l)) return l.filter(x => x && x.id && x.kariId && x.tur && x.parca != null)
  } catch { /* yoksay */ }
  // İlk açılış: geçmişte saklı işaretli oturumlar kaldıkları yerle yer işaretine dönüşür
  const eski = gecmis.filter(x => x.sakli).map(x => ({
    id: `s${x.oturum}`, kariId: x.kariId, tur: x.tur, parca: x.parca, ayet: x.ayet ?? null,
    zaman: x.bitti ? 0 : x.zaman || 0, bas: !!x.bitti, t: x.t || Date.now(),
  }))
  if (eski.length) {
    try { localStorage.setItem(SAKLI_ANAHTAR, JSON.stringify(eski)) } catch { /* yoksay */ }
    gecmis = gecmis.map(x => { if (!x.sakli) return x; const { sakli: _, ...y } = x; return y })
    try { localStorage.setItem(GECMIS_ANAHTAR, JSON.stringify(gecmis)) } catch { /* yoksay */ }
  }
  return eski
})()
function sakliYay(l) {
  saklananlar = l
  try { localStorage.setItem(SAKLI_ANAHTAR, JSON.stringify(l)) } catch { /* yoksay */ }
  sakliDinleyici.forEach(f => f())
}
export function useSaklananlar() {
  return useSyncExternalStore((f) => { sakliDinleyici.add(f); return () => sakliDinleyici.delete(f) }, () => saklananlar, () => saklananlar)
}
/* v: { kariId, tur, parca, ayet, zaman, bitti } · bas: bölüm başından mı.
   Aynı yer zaten saklıysa ikinci kez eklenmez. */
export function saklananEkle(v, bas) {
  const y = {
    id: yeniOturum(), kariId: v.kariId, tur: v.tur, parca: v.parca,
    ayet: bas ? null : (v.ayet ?? null), zaman: bas || v.bitti ? 0 : Math.floor(v.zaman || 0), bas: !!bas, t: Date.now(),
  }
  const ayni = saklananlar.some(x => x.kariId === y.kariId && x.tur === y.tur && x.parca === y.parca && x.bas === y.bas
    && (y.bas || (x.ayet === y.ayet && Math.abs((x.zaman || 0) - y.zaman) < 3)))
  if (!ayni) sakliYay([y, ...saklananlar])
}
export function saklananSil(id) {
  const i = saklananlar.findIndex(x => x.id === id), k = saklananlar[i]
  sakliYay(saklananlar.filter(x => x.id !== id))
  return () => { if (!k || saklananlar.some(x => x.id === id)) return; const y = [...saklananlar]; y.splice(Math.min(i, y.length), 0, k); sakliYay(y) }
}

// Çalma süresi ayrı bir depoda: saniyede birkaç kez değişir, yalnız ilerleme çubuğu dinler
let zaman = { su: 0, toplam: 0 }
const zamanDinleyici = new Set()
const zamanYay = (z) => { zaman = z; zamanDinleyici.forEach(f => f()) }
export function useDinleZamani() {
  return useSyncExternalStore((f) => { zamanDinleyici.add(f); return () => zamanDinleyici.delete(f) }, () => zaman, () => zaman)
}
export const sureYazisi = (sn) => {
  if (!isFinite(sn) || sn < 0) sn = 0
  const s = Math.floor(sn % 60), d = Math.floor(sn / 60) % 60, sa = Math.floor(sn / 3600)
  return sa ? `${sa}:${p2(d)}:${p2(s)}` : `${d}:${p2(s)}`
}

/* OTOMATİK KAPANMA — süre dolunca durur; kaldığı yer saklanır (radyodaki gibi modül
   düzeyinde: Ekstralar'dan çıkılınca da sürer). */
let dinleKapat = () => {}
export const kuranDinleZamanlayici = zamanlayiciOlustur(() => dinleKapat())

// ── SAĞLAYICI ────────────────────────────────────────────────────────────────
const Baglam = createContext(null)
export function useKuranDinle() { return useContext(Baglam) }

export function KuranDinleSaglayici({ children }) {
  const player = useOynatici()
  const radyo = useRadyo()
  const sesRef = useRef(null)
  const onRef = useRef(null)                           // sıradaki âyeti önden ısıtmak için
  const [calan, setCalan] = useState(null)             // { kariId, tur, parca, ayet }
  const [durum, setDurum] = useState("kapali")         // kapali | yukleniyor | caliyor | duraklatildi | bitti | hata
  const [surekli, setSurekliD] = useState(() => { try { return localStorage.getItem(SUREKLI_ANAHTAR) !== "0" } catch { return true } })
  const calanRef = useRef(null); calanRef.current = calan
  const surekliRef = useRef(surekli); surekliRef.current = surekli
  const jetonRef = useRef(0)
  const sonYazRef = useRef(0)
  const arayuzRef = useRef(null)                       // disSes kaydı (kilit ekranı düğmeleri)

  // Devam edilen konuma ses henüz varmadıysa (yükleniyor, eski kaynağın pause'u) kayıt o konumda
  // kalır; aksi hâlde kaldığı yer 0'a düşüyordu. Bir kez varınca normal kayda dönülür.
  const beklenenRef = useRef(0)
  const konumSakla = useCallback(() => {
    const c = calanRef.current, a = sesRef.current
    if (!c) return
    let z = c.tur === "ayet" || !a ? 0 : Math.floor(a.currentTime || 0)
    if (beklenenRef.current > 0 && c.tur !== "ayet") {
      if (z >= beklenenRef.current - 3) beklenenRef.current = 0
      else z = beklenenRef.current
    }
    sonKonumYaz({ ...c, zaman: z })
  }, [])

  const ses = useCallback(() => {
    if (!sesRef.current && typeof Audio !== "undefined") {
      const a = new Audio()
      a.preload = "auto"
      a.addEventListener("playing", () => setDurum("caliyor"))
      a.addEventListener("waiting", () => setDurum(d => (d === "caliyor" ? "yukleniyor" : d)))
      a.addEventListener("pause", () => { setDurum(d => (d === "caliyor" || d === "yukleniyor" ? "duraklatildi" : d)); konumSakla() })
      a.addEventListener("error", () => { if (a.getAttribute("src")) setDurum(d => (d === "kapali" ? d : "hata")) })
      a.addEventListener("timeupdate", () => {
        zamanYay({ su: a.currentTime || 0, toplam: isFinite(a.duration) ? a.duration : 0 })
        if (Date.now() - sonYazRef.current > 5000) { sonYazRef.current = Date.now(); konumSakla() }
      })
      a.addEventListener("loadedmetadata", () => zamanYay({ su: a.currentTime || 0, toplam: isFinite(a.duration) ? a.duration : 0 }))
      a.addEventListener("ended", () => bittiRef.current())
      ekstraSesBagla(a)          // Ekstralar ses düzeyi (13 Kasım 2026)
      sesRef.current = a
    }
    return sesRef.current
  }, [konumSakla])

  const digerleriSustur = useCallback(() => {
    try { if (player && player.durum === "caliyor") player.duraklat() } catch { /* yoksay */ }
    try { if (radyo && radyo.istasyon) radyo.kapat() } catch { /* yoksay */ }
  }, [player, radyo])

  const medya = useCallback((c) => {
    try {
      if (!("mediaSession" in navigator) || !window.MediaMetadata) return
      const k = kariBul(c.kariId)
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: parcaAdi(c.tur, c.parca, c.ayet), artist: k ? k.ad : "Kur'ân-ı Kerîm", album: "Vukuf · Kur'an Dinle",
      })
    } catch { /* yoksay */ }
  }, [])

  // Kilit ekranı düğmeleri: Kur'an Dinle etkinken onu yönetsin
  const kaydol = useCallback(() => {
    const a = arayuzRef.current
    if (!a) return
    disSesKaydet(a)
    try {
      const ms = navigator.mediaSession
      ms.setActionHandler("seekto", (e) => { const s = sesRef.current; if (s && e && isFinite(e.seekTime)) s.currentTime = e.seekTime })
      ms.setActionHandler("seekbackward", (e) => { const s = sesRef.current; if (s) s.currentTime = Math.max(0, s.currentTime - ((e && e.seekOffset) || 15)) })
      ms.setActionHandler("seekforward", (e) => { const s = sesRef.current; if (s) s.currentTime = s.currentTime + ((e && e.seekOffset) || 15) })
    } catch { /* yoksay */ }
  }, [])
  const birak = useCallback(() => {
    disSesBirak(arayuzRef.current)
    try {
      const ms = navigator.mediaSession
      ms.setActionHandler("seekto", null); ms.setActionHandler("seekbackward", null); ms.setActionHandler("seekforward", null)
    } catch { /* yoksay */ }
  }, [])

  const yukleVeCal = useCallback((c, url, zamanSn) => {
    const a = ses()
    const jeton = jetonRef.current
    if (!a) return
    if (!url) { setDurum("hata"); return }
    sesKaynagiAta(a, url)
    zamanYay({ su: zamanSn || 0, toplam: 0 })
    if (zamanSn > 0) {
      const git = () => { try { a.currentTime = zamanSn } catch { /* yoksay */ } a.removeEventListener("loadedmetadata", git) }
      a.addEventListener("loadedmetadata", git)
    }
    a.play().catch((e) => {
      if (jeton !== jetonRef.current || (e && e.name === "AbortError")) return   // yerine yenisi geldi
      setDurum(e && e.name === "NotAllowedError" ? "duraklatildi" : "hata")
    })
    medya(c)
    kaydol()
    // Âyet kipinde sıradaki âyeti önden ısıt (masaüstü tarayıcılar önbelleğe alır)
    if (c.tur === "ayet") {
      const s = sonrakiAyet(c.parca, c.ayet, surekliRef.current)
      if (s) {
        try {
          if (!onRef.current) { onRef.current = new Audio(); onRef.current.preload = "auto"; onRef.current.muted = true }
          sesKaynagiAta(onRef.current, urlHemen(kariBul(c.kariId), "ayet", s.parca, s.ayet).url)
          onRef.current.load()
        } catch { /* yoksay */ }
      }
    }
  }, [ses, medya, kaydol])

  // Bir parçayı başlat: { kariId, tur, parca, ayet?, zaman? }
  const baslat = useCallback((istek) => {
    const kari = kariBul(istek.kariId)
    if (!kari || !kari.kaynaklar[istek.tur]) return
    const c = { kariId: kari.id, tur: istek.tur, parca: istek.parca, ayet: istek.tur === "ayet" ? (istek.ayet ?? 1) : null, oturum: istek.oturum || yeniOturum() }
    const jeton = ++jetonRef.current
    beklenenRef.current = istek.zaman > 0 ? Math.floor(istek.zaman) : 0
    digerleriSustur()
    setCalan(c); calanRef.current = c
    setDurum("yukleniyor")
    const h = urlHemen(kari, c.tur, c.parca, c.ayet)
    if (!h.bekle) { yukleVeCal(c, h.url, istek.zaman || 0); return }
    // Arşiv listesi henüz gelmedi (kart onu kâri seçilince önden ister; buraya nadiren düşülür).
    // iPhone dokunuştan sonra gecikmeli play()'i reddederse durum "duraklatıldı" olur, ▶ ile sürer.
    urlBekle(kari, c.tur, c.parca, c.ayet).then(url => {
      if (jeton !== jetonRef.current) return
      yukleVeCal(c, url, istek.zaman || 0)
    })
  }, [digerleriSustur, yukleVeCal])

  const duraklat = useCallback(() => { try { sesRef.current?.pause() } catch { /* yoksay */ } }, [])
  const devam = useCallback(() => {
    const a = sesRef.current, c = calanRef.current
    if (!a || !c) return
    if (!a.getAttribute("src") || durum === "hata" || durum === "bitti") { baslat({ ...c, zaman: durum === "bitti" ? 0 : Math.floor(a.currentTime || 0) }); return }
    digerleriSustur()
    kaydol()
    setDurum("yukleniyor")
    a.play().catch((e) => setDurum(e && e.name === "NotAllowedError" ? "duraklatildi" : "hata"))
  }, [baslat, digerleriSustur, kaydol, durum])

  const atla = useCallback((yon) => {
    const c = calanRef.current
    if (!c) return
    const kari = kariBul(c.kariId)
    if (c.tur === "ayet") {
      const y = yon > 0 ? sonrakiAyet(c.parca, c.ayet, true) : oncekiAyet(c.parca, c.ayet)
      if (y) baslat({ kariId: c.kariId, tur: "ayet", ...y, oturum: c.oturum })
      return
    }
    // Geri: parçanın başından 5 sn'den fazla geçildiyse önce başa sar
    const a = sesRef.current
    if (yon < 0 && a && a.currentTime > 5) { a.currentTime = 0; return }
    const l = listeKomsusu(kari, c.tur, c.parca, yon)
    const n = l !== undefined ? l : komsuParca(kari, c.tur, c.parca, yon)
    if (n != null) baslat({ kariId: c.kariId, tur: c.tur, parca: n, oturum: c.oturum })
  }, [baslat])

  const kapat = useCallback(() => {
    const a = sesRef.current
    konumSakla()
    jetonRef.current++
    kuranDinleZamanlayici.iptal()
    birak()
    setDurum("kapali")
    setCalan(null); calanRef.current = null
    zamanYay({ su: 0, toplam: 0 })
    simdiCalanBirak(a, onRef.current)   // kilit ekranındaki Şimdi Çalan kartı kalmasın
  }, [konumSakla, birak])
  dinleKapat = kapat

  const sar = useCallback((sn) => { const a = sesRef.current; if (a && isFinite(sn)) { try { a.currentTime = Math.max(0, sn) } catch { /* yoksay */ } } }, [])

  // Parça bitince: sürekli çalma açıksa sıradaki, değilse dur
  const bittiRef = useRef(() => {})
  bittiRef.current = () => {
    const c = calanRef.current
    if (!c) return
    if (kuranDinleZamanlayici.denetle()) return
    if (c.tur === "ayet") {
      // Âyet kipinde sûre içinde her zaman devam; sûre bitince sürekli çalma karar verir
      const y = sonrakiAyet(c.parca, c.ayet, surekliRef.current)
      if (y) { baslat({ kariId: c.kariId, tur: "ayet", ...y, oturum: c.oturum }); return }
    } else {
      const kari = kariBul(c.kariId)
      const l = listeKomsusu(kari, c.tur, c.parca, 1)
      if (l !== undefined) {
        // Çalma listesi: listedeki sıradaki parça; liste bitince durur
        if (l != null) { baslat({ kariId: c.kariId, tur: c.tur, parca: l, oturum: c.oturum }); return }
      } else if (surekliRef.current) {
        const n = komsuParca(kari, c.tur, c.parca, 1)
        if (n != null) { baslat({ kariId: c.kariId, tur: c.tur, parca: n, oturum: c.oturum }); return }
      }
    }
    setDurum("bitti")
    sonKonumYaz({ ...c, zaman: 0, bitti: true })
  }

  const setSurekli = useCallback((v) => {
    setSurekliD(v)
    try { localStorage.setItem(SUREKLI_ANAHTAR, v ? "1" : "0") } catch { /* yoksay */ }
  }, [])

  // Kilit ekranı işleyicileri (oynatıcının işleyicileri bunlara devreder)
  arayuzRef.current = arayuzRef.current || {}
  Object.assign(arayuzRef.current, {
    play: () => devam(), pause: () => duraklat(),
    nexttrack: () => atla(1), previoustrack: () => atla(-1),
  })

  // Kur'ân oynatıcısı ya da radyo başlarsa Kur'an Dinle duraklar ve düğmeleri bırakır
  useEffect(() => {
    if (player && player.durum === "caliyor") {
      if (durum === "caliyor" || durum === "yukleniyor") duraklat()
      birak()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player?.durum])
  useEffect(() => {
    if (radyo && (radyo.durum === "caliyor" || radyo.durum === "yukleniyor")) {
      if (durum === "caliyor" || durum === "yukleniyor") duraklat()
      birak()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [radyo?.durum])

  useEffect(() => {
    try { if ("mediaSession" in navigator && calan) navigator.mediaSession.playbackState = durum === "caliyor" ? "playing" : "paused" } catch { /* yoksay */ }
  }, [durum, calan])

  const uyku = useZamanlayici(kuranDinleZamanlayici)

  const deger = useMemo(() => ({
    calan, durum, surekli, setSurekli, baslat, duraklat, devam, atla, kapat, sar, uyku,
  }), [calan, durum, surekli, setSurekli, baslat, duraklat, devam, atla, kapat, sar, uyku.dk, uyku.bitis])   // eslint-disable-line react-hooks/exhaustive-deps

  return <Baglam.Provider value={deger}>{children}</Baglam.Provider>
}
