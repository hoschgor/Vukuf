/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* YAKINLAŞTIRMA ÖNERİSİ (20 Aralık 2026) — okuma ekranlarında tarayıcı yakınlaştırması ya da
   uzaklaştırması (bilgisayarda Ctrl + / Ctrl −, telefonda iki parmakla) bir kez yapılınca altta,
   kaydırma menüsü biçiminde kısa bir boyut paneli açılır. Panelde
   "Yazı" ve "Arayüz" seçilir; tek sürgü seçilenlerin hepsini birlikte büyütür ya da küçültür
   (açılıştaki değerlere göre oran). Kip sırayla seçilir: Yazı ya da Arayüz (her birinin oranı
   ayrı tutulur) ya da Birlikte (ikisi aynı oranda). Tarayıcı yakınlaştırması düzeni de büyütüp sayfayı ekrandan
   taşırıyor; kendi ayar yalnız seçilen kısmı değiştiriyor. Panel açılınca telefondaki parmak
   yakınlaştırması geri alınır (bilgisayarda tarayıcı yakınlaştırmasını sayfa değiştiremiyor;
   Ctrl + 0 hatırlatılır). Panel kapandıktan sonra yeniden yakınlaştırılırsa yine açılır;
   "Bir daha sorma" kalıcı. Yazı alanına odaklanınca iOS'un kendi yakınlaştırması sayılmaz. */
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { X, Type, Scaling } from "lucide-react"
import SecimSusu from "./SecimSusu"
import { useHapKonumu } from "./DonusDugmesi"

const KAPALI_ANAHTAR = "vukuf-yakinlastirma-oneri"
const PENCERE = 10 * 60 * 1000          // GEREKEN hareket bu süre içinde olmalı
const GEREKEN = 1                       // ilk yakınlaştırmada açılır
const ORAN_AZ = 0.6, ORAN_COK = 2, ORAN_ADIM = 0.05
const UYGULA_BEKLE = 300
let gosterildi = false                  // panel açıkken yeni hareket sayılmaz

const kapaliMi = () => { try { return localStorage.getItem(KAPALI_ANAHTAR) === "kapali" } catch { return false } }
const yaziAlani = () => !!document.activeElement?.matches?.("input, textarea, select, [contenteditable='true']")
const sinir = (v, a, b) => Math.min(b, Math.max(a, v))

// Telefonda parmakla yakınlaştırmayı geri al: meta etiketine kısa süre maximum-scale=1 (useZoomOnar ile aynı yol)
function olcegiGeriCek() {
  const meta = document.querySelector('meta[name="viewport"]')
  if (!meta || /maximum-scale/.test(meta.content)) return
  const asil = meta.content
  meta.content = `${asil}, maximum-scale=1.0`
  setTimeout(() => { meta.content = asil }, 150)
}

/* yazi: { deger, set, min, max, adim } · arayuz: { deger, set } (0,8–1,6)
   olcek: arayüz ölçeği · altPay: alttaki bar vb. için boşluk (px) */
export default function YakinlastirmaOnerisi(p) {
  const [oneri, setOneri] = useState(null)        // { oran, tur: "masaustu" | "parmak", yon: 1 | -1 }
  useEffect(() => {
    if (typeof window === "undefined" || kapaliMi() || gosterildi) return
    const olaylar = { 1: [], [-1]: [] }
    const say = (oran, tur, yon) => {
      const l = olaylar[yon], simdi = Date.now()
      l.push(simdi)
      while (l.length && simdi - l[0] > PENCERE) l.shift()
      olaylar[-yon].length = 0                     // yön değişince öbür sayaç baştan
      if (l.length >= GEREKEN && !gosterildi && !kapaliMi()) {
        gosterildi = true
        olaylar[1].length = 0; olaylar[-1].length = 0
        setOneri({ oran: sinir(Math.round(oran / ORAN_ADIM) * ORAN_ADIM, ORAN_AZ, ORAN_COK), tur, yon })
      }
    }
    // Bilgisayar: Ctrl + / Ctrl − devicePixelRatio'yu değiştirir (pencere boyutu değişimi değiştirmez)
    const baz = window.devicePixelRatio || 1
    let sonDpr = baz
    const dprKontrol = () => {
      const d = window.devicePixelRatio || 1
      if (Math.abs(d - sonDpr) < 0.01) return
      say(d / baz, "masaustu", d > sonDpr ? 1 : -1)
      sonDpr = d
    }
    window.addEventListener("resize", dprKontrol)
    // Telefon: parmakla yakınlaştırma / uzaklaştırma bitince ölçek
    const g = window.visualViewport
    let z = 0, sonOlcek = g ? g.scale : 1
    const olcekKontrol = () => {
      clearTimeout(z)
      z = setTimeout(() => {
        const s = g.scale
        if (!yaziAlani()) {
          if (s > sonOlcek + 0.1 && s > 1.1) say(s, "parmak", 1)
          // Telefonda sayfa 1'in altına küçülmez: yakınlaşmışken geri küçültmek "küçültme" sayılmaz
        }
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
  if (!oneri || typeof document === "undefined") return null
  return <Panel {...p} oneri={oneri} kapat={() => { gosterildi = false; setOneri(null) }} />
}

function Panel({ theme, yazi, arayuz, olcek = 1, altPay = 0, oneri, kapat }) {
  const ac = theme.accent
  const taban = useRef({ yazi: yazi?.deger, arayuz: arayuz?.deger })   // açılıştaki değerler
  // Kip: "yazi" | "arayuz" | "birlikte" — her hedefin oranı ayrı tutulur; açılışta değişiklik yok
  const [kip, setKip] = useState("yazi")
  const [oranlar, setOranlar] = useState({ yazi: 1, arayuz: 1 })
  const oran = kip === "arayuz" ? oranlar.arayuz : oranlar.yazi
  const bekleyen = useRef(null)
  const ref = useRef({ yazi, arayuz }); ref.current = { yazi, arayuz }
  const geriCekildi = useRef(false)
  // Panel açılınca parmakla yakınlaştırma geri alınır; boyut artık paneldeki ayarla değişir
  useEffect(() => { if (oneri.tur === "parmak") { geriCekildi.current = true; olcegiGeriCek() } }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { gosterildi = false }, [])     // ekran değişip panel kalkarsa da sayım sürer

  const uygula = (o) => {
    const { yazi: y, arayuz: a } = ref.current
    if (y) {
      const hedef = sinir(Math.round((taban.current.yazi * o.yazi) / y.adim) * y.adim, y.min, y.max)
      if (hedef !== y.deger) y.set(hedef)
    }
    if (a) {
      const hedef = sinir(Math.round(taban.current.arayuz * o.arayuz * 100) / 100, 0.8, 1.6)
      if (Math.abs(hedef - a.deger) > 0.001) a.set(hedef)
    }
  }
  const sonOranlar = useRef(oranlar)
  const sec = (v) => {
    const y = kip === "yazi" ? { ...oranlar, yazi: v } : kip === "arayuz" ? { ...oranlar, arayuz: v } : { yazi: v, arayuz: v }
    setOranlar(y); sonOranlar.current = y
    if (bekleyen.current) clearTimeout(bekleyen.current)
    bekleyen.current = setTimeout(() => { bekleyen.current = null; uygula(y) }, UYGULA_BEKLE)
  }
  // Birlikte'ye geçince arayüz, yazının oranına eşitlenir
  const kipSec = (k) => { setKip(k); if (k === "birlikte" && oranlar.arayuz !== oranlar.yazi) { const y = { ...oranlar, arayuz: oranlar.yazi }; setOranlar(y); sonOranlar.current = y; uygula(y) } }
  useEffect(() => () => { if (bekleyen.current) { clearTimeout(bekleyen.current); uygula(sonOranlar.current) } }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const k = useHapKonumu({ ad: "boyut-onerisi", yan: "orta", altta: true, altPay: altPay + 4, olceksiz: true })
  const px = (n) => `${Math.round(n * olcek)}px`
  const yuzde = ((oran - ORAN_AZ) / (ORAN_COK - ORAN_AZ)) * 100
  const oneriYuzde = ((oneri.oran - ORAN_AZ) / (ORAN_COK - ORAN_AZ)) * 100
  const birDahaSorma = () => { try { localStorage.setItem(KAPALI_ANAHTAR, "kapali") } catch { /* yoksay */ } kapat() }
  const cip = (aktif) => ({
    display: "inline-flex", alignItems: "center", gap: px(5), padding: `${px(6)} ${px(11)}`, borderRadius: "999px", flexShrink: 0,
    fontSize: px(12.5), fontFamily: "inherit", cursor: "pointer", whiteSpace: "nowrap",
    // Seçilide dolgu ve renkli kenar yok; köşe filizi (SecimSusu) gösterir
    border: `1.5px solid ${theme.border}`, background: "transparent", position: "relative", isolation: "isolate",
    color: aktif ? ac : theme.textSecondary, fontWeight: aktif ? 600 : 400,
  })

  return createPortal(
    <div ref={k.ref} role="dialog" aria-label="Yazı ve arayüz boyutu"
      onPointerDown={(e) => { e.stopPropagation(); if (!e.target.closest("input, button")) k.olaylar.onPointerDown(e) }}
      onClickCapture={k.olaylar.onClickCapture}
      onClick={(e) => e.stopPropagation()}
      style={{
        ...k.stil, zIndex: 490,
        width: `min(${Math.round(440 * olcek)}px, calc(100vw - 24px))`, boxSizing: "border-box",
        display: "flex", flexDirection: "column", gap: px(8),
        padding: `${px(10)} ${px(10)} ${px(12)} ${px(14)}`, borderRadius: px(24),
        background: theme.surface, color: theme.text, border: `1.5px solid ${ac}`,
        boxShadow: k.surukleniyor ? "0 12px 32px rgba(0,0,0,0.32)" : "0 8px 26px rgba(0,0,0,0.22)", animation: "vk-yo-gir .18s ease-out",
      }}>
      <style>{`@keyframes vk-yo-gir { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
.vk-yo-surgu { -webkit-appearance: none; appearance: none; height: 32px; margin: 0; background-color: transparent; outline: none; cursor: pointer; touch-action: none }
.vk-yo-surgu::-webkit-slider-runnable-track { height: 32px; background: transparent }
.vk-yo-surgu::-webkit-slider-thumb { -webkit-appearance: none; width: 26px; height: 26px; margin-top: 3px; border-radius: 50%; background: var(--yo-ac); border: 3px solid var(--yo-zemin); box-shadow: 0 1px 4px rgba(0,0,0,.3) }
.vk-yo-surgu::-moz-range-track { background: transparent }
.vk-yo-surgu::-moz-range-thumb { width: 20px; height: 20px; border-radius: 50%; background: var(--yo-ac); border: 3px solid var(--yo-zemin) }`}</style>
      {/* Kip (sırayla: Yazı · Arayüz · Birlikte) · oran · kapat */}
      <div style={{ display: "flex", alignItems: "center", gap: px(6) }}>
        <div role="radiogroup" aria-label="Neyin boyutu" style={{ display: "flex", padding: px(3), gap: px(2), borderRadius: "999px", border: `1px solid ${theme.border}`, background: theme.background, minWidth: 0 }}>
          {[["yazi", "Yazı", Type], ["arayuz", "Arayüz", Scaling], ["birlikte", "Birlikte", null]].filter(([id]) => (id === "yazi" ? yazi : id === "arayuz" ? arayuz : yazi && arayuz)).map(([id, ad, Ik]) => {
            const s = kip === id
            return (
              <button key={id} role="radio" aria-checked={s} onClick={() => kipSec(id)}
                style={{
                  display: "inline-flex", alignItems: "center", gap: px(4), padding: `${px(5)} ${px(10)}`, borderRadius: "999px", border: "none",
                  fontSize: px(12.5), fontFamily: "inherit", cursor: "pointer", whiteSpace: "nowrap", fontWeight: s ? 600 : 400,
                  background: "transparent", color: s ? ac : theme.textSecondary, position: "relative", isolation: "isolate",
                }}><SecimSusu sec={s} theme={theme} dal={false} />{Ik && <Ik size={Math.round(13 * olcek)} />}{ad}</button>
            )
          })}
        </div>
        <span style={{ flex: 1 }} />
        <span style={{ fontSize: px(15), fontWeight: 700, color: ac, fontVariantNumeric: "tabular-nums" }}>%{Math.round(oran * 100)}</span>
        <button onClick={kapat} aria-label="Kapat" title="Kapat"
          style={{
            width: px(34), height: px(34), borderRadius: "50%", flexShrink: 0, padding: 0, cursor: "pointer", marginLeft: px(4),
            display: "flex", alignItems: "center", justifyContent: "center", border: "none", background: ac, color: "#fff", boxShadow: `0 2px 8px ${ac}66`,
          }}><X size={Math.round(18 * olcek)} strokeWidth={2.6} /></button>
      </div>
      {/* Tek sürgü — seçilenlerin hepsi birlikte; ince çentik önerilen oran */}
      <div style={{ position: "relative" }}>
        <span aria-hidden="true" title="Önerilen" style={{ position: "absolute", top: "4px", bottom: "4px", width: "2px", borderRadius: "1px", background: ac, opacity: 0.55,
          left: `calc(13px + (100% - 26px) * ${oneriYuzde / 100})`, pointerEvents: "none" }} />
        <input type="range" className="vk-yo-surgu" min={ORAN_AZ} max={ORAN_COK} step={ORAN_ADIM} value={oran}
          aria-label="Boyut oranı" onChange={(e) => sec(Number(e.target.value))}
          style={{
            width: "100%", display: "block", "--yo-ac": ac, "--yo-zemin": theme.surface,
            background: `linear-gradient(90deg, ${ac} ${yuzde}%, ${theme.border} ${yuzde}%) center / 100% 6px no-repeat`, borderRadius: "3px",
          }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: px(8), flexWrap: "wrap" }}>
        <button onClick={() => sec(oneri.oran)} style={cip(Math.abs(oran - oneri.oran) < 0.001)}><SecimSusu sec={Math.abs(oran - oneri.oran) < 0.001} theme={theme} dal={false} />Önerilen %{Math.round(oneri.oran * 100)}</button>
        <button onClick={() => sec(1)} style={cip(false)}>Eski hâli</button>
        <span style={{ flex: 1 }} />
        {oneri.tur === "masaustu" && <span title="Tarayıcının yakınlaştırmasını %100'e döndürür" style={{ fontSize: px(11), color: theme.textSecondary, whiteSpace: "nowrap" }}>Ctrl + 0</span>}
        <button onClick={birDahaSorma} style={{ background: "none", border: "none", padding: 0, fontFamily: "inherit", fontSize: px(11.5), color: theme.textSecondary, cursor: "pointer", textDecoration: "underline" }}>Bir daha sorma</button>
      </div>
    </div>,
    document.body,
  )
}
