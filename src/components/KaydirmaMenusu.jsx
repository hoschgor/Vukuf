/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — KAYDIRMA MENÜSÜ (otomatik kaydırma açıkken, ekranın altında)
   src/components/KaydirmaMenusu.jsx

   16 Kasım 2026 — otomatik kaydırmada ekrana dokununca altta açılan menü: hız sürgüyle ya da rakamla seçilir, belirgin bir çarpıyla mod kapanır.
   İçerik: hız sürgüsü (1–70, sürüklenir) + rakam kutusu (yazılarak) + belirgin çarpı (modu
   kapatır). Bir süre dokunulmazsa kendiliğinden gizlenir; okuma alanına dokunmak da açar/kapatır.
   Kullanan: KuranOkuma, OkumaEkrani (motor: data/hooks/useOtoKaydirma.js).
   16 Kasım 2026 (2) — soldaki süs yerine DURAKLAT / DEVAM düğmesi. Duraklatılmışken menü
   kendiliğinden gizlenmez.
   SÜRÜKLENİR (5 Aralık 2026): öbür haplar gibi tutulup taşınabilir, yeri hatırlanır
   (DonusDugmesi.jsx useHapKonumu, ad "kaydirma-menu"; sürgü ve rakam kutusu sürüklemez).
   ÖNCE SEÇ, SONRA UYGULA (12 Aralık 2026): sürgü her adımda hızı uygulayınca okuma ekranı her
   adımda yeniden çiziliyor, sürükleme takılıyor ve değer geç yansıyordu. Artık seçilen değer
   sürgüde ve kutuda hemen görünür; parmak kalkınca ya da kısa bir duraksamadan sonra uygulanır
   (Aa panelindeki Kaydirici ile aynı yol).
   ═══════════════════════════════════════════════════════════════════════════ */

import SecimSusu, { secimCerceve } from "./SecimSusu"
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { X, Pause, Play, Pointer, PointerOff } from "lucide-react"
import { OTO_EN_AZ, OTO_EN_COK, otoHizSinirla } from "../data/hooks/useOtoKaydirma"
import { useHapKonumu } from "./DonusDugmesi"

const GIZLEME_MS = 6000
const SURUKLE_BEKLE = 250   // sürüklerken duraksama bu kadar sürerse değer uygulanır

/**
 * acik: menü görünür mü · hiz / setHiz · onGizle(): menüyü kapat · onModuKapat(): kaydırmayı bitir
 * altPay: alttaki bar vb. için boşluk (px) · olcek: arayüz ölçeği
 */
// gizlemeMs: dokunulmazsa gizlenme süresi (başlangıçta kısa gösterim için ekran daha kısa verir)
// ipucu: menünün üstünde küçük not (ilk kurulumda)
// Konum kancası her açılışta yeniden kurulsun (ölçü menü görünürken alınır) → içerik ayrı bileşen
export default function KaydirmaMenusu(p) {
  if (!p.acik || typeof document === "undefined") return null
  return <KaydirmaMenusuIc {...p} />
}
function KaydirmaMenusuIc({ acik, hiz, setHiz, durdu = false, setDurdu, etkilesim = false, setEtkilesim, onGizle, onModuKapat, theme, altPay = 0, olcek = 1, gizlemeMs = GIZLEME_MS, ipucu = null, duraklayincaGizle = false }) {
  const ac = theme.accent
  const [yazi, setYazi] = useState(String(hiz))
  const odakRef = useRef(false)
  // Sürgünün gösterdiği değer (uygulanmayı bekleyebilir)
  const [yerel, setYerel] = useState(hiz)
  const bekleyen = useRef(null)
  const setHizRef = useRef(setHiz)
  setHizRef.current = setHiz
  useEffect(() => {
    if (bekleyen.current) return
    setYerel(hiz)
    if (!odakRef.current) setYazi(String(hiz))
  }, [hiz])
  const simdiUygula = () => { if (bekleyen.current) { clearTimeout(bekleyen.current.t); bekleyen.current.uygula() } }
  useEffect(() => simdiUygula, [])   // menü kapanırken bekleyen değer kaybolmasın
  const surgu = (v) => {
    const y = otoHizSinirla(v)
    setYerel(y); setYazi(String(y))
    if (bekleyen.current) clearTimeout(bekleyen.current.t)
    const uygula = () => { bekleyen.current = null; setHizRef.current(y) }
    bekleyen.current = { uygula, t: setTimeout(uygula, SURUKLE_BEKLE) }
  }
  // Dokunulmazsa gizlen (yazarken / sürüklerken sayaç yenilenir)
  const zamanRef = useRef(null)
  const etkRef = useRef(false)              // bu açılışta menüye dokunuldu mu
  const sayacYenile = () => {
    if (zamanRef.current) clearTimeout(zamanRef.current)
    if (durdu && !duraklayincaGizle) return   // duraklatılmışken menü açık kalır (Odak modunda düğme gizleme açıksa o da gizlenir)
    // Kullanıcı menüye dokunduysa her zaman olağan süre; dokunmadıysa ekranın verdiği (kısa) süre
    zamanRef.current = setTimeout(() => { if (!odakRef.current) onGizle && onGizle() }, etkRef.current ? GIZLEME_MS : gizlemeMs)
  }
  useEffect(() => {
    if (!acik) { etkRef.current = false; if (zamanRef.current) clearTimeout(zamanRef.current); return }
    sayacYenile()
    return () => { if (zamanRef.current) clearTimeout(zamanRef.current) }
  }, [acik, durdu]) // eslint-disable-line react-hooks/exhaustive-deps
  const k = useHapKonumu({ ad: "kaydirma-menu", yan: "orta", altta: true, altPay: altPay + 4, olceksiz: true })
  const px = (n) => `${Math.round(n * olcek)}px`
  const yuzde = ((yerel - OTO_EN_AZ) / (OTO_EN_COK - OTO_EN_AZ)) * 100
  const uygula = () => { const v = otoHizSinirla(yazi); setYerel(v); setHiz(v); setYazi(String(v)) }
  /* İKİ SATIR (18 Kasım 2026 — büyük arayüz ölçeğinde düğmeler ekrandan taşıyordu): büyük arayüz ölçeğinde düğmeler ve rakam kutusu sığıp sürgüye
     rahat bir yer kalmıyorsa sürgü alt satıra, tam genişliğe iner. */
  const en = Math.min(440 * olcek, (typeof window !== "undefined" ? window.innerWidth : 440) - 24)
  const gerek = ((setEtkilesim ? 3 : 2) * 38 + 48 + 22 + (setEtkilesim ? 4 : 3) * 10) * olcek + 140
  const iki = en < gerek

  return createPortal(
    <div ref={k.ref} role="dialog" aria-label="Otomatik kaydırma"
      onPointerDown={(e) => {
        e.stopPropagation(); etkRef.current = true; sayacYenile()
        // Sürgü ve rakam kutusu kendi işini yapar; menünün geri kalanından tutulup taşınır
        if (!e.target.closest("input")) k.olaylar.onPointerDown(e)
      }}
      onClickCapture={k.olaylar.onClickCapture}
      onClick={(e) => e.stopPropagation()}
      style={{
        ...k.stil, zIndex: 480,
        width: `min(${Math.round(440 * olcek)}px, calc(100vw - 24px))`, boxSizing: "border-box",
        display: "flex", alignItems: "center", gap: px(10), flexWrap: iki ? "wrap" : "nowrap", rowGap: px(8),
        padding: `${px(8)} ${px(8)} ${px(iki ? 12 : 8)} ${px(iki ? 8 : 14)}`, borderRadius: iki ? px(24) : "999px",
        background: theme.surface, color: theme.text, border: `1.5px solid ${ac}`,
        boxShadow: k.surukleniyor ? "0 12px 32px rgba(0,0,0,0.32)" : "0 8px 26px rgba(0,0,0,0.22)", animation: "vk-km-gir .18s ease-out",
      }}>
      <style>{`@keyframes vk-km-gir { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
.vk-km-surgu { -webkit-appearance: none; appearance: none; height: 32px; margin: 0; background-color: transparent; outline: none; cursor: pointer; touch-action: none }
.vk-km-surgu::-webkit-slider-runnable-track { height: 32px; background: transparent }
.vk-km-surgu::-webkit-slider-thumb { -webkit-appearance: none; width: 26px; height: 26px; margin-top: 3px; border-radius: 50%; background: var(--km-ac); border: 3px solid var(--km-zemin); box-shadow: 0 1px 4px rgba(0,0,0,.3) }
.vk-km-sayi::-webkit-inner-spin-button, .vk-km-sayi::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0 }
.vk-km-surgu::-moz-range-track { background: transparent }
.vk-km-surgu::-moz-range-thumb { width: 20px; height: 20px; border-radius: 50%; background: var(--km-ac); border: 3px solid var(--km-zemin) }`}</style>
      {ipucu && (
        <div role="note" style={{
          position: "absolute", left: "50%", transform: "translateX(-50%)",
          ...(k.yukari ? { bottom: `calc(100% + ${px(8)})` } : { top: `calc(100% + ${px(8)})` }),
          width: "max-content", maxWidth: "100%", boxSizing: "border-box", textAlign: "center",
          padding: `${px(6)} ${px(12)}`, borderRadius: px(12), fontSize: px(12), lineHeight: 1.4,
          background: theme.surface, color: theme.text, border: `1px solid ${ac}66`, boxShadow: "0 4px 14px rgba(0,0,0,0.16)",
        }}>{ipucu}</div>
      )}
      {/* DURAKLAT / DEVAM */}
      <button onClick={() => setDurdu && setDurdu(!durdu)} aria-label={durdu ? "Kaydırmaya devam et" : "Kaydırmayı duraklat"} title={durdu ? "Devam et" : "Duraklat"}
        style={{
          width: px(38), height: px(38), borderRadius: "50%", flexShrink: 0, padding: 0, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          border: `1.5px solid ${ac}`, background: durdu ? `${ac}22` : "transparent", color: ac,
        }}>
        {durdu ? <Play size={Math.round(18 * olcek)} fill={ac} style={{ marginLeft: "2px" }} /> : <Pause size={Math.round(18 * olcek)} fill={ac} />}
      </button>
      {/* Dokunma alanı 32 px; görünen iz 6 px'lik şerit (arka plan) */}
      <input type="range" className="vk-km-surgu" min={OTO_EN_AZ} max={OTO_EN_COK} step="1" value={yerel}
        aria-label="Kaydırma hızı" onChange={(e) => { surgu(Number(e.target.value)); sayacYenile() }}
        onPointerUp={simdiUygula} onTouchEnd={simdiUygula} onKeyUp={simdiUygula} onBlur={simdiUygula}
        style={{
          ...(iki ? { order: 10, flex: "1 1 100%", margin: `0 ${px(6)}` } : { flex: 1 }), minWidth: 0, "--km-ac": ac, "--km-zemin": theme.surface,
          background: `linear-gradient(90deg, ${ac} ${yuzde}%, ${theme.border} ${yuzde}%) center / 100% 6px no-repeat`,
          borderRadius: "3px",
        }} />
      <input type="number" inputMode="numeric" className="vk-km-sayi" min={OTO_EN_AZ} max={OTO_EN_COK} value={yazi} aria-label={`Kaydırma hızı (1–${OTO_EN_COK})`}
        onFocus={(e) => { odakRef.current = true; e.target.select() }}
        onPointerDown={() => { if (zamanRef.current) clearTimeout(zamanRef.current) }}
        onBlur={() => { odakRef.current = false; uygula(); sayacYenile() }}
        onChange={(e) => { setYazi(e.target.value.replace(/\D/g, "").slice(0, 2)); sayacYenile() }}
        onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur() }}
        style={{
          width: px(48), flexShrink: 0, textAlign: "center", ...(iki ? { marginLeft: "auto" } : {}), padding: `${px(5)} ${px(2)}`, borderRadius: px(9),
          border: `1px solid ${theme.border}`, background: theme.background, color: theme.text,
          fontFamily: "inherit", fontSize: px(15), fontWeight: 700, fontVariantNumeric: "tabular-nums",
          MozAppearance: "textfield",
        }} />
      {/* ETKİLEŞİM (16 Kasım 2026) — kelime / âyet / rozet dokunuşu: açıkken pencere açılır (kayma
          durmaz), kapalıyken dokunuş yalnız bu menüyü yönetir. Kapalıyken parmağın üstü çizili. */}
      {setEtkilesim && (
        <button onClick={() => setEtkilesim(!etkilesim)} aria-pressed={etkilesim}
          aria-label={etkilesim ? "Kelime ve âyet dokunuşunu kapat" : "Kelime ve âyet dokunuşunu aç"}
          title={etkilesim ? "Kelime / âyet dokunuşu açık" : "Kelime / âyet dokunuşu kapalı"}
          style={{
            width: px(38), height: px(38), borderRadius: "50%", flexShrink: 0, padding: 0, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            border: `1.5px solid ${etkilesim ? ac : theme.border}`, background: etkilesim ? `${ac}22` : "transparent",
            color: etkilesim ? ac : theme.textSecondary, ...secimCerceve(theme, etkilesim),
}}><SecimSusu sec={etkilesim} theme={theme} dal={false} />
          {etkilesim ? <Pointer size={Math.round(18 * olcek)} /> : <PointerOff size={Math.round(18 * olcek)} />}
        </button>
      )}
      {/* Modu kapat — belirgin */}
      <button onClick={() => onModuKapat && onModuKapat()} aria-label="Otomatik kaydırmayı kapat" title="Otomatik kaydırmayı kapat"
        style={{
          width: px(38), height: px(38), borderRadius: "50%", flexShrink: 0, padding: 0, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          border: "none", background: ac, color: "#fff", boxShadow: `0 2px 8px ${ac}66`,
        }}>
        <X size={Math.round(20 * olcek)} strokeWidth={2.6} />
      </button>
    </div>,
    document.body,
  )
}
