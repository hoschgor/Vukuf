/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* DALLI ÇİZGİ — sayfa numarasının iki yanındaki çizgi.
   yon: "sol" (rakamın solundaki çizgi) | "sag"

   21 Aralık 2026 — dal artık VARSAYILAN çizgi: rakamdan dışa doğru uzanan ince bir dal (yaprakları
   karşılıklı), dış ucu solar. Tek bir kutunun arka planına tekrarlanan SVG desen olarak çizilir:
   sayfa başına DOM ögesi eklenmez, canlandırma yok → kaydırmaya yükü yok.
   CANLANDIRMA isteğe bağlı (Ayarlar; varsayılan kapalı, anahtar "vukuf-dalli-cizgi" = "1"):
   çizgi ilk kez ekrandayken dal rakamın yanından dışa doğru açılır. Açılma, dalın üstündeki zemin
   renkli örtünün kayıp gitmesidir (yalnız transform → ekran kartında). Kasmayı önlemek için:
   • Gözlemci (IntersectionObserver) yok; kayıtlı çizgiler kayma durunca tek döngüde taranır.
     Uzaktaki çizgi, ona varacak kadar kaydırılana dek yeniden ölçülmez (toplam kayma mesafesiyle;
     eskiden tur sayısıyla atlanıyordu, uzun sayfalı eserlerde ekrana gelen çizgi birkaç saniye
     geç açılıyordu).
   • Kayarken canlandırma işlemez: kayma başlarken açılmakta olanlar duraklatılır, kayma durunca
     (220 ms) sürer; yeni açılma da kayma durunca başlar (sûre başlığı oynat düğmesi nabzındaki yol).
   • React durumu yok: örtü doğrudan eklenir, açılma bitince kaldırılır. Hareketi azalt ayarında açılmaz. */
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
const ACILMA = 900            // ms

// ── Ayar ───────────────────────────────────────────────────────────────────
const kapsamOku = () => {
  try {
    const v = localStorage.getItem(ANAHTAR)
    if (v === "1") return "hepsi"
    return DAL_KAPSAMLARI.some(k => k.id === v) ? v : "kapali"
  } catch { return "kapali" }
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
  if (durdu) { durdu = false; calanlar.forEach(a => { try { a.play() } catch { /* yoksay */ } }) }
  tara()
}
function kaydi(e) {
  const t = e && (e.target === document ? (document.scrollingElement || document.documentElement) : e.target)
  if (t && typeof t.scrollTop === "number") {
    const o = sonKonum.get(t), y = t.scrollTop, x = t.scrollLeft
    if (o) toplamKayma += Math.abs(y - o[0]) + Math.abs(x - o[1])
    else hepsiniOlc = true
    sonKonum.set(t, [y, x])
  }
  sonKaydirma = performance.now()
  if (!durdu && calanlar.size) { durdu = true; calanlar.forEach(a => { try { a.pause() } catch { /* yoksay */ } }) }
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
    // Açılmamış çizgide dal gizli (arka plan yok; fazladan öğe yok → binlerce çizgide isabet/boyama
    // hesabı ağırlaşmasın). Ekrana gelince dal geri konur, üstüne zemin renkli bir örtü eklenip
    // rakam tarafından dışa doğru kaydırılır, bitince örtü kaldırılır.
    const orjinal = el.style.backgroundImage
    el.style.backgroundImage = "none"
    let anim = null, ortu = null
    const temizle = () => { if (anim) { calanlar.delete(anim); try { anim.cancel() } catch { /* yoksay */ } anim = null } if (ortu) { ortu.remove(); ortu = null } }
    kayit.set(el, { sonraki: 0, uzak: 0, oynat: () => {
      el.style.backgroundImage = orjinal
      try {
        ortu = document.createElement("div")
        ortu.setAttribute("aria-hidden", "true")
        ortu.style.cssText = `position:absolute;inset:-2px 0;background:${zeminRef.current || "transparent"};pointer-events:none`
        el.appendChild(ortu)
        hazirlanan++
        requestAnimationFrame(() => requestAnimationFrame(() => {
          hazirlanan--
          if (!ortu) return
          try {
            anim = ortu.animate([{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(${yon === "sol" ? "-100%" : "100%"},0,0)` }],
              { duration: ACILMA, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" })
            calanlar.add(anim)
            if (durdu) anim.pause()
            anim.onfinish = () => { temizle(); birak() }
          } catch { temizle() }
        }))
      } catch { temizle() }
    } })
    dinle(); planla()
    return () => { if (kayit.has(el)) el.style.backgroundImage = orjinal; kayit.delete(el); temizle(); birak() }
  }, [animasyon, dal, yon])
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
