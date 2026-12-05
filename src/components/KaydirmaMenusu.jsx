/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — KAYDIRMA MENÜSÜ (otomatik kaydırma açıkken, ekranın altında)
   src/components/KaydirmaMenusu.jsx

   16 Kasım 2026 — kullanıcı: "herhangi bir yere basıldığında … alt kısımda kaydırma menüsü
   açılsın, hız seçimi rakam girilerek ya da sürüklenebilen şekilde olsun … modu kapamak için,
   kaydırma menüsü üzerine çarpı işareti koyalım, rahat görülebilir olsun."
   İçerik: hız sürgüsü (1–70, sürüklenir) + rakam kutusu (yazılarak) + belirgin çarpı (modu
   kapatır). Bir süre dokunulmazsa kendiliğinden gizlenir; okuma alanına dokunmak da açar/kapatır.
   Kullanan: KuranOkuma, OkumaEkrani (motor: data/hooks/useOtoKaydirma.js).
   16 Kasım 2026 (2) — soldaki süs yerine DURAKLAT / DEVAM düğmesi. Duraklatılmışken menü
   kendiliğinden gizlenmez.
   SÜRÜKLENİR (5 Aralık 2026): öbür haplar gibi tutulup taşınabilir, yeri hatırlanır
   (DonusDugmesi.jsx useHapKonumu, ad "kaydirma-menu"; sürgü ve rakam kutusu sürüklemez).
   ═══════════════════════════════════════════════════════════════════════════ */

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { X, Pause, Play, Pointer, PointerOff } from "lucide-react"
import { OTO_EN_AZ, OTO_EN_COK, otoHizSinirla } from "../data/hooks/useOtoKaydirma"
import { useHapKonumu } from "./DonusDugmesi"

const GIZLEME_MS = 6000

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
function KaydirmaMenusuIc({ acik, hiz, setHiz, durdu = false, setDurdu, etkilesim = false, setEtkilesim, onGizle, onModuKapat, theme, altPay = 0, olcek = 1, gizlemeMs = GIZLEME_MS, ipucu = null }) {
  const ac = theme.accent
  const [yazi, setYazi] = useState(String(hiz))
  const odakRef = useRef(false)
  useEffect(() => { if (!odakRef.current) setYazi(String(hiz)) }, [hiz])
  // Dokunulmazsa gizlen (yazarken / sürüklerken sayaç yenilenir)
  const zamanRef = useRef(null)
  const etkRef = useRef(false)              // bu açılışta menüye dokunuldu mu
  const sayacYenile = () => {
    if (zamanRef.current) clearTimeout(zamanRef.current)
    if (durdu) return                         // duraklatılmışken menü açık kalır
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
  const yuzde = ((hiz - OTO_EN_AZ) / (OTO_EN_COK - OTO_EN_AZ)) * 100
  const uygula = () => { const v = otoHizSinirla(yazi); setHiz(v); setYazi(String(v)) }
  /* İKİ SATIR (18 Kasım 2026, kullanıcı: "Buton boyutları ekranın dışına çıkarsa satır olarak
     artabilir şekilde ayarlayalım"): büyük arayüz ölçeğinde düğmeler ve rakam kutusu sığıp sürgüye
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
.vk-km-surgu { -webkit-appearance: none; appearance: none; height: 6px; border-radius: 3px; outline: none; cursor: pointer; touch-action: none }
.vk-km-surgu::-webkit-slider-thumb { -webkit-appearance: none; width: 22px; height: 22px; border-radius: 50%; background: var(--km-ac); border: 3px solid var(--km-zemin); box-shadow: 0 1px 4px rgba(0,0,0,.3) }
.vk-km-sayi::-webkit-inner-spin-button, .vk-km-sayi::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0 }
.vk-km-surgu::-moz-range-thumb { width: 18px; height: 18px; border-radius: 50%; background: var(--km-ac); border: 3px solid var(--km-zemin) }`}</style>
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
      <input type="range" className="vk-km-surgu" min={OTO_EN_AZ} max={OTO_EN_COK} step="1" value={hiz}
        aria-label="Kaydırma hızı" onChange={(e) => { setHiz(Number(e.target.value)); sayacYenile() }}
        style={{
          ...(iki ? { order: 10, flex: "1 1 100%", margin: `0 ${px(6)}` } : { flex: 1 }), minWidth: 0, "--km-ac": ac, "--km-zemin": theme.surface,
          background: `linear-gradient(90deg, ${ac} ${yuzde}%, ${theme.border} ${yuzde}%)`,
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
            color: etkilesim ? ac : theme.textSecondary,
          }}>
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
