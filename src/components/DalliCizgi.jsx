/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* DALLI ÇİZGİ (20 Aralık 2026) — sayfa numarasının iki yanındaki çizgi. Çizgi ekrana ilk kez
   tam girdiğinde üzerinden bir dal geçer: rakamın yanından dışa doğru büyür, yaprakları açılır,
   sonra 8 saniyede yavaşça solar. Her çizgi bir kez oynar; hareketi azalt ayarında oynamaz.
   yon: "sol" (rakamın solundaki çizgi, dal sağdan sola büyür) | "sag"

   KASMA ÇÖZÜMÜ (21 Aralık 2026) — iz ölçümleri (4× yavaş işlemci, kaydırma):
   • IntersectionObserver kaldırıldı: kitaptaki yüzlerce sayfa ayracının her çizgisi gözcüye
     kayıtlıyken tarayıcı her karede hepsinin kesişimini hesaplıyordu (≈ 500 ms / 4 sn).
     Kayıtlı çizgiler kaydırma durunca tek döngüde taranır; uzaktakiler birkaç tur atlanır.
   • Kayarken canlandırma işlemez: ekran kartında çalışan canlandırma bile, kaydırmanın her
     karesinde stil hesabı ve isabet verisi yeniden kurulmasını istiyordu (kare p95 17 → 50 ms).
     Sûre başlığındaki oynat düğmesi nabzındaki yol: kayma sürerken bekler, durunca (220 ms)
     oynar; kayma başlarken oynamakta olan dallar duraklatılır, durunca kaldığı yerden sürer.
     Hızlı geçilen çizgi kaybolmaz: kayma durduğunda ekrandaysa o an oynar.
   • React durumu yok: dal, çizginin içine doğrudan SVG olarak eklenir ve bitince kaldırılır.
   • Yalnız HTML kutularında transform + opacity, Web Animations ile kare değerleriyle (anahtar
     karede var() olunca ekran kartına verilmiyordu); SVG içinde canlandırma yok. */
import { useEffect, useRef } from "react"
import { dalPaleti } from "./DalSusu"

const STIL_ID = "vk-dalli-cizgi-stil"
const SURE = 8000          // büyüme (0,9 sn) + yavaş solma; toplam 8 sn
const SESSIZ = 220         // kayma bu kadar durunca oynar / sürer
function stilKur() {
  if (typeof document === "undefined" || document.getElementById(STIL_ID)) return
  const s = document.createElement("style")
  s.id = STIL_ID
  // Kalıcı will-change yok: katman yalnız canlandırma sürerken var (çok katman iPhone'da kaydırmayı yoruyor)
  s.textContent = `.vk-dc-svg { contain: layout style }`
  document.head.appendChild(s)
}
// "vukuf-dalli-cizgi" = "0": dal hiç oynamaz (ölçüm karşılaştırması için de kullanılır)
const azHareket = () => { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches || localStorage.getItem("vukuf-dalli-cizgi") === "0" } catch { return false } }

// ── Kayıt, tarama, duraklatma (modül düzeyinde tek) ─────────────────────────
const kayit = new Map()          // el → { oynat(genişlik), atla: kalan tur }
const calanlar = new Set()       // oynamakta olan Animation nesneleri
let zaman = 0, sonKaydirma = 0, durdu = false, dinleniyor = false, yedek = 0
function tara() {
  if (!kayit.size || document.hidden) return
  const H = window.innerHeight, W = window.innerWidth
  for (const [el, k] of kayit) {
    if (k.atla > 0) { k.atla--; continue }
    const r = el.getBoundingClientRect()
    if (r.width > 24 && r.top >= 0 && r.bottom <= H && r.right > 0 && r.left < W) { kayit.delete(el); k.oynat(r.width); continue }
    // Ekrana uzaklık: iki tarama arasında en çok ~2 ekran kayılır varsayımıyla güvenli atlama
    const uzak = r.width ? Math.max(r.top - H, -r.bottom, 0) : 0
    k.atla = Math.min(30, Math.max(0, Math.floor(uzak / (2 * H)) - 1))
  }
}
// Kayma durdu: duraklatılanlar sürer, ekrandaki yeni çizgiler oynar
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

// ── Dal çizimi (SVG metni) ─────────────────────────────────────────────────
function dalSvg(en, yon, dal) {
  const H = 16, o = H / 2
  const x = (t) => (yon === "sag" ? t : en - t)
  const adim = 26, A = 2.6
  let d = `M${x(0)} ${o}`
  for (let t = 0; t < en; t += adim) {
    const t1 = Math.min(en, t + adim)
    d += ` Q${x(t + adim / 2)} ${o + ((t / adim) % 2 ? A : -A) * 1.6} ${x(t1)} ${o}`
  }
  let yapraklar = ""
  for (let t = 14, i = 0; t < en - 8; t += 19, i++) {
    const ust = i % 2 === 0
    const aci = (yon === "sag" ? 0 : 180) + (ust ? -38 : 38) * (yon === "sag" ? 1 : -1)
    yapraklar += `<path transform="translate(${x(t)} ${o + (ust ? -1 : 1)}) rotate(${aci})" d="M0 0 Q3.5 -2.4 7.5 0 Q3.5 2.4 0 0Z" fill="${dal}" fill-opacity=".55" stroke="${dal}" stroke-width=".5"/>`
  }
  const p = yon === "sag" ? -en : en, h = H + 8
  // Perde: dış kutu rakam tarafından dışa açılır, iç kutu tersine kayarak dalı yerinde tutar
  return `<div class="vk-dc-svg" aria-hidden="true" style="position:absolute;left:0;top:${-o - 4}px;width:${en}px;height:${h}px;pointer-events:none">`
    + `<div class="vk-dc-perde" style="transform:translate3d(${p}px,0,0);width:${en}px;height:${h}px;overflow:hidden">`
    + `<div class="vk-dc-perde" style="transform:translate3d(${-p}px,0,0);width:${en}px;height:${h}px">`
    + `<svg width="${en}" height="${h}" viewBox="0 -4 ${en} ${h}" style="display:block;overflow:visible">`
    + `<path d="${d}" fill="none" stroke="${dal}" stroke-width="1.1" stroke-linecap="round"/>${yapraklar}`
    + `<circle cx="${x(en - 2)}" cy="${o}" r="2.1" fill="${dal}" fill-opacity=".8"/>`
    + `</svg></div></div></div>`
}

export default function DalliCizgi({ yon = "sag", renk, zemin, cizgi, style }) {
  const ref = useRef(null)
  const sonDeger = useRef(null)
  sonDeger.current = { renk, zemin, yon }
  useEffect(() => {
    const el = ref.current
    if (!el || azHareket()) return
    stilKur()
    let dal = null, anims = []
    const temizle = () => { anims.forEach(a => { calanlar.delete(a); try { a.cancel() } catch { /* yoksay */ } }); anims = []; if (dal) { dal.remove(); dal = null } }
    kayit.set(el, { atla: 0, oynat: (en) => {
      const v = sonDeger.current
      const kutu = document.createElement("div")
      kutu.innerHTML = dalSvg(Math.round(en), v.yon, dalPaleti(v.renk, v.zemin).dal)
      dal = kutu.firstChild
      el.appendChild(dal)
      try {
        const [dis, ic] = dal.querySelectorAll(".vk-dc-perde"), pp = v.yon === "sag" ? -Math.round(en) : Math.round(en)
        const acil = { duration: 900, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" }
        anims = [
          dis.animate([{ transform: `translate3d(${pp}px,0,0)` }, { transform: "translate3d(0,0,0)" }], acil),
          ic.animate([{ transform: `translate3d(${-pp}px,0,0)` }, { transform: "translate3d(0,0,0)" }], acil),
          dal.animate([{ opacity: 1 }, { opacity: 1, offset: 0.16 }, { opacity: 0 }], { duration: SURE, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" }),
        ]
        anims.forEach(a => { calanlar.add(a); a.onfinish = () => calanlar.delete(a) })
        // Perde açılınca iki kayan kutu düz hâle gelir (katmanları bırakılır); yalnız solma sürer
        anims[1].onfinish = () => {
          for (const a of anims.slice(0, 2)) { calanlar.delete(a); try { a.cancel() } catch { /* yoksay */ } }
          dis.style.transform = ic.style.transform = "none"
        }
        anims[2].onfinish = () => { temizle(); birak() }   // solma bitince dal kaldırılır
      } catch { temizle() }
    } })
    dinle(); planla()
    return () => { kayit.delete(el); temizle(); birak() }
  }, [])
  return <div ref={ref} style={{ flex: 1, height: "1px", position: "relative", background: cizgi, ...style }} />
}
