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
   • Gözlemci (IntersectionObserver) yok; kayıtlı çizgiler kayma durunca tek döngüde taranır,
     uzaktakiler birkaç tur atlanır.
   • Kayarken canlandırma işlemez: kayma başlarken açılmakta olanlar duraklatılır, kayma durunca
     (220 ms) sürer; yeni açılma da kayma durunca başlar (sûre başlığı oynat düğmesi nabzındaki yol).
   • React durumu yok: örtü doğrudan eklenir, açılma bitince kaldırılır. Hareketi azalt ayarında açılmaz. */
import { useEffect, useMemo, useRef, useState } from "react"
import { dalPaleti } from "./DalSusu"

const ANAHTAR = "vukuf-dalli-cizgi"
const OLAY = "vukuf-dalli-cizgi"
const SESSIZ = 220            // kayma bu kadar durunca açılır / sürer
const ACILMA = 900            // ms

// ── Ayar ───────────────────────────────────────────────────────────────────
const animasyonAcikMi = () => { try { return localStorage.getItem(ANAHTAR) === "1" } catch { return false } }
export function dalAnimasyonuYaz(acik) {
  try { localStorage.setItem(ANAHTAR, acik ? "1" : "0") } catch { /* yoksay */ }
  try { window.dispatchEvent(new CustomEvent(OLAY)) } catch { /* yoksay */ }
}
export function useDalAnimasyonu() {
  const [acik, setAcik] = useState(animasyonAcikMi)
  useEffect(() => {
    const f = () => setAcik(animasyonAcikMi())
    window.addEventListener(OLAY, f)
    return () => window.removeEventListener(OLAY, f)
  }, [])
  return [acik, dalAnimasyonuYaz]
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
const kayit = new Map()          // el → { oynat(), atla: kalan tur }
const calanlar = new Set()
let zaman = 0, sonKaydirma = 0, durdu = false, dinleniyor = false, yedek = 0
function tara() {
  if (!kayit.size || document.hidden) return
  const H = window.innerHeight, W = window.innerWidth
  for (const [el, k] of kayit) {
    if (k.atla > 0) { k.atla--; continue }
    const r = el.getBoundingClientRect()
    if (r.width > 24 && r.top >= 0 && r.bottom <= H && r.right > 0 && r.left < W) { kayit.delete(el); k.oynat(); continue }
    // Ekrana uzaklık: iki tarama arasında en çok ~2 ekran kayılır varsayımıyla güvenli atlama
    const uzak = r.width ? Math.max(r.top - H, -r.bottom, 0) : 0
    k.atla = Math.min(30, Math.max(0, Math.floor(uzak / (2 * H)) - 1))
  }
}
function sessiz() {
  zaman = 0
  const kalan = SESSIZ - (performance.now() - sonKaydirma)
  if (kalan > 0) { zaman = setTimeout(sessiz, kalan + 10); return }
  if (durdu) { durdu = false; calanlar.forEach(a => { try { a.play() } catch { /* yoksay */ } }) }
  tara()
}
function kaydi() {
  sonKaydirma = performance.now()
  if (!durdu && calanlar.size) { durdu = true; calanlar.forEach(a => { try { a.pause() } catch { /* yoksay */ } }) }
  if (!zaman) zaman = setTimeout(sessiz, SESSIZ + 10)
}
const planla = () => { if (!zaman) zaman = setTimeout(sessiz, 30) }
function dinle() {
  if (dinleniyor || typeof window === "undefined") return
  dinleniyor = true
  // Kaydırma kabı iç içe olabilir → belge düzeyinde, yakalama evresinde, pasif
  document.addEventListener("scroll", kaydi, { capture: true, passive: true })
  window.addEventListener("resize", planla)
  // Kaydırmasız geçişler (kitap modunda sayfa çevirme) için seyrek yedek tarama
  yedek = setInterval(() => { if (kayit.size) planla() }, 1000)
}
function birak() {
  if (kayit.size || calanlar.size || !dinleniyor) return
  dinleniyor = false
  document.removeEventListener("scroll", kaydi, { capture: true })
  window.removeEventListener("resize", planla)
  clearInterval(yedek)
}

// olcek: sayfa numarası ölçeği (Ayarlar → Düğme boyutu → Sayfa numarası); dal da onunla büyür
export default function DalliCizgi({ yon = "sag", renk, zemin, cizgi, style, olcek = 1 }) {
  const ref = useRef(null)
  const [animasyon] = useDalAnimasyonu()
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
    kayit.set(el, { atla: 0, oynat: () => {
      el.style.backgroundImage = orjinal
      try {
        ortu = document.createElement("div")
        ortu.setAttribute("aria-hidden", "true")
        ortu.style.cssText = `position:absolute;inset:-2px 0;background:${zeminRef.current || "transparent"};pointer-events:none`
        el.appendChild(ortu)
        anim = ortu.animate([{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(${yon === "sol" ? "-100%" : "100%"},0,0)` }],
          { duration: ACILMA, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" })
        calanlar.add(anim)
        anim.onfinish = () => { temizle(); birak() }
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
