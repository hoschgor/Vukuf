/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — BARIN OTOMATİK GİZLENME ŞEKLİ (bar üstte ya da alttayken)
   src/components/BarGizlemeSekli.jsx

   "Otomatik gizleme" açıkken iki şekil (iki okuma ekranında ortak, cihazda saklı):
     • "sure"     — dokununca görünür, belirlenen süre sonra gizlenir (eski davranış)
     • "kaydirma" — aşağı kaydırınca gizlenir, yukarı kaydırınca görünür; en üstte hep görünür
   ═══════════════════════════════════════════════════════════════════════════ */

import SecimSusu, { secimCerceve } from "./SecimSusu"
import { useEffect, useRef, useSyncExternalStore } from "react"

const ANAHTAR = "vukuf-oto-gizleme-tip"
const YON_ESIK = 28      // bu kadar piksel aynı yöne kayınca karar verilir (titreme olmasın)
let tip = (() => { try { return localStorage.getItem(ANAHTAR) === "kaydirma" ? "kaydirma" : "sure" } catch { return "sure" } })()
const dinleyiciler = new Set()
export function gizlemeTipiYaz(t) {
  tip = t === "kaydirma" ? "kaydirma" : "sure"
  try { localStorage.setItem(ANAHTAR, tip) } catch { /* yoksay */ }
  dinleyiciler.forEach(f => f())
}
export function useGizlemeTipi() {
  return useSyncExternalStore((f) => { dinleyiciler.add(f); return () => dinleyiciler.delete(f) }, () => tip, () => tip)
}

/** Kaydırma yönüyle bar: etkin iken kapRef'in kaydırmasını izler. engelRef.current true iken
    (panel açık vb.) dokunmaz. setGorunur kararlı olmalı (useState ayarlayıcısı). */
export function useKaydirmaylaBar({ etkin, kapRef, setGorunur, engelRef, hazir = true }) {
  const setRef = useRef(setGorunur)
  setRef.current = setGorunur
  useEffect(() => {
    if (!etkin || !hazir) return
    const el = kapRef.current
    if (!el) return
    let son = el.scrollTop, birikim = 0
    const kaydi = () => {
      const y = el.scrollTop, d = y - son
      son = y
      if (engelRef && engelRef.current) { birikim = 0; return }
      if (y <= 4) { birikim = 0; setRef.current(true); return }
      if (!d) return
      if (Math.sign(d) !== Math.sign(birikim)) birikim = 0
      birikim += d
      if (birikim >= YON_ESIK) setRef.current(false)
      else if (birikim <= -YON_ESIK) setRef.current(true)
    }
    el.addEventListener("scroll", kaydi, { passive: true })
    return () => el.removeEventListener("scroll", kaydi)
  }, [etkin, hazir, kapRef, engelRef])
}

/** Ayar satırı: iki seçenek; "sure" seçiliyken altına süre kaydırıcısı (children) gelir.
    deger/onSec verilirse barın değil o ayarın seçimi gösterilir (ör. bilgi şeridi). */
export default function BarGizlemeSekli({ theme, yazi = 13, altYazi = 11, children, deger, onSec,
  sureAciklama = "Dokununca görünür, süre sonunda gizlenir",
  kaydirmaAciklama = "Aşağı kaydırınca gizlenir, yukarı kaydırınca görünür", stil }) {
  const ortak = useGizlemeTipi()
  const t = deger || ortak
  const yaz = onSec || gizlemeTipiYaz
  const secenek = (k, ad, aciklama) => {
    const sec = t === k
    return (
      <button key={k} onClick={() => yaz(k)} aria-pressed={sec} style={{
        flex: "1 1 0", minWidth: 0, padding: "7px 8px", borderRadius: "9px", fontFamily: "inherit", cursor: "pointer", textAlign: "left",
        border: `1px solid ${sec ? theme.accent : theme.border}`, background: sec ? `${theme.accent}14` : "transparent",
        ...secimCerceve(theme, sec),
      }}>
        <SecimSusu sec={sec} theme={theme} />
        <span style={{ display: "block", fontSize: `${yazi - 0.5}px`, fontWeight: sec ? 700 : 500, color: sec ? theme.accent : theme.text }}>{ad}</span>
        <span style={{ display: "block", fontSize: `${altYazi - 0.5}px`, color: theme.textSecondary, lineHeight: 1.35, marginTop: "2px" }}>{aciklama}</span>
      </button>
    )
  }
  return (
    <div style={{ marginTop: "6px", padding: "0 4px", ...stil }}>
      <div style={{ display: "flex", gap: "6px" }}>
        {secenek("sure", "Süre dolunca", sureAciklama)}
        {secenek("kaydirma", "Kaydırma yönüne göre", kaydirmaAciklama)}
      </div>
      {t === "sure" && <div style={{ marginTop: "8px" }}>{children}</div>}
    </div>
  )
}
