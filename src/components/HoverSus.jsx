/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* FARE SÜSLERİ (18 Aralık 2026) — yalnız fareli cihazlarda düğmelerin üzerine gelince
   beliren süsler: DalSarma (kenarı saran dal; halka biçimi yuvarlak düğmede), Filiz,
   HizbYildizi, KalemCizgisi, Kandil, SayfaKosesi, TezhipKose.
   Kullanım: süs bileşeni düğmenin İÇİNE konur; üst öğenin fare olaylarını kendisi dinler.
   Dokunmatik cihazda hiçbir şey çizilmez (maliyet yok). Üst öğe `position: static` ise
   relative yapılır. Dal yalnız ilk üzerine gelişte, düğmenin ölçüsüyle çizilir. */
import { useEffect, useRef, useState, useSyncExternalStore } from "react"

const SORGU = "(hover: hover) and (pointer: fine)"
const fareAbone = (f) => {
  if (typeof window === "undefined" || !window.matchMedia) return () => {}
  const m = window.matchMedia(SORGU)
  m.addEventListener?.("change", f)
  return () => m.removeEventListener?.("change", f)
}
const fareAnlik = () => typeof window !== "undefined" && !!window.matchMedia?.(SORGU).matches
export const useFare = () => useSyncExternalStore(fareAbone, fareAnlik, () => false)

const CICEK = "#c97b63"
const STIL = `
.vh { position: absolute; pointer-events: none; }
@media (prefers-reduced-motion: reduce) { .vh, .vh * { transition-duration: .01s !important; transition-delay: 0s !important } }

.vh-dal { overflow: visible }
.vh-dal .g { fill: none; stroke: var(--vh-a); stroke-width: 1.25; stroke-linecap: round; transition: stroke-dashoffset .3s ease-in }
.vh-dal[data-acik="1"] .g { stroke-dashoffset: 0 !important; transition: stroke-dashoffset var(--vh-s, .8s) cubic-bezier(.4,.1,.3,1) }
.vh-dal .y { fill: var(--vh-y); stroke: var(--vh-a); stroke-width: .5; transform: scale(0); transform-box: fill-box; transform-origin: 0% 50%; transition: transform .12s ease-in }
.vh-dal[data-acik="1"] .y { transform: scale(1); transition: transform .3s cubic-bezier(.3,1.6,.5,1) var(--g) }
.vh-dal .c { transform: scale(0); transform-box: fill-box; transform-origin: center; transition: transform .12s }
.vh-dal[data-acik="1"] .c { transform: scale(1) rotate(40deg); transition: transform .45s cubic-bezier(.3,1.6,.5,1) var(--vh-s, .8s) }

.vh-filiz { top: 50%; width: 30px; height: 30px; overflow: visible }
.vh-filiz.sol { right: 100%; transform: translateY(-50%) }
.vh-filiz.sag { left: 100%; transform: translateY(-50%) scaleX(-1) }
.vh-filiz .k { fill: none; stroke: var(--vh-a); stroke-width: 1.3; stroke-linecap: round; stroke-dasharray: 60; stroke-dashoffset: 60; transition: stroke-dashoffset .25s ease-in }
.vh-filiz .y { fill: var(--vh-y); transform: scale(0); transform-box: fill-box; transform-origin: 100% 100%; transition: transform .15s }
[data-acik="1"] > .vh-filiz .k { stroke-dashoffset: 0; transition: stroke-dashoffset .55s ease-out }
[data-acik="1"] > .vh-filiz .y { transform: scale(1); transition: transform .35s cubic-bezier(.3,1.6,.5,1) .45s }
.vh-filiz-kap { position: absolute; inset: 0; pointer-events: none }

.vh-yildiz { overflow: visible; transform: rotate(-60deg) scale(.55); opacity: 0; transition: transform .3s ease-in, opacity .2s }
.vh-yildiz rect { fill: none; stroke: var(--vh-a); stroke-width: 1.1 }
.vh-yildiz circle { fill: var(--vh-a) }
.vh-yildiz[data-acik="1"] { transform: none; opacity: 1; transition: transform .6s cubic-bezier(.2,1.3,.4,1), opacity .25s }

.vh-kalem { left: 16%; right: 16%; bottom: 3px; height: 5px; clip-path: inset(0 100% 0 0); transition: clip-path .2s ease-in }
.vh-kalem path { fill: var(--vh-a) }
.vh-kalem[data-acik="1"] { clip-path: inset(0 0 0 0); transition: clip-path .5s cubic-bezier(.5,0,.2,1) .05s }

.vh-kandil { inset: -1px; border-radius: inherit; opacity: 0; transition: opacity .3s }
.vh-kandil::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px;
  background: radial-gradient(80px circle at var(--vh-x, 50%) var(--vh-y2, 50%), var(--vh-a), transparent 70%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude }
.vh-kandil::after { content: ""; position: absolute; inset: 1px; border-radius: inherit;
  background: radial-gradient(70px circle at var(--vh-x, 50%) var(--vh-y2, 50%), color-mix(in srgb, var(--vh-a) 14%, transparent), transparent 70%) }
.vh-kandil[data-acik="1"] { opacity: 1 }

.vh-kose { right: 0; top: 0; width: 0; height: 0; border-bottom-left-radius: 4px;
  background: linear-gradient(225deg, var(--vh-z) 50%, color-mix(in srgb, var(--vh-a) 45%, var(--vh-z)) 50%);
  box-shadow: -2px 2px 4px rgba(0,0,0,.25); transition: width .2s, height .2s }
.vh-kose[data-acik="1"] { width: 14px; height: 14px; transition: width .35s cubic-bezier(.3,1.5,.5,1), height .35s cubic-bezier(.3,1.5,.5,1) }

.vh-tezhip { inset: calc(-1 * var(--vh-bw, 0px)) }
.vh-tezhip > span { position: absolute; width: 8px; height: 8px; border: 1px solid var(--vh-a); opacity: 0; transition: width .2s, height .2s, opacity .2s }
.vh-tezhip > .a { left: -4px; top: -4px; border-right: 0; border-bottom: 0 }
.vh-tezhip > .b { right: -4px; top: -4px; border-left: 0; border-bottom: 0 }
.vh-tezhip > .c { left: -4px; bottom: -4px; border-right: 0; border-top: 0 }
.vh-tezhip > .d { right: -4px; bottom: -4px; border-left: 0; border-top: 0 }
.vh-tezhip i { position: absolute; width: 5px; height: 5px; background: var(--vh-a); transform: rotate(45deg) scale(0); transition: transform .2s }
.vh-tezhip .a i { left: -3px; top: -3px } .vh-tezhip .b i { right: -3px; top: -3px } .vh-tezhip .c i { left: -3px; bottom: -3px } .vh-tezhip .d i { right: -3px; bottom: -3px }
.vh-tezhip[data-acik="1"] > span { width: calc(50% + 4px); height: calc(50% + 4px); opacity: 1; transition: width .45s cubic-bezier(.5,0,.2,1), height .45s cubic-bezier(.5,0,.2,1), opacity .15s }
.vh-tezhip[data-acik="1"] i { transform: rotate(45deg) scale(1); transition: transform .3s cubic-bezier(.3,1.6,.5,1) .35s }
`
let stilEklendi = false
function stilEkle() {
  if (stilEklendi || typeof document === "undefined") return
  stilEklendi = true
  const s = document.createElement("style")
  s.id = "vukuf-fare-susleri"
  s.textContent = STIL
  document.head.appendChild(s)
}

const renkler = (renk, yaprak) => ({ "--vh-a": renk, "--vh-y": yaprak || `color-mix(in srgb, ${renk} 78%, #6b5a2e)` })

// Üst öğenin fare olayları → süs öğesinde data-acik; hareket: fare konumu CSS değişkeninde
// kademe 2: olaylar bir üstteki öğeden dinlenir (ör. yazının altındaki çizgi, satırın tamamına gelince)
function useUst(ref, { hareket = false, girince, kademe = 1 } = {}) {
  useEffect(() => {
    const el = ref.current
    let ust = el?.parentElement
    if (!el || !ust) return
    if (getComputedStyle(ust).position === "static") ust.style.position = "relative"
    if (kademe === 2 && ust.parentElement) ust = ust.parentElement
    let kare = 0
    const gir = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return
      const hazir = girince ? girince(el, ust) : true
      cancelAnimationFrame(kare)
      // Yeni çizildiyse başlangıç hâli bir kare boyansın, geçiş ondan sonra başlasın
      if (hazir === "yeni") kare = requestAnimationFrame(() => { kare = requestAnimationFrame(() => el.setAttribute("data-acik", "1")) })
      else el.setAttribute("data-acik", "1")
    }
    const cik = () => { cancelAnimationFrame(kare); el.removeAttribute("data-acik") }
    const oynat = (e) => {
      const r = ust.getBoundingClientRect()
      el.style.setProperty("--vh-x", `${e.clientX - r.left}px`)
      el.style.setProperty("--vh-y2", `${e.clientY - r.top}px`)
    }
    ust.addEventListener("pointerenter", gir)
    ust.addEventListener("pointerleave", cik)
    if (hareket) ust.addEventListener("pointermove", oynat)
    return () => {
      cancelAnimationFrame(kare)
      ust.removeEventListener("pointerenter", gir)
      ust.removeEventListener("pointerleave", cik)
      ust.removeEventListener("pointermove", oynat)
    }
  }, [ref, hareket, girince, kademe])
}

/* ── DAL SARMASI ──────────────────────────────────────────────────────────── */
const NS = "http://www.w3.org/2000/svg"
const YAPRAK = "M0,0 C2.5,-3 7,-3.4 9,0 C7,3.4 2.5,3 0,0Z"
function cevreYolu(w, h, r, o) {         // yuvarlak köşeli dikdörtgen, alt ortadan başlar
  const x0 = -o, y0 = -o, x1 = w + o, y1 = h + o, R = Math.min(r + o, (h + 2 * o) / 2, (w + 2 * o) / 2)
  return `M${w / 2},${y1} L${x0 + R},${y1} A${R},${R} 0 0 1 ${x0},${y1 - R} L${x0},${y0 + R} A${R},${R} 0 0 1 ${x0 + R},${y0} L${x1 - R},${y0} A${R},${R} 0 0 1 ${x1},${y0 + R} L${x1},${y1 - R} A${R},${R} 0 0 1 ${x1 - R},${y1} Z`
}
function dalCiz(svg, ust, { pay: o, sure }) {
  const w = ust.offsetWidth, h = ust.offsetHeight
  const anahtar = `${w}x${h}`
  if (svg.dataset.olcu === anahtar) return false
  svg.dataset.olcu = anahtar
  while (svg.firstChild) svg.firstChild.remove()
  const PAY = o + 9
  const r = parseFloat(getComputedStyle(ust).borderTopLeftRadius) || 0
  const bt = parseFloat(getComputedStyle(ust).borderTopWidth) || 0
  svg.setAttribute("width", w + 2 * PAY); svg.setAttribute("height", h + 2 * PAY)
  svg.setAttribute("viewBox", `${-PAY} ${-PAY} ${w + 2 * PAY} ${h + 2 * PAY}`)
  svg.style.left = svg.style.top = `${-PAY - bt}px`
  const taban = document.createElementNS(NS, "path")
  taban.setAttribute("d", cevreYolu(w, h, r, o))
  svg.appendChild(taban)
  const L = taban.getTotalLength(), A = Math.min(1.5, o * 0.35), DALGA = 17
  const nokta = (s) => {
    const p = taban.getPointAtLength(((s % L) + L) % L), q = taban.getPointAtLength((((s + 0.5) % L) + L) % L)
    const tx = q.x - p.x, ty = q.y - p.y, n = Math.hypot(tx, ty) || 1
    const d = A * Math.sin((2 * Math.PI * s) / DALGA)
    return { x: p.x - (ty / n) * d, y: p.y + (tx / n) * d, a: Math.atan2(ty, tx) * 180 / Math.PI }
  }
  const yarim = L / 2, kesir = []
  ;[1, -1].forEach((yon) => {
    let d = ""
    for (let s = 0; s <= yarim; s += 2) { const p = nokta(yon * s); d += `${s ? " L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}` }
    const g = document.createElementNS(NS, "path"); g.setAttribute("class", "g"); g.setAttribute("d", d)
    svg.appendChild(g)
    const gl = g.getTotalLength(); g.style.strokeDasharray = gl; g.style.strokeDashoffset = gl
    let i = 0
    for (let s = 11; s < yarim - 6; s += 19 + (i % 2) * 4, i++) {
      const p = nokta(yon * s), aci = p.a + (yon > 0 ? 0 : 180) + (i % 2 ? 48 : -48)
      kesir.push(`<g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${aci.toFixed(0)}) scale(${(0.72 + (i % 3) * 0.12).toFixed(2)})"><path class="y" d="${YAPRAK}" style="--g:${Math.round((s / yarim) * sure * 0.85)}ms"/></g>`)
    }
  })
  taban.remove()
  const u = nokta(yarim)
  let c = `<g class="c">`
  for (let j = 0; j < 5; j++) { const a = j * 72 * Math.PI / 180; c += `<circle cx="${(u.x + Math.cos(a) * 2.1).toFixed(1)}" cy="${(u.y + Math.sin(a) * 2.1).toFixed(1)}" r="1.5" fill="${CICEK}"/>` }
  c += `<circle cx="${u.x.toFixed(1)}" cy="${u.y.toFixed(1)}" r="1.1" fill="var(--vh-a)"/></g>`
  svg.insertAdjacentHTML("beforeend", kesir.join("") + c)
  return true
}

function DalSarmaIc({ renk, yaprak, pay, sure }) {
  const ref = useRef(null)
  const [girince] = useState(() => (el, ust) => (dalCiz(el, ust, { pay, sure }) ? "yeni" : true))
  useUst(ref, { girince })
  return <svg ref={ref} className="vh vh-dal" aria-hidden="true" style={{ ...renkler(renk, yaprak), "--vh-s": `${sure}ms` }} />
}
/** Kenarı saran dal. pay: kenardan uzaklık (px). Yuvarlak düğmede kendiliğinden halka olur. */
export function DalSarma({ renk, yaprak, pay = 5, sure = 800 }) {
  const fare = useFare()
  useEffect(stilEkle, [])
  return fare ? <DalSarmaIc renk={renk} yaprak={yaprak} pay={pay} sure={sure} /> : null
}

/* ── FİLİZ ────────────────────────────────────────────────────────────────── */
const FILIZ = `<path class="k" d="M0,0 C-7,0 -13,-4 -14,-10 C-15,-14 -10,-16 -8,-12 C-7,-10 -9,-8 -11,-9"/><path class="y" d="M-14,-10 C-20,-11 -24,-6 -22,-2 C-18,-3 -15,-6 -14,-10Z"/>`
function FilizIc({ renk, sol, sag }) {
  const ref = useRef(null)
  useUst(ref)
  return (
    <span ref={ref} className="vh-filiz-kap" aria-hidden="true" style={renkler(renk)}>
      {sol && <svg className="vh vh-filiz sol" viewBox="-30 -15 30 30" dangerouslySetInnerHTML={{ __html: FILIZ }} />}
      {sag && <svg className="vh vh-filiz sag" viewBox="-30 -15 30 30" dangerouslySetInnerHTML={{ __html: FILIZ }} />}
    </span>
  )
}
/** Düğmenin uçlarından kıvrılan filiz (sol / sag ayrı kapatılabilir). */
export function Filiz({ renk, sol = true, sag = true }) {
  const fare = useFare()
  useEffect(stilEkle, [])
  return fare ? <FilizIc renk={renk} sol={sol} sag={sag} /> : null
}

/* ── HİZB YILDIZI ─────────────────────────────────────────────────────────── */
/* Ölçü (19 Aralık 2026): yıldızın düz karesi düğmenin büyük kenarı (+pay) kadar olur, döndürülmüş
   karenin uçları dışarı taşar. Eskiden SVG düğmeye `inset` ile oturuyordu; düz kare düğmenin
   2/3'ü kadar kalıyor ve dikdörtgen düğmede kaymış görünüyordu. */
function yildizOlcu(el, ust, pay) {
  const w = ust.offsetWidth, h = ust.offsetHeight
  const anahtar = `${w}x${h}`
  if (el.dataset.olcu === anahtar) return
  el.dataset.olcu = anahtar
  const bt = parseFloat(getComputedStyle(ust).borderTopWidth) || 0
  const bl = parseFloat(getComputedStyle(ust).borderLeftWidth) || 0
  const s = (Math.max(w, h) + 2 * pay) * 64 / 42
  el.style.width = el.style.height = `${s}px`
  el.style.left = `${(w - s) / 2 - bl}px`
  el.style.top = `${(h - s) / 2 - bt}px`
}
function YildizIc({ renk, pay }) {
  const ref = useRef(null)
  const [girince] = useState(() => (el, ust) => { yildizOlcu(el, ust, pay); return true })
  useUst(ref, { girince })
  const u = [[0, -30], [0, 30], [-30, 0], [30, 0], [-21, -21], [21, -21], [-21, 21], [21, 21]]
  return (
    <svg ref={ref} className="vh vh-yildiz" viewBox="-32 -32 64 64" aria-hidden="true" style={renkler(renk)}>
      <rect x="-21" y="-21" width="42" height="42" />
      <rect x="-21" y="-21" width="42" height="42" transform="rotate(45)" />
      {u.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" />)}
    </svg>
  )
}
/** Simge düğmesinin arkasında dönerek açılan sekiz köşeli yıldız. pay: düğme dışına taşma (px). */
export function HizbYildizi({ renk, pay = 8 }) {
  const fare = useFare()
  useEffect(stilEkle, [])
  return fare ? <YildizIc renk={renk} pay={pay} /> : null
}

/* ── KALEM ÇİZGİSİ ────────────────────────────────────────────────────────── */
function KalemIc({ renk, stil, kademe }) {
  const ref = useRef(null)
  useUst(ref, { kademe })
  return (
    <svg ref={ref} className="vh vh-kalem" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true" style={{ ...renkler(renk), ...stil }}>
      <path d="M0,4 C20,2.2 45,1.6 70,2 C85,2.3 95,3 100,3.4 C92,4.4 70,4.6 45,4.8 C25,5 10,5 0,4Z" />
    </svg>
  )
}
/** Yazının altına kalemle çekilmiş gibi, uçları incelen çizgi. stil: konum (left/right/bottom).
    kademe 2: yazıyı saran öğenin içine konur, satırın tamamına gelince çizilir. */
export function KalemCizgisi({ renk, stil, kademe = 1 }) {
  const fare = useFare()
  useEffect(stilEkle, [])
  return fare ? <KalemIc renk={renk} stil={stil} kademe={kademe} /> : null
}

/* ── KANDİL ───────────────────────────────────────────────────────────────── */
function KandilIc({ renk }) {
  const ref = useRef(null)
  useUst(ref, { hareket: true })
  return <span ref={ref} className="vh vh-kandil" aria-hidden="true" style={renkler(renk)} />
}
/** Kenarda fareyi izleyen ışık, içte hafif aydınlık. */
export function Kandil({ renk }) {
  const fare = useFare()
  useEffect(stilEkle, [])
  return fare ? <KandilIc renk={renk} /> : null
}

/* ── SAYFA KÖŞESİ ─────────────────────────────────────────────────────────── */
function KoseIc({ renk, zemin }) {
  const ref = useRef(null)
  useUst(ref)
  return <span ref={ref} className="vh vh-kose" aria-hidden="true" style={{ ...renkler(renk), "--vh-z": zemin }} />
}
/** Sağ üst köşesi kitap sayfası gibi kıvrılır. zemin: köşenin ardında görünen renk. */
export function SayfaKosesi({ renk, zemin }) {
  const fare = useFare()
  useEffect(stilEkle, [])
  return fare ? <KoseIc renk={renk} zemin={zemin} /> : null
}

/* ── TEZHİP ÇERÇEVE ───────────────────────────────────────────────────────── */
function TezhipIc({ renk }) {
  const ref = useRef(null)
  useUst(ref)
  return (
    <span ref={ref} className="vh vh-tezhip" aria-hidden="true" style={renkler(renk)}>
      <span className="a"><i /></span><span className="b"><i /></span><span className="c"><i /></span><span className="d"><i /></span>
    </span>
  )
}
/** Köşelerden açılıp birleşen ince çerçeve, köşelerde baklava. */
export function TezhipKose({ renk }) {
  const fare = useFare()
  useEffect(stilEkle, [])
  return fare ? <TezhipIc renk={renk} /> : null
}

/* ── SÜS DAĞITICI ─────────────────────────────────────────────────────────────
   Bir kapsayıcıdaki bütün düğmelere süs: her düğmeye ayrı bileşen koymak yerine kapsayıcının
   içine bir kez konur; fare hangi düğmeye gelirse süs o an o düğmeye eklenir (bir kez).
   Yalnız simgeli, kareye yakın düğmede hizb yıldızı; yazısı olan ya da dikdörtgen düğmede
   kutuyu köşelerinden saran tezhip çerçeve (yıldız dikdörtgeni doğru kaplamıyor). Zaten süsü olan,
   devre dışı, çok geniş ya da data-sus="yok" taşıyan düğmeler atlanır.
   React düğmenin yazısını yenilerken eklenen süsü silebilir; o zaman yeniden eklenir. */
const YILDIZ_HTML = `<rect x="-21" y="-21" width="42" height="42"/><rect x="-21" y="-21" width="42" height="42" transform="rotate(45)"/>${[[0, -30], [0, 30], [-30, 0], [30, 0], [-21, -21], [21, -21], [-21, 21], [21, 21]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join("")}`
const TEZHIP_HTML = `<span class="a"><i></i></span><span class="b"><i></i></span><span class="c"><i></i></span><span class="d"><i></i></span>`
function susEkle(btn, renk, pay) {
  let el = btn.querySelector(":scope > [data-vh-el]")
  if (el) { if (el.classList.contains("vh-yildiz")) yildizOlcu(el, btn, pay); return el }
  if (getComputedStyle(btn).position === "static") btn.style.position = "relative"
  const w = btn.offsetWidth, h = btn.offsetHeight, oran = w / Math.max(1, h)
  const yaziVar = /[\p{L}\p{N}]/u.test(btn.textContent || "")
  if (!yaziVar && oran > 0.75 && oran < 1.34) {
    el = document.createElementNS(NS, "svg")
    el.setAttribute("class", "vh vh-yildiz"); el.setAttribute("viewBox", "-32 -32 64 64"); el.setAttribute("aria-hidden", "true")
    el.innerHTML = YILDIZ_HTML
    yildizOlcu(el, btn, pay)
  } else {
    el = document.createElement("span")
    el.className = "vh vh-tezhip"; el.setAttribute("aria-hidden", "true")
    el.style.setProperty("--vh-bw", `${parseFloat(getComputedStyle(btn).borderTopWidth) || 0}px`)
    el.innerHTML = TEZHIP_HTML
  }
  el.setAttribute("data-vh-el", "")
  el.style.setProperty("--vh-a", renk)
  btn.appendChild(el)
  return el
}
function DagiticiIc({ renk, pay, enGenis }) {
  const ref = useRef(null)
  const renkRef = useRef(renk)
  renkRef.current = renk
  useEffect(() => {
    const kap = ref.current?.parentElement
    if (!kap) return
    let acik = null, kare = 0
    const kapat = () => { cancelAnimationFrame(kare); if (acik) { acik.removeAttribute("data-acik"); acik = null } }
    const uygun = (b) => b && kap.contains(b) && !b.disabled && b.dataset.sus !== "yok"
      && !b.querySelector(":scope > .vh:not([data-vh-el]), :scope > .vh-filiz-kap") && b.offsetWidth <= enGenis
    const ustune = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return
      const b = e.target.closest?.("button, [role='button']")
      if (!uygun(b)) { if (!b) kapat(); return }
      const yeniMi = !b.querySelector(":scope > [data-vh-el]")
      const el = susEkle(b, renkRef.current, pay)
      if (el === acik) return
      kapat()
      acik = el
      if (yeniMi) kare = requestAnimationFrame(() => { kare = requestAnimationFrame(() => el.setAttribute("data-acik", "1")) })
      else el.setAttribute("data-acik", "1")
    }
    const disari = (e) => {
      if (!acik) return
      const b = acik.parentElement
      if (b && e.relatedTarget && b.contains(e.relatedTarget)) return
      if (b && e.target && !b.contains(e.target)) return
      kapat()
    }
    kap.addEventListener("pointerover", ustune)
    kap.addEventListener("pointerout", disari)
    kap.addEventListener("pointerleave", kapat)
    return () => {
      kapat()
      kap.removeEventListener("pointerover", ustune)
      kap.removeEventListener("pointerout", disari)
      kap.removeEventListener("pointerleave", kapat)
    }
  }, [pay, enGenis])
  return <span ref={ref} hidden aria-hidden="true" />
}
/** Kapsayıcının içine konur; içindeki düğmelere fareyle gelince süs ekler. */
export function SusDagitici({ renk, pay = 4, enGenis = 280 }) {
  const fare = useFare()
  useEffect(stilEkle, [])
  return fare ? <DagiticiIc renk={renk} pay={pay} enGenis={enGenis} /> : null
}
