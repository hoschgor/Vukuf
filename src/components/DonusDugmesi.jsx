/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — GERİ DÖN DÜĞMESİ + DÖNÜŞ NOKTALARI LİSTESİ
   src/components/DonusDugmesi.jsx

   Kur'ân ve kitap okuma ekranlarında, bir atlamadan sonra (İçindekiler, arama,
   sayfaya git, işaret) SOL ALTTA (bar üstteyse sol üstte) beliren hap:
     [↶ Geri dön · Bakara 142]  [⌄ 3]  [✕]
   • "Geri dön" → en son bırakılan noktaya.
   • Sayı düğmesi (birden fazla nokta varsa) → "Dönüş noktaları" listesi; her
     satırda yer, nereden ayrıldığı ve ne zaman. Dokununca oraya gidilir.
   • ✕ → listeyi temizler (hap kaybolur).
   Sağ alttaki "Aramaya dön" hapıyla çakışmasın diye SOLDA duruyor.
   Ayrıntı: data/donusNoktalari.js

   KÖPRÜ DÜĞMESİ (4 Ekim 2026, kullanıcı: "buton renklendirmesini çok
   beğendim, diğer köprüler için de bu şekilde ama farklı konumda"): başka
   ekrana dönüş köprüleri ("Aramaya dön", "Tefeüle dön", "Okumaya dön") aynı
   çerçeveli görünümle SAĞDA. Eskiden dolu vurgu renginde tek satırdı.
   Her iki hap da ekrana hafif bir kayma + belirme ile giriyor.

   SÜRÜKLENEBİLİR + KONUM HAFIZASI (4 Ekim 2026). Kullanıcı: "geri dön düğmesi
   playerbar'ın üzerine çıkabiliyor; köprü düğmelerini kullanıcı sürükleyerek
   taşıyabilmeli, konum kaydedilsin; başlangıçta playerbar gibi öğeleri takip
   etsin, görünümlerine engel olmasın (meal penceresi gibi)."
     • VARSAYILAN YER ölçülen dolu alanlara göre: alttaki bar + oynatıcı
       yüksekliği (altPay) / üstteki (ustPay) — oynatıcı açılınca hap onun
       üstüne kayar, bar gizlenince aşağı iner (yumuşak geçişle).
     • SÜRÜKLE: hap 6 px'ten fazla kaydırılınca sürükleme başlar (basit dokunuş
       düğmeye tıklama olarak kalır; sürüklemeden sonraki tıklama yutulur).
       Bırakılan yer ekranın ORANI olarak saklanır (dönmede de anlamlı):
       localStorage "vukuf-hap-konum-geri" / "vukuf-hap-konum-kopru".
     • Saklanan yer de dolu alanlara SIKIŞTIRILIR: hap nereye bırakılmış olursa
       olsun oynatıcının/barın altında kalmaz, ekrandan taşmaz.
     • Sıfırlama: Ayarlar → Gezinme → "Düğme konumlarını sıfırla".

   ENGELLERDEN KAÇMA (11 Ekim 2026). Kullanıcı: "köprü butonları meal
   penceresini de tanımalı, üstüne gelememeli; kendi çerçeveleri de üst üste
   gelememeli. Meal penceresi büyüyüp küçülünce barda olduğu gibi üstünü takip
   etmeli."
     • ENGEL: `useHapEngeli(ref, acik)` ile kaydolan öğeler (meal penceresi).
       Hap bir engelle kesişirse en yakın boş yere — engelin üstüne/altına, sığmazsa
       yanına — kayar. Engel büyüyüp küçüldükçe (ResizeObserver) ya da yer
       değiştirdikçe hap da yumuşak geçişle onu izler.
     • HAPLAR BİRBİRİNİ TANIR: öncelik sırası geri → kopru → mini. Her hap,
       kendinden ÖNCELİKLİ hapları da engel sayar (eşit öncelik yok → birbirini
       iterek salınmazlar).
     • Kayıtlı konum DEĞİŞMİYOR: kaçma yalnız görüntüde. Engel kalkınca hap
       kullanıcının bıraktığı yere döner. Sürüklerken kaçma yok (parmağın altından
       kaçmasın); bırakınca uygulanıyor.
   ═══════════════════════════════════════════════════════════════════════════ */

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { guvenliAlan } from "../data/hooks/useEkranIcinde"
import { CornerUpLeft, ChevronUp, ChevronDown, X, Search, List, Bookmark, Hash, BookOpen } from "lucide-react"
import { KAYNAK_ADI } from "../data/donusNoktalari"
import { useHapOlcegi, zoomDurumu } from "../data/arayuzOlcegi"
import { useHapGorunum } from "../data/hapGorunum"
// donusNoktalari.js'e dokunmadan eklenen kaynak adları (18 Ekim 2026: paylaşılan bağlantı)
const EK_KAYNAK_ADI = { paylasim: "Paylaşılan bağlantı" }

const KAYNAK_SIMGE = { icindekiler: List, arama: Search, sayfa: Hash, isaret: Bookmark, ornek: BookOpen, geri: CornerUpLeft }

/* Giriş canlandırması — bir kez eklenen stil etiketi (hareket azaltma tercihine uyar) */
const GIRIS_CSS = `@keyframes vukuf-hap-gir{from{opacity:0;transform:translateY(var(--hap-kay,8px)) scale(.96)}to{opacity:1;transform:none}}
.vukuf-hap{animation:vukuf-hap-gir .22s cubic-bezier(.22,.61,.36,1) both}
@keyframes vukuf-hap-sure{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.vukuf-hap-sure{position:absolute;inset:0;border-radius:inherit;transform-origin:left center;pointer-events:none;animation-name:vukuf-hap-sure;animation-timing-function:linear;animation-fill-mode:forwards}
@media (prefers-reduced-motion: reduce){.vukuf-hap{animation:none}}`
function girisStiliYukle() {
  if (typeof document === "undefined" || document.getElementById("vukuf-hap-stil")) return
  const st = document.createElement("style")
  st.id = "vukuf-hap-stil"
  st.textContent = GIRIS_CSS
  document.head.appendChild(st)
}
girisStiliYukle()

/* ── KONUM HAFIZASI ─────────────────────────────────────────────────────── */
const KONUM_ONEK = "vukuf-hap-konum-"
const konumAboneleri = new Set()
function konumOku(ad) {
  try {
    const k = JSON.parse(localStorage.getItem(KONUM_ONEK + ad) || "null")
    return k && typeof k.fx === "number" && typeof k.fy === "number" ? k : null
  } catch { return null }
}
const HAP_ADLARI = ["geri", "kopru", "mini", "sesli-mini", "kuran-kucuk", "sesli-kucuk"]     // mini: uygulama geneli mini oynatıcı; sesli-mini: sesli okuma (devamlı okuma); kuran-kucuk / sesli-kucuk: oynatıcıların otomatik gizlemedeki küçük hâli (18 Ekim 2026)
export function hapKonumuVarMi() {
  return HAP_ADLARI.some(a => !!konumOku(a))
}
export function hapKonumlariniSifirla() {
  try { for (const a of HAP_ADLARI) localStorage.removeItem(KONUM_ONEK + a) } catch { /* yoksay */ }
  for (const f of konumAboneleri) f()
}

/* ── ENGEL KAYDI ────────────────────────────────────────────────────────── */
const engelElleri = new Map()      // anahtar → { el, pay } (meal penceresi vb.)
const hapAlanlari = new Map()      // hap adı → { x, y, w, h } (dinlenme yeri)
const engelAboneleri = new Set()
function engelBildir() { for (const f of engelAboneleri) f() }

/* Bir öğeyi haplar için ENGEL olarak kaydeder. `aktif` false iken (pencere
   kapalı) kayıt yok. Boyut değişimi ResizeObserver ile, yer değişimi (sürükleme,
   ekrana sığdırma düzeltmesi) her çizimde bildiriliyor.
   pay: öğenin kutusundan taşan süs için ek boşluk (meal penceresinin dalları). */
export function useHapEngeli(ref, aktif = true, pay = 0) {
  useLayoutEffect(() => {
    if (!aktif) return
    const el = ref.current
    if (!el) return
    const anahtar = {}
    engelElleri.set(anahtar, { el, pay })
    engelBildir()
    let ro = null
    try { ro = new ResizeObserver(() => engelBildir()); ro.observe(el) } catch { ro = null }
    return () => {
      try { ro && ro.disconnect() } catch { /* yoksay */ }
      engelElleri.delete(anahtar)
      engelBildir()
    }
  }, [aktif, ref, pay])
  useLayoutEffect(() => { if (aktif) engelBildir() })
}

function kesisir(a, b, pay) {
  return a.x < b.r + pay && a.x + a.w > b.l - pay && a.y < b.b + pay && a.y + a.h > b.t - pay
}
/* Hap dikdörtgeni engellerden birine değiyorsa en yakın boş yere taşı.
   Adaylar: engelin üstü, altı, solu, sağı — sınırlar içinde kalan ve HİÇBİR
   engelle kesişmeyen aday arasından ilk yere en yakın olanı. */
function engeldenKac(x0, y0, w, h, s, engeller) {
  if (!engeller.length || !w || !h) return [x0, y0]
  let x = x0, y = y0
  for (let tur = 0; tur < 4; tur++) {
    const e = engeller.find(e => kesisir({ x, y, w, h }, e, KENAR))
    if (!e) break
    const adaylar = [
      [x, e.t - KENAR - h], [x, e.b + KENAR],
      [e.l - KENAR - w, y], [e.r + KENAR, y],
    ].filter(([ax, ay]) => ax >= s.minX - 0.5 && ax <= s.maxX + 0.5 && ay >= s.minY - 0.5 && ay <= s.maxY + 0.5)
    const temiz = adaylar.filter(([ax, ay]) => !engeller.some(g => kesisir({ x: ax, y: ay, w, h }, g, KENAR - 0.5)))
    const secim = (temiz.length ? temiz : adaylar)
      .sort((p, q) => Math.hypot(p[0] - x0, p[1] - y0) - Math.hypot(q[0] - x0, q[1] - y0))[0]
    if (!secim) break
    x = secim[0]; y = secim[1]
    if (temiz.length) break
  }
  return [x, y]
}

const ESIK = 6        // px — bunu aşmadan sürükleme başlamaz
const KENAR = 8       // px — dolu alanlardan / ekran kenarından en az boşluk
const BEKLE_SURUKLE = 280   // ms — kaydırma geçiren hapta dikey sürükleme için basılı tutma

/* ── KAYDIRMAYI ALTTAKİ SAYFAYA GEÇİR (7 Ekim 2026) ──
   Kullanıcı: "oynatıcı açıkken diğer eserler içinde gezme işlemi scrollde
   zorlaştı." Sabit (fixed) hap parmağın kaydırdığı bölgede duruyor; üstünden
   başlayan kaydırma hapı sürüklüyor ya da hiçbir şeyi kaydırmıyordu (fixed
   öğenin kaydırma zinciri kitabın iç kaydırıcısına ulaşmaz).
   ÇÖZÜM (yalnız `kaydirGecir` verilen hapta — mini oynatıcı):
     • Dokunmatikte hızlı DİKEY kaydırma → alttaki kaydırıcı kaydırılır,
       parmak kalkınca doğal bir ataletle süzülür.
     • YATAY çekiş ya da kısa basılı tutup (~0,3 sn) çekiş → hap sürüklenir.
     • Fare tekerleği hap üzerindeyken de alttaki sayfayı kaydırır. */
function altindakiKaydirici(x, y, kendi) {
  try {
    const liste = document.elementsFromPoint(x, y)
    for (const el of liste) {
      if (kendi && kendi.contains(el)) continue
      let e = el
      while (e && e !== document.body && e !== document.documentElement) {
        const st = getComputedStyle(e)
        if (/(auto|scroll)/.test(st.overflowY) && e.scrollHeight > e.clientHeight + 1) return e
        e = e.parentElement
      }
      break
    }
  } catch { /* yoksay */ }
  return document.scrollingElement || document.documentElement
}
let ataletIptal = null
function ataletDurdur() { if (ataletIptal) { ataletIptal(); ataletIptal = null } }
function ataletBaslat(el, hiz) {   // hiz: px/ms, kaydırma yönünde
  ataletDurdur()
  if (!el || Math.abs(hiz) < 0.05) return
  let v = Math.max(-6, Math.min(6, hiz)), son = performance.now(), id = 0
  const adim = (an) => {
    const dt = Math.min(40, an - son); son = an
    const once = el.scrollTop
    el.scrollTop = once + v * dt
    v *= Math.pow(0.9975, dt)
    if (Math.abs(v) < 0.02 || el.scrollTop === once) { ataletIptal = null; return }
    id = requestAnimationFrame(adim)
  }
  id = requestAnimationFrame(adim)
  const dur = () => { cancelAnimationFrame(id); window.removeEventListener("pointerdown", dur, true) }
  window.addEventListener("pointerdown", dur, true)   // ekrana dokununca atalet durur
  ataletIptal = dur
}

/* Sürüklenebilir hap konumu.
   yan: "sol" | "sag" | "orta" (varsayılan yatay yer) · altta: varsayılan alt mı üst mü
   altPay / ustPay: alttaki / üstteki DOLU alanın yüksekliği (bar + oynatıcı)
   ek: varsayılan yerde ek kayma (iki hap üst üste gelmesin)
   olceksiz: düğme boyutu zoom'u uygulanmaz (kendi ölçeğini taşıyan öğe — kaydırma menüsü) */
export function useHapKonumu({ ad, yan, altta, altPay = 0, ustPay = 0, ek = 0, kaydirGecir = false, olceksiz = false }) {
  const ref = useRef(null)
  const [boyut, setBoyut] = useState({ w: 0, h: 0 })
  /* DÜĞME BOYUTU (17 Kasım 2026, Ayarlar → Düğme boyutu; data/arayuzOlcegi.js): hap CSS zoom
     ile büyür/küçülür. Konum (left/top) ekran pikseliyle hesaplanır → zoom'a bölünerek yazılır;
     boyut ekrandaki gerçek boy olarak tutulur (eski WebKit zoom'unda ölçü ölçekle çarpılır). */
  const olcekAyar = useHapOlcegi()
  const zb = zoomDurumu()
  const z = zb.var && !olceksiz ? olcekAyar : 1
  const zRef = useRef(z); zRef.current = z
  const olcRef = useRef(null)
  // Ekran ölçüsü HER ÇİZİMDE pencereden okunur (bkz. aşağıdaki "dönme" notu);
  // bu sayaç yalnız yeniden çizdirmek için.
  const [, setEkranSurum] = useState(0)
  const [kayitli, setKayitli] = useState(() => konumOku(ad))
  const [canli, setCanli] = useState(null)              // sürüklenirken {x, y}
  const [, setEngelSurum] = useState(0)                 // engel değişince yeniden çiz
  const [gecis, setGecis] = useState(false)             // ilk ölçümden sonra açılır (yanlış yerden kaymasın)
  const bilgi = useRef({ id: null, x0: 0, y0: 0, sx: 0, sy: 0, aday: false })
  const suruklendi = useRef(false)

  // Boyut (içerik değişince — liste sayısı, etiket uzunluğu)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const olc = () => {
      const r = el.getBoundingClientRect()
      const c = zoomDurumu().gorsel ? 1 : zRef.current
      const w = r.width * c, h = r.height * c
      setBoyut(b => (Math.abs(b.w - w) > 0.5 || Math.abs(b.h - h) > 0.5 ? { w, h } : b))
    }
    olcRef.current = olc
    olc()
    let ro = null
    try { ro = new ResizeObserver(olc); ro.observe(el) } catch { ro = null }
    const t = requestAnimationFrame(() => setGecis(true))
    return () => { try { ro && ro.disconnect() } catch { /* yoksay */ }; cancelAnimationFrame(t) }
  }, [])
  // Ölçek değişince yeniden ölç (ResizeObserver zoom değişimini her tarayıcıda bildirmeyebilir)
  useLayoutEffect(() => { olcRef.current && olcRef.current() }, [z])
  /* ★ DÖNME (4 Ekim 2026, kullanıcı: "yatay moda çevrilince butonlar yatayda
     belirli sınırda sürüklenebiliyor"). Ekran ölçüsü bir duruma (state)
     yazılıyor ve yalnız `resize`ta tazeleniyordu; iOS dönmede `resize`ı
     innerWidth henüz ESKİ (dikey) değerdeyken gönderebiliyor → sınır dikeydeki
     ~430 px'te kalıyor, hap ekranın sol kısmında hapsoluyordu. ARTIK ölçü her
     çizimde ve sürüklemenin her adımında pencereden TAZE okunuyor; dönmeden
     sonra da birkaç kez (gecikmeli) yeniden çizdiriliyor. */
  useEffect(() => {
    const zamanlar = []
    const yenile = () => {
      setEkranSurum(n => n + 1)
      // iOS ölçüyü geç oturtuyor: oturduktan sonra bir kez daha
      zamanlar.push(setTimeout(() => setEkranSurum(n => n + 1), 350))
      zamanlar.push(setTimeout(() => setEkranSurum(n => n + 1), 900))
    }
    window.addEventListener("resize", yenile)
    window.addEventListener("orientationchange", yenile)
    const vv = window.visualViewport
    if (vv) vv.addEventListener("resize", yenile)
    const sifirla = () => setKayitli(null)
    konumAboneleri.add(sifirla)
    const engelDegisti = () => setEngelSurum(n => (n + 1) % 1000000)
    engelAboneleri.add(engelDegisti)
    return () => {
      window.removeEventListener("resize", yenile)
      window.removeEventListener("orientationchange", yenile)
      if (vv) vv.removeEventListener("resize", yenile)
      zamanlar.forEach(clearTimeout)
      konumAboneleri.delete(sifirla)
      engelAboneleri.delete(engelDegisti)
      if (hapAlanlari.delete(ad)) engelBildir()
    }
  }, [ad])

  // Sınırlar o anki pencereden (sürüklemede her adımda yeniden hesaplanır)
  const sinirHesapla = () => {
    const g = guvenliAlan()
    const vw = window.innerWidth, vh = window.innerHeight
    const minX = g.sol + KENAR, maxX = Math.max(minX, vw - g.sag - KENAR - boyut.w)
    const minY = Math.max(ustPay, g.ust) + KENAR
    const maxY = Math.max(minY, vh - Math.max(altPay, g.alt) - KENAR - boyut.h)
    return { minX, maxX, minY, maxY, vw, vh }
  }
  const { minX, maxX, minY, maxY, vw, vh } = sinirHesapla()
  const sik = (v, a, b) => Math.max(a, Math.min(b, v))
  let x, y
  if (canli) { x = canli.x; y = canli.y }
  else if (kayitli) { x = kayitli.fx * vw; y = kayitli.fy * vh }
  else {
    x = yan === "sol" ? minX + 6 : yan === "orta" ? (minX + maxX) / 2 : maxX - 6
    y = altta ? maxY - 2 - ek : minY + 2 + ek
  }
  x = sik(x, minX, maxX); y = sik(y, minY, maxY)

  // ENGELLER: kayıtlı öğeler (meal penceresi) + bu haptan ÖNCELİKLİ haplar
  if (!canli) {
    const sira = HAP_ADLARI.indexOf(ad)
    const engeller = []
    for (const { el, pay } of engelElleri.values()) {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && r.height > 0) engeller.push({ l: r.left - pay, t: r.top - pay, r: r.right + pay, b: r.bottom + pay })
    }
    for (const [hAd, a] of hapAlanlari) {
      if (hAd === ad) continue
      const hs = HAP_ADLARI.indexOf(hAd)
      if (hs >= 0 && (sira < 0 || hs < sira)) engeller.push({ l: a.x, t: a.y, r: a.x + a.w, b: a.y + a.h })
    }
    ;[x, y] = engeldenKac(x, y, boyut.w, boyut.h, { minX, maxX, minY, maxY }, engeller)
  }

  // Dinlenme yerini diğer haplara bildir (sürüklerken değil; değişmişse)
  useLayoutEffect(() => {
    if (canli || !boyut.w) return
    const o = hapAlanlari.get(ad)
    if (o && Math.abs(o.x - x) < 0.5 && Math.abs(o.y - y) < 0.5 && Math.abs(o.w - boyut.w) < 0.5 && Math.abs(o.h - boyut.h) < 0.5) return
    hapAlanlari.set(ad, { x, y, w: boyut.w, h: boyut.h })
    engelBildir()
  })

  // Sınırlar her çizimde güncel; pencere dinleyicileri bunları buradan okur
  const sinir = useRef({})
  sinir.current = sinirHesapla   // sürükleme adımlarında TAZE sınır için
  const canliRef = useRef(null)
  canliRef.current = canli

  /* Sürükleme PENCERE dinleyicileriyle izleniyor: fare hızlı çekilince imleç
     haptan çıkıyor ve hapın kendi olayları kesiliyordu; işaretçi yakalama
     (pointer capture) ise baştan alınırsa içteki düğmenin tıklaması kayboluyor. */
  const olaylar = {
    onPointerDown: (e) => {
      if (e.button != null && e.button > 0) return
      const b = { id: e.pointerId, x0: x, y0: y, sx: e.clientX, sy: e.clientY, aday: true,
        t0: performance.now(), kay: null, st0: 0, ornek: [] }
      bilgi.current = b
      suruklendi.current = false
      const gecir = kaydirGecir && e.pointerType !== "mouse"
      const hareket = (ev) => {
        if (ev.pointerId !== b.id) return
        const dx = ev.clientX - b.sx, dy = ev.clientY - b.sy
        if (b.aday) {
          if (Math.hypot(dx, dy) <= ESIK) return
          b.aday = false
          // Hızlı ve dikey çekiş → sayfayı kaydır (hap yerinde kalır)
          if (gecir && Math.abs(dy) > Math.abs(dx) && performance.now() - b.t0 < BEKLE_SURUKLE) {
            b.kay = altindakiKaydirici(b.sx, b.sy, ref.current)
            b.st0 = b.kay ? b.kay.scrollTop : 0
          }
        }
        suruklendi.current = true
        if (ev.cancelable) ev.preventDefault()
        if (b.kay) {
          b.kay.scrollTop = b.st0 - dy
          const an = performance.now()
          b.ornek.push({ an, y: ev.clientY })
          while (b.ornek.length > 2 && an - b.ornek[0].an > 90) b.ornek.shift()
          return
        }
        const s = sinir.current()
        setCanli({ x: sik(b.x0 + dx, s.minX, s.maxX), y: sik(b.y0 + dy, s.minY, s.maxY) })
      }
      const bitti = (ev) => {
        if (ev.pointerId !== b.id) return
        window.removeEventListener("pointermove", hareket)
        window.removeEventListener("pointerup", bitti)
        window.removeEventListener("pointercancel", bitti)
        if (b.kay) {
          // Parmak kalktı: son ~90 ms'nin hızıyla süzül
          const o = b.ornek, ilk = o[0], son = o[o.length - 1]
          const dt = ilk && son ? son.an - ilk.an : 0
          if (ev.type === "pointerup" && dt > 0 && performance.now() - son.an < 80) ataletBaslat(b.kay, -(son.y - ilk.y) / dt)
          b.kay = null
          return
        }
        const c = canliRef.current
        if (!b.aday && c && ev.type === "pointerup") {
          const s = sinir.current()
          const yeni = { fx: c.x / s.vw, fy: c.y / s.vh }
          try { localStorage.setItem(KONUM_ONEK + ad, JSON.stringify(yeni)) } catch { /* kota */ }
          setKayitli(yeni)
        }
        setCanli(null)
      }
      window.addEventListener("pointermove", hareket, { passive: false })
      window.addEventListener("pointerup", bitti)
      window.addEventListener("pointercancel", bitti)
    },
    // Fare tekerleği: hap üzerindeyken de alttaki sayfa kaysın
    ...(kaydirGecir ? {
      onWheel: (e) => {
        const k = altindakiKaydirici(e.clientX, e.clientY, ref.current)
        if (k) k.scrollTop += e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
      },
    } : {}),
    // Sürüklemenin ardından gelen tıklama düğmeyi tetiklemesin
    onClickCapture: (e) => {
      if (suruklendi.current) { e.stopPropagation(); e.preventDefault() }
      suruklendi.current = false
    },
  }
  const stil = {
    position: "fixed", left: `${Math.round(x) / z}px`, top: `${Math.round(y) / z}px`,
    ...(z !== 1 ? { zoom: z } : {}),
    touchAction: "none", userSelect: "none", WebkitUserSelect: "none",
    cursor: canli ? "grabbing" : undefined,
    transition: canli || !gecis ? "none" : "left .22s ease, top .22s ease",
  }
  // Liste nereye açılsın: hap ekranın alt yarısındaysa YUKARI, sol yarısındaysa sola yaslı
  // ekranEn(pay): zoom'lu hap içinde "ekran eni − pay" (vw zoom'la büyüyebilir → piksel verilir)
  const ekranEn = (pay = 28) => `${Math.max(120, Math.floor((vw - pay) / z))}px`
  return { ref, stil, olaylar, surukleniyor: !!canli, yukari: y + boyut.h / 2 > vh / 2, solda: x + boyut.w / 2 < vw / 2, olcek: z, ekranEn }
}

/* Ortak hap kabuğu: yüzey zemin, vurgu çerçeve, yumuşak gölge */
const hapKabuk = (theme) => ({
  display: "flex", alignItems: "center", gap: "2px", maxWidth: "100%",
  background: theme.surface, border: `1px solid ${theme.accent}`, borderRadius: "22px",
  padding: "3px", boxShadow: "0 4px 16px rgba(0,0,0,0.22)",
})
/* Ana eylem: soluk vurgu zeminli iç düğme — simge + iki satır (başlık / ayrıntı) */
const anaEylem = (theme) => ({
  display: "flex", alignItems: "center", gap: "7px", minWidth: 0,
  padding: "5px 11px 5px 9px", borderRadius: "19px", border: "none",
  background: `${theme.accent}14`, color: theme.accent, cursor: "pointer", fontFamily: "inherit", textAlign: "left",
})
const kapatDugme = (theme) => ({
  display: "flex", alignItems: "center", justifyContent: "center", width: "28px", height: "28px", flexShrink: 0,
  borderRadius: "50%", border: "none", background: "transparent", color: theme.textSecondary, cursor: "pointer",
})
function IkiSatir({ theme, baslik, alt }) {
  return (
    <span style={{ display: "flex", flexDirection: "column", minWidth: 0, lineHeight: 1.15 }}>
      <span style={{ fontSize: "12.5px", fontWeight: 700, whiteSpace: "nowrap" }}>{baslik}</span>
      {alt && (
        <span style={{
          fontSize: "10.5px", color: theme.textSecondary, whiteSpace: "nowrap",
          overflow: "hidden", textOverflow: "ellipsis", maxWidth: "170px",
        }}>{alt}</span>
      )}
    </span>
  )
}

/* KENDİLİĞİNDEN KAYBOLMA (data/hapGorunum.js) — hapın vurgu boyası süre boyunca sağdan sola
   azalır (geri sayar gibi), bitince hap kaybolur. Fareyle üzerindeyken, liste açıkken ya da
   sürüklenirken durur. anahtar değişince (yeni nokta / yeni köprü) baştan başlar. */
function SureBoyasi({ theme, sure, anahtar, durdur, onBitti }) {
  return (
    <span key={anahtar} aria-hidden="true" className="vukuf-hap-sure" onAnimationEnd={onBitti}
      style={{ background: `${theme.accent}26`, animationDuration: `${sure}s`, animationPlayState: durdur ? "paused" : "running", zIndex: 0 }} />
  )
}
// Süreli kipte içteki düğmeler boyanın üstünde; ana düğmenin kendi soluk zemini yok (boya o)
const ustte = { position: "relative", zIndex: 1 }
function useFareUstunde() {
  const [ustunde, setUstunde] = useState(false)
  return [ustunde, {
    onPointerEnter: (e) => { if (e.pointerType === "mouse") setUstunde(true) },
    onPointerLeave: (e) => { if (e.pointerType === "mouse") setUstunde(false) },
  }]
}

/* KÖPRÜ DÜĞMESİ — başka ekrana dönüş (Aramaya / Tefeüle / Okumaya dön). SAĞDA.
   ustuste: "Geri dön" hapı da görünüyorsa varsayılan yerde bir sıra yukarı.
   Ayarlarda köprü düğmeleri kapalıysa hiç gösterilmez. */
export function KopruDugmesi(props) {
  const g = useHapGorunum()
  const anahtar = `${props.baslik}|${props.alt || ""}`
  const [biten, setBiten] = useState(null)
  if (!g.kopru.acik || (g.kopru.sureli && biten === anahtar)) return null
  return <KopruHapi {...props} sureli={g.kopru.sureli} sure={g.kopru.sure} anahtar={anahtar} onBitti={() => setBiten(anahtar)} />
}
function KopruHapi({ theme, ikon: Ikon = CornerUpLeft, baslik, alt, onGit, onKapat, altta = true, altPay = 0, ustPay = 0, ustuste = false, sureli, sure, anahtar, onBitti }) {
  const k = useHapKonumu({ ad: "kopru", yan: "sag", altta, altPay, ustPay, ek: ustuste ? 52 : 0 })
  const [ustunde, fare] = useFareUstunde()
  return (
    <div ref={k.ref} className="vukuf-hap" {...k.olaylar} {...fare} style={{
      ...k.stil, zIndex: k.surukleniyor ? 125 : 120,
      "--hap-kay": altta ? "8px" : "-8px", maxWidth: `min(260px, ${k.ekranEn()})`,
      ...hapKabuk(theme),
      ...(sureli ? { overflow: "hidden", isolation: "isolate" } : {}),
      boxShadow: k.surukleniyor ? "0 10px 28px rgba(0,0,0,0.32)" : hapKabuk(theme).boxShadow,
    }}>
      {sureli && <SureBoyasi theme={theme} sure={sure} anahtar={anahtar} durdur={ustunde || k.surukleniyor} onBitti={onBitti} />}
      <button onClick={onGit} style={sureli ? { ...anaEylem(theme), ...ustte, background: "transparent" } : anaEylem(theme)} title={baslik}>
        <Ikon size={16} style={{ flexShrink: 0 }} />
        <IkiSatir theme={theme} baslik={baslik} alt={alt} />
      </button>
      {onKapat && (
        <button onClick={onKapat} title="Kapat" aria-label="Kapat" style={sureli ? { ...kapatDugme(theme), ...ustte } : kapatDugme(theme)}>
          <X size={14} />
        </button>
      )}
    </div>
  )
}

function zamanYazi(z) {
  const sn = Math.floor((Date.now() - (z || 0)) / 1000)
  if (sn < 60) return "az önce"
  const dk = Math.floor(sn / 60)
  if (dk < 60) return `${dk} dk önce`
  return `${Math.floor(dk / 60)} sa önce`
}

export default function DonusDugmesi({ theme, noktalar, onGit, onTemizle, altta = true, altPay = 0, ustPay = 0 }) {
  const [listeAcik, setListeAcik] = useState(false)
  const g = useHapGorunum()
  const [biten, setBiten] = useState(null)
  if (!noktalar || !noktalar.length) return null
  const son = noktalar[noktalar.length - 1]
  const anahtar = `${noktalar.length}|${son.z || ""}|${son.sayfa || ""}`
  if (g.geri.sureli && biten === anahtar) return null
  return <DonusHapi {...{ theme, noktalar, onGit, onTemizle, altta, altPay, ustPay, listeAcik, setListeAcik,
    sureli: g.geri.sureli, sure: g.geri.sure, anahtar, onBitti: () => { setListeAcik(false); setBiten(anahtar) } }} />
}

/* Hap ayrı bileşen: konum kancası yalnız hap GÖRÜNÜRKEN çalışsın (boş listede
   erken dönüş kancaların sırasını bozmasın). */
function DonusHapi({ theme, noktalar, onGit, onTemizle, altta, altPay, ustPay, listeAcik, setListeAcik, sureli, sure, anahtar, onBitti }) {
  const k = useHapKonumu({ ad: "geri", yan: "sol", altta, altPay, ustPay })
  const [ustunde, fare] = useFareUstunde()
  const ac = theme.accent
  const sonIdx = noktalar.length - 1
  const son = noktalar[sonIdx]
  const git = (i) => { setListeAcik(false); onGit?.(i) }

  return (
    <>
      {listeAcik && (
        <div onClick={() => setListeAcik(false)} style={{ position: "fixed", inset: 0, zIndex: 119 }} />
      )}
      <div ref={k.ref} className="vukuf-hap" {...k.olaylar} {...fare} style={{
        ...k.stil,
        // Liste açıkken / sürüklenirken köprü hapının da üstünde kalsın
        zIndex: listeAcik || k.surukleniyor ? 122 : 120,
        "--hap-kay": altta ? "8px" : "-8px",
        maxWidth: `min(330px, ${k.ekranEn()})`,
      }}>
        {/* HAP */}
        <div style={{
          ...hapKabuk(theme), boxShadow: k.surukleniyor ? "0 10px 28px rgba(0,0,0,0.32)" : hapKabuk(theme).boxShadow,
          ...(sureli ? { position: "relative", overflow: "hidden", isolation: "isolate" } : {}),
        }}>
          {sureli && <SureBoyasi theme={theme} sure={sure} anahtar={anahtar} durdur={ustunde || listeAcik || k.surukleniyor} onBitti={onBitti} />}
          <button onClick={() => git(sonIdx)} title={`Geri dön: ${son.etiket}`} style={sureli ? { ...anaEylem(theme), ...ustte, background: "transparent" } : anaEylem(theme)}>
            <CornerUpLeft size={16} style={{ flexShrink: 0 }} />
            <IkiSatir theme={theme} baslik="Geri dön" alt={son.etiket} />
          </button>
          {noktalar.length > 1 && (
            <button onClick={() => setListeAcik(v => !v)} aria-expanded={listeAcik}
              title="Dönüş noktaları" aria-label={`Dönüş noktaları (${noktalar.length})`}
              style={{
                display: "flex", alignItems: "center", gap: "2px", height: "32px", padding: "0 8px",
                borderRadius: "16px", border: "none", cursor: "pointer", fontFamily: "inherit",
                background: listeAcik ? ac : "transparent", color: listeAcik ? "#fff" : theme.textSecondary,
                fontSize: "12px", fontWeight: 700, ...(sureli ? ustte : {}),
              }}>
              {noktalar.length}
              {(k.yukari ? !listeAcik : listeAcik) ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          )}
          <button onClick={() => { setListeAcik(false); onTemizle?.() }} title="Dönüş noktalarını temizle" aria-label="Kapat"
            style={sureli ? { ...kapatDugme(theme), ...ustte } : kapatDugme(theme)}>
            <X size={14} />
          </button>
        </div>

        {/* LİSTE — en yeni üstte. Hap ekranın alt yarısındaysa YUKARI, üst
            yarısındaysa AŞAĞI açılır; sağ yarıdaysa sağa yaslanır. Sürükleme
            listeden başlamasın (kaydırılabilsin) diye olaylar burada durduruluyor. */}
        {listeAcik && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            style={{
            position: "absolute",
            ...(k.yukari ? { bottom: "calc(100% + 6px)" } : { top: "calc(100% + 6px)" }),
            ...(k.solda ? { left: 0 } : { right: 0 }),
            touchAction: "pan-y",
            width: `min(300px, ${k.ekranEn()})`, maxHeight: `min(${Math.round(window.innerHeight * 0.52 / k.olcek)}px, 360px)`, overflowY: "auto",
            background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "14px",
            boxShadow: "0 8px 28px rgba(0,0,0,0.25)", padding: "6px",
          }}>
            <div style={{ fontSize: "10.5px", fontWeight: 700, letterSpacing: "0.06em", color: theme.textSecondary, padding: "4px 8px 6px" }}>
              DÖNÜŞ NOKTALARI
            </div>
            {noktalar.map((n, i) => ({ n, i })).reverse().map(({ n, i }) => {
              const Simge = KAYNAK_SIMGE[n.kaynak] || CornerUpLeft
              return (
                <button key={`${i}-${n.z}`} onClick={() => git(i)}
                  style={{
                    width: "100%", display: "flex", alignItems: "center", gap: "9px", textAlign: "left",
                    padding: "8px", borderRadius: "10px", border: "none", cursor: "pointer", fontFamily: "inherit",
                    background: i === sonIdx ? `${ac}12` : "transparent", color: theme.text,
                  }}>
                  <Simge size={14} color={ac} style={{ flexShrink: 0 }} />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: "13px", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{n.etiket}</span>
                    <span style={{ display: "block", fontSize: "10.5px", color: theme.textSecondary }}>
                      {(KAYNAK_ADI[n.kaynak] || EK_KAYNAK_ADI[n.kaynak]) ? `${KAYNAK_ADI[n.kaynak] || EK_KAYNAK_ADI[n.kaynak]} ile ayrıldınız` : "Ayrıldığınız yer"} · {zamanYazi(n.z)}
                    </span>
                  </span>
                </button>
              )
            })}
            <button onClick={() => { setListeAcik(false); onTemizle?.() }}
              style={{
                width: "100%", marginTop: "4px", padding: "7px", borderRadius: "9px", cursor: "pointer",
                border: `1px solid ${theme.border}`, background: "transparent", color: theme.textSecondary,
                fontSize: "11.5px", fontWeight: 600, fontFamily: "inherit",
              }}>
              Listeyi temizle
            </button>
          </div>
        )}
      </div>
    </>
  )
}
