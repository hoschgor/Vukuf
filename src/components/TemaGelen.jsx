/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — PAYLAŞILAN TEMA (21 Aralık 2026)
   src/components/TemaGelen.jsx

   ?tm=… bağlantısıyla (ya da iPhone'da Bağlantı 🔗 penceresinden) gelen tema bulunulan
   ekranda bir pencerede açılır. Pencere açıkken tema bütün uygulamaya önizleme olarak
   uygulanır; "Temayı kaydet" onu yeni bir özel tema olarak ekleyip seçer. Özel temalar
   doluysa (OZEL_EN_COK) bildirilir, kayıt yapılmaz.
   ═══════════════════════════════════════════════════════════════════════════ */
import { useEffect, useState } from "react"
import { Palette, Check } from "lucide-react"
import AltSayfa from "./AltSayfa"
import OneriDugmesi from "./OneriDugmesi"
import { useApp, OZEL_EN_COK } from "../AppContext"
import { TEMA_GELEN_ANAHTAR, TEMA_ALANLARI } from "../data/paylasim"

const oku = () => {
  try { const v = JSON.parse(localStorage.getItem(TEMA_GELEN_ANAHTAR) || "null"); return v && v.background ? v : null } catch { return null }
}

export default function TemaGelen() {
  const { theme, temaOnizle, ozelTemaEkle, ozelTemaKaydet } = useApp()
  const [tema, setTema] = useState(oku)
  const [not, setNot] = useState("")
  const [kaydedildi, setKaydedildi] = useState(false)

  useEffect(() => {
    const bak = () => { const t = oku(); if (t) { setTema(t); setNot(""); setKaydedildi(false) } }
    window.addEventListener(TEMA_GELEN_ANAHTAR, bak)
    return () => window.removeEventListener(TEMA_GELEN_ANAHTAR, bak)
  }, [])
  // Açıkken önizleme
  useEffect(() => {
    if (!tema || kaydedildi) return
    temaOnizle?.({ ...theme, ...tema })
    return () => temaOnizle?.(null)
  }, [tema, kaydedildi]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!tema) return null
  const kapat = () => {
    try { localStorage.removeItem(TEMA_GELEN_ANAHTAR) } catch { /* yoksay */ }
    temaOnizle?.(null)
    setTema(null)
  }
  const kaydet = () => {
    const d = ozelTemaEkle()
    if (!d) { setNot(`En çok ${OZEL_EN_COK} özel tema kaydedilebilir; yer açmak için Ayarlar → Tema'dan bir özel tema silinebilir.`); return }
    const { yeni, ...taslak } = d   // eslint-disable-line no-unused-vars
    temaOnizle?.(null)
    ozelTemaKaydet({ ...taslak, ...tema, taban: null }, d.id)
    setKaydedildi(true)
    try { localStorage.removeItem(TEMA_GELEN_ANAHTAR) } catch { /* yoksay */ }
    setTimeout(() => setTema(null), 1400)
  }
  const t = { ...theme, ...tema }
  return (
    <AltSayfa kapat={kapat} theme={t} baslik="PAYLAŞILAN TEMA">
      <p style={{ margin: "2px 4px 12px", fontSize: "12.5px", lineHeight: 1.55, color: t.textSecondary }}>
        Size bir renk teması gönderildi. Renkler şu an önizleme olarak uygulanıyor; beğenilirse yeni bir özel tema olarak kaydedilebilir.
      </p>
      {/* Örnek: zemin, yazı, vurgu ve renk benekleri */}
      <div style={{ borderRadius: "14px", border: `1px solid ${t.border}`, background: t.background, padding: "14px", marginBottom: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", color: t.accent, fontWeight: 700, fontSize: "15px", marginBottom: "6px" }}>
          <Palette size={17} /> Vukuf
        </div>
        <div style={{ color: t.text, fontSize: "14px", lineHeight: 1.6 }}>
          Okuma metni bu renkte görünür; <span style={{ color: t.lugatHighlight }}>lügat</span>, <span style={{ color: t.kavramHighlight }}>kavram</span> ve <span style={{ color: t.accent }}>vurgu</span> renkleri de temayla gelir.
        </div>
        <div style={{ color: t.textSecondary, fontSize: "12px", marginTop: "4px" }}>İkincil yazı</div>
        <div style={{ display: "flex", gap: "6px", marginTop: "12px", flexWrap: "wrap" }}>
          {TEMA_ALANLARI.map(a => (
            <span key={a} title={a} style={{ width: "20px", height: "20px", borderRadius: "50%", background: tema[a], border: `1px solid ${t.border}` }} />
          ))}
        </div>
      </div>
      {not && <div style={{ fontSize: "12px", color: "#c0392b", lineHeight: 1.5, margin: "0 4px 10px" }}>{not}</div>}
      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
        <OneriDugmesi tur="birincil" theme={t} onClick={kaydedildi ? undefined : kaydet} style={{ flex: 1 }}>
          {kaydedildi ? <><Check size={15} /> Kaydedildi</> : "Temayı kaydet"}
        </OneriDugmesi>
        {!kaydedildi && <OneriDugmesi tur="ikincil" theme={t} onClick={kapat}>Vazgeç</OneriDugmesi>}
      </div>
    </AltSayfa>
  )
}
