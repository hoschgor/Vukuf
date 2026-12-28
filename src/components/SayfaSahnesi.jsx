/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — SAYFA SAHNESİ (yan menüde sayfa önizlemesi ve sayfa geçişleri)
   src/components/SayfaSahnesi.jsx

   28 Aralık 2026 — ana sayfalar (üst bar + içerik) tek kapta. Yan menü açılınca kap eğik bir
   karta dönüşüp sağa çekilir; arkada sayfanın bulanık yansıması görünür. Menüden sayfa
   seçince menü açık kalır, kart yeni sayfaya geçer; kart, boş yer, çarpı ya da aynı sayfa
   kapatır ve kart tam ekrana döner. Alt/sol çubukta sayfa doğrudan değişir: kart hafifçe
   küçülür, geçer, yeniden tam ekran olur.

   Kart gerçek sayfadır. Sayfalar pencereyle kaydığı için kart hâlindeyken kap viewport
   boyunda sabit (fixed) bir kutuya çevrilip kaydırma yeri içine aktarılır; bitince geri
   verilir. İçerideki sabit öğeler (üst bar, yüzen düğmeler) böylece kartla birlikte doğru
   yerde kalır. Geçişte eski sayfanın DOM kopyası (görüntüsü) kullanılır.

   Geçişler (Ayarlar → Ana menü):
     cevir — kitap sayfası gibi sol kenar çevresinde döner: ileri (sağdaki/aşağıdaki sayfa)
             eski yaprak sağdan kalkıp sola kapanır; geri yeni yaprak soldan gelip kapanır
     yigin — eski sayfa menünün ters yönüne uçar, yenisi gidilen yöndeki yığından öne gelir
   ═══════════════════════════════════════════════════════════════════════════ */
import { createContext, useContext, useEffect, useRef, useState, useCallback, useMemo } from "react"
import { createPortal } from "react-dom"
import { useNavigate, useLocation } from "react-router-dom"
import { useApp } from "../AppContext"
import { sayfaMenusuOku, useSayfaMenusu } from "../data/sayfaMenusu"
import { DAL_HIZ, hareketAz, koyuTema } from "../data/dalCizim"

const SahneBaglam = createContext(null)
export const useSahne = () => useContext(SahneBaglam)

const S = (ms) => ms / DAL_HIZ
const EASE = "cubic-bezier(.32,.72,0,1)"
const PERS = "perspective(1400px)"
const DUZ = `${PERS} translateX(0px) scale(1) rotateY(0deg)`
// Yan menü genişliği: telefonda ekranın %54'ü, geniş ekranda en çok 300 px
export const menuGenisligi = () => Math.min(window.innerWidth * 0.54, 300)
const egik = (ek = "") => `${PERS} translateX(${Math.round(menuGenisligi() + 12)}px) scale(.72) rotateY(-14deg)${ek}`
// Alt/sol çubuktaki geçişte sayfa yerinde kalır: çevirmede hiç küçülmez, yığında çok az (%97)
// (dönme merkezi sol kenar ortası). %86'da sayfa ekrandan fazla uzaklaşıyordu
const kucuk = (w) => `${PERS} translateX(${Math.round(w * 0.015)}px) scale(.97)`
// Mini oynatıcıların (120–130) üstünde, alt/sol çubuğun (290) ve alt sayfaların (300) altında
const Z = { yansima: 280, yigin: 281, kart: 282, kopya: 283, kalip: 284, menu: 285 }
const bekle = (ms) => new Promise(r => setTimeout(r, ms))
const kare = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
const SABIT_ANAHTARLAR = ["position", "inset", "overflow", "zIndex", "background", "transformOrigin", "willChange",
  "transform", "transition", "borderRadius", "boxShadow", "opacity", "backfaceVisibility", "filter"]

/* GÖRÜNTÜ (geçiş ve yansıma için kabın DOM kopyası). Hafif sayfada kopya birebirdir. Ağır sayfada
   (Lügat ~127 bin öğe, 4 milyon px) tam kopya telefonda belleği aşıp sayfayı çökertti; orada
   yalnız ekrana yakın kısım kopyalanır: ekranın altındakiler atlanır, üsttekiler boyu korunan boş
   kutu (uzun listede tek boşluk) olur. Kopyanın kaydırma yeri ekrandaki bir öğeye göre düzeltilir. */
const AGIR_SINIR = 2500, PAY = 240
const OZEL_ETIKET = /^(IFRAME|VIDEO|AUDIO|OBJECT|EMBED)$/
const SVG_NS = "http://www.w3.org/2000/svg"
const ofsetY = (n, kok) => { let y = 0; for (let e = n; e && e !== kok; e = e.offsetParent) y += e.offsetTop; return y }
function bosKutu(n) {
  const d = document.createElement("div")
  d.style.cssText = `display:block;width:100%;height:${n.offsetHeight || n.getAttribute("height") || 0}px;background:#0002`
  return d
}
function kirpikKopya(el) {
  const vUst = -PAY, vAlt = window.innerHeight + PAY
  const kaydirmalar = []
  let capa = null
  const yerTut = (n, r) => {
    const d = n.cloneNode(false)
    d.textContent = ""
    d.style.height = d.style.minHeight = d.style.maxHeight = `${r.height}px`
    d.style.overflow = "hidden"
    return d
  }
  const akisMi = (n) => {
    const cs = getComputedStyle(n), dp = cs.display
    return dp === "block" || dp === "flow-root" || dp === "list-item" || (dp.includes("flex") && cs.flexDirection.startsWith("column"))
  }
  const kl = (n) => {
    if (n.nodeType !== 1) return n.cloneNode(false)
    if (OZEL_ETIKET.test(n.tagName)) return bosKutu(n)
    if (n.namespaceURI === SVG_NS) return n.cloneNode(true)
    const c = n.cloneNode(false)
    if (n.tagName === "CANVAS") { try { c.getContext("2d").drawImage(n, 0, 0) } catch { /* yoksay */ } return c }
    if (n.scrollTop || n.scrollLeft) kaydirmalar.push([c, n.scrollTop, n.scrollLeft])
    const cocuk = n.childNodes, coklu = cocuk.length > 24
    let akis = null, boslukBas = null, boslukSon = 0
    for (let i = 0; i < cocuk.length; i++) {
      const ch = cocuk[i]
      if (ch.nodeType !== 1) { c.appendChild(ch.cloneNode(false)); continue }
      const r = ch.getBoundingClientRect(), olcusuz = r.width === 0 && r.height === 0
      if (!olcusuz && r.bottom < vUst) {
        if (coklu && (akis ??= akisMi(n))) { if (boslukBas == null) boslukBas = r.top; boslukSon = r.bottom; continue }
        c.appendChild(yerTut(ch, r)); continue
      }
      if (boslukBas != null) {
        const b = document.createElement("div"); b.style.height = `${r.top - boslukBas}px`; c.appendChild(b); boslukBas = null
      }
      if (!olcusuz && r.top > vAlt) {
        if (coklu && (akis ??= akisMi(n))) break   // uzun listenin kalanı ekranın altında
        continue
      }
      const k = kl(ch)
      if (!capa && !olcusuz && r.top >= 100 && r.top < window.innerHeight * 0.7 && r.height < window.innerHeight / 2) capa = [ch, k]
      c.appendChild(k)
    }
    if (boslukBas != null) { const b = document.createElement("div"); b.style.height = `${boslukSon - boslukBas}px`; c.appendChild(b) }
    return c
  }
  const k = kl(el)
  return {
    k, yerlestir: () => {
      kaydirmalar.forEach(([t, y, x]) => { t.scrollTop = y; t.scrollLeft = x })
      k.scrollTop = el.scrollTop + (capa ? ofsetY(capa[1], k) - ofsetY(capa[0], el) : 0)
    },
  }
}
function kopyaAl(el, icKaydirma = true) {
  const agir = el.getElementsByTagName("*").length > AGIR_SINIR
  const sonuc = agir ? kirpikKopya(el) : null
  const k = sonuc ? sonuc.k : el.cloneNode(true)
  k.removeAttribute("data-sahne")
  k.setAttribute("aria-hidden", "true")
  k.inert = true
  k.style.pointerEvents = "none"
  if (sonuc) return sonuc
  const kaydirmalar = []
  if (icKaydirma) {
    const oa = el.querySelectorAll("*"), ka = k.querySelectorAll("*")
    for (let i = 0; i < oa.length; i++) { const o = oa[i]; if ((o.scrollTop || o.scrollLeft) && ka[i]) kaydirmalar.push([ka[i], o.scrollTop, o.scrollLeft]) }
    const oc = el.querySelectorAll("canvas"), kc = k.querySelectorAll("canvas")
    oc.forEach((c, i) => { try { kc[i].getContext("2d").drawImage(c, 0, 0) } catch { /* yoksay */ } })
  }
  k.querySelectorAll("iframe,video,audio,object,embed").forEach(n => n.replaceWith(bosKutu(n)))
  return { k, yerlestir: () => { k.scrollTop = el.scrollTop; kaydirmalar.forEach(([t, y, x]) => { t.scrollTop = y; t.scrollLeft = x }) } }
}

export default function SayfaSahnesi({ children, etkin }) {
  const { theme } = useApp()
  const { konum } = useSayfaMenusu()
  const navigate = useNavigate()
  const location = useLocation()
  const ref = useRef(null)
  const yansimaRef = useRef(null)
  const [acik, setAcik] = useState(false)          // yan menü açık: kart eğik
  const [katman, setKatman] = useState(false)      // yansıma görünür
  const [klasik, setKlasik] = useState(false)      // açık menü klasik (eski düz yan menü; sayfa yerinde kalır)
  const d = useRef({ sabit: false, acik: false, mesgul: false, kapatBekle: false })
  const rotaBekleyen = useRef(null)
  const golge = koyuTema(theme) ? "-14px 18px 44px rgba(0,0,0,.7), 0 0 0 1px rgba(255,255,255,.06)" : "-14px 18px 44px rgba(40,25,10,.28)"
  const golgeRef = useRef(golge); golgeRef.current = golge
  const zeminRef = useRef(theme.background); zeminRef.current = theme.background

  useEffect(() => { const f = rotaBekleyen.current; rotaBekleyen.current = null; if (f) f() }, [location.pathname])
  // Yönlendirme geçiş (transition) olarak işleniyor: tembel yüklenen sayfa gelene dek eski sayfa
  // kalır. Yeni sayfa işlenince (konum değişince) devam edilir; en çok 2,5 sn beklenir
  const rotaBekle = () => new Promise(r => { rotaBekleyen.current = r; setTimeout(r, 2500) }).then(kare)

  // ── Kabı sabit kutuya çevir / geri ver
  const sabitle = () => {
    const el = ref.current
    if (!el || d.current.sabit) return
    const y = window.scrollY
    Object.assign(el.style, { position: "fixed", inset: "0", overflow: "hidden", zIndex: String(Z.kart), background: zeminRef.current, transformOrigin: "0% 50%", willChange: "transform" })
    el.scrollTop = y
    d.current.sabit = true
  }
  const birak = () => {
    const el = ref.current
    if (!el || !d.current.sabit) return
    const y = el.scrollTop
    SABIT_ANAHTARLAR.forEach(k => { el.style[k] = "" })
    d.current.sabit = false
    window.scrollTo(0, y)
  }
  const yansimaYenile = () => {
    const kap = yansimaRef.current, el = ref.current
    if (!kap || !el) return
    const { k, yerlestir } = kopyaAl(el, false)
    Object.assign(k.style, { position: "absolute", inset: "-40px", transform: "scale(1.15)", filter: "blur(26px) saturate(1.5)", opacity: ".55", overflow: "hidden", zIndex: "0", transition: "none", boxShadow: "none", borderRadius: "0" })
    kap.replaceChildren(k)
    yerlestir()
  }
  const yansimaTemizle = () => { if (yansimaRef.current) yansimaRef.current.replaceChildren() }

  const ac = useCallback(() => {
    const el = ref.current
    if (!el || d.current.acik || d.current.mesgul) return
    // KLASİK: eski düz yan menü; sayfa kart olmaz, yalnız arkası hafifçe karartılır
    if (sayfaMenusuOku().gecis === "klasik") {
      d.current.acik = true; d.current.klasik = true
      setKlasik(true); setAcik(true)
      return
    }
    d.current.klasik = false; setKlasik(false)
    sabitle()
    yansimaYenile()
    d.current.acik = true
    setAcik(true); setKatman(true)
    const t = `${S(600)}ms ${EASE}`
    el.style.transition = `transform ${t}, border-radius ${t}, box-shadow ${t}`
    el.style.transform = DUZ
    el.getBoundingClientRect()
    el.style.transform = egik(); el.style.borderRadius = "30px"; el.style.boxShadow = golgeRef.current
  }, [])   // eslint-disable-line react-hooks/exhaustive-deps

  const kapat = useCallback(() => {
    const el = ref.current
    if (!el || !d.current.acik) return
    if (d.current.mesgul) { d.current.kapatBekle = true; return }
    if (d.current.klasik) { d.current.acik = false; setAcik(false); return }
    d.current.acik = false
    setAcik(false); setKatman(false)
    el.style.transform = DUZ; el.style.borderRadius = "0px"; el.style.boxShadow = "none"
    setTimeout(() => { if (!d.current.acik && !d.current.mesgul) { birak(); yansimaTemizle() } }, S(640))
  }, [])   // eslint-disable-line react-hooks/exhaustive-deps

  /** Sayfaya geç. eksen "x": yatay menü (alt çubuk), "y": dikey menü; yon +1 ileri (sağ/aşağı) */
  const git = useCallback(async (yolu, { eksen = "y", yon = 1 } = {}) => {
    const el = ref.current
    if (!el || d.current.mesgul) return
    const { gecis } = sayfaMenusuOku()
    const acikMi = d.current.acik
    // Klasik: menü kapanır, sayfa doğrudan açılır
    if (acikMi && d.current.klasik) { navigate(yolu); window.scrollTo(0, 0); kapat(); return }
    // Kısa: kart yeni sayfaya geçer ve menü hemen kapanır (çevirme/yığın yok)
    if (acikMi && gecis === "kisa") {
      d.current.mesgul = true
      try { navigate(yolu); await rotaBekle(); el.scrollTop = 0 } finally { d.current.mesgul = false }
      kapat()
      return
    }
    if (gecis === "yok" || gecis === "kisa" || gecis === "klasik" || hareketAz()) {
      navigate(yolu)
      if (acikMi) {
        await rotaBekle(); el.scrollTop = 0
        if (sayfaMenusuOku().kapan) kapat(); else yansimaYenile()
      } else window.scrollTo(0, 0)
      return
    }
    d.current.mesgul = true
    // "Sayfa seçilince menü kapansın": geçiş bitince kapanır (kapatBekle sonda işlenir)
    if (acikMi && sayfaMenusuOku().kapan) d.current.kapatBekle = true
    try {
      if (!acikMi) sabitle()
      const W = el.clientWidth
      const tamEkran = !acikMi && gecis === "cevir"   // çubukta çevirme: tam ekranda
      const B = acikMi ? egik() : tamEkran ? DUZ : kucuk(W)
      const { k: kop, yerlestir } = kopyaAl(el)
      kop.setAttribute("data-sahne-kopya", "")
      Object.assign(kop.style, { transition: "none", zIndex: String(Z.kopya), position: "fixed", inset: "0", overflow: "hidden", transformOrigin: "0% 50%", background: zeminRef.current })
      document.body.appendChild(kop)
      yerlestir()
      if (tamEkran) {
        el.style.transition = "none"; el.style.transform = DUZ
      } else if (!acikMi) {
        // Kart biraz küçülür, arkasında yansıma belirir
        yansimaYenile(); setKatman(true)
        Object.assign(el.style, { transition: "none", transform: B, borderRadius: "18px", boxShadow: golgeRef.current, opacity: "0" })
        kop.style.boxShadow = golgeRef.current
        await kop.animate([{ transform: DUZ, borderRadius: "0px" }, { transform: B, borderRadius: "18px" }], { duration: S(160), easing: EASE, fill: "forwards" }).finished
      } else {
        el.style.transition = "none"
      }
      navigate(yolu)
      await rotaBekle()
      el.scrollTop = 0
      el.style.opacity = ""
      if (gecis === "cevir") {
        const kalkis = `${B} rotateY(0deg)`, kapanis = `${B} rotateY(-100deg)`
        if (yon >= 0) {
          // İleri: eski yaprak sağ kenarından kalkıp sol kenar çevresinde kapanır; altındaki yeni sayfa açılır
          kop.style.backfaceVisibility = "hidden"
          const golgeKat = document.createElement("div")
          golgeKat.style.cssText = "position:absolute;inset:0;pointer-events:none;background:linear-gradient(to left, rgba(0,0,0,.28), rgba(0,0,0,.05))"
          kop.appendChild(golgeKat)
          golgeKat.animate([{ opacity: 0 }, { opacity: 1 }], { duration: S(560), fill: "forwards" })
          el.animate([{ filter: "brightness(.86)" }, { filter: "brightness(1)" }], { duration: S(560) })
          await kop.animate([{ transform: kalkis }, { transform: kapanis }], { duration: S(560), easing: "cubic-bezier(.45,.05,.55,.95)", fill: "forwards" }).finished
        } else {
          // Geri: yeni yaprak soldan gelip eski sayfanın üstüne kapanır
          kop.style.zIndex = String(Z.yigin)
          el.style.backfaceVisibility = "hidden"
          kop.animate([{ filter: "brightness(1)" }, { filter: "brightness(.8)" }], { duration: S(560), fill: "forwards" })
          await el.animate([{ transform: kapanis }, { transform: kalkis }], { duration: S(560), easing: "cubic-bezier(.45,.05,.55,.95)" }).finished
          el.style.backfaceVisibility = ""
        }
      } else {
        const kay = (px) => eksen === "x" ? `translateX(${px * yon}px)` : `translateY(${px * yon}px)`
        const egim = eksen === "x" ? `rotate(${-6 * yon}deg)` : `rotate(${3 * yon}deg)`
        // Çubukta sayfa yerinden az ayrılır; yan menüdeki kartta daha belirgin
        const [uc, gir, kc] = acikMi ? [-170, 60, ".9"] : [-120, 36, ".96"]
        kop.animate([{ transform: `${B} ${kay(0)}`, opacity: 1 }, { transform: `${B} ${kay(uc)} ${egim} scale(${kc})`, opacity: 0 }], { duration: S(440), easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" })
        await el.animate([{ transform: `${B} ${kay(gir)} scale(${acikMi ? .88 : .95})`, filter: "brightness(.85)", opacity: .6 }, { transform: B, filter: "brightness(1)", opacity: 1 }],
          { duration: S(500), delay: S(70), easing: "cubic-bezier(.2,.8,.3,1.08)", fill: "backwards" }).finished
      }
      kop.remove()
      if (tamEkran) {
        birak()
      } else if (!acikMi) {
        // Yeniden tam ekran
        setKatman(false)
        const t = `${S(340)}ms ${EASE}`
        el.style.transition = `transform ${t}, border-radius ${t}, box-shadow ${t}`
        el.style.transform = DUZ; el.style.borderRadius = "0px"; el.style.boxShadow = "none"
        await bekle(S(360))
        birak()
        yansimaTemizle()
      } else {
        yansimaYenile()
        const t = `${S(600)}ms ${EASE}`
        el.style.transition = `transform ${t}, border-radius ${t}, box-shadow ${t}`
      }
    } finally {
      d.current.mesgul = false
      document.querySelectorAll("body > [data-sahne-kopya]").forEach(n => n.remove())
      if (d.current.kapatBekle) { d.current.kapatBekle = false; kapat() }
    }
  }, [navigate])   // eslint-disable-line react-hooks/exhaustive-deps

  // Okuma ekranına geçince (sahne yok) her şey sıfırlanır
  useEffect(() => {
    if (etkin) return
    if (d.current.acik || d.current.sabit) {
      d.current.acik = false; setAcik(false); setKatman(false)
      birak(); yansimaTemizle()
    }
  }, [etkin])   // eslint-disable-line react-hooks/exhaustive-deps
  // Yan menü açıkken sola kaydırmak menüyü kapatır (menüde ya da kartta, ≥60 px, yatay ağırlıklı)
  useEffect(() => {
    if (!acik) return
    let bas = null
    const basla = (e) => { bas = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, z: performance.now() } : null }
    const bitir = (e) => {
      const b = bas; bas = null
      if (!b) return
      const t = e.changedTouches[0], dx = t.clientX - b.x, dy = t.clientY - b.y
      if (dx < -60 && Math.abs(dx) > Math.abs(dy) * 1.5 && performance.now() - b.z < 800) kapat()
    }
    window.addEventListener("touchstart", basla, { passive: true })
    window.addEventListener("touchend", bitir, { passive: true })
    return () => { window.removeEventListener("touchstart", basla); window.removeEventListener("touchend", bitir) }
  }, [acik, kapat])
  // Açıkken geri tuşu / Esc menüyü kapatır
  useEffect(() => {
    if (!acik) return
    const t = (e) => { if (e.key === "Escape") kapat() }
    window.addEventListener("keydown", t)
    return () => window.removeEventListener("keydown", t)
  }, [acik, kapat])

  // mesgulMu: geçiş sürerken menüler dokunuşu almasın (dal yeni sayfaya uzayıp sayfa değişmezse ikisi ayrışıyordu)
  const mesgulMu = useCallback(() => d.current.mesgul, [])
  const api = useMemo(() => ({ acik, klasik, ac, kapat, git, mesgulMu }), [acik, klasik, ac, kapat, git, mesgulMu])
  // Alt/sol çubuk sayfanın üstünü kapatmasın: içerik o kadar içeri alınır
  const pay = etkin && konum === "alt" ? { paddingBottom: "calc(96px + env(safe-area-inset-bottom))" }
    : etkin && konum === "sol" ? { paddingLeft: "88px" } : null
  const yiginStil = (ek, op) => ({
    position: "fixed", inset: 0, zIndex: Z.yigin, borderRadius: "30px", background: theme.surface, border: `1px solid ${theme.border}`,
    transformOrigin: "0% 50%", pointerEvents: "none",
    transform: acik ? egik(ek) : DUZ, opacity: acik ? op : 0,
    transition: `transform ${S(600)}ms ${EASE}, opacity ${S(500)}ms`,
  })
  return (
    <SahneBaglam.Provider value={api}>
      <div ref={ref} data-sahne="" style={pay || undefined}>{children}</div>
      {etkin && createPortal(
        <>
          {/* Arkadaki yansıma + hafif gölgelenme */}
          <div aria-hidden="true" style={{
            position: "fixed", inset: 0, zIndex: Z.yansima, overflow: "hidden", pointerEvents: "none",
            background: theme.background, opacity: katman ? 1 : 0, visibility: katman ? "visible" : "hidden",
            transition: `opacity ${S(420)}ms ease, visibility 0s ${katman ? "0s" : `${S(420)}ms`}`,
          }}>
            <div ref={yansimaRef} style={{ position: "absolute", inset: 0 }} />
            <div style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 90% at 30% 40%, transparent, ${theme.text}29)` }} />
          </div>
          <div aria-hidden="true" style={yiginStil(" translateX(-64px) scale(.84)", .25)} />
          <div aria-hidden="true" style={yiginStil(" translateX(-34px) scale(.92)", .55)} />
          {acik && <div onClick={kapat} aria-label="Menüyü kapat" style={{ position: "fixed", inset: 0, zIndex: Z.kalip, cursor: "pointer",
            ...(klasik ? { background: "rgba(0,0,0,0.3)", animation: "vk-sahne-karart .25s ease" } : null) }}>
            {klasik && <style>{"@keyframes vk-sahne-karart { from { opacity: 0 } }"}</style>}
          </div>}
        </>,
        document.body,
      )}
    </SahneBaglam.Provider>
  )
}
export const SAHNE_Z = Z
