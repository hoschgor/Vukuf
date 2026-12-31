/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
import { createContext, useContext, useEffect, useRef, useState } from "react"
import { themes, defaultTheme, defaultCustomTheme, ESKI_TEMALAR } from "./styles/themes"
import { rastgeleTema, RASTGELE_AD } from "./styles/rastgeleTema"

const AppContext = createContext()

/* ═══════════════════════════════════════════════════════════════════════════
   TON SEÇİCİ (28 Eylül 2026) — Aydınlık · Karanlık · Otomatik

   Temalar artık iki TONA ayrılıyor. Ton temanın adından değil ZEMİN RENGİNİN
   parlaklığından hesaplanıyor (`temaTonu`) — böylece Özel tema da kendi
   rengine göre doğru tarafa düşüyor, themes.js'e yeni alan gerekmiyor.

   Her ton KENDİ FAVORİSİNİ hatırlar (`vukuf-ton-favori`): gündüz Sepya, gece
   Kahve gibi. Ton anahtarına basmak doğrudan o tonun favorisine geçirir.

   OTOMATİK: cihazın açık/koyu ayarını (`prefers-color-scheme`) izler ve o
   tonun favorisini uygular. Bu modda tema seçmek yalnız o TONUN favorisini
   değiştirir; seçilen tema cihazın şu anki tonundaysa hemen uygulanır, değilse
   o ton gelince uygulanır (seçicide iki grup ayrı başlıkla gösteriliyor).

   ESKİ KULLANICI İÇİN DAVRANIŞ DEĞİŞMEZ: `vukuf-ton-modu` yoksa mod, kayıtlı
   temanın tonu kabul edilir; Otomatik'i kullanıcı kendisi seçmedikçe tema
   kendiliğinden değişmez.
   ═══════════════════════════════════════════════════════════════════════════ */

const TON_MODU_ANAHTAR = "vukuf-ton-modu"      // "acik" | "koyu" | "oto"
const TON_FAVORI_ANAHTAR = "vukuf-ton-favori"  // { acik: id, koyu: id }
const VARSAYILAN_FAVORI = { acik: "sepia", koyu: "kehribar" }

function oku(anahtar) {
  try { return localStorage.getItem(anahtar) } catch { return null }
}
function yaz(anahtar, deger) {
  try { localStorage.setItem(anahtar, deger) } catch {}
}

// #rgb / #rrggbb → göreli parlaklık (WCAG). Okunamazsa null.
function parlaklik(hex) {
  if (typeof hex !== "string") return null
  let h = hex.trim().replace("#", "")
  if (h.length === 3) h = h.split("").map(c => c + c).join("")
  if (!/^[0-9a-f]{6}$/i.test(h)) return null
  const k = [0, 2, 4].map(i => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2]
}

// Bir tema nesnesinin tonu. Eşik 0.3 — DalSusu'nun koyu/açık ayrımıyla aynı.
export function temaTonu(tema) {
  const l = parlaklik(tema?.background)
  return l !== null && l < 0.3 ? "koyu" : "acik"
}

function sistemKoyuMu() {
  try { return window.matchMedia("(prefers-color-scheme: dark)").matches } catch { return false }
}

/* ── ÖZEL TEMALAR (5 Kasım 2026) ─────────────────────────────────────────────
   En fazla 10 özel tema (21 Aralık 2026'da 3'ten çıkarıldı). Bir renk değişince soru sormadan seçili özel tema düzenlenir (hiç yoksa 1. özel tema oluşur); "Tema ekle" seçili hazır temanın renkleriyle yeni özel tema açar.
   Kimlikler: "custom" (1. — eski tek özel temanın kimliği aynen), "custom-2" … "custom-10".
   Kayıt: "vukuf-ozel-temalar" (dizi). 1. tema ayrıca eski "vukuf-ozel-tema" anahtarına da
   yazılır (eski yedekler/okuyucular bozulmasın). `taban`: temanın türetildiği hazır tema
   (renk "Sıfırla"sı ona döner). */
export const OZEL_EN_COK = 10
const OZEL_IDLER = Array.from({ length: OZEL_EN_COK }, (_, i) => (i ? `custom-${i + 1}` : "custom"))
export const ozelMi = (id) => typeof id === "string" && OZEL_IDLER.includes(id)
const OZEL_ADLAR = Object.fromEntries(OZEL_IDLER.map((id, i) => [id, i ? `Özel ${i + 1}` : "Özel"]))

function ozelleriOku() {
  try {
    const l = JSON.parse(oku("vukuf-ozel-temalar") || "null")
    if (Array.isArray(l) && l.length) return l.filter(t => t && ozelMi(t.id)).slice(0, OZEL_EN_COK)
  } catch { /* yoksay */ }
  let ilk = defaultCustomTheme
  try { const k = oku("vukuf-ozel-tema"); if (k) ilk = JSON.parse(k) } catch { /* yoksay */ }
  return [{ ...ilk, id: "custom", name: "Özel" }]
}

/* RASTGELE (20 Aralık 2026): "rastgele" kimlikli tema — her seçilişte yeni, okunur renkler
   (styles/rastgeleTema.js). Son üretilen cihazda saklanır, yeniden açılışta aynı renkler gelir. */
export const RASTGELE = "rastgele"
const RASTGELE_ANAHTAR = "vukuf-rastgele-tema"
let rastgeleRef = { current: null }

/* ÖZEL TEMA SEÇİLİ HAZIR TEMAYI İZLER (20 Aralık 2026): 1. özel tema ("custom") kullanıcı
   kaydetmedikçe (oto) seçili hazır temanın kopyasıdır; düzenleme hazır setin üzerinden başlar.
   Kaydedilince (oto: false) kullanıcınındır, artık değişmez. Eski kayıtlarda oto alanı yok:
   renkleri türetildiği hazır temayla ya da ilk varsayılanla aynıysa oto sayılır. */
const RENK_ALANLARI = ["background", "surface", "text", "textSecondary", "accent", "border"]
function ozelOtoMu(t) {
  if (!t) return true
  if (typeof t.oto === "boolean") return t.oto
  const ayni = (b) => b && RENK_ALANLARI.every(k => (t[k] || "").toLowerCase() === (b[k] || "").toLowerCase())
  return ayni(defaultCustomTheme) || ayni(t.taban && themes[t.taban])
}

let ozelListeRef = { current: [] }   // temaVarMi/temaNesnesi için en güncel liste (aşağıda bağlanır)
function temaVarMi(id) {
  if (id === RASTGELE) return !!rastgeleRef.current
  if (ozelMi(id)) return ozelListeRef.current.some(t => t.id === id)
  return Object.prototype.hasOwnProperty.call(themes, id)
}

// Kaldırılmış tema kimliği (light, dark, night, coffee, highcontrast) →
// yerine gelen tema. Kayıtta ya da yedekten dönen veride eski kimlik olabilir.
function cevir(id) {
  return (id && ESKI_TEMALAR[id]) || id
}

export function AppProvider({ children }) {
  const [ozelTemalar, setOzelTemalar] = useState(ozelleriOku)
  // Seçilirken tonunu doğru hesaplamak için EN GÜNCEL liste (kaydet + seç aynı tıklamada
  // çağrılınca state henüz güncellenmemiş olur; ref olur).
  const ozelRef = useRef(ozelTemalar)
  ozelListeRef = ozelRef
  const [rastgele, setRastgele] = useState(() => { try { const t = JSON.parse(oku(RASTGELE_ANAHTAR) || "null"); return t ? { ...t, name: RASTGELE_AD } : null } catch { return null } })
  const rRef = useRef(rastgele); rRef.current = rastgele
  rastgeleRef = rRef

  const temaNesnesi = (id) => (id === RASTGELE ? rRef.current : ozelMi(id) ? ozelRef.current.find(t => t.id === id) : themes[id])

  // Kayıtlı tema (eski anahtar, aynen). Geçersizse varsayılan.
  // (lazy state: localStorage her çizimde değil, yalnız ilk açılışta okunur)
  const [kayitliTema] = useState(() => {
    const t = cevir(oku("vukuf-tema"))
    return t && temaVarMi(t) ? t : defaultTheme
  })

  const [sistemTonu, setSistemTonu] = useState(() => (sistemKoyuMu() ? "koyu" : "acik"))

  const [tonModu, setTonModu] = useState(() => {
    const m = oku(TON_MODU_ANAHTAR)
    if (m === "acik" || m === "koyu" || m === "oto") return m
    return temaTonu(temaNesnesi(kayitliTema))
  })

  const [tonFavori, setTonFavori] = useState(() => {
    let f = null
    try { f = JSON.parse(oku(TON_FAVORI_ANAHTAR) || "null") } catch {}
    if (f) f = { acik: cevir(f.acik), koyu: cevir(f.koyu) }
    const kayitliTon = temaTonu(temaNesnesi(kayitliTema))
    return {
      acik: f && temaVarMi(f.acik) ? f.acik : (kayitliTon === "acik" ? kayitliTema : VARSAYILAN_FAVORI.acik),
      koyu: f && temaVarMi(f.koyu) ? f.koyu : (kayitliTon === "koyu" ? kayitliTema : VARSAYILAN_FAVORI.koyu),
    }
  })

  // İlk çizimde Otomatik moddaysa DOĞRUDAN doğru tema — önce eskisini boyayıp
  // sonra değiştirmek açılışta renk çakması yapardı.
  const [currentTheme, setCurrentThemeHam] = useState(() =>
    tonModu === "oto" ? tonFavori[sistemTonu] : kayitliTema
  )

  const [lugatActive, setLugatActive] = useState(true)

  const [isaretler, setIsaretler] = useState(() => {
    try {
      const kayitli = oku("vukuf-isaretler")
      return kayitli ? JSON.parse(kayitli) : {}
    } catch { return {} }
  })

  // ÖNİZLEME (20 Aralık 2026): özel tema düzenlenirken taslak renkler kaydedilmeden bütün
  // uygulamaya uygulanır; panel kapanınca (null) kayıtlı tema geri gelir.
  const [onizleme, setOnizleme] = useState(null)
  const theme = onizleme || (currentTheme === RASTGELE && rastgele ? rastgele : ozelMi(currentTheme)
    ? (ozelTemalar.find(t => t.id === currentTheme) || ozelTemalar[0] || defaultCustomTheme)
    : (themes[currentTheme] || themes[defaultTheme]))
  // Geriye dönük: tek "customTheme" bekleyenler için seçili özel tema (yoksa 1.)
  const customTheme = (ozelMi(currentTheme) && ozelTemalar.find(t => t.id === currentTheme)) || ozelTemalar[0] || defaultCustomTheme

  function temaUygula(id) {
    setCurrentThemeHam(id)
    yaz("vukuf-tema", id)
  }

  function favoriYaz(ton, id) {
    setTonFavori(prev => {
      if (prev[ton] === id) return prev
      const yeni = { ...prev, [ton]: id }
      yaz(TON_FAVORI_ANAHTAR, JSON.stringify(yeni))
      return yeni
    })
  }

  // Görünen tema her değiştiğinde kayda da yazılsın. Otomatik modda ilk çizim
  // doğrudan favoriyle başladığı için temaUygula hiç çağrılmayabiliyor; bu
  // olmasa `vukuf-tema` eski değerde kalırdı (yedekte yanlış tema görünürdü).
  useEffect(() => { yaz("vukuf-tema", currentTheme) }, [currentTheme])

  // Hazır tema seçilince oto durumdaki 1. özel tema onun kopyası olur
  useEffect(() => {
    if (!themes[currentTheme]) return
    const ilk = ozelRef.current.find(t => t.id === "custom")
    if (ilk && !ozelOtoMu(ilk)) return
    if (ilk && ilk.taban === currentTheme && ozelOtoMu(ilk) && RENK_ALANLARI.every(k => ilk[k] === themes[currentTheme][k])) return
    const kopya = { ...themes[currentTheme], id: "custom", name: OZEL_ADLAR.custom, taban: currentTheme, aciklama: undefined, oto: true }
    ozelleriYaz(ilk ? ozelRef.current.map(t => (t.id === "custom" ? kopya : t)) : [kopya, ...ozelRef.current])
  }, [currentTheme]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Cihazın açık/koyu ayarını izle ─────────────────────────────────────────
  useEffect(() => {
    let mq
    try { mq = window.matchMedia("(prefers-color-scheme: dark)") } catch { return }
    const dinle = () => setSistemTonu(mq.matches ? "koyu" : "acik")
    dinle()
    if (mq.addEventListener) mq.addEventListener("change", dinle)
    else if (mq.addListener) mq.addListener(dinle)          // eski Safari
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", dinle)
      else if (mq.removeListener) mq.removeListener(dinle)
    }
  }, [])

  // ── Otomatik mod: cihaz tonu ya da favori değişince uygula ────────────────
  useEffect(() => {
    if (tonModu !== "oto") return
    const hedef = tonFavori[sistemTonu]
    if (hedef && hedef !== currentTheme) temaUygula(hedef)
    // currentTheme bilerek bağımlılıkta yok: kullanıcı elle değiştirirse
    // temaDegistir zaten favoriyi güncelliyor; burası yalnız ton/favori olayına bakar.
  }, [tonModu, sistemTonu, tonFavori])

  // Tema seçimi — dışarıya eski adla (`setCurrentTheme`) veriliyor, çağıranlar değişmedi.
  function temaDegistir(istenen) {
    const yeniTema = cevir(istenen)
    if (!temaVarMi(yeniTema)) return
    const ton = temaTonu(temaNesnesi(yeniTema))
    favoriYaz(ton, yeniTema)
    if (tonModu === "oto") {
      // Otomatik modda yalnız cihazın şu anki tonundaki seçim ekrana yansır.
      if (ton === sistemTonu) temaUygula(yeniTema)
      return
    }
    temaUygula(yeniTema)
    if (ton !== tonModu) {
      setTonModu(ton)
      yaz(TON_MODU_ANAHTAR, ton)
    }
  }

  // Ton anahtarı: "acik" | "koyu" | "oto"
  function tonSec(mod) {
    if (mod !== "acik" && mod !== "koyu" && mod !== "oto") return
    setTonModu(mod)
    yaz(TON_MODU_ANAHTAR, mod)
    const hedef = tonFavori[mod === "oto" ? sistemTonu : mod]
    if (hedef && hedef !== currentTheme) temaUygula(hedef)
  }

  function ozelleriYaz(liste) {
    ozelRef.current = liste
    setOzelTemalar(liste)
    yaz("vukuf-ozel-temalar", JSON.stringify(liste))
    const ilk = liste.find(t => t.id === "custom")
    if (ilk) yaz("vukuf-ozel-tema", JSON.stringify(ilk))
  }

  /* Özel temayı kaydet ve seç. id verilmezse: seçili özel tema, o da yoksa 1. özel tema. */
  function ozelTemaKaydet(yeniTema, id) {
    const hedef = id || (ozelMi(currentTheme) ? currentTheme : (yeniTema && ozelMi(yeniTema.id) ? yeniTema.id : "custom"))
    const eski = ozelRef.current.find(t => t.id === hedef)
    const kaydedilen = { ...(eski || {}), ...yeniTema, id: hedef, name: OZEL_ADLAR[hedef], oto: false }
    const liste = eski
      ? ozelRef.current.map(t => (t.id === hedef ? kaydedilen : t))
      : [...ozelRef.current, kaydedilen]
    ozelleriYaz(liste)
    temaDegistir(hedef)
  }

  /* "Yeni tema": şu an görünen temanın renkleriyle yeni bir özel tema TASLAĞI (en çok 3).
     Kaydedilmez ve seçilmez; düzenleme penceresinde ilk "Temayı kaydet"le eklenir (yeni: true).
     Dönüş: taslak nesnesi (doluysa null). */
  // 1. özel tema henüz oto ise (kullanıcı kaydetmemiş) yeni tema ONA yazılır — ilk eklenen
  // "Özel 2" olmasın. Rastgele temadayken görünen rastgele renkler alınır.
  function ozelTemaEkle() {
    const ilk = ozelRef.current.find(t => t.id === "custom")
    const bos = !ilk || ozelOtoMu(ilk) ? "custom" : OZEL_IDLER.find(i => !ozelRef.current.some(t => t.id === i))
    if (!bos) return null
    const kaynak = theme
    const taban = currentTheme === RASTGELE ? (kaynak.taban || null) : ozelMi(currentTheme) ? (kaynak.taban || null) : currentTheme
    return { ...kaynak, id: bos, name: OZEL_ADLAR[bos], taban, aciklama: undefined, oto: false, yeni: true }
  }

  /* Rastgele: her çağrıda yeni renkler; o anki tonda (Otomatik'te cihazın tonu) üretilir */
  function rastgeleUret() {
    const ton = tonModu === "oto" ? sistemTonu : tonModu
    const t = { ...rastgeleTema(ton), id: RASTGELE }
    rRef.current = t
    setRastgele(t)
    yaz(RASTGELE_ANAHTAR, JSON.stringify(t))
    temaDegistir(RASTGELE)
    return t
  }

  // Silinen özel temayı geri koyar (seçmeden; sıra OZEL_IDLER'e göre)
  function ozelTemaGeriKoy(t) {
    if (!t || ozelRef.current.some(x => x.id === t.id)) return
    const liste = [...ozelRef.current, t].sort((a, b) => OZEL_IDLER.indexOf(a.id) - OZEL_IDLER.indexOf(b.id))
    ozelleriYaz(liste)
  }

  function ozelTemaSil(id) {
    if (!ozelMi(id) || id === "custom") return
    const liste = ozelRef.current.filter(t => t.id !== id)
    ozelleriYaz(liste)
    if (currentTheme === id) temaDegistir("custom")
    // Ton favorisinde kaldıysa ilk özel temaya çevrilsin
    setTonFavori(prev => {
      const y = { ...prev }
      let degisti = false
      for (const k of ["acik", "koyu"]) if (y[k] === id) { y[k] = "custom"; degisti = true }
      if (!degisti) return prev
      yaz(TON_FAVORI_ANAHTAR, JSON.stringify(y))
      return y
    })
  }

  /* Tema panelindeki tek renk (yazı, lügat, Arapça, âyet no…) — SORU SORMADAN:
     seçili tema özel ise onu düzenler; hazır tema seçiliyse 1. özel temayı o hazır temanın
     renkleri + bu değişiklikle yeniden kurar ve seçer. */
  function temaRenkYaz(alan, deger) {
    if (ozelMi(currentTheme) && ozelRef.current.some(t => t.id === currentTheme)) {
      const liste = ozelRef.current.map(t => (t.id === currentTheme ? { ...t, [alan]: deger, oto: false } : t))
      ozelleriYaz(liste)
      return
    }
    const kaynak = themes[currentTheme] || theme
    const ilk = { ...kaynak, [alan]: deger, id: "custom", name: OZEL_ADLAR.custom, taban: currentTheme === RASTGELE ? (kaynak.taban || null) : currentTheme, aciklama: undefined, oto: false }
    const liste = ozelRef.current.some(t => t.id === "custom")
      ? ozelRef.current.map(t => (t.id === "custom" ? ilk : t))
      : [ilk, ...ozelRef.current]
    ozelleriYaz(liste)
    temaDegistir("custom")
  }

  /* Bir rengin "temanın kendi" değeri: özel temada türetildiği hazır temanınki. */
  function temaTabanRengi(alan) {
    if (!ozelMi(currentTheme)) return theme[alan]
    const t = theme.taban && themes[theme.taban]
    return (t || defaultCustomTheme)[alan]
  }

  function isaret_ekle(kitapId, sayfaNo) {
    setIsaretler(prev => {
      const yeni = {
        ...prev,
        [kitapId]: [...(prev[kitapId] || []), sayfaNo].filter((v, i, a) => a.indexOf(v) === i)
      }
      yaz("vukuf-isaretler", JSON.stringify(yeni))
      return yeni
    })
  }

  function isaret_sil(kitapId, sayfaNo) {
    setIsaretler(prev => {
      const yeni = {
        ...prev,
        [kitapId]: (prev[kitapId] || []).filter(s => s !== sayfaNo)
      }
      yaz("vukuf-isaretler", JSON.stringify(yeni))
      return yeni
    })
  }

  return (
    <AppContext.Provider
      value={{
        theme,
        currentTheme,
        setCurrentTheme: temaDegistir,
        customTheme,
        ozelTemaKaydet,
        // Çoklu özel tema (5 Kasım 2026)
        ozelTemalar,
        ozelTemaEkle,
        ozelTemaSil,
        ozelTemaGeriKoy,
        temaRenkYaz,
        temaTabanRengi,
        temaOnizle: setOnizleme,
        rastgeleTema: rastgele,
        rastgeleUret,
        ozelOtoMu,
        // Ton seçici
        tonModu,
        tonSec,
        tonFavori,
        sistemTonu,
        lugatActive,
        setLugatActive,
        isaretler,
        isaret_ekle,
        isaret_sil,
      }}
    >
      <div style={{
        minHeight: "100vh",
        background: theme.background,
        color: theme.text,
        // "all" DEĞİL: bu sarmalayıcıda minHeight 100vh var ve `transition: all`
        // ekran ölçüsü değiştiğinde (dönme!) YÜKSEKLİĞİ de 0.3 sn animasyonluyor
        // — dönme anında gereksiz yerleşim çalkantısı çıkarıyor. Tema geçişi için
        // yalnız renkleri animasyonlamak yeterli.
        transition: "background-color 0.3s ease, color 0.3s ease",
      }}>
        {children}
      </div>
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}
