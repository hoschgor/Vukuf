/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* YAKINLAŞTIRMA ÖNERİSİ (20 Aralık 2026) — okuma ekranlarında tarayıcı yakınlaştırması
   (bilgisayarda Ctrl +, telefonda iki parmakla) 10 dakika içinde 3 kez yapılırsa yazıyı (ve
   istenirse arayüzü) uygulamanın kendi ayarıyla büyütmek önerilir: tarayıcı yakınlaştırması
   düzeni de büyütüp sayfayı ekrandan taşırıyor, kendi ayar yalnız istenen kısmı büyütüyor.
   Kendiliğinden bir şey değiştirilmez; öneri oturumda bir kez çıkar, "Bir daha sorma" kalıcı.
   Bilgisayarda yakınlaştırma devicePixelRatio değişiminden, telefonda visualViewport.scale'den
   anlaşılır (yazı alanına odaklanınca iOS'un kendi yakınlaştırması sayılmaz). */
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ZoomIn, X } from "lucide-react"

const KAPALI_ANAHTAR = "vukuf-yakinlastirma-oneri"
const PENCERE = 10 * 60 * 1000          // 3 yakınlaştırma bu süre içinde olmalı
const GEREKEN = 3
let gosterildi = false                  // oturumda bir kez

const kapaliMi = () => { try { return localStorage.getItem(KAPALI_ANAHTAR) === "kapali" } catch { return false } }
const yaziAlani = () => !!document.activeElement?.matches?.("input, textarea, select, [contenteditable='true']")

// Telefonda parmakla yakınlaştırmayı geri al: meta etiketine kısa süre maximum-scale=1 (useZoomOnar ile aynı yol)
function olcegiGeriCek() {
  const meta = document.querySelector('meta[name="viewport"]')
  if (!meta || /maximum-scale/.test(meta.content)) return
  const asil = meta.content
  meta.content = `${asil}, maximum-scale=1.0`
  setTimeout(() => { meta.content = asil }, 150)
}

// onYazi(oran) / onArayuz(oran): ekran kendi ayarını oranla büyütür
export default function YakinlastirmaOnerisi({ theme, onYazi, onArayuz, ust = 12 }) {
  const [oneri, setOneri] = useState(null)        // { oran, tur: "masaustu" | "parmak" }
  const [not, setNot] = useState(null)
  const [vv, setVv] = useState(null)              // telefonda yakınlaşmış görünümde konum
  const cb = useRef({ onYazi, onArayuz }); cb.current = { onYazi, onArayuz }

  useEffect(() => {
    if (typeof window === "undefined" || kapaliMi() || gosterildi) return
    const olaylar = []                               // yakınlaştırma anları
    const say = (oran, tur) => {
      const simdi = Date.now()
      olaylar.push(simdi)
      while (olaylar.length && simdi - olaylar[0] > PENCERE) olaylar.shift()
      if (olaylar.length >= GEREKEN && !gosterildi && !kapaliMi()) {
        gosterildi = true
        setOneri({ oran: Math.min(2, Math.max(1.1, oran)), tur })
      }
    }
    // Bilgisayar: Ctrl + / Ctrl − devicePixelRatio'yu değiştirir (pencere boyutu değişimi değiştirmez)
    const baz = window.devicePixelRatio || 1
    let sonDpr = baz
    const dprKontrol = () => {
      const d = window.devicePixelRatio || 1
      if (Math.abs(d - sonDpr) < 0.01) return
      if (d > sonDpr + 0.01) say(d / baz, "masaustu")
      sonDpr = d
    }
    window.addEventListener("resize", dprKontrol)
    // Telefon: parmakla yakınlaştırma bitince ölçek
    const g = window.visualViewport
    let z = 0, sonOlcek = g ? g.scale : 1
    const olcekKontrol = () => {
      clearTimeout(z)
      z = setTimeout(() => {
        const s = g.scale
        if (!yaziAlani() && s > sonOlcek + 0.1 && s > 1.1) say(s, "parmak")
        sonOlcek = s
      }, 350)
    }
    g && g.addEventListener("resize", olcekKontrol)
    return () => {
      window.removeEventListener("resize", dprKontrol)
      g && g.removeEventListener("resize", olcekKontrol)
      clearTimeout(z)
    }
  }, [])

  // Telefonda sayfa yakınlaşmışken öneri görünen alanın üstünde dursun
  useEffect(() => {
    const g = window.visualViewport
    if (!(oneri || not) || !g) return
    const olc = () => setVv(g.scale > 1.02 ? { x: g.offsetLeft + g.width / 2, y: g.offsetTop, s: g.scale } : null)
    olc()
    g.addEventListener("resize", olc); g.addEventListener("scroll", olc)
    return () => { g.removeEventListener("resize", olc); g.removeEventListener("scroll", olc) }
  }, [oneri, not])

  useEffect(() => { if (!not) return; const t = setTimeout(() => setNot(null), 7000); return () => clearTimeout(t) }, [not])

  if (!oneri && !not) return null
  const ac = theme.accent
  const uygula = (arayuz) => {
    const { oran, tur } = oneri
    cb.current.onYazi?.(oran)
    if (arayuz) cb.current.onArayuz?.(oran)
    setOneri(null)
    if (tur === "parmak") { olcegiGeriCek(); setNot("Yakınlaştırma geri alındı; yazı uygulamanın kendi ayarıyla büyütüldü.") }
    else setNot("Yazı büyütüldü. Tarayıcının yakınlaştırması Ctrl + 0 ile eski hâline getirilebilir; yoksa ikisi birlikte büyük görünür.")
  }
  const birDahaSorma = () => { try { localStorage.setItem(KAPALI_ANAHTAR, "kapali") } catch { /* yoksay */ } setOneri(null) }
  const konum = vv
    ? { position: "absolute", left: `${vv.x}px`, top: `${vv.y + ust / vv.s}px`, transform: `translateX(-50%) scale(${1 / vv.s})`, transformOrigin: "top center" }
    : { position: "fixed", left: "50%", top: `${ust}px`, transform: "translateX(-50%)" }
  const dugme = (vurgu) => ({
    padding: "7px 12px", borderRadius: "999px", fontSize: "12.5px", fontFamily: "inherit", cursor: "pointer", whiteSpace: "nowrap",
    border: `1px solid ${vurgu ? ac : theme.border}`, background: vurgu ? `${ac}22` : "transparent", color: vurgu ? ac : theme.text,
  })
  return createPortal(
    <div role="dialog" aria-label="Yazıyı büyütme önerisi" style={{
      ...konum, zIndex: 650, width: "min(420px, calc(100vw - 24px))", boxSizing: "border-box",
      background: theme.surface, border: `1px solid ${ac}`, borderRadius: "14px", padding: "12px 14px",
      boxShadow: "0 8px 28px rgba(0,0,0,0.25)", color: theme.text, fontSize: "13px", lineHeight: 1.5,
    }}>
      {oneri ? (<>
        <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
          <ZoomIn size={18} color={ac} style={{ flexShrink: 0, marginTop: "2px" }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 600 }}>Yazıları büyütmek ister misiniz?</div>
            <div style={{ fontSize: "12px", color: theme.textSecondary, marginTop: "2px" }}>
              Sayfa birkaç kez yakınlaştırıldı. Yazı, düzen bozulmadan uygulamanın kendi ayarıyla yaklaşık %{Math.round(oneri.oran * 100)} büyütülebilir; istenirse arayüz de.
            </div>
          </div>
          <button onClick={() => setOneri(null)} aria-label="Kapat" style={{ background: "none", border: "none", color: theme.textSecondary, cursor: "pointer", padding: "2px", display: "flex" }}><X size={15} /></button>
        </div>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "10px" }}>
          <button onClick={() => uygula(false)} style={dugme(true)}>Yazıyı büyüt</button>
          {onArayuz && <button onClick={() => uygula(true)} style={dugme(true)}>Yazıyı ve arayüzü büyüt</button>}
          <button onClick={birDahaSorma} style={{ ...dugme(false), color: theme.textSecondary }}>Bir daha sorma</button>
        </div>
      </>) : (
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <ZoomIn size={16} color={ac} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1, fontSize: "12.5px" }}>{not}</span>
          <button onClick={() => setNot(null)} aria-label="Kapat" style={{ background: "none", border: "none", color: theme.textSecondary, cursor: "pointer", padding: "2px", display: "flex" }}><X size={14} /></button>
        </div>
      )}
    </div>,
    document.body,
  )
}
