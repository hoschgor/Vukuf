/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
import { useEffect, useRef, useState, lazy, Suspense, Component } from "react"
import IpucuKatmani from "./components/IpucuKatmani"
import { Routes, Route, useLocation, useNavigate } from "react-router-dom"
import Navbar from "./components/Navbar"
import SayfaSahnesi from "./components/SayfaSahnesi"
import MushafYukleniyorRozeti from "./components/MushafYukleniyorRozeti"
import GirisCercevesi from "./components/GirisCercevesi"
import AcilisSahnesi from "./components/AcilisSahnesi"
import { webglVarMi } from "./data/acilisSahnesi"
import { silmeTemasi } from "./data/sivSilme"
import Kutuphane from "./pages/Kutuphane"
import { useApp } from "./AppContext"
import { swKaydet, swGuncelle, bekleyenSurum, swSurum, birikenNotlar, surumAdi } from "./data/cevrimdisi"
// Uygulama geneli oynatıcı (6 Ekim 2026): ses Kur'ân ekranından çıkınca da sürebilsin
import { OynaticiSaglayici } from "./data/oynatici"
import MiniOynatici from "./components/MiniOynatici"
import TemaGelen from "./components/TemaGelen"
import { RadyoSaglayici } from "./data/radyo"
import MiniRadyo from "./components/MiniRadyo"
// Ekstralar → Kur'an Dinle (11 Kasım 2026): radyo gibi kökte, sayfadan çıkınca da çalar
import { KuranDinleSaglayici } from "./data/kuranDinle"
import MiniKuranDinle from "./components/MiniKuranDinle"
import { DiyanetTvSaglayici } from "./data/diyanetTv"
import TvKatmani from "./components/TvKatmani"
import OdakPenceresi from "./components/OdakPenceresi"
// Paylaşılan bağlantı (18 Ekim 2026): önce ana sayfa, oradan paylaşılan yere köprü
import { gelenPaylasim, paylasimiHazirla } from "./data/paylasim"
import { Share2 } from "lucide-react"
import { TezhipKose } from "./components/HoverSus"
import { saatSeridiUygula } from "./data/saatSeridi"
import { kelimeAltBekle } from "./data/kuranKelimeVeri"

/* ═══════════════════════════════════════════════════════════════════════════
   SAYFALAR GEREKTİĞİNDE YÜKLENİYOR (29 Eylül 2026)

   Eskiden bütün sayfalar burada doğrudan içe aktarılıyordu. Sayfaların içe
   aktardığı JSON'lar da (ölçüldü: lügat 2,5 MB, kelime anlamı 2,0 MB, kelime
   eşleme 1,7 MB, kavramlar 1,5 MB, Arapça lügat 1,4 MB, meal 1,1 MB, öbek
   452 KB…) böylece ANA PAKETE giriyordu: uygulama Kitaplık'ı göstermek için
   ~11 MB veriyi indirip JavaScript olarak ayrıştırmak zorundaydı.

   Artık yalnız Kitaplık (açılış sayfası) doğrudan geliyor; ötekiler ilk
   açıldıklarında yükleniyor, kendi JSON'larıyla birlikte ayrı parça olarak.

   ÇEVRİMDIŞI: parçaların hepsi servis işçisi kurulurken önden önbelleğe
   alınıyor (vite.config.js → varlik-listesi.json → sw.js). Bir kez çevrimiçi
   açılmış sürüm internetsiz de her sayfayı açar.

   PARÇA YÜKLENEMEZSE: yeni sürüm yayınlanmış ve eski sayfanın istediği parça
   sunucudan kalkmış olabilir. Bir kez sayfa yenileniyor (yeni index.html yeni
   parça adlarını getirir); ikinci kez de olmazsa hata olduğu gibi çıkıyor —
   sonsuz yenileme döngüsü olmasın diye bayrak oturumda tutuluyor.
   ═══════════════════════════════════════════════════════════════════════════ */
const YENILEME_BAYRAK = "vukuf-parca-yenilendi"
function tembel(yukle) {
  return lazy(() => yukle().then(
    (m) => { try { sessionStorage.removeItem(YENILEME_BAYRAK) } catch { /* yoksay */ } return m },
    (hata) => {
      let yenilendi = false
      try { yenilendi = sessionStorage.getItem(YENILEME_BAYRAK) === "1" } catch { /* yoksay */ }
      if (!yenilendi && navigator.onLine !== false) {
        try { sessionStorage.setItem(YENILEME_BAYRAK, "1") } catch { /* yoksay */ }
        window.location.reload()
        return new Promise(() => {})          // yenilenene kadar bekle
      }
      throw hata
    },
  ))
}

const Lugat        = tembel(() => import("./pages/Lugat"))
const HifzEkrani   = tembel(() => import("./pages/HifzEkrani"))
const Tefeul       = tembel(() => import("./pages/SozTefeul"))
const OkumaTefeulu = tembel(() => import("./pages/OkumaTefeulu"))
const OkumaEkrani  = tembel(() => import("./pages/OkumaEkrani"))
const Arama        = tembel(() => import("./pages/Arama"))
const Hakkinda     = tembel(() => import("./pages/Hakkinda"))
// Kelime meali "altında" açıksa kelime anlamları da beklenir (data/kuranKelimeVeri.js)
const KuranOkuma   = tembel(() => Promise.all([import("./pages/KuranOkuma"), kelimeAltBekle()]).then(([m]) => m))
const Gecmis       = tembel(() => import("./pages/Gecmis"))
const Kayitlar     = tembel(() => import("./pages/Kayitlar"))   // 16 Kasım 2026 — bütün işaret/not/vurgular
const Ekstralar    = tembel(() => import("./pages/Ekstralar"))

/* Parça HİÇ yüklenemezse (çevrimdışı ve önbellekte yok, ya da yenileme de
   yetmedi) beyaz ekran yerine açıklama + iki çıkış. Sayfa değişince sıfırlanır. */
class ParcaHatasi extends Component {
  constructor(p) { super(p); this.state = { hata: null } }
  static getDerivedStateFromError(hata) { return { hata } }
  componentDidUpdate(onceki) {
    if (onceki.yol !== this.props.yol && this.state.hata) this.setState({ hata: null })
  }
  render() {
    if (!this.state.hata) return this.props.children
    const { theme } = this.props
    const dugme = (etiket, tikla, ana) => (
      <button onClick={tikla} style={{
        padding: "9px 16px", borderRadius: "10px", fontSize: "14px", fontFamily: "inherit", cursor: "pointer",
        border: ana ? "none" : `1px solid ${theme.border}`,
        background: ana ? theme.accent : "transparent", color: ana ? "#fff" : theme.text,
      }}>{etiket}</button>
    )
    return (
      <div style={{ padding: "80px 24px", textAlign: "center", color: theme.text }}>
        <div style={{ fontSize: "16px", marginBottom: "8px" }}>Bu bölüm yüklenemedi.</div>
        <div style={{ fontSize: "13px", color: theme.textSecondary, marginBottom: "20px", lineHeight: 1.5 }}>
          {navigator.onLine === false
            ? "İnternet bağlantısı yok ve bu bölüm henüz cihaza indirilmemiş."
            : "Bağlantı kesilmiş ya da uygulama güncellenmiş olabilir."}
        </div>
        <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          {dugme("Yeniden dene", () => window.location.reload(), true)}
          {dugme("Kitaplık", () => { window.location.href = "/" })}
        </div>
      </div>
    )
  }
}

/* Parça yüklenirken: ortada rozet, kenarlarda durağan mushaf çerçevesi. 180 ms gecikmeli beliriyor — önbellekten
   anında gelen geçişlerde ekran bir kare yanıp sönmesin. */
function SayfaYukleniyor({ theme }) {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 50,
      display: "flex", alignItems: "center", justifyContent: "center",
      background: theme.background,
      opacity: 0, animation: "vukufParcaBelir .25s ease .18s forwards",
    }}>
      <style>{`@keyframes vukufParcaBelir { to { opacity: 1 } }`}</style>
      <GirisCercevesi ac={theme.accent} canli={false} />
      <MushafYukleniyorRozeti size={96} ac={theme.accent} />
    </div>
  )
}

export default function App() {
  const { theme } = useApp()
  const location = useLocation()
  const okumadaMiyiz = location.pathname.startsWith("/kitap/") || location.pathname === "/kuran"
  const navigate = useNavigate()

  /* ── PAYLAŞILAN BAĞLANTI (18 Ekim 2026) ───────────────────────────────────
     Bağlantının önce ana sayfayı açıp oradan köprüyle gider gibi seçilen bölüme geçmesi amaçlandı. Adres ?k=… (eser) ya da ?a=… (âyet)
     taşıyorsa: sorgu adres çubuğundan silinir (yenileyince tekrar gitmesin), ana
     sayfada kısa bir "Paylaşılan bölüm açılıyor" kartı görünür, sonra o ekrana
     geçilir — Arama sonucuna gider gibi (data/paylasim.js). Giriş animasyonu açıksa
     kısaltılır ve bitince geçilir. */
  const [paylasim] = useState(() => { try { return gelenPaylasim() } catch { return null } })
  const [paylasimKarti, setPaylasimKarti] = useState(false)
  useEffect(() => {
    if (!paylasim) return
    try { window.history.replaceState(window.history.state, "", window.location.pathname + window.location.hash) } catch { /* yoksay */ }
    const giris = (() => { try { return localStorage.getItem("vukuf-giris-animasyonu") !== "0" } catch { return true } })()
    const bas = giris ? 1500 : 250                // giriş (kısaltılmış) bitsin
    const t1 = setTimeout(() => setPaylasimKarti(true), bas)
    const t2 = setTimeout(() => { setPaylasimKarti(false); navigate(paylasimiHazirla(paylasim)) }, bas + 1300)
    return () => { clearTimeout(t1); clearTimeout(t2) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── GİRİŞ ANİMASYONU (splash) — açılışta rozet 2 sn görünür, sonra solarak kalkar.
  // "Giriş Animasyonu" ayarına bağlı (vukuf-giris-animasyonu; varsayılan açık). Alttaki
  // dönen halka splash'ta kapalı (halka={false}) — bu bir marka girişi, "yükleniyor" değil.
  const [girisVar, setGirisVar] = useState(() => {
    try { return localStorage.getItem("vukuf-giris-animasyonu") !== "0" } catch { return true }
  })
  const [girisSoluyor, setGirisSoluyor] = useState(false)
  /* AÇILIŞ SAHNESİ (30 Aralık 2026): WebGL2 varsa ve hareket azaltma istenmemişse giriş, harflerden örülen kitabın
     açılıp içinden ağaç çıktığı, sonunda eski giriş ekranına dönüşen sahnedir (AcilisSahnesi); bitince solar. Yoksa ya da sahne kurulamazsa eski rozetli giriş. */
  const [sahne, setSahne] = useState(() => {
    try { return !matchMedia("(prefers-reduced-motion: reduce)").matches && webglVarMi() } catch { return false }
  })
  const girisKapat = () => { setGirisSoluyor(true); setTimeout(() => setGirisVar(false), 620) }
  // Giriş sürerken sayfa kaymasın (alttaki kitaplık örtünün altından kaydırılıp görünmesin)
  useEffect(() => {
    if (!girisVar) return
    const h = document.documentElement, eski = h.style.overflow
    h.style.overflow = "hidden"
    return () => { h.style.overflow = eski }
  }, [girisVar])


  /* ── ÇEVRİMDIŞI / SERVİS İŞÇİSİ ───────────────────────────────────────────
     Kayıt yalnız ÜRETİM derlemesinde yapılıyor; `npm run dev` sırasında servis
     işçisi açık olursa kaynak değişiklikleri önbelleğe takılır ve "değiştirdim
     ama olmadı" saatleri başlar.
     Yeni sürüm hazır olduğunda `skipWaiting` KENDİLİĞİNDEN çağrılmıyor —
     kullanıcı okurken uygulamayı altından çekmek doğru değil. Aşağıdaki çubuk
     çıkıyor, karar ona bırakılıyor. */
  const [guncellemeKaydi, setGuncellemeKaydi] = useState(null)
  useEffect(() => {
    if (!import.meta.env.PROD) return
    swKaydet((kayit) => setGuncellemeKaydi(kayit))
  }, [])
  // Güncelle'ye basılınca yeni işçi etkinleşip sayfa yenilenene kadar birkaç saniye geçebiliyor;
  // bu sırada düğme dönen işaretle "Güncelleniyor…" gösteriyor (donmuş gibi görünmesin)
  const [guncelleniyor, setGuncelleniyor] = useState(false)
  // Bekleyen sürümün damgası ve sürüm notları (sw.js NOTLAR / GECMIS). Çalışan sürüm de
  // sorulur: aradaki sürümler atlandıysa onların notları da gösterilir (gruplar)
  const [yeniSurum, setYeniSurum] = useState(null)
  const [notlarAcik, setNotlarAcik] = useState(false)
  useEffect(() => {
    if (!guncellemeKaydi) { setYeniSurum(null); return }
    let iptal = false
    Promise.all([bekleyenSurum(guncellemeKaydi), swSurum()]).then(([s, mevcut]) => {
      if (!iptal) setYeniSurum(s ? { ...s, gruplar: birikenNotlar(s, mevcut) } : null)
    })
    return () => { iptal = true }
  }, [guncellemeKaydi])
  useEffect(() => {
    if (!girisVar) return
    // 10 Ekim 2026: 2 → 3,2 sn (çerçeve, köşebentler ve dallar sırayla belirebilsin; 2 sn'de dallar tam oturmuyordu). Dokununca hemen geçilebilir.
    // Paylaşılan bağlantıyla açılışta kısa (1 sn): kişi bir an önce paylaşılan yere geçsin
    const gor = paylasim ? 1000 : 3200
    if (sahne && !paylasim) return   // sahne kendi süresini yönetir (onBitti)
    const t1 = setTimeout(() => setGirisSoluyor(true), gor)    // 3,2 sn görün
    const t2 = setTimeout(() => setGirisVar(false), gor + 620) // 0.6 sn sol → DOM'dan kalk
    return () => { clearTimeout(t1); clearTimeout(t2) }
    // eslint-disable-next-line
  }, [sahne])

  // Telefon yan çevrilince çentik/güvenli alan (letterbox) beyaz kalmasın:
  // iOS bu alanı html/body arka planıyla boyar → tema rengine ayarla + theme-color
  useEffect(() => {
    const bg = theme.background
    silmeTemasi({ zemin: bg, yuzey: theme.surface, yazi: theme.text, vurgu: theme.accent, kenar: theme.border })
    document.documentElement.style.background = bg
    document.body.style.background = bg
    // Açılışta (uygulama kodu gelmeden) index.html bu rengi zemine boyar: siyah/beyaz ekran yerine tema rengi
    try { localStorage.setItem("vukuf-acilis-zemin", bg) } catch { /* yoksay */ }
    // ══════════════════════════════════════════════════════════════════════
    // theme-color META'SI ARTIK YAZILMIYOR — ÜSTTEKİ ŞERİDİN SEBEBİ BUYDU.
    // ══════════════════════════════════════════════════════════════════════
    // iOS, ana ekrandan açılan uygulamada durum çubuğu alanını `theme-color`
    // ile boyuyor. Burada her tema değişiminde tema arka planı yazıldığı için
    // saatin bulunduğu şerit OPAK bir tema rengi bandı olarak duruyordu; sayfa
    // onun altından başlıyor, üstteki solma perdesi de aşağıda kalıp yalnız
    // ucu görünüyordu ("tema renklerinden bir şey üst kısmı kapatıyor gibi").
    // Aynı renk manifest'te de `theme_color` olarak duruyordu, o da kaldırıldı.
    // Varsa ESKİDEN kalan etiket de siliniyor: kurulu uygulamada head'de kalmış
    // olabilir ve tek başına bandı diri tutar.
    // SAAT ŞERİDİ AYARI (5 Kasım 2026): "Tema renginde" seçiliyse (data/saatSeridi.js)
    // theme-color BİLEREK yazılıyor — şerit opak ve tema renginde olsun, iOS 26'nın
    // perdesi çizilmesin. Saydam kipte (varsayılan) eskisi gibi siliniyor.
    saatSeridiUygula(bg)
    // Letterbox/çentik alanının beyaz kalmaması zaten yukarıdaki html+body
    // arka planıyla sağlanıyor; theme-color buna gerekli değil.
    // ══════════════════════════════════════════════════════════════════════
    // VIEWPORT META'SI ARTIK BURADAN YAZILMIYOR — index.html'de SABİT duruyor.
    // ══════════════════════════════════════════════════════════════════════
    // Eskiden burada `viewport-fit=cover` çalışma zamanında meta'ya EKLENİYORDU.
    // Teşhis rozeti, telefon yan çevrildiğinde sayfanın hiç dönmediğini gösterdi:
    //   win 440x894 · scr 440x956 · yon portrait-primary · donme 0
    // yani ekran yatay ama web görünümü 1320px'lik DİKEY geometrisini koruyup
    // sol üste yapışıyor. iOS'ta WKWebView'ın dönmede yeniden yerleşmemesinin
    // bilinen tetikleyicilerinden biri, viewport meta etiketinin ÇALIŞMA ZAMANINDA
    // değiştirilmesidir — özellikle `viewport-fit=cover` sonradan eklendiğinde.
    // Çözüm: meta'ya çalışırken HİÇ dokunma, tek ve sabit bir tanım bırak.
    //
    // >>> YAPILACAK: index.html içindeki viewport satırı tam olarak şu olsun:
    //     <meta name="viewport"
    //           content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    //     (Böylece çentik/kenar görünümü aynen korunur, ama kimse çalışırken
    //      meta'yı yeniden yazmaz.)
    // (theme-color yazımı yukarıda kaldırıldı; gerekçesi orada.)
  }, [theme])
  return (
    <div style={{ minHeight: "100vh", background: theme.background }}>
      <IpucuKatmani />
      {girisVar && (
        <div
          onClick={() => { if (!girisSoluyor) { setGirisSoluyor(true); setTimeout(() => setGirisVar(false), 620) } }}
          style={{
          position: "fixed", inset: 0, zIndex: 9999,
          background: theme.background,
          display: "flex", alignItems: "center", justifyContent: "center",
          opacity: girisSoluyor ? 0 : 1,
          transition: "opacity 0.6s ease",
          pointerEvents: girisSoluyor ? "none" : "auto",
        }}>
          <style>{`@keyframes vukufGirisBelir { from { opacity: 0; transform: scale(0.9) } to { opacity: 1; transform: scale(1) } }`}</style>
          {sahne && !paylasim ? (
            <AcilisSahnesi onBitti={(oldu) => { if (oldu) { if (!girisSoluyor) girisKapat() } else setSahne(false) }} />
          ) : (<>
          {/* 10 Ekim 2026: mushaf sayfası çerçevesi (cetvel + köşebent + sarılan dallar) */}
          <GirisCercevesi ac={theme.accent} />
          <div style={{ animation: "vukufGirisBelir 0.7s cubic-bezier(.22,.61,.36,1)" }}>
            <MushafYukleniyorRozeti size={172} ac={theme.accent} halka={false} don />
          </div>
          </>)}
        </div>
      )}
      {/* ── YENİ SÜRÜM ÇUBUĞU ─────────────────────────────────────────────
          Okuma ekranlarında da görünüyor (orada Navbar yok) ama ALTTA duruyor
          ki metnin üstünü kapatmasın. Kapatılabiliyor: kullanıcı şimdi
          istemiyorsa bir dahaki açılışta yine karşısına çıkar. */}
      {guncellemeKaydi && (() => {
        const gruplar = yeniSurum?.gruplar || []
        const notlar = gruplar.flatMap(g => g.notlar)
        return (
        <div role="status" aria-live="polite" style={{
          position: "fixed", left: "12px", right: "12px",
          bottom: "calc(12px + env(safe-area-inset-bottom))",
          zIndex: 9000, padding: "11px 14px", borderRadius: "12px", overflow: "hidden",
          background: theme.surface, border: `1px solid ${theme.accent}`,
          boxShadow: "0 6px 24px rgba(0,0,0,0.22)",
          maxWidth: "520px", margin: "0 auto",
        }}>
          <style>{`@keyframes vk-gnc-don { to { transform: rotate(360deg) } }
@keyframes vk-gnc-serit { 0% { transform: translateX(-100%) } 100% { transform: translateX(250%) } }
.vk-gnc-dugme { transition: transform .12s ease, filter .12s ease, opacity .2s ease }
.vk-gnc-dugme:not(:disabled):active { transform: scale(.94); filter: brightness(.92) }
@media (prefers-reduced-motion: reduce) { .vk-gnc-don, .vk-gnc-serit { animation: none !important } }`}</style>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ flex: 1, minWidth: 0, fontSize: "13px", color: theme.text, lineHeight: 1.3 }}>
              {guncelleniyor ? "Yeni sürüme geçiliyor…" : "Yeni sürüm hazır."}
              {yeniSurum?.surum && (
                <span style={{ display: "block", fontSize: "10.5px", color: theme.textSecondary }}>
                  {surumAdi(yeniSurum.surum)}{gruplar.length > 1 ? ` · ${gruplar.length} sürümün yenilikleri` : ""}
                </span>
              )}
            </span>
            {notlar.length > 0 && !guncelleniyor && (
              <button onClick={() => setNotlarAcik(v => !v)} aria-expanded={notlarAcik}
                style={{
                  background: "none", border: "none", color: notlarAcik ? theme.accent : theme.textSecondary,
                  cursor: "pointer", fontSize: "12px", fontFamily: "inherit", padding: "4px", whiteSpace: "nowrap",
                }}>Neler yeni?</button>
            )}
            <button
              className="vk-gnc-dugme"
              disabled={guncelleniyor}
              onClick={() => { setGuncelleniyor(true); swGuncelle(guncellemeKaydi) }}
              style={{
                display: "inline-flex", alignItems: "center", gap: "6px",
                padding: "7px 13px", borderRadius: "9px", border: "none",
                background: theme.accent, color: "#fff", opacity: guncelleniyor ? 0.85 : 1,
                fontSize: "13px", fontWeight: 600, fontFamily: "inherit", cursor: guncelleniyor ? "default" : "pointer",
              }}
            >
              {guncelleniyor && (
                <span aria-hidden="true" className="vk-gnc-don" style={{
                  width: "12px", height: "12px", borderRadius: "50%", flexShrink: 0,
                  border: "2px solid rgba(255,255,255,.45)", borderTopColor: "#fff",
                  animation: "vk-gnc-don .7s linear infinite",
                }} />
              )}
              {guncelleniyor ? "Güncelleniyor" : "Güncelle"}
              {!guncelleniyor && <TezhipKose renk="#fff" />}
            </button>
            {!guncelleniyor && (
              <button
                onClick={() => setGuncellemeKaydi(null)}
                aria-label="Şimdilik kapat"
                style={{
                  background: "none", border: "none", color: theme.textSecondary,
                  cursor: "pointer", fontSize: "13px", fontFamily: "inherit", padding: "4px",
                }}
              >Sonra</button>
            )}
          </div>
          {/* Sürüm notları: yayında sw.js'ye yazılan kısa maddeler; birden çok sürüm atlandıysa
              her sürüm kendi tarihi altında (yeniden eskiye), uzunsa kendi içinde kayar */}
          {notlarAcik && notlar.length > 0 && !guncelleniyor && (
            <div style={{ margin: "8px 0 0", paddingTop: "8px", borderTop: `1px solid ${theme.border}`, maxHeight: "40vh", overflowY: "auto", overscrollBehavior: "contain" }}>
              {gruplar.map((g, gi) => (
                <div key={g.surum} style={{ marginTop: gi ? "8px" : 0 }}>
                  {gruplar.length > 1 && (
                    <div style={{ fontSize: "10.5px", color: theme.accent, letterSpacing: ".3px", marginBottom: "2px" }}>{surumAdi(g.surum)}</div>
                  )}
                  <ul style={{ margin: 0, padding: "0 0 0 18px", fontSize: "12px", color: theme.text, lineHeight: 1.5 }}>
                    {g.notlar.map((n, i) => <li key={i}>{n}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          )}
          {/* Güncellenirken alt kenarda akan ince şerit */}
          {guncelleniyor && (
            <span aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "3px", overflow: "hidden", background: `${theme.accent}22` }}>
              <span className="vk-gnc-serit" style={{ position: "absolute", top: 0, bottom: 0, width: "40%", background: theme.accent, animation: "vk-gnc-serit 1.1s ease-in-out infinite" }} />
            </span>
          )}
        </div>
        )
      })()}

      {/* OYNATICI KÖKTE — KuranOkuma ve mini oynatıcı aynı oynatıcıyı paylaşır;
          sayfa değişince ses kesilmez ("devamlı oynatma" açıksa). */}
      <OynaticiSaglayici>
      <RadyoSaglayici>
      <KuranDinleSaglayici>
      <DiyanetTvSaglayici>
      {/* SAYFA SAHNESİ (28 Aralık 2026): üst bar + sayfa tek kapta; yan menüde eğik kart olur,
          sayfa geçişleri burada (components/SayfaSahnesi.jsx) */}
      {/* GİRİŞ SÜRERKEN SAYFA GÖRÜNMEZ (31 Aralık 2026): iPhone'da uygulama soğuk açılırken sabit katman ekranın en
          altına inmiyor, şeritte kitaplık görünüyordu; daha büyük örtü de kırpıldı. Örtmek yerine alttaki sayfa
          saydam tutulur (yüklenmesi sürer), giriş solarken belirir; şeritte yalnız tema zemini kalır. */}
      <div style={girisVar ? { opacity: girisSoluyor ? 1 : 0, transition: "opacity 0.6s ease" } : undefined}>
      <SayfaSahnesi etkin={!okumadaMiyiz}>
      {!okumadaMiyiz && <Navbar />}
      <ParcaHatasi theme={theme} yol={location.pathname}>
      <Suspense fallback={<SayfaYukleniyor theme={theme} />}>
      <Routes>
        <Route path="/" element={<Kutuphane />} />
        <Route path="/lugat" element={<Lugat />} />
        <Route path="/arama" element={<Arama />} />
        <Route path="/kuran" element={<KuranOkuma />} />
        <Route path="/hifz" element={<HifzEkrani />} />
        <Route path="/tefeul" element={<Tefeul />} />
        <Route path="/okuma-tefeul" element={<OkumaTefeulu />} />
        <Route path="/gecmis" element={<Gecmis />} />
        <Route path="/kayitlar" element={<Kayitlar />} />
        <Route path="/kitap/:id" element={<OkumaEkrani />} />
        <Route path="/ekstralar" element={<Ekstralar />} />
        <Route path="/hakkinda" element={<Hakkinda />} />
      </Routes>
      </Suspense>
      </ParcaHatasi>
      </SayfaSahnesi>
      </div>
      {/* Paylaşılan bölüm açılıyor (ana sayfada kısa kart) */}
      {paylasimKarti && paylasim && (
        <div role="status" style={{
          position: "fixed", left: "50%", top: "50%", transform: "translate(-50%, -50%)", zIndex: 9500,
          display: "flex", alignItems: "center", gap: "12px", padding: "14px 18px",
          maxWidth: "min(380px, calc(100vw - 32px))",
          background: theme.surface, border: `1px solid ${theme.accent}`, borderRadius: "16px",
          boxShadow: "0 12px 36px rgba(0,0,0,0.24)", animation: "vukufPaylasimKart .3s ease-out",
        }}>
          <style>{`@keyframes vukufPaylasimKart { from { opacity: 0; transform: translate(-50%, -46%) } to { opacity: 1; transform: translate(-50%, -50%) } }`}</style>
          <span style={{ width: "38px", height: "38px", borderRadius: "50%", background: `${theme.accent}1a`, color: theme.accent, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Share2 size={18} />
          </span>
          <span style={{ display: "flex", flexDirection: "column", minWidth: 0, lineHeight: 1.3 }}>
            <span style={{ fontSize: "14px", fontWeight: 700, color: theme.text }}>Paylaşılan bölüm açılıyor…</span>
            <span style={{ fontSize: "12.5px", color: theme.textSecondary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{paylasim.etiket}</span>
          </span>
        </div>
      )}
      {/* Kur'ân ekranı dışında ses sürüyorsa minimal oynatıcı */}
      {/* Paylaşılan tema bağlantısı (21 Aralık 2026) */}
      <TemaGelen />
      <MiniOynatici />
      {/* Ekstralar'dan açılan radyo, öbür ekranlarda (3 Kasım 2026) */}
      <MiniRadyo />
      {/* Ekstralar → Kur'an Dinle, öbür ekranlarda (11 Kasım 2026) */}
      <MiniKuranDinle />
      {/* Ekstralar → Diyanet TV: kartta ya da öbür ekranlarda küçük pencerede (14 Kasım 2026) */}
      <TvKatmani />
      {/* Gözlük: okuma ekran dışında sürerken odak penceresi (4 Kasım 2026) */}
      <OdakPenceresi />
      </DiyanetTvSaglayici>
      </KuranDinleSaglayici>
      </RadyoSaglayici>
      </OynaticiSaglayici>
    </div>
  )
}