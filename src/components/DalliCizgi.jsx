/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* DALLI ÇİZGİ — sayfa numarasının iki yanındaki çizgi.
   yon: "sol" (rakamın solundaki çizgi) | "sag"

   21 Aralık 2026 — dal artık VARSAYILAN çizgi: rakamdan dışa doğru uzanan ince bir dal (yaprakları
   karşılıklı), dış ucu solar. Tek bir kutunun arka planına tekrarlanan SVG desen olarak çizilir:
   sayfa başına DOM ögesi eklenmez, canlandırma yok → kaydırmaya yükü yok.
   CANLANDIRMA isteğe bağlı (Ayarlar; kapsam: Kur'ân / eserler / ikisi; varsayılan Kur'ân):
   çizgi ilk kez ekrana gelince dal rüzgârda yumuşak bir dal gibi kıvrılıp durulur (yalnız transform;
   süre boyunca çizgi ince dilimlere ayrılır, bitince dilimler silinir).
   Kasmayı önlemek için:
   • Gözlemci (IntersectionObserver) yok; kayıtlı çizgiler kayma durunca tek döngüde taranır.
     Uzaktaki çizgi, ona varacak kadar kaydırılana dek yeniden ölçülmez (toplam kayma mesafesiyle).
   • Sallanma kayma durunca başlar. Eserlerde kayma başlayınca duraklar, durunca sürer; Kur'ân'da
     kayma onu durdurmaz.
   • React durumu yok; dilimler yalnız sallanırken var. Hareketi azalt ayarında sallanmaz. */
import { useEffect, useMemo, useRef, useState } from "react"
import { dalPaleti } from "./DalSusu"

const ANAHTAR = "vukuf-dalli-cizgi"
// Ayar: "kapali" | "kuran" (Kur'ân okuma) | "eser" (diğer eserler) | "hepsi"; eski "1" → "hepsi"
export const DAL_KAPSAMLARI = [
  { id: "kapali", ad: "Kapalı" },
  { id: "kuran", ad: "Kur'ân" },
  { id: "eser", ad: "Eserler" },
  { id: "hepsi", ad: "Her ikisi" },
]
const OLAY = "vukuf-dalli-cizgi"
const SESSIZ = 220            // kayma bu kadar durunca açılır / sürer
const SALLANMA = 2600         // ms

// ── Rüzgâr eğrisi ────────────────────────────────────────────────────────────
// Kök (rakam tarafı) sabit, uca doğru genlik artar; dalga kökten uca gecikmeyle yürür (esnek dal).
// Zarf: kısa bir esinti, sonra sönerek durulma. Başta ve sonda sapma tam 0 → geçişte sıçrama olmaz.
const KARE = 40
const DILIM = 7       // px
const PAY = 10        // kutunun dikey taşma payı (px)
function sapma(u, t, A) {
  const zarf = (1 - Math.exp(-t / 0.07)) * Math.exp(-2.6 * t) * (1 - t ** 4)
  const itki = Math.sin(Math.PI * Math.min(t / 0.45, 1)) ** 2 * 0.55          // rüzgârın ilk itişi
  const salinim = Math.sin(2 * Math.PI * (2.9 * t - 0.55 * u))                // uç kökten geride kalır
  return A * u ** 1.7 * (itki * (t < 0.45 ? 1 : 0) + zarf * salinim) * -1     // eksi: yukarı
}
function egriHazirla(W, H, yon) {
  const A = Math.max(3, H * 0.3)
  const uOf = x => (yon === "sol" ? W - x : x) / W
  return x => {
    const kareler = []
    for (let i = 0; i <= KARE; i++) {
      const t = i / KARE
      const y = sapma(uOf(x), t, A)
      const egim = (sapma(uOf(x + 2), t, A) - sapma(uOf(x - 2), t, A)) / 4
      const derece = (Math.atan(egim) * 180) / Math.PI
      kareler.push({ transform: `translateY(${y.toFixed(2)}px) rotate(${derece.toFixed(2)}deg)` })
    }
    return kareler
  }
}

// ── Ayar ───────────────────────────────────────────────────────────────────
const kapsamOku = () => {
  try {
    const v = localStorage.getItem(ANAHTAR)
    if (v === "1") return "hepsi"
    // Varsayılan yalnız Kur'ân (21 Aralık 2026): eserlerde telefonda açılma geç kalabiliyor
    return DAL_KAPSAMLARI.some(k => k.id === v) ? v : "kuran"
  } catch { return "kuran" }
}
export function dalAnimasyonuYaz(kapsam) {
  const v = kapsam === true ? "hepsi" : kapsam === false ? "kapali" : kapsam
  try { localStorage.setItem(ANAHTAR, v) } catch { /* yoksay */ }
  try { window.dispatchEvent(new CustomEvent(OLAY)) } catch { /* yoksay */ }
}
/** [kapsam, yaz] — kapsam: "kapali" | "kuran" | "eser" | "hepsi" */
export function useDalAnimasyonu() {
  const [kapsam, setKapsam] = useState(kapsamOku)
  useEffect(() => {
    const f = () => setKapsam(kapsamOku())
    window.addEventListener(OLAY, f)
    return () => window.removeEventListener(OLAY, f)
  }, [])
  return [kapsam, dalAnimasyonuYaz]
}
const azHareket = () => { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches } catch { return false } }

// ── Desen: 52 px'lik tekrarlanan dal parçası ─────────────────────────────────
const desenBellek = new Map()
function dalDeseni(renk, yon) {
  const k = renk + yon
  if (desenBellek.has(k)) return desenBellek.get(k)
  const yaprak = (x, y, aci) => `<path transform="translate(${x} ${y}) rotate(${aci})" d="M0 0 Q3.5 -2.4 7.5 0 Q3.5 2.4 0 0Z" fill="${renk}" fill-opacity=".55" stroke="${renk}" stroke-width=".5"/>`
  const ic = `<path d="M0 8 Q13 4.2 26 8 Q39 11.8 52 8" fill="none" stroke="${renk}" stroke-width="1.1" stroke-linecap="round"/>`
    + yaprak(12, 6.4, -38) + yaprak(38, 9.6, 38)
  // Soldaki çizgide yapraklar rakamdan dışa (sola) baksın: desen aynalanır
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="52" height="16" viewBox="0 0 52 16">${yon === "sol" ? `<g transform="translate(52 0) scale(-1 1)">${ic}</g>` : ic}</svg>`
  const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
  desenBellek.set(k, url)
  return url
}

// ── Kayıt, tarama, duraklatma (yalnız canlandırma açıkken; modül düzeyinde tek) ──
/* SIRA BEKLEME (21 Aralık 2026): telefonda eser ekranının boşta yaptığı sayfa ölçümü ana iş
   parçasını uzun süre meşgul ediyor; açılma zamanlayıcıları gecikiyor, açılma da o meşguliyetin
   arasına düşüyordu. Ölçüm, dal açılırken (ve açılmak üzereyken) bekler: dalMesgul(). Açılma iki
   kare sonra başlar: örtü önce ekrana çizilir, süre o andan sayılır. */
let hazirlanan = 0
export const dalMesgul = () => calanlar.size > 0 || hazirlanan > 0 || (zaman !== 0 && kayit.size > 0)
const kayit = new Map()          // el → { oynat(), sonraki: bu toplam kaymadan sonra yeniden ölçülür }
const calanlar = new Set()
let zaman = 0, sonKaydirma = 0, durdu = false, dinleniyor = false, yedek = 0
let toplamKayma = 0              // bütün kaydırma kaplarında kaydırılan toplam mesafe (px)
const sonKonum = new WeakMap()
// İlk kez görülen kaydırma kabının ilk sıçraması ölçülemez (ör. eser açılırken kalınan yere atlama):
// o zaman bütün çizgiler yeniden ölçülür
let hepsiniOlc = false
// tam: hepsini ölç (kaydırmasız değişimler: kitap modunda sayfa çevirme, boyut değişimi)
function tara(tam = false) {
  if (!kayit.size || document.hidden) return
  const H = window.innerHeight, W = window.innerWidth
  const hepsi = hepsiniOlc
  hepsiniOlc = false
  for (const [el, k] of kayit) {
    // Sayfa bloğu ekranla kesişmiyorsa çizginin kendisi değil bloğu ölçülür: blok ekran dışındayken
    // içi çizilmeden atlanıyor (content-visibility); içindeki ögeyi ölçmek o sayfayı yeniden dizdirir
    if (k.kap === undefined) k.kap = el.closest("[data-sayfa-blok]")
    if (k.kap && (hepsi || k.uzak <= 3 * H || toplamKayma >= k.sonraki)) {
      const b = k.kap.getBoundingClientRect()
      if (b.height && (b.top > H || b.bottom < 0)) {
        const uzak = b.top > H ? b.top - H : -b.bottom
        k.sonraki = toplamKayma + Math.max(0, uzak * 0.5 - H)
        k.uzak = uzak
        continue
      }
    }
    // Yakındakiler (son ölçümde 3 ekran içinde) her duruşta ölçülür: sayfa yükseklikleri sonradan
    // kesinleşince (telefonda boşta yapılan ölçüm) çizgi kaydırmadan da yer değiştirebiliyor.
    // Uzaktakiler, aradaki yolun yarısı kaydırılınca yeniden ölçülür.
    if (!hepsi && k.uzak > 3 * H && toplamKayma < k.sonraki) continue
    const r = el.getBoundingClientRect()
    if (r.width > 24 && r.top >= 0 && r.bottom <= H && r.right > 0 && r.left < W) { kayit.delete(el); k.oynat(); continue }
    // Ekrana varmak için en az bu kadar kaydırmak gerekir; o zamana dek ölçülmez
    const uzak = r.width ? Math.max(r.top - H, -r.bottom, 0) : H * 0.5
    k.sonraki = toplamKayma + Math.max(0, uzak * 0.5 - H)
    k.uzak = uzak
  }
}
function sessiz() {
  zaman = 0
  const kalan = SESSIZ - (performance.now() - sonKaydirma)
  if (kalan > 0) { zaman = setTimeout(sessiz, kalan + 10); return }
  if (durdu) { durdu = false; calanlar.forEach(a => { if (!a.vkKesintisiz) try { a.play() } catch { /* yoksay */ } }) }
  tara()
}
/* KESİNTİSİZ (Kur'ân, 21 Aralık 2026): sallanma kaydırma durunca başlar, başladıktan sonra kaydırma
   onu durdurmaz (sûre başlığındaki oynat düğmesi gibi). Eserlerde kaydırmada duraklar. */
function kaydi(e) {
  const t = e && (e.target === document ? (document.scrollingElement || document.documentElement) : e.target)
  if (t && typeof t.scrollTop === "number") {
    const o = sonKonum.get(t), y = t.scrollTop, x = t.scrollLeft
    if (o) toplamKayma += Math.abs(y - o[0]) + Math.abs(x - o[1])
    else hepsiniOlc = true
    sonKonum.set(t, [y, x])
  }
  sonKaydirma = performance.now()
  if (!durdu && calanlar.size) { durdu = true; calanlar.forEach(a => { if (!a.vkKesintisiz) try { a.pause() } catch { /* yoksay */ } }) }
  if (!zaman) zaman = setTimeout(sessiz, SESSIZ + 10)
}
const planla = () => { if (!zaman) zaman = setTimeout(sessiz, 30) }
const tamPlanla = () => { if (performance.now() - sonKaydirma > 800) tara(true) }
function dinle() {
  if (dinleniyor || typeof window === "undefined") return
  dinleniyor = true
  // Kaydırma kabı iç içe olabilir → belge düzeyinde, yakalama evresinde, pasif
  document.addEventListener("scroll", kaydi, { capture: true, passive: true })
  window.addEventListener("resize", tamPlanla)
  // Kaydırmasız geçişler (kitap modunda sayfa çevirme) için seyrek yedek tarama (yalnız dururken)
  yedek = setInterval(() => { if (kayit.size) tamPlanla() }, 1000)
}
function birak() {
  if (kayit.size || calanlar.size || !dinleniyor) return
  dinleniyor = false
  document.removeEventListener("scroll", kaydi, { capture: true })
  window.removeEventListener("resize", tamPlanla)
  clearInterval(yedek)
}

// olcek: sayfa numarası ölçeği (Ayarlar → Düğme boyutu → Sayfa numarası); dal da onunla büyür
// kapsam: "kuran" | "eser" — ayar bu ekranı kapsıyorsa açılır; verilmezse ayar kapalı değilse
export default function DalliCizgi({ yon = "sag", renk, zemin, cizgi, style, olcek = 1, kapsam }) {
  const ref = useRef(null)
  const [ayar] = useDalAnimasyonu()
  const animasyon = ayar === "hepsi" || (kapsam ? ayar === kapsam : ayar !== "kapali")
  const dal = useMemo(() => (renk ? dalPaleti(renk, zemin).dal : null), [renk, zemin])
  const zeminRef = useRef(zemin)
  zeminRef.current = zemin
  useEffect(() => {
    const el = ref.current
    if (!el || !animasyon || !dal || azHareket()) return
    /* RÜZGÂR (21 Aralık 2026): dal hep yerinde ve çizili; ekrana ilk gelişinde rakam tarafı sabit kalır,
       uç tarafı yumuşak bir dal gibi kıvrılarak sallanıp durulur. Başlangıç gecikse bile dal zaten
       çizili olduğu için bozuk görünmez. */
    const desen = dalDeseni(dal, yon)
    const boy = `${52 * olcek}px ${16 * olcek}px`, konum = `${yon === "sol" ? "right" : "left"} center`
    const solma = /^#[0-9a-f]{6}$/i.test(zeminRef.current || "")
      ? `linear-gradient(${yon === "sol" ? "to right" : "to left"}, transparent 0, #000 38%)` : "none"
    let anim = null, dilimler = null
    const temizle = () => {
      if (dilimler) {
        for (const a of dilimler.animler) { calanlar.delete(a); try { a.cancel() } catch { /* yoksay */ } }
        dilimler.kutu.remove(); el.style.backgroundImage = dilimler.bg; el.style.overflow = ""
        dilimler = null
      }
      anim = null
    }
    const kesintisiz = kapsam === "kuran"
    kayit.set(el, { sonraki: 0, uzak: 0, kesintisiz, oynat: () => {
      hazirlanan++
      requestAnimationFrame(() => {
        hazirlanan--
        if (!ref.current || dilimler) return
        try {
          const W = Math.round(el.offsetWidth), H = el.offsetHeight
          if (W < 8) return
          // Çizgi süre boyunca ince dilimlere ayrılır; her dilim dalın o noktasındaki eğimiyle kayar
          // ve döner → dal tek parça dönmek yerine yumuşak bir dal gibi kıvrılır. Bitince dilimler silinir.
          const kutu = document.createElement("div")
          // Kutu dikeyde taşar (uç kalkınca kesilmesin); dış uç solması kutuda tek maske ile yapılır —
          // solma katmanı dilimlerle dönünce kenarları seçiliyordu
          kutu.style.cssText = `position:absolute;left:0;right:0;top:${-PAY}px;bottom:${-PAY}px;pointer-events:none;` +
            `-webkit-mask-image:${solma};mask-image:${solma}`
          // Tam sayı genişlik: kesirli konumda desen her dilimde farklı alt piksele düşüp kırık görünüyordu
          const dw = DILIM, n = Math.ceil(W / dw)
          const bg = el.style.backgroundImage
          const egri = egriHazirla(W, H, yon)
          const animler = []
          for (let d = 0; d < n; d++) {
            const x0 = d * dw
            const dilim = document.createElement("div")
            const g = Math.min(dw, W - x0)
            dilim.style.cssText = `position:absolute;top:${PAY}px;bottom:${PAY}px;left:${x0 - 1}px;width:${g + 2}px;overflow:hidden`
            const ic = document.createElement("div")
            ic.style.cssText = `position:absolute;top:0;bottom:0;left:${1 - x0}px;width:${W}px;` +
              `background-image:${desen};background-repeat:repeat-x;background-size:${boy};background-position:${konum}`
            dilim.appendChild(ic); kutu.appendChild(dilim)
            animler.push([dilim, egri(x0 + g / 2)])
          }
          el.style.overflow = "visible"
          el.appendChild(kutu)
          el.style.backgroundImage = "none"
          dilimler = { kutu, bg, animler: [] }
          for (const [dilim, kareler] of animler) {
            const a = dilim.animate(kareler, { duration: SALLANMA, easing: "linear" })
            a.vkKesintisiz = kesintisiz
            calanlar.add(a); dilimler.animler.push(a)
            if (durdu && !kesintisiz) a.pause()
          }
          anim = dilimler.animler[0]
          anim.onfinish = () => { temizle(); birak() }
        } catch { temizle() }
      })
    } })
    dinle(); planla()
    return () => { kayit.delete(el); temizle(); birak() }
  }, [animasyon, dal, yon, kapsam, olcek])
  // Dış ucun solması maske ile DEĞİL, zemin renginden saydama giden bir üst katmanla: maske her çizgiyi
  // ayrı bir boyama katmanı yapıyordu (kitapta ~2000 çizgi) ve isabet/boyama hesabını ağırlaştırıyordu
  const dis = yon === "sol" ? "to right" : "to left"
  const sol = zemin && /^#[0-9a-f]{6}$/i.test(zemin) ? `linear-gradient(${dis}, ${zemin} 0, ${zemin}00 38%), ` : ""
  return (
    <div ref={ref} style={{
      flex: 1, height: `${Math.round(16 * olcek)}px`, position: "relative", overflow: "hidden",
      ...(dal ? {
        backgroundImage: sol + dalDeseni(dal, yon), backgroundRepeat: "no-repeat, repeat-x",
        backgroundSize: sol ? `100% 100%, ${52 * olcek}px ${16 * olcek}px` : `${52 * olcek}px ${16 * olcek}px`,
        // Desen rakamın yanından başlar (iç uç)
        backgroundPosition: sol ? `0 0, ${yon === "sol" ? "right" : "left"} center` : `${yon === "sol" ? "right" : "left"} center`,
      } : { height: "1px", background: cizgi }),
      ...style,
    }} />
  )
}
