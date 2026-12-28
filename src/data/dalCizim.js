/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — UZAYAN DAL ÇİZİMİ (sayfa menüleri)
   src/data/dalCizim.js

   28 Aralık 2026 — sayfa menülerinde (yan menü, alt/sol çubuk) seçili sayfayı saran ve
   sayfa değişince yenisine uzanan dal. SVG doğrudan çizilir (React dışında): her geçiş
   kısa ömürlü yollar ve yapraklar üretir, bitince kaldırılır.
   Renkler SVG köküne verilen CSS değişkenlerinden (dalRenkleri): --odun, --odun2,
   --yaprak1, --yaprak2, --damar.
   ═══════════════════════════════════════════════════════════════════════════ */
import { karis } from "./okunanDal"

const NS = "http://www.w3.org/2000/svg"
// Animasyon hızı: normalden biraz yavaş (süreler / HIZ)
export const DAL_HIZ = 0.8
export const hareketAz = () => { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches } catch { return false } }

const parlaklik = (hex) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || "")
  if (!m) return 1
  const n = parseInt(m[1], 16)
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
}
export const koyuTema = (theme) => parlaklik(theme.background) < 0.45
/** SVG kökünün style'ına yazılacak renk değişkenleri */
export function dalRenkleri(theme) {
  const koyu = koyuTema(theme)
  return {
    "--odun": koyu ? karis(theme.accent, theme.text, 60) : karis(theme.accent, theme.text, 45),
    "--odun2": karis(theme.accent, theme.background, koyu ? 80 : 65),
    "--yaprak1": koyu ? "#8fae5a" : "#7f9a44",
    "--yaprak2": koyu ? "#5f7d34" : "#55702c",
    "--damar": koyu ? "#c8dba0" : "#d9e6b8",
  }
}
/** Tek seferlik CSS (dal sınıfları); bileşenler stil etiketine koyar */
export const DAL_CSS = `
.vk-dal .govde { fill: none; stroke: var(--odun); stroke-linecap: round; stroke-linejoin: round; }
.vk-dal .parlak { fill: none; stroke: var(--odun2); stroke-linecap: round; stroke-linejoin: round; opacity: .75; }
.vk-dal .yaprak path.y { fill: url(#vkYaprakRenk); }
.vk-dal .yaprak path.d { fill: none; stroke: var(--damar); stroke-width: .5; opacity: .8; }
.vk-dal .tomurcuk { fill: var(--vk-ac); opacity: .85; }`

export function tohum(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 } }
export const yol = (n) => "M" + n.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L")
export function el(ad, nit, ana) {
  const e = document.createElementNS(NS, ad)
  for (const k in nit) e.setAttribute(k, nit[k])
  if (ana) ana.appendChild(e)
  return e
}
/** Yaprak dolgusu için gradyan (SVG başına bir kez) */
export function yaprakTanimi(svg) {
  if (svg.querySelector("#vkYaprakRenk")) return
  const defs = el("defs", {}, svg)
  const g = el("linearGradient", { id: "vkYaprakRenk", x1: 0, y1: 0, x2: 1, y2: 1 }, defs)
  el("stop", { offset: 0, "stop-color": "var(--yaprak1)" }, g)
  el("stop", { offset: 1, "stop-color": "var(--yaprak2)" }, g)
}
/** Dal: koyu gövde + ince açık damar (kabuk hissi) */
export function dalCiz(ana, d, kalin) {
  const g = el("g", {}, ana)
  const a = el("path", { d, class: "govde", "stroke-width": kalin }, g)
  const b = el("path", { d, class: "parlak", "stroke-width": kalin * 0.38, transform: `translate(${-kalin * 0.18} ${-kalin * 0.18})` }, g)
  return { g, yollar: [a, b], uzunluk: a.getTotalLength() }
}
export function yaprak(ana, x, y, aci, boy) {
  const g = el("g", { class: "yaprak", transform: `translate(${x} ${y}) rotate(${aci})` }, ana)
  const ic = el("g", {}, g)
  el("path", { class: "y", d: `M0 0C${boy * .25} ${-boy * .42} ${boy * .72} ${-boy * .38} ${boy} 0C${boy * .72} ${boy * .38} ${boy * .25} ${boy * .42} 0 0Z` }, ic)
  el("path", { class: "d", d: `M${boy * .08} 0L${boy * .86} 0` }, ic)
  return ic
}
const sure = (ms) => ms / DAL_HIZ
export function filizle(ic, gecikme, ms = 320) {
  if (hareketAz()) return null
  ic.style.transform = "scale(0)"
  return ic.animate([{ transform: "scale(0) rotate(-25deg)" }, { transform: "scale(1.15) rotate(6deg)", offset: .7 }, { transform: "scale(1) rotate(0)" }],
    { duration: sure(ms), delay: sure(gecikme), easing: "ease-out", fill: "forwards" })
}
export function buyut(yollar, uzunluk, ms, gecikme = 0, ters = false) {
  if (hareketAz()) { if (ters) yollar.forEach(p => { p.style.opacity = 0 }); return [] }
  return yollar.map(p => {
    p.style.strokeDasharray = uzunluk
    const a = [{ strokeDashoffset: uzunluk }, { strokeDashoffset: 0 }]
    return p.animate(ters ? a.reverse() : a, { duration: sure(ms), delay: sure(gecikme), easing: "cubic-bezier(.45,.05,.35,1)", fill: "both" })
  })
}
/** Bir yolu eşit aralıklı noktalara böler (ölçü için SVG'ye geçici eklenir) */
export function noktalar(svg, d, adim = 3) {
  const p = el("path", { d }, svg), L = p.getTotalLength(), n = []
  for (let s = 0; s <= L; s += adim) { const q = p.getPointAtLength(s); n.push([q.x, q.y]) }
  p.remove()
  return n
}
/** Normal yönünde dalga: elle çizilmiş gibi */
export function dalgala(n, genlik, dalgaBoyu) {
  return n.map((p, i) => {
    const a = n[Math.max(0, i - 1)], b = n[Math.min(n.length - 1, i + 1)]
    const tx = b[0] - a[0], ty = b[1] - a[1], u = Math.hypot(tx, ty) || 1
    const w = Math.sin(i * 3 / dalgaBoyu * Math.PI * 2) * genlik + Math.sin(i * 3 / (dalgaBoyu * 2.7) * Math.PI * 2) * genlik * .5
    return [p[0] - ty / u * w, p[1] + tx / u * w]
  })
}
/** Yuvarlak köşeli dikdörtgen yolu */
export function yuvarlakDikdortgen(x, y, w, h, r) {
  return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`
}

/** Seçili öğeyi saran halka: n noktaları boyunca uzar, yapraklar ve tomurcuk açılır */
export function halkaKur(kap, n, gecikme, kalin, tohumNo, buyusun = true) {
  const g = el("g", {}, kap), d = dalCiz(g, yol(n), kalin), ms = 540
  if (buyusun) buyut(d.yollar, d.uzunluk, ms, gecikme)
  const rnd = tohum(tohumNo), yapraklar = []
  ;[.12, .32, .5, .7, .9].forEach((f, k) => {
    const j = Math.floor(f * (n.length - 2)), p = n[j], q = n[j + 1]
    if (!p || !q) return
    const teget = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI
    const y = yaprak(g, p[0], p[1], teget + (k % 2 ? 40 : 220) + rnd() * 15, 6.5 + rnd() * 2)
    yapraklar.push(y)
    if (buyusun) filizle(y, gecikme + f * ms + 60)
  })
  const tp = n[Math.floor(n.length * .45)]
  const tom = el("circle", { cx: tp[0], cy: tp[1], r: 2.2, class: "tomurcuk" }, g)
  tom.style.transformBox = "fill-box"; tom.style.transformOrigin = "center"
  if (buyusun && !hareketAz()) tom.animate([{ transform: "scale(0)" }, { transform: "scale(1)" }], { duration: sure(280), delay: sure(gecikme + ms * .5), fill: "backwards" })
  return { g, d, yapraklar, tom }
}
/** Eski halka: yapraklar kapanır, dal geri çekilir, sonra silinir */
export function halkaSok(h, hizli) {
  if (!h) return
  if (hareketAz()) { h.g.remove(); return }
  h.yapraklar.forEach((y, k) => y.animate([{ transform: "scale(1)" }, { transform: "scale(0) rotate(30deg)" }], { duration: sure(200), delay: sure(k * 20), fill: "forwards" }))
  h.tom.remove()
  const a = buyut(h.d.yollar, h.d.uzunluk, hizli ? 200 : 340, 40, true)
  if (a[0]) a[0].finished.then(() => h.g.remove(), () => h.g.remove())
  else h.g.remove()
}
/** Eski halkadan yeni halkaya filiz: uzar, yol boyunca yaprak açar, halka sarınca kökünden çekilir.
    Dönen değer: filizin yeni halkaya varma süresi (ms, HIZ uygulanmadan) */
export function filizUzat(kap, n, tohumNo, dikey) {
  if (hareketAz()) return 0
  const f = dalCiz(kap, yol(n), 1.4), ms = Math.min(520, 200 + f.uzunluk * 1.2)
  buyut(f.yollar, f.uzunluk, ms, 60)
  const rnd = tohum(tohumNo), dok = []
  for (let s = 22; s < f.uzunluk - 14; s += 30 + rnd() * 10) {
    const j = Math.min(n.length - 2, Math.floor(s / f.uzunluk * (n.length - 1))), p = n[j], q = n[j + 1]
    const teget = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI
    const y = yaprak(kap, p[0], p[1], teget + (rnd() < .5 ? 55 : -55) + (rnd() < .5 ? 180 : 0), 4.5)
    filizle(y, 60 + s / f.uzunluk * ms, 220)
    dok.push(y)
  }
  const cek = 60 + ms + 360
  f.yollar.forEach(p => p.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -f.uzunluk }], { duration: sure(400), delay: sure(cek), easing: "ease-in", fill: "forwards" }))
  dok.forEach((y, k) => y.animate([{ transform: "scale(1)", opacity: 1 }, { transform: `translate(${dikey ? -4 : 0}px,6px) scale(.4) rotate(60deg)`, opacity: 0 }], { duration: sure(300), delay: sure(cek + k * 50), fill: "forwards" }))
  setTimeout(() => { f.g.remove(); dok.forEach(y => y.parentNode && y.parentNode.remove()) }, sure(cek + 700))
  return 60 + ms - 30
}
/** Kutunun kenarını saran dal (çubuk çerçevesi): yer yer yaprak ve kıvrık sürgün.
    olcek: dal, yaprak ve aralıklar bu oranla küçülür (sürüklenen satırın minik dalı 0,5) */
export function cerceveCiz(kap, svg, w, h, buyusun, { olcek: k = 1, r: yr, ms = 1100, tohumNo = 7 } = {}) {
  kap.innerHTML = ""
  const i0 = 3 * k
  const r = Math.max(2, Math.min(yr ?? Math.min(w, h) / 2 - i0, Math.min(w, h) / 2 - i0))
  const n = dalgala(noktalar(svg, yuvarlakDikdortgen(i0, i0, w - 2 * i0, h - 2 * i0, r), Math.max(1.5, 3 * k)), 1.1 * k, 26 * k)
  const adimPx = Math.max(1.5, 3 * k)
  const ana = dalCiz(kap, yol(n) + "Z", 2.6 * k)
  const rnd = tohum(tohumNo), toplam = n.length * adimPx
  if (buyusun) buyut(ana.yollar, ana.uzunluk, ms)
  for (let s = 14 * k; s < toplam - 6 * k; s += (30 + rnd() * 16) * k) {
    const i = Math.floor(s / adimPx), p = n[i], q = n[Math.min(n.length - 1, i + 2)]
    if (!p || !q) continue
    const teget = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI
    const dis = rnd() < .62, gec = buyusun ? s / toplam * ms * .9 + 80 : 0
    if (rnd() < .28) {
      const yon = dis ? -1 : 1, a = (teget + yon * 50) * Math.PI / 180, ux = p[0] + Math.cos(a) * 9 * k, uy = p[1] + Math.sin(a) * 9 * k
      const sg = dalCiz(kap, `M${p[0]} ${p[1]}Q${p[0] + Math.cos(a - yon * .6) * 6 * k} ${p[1] + Math.sin(a - yon * .6) * 6 * k} ${ux} ${uy}`, 1.2 * k)
      if (buyusun) buyut(sg.yollar, sg.uzunluk, 260, gec)
      const y = yaprak(kap, ux, uy, teget + yon * 70, (7 + rnd() * 2) * k)
      if (buyusun) filizle(y, gec + 200)
    } else {
      const y = yaprak(kap, p[0], p[1], teget + (dis ? -1 : 1) * (40 + rnd() * 25), (6 + rnd() * 3) * k)
      if (buyusun) filizle(y, gec)
    }
  }
}
/** Kesik dal çerçeve: kenar boyunca kısa, hafif kavisli dal parçaları (kesik çizgi yerine), yer yer
    ucunda minik yaprak. olcek: kalınlık ve yaprak boyu; parca / bosluk: parça ve ara uzunluğu (px) */
export function kesikDalCiz(kap, svg, w, h, { olcek: k = 1, r, parca = 13, bosluk = 6, tohumNo = 3, buyusun = false } = {}) {
  kap.innerHTML = ""
  const i0 = 2 * k + 1, adim = 1.5
  const rr = Math.max(2, Math.min(r ?? Math.min(w, h) / 2 - i0, Math.min(w, h) / 2 - i0))
  const n = noktalar(svg, yuvarlakDikdortgen(i0, i0, w - 2 * i0, h - 2 * i0, rr), adim)
  const rnd = tohum(tohumNo), toplam = n.length * adim
  let s = rnd() * bosluk, j = 0
  while (s < toplam - 4) {
    const L = parca * (0.8 + rnd() * 0.4)
    const a = Math.floor(s / adim), b = Math.min(n.length - 1, Math.floor((s + L) / adim))
    if (b - a < 2) break
    const parcaN = n.slice(a, b + 1), egri = (rnd() - 0.5) * 1.8 * k
    const p = parcaN.map((q, i) => {
      const o = parcaN[Math.max(0, i - 1)], z = parcaN[Math.min(parcaN.length - 1, i + 1)]
      const tx = z[0] - o[0], ty = z[1] - o[1], u = Math.hypot(tx, ty) || 1, m = Math.sin(i / (parcaN.length - 1) * Math.PI) * egri
      return [q[0] - ty / u * m, q[1] + tx / u * m]
    })
    const d = dalCiz(kap, yol(p), 1.3 * k)
    if (buyusun) buyut(d.yollar, d.uzunluk, 260, j * 22)
    if (j % 2 === 0) {
      const u = p[p.length - 1], o = p[p.length - 2]
      const teget = Math.atan2(u[1] - o[1], u[0] - o[0]) * 180 / Math.PI
      const y = yaprak(kap, u[0], u[1], teget + (j % 4 === 0 ? -38 : 38), 4.2 * k)
      if (buyusun) filizle(y, j * 22 + 180, 240)
    }
    s += L + bosluk * (0.8 + rnd() * 0.4)
    j++
  }
}
