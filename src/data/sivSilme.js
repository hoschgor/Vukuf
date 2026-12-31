/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — SAKIZ SİLME ANİMASYONU
   src/data/sivSilme.js

   Silinen satırın içinde tema renginde bir sakız iki uca çekilir: hacmi sabit olduğundan uzadıkça incelir,
   ortadan kopar, uçlara toplanırken satır kapanır ve asıl silme (sonra) hemen çağrılır.
   • Her şey satırın içinde kalır: çizim satırın kendi çocuğudur, satır taşanı kırpar (kaydırınca da ayrılmaz).
   • Kullanım: onClick={e => sivSil(e, () => sil(id))}. Satır: kaydirSil bağlı ya da [data-sil-satir] olan ata.
   • Hareket azaltma açıksa ya da satır bulunamazsa doğrudan silinir.
   ═══════════════════════════════════════════════════════════════════════════ */

/* Tema renkleri: App tema değişince bildirir (sakız ve geri al çubuğu bunları kullanır) */
let TEMA = { zemin: "#f3ead7", yuzey: "#fbf6ea", yazi: "#3b2a1a", vurgu: "#8b5e3c", kenar: "#d8c8a8" }
export function silmeTemasi(t) { TEMA = { ...TEMA, ...t } }

/* ── GERİ AL ──────────────────────────────────────────────────────────────
   Silmeden sonra altta 8 sn duran "Geri al" çubuğu; süre çizgisi akar. Yeni silme eskisinin yerini alır. */
let geriKutu = null, geriZaman = 0
export function geriAlGoster(metin, geri, sure = 8000) {
  if (typeof geri !== "function") return
  geriKapat(true)
  const k = document.createElement("div")
  k.setAttribute("role", "status")
  Object.assign(k.style, {
    position: "fixed", left: "50%", bottom: "calc(18px + env(safe-area-inset-bottom))", transform: "translate(-50%, 14px)",
    zIndex: 10060, minWidth: "240px", maxWidth: "min(420px, calc(100vw - 32px))", boxSizing: "border-box",
    background: TEMA.yuzey, color: TEMA.yazi, border: `1px solid ${TEMA.vurgu}66`, borderRadius: "14px",
    boxShadow: "0 8px 28px rgba(0,0,0,0.18)", overflow: "hidden", opacity: "0",
    transition: "opacity .22s ease, transform .26s cubic-bezier(.2,.9,.3,1.2)", fontFamily: "inherit",
  })
  k.innerHTML = `<div style="display:flex;align-items:center;gap:12px;padding:11px 12px 11px 16px">
      <span style="flex:1;font-size:13.5px"></span>
      <button type="button" style="border:none;background:${TEMA.vurgu}1f;color:${TEMA.vurgu};font:inherit;font-size:13px;font-weight:700;padding:7px 13px;border-radius:10px;cursor:pointer">Geri al</button>
    </div><div style="height:2.5px;background:${TEMA.vurgu};transform-origin:left;animation:vkGeriSure ${sure}ms linear forwards"></div>`
  k.querySelector("span").textContent = metin
  if (!document.getElementById("vk-geri-stil")) {
    const st = document.createElement("style"); st.id = "vk-geri-stil"
    st.textContent = "@keyframes vkGeriSure{from{transform:scaleX(1)}to{transform:scaleX(0)}}"
    document.head.appendChild(st)
  }
  k.querySelector("button").addEventListener("click", (e) => { e.stopPropagation(); geriKapat(); try { geri() } catch (h) { console.warn(h) } })
  document.body.appendChild(k)
  requestAnimationFrame(() => { k.style.opacity = "1"; k.style.transform = "translate(-50%, 0)" })
  geriKutu = k
  geriZaman = setTimeout(() => geriKapat(), sure)
}
function geriKapat(hemen) {
  clearTimeout(geriZaman)
  const k = geriKutu; geriKutu = null
  if (!k) return
  if (hemen) { k.remove(); return }
  k.style.opacity = "0"; k.style.transform = "translate(-50%, 14px)"
  setTimeout(() => k.remove(), 260)
}

const ara = (a, b, t) => a + (b - a) * t
const kis = (v) => Math.max(0, Math.min(1, v))
const yum = (v) => { v = kis(v); return v * v * (3 - 2 * v) }
const f1 = (x) => Math.round(x * 10) / 10

// Satır işaretliyse o; değilse listedeki satır: kardeşi olan, 220 px'ten alçak, ebeveyninin yarısından geniş ilk ata
function satirBul(el) {
  for (let a = el; a && a !== document.body; a = a.parentElement) if (a.__ks || a.dataset?.silSatir !== undefined) return a
  for (let a = el.parentElement; a && a.parentElement && a !== document.body; a = a.parentElement) {
    const r = a.getBoundingClientRect(), ur = a.parentElement.getBoundingClientRect()
    if (a.parentElement.children.length > 1 && r.height <= 220 && r.height >= 24 && r.width >= ur.width * 0.5) return a
  }
  return null
}

/* ── SAKIZ ─────────────────────────────────────────────────────────────────
   Uçları topuz, ortası boyun. Uçtaki topuzdan boyuna geçiş iki yanda da düz teğetli (kırık görünmez). */
function kenar(x0, x1, h) {   // x0→x1 arası yarı kalınlık h(t): üst kenar gidiş, alt kenar dönüş noktaları
  const n = 28, ust = [], alt = []
  for (let i = 0; i <= n; i++) { const t = i / n; ust.push([ara(x0, x1, t), -h(t)]); alt.push([ara(x0, x1, t), h(t)]) }
  return [ust, alt.reverse()]
}
const yaz = (n, cy) => n.map(([x, y]) => `${f1(x)} ${f1(cy + y)}`).join(" L")
function sakizYolu(xl, xr, cy, R1, R2, hn) {
  const a = xl + R1, b = Math.max(a + 0.1, xr - R2), L = b - a
  const g1 = Math.min(L / 2, R1 * 2.4), g2 = Math.min(L / 2, R2 * 2.4)
  const h = (t) => { const d = t * L, e = L - d; return Math.max(hn + (R1 - hn) * (1 - yum(d / g1)), hn + (R2 - hn) * (1 - yum(e / g2))) }
  const [u, al] = kenar(a, b, h)
  return `M${yaz(u, cy)} A${f1(R2)} ${f1(R2)} 0 0 1 ${f1(b)} ${f1(cy + R2)} L${yaz(al, cy)} A${f1(R1)} ${f1(R1)} 0 0 1 ${f1(a)} ${f1(cy - R1)} Z`
}
// Kopan yarı: topuz + ucu incelerek biten kuyruk. yon: +1 kuyruk sağa, -1 sola
function yarimYolu(cx, uc, cy, R, hn, yon) {
  if (R < 0.4) return ""
  const L = Math.max(0.1, Math.abs(uc - cx)), g = Math.min(L, R * 2.4)
  const h = (t) => (hn + (R - hn) * (1 - yum(t * L / g))) * Math.sqrt(1 - t)
  const [u, al] = kenar(cx, cx + yon * L, h)
  return `M${yaz(u, cy)} L${yaz(al, cy)} A${f1(R)} ${f1(R)} 0 0 ${yon > 0 ? 1 : 0} ${f1(cx)} ${f1(cy - R)} Z`
}

const KENAR_PAY = 6
const COP = '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>'

function sakizKur(el, cy) {
  const eski = { position: el.style.position, overflow: el.style.overflow }
  if (getComputedStyle(el).position === "static") el.style.position = "relative"
  el.style.overflow = "hidden"
  const cocuklar = [...el.children]
  const W = el.clientWidth, H = el.clientHeight
  cy = Math.max(10, Math.min(H - 10, cy ?? H / 2))
  const R0 = Math.min(H * 0.34, 15)
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  svg.setAttribute("aria-hidden", "true")
  svg.setAttribute("width", W); svg.setAttribute("height", H)
  Object.assign(svg.style, { position: "absolute", left: 0, top: 0, pointerEvents: "none", zIndex: 5 })
  svg.innerHTML = `<path fill="${TEMA.vurgu}"/><path fill="${TEMA.vurgu}"/><g fill="none" stroke="${TEMA.zemin}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0">${COP}</g>`
  el.appendChild(svg)
  const [p1, p2, ik] = svg.children
  return {
    W, H, cy, R0, cocuklar,
    // Boyu L olan sakızın topuz ve boyun kalınlığı (hacim sabit: uzadıkça incelir)
    olcu(L) { const k = Math.min(1, 2 * R0 / Math.max(1, L)); return { R: R0 * (0.36 + 0.64 * Math.sqrt(k)), hn: Math.max(0.8, R0 * Math.pow(k, 0.85)) } },
    ciz(xl, xr, R1, R2, hn) { p1.setAttribute("d", sakizYolu(xl, xr, cy, R1, R2, Math.min(hn, R1, R2))); p2.setAttribute("d", "") },
    kopuk(cl, ul, cr, ur, R, hn) { p1.setAttribute("d", yarimYolu(cl, ul, cy, R, Math.min(hn, R), 1)); p2.setAttribute("d", yarimYolu(cr, ur, cy, R, Math.min(hn, R), -1)) },
    ikon(cx, boy, op) { ik.setAttribute("opacity", op); if (op > 0) { const o = boy / 24; ik.setAttribute("transform", `translate(${f1(cx - boy / 2)} ${f1(cy - boy / 2)}) scale(${o.toFixed(3)})`) } },
    kaldir() { svg.remove(); el.style.position = eski.position; el.style.overflow = eski.overflow },
  }
}

// Satırı kapatır (boy, boşluk, kenarlık → 0; listedeki aralık da sönerek), bitince cb
function satirKapat(el, sure, cb) {
  const cs = getComputedStyle(el), us = getComputedStyle(el.parentElement)
  const yanYana = us.display.includes("grid") || (us.display.includes("flex") && us.flexDirection.startsWith("row"))
  const secenek = { duration: sure, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }
  let an
  if (yanYana) an = el.animate([{ opacity: 1 }, { opacity: 0 }], secenek)
  else {
    const aralik = us.display.includes("flex") ? parseFloat(us.rowGap) || 0 : 0
    const s = { height: cs.height, minHeight: "0px", marginTop: cs.marginTop, marginBottom: cs.marginBottom, paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, borderTopWidth: cs.borderTopWidth, borderBottomWidth: cs.borderBottomWidth }
    an = el.animate([s, { height: "0px", minHeight: "0px", marginTop: "0px", marginBottom: -aralik + "px", paddingTop: "0px", paddingBottom: "0px", borderTopWidth: "0px", borderBottomWidth: "0px" }], secenek)
  }
  an.onfinish = cb
}

/* sakiz/bas: kaydırmadan devralınan çizim ve anlık uçlar (verilmezse düğmenin yerinden başlar) */
export function sivSil(olayYaDaEl, sonra, { satir: verilenSatir, sakiz: hazir, bas } = {}) {
  const kaynak = olayYaDaEl?.currentTarget || olayYaDaEl?.target || olayYaDaEl
  olayYaDaEl?.stopPropagation?.()
  let azalt = false
  try { azalt = matchMedia("(prefers-reduced-motion: reduce)").matches } catch { /* yoksay */ }
  const satir = verilenSatir || (kaynak && satirBul(kaynak))
  if (azalt || !satir || !satir.animate) { hazir?.kaldir(); sonra?.(); return }
  if (satir.dataset.siliniyor) return
  satir.dataset.siliniyor = "1"

  const r = satir.getBoundingClientRect()
  let sk = hazir
  if (!sk) {
    const kb = kaynak.getBoundingClientRect()
    sk = sakizKur(satir, kb.top + kb.height / 2 - r.top - satir.clientTop)
    const x = Math.max(sk.R0 + KENAR_PAY, Math.min(sk.W - sk.R0 - KENAR_PAY, kb.left + kb.width / 2 - r.left - satir.clientLeft))
    bas = { xl: x - sk.R0, xr: x + sk.R0 }
  }
  const { W } = sk
  const T1 = hazir ? 230 : 380, T2 = 200   // uzama, kopup toplanma (satır bu sırada kapanır)
  // İçerik: düğmeyle silerken sakızın ucu geçtikçe söner; kaydırırken sola kaymayı sürdürüp söner
  sk.cocuklar.forEach((c) => {
    if (hazir) { c.animate([{ transform: `translateX(${-bas.g}px)`, opacity: 1 }, { transform: `translateX(${-bas.g - W * 0.4}px)`, opacity: 0 }], { duration: T1, easing: "ease-out", fill: "forwards" }); return }
    const b = c.getBoundingClientRect(), m = b.left + b.width / 2 - r.left
    const uzak = m < bas.xl ? (bas.xl - m) / Math.max(1, bas.xl) : 0
    c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, delay: uzak * T1 * 0.55, easing: "ease-in", fill: "forwards" })
  })
  const t0 = performance.now()
  let kapandi = false, son = null
  const kare = (z) => {
    const t = Math.max(0, z - t0)
    if (t < T1) {
      const u = yum(t / T1)
      const xl = ara(bas.xl, KENAR_PAY, u), xr = ara(bas.xr, W - KENAR_PAY, u)
      const { R, hn } = sk.olcu(xr - xl)
      const dog = hazir ? 1 : kis(t / 80)
      const R2 = hazir ? ara(bas.R2, R, u) : R
      sk.ciz(xl, xr, Math.max(0.5, R * dog), Math.max(0.5, R2 * dog), hn * dog * (1 - 0.45 * u))
      if (hazir) sk.ikon(xr - R2, R2 * 1.2, 1 - kis(t / 120))
      son = { R, hn: hn * 0.55 }
    } else {
      if (!kapandi) {
        kapandi = true
        satirKapat(satir, T2, () => {
          try { sonra?.() } finally {
            // Silme gerçekleşmediyse (vazgeçildi, hata) satır geri gelir. Süre uzun: kaydı eşzamansız silen
            // listelerde satır bir an geri görünüyordu.
            setTimeout(() => {
              if (!satir.isConnected) return
              satir.getAnimations().forEach(a => a.cancel()); sk.cocuklar.forEach(c => { c.getAnimations().forEach(a => a.cancel()); c.style.transform = "" })
              sk.kaldir(); delete satir.dataset.siliniyor
            }, 2500)
          }
        })
      }
      const v = kis((t - T1) / T2), k = 1 - Math.pow(1 - v, 3)
      const R = son.R * (1 + 0.35 * Math.sin(v * Math.PI)) * (1 - v * v)
      const cl = KENAR_PAY + son.R, cr = W - KENAR_PAY - son.R
      sk.kopuk(cl, ara(W / 2 - 3, cl, k), cr, ara(W / 2 + 3, cr, k), R, son.hn)
      if (v >= 1) return
    }
    requestAnimationFrame(kare)
  }
  requestAnimationFrame(kare)
}

/* ── SOLA KAYDIRARAK SİLME ─────────────────────────────────────────────────
   Satır yerinde durur, içeriği parmakla sola kayar; sağ kenara yapışık sakız içeriğin kenarını izleyip uzar.
   Genişliğin %28'i geçilince ya da sola fırlatılınca bırakıldığında sakız uzamayı sürdürür, kopar ve satır silinir;
   az sürüklenirse geri yaylanır. Dikey kaydırma bozulmaz (touch-action: pan-y).
   Kullanım: <div ref={kaydirSil(() => sil(id))}>. Satır başka ref kullanıyorsa kaydirSil(fn)(el) ile bağlanır. */
export function kaydirSil(sil) {
  return (el) => {
    if (!el) return
    el.__ksSil = sil
    if (el.__ks) return
    el.__ks = true
    kaydirmaBagla(el)
  }
}
function kaydirmaBagla(el) {
  el.style.touchAction = "pan-y"
  let x0 = 0, y0 = 0, id = null, g = 0, etkin = false, sk = null, sonX = 0, sonT = 0, hiz = 0, yay = 0
  const ESIK = 0.28
  // g: içeriğin sola kayması. Çizilen uçlar döner (silmeye devrederken başlangıç olur)
  const guncelle = () => {
    const xr = sk.W - KENAR_PAY
    sk.cocuklar.forEach(c => { c.style.transform = g ? `translateX(${-g}px)` : "" })
    const dog = kis(g / (2 * sk.R0 + KENAR_PAY))
    const xl = Math.min(xr - 2 * sk.R0 * dog, sk.W - g + 4)
    const { R, hn } = sk.olcu(xr - xl)
    const R2 = Math.max(R, sk.R0 * 0.8) * dog
    sk.ciz(xl, xr, Math.max(0.3, R * dog), Math.max(0.3, R2), hn)
    sk.ikon(xr - R2, R2 * (g > sk.W * ESIK ? 1.35 : 1.1), dog > 0.6 ? 1 : 0)
    return { xl, xr, R2, g }
  }
  const birak = () => { sk?.cocuklar.forEach(c => { c.style.transform = "" }); sk?.kaldir(); sk = null }
  const tikEngelle = (e) => { e.stopPropagation(); e.preventDefault() }
  const bitir = (iptal) => {
    id = null
    if (!etkin) return
    etkin = false
    document.body.style.userSelect = ""
    el.addEventListener("click", tikEngelle, { capture: true, once: true })
    setTimeout(() => el.removeEventListener("click", tikEngelle, { capture: true }), 350)
    if (!iptal && (g > sk.W * ESIK || (hiz < -0.45 && g > 28))) {
      const bas = guncelle(), s = sk
      sk = null
      sivSil(null, () => el.__ksSil?.(), { satir: el, sakiz: s, bas })
      return
    }
    const g0 = g, t0 = performance.now()
    const kare = (z) => {
      const t = kis((z - t0) / 240)
      g = Math.max(0, g0 * Math.pow(1 - t, 3))
      if (t < 1) { guncelle(); yay = requestAnimationFrame(kare) } else { yay = 0; g = 0; birak() }
    }
    yay = requestAnimationFrame(kare)
  }
  el.addEventListener("pointerdown", (e) => {
    if (e.button > 0 || el.dataset.siliniyor) return
    if (e.target.closest?.("input, textarea, select, [contenteditable=true], [data-kaydirma-yok]")) return
    if (yay) { cancelAnimationFrame(yay); yay = 0; birak() }
    x0 = sonX = e.clientX; y0 = e.clientY; sonT = e.timeStamp; id = e.pointerId; g = 0; etkin = false; hiz = 0
  })
  el.addEventListener("pointermove", (e) => {
    if (e.pointerId !== id) return
    const ddx = e.clientX - x0, ddy = e.clientY - y0
    if (!etkin) {
      if (Math.abs(ddy) > 12 && Math.abs(ddy) > Math.abs(ddx) * 1.2) { id = null; return }
      if (!(ddx < -6 && Math.abs(ddx) > Math.abs(ddy) * 0.9)) return
      etkin = true
      try { el.setPointerCapture(id) } catch { /* yoksay */ }
      document.body.style.userSelect = "none"
      sk = sakizKur(el)
    }
    const dt = Math.max(1, e.timeStamp - sonT)
    hiz = (e.clientX - sonX) / dt; sonX = e.clientX; sonT = e.timeStamp
    g = Math.max(0, Math.min(sk.W - 2 * sk.R0, -(ddx + 6)))
    guncelle()
  })
  el.addEventListener("pointerup", (e) => { if (e.pointerId === id) bitir(false) })
  el.addEventListener("pointercancel", (e) => { if (e.pointerId === id) bitir(true) })
}
