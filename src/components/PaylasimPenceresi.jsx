/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — PAYLAŞMA PENCERESİ + "PAYLAŞILAN YER" NOTU
   src/components/PaylasimPenceresi.jsx

   18 Ekim 2026: seçilen cümle/kelime ya da âyet için paylaşma ekranı —
   WhatsApp, Facebook ya da başka bir uygulama; istenirse bağlantı kopyalanır.
   Telefonda alttan açılan pencere (tutamaktan aşağı çekince kapanır), geniş ekranda
   ortada kutu. Dışına dokununca / Esc ile kapanır.

   veri:
     { tip: "kitap", kitapId, kitapAdi, sayfa, satir, cumle, kelime }
     { tip: "ayet",  sureNo, ayetNo, sureAdi }          (ayetNo yoksa sûrenin tamamı)
     { tip: "soz",   index, metin, yazar, kaynak }      (Kısa Tefeül'deki söz)
     { tip: "dinle", kariId, kariAd, tur, parca, ayet, zaman }   (Ekstralar → Kur'an Dinle, 15 Kasım 2026)
       Detaylı paylaşım: "Dinlediğim yerden başlasın" seçilirse bağlantıya saniye eklenir.
   Mesaj ve bağlantı data/paylasim.js'te kuruluyor (biçim orada anlatıldı).

   Marka logoları çizilmedi: düğmeler genel simge + uygulamanın adı + tanıdık rengiyle.
   ═══════════════════════════════════════════════════════════════════════════ */

import OneriDugmesi from "./OneriDugmesi"
import SecimSusu, { secimCerceve } from "./SecimSusu"
import { useEffect, useMemo, useRef, useState } from "react"
import { X, Link2, Copy, Check, Share2, MessageCircle, Send, ThumbsUp, AtSign, Mail, MessageSquare, Smartphone, BookOpen, Headphones, Timer } from "lucide-react"
import { TEMA_ALANLARI, paylasimMesaji, PAYLASIM_HEDEFLERI, panoyaKopyala, dakikaSaniye } from "../data/paylasim"
import { useCekKapat } from "../data/hooks/useCekKapat"
import { Kandil, TezhipKose } from "./HoverSus"

// Önizlemede adres okunur biçimde (%C3%BC → ü); kopyalanan/gönderilen adres değişmez
const okunurAdres = (u) => { try { return decodeURIComponent(String(u).replace(/\+/g, " ")) } catch { return u } }
const IKONLAR = { whatsapp: MessageCircle, telegram: Send, facebook: ThumbsUp, x: AtSign, eposta: Mail, sms: MessageSquare, iphone: Smartphone }

export default function PaylasimPenceresi({ acik, veri, kapat, theme, isMobile, zIndex = 170 }) {
  const ac = theme.accent
  const [secim, setSecim] = useState("cumle")
  const [zamanli, setZamanli] = useState(false)       // Kur'an Dinle: dinlenen saniyeden başlasın
  const [bildirim, setBildirim] = useState("")
  /* AŞAĞI ÇEKİP KAPATMA (26 Ekim 2026) — ortak kanca data/hooks/useCekKapat.js:
     karar bırakma anında (yukarı doğru bırakılırsa açık kalır, belirgin aşağı
     fiske ya da eşiği geçmek kapatır). Eskiden yalnız "> 90 px" idi; geri çekip
     vazgeçerken de kapanıyordu. */
  const kutuRef = useRef(null)
  const ck = useCekKapat({ kapat, kutuRef })
  const bildirimZaman = useRef(0)

  useEffect(() => {
    if (!acik) return
    setSecim("cumle"); setZamanli(false); setBildirim(""); ck.sifirla()
    const tus = (e) => { if (e.key === "Escape") kapat() }
    window.addEventListener("keydown", tus)
    return () => { window.removeEventListener("keydown", tus); clearTimeout(bildirimZaman.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acik, veri])

  const kelimeVar = veri?.tip === "kitap" && veri.kelime && veri.cumle && veri.kelime.trim() !== veri.cumle.trim()
  const m = useMemo(() => paylasimMesaji(veri ? { ...veri, secim, zamanli } : null), [veri, secim, zamanli])
  const sistemPaylasimi = typeof navigator !== "undefined" && typeof navigator.share === "function"

  if (!acik || !veri) return null

  const bildir = (t) => {
    setBildirim(t)
    clearTimeout(bildirimZaman.current)
    bildirimZaman.current = setTimeout(() => setBildirim(""), 2200)
  }
  const kopyala = async (metin, etiket) => {
    const ok = await panoyaKopyala(metin)
    bildir(ok ? etiket : "Kopyalanamadı; metin seçilerek kopyalanabilir")
  }
  const hedefeGit = async (h) => {
    if (h.kopya) { kopyala(h.kopya(m), "Mesaj, iPhone'da açma notuyla kopyalandı"); return }
    if (h.panoya) {
      const ok = await panoyaKopyala(m.metin)
      if (ok) bildir("Mesaj kopyalandı; Facebook'ta yapıştırılabilir")
    }
    const adres = h.ac(m)
    if (h.uygulama) { window.location.href = adres; return }
    const w = window.open(adres, "_blank", "noopener,noreferrer")
    if (!w) window.location.href = adres          // açılır pencere engellendiyse aynı sekmede
  }
  const sistemdenPaylas = async () => {
    try {
      // Bazı uygulamalar text + url'yi ayrı alanlarda alıyor; bağlantı url'de, metin text'te
      await navigator.share({ title: m.konu, text: m.govde, url: m.baglanti })
    } catch (e) {
      if (e && e.name === "AbortError") return     // kullanıcı vazgeçti
      kopyala(m.metin, "Mesaj kopyalandı")
    }
  }

  const baslik = veri.tip === "dinle" ? "Dinlenen kaydı paylaş"
    : veri.tip === "ayet" ? (veri.ayetNo ? "Âyeti paylaş" : "Sûreyi paylaş")
    : veri.tip === "soz" ? "Sözü paylaş" : veri.tip === "tema" ? "Temayı paylaş" : (secim === "kelime" && kelimeVar ? "Kelimeyi paylaş" : "Cümleyi paylaş")

  const hedefDugmesi = (key, ad, Ikon, renk, tikla) => (
    <button key={key} onClick={tikla} className="vukuf-paylas-hedef"
      style={{
        display: "flex", flexDirection: "column", alignItems: "center", gap: "6px",
        padding: "10px 4px 8px", borderRadius: "12px", border: "none", background: "transparent",
        cursor: "pointer", color: theme.text, fontFamily: "inherit", minWidth: 0,
      }}>
      <span style={{
        width: "44px", height: "44px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
        background: renk ? renk : `${ac}18`, color: renk ? "#fff" : ac,
        boxShadow: renk ? "0 2px 8px rgba(0,0,0,0.14)" : "none",
      }}>
        <Ikon size={20} />
      </span>
      <span style={{ fontSize: "12px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%" }}>{ad}</span>
      <Kandil renk={ac} />
    </button>
  )

  return (
    <div onClick={kapat}
      style={{
        position: "fixed", inset: 0, zIndex, background: "rgba(0,0,0,0.28)",
        display: "flex", alignItems: isMobile ? "flex-end" : "center", justifyContent: "center",
        animation: "vukufPaylasSol .18s ease-out",
      }}>
      <style>{`
        @keyframes vukufPaylasSol { from { background: rgba(0,0,0,0) } to { background: rgba(0,0,0,0.28) } }
        @keyframes vukufPaylasYukari { from { transform: translateY(24px); opacity: .6 } to { transform: none; opacity: 1 } }
        .vukuf-paylas-hedef:hover { background: ${ac}0d !important; }
        @media (prefers-reduced-motion: reduce) { .vukuf-paylas-kutu { animation: none !important } }
      `}</style>
      <div ref={kutuRef} className="vukuf-paylas-kutu" role="dialog" aria-modal="true" aria-label={baslik}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: isMobile ? "100%" : "min(460px, 92vw)", maxHeight: isMobile ? "88dvh" : "84vh",
          background: theme.surface, color: theme.text,
          borderRadius: isMobile ? "18px 18px 0 0" : "16px",
          boxShadow: "0 18px 50px rgba(0,0,0,0.25)",
          display: "flex", flexDirection: "column", overflow: "hidden",
          transform: ck.donusum,
          transition: ck.gecis,
          animation: "vukufPaylasYukari .22s ease-out",
          paddingBottom: isMobile ? "max(10px, env(safe-area-inset-bottom))" : "6px",
        }}>
        {isMobile && (
          <div {...ck.tutamak}
            style={{ padding: "8px 0 2px", display: "flex", justifyContent: "center", touchAction: "none", cursor: "grab" }}>
            <span style={{ width: "38px", height: "4px", borderRadius: "2px", background: ck.esikGecildi ? theme.accent : theme.border, transition: "background .15s ease" }} />
          </div>
        )}

        {/* Başlık */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: isMobile ? "6px 16px 8px" : "14px 16px 8px" }}>
          <Share2 size={17} color={ac} />
          <span style={{ flex: 1, fontSize: "15px", fontWeight: 700 }}>{baslik}</span>
          <button onClick={kapat} aria-label="Kapat" title="Kapat"
            style={{ width: "32px", height: "32px", borderRadius: "50%", border: "none", background: "transparent", color: theme.textSecondary, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ overflowY: "auto", padding: "0 16px 6px" }}>
          {/* Önizleme */}
          <div style={{
            background: theme.background, border: `1px solid ${theme.border}`, borderRadius: "12px",
            padding: "12px 14px", marginBottom: "10px",
          }}>
            {veri.tip === "tema" ? (
              <div>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "8px" }}>
                  {TEMA_ALANLARI.map(a => (
                    <span key={a} style={{ width: "22px", height: "22px", borderRadius: "50%", background: veri.tema[a] || "transparent", border: `1px solid ${theme.border}` }} />
                  ))}
                </div>
                <span style={{ fontSize: "13.5px", lineHeight: 1.5 }}>{m.govde}</span>
              </div>
            ) : veri.tip === "ayet" || veri.tip === "dinle" ? (
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                {veri.tip === "dinle" ? <Headphones size={18} color={ac} style={{ flexShrink: 0 }} /> : <BookOpen size={18} color={ac} style={{ flexShrink: 0 }} />}
                <span style={{ fontSize: "15px", fontWeight: 600 }}>{m.govde}</span>
              </div>
            ) : (
              <>
                <div style={{
                  fontSize: "15px", lineHeight: 1.6, maxHeight: "9.6em", overflowY: "auto",
                  fontFamily: "inherit", overflowWrap: "anywhere",
                }}>
                  “{veri.tip === "soz" ? veri.metin : secim === "kelime" && kelimeVar ? veri.kelime : veri.cumle}”
                </div>
                <div style={{ fontSize: "12.5px", color: theme.textSecondary, marginTop: "6px" }}>
                  — {(veri.tip === "soz" ? [veri.yazar, veri.kaynak] : [veri.kitapAdi, veri.sayfa ? `s. ${veri.sayfa}` : ""]).filter(Boolean).join(", ")}
                </div>
              </>
            )}
            <div style={{
              marginTop: "8px", fontSize: "11.5px", color: ac, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
              direction: "ltr",
            }} title={m.baglanti}>{okunurAdres(m.baglanti)}</div>
          </div>

          {/* DETAYLI PAYLAŞIM (Kur'an Dinle): dinlenen yerden başlasın */}
          {veri.tip === "dinle" && veri.zaman > 0 && (
            <div role="switch" aria-checked={zamanli} onClick={() => setZamanli(v => !v)}
              style={{
                display: "flex", alignItems: "center", gap: "10px", padding: "9px 12px", borderRadius: "11px", cursor: "pointer",
                border: `1px solid ${zamanli ? ac : theme.border}`, background: zamanli ? `${ac}10` : theme.background, marginBottom: "10px",
                ...secimCerceve(theme, zamanli),
              }}>
              <SecimSusu sec={zamanli} theme={theme} yaricap={11} />
              <Timer size={16} color={zamanli ? ac : theme.textSecondary} style={{ flexShrink: 0 }} />
              <span style={{ flex: 1, minWidth: 0, fontSize: "13px", lineHeight: 1.3 }}>
                Dinlediğim yerden başlasın
                <span style={{ display: "block", fontSize: "11.5px", color: theme.textSecondary }}>
                  Bağlantıyı açan {dakikaSaniye(veri.zaman)}'den dinlemeye başlar
                </span>
              </span>
              <span aria-hidden="true" style={{
                width: "38px", height: "22px", borderRadius: "999px", position: "relative", flexShrink: 0,
                background: zamanli ? ac : theme.border, transition: "background .2s ease",
              }}>
                <span style={{ position: "absolute", top: "3px", left: zamanli ? "19px" : "3px", width: "16px", height: "16px", borderRadius: "50%", background: "#fff", transition: "left .2s ease" }} />
              </span>
            </div>
          )}

          {/* Cümle | Yalnız kelime */}
          {kelimeVar && (
            <div role="radiogroup" aria-label="Paylaşılacak kısım" style={{
              display: "flex", gap: "4px", padding: "3px", borderRadius: "10px", background: theme.background,
              border: `1px solid ${theme.border}`, marginBottom: "10px",
            }}>
              {[["cumle", "Cümle"], ["kelime", "Yalnız kelime"]].map(([id, ad]) => (
                <button key={id} role="radio" aria-checked={secim === id} onClick={() => setSecim(id)}
                  style={{
                    flex: 1, padding: "7px 8px", borderRadius: "8px", border: "none", cursor: "pointer",
                    fontSize: "13px", fontFamily: "inherit", fontWeight: secim === id ? 700 : 500,
                    background: secim === id ? ac : "transparent", color: secim === id ? ac : theme.text, ...secimCerceve(theme, secim === id),
}}><SecimSusu sec={secim === id} theme={theme} dal={false} />{ad}</button>
              ))}
            </div>
          )}

          {/* Uygulamalar */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "2px", marginBottom: "8px" }}>
            {PAYLASIM_HEDEFLERI.map(h => hedefDugmesi(h.id, h.ad, IKONLAR[h.id] || Share2, h.renk, () => hedefeGit(h)))}
            {sistemPaylasimi && hedefDugmesi("diger", "Diğer", Share2, null, sistemdenPaylas)}
          </div>

          {/* Kopyalama */}
          {/* Dar ekranda iki düğme alt alta iner (kartuş yazısı büyük harfle geniş) */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 10px", marginBottom: "4px", alignItems: "center" }}>
            <OneriDugmesi tur="birincil" theme={theme} onClick={() => kopyala(m.baglanti, "Bağlantı kopyalandı")} style={{ flex: "1 1 auto" }}>
              <Link2 size={16} /> Bağlantıyı kopyala
            </OneriDugmesi>
            <OneriDugmesi tur="ikincil" theme={theme} onClick={() => kopyala(m.metin, "Mesaj kopyalandı")} title="Metin, kaynak ve bağlantı birlikte" style={{ flex: "1 1 auto" }}>
              <Copy size={15} /> Mesajı kopyala
            </OneriDugmesi>
          </div>
          <div aria-live="polite" style={{
            minHeight: "22px", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
            fontSize: "12.5px", color: ac, opacity: bildirim ? 1 : 0, transition: "opacity .2s",
          }}>
            {bildirim && <Check size={14} />}{bildirim}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── "PAYLAŞILAN YER" NOTU ───────────────────────────────────────────────────
   Bağlantıyla gelen kişiye, varılan yerin üstünde birkaç saniye görünen kısa kart
   ( «Paylaşılan yer» bilgisi + köprü ana sayfaya). Dokununca kapanır. */
export function PaylasimNotu({ metin, theme, ust = 12, sure = 6500, kapat }) {
  const [gorunur, setGorunur] = useState(true)
  useEffect(() => {
    const t1 = setTimeout(() => setGorunur(false), sure)
    const t2 = setTimeout(() => kapat?.(), sure + 400)
    return () => { clearTimeout(t1); clearTimeout(t2) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const ac = theme.accent
  return (
    <div role="status" onClick={() => { setGorunur(false); setTimeout(() => kapat?.(), 300) }}
      style={{
        position: "fixed", left: "50%", top: `calc(${ust}px + env(safe-area-inset-top))`, zIndex: 150,
        transform: `translateX(-50%) translateY(${gorunur ? 0 : -8}px)`, opacity: gorunur ? 1 : 0,
        transition: "opacity .35s ease, transform .35s ease",
        display: "flex", alignItems: "center", gap: "10px", maxWidth: "min(420px, calc(100vw - 24px))",
        padding: "9px 14px 9px 10px", borderRadius: "14px", cursor: "pointer",
        background: theme.surface, border: `1px solid ${ac}`, boxShadow: "0 6px 22px rgba(0,0,0,0.2)",
        animation: "vukufPaylasNotBelir .35s ease-out",
      }}>
      <style>{`@keyframes vukufPaylasNotBelir { from { opacity: 0; transform: translateX(-50%) translateY(-8px) } to { opacity: 1; transform: translateX(-50%) translateY(0) } }`}</style>
      <span style={{ width: "30px", height: "30px", borderRadius: "50%", background: `${ac}1a`, color: ac, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Share2 size={15} />
      </span>
      <span style={{ display: "flex", flexDirection: "column", minWidth: 0, lineHeight: 1.25 }}>
        <span style={{ fontSize: "13px", fontWeight: 700, color: theme.text }}>Size paylaşılan yer</span>
        {metin ? <span style={{ fontSize: "12px", color: theme.textSecondary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{metin}</span> : null}
      </span>
    </div>
  )
}
