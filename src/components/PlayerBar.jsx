/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
import OneriDugmesi from "./OneriDugmesi"
import SecimSusu, { secimCerceve } from "./SecimSusu"
import { SusDagitici } from "./HoverSus"
import { useRef, useEffect, useState } from "react"
import {
  SkipBack, SkipForward, Glasses, Gauge, RotateCcw, ChevronRight, ChevronLeft, Crosshair,
  Volume2, Volume1, VolumeX, SlidersHorizontal, Timer, Eye, EyeOff } from "lucide-react"
import { SemseAmblem, NABIZ_CSS } from "./MiniOynatici"
import { useHapKonumu } from "./DonusDugmesi"

/* ── OTOMATİK GİZLEME (18 Ekim 2026) ──────────────────────────────────────────
   Oynatıcılara saniyesi seçilen otomatik gizleme; gizlenince sürüklenebilir küçük düğme, açılınca barın yanındaki eski yerinde (alt ya da üst).
   Açıksa oynatıcıya `sn` saniye dokunulmayınca (ses/hız kutusu kapalıyken) bar kalkar,
   yerine şemse amblemli tek yuvarlak düğme (MiniOynatici'nin küçük hâliyle aynı) çıkar.
   Düğme sürüklenir, yeri "vukuf-hap-konum-kuran-kucuk"te saklanır; dokununca oynatıcı
   barın yanındaki ESKİ yerinde (alt/üst) açılır. Ses çalmayı sürdürür.
   Ayar: localStorage "vukuf-oynatici-gizle" = { acik, sn, simge, tip } (sn 3–30, varsayılan 8).
   SİMGE GÖRÜNÜMÜ (9 Aralık 2026) artık seçenek (simge, varsayılan açık = eski davranış). Kapalıysa
   oynatıcı menülerdeki gibi gizlenir: tip "sure" → dokunulmayınca süre sonunda kayarak çekilir,
   ekrana dokununca geri gelir; tip "kaydirma" → aşağı kaydırınca çekilir, yukarı kaydırınca
   büyüyerek geri gelir (sayfanın başında hep görünür). */
const GIZLE_ANAHTAR = "vukuf-oynatici-gizle"
function gizleOku() {
  try {
    const v = JSON.parse(localStorage.getItem(GIZLE_ANAHTAR) || "null")
    if (v && typeof v === "object") return {
      acik: !!v.acik, sn: Math.max(3, Math.min(30, Number(v.sn) || 8)),
      simge: v.simge !== false, tip: v.tip === "kaydirma" ? "kaydirma" : "sure",
    }
  } catch { /* yoksay */ }
  // Varsayılan: açık, kaydırma yönüne göre (kayıtlı tercih varsa o geçerli)
  return { acik: true, sn: 8, simge: false, tip: "kaydirma" }
}
const YON_ESIK = 28

function KuranKucuk({ theme, calar, barKonum, altPay, ustPay, ac: acFn }) {
  const ac = theme.accent
  const k = useHapKonumu({ ad: "kuran-kucuk", yan: "sag", altta: barKonum !== "ust", altPay, ustPay, kaydirGecir: true })
  return (
    <>
      <style>{NABIZ_CSS}</style>
      <div ref={k.ref} className="vukuf-hap" {...k.olaylar}
        style={{ ...k.stil, zIndex: k.surukleniyor ? 130 : 96, "--hap-kay": "8px", "--mini-ac": ac }}>
        <button onClick={acFn} aria-label="Oynatıcıyı aç" title="Oynatıcıyı aç"
          style={{
            position: "relative", width: "46px", height: "46px", borderRadius: "50%", padding: 0, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            background: theme.surface, border: `1px solid ${ac}`, color: ac,
            boxShadow: k.surukleniyor ? "0 10px 28px rgba(0,0,0,0.32)" : "0 4px 16px rgba(0,0,0,0.22)",
          }}>
          {calar && <span className="vukuf-mini-nabiz" aria-hidden="true" />}
          <SemseAmblem ac={ac} zemin={theme.surface} calar={calar} />
        </button>
      </div>
    </>
  )
}
import { KARILAR } from "../data/hooks/useAudioPlayer"
import { useArkaCalma, useOtomatikDurdurma, UYKU_SURELERI, useDokunCal } from "../data/oynatici"
import { useOdak, surekliAyarla, akiciAyarla, disaridaAyarla } from "../data/odak"
import OtomatikDurdurmaSecici from "./OtomatikDurdurmaSecici"
import OdakKonumAyari from "./OdakKonumAyari"

/* GÖRÜNÜM VE KONUM (4 Kasım 2026) — alttayken oynatıcı ekranın alt kenarına fazla yakındı; ek boşluk, opaklık ve âyetin karşılanacağı yer, ayar kutusu sade kalsın diye ayrı sayfada.
   • Bar ekranın alt kenarındayken (ana bar gizli / menülü düzen) içerik telefonun alt
     çizgisinden biraz yukarı alınır: alt iç boşluk = max(0, güvenli alan − 12 px) + seçilen
     ek boşluk (0–24 px, varsayılan 4). Zemin kenara kadar uzanır, yalnız içerik yükselir.
   • Opaklık iki ayrı değer (4 Kasım 2026 — zemin saydamlaşırken düğmeler belirgin kalsın): ZEMİN %20–100 (100'ün altında arkası hafifçe
     bulanıklaşır) ve DÜĞMELER %40–100 — zemin saydamlaşınca düğmelerin ve sûre yazısının
     arkasına kendi küçük zemini çizilir (düğmenin kendi rengi bozulmadan, altında).
   • Âyetin karşılanacağı yer → OdakKonumAyari (sürüklemeli önizleme).
   Hepsi ayar kutusunun en altındaki "Görünüm ve konum" sayfasında. */
const GORUNUM_ANAHTAR = "vukuf-oynatici-gorunum"
const GORUNUM_VARSAYILAN = { bosluk: 4, zemin: 1, dugme: 0.92 }
const gorunumOku = () => {
  try {
    const k = JSON.parse(localStorage.getItem(GORUNUM_ANAHTAR) || "null") || {}
    if (k.opak != null && k.zemin == null) k.zemin = k.opak          // eski tek "opak" değeri → zemin
    delete k.opak
    return { ...GORUNUM_VARSAYILAN, ...k }
  } catch { return { ...GORUNUM_VARSAYILAN } }
}
import { Headphones, Music2, Moon, Sprout, Hourglass, Pointer } from "lucide-react"
import RenkSeciciPencere from "./RenkSeciciPencere"
import { useOkunanGorunum, okunanGorunumYaz, OKUNAN_ARKALAR, OKUNAN_ALT_BANTLAR, OKUNAN_HARF_RENKLERI, okunanHarfRengi } from "../data/okunanGorunum"
import { useMediaQuery } from "../data/hooks/useMediaQuery"
import MushafPlayButton from "./MushafPlayButton"
import { DurdurSimgesi } from "./CerceveliSimge"

/* ── ÇEVİRİ (MEAL) ve İZLEME SİMGELERİ ───────────────────────────────────────
   lucide'da ikisinin de karşılığı yok: "Languages" Latin-Latin, "Maximize" ise
   yalnız tam ekran anlatıyor. Bu yüzden elde çizildiler; ikisi de 24'lük ızgara,
   `currentColor` ve düğmenin kendi rengini alıyor. Çeviri simgesi Arapça kâse +
   nokta → ok → Latin "A" düzeninde; izleme simgesi tam ekran köşeleri + oynat. */
function CeviriIkonu({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.4 3.2c0 4.3 1.9 6.6 4.4 6.6s4.4-2.3 4.4-6.6" />
      <circle cx="6.8" cy="12.1" r="1" fill="currentColor" stroke="none" />
      <path d="M12.3 22 16.8 12.1h1.3L22.6 22" />
      <path d="M14.1 19.1h6.6" />
      <path d="M2.6 16.6h5.6" />
      <path d="M6.7 14.9l1.7 1.7-1.7 1.7" />
    </svg>
  )
}
function IzlemeIkonu({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8.2V4.6A1.6 1.6 0 0 1 4.6 3H8.2" />
      <path d="M15.8 3h3.6A1.6 1.6 0 0 1 21 4.6v3.6" />
      <path d="M21 15.8v3.6a1.6 1.6 0 0 1-1.6 1.6h-3.6" />
      <path d="M8.2 21H4.6A1.6 1.6 0 0 1 3 19.4v-3.6" />
      <path d="M10.3 9v6l5-3z" fill="currentColor" stroke="none" />
    </svg>
  )
}


export default function PlayerBar({
  player,
  sureler = [],
  theme,
  barKonum = "alt",
  barUiOlcegi,
  barGorunur = true,
  barYuksekligi = 0,
  playerBarYuksekligi,
  onOdaklan,
  odakDurum = "kapali",   // gözlük: "kapali" | "acik" (okunan âyeti takip) | "askida" (elle kaydırıldı)
  onOlcum,
  onDonguAyar,          // döngü/tekrar ayar arayüzünü aç (KuranOkuma yönetir)
  tekrarAktif = false,  // bir tekrar modu seçili mi (buton vurgusu)
  // Meal ve izleme modları — ayar dişlisi BAR'A KONMADI: ortak ayar paneline meal
  // penceresinin kenarından ve izleme ekranından giriliyor, bar kalabalıklaşmasın.
  onCeviri, ceviriAktif = false,
  onIzleme, izlemeAktif = false,
}) {
  const {
    durum, aktifAyet, kariId, duraklat, devamEt, durdur, oncekiAyet, sonrakiAyet,
    hiz = 1, hizAyarla, ses = 1, sesAyarla, hata, ayetArasi = "orta", ayetArasiAyarla,
  } = player
  // Oynatıcıdan kâri değişince çalma kesilmesin (aynı âyetten yeni sesle sürer)
  const setKariId = player.kariDegistir || player.setKariId
  // OTOMATİK DURDURMA (uyku zamanlayıcısı) — data/oynatici.jsx
  const uyku = useOtomatikDurdurma()
  const uykuKalan = uyku.bitis ? Math.max(1, Math.ceil((uyku.bitis - Date.now()) / 60000)) : 0
  const isMobile = useMediaQuery("(max-width: 768px)")
  // SES + HIZ TEK MENÜDE (28 Eylül 2026). Bar fazla doluydu, kâri adı görünmüyordu; ayrı ses ve hız düğmeleri yerine "sonraki âyet" düğmesinin
  // sağında tek düğme, yukarı doğru açılan ince menü. Döngü düğmesi de bardan
  // kalktı (aşağıdaki ana barda zaten var).
  const [ayarAcik, setAyarAcik] = useState(false)
  const [altPanel, setAltPanel] = useState(null)          // null | "gorunum"
  useEffect(() => { if (!ayarAcik) setAltPanel(null) }, [ayarAcik])
  const [gorunum, setGorunumDurum] = useState(gorunumOku)
  const setGorunum = (p) => setGorunumDurum(o => { const y = { ...o, ...p }; try { localStorage.setItem(GORUNUM_ANAHTAR, JSON.stringify(y)) } catch { /* yoksay */ } return y })
  const [konumAyarAcik, setKonumAyarAcik] = useState(false)
  // DEVAMLI OYNATMA (6 Ekim 2026): açıksa Kur'ân ekranından çıkınca ses sürer,
  // öbür ekranlarda mini oynatıcı görünür (components/MiniOynatici.jsx)
  const [arkaCalma, setArkaCalma] = useArkaCalma()
  // Dokunarak âyet seçme (data/oynatici.jsx) — açarken önce kısa bir uyarı gösterilir
  const [dokunCal, setDokunCal] = useDokunCal()
  const [dokunUyari, setDokunUyari] = useState(false)
  const [kesintisizUyari, setKesintisizUyari] = useState(false)
  // SÜREKLİ ODAK (4 Kasım 2026) — data/odak.js
  const odakDurumu = useOdak()
  // Sessize alınca eski seviyeyi hatırla → tekrar dokununca aynı seviyeye dön
  const oncekiSesRef = useRef(ses > 0 ? ses : 1)
  useEffect(() => { if (ses > 0) oncekiSesRef.current = ses }, [ses])
  const SesIkon = ses === 0 ? VolumeX : ses < 0.5 ? Volume1 : Volume2

  // OTOMATİK GİZLEME (bkz. dosya başı)
  const [gizle, setGizleDurum] = useState(gizleOku)
  const setGizle = (p) => setGizleDurum(g => {
    const y = { ...g, ...p }
    try { localStorage.setItem(GIZLE_ANAHTAR, JSON.stringify(y)) } catch { /* kota */ }
    return y
  })
  const [kucuk, setKucuk] = useState(false)
  const [dokunus, setDokunus] = useState(0)
  const simgeli = gizle.acik && gizle.simge
  const surgulu = gizle.acik && !gizle.simge          // simgesiz: kayarak çekilen oynatıcı
  useEffect(() => { if (!simgeli) setKucuk(false) }, [simgeli])
  useEffect(() => { if (durum === "kapali") setKucuk(false) }, [durum])
  useEffect(() => {
    if (!simgeli || kucuk || ayarAcik || durum === "kapali") return
    const t = setTimeout(() => setKucuk(true), gizle.sn * 1000)
    return () => clearTimeout(t)
  }, [simgeli, gizle.sn, kucuk, ayarAcik, durum, dokunus])
  // SİMGESİZ GİZLEME — çekildi: oynatıcı ekran kenarına kayıp saydamlaşır
  const [cekildi, setCekildi] = useState(false)
  useEffect(() => { if (!surgulu || ayarAcik || durum === "kapali") setCekildi(false) }, [surgulu, ayarAcik, durum])
  useEffect(() => {
    if (!surgulu || gizle.tip !== "sure" || cekildi || ayarAcik || durum === "kapali") return
    const t = setTimeout(() => setCekildi(true), gizle.sn * 1000)
    return () => clearTimeout(t)
  }, [surgulu, gizle.tip, gizle.sn, cekildi, ayarAcik, durum, dokunus])
  // Süreli: bilgi şeridi gibi dokununca ya da hızlı kaydırınca görünür, süre yeniden başlar.
  // Hız yalnız elle kaydırmada sayılır (âyet takibinin kaydırması saymaz).
  useEffect(() => {
    if (!surgulu || gizle.tip !== "sure" || durum === "kapali") return
    const goster = () => { setCekildi(false); setDokunus(n => n + 1) }
    let son = null, elle = 0
    const el_ = () => { elle = performance.now() }
    const kaydir = (e) => {
      if (performance.now() - elle > 900) return
      const el = e.target === document ? (document.scrollingElement || document.documentElement) : e.target
      if (!el || typeof el.scrollTop !== "number") return
      const simdi = performance.now(), ust = el.scrollTop
      if (son && son.el === el) {
        const dt = simdi - son.t
        if (dt > 0 && dt < 250 && Math.abs(ust - son.ust) / dt > 1.6) goster()   // ~1600 px/sn üstü
      }
      son = { el, ust, t: simdi }
    }
    document.addEventListener("click", goster, true)
    window.addEventListener("scroll", kaydir, { capture: true, passive: true })
    for (const o of ["wheel", "touchmove", "keydown"]) window.addEventListener(o, el_, { capture: true, passive: true })
    return () => {
      document.removeEventListener("click", goster, true)
      window.removeEventListener("scroll", kaydir, { capture: true })
      for (const o of ["wheel", "touchmove", "keydown"]) window.removeEventListener(o, el_, { capture: true })
    }
  }, [surgulu, gizle.tip, durum])
  // Kaydırma yönüne göre: büyük kaydırma alanını izler (paneller, listeler sayılmaz)
  useEffect(() => {
    if (!surgulu || gizle.tip !== "kaydirma" || durum === "kapali") return
    // Yalnız kullanıcının kaydırması sayılır: âyet takibinin kendiliğinden kaydırması oynatıcıyı çekmesin
    let son = null, birikim = 0, elle = 0
    const el_ = () => { elle = performance.now() }
    const kaydi = (e) => {
      if (performance.now() - elle > 900) return
      if (performance.now() - baslamaRef.current < 1500) return
      const el = e.target === document ? (document.scrollingElement || document.documentElement) : e.target
      if (!el || typeof el.scrollTop !== "number") return
      if (el.clientHeight < (window.innerHeight || 0) * 0.5 || el.scrollHeight < el.clientHeight + 200) return
      const y = el.scrollTop
      if (!son || son.el !== el) { son = { el, y }; birikim = 0; return }
      const d = y - son.y
      son.y = y
      if (y <= 4) { birikim = 0; setCekildi(false); return }
      if (!d) return
      if (Math.sign(d) !== Math.sign(birikim)) birikim = 0
      birikim += d
      if (birikim >= YON_ESIK) setCekildi(true)
      else if (birikim <= -YON_ESIK) setCekildi(false)
    }
    window.addEventListener("scroll", kaydi, { capture: true, passive: true })
    for (const o of ["wheel", "touchmove", "keydown"]) window.addEventListener(o, el_, { capture: true, passive: true })
    return () => {
      window.removeEventListener("scroll", kaydi, { capture: true })
      for (const o of ["wheel", "touchmove", "keydown"]) window.removeEventListener(o, el_, { capture: true })
    }
  }, [surgulu, gizle.tip, durum])
  const gizliCekik = surgulu && cekildi && !ayarAcik
  // Oynatma yeniden başlayınca oynatıcı görünür; başlangıçtaki âyete kaydırma onu çekmesin
  const oncekiDurumRef = useRef(durum)
  const baslamaRef = useRef(0)
  useEffect(() => {
    const o = oncekiDurumRef.current
    oncekiDurumRef.current = durum
    if (durum === "caliyor" && o !== "caliyor") {
      baslamaRef.current = performance.now()
      setCekildi(false); setDokunus(n => n + 1)
    }
  }, [durum])
  // Ses başlatılamazsa (durum "kapali"da kalır) kısa bir not görünür; sessizce hiçbir şey olmuyordu
  const [hataNotu, setHataNotu] = useState(null)
  useEffect(() => {
    if (!hata) return
    setHataNotu(hata)
    const t = setTimeout(() => setHataNotu(null), 5000)
    return () => clearTimeout(t)
  }, [hata])
  useEffect(() => { if (durum !== "kapali") setHataNotu(null) }, [durum])

  // Baloncuk (ses/hız kutusu): dışarı dokununca ve Esc ile kapanır.
  const baloncukRef = useRef(null)
  const ayarDugmeRef = useRef(null)
  const baloncukAcik = ayarAcik
  useEffect(() => {
    if (!baloncukAcik) return
    const disari = (e) => {
      const t = e.target
      if (baloncukRef.current?.contains(t)) return
      if (ayarDugmeRef.current?.contains(t)) return
      // Kutudan açılan yüzen pencereler (renk seçici) body'de durur; onlara dokunmak kutuyu kapatmasın
      if (t && t.closest && t.closest("[data-yuzen-pencere]")) return
      setAyarAcik(false)
    }
    const tus = (e) => { if (e.key === "Escape") setAyarAcik(false) }
    // "capture" değil: baloncuk içi tıklamalar zaten yukarıda eleniyor.
    document.addEventListener("pointerdown", disari)
    document.addEventListener("keydown", tus)
    return () => {
      document.removeEventListener("pointerdown", disari)
      document.removeEventListener("keydown", tus)
    }
  }, [baloncukAcik])

  // EK DÜĞMELER AÇ/KAPA (11 Kasım 2026). Gözlük · Meal · İzleme küçük bir okla gizlenip
  // açılır; tercih cihazda saklanır. Kapalıyken bunlardan biri etkinse ok üstünde nokta.
  const [ekAcik, setEkAcik] = useState(() => { try { return localStorage.getItem("vukuf-pb-ek") !== "0" } catch { return true } })
  const ekDegis = () => setEkAcik(v => { const y = !v; try { localStorage.setItem("vukuf-pb-ek", y ? "1" : "0") } catch { /* yoksay */ } return y })

  // Gerçek yüksekliği ölç → ebeveyn (KuranOkuma) menü/içerik ofsetlerinde kullanır
  const rootRef = useRef(null)
  useEffect(() => {
    if ((kucuk || gizliCekik) && onOlcum) { onOlcum(0); return }   // küçükken / çekilmişken yer kaplamıyor
    if (!rootRef.current || !onOlcum) return
    const ro = new ResizeObserver(() => {
      // offsetHeight = padding + border dahil (gerçek yükseklik)
      if (rootRef.current) onOlcum(Math.ceil(rootRef.current.offsetHeight))
    })
    ro.observe(rootRef.current)
    return () => ro.disconnect()
  }, [onOlcum, durum, kucuk, gizliCekik])

  if (durum === "kapali") {
    if (!hataNotu) return null
    return (
      <div role="status" onClick={() => setHataNotu(null)} style={{
        position: "fixed", left: "50%", transform: "translateX(-50%)", zIndex: 120,
        bottom: barKonum === "alt" ? `${(barGorunur ? (barYuksekligi || (isMobile ? 44 : 33)) : 0) + 12}px` : "auto",
        top: barKonum === "ust" ? `${(barGorunur ? (barYuksekligi || (isMobile ? 44 : 33)) : 0) + 12}px` : "auto",
        maxWidth: "min(92vw, 380px)", padding: "9px 14px", borderRadius: "12px",
        background: theme.surface || theme.background, color: theme.text,
        border: `1px solid ${theme.accent}40`, boxShadow: "0 4px 16px rgba(0,0,0,.15)",
        fontSize: "13px", lineHeight: 1.45, textAlign: "center", cursor: "pointer",
      }}>
        {hataNotu}. Bağlantı ya da kâri sesi şu an alınamıyor olabilir; biraz sonra yeniden denenebilir.
      </div>
    )
  }

  const aktifSure = aktifAyet ? sureler.find(s => s.id === aktifAyet.sureNo) : null
  const aktifKari = KARILAR.find(k => k.id === kariId)

  const mainBarHeight = barYuksekligi || (isMobile ? 44 : 33)
  const playerBarHeight = playerBarYuksekligi

  // Bar görünürken oynatıcı barın iç kenarına bitişik; bar gizlenince
  // oynatıcı barın yerine (kenara) geçsin
  if (kucuk) {
    return (
      <KuranKucuk theme={theme} calar={durum === "caliyor"} barKonum={barKonum}
        altPay={barKonum === "alt" && barGorunur ? mainBarHeight : 0}
        ustPay={barKonum === "ust" && barGorunur ? mainBarHeight : 0}
        ac={() => { setKucuk(false); setDokunus(n => n + 1) }} />
    )
  }

  const getBottomPosition = () => (barKonum === "alt" ? (barGorunur ? `${mainBarHeight}px` : "0px") : "auto")
  const getTopPosition = () => (barKonum === "ust" ? (barGorunur ? `${mainBarHeight}px` : "0px") : "auto")

  const butonStil = (vurgulu = false) => ({
    display: "flex", 
    alignItems: "center", 
    justifyContent: "center",
    width: isMobile ? "30px" : "32px", 
    height: isMobile ? "30px" : "32px", 
    borderRadius: "50%",
    border: "none", 
    cursor: "pointer",
    background: vurgulu ? theme.accent : `${theme.accent}15`,
    color: vurgulu ? "#fff" : theme.accent,
    transition: "all 0.15s", 
    flexShrink: 0,
    touchAction: "manipulation",
  })

  // Ok kapalıyken önceki/sonraki düğmeleri: görünmez ve dokunulmaz ama yerleri durur
  const ekGizliStil = {
    transition: "opacity .25s ease",
    ...(ekAcik ? null : { opacity: 0, pointerEvents: "none" }),
  }

  const kucukButonStil = () => ({
    display: "flex", 
    alignItems: "center", 
    justifyContent: "center",
    width: isMobile ? "25px" : "26px", 
    height: isMobile ? "25px" : "26px", 
    borderRadius: "50%",
    border: "none", 
    cursor: "pointer",
    background: "transparent", 
    color: theme.textSecondary,
    transition: "all 0.15s", 
    flexShrink: 0,
    touchAction: "manipulation",
  })

  // Ses/hız menüsü satır stilleri
  const satirStil = { display: "flex", alignItems: "center", gap: "7px", padding: "4px 0" }
  const ikonDugme = {
    display: "flex", alignItems: "center", justifyContent: "center",
    width: "26px", height: "26px", borderRadius: "50%", border: "none",
    background: "transparent", cursor: "pointer", flexShrink: 0, padding: 0,
  }
  const degerStil = { fontSize: "12px", fontWeight: 700, color: theme.accent, minWidth: "34px", textAlign: "right", flexShrink: 0 }
  const sifirStil = {
    display: "flex", alignItems: "center", justifyContent: "center",
    width: "24px", height: "24px", borderRadius: "50%", cursor: "pointer", flexShrink: 0, padding: 0,
    border: `1px solid ${theme.border}`, background: "transparent", color: theme.textSecondary,
  }

  return (
    <div ref={rootRef} data-orta-disari="" className={gorunum.zemin < 1 ? "vk-pb-saydam" : undefined} onPointerDownCapture={() => setDokunus(n => n + 1)} style={{
      position: "fixed",
      left: 0,
      right: 0,
      bottom: getBottomPosition(),
      top: getTopPosition(),
      minHeight: `${playerBarHeight}px`,
      height: "auto",
      background: gorunum.zemin < 1 ? `color-mix(in srgb, ${theme.surface} ${Math.round(gorunum.zemin * 100)}%, transparent)` : theme.surface,
      ...(gorunum.zemin < 1 ? { backdropFilter: "blur(10px) saturate(1.15)", WebkitBackdropFilter: "blur(10px) saturate(1.15)" } : null),
      borderTop: barKonum === "alt" ? `1px solid ${theme.accent}25` : "none",
      borderBottom: barKonum === "ust" ? `1px solid ${theme.accent}25` : "none",
      padding: isMobile ? "4px 16px" : "4px 24px",
      // Ekranın alt kenarındayken içerik telefonun alt çizgisinden biraz yukarıda dursun
      ...(barKonum === "alt" && !barGorunur
        ? { paddingBottom: `calc(4px + max(0px, env(safe-area-inset-bottom) - 12px) + ${gorunum.bosluk}px)` }
        : null),
      display: "flex", 
      alignItems: "center", 
      justifyContent: "space-between",
      gap: isMobile ? "8px" : "12px",
      // Menü açıkken meal penceresinin (z 92) ÜSTÜNE çıkar — menü barın dışına,
      // pencerenin bulunduğu yere taşıyor ve altında kalıyordu. Kapalıyken eski
      // sıra korunuyor (meal penceresi bara yakın durduğunda davranış değişmesin).
      zIndex: baloncukAcik ? 95 : 91,
      boxShadow: barKonum === "alt"
        ? `0 -2px 12px ${theme.accent}10`
        : `0 2px 12px ${theme.accent}10`,
      // Simgesiz gizleme: kenara kayıp saydamlaşır; dönerken hafifçe büyüyerek gelir
      transition: "bottom 0.3s ease, top 0.3s ease, opacity 0.3s ease, transform .4s cubic-bezier(.22,.61,.36,1)",
      transformOrigin: barKonum === "ust" ? "50% 0%" : "50% 100%",
      transform: gizliCekik ? `translateY(${barKonum === "ust" ? "-" : ""}105%) scale(.96)` : "none",
      opacity: gizliCekik ? 0 : 1,
      pointerEvents: gizliCekik ? "none" : "auto",
      // Baloncuk barın DIŞINA taştığı için açıkken kırpma kapatılır; kapalıyken
      // uzun sûre adlarının bardan taşmaması için yine gizlenir.
      overflow: baloncukAcik ? "visible" : "hidden",
      maxWidth: "100%",
      boxSizing: "border-box",
    }}>
      <SusDagitici renk={theme.accent} pay={0} />
      {gorunum.zemin < 1 && (
        <style>{`
          .vk-pb-saydam .vk-pb-grup { isolation: isolate; }
          .vk-pb-saydam .vk-pb-grup > button { position: relative; }
          .vk-pb-saydam .vk-pb-grup > button::before {
            content: ""; position: absolute; inset: -2px; border-radius: 999px; z-index: -1; pointer-events: none;
            background: color-mix(in srgb, ${theme.surface} ${Math.round(gorunum.dugme * 100)}%, transparent);
            box-shadow: 0 1px 4px rgba(0,0,0,${(0.16 * gorunum.dugme).toFixed(2)});
          }
          .vk-pb-saydam .vk-pb-metin {
            border-radius: 10px; padding: 2px 8px;
            background: color-mix(in srgb, ${theme.surface} ${Math.round(gorunum.dugme * 100)}%, transparent);
          }
        `}</style>
      )}
      {/* SES / HIZ BALONCUĞU — barın TAMAMINI kaplamaz; düğmesinin üstünde (ya da bar
          üstteyse altında) küçük bir kutu olarak açılır. Böylece sûre·âyet bilgisi ve
          oynatma düğmeleri gözden kaybolmaz, ayar için ekranın bir ucundan öbürüne
          gitmek gerekmez. Dışarı dokununca veya Esc ile kapanır. */}
      {ayarAcik && (
        <div
          ref={baloncukRef}
          data-orta-engel=""
          onClick={e => e.stopPropagation()}
          style={{
            position: "absolute",
            right: isMobile ? "8px" : "20px",
            bottom: barKonum === "alt" ? "calc(100% + 8px)" : "auto",
            top: barKonum === "ust" ? "calc(100% + 8px)" : "auto",
            width: isMobile ? "min(70vw, 236px)" : "250px",
            maxWidth: "calc(100vw - 16px)",
            background: theme.surface,
            border: `1px solid ${theme.accent}33`,
            borderRadius: "14px",
            boxShadow: barKonum === "alt"
              ? "0 -6px 22px rgba(0,0,0,0.22)"
              : "0 6px 22px rgba(0,0,0,0.22)",
            padding: "6px 8px",
            display: "flex", flexDirection: "column", gap: "2px",
            // kâri ve otomatik durdurma eklenince uzadı: kısa ekranda kaydırılabilsin
            maxHeight: "min(70vh, 520px)", overflowY: "auto", overscrollBehavior: "contain",
            zIndex: 3,
          }}
        >
          {altPanel === "okunan" ? (
            <OkunanPaneli theme={theme} geri={() => setAltPanel(null)} satirStil={satirStil} ikonDugme={ikonDugme} />
          ) : altPanel === "gorunum" ? (
            <GorunumPaneli theme={theme} gorunum={gorunum} setGorunum={setGorunum} geri={() => setAltPanel(null)}
              konumAc={() => { setAyarAcik(false); setKonumAyarAcik(true) }}
              satirStil={satirStil} ikonDugme={ikonDugme} degerStil={degerStil} sifirStil={sifirStil}
              kenarda={barKonum === "alt" && !barGorunur} />
          ) : (<>
          {/* SIRA (11 Kasım 2026): Kârî · Sürekli odak · Devamlı oynatma · Otomatik
              durdurma · Otomatik gizleme · Okunan âyet görünümü · Görünüm ve konum · Hız · Ses */}
          {/* KÂRÎ — 3 Kasım 2026 (kâri seçimi oynatıcı ayarlarında) */}
          {setKariId && (
            <div style={satirStil}>
              <span style={{ ...ikonDugme, cursor: "default" }}><Music2 size={16} color={theme.accent} /></span>
              <select value={kariId || ""} aria-label="Kârî (okuyucu)"
                onChange={e => setKariId(e.target.value)}
                style={{
                  flex: 1, minWidth: 0, padding: "5px 8px", borderRadius: "8px", fontFamily: "inherit",
                  fontSize: "12px", color: theme.text, background: theme.background,
                  border: `1px solid ${theme.border}`, cursor: "pointer",
                }}>
                {(player.KARILAR || KARILAR).map(k => <option key={k.id} value={k.id}>{k.label || k.isim || k.id}</option>)}
              </select>
            </div>
          )}
          <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "0 2px" }} />
          {/* SÜREKLİ ODAK — mushaf okunan âyeti takip eder */}
          <div role="switch" aria-checked={odakDurumu.surekli} onClick={() => surekliAyarla(!odakDurumu.surekli)}
            title="Kur'ân ekranında okunan âyet hep takip edilsin"
            style={{ ...satirStil, cursor: "pointer" }}>
            <span style={{ ...ikonDugme, cursor: "pointer" }}><Glasses size={16} color={odakDurumu.surekli ? theme.accent : theme.textSecondary} /></span>
            <span style={{ flex: 1, minWidth: 0, fontSize: "12px", color: theme.text, lineHeight: 1.25 }}>
              Sürekli odak
              <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>Okunan âyet hep takip edilsin</span>
            </span>
            <span aria-hidden="true" style={{
              width: "30px", height: "18px", borderRadius: "999px", flexShrink: 0, position: "relative",
              background: odakDurumu.surekli ? theme.accent : `${theme.textSecondary}44`, transition: "background .15s ease",
            }}>
              <span style={{
                position: "absolute", top: "2px", left: odakDurumu.surekli ? "14px" : "2px",
                width: "14px", height: "14px", borderRadius: "50%", background: "#fff",
                boxShadow: "0 1px 3px rgba(0,0,0,0.25)", transition: "left .15s ease",
              }} />
            </span>
          </div>
          {/* AKICI TAKİP — sayfa okunan âyetin sesine göre sürekli ve yavaşça kayar (KuranOkuma) */}
          <div role="switch" aria-checked={!!odakDurumu.akici} onClick={() => akiciAyarla(!odakDurumu.akici)}
            title="Takipte sayfa âyet âyet sıçramak yerine okunan âyetin süresine göre yavaşça kaysın"
            style={{ ...satirStil, cursor: "pointer", paddingLeft: "33px" }}>
            <span style={{ flex: 1, minWidth: 0, fontSize: "12px", color: theme.text, lineHeight: 1.25 }}>
              Akıcı takip
              <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>Sayfa, okunan âyetin süresine göre yavaşça kayar</span>
            </span>
            <span aria-hidden="true" style={{
              width: "30px", height: "18px", borderRadius: "999px", flexShrink: 0, position: "relative",
              background: odakDurumu.akici ? theme.accent : `${theme.textSecondary}44`, transition: "background .15s ease",
            }}>
              <span style={{
                position: "absolute", top: "2px", left: odakDurumu.akici ? "14px" : "2px",
                width: "14px", height: "14px", borderRadius: "50%", background: "#fff",
                boxShadow: "0 1px 3px rgba(0,0,0,0.25)", transition: "left .15s ease",
              }} />
            </span>
          </div>
          <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "0 2px" }} />
          {/* DEVAMLI OYNATMA — satırın tamamı dokunulabilir; sağda küçük anahtar */}
          <div role="switch" aria-checked={arkaCalma} onClick={() => setArkaCalma(!arkaCalma)}
            title="Kur'ân ekranından çıkınca da çalmaya devam etsin (öbür ekranlarda küçük oynatıcı görünür)"
            style={{ ...satirStil, cursor: "pointer" }}>
            <span style={{ ...ikonDugme, cursor: "pointer" }}><Headphones size={16} color={arkaCalma ? theme.accent : theme.textSecondary} /></span>
            <span style={{ flex: 1, minWidth: 0, fontSize: "12px", color: theme.text, lineHeight: 1.25 }}>
              Devamlı oynatma
              <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>Ekrandan çıkınca da çalsın</span>
            </span>
            <span aria-hidden="true" style={{
              width: "30px", height: "18px", borderRadius: "999px", flexShrink: 0, position: "relative",
              background: arkaCalma ? theme.accent : `${theme.textSecondary}44`, transition: "background .15s ease",
            }}>
              <span style={{
                position: "absolute", top: "2px", left: arkaCalma ? "14px" : "2px",
                width: "14px", height: "14px", borderRadius: "50%", background: "#fff",
                boxShadow: "0 1px 3px rgba(0,0,0,0.25)", transition: "left .15s ease",
              }} />
            </span>
          </div>
          {/* EKRAN DIŞINDA — devamlı oynatmada başka ekranda âyetler görünsün mü (varsayılan gizli) */}
          {arkaCalma && (() => {
            const gor = !!odakDurumu.disarida?.kuran
            return (<>
              <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "0 2px" }} />
              <div role="switch" aria-checked={gor} onClick={() => disaridaAyarla("kuran", !gor)}
                title={gor ? "Görünür: başka ekranda okunan âyetler sırayla gösterilir" : "Gizli: başka ekranda yalnız ses sürer"}
                style={{ ...satirStil, cursor: "pointer" }}>
                <span style={{ ...ikonDugme, cursor: "pointer" }}>{gor ? <Eye size={16} color={theme.accent} /> : <EyeOff size={16} color={theme.textSecondary} />}</span>
                <span style={{ flex: 1, minWidth: 0, fontSize: "12px", color: theme.text, lineHeight: 1.25 }}>
                  {gor ? "Görünür" : "Gizli"}
                  <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>
                    {gor ? "Başka ekranda âyetler sırayla görünür" : "Başka ekranda yalnız ses sürer"}
                  </span>
                </span>
                <span aria-hidden="true" style={{
                  width: "30px", height: "18px", borderRadius: "999px", flexShrink: 0, position: "relative",
                  background: gor ? theme.accent : `${theme.textSecondary}44`, transition: "background .15s ease",
                }}>
                  <span style={{
                    position: "absolute", top: "2px", left: gor ? "14px" : "2px",
                    width: "14px", height: "14px", borderRadius: "50%", background: "#fff",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.25)", transition: "left .15s ease",
                  }} />
                </span>
              </div>
            </>)
          })()}
          <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "0 2px" }} />
          {/* OTOMATİK DURDURMA — seçilen (ya da özel) süre sonunda oynatıcı kapanır; ortak seçici */}
          <OtomatikDurdurmaSecici anahtarli theme={theme} uyku={uyku} girinti={24}
            aciklama="Seçilen süre sonunda oynatıcı kapanır" />
          <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "0 2px" }} />
          {/* OTOMATİK GİZLEME — açıkken süre (3–30 sn) */}
          <div role="switch" aria-checked={gizle.acik} onClick={() => setGizle({ acik: !gizle.acik })}
            title="Oynatıcı süre dolunca ya da kaydırınca gizlensin"
            style={{ ...satirStil, cursor: "pointer" }}>
            <span style={{ ...ikonDugme, cursor: "pointer" }}><Timer size={16} color={gizle.acik ? theme.accent : theme.textSecondary} /></span>
            <span style={{ flex: 1, minWidth: 0, fontSize: "12px", color: theme.text, lineHeight: 1.25 }}>
              Otomatik gizleme
              <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>Dokunulmayınca ya da kaydırınca çekilsin</span>
            </span>
            <span aria-hidden="true" style={{
              width: "30px", height: "18px", borderRadius: "999px", flexShrink: 0, position: "relative",
              background: gizle.acik ? theme.accent : `${theme.textSecondary}44`, transition: "background .15s ease",
            }}>
              <span style={{
                position: "absolute", top: "2px", left: gizle.acik ? "14px" : "2px",
                width: "14px", height: "14px", borderRadius: "50%", background: "#fff",
                boxShadow: "0 1px 3px rgba(0,0,0,0.25)", transition: "left .15s ease",
              }} />
            </span>
          </div>
          {gizle.acik && (
            /* SİMGE GÖRÜNÜMÜ — açıksa gizlenince yuvarlak simgeye iner (sürüklenir) */
            <div role="switch" aria-checked={gizle.simge} onClick={() => setGizle({ simge: !gizle.simge })}
              style={{ ...satirStil, cursor: "pointer", paddingLeft: "33px" }}>
              <span style={{ flex: 1, minWidth: 0, fontSize: "12px", color: theme.text, lineHeight: 1.25 }}>
                Simge görünümü
                <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>Gizlenince küçük yuvarlak simgeye döner, sürüklenebilir</span>
              </span>
              <span aria-hidden="true" style={{
                width: "30px", height: "18px", borderRadius: "999px", flexShrink: 0, position: "relative",
                background: gizle.simge ? theme.accent : `${theme.textSecondary}44`, transition: "background .15s ease",
              }}>
                <span style={{
                  position: "absolute", top: "2px", left: gizle.simge ? "14px" : "2px",
                  width: "14px", height: "14px", borderRadius: "50%", background: "#fff",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.25)", transition: "left .15s ease",
                }} />
              </span>
            </div>
          )}
          {surgulu && (
            /* Simgesizken gizlenme şekli (okuma ekranlarının barındaki gibi) */
            <div style={{ display: "flex", gap: "5px", padding: "2px 0 4px 33px" }}>
              {[["sure", "Süre dolunca", "Dokununca ya da hızlı kaydırınca görünür"],
                ["kaydirma", "Kaydırma yönüne göre", "Aşağı kaydırınca gizlenir, yukarı kaydırınca görünür"]].map(([k, ad, alt]) => {
                const sec = gizle.tip === k
                return (
                  <button key={k} onClick={() => setGizle({ tip: k })} aria-pressed={sec} style={{
                    flex: "1 1 0", minWidth: 0, padding: "5px 6px", borderRadius: "8px", fontFamily: "inherit", cursor: "pointer",
                    fontSize: "11px", fontWeight: sec ? 700 : 500, lineHeight: 1.2,
                    border: `1px solid ${sec ? theme.accent : theme.border}`, background: sec ? `${theme.accent}14` : "transparent",
                    color: sec ? theme.accent : theme.textSecondary, textAlign: "left", ...secimCerceve(theme, sec),
}}><SecimSusu sec={sec} theme={theme} dal={false} />{ad}
                    <span style={{ display: "block", marginTop: "2px", fontSize: "9.5px", fontWeight: 400, color: theme.textSecondary, lineHeight: 1.3 }}>{alt}</span>
                  </button>
                )
              })}
            </div>
          )}
          {gizle.acik && (simgeli || gizle.tip === "sure") && (
            <div style={satirStil}>
              <span style={{ ...ikonDugme, cursor: "default" }} />
              <input type="range" min={3} max={30} step={1} value={gizle.sn}
                aria-label="Otomatik gizleme süresi (saniye)"
                onChange={e => setGizle({ sn: parseInt(e.target.value, 10) || 8 })}
                style={{ flex: 1, minWidth: 0, accentColor: theme.accent, cursor: "pointer" }} />
              <span style={degerStil}>{gizle.sn} sn</span>
              <button onClick={() => setGizle({ sn: 8 })} title="8 sn'ye getir" style={sifirStil}>
                <RotateCcw size={12} />
              </button>
            </div>
          )}
          <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "0 2px" }} />
          {/* OKUNAN ÂYET GÖRÜNÜMÜ — dallı / bant / renk, harf rengi, dal hareketi (11 Kasım 2026) */}
          <button onClick={() => setAltPanel("okunan")} style={{ ...satirStil, width: "100%", border: "none", background: "transparent", cursor: "pointer", fontFamily: "inherit", textAlign: "left", padding: "6px 0" }}>
            <span style={{ ...ikonDugme, cursor: "pointer" }}><Sprout size={15} color={theme.textSecondary} /></span>
            <span style={{ flex: 1, minWidth: 0, fontSize: "12px", color: theme.text, lineHeight: 1.25 }}>
              Okunan âyet görünümü
              <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>Arka plan, alt bant, harf rengi</span>
            </span>
            <ChevronRight size={15} color={theme.textSecondary} />
          </button>
          <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "0 2px" }} />
          {/* GÖRÜNÜM VE KONUM — gelişmiş ayarlar ayrı sayfada, ana liste sade kalsın */}
          <button onClick={() => setAltPanel("gorunum")} style={{ ...satirStil, width: "100%", border: "none", background: "transparent", cursor: "pointer", fontFamily: "inherit", textAlign: "left", padding: "6px 0" }}>
            <span style={{ ...ikonDugme, cursor: "pointer" }}><SlidersHorizontal size={15} color={theme.textSecondary} /></span>
            <span style={{ flex: 1, minWidth: 0, fontSize: "12px", color: theme.text, lineHeight: 1.25 }}>
              Görünüm ve konum
              <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>Kenar boşluğu, opaklık, âyetin karşılanacağı yer</span>
            </span>
            <ChevronRight size={15} color={theme.textSecondary} />
          </button>
          <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "0 2px" }} />
          {/* HIZ */}
          <div style={satirStil}>
            <span style={{ ...ikonDugme, cursor: "default" }}><Gauge size={16} color={theme.accent} /></span>
            <input type="range" min={0.5} max={2} step={0.05} value={hiz}
              aria-label="Çalma hızı"
              onChange={e => hizAyarla && hizAyarla(parseFloat(e.target.value))}
              style={{ flex: 1, minWidth: 0, accentColor: theme.accent, cursor: "pointer" }} />
            <span style={degerStil}>{hiz}×</span>
            <button onClick={() => hizAyarla && hizAyarla(1)} title="1×'e getir" style={sifirStil}>
              <RotateCcw size={12} />
            </button>
          </div>
          {/* ÂYET ARASI (15 Aralık 2026) — dosyaların kendi sessizliği yerine dengeli bekleme (data/hooks/useAudioPlayer.js) */}
          {ayetArasiAyarla && (<>
            <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "0 2px" }} />
            <div style={{ ...satirStil, flexWrap: "wrap" }}>
              <span style={{ ...ikonDugme, cursor: "default" }}><Hourglass size={15} color={theme.accent} /></span>
              <span style={{ flex: "1 1 auto", fontSize: "12px", color: theme.text, lineHeight: 1.25 }}>
                Âyet arası
                <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>
                  {ayetArasi === "kayit" ? "Kayıttaki boşluk aynen çalar"
                    : ayetArasi === "kisa" ? "Âyetler birbirine bağlanır, boşluk en aza iner"
                    : ayetArasi === "kesintisiz" ? "Âyetler tek parça gibi, aralıksız okunur (deneysel)"
                      : ayetArasi === "orta" ? "Uzun boşluklar kısalır, kısalara dokunulmaz"
                        : "Âyetler arasındaki bekleme dengelenir"}
                </span>
              </span>
              <span role="radiogroup" aria-label="Âyet arası bekleme" style={{ display: "flex", gap: "4px", flexWrap: "wrap", justifyContent: "flex-end" }}>
                {[["kayit", "Kayıttaki"], ["kisa", "Kısa"], ["orta", "Orta"], ["uzun", "Uzun"], ["kesintisiz", "Kesintisiz"]].map(([k, ad]) => {
                  const sec = ayetArasi === k
                  // Kesintisiz deneysel: önce uyarı gösterilir, onayla seçilir
                  const tikla = () => {
                    if (k === "kesintisiz" && !sec) { setKesintisizUyari(v => !v); return }
                    setKesintisizUyari(false); ayetArasiAyarla(k)
                  }
                  return (
                    <button key={k} role="radio" aria-checked={sec} onClick={tikla}
                      style={{
                        padding: "4px 8px", borderRadius: "999px", fontFamily: "inherit", fontSize: "11px", cursor: "pointer",
                        fontWeight: sec ? 700 : 500, border: `1px solid ${sec ? theme.accent : theme.border}`,
                        background: sec ? `${theme.accent}22` : "transparent", color: sec ? theme.accent : theme.text, ...secimCerceve(theme, sec),
}}><SecimSusu sec={sec} theme={theme} dal={false} />{ad}</button>
                  )
                })}
              </span>
            </div>
            {kesintisizUyari && ayetArasi !== "kesintisiz" && (
              <div role="alertdialog" aria-label="Kesintisiz okuma" style={{
                margin: "2px 0 6px 33px", padding: "8px 10px", borderRadius: "10px",
                border: `1px solid ${theme.accent}66`, background: `${theme.accent}10`,
              }}>
                <div style={{ fontSize: "11px", color: theme.text, lineHeight: 1.45 }}>
                  Kesintisiz okumada âyetler önceden indirilip birleştirilir ve tek parça gibi, aralıksız çalınır.
                  Deneysel bir seçenektir:
                  <ul style={{ margin: "4px 0 0", paddingLeft: "16px" }}>
                    <li>Ekran açıkken ve 1× hızda devreye girer; diğer durumlarda Kısa ayarıyla okunur.</li>
                    <li>iPhone'da ekran kilitlenince ya da uygulamadan çıkınca okuma duraklayabilir; dönüldüğünde kaldığı yerden sürer.</li>
                    <li>Kilit ekranındaki oynatma düğmeleri bu sırada görünmeyebilir.</li>
                    <li>İnternet yavaşsa bir âyetin inmesi beklenirken kısa bir duraklama olabilir.</li>
                  </ul>
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px", marginTop: "7px" }}>
                  <OneriDugmesi tur="ikincil" theme={theme} onClick={() => setKesintisizUyari(false)} style={{ padding: "6px 12px", fontSize: "11.5px" }}>Vazgeç</OneriDugmesi>
                  <OneriDugmesi tur="birincil" theme={theme} onClick={() => { ayetArasiAyarla("kesintisiz"); setKesintisizUyari(false) }} style={{ padding: "7px 18px", fontSize: "11px" }}>Aç</OneriDugmesi>
                </div>
              </div>
            )}
          </>)}
          {/* DOKUNARAK ÂYET SEÇME (16 Aralık 2026) — açarken uyarı; kapatma doğrudan */}
          <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "0 2px" }} />
          <div role="switch" aria-checked={dokunCal}
            onClick={() => { if (dokunCal) { setDokunCal(false); setDokunUyari(false) } else setDokunUyari(v => !v) }}
            title="Oynatıcı açıkken dokunulan âyet doğrudan çalınır"
            style={{ ...satirStil, cursor: "pointer" }}>
            <span style={{ ...ikonDugme, cursor: "pointer" }}><Pointer size={15} color={dokunCal ? theme.accent : theme.textSecondary} /></span>
            <span style={{ flex: 1, minWidth: 0, fontSize: "12px", color: theme.text, lineHeight: 1.25 }}>
              Dokunarak âyet seçme
              <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>
                {dokunCal ? "Oynatıcı açıkken dokunulan âyet çalınır" : "Kapalı · kelime ve âyet pencereleri açılır"}
              </span>
            </span>
            <span aria-hidden="true" style={{
              width: "30px", height: "18px", borderRadius: "999px", flexShrink: 0, position: "relative",
              background: dokunCal ? theme.accent : `${theme.textSecondary}44`, transition: "background .15s ease",
            }}>
              <span style={{
                position: "absolute", top: "2px", left: dokunCal ? "14px" : "2px",
                width: "14px", height: "14px", borderRadius: "50%", background: "#fff",
                boxShadow: "0 1px 3px rgba(0,0,0,0.25)", transition: "left .15s ease",
              }} />
            </span>
          </div>
          {dokunUyari && !dokunCal && (
            <div role="alertdialog" aria-label="Dokunarak âyet seçme" style={{
              margin: "2px 0 6px 33px", padding: "8px 10px", borderRadius: "10px",
              border: `1px solid ${theme.accent}66`, background: `${theme.accent}10`,
            }}>
              <div style={{ fontSize: "11px", color: theme.text, lineHeight: 1.45 }}>
                Açıldığında, oynatıcı açıkken mushafta dokunulan âyet doğrudan çalınır. Bu sürede kelime anlamı,
                âyet penceresi gibi kelimedeki diğer dokunma etkileşimleri çalışmaz. Oynatıcı kapalıyken her şey eskisi gibidir.
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px", marginTop: "7px" }}>
                <OneriDugmesi tur="ikincil" theme={theme} onClick={() => setDokunUyari(false)} style={{ padding: "6px 12px", fontSize: "11.5px" }}>Vazgeç</OneriDugmesi>
                <OneriDugmesi tur="birincil" theme={theme} onClick={() => { setDokunCal(true); setDokunUyari(false) }} style={{ padding: "7px 18px", fontSize: "11px" }}>Aç</OneriDugmesi>
              </div>
            </div>
          )}
          <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "0 2px" }} />
          {/* SES — simgeye dokunmak sessize alır / eski seviyeye döndürür */}
          <div style={satirStil}>
            <button
              onClick={() => sesAyarla && sesAyarla(ses === 0 ? (oncekiSesRef.current || 1) : 0)}
              title={ses === 0 ? "Sesi aç" : "Sessize al"}
              style={{ ...ikonDugme, color: ses === 0 ? "#c0392b" : theme.accent }}
            >
              <SesIkon size={16} />
            </button>
            <input type="range" min={0} max={1} step={0.01} value={ses}
              aria-label="Ses seviyesi"
              onChange={e => sesAyarla && sesAyarla(parseFloat(e.target.value))}
              style={{ flex: 1, minWidth: 0, accentColor: theme.accent, cursor: "pointer" }} />
            <span style={degerStil}>%{Math.round(ses * 100)}</span>
            <button onClick={() => sesAyarla && sesAyarla(1)} title="Tam sese getir" style={sifirStil}>
              <RotateCcw size={12} />
            </button>
          </div>
          </>)}
        </div>
      )}
      <OdakKonumAyari acik={konumAyarAcik} kapat={() => setKonumAyarAcik(false)} theme={theme} />

      {/* SOL grup: (sure·ayet + kâri adı) → Gözlük → Meal → İzleme */}
      <div className="vk-pb-grup" style={{
        display: "flex",
        alignItems: "center",
        gap: isMobile ? "4px" : "6px",
        flex: "0 1 auto",
        minWidth: 0,
        paddingLeft: isMobile ? "3%" : "1%",
      }}>
        {/* sure · ayet · kari adı (yeri/gösterimi aynı) */}
        <div className="vk-pb-metin" style={{ minWidth: 0, overflow: "hidden" }}>
          <div style={{
            fontSize: `${Math.round((isMobile ? 12 : 11) * barUiOlcegi)}px`,
            fontWeight: "500",
            color: theme.text,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            lineHeight: "1.2",
          }}>
            {aktifSure
              ? (aktifAyet.besmeleIcin
                  ? "Bismillahirrahmanirrahim"
                  : `${aktifSure.isim} ${isMobile ? '·' : '·'} ${aktifAyet.ayetNo}`)
              : "Besmele"}
          </div>
          <div style={{
            fontSize: `${Math.round((isMobile ? 10 : 11) * barUiOlcegi)}px`,
            color: theme.textSecondary,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            opacity: 0.7,
          }}>
            {aktifKari?.label || kariId}
          </div>
        </div>

        {/* EK DÜĞMELERİ AÇ/KAPA — ok döner; kapalıyken etkin bir ek varsa küçük nokta */}
        <button
          onClick={ekDegis}
          aria-expanded={ekAcik}
          title={ekAcik ? "Ek düğmeleri gizle" : "Ek düğmeleri göster (takip, meal, izleme, önceki/sonraki âyet)"}
          style={{
            position: "relative", display: "flex", alignItems: "center", justifyContent: "center",
            width: isMobile ? "20px" : "22px", height: isMobile ? "28px" : "30px", borderRadius: "8px",
            border: "none", cursor: "pointer", background: "transparent", padding: 0, flexShrink: 0,
            color: theme.textSecondary, touchAction: "manipulation",
          }}
        >
          <ChevronRight size={isMobile ? 15 : 16} style={{ transition: "transform .28s ease", transform: ekAcik ? "rotate(180deg)" : "none", ...(ekAcik ? { color: theme.accent } : null) }} />
          {!ekAcik && (odakDurum !== "kapali" || ceviriAktif || izlemeAktif) && (
            <span aria-hidden="true" style={{ position: "absolute", top: "4px", right: "1px", width: "5px", height: "5px", borderRadius: "50%", background: theme.accent }} />
          )}
        </button>

        {/* EK DÜĞMELER — genişlik + opaklık geçişiyle açılıp kapanır (yalnız bu küçük kutu) */}
        <div aria-hidden={!ekAcik} style={{
          display: "flex", alignItems: "center", gap: isMobile ? "4px" : "6px",
          maxWidth: ekAcik ? "140px" : "0px", opacity: ekAcik ? 1 : 0,
          overflow: "hidden", flexShrink: 0,
          transition: "max-width .3s ease, opacity .22s ease",
          pointerEvents: ekAcik ? "auto" : "none",
        }}>
        {/* GÖZLÜK — okunan âyeti yumuşakça takip et (4 Kasım 2026; KuranOkuma → gozlukTikla) */}
        <button
          onClick={onOdaklan}
          aria-pressed={odakDurum !== "kapali"}
          style={{
            position: "relative", display: "flex", alignItems: "center", justifyContent: "center",
            width: isMobile ? "28px" : "30px", height: isMobile ? "28px" : "30px", borderRadius: "50%",
            border: "none", cursor: "pointer",
            background: odakDurum === "acik" ? `${theme.accent}22` : "transparent",
            color: odakDurum === "kapali" ? theme.textSecondary : theme.accent,
            transition: "all 0.15s", flexShrink: 0, touchAction: "manipulation", padding: 0,
          }}
          title={odakDurum === "kapali" ? "Okunan âyete odaklan ve takip et"
            : odakDurum === "askida" ? "Takip askıda — okunan âyete dön"
            : "Takip açık — kapatmak için dokunun"}
        >
          {odakDurum === "askida" && (
            <span aria-hidden="true" style={{ position: "absolute", top: "2px", right: "2px", width: "6px", height: "6px", borderRadius: "50%", background: theme.accent }} />
          )}
          <Glasses size={isMobile ? 17 : 19} />
        </button>

        {/* ÇEVİRİ — meal penceresini aç/kapat (çalan âyetin mealini takip eder) */}
        {onCeviri && (
          <button
            onClick={onCeviri}
            title={ceviriAktif ? "Meal penceresini kapat" : "Meal (çeviri) penceresini aç"}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              width: isMobile ? "27px" : "29px", height: isMobile ? "27px" : "29px", borderRadius: "50%",
              border: "none", cursor: "pointer", flexShrink: 0, touchAction: "manipulation", padding: 0,
              background: ceviriAktif ? theme.accent : "transparent",
              color: ceviriAktif ? theme.accent : theme.textSecondary, ...secimCerceve(theme, ceviriAktif),
}}
          ><SecimSusu sec={ceviriAktif} theme={theme} dal={false} />
            <CeviriIkonu size={isMobile ? 16 : 17} />
          </button>
        )}

        {/* İZLEME — tam ekranda âyetleri kâri sesiyle birlikte ilerlet */}
        {onIzleme && (
          <button
            onClick={onIzleme}
            title={izlemeAktif ? "İzleme modundan çık" : "İzleme modu (tam ekran)"}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              width: isMobile ? "27px" : "29px", height: isMobile ? "27px" : "29px", borderRadius: "50%",
              border: "none", cursor: "pointer", flexShrink: 0, touchAction: "manipulation", padding: 0,
              background: izlemeAktif ? theme.accent : "transparent",
              color: izlemeAktif ? theme.accent : theme.textSecondary, ...secimCerceve(theme, izlemeAktif),
}}
          ><SecimSusu sec={izlemeAktif} theme={theme} dal={false} />
            <IzlemeIkonu size={isMobile ? 16 : 17} />
          </button>
        )}
        </div>

        {/* DÖNGÜ düğmesi KALDIRILDI (28 Eylül 2026) — ana barda zaten var.
            `onDonguAyar`/`tekrarAktif` prop'ları geriye uyum için kabul ediliyor. */}
      </div>

      {/* SAĞ grup: oynatma düğmeleri → ses/hız menüsü */}
      <div className="vk-pb-grup" style={{
        display: "flex",
        alignItems: "center",
        gap: isMobile ? "4px" : "6px",
        flexShrink: 0,
        marginRight: isMobile ? "3%" : "1%",
      }}>
        {/* Kontrol butonları */}
        {/* Önceki/sonraki de ok ile gizlenir; YER KAPLAMAYA DEVAM EDER (opaklık) → oynat,
            durdur ve ayar düğmeleri yerinden oynamaz (11 Kasım 2026) */}
        <button 
          onClick={oncekiAyet} 
          style={{ ...kucukButonStil(), ...ekGizliStil }} 
          aria-hidden={!ekAcik} tabIndex={ekAcik ? undefined : -1}
          title="Önceki âyet"
          onMouseEnter={e => e.currentTarget.style.background = `${theme.accent}12`}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          onTouchStart={e => e.currentTarget.style.background = `${theme.accent}20`}
          onTouchEnd={e => e.currentTarget.style.background = "transparent"}
        >
          <SkipBack size={isMobile ? 15 : 14} />
        </button>
        
        {/* OYNAT / DURAKLAT — sûre başlığındaki ile AYNI mushaf düğmesi.
            Çalarken göbek durdur (duraklat) simgesine döner ve tezhip yavaşça döner
            (mushafSpin animasyonu bileşenin kendi içinde tanımlı). Bar dar olduğu için
            sûre başlığındaki 48px'ten belli oranda küçültüldü. */}
        <button
          onClick={durum === "caliyor" ? duraklat : devamEt}
          title={durum === "caliyor" ? "Duraklat" : "Devam et"}
          style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "none", border: "none", cursor: "pointer",
            padding: "0 2px", lineHeight: 0, flexShrink: 0,
            color: theme.accent, opacity: 0.9, transition: "opacity 0.2s",
            touchAction: "manipulation",
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = "1"}
          onMouseLeave={e => e.currentTarget.style.opacity = "0.9"}
        >
          <MushafPlayButton
            ac={theme.accent}
            playing={durum === "caliyor"}
            size={isMobile ? 34 : 32}
          />
        </button>

        {/* Tamamen durdur — tepelikli madalyon içinde çarpı (15 Kasım 2026, CerceveliSimge) */}
        <button 
          onClick={durdur} 
          style={{ ...butonStil(false), background: "transparent", color: theme.textSecondary }} 
          title="Durdur ve kapat" aria-label="Durdur ve kapat"
        >
          <DurdurSimgesi ac={theme.accent} boy={isMobile ? 30 : 32} />
        </button>
        
        <button 
          onClick={sonrakiAyet} 
          style={{ ...kucukButonStil(), ...ekGizliStil }} 
          aria-hidden={!ekAcik} tabIndex={ekAcik ? undefined : -1}
          title="Sonraki âyet"
          onMouseEnter={e => e.currentTarget.style.background = `${theme.accent}12`}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          onTouchStart={e => e.currentTarget.style.background = `${theme.accent}20`}
          onTouchEnd={e => e.currentTarget.style.background = "transparent"}
        >
          <SkipForward size={isMobile ? 15 : 14} />
        </button>

        {/* SES + HIZ MENÜSÜ — yukarı açılan ince menü. Varsayılandan farklı bir
            ses/hız varsa düğme hafif vurgulu kalır (ayar unutulmasın). */}
        <button
          ref={ayarDugmeRef}
          onClick={() => setAyarAcik(v => !v)}
          title={`Ses %${Math.round(ses * 100)} · Hız ${hiz}×`}
          aria-expanded={ayarAcik}
          style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            width: isMobile ? "28px" : "30px", height: isMobile ? "28px" : "30px", borderRadius: "50%",
            border: "none", cursor: "pointer", flexShrink: 0, touchAction: "manipulation", padding: 0,
            position: "relative",
            background: ayarAcik ? `${theme.accent}33` : (ses !== 1 || hiz !== 1) ? `${theme.accent}1f` : "transparent",
            color: ses === 0 ? "#c0392b" : (ayarAcik || ses !== 1 || hiz !== 1) ? theme.accent : theme.textSecondary,
          }}
        >
          <SlidersHorizontal size={isMobile ? 15 : 16} />
          {hiz !== 1 && (
            <span style={{
              position: "absolute", top: "-3px", right: "-5px",
              fontSize: "8.5px", fontWeight: 700, lineHeight: 1, padding: "1px 3px",
              borderRadius: "6px", background: theme.accent, color: "#fff",
            }}>{hiz}×</span>
          )}
        </button>
      </div>
    </div>
  )
}
/* ── GÖRÜNÜM VE KONUM SAYFASI (ayar kutusunun içinde) ───────────────────────── */
function GorunumPaneli({ theme, gorunum, setGorunum, geri, konumAc, satirStil, ikonDugme, degerStil, sifirStil, kenarda }) {
  const { konum } = useOdak()
  return (
    <>
      <button onClick={geri} style={{ ...satirStil, border: "none", background: "transparent", cursor: "pointer", fontFamily: "inherit", padding: "4px 0", color: theme.accent, fontSize: "12px", fontWeight: 700 }}>
        <ChevronLeft size={15} /> Görünüm ve konum
      </button>
      <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "0 2px" }} />
      <div style={{ fontSize: "11px", color: theme.text, padding: "6px 0 0" }}>
        Kenar boşluğu
        <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>
          {kenarda ? "Alttayken oynatıcının ekran kenarından yüksekliği" : "Oynatıcı ekranın alt kenarındayken uygulanır"}
        </span>
      </div>
      <div style={satirStil}>
        <input type="range" min={0} max={24} step={1} value={gorunum.bosluk} aria-label="Kenar boşluğu"
          onChange={e => setGorunum({ bosluk: parseInt(e.target.value, 10) || 0 })}
          style={{ flex: 1, minWidth: 0, accentColor: theme.accent, cursor: "pointer" }} />
        <span style={degerStil}>{gorunum.bosluk} px</span>
        <button onClick={() => setGorunum({ bosluk: GORUNUM_VARSAYILAN.bosluk })} title="Varsayılana döndür" style={sifirStil}><RotateCcw size={12} /></button>
      </div>
      <div style={{ fontSize: "11px", color: theme.text, padding: "4px 0 0" }}>Zemin opaklığı</div>
      <div style={satirStil}>
        <input type="range" min={0.2} max={1} step={0.05} value={gorunum.zemin} aria-label="Zemin opaklığı"
          onChange={e => setGorunum({ zemin: parseFloat(e.target.value) || 1 })}
          style={{ flex: 1, minWidth: 0, accentColor: theme.accent, cursor: "pointer" }} />
        <span style={degerStil}>%{Math.round(gorunum.zemin * 100)}</span>
        <button onClick={() => setGorunum({ zemin: 1 })} title="Tam opak" style={sifirStil}><RotateCcw size={12} /></button>
      </div>
      <div style={{ fontSize: "11px", color: gorunum.zemin < 1 ? theme.text : theme.textSecondary, padding: "4px 0 0" }}>
        Düğme opaklığı
        <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>Zemin saydamken düğmelerin ve yazının arkası</span>
      </div>
      <div style={{ ...satirStil, opacity: gorunum.zemin < 1 ? 1 : 0.5 }}>
        <input type="range" min={0.4} max={1} step={0.05} value={gorunum.dugme} aria-label="Düğme opaklığı" disabled={gorunum.zemin >= 1}
          onChange={e => setGorunum({ dugme: parseFloat(e.target.value) || 1 })}
          style={{ flex: 1, minWidth: 0, accentColor: theme.accent, cursor: "pointer" }} />
        <span style={degerStil}>%{Math.round(gorunum.dugme * 100)}</span>
        <button onClick={() => setGorunum({ dugme: GORUNUM_VARSAYILAN.dugme })} title="Varsayılana döndür" style={sifirStil}><RotateCcw size={12} /></button>
      </div>
      <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "4px 2px" }} />
      <button onClick={konumAc} style={{ ...satirStil, width: "100%", border: "none", background: "transparent", cursor: "pointer", fontFamily: "inherit", textAlign: "left", padding: "6px 0" }}>
        <span style={{ ...ikonDugme, cursor: "pointer" }}><Crosshair size={15} color={theme.accent} /></span>
        <span style={{ flex: 1, minWidth: 0, fontSize: "12px", color: theme.text, lineHeight: 1.25 }}>
          Âyetin karşılanacağı yer
          <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>Gözlükle takipte okunan âyetin başının geleceği yükseklik</span>
        </span>
        <span style={degerStil}>{konum < 0 ? "−" : ""}%{Math.abs(Math.round(konum * 100))}</span>
        <ChevronRight size={15} color={theme.textSecondary} />
      </button>
    </>
  )
}

/* ── OKUNAN ÂYET GÖRÜNÜMÜ SAYFASI (ayar kutusunun içinde, 11 Kasım 2026) ──────────
   Okunan âyetin görünümünü oynatıcıdan çıkmadan denemek amaçlandı. Değişiklik anında sayfaya yansır. */
/* HARF RENGİ (12 Kasım 2026). Yuvarlak renk düğmeleri: ilk üçü temanın kendi renkleri (vurgu, lügat, âyet
   rozeti — tema değişince onlar da değişir), sonra sabit renkler, en sonda gökkuşağı düğmesi
   dilediği rengi seçtirir (tarayıcının renk seçicisi). Seçim data/okunanGorunum.js'te. */
const harfRenkAdi = (id) => OKUNAN_HARF_RENKLERI.find(r => r.id === id)?.ad || (id && id.startsWith("#") ? "özel renk" : "tema rengi")
function HarfRenkSecici({ theme, deger }) {
  const ozelRef = useRef(null)
  const [ozelAcik, setOzelAcik] = useState(false)
  const ozel = typeof deger === "string" && deger.startsWith("#") && !OKUNAN_HARF_RENKLERI.some(r => r.id === deger)
  const benek = (renk, secili) => ({
    width: "24px", height: "24px", borderRadius: "50%", padding: 0, flexShrink: 0, cursor: "pointer",
    background: renk, position: "relative",
    border: `2px solid ${secili ? theme.text : "transparent"}`,
    boxShadow: secili ? `0 0 0 2px ${theme.surface} inset` : `0 0 0 1px ${theme.border}`,
  })
  return (
    <div role="radiogroup" aria-label="Harf rengi" style={{ display: "flex", flexWrap: "wrap", gap: "6px", padding: "2px 0 8px 2px" }}>
      {OKUNAN_HARF_RENKLERI.map(r => {
        const sec = deger === r.id
        const renk = okunanHarfRengi(r.id, theme)
        return (
          <button key={r.id} role="radio" aria-checked={sec} aria-label={r.ad} title={r.ad}
            onClick={() => okunanGorunumYaz({ harfRenk: r.id })} style={benek(renk, sec)}>
            {/* temadan gelen renkler küçük bir "T" ile ayrılır */}
            {!r.id.startsWith("#") && (
              <span aria-hidden="true" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "9px", fontWeight: 800, color: "#fff", textShadow: "0 0 2px rgba(0,0,0,.5)" }}>T</span>
            )}
          </button>
        )
      })}
      {/* Özel renk: gökkuşağı düğmesi uygulamanın kendi renk penceresini açar — tarayıcının
          seçicisi web'de ekranın dışına açılabiliyordu (12 Kasım 2026) */}
      <button ref={ozelRef} type="button" title="Özel renk" aria-label="Özel renk seç" aria-haspopup="dialog" aria-expanded={ozelAcik}
        onClick={() => setOzelAcik(true)}
        style={benek(ozel ? deger : "conic-gradient(#e74c3c, #f1c40f, #2ecc71, #3498db, #9b59b6, #e74c3c)", ozel)} />
      <RenkSeciciPencere acik={ozelAcik} capa={ozelRef.current} theme={theme} baslik="Harf rengi"
        deger={ozel ? deger : (okunanHarfRengi(deger, theme) || "#c0392b")}
        onSec={(hex) => okunanGorunumYaz({ harfRenk: hex.toLowerCase() })}
        onKapat={() => setOzelAcik(false)} />
    </div>
  )
}

function OkunanPaneli({ theme, geri, satirStil, ikonDugme }) {
  const g = useOkunanGorunum()
  const anahtar = (acik, onDegis, ad, alt, pasif = false) => (
    <div role="switch" aria-checked={acik} aria-disabled={pasif} onClick={() => { if (!pasif) onDegis(!acik) }}
      style={{ ...satirStil, cursor: pasif ? "default" : "pointer", opacity: pasif ? 0.5 : 1 }}>
      <span style={{ flex: 1, minWidth: 0, fontSize: "12px", color: theme.text, lineHeight: 1.25 }}>
        {ad}
        <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>{alt}</span>
      </span>
      <span aria-hidden="true" style={{
        width: "30px", height: "18px", borderRadius: "999px", flexShrink: 0, position: "relative",
        background: acik ? theme.accent : `${theme.textSecondary}44`, transition: "background .15s ease",
      }}>
        <span style={{
          position: "absolute", top: "2px", left: acik ? "14px" : "2px",
          width: "14px", height: "14px", borderRadius: "50%", background: "#fff",
          boxShadow: "0 1px 3px rgba(0,0,0,0.25)", transition: "left .15s ease",
        }} />
      </span>
    </div>
  )
  // Seçenek öbeği: başlık + düğmeler + seçilenin kısa açıklaması
  const secim = (baslik, liste, deger, sec) => (
    <>
      <div style={{ fontSize: "11px", color: theme.text, padding: "6px 0 4px" }}>{baslik}</div>
      <div role="radiogroup" aria-label={baslik} style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
        {liste.map(st => {
          const se = deger === st.id
          return (
            <button key={st.id} role="radio" aria-checked={se} onClick={() => sec(st.id)} title={st.aciklama}
              style={{
                flex: "1 1 0", minWidth: "44px", padding: "6px 3px", borderRadius: "8px", cursor: "pointer", fontFamily: "inherit",
                fontSize: "11px", fontWeight: se ? 700 : 500,
                border: `1px solid ${se ? theme.accent : theme.border}`,
                background: se ? `${theme.accent}1f` : "transparent",
                color: se ? theme.accent : theme.text, ...secimCerceve(theme, se),
}}><SecimSusu sec={se} theme={theme} dal={false} />{st.ad}</button>
          )
        })}
      </div>
      <div style={{ fontSize: "10px", color: theme.textSecondary, padding: "4px 2px 2px", lineHeight: 1.35 }}>
        {liste.find(st => st.id === deger)?.aciklama}
      </div>
    </>
  )
  return (
    <>
      <button onClick={geri} style={{ ...satirStil, border: "none", background: "transparent", cursor: "pointer", fontFamily: "inherit", padding: "4px 0", color: theme.accent, fontSize: "12px", fontWeight: 700 }}>
        <ChevronLeft size={15} /> Okunan âyet görünümü
      </button>
      <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "0 2px" }} />
      {secim("Arka plan", OKUNAN_ARKALAR, g.arka, (id) => okunanGorunumYaz({ arka: id }))}
      {secim("Alt bant", OKUNAN_ALT_BANTLAR, g.altBant, (id) => okunanGorunumYaz({ altBant: id }))}
      <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "4px 2px" }} />
      {anahtar(g.harf, (v) => okunanGorunumYaz({ harf: v }), "Harfleri renklendir",
        g.harf ? `Okunan âyetin yazısı: ${harfRenkAdi(g.harfRenk)}` : "Okunan âyetin yazısı seçilen renkte")}
      {g.harf && <HarfRenkSecici theme={theme} deger={g.harfRenk} />}
      {anahtar(g.rozetDal, (v) => okunanGorunumYaz({ rozetDal: v }), "Rozet dalı", "Âyet sonu rozetinin üstünde ve altında yapraklı dallar")}
      {anahtar(g.hareket, (v) => okunanGorunumYaz({ hareket: v }), "Dallar hafifçe salınsın",
        (g.rozetDal || g.altBant === "dal") ? "Rozet dalı ve alttaki dal; akıcılık düşerse kapatılabilir" : "Rozet dalı ya da alt bant Dal açıkken",
        !(g.rozetDal || g.altBant === "dal"))}
    </>
  )
}
