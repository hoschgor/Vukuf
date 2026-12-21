/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* VUKUF — MENÜ GİBİ BAR ("orta" bar konumu)
   src/components/OrtaMenu.jsx

   28 Ekim 2026 — Android'de alttan çıkan Google araması barı kapatıp öğeleri kullanılamaz hâle getiriyordu. Çözüm: dokununca (3 Kasım 2026'dan beri tek dokunuşla) ekranın ortasında, arkası kararan, tezhipli çerçeveli bir menü; başka yere dokununca kapanır. İki okuma ekranında ortak; isteğe bağlı alt bilgi şeridi (içeriği bar öğelerinin açık/kapalı ayarından). Çift dokunuşta metin seçimi ve telefonun "Kopyala" çubuğu çıkmasın.

   OkumaEkrani ve KuranOkuma bu dosyayı ORTAK kullanır:
     • barKonumOku / barKonumYaz — "ust" | "alt" | "orta". Üst/Alt iki ekranda ORTAK
       anahtarda ("vukuf-bar-konum"); "orta" ayrı bayrakta ("vukuf-bar-orta") → orta'dan
       çıkınca önceki Üst/Alt tercihi geri gelir.
     • useOrtaBilgi        — alt bilgi şeridi açık mı (ortak, varsayılan açık)
     • useOrtaMenu         — açık/kapalı, tek dokunma/tıklama, Esc, ilk açılış notu,
                             panel açılınca kapanma, SEÇİMİ KORUMA
     • OrtaMenuCercevesi   — perde + tezhipli, dallı çerçeve (içine ekranın Bar'ı konur)
     • BilgiSeridi         — altta yarı saydam bilgi şeridi
     • OrtaIpucu           — "metne dokunabilirsiniz" notu
     • BarKonumSecici      — Ayarlar'daki Üst · Alt · Menü + bilgi şeridi anahtarı

   ── SEÇİMİ KORUMA ─────────────────────────────────────────────────────────────
   Telefonda iki kez dokunmak, ilk dokunuşta metin seçimini kaldırıyor. Bu yüzden seçim
   olduğu ANDA (selectionchange) Range olarak saklanır; seçim kalktıktan sonra kısa süre
   (SECIM_TAZE_MS) içinde menü açılırsa korunur: metin CSS Custom Highlight ile
   işaretli kalır, menünün başında gösterilir ve görsel gibi işler onu kullanır.
   Menü açılınca tarayıcı seçimi BİLEREK kaldırılır: telefonun "Kopyala / Paylaş"
   çubuğu ve alttaki Google araması menünün önünü kapatmasın. Menü, seçili yerin
   üstüne değil öbür yarıya açılır. */

import { SusDagitici } from "./HoverSus"
import { Children, Fragment, cloneElement, isValidElement, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import { hexHsl, hsl } from "./rafGorselleri"
import SecimSusu, { secimCerceve } from "./SecimSusu"
import { AyarKarti, ElmasCizgi, SeritOnizleme } from "./AyarKarti"
import { kitapDokunusuMu } from "./SayfaKitabi"
import { kendiKaydirmaMi } from "../data/kendiKaydirma"

/* ── OPAKLIK (4 Kasım 2026) ──────────────────────────────────────────────────
   Bilgi şeridine ve menü zeminine opaklık ayarı.
   İki değer: `menu` = BAR YA DA MENÜ zemini (bar üstte/alttaysa barın zemini, Menü
   seçiliyse ortadaki kartuşun zemini — bar konumundan bağımsız), `bilgi` = alttaki bilgi şeridi. İki okuma ekranı ortak; ayar
   Ayarlar'daki ayrı "Opaklık" çekmecesinde (OpaklikCekmecesi). Anında güncellenir. */
const OPAKLIK_ANAHTAR = "vukuf-orta-opaklik"
const OPAKLIK_VARSAYILAN = { menu: 1, bilgi: 0.85 }
const opakOku = () => { try { return { ...OPAKLIK_VARSAYILAN, ...(JSON.parse(localStorage.getItem(OPAKLIK_ANAHTAR) || "null") || {}) } } catch { return { ...OPAKLIK_VARSAYILAN } } }
let opaklik = opakOku()
const opakDinleyiciler = new Set()
export function ortaOpaklikYaz(p) {
  opaklik = { ...opaklik, ...p }
  try { localStorage.setItem(OPAKLIK_ANAHTAR, JSON.stringify(opaklik)) } catch { /* yoksay */ }
  opakDinleyiciler.forEach(f => f())
}
export function useOrtaOpaklik() {
  return useSyncExternalStore((f) => { opakDinleyiciler.add(f); return () => opakDinleyiciler.delete(f) }, () => opaklik, () => opaklik)
}
export const yariSaydam = (renk, o) => (o >= 1 ? renk : `color-mix(in srgb, ${renk} ${Math.round(o * 100)}%, transparent)`)

// ── iOS ÜST ŞERİDİ KORUMASI (29 Ekim 2026) ─────────────────────────────────
// iPhone'da tema değişince saat şeridi eski renkte kalıyordu. SEBEP (araştırma): iOS 26 Safari ve ana
// ekran uygulaması saat şeridinin rengini SAYFADAN ÖRNEKLİYOR: üst kenarın 4 px
// içinde, yatay ortadaki noktada duran, genişliği ekranın %90'ından fazla olan
// position: fixed / sticky bir öğe varsa onun arka planını alıp şeridi OPAK boyuyor
// (saydam ya da yarı saydamsa sayfa rengiyle karıştırıp yine opak). Hiç böyle öğe
// yoksa sistemin yumuşak cam bulanıklığı kalıyor — "perdesiz" görünen hâl.
// Örnekleme de her değişimde tazelenmiyor: tema değişince şerit ESKİ renkte kalıyor.
// Bizde bu öğeler, panellerin/pencerelerin ekranı kaplayan SAYDAM "dışarı dokununca
// kapat" katmanları ve karartma perdeleri (position: fixed; inset: 0). Panel/menü bir
// kez açılınca şerit onların rengine kilitleniyordu.
// ÇÖZÜM: yalnız iOS'ta, ekranı kaplayan sabit katmanlardan SAYDAM olanlar ve SİYAH
// karartmalar üst kenardan 6 px aşağıdan başlatılır → örnekleme noktasına hiç
// değmezler, şerit cam bulanıklığında kalır. Dolu zeminli tam ekran paneller
// (izleme modu vb.) etkilenmez. Satır içi stile CSS'teki !important üstün gelir;
// React'in yazdığı stil özniteliği seçiciyle yakalanır (inset kısaltması bazı
// tarayıcılarda dört kenar olarak yazıldığı için iki biçim de aranır).
const IOS_SERIT_CSS = `@supports (-webkit-touch-callout: none) {
  [style*="position: fixed"]:is([style*="inset: 0px"], [style*="top: 0px"][style*="bottom: 0px"][style*="left: 0px"]):is(:not([style*="background"]), [style*="background: rgba(0, 0, 0"], [style*="background-color: rgba(0, 0, 0"]) {
    top: 6px !important;
  }
}`
export function iosUstSeritKorumasiKur() {
  if (typeof document === "undefined" || document.getElementById("vukuf-ios-serit")) return
  const st = document.createElement("style")
  st.id = "vukuf-ios-serit"
  st.textContent = IOS_SERIT_CSS
  document.head.appendChild(st)
}
iosUstSeritKorumasiKur()

export const ORTA_ANAHTAR = "vukuf-bar-orta"
export const ORTA_BILGI_ANAHTAR = "vukuf-orta-bilgi"
const KONUM_ANAHTAR = "vukuf-bar-konum"
const IPUCU_ANAHTAR = "vukuf-orta-ipucu"
const IPUCU_SAYISI = 3
const SECIM_TAZE_MS = 1500      // seçim kalktıktan sonra bu süre içinde açılırsa korunur
const VURGU_ADI = "vukuf-korunan-secim"

/** Menüde bar öğeleri bu oranda büyür (arayüz boyutunun üstüne) */
export const ORTA_OLCEK = 1.12
/** Perdenin koyuluğu */
const PERDE = 0.34

/* Çift dokunmanın SAYILMADIĞI yerler (düğmeler, alanlar, paneller, menünün kendisi) */
const DISARI = "button, a, input, textarea, select, label, [role=dialog], [role=button], .okuma-panel, .vukuf-panel, .okuma-bar, .mushaf-bar, .vukuf-hap, [data-orta-disari]"
  // tek dokunmada: kendi penceresini açan kelimeler ve işaretler de sayılmaz
  // [data-kelime="1"]: yalnız ETKİLEŞİMLİ mushaf kelimesi. Kelime meali kapalıyken (ve hıfz
  // kapalıyken) değer "0" olur → kelime düz metin sayılır, dokununca menü açılır — OkumaEkrani'nda
  // lügat kapalıyken olduğu gibi (10 Kasım 2026).
  + ', .lugat-kelime, [data-kelime="1"], [data-ayet], [data-sure], [data-sure-baslik], sup'

// ── KONUM ────────────────────────────────────────────────────────────────────
// VARSAYILAN "orta" (29 Ekim 2026).
// Bayrak hiç yazılmamışsa (yeni kullanıcı) Menü; daha önce Üst/Alt seçilmişse o korunur.
export function barKonumOku() {
  try {
    const orta = localStorage.getItem(ORTA_ANAHTAR)
    if (orta === "1" || orta === null) return "orta"
    return localStorage.getItem(KONUM_ANAHTAR) || "alt"
  } catch { return "orta" }
}
export function barKonumYaz(k) {
  try {
    localStorage.setItem(ORTA_ANAHTAR, k === "orta" ? "1" : "0")
    if (k !== "orta") localStorage.setItem(KONUM_ANAHTAR, k)
  } catch { /* yoksay */ }
}

// ── BİLGİ ŞERİDİ AYARI ──────────────────────────────────────────────────────
export function useOrtaBilgi() {
  const [acik, setAcik] = useState(() => {
    try { return localStorage.getItem(ORTA_BILGI_ANAHTAR) !== "0" } catch { return true }
  })
  useEffect(() => {
    try { localStorage.setItem(ORTA_BILGI_ANAHTAR, acik ? "1" : "0") } catch { /* yoksay */ }
  }, [acik])
  return [acik, setAcik]
}

// ── BİLGİ ŞERİDİ OTOMATİK GİZLEME ──────────────────────────────────────────
// Açıkken şerit gizli durur; boş bir yere dokunulunca ya da hızlı kaydırılınca birkaç saniye
// görünüp yine solar. İki okuma ekranında ortak, cihazda saklanır (varsayılan kapalı).
const BILGI_GIZLE_ANAHTAR = "vukuf-orta-bilgi-oto-gizle"
const BILGI_GORUNME_MS = 3000
const bilgiGizleDinleyici = new Set()
const bilgiGizleOku = () => { try { return localStorage.getItem(BILGI_GIZLE_ANAHTAR) === "1" } catch { return false } }
export function useOrtaBilgiGizle() {
  const v = useSyncExternalStore(f => { bilgiGizleDinleyici.add(f); return () => bilgiGizleDinleyici.delete(f) }, bilgiGizleOku, () => false)
  const yaz = useCallback((y) => {
    try { localStorage.setItem(BILGI_GIZLE_ANAHTAR, y ? "1" : "0") } catch { /* yoksay */ }
    bilgiGizleDinleyici.forEach(f => f())
  }, [])
  return [v, yaz]
}
// Gizlenme şekli: "sure" (dokunuş / hızlı kaydırmadan sonra sn saniye görünür) ya da
// "kaydirma" (aşağı kaydırınca küçülerek gizlenir, yukarı kaydırınca büyüyerek gelir)
const BILGI_TIP_ANAHTAR = "vukuf-orta-bilgi-gizle-tip"
const BILGI_SN_ANAHTAR = "vukuf-orta-bilgi-gizle-sn"
const bilgiTipOku = () => { try { return localStorage.getItem(BILGI_TIP_ANAHTAR) === "kaydirma" ? "kaydirma" : "sure" } catch { return "sure" } }
const bilgiSnOku = () => {
  try { const n = parseInt(localStorage.getItem(BILGI_SN_ANAHTAR), 10); return n >= 2 && n <= 15 ? n : BILGI_GORUNME_MS / 1000 } catch { return BILGI_GORUNME_MS / 1000 }
}
const bilgiAbone = (f) => { bilgiGizleDinleyici.add(f); return () => bilgiGizleDinleyici.delete(f) }
export function useOrtaBilgiGizleSekli() {
  const tip = useSyncExternalStore(bilgiAbone, bilgiTipOku, () => "sure")
  const sn = useSyncExternalStore(bilgiAbone, bilgiSnOku, () => BILGI_GORUNME_MS / 1000)
  const yaz = useCallback((p) => {
    try {
      if (p.tip) localStorage.setItem(BILGI_TIP_ANAHTAR, p.tip === "kaydirma" ? "kaydirma" : "sure")
      if (p.sn != null) localStorage.setItem(BILGI_SN_ANAHTAR, String(p.sn))
    } catch { /* yoksay */ }
    bilgiGizleDinleyici.forEach(f => f())
  }, [])
  return { tip, sn, yaz }
}
// Şerit görünsün mü: otomatik gizleme kapalıysa hep; açıksa seçilen şekle göre
const SERIT_YON_ESIK = 24
/* KAYDIRMA YÖNÜNDE GEÇ GİZLENME (21 Aralık 2026): aşağı kaydırınca şerit hemen kaybolmaz; önce
   biraz küçülür (kucuk), kısa süre (SERIT_GEC_MS) ya da ekran boyunun ~%80'i kadar daha kaydırılınca
   kaybolur. Yukarı kaydırınca hemen geri gelir. */
const SERIT_GEC_MS = 1600
function useSeritGorunur(otoGizle, tip, sn) {
  const [gorunur, setGorunur] = useState(true)
  const [kucuk, setKucuk] = useState(false)
  useEffect(() => {
    if (!otoGizle || tip !== "kaydirma") { setKucuk(false); return }
    setGorunur(true); setKucuk(false)
    // Yalnız elle kaydırma sayılır: otomatik kaydırma / âyet takibi şeridi oynatmasın
    let son = null, birikim = 0, elle = 0, zaman = 0, asama = 0   // asama: 0 görünür · 1 küçük · 2 gizli
    const asamaYaz = (a) => {
      if (a === asama) return
      asama = a
      clearTimeout(zaman)
      setGorunur(a < 2); setKucuk(a === 1)
      if (a === 1) zaman = setTimeout(() => asamaYaz(2), SERIT_GEC_MS)
    }
    const el_ = () => { elle = performance.now() }
    const kaydi = (e) => {
      const el = e.target === document ? (document.scrollingElement || document.documentElement) : e.target
      if (!el || typeof el.scrollTop !== "number") return
      if (el.clientHeight < (window.innerHeight || 0) * 0.5 || el.scrollHeight < el.clientHeight + 200) return
      const y = el.scrollTop
      if (!son || son.el !== el) { son = { el, y }; birikim = 0; return }
      const d = y - son.y
      son.y = y
      if (y <= 4) { birikim = 0; asamaYaz(0); return }
      if (!d || performance.now() - elle > 900) return
      if (Math.sign(d) !== Math.sign(birikim)) birikim = 0
      birikim += d
      if (birikim >= (window.innerHeight || 700) * 0.8) asamaYaz(2)
      else if (birikim >= SERIT_YON_ESIK) { if (asama === 0) asamaYaz(1) }
      else if (birikim <= -SERIT_YON_ESIK) asamaYaz(0)
    }
    window.addEventListener("scroll", kaydi, { capture: true, passive: true })
    for (const o of ["wheel", "touchmove", "keydown"]) window.addEventListener(o, el_, { capture: true, passive: true })
    return () => {
      clearTimeout(zaman)
      window.removeEventListener("scroll", kaydi, { capture: true })
      for (const o of ["wheel", "touchmove", "keydown"]) window.removeEventListener(o, el_, { capture: true })
    }
  }, [otoGizle, tip])
  useEffect(() => {
    if (!otoGizle) { setGorunur(true); return }
    if (tip === "kaydirma") return
    let t = 0
    const goster = () => { setGorunur(true); clearTimeout(t); t = setTimeout(() => setGorunur(false), sn * 1000) }
    goster()                                                   // açılışta kısa süre görünür
    const dokun = (e) => { if (!e.target?.closest?.(DISARI)) goster() }
    let son = null                                             // { el, ust, t }
    const kaydir = (e) => {
      const el = e.target === document ? (document.scrollingElement || document.documentElement) : e.target
      if (!el || typeof el.scrollTop !== "number") return
      const simdi = performance.now(), ust = el.scrollTop
      if (kendiKaydirmaMi()) { son = { el, ust, t: simdi }; return }
      if (son && son.el === el) {
        const dt = simdi - son.t
        if (dt > 0 && dt < 250 && Math.abs(ust - son.ust) / dt > 1.6) goster()   // ~1600 px/sn üstü
      }
      son = { el, ust, t: simdi }
    }
    document.addEventListener("click", dokun, true)
    window.addEventListener("scroll", kaydir, { capture: true, passive: true })
    return () => {
      clearTimeout(t)
      document.removeEventListener("click", dokun, true)
      window.removeEventListener("scroll", kaydir, { capture: true })
    }
  }, [otoGizle, tip, sn])
  return { gorunur, kucuk }
}

// ── SEÇİM VURGUSU (CSS Custom Highlight; desteklemeyen tarayıcıda sessizce yok) ──
function vurgula(aralik) {
  try {
    if (typeof CSS === "undefined" || !CSS.highlights || typeof Highlight === "undefined") return
    CSS.highlights.set(VURGU_ADI, new Highlight(aralik))
  } catch { /* yoksay */ }
}
function vurguyuKaldir() {
  try { if (typeof CSS !== "undefined" && CSS.highlights) CSS.highlights.delete(VURGU_ADI) } catch { /* yoksay */ }
}

/**
 * useOrtaMenu — menü gibi barın bütün davranışı.
 * @param aktif        bar konumu "orta" mı
 * @param engelli      () => bool — true iken dokunma menüyü AÇMAZ (panel/pencere açık vb.)
 * @param haric        (el) => bool — bu öğeye dokunuş sayılmaz (ör. lügat penceresinin içi)
 * @param secimKapsami seçim bu seçiciye uyan bir öğenin içindeyse korunur (ör. "[data-satir]")
 * @param metinAl      (selection) => string — seçilen metni ayıklar (yoksa toString)
 * @param acilinca     menü açılırken çağrılır (ör. açık lügat penceresini kapat)
 * @param kapatanlar   bool dizisi — biri KAPALIDAN AÇIĞA geçince menü kapanır (paneller)
 */
export function useOrtaMenu({ aktif, engelli, haric, secimKapsami = null, metinAl = null, acilinca, kapatanlar = [], otoKaydiriyor = null }) {
  const [acik, setAcik] = useState(false)
  const [ipucu, setIpucu] = useState(false)
  const [korunan, setKorunan] = useState(null)      // { metin, ust, alt } | null
  const [konum, setKonum] = useState("orta")         // menü ekranın neresinde: ust | orta | alt
  const acilisRef = useRef(0)
  const secimRef = useRef(null)                      // { aralik, metin, bitti }
  const acikRef = useRef(false)
  acikRef.current = acik
  // Her render'da tazelenen geri çağırmalar (dinleyiciler yeniden kurulmasın)
  const cb = useRef({})
  cb.current = { engelli, haric, metinAl, acilinca, otoKaydiriyor }

  // Konum "orta"dan çıkınca menü kapanır
  useEffect(() => { if (!aktif) { setAcik(false); setIpucu(false) } }, [aktif])

  // Açık → kapalı: seçim vurgusu da kalkar
  useEffect(() => {
    if (acik) return
    vurguyuKaldir()
    setKorunan(null)
  }, [acik])
  useEffect(() => () => vurguyuKaldir(), [])

  // SEÇİMİ İZLE
  useEffect(() => {
    if (!aktif) return
    const izle = () => {
      if (acikRef.current) return
      const sel = window.getSelection ? window.getSelection() : null
      if (!sel) return
      if (sel.rangeCount && !sel.isCollapsed) {
        const r = sel.getRangeAt(0)
        const kok = r.commonAncestorContainer
        const el = kok.nodeType === 1 ? kok : kok.parentElement
        if (secimKapsami && !(el?.closest?.(secimKapsami) || el?.querySelector?.(secimKapsami))) return
        let metin = ""
        try { metin = cb.current.metinAl ? cb.current.metinAl(sel) : sel.toString() } catch { metin = "" }
        metin = String(metin || "").replace(/\s+/g, " ").trim()
        if (metin) secimRef.current = { aralik: r.cloneRange(), metin, bitti: null }
      } else if (secimRef.current && secimRef.current.bitti == null) {
        secimRef.current.bitti = Date.now()
      }
    }
    document.addEventListener("selectionchange", izle)
    return () => document.removeEventListener("selectionchange", izle)
  }, [aktif, secimKapsami])

  const ac = useCallback(() => {
    const s = secimRef.current
    let k = null, yer = "orta"
    if (s && (s.bitti == null || Date.now() - s.bitti < SECIM_TAZE_MS)) {
      let rect = null
      try { rect = s.aralik.getBoundingClientRect() } catch { rect = null }
      k = { metin: s.metin }
      vurgula(s.aralik)
      if (rect && rect.height) {
        // Seçili yer ekranın hangi yarısındaysa menü ÖBÜR yarıya açılır
        const h = window.innerHeight || 800
        const orta = (rect.top + rect.bottom) / 2
        yer = orta < h / 2 ? "alt" : "ust"
      }
    }
    secimRef.current = null
    // Telefonun "Kopyala…" çubuğu ve alttaki arama menünün önünü kapatmasın
    try { window.getSelection()?.removeAllRanges() } catch { /* yoksay */ }
    acilisRef.current = Date.now()
    try { cb.current.acilinca?.() } catch { /* yoksay */ }
    setKorunan(k)
    setKonum(yer)
    setIpucu(false)
    setAcik(true)
  }, [])
  // Açan dokunuşun "hayalet tıklaması" perdeye düşüp menüyü hemen kapatmasın
  const kapat = useCallback(() => {
    if (Date.now() - acilisRef.current < 400) return
    setAcik(false)
  }, [])
  const hemenKapat = useCallback(() => setAcik(false), [])
  const secimiBirak = useCallback(() => { vurguyuKaldir(); setKorunan(null) }, [])

  // Bir panel / mod AÇILINCA menü kapanır (yalnız kapalı→açık geçişi)
  const oncekiRef = useRef(kapatanlar)
  useEffect(() => {
    const once = oncekiRef.current
    oncekiRef.current = kapatanlar
    if (acikRef.current && kapatanlar.some((v, i) => v && !once[i])) setAcik(false)
  })

  // Esc
  useEffect(() => {
    if (!acik) return
    const tus = (e) => { if (e.key === "Escape") setAcik(false) }
    window.addEventListener("keydown", tus)
    return () => window.removeEventListener("keydown", tus)
  }, [acik])

  // İlk birkaç açılışta kısa not
  useEffect(() => {
    if (!aktif) return
    let sayi = 0
    try { sayi = parseInt(localStorage.getItem(IPUCU_ANAHTAR) || "0", 10) || 0 } catch { /* yoksay */ }
    if (sayi >= IPUCU_SAYISI) return
    try { localStorage.setItem(IPUCU_ANAHTAR, String(sayi + 1)) } catch { /* yoksay */ }
    setIpucu(true)
    const t = setTimeout(() => setIpucu(false), 3500)
    return () => clearTimeout(t)
  }, [aktif])

  // TEK DOKUNMA / TIKLAMA (3 Kasım 2026 — çift dokunma yerine). PENCERE düzeyinde, yakalama evresinde dinlenir.
  // Sayılmayanlar: düğmeler/paneller (DISARI), etkileşimli kelimeler (lügat kelimesi,
  // mushaf kelimesi/âyet numarası, dipnot işareti — onların kendi penceresi açılır),
  // bir pencere/panel açıkken yapılan dokunuş (o dokunuş pencereyi kapatır), kaydırma
  // sırasında ya da hemen sonrasında gelen dokunuş (akan sayfayı durdurmak için
  // dokunulduğunda menü açılmasın) ve sürükleyerek metin seçerken bırakılan tıklama.
  useEffect(() => {
    if (!aktif) return
    let bas = null, sonDokunma = -1e9, sonKaydirma = -1e9
    // Dokunuş başladığında açık bir [data-orta-engel] penceresi var mıydı? (Dışarı dokunuş
    // pencereyi pointerdown'da kapatıyor; dokunuş bittiğinde pencere çoktan gitmiş olur.)
    let engelAni = -1e9
    const engelBak = (e) => { try { if (document.querySelector("[data-orta-engel]")) engelAni = e.timeStamp } catch { /* yoksay */ } }
    const sayilmaz = (el) => {
      if (acikRef.current) return true
      /* AÇIK KÜÇÜK PENCERE (5 Kasım 2026 — oynatıcı ayarlarında seçim yaparken menü açılıyordu). [data-orta-engel] taşıyan bir pencere açıkken
         (oynatıcı ayar baloncuğu, karşılama yeri penceresi…) hiçbir dokunuş menüyü açmaz:
         içeride seçim yapılıyordur ya da dışarı dokunuş o pencereyi kapatıyordur. */
      try { if (document.querySelector("[data-orta-engel]")) return true } catch { /* yoksay */ }
      try { if (cb.current.engelli?.()) return true } catch { /* yoksay */ }
      try { if (el && cb.current.haric?.(el)) return true } catch { /* yoksay */ }
      return !!el?.closest?.(DISARI)
    }
    // Uygulamanın kendi kaydırması (yerleşme, konum koruma) "sayfa akıyor" sayılmaz (data/kendiKaydirma.js)
    const kaydir = (e) => { if (!kendiKaydirmaMi()) sonKaydirma = e.timeStamp || performance.now() }
    const basla = (e) => {
      const t = e.touches[0]
      // Noktadaki öğe AYRICA saklanır: tarayıcının dokunma düzeltmesi (touch adjustment)
      // e.target'ı yakındaki başka bir kelimeye kaydırabiliyor; lügat kelimesine dokunulup
      // komşu kelime hedef sayılınca menü açılıyordu (tarayıcıda doğrulandı).
      let nokta = null
      try { nokta = t ? document.elementFromPoint(t.clientX, t.clientY) : null } catch { nokta = null }
      bas = (t && e.touches.length === 1)
        // OTOMATİK KAYDIRMA (11 Kasım 2026): sayfa kendiliğinden kayarken her dokunuş "akarken dokunma"
        // sayılıyor ve menü hiç açılmıyordu. Otomatik kaydırma sürerken bu bekçi devre dışı.
        ? { x: t.clientX, y: t.clientY, t: e.timeStamp, nokta,
            akiyordu: !(cb.current.otoKaydiriyor && cb.current.otoKaydiriyor()) && e.timeStamp - sonKaydirma < 140 }
        : null
    }
    const bitir = (e) => {
      sonDokunma = e.timeStamp
      const t = e.changedTouches[0], b = bas
      bas = null
      if (!b || !t || b.akiyordu) return
      if (e.timeStamp - engelAni < 1500) return
      if (Math.abs(t.clientX - b.x) > 10 || Math.abs(t.clientY - b.y) > 10 || e.timeStamp - b.t > 350) return
      if (sayilmaz(e.target) || (b.nokta && sayilmaz(b.nokta))) return
      // KİTAP MODU: kenar dokunuşu sayfa çevirir, parmakla çevirme sırasında/hemen sonrası sayılmaz
      if (kitapDokunusuMu(t.clientX, t.clientY, b.nokta || e.target)) return
      ac()
      // Dokunuşun tıklaması iptal: açılan perdeye düşüp menüyü hemen kapatmasın
      if (e.cancelable) e.preventDefault()
    }
    const tikla = (e) => {
      if (e.timeStamp - sonDokunma < 800) return   // dokunmanın ürettiği tıklama zaten sayıldı
      if (e.button !== 0) return
      if (e.timeStamp - engelAni < 1500) return
      try { const sel = window.getSelection(); if (sel && !sel.isCollapsed) return } catch { /* yoksay */ }
      let nokta = null
      try { nokta = document.elementFromPoint(e.clientX, e.clientY) } catch { nokta = null }
      if (sayilmaz(e.target) || (nokta && sayilmaz(nokta))) return
      if (kitapDokunusuMu(e.clientX, e.clientY, nokta || e.target)) return
      ac()
    }
    document.addEventListener("scroll", kaydir, { capture: true, passive: true })
    window.addEventListener("pointerdown", engelBak, true)
    window.addEventListener("touchstart", basla, { capture: true, passive: true })
    window.addEventListener("touchend", bitir, { capture: true, passive: false })
    window.addEventListener("click", tikla, true)
    return () => {
      document.removeEventListener("scroll", kaydir, { capture: true })
      window.removeEventListener("pointerdown", engelBak, true)
      window.removeEventListener("touchstart", basla, { capture: true })
      window.removeEventListener("touchend", bitir, { capture: true })
      window.removeEventListener("click", tikla, true)
    }
  }, [aktif, ac])

  return { acik, ac, kapat, hemenKapat, ipucu, korunan, secimiBirak, konum }
}

// ── SÜSLER ──────────────────────────────────────────────────────────────────
/* 28 Ekim 2026 (4. tasarım) — örnek görsellere göre: çifte altın
   cetvelli kartuş; yanlarda kenar sivrilip dışa doğru bir HATÂYÎ PALMETİ (beş
   sivri yaprak, içleri temanın renginde), üstte ve altta küçük palmet tepelik,
   köşelerde rûmî kıvrımlar, kenar boyunca ince dallar. Süsler DOLGULU ve altın
   GRADYANLI (yaldız hissi), koyu altın kontur. Yaprak içleri temanın vurgu rengi
   (sıcak kahve vurgulu temalarda lâcivert — örnekteki Sepya gibi). */

/** Temaya göre altın ve süs renkleri */
export function altinTonlari(theme) {
  const [, , bl] = hexHsl(theme?.background || "#ffffff")
  const koyu = bl < 0.45
  const [ah, as] = hexHsl(theme?.accent || "#a5662b")
  // Kahve/turuncu vurgu (Sepya, Kehribar…) altınla karışır → lâcivert kullan
  const sicakKahve = ah >= 15 && ah <= 50
  const h = sicakKahve ? 205 : ah
  const s = sicakKahve ? 0.5 : Math.max(0.42, Math.min(0.7, as + 0.08))
  return {
    koyu,
    altinAcik: koyu ? "#f4dd9c" : "#ecd38e",
    altin: koyu ? "#d6b25c" : "#c99e40",
    altinKoyu: koyu ? "#8f6a2a" : "#8a6322",
    cizgi: koyu ? "#cfa955" : "#a87e2c",
    altinSoluk: koyu ? "rgba(214,178,92,0.42)" : "rgba(168,126,44,0.35)",
    renk: hsl(h, s, koyu ? 0.52 : 0.42),
    renkAcik: hsl(h, s * 0.9, koyu ? 0.7 : 0.62),
    renkKoyu: hsl(h, s, koyu ? 0.34 : 0.28),
  }
}

/* Sivri yaprak (rûmî/hatâyî yaprağı): dip (0,0), uç (bk, -L). bk: ucun yana kıvrılması */
function yaprakYolu(L, w, bk = 0) {
  return `M0 0 C${w} ${-L * 0.05} ${w * 1.15} ${-L * 0.45} ${w * 0.45 + bk * 0.4} ${-L * 0.74}`
    + ` C${w * 0.2 + bk * 0.7} ${-L * 0.86} ${bk * 0.9} ${-L * 0.93} ${bk} ${-L}`
    + ` C${bk * 0.6 - w * 0.12} ${-L * 0.9} ${-w * 0.3 + bk * 0.3} ${-L * 0.84} ${-w * 0.5 + bk * 0.25} ${-L * 0.72}`
    + ` C${-w * 1.15} ${-L * 0.45} ${-w} ${-L * 0.05} 0 0 Z`
}
function SivriYaprak({ L, w, bk = 0, aci = 0, x = 0, y = 0, ic = true, a, g }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${aci})`}>
      <path d={yaprakYolu(L, w, bk)} fill={`url(#${g}-a)`} stroke={a.altinKoyu} strokeWidth="0.7" strokeLinejoin="round" />
      {ic && <path d={yaprakYolu(L * 0.66, w * 0.5, bk * 0.6)} transform={`translate(0 ${-L * 0.1})`}
        fill={`url(#${g}-r)`} stroke={a.renkKoyu} strokeWidth="0.35" />}
    </g>
  )
}

/* HATÂYÎ PALMETİ — dip (0,0), yukarı bakar. 5 yaprak + kadeh. */
function Palmet({ a, g, olcek = 1, x = 0, y = 0, aci = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${aci}) scale(${olcek})`}>
      <SivriYaprak a={a} g={g} L={14} w={4.6} aci={-78} bk={-3.5} ic={false} />
      <SivriYaprak a={a} g={g} L={14} w={4.6} aci={78} bk={3.5} ic={false} />
      <SivriYaprak a={a} g={g} L={21} w={6.2} aci={-40} bk={-4} />
      <SivriYaprak a={a} g={g} L={21} w={6.2} aci={40} bk={4} />
      <SivriYaprak a={a} g={g} L={28} w={7.4} aci={0} />
      {/* kadeh */}
      <path d="M-8 1.5 C-6 -4 6 -4 8 1.5 C5 4.5 -5 4.5 -8 1.5 Z" fill={`url(#${g}-a)`} stroke={a.altinKoyu} strokeWidth="0.7" />
      <circle cx="0" cy="0.5" r="1.6" fill={a.renk} />
    </g>
  )
}

/* Kıvrık dal: (0,0)'dan başlayıp `yon` yönünde kenar boyunca uzanan ince dal + yapraklar + uçta helezon */
function KenarDali({ a, g, uzun = 46 }) {
  const u = uzun
  return (
    <g>
      <path d={`M0 0 C${u * 0.25} -7 ${u * 0.55} -8 ${u * 0.75} -3.5 C${u * 0.88} -0.5 ${u} -1 ${u} -4.5 C${u} -7.5 ${u * 0.94} -8 ${u * 0.92} -6`}
        fill="none" stroke={a.cizgi} strokeWidth="1.1" strokeLinecap="round" />
      <SivriYaprak a={a} g={g} L={9} w={3} x={u * 0.32} y={-6.2} aci={55} bk={2} ic={false} />
      <SivriYaprak a={a} g={g} L={8} w={2.8} x={u * 0.6} y={-6} aci={-120} bk={-2} ic={false} />
      <circle cx={u * 0.48} cy="-9.5" r="1.3" fill={a.altin} />
    </g>
  )
}

/* UZUN KENAR DALI — üst/alt kenarda köşe ile orta dal arasındaki boşluğu doldurur.
   (0,0)'dan +x yönüne dalgalanarak uzanır (y eksi = dışarı); iki yanda yapraklar,
   ortada küçük bir lâle goncası, uçta helezon. 29 Ekim 2026 — alt ve üst kenardaki boşluklara dal; geri kalan aynı. */
function UzunDal({ a, g, uzun }) {
  const u = Math.max(24, uzun)
  return (
    <g>
      <path d={`M0 -1 C${u * 0.18} -9 ${u * 0.34} -9 ${u * 0.5} -4 C${u * 0.66} 1 ${u * 0.8} 0 ${u * 0.92} -5`
        + ` C${u * 0.97} -8 ${u} -10 ${u * 0.97} -12 C${u * 0.94} -13.5 ${u * 0.91} -11.5 ${u * 0.93} -10`}
        fill="none" stroke={a.cizgi} strokeWidth="1" strokeLinecap="round" />
      <SivriYaprak a={a} g={g} L={8.5} w={2.9} x={u * 0.2} y={-7.4} aci={62} bk={2} ic={false} />
      <SivriYaprak a={a} g={g} L={7.5} w={2.6} x={u * 0.42} y={-5.6} aci={-128} bk={-2} ic={false} />
      <SivriYaprak a={a} g={g} L={7} w={2.5} x={u * 0.76} y={-1.6} aci={-60} bk={-1.5} ic={false} />
      {/* gonca: dal ortasından dışa bakan küçük lâle */}
      <path d={`M${u * 0.5} -4 C${u * 0.52} -8 ${u * 0.55} -10 ${u * 0.57} -12`} fill="none" stroke={a.cizgi} strokeWidth="0.8" strokeLinecap="round" />
      <SivriYaprak a={a} g={g} L={8} w={3.4} x={u * 0.57} y={-11.5} aci={12} />
      <circle cx={u * 0.3} cy="-11.5" r="1.1" fill={a.altin} />
      <circle cx={u * 0.84} cy="-8.5" r="1" fill={a.altin} />
    </g>
  )
}

/* Köşe rûmîsi: köşenin dışına, köşegen yönde (sol üst; öbürleri aynası) */
function KoseRumi({ a, g }) {
  return (
    <g>
      <path d="M8 -1 C2 -9 -8 -8 -9 -1 C-10 5 -4 9 -1 8" fill="none" stroke={a.cizgi} strokeWidth="1.1" strokeLinecap="round" />
      <path d="M-1 8 C-8 2 -9 -8 -1 9" fill="none" stroke={a.cizgi} strokeWidth="0" />
      <SivriYaprak a={a} g={g} L={13} w={4.2} x={0} y={0} aci={-45} bk={0} />
      <SivriYaprak a={a} g={g} L={9} w={3.2} x={1} y={1} aci={-90} bk={-2} ic={false} />
      <SivriYaprak a={a} g={g} L={9} w={3.2} x={1} y={1} aci={0} bk={2} ic={false} />
    </g>
  )
}

const TASMA_YAN = 46, TASMA_UST = 34
const R_KOSE = 16       // çerçeve köşe yarıçapı
const SIVRI = 9         // yan kenarın ortada dışa sivrilme miktarı
const SIVRI_UST = 6     // üst/alt kenarın ortada sivrilme miktarı

/* Çerçeve yolu: köşeleri yuvarlak, kenar ortaları hafifçe dışa sivri (kartuş) */
function kartusYolu(W, H, ic = 0) {
  const R = Math.max(4, R_KOSE - ic), cx = W / 2, cy = H / 2
  const s = Math.max(0, SIVRI - ic * 0.6), su = Math.max(0, SIVRI_UST - ic * 0.6)
  const x0 = ic, y0 = ic, x1 = W - ic, y1 = H - ic
  const yanB = Math.min(30, (H - 2 * R) / 2 - 2)   // sivrinin kenar boyunca yarı boyu
  const ustB = Math.min(34, (W - 2 * R) / 2 - 2)
  return [
    `M${x0 + R} ${y0}`,
    `L${cx - ustB} ${y0}`, `C${cx - ustB * 0.4} ${y0} ${cx - 6} ${y0 - su * 0.4} ${cx} ${y0 - su}`,
    `C${cx + 6} ${y0 - su * 0.4} ${cx + ustB * 0.4} ${y0} ${cx + ustB} ${y0}`,
    `L${x1 - R} ${y0}`, `Q${x1} ${y0} ${x1} ${y0 + R}`,
    `L${x1} ${cy - yanB}`, `C${x1} ${cy - yanB * 0.4} ${x1 + s * 0.4} ${cy - 6} ${x1 + s} ${cy}`,
    `C${x1 + s * 0.4} ${cy + 6} ${x1} ${cy + yanB * 0.4} ${x1} ${cy + yanB}`,
    `L${x1} ${y1 - R}`, `Q${x1} ${y1} ${x1 - R} ${y1}`,
    `L${cx + ustB} ${y1}`, `C${cx + ustB * 0.4} ${y1} ${cx + 6} ${y1 + su * 0.4} ${cx} ${y1 + su}`,
    `C${cx - 6} ${y1 + su * 0.4} ${cx - ustB * 0.4} ${y1} ${cx - ustB} ${y1}`,
    `L${x0 + R} ${y1}`, `Q${x0} ${y1} ${x0} ${y1 - R}`,
    `L${x0} ${cy + yanB}`, `C${x0} ${cy + yanB * 0.4} ${x0 - s * 0.4} ${cy + 6} ${x0 - s} ${cy}`,
    `C${x0 - s * 0.4} ${cy - 6} ${x0} ${cy - yanB * 0.4} ${x0} ${cy - yanB}`,
    `L${x0} ${y0 + R}`, `Q${x0} ${y0} ${x0 + R} ${y0}`, "Z",
  ].join(" ")
}

/* Bütün çerçeve ve süsler: kutunun ölçüsüne göre tek SVG (dokunuş yutmaz) */
function TezhipCerceve({ en, boy, theme, g }) {
  const a = altinTonlari(theme)
  const { menu: zeminOpak } = useOrtaOpaklik()
  const W = en, H = boy, cx = W / 2, cy = H / 2
  const zeminUst = theme.surface
  return (
    <svg aria-hidden="true" width={W + 2 * TASMA_YAN} height={H + 2 * TASMA_UST}
      viewBox={`${-TASMA_YAN} ${-TASMA_UST} ${W + 2 * TASMA_YAN} ${H + 2 * TASMA_UST}`}
      style={{ position: "absolute", left: -TASMA_YAN, top: -TASMA_UST, pointerEvents: "none", overflow: "visible",
        filter: `drop-shadow(0 10px 22px rgba(0,0,0,${a.koyu ? 0.55 : 0.32}))` }}>
      <defs>
        <linearGradient id={`${g}-a`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={a.altinAcik} />
          <stop offset="0.55" stopColor={a.altin} />
          <stop offset="1" stopColor={a.altinKoyu} />
        </linearGradient>
        <linearGradient id={`${g}-r`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a.renkAcik} />
          <stop offset="1" stopColor={a.renkKoyu} />
        </linearGradient>
        <radialGradient id={`${g}-z`} cx="0.5" cy="0.42" r="0.75">
          <stop offset="0.55" stopColor={zeminUst} />
          <stop offset="1" stopColor={theme.background} />
        </radialGradient>
        <linearGradient id={`${g}-c`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a.altinAcik} />
          <stop offset="0.5" stopColor={a.altin} />
          <stop offset="1" stopColor={a.altinKoyu} />
        </linearGradient>
      </defs>

      {/* köşe rûmîleri (zeminin ARKASINDA kalır; yalnız dışa taşan kısmı görünür) */}
      <g transform="translate(2 2) scale(1.35)"><KoseRumi a={a} g={g} /></g>
      <g transform={`translate(${W - 2} 2) scale(-1.35 1.35)`}><KoseRumi a={a} g={g} /></g>
      <g transform={`translate(2 ${H - 2}) scale(1.35 -1.35)`}><KoseRumi a={a} g={g} /></g>
      <g transform={`translate(${W - 2} ${H - 2}) scale(-1.35 -1.35)`}><KoseRumi a={a} g={g} /></g>

      {/* kenar dalları: üst/alt tepeliğin iki yanından ve yan palmetlerin üstünden/altından */}
      {[[cx - 10, 0, 180, 1], [cx + 10, 0, 0, 1], [cx - 10, H, 180, -1], [cx + 10, H, 0, -1]].map(([x, y, d, sy], i) => (
        <g key={"u" + i} transform={`translate(${x} ${y}) scale(${d ? -1 : 1} ${sy})`}><KenarDali a={a} g={g} uzun={Math.min(52, W * 0.16)} /></g>
      ))}
      {/* üst/alt boşluklar: köşe rûmîsinden orta dala doğru uzun dal */}
      {(() => {
        const orta = Math.min(52, W * 0.16)              // orta dalların boyu (yukarıdaki ile aynı)
        const bas = R_KOSE + 12                          // köşe rûmîsinden sonra
        const uzun = cx - 10 - orta - bas - 6            // orta dala değmeden
        if (uzun < 24) return null
        return [[bas, 0, 1, 1], [W - bas, 0, -1, 1], [bas, H, 1, -1], [W - bas, H, -1, -1]].map(([x, y, sx, sy], i) => (
          <g key={"d" + i} transform={`translate(${x} ${y}) scale(${sx} ${sy})`}><UzunDal a={a} g={g} uzun={uzun} /></g>
        ))
      })()}
      {[[0, cy - 12, -1, 1], [0, cy + 12, -1, -1], [W, cy - 12, 1, 1], [W, cy + 12, 1, -1]].map(([x, y, sx, sy], i) => (
        <g key={"y" + i} transform={`translate(${x} ${y}) rotate(${sx < 0 ? -90 : 90}) scale(${sx < 0 ? sy : -sy} 1)`}>
          <KenarDali a={a} g={g} uzun={Math.min(34, H * 0.3)} />
        </g>
      ))}

      {/* zemin + çifte altın cetvel */}
      <path d={kartusYolu(W, H)} fill={`url(#${g}-z)`} fillOpacity={Math.max(0.45, zeminOpak)} stroke={`url(#${g}-c)`} strokeWidth="2.2" />
      <path d={kartusYolu(W, H, 5)} fill="none" stroke={a.cizgi} strokeWidth="0.8" strokeOpacity="0.9" />
      <path d={kartusYolu(W, H, 7.5)} fill="none" stroke={a.altinSoluk} strokeWidth="0.5" />

      {/* yan palmetler (dışa bakar) */}
      <Palmet a={a} g={g} x={-SIVRI + 2} y={cy} aci={-90} olcek={1.15} />
      <Palmet a={a} g={g} x={W + SIVRI - 2} y={cy} aci={90} olcek={1.15} />
      {/* üst / alt tepelik */}
      <Palmet a={a} g={g} x={cx} y={-SIVRI_UST + 1} aci={0} olcek={0.72} />
      <Palmet a={a} g={g} x={cx} y={H + SIVRI_UST - 1} aci={180} olcek={0.72} />
      {/* köşelerde iç süs noktası */}
      {[[11, 11], [W - 11, 11], [11, H - 11], [W - 11, H - 11]].map(([x, y], i) => (
        <path key={"n" + i} transform={`translate(${x} ${y}) rotate(45)`} d="M0 -2.6 L2.6 0 L0 2.6 L-2.6 0 Z" fill={`url(#${g}-a)`} stroke={a.altinKoyu} strokeWidth="0.4" />
      ))}
    </svg>
  )
}

// ── ÇERÇEVE ─────────────────────────────────────────────────────────────────
/**
 * OrtaMenuCercevesi — perde + ortada tezhipli kartuş. İçine ekranın Bar'ı konur.
 * Bar DOM'da hep durur (ölçüm ve geçiş için); kapalıyken görünmez ve dokunulmaz.
 * Zemin ve çerçeve SVG'de çizilir (kartuşun sivri kenarları kutu dışına taşar).
 */
export function OrtaMenuCercevesi({ menu, theme, olcek = 1, etiket = "Okuma menüsü", children }) {
  const { acik, kapat, korunan, secimiBirak, konum } = menu
  const ac = theme.accent
  const a = altinTonlari(theme)
  const g = "vkt" + useId().replace(/[^a-zA-Z0-9]/g, "")
  const kutuRef = useRef(null)
  const [olcu, setOlcu] = useState(null)
  useLayoutEffect(() => {
    const el = kutuRef.current
    if (!el) return
    const olc = () => setOlcu(o => (o && o.en === el.offsetWidth && o.boy === el.offsetHeight ? o : { en: el.offsetWidth, boy: el.offsetHeight }))
    olc()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(olc)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const ust = konum === "ust" ? "27%" : konum === "alt" ? "71%" : "50%"
  return (
    <>
      <style>{`::highlight(${VURGU_ADI}) { background-color: ${ac}55; color: inherit; }`}</style>
      <div
        aria-hidden="true"
        onClick={kapat}
        onTouchMove={acik ? (e) => e.preventDefault() : undefined}
        style={{
          position: "fixed", inset: 0, zIndex: 89,
          background: `rgba(0,0,0,${PERDE})`,
          opacity: acik ? 1 : 0, pointerEvents: acik ? "auto" : "none",
          transition: "opacity .22s ease",
        }}
      />
      <div
        ref={kutuRef}
        role="dialog" aria-label={etiket} aria-hidden={!acik}
        data-orta-menu-acik={acik ? "" : undefined}   // açıkken okuma ekranı arka plan doldurmasını bekletir
        style={{
          position: "fixed", left: "50%", top: ust, zIndex: 90,
          transform: `translate(-50%, -50%) scale(${acik ? 1 : 0.95})`,
          // Yanlarda palmetlere yer
          // En arayüz boyutuyla en çok ×1,3 büyür — menü ekranı kaplamasın (12 Kasım 2026)
          width: `min(calc(100vw - ${2 * TASMA_YAN}px), ${Math.round(460 * Math.min(1.3, olcek))}px)`,
          maxHeight: `min(84vh, calc(100vh - ${2 * TASMA_UST + 40}px))`,
          boxSizing: "border-box", padding: "18px 22px",
          display: "flex", flexDirection: "column",
          color: theme.text,
          opacity: acik ? 1 : 0, pointerEvents: acik ? "auto" : "none",
          transition: "opacity .22s ease, transform .22s ease, top .22s ease",
        }}
      >
        {olcu && <TezhipCerceve en={olcu.en} boy={olcu.boy} theme={theme} g={g} />}

        {/* Süsler taşabilsin diye iç dolgu 8 px, dış kenar boşluğu -6 px (yerleşim değişmez) */}
        <div style={{ position: "relative", overflowY: "auto", overscrollBehavior: "contain", padding: "8px", margin: "-6px", minHeight: 0 }}>
          <SusDagitici renk={ac} pay={0} />
          {korunan && (
            <div style={{
              display: "flex", alignItems: "center", gap: "8px", margin: "0 8px 10px",
              padding: "6px 8px 6px 12px", borderRadius: "10px",
              background: `${ac}10`, border: `1px dashed ${a.altinSoluk}`,
            }}>
              <span style={{ fontSize: `${Math.round(12 * olcek)}px`, color: theme.textSecondary, flexShrink: 0 }}>Seçili:</span>
              <span style={{ flex: 1, minWidth: 0, fontSize: `${Math.round(12.5 * olcek)}px`, color: theme.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontStyle: "italic" }}>
                “{korunan.metin}”
              </span>
              <button onClick={secimiBirak} title="Seçimi bırak" aria-label="Seçimi bırak"
                style={{ flexShrink: 0, border: "none", background: "transparent", color: theme.textSecondary, cursor: "pointer", fontSize: "16px", lineHeight: 1, padding: "2px 4px" }}>
                ×
              </button>
            </div>
          )}
          {children}
        </div>
      </div>
    </>
  )
}

// ── DÜĞME ADLARI (3 Kasım 2026) ─────────────────────────────────────────────
// Menüde düğmelerin altında kısa adları (Kaydır, Menü, Tema…).
// Ekranın Bar'ı olduğu gibi kullanılır; menüde gösterilirken her ÜST DÜZEY düğmenin
// altına kısa adı eklenir. Hangi düğmenin hangi öğe olduğu, barOge()'nin verdiği
// `order` değerinden bulunur (etiketler: order → ad). Düğme olmayanlar (süre, kısım
// bilgisi, hız kutusu) ve iç düğmeler olduğu gibi kalır.
/* VURGULU DÜĞME (12 Kasım 2026 — otomatik kaydırmayı durdurmak kolay olsun). `vurgulu`: öne çıkacak
   düğmelerin `order` değerleri. Böyle bir düğme vurgu renginde dolu bir kapsül olur (beyaz
   simge ve ad, biraz daha iri, çevresinde yavaşça atan bir hale) — menünün öbür düğmeleri
   arasında ilk bakışta seçilir ve dokunma alanı büyür. */
const VURGU_CSS = `@keyframes vk-menu-vurgu{0%,100%{box-shadow:0 0 0 0 var(--vk-vurgu-hale)}50%{box-shadow:0 0 0 6px transparent}}
.vk-menu-vurgu{animation:vk-menu-vurgu 1.8s ease-in-out infinite}
@media (prefers-reduced-motion: reduce){.vk-menu-vurgu{animation:none}}`
/* KAYDIRMA DENETİMİ EN ALTTA (12 Kasım 2026 — kaydırma açıkken durdur ve hız denetimi, düğme sırası ne olursa olsun menünün en altında; durdurulunca kısa bir canlandırmayla kendi sırasına döner)
   `vurgulu` sıradaki öğeler (Durdur düğmesi + aynı sıradaki hız kutusu) bardan çıkarılıp barın
   ALTINDA ayrı bir satırda gösterilir. Kayma durunca düğme kendi yerine döner; dönüşte kısa bir
   "yerine otur" canlandırması oynar (bkz. sonVurgulu / donusAni).
   "Önceki hâlin minik görünmesi" (düğme açılırken bir an eski küçük hâli görünüyordu) bar düğmelerindeki `transition: all` yüzündendi: düğme eski
   (küçük, saydam) görünümünden yeni görünüme kayarak geçiyordu. Vurgulu düğmede geçiş kapalı;
   ayrıca alt satırda yeni bir öğe olarak çizildiği için arada hiçbir ara görünüm yok. */
const YERINE_CSS = `@keyframes vk-menu-yerine{0%{opacity:0;transform:translateY(10px) scale(.7)}60%{opacity:1;transform:translateY(-2px) scale(1.06)}100%{opacity:1;transform:none}}
.vk-menu-yerine{animation:vk-menu-yerine .45s cubic-bezier(.3,.7,.4,1) both}
@keyframes vk-menu-alt-gir{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.vk-menu-alt-gir{animation:vk-menu-alt-gir .25s ease-out both}
@media (prefers-reduced-motion: reduce){.vk-menu-yerine,.vk-menu-alt-gir{animation:none}}`
let sonVurgulu = new Set()
const donusAni = new Map()          // order → yerine dönüş zamanı (ms)
const DONUS_SURE = 700

export function barEtiketle(bar, etiketler, { theme, olcek = 1, vurgulu = [] } = {}) {
  if (!isValidElement(bar)) return bar
  const vurguKume = new Set(vurgulu)
  const simdi = Date.now()
  for (const o of sonVurgulu) if (!vurguKume.has(o)) donusAni.set(o, simdi)   // az önce durdu
  sonVurgulu = vurguKume
  const ac = theme?.accent || "#8b6a2b"
  const etiketStil = {
    fontSize: `${Math.max(9, Math.round(9.5 * olcek))}px`, lineHeight: 1.1, fontWeight: 500,
    color: theme?.textSecondary, whiteSpace: "nowrap", letterSpacing: "0.01em",
  }
  const alta = []                    // en alttaki denetim satırına taşınanlar
  const vurguDugmesi = (c, ad) => cloneElement(c, {
    key: `alt-d-${c.props.style?.order}`,
    className: [c.props.className, "vk-menu-vurgu"].filter(Boolean).join(" "),
    style: {
      ...c.props.style, order: undefined,
      "--vk-vurgu-hale": `${ac}66`,
      background: ac, color: "#fff", border: "none", transition: "none",
      borderRadius: `${Math.round(14 * olcek)}px`,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "3px",
      minWidth: `${Math.round(64 * olcek)}px`,
      padding: `${Math.round(7 * olcek)}px ${Math.round(10 * olcek)}px`,
    },
    "aria-label": c.props["aria-label"] || ad,
  },
  <span style={{ display: "flex", alignItems: "center", gap: "3px", color: "#fff" }}>{c.props.children}</span>,
  <span style={{ ...etiketStil, color: "#fff", fontWeight: 700 }}>{ad}</span>)
  const isle = (c) => {
    if (!isValidElement(c)) return c
    if (c.type === Fragment) return cloneElement(c, {}, Children.map(c.props.children, isle))
    const order = c.props?.style?.order
    // Vurgulu sıradaki her öğe (düğme + hız kutusu) alt satıra
    if (order != null && vurguKume.has(order)) {
      const ad = c.type === "button" ? etiketler.get(order) : null
      alta.push(ad ? vurguDugmesi(c, ad)
        : cloneElement(c, { key: `alt-${alta.length}`, style: { ...c.props.style, order: undefined, margin: 0 } }))
      return null
    }
    if (c.type !== "button") return c
    const ad = etiketler.get(order)
    if (!ad) return c
    const donuyor = donusAni.has(order) && simdi - donusAni.get(order) < DONUS_SURE
    return cloneElement(c, {
      className: donuyor ? [c.props.className, "vk-menu-yerine"].filter(Boolean).join(" ") : c.props.className,
      style: {
        background: "transparent", border: "none",     // düz <button> görünümü kalmasın
        ...c.props.style,
        flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "3px",
        minWidth: `${Math.round(46 * olcek)}px`,
        padding: `${Math.round(5 * olcek)}px ${Math.round(3 * olcek)}px`,
      },
      "aria-label": c.props["aria-label"] || ad,
    },
    <span style={{ display: "flex", alignItems: "center", gap: "3px" }}>{c.props.children}</span>,
    <span style={etiketStil}>{ad}</span>)
  }
  const ic = Children.map(bar.props.children, isle)
  const yeniBar = cloneElement(bar, {}, [<style key="vk-menu-css">{VURGU_CSS + YERINE_CSS}</style>, ...(ic || [])])
  if (!alta.length) return yeniBar
  return (
    <>
      {yeniBar}
      <div className="vk-menu-alt-gir" role="group" aria-label="Otomatik kaydırma" style={{
        display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap",
        gap: `${Math.round(10 * olcek)}px`, marginTop: `${Math.round(12 * olcek)}px`,
        paddingTop: `${Math.round(10 * olcek)}px`, borderTop: `1px solid ${theme?.border || "rgba(0,0,0,.12)"}`,
      }}>
        {alta}
      </div>
    </>
  )
}

// ── İLK AÇILIŞ NOTU ─────────────────────────────────────────────────────────
export function OrtaIpucu({ menu, theme, metin = "Menüyü açmak için metne dokunabilirsiniz." }) {
  if (!menu.ipucu || menu.acik) return null
  return (
    <div role="status" style={{
      position: "fixed", left: "50%", top: "calc(env(safe-area-inset-top) + 18px)", transform: "translateX(-50%)",
      zIndex: 499, background: theme.surface, color: theme.text, border: `1px solid ${theme.accent}`,
      borderRadius: "12px", padding: "9px 14px", fontSize: "12.5px", lineHeight: 1.4, maxWidth: "92vw",
      boxShadow: "0 4px 20px rgba(0,0,0,0.18)", pointerEvents: "none", textAlign: "center",
    }}>
      {metin}
    </div>
  )
}

// ── ALT BİLGİ ŞERİDİ ────────────────────────────────────────────────────────
/**
 * BilgiSeridi — menü modunda altta yarı saydam bilgi şeridi. Dokunuşları YUTMAZ
 * (pointerEvents none): altındaki metne dokunulabilir. Tek tek öğeler kendi stiline
 * pointerEvents: "auto" + role="button" vererek dokunulabilir yapılabilir (ör. kısım bilgisi).
 * @param ogeler  React düğümleri (null olanlar atlanır); aralarına ince nokta konur
 * @param onYukseklik (px) — sayfanın alt payı / hap konumları için
 */
/* KAYDIRMA YÖNÜNE GÖRE BOY: okuma alanı yukarı kaydırılınca şerit büyür (geri dönüp bakarken
   bilgi okunaklı), aşağı kaydırılınca (okurken) küçük durur. Geçiş yumuşak (transform).
   Ölçüler şeridin olağan boyuna göre: büyük ×0,94, küçük ×0,8. Yalnız büyük kaydırma alanları
   sayılır (paneller, listeler değil); yön birkaç piksel birikince değişir (titreme olmasın). */
// Yukarı kaydırınca şerit belirgin biçimde büyür (21 Aralık 2026: 0.94 → 1.08); gizlenmeden önce 0.68
const SERIT_BUYUK = 1.08, SERIT_KUCUK = 0.8, SERIT_GIDERKEN = 0.68, YON_ESIK = 24
function useSeritBuyuk() {
  const [buyuk, setBuyuk] = useState(false)
  useEffect(() => {
    let son = null, birikim = 0
    const kaydi = (e) => {
      const el = e.target === document ? (document.scrollingElement || document.documentElement) : e.target
      if (!el || typeof el.scrollTop !== "number") return
      if (el.clientHeight < (window.innerHeight || 0) * 0.5 || el.scrollHeight < el.clientHeight + 200) return
      const y = el.scrollTop
      if (!son || son.el !== el) { son = { el, y }; birikim = 0; return }
      const d = y - son.y
      son.y = y
      if (!d) return
      if (Math.sign(d) !== Math.sign(birikim)) birikim = 0
      birikim += d
      if (birikim <= -YON_ESIK) setBuyuk(true)
      else if (birikim >= YON_ESIK) setBuyuk(false)
    }
    window.addEventListener("scroll", kaydi, { capture: true, passive: true })
    return () => window.removeEventListener("scroll", kaydi, { capture: true })
  }, [])
  return buyuk
}

export function BilgiSeridi({ theme, ogeler, olcek = 1, altPay = 0, onYukseklik }) {
  const { bilgi: bilgiOpak } = useOrtaOpaklik()
  const [otoGizle] = useOrtaBilgiGizle()
  const { tip: gizleTip, sn: gizleSn } = useOrtaBilgiGizleSekli()
  const { gorunur, kucuk: giderken } = useSeritGorunur(otoGizle, gizleTip, gizleSn)
  const buyuk = useSeritBuyuk()
  // Kaydırma yönüyle gizlenirken küçülüp aşağı süzülerek kaybolur, dönerken büyüyerek gelir
  const kucukGizli = otoGizle && gizleTip === "kaydirma" && !gorunur
  const ref = useRef(null)
  const dolu = (ogeler || []).filter(Boolean)
  const cbRef = useRef(onYukseklik)
  cbRef.current = onYukseklik
  const altPayRef = useRef(altPay)
  altPayRef.current = altPay
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) { cbRef.current?.(0); return }
    const olc = () => {
      const r = el.getBoundingClientRect()
      cbRef.current?.(Math.max(0, Math.ceil((window.innerHeight || 0) - r.top) - altPayRef.current))
    }
    olc()
    let ro
    try { ro = new ResizeObserver(olc); ro.observe(el) } catch { ro = null }
    window.addEventListener("resize", olc)
    el.addEventListener("transitionend", olc)   // boy (transform) değişince ResizeObserver görmez
    return () => { try { ro && ro.disconnect() } catch { /* yoksay */ }; window.removeEventListener("resize", olc); el.removeEventListener("transitionend", olc) }
  }, [dolu.length, altPay])
  useEffect(() => () => cbRef.current?.(0), [])
  if (!dolu.length) return null
  return (
    <div ref={ref} aria-label="Okuma bilgisi" style={{
      position: "fixed", left: "50%",
      transform: kucukGizli ? "translateX(-50%) translateY(10px) scale(.5)" : `translateX(-50%) scale(${giderken ? SERIT_GIDERKEN : buyuk ? SERIT_BUYUK : SERIT_KUCUK})`,
      transformOrigin: "50% 100%",
      // altPay: altta başka bir çubuk varsa (mushafta oynatıcı) onun üstünde durur
      // zIndex 70: sûre menüsü / içindekiler (80+) ve paneller şeridin ÜSTÜNDE kalır
      // 3 Kasım 2026: "alt menü daha aşağıda olabilir" — ev çubuğu payının bir kısmına iner.
      // ALTTA BİR ÇUBUK VARSA (mushafta oynatıcı): şerit gizlenmez, oynatıcının ÜST
      // KENARINA YAPIŞIK bir sekme olur — opak, oynatıcıyla aynı zemin, alt köşeleri düz
      // (oynatıcı açıkken şerit gizlenmez, yeri değişir).
      ...(altPay > 0 ? {
        bottom: `${altPay - 1}px`, zIndex: 92,
        borderRadius: "12px 12px 0 0", borderBottom: "none",
        background: yariSaydam(theme.surface, Math.max(bilgiOpak, 0.5)), border: `1px solid ${theme.accent}25`,
        ...(bilgiOpak < 1 ? { backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" } : null),
        padding: `${Math.round(3 * olcek)}px ${Math.round(14 * olcek)}px ${Math.round(2 * olcek)}px`,
        opacity: 1, boxShadow: `0 -3px 10px ${theme.accent}10`,
      } : {
        bottom: "calc(max(2px, env(safe-area-inset-bottom) - 14px))", zIndex: 70,
        padding: `${Math.round(4 * olcek)}px ${Math.round(12 * olcek)}px`, borderRadius: "999px",
        background: yariSaydam(theme.surface, bilgiOpak), border: `1px solid ${theme.accent}30`,
        ...(bilgiOpak < 1 ? { backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" } : null),
      }),
      display: "flex", alignItems: "center", gap: "8px", maxWidth: "calc(100vw - 24px)", boxSizing: "border-box",
      color: theme.accent, fontSize: `${Math.round(11 * olcek)}px`, whiteSpace: "nowrap",
      pointerEvents: "none",
      // Otomatik gizlemede solarak kaybolur; gizliyken içindeki öğeler de dokunuş almaz (visibility)
      opacity: gorunur ? 1 : 0, visibility: gorunur ? "visible" : "hidden",
      transition: (gorunur ? "opacity .25s ease, visibility 0s" : `opacity ${kucukGizli ? ".3s" : ".4s"} ease, visibility 0s linear .4s`) +
        (kucukGizli ? ", transform .38s cubic-bezier(.55,0,.75,.4)" : ", transform .45s cubic-bezier(.22,.61,.36,1)"),
    }}>
      {dolu.map((o, i) => (
        <span key={i} style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
          {i > 0 && <span aria-hidden="true" style={{ width: "3px", height: "3px", borderRadius: "50%", background: theme.accent, opacity: 0.5, flexShrink: 0 }} />}
          <span style={{ display: "flex", alignItems: "center", gap: "4px", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>{o}</span>
        </span>
      ))}
    </div>
  )
}

// ── AYARLAR: BAR KONUMU ─────────────────────────────────────────────────────
function MenuSimgesi({ boy }) {
  return (
    <svg width={boy} height={boy} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="14" rx="3" />
      <path d="M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01" />
    </svg>
  )
}

/**
 * BarKonumSecici — Üst · Alt · Menü düğmeleri; Menü seçiliyken açıklama ve
 * "Alt bilgi şeridi" anahtarı. Simgeler ekranın kendi Ust/Alt simgeleri olarak verilir.
 */
export function BarKonumSecici({ theme, deger, onSec, UstIkon, AltIkon, ikonBoy = 13, yaziBoy = 13, bilgiAcik, onBilgi }) {
  const [otoGizle, setOtoGizle] = useOrtaBilgiGizle()
  const gizleSekli = useOrtaBilgiGizleSekli()
  const SECENEK = [
    { k: "ust", ad: "Üst", Ikon: UstIkon },
    { k: "alt", ad: "Alt", Ikon: AltIkon },
    { k: "orta", ad: "Menü", Ikon: null },
  ]
  return (
    <>
      {/* Büyük arayüz boyutunda (ör. %160) düğmeler kutudan taşmasın: sığmazsa alt satıra geçer */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
        {SECENEK.map(({ k, ad, Ikon }) => (
          <button key={k} onClick={() => onSec(k)} aria-pressed={deger === k} style={{
            flex: "1 1 auto", minWidth: 0, padding: "8px 6px", whiteSpace: "nowrap", borderRadius: "8px", fontSize: `${yaziBoy}px`, fontFamily: "inherit",
            background: `${theme.accent}12`, color: deger === k ? theme.accent : theme.text, fontWeight: deger === k ? 700 : 500,
            display: "flex", alignItems: "center", justifyContent: "center", gap: "4px",
            border: "1px solid transparent", cursor: "pointer",
            ...secimCerceve(theme, deger === k),
          }}>
            <SecimSusu sec={deger === k} theme={theme} dal={false} yaricap={8} />
            {Ikon ? <Ikon size={ikonBoy} /> : <MenuSimgesi boy={ikonBoy} />}
            {ad}
          </button>
        ))}
      </div>
      {deger === "orta" && (
        <>
          <div style={{ fontSize: `${Math.max(11, yaziBoy - 1.5)}px`, color: theme.textSecondary, lineHeight: 1.45, marginTop: "7px" }}>
            Bar ekranda durmaz; metne dokununca ortada menü olarak açılır, başka bir yere dokununca kapanır.
          </div>
          {/* BİLGİ ŞERİDİ (21 Aralık 2026) — kart: önizleme + anahtar; görünme şekli tek elmas çizgide */}
          <div style={{ marginTop: "8px" }}>
            <AyarKarti theme={theme} yazi={yaziBoy} altYazi={Math.max(10.5, yaziBoy - 2)}
              acik={bilgiAcik} onDegis={onBilgi} onizleme={<SeritOnizleme theme={theme} />}
              baslik="Altta bilgi şeridi" aciklama="Sayfa, süre gibi bilgiler; Öge Görüntüleme'deki bilgi ayarlarına göre.">
              <ElmasCizgi theme={theme} etiket="GÖRÜNME" yazi={Math.max(10.5, yaziBoy - 2)}
                secenekler={[{ id: "hep", ad: "Hep" }, { id: "sure", ad: "Süreli" }, { id: "kaydirma", ad: "Kaydırınca" }]}
                secili={otoGizle ? gizleSekli.tip : "hep"}
                onSec={(id) => { if (id === "hep") setOtoGizle(false); else { setOtoGizle(true); gizleSekli.yaz({ tip: id }) } }} />
              <div style={{ fontSize: `${Math.max(10.5, yaziBoy - 2)}px`, color: theme.textSecondary, lineHeight: 1.4, margin: "8px 2px 0", textAlign: "center" }}>
                {!otoGizle ? "Şerit hep ekranda; yukarı kaydırınca büyür."
                  : gizleSekli.tip === "sure" ? "Dokununca ya da hızlı kaydırınca görünür, süre sonunda gizlenir."
                  : "Aşağı kaydırınca küçülür, biraz sonra gizlenir; yukarı kaydırınca büyüyerek gelir."}
              </div>
              {otoGizle && gizleSekli.tip === "sure" && (
                <div style={{ marginTop: "8px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: `${Math.max(10.5, yaziBoy - 2)}px`, color: theme.textSecondary, marginBottom: "4px" }}>
                    <span>Görünme süresi</span><span style={{ color: theme.accent, fontWeight: 700 }}>{gizleSekli.sn} sn.</span>
                  </div>
                  <input type="range" min="2" max="15" value={gizleSekli.sn}
                    aria-label="Bilgi şeridinin görünme süresi"
                    onChange={e => gizleSekli.yaz({ sn: Number(e.target.value) })}
                    style={{ width: "100%", accentColor: theme.accent }} />
                </div>
              )}
            </AyarKarti>
          </div>
        </>
      )}
    </>
  )
}

/* OPAKLIK ÇEKMECESİ — okuma ekranlarının Ayarlar panelinde ayrı, açılıp kapanan bölüm.
   etiketStil: ekranın kendi bölüm başlığı stili (BAR KONUMU vb. ile aynı görünsün) */
const CEKMECE_ANAHTAR = "vukuf-opaklik-cekmece"
/* OPAKLIK AYARLARI — yalnız kaydırıcılar (başlıksız). Ayarlar paneli çekmece düzenine
   geçince (10 Kasım 2026) "Menü ve Bar" çekmecesinin içinde AltCekmece altında kullanılıyor. */
export function OpaklikAyarlari({ theme, yaziBoy = 13 }) {
  const o = useOrtaOpaklik()
  const satir = (anahtar, ad, alt, min, deger, vars) => (
    <div style={{ padding: "4px 2px 2px" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: "8px", fontSize: `${yaziBoy}px`, color: theme.text }}>
        <span style={{ flex: 1 }}>{ad}
          <span style={{ display: "block", fontSize: `${Math.max(10.5, yaziBoy - 2)}px`, color: theme.textSecondary, marginTop: "2px" }}>{alt}</span>
        </span>
        <span style={{ fontWeight: 700, color: theme.accent, fontVariantNumeric: "tabular-nums" }}>%{Math.round(deger * 100)}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <input type="range" min={min} max={1} step={0.05} value={deger} aria-label={ad}
          onChange={e => ortaOpaklikYaz({ [anahtar]: parseFloat(e.target.value) || 1 })}
          style={{ flex: 1, minWidth: 0, accentColor: theme.accent, cursor: "pointer" }} />
        <button onClick={() => ortaOpaklikYaz({ [anahtar]: vars })} title="Varsayılana döndür" aria-label={`${ad}: varsayılan`}
          style={{ border: `1px solid ${theme.border}`, background: "transparent", color: theme.textSecondary, borderRadius: "50%", width: "24px", height: "24px", cursor: "pointer", fontSize: "12px", lineHeight: 1, padding: 0 }}>↺</button>
      </div>
    </div>
  )
  return (
    <>
      {satir("menu", "Bar ya da menü zemini", "Bar üstte/alttaysa barın, Menü seçiliyse ortadaki menünün arka planı", 0.3, o.menu, OPAKLIK_VARSAYILAN.menu)}
      {satir("bilgi", "Bilgi şeridi", "Menü düzeninde alttaki sayfa, süre bilgisi şeridi", 0.3, o.bilgi, OPAKLIK_VARSAYILAN.bilgi)}
    </>
  )
}
export function OpaklikCekmecesi({ theme, yaziBoy = 13, etiketStil }) {
  const o = useOrtaOpaklik()
  const [acik, setAcik] = useState(() => { try { return localStorage.getItem(CEKMECE_ANAHTAR) === "1" } catch { return false } })
  const degis = () => setAcik(v => { const y = !v; try { localStorage.setItem(CEKMECE_ANAHTAR, y ? "1" : "0") } catch { /* yoksay */ } return y })
  const satir = (anahtar, ad, alt, min, deger, vars) => (
    <div style={{ padding: "4px 2px 2px" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: "8px", fontSize: `${yaziBoy}px`, color: theme.text }}>
        <span style={{ flex: 1 }}>{ad}
          <span style={{ display: "block", fontSize: `${Math.max(10.5, yaziBoy - 2)}px`, color: theme.textSecondary, marginTop: "2px" }}>{alt}</span>
        </span>
        <span style={{ fontWeight: 700, color: theme.accent, fontVariantNumeric: "tabular-nums" }}>%{Math.round(deger * 100)}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <input type="range" min={min} max={1} step={0.05} value={deger} aria-label={ad}
          onChange={e => ortaOpaklikYaz({ [anahtar]: parseFloat(e.target.value) || 1 })}
          style={{ flex: 1, minWidth: 0, accentColor: theme.accent, cursor: "pointer" }} />
        <button onClick={() => ortaOpaklikYaz({ [anahtar]: vars })} title="Varsayılana döndür" aria-label={`${ad}: varsayılan`}
          style={{ border: `1px solid ${theme.border}`, background: "transparent", color: theme.textSecondary, borderRadius: "50%", width: "24px", height: "24px", cursor: "pointer", fontSize: "12px", lineHeight: 1, padding: 0 }}>↺</button>
      </div>
    </div>
  )
  return (
    <div>
      <div onClick={degis} role="button" aria-expanded={acik}
        style={{ ...(etiketStil || { fontSize: "11px", color: theme.textSecondary, letterSpacing: "1px", marginBottom: "8px" }), display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", userSelect: "none" }}>
        <span>OPAKLIK</span>
        <span style={{ display: "inline-block", transition: "transform .2s ease", transform: acik ? "rotate(90deg)" : "none", fontSize: "1.1em", lineHeight: 1 }}>›</span>
      </div>
      {acik && (
        <>
          {satir("menu", "Bar ya da menü zemini", "Bar üstte/alttaysa barın, Menü seçiliyse ortadaki menünün arka planı", 0.3, o.menu, OPAKLIK_VARSAYILAN.menu)}
          {satir("bilgi", "Bilgi şeridi", "Menü düzeninde alttaki sayfa, süre bilgisi şeridi", 0.3, o.bilgi, OPAKLIK_VARSAYILAN.bilgi)}
        </>
      )}
    </div>
  )
}
