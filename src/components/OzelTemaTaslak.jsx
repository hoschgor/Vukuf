/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ÖZEL TEMA TASLAĞI (20 Aralık 2026) — üç özel tema penceresinde (Navbar, KuranOkuma,
   OkumaEkrani) ortak. Seçilen renk kaydetmeden bütün uygulamaya hemen uygulanır (bağlamdaki
   temaOnizle); kaydedince pencere açık kalır ve düğme "Kaydedildi" olur. Kaydedilmemiş
   değişiklikle kapatılırken sorulur; kaydetmeden kapatılırsa kayıtlı tema geri gelir.
   Yeni tema (taslak.yeni) henüz kayıtlı değildir: değişiklik olmasa da ilk seferde kaydedilebilir,
   kaydetmeden kapatılırsa eklenmez. */
import OneriDugmesi from "./OneriDugmesi"
import { useEffect, useRef, useState } from "react"
import { Check, Undo2, Share2 } from "lucide-react"
import PaylasimPenceresi from "./PaylasimPenceresi"
import { createPortal } from "react-dom"
import { useMediaQuery } from "../data/hooks/useMediaQuery"
import { useApp } from "../AppContext"

const ayni = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// acik: pencere açık mı · taslak / setTaslak: düzenlenen renkler · kaydetFn: kalıcı kayıt
export function useTemaTaslagi({ acik, taslak, setTaslak, kaydetFn, kapatFn }) {
  const { temaOnizle } = useApp()
  const kayitli = useRef(null)
  const yeniRef = useRef(false)
  const [kaydedildi, setKaydedildi] = useState(false)
  const [soru, setSoru] = useState(false)

  // Açılışta taslağın ilk hâli "kayıtlı" sayılır (yeni temada ilk hâl yalnız geri alma noktası)
  useEffect(() => {
    if (acik) { kayitli.current = taslak; yeniRef.current = !!taslak?.yeni; setKaydedildi(false); setSoru(false) }
    else temaOnizle?.(null)
  }, [acik]) // eslint-disable-line react-hooks/exhaustive-deps
  // Canlı önizleme
  useEffect(() => { if (acik && taslak) temaOnizle?.({ ...taslak }) }, [acik, taslak]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => temaOnizle?.(null), []) // eslint-disable-line react-hooks/exhaustive-deps

  const farkli = acik && kayitli.current != null && !ayni(taslak, kayitli.current)
  const degisti = farkli || (acik && yeniRef.current)
  useEffect(() => { if (farkli) { setKaydedildi(false); setSoru(false) } }, [farkli])

  const kaydet = () => {
    const { yeni, ...temiz } = taslak || {}   // eslint-disable-line no-unused-vars
    kaydetFn(temiz); kayitli.current = temiz; yeniRef.current = false
    setTaslak(temiz); setKaydedildi(true); setSoru(false)
  }
  const geriAl = () => { if (kayitli.current) setTaslak(kayitli.current) }
  const kapat = () => { setSoru(false); temaOnizle?.(null); kapatFn() }
  const kapatIste = () => { if (degisti) setSoru(true); else kapat() }
  return { taslak, degisti, farkli, yeni: acik && yeniRef.current, kaydedildi, soru, setSoru, kaydet, geriAl, kapat, kapatIste }
}

export function TaslakDugmeleri({ theme, tt, yazi = "inherit" }) {
  const ac = theme.accent
  // PAYLAŞ (21 Aralık 2026): görünen renkler bağlantı olarak gönderilir; açan kişi önizleyip kaydedebilir
  const [paylas, setPaylas] = useState(false)
  const isMobile = useMediaQuery("(max-width: 768px)")
  const ana = (etkin) => ({
    flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px",
    padding: "12px", borderRadius: "10px", fontSize: "14px", fontFamily: yazi, cursor: etkin ? "pointer" : "default", border: "none",
    background: etkin ? ac : `${ac}22`, color: etkin ? "#fff" : ac,
  })
  const ikincil = {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px",
    padding: "12px 14px", borderRadius: "10px", fontSize: "13px", fontFamily: yazi, cursor: "pointer",
    border: `1px solid ${theme.border}`, background: "transparent", color: theme.textSecondary,
  }
  if (tt.soru) {
    return (
      <div style={{ marginTop: "16px", padding: "12px", borderRadius: "12px", border: `1px solid ${ac}66`, background: `${ac}10` }}>
        <div style={{ fontSize: "13px", color: theme.text, marginBottom: "10px", lineHeight: 1.45 }}>
          {tt.yeni ? "Yeni tema henüz kaydedilmedi. Kaydetmeden kapatılırsa eklenmez." : "Değişiklikler kaydedilmedi. Kaydetmeden kapatılırsa önceki renkler geri gelir."}
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <OneriDugmesi tur="birincil" theme={theme} onClick={() => { tt.kaydet(); tt.kapat() }} style={{ flex: "1 1 auto" }}>Kaydet ve kapat</OneriDugmesi>
          <OneriDugmesi tur="ikincil" theme={theme} onClick={tt.kapat}>Kaydetmeden kapat</OneriDugmesi>
          <button onClick={() => tt.setSoru(false)} style={{ ...ikincil, border: "none" }}>Düzenlemeye dön</button>
        </div>
      </div>
    )
  }
  return (
    <div style={{ marginTop: "16px" }}>
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
        <OneriDugmesi tur="birincil" theme={theme} onClick={tt.degisti ? tt.kaydet : undefined} aria-disabled={!tt.degisti} style={{ flex: 1, opacity: tt.degisti ? 1 : 0.55, cursor: tt.degisti ? "pointer" : "default" }}>
          {tt.degisti ? "Temayı kaydet" : tt.kaydedildi ? (<><Check size={16} /> Kaydedildi</>) : "Değişiklik yok"}
        </OneriDugmesi>
        {tt.farkli && <OneriDugmesi tur="ikincil" theme={theme} onClick={tt.geriAl}  title={tt.yeni ? "İlk renklere dön" : "Son kaydedilen renklere dön"}><Undo2 size={15} /> Geri al</OneriDugmesi>}
        <OneriDugmesi tur="ikincil" theme={theme} onClick={() => setPaylas(true)} title="Temayı paylaş — açan kişi önizleyip kaydedebilir"><Share2 size={15} /> Paylaş</OneriDugmesi>
      </div>
      {/* Panel dönüşümlü (transform) bir kapta olabilir: pencere gövdeye taşınır */}
      {paylas && createPortal(
        <PaylasimPenceresi acik={paylas} veri={tt.taslak ? { tip: "tema", tema: tt.taslak } : null}
          kapat={() => setPaylas(false)} theme={theme} isMobile={isMobile} zIndex={1300} />, document.body)}
      <div style={{ fontSize: "11px", color: theme.textSecondary, textAlign: "center", marginTop: "8px", lineHeight: 1.45 }}>
        Seçilen renk hemen uygulanır; kalıcı olması için kaydedilmelidir.
      </div>
    </div>
  )
}
