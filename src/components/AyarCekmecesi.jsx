/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
// AYAR ÇEKMECESİ (10 Kasım 2026) — okuma ekranlarının Ayarlar panelinde bölümler artık
// açılıp kapanan çekmeceler: Okuma Düzeni · Meal · Menü ve Bar · Öge Görüntüleme · Gezinme.
// Ayarları sadeleştirmek amaçlandı.
//   • AyarCekmecesi: çerçeveli ana bölüm. Başlıkta kısa bir özet (ör. "Kitap", "Üst")
//     durur → çekmeceyi açmadan mevcut durum görülür. Açık/kapalı durumu cihazda saklanır.
//   • AltCekmece: çekmece içindeki ikinci kat (Menü ögeleri, Sade mod ögeleri, Opaklık…);
//     çerçevesiz, yalnız başlık + ok. Durumu çağıran yönetir (mevcut state'ler korunuyor).
//   • AltBaslik: çekmece içinde küçük ara başlık (Bar konumu, Boyut ayarları…).
//   • AyarKitabi (19 Aralık 2026): içine konan çekmeceler KİTAP gibi davranır — fihrist
//     satırları; birine girilince öbürleri gizlenir, başlık geri düğmesiyle üste yapışır
//     (ana menü Ayarlar'ıyla aynı, Katlanir kitap kipi). Alt çekmeceler akordiyon kalır.
import { createContext, useContext, useEffect, useRef, useState } from "react"
import { BookOpenText, Languages, PanelBottom, Eye, CornerUpLeft } from "lucide-react"
import CekmeceOku from "./CekmeceOku"
import { KITAP_STIL, KitapSatiri, KitapBasligi, KitapSayfasi } from "./Katlanir"

// Okuma ekranlarının Ayarlar bölümlerinin simgeleri (fihrist satırlarında)
export const AYAR_IKON = { duzen: BookOpenText, meal: Languages, bar: PanelBottom, oge: Eye, gezinme: CornerUpLeft }

const AyarKitapBaglami = createContext(null)

/** Çekmeceleri kitap düzeninde gösterir. ust: geri düğmesinin adı; kenar: panelin iç dolgusu (px) */
export function AyarKitabi({ children, ust = "Ayarlar", kenar = 12 }) {
  const [acik, setAcik] = useState(null)
  const [geri, setGeri] = useState(false)
  // Bölümlerin sırası: fihrist çizilirken her çekmece kendini yazar (sayfalar arası geçiş için);
  // sayfa açıkken liste korunur (öbür çekmeceler o sırada çizilmiyor)
  const siraRef = useRef([])
  if (!acik) siraRef.current = []
  const bilgiRef = useRef({})        // id → { baslik, ozet, Ikon } (komşu önizlemesi)
  const isaretRef = useRef(null)
  const yerRef = useRef(0)
  const kaydirici = () => {
    let el = isaretRef.current?.parentElement
    while (el && !(el.scrollHeight > el.clientHeight && /(auto|scroll)/.test(getComputedStyle(el).overflowY))) el = el.parentElement
    return el
  }
  // Girerken fihristin kaydırma yeri saklanır, sayfa baştan açılır; dönünce aynı yere inilir
  const ac = (id) => {
    const el = kaydirici()
    if (id && !acik) yerRef.current = el ? el.scrollTop : 0
    setGeri(!!(id && acik) && siraRef.current.indexOf(id) < siraRef.current.indexOf(acik))
    setAcik(id)
    const y = id ? 0 : yerRef.current
    requestAnimationFrame(() => { const e2 = kaydirici(); if (e2) e2.scrollTop = y })
  }
  // Sayfadayken Esc önce fihriste döndürür
  useEffect(() => {
    if (!acik) return
    const tus = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); ac(null) } }
    window.addEventListener("keydown", tus, true)
    return () => window.removeEventListener("keydown", tus, true)
  })
  return (
    <AyarKitapBaglami.Provider value={{ acik, ac, ust, kenar, geri, siraRef, bilgiRef }}>
      <span ref={isaretRef} hidden aria-hidden="true" />
      {children}
    </AyarKitapBaglami.Provider>
  )
}

const anahtar = (id) => `vukuf-ayar-cekmece-${id}`

export function AyarCekmecesi({ id, baslik, ozet, ikon, theme, olcek = 1, isMobile = false, varsayilanAcik = false, className, children }) {
  const kitap = useContext(AyarKitapBaglami)
  const [acik, setAcik] = useState(() => {
    try {
      const v = localStorage.getItem(anahtar(id))
      return v == null ? varsayilanAcik : v === "1"
    } catch { return varsayilanAcik }
  })
  const degis = () => setAcik(v => {
    const y = !v
    try { localStorage.setItem(anahtar(id), y ? "1" : "0") } catch { /* yoksay */ }
    return y
  })
  const bas = Math.round((isMobile ? 11 : 12) * olcek)
  if (kitap) {
    const sira = kitap.siraRef.current
    if (!sira.includes(id)) sira.push(id)
    kitap.bilgiRef.current[id] = { baslik, ozet, Ikon: ikon, ust: kitap.ust }
    if (kitap.acik && kitap.acik !== id) return null
    if (kitap.acik !== id) {
      return <><style>{KITAP_STIL}</style><KitapSatiri theme={theme} Ikon={ikon} baslik={baslik} ozet={ozet} onAc={() => kitap.ac(id)} /></>
    }
    // Komşular: sıra listesi bu çizimde öbür çekmeceler de yazıldıktan sonra tamamlanır → tıklama anında okunur
    const komsu = (d) => { const l = kitap.siraRef.current, i = l.indexOf(id); return l[i + d] || null }
    const onceki = () => { const k = komsu(-1); if (k) kitap.ac(k) }
    const sonraki = () => { const k = komsu(1); if (k) kitap.ac(k) }
    const l = kitap.siraRef.current, i = l.indexOf(id)
    return (
      <KitapSayfasi className={`yp-tam${className ? ` ${className}` : ""}`} geri={kitap.geri} theme={theme} dar
        onOnceki={i > 0 ? onceki : null} onSonraki={i >= 0 && i < l.length - 1 ? sonraki : null}
        komsu={(d) => { const k = komsu(d); return k ? kitap.bilgiRef.current[k] || null : null }}>
        <KitapBasligi theme={theme} Ikon={ikon} baslik={baslik} ust={kitap.ust} onAc={() => kitap.ac(null)} kenar={kitap.kenar} dar
          konum={{ sira: i, toplam: l.length, git: (j) => { const k = l[j]; if (k) kitap.ac(k) }, basliklar: () => l.map(k => kitap.bilgiRef.current[k] || null) }} />
        <div style={{ padding: "10px 2px 4px", display: "flex", flexDirection: "column", gap: "12px" }}>{children}</div>
      </KitapSayfasi>
    )
  }
  return (
    <div className={className} style={{
      border: `1px solid ${acik ? `${theme.accent}44` : theme.border}`,
      borderRadius: "10px",
      background: acik ? `${theme.accent}08` : "transparent",
      transition: "border-color .15s, background .15s",
    }}>
      <button type="button" onClick={degis} aria-expanded={acik} style={{
        width: "100%", display: "flex", alignItems: "center", gap: "8px",
        padding: "10px 12px", background: "none", border: "none", cursor: "pointer",
        fontFamily: "inherit", textAlign: "left", color: theme.text,
      }}>
        {/* Başlık hiç daralmaz; uzun özet sağda kısalır (…) — iç içe geçmesin */}
        {/* Büyük arayüz boyutunda bile kutudan taşmasın: en çok %72, gerekirse … ile kısalır */}
        <span style={{ flexShrink: 0, maxWidth: "72%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: `${bas}px`, letterSpacing: "1px", fontWeight: 600, color: acik ? theme.accent : theme.textSecondary }}>
          {baslik.toLocaleUpperCase("tr-TR")}
        </span>
        {ozet ? (
          <span style={{
            flex: 1, minWidth: 0, textAlign: "right",
            fontSize: `${Math.round(11 * olcek)}px`, color: theme.textSecondary, opacity: 0.85,
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          }}>{ozet}</span>
        ) : <span style={{ flex: 1 }} />}
        <CekmeceOku acik={acik} theme={theme} tur="sag" boyut={Math.round(16 * olcek)} />
      </button>
      {acik && (
        <div style={{ padding: "0 10px 10px", display: "flex", flexDirection: "column", gap: "12px" }}>
          {children}
        </div>
      )}
    </div>
  )
}

// `acik`/`onDegis` verilmezse ve `id` varsa durumu kendisi tutar (cihazda saklanır).
export function AltCekmece({ id, baslik, acik: disAcik, onDegis: disDegis, theme, olcek = 1, isMobile = false, children }) {
  const [icAcik, setIcAcik] = useState(() => {
    if (!id) return false
    try { return localStorage.getItem(anahtar(id)) === "1" } catch { return false }
  })
  const kontrollu = typeof disAcik === "boolean"
  const acik = kontrollu ? disAcik : icAcik
  const onDegis = kontrollu ? disDegis : () => setIcAcik(v => {
    const y = !v
    if (id) { try { localStorage.setItem(anahtar(id), y ? "1" : "0") } catch { /* yoksay */ } }
    return y
  })
  return (
    <div>
      <button type="button" onClick={onDegis} aria-expanded={acik} style={{
        width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px",
        padding: "6px 2px", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit",
        fontSize: `${Math.round((isMobile ? 12 : 13) * olcek)}px`, color: theme.text, fontWeight: 500,
        borderBottom: `1px solid ${theme.border}`,
      }}>
        <span style={{ color: acik ? theme.accent : undefined }}>{baslik}</span>
        <CekmeceOku acik={acik} theme={theme} tur="sag" boyut={Math.round(15 * olcek)} />
      </button>
      {acik && <div style={{ marginTop: "8px" }}>{children}</div>}
    </div>
  )
}

export function AltBaslik({ children, theme, olcek = 1, isMobile = false, sag = null }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "baseline",
      fontSize: `${Math.round((isMobile ? 10 : 11) * olcek)}px`, color: theme.textSecondary,
      letterSpacing: "0.5px", marginBottom: "6px", paddingLeft: "2px",
    }}>
      <span>{children}</span>
      {sag}
    </div>
  )
}
