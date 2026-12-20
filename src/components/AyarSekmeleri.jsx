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
import { ChevronLeft, ChevronRight } from "lucide-react"
import SecimSusu from "./SecimSusu"
import { KitapSayfasi } from "./Katlanir"

// sinif: dışarıdan sınıf (ör. yatay telefon düzeni için "yp-aa-ilk")
// esnek: sekme genişliği etiketine göre (uzun etiketler kesilmesin)
// kaydir (20 Aralık 2026): sekmeler sığmazsa etiketler kısaltılmaz, çubuk yatay kayar.
//   Kolay kullanım için: seçili sekme ortaya getirilir (iki yanı görünür), sığmayan tarafta
//   ok düğmesi ve solma belirir, bırakınca en yakın sekmeye oturur; farede sürükleme ve
//   tekerlek de kaydırır (sürükleme hızıyla biraz daha süzülür).
export function SekmeCubugu({ theme, sekmeler, secili, onSec, sinif, esnek = false, kaydir = false }) {
  const kutu = useRef(null)
  const [taraf, setTaraf] = useState({ sol: false, sag: false })
  const tarafOlc = () => {
    const el = kutu.current
    if (!el) return
    const sol = el.scrollLeft > 2, sag = el.scrollLeft + el.clientWidth < el.scrollWidth - 2
    setTaraf(t => (t.sol === sol && t.sag === sag ? t : { sol, sag }))
  }
  useEffect(() => {
    if (!kaydir || !kutu.current) return
    const k = kutu.current, el = k.querySelector('[aria-selected="true"]')
    if (el && k.scrollWidth > k.clientWidth) {
      const hedef = el.offsetLeft - (k.clientWidth - el.offsetWidth) / 2
      k.scrollTo({ left: Math.max(0, hedef), behavior: "smooth" })
    }
    tarafOlc()
  }, [secili, kaydir]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const el = kutu.current
    if (!kaydir || !el) return
    let bas = null, suruklendi = false, izler = [], suzul = 0
    const asagi = (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return
      cancelAnimationFrame(suzul)
      bas = { x: e.clientX, sl: el.scrollLeft }; suruklendi = false; izler = [{ x: e.clientX, t: e.timeStamp }]
    }
    const hareket = (e) => {
      if (!bas) return
      const dx = e.clientX - bas.x
      if (!suruklendi && Math.abs(dx) > 6) {
        suruklendi = true; el.style.scrollSnapType = "none"; el.style.cursor = "grabbing"
        try { el.setPointerCapture(e.pointerId) } catch { /* yoksay */ }
      }
      if (!suruklendi) return
      el.scrollLeft = bas.sl - dx
      izler.push({ x: e.clientX, t: e.timeStamp })
      while (izler.length > 2 && e.timeStamp - izler[0].t > 100) izler.shift()
    }
    const yukari = () => {
      if (!bas) return
      bas = null; el.style.cursor = ""
      if (suruklendi) {
        const a = izler[0], b = izler[izler.length - 1]
        let v = b && a && b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0       // px/ms
        let son = performance.now()
        const adim = (t) => {
          const dt = t - son; son = t
          el.scrollLeft -= v * dt; v *= Math.pow(0.992, dt)
          if (Math.abs(v) > 0.02) suzul = requestAnimationFrame(adim)
          else el.style.scrollSnapType = ""
        }
        suzul = requestAnimationFrame(adim)
      }
      setTimeout(() => { suruklendi = false }, 0)
    }
    const tik = (e) => { if (suruklendi) { e.stopPropagation(); e.preventDefault() } }
    const teker = (e) => {
      if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      el.scrollBy({ left: e.deltaY, behavior: "smooth" }); e.preventDefault()
    }
    el.addEventListener("pointerdown", asagi); el.addEventListener("pointermove", hareket)
    el.addEventListener("pointerup", yukari); el.addEventListener("pointercancel", yukari)
    el.addEventListener("click", tik, true); el.addEventListener("wheel", teker, { passive: false })
    el.addEventListener("scroll", tarafOlc, { passive: true })
    let ro = null
    try { ro = new ResizeObserver(tarafOlc); ro.observe(el) } catch { /* yoksay */ }
    return () => {
      cancelAnimationFrame(suzul)
      el.removeEventListener("pointerdown", asagi); el.removeEventListener("pointermove", hareket)
      el.removeEventListener("pointerup", yukari); el.removeEventListener("pointercancel", yukari)
      el.removeEventListener("click", tik, true); el.removeEventListener("wheel", teker)
      el.removeEventListener("scroll", tarafOlc)
      try { ro && ro.disconnect() } catch { /* yoksay */ }
    }
  }, [kaydir]) // eslint-disable-line react-hooks/exhaustive-deps

  const dugmeler = sekmeler.map(({ id, etiket, Ikon }) => {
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
          padding: kaydir ? "6px 10px" : "6px 2px", borderRadius: "8px", cursor: "pointer",
          fontSize: "10.5px", fontWeight: sec ? 600 : 400, fontFamily: "inherit",
          color: sec ? theme.accent : theme.textSecondary,
          // Seçili sekmede kart görünümü yok; köşe filizi (SecimSusu)
          background: "transparent", border: "1px solid transparent", boxShadow: "none", position: "relative", isolation: "isolate",
          whiteSpace: "nowrap", ...(kaydir ? { scrollSnapAlign: "center" } : null),
        }}
      >
        <SecimSusu sec={sec} theme={theme} dal={false} zemin={theme.background} />
        {Ikon && <Ikon size={15} />}
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%" }}>{etiket}</span>
      </button>
    )
  })
  const cubuk = {
    display: "flex", gap: "3px", padding: "3px", borderRadius: "11px",
    background: theme.background, border: `1px solid ${theme.border}`,
  }
  if (!kaydir) return <div role="tablist" className={sinif} style={{ ...cubuk, margin: "10px 0" }}>{dugmeler}</div>

  const ok = (yon) => (
    <button aria-label={yon < 0 ? "Önceki sekmeler" : "Sonraki sekmeler"} tabIndex={-1}
      onClick={() => { const el = kutu.current; el && el.scrollBy({ left: yon * el.clientWidth * 0.6, behavior: "smooth" }) }}
      style={{
        position: "absolute", top: "1px", bottom: "1px", [yon < 0 ? "left" : "right"]: "1px", width: "30px", zIndex: 1,
        display: "flex", alignItems: "center", justifyContent: yon < 0 ? "flex-start" : "flex-end", padding: "0 4px",
        border: "none", cursor: "pointer", color: theme.accent, borderRadius: yon < 0 ? "10px 0 0 10px" : "0 10px 10px 0",
        background: `linear-gradient(${yon < 0 ? "90deg" : "270deg"}, ${theme.background} 45%, ${theme.background}00)`,
      }}>
      {yon < 0 ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
    </button>
  )
  return (
    <div className={sinif} style={{ position: "relative", margin: "10px 0" }}>
      <div role="tablist" ref={kutu} style={{
        ...cubuk, overflowX: "auto", scrollbarWidth: "none", overscrollBehaviorX: "contain",
        touchAction: "pan-x", scrollSnapType: "x proximity", WebkitOverflowScrolling: "touch",
      }}>
        {dugmeler}
      </div>
      {taraf.sol && ok(-1)}
      {taraf.sag && ok(1)}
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
