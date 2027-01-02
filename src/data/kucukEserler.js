/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — KÜÇÜK ESERLER
   src/data/kucukEserler.js

   Küçük eserler külliyattan alınan bölümlerdir; metinleri ayrıca saklanmaz. Burada yalnız
   hangi eserin hangi sayfalarından oluştukları yazılıdır, okuma ekranı metni oradan kurar.
   Böylece büyük eserdeki bir düzeltme küçük eserde de görünür, uygulamanın boyutu artmaz.

   parcalar: [eser, ilk sayfa, son sayfa, son sayfada kaçıncı satıra kadar (yoksa sayfanın tamamı),
             fihristteki adı (yoksa külliyattaki başlığı)]
   İçindekileri henüz doğrulanmamış derleme eserler (Gençlik Rehberi, Hizmet Rehberi…) listede yoktur.
   ═══════════════════════════════════════════════════════════════════════════ */

const e = (id, baslik, aciklama, ...parcalar) => ({
  id: `ke-${id}`, baslik, yazar: "Bediüzzaman Said Nursî", aciklama, parcalar,
  gorsel: `/kitap-kapak/kucuk/${id}.webp`,
})
const ILK = "ilk-donem-eserleri"

export const KUCUK_ESERLER = [
  e("ayetul-kubra", "Âyetü'l-Kübrâ", "Yedinci Şuâ.", ["sualar", 118, 219]),
  e("divan-i-harb-i-orfi", "Divan-ı Harb-i Örfî", "İki Mekteb-i Musibetin Şehadetnamesi.", [ILK, 360, 413]),
  e("elhuccetuz-zehra", "Elhüccetü'z-Zehra", "On Beşinci Şuâ.", ["sualar", 712, 803]),
  e("ene-ve-zerre", "Ene ve Zerre", "Otuzuncu Söz.", ["sozler", 699, 732]),
  e("hasir-risalesi", "Haşir Risalesi", "Onuncu Söz ve zeylleri.", ["sozler", 57, 151]),
  e("hastalar-risalesi", "Hastalar Risalesi", "Yirmi Beşinci Lem'a ve zeyli olan Çocuk Taziyenâmesi.", ["lemalar", 305, 328], ["mektubat", 91, 95]),
  e("hutbe-i-samiye", "Hutbe-i Şâmiye", "Hutbe-i Şâmiye ve zeylleri.", [ILK, 506, 595]),
  e("ihlas-risaleleri", "İhlas Risaleleri", "Yirminci ve Yirmi Birinci Lem'alar.", ["lemalar", 227, 254]),
  e("ikinci-sua", "İkinci Şuâ", "Tevhidin meyveleri, muktazileri ve hüccetleri.", ["sualar", 2, 47]),
  e("konferans", "Konferans", "Ankara Üniversitesinde okunan konferans.", ["sozler", 986, 1016]),
  e("meyve-risalesi", "Meyve Risalesi", "On Birinci Şuâ.", ["sualar", 237, 339]),
  e("mirac-ve-sakk-i-kamer", "Mi'rac ve Şakk-ı Kamer", "Otuz Birinci Söz ve Şakk-ı Kamer zeyli.", ["sozler", 733, 778]),
  e("mucizat-i-ahmediye", "Mu'cizât-ı Ahmediye", "On Dokuzuncu Mektup ve zeylleri.", ["mektubat", 106, 293]),
  e("mucizat-i-kuraniye", "Mu'cizât-ı Kur'âniye", "Yirmi Beşinci Söz ve zeylleri.", ["sozler", 463, 597]),
  e("munacat", "Münâcât", "Üçüncü Şuâ.", ["sualar", 48, 72]),
  e("munazarat", "Münâzarat", "Aşâirin suallerine verilen cevaplar.", [ILK, 414, 505]),
  e("nurun-ilk-kapisi", "Nur'un İlk Kapısı", "On dört ders ve ekleri.", [ILK, 2, 149]),
  e("on-ucuncu-sua", "On Üçüncü Şuâ", "Denizli hapsinde yazılan mektuplar.", ["sualar", 369, 427]),
  e("otuz-uc-pencere", "Otuz Üç Pencere", "Otuz Üçüncü Söz.", ["sozler", 865, 915]),
  e("otuzuncu-lema", "Otuzuncu Lem'a", "İsm-i Âzama dair altı nükte.", ["lemalar", 530, 613]),
  e("ramazan-iktisad-sukur", "Ramazan, İktisad, Şükür", "Ramazan, İktisad ve Şükür Risaleleri.", ["mektubat", 543, 552, null, "Ramazan Risalesi"], ["lemalar", 214, 226, null, "İktisad Risalesi"], ["mektubat", 483, 487, null, "Şükür Risalesi"]),
  e("sunuhat-tuluat-isarat", "Sünuhat, Tuluât, İşârât", "İlk dönem eserlerinden üç risale.", [ILK, 278, 329], [ILK, 330, 346], [ILK, 264, 276]),
  e("sunnet-i-seniyye", "Sünnet-i Seniyye", "On Birinci Lem'a.", ["lemalar", 76, 94]),
  e("tabiat", "Tabiat Risalesi", "Yirmi Üçüncü Lem'a.", ["lemalar", 266, 291]),
  e("uhuvvet", "Uhuvvet Risalesi", "Yirmi İkinci Mektup.", ["mektubat", 350, 369]),
  e("vesvese-ve-istiaze", "Vesvese ve Hikmetü'l-İstiâze", "Yirmi Birinci Söz'ün İkinci Makamı ve On Üçüncü Lem'a.", ["sozler", 343, 349, null, "Yirmi Birinci Söz'ün İkinci Makamı"], ["lemalar", 107, 137]),
  e("yirmi-dorduncu-mektup", "Yirmi Dördüncü Mektup", "Yirmi Dördüncü Mektup ve zeylleri.", ["mektubat", 378, 411, 7]),
  e("yirmi-ucuncu-soz", "Yirmi Üçüncü Söz", "İmanın güzellikleri; insanın saadet ve şekaveti.", ["sozler", 392, 419]),
]

/** Eserin metnini kuran külliyat eserleri (tekrarsız) */
export const derlemeKaynaklari = (parcalar) => [...new Set(parcalar.map(p => p[0]))]

// Yalnız sayfada kalan satırların dipnotları (§[n]) alınır
function satiraKadar(metin, son) {
  const satirlar = metin.split("\n")
  const govde = satirlar.slice(0, son)
  const gecen = new Set([...govde.join("\n").matchAll(/\[\s*(\d+)\s*\]/g)].map(m => m[1]))
  const dipnot = satirlar.slice(son).filter(s => { const m = /^§\[(\d+)\]/.exec(s); return m && gecen.has(m[1]) })
  return [...govde, ...dipnot].join("\n")
}

/** metinler: { eserId: [{ sayfa, metin }] } → aynı biçimde, 1'den numaralı sayfalar.
    kaynak: sayfanın külliyattaki yeri (kelime anlamları oradan bulunur) */
export function derlemeMetni(parcalar, metinler) {
  const sonuc = []
  let once = 0
  for (const [eser, bas, son, satirSon] of parcalar) {
    for (const s of metinler[eser] || []) {
      if (s.sayfa < bas || s.sayfa > son) continue
      const kirpik = satirSon != null && s.sayfa === son
      sonuc.push({ ...s, sayfa: once + s.sayfa - bas + 1, metin: kirpik ? satiraKadar(s.metin, satirSon) : s.metin, kaynak: { eser, sayfa: s.sayfa, metin: s.metin } })
    }
    once += son - bas + 1
  }
  return sonuc
}

/** fihristler: { eserId: içindekiler listesi } → küçük eserin içindekiler listesi */
export function derlemeFihristi(parcalar, fihristler) {
  const sonuc = []
  let once = 0
  for (const [eser, bas, son, satirSon, ad] of parcalar) {
    let kay = null
    for (const b of fihristler[eser] || []) {
      if (b.sayfa < bas || b.sayfa > son) continue
      if (satirSon != null && b.sayfa === son && (b.satir ?? 0) >= satirSon) continue
      const ilk = kay == null
      if (ilk) kay = (b.seviye || 1) - 1   // her bölüm en üst seviyeden başlar
      sonuc.push({ ...b, seviye: Math.max(1, (b.seviye || 1) - kay), baslik: ilk && ad ? ad : b.baslik.replace(/^\d+\.\s+/, ""), sayfa: once + b.sayfa - bas + 1 })
    }
    once += son - bas + 1
  }
  return sonuc
}
