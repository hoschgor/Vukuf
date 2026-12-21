/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — PAYLAŞIM (bağlantı, mesaj, gelen bağlantı)
   src/data/paylasim.js

   18 Ekim 2026 — paylaşma: eserde kelime ya da cümle, Kur'ân'da âyet rozeti seçilir; WhatsApp, Facebook ya da başka uygulamaya gönderilir, bağlantı kopyalanabilir. Bağlantı önce ana sayfayı açar, oradan aramadan gider gibi seçilen yere geçer. Kararlar:
     • Eser: mesaj = “seçilen metin” + "— Eser adı, s. N" + bağlantı
     • Kur'ân: mesaj = yalnız "Bakara Sûresi, 255. âyet" + bağlantı (Arapça/meal yok)
     • Varınca: "Paylaşılan yer" notu + köprü düğmesi ana sayfaya (Kitaplık) döner.

   BAĞLANTI BİÇİMİ — her zaman sitenin KÖKÜ (ana sayfa) + sorgu:
     Eser   : https://<site>/?k=<kitapId>&s=<sayfa>&r=<satır>&m=<cümlenin ilk 6 kelimesi>
              (yalnız kelime paylaşıldıysa m=<kelime>&t=k). Bağlantı kısa kalsın diye cümlenin
              tamamı değil BAŞI taşınıyor; varınca satırda o baş bulunup cümle tamamlanarak
              vurgulanıyor (paylasimSecim.js cumleyeGenislet).
     Âyet   : https://<site>/?a=<sûre>:<âyet>
     Söz    : https://<site>/?t=<sıra>&m=<sözün ilk 6 kelimesi>   (Kısa Tefeül, 4 Kasım 2026)
     Tema   : https://<site>/?tm=<10 rengin onaltılık değerleri art arda (60 karakter)>   (21 Aralık 2026)
     Hatim  : https://<site>/?hg=<davet>  ·  ?hd=<okudum bildirimi>   (grup hatmi, data/takip.js)
     Dinle  : https://<site>/?d=<kâri>&dt=<cuz|sure|ayet>&dp=<parça>[&da=<âyet>][&ds=<saniye>][&dn=<kâri adı>]
              (Ekstralar → Kur'an Dinle, 15 Kasım 2026). dn yalnız aramadan eklenen (way2) kâride:
              alıcının listesinde yoksa o adla eklenir. ds "detaylı paylaşım"da seçilirse.
              Varınca Ekstralar → Namaz & Hatim takibi → Hatim açılır, kayıt orada işlenir.
              Sıra data/tefeul.json'daki yeri; liste değişirse varınca m ile yeniden bulunur.
   Kök adres seçildi çünkü: (1) sunucu her durumda index.html'i verir (derin yol 404
   olmaz), (2) önce ana sayfa açılıp oradan geçilmesi amaçlandı.

   GELİNCE (App.jsx): sorgu okunur, adres çubuğundan silinir (yenileyince tekrar
   gitmesin), hedef Arama'nın kullandığı anahtarlara yazılır ve kısa bir "paylaşılan
   bölüm açılıyor" kartından sonra o ekrana geçilir:
     Eser  → "vukuf-arama-hedef" { kitapId, aranan, sayfaNo, satirIdx, kaynak:"paylasim" }
     Âyet  → "vukuf-kuran-hedef" { sureNo, ayetNo, kaynak:"paylasim" }
     ikisi → "vukuf-donus" = "paylasim" (köprü düğmesi); hedefteki `not` → "Paylaşılan yer" kartı
   (Yeni anahtar açılmadı: bu iki hedef anahtarı zaten "geçici" sayılıyor, yedeğe girmiyor.)
   ═══════════════════════════════════════════════════════════════════════════ */

import { kitaplar } from "./kitaplar"
import { sureAdi } from "./sureAdlari"
import { veriCoz, GELEN_ANAHTAR, SEKME_ANAHTAR } from "./takip"
import { parcaAdi } from "./kuranDinle"

export const DINLE_PAYLASIM_ANAHTAR = "vukuf-kuran-dinle-paylasim"
export const dakikaSaniye = (sn) => { const t = Math.max(0, Math.floor(sn || 0)); const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60; return `${h ? `${h}:${String(m).padStart(2, "0")}` : m}:${String(s).padStart(2, "0")}` }

export const PAYLASIM_DONUS = "paylasim"
export const SOZ_PAYLASIM_ANAHTAR = "vukuf-soz-tefeul-paylasim"
const METIN_AZAMI = 300
const BAS_KELIME = 6
const ilkKelimeler = (t, n = BAS_KELIME) => String(t || "").replace(/\s+/g, " ").trim().split(" ").slice(0, n).join(" ")

const kok = () => `${window.location.origin}/`
const kitapAdiBul = (id) => {
  const k = kitaplar.find(x => String(x.id) === String(id))
  return (k && (k.baslik || k.isim)) || ""
}

/* Uzun metni kelime sınırında kısalt (bağlantıda yalnız vurgulamak için kullanılıyor) */
function kisalt(metin, n = METIN_AZAMI) {
  const t = String(metin || "").replace(/\s+/g, " ").trim()
  if (t.length <= n) return t
  const kes = t.slice(0, n)
  const bosluk = kes.lastIndexOf(" ")
  return (bosluk > n * 0.6 ? kes.slice(0, bosluk) : kes).trim()
}

export const ayetEtiketi = (sureNo, ayetNo, ad) =>
  `${ad || sureAdi(sureNo)} Sûresi${ayetNo ? `, ${ayetNo}. âyet` : ""}`

/* ── BAĞLANTI ─────────────────────────────────────────────────────────────── */
export function kitapBaglantisi({ kitapId, sayfa, satir, metin, kelimeMi = false }) {
  const p = new window.URLSearchParams()
  p.set("k", String(kitapId))
  p.set("s", String(sayfa || 1))
  p.set("r", String(satir || 0))
  const m = kelimeMi ? kisalt(metin, 60) : ilkKelimeler(metin)
  if (m) p.set("m", m)
  if (m && kelimeMi) p.set("t", "k")
  return `${kok()}?${p.toString()}`
}
export function ayetBaglantisi({ sureNo, ayetNo }) {
  return `${kok()}?a=${sureNo}${ayetNo ? `:${ayetNo}` : ""}`
}
export function dinleBaglantisi({ kariId, kariAd, tur, parca, ayet, zaman, zamanli }) {
  const p = new window.URLSearchParams()
  p.set("d", String(kariId)); p.set("dt", tur); p.set("dp", String(parca))
  if (tur === "ayet" && ayet != null) p.set("da", String(ayet))
  if (zamanli && zaman > 0) p.set("ds", String(Math.floor(zaman)))
  if (String(kariId).startsWith("way2:") && kariAd) p.set("dn", kariAd)
  return `${kok()}?${p.toString()}`
}
/* TEMA (21 Aralık 2026): özel temanın renkleri sabit sırada, "#" olmadan art arda → kısa bağlantı.
   Eksik alan varsayılan özel temadan tamamlanır. */
export const TEMA_ALANLARI = ["background", "surface", "text", "textSecondary", "accent", "lugatHighlight", "kavramHighlight", "arabicHighlight", "ayetNoRengi", "border"]
const TEMA_VARSAYILAN = { background: "#f4ecd8", surface: "#ede0c4", text: "#3b2f2f", textSecondary: "#6b4c3b", accent: "#8b5e3c", lugatHighlight: "#c0392b", kavramHighlight: "#1f6e43", arabicHighlight: "#0000fa", ayetNoRengi: "#0000fa", border: "#d4b896" }
const altiHane = (v, yedek) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(v || "").trim())
  if (m) return m[1].toLowerCase()
  const k = /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(String(v || "").trim())
  return k ? `${k[1]}${k[1]}${k[2]}${k[2]}${k[3]}${k[3]}`.toLowerCase() : yedek.slice(1)
}
export function temaBaglantisi({ tema }) {
  return `${kok()}?tm=${TEMA_ALANLARI.map(a => altiHane(tema && tema[a], TEMA_VARSAYILAN[a])).join("")}`
}
export function temaCoz(kod) {
  const t = String(kod || "").trim().toLowerCase()
  if (!/^[0-9a-f]{60}$/.test(t)) return null
  const o = {}
  TEMA_ALANLARI.forEach((a, i) => { o[a] = `#${t.slice(i * 6, i * 6 + 6)}` })
  return o
}
export const TEMA_GELEN_ANAHTAR = "vukuf-tema-gelen"

export function sozBaglantisi({ index, metin }) {
  const p = new window.URLSearchParams()
  p.set("t", String(index))
  const m = ilkKelimeler(metin)
  if (m) p.set("m", m)
  return `${kok()}?${p.toString()}`
}

/* ── MESAJ ────────────────────────────────────────────────────────────────────
   { metin, baglanti, govde } — govde: bağlantısız kısım (Telegram/X bağlantıyı ayrı alır) */
export function paylasimMesaji(v) {
  if (!v) return { baglanti: "", govde: "", metin: "", konu: "" }
  if (v.tip === "ayet") {
    const baglanti = ayetBaglantisi(v)
    const govde = `${ayetEtiketi(v.sureNo, v.ayetNo, v.sureAdi)} · Kur'ân-ı Kerîm`
    return { baglanti, govde, metin: `${govde}\n${baglanti}`, konu: govde }
  }
  if (v.tip === "dinle") {
    const baglanti = dinleBaglantisi(v)
    const govde = `${v.kariAd} · ${parcaAdi(v.tur, v.parca, v.ayet)}${v.zamanli && v.zaman > 0 ? ` · ${dakikaSaniye(v.zaman)}'den` : ""} · Kur'an Dinle`
    return { baglanti, govde, metin: `${govde}\n${baglanti}`, konu: `${v.kariAd} · Kur'an Dinle` }
  }
  if (v.tip === "tema") {
    const baglanti = temaBaglantisi(v)
    const govde = "Vukuf için hazırlanmış bir renk teması · açınca önizlenip kaydedilebilir"
    return { baglanti, govde, metin: `${govde}\n${baglanti}`, konu: "Vukuf teması" }
  }
  if (v.tip === "soz") {
    const baglanti = sozBaglantisi(v)
    const kaynak = [v.yazar, v.kaynak].filter(Boolean).join(", ")
    const govde = `“${String(v.metin || "").trim()}”${kaynak ? `\n— ${kaynak}` : ""}`
    return { baglanti, govde, metin: `${govde}\n\n${baglanti}`, konu: v.yazar || "Vukuf" }
  }
  const kelimeMi = v.secim === "kelime" && !!v.kelime
  const secili = (kelimeMi ? v.kelime : v.cumle) || v.cumle || v.kelime || ""
  const baglanti = kitapBaglantisi({ kitapId: v.kitapId, sayfa: v.sayfa, satir: v.satir, metin: secili, kelimeMi })
  const ad = v.kitapAdi || kitapAdiBul(v.kitapId)
  const kaynak = [ad, v.sayfa ? `s. ${v.sayfa}` : ""].filter(Boolean).join(", ")
  const govde = `“${secili}”${kaynak ? `\n— ${kaynak}` : ""}`
  return { baglanti, govde, metin: `${govde}\n\n${baglanti}`, konu: ad || "Vukuf" }
}

/* ── HEDEFLER (paylaşma penceresindeki düğmeler) ──────────────────────────────
   ac(m): açılacak adres. `uygulama: true` → aynı sekmede (mailto/sms). */
const e = encodeURIComponent
export const PAYLASIM_HEDEFLERI = [
  { id: "whatsapp", ad: "WhatsApp", renk: "#25D366", ac: (m) => `https://wa.me/?text=${e(m.metin)}` },
  { id: "telegram", ad: "Telegram", renk: "#2AABEE", ac: (m) => `https://t.me/share/url?url=${e(m.baglanti)}&text=${e(m.govde)}` },
  // Facebook yalnız bağlantıyı alıyor (metin parametresi yıllardır yok sayılıyor) → mesaj panoya da kopyalanır
  { id: "facebook", ad: "Facebook", renk: "#1877F2", ac: (m) => `https://www.facebook.com/sharer/sharer.php?u=${e(m.baglanti)}`, panoya: true },
  { id: "x", ad: "X", renk: "#14171A", ac: (m) => `https://twitter.com/intent/tweet?text=${e(m.govde)}&url=${e(m.baglanti)}` },
  { id: "eposta", ad: "E-posta", ac: (m) => `mailto:?subject=${e(m.konu)}&body=${e(m.metin)}`, uygulama: true },
  { id: "sms", ad: "Mesaj", ac: (m) => `sms:?&body=${e(m.metin)}`, uygulama: true },
  // iPhone ana ekran uygulaması bağlantıyı kendisi açamıyor → mesaj, uygulamada açma notuyla panoya
  { id: "iphone", ad: "iPhone", renk: "#1c1c1e", kopya: (m) => `${m.metin}\n\n${IOS_UYGULAMA_NOTU}` },
]

export async function panoyaKopyala(metin) {
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(metin); return true }
  } catch { /* aşağıdaki yola düş */ }
  try {
    const t = document.createElement("textarea")
    t.value = metin
    t.setAttribute("readonly", "")
    t.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px"
    document.body.appendChild(t)
    t.select(); t.setSelectionRange(0, metin.length)
    const ok = document.execCommand("copy")
    t.remove()
    return ok
  } catch { return false }
}

/* ── GELEN BAĞLANTI ───────────────────────────────────────────────────────── */
export function gelenPaylasim(arama = typeof window !== "undefined" ? window.location.search : "") {
  let p
  try { p = new window.URLSearchParams(arama || "") } catch { return null }
  if (p.has("a")) {
    const [s, a] = String(p.get("a") || "").split(":").map(x => parseInt(x, 10))
    if (!(s >= 1 && s <= 114)) return null
    const ayetNo = a >= 1 ? a : null
    return { tip: "ayet", sureNo: s, ayetNo, etiket: ayetEtiketi(s, ayetNo) }
  }
  if (p.has("d")) {
    const kariId = String(p.get("d") || "").trim()
    const tur = p.get("dt")
    if (!kariId || !["cuz", "sure", "ayet"].includes(tur)) return null
    const dp = p.get("dp")
    const parca = dp === "dua" ? "dua" : parseInt(dp, 10)
    if (parca !== "dua" && !(parca >= 1 && parca <= (tur === "cuz" ? 30 : 114))) return null
    const ayet = tur === "ayet" ? Math.max(0, parseInt(p.get("da"), 10) || 0) : null
    const zaman = Math.max(0, parseInt(p.get("ds"), 10) || 0)
    const ad = String(p.get("dn") || "").slice(0, 80)
    return { tip: "dinle", kariId, tur, parca, ayet, zaman, ad,
      etiket: `Kur'an Dinle · ${parcaAdi(tur, parca, ayet)}${zaman ? ` · ${dakikaSaniye(zaman)}'den` : ""}` }
  }
  if (p.has("tm")) {
    const tema = temaCoz(p.get("tm"))
    return tema ? { tip: "tema", tema, etiket: "Paylaşılan tema" } : null
  }
  if (p.has("hg") || p.has("hd")) {
    const davet = p.has("hg")
    const veri = veriCoz(p.get(davet ? "hg" : "hd"))
    if (!veri || !veri.i || !Array.isArray(veri.c)) return null
    return davet
      ? { tip: "hatim-davet", veri, etiket: `Grup hatmi daveti${veri.g ? ` · ${veri.g}` : ""}` }
      : { tip: "hatim-bildirim", veri, etiket: `Hatim bildirimi${veri.k ? ` · ${veri.k}` : ""}` }
  }
  if (p.has("t")) {
    const index = parseInt(p.get("t"), 10)
    const metin = kisalt(p.get("m") || "", 120)
    if (!(index >= 0) && !metin) return null
    return { tip: "soz", index: index >= 0 ? index : -1, metin, etiket: "Kısa Tefeül · paylaşılan söz" }
  }
  if (p.has("k")) {
    const kitapId = String(p.get("k") || "").trim()
    if (!kitapId || !kitaplar.some(x => String(x.id) === kitapId)) return null
    const sayfa = Math.max(1, parseInt(p.get("s"), 10) || 1)
    const satir = Math.max(0, parseInt(p.get("r"), 10) || 0)
    const metin = kisalt(p.get("m") || "")
    const kelimeMi = p.get("t") === "k"
    const ad = kitapAdiBul(kitapId)
    return { tip: "kitap", kitapId, sayfa, satir, metin, kelimeMi, etiket: [ad, `s. ${sayfa}`].filter(Boolean).join(", ") }
  }
  return null
}

/* BAĞLANTI ÇÖZ (13 Aralık 2026) — iPhone ana ekran uygulamasına yapıştırılan mesajdaki ilk
   adresin sorgusu okunur (mesajın geri kalanı yok sayılır). Adres yoksa düz "?k=…" sorgusu
   da kabul edilir. Sonuç gelenPaylasim biçiminde ya da null. */
export function baglantiCoz(metin) {
  const t = String(metin || "").trim()
  if (!t) return null
  const adres = t.match(/https?:\/\/\S+/i)
  if (adres) {
    try { return gelenPaylasim(new URL(adres[0].replace(/[)\]}>.,;:!?"'”’]+$/, "")).search) } catch { return null }
  }
  const sorgu = t.match(/\?[a-z]{1,2}=\S+/i)
  return sorgu ? gelenPaylasim(sorgu[0]) : null
}
export const IOS_UYGULAMA_NOTU = "Vukuf uygulamasında açmak için: bu mesajı kopyalayıp uygulamanın sağ üstündeki Bağlantı (🔗) simgesine dokunabilirsiniz."

/* Hedefi okuma ekranlarının açılışta okuduğu anahtarlara yaz → gidilecek yol */
export function paylasimiHazirla(h) {
  if (h.tip === "tema") {
    // Bulunulan ekranda kaydetme penceresi açılır (components/TemaGelen.jsx)
    try { localStorage.setItem(TEMA_GELEN_ANAHTAR, JSON.stringify(h.tema)) } catch { /* yoksay */ }
    try { window.dispatchEvent(new CustomEvent(TEMA_GELEN_ANAHTAR)) } catch { /* yoksay */ }
    return typeof window !== "undefined" ? window.location.pathname : "/"
  }
  if (h.tip === "hatim-davet" || h.tip === "hatim-bildirim") {
    try {
      const l = JSON.parse(localStorage.getItem(GELEN_ANAHTAR) || "[]")
      l.push({ tip: h.tip, veri: h.veri })
      localStorage.setItem(GELEN_ANAHTAR, JSON.stringify(l))
      // Ekstralar'da takip bölümü ve Hatim sekmesi açık gelsin
      const b = JSON.parse(localStorage.getItem("vukuf-ekstralar-bolumler") || "{}") || {}
      b.takip = true
      localStorage.setItem("vukuf-ekstralar-bolumler", JSON.stringify(b))
      localStorage.setItem(SEKME_ANAHTAR, JSON.stringify("hatim"))
    } catch { /* yoksay */ }
    return "/ekstralar"
  }
  if (h.tip === "dinle") {
    // Kur'an Dinle kartı açılışta okur: kâriyi seçer, parçayı (saniyesiyle) başlatır
    try {
      localStorage.setItem(DINLE_PAYLASIM_ANAHTAR, JSON.stringify({ kariId: h.kariId, tur: h.tur, parca: h.parca, ayet: h.ayet, zaman: h.zaman, ad: h.ad }))
      const b = JSON.parse(localStorage.getItem("vukuf-ekstralar-bolumler") || "{}") || {}
      b["kuran-dinle"] = true
      localStorage.setItem("vukuf-ekstralar-bolumler", JSON.stringify(b))
    } catch { /* yoksay */ }
    return "/ekstralar"
  }
  if (h.tip === "soz") {
    // Söz Tefeülü açılışta okur, bulur ve o kartı gösterir (pages/SozTefeul.jsx)
    try { localStorage.setItem(SOZ_PAYLASIM_ANAHTAR, JSON.stringify({ index: h.index, metin: h.metin })) } catch { /* yoksay */ }
    return "/tefeul"
  }
  try {
    if (h.tip === "ayet") {
      localStorage.setItem("vukuf-kuran-hedef", JSON.stringify(h.ayetNo
        ? { sureNo: h.sureNo, ayetNo: h.ayetNo, kaynak: PAYLASIM_DONUS, not: h.etiket || "" }
        : { sureNo: h.sureNo, kaynak: PAYLASIM_DONUS, not: h.etiket || "" }))
    } else {
      localStorage.setItem("vukuf-arama-hedef", JSON.stringify({
        kitapId: h.kitapId, aranan: h.metin || "", sayfaNo: h.sayfa, satirIdx: h.satir, kaynak: PAYLASIM_DONUS, not: h.etiket || "",
        genislet: !h.kelimeMi && !!h.metin,      // cümlenin başı geldi → varınca cümlenin tamamı
      }))
    }
    localStorage.setItem("vukuf-donus", PAYLASIM_DONUS)
  } catch { /* gizli mod vb. — yine de ekran açılır */ }
  return h.tip === "ayet" ? "/kuran" : `/kitap/${encodeURIComponent(h.kitapId)}`
}
