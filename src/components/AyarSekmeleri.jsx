/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   YAZI PANELİ YAPI TAŞLARI (28 Eylül 2026) — KuranOkuma ve OkumaEkrani ortak

   Açılır bölümler (PanelAcilir)
   açılıp kapanınca panelin boyu zıplıyor, içerik kaydırılıp hizalanmak zorunda
   kalıyordu; iki bölüm arasında gidip gelmek hep "kapat → aç → kaydır" demekti.

   YERİNE SEKMELER: önizlemenin altında tek sıra sekme (Boyut · Aralık · Yazı tipi
   · Sayfa). Dokununca içerik YERİNDE değişiyor — hiçbir şey açılıp kapanmıyor,
   panel kaymıyor. Son açılan sekme hatırlanıyor.

   KAYDIRICI SATIRI: başlık ve değer TEK satırda (eskiden üç satır: başlık, "Küçük
   · değer · Büyük", kaydırıcı). Kaydırıcının iki yanında − / + düğmeleri: parmakla
   sürüklemek yerine tek adım ince ayar (telefonda en çok zorlanılan kısım buydu).
   ═══════════════════════════════════════════════════════════════════════════ */

import { useState, useRef, useEffect } from "react"
import { KitapSayfasi } from "./Katlanir"

// sinif: dışarıdan sınıf (ör. yatay telefon düzeni için "yp-aa-ilk")
// esnek: sekme genişliği etiketine göre (uzun etiketler kesilmesin)
// kaydir (20 Aralık 2026): sekmeler sığmazsa etiketler kısaltılmaz, çubuk yatay kayar; seçili sekme görünür alana getirilir
export function SekmeCubugu({ theme, sekmeler, secili, onSec, sinif, esnek = false, kaydir = false }) {
  const kutu = useRef(null)
  useEffect(() => {
    if (!kaydir || !kutu.current) return
    const el = kutu.current.querySelector('[aria-selected="true"]')
    if (el && kutu.current.scrollWidth > kutu.current.clientWidth) el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" })
  }, [secili, kaydir])
  // Farede de sağa sola sürükleyerek ve tekerlekle kaydırılır (dokunmatikte tarayıcı kendisi kaydırır).
  // Sürükleme 6 px'i geçerse bırakıştaki tıklama sekme seçmez.
  useEffect(() => {
    const el = kutu.current
    if (!kaydir || !el) return
    let bas = null, suruklendi = false
    const asagi = (e) => { if (e.pointerType !== "mouse" || e.button !== 0) return; bas = { x: e.clientX, sl: el.scrollLeft }; suruklendi = false }
    const hareket = (e) => {
      if (!bas) return
      const dx = e.clientX - bas.x
      if (!suruklendi && Math.abs(dx) > 6) { suruklendi = true; try { el.setPointerCapture(e.pointerId) } catch { /* yoksay */ } el.style.cursor = "grabbing" }
      if (suruklendi) el.scrollLeft = bas.sl - dx
    }
    const yukari = () => { bas = null; el.style.cursor = ""; setTimeout(() => { suruklendi = false }, 0) }
    const tik = (e) => { if (suruklendi) { e.stopPropagation(); e.preventDefault() } }
    const teker = (e) => {
      if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      el.scrollLeft += e.deltaY; e.preventDefault()
    }
    el.addEventListener("pointerdown", asagi); el.addEventListener("pointermove", hareket)
    el.addEventListener("pointerup", yukari); el.addEventListener("pointercancel", yukari)
    el.addEventListener("click", tik, true); el.addEventListener("wheel", teker, { passive: false })
    return () => {
      el.removeEventListener("pointerdown", asagi); el.removeEventListener("pointermove", hareket)
      el.removeEventListener("pointerup", yukari); el.removeEventListener("pointercancel", yukari)
      el.removeEventListener("click", tik, true); el.removeEventListener("wheel", teker)
    }
  }, [kaydir])
  return (
    <div role="tablist" ref={kutu} className={sinif} style={{
      display: "flex", gap: "3px", padding: "3px", borderRadius: "11px",
      background: theme.background, border: `1px solid ${theme.border}`,
      margin: "10px 0",
      ...(kaydir ? { overflowX: "auto", scrollbarWidth: "none", overscrollBehaviorX: "contain", touchAction: "pan-x" } : null),
    }}>
      {sekmeler.map(({ id, etiket, Ikon }) => {
        const sec = secili === id
        return (
          <button
            key={id}
            role="tab"
            aria-selected={sec}
            onClick={() => onSec(id)}
            style={{
              flex: kaydir ? "1 0 auto" : esnek ? "1 1 auto" : 1, minWidth: 0,
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "2px",
              padding: kaydir ? "6px 9px" : "6px 2px", borderRadius: "8px", cursor: "pointer",
              fontSize: "10.5px", fontWeight: sec ? 600 : 400, fontFamily: "inherit",
              color: sec ? theme.accent : theme.textSecondary,
              background: sec ? theme.surface : "transparent",
              border: `1px solid ${sec ? `${theme.accent}55` : "transparent"}`,
              boxShadow: sec ? "0 1px 3px rgba(0,0,0,0.14)" : "none",
              whiteSpace: "nowrap",
            }}
          >
            {Ikon && <Ikon size={15} />}
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%" }}>{etiket}</span>
          </button>
        )
      })}
    </div>
  )
}

// Adım kadar yuvarla (0.1 adımında 1.2000000002 gibi kayan nokta artıklarını temizler)
function adimaYuvarla(v, step) {
  const ondalik = (String(step).split(".")[1] || "").length
  return +(Math.round(v / step) * step).toFixed(ondalik)
}

/* Değer düğmede / kaydırıcıda HEMEN görünür, okuma ekranına ise kısa bir duraksamadan sonra
   (UYGULA_BEKLE) iletilir. Yazı boyutu gibi ayarlar bütün sayfaları yeniden dizdiği için her
   basışta uygulanınca ana iş parçacığı meşgul kalıyor, iOS da art arda basışları çift dokunma
   sayıp sayfayı yakınlaştırıyordu. Bekleme çift dokunma süresinden uzun: uygulama başladığında
   yeni bir basış çift dokunma sayılmaz. gosterim: (değer) => metin, ya da hazır metin. */
const UYGULA_BEKLE = 450, SURUKLE_BEKLE = 200   // kaydırıcı sürüklenirken önizleme daha çabuk
export function Kaydirici({ theme, etiket, deger, gosterim, min, max, step, onChange }) {
  const [yerel, setYerel] = useState(deger)
  const bekleyen = useRef(null)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  useEffect(() => { if (!bekleyen.current) setYerel(deger) }, [deger])
  // Panel kapanırken bekleyen değer kaybolmasın
  useEffect(() => () => { if (bekleyen.current) { clearTimeout(bekleyen.current.t); bekleyen.current.uygula() } }, [])
  const degis = (v, bekle = UYGULA_BEKLE) => {
    const y = adimaYuvarla(Math.min(max, Math.max(min, v)), step)
    setYerel(y)
    if (bekleyen.current) clearTimeout(bekleyen.current.t)
    const uygula = () => { bekleyen.current = null; onChangeRef.current(y) }
    bekleyen.current = { uygula, t: setTimeout(uygula, bekle) }
  }
  const metin = typeof gosterim === "function" ? gosterim(yerel) : (gosterim ?? yerel)
  const dugme = (isaret, yon, pasif) => (
    <button
      onClick={() => degis(yerel + yon * step)}
      disabled={pasif}
      aria-label={`${etiket} ${yon > 0 ? "artır" : "azalt"}`}
      style={{
        width: "28px", height: "28px", flexShrink: 0, borderRadius: "50%",
        display: "flex", alignItems: "center", justifyContent: "center",
        border: `1px solid ${theme.border}`, background: theme.background,
        color: pasif ? `${theme.textSecondary}66` : theme.accent,
        fontSize: "16px", fontWeight: 600, lineHeight: 1, cursor: pasif ? "default" : "pointer",
        padding: 0, fontFamily: "inherit", touchAction: "manipulation",
      }}
    >{isaret}</button>
  )
  return (
    <div style={{ padding: "6px 0" }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: "4px", padding: "0 2px" }}>
        <span style={{ fontSize: "10.5px", letterSpacing: "1px", color: theme.textSecondary }}>{etiket}</span>
        <span style={{ fontSize: "12px", fontWeight: 700, color: theme.accent }}>{metin}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        {dugme("−", -1, yerel <= min)}
        <input
          type="range" min={min} max={max} step={step} value={yerel}
          aria-label={etiket}
          onChange={e => degis(parseFloat(e.target.value), SURUKLE_BEKLE)}
          style={{ flex: 1, minWidth: 0, accentColor: theme.accent, cursor: "pointer" }}
        />
        {dugme("+", 1, yerel >= max)}
      </div>
    </div>
  )
}

// Son açılan sekme: localStorage (erişilemezse varsayılan)
export function sekmeOku(anahtar, varsayilan, gecerli) {
  try {
    const v = localStorage.getItem(anahtar)
    return v && gecerli.includes(v) ? v : varsayilan
  } catch { return varsayilan }
}
export function sekmeYaz(anahtar, v) {
  try { localStorage.setItem(anahtar, v) } catch {}
}

/* SEKME SAYFASI (20 Aralık 2026) — sekmelerin içeriği kitap sayfası gibi sağa / sola
   sürüklenerek bir önceki / sonraki sekmeye çevrilir (Ayarlar'daki kitap düzeniyle aynı
   davranış: komşu sekmenin adı yanında görünür, panel boyu yumuşakça değişir). Sekme
   çubuğu ve içerik yerleşimi değişmez; dokunarak seçme de sürer. */
export function SekmeSayfasi({ theme, sekmeler, secili, onSec, className, style, children }) {
  const sira = sekmeler.findIndex(x => x.id === secili)
  const onceki = useRef(secili), geri = useRef(false)
  if (onceki.current !== secili) {
    geri.current = sira < sekmeler.findIndex(x => x.id === onceki.current)
    onceki.current = secili
  }
  const komsu = (yon) => {
    const k = sekmeler[sira + yon]
    return k ? { Ikon: k.Ikon, baslik: k.etiket } : null
  }
  return (
    <KitapSayfasi key={secili} theme={theme} geri={geri.current} komsu={komsu} dar
      onOnceki={sira > 0 ? () => onSec(sekmeler[sira - 1].id) : null}
      onSonraki={sira < sekmeler.length - 1 ? () => onSec(sekmeler[sira + 1].id) : null}
      className={className} style={style}>
      {children}
    </KitapSayfasi>
  )
}
