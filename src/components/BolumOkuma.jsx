/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* BÖLÜM MODU (20 Aralık 2026) — Kur'ân'da her ekranda bir âyet: Arapça ve altında meali.
   Görsel / video paylaşımındaki bölümler gibi, ama okuyan kullanıcı: âyet bitince sayfayı
   kendisi çevirir ya da otomatik geçişi açar.
   • YAZI: kelimeler mushaftaki bileşenle (MushafKelime) çizilir → kasr / medd / nûn etiketleri,
     vakıf işaretleri ve âyet rozeti mushaftakinin aynısı.
   • UZUN ÂYET: ekrana sığmıyorsa vakıf işaretlerinde (ط ج ز ص م ق قف ∴ س; لا hariç — orada
     durulmaz) sığan parçalara bölünür; her parça ayrı sayfa ("2:282 · 1/4"). Meal her parçanın
     altında, kendi içinde kayan kutuda tam durur. Vakıf yeri yetmezse kelimeden bölünür.
     Sığma hesabı: kelimelerin genişliği görünmez bir satırda ölçülür, satırlara bölünme hesapla
     bulunur (satır yüksekliği = yazı boyu × satır aralığı).
   • ÇEVİRME: ayarda seçilen yönde sürükleyerek, kenarlara dokunarak, alttaki oklarla, klavyeyle.
     Yatay çevirmede aşağı çekmek bölüm modundan çıkarır.
   • BİLGİ: sayfa (toplamlı ya da toplamsız), cüz, hizb, okuma süresi ayrı ayrı açılıp kapanır;
     ilk değerler Kur'ân ekranındaki tercihlerden gelir.
   • OTOMATİK GEÇİŞ: okuma süresi otomatik kaydırmayla denkleştirilir; üstüne odaklanma payı
     (varsayılan 2,5 sn) eklenir, hiçbir sayfa 3,5 sn'den kısa kalmaz. Parçanın mushaf
     satırı cinsinden uzunluğu (kelime genişlikleri toplamı ÷ mushaf satır genişliği) × satır
     yüksekliği ÷ kaydırma hızı (piksel/sn) → kaydırmada o kadar satırın geçtiği süre.
   • HIZ DÜĞMESİ: ayarlar düğmesinin yanında (ayarlardan gizlenebilir); otomatik kaydırmadaki hız
     menüsü altta açılır. Açıkken ilerleme çubuğu görünür ve hız her değişince sayfa baştan sayılır.
   • SEÇİLİ ÖGELER: dolgu ve kenarlık yerine dal süsü (SecimSusu).
   • ARKA PLAN: tema rengi ya da tek bir resim (hazır resimler, desenler, izleme modundaki
     galeriden bir resim). Slayt yok. Resimde karartma ve yazı rengi seçilebilir. Resim saat
     şeridine (çentik / dinamik ada) kadar uzanır: üst şerit bant çizmez, yalnız hafif bir gölge
     geçişi verir. Saat şeridi "tema renginde" (opak) seçiliyse şerit, resmin üst kenarının
     karartılmış ortalama rengiyle boyanır; çıkınca tema rengine döner. */
import { MEAL_FONT } from "../data/mealGorunum"
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { X, Settings2, ChevronLeft, ChevronRight, Play, Pause, Clock, BookOpen, Image as ImageIcon, BookOpenText, Eye, Palette, Info, Gauge, Plus, Loader2 } from "lucide-react"
import ayetMeal from "../data/ayet-meal.json"
import { otoHizPx, OTO_EN_AZ, OTO_EN_COK } from "../data/hooks/useOtoKaydirma"
import IosSwitch from "./IosSwitch"
import AyetRozeti from "./AyetRozeti"
import MushafKelime from "./MushafKelime"
import { DESENLER, GORSELLER } from "../data/arkaplanlar"
import { useIzlemeAyar } from "../data/izlemeAyar"
import { galeriBlobu, galeriyeEkle } from "../data/izlemeGaleri"
import { AyarBaslik, desenOnizleme, useGaleriOgeleri, RenkSecici } from "./AyarOgeleri"
import SecimSusu, { secimCerceve } from "./SecimSusu"
import KaydirmaMenusu from "./KaydirmaMenusu"
import { ONERILEN_RENKLER, sonRenkleriOku, sonRenkEkle } from "./GorselOlustur"
import { karsitlik } from "../styles/rastgeleTema"
import { saatSeridiOku, saatSeridiUygula } from "../data/saatSeridi"

const VAKIF = /[\u0615\u0617\u06D8\u06DA\u06DB\u06DC\u08D5\u08D7\u08DE]/
const AYAR_ANAHTAR = "vukuf-bolum-ayar"
const VARSAYILAN = { yon: "sag", oto: false, carpan: 1, odak: 2.5, meal: true, altGizle: false, gizleSn: 3, arka: "tema", karartma: "orta", yaziRengi: null, ilerleme: true, hizDugme: true }
const YONLER = [
  { id: "sag", ad: "Sağa sürükleyince sonraki", aciklama: "Mushaf sayfası gibi" },
  { id: "sol", ad: "Sola sürükleyince sonraki", aciklama: "Kitap sayfası gibi" },
  { id: "yukari", ad: "Yukarı sürükleyince sonraki", aciklama: "Alt alta akar" },
]
const KARARTMALAR = [{ id: "yok", ad: "Yok" }, { id: "az", ad: "Az" }, { id: "orta", ad: "Orta" }, { id: "cok", ad: "Çok" }]
const KARARTMA_ORAN = { yok: 0, az: 0.25, orta: 0.45, cok: 0.65 }
const SEKMELER = [{ id: "okuma", ad: "Okuma", Ikon: BookOpenText }, { id: "bilgi", ad: "Bilgi", Ikon: Info }, { id: "arka", ad: "Arka plan", Ikon: ImageIcon }]
const SAYFA_BICIMLERI = [{ id: "sayfa", ad: "48" }, { id: "tam", ad: "48 / 605" }]
const ayarOku = () => { try { return { ...VARSAYILAN, ...JSON.parse(localStorage.getItem(AYAR_ANAHTAR) || "{}") } } catch { return VARSAYILAN } }

// "#rrggbb" rengini beyaza doğru karıştırır (koyu vurgu resim üstünde okunmuyor)
const acar = (hex, o) => {
  if (!/^#[0-9a-f]{6}$/i.test(hex || "")) return hex
  const c = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16))
  return "#" + c.map(v => Math.round(v + (255 - v) * o).toString(16).padStart(2, "0")).join("")
}

/** mushafData: sûre dizisi · baslangic: { sure, ayet } · onKapat(sure, ayet)
    bilgi: { sayfa, cuz, hizb, okumaSn } — Kur'ân ekranındaki bilgi tercihleri; cuzHizbBul(sayfa) → { cuz, hizb }
    mushafSatirEn: kaydırmalı okumadaki satır genişliği (px) — otomatik geçiş süresi için */
export default function BolumOkuma({ theme: temaAsil, mushafData, baslangic, arapcaFont, yaziBoyutu = 30, satirAraligi = 2.2, hiz = 5, setHiz, onKapat,
  bilgi = {}, cuzHizbBul, toplamSayfa, okumaSuresiYazi, mushafSatirEn, isMobile = true }) {
  const [ayar, setAyarD] = useState(ayarOku)
  const setAyar = (y) => setAyarD(a => { const n = { ...a, ...y }; try { localStorage.setItem(AYAR_ANAHTAR, JSON.stringify(n)) } catch { /* yoksay */ } return n })
  const [ayarAcik, setAyarAcik] = useState(false)
  const [sekme, setSekme] = useState("okuma")

  // ── Arka plan ──────────────────────────────────────────────────────────────
  const [izAyar, izGuncelle] = useIzlemeAyar()
  const galeri = izAyar.izleme.galeri || []
  const [arkaUrl, setArkaUrl] = useState(null)
  useEffect(() => {
    const a = ayar.arka || "tema"
    if (a === "tema") { setArkaUrl(null); return }
    const g = GORSELLER.find(x => x.id === a)
    if (g) { setArkaUrl(g.src); return }
    const d = DESENLER.find(x => x.id === a)
    if (d) {
      try {
        const cv = document.createElement("canvas")
        cv.width = Math.round(window.innerWidth * 1.5); cv.height = Math.round(window.innerHeight * 1.5)
        d.ciz(cv.getContext("2d"), cv.width, cv.height)
        setArkaUrl(cv.toDataURL("image/jpeg", 0.9))
      } catch { setArkaUrl(null) }
      return
    }
    if (a.startsWith("g:")) {
      let iptal = false, url = null
      galeriBlobu(a.slice(2)).then(b => {
        if (iptal) return
        if (!b || /^video\//.test(b.type || "")) { setArkaUrl(null); return }
        url = URL.createObjectURL(b); setArkaUrl(url)
      }).catch(() => setArkaUrl(null))
      return () => { iptal = true; if (url) setTimeout(() => URL.revokeObjectURL(url), 1000) }
    }
    setArkaUrl(null)
  }, [ayar.arka])
  const arkaVar = !!arkaUrl
  // Opak saat şeridi: resmin üst kenarındaki ortalama renk (karartmayla) theme-color olur
  useEffect(() => {
    if (!arkaUrl || saatSeridiOku() !== "tema") return
    let iptal = false
    const im = new Image()
    im.onload = () => {
      if (iptal) return
      try {
        const cv = document.createElement("canvas"); cv.width = 32; cv.height = 4
        const ctx = cv.getContext("2d")
        ctx.drawImage(im, 0, 0, im.naturalWidth, Math.max(1, im.naturalHeight * 0.05), 0, 0, 32, 4)
        const d = ctx.getImageData(0, 0, 32, 4).data
        let r = 0, g = 0, b = 0
        for (let k = 0; k < d.length; k += 4) { r += d[k]; g += d[k + 1]; b += d[k + 2] }
        const n = d.length / 4, kar = 1 - (KARARTMA_ORAN[ayar.karartma] ?? 0.45)
        const hex = "#" + [r, g, b].map(v => Math.round((v / n) * kar).toString(16).padStart(2, "0")).join("")
        saatSeridiUygula(hex)
      } catch { /* yoksay */ }
    }
    im.src = arkaUrl
    return () => { iptal = true; saatSeridiUygula(temaAsil.background) }
  }, [arkaUrl, ayar.karartma, temaAsil.background])
  // Resim üstünde: saydam yüzeyler, açık yazı, gerekirse açılmış vurgu
  const theme = useMemo(() => {
    if (!arkaVar) return temaAsil
    const yazi = ayar.yaziRengi || "#f5f1e8"
    const ac0 = temaAsil.accent
    const ac = karsitlik(ac0, "#1e1e1e") >= 4.5 ? ac0 : acar(ac0, 0.5)
    return {
      ...temaAsil, background: "transparent", surface: "rgba(0,0,0,0.38)", border: "rgba(255,255,255,0.2)",
      text: yazi, textSecondary: "rgba(255,255,255,0.75)", accent: ac, ayetNoRengi: ac,
    }
  }, [arkaVar, temaAsil, ayar.yaziRengi])
  const ac = theme.accent

  // Âyetler mushaf sırasıyla tek dizide
  const ayetler = useMemo(() => {
    const l = []
    for (const s of mushafData || []) for (const a of s.ayetler || []) l.push({ s, a })
    return l
  }, [mushafData])
  const [i, setI] = useState(() => {
    const k = ayetler.findIndex(x => x.s.id === baslangic?.sure && x.a.no === baslangic?.ayet)
    return k >= 0 ? k : 0
  })
  const [p, setP] = useState(0)                 // parça (−1: son parça, ölçülünce çözülür)
  const besmele = useMemo(() => {
    const f = (mushafData || []).find(s => s.id === 1)
    return f ? f.ayetler[0].kelimeler.map(k => k.arabic).join(" ") : ""
  }, [mushafData])
  const x = ayetler[i]
  const kel = useMemo(() => (x ? x.a.kelimeler.filter(w => w.arabic.trim()) : []), [x])
  const rozetBoy = yaziBoyutu * 1.4

  // ── Ölçü ───────────────────────────────────────────────────────────────────
  const alanRef = useRef(null), olcRef = useRef(null)
  const [alan, setAlan] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = alanRef.current
    if (!el) return
    const w = el.clientWidth - 36, h = el.clientHeight - 20
    if (Math.abs(w - alan.w) > 2 || Math.abs(h - alan.h) > 2) setAlan({ w, h })
  })
  const [fontSurum, setFontSurum] = useState(0)
  useEffect(() => {
    const yenile = () => setFontSurum(v => v + 1)
    window.addEventListener("resize", yenile)
    try { document.fonts && document.fonts.ready.then(yenile) } catch { /* yoksay */ }
    return () => window.removeEventListener("resize", yenile)
  }, [])
  // Kelime genişlikleri: görünmez tek satırda, ekrandakiyle aynı bileşen ve yazıyla
  const [olcum, setOlcum] = useState(null)      // { i, gen: [px], rozet: px }
  useLayoutEffect(() => {
    const el = olcRef.current
    if (!el) return
    const cs = [...el.children]
    const gen = cs.slice(0, kel.length).map(c => { const st = getComputedStyle(c); return c.getBoundingClientRect().width + parseFloat(st.marginLeft || 0) + parseFloat(st.marginRight || 0) })
    const rz = cs[kel.length] ? cs[kel.length].getBoundingClientRect().width + 6 : rozetBoy
    setOlcum({ i, gen, rozet: rz, k: `${yaziBoyutu}|${satirAraligi}|${arapcaFont}|${fontSurum}` })
  }, [i, kel, yaziBoyutu, satirAraligi, arapcaFont, fontSurum, rozetBoy])

  const satirH = yaziBoyutu * satirAraligi
  // Genişlikleri verilen kelimeler W genişliğinde kaç satır tutar (inline-block, kelime arasından kırılır)
  const satirSay = (genler, W) => {
    let n = 1, dolu = 0
    for (const g of genler) {
      if (dolu > 0 && dolu + g > W + 0.5) { n++; dolu = 0 }
      dolu += g
    }
    return n
  }
  const liste = useMemo(() => {
    if (!x || !olcum || olcum.i !== i || !alan.w || !alan.h) return [[0, Math.max(0, kel.length - 1)]]
    const { gen, rozet } = olcum
    const son = kel.length - 1
    const basPay = x.a.no === 1 ? Math.round(yaziBoyutu * 0.8 * 1.6 + (x.s.id !== 1 && x.s.id !== 9 ? yaziBoyutu * 0.85 * satirAraligi : 0) + 10) : 0
    const enCok = (a) => Math.max(1, Math.floor((alan.h - (a === 0 ? basPay : 0)) / (satirH * 1.04)))
    const sigar = (a, b) => satirSay([...gen.slice(a, b + 1), ...(b === son ? [rozet] : [])], alan.w) <= enCok(a)
    if (sigar(0, son)) return [[0, son]]
    const adaylar = kel.map((w, j) => (VAKIF.test(w.arabic) || j === son ? j : -1)).filter(j => j >= 0)
    const sonuc = []
    let bas = 0
    while (bas <= son) {
      let en = -1
      for (const j of adaylar) { if (j < bas) continue; if (sigar(bas, j)) en = j; else break }
      if (en < 0) { en = bas; while (en + 1 <= son && sigar(bas, en + 1)) en++ }   // vakıf yeri yetmiyor → kelimeden
      sonuc.push([bas, en]); bas = en + 1
    }
    return sonuc
  }, [x, i, olcum, alan.w, alan.h, kel, satirH, yaziBoyutu, satirAraligi])

  const toplamP = Math.max(1, liste.length)
  const pp = p < 0 ? toplamP - 1 : Math.min(p, toplamP - 1)
  const olculdu = !!olcum && olcum.i === i
  useEffect(() => { if (p < 0 && olculdu) setP(toplamP - 1) }, [p, olculdu, toplamP])

  // ── Çevirme ────────────────────────────────────────────────────────────────
  const [anim, setAnim] = useState(null)        // { yon: 1 | -1, k } giriş animasyonu
  const ileri = useCallback(() => {
    if (pp < toplamP - 1) { setP(pp + 1); setAnim({ yon: 1, k: Date.now() }); return true }
    if (i < ayetler.length - 1) { setI(i + 1); setP(0); setAnim({ yon: 1, k: Date.now() }); return true }
    return false
  }, [pp, toplamP, i, ayetler.length])
  const geri = useCallback(() => {
    if (pp > 0) { setP(pp - 1); setAnim({ yon: -1, k: Date.now() }); return }
    if (i > 0) { setI(i - 1); setP(-1); setAnim({ yon: -1, k: Date.now() }) }
  }, [pp, i])

  useEffect(() => {
    const tus = (e) => {
      if (ayarAcik || e.target.closest?.("input, textarea")) return
      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === " ") { e.preventDefault(); ayar.yon === "sag" && e.key === "ArrowRight" ? geri() : ileri() }
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); ayar.yon === "sag" && e.key === "ArrowLeft" ? ileri() : geri() }
      else if (e.key === "Escape" && x) onKapat(x.s.id, x.a.no)
    }
    window.addEventListener("keydown", tus)
    return () => window.removeEventListener("keydown", tus)
  }, [ileri, geri, ayarAcik, ayar.yon, onKapat, x])

  // Alttaki düğmeler: isteğe bağlı otomatik gizlenir; gizliyken de dokunulunca çalışır
  const [altGorunur, setAltGorunur] = useState(true)
  const gizleZaman = useRef(null)
  const altGoster = useCallback(() => {
    setAltGorunur(true)
    clearTimeout(gizleZaman.current)
    if (ayar.altGizle && !ayarAcik) gizleZaman.current = setTimeout(() => setAltGorunur(false), (ayar.gizleSn || 3) * 1000)
  }, [ayar.altGizle, ayar.gizleSn, ayarAcik])
  useEffect(() => { altGoster(); return () => clearTimeout(gizleZaman.current) }, [altGoster])
  const ortaDokunus = () => { if (!ayar.altGizle) return; if (altGorunur) setAltGorunur(false); else altGoster() }

  // Sürükleme: yön ayarına göre; parmağı izler, bırakışta hız da hesaba girer
  const sayfaRef = useRef(null)
  const surukle = useRef(null)
  const dikey = ayar.yon === "yukari"
  /* SÜREYİ DURDURMA (21 Aralık 2026): ortaya dokunmak otomatik geçişin süresini durdurur / sürdürür;
     basılı tutulduğu sürece de süre işlemez (bırakınca kaldığı yerden devam eder). */
  const [durdu, setDurdu] = useState(false)
  const [basili, setBasili] = useState(false)
  const basiliZaman = useRef(0)
  const uzunBasti = useRef(false)
  const basiliBitir = () => { clearTimeout(basiliZaman.current); setBasili(false) }
  const onPointerDown = (e) => {
    if (e.target.closest("button, input, [data-kaydir]") || (e.pointerType === "mouse" && e.button !== 0)) return
    surukle.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, yon: null, d: 0 }
    uzunBasti.current = false
    clearTimeout(basiliZaman.current)
    basiliZaman.current = setTimeout(() => { if (surukle.current && !surukle.current.yon) { uzunBasti.current = true; setBasili(true) } }, 350)
  }
  const onPointerMove = (e) => {
    const s = surukle.current
    if (!s) return
    const dx = e.clientX - s.x, dy = e.clientY - s.y
    if (s.yon === null) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return
      basiliBitir()
      s.yon = dikey ? (Math.abs(dy) > Math.abs(dx) ? "d" : "x") : (Math.abs(dx) > Math.abs(dy) * 1.3 ? "y" : dy > 0 ? "cik" : "x")
      if (s.yon === "x") { surukle.current = null; return }
      try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* yoksay */ }
    }
    if (s.yon === "cik") {                       // aşağı çekiliyor: sayfa iner ve solar
      s.d = Math.max(0, dy)
      if (sayfaRef.current) { sayfaRef.current.style.transform = `translate3d(0,${s.d * 0.6}px,0)`; sayfaRef.current.style.opacity = String(Math.max(0.35, 1 - s.d / 400)) }
      return
    }
    s.d = dikey ? dy : dx
    if (sayfaRef.current) sayfaRef.current.style.transform = dikey ? `translate3d(0,${s.d}px,0)` : `translate3d(${s.d}px,0,0)`
  }
  const onPointerUp = (e) => {
    const s = surukle.current
    surukle.current = null
    basiliBitir()
    if (!s || !s.yon) return
    const el = sayfaRef.current
    const hizP = s.d / Math.max(1, e.timeStamp - s.t)
    if (s.yon === "cik") {
      if (s.d > 110 || (hizP > 0.6 && s.d > 40)) { onKapat(x.s.id, x.a.no); return }
      if (el) { el.style.transition = "transform .28s cubic-bezier(.25,.9,.3,1), opacity .28s"; el.style.transform = ""; el.style.opacity = ""; setTimeout(() => { if (el) el.style.transition = "" }, 300) }
      return
    }
    const boyut = dikey ? window.innerHeight : window.innerWidth
    const yeter = Math.abs(s.d) > boyut * 0.18 || (Math.abs(hizP) > 0.45 && Math.abs(s.d) > 24)
    // Hangi yönde "sonraki": sag → sağa (d>0), sol → sola (d<0), yukari → yukarı (d<0)
    const sonraki = ayar.yon === "sag" ? s.d > 0 : s.d < 0
    let oldu = false
    if (yeter) oldu = sonraki ? ileri() !== false : (geri(), true)
    if (el) {
      el.style.transition = oldu ? "none" : "transform .28s cubic-bezier(.25,.9,.3,1)"
      el.style.transform = ""
      setTimeout(() => { if (el) el.style.transition = "" }, 300)
    }
  }
  // Kenarlara dokunma: dokunulan kenar yönün "sonraki" tarafıysa ileri; ortası düğmeleri gösterir/gizler
  const ortaTik = () => { if (ayar.oto) setDurdu(v => !v); ortaDokunus() }
  const onClick = (e) => {
    if (e.target.closest("button, [data-kaydir]")) return
    if (uzunBasti.current) { uzunBasti.current = false; return }     // basılı tutma bitti; dokunuş sayılmaz
    const w = window.innerWidth, h = window.innerHeight
    if (dikey) { if (e.clientY > h * 0.72) ileri(); else if (e.clientY < h * 0.22) geri(); else ortaTik(); return }
    const sagKenar = e.clientX > w * 0.75, solKenar = e.clientX < w * 0.25
    if (!sagKenar && !solKenar) { ortaTik(); return }
    // Mushaf gibi (sağa sürükleyince sonraki): sol kenar sonraki · kitap gibi: sağ kenar sonraki
    const sonraki = ayar.yon === "sag" ? solKenar : sagKenar
    if (sonraki) ileri(); else geri()
  }

  // ── Hız menüsü ─────────────────────────────────────────────────────────────
  const [hizAcik, setHizAcik] = useState(false)
  const [hizSurum, setHizSurum] = useState(0)       // hız değişince sayfa süresi baştan başlar
  const hizDegis = (v) => { setHiz && setHiz(v); setHizSurum(n => n + 1) }
  const altRef = useRef(null)
  const [altH, setAltH] = useState(76)
  useLayoutEffect(() => { const h = altRef.current ? altRef.current.offsetHeight : 0; if (h && Math.abs(h - altH) > 1) setAltH(h) })

  // ── Otomatik geçiş: otomatik kaydırmadaki satır hızıyla denk ──────────────
  const [b0, b1] = liste[pp] || [0, Math.max(0, kel.length - 1)]
  const sonParca = pp === toplamP - 1
  const sure = useMemo(() => {
    if (!ayar.oto || !olculdu) return 0
    const en = olcum.gen.slice(b0, b1 + 1).reduce((t, g) => t + g, 0) + (sonParca ? olcum.rozet : 0)
    const satirEn = Math.max(120, mushafSatirEn || alan.w || 320)
    const satir = en / satirEn                                     // mushaf satırı cinsinden uzunluk
    // Okuma süresine sayfa başında göze odaklanma payı eklenir; çok kısa âyet de en az 3,5 sn kalır
    const odak = (Number(ayar.odak) || 2.5) * 1000
    return Math.max(3500, Math.round((satir * satirH / otoHizPx(hiz)) * 1000 * ayar.carpan + odak))
  }, [ayar.oto, ayar.carpan, ayar.odak, olculdu, olcum, b0, b1, sonParca, mushafSatirEn, alan.w, satirH, hiz])
  // Kalan süre: sayfa (ya da hız / süre) değişince baştan; duraklatılınca geçen kısım düşülür
  const kalan = useRef(0)
  useEffect(() => { kalan.current = sure; setDurdu(false) }, [sure, i, pp, hizSurum, ayar.oto, ayarAcik])
  const bekle = durdu || basili
  useEffect(() => {
    if (!ayar.oto || !sure || ayarAcik || bekle) return
    const bas = performance.now()
    const z = setTimeout(() => { kalan.current = 0; if (ileri() === false) setAyar({ oto: false }) }, Math.max(0, kalan.current))
    return () => { clearTimeout(z); kalan.current = Math.max(0, kalan.current - (performance.now() - bas)) }
  }, [ayar.oto, sure, ayarAcik, i, pp, hizSurum, bekle]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Ayarlar: arka plan ızgarası ────────────────────────────────────────────
  const galeriOgeleri = useGaleriOgeleri(ayarAcik ? galeri : [], galeriBlobu)
  const [gorseller, setGorseller] = useState([])
  useEffect(() => {
    if (!ayarAcik || gorseller.length) return
    let iptal = false
    Promise.all(GORSELLER.map(g => new Promise(cz => { const im = new Image(); im.onload = () => cz(g); im.onerror = () => cz(null); im.src = g.src })))
      .then(s => { if (!iptal) setGorseller(s.filter(Boolean)) })
    return () => { iptal = true }
  }, [ayarAcik, gorseller.length])
  const [ekleniyor, setEkleniyor] = useState(false)
  const [sonRenkler, setSonRenkler] = useState(() => sonRenkleriOku())
  const resimEkle = async (fs) => {
    setEkleniyor(true)
    try {
      const ids = await galeriyeEkle(fs.filter(f => /^image\//.test(f.type || "image/")))
      if (ids.length) { izGuncelle("izleme", { galeri: [...galeri, ...ids] }); setAyar({ arka: `g:${ids[0]}` }) }
    } finally { setEkleniyor(false) }
  }

  if (!x) return null
  // Bölüm modunun kendi bilgi tercihleri (ayarlanmadıysa Kur'ân ekranındakiler)
  const bg = {
    sayfa: ayar.bSayfa ?? !!bilgi.sayfa, sayfaTam: ayar.bSayfaTam ?? !!bilgi.sayfaTam,
    cuz: ayar.bCuz ?? !!bilgi.cuz, hizb: ayar.bHizb ?? !!bilgi.hizb, sure: ayar.bSure ?? !!bilgi.sure,
  }
  const ch = cuzHizbBul ? cuzHizbBul(x.a.sayfa) : null
  const bilgiOgeleri = [
    bg.sayfa && x.a.sayfa ? <><BookOpen size={11} />{bg.sayfaTam && toplamSayfa ? `${x.a.sayfa} / ${toplamSayfa}` : x.a.sayfa}</> : null,
    ch && (bg.cuz || bg.hizb) ? (bg.cuz && bg.hizb ? `${ch.cuz}. Cüz · ${ch.hizb}. Hizb` : bg.cuz ? `${ch.cuz}. Cüz` : `${ch.hizb}. Hizb`) : null,
    bg.sure && bilgi.okumaSn != null && okumaSuresiYazi ? <><Clock size={11} />{okumaSuresiYazi(bilgi.okumaSn)}</> : null,
  ].filter(Boolean)
  const meal = ayetMeal[x.s.id]?.[x.a.no] || ""
  const sureBasi = x.a.no === 1 && pp === 0
  // Mushaftaki satır kutusunun aynısı (MushafSayfa "inline")
  const satirStil = { direction: "rtl", textAlign: "center", fontSize: `${yaziBoyutu}px`, lineHeight: satirAraligi, fontFamily: arapcaFont, color: theme.text, wordSpacing: "normal" }
  const kelimeCiz = (w) => (
    <MushafKelime key={w.id} kelime={w} theme={theme} arapcaFont={arapcaFont} yaziBoyutu={yaziBoyutu} lineHeight={satirAraligi}
      isMobile={isMobile} etkilesimli={false} />
  )
  const rozet = (
    <span style={{ display: "inline-block", verticalAlign: "middle", margin: `0 ${isMobile ? 1 : 2}px`, lineHeight: satirAraligi }}>
      <AyetRozeti theme={theme} sayi={x.a.no} size={rozetBoy} ac={theme.ayetNoRengi || ac} />
    </span>
  )
  const girisAnim = anim ? `vk-bm-gir-${dikey ? "d" : "y"}${anim.yon > 0 ? "" : "-g"}` : null
  // Seçili yuvarlak düğmede vurgu halkası ve dolgu yok: köşe filizi (<SecimSusu> çocuk olarak)
  const dugme = (vurgu) => ({
    width: "42px", height: "42px", borderRadius: "50%", flexShrink: 0, padding: 0, display: "flex", alignItems: "center", justifyContent: "center",
    border: `1.5px solid ${theme.border}`, background: arkaVar ? "rgba(0,0,0,0.25)" : "transparent", color: vurgu ? ac : theme.text, cursor: "pointer",
    position: "relative", isolation: "isolate",
  })
  const susu = (sec, r = 21) => <SecimSusu sec={sec} theme={theme} yaricap={r} zemin={arkaVar ? "#202020" : theme.background} />
  // Sürükleme yönüne göre giriş: sonraki sayfa, sürüklenen yönün tersinden gelir
  const gx = ayar.yon === "sag" ? -1 : 1
  const pt = temaAsil                              // ayar paneli her zaman temanın kendi renkleriyle
  const pac = pt.accent
  const satirDugme = { width: "100%", display: "flex", alignItems: "center", gap: "10px", marginTop: "10px", padding: "8px 2px", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", color: pt.text, textAlign: "left" }
  const kaydirici = (etiket, deger, gosterim, props) => (
    <div style={{ marginTop: "6px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: pt.textSecondary }}><span>{etiket}</span><b style={{ color: pac }}>{gosterim}</b></div>
      <input type="range" value={deger} style={{ width: "100%", accentColor: pac }} aria-label={etiket} {...props} />
    </div>
  )
  const arkaOgeleri = [
    { id: "tema", ad: "Tema", secili: !ayar.arka || ayar.arka === "tema",
      icerik: <span style={{ position: "absolute", inset: 0, background: pt.background, display: "flex", alignItems: "center", justifyContent: "center", color: pt.text, fontFamily: arapcaFont, fontSize: "20px" }}>ب</span> },
    ...galeri.filter(id => galeriOgeleri[id] && !galeriOgeleri[id].video).map(id => ({ id: `g:${id}`, ad: "Galerim", resim: galeriOgeleri[id].url, secili: ayar.arka === `g:${id}` })),
    ...gorseller.map(g => ({ id: g.id, ad: g.ad, resim: g.src, secili: ayar.arka === g.id })),
    ...DESENLER.map(d => ({ id: d.id, ad: d.ad, resim: desenOnizleme(d), secili: ayar.arka === d.id })),
  ]

  return (
    // data-orta-engel: içerideki dokunuşlar (ve aşağı çekip çıkarken bırakılan dokunuş) alttaki
    // Kur'ân ekranında menüyü açmasın — menü bu işaretli pencere varken dokunuşu saymaz, dokunuş
    // pencere varken başladıysa kapandıktan sonraki 1,5 sn de saymaz (OrtaMenu engelAni)
    <div role="dialog" aria-label="Odak modu" data-orta-engel="" style={{ position: "fixed", inset: 0, zIndex: 160, background: temaAsil.background, color: theme.text, display: "flex", flexDirection: "column" }}>
      <style>{`
@keyframes vk-bm-gir-y { from { opacity: .3; transform: translate3d(${-gx * 40}px,0,0) } to { opacity: 1; transform: none } }
@keyframes vk-bm-gir-y-g { from { opacity: .3; transform: translate3d(${gx * 40}px,0,0) } to { opacity: 1; transform: none } }
@keyframes vk-bm-gir-d { from { opacity: .3; transform: translate3d(0,40px,0) } to { opacity: 1; transform: none } }
@keyframes vk-bm-gir-d-g { from { opacity: .3; transform: translate3d(0,-40px,0) } to { opacity: 1; transform: none } }
@keyframes vk-bm-ilerle { from { transform: scaleX(0) } to { transform: scaleX(1) } }
@media (prefers-reduced-motion: reduce) { .vk-bm-sayfa { animation: none !important } }`}</style>

      {/* Arka plan resmi + karartma */}
      {arkaVar && (
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none",
          background: `linear-gradient(rgba(0,0,0,${KARARTMA_ORAN[ayar.karartma] ?? 0.45}), rgba(0,0,0,${KARARTMA_ORAN[ayar.karartma] ?? 0.45})), url("${arkaUrl}") center / cover no-repeat` }} />
      )}

      {/* Üst şerit */}
      {/* Resimli zeminde bant yok: resim saat şeridinin altına kadar uzanır, üstte yalnız hafif gölge */}
      <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: "10px", padding: "calc(10px + env(safe-area-inset-top)) 12px 8px", position: "relative", zIndex: 1,
        borderBottom: `1px solid ${arkaVar ? "transparent" : theme.border}`,
        background: arkaVar ? "linear-gradient(rgba(0,0,0,0.38), rgba(0,0,0,0.12) 70%, rgba(0,0,0,0))" : "transparent" }}>
        <button onPointerDown={altGoster} onClick={() => onKapat(x.s.id, x.a.no)} aria-label="Odak modundan çık" title={altGorunur ? "Odak modundan çık" : undefined} style={{ ...dugme(false), width: "36px", height: "36px", opacity: altGorunur ? 1 : 0, transition: "opacity .35s ease" }}><X size={17} /></button>
        {ayar.hizDugme && <span aria-hidden="true" style={{ width: "36px", flexShrink: 0 }} />}
        <div style={{ flex: 1, minWidth: 0, textAlign: "center" }}>
          <div style={{ fontSize: "14px", fontWeight: 600, color: ac }}>{x.s.isim}</div>
          <div style={{ fontSize: "11.5px", color: theme.textSecondary, fontVariantNumeric: "tabular-nums" }}>
            {x.s.id}:{x.a.no}{toplamP > 1 ? ` · ${pp + 1}/${toplamP}` : ""}
          </div>
          {bilgiOgeleri.length > 0 && (
            <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", columnGap: "10px", rowGap: "2px", marginTop: "2px", fontSize: "10.5px", color: theme.textSecondary, fontVariantNumeric: "tabular-nums" }}>
              {bilgiOgeleri.map((o, k) => <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: "3px", whiteSpace: "nowrap" }}>{o}</span>)}
            </div>
          )}
        </div>
        {ayar.hizDugme && (
          <button onPointerDown={altGoster} onClick={() => { const ac2 = !hizAcik; setHizAcik(ac2); if (ac2 && !ayar.oto) setAyar({ oto: true }) }}
            aria-label="Otomatik geçiş hızı" aria-pressed={hizAcik} title={altGorunur ? "Otomatik geçiş hızı" : undefined}
            style={{ ...dugme(hizAcik), width: "36px", height: "36px", opacity: altGorunur ? 1 : 0, transition: "opacity .35s ease" }}>{susu(hizAcik, 18)}<Gauge size={17} /></button>
        )}
        <button onPointerDown={altGoster} onClick={() => setAyarAcik(v => !v)} aria-label="Odak modu ayarları" title={altGorunur ? "Ayarlar" : undefined} style={{ ...dugme(ayarAcik), width: "36px", height: "36px", opacity: altGorunur ? 1 : 0, transition: "opacity .35s ease" }}>{susu(ayarAcik, 18)}<Settings2 size={17} /></button>
        {ayar.oto && (ayar.ilerleme || hizAcik) && sure > 0 && !ayarAcik && (
          <span key={`${i}-${pp}-${sure}-${hizSurum}`} aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, bottom: -1, height: "2px", background: ac, transformOrigin: "left", animation: `vk-bm-ilerle ${sure}ms linear forwards`, animationPlayState: bekle ? "paused" : "running" }} />
        )}
      </div>

      {/* Sayfa */}
      <div onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onClick={onClick}
        style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden", position: "relative", zIndex: 1, touchAction: "none", userSelect: "none", WebkitUserSelect: "none" }}>
        {ayar.oto && sure > 0 && bekle && !ayarAcik && (
          <span role="status" style={{
            position: "absolute", top: "8px", left: "50%", transform: "translateX(-50%)", zIndex: 3, pointerEvents: "none",
            display: "inline-flex", alignItems: "center", gap: "6px", padding: "5px 12px", borderRadius: "999px",
            background: `color-mix(in srgb, ${theme.surface} 88%, transparent)`, border: `1px solid ${ac}44`,
            color: ac, fontSize: "12px", fontWeight: 600, whiteSpace: "nowrap", boxShadow: "0 2px 10px rgba(0,0,0,0.12)",
          }}>
            <Pause size={13} fill={ac} /> {basili ? "Süre bekliyor" : "Süre durdu · sürdürmek için dokunun"}
          </span>
        )}
        <div ref={sayfaRef} style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", willChange: "transform" }}>
          <div key={`${i}-${pp}-${anim?.k || 0}`} className="vk-bm-sayfa" style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", animation: girisAnim ? `${girisAnim} .26s cubic-bezier(.2,.75,.3,1)` : undefined }}>
            {/* Arapça alanı */}
            <div ref={alanRef} style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", padding: "10px 18px", overflow: "hidden" }}>
              <div style={{ margin: "auto 0", visibility: olculdu ? "visible" : "hidden" }}>
                {sureBasi && (
                  <div style={{ textAlign: "center", marginBottom: "10px" }}>
                    <div style={{ fontFamily: arapcaFont, fontSize: `${Math.round(yaziBoyutu * 0.8)}px`, color: ac, direction: "rtl" }}>{x.s.isimArapca}</div>
                    {x.s.id !== 1 && x.s.id !== 9 && besmele && (
                      <div style={{ ...satirStil, fontSize: `${Math.round(yaziBoyutu * 0.85)}px`, color: theme.textSecondary }}>{besmele}</div>
                    )}
                  </div>
                )}
                <div style={satirStil}>
                  {kel.slice(b0, b1 + 1).map(kelimeCiz)}
                  {sonParca ? rozet : <span style={{ color: theme.textSecondary, fontSize: "0.6em" }}> …</span>}
                </div>
              </div>
            </div>
            {/* Meal */}
            {ayar.meal && meal && (
              <div data-kaydir="" style={{
                flexShrink: 0, maxHeight: "32vh", overflowY: "auto", overscrollBehavior: "contain", touchAction: "pan-y", margin: "0 14px 10px", padding: "10px 14px",
                borderRadius: "14px", border: `1px solid ${theme.border}`, background: theme.surface, fontFamily: MEAL_FONT, fontSize: "15px", lineHeight: 1.6, color: theme.text,
                backdropFilter: arkaVar ? "blur(6px)" : undefined, WebkitBackdropFilter: arkaVar ? "blur(6px)" : undefined,
              }}>
                <span style={{ color: ac, fontWeight: 600, fontSize: "12px" }}>{x.a.no}. </span>{meal}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Alt şerit — gizliyken de yerindeki düğmeler çalışır */}
      <div ref={altRef} onPointerDown={altGoster} style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: "14px", padding: "8px 12px calc(10px + env(safe-area-inset-bottom))", position: "relative", zIndex: 1,
        borderTop: `1px solid ${altGorunur ? theme.border : "transparent"}`, background: arkaVar && altGorunur ? "rgba(0,0,0,0.22)" : "transparent",
        opacity: altGorunur ? 1 : 0, transition: "opacity .35s ease, border-color .35s ease, background .35s ease" }}>
        {/* Mushaf yönünde sonraki solda */}
        <button onClick={ayar.yon === "sag" ? ileri : geri} aria-label={ayar.yon === "sag" ? "Sonraki" : "Önceki"} style={dugme(false)}><ChevronLeft size={20} /></button>
        <button onClick={() => setAyar({ oto: !ayar.oto })} aria-pressed={ayar.oto} aria-label={ayar.oto ? "Otomatik geçişi durdur" : "Otomatik geç"} title={altGorunur ? (ayar.oto ? "Otomatik geçişi durdur" : "Otomatik geç") : undefined} style={{ ...dugme(ayar.oto), width: "52px", height: "52px" }}>
          {susu(ayar.oto, 26)}
          {ayar.oto ? <Pause size={20} fill={ac} /> : <Play size={20} style={{ marginLeft: "2px" }} />}
        </button>
        <button onClick={ayar.yon === "sag" ? geri : ileri} aria-label={ayar.yon === "sag" ? "Önceki" : "Sonraki"} style={dugme(false)}><ChevronRight size={20} /></button>
      </div>

      {/* Hız menüsü — otomatik kaydırmadakinin aynısı, alt şeridin üstünde */}
      <KaydirmaMenusu acik={hizAcik && !ayarAcik} hiz={hiz} setHiz={hizDegis} theme={temaAsil} altPay={altH}
        durdu={!ayar.oto} setDurdu={(d) => setAyar({ oto: !d })} duraklayincaGizle={ayar.altGizle}
        onGizle={() => setHizAcik(false)} onModuKapat={() => { setAyar({ oto: false }); setHizAcik(false) }} />

      {/* Ölçü satırı (görünmez): kelimeler tek satırda, ekrandakiyle aynı bileşenle */}
      <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, visibility: "hidden", pointerEvents: "none", whiteSpace: "nowrap", ...satirStil, textAlign: "left" }}>
        <div ref={olcRef} style={{ display: "inline-block", whiteSpace: "nowrap" }}>
          {kel.map(kelimeCiz)}
          {rozet}
        </div>
      </div>

      {/* Ayarlar */}
      {ayarAcik && (
        <>
          <div onClick={() => setAyarAcik(false)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.3)", zIndex: 5 }} />
          <div data-kaydir="" style={{
            position: "absolute", left: "50%", bottom: "calc(76px + env(safe-area-inset-bottom))", transform: "translateX(-50%)", zIndex: 6,
            width: "min(440px, calc(100vw - 24px))", maxHeight: "72vh", overflowY: "auto", overscrollBehavior: "contain", boxSizing: "border-box",
            background: pt.surface, color: pt.text, border: `1px solid ${pt.border}`, borderRadius: "18px", padding: "12px 14px 14px", boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
          }}>
            <DalSecim theme={pt} deger={sekme} onSec={setSekme} secenekler={SEKMELER} />
            {sekme === "okuma" ? (
              <>
                <div style={{ fontSize: "11px", letterSpacing: "1px", color: pt.textSecondary, margin: "12px 0 8px" }}>SAYFA ÇEVİRME</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", padding: "4px 2px" }}>
                  {YONLER.map(y => (
                    <button key={y.id} onClick={() => setAyar({ yon: y.id })} aria-pressed={ayar.yon === y.id}
                      style={{ textAlign: "left", padding: "8px 10px", borderRadius: "10px", cursor: "pointer", fontFamily: "inherit", color: pt.text,
                        border: `1px solid ${pt.border}`, background: "transparent", ...secimCerceve(pt, ayar.yon === y.id) }}>
                      <SecimSusu sec={ayar.yon === y.id} theme={pt} yaricap={10} />
                      <span style={{ display: "block", fontSize: "13px", fontWeight: ayar.yon === y.id ? 600 : 400, color: ayar.yon === y.id ? pac : pt.text }}>{y.ad}</span>
                      <span style={{ display: "block", fontSize: "11px", color: pt.textSecondary }}>{y.aciklama}</span>
                    </button>
                  ))}
                </div>
                <button onClick={() => setAyar({ oto: !ayar.oto })} style={satirDugme}>
                  <span style={{ flex: 1 }}>
                    <span style={{ display: "block", fontSize: "13px" }}>Otomatik geçiş</span>
                    <span style={{ display: "block", fontSize: "11px", color: pt.textSecondary, lineHeight: 1.4 }}>Süre, otomatik kaydırma hızınıza göre bu parçanın mushafta kaç satır tuttuğundan hesaplanır.</span>
                  </span>
                  <IosSwitch acik={ayar.oto} theme={pt} boyut={0.82} />
                </button>
                {kaydirici("Okuma hızı (otomatik kaydırmayla ortak)", hiz, hiz, { min: OTO_EN_AZ, max: OTO_EN_COK, step: 1, onChange: e => hizDegis(Number(e.target.value)) })}
                {kaydirici("Süre çarpanı", ayar.carpan, `×${ayar.carpan.toFixed(1)}`, { min: 0.5, max: 2.5, step: 0.1, onChange: e => setAyar({ carpan: Number(e.target.value) }) })}
                {kaydirici("Odaklanma payı (her sayfaya eklenir)", ayar.odak ?? 2.5, `${(ayar.odak ?? 2.5).toFixed(1)} sn`, { min: 1, max: 8, step: 0.5, onChange: e => setAyar({ odak: Number(e.target.value) }) })}
                {ayar.oto && sure > 0 && <div style={{ fontSize: "11px", color: pt.textSecondary }}>Bu sayfa için ≈ {Math.round(sure / 100) / 10} sn</div>}
                <button onClick={() => setAyar({ hizDugme: !ayar.hizDugme })} style={satirDugme}>
                  <span style={{ flex: 1 }}>
                    <span style={{ display: "block", fontSize: "13px" }}>Hız düğmesi</span>
                    <span style={{ display: "block", fontSize: "11px", color: pt.textSecondary, lineHeight: 1.4 }}>Üstte, ayarların yanında. Hız menüsünü altta açar; açıkken ilerleme çubuğu görünür, hız değişince sayfa baştan sayılır.</span>
                  </span>
                  <IosSwitch acik={ayar.hizDugme} theme={pt} boyut={0.82} />
                </button>
                <button onClick={() => setAyar({ ilerleme: !ayar.ilerleme })} style={satirDugme}>
                  <span style={{ flex: 1 }}>
                    <span style={{ display: "block", fontSize: "13px" }}>İlerleme çubuğu</span>
                    <span style={{ display: "block", fontSize: "11px", color: pt.textSecondary, lineHeight: 1.4 }}>Otomatik geçişte sayfanın geçmesine kalan süreyi üstte ince bir çizgiyle gösterir. Kapalıyken de hız menüsü açıkken görünür.</span>
                  </span>
                  <IosSwitch acik={ayar.ilerleme} theme={pt} boyut={0.82} />
                </button>
                <button onClick={() => setAyar({ altGizle: !ayar.altGizle })} style={satirDugme}>
                  <span style={{ flex: 1 }}>
                    <span style={{ display: "block", fontSize: "13px" }}>Düğmeleri otomatik gizle</span>
                    <span style={{ display: "block", fontSize: "11px", color: pt.textSecondary, lineHeight: 1.4 }}>Üstteki ve alttaki düğmeler gizlenir, bilgi satırı kalır. Gizliyken de yerlerine dokunulunca çalışırlar; ortaya dokununca görünürler.</span>
                  </span>
                  <IosSwitch acik={ayar.altGizle} theme={pt} boyut={0.82} />
                </button>
                {ayar.altGizle && kaydirici("Gizlenme süresi", ayar.gizleSn, `${ayar.gizleSn} sn`, { min: 1, max: 10, step: 1, onChange: e => setAyar({ gizleSn: Number(e.target.value) }) })}
                <button onClick={() => setAyar({ meal: !ayar.meal })} style={satirDugme}>
                  <span style={{ flex: 1, fontSize: "13px" }}>Meal</span>
                  <IosSwitch acik={ayar.meal} theme={pt} boyut={0.82} />
                </button>
              </>
            ) : sekme === "bilgi" ? (
              <>
                <div style={{ fontSize: "11px", color: pt.textSecondary, lineHeight: 1.5, margin: "10px 2px 0" }}>Âyet numarasının altında gösterilecek bilgiler.</div>
                {[
                  { k: "bSayfa", ad: "Sayfa", acik: bg.sayfa },
                  { k: "bCuz", ad: "Cüz", acik: bg.cuz },
                  { k: "bHizb", ad: "Hizb", acik: bg.hizb },
                  { k: "bSure", ad: "Okuma süresi", alt: "Bugün Kur'ân'da geçen süre", acik: bg.sure },
                ].map(o => (
                  <div key={o.k}>
                    <button onClick={() => setAyar({ [o.k]: !o.acik })} style={satirDugme}>
                      <span style={{ flex: 1 }}>
                        <span style={{ display: "block", fontSize: "13px" }}>{o.ad}</span>
                        {o.alt && <span style={{ display: "block", fontSize: "11px", color: pt.textSecondary }}>{o.alt}</span>}
                      </span>
                      <IosSwitch acik={o.acik} theme={pt} boyut={0.82} />
                    </button>
                    {o.k === "bSayfa" && o.acik && (
                      <div style={{ marginTop: "2px" }}>
                        <DalSecim theme={pt} deger={bg.sayfaTam ? "tam" : "sayfa"} onSec={v => setAyar({ bSayfaTam: v === "tam" })}
                          secenekler={SAYFA_BICIMLERI.map(b => ({ ...b, ad: b.id === "tam" ? `${x.a.sayfa} / ${toplamSayfa || 604}` : String(x.a.sayfa) }))} />
                      </div>
                    )}
                  </div>
                ))}
              </>
            ) : (
              <>
                <AyarBaslik theme={pt} ikon={ImageIcon} not="tek resim">Arka plan</AyarBaslik>
                <ArkaIzgara theme={pt} ogeler={arkaOgeleri} onSec={(id) => setAyar({ arka: id })}
                  ekle={{ onDosyalar: resimEkle, ekleniyor, coklu: false }} />
                <p style={{ fontSize: "11px", color: pt.textSecondary, lineHeight: 1.5, margin: "8px 2px 0" }}>
                  Eklenen resim izleme modundaki galeriye de kaydedilir. Odak modunda slayt gösterisi yoktur; seçilen tek resim arka planda kalır.
                </p>
                {ayar.arka && ayar.arka !== "tema" && (
                  <>
                    <AyarBaslik theme={pt} ikon={Eye} not="yazının okunurluğu">Karartma</AyarBaslik>
                    <DalSecim theme={pt} deger={ayar.karartma} onSec={v => setAyar({ karartma: v })} secenekler={KARARTMALAR} />
                    <AyarBaslik theme={pt} ikon={Palette} not="otomatik: açık renk">Yazı rengi</AyarBaslik>
                    <RenkSecici theme={pt} deger={ayar.yaziRengi || null} onSec={v => setAyar({ yaziRengi: v })}
                      oneriler={ONERILEN_RENKLER} sonRenkler={sonRenkler} onSonEkle={r => setSonRenkler(sonRenkEkle(r))} />
                  </>
                )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}

/* Bölümlü seçim (sekmeler, karartma, sayfa biçimi): seçili ögede dolgu yok, dal süsü */
function DalSecim({ theme, secenekler, deger, onSec }) {
  return (
    <div role="radiogroup" style={{ display: "grid", gridTemplateColumns: `repeat(${secenekler.length}, minmax(0, 1fr))`, gap: "6px", padding: "4px 2px" }}>
      {secenekler.map(s => {
        const sec = deger === s.id
        const I = s.Ikon
        return (
          <button key={String(s.id)} role="radio" aria-checked={sec} onClick={() => onSec?.(s.id)}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: "5px", minHeight: "34px", padding: "0 8px",
              borderRadius: "9px", border: `1px solid ${theme.border}`, background: "transparent", cursor: "pointer", fontFamily: "inherit",
              fontSize: "12px", fontWeight: 600, whiteSpace: "nowrap", color: sec ? theme.accent : theme.textSecondary,
              touchAction: "manipulation", ...secimCerceve(theme, sec),
            }}>
            <SecimSusu sec={sec} theme={theme} yaricap={9} enAz={110} boyAz={30} />
            {I && <I size={13} />}{s.ad}
          </button>
        )
      })}
    </div>
  )
}

/* Arka plan ızgarası: ilk kutu "Resim ekle"; seçili kutunun kenarını dal süsü sarar */
function ArkaIzgara({ theme, ogeler, onSec, ekle }) {
  const ac = theme.accent
  const kutu = { position: "relative", width: "100%", aspectRatio: "1 / 1", borderRadius: "10px", overflow: "hidden", padding: 0, cursor: "pointer",
    fontFamily: "inherit", border: `1px solid ${theme.border}`, background: `${ac}0d`, display: "block" }
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(64px, 1fr))", gap: "10px", padding: "4px" }}>
      {ekle && (
        <label style={{ ...kutu, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "3px", color: ac, borderStyle: "dashed", opacity: ekle.ekleniyor ? 0.6 : 1 }}>
          {ekle.ekleniyor ? <Loader2 size={18} /> : <Plus size={18} />}
          <span style={{ fontSize: "10px", fontWeight: 600 }}>{ekle.ekleniyor ? "Ekleniyor" : "Resim ekle"}</span>
          <input type="file" accept="image/*" disabled={ekle.ekleniyor} style={{ display: "none" }}
            onChange={(e) => { const fs = Array.from((e.target && e.target.files) || []); try { e.target.value = "" } catch { /* yoksay */ } if (fs.length) ekle.onDosyalar(fs) }} />
        </label>
      )}
      {ogeler.map(o => (
        <div key={o.id} style={{ position: "relative", isolation: "isolate" }}>
          <SecimSusu sec={!!o.secili} theme={theme} yaricap={10} dal={false} />
          <button onClick={() => onSec?.(o.id)} aria-pressed={!!o.secili} title={o.ad} style={kutu}>
            {o.icerik ? o.icerik : o.resim
              ? <img src={o.resim} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              : <span style={{ fontSize: "10px", color: theme.textSecondary }}>{o.ad}</span>}
            <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "10px 4px 3px", background: "linear-gradient(transparent, rgba(0,0,0,0.65))",
              fontSize: "9.5px", fontWeight: 700, color: "#fff", textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{o.ad}</span>
          </button>
        </div>
      ))}
    </div>
  )
}
