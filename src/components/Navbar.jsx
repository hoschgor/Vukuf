/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
import { RASTGELE_AD } from "../styles/rastgeleTema"
import SecimSusu, { secimCerceve } from "./SecimSusu"
import { useTemaTaslagi, TaslakDugmeleri } from "./OzelTemaTaslak"
import { useRef, useState, useEffect, lazy, Suspense } from "react"
import { Link, useLocation } from "react-router-dom"
import { BookOpen, Search, Shuffle, Menu, X, Palette, Info, Type, Sparkles, Settings, HardDrive, Brain, History, HelpCircle, Library, Compass, Bookmark, Maximize2, CornerUpLeft, Link2, ScrollText } from "lucide-react"
import { useApp, ozelMi } from "../AppContext"
import { useMediaQuery } from "../data/hooks/useMediaQuery"
import IosSwitch from "./IosSwitch"
import AltSayfa from "./AltSayfa"
import Katlanir from "./Katlanir"
import { HizbYildizi, KalemCizgisi } from "./HoverSus"
// Yardım ve Veriler yalnız açılınca gerekiyor: uygulama açılışındaki ana paketten çıkarıldı
const YardimPaneli = lazy(() => import("./YardimPaneli"))
const BaglantiAc = lazy(() => import("./BaglantiAc"))
const VeriAyarlari = lazy(() => import("./VeriAyarlari"))
const SurumNotlari = lazy(() => import("./SurumNotlari"))
import DugmeBoyutuAyari from "./DugmeBoyutuAyari"
import { useHapOlcegi, useOlcekAyari } from "../data/arayuzOlcegi"
import { saatSeridiOku, saatSeridiYaz } from "../data/saatSeridi"
import TemaSecici, { TemaOnizlemesi } from "./TemaSecici"
import { ypDegisken } from "./yatayDuzen"
import { themes } from "../styles/themes"
import { useGecmisAyari, gecmisOku, useGecmisBayragi, OKUNAN_SAYFA_AYAR, GECEN_SURE_AYAR } from "../data/gecmis"
import { useKitaplikModu, modYaz, secimYaz, hapYaz, modOzeti, ModKartlari, EserSecici, OkumaModuSecici, okumaModuOku, okumaModuYaz } from "./KitaplikModu"
import DalCentik from "./DalCentik"
import GezinmeDugmeAyari from "./GezinmeDugmeAyari"
import { useDonusAyari } from "../data/donusNoktalari"
import { useHapGorunum } from "../data/hapGorunum"

/* ═══════════════════════════════════════════════════════════════════════════
   AYARLARIN TEK KAPIDA TOPLANMASI (24 Eylül 2026)

   Eskiden sağ üstte İKİ düğme vardı: Sparkles (yalnız Kitaplık sayfasında
   görünen "Görünüm ayarları") ve Palette (tema açılır menüsü). Veri yedekleme
   eklenince üçüncü bir düğme koymak yerine hepsi TEK DİŞLİ altında toplandı:
       AYARLAR → TEMA · GÖRÜNÜM · VERİLER
   Panel gövdesi yine `AltSayfa` (alttan açılan, sürükleyerek kapanan sayfa) —
   uzun içerikte kendiliğinden `pan-y`ye geçip kaydırmayı doğru yönettiği için
   Veriler bölümü panelin boyunu uzatsa da davranış bozulmuyor.

   NE DEĞİŞMEDİ (bilerek): tema listesi, özel tema modalı, Dinamik Mod ve Giriş
   Animasyonu anahtarları, hamburger menü ve yönlendirmeler AYNEN duruyor.
   Yalnız AÇILDIKLARI YER değişti. Böylece çalışan hiçbir davranış bozulmadı.

   Dinamik Mod satırı artık her sayfada görünüyor (eskiden yalnız "/" idi).
   Ayar Kitaplık'a ait olduğu için açıklamasında bu yazıyor; başka sayfadan
   açılıp kapatılması zararsız, değer localStorage'a yazılıp olay yayınlanıyor.
   ═══════════════════════════════════════════════════════════════════════════ */

/* ── ÜST ÇENTİK EK PAYI — TEK AYAR NOKTASI ──────────────────────────────────
   `env(safe-area-inset-top)` cihazın bildirdiği çentik payıdır; içerik tam o
   çizgide başlar ve görsel olarak saate "yapışık" durur. Saatle bar arasında birkaç piksel nefes payı amaçlandı; bu sayı o pay:
     BÜYÜT → bar ve içindekiler AŞAĞI iner · KÜÇÜLT → yukarı çıkar · 0 → eski hâl
   Çentiksiz cihazlarda env() 0 döner; orada da bu pay kadar boşluk kalır, o
   yüzden abartılmamalı.
   ⚠ ÜÇ DOSYADA AYNI OLMALI: Navbar.jsx · KuranOkuma.jsx · OkumaEkrani.jsx
   ───────────────────────────────────────────────────────────────────────── */
const UST_CENTIK_EK = 6

const paletRenkleri = [
  { key: "background", label: "Arka Plan" },
  { key: "surface", label: "Yüzey" },
  { key: "text", label: "Yazı" },
  { key: "textSecondary", label: "İkincil Yazı" },
  { key: "accent", label: "Vurgu" },
  { key: "lugatHighlight", label: "Lügat Rengi" },
  { key: "ayetNoRengi", label: "Âyet No Rengi" },
  { key: "border", label: "Kenarlık" },
]

// Panel satırı: başlık + açıklama + anahtar (tüm satır tıklanabilir)
function AyarSatiri({ baslik, aciklama, acik, onToggle, theme }) {
  return (
    <div
      onClick={onToggle}
      role="button"
      aria-pressed={acik}
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        gap: "14px", padding: "12px 4px", cursor: "pointer",
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: "15px", color: theme.text, fontWeight: 500 }}>{baslik}</div>
        {aciklama && <div style={{ fontSize: "12px", color: theme.textSecondary, marginTop: "2px" }}>{aciklama}</div>}
      </div>
      <IosSwitch acik={acik} theme={theme} />
    </div>
  )
}

// Yatay Ayarlar düzeni (bkz. Navbar → yatayAyar). Sol sütun: cami en çok 400 px; telefon
// yatayda ekran boyuna sığacak kadar küçülür (cami ≈ 1,14 × en + bilgi satırı).
const AYAR_YATAY_STIL = `
.ayr-yatay { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 22px; align-items: start; }
.ayr-sol { position: sticky; top: 0; width: min(400px, 42vw, calc((100dvh - 96px) / 1.16)); padding-bottom: 6px; }
.ayr-sol .vts-cami { margin-top: 4px !important; }
.ayr-sag { display: flex; flex-direction: column; min-width: 0; }
@keyframes ayr-one { from { opacity: .35; transform: translateY(10px) } to { opacity: 1; transform: none } }
.ayr-one { animation: ayr-one .24s ease }
@media (prefers-reduced-motion: reduce) { .ayr-one { animation: none } }
`

// Ana menüden kaldırılabilen sayfalar (Geçmiş kendi ayarıyla açılıp kapanıyor)
const MENU_GIZLI_ANAHTAR = "vukuf-menu-gizli"
const MENU_GIZLENEBILIR = ["/lugat", "/hifz", "/tefeul", "/okuma-tefeul", "/kayitlar", "/ekstralar"]

export default function Navbar() {
  const { theme, currentTheme, customTheme, ozelTemaKaydet, tonModu } = useApp()
  const location = useLocation()
  const isMobile = useMediaQuery("(max-width: 768px)")
  // Düğme boyutu (17 Kasım 2026): üst çubuk düğmeleri yüzen düğmelerle birlikte büyür; çubuğun
  // yüksekliği (42 px) bozulmasın diye en çok %130
  const dO = Math.min(1.3, useHapOlcegi())
  const hapAyar = useOlcekAyari("hap"), barAyar = useOlcekAyari("bar"), sayfaNoAyar = useOlcekAyari("sayfaNo")
  const [menuAcik, setMenuAcik] = useState(false)
  const [ayarlarAcik, setAyarlarAcik] = useState(false)
  // YARDIM (8 Ekim 2026) — ayarların yanındaki (?) düğmesi; kullanım rehberi (YardimPaneli.jsx)
  const [yardimAcik, setYardimAcik] = useState(false)
  // Ayarlar paneli KİTAP gibi (18 Aralık 2026): bölümler fihrist hâlinde listeleniyor, girilen
  // bölüm tek başına sayfa olarak açılıyor (Katlanir `kitap`). Açılışta fihrist görünsün diye boş.
  const [acikBolum, setAcikBolum] = useState(null)
  /* YATAY AYARLAR (11 Kasım 2026) — yatay ekranda cami ve tema bilgisi solda, öbür öğeler sağda; seçilen ayar öne gelip açılır. Mobil yatayda küçültülerek sığdırılır. Yatay ve yeterince genişse (≥700 px): solda cami önizlemesi
     sabit (yapışkan), sağda bölümler; açılan bölüm sağ sütunun başına geçer (CSS order) ve
     sütun başa kayar. Telefon yatayda cami ekran boyuna göre küçülür. Dikeyde hiçbir şey değişmez. */
  const yatayAyar = useMediaQuery("(orientation: landscape) and (min-width: 700px)")
  const [donusAcik] = useDonusAyari()
  const hapGor = useHapGorunum()
  const sagRef = useRef(null)
  // Fihristteki kaydırma yeri: bölüme girerken saklanıyor, geri dönünce aynı yere iniliyor
  const fihristYeriRef = useRef(0)
  const kaydirici = () => {
    let el = sagRef.current && sagRef.current.parentElement
    while (el && !(el.scrollHeight > el.clientHeight && /(auto|scroll)/.test(getComputedStyle(el).overflowY))) el = el.parentElement
    return el
  }
  const BOLUM_SIRASI = ["tema", "gorunum", "anaMenu", "kitaplik", "okumaModu", "gezinmeDugmeleri", "dugmeBoyutu", "gecmis", "veriler", "surum"]
  const bolumAc = (id) => {
    if (acikBolum === id) {
      setAcikBolum(null)
      const y = fihristYeriRef.current
      requestAnimationFrame(() => { const el = kaydirici(); if (el) el.scrollTop = y })
    } else {
      const el = kaydirici()
      fihristYeriRef.current = el ? el.scrollTop : 0
      setAcikBolum(id)
      requestAnimationFrame(() => { const e2 = kaydirici(); if (e2) e2.scrollTop = 0 })
    }
  }
  // Sayfalar arası geçiş (sürükleme, noktalar, ← →): sayfa baştan açılır, yön girişe yansır
  const [geriYon, setGeriYon] = useState(false)
  const bolumGec = (id) => {
    if (!id || id === acikBolum) return
    setGeriYon(BOLUM_SIRASI.indexOf(id) < BOLUM_SIRASI.indexOf(acikBolum))
    setAcikBolum(id)
    requestAnimationFrame(() => { const e2 = kaydirici(); if (e2) e2.scrollTop = 0 })
  }
  // Bölümlerin başlık/özet bilgisi (sürüklerken komşu önizlemesi için); her Katlanir çizilirken yazar
  const bolumBilgiRef = useRef({})
  const kapak = (id) => {
    const i = BOLUM_SIRASI.indexOf(id)
    return {
      acik: acikBolum === id,
      onAc: () => { setGeriYon(false); bolumAc(id) },
      kitap: {
        gizli: !!acikBolum && acikBolum !== id, ust: "Ayarlar", sira: i, kenar: yatayAyar ? 0 : 20,
        geri: geriYon,
        onceki: i > 0 ? () => bolumGec(BOLUM_SIRASI[i - 1]) : null,
        sonraki: i < BOLUM_SIRASI.length - 1 ? () => bolumGec(BOLUM_SIRASI[i + 1]) : null,
        konum: { sira: i, toplam: BOLUM_SIRASI.length, git: (j) => bolumGec(BOLUM_SIRASI[j]), basliklar: () => BOLUM_SIRASI.map(b => bolumBilgiRef.current[b] || null) },
        kaydet: (b) => { bolumBilgiRef.current[id] = b },
        komsu: (d) => bolumBilgiRef.current[BOLUM_SIRASI[i + d]] || null,
      },
    }
  }
  // Bölüm içindeyken Esc önce fihriste döndürsün (paneli kapatmasın). Pencerenin yakalama
  // aşamasında dinleniyor: AltSayfa'nın Esc dinleyicisinden önce çalışıp onu durduruyor.
  useEffect(() => {
    if (!ayarlarAcik || !acikBolum) return
    const tus = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); bolumAc(acikBolum) } }
    window.addEventListener("keydown", tus, true)
    return () => window.removeEventListener("keydown", tus, true)
  })
  // Panel kapanınca bir dahaki açılışta fihrist görünsün
  useEffect(() => { if (!ayarlarAcik) setAcikBolum(null) }, [ayarlarAcik])

  const [dinamik, setDinamik] = useState(() => {
    try { return localStorage.getItem("vukuf-dinamik-mod") === "1" } catch { return false }
  })
  const [girisAnim, setGirisAnim] = useState(() => {
    try { return localStorage.getItem("vukuf-giris-animasyonu") !== "0" } catch { return true }  // varsayılan AÇIK
  })

  function toggleDinamik() {
    setDinamik(prev => {
      const yeni = !prev
      try { localStorage.setItem("vukuf-dinamik-mod", yeni ? "1" : "0") } catch {}
      window.dispatchEvent(new CustomEvent("vukuf-dinamik", { detail: yeni }))
      return yeni
    })
  }

  /* RAF GÖRÜNÜMÜ (8 Ekim 2026) — Kitaplık raflarının içi: resimli · çizimli · sade.
     Kutuphane.jsx aynı anahtarı okur, değişince olayla hemen güncellenir. */
  const RAF_GORUNUMLERI = [
    { id: "resimli", ad: "Resimli" },
    { id: "cizimli", ad: "Çizimli" },
    { id: "sade",    ad: "Sade" },
  ]
  const [rafGorunum, setRafGorunum] = useState(() => {
    try { const v = localStorage.getItem("vukuf-raf-gorunum"); return v === "cizimli" || v === "sade" ? v : "resimli" } catch { return "resimli" }
  })
  function rafGorunumSec(v) {
    setRafGorunum(v)
    try { localStorage.setItem("vukuf-raf-gorunum", v) } catch {}
    window.dispatchEvent(new CustomEvent("vukuf-raf-gorunum", { detail: v }))
  }

  /* UYGULAMA SİMGESİ (11 Ekim 2026) — ana ekrana / bilgisayara yüklerken kullanılacak simge.
     Manifestte "any" simgeler ŞEFFAF (bilgisayarda görev çubuğu/menü kendi zemininde),
     "maskable" ve apple-touch-icon ZEMİNLİ (Android ve iPhone şeffafı siyah/beyazla dolduruyor).
     index.html açılışta bu anahtara göre manifest ve apple-touch-icon bağlantısını
     seçiyor; burada seçim anında da bağlantılar değiştiriliyor (sayfa yenilenmeden
     "Ana ekrana ekle" yeni simgeyi alsın). Eklenmiş simge DEĞİŞMEZ. */
  const SIMGELER = [
    { id: "koyu", ad: "Koyu", src: "/icon-192.png", manifest: "/manifest.webmanifest", android: "/manifest-android.webmanifest", apple: "/apple-touch-icon.png" },
    { id: "acik", ad: "Açık", src: "/icon-acik-192.png", manifest: "/manifest-acik.webmanifest", android: "/manifest-android-acik.webmanifest", apple: "/apple-touch-icon-acik.png" },
  ]
  // Android'e theme_color'lı manifest (index.html notu)
  const iosMu = /iP(hone|ad|od)/.test(navigator.userAgent || "") || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  /* BAĞLANTI (13 Aralık 2026): iPhone ana ekran uygulaması paylaşılan bağlantıyı kendisi açamıyor
     (Safari'ye gidiyor). Yalnız orada sağ üstte küçük bir 🔗 düğmesi: yapıştırılan bağlantı
     uygulamanın içinde açılır (components/BaglantiAc.jsx). Tarayıcıda ve öbür cihazlarda yok. */
  const iosUygulama = iosMu && (() => {
    try { return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true } catch { return false }
  })()
  const [baglantiAcik, setBaglantiAcik] = useState(false)
  const [uygSimge, setUygSimge] = useState(() => {
    try { return localStorage.getItem("vukuf-uygulama-simgesi") === "acik" ? "acik" : "koyu" } catch { return "koyu" }
  })
  function uygSimgeSec(id) {
    setUygSimge(id)
    try { localStorage.setItem("vukuf-uygulama-simgesi", id) } catch {}
    const s = SIMGELER.find(x => x.id === id)
    try {
      const m = document.querySelector('link[rel="manifest"]'); if (m && s) m.href = iosMu ? s.manifest : s.android
      const a = document.querySelector('link[rel="apple-touch-icon"]'); if (a && s) a.href = s.apple
    } catch {}
  }

  /* SAAT ŞERİDİ (5 Kasım 2026) — iPhone ana ekran uygulamasında saydam ya da tema
     renginde (iOS 26 perdesi). Ayrıntı: data/saatSeridi.js */
  const SERITLER = [
    { id: "saydam", ad: "Saydam" },
    { id: "tema", ad: "Tema renginde" },
  ]
  const [saatSeridi, setSaatSeridi] = useState(saatSeridiOku)
  function saatSeridiSec(id) {
    setSaatSeridi(id)
    saatSeridiYaz(id, theme.background)
  }

  function toggleGirisAnim() {
    setGirisAnim(prev => {
      const yeni = !prev
      try { localStorage.setItem("vukuf-giris-animasyonu", yeni ? "1" : "0") } catch {}
      return yeni
    })
  }

  /* GEÇMİŞ (4 Ekim 2026) — açıksa ana menüde "Geçmiş" sayfası. Kayıt varken
     kapatılırsa geçmiş silinir; önce sorulur. Ayrıntı: data/gecmis.js */
  const [gecmisAcik, setGecmisAcik] = useGecmisAyari()
  function toggleGecmis() {
    if (gecmisAcik) {
      const n = gecmisOku().length
      if (n && !window.confirm(`Geçmiş kapatılırsa kayıtlı ${n} işlem (aramalar ve okumalar) SİLİNECEK.\n\nKapatılsın mı?`)) return
      setGecmisAcik(false)
    } else setGecmisAcik(true)
  }
  /* GEÇMİŞ ALT AYARLARI (26 Ekim 2026) — Geçmiş'te "Okunan sayfalar" ve yalnız o sayfada görünen "Geçen süre" açılıp kapanabilir. Yalnız Geçmiş açıkken görünür; ikisi de
     varsayılan açık. Ayrıntı: data/gecmis.js (OKUNAN_SAYFA_AYAR, GECEN_SURE_AYAR) */
  const [okunanSayfaAyar, setOkunanSayfaAyar] = useGecmisBayragi(OKUNAN_SAYFA_AYAR)
  const [gecenSureAyar, setGecenSureAyar] = useGecmisBayragi(GECEN_SURE_AYAR)
  const gecmisOzeti = gecmisAcik
    ? ["açık", okunanSayfaAyar && "sayfalar", gecenSureAyar && "süre"].filter(Boolean).join(" · ")
    : "kapalı"

  /* KİTAPLIK MODU (26 Ekim 2026) — tüm eserler · seçilen eserler · Risale-i Nûr.
     Seçim anında uygulanır (Kitaplık olayla güncellenir). Ayrıntı: KitaplikModu.jsx */
  const [kitaplikModu, kitaplikSecimi, kitaplikHapi] = useKitaplikModu()

  const [ozelPanelAcik, setOzelPanelAcik] = useState(false)
  const [ozelRenkler, setOzelRenkler] = useState(customTheme)
  const [okumaModu, setOkumaModu] = useState(okumaModuOku)   // Sade / Tam (Ayarlar → Okuma ekranı)
  const [aktifRenk, setAktifRenk] = useState(null)

  // Ana menüde gizlenen sayfalar (Ayarlar → Ana menü); varsayılanda hepsi görünür
  const [menuGizli, setMenuGizli] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem(MENU_GIZLI_ANAHTAR) || "[]")) } catch { return new Set() }
  })
  const menuGizliDegis = (path) => setMenuGizli(g => {
    const y = new Set(g)
    if (y.has(path)) y.delete(path); else y.add(path)
    try { localStorage.setItem(MENU_GIZLI_ANAHTAR, JSON.stringify([...y])) } catch { /* yoksay */ }
    return y
  })

  // Ana menü öğeleri (Hakkında hariç)
  const tumNavItems = [
    { path: "/", label: "Kitaplık", icon: BookOpen },
    { path: "/arama", label: "Arama", icon: Search },
    { path: "/lugat", label: "Lügat", icon: Type },
    { path: "/hifz", label: "Hıfz", icon: Brain },
    { path: "/tefeul", label: "Söz Tefeülü", icon: Shuffle },
    { path: "/okuma-tefeul", label: "Okuma Tefeülü", icon: Shuffle },
    // Geçmiş yalnız ayarı açıkken (Ayarlar → Geçmiş)
    ...(gecmisAcik ? [{ path: "/gecmis", label: "Geçmiş", icon: History }] : []),
    // Kayıtlar (16 Kasım 2026): Kur'ân ve eserlerdeki bütün işaret, not ve vurgular
    { path: "/kayitlar", label: "Kayıtlar", icon: Bookmark },
    // Ekstralar (3 Kasım 2026): Diyanet radyoları, kıble pusulası, yakındaki camiler, zikirmatik
    { path: "/ekstralar", label: "Ekstralar", icon: Compass },
  ]
  const anaNavItems = tumNavItems.filter(x => !menuGizli.has(x.path))

  // Alt menü öğesi (Hakkında)
  const altNavItems = [
    { path: "/hakkinda", label: "Hakkında", icon: Info },
  ]

  // Tema listesi artık TemaSecici.jsx'te (üç ekranda ortak). Burada yalnız özet.
  const temaAdi = currentTheme === "rastgele" ? RASTGELE_AD : ozelMi(currentTheme) ? (customTheme?.name || "Özel") : (themes[currentTheme]?.name || "")
  const temaOzeti = tonModu === "oto" ? `${temaAdi} · otomatik` : temaAdi

  // Düzenlenecek özel tema TemaSecici'den gelir (çoklu özel tema, 5 Kasım 2026)
  function ozelPanelAc(t) {
    setOzelRenkler({ ...(t || customTheme) })
    setOzelPanelAcik(true)
    setAyarlarAcik(false)       // iki katman üst üste binmesin
  }

  function renkDegistir(key, deger) {
    setOzelRenkler(prev => ({ ...prev, [key]: deger }))
  }

  // Renkler kaydetmeden uygulanır; kaydedince pencere açık kalır (components/OzelTemaTaslak.jsx)
  const ozelTaslak = useTemaTaslagi({
    acik: ozelPanelAcik, taslak: ozelRenkler, setTaslak: setOzelRenkler,
    kaydetFn: (t) => ozelTemaKaydet(t, t.id),
    kapatFn: () => { setAktifRenk(null); setOzelPanelAcik(false) },
  })

  return (
    <>
      {/* ── ÇENTİK PAYI (24 Eylül 2026) ─────────────────────────────────────
          index.html'e `apple-mobile-web-app-status-bar-style: black-translucent`
          eklendiğinden beri içerik ekranın GERÇEK tepesinden (y=0) başlıyor.
          Navbar `height: 42px` + `top: 0` ile tamamen durum çubuğunun (saatin)
          altında kalıyor ve hiç görünmüyordu.
          ÇÖZÜM: barın kendisi çentik şeridini de KAPLASIN — üstte düz `theme.surface`
          zemin, altında ayırıcı çizgi. Okuma ekranlarındaki bar da aynı kuralla
          çalışıyor (`paddingTop: max(5px, env(safe-area-inset-top))`), böylece
          uygulama genelinde tek davranış var.
          `height` YERİNE `minHeight`: `* { box-sizing: border-box }` yüzünden sabit
          height + paddingTop, içeriği 42px'in içine sıkıştırıp ezerdi.
          Çentiksiz cihazlarda env() 0 döner, görünüm bugünküyle birebir aynı kalır.

          ⚠ BUNA BAĞLI YER: Arama.jsx'te sticky üst blok `top: "42px"` varsayıyor.
          Navbar artık 42px + çentik payı kadar; o dosyada da
          `calc(42px + env(safe-area-inset-top))` yazılmalı, yoksa arama kutusu
          navbar'ın ALTINDA kalır. */}
      <nav style={{
        background: theme.surface,
        borderBottom: `1px solid ${theme.border}`,
        padding: "0 20px",
        paddingTop: `calc(env(safe-area-inset-top) + ${UST_CENTIK_EK}px)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        // border-box (index.css'teki `* { box-sizing: border-box }`) korunuyor —
        // content-box'a geçmek yatay dolguyu genişliğe ekleyip taşma yapardı.
        // Bu yüzden yükseklik doğrudan "42px + çentik" yazılıyor: toplam yükseklik
        // doğru, içerik alanı yine 42px.
        minHeight: `calc(42px + env(safe-area-inset-top) + ${UST_CENTIK_EK}px)`,
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}>
        {/* Hamburger — sol grup, sağ grupla aynı esneklikte: logo tam ortada kalsın */}
        <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
        <button
          onClick={() => { setMenuAcik(!menuAcik); setAyarlarAcik(false); setYardimAcik(false) }}
          aria-label={menuAcik ? "Menüyü kapat" : "Menü"}
          style={{ color: theme.textSecondary, padding: `${Math.round(6 * dO)}px`, borderRadius: "8px", display: "flex", alignItems: "center" }}
        >
          {menuAcik ? <X size={Math.round(20 * dO)} /> : <Menu size={Math.round(20 * dO)} />}
          <HizbYildizi renk={theme.accent} pay={0} />
        </button>
        </div>

        {/* Logo */}
        <Link to="/" style={{ color: theme.accent, fontSize: "20px", fontWeight: "bold", letterSpacing: "3px" }}>
          VUKUF
        </Link>

        {/* SAĞ GRUP: (Bağlantı) + Yardım (?) + Ayarlar */}
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "2px" }}>
        {iosUygulama && (
          <button
            onClick={() => { setBaglantiAcik(true); setMenuAcik(false); setAyarlarAcik(false); setYardimAcik(false) }}
            title="Bağlantıyı uygulamada aç"
            aria-label="Bağlantı"
            style={{
              color: baglantiAcik ? theme.accent : theme.textSecondary,
              padding: `${Math.round(6 * dO)}px`, borderRadius: "8px", display: "flex", alignItems: "center",
              background: baglantiAcik ? `${theme.accent}15` : "transparent",
            }}
          >
            <Link2 size={Math.round(18 * dO)} />
            <HizbYildizi renk={theme.accent} pay={0} />
          </button>
        )}
        <button
          onClick={() => { setYardimAcik(true); setMenuAcik(false); setAyarlarAcik(false) }}
          title="Yardım — nasıl kullanılır"
          aria-label="Yardım"
          style={{
            color: yardimAcik ? theme.accent : theme.textSecondary,
            padding: `${Math.round(6 * dO)}px`,
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            background: yardimAcik ? `${theme.accent}15` : "transparent",
          }}
        >
          <HelpCircle size={Math.round(18 * dO)} />
          <HizbYildizi renk={theme.accent} pay={0} />
        </button>
        {/* TEK AYARLAR DÜĞMESİ — eski Sparkles + Palette ikilisinin yerine */}
        <button
          onClick={() => { setAyarlarAcik(true); setMenuAcik(false); setYardimAcik(false) }}
          title="Ayarlar"
          aria-label="Ayarlar"
          style={{
            color: ayarlarAcik ? theme.accent : theme.textSecondary,
            padding: `${Math.round(6 * dO)}px`,
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            background: ayarlarAcik ? `${theme.accent}15` : "transparent",
          }}
        >
          <Settings size={Math.round(18 * dO)} />
          <HizbYildizi renk={theme.accent} pay={0} />
        </button>
        </div>
      </nav>

      {baglantiAcik && <Suspense fallback={null}><BaglantiAc kapat={() => setBaglantiAcik(false)} theme={theme} /></Suspense>}

      {/* ═══ YARDIM PANELİ ════════════════════════════════════════════════ */}
      {yardimAcik && <Suspense fallback={null}><YardimPaneli kapat={() => setYardimAcik(false)} theme={theme} /></Suspense>}

      {/* ═══ AYARLAR PANELİ ═══════════════════════════════════════════════ */}
      {ayarlarAcik && (
        <AltSayfa
          kapat={() => setAyarlarAcik(false)}
          theme={theme}
          baslik={acikBolum ? null : "AYARLAR"}
          maxYukseklik={yatayAyar ? "92vh" : "86vh"}
          maxGenislik={yatayAyar ? "960px" : undefined}
        >
          <style>{AYAR_YATAY_STIL}</style>
          <div className={yatayAyar ? "ayr-yatay" : undefined}>
          {yatayAyar && (
            <div className="ayr-sol">
              <TemaOnizlemesi theme={theme} />
            </div>
          )}
          <div ref={sagRef} className={yatayAyar ? "ayr-sag" : undefined}>
          {/* ── TEMA ──────────────────────────────────────────────────── */}
          <Katlanir
            theme={theme} ikon={Palette} baslik="Tema"
            ozet={temaOzeti}
            {...kapak("tema")}
          >
          {/* Ton anahtarı + canlı önizleme kartları — ortak bileşen (TemaSecici.jsx).
              Aynı bileşen okuma ekranlarının tema panelinde de kullanılıyor. */}
          <TemaSecici
            theme={theme}
            duzen="kart"
            sutun={isMobile ? 2 : 3}
            onOzel={ozelPanelAc}
            onizlemesiz={yatayAyar}
          />

          </Katlanir>

          {/* ── GÖRÜNÜM ───────────────────────────────────────────────── */}
          <Katlanir
            theme={theme} ikon={Sparkles} baslik="Görünüm"
            ozet={[girisAnim && "giriş", dinamik && "dinamik", RAF_GORUNUMLERI.find(r => r.id === rafGorunum)?.ad.toLocaleLowerCase("tr-TR"), `${uygSimge === "acik" ? "açık" : "koyu"} simge`, saatSeridi === "tema" && "renkli şerit"].filter(Boolean).join(" · ")}
            {...kapak("gorunum")}
          >
          <AyarSatiri
            baslik="Giriş Animasyonu"
            aciklama="Açılışta tezhipli giriş ekranı (sonraki açılışta geçerli)"
            acik={girisAnim}
            onToggle={toggleGirisAnim}
            theme={theme}
          />
          <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "2px 0" }} />
          <AyarSatiri
            baslik="Dinamik Mod"
            aciklama="Kitaplıkta akan (coverflow) kapak görünümü"
            acik={dinamik}
            onToggle={toggleDinamik}
            theme={theme}
          />
          <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "2px 0" }} />
          {/* Raf görünümü — üç seçenekli */}
          <div style={{ padding: "12px 4px" }}>
            <div style={{ fontSize: "15px", color: theme.text, fontWeight: 500 }}>Raf Görünümü</div>
            <div style={{ fontSize: "12px", color: theme.textSecondary, marginTop: "2px" }}>
              {rafGorunum === "resimli" ? "Raflarda bölümlere özel resimler"
                : rafGorunum === "cizimli" ? "Resimsiz; kitap sırtları, kandil ve mumlar"
                : "Yalnız raf levhaları; en sade görünüm"}
            </div>
            <div role="radiogroup" aria-label="Raf görünümü" style={{
              display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "4px", marginTop: "10px",
              padding: "3px", borderRadius: "12px", border: `1px solid ${theme.border}`, background: `${theme.accent}0d`,
            }}>
              {RAF_GORUNUMLERI.map(r => {
                const secili = rafGorunum === r.id
                return (
                  <button key={r.id} role="radio" aria-checked={secili} onClick={() => rafGorunumSec(r.id)}
                    style={{
                      height: "32px", borderRadius: "9px", border: "none", cursor: "pointer",
                      background: secili ? theme.accent : "transparent",
                      color: secili ? theme.accent : theme.textSecondary, fontSize: "13px", fontWeight: 600, ...secimCerceve(theme, secili),
}}><SecimSusu sec={secili} theme={theme} dal={false} />
                    {r.ad}
                  </button>
                )
              })}
            </div>
          </div>
          <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "2px 0" }} />
          {/* Uygulama simgesi — iki seçenek, simgenin kendisiyle */}
          <div style={{ padding: "12px 4px" }}>
            <div style={{ fontSize: "15px", color: theme.text, fontWeight: 500 }}>Uygulama Simgesi</div>
            <div style={{ fontSize: "12px", color: theme.textSecondary, marginTop: "2px", lineHeight: 1.45 }}>
              Ana ekrana ya da bilgisayara yüklerken kullanılacak simge (telefonda zeminli,
              bilgisayarda zeminsiz). Yüklenmiş uygulamanın simgesi değişmez; yeni simge için
              uygulamayı kaldırıp yeniden yükleyebilirsiniz.
            </div>
            <div role="radiogroup" aria-label="Uygulama simgesi" style={{
              display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px", marginTop: "10px",
            }}>
              {SIMGELER.map(s => {
                const secili = uygSimge === s.id
                return (
                  <button key={s.id} role="radio" aria-checked={secili} onClick={() => uygSimgeSec(s.id)}
                    style={{
                      display: "flex", alignItems: "center", gap: "10px", padding: "8px 10px",
                      borderRadius: "12px", cursor: "pointer", fontFamily: "inherit", textAlign: "left",
                      border: `1.5px solid ${secili ? theme.accent : theme.border}`,
                      background: secili ? `${theme.accent}12` : "transparent",
                      ...secimCerceve(theme, secili),
                    }}>
                    <SecimSusu sec={secili} theme={theme} yaricap={12} />
                    <img src={s.src} alt="" width={40} height={40} style={{
                      width: "40px", height: "40px", borderRadius: "10px", flexShrink: 0,
                      boxShadow: "0 1px 4px rgba(0,0,0,0.25)",
                    }} />
                    <span style={{ fontSize: "13px", fontWeight: 600, color: secili ? theme.accent : theme.text }}>{s.ad}</span>
                  </button>
                )
              })}
            </div>
          </div>
          <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "2px 0" }} />
          {/* Saat şeridi (iPhone ana ekran uygulaması) — data/saatSeridi.js */}
          <div style={{ padding: "12px 4px" }}>
            <div style={{ fontSize: "15px", color: theme.text, fontWeight: 500 }}>Saat Şeridi</div>
            <div style={{ fontSize: "12px", color: theme.textSecondary, marginTop: "2px", lineHeight: 1.45 }}>
              iPhone'da ana ekrana eklenen uygulamanın en üstündeki saat ve pil şeridi.
              "Saydam"da sayfa saatin altına kadar uzanır; iOS bu şeridin üstüne kendi
              gölgesini (perde) çizebilir. "Tema renginde"de perde olmaz, şerit temanın
              rengini alır ve sayfa saatin altından başlar. Seçim, uygulama ana ekrandan
              kaldırılıp yeniden eklendiğinde geçerli olur.
            </div>
            <div role="radiogroup" aria-label="Saat şeridi" style={{
              display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px", marginTop: "10px",
            }}>
              {SERITLER.map(s => {
                const secili = saatSeridi === s.id
                return (
                  <button key={s.id} role="radio" aria-checked={secili} onClick={() => saatSeridiSec(s.id)}
                    style={{
                      display: "flex", alignItems: "center", gap: "10px", padding: "8px 10px",
                      borderRadius: "12px", cursor: "pointer", fontFamily: "inherit", textAlign: "left",
                      border: `1.5px solid ${secili ? theme.accent : theme.border}`,
                      background: secili ? `${theme.accent}12` : "transparent",
                      ...secimCerceve(theme, secili),
                    }}>
                    <SecimSusu sec={secili} theme={theme} yaricap={12} />
                    {/* küçük telefon üstü önizlemesi */}
                    <span aria-hidden="true" style={{
                      width: "30px", height: "40px", borderRadius: "7px", flexShrink: 0, overflow: "hidden", position: "relative",
                      border: `1.5px solid ${theme.text}40`, background: theme.background,
                    }}>
                      <span style={{
                        position: "absolute", left: 0, right: 0, top: 0, height: "9px",
                        background: s.id === "tema" ? theme.surface : `linear-gradient(${theme.text}55, ${theme.text}00)`,
                        borderBottom: s.id === "tema" ? `1px solid ${theme.border}` : "none",
                      }} />
                      {[0, 1, 2, 3].map(i => (
                        <span key={i} style={{ position: "absolute", left: "4px", right: i === 3 ? "10px" : "4px", top: `${(s.id === "tema" ? 14 : 6) + i * 6}px`, height: "2px", borderRadius: "1px", background: theme.textSecondary, opacity: 0.45 }} />
                      ))}
                    </span>
                    <span style={{ fontSize: "13px", fontWeight: 600, color: secili ? theme.accent : theme.text, lineHeight: 1.25 }}>{s.ad}</span>
                  </button>
                )
              })}
            </div>
          </div>

          </Katlanir>

          {/* ── KİTAPLIK MODU ───────────────────────────────────────────── */}
          <Katlanir
            theme={theme} ikon={Library} baslik="Kitaplık modu"
            ozet={modOzeti(kitaplikModu || "tum", kitaplikSecimi)}
            {...kapak("kitaplik")}
          >
            <div style={{ fontSize: "12px", color: theme.textSecondary, lineHeight: 1.5, margin: "0 4px 10px" }}>
              Kitaplıkta hangi rafların görüneceği seçilebilir. Son ve Sık Okunanlar ile kendi
              raflarınız her modda görünür; sıralama ve kayıtlar değişmez.
            </div>
            <ModKartlari theme={theme} deger={kitaplikModu || "tum"} onSec={modYaz} />
            {kitaplikModu === "secili" && (
              <div style={{ marginTop: "12px" }}>
                <EserSecici theme={theme} secim={kitaplikSecimi} onDegis={secimYaz} />
              </div>
            )}
            <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "12px 0 2px" }} />
            {/* Varsayılan KAPALI: Kitaplık başlığının altında mod düğmesi */}
            <AyarSatiri
              baslik="Hızlı mod değiştirme"
              aciklama="Kitaplık başlığının altında geçerli mod gösterilir; dokununca mod Ayarlar'a gitmeden değiştirilebilir."
              acik={kitaplikHapi}
              onToggle={() => hapYaz(!kitaplikHapi)}
              theme={theme}
            />
          </Katlanir>

          {/* ── ANA MENÜ (21 Aralık 2026) — kullanılmayan sayfalar menüden kaldırılabilir ── */}
          <Katlanir
            theme={theme} ikon={Menu} baslik="Ana menü"
            ozet={menuGizli.size ? `${menuGizli.size} sayfa gizli` : "bütün sayfalar"}
            {...kapak("anaMenu")}
          >
            <div style={{ fontSize: "12px", color: theme.textSecondary, lineHeight: 1.5, margin: "0 4px 6px" }}>
              Kullanılmayan sayfalar ana menüden kaldırılabilir. Kaldırılan sayfa silinmez; buradan yeniden açılabilir.
            </div>
            {tumNavItems.filter(x => MENU_GIZLENEBILIR.includes(x.path)).map((x, i) => (
              <div key={x.path}>
                {i > 0 && <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "2px 0" }} />}
                <AyarSatiri baslik={x.label} acik={!menuGizli.has(x.path)} onToggle={() => menuGizliDegis(x.path)} theme={theme} />
              </div>
            ))}
          </Katlanir>

          {/* ── OKUMA EKRANI (Sade / Tam) — 3 Kasım 2026 ──────────────── */}
          <Katlanir
            theme={theme} ikon={BookOpen} baslik="Okuma ekranı"
            ozet={okumaModu === "onerilen" ? "Önerilen" : okumaModu === "sade" ? "Sade" : "Tam"}
            {...kapak("okumaModu")}
          >
            <div style={{ fontSize: "12px", color: theme.textSecondary, lineHeight: 1.5, margin: "0 4px 4px" }}>
              Kitap ve Kur'ân-ı Kerîm ekranlarındaki barın düzeni. Seçim yapıldığında iki ekran da
              bu modun başlangıç düzenine döner; öğeler daha sonra ekranların kendi ayarlarından
              tek tek açılıp kapatılabilir.
            </div>
            <OkumaModuSecici theme={theme} deger={okumaModu} onSec={(m) => { okumaModuYaz(m); setOkumaModu(m) }} />
          </Katlanir>

          {/* ── GERİ DÖN VE KÖPRÜ DÜĞMELERİ — okuma ekranlarının "Gezinme" ayarıyla ortak ── */}
          <Katlanir
            theme={theme} ikon={CornerUpLeft} baslik="Geri dön ve köprü düğmeleri"
            ozet={`Geri dön ${donusAcik ? (hapGor.geri.sureli ? `${hapGor.geri.sure} sn` : "açık") : "kapalı"} · Köprü ${hapGor.kopru.acik ? (hapGor.kopru.sureli ? `${hapGor.kopru.sure} sn` : "açık") : "kapalı"}`}
            {...kapak("gezinmeDugmeleri")}
          >
            <GezinmeDugmeAyari theme={theme} yazi={14} altYazi={12} />
          </Katlanir>

          {/* ── DÜĞME BOYUTU — 17 Kasım 2026 (data/arayuzOlcegi.js) ───── */}
          <Katlanir
            theme={theme} ikon={Maximize2} baslik="Arayüz boyutları"
            ozet={`Yüzen ${hapAyar.oto ? "otomatik" : `%${Math.round(hapAyar.deger * 100)}`} · Bar ${barAyar.oto ? "otomatik" : `%${Math.round(barAyar.deger * 100)}`} · Sayfa no %${Math.round(sayfaNoAyar.deger * 100)}`}
            {...kapak("dugmeBoyutu")}
          >
            <DugmeBoyutuAyari theme={theme} />
          </Katlanir>

          {/* ── GEÇMİŞ ────────────────────────────────────────────────── */}
          <Katlanir
            theme={theme} ikon={History} baslik="Geçmiş"
            ozet={gecmisOzeti}
            {...kapak("gecmis")}
          >
          <AyarSatiri
            baslik="Geçmişi tut"
            aciklama="Aramalarınız ve okuduğunuz yerler tarih ve süreleriyle kaydedilir; ana menüde Geçmiş sayfası açılır. Kapatınca kayıtlar silinir."
            acik={gecmisAcik}
            onToggle={toggleGecmis}
            theme={theme}
          />
          {/* Alt ayarlar yalnız geçmiş açıkken (kapalıyken zaten kayıt tutulmuyor) */}
          {gecmisAcik && (<>
            <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "2px 0" }} />
            <AyarSatiri
              baslik="Okunan sayfalar"
              aciklama="Kayıt ileri taşındıkça günün okunan sayfaları toplanır; kayıt bildiriminde ve Geçmiş sayfasında gösterilir."
              acik={okunanSayfaAyar}
              onToggle={() => setOkunanSayfaAyar(!okunanSayfaAyar)}
              theme={theme}
            />
            <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "2px 0" }} />
            <AyarSatiri
              baslik="Geçen süre"
              aciklama="Geçmiş sayfasında okuma süreleri gösterilir: kayıtlarda, günlerde ve okuma özetinde eser eser ve toplam olarak."
              acik={gecenSureAyar}
              onToggle={() => setGecenSureAyar(!gecenSureAyar)}
              theme={theme}
            />
          </>)}
          </Katlanir>

          {/* ── VERİLER ───────────────────────────────────────────────────
              İçinde kendi akordiyonu var (Depolama · Yedek al · Geri yükle ·
              Sıfırla), o yüzden burada iç dolgu verilmiyor — iki kat çerçeve
              görüntüyü boğuyordu. */}
          <Katlanir
            theme={theme} ikon={HardDrive} baslik="Veriler"
            ozet="yedek · sıfırla"
            {...kapak("veriler")}
          >
            <Suspense fallback={null}><VeriAyarlari theme={theme} /></Suspense>
          </Katlanir>

          {/* ── SÜRÜM NOTLARI (20 Aralık 2026) — son sürümlerde yapılan değişiklikler ── */}
          <Katlanir
            theme={theme} ikon={ScrollText} baslik="Sürüm notları"
            ozet="son değişiklikler"
            {...kapak("surum")}
          >
            <Suspense fallback={null}><SurumNotlari theme={theme} /></Suspense>
          </Katlanir>

          </div>
          </div>
          {/* Panelin sonunda nefes payı — son düğme ekranın en dibine yapışmasın */}
          <div style={{ height: "8px" }} />
        </AltSayfa>
      )}

      {/* ═══ ÖZEL TEMA PANELİ (değişmedi) ═════════════════════════════════ */}
      {ozelPanelAcik && (
        <>
          <div
            onClick={ozelTaslak.kapatIste}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 300 }}
          />
          {/* YATAY TELEFON: genişliyor, renk listesi iki sütun (yatayDuzen.js) */}
          <div className="yp-panel yp-genis" style={{
            ...ypDegisken({ pay: 24, en: 620 }),
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            background: theme.surface,
            border: `1px solid ${theme.border}`,
            borderRadius: "24px",
            padding: "24px",
            zIndex: 400,
            width: "320px",
            maxHeight: "90vh",
            overflowY: "auto",
            boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
              <h2 style={{ fontSize: "16px", color: theme.text, fontFamily: "PlayfairDisplay, serif" }}>
                {ozelRenkler.name ? `${ozelRenkler.name} Tema` : "Özel Tema"}
              </h2>
              <button onClick={ozelTaslak.kapatIste} style={{ color: theme.textSecondary }}>
                <X size={18} />
              </button>
            </div>

            {/* Renk paleti */}
            <div className="yp-iki" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {paletRenkleri.map(palet => (
                <div key={palet.key}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <button
                      onClick={() => setAktifRenk(aktifRenk === palet.key ? null : palet.key)}
                      style={{
                        width: "32px",
                        height: "32px",
                        borderRadius: "24px",
                        background: ozelRenkler[palet.key],
                        border: `2px solid ${aktifRenk === palet.key ? theme.accent : theme.border}`,
                        cursor: "pointer",
                        flexShrink: 0,
                        boxShadow: aktifRenk === palet.key ? `0 0 0 2px ${theme.accent}40` : "none",
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "13px", color: theme.text }}>{palet.label}</div>
                      <div style={{ fontSize: "11px", color: theme.textSecondary }}>{ozelRenkler[palet.key]}</div>
                    </div>
                  </div>

                  {aktifRenk === palet.key && (
                    <div style={{ marginTop: "8px", marginLeft: "48px" }}>
                      <input
                        type="color"
                        value={ozelRenkler[palet.key]}
                        onChange={(e) => renkDegistir(palet.key, e.target.value)}
                        style={{
                          width: "100%",
                          height: "40px",
                          borderRadius: "24px",
                          border: `1px solid ${theme.border}`,
                          cursor: "pointer",
                          padding: "2px",
                          background: theme.background,
                        }}
                      />
                      <div style={{ display: "flex", gap: "6px", marginTop: "8px", flexWrap: "wrap" }}>
                        {["#f4ecd8", "#ffffff", "#1a1a2e", "#0d0d0d", "#2c3e50", "#8b5e3c",
                          "#c0392b", "#27ae60", "#2980b9", "#8e44ad", "#d4b896", "#3b2f2f"].map(renk => (
                          <button
                            key={renk}
                            onClick={() => renkDegistir(palet.key, renk)}
                            style={{
                              width: "24px",
                              height: "24px",
                              borderRadius: "24px",
                              background: renk,
                              border: `2px solid ${ozelRenkler[palet.key] === renk ? theme.accent : theme.border}`,
                              cursor: "pointer",
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div style={{
              marginTop: "20px",
              padding: "12px",
              borderRadius: "10px",
              background: ozelRenkler.background,
              border: `1px solid ${ozelRenkler.border}`,
            }}>
              <div style={{ fontSize: "11px", color: theme.textSecondary, marginBottom: "6px", letterSpacing: "1px" }}>
                ÖNİZLEME
              </div>
              <div style={{ fontSize: "13px", color: ozelRenkler.text, marginBottom: "4px" }}>
                Örnek metin rengi
              </div>
              <div style={{ fontSize: "12px", color: ozelRenkler.textSecondary, marginBottom: "6px" }}>
                İkincil metin rengi
              </div>
              <span style={{
                fontSize: "12px",
                color: ozelRenkler.lugatHighlight,
                borderBottom: `1px dotted ${ozelRenkler.lugatHighlight}`,
              }}>
                lügat kelimesi
              </span>
              {" "}
              <span style={{
                fontSize: "12px",
                padding: "2px 8px",
                borderRadius: "4px",
                background: `${ozelRenkler.accent}20`,
                color: ozelRenkler.accent,
              }}>
                vurgu
              </span>
            </div>

            <TaslakDugmeleri theme={theme} tt={ozelTaslak} yazi="PlayfairDisplay, serif" />
          </div>
        </>
      )}

      {/* ═══ HAMBURGER MENÜ (değişmedi) ═══════════════════════════════════ */}
      {menuAcik && (
        <>
          <div
            onClick={() => setMenuAcik(false)}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.3)", zIndex: 150 }}
          />
          <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            bottom: 0,
            width: "240px",
            background: theme.surface,
            borderRight: `1px solid ${theme.border}`,
            zIndex: 200,
            padding: "0px 0",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between", // İçeriği üst ve alt olarak ayırır
            // Yatay telefonda (ekran ~430 px) menü öğeleri sığmayıp alttan
            // kesiliyordu → kendi içinde kaydırılsın.
            overflowY: "auto",
            overscrollBehavior: "contain",
          }}>
            {/* Üst kısım - Logo ve ana menü */}
            <div>
              <div style={{ padding: "0 20px 20px", borderBottom: `1px solid ${theme.border}`, marginBottom: "12px" }}>
                <span style={{ color: theme.accent, fontSize: "18px", fontWeight: "bold", letterSpacing: "3px" }}>
                  VUKUF
                </span>
              </div>

              {/* Ana menü öğeleri (Kitaplık, Lügat, Tefeül) */}
              {anaNavItems.map(({ path, label, icon: Icon }) => {
                const isActive = location.pathname === path
                return (
                  <Link
                    key={path}
                    to={path}
                    onClick={() => setMenuAcik(false)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      padding: "14px 20px 14px 23px",
                      position: "relative",
                      color: isActive ? theme.accent : theme.text,
                      background: isActive ? `${theme.accent}15` : "transparent",
                      fontSize: "15px",
                      transition: "all 0.2s",
                    }}
                  >
                    {isActive && <DalCentik renk={theme.accent} en={10} sol={2} ust={4} alt={4} />}
                    <Icon size={18} />
                    <span>{label}<KalemCizgisi renk={theme.accent} kademe={2} stil={{ left: "-4%", right: "-4%", bottom: "-6px" }} /></span>
                  </Link>
                )
              })}
            </div>

            {/* Alt kısım - Hakkında (çizgi ile ayrılmış) */}
            <div style={{
              marginTop: "auto",
              borderTop: `1px solid ${theme.border}`,
              paddingTop: "0px",
              marginBottom: "0px",
              marginLeft: "0px",
              marginRight: "0px",
            }}>
              {altNavItems.map(({ path, label, icon: Icon }) => {
                const isActive = location.pathname === path
                return (
                  <Link
                    key={path}
                    to={path}
                    onClick={() => setMenuAcik(false)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",  // Ortalamak için eklendi
                      gap: "8px",                 // Boşluk artırıldı
                      padding: "12px 12px",
                      color: isActive ? theme.accent : theme.textSecondary,
                      background: isActive ? `${theme.accent}15` : "transparent",
                      borderRadius: "8px",        // Yuvarlak köşeler eklendi
                      fontSize: "14px",           // Font biraz büyütüldü
                      transition: "all 0.2s",
                      opacity: 0.9,
                      width: "100%",              // Tam genişlik
                    }}
                  >
                    <Icon size={18} />
                    <span>{label}<KalemCizgisi renk={theme.accent} kademe={2} stil={{ left: "-4%", right: "-4%", bottom: "-6px" }} /></span>
                  </Link>
                )
              })}
            </div>
          </div>
        </>
      )}
    </>
  )
}
