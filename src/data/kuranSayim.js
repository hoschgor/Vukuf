/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* KUR'ÂN SAYIMI (19 Aralık 2026) — İnceleme paneli için kelime ve harf sayımı.
   Kaynak kuran-mushaf.json (77.570 kelime, mushaf sırası). Dizin panel ilk açıldığında BİR KEZ
   kurulur (~100 ms), sonra bellekte kalır; her sorgu tek geçişlik bir döngü (birkaç ms).
   Sayfa ve cüz âyet düzeyinde (veride kelime başına sayfa yok): sayfa geçişindeki âyet
   başladığı sayfaya sayılır. Mushaf sırasında sûre, sayfa ve cüz bitişik olduğundan her
   kapsam [baş, son) aralığıyla tutulur.

   BİÇİMLER
   • harekeli  : yazıldığı gibi (yalnız tatvil ve görünmez işaretler çıkar)
   • harekesiz : hareke, şedde, sükûn, med, küçük elif ve vakıf işaretleri çıkar
   • genis     : harekesiz + elif biçimleri (أ إ آ ٱ) → ا, ى → ي, ؤ → و, ئ → ي, ة → ه
   • icinde    : harekesiz biçim başka kelimelerin İÇİNDE de aranır
   Harf sayımında yalnız yazılı harfler sayılır (küçük elif ٰ ve işaretler sayılmaz). */
import { mushafYukle } from "./mushafVerisi"

const ISARET = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D0-\u08FF\u0640\u200C\u200D]/g
const harekesizYap = (t) => t.replace(ISARET, "")
const GENIS = { "أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ى": "ي", "ؤ": "و", "ئ": "ي", "ة": "ه" }
const genisYap = (t) => harekesizYap(t).replace(/[أإآٱىؤئة]/g, (h) => GENIS[h])
export const ARAP_HARF = /[\u0621-\u063A\u0641-\u064A\u0671]/

// Harf seçicide gösterilen harfler (elifbâ sırası; hemzeli biçimler sonda). Mushaf verisinde
// elifin hemzesi/meddesi ayrı işaret olarak yazıldığı için أ إ آ ٱ biçimleri hiç geçmiyor.
export const HARFLER = ["ا", "ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ", "ف", "ق", "ك", "ل", "م", "ن", "و", "ه", "ي", "ء", "ؤ", "ئ", "ى", "ة"]
const HARF_ANA = { "أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ؤ": "و", "ئ": "ي", "ى": "ي" }
export const harfAnasi = (h) => HARF_ANA[h] || h

let dizin = null
let soz = null

/** Dizini kurar (bir kez). { sureler, n, sure[], ayet[], sayfa[], cuz[], metin[], kimlik: Map } */
export function dizinYukle() {
  if (dizin) return Promise.resolve(dizin)
  if (!soz) {
    soz = mushafYukle().then((veri) => {
      const metin = [], sure = [], ayet = [], sayfa = [], cuz = [], kimlik = new Map()
      const sureAd = {}
      for (const s of veri) {
        sureAd[s.id] = s.isim
        for (const a of s.ayetler) {
          for (const k of a.kelimeler) {
            kimlik.set(k.id, metin.length)
            metin.push(k.arabic || ""); sure.push(s.id); ayet.push(a.no); sayfa.push(a.sayfa); cuz.push(a.cuz)
          }
        }
      }
      const n = metin.length
      // Kapsam aralıkları: her kelimenin kapsamının [baş, son)'u — bitişik bloklar
      const aralik = (dizi, anahtar = (i) => dizi[i]) => {
        const bas = new Int32Array(n), son = new Int32Array(n)
        let b = 0
        for (let i = 1; i <= n; i++) {
          if (i === n || anahtar(i) !== anahtar(i - 1)) { for (let j = b; j < i; j++) { bas[j] = b; son[j] = i }; b = i }
        }
        return { bas, son }
      }
      dizin = {
        n, metin, sure, ayet, sayfa, cuz, kimlik, sureAd,
        kapsam: {
          ayet: aralik(null, (i) => sure[i] * 1000 + ayet[i]),
          sayfa: aralik(sayfa), sure: aralik(sure), cuz: aralik(cuz),
        },
        bicim: {},
        harfler: null,
      }
      return dizin
    }).catch((e) => { soz = null; throw e })
  }
  return soz
}

const bicimDizisi = (d, mod) => {
  const anahtar = mod === "icinde" ? "harekesiz" : mod
  if (!d.bicim[anahtar]) {
    const f = anahtar === "harekeli" ? (t) => t.replace(/[\u0640\u200C\u200D]/g, "") : anahtar === "genis" ? genisYap : harekesizYap
    d.bicim[anahtar] = d.metin.map(f)
  }
  return d.bicim[anahtar]
}
export const bicimle = (metin, mod) =>
  mod === "harekeli" ? metin.replace(/[\u0640\u200C\u200D]/g, "") : mod === "genis" ? genisYap(metin) : harekesizYap(metin)

export const KAPSAMLAR = [
  { id: "ayet", ad: "Âyet" }, { id: "sayfa", ad: "Sayfa" }, { id: "sure", ad: "Sûre" },
  { id: "cuz", ad: "Cüz" }, { id: "kuran", ad: "Kur'ân" },
]
const kapsamAraligi = (d, k, i) => (k === "kuran" ? [0, d.n] : [d.kapsam[k].bas[i], d.kapsam[k].son[i]])

/** i. kelimenin biçimi (mod) kaç kez geçiyor — her kapsamda önce / sonra / toplam.
    "Önce" ve "sonra" tıklanan kelimenin kendisini saymaz. sureler: en çok geçtiği sûreler. */
export function kelimeSay(d, i, mod) {
  const dizi = bicimDizisi(d, mod)
  const hedef = mod === "icinde" ? harekesizYap(d.metin[i]) : dizi[i]
  if (!hedef) return null
  const eslesir = mod === "icinde" ? (t) => t.includes(hedef) : (t) => t === hedef
  const bulunan = []
  for (let j = 0; j < d.n; j++) if (eslesir(dizi[j])) bulunan.push(j)
  return sonucKur(d, i, hedef, bulunan, i)
}

/* Eşleşen kelime dizinlerinden (artan sırada) sonuç: kapsamlarda önce / sonra / toplam, sıra,
   sûre dağılımı, yerler. kendiJ: incelenen geçişin dizini (yoksa null). */
function sonucKur(d, i, hedef, bulunan, kendiJ) {
  const kap = KAPSAMLAR.map((k) => ({ ...k, ar: kapsamAraligi(d, k.id, i), once: 0, sonra: 0 }))
  const sureSay = new Map()
  let toplam = 0, sira = 0, sureSira = 0, kendi = false
  const yerler = []                                   // eşleşen kelimelerin dizinleri (aralık hesabı için)
  for (const j of bulunan) {
    toplam++
    yerler.push(j)
    sureSay.set(d.sure[j], (sureSay.get(d.sure[j]) || 0) + 1)
    if (j === kendiJ && !kendi) { kendi = true; sira = toplam; sureSira = sureSay.get(d.sure[j]); continue }
    for (const k of kap) {
      if (j < k.ar[0] || j >= k.ar[1]) continue
      if (j < i) k.once++; else k.sonra++
    }
  }
  const sureler = [...sureSay.entries()].sort((a, b) => b[1] - a[1]).map(([s, adet]) => ({ s, ad: d.sureAd[s], adet }))
  return {
    hedef, toplam, sira: kendi ? sira : null, sureSira: kendi ? sureSira : null,
    kapsamlar: kap.map((k) => ({ id: k.id, ad: k.ad, once: k.once, sonra: k.sonra, toplam: k.once + k.sonra + (kendi ? 1 : 0) })),
    sureler, sureSayisi: sureSay.size, yerler, kendiJ: kendi ? kendiJ : null,
  }
}

/* ÖZEL BİÇİM (20 Aralık 2026) — kelimeden harf çıkarılarak ya da yandaki kelimelerden harf
   eklenerek kurulan biçim aranır (ör. بالشمس → شمس): mushaftaki kelime bölünüşü aranan
   biçimle aynı olmayabiliyor. Harekesiz harfler karşılaştırılır.
   kip: "tam" (kelimenin kendisi) · "icinde" (kelimenin içinde) · "akis" (kelime sınırına
   bakılmadan, art arda gelen harflerde — iki kelimeye yayılan biçim de bulunur).
   genis: ى/ي, ة/ه, ؤ/و, ئ/ي aynı sayılır. Eşleşme, başladığı kelimeye yazılır; incelenen
   geçiş, incelenen kelimeye değen eşleşmedir. */
export const ozelHarfler = (t, genis) => {
  const h = [...harekesizYap(t)].filter((x) => ARAP_HARF.test(x)).join("")
  return genis ? h.replace(/[أإآٱىؤئة]/g, (x) => GENIS[x]) : h
}
const akisKur = (d, genis) => {
  const anahtar = genis ? "akisGenis" : "akis"
  if (!d[anahtar]) {
    const hd = harfDizisi(d)
    const kel = genis ? hd.map((t) => t.replace(/[أإآٱىؤئة]/g, (x) => GENIS[x])) : hd
    const bas = new Int32Array(d.n + 1)
    for (let j = 0; j < d.n; j++) bas[j + 1] = bas[j] + kel[j].length
    d[anahtar] = { kel, metin: kel.join(""), bas }
  }
  return d[anahtar]
}
/* YAZILIŞ SINIFI (20 Aralık 2026) — aranan harfler (F) bulunduğu kelimede başına ve sonuna
   gelenlere göre sınıflanır; Arapça bilmeyen biri de neyin sayıldığını anlayabilsin ve
   "farklı" olanlar kendiliğinden ayıklanabilsin diye. Kurala dayalı bir tahmindir:
   • yalin   : kelimenin kendisi (sonunda yalnız tenvin elifi ا olabilir)
   • onekli  : başında و ف ب ل ك س ve/veya ال (لل dahil)
   • zamir   : sonunda iyelik zamiri (ه ها هم كم ك ي نا …)
   • ikil    : sonunda ين ان ات ون (ikil ya da çoğul eki)
   • birlesik: إذ ile birleşmiş (ör. يومئذ "o gün")
   • farkli  : başında ya da sonunda başka harfler — büyük olasılıkla başka bir kelime (ör. القيوم) */
const ONEK = /^(و|ف)?(ب|ل|ك|س)?(ال)?$/
const ONEK_LL = /^(و|ف)?لل$/
const ZAMIR = /^(ه|ها|هم|هما|هن|كم|كما|كن|ك|ي|نا|ني)$/
export const SINIFLAR = [
  { id: "yalin", ad: "Yalın", aciklama: "Kelimenin kendisi" },
  { id: "onekli", ad: "Ön ekli", aciklama: "Başında ve, ile, için, el- (belirlilik) gibi ekler" },
  { id: "zamir", ad: "Zamirli", aciklama: "Sonunda iyelik eki: -ı, -leri, -niz gibi" },
  { id: "ikil", ad: "İkil / çoğul eki", aciklama: "Sonunda ين, ان, ات, ون: iki ya da çok anlamı" },
  { id: "birlesik", ad: "Birleşik", aciklama: "إذ ile birleşmiş; ör. يومئذ \"o gün\"" },
  { id: "arasi", ad: "Kelimeler arası", aciklama: "Biçim iki kelimeye yayılıyor (kelime sınırı gözetmeden aramada)" },
  { id: "farkli", ad: "Farklı kelime", aciklama: "Başında ya da sonunda kelimeye ait başka harfler var; büyük olasılıkla başka bir kelime" },
]
export function bicimSinifi(w, F) {
  const i = w.indexOf(F)
  if (i < 0) return "arasi"                       // kelime sınırı gözetmeden: biçim iki kelimeye yayılıyor
  const P = w.slice(0, i), S = w.slice(i + F.length)
  if (!(ONEK.test(P) || ONEK_LL.test(P))) return "farkli"
  if (S === "" || S === "ا") return P ? "onekli" : "yalin"
  if (/^ئذ/.test(S)) return "birlesik"
  if (S === "ين" || S === "ان" || S === "ات" || S === "ون") return "ikil"
  if (ZAMIR.test(S)) return "zamir"
  return "farkli"
}

// haric: sayılmayacak yazılışlar — Set ya da (bicim, sinif) => true işlevi. Sonuçta bütün
// yazılışlar sayıları ve sınıflarıyla döner (bicimler); hariç tutulanlar da işaretli.
export function ozelSay(d, i, form, kip = "icinde", genis = false, haric = null) {
  const hedef = ozelHarfler(form || "", genis)
  if (!hedef) return null
  const a = akisKur(d, genis)
  const bulunan = []
  let kendiJ = null
  if (kip === "akis") {
    // Akıştaki her eşleşmenin başladığı kelime (ikili arama); aynı kelimede başlayanlar bir kez
    const kb = a.bas[i], ks = a.bas[i + 1]
    let p = a.metin.indexOf(hedef), son = -1
    while (p !== -1) {
      let lo = 0, hi = d.n - 1
      while (lo < hi) { const m = (lo + hi + 1) >> 1; if (a.bas[m] <= p) lo = m; else hi = m - 1 }
      if (lo !== son) { bulunan.push(lo); son = lo }
      if (kendiJ == null && p < ks && p + hedef.length > kb) kendiJ = lo
      p = a.metin.indexOf(hedef, p + 1)
    }
  } else {
    const eslesir = kip === "tam" ? (t) => t === hedef : (t) => t.includes(hedef)
    for (let j = 0; j < d.n; j++) if (eslesir(a.kel[j])) bulunan.push(j)
    if (eslesir(a.kel[i])) kendiJ = i
  }
  // Yazılışlar (eşleşmenin başladığı kelimenin harfleri) ve hariç tutulanların ayıklanması
  const adet = new Map()
  for (const j of bulunan) adet.set(a.kel[j], (adet.get(a.kel[j]) || 0) + 1)
  const sinifi = new Map([...adet.keys()].map(b => [b, bicimSinifi(b, hedef)]))
  const disi = typeof haric === "function" ? (b) => haric(b, sinifi.get(b)) : (b) => !!haric?.has(b)
  const bicimler = [...adet.entries()].sort((x, y) => y[1] - x[1]).map(([bicim, n]) => ({ bicim, adet: n, sinif: sinifi.get(bicim), haric: disi(bicim) }))
  const kalan = bicimler.some(b => b.haric) ? bulunan.filter(j => !disi(a.kel[j])) : bulunan
  if (kendiJ != null && disi(a.kel[kendiJ])) kendiJ = null
  return { ...sonucKur(d, i, hedef, kalan, kendiJ), bicimler, hamToplam: bulunan.length }
}

/* ARALIK (20 Aralık 2026) — a. ve b. kelime arasında (ikisi de dahil) kaç âyet, kelime ve harf
   var. Önek dizileri ilk kullanımda bir kez kurulur; sonra her aralık sabit sürede. */
const onekler = (d) => {
  if (!d.onek) {
    const hd = harfDizisi(d)
    const harf = new Int32Array(d.n + 1), ayet = new Int32Array(d.n)
    let a = 0
    for (let j = 0; j < d.n; j++) {
      harf[j + 1] = harf[j] + hd[j].length
      if (j && (d.ayet[j] !== d.ayet[j - 1] || d.sure[j] !== d.sure[j - 1])) a++
      ayet[j] = a
    }
    d.onek = { harf, ayet }
  }
  return d.onek
}
export function aralikSay(d, a, b) {
  if (a > b) [a, b] = [b, a]
  const o = onekler(d)
  return {
    kelime: b - a + 1,
    harf: o.harf[b + 1] - o.harf[a],
    ayet: o.ayet[b] - o.ayet[a] + 1,
    sure: d.sure[b] - d.sure[a] + 1,
  }
}
/** Kelimenin yeri: { sureAd, sure, ayet, kelime (âyetteki sırası) } */
export function kelimeYeri(d, i) {
  return { sureAd: d.sureAd[d.sure[i]], sure: d.sure[i], ayet: d.ayet[i], kelime: i - d.kapsam.ayet.bas[i] + 1 }
}

// Her kelimenin yalnız harfleri (harf sayımı için; bir kez)
const harfDizisi = (d) => {
  if (!d.harfler) d.harfler = d.metin.map((t) => [...harekesizYap(t)].filter((h) => ARAP_HARF.test(h)).join(""))
  return d.harfler
}
export const kelimeHarfleri = (metin) => [...harekesizYap(metin)].filter((h) => ARAP_HARF.test(h))

/** Harf kaç kez geçiyor — her kapsamda bu kelimeden önce / bu kelimede / sonra / toplam.
    birlestir: hemzeli ve elif biçimleri ana harfe katılır (أ → ا, ؤ → و, ئ → ي, ى → ي). */
export function harfSay(d, i, harf, birlestir) {
  const hd = harfDizisi(d)
  const ana = harfAnasi(harf)
  const hedefler = birlestir ? [ana, ...Object.keys(HARF_ANA).filter((h) => HARF_ANA[h] === ana)] : [harf]
  // split yerel ve hızlı: 77 bin kelimede birkaç ms
  const say = (t) => { let c = 0; for (const h of hedefler) c += t.split(h).length - 1; return c }
  const kap = KAPSAMLAR.map((k) => ({ ...k, ar: kapsamAraligi(d, k.id, i), once: 0, sonra: 0 }))
  const kelimede = say(hd[i])
  for (let j = 0; j < d.n; j++) {
    if (j === i) continue
    const c = say(hd[j])
    if (!c) continue
    for (const k of kap) {
      if (j < k.ar[0] || j >= k.ar[1]) continue
      if (j < i) k.once += c; else k.sonra += c
    }
  }
  return {
    kelimede,
    kapsamlar: kap.map((k) => ({ id: k.id, ad: k.ad, once: k.once, kelimede, sonra: k.sonra, toplam: k.once + kelimede + k.sonra })),
  }
}

/** Kapsamların kelime ve harf sayıları (i. kelimenin âyeti, sayfası, sûresi, cüzü) */
export function kapsamOzeti(d, i) {
  const hd = harfDizisi(d)
  return KAPSAMLAR.filter((k) => k.id !== "kuran").map((k) => {
    const [b, s] = kapsamAraligi(d, k.id, i)
    let harf = 0
    for (let j = b; j < s; j++) harf += hd[j].length
    return { id: k.id, ad: k.ad, kelime: s - b, harf }
  })
}

/** Âyetin kelimeleri: [{ i, metin }] */
export function ayetKelimeleri(d, i) {
  const [b, s] = kapsamAraligi(d, "ayet", i)
  const l = []
  for (let j = b; j < s; j++) l.push({ i: j, metin: d.metin[j] })
  return l
}

/* ── KONUM VE ÖLÇÜ (20 Aralık 2026) ──────────────────────────────────────────
   Bir kelimenin Kur'ân'ın başından (ve sûresinin başından) kaçıncı âyet, kelime ve harf
   olduğu; iki uç arasında fark, arada kalan ve uçlar dahil sayılar. Uç bir kelime ya da
   bütün bir âyet olabilir: { bas, son } kelime dizinleri. */
/** i. kelimenin konumu. harf: kelimenin ilk harfinin sırası (harfSon: son harfinin) */
export function konum(d, i) {
  const o = onekler(d), sb = d.kapsam.sure.bas[i]
  return {
    ayet: o.ayet[i] + 1, kelime: i + 1, harf: o.harf[i] + 1, harfSon: o.harf[i + 1],
    sureAyet: d.ayet[i], sureKelime: i - sb + 1, sureHarf: o.harf[i] - o.harf[sb] + 1,
    ayetKelime: i - d.kapsam.ayet.bas[i] + 1,
  }
}
/** Sûre listesi: [{ no, ad, ayetSayisi }] */
export function sureListesi(d) {
  if (!d.sureler) {
    const l = []
    for (let j = 0; j < d.n; j++) {
      const s = d.sure[j]
      if (!l[s - 1]) l[s - 1] = { no: s, ad: d.sureAd[s], ayetSayisi: 0 }
      if (d.ayet[j] > l[s - 1].ayetSayisi) l[s - 1].ayetSayisi = d.ayet[j]
    }
    d.sureler = l.filter(Boolean)
  }
  return d.sureler
}
/** sûre:âyet → { bas, son } (âyetin ilk ve son kelimesi) ya da null */
export function ayetAraligi(d, sure, ayet) {
  if (!d.ayetHarita) {
    const m = new Map()
    for (let j = 0; j < d.n; j++) { const k = d.sure[j] * 1000 + d.ayet[j]; if (!m.has(k)) m.set(k, j) }
    d.ayetHarita = m
  }
  const b = d.ayetHarita.get(sure * 1000 + ayet)
  return b == null ? null : { bas: b, son: d.kapsam.ayet.son[b] - 1 }
}
/** İki uç arasında ölçü. A ve B { bas, son }; B önce geliyorsa yer değiştirilir (cevrildi). */
export function olc(d, A, B) {
  let cevrildi = false
  if (B.bas < A.bas) { [A, B] = [B, A]; cevrildi = true }
  const o = onekler(d)
  const ka = konum(d, A.bas), kb = konum(d, B.bas)
  const icBas = A.son + 1, icSon = B.bas - 1           // arada kalan kelimeler
  const arada = icSon >= icBas
    ? { ayet: Math.max(0, o.ayet[B.bas] - o.ayet[A.son] - 1), kelime: icSon - icBas + 1, harf: o.harf[B.bas] - o.harf[icBas] }
    : { ayet: 0, kelime: 0, harf: 0 }
  const son = Math.max(A.son, B.son)
  return {
    cevrildi, A, B,
    fark: { ayet: kb.ayet - ka.ayet, kelime: kb.kelime - ka.kelime, harf: kb.harf - ka.harf },
    arada,
    dahil: aralikSay(d, A.bas, son),
  }
}

/** i. kelimenin sûresinin Kur'ân içindeki yeri: ilk ve son âyet / kelime / harf sırası ve
    sûrenin kendi âyet, kelime, harf sayıları (20 Aralık 2026) */
export function sureKonumu(d, i) {
  const b = d.kapsam.sure.bas[i], s = d.kapsam.sure.son[i] - 1
  const kb = konum(d, b), ks = konum(d, s)
  return {
    no: d.sure[i], ad: d.sureAd[d.sure[i]],
    ilk: { ayet: kb.ayet, kelime: kb.kelime, harf: kb.harf },
    son: { ayet: ks.ayet, kelime: ks.kelime, harf: ks.harfSon },
    sayi: { ayet: ks.ayet - kb.ayet + 1, kelime: s - b + 1, harf: ks.harfSon - kb.harf + 1 },
  }
}
