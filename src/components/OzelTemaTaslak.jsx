/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ÖZEL TEMA TASLAĞI (20 Aralık 2026) — üç özel tema penceresinde (Navbar, KuranOkuma,
   OkumaEkrani) ortak. Seçilen renk kaydetmeden bütün uygulamaya hemen uygulanır (bağlamdaki
   temaOnizle); kaydedince pencere açık kalır ve düğme "Kaydedildi" olur. Kaydedilmemiş
   değişiklikle kapatılırken sorulur; kaydetmeden kapatılırsa kayıtlı tema geri gelir. */
import { useEffect, useRef, useState } from "react"
import { Check, Undo2 } from "lucide-react"
import { useApp } from "../AppContext"

const ayni = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// acik: pencere açık mı · taslak / setTaslak: düzenlenen renkler · kaydetFn: kalıcı kayıt
export function useTemaTaslagi({ acik, taslak, setTaslak, kaydetFn, kapatFn }) {
  const { temaOnizle } = useApp()
  const kayitli = useRef(null)
  const [kaydedildi, setKaydedildi] = useState(false)
  const [soru, setSoru] = useState(false)

  // Açılışta taslağın ilk hâli "kayıtlı" sayılır
  useEffect(() => {
    if (acik) { kayitli.current = taslak; setKaydedildi(false); setSoru(false) }
    else temaOnizle?.(null)
  }, [acik]) // eslint-disable-line react-hooks/exhaustive-deps
  // Canlı önizleme
  useEffect(() => { if (acik && taslak) temaOnizle?.({ ...taslak }) }, [acik, taslak]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => temaOnizle?.(null), []) // eslint-disable-line react-hooks/exhaustive-deps

  const degisti = acik && kayitli.current != null && !ayni(taslak, kayitli.current)
  useEffect(() => { if (degisti) { setKaydedildi(false); setSoru(false) } }, [degisti])

  const kaydet = () => { kaydetFn(taslak); kayitli.current = taslak; setKaydedildi(true); setSoru(false) }
  const geriAl = () => { if (kayitli.current) setTaslak(kayitli.current) }
  const kapat = () => { setSoru(false); temaOnizle?.(null); kapatFn() }
  const kapatIste = () => { if (degisti) setSoru(true); else kapat() }
  return { degisti, kaydedildi, soru, setSoru, kaydet, geriAl, kapat, kapatIste }
}

export function TaslakDugmeleri({ theme, tt, yazi = "inherit" }) {
  const ac = theme.accent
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
        <div style={{ fontSize: "13px", color: theme.text, marginBottom: "10px", lineHeight: 1.45 }}>Değişiklikler kaydedilmedi. Kaydetmeden kapatılırsa önceki renkler geri gelir.</div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button onClick={() => { tt.kaydet(); tt.kapat() }} style={ana(true)}>Kaydet ve kapat</button>
          <button onClick={tt.kapat} style={ikincil}>Kaydetmeden kapat</button>
          <button onClick={() => tt.setSoru(false)} style={{ ...ikincil, border: "none" }}>Düzenlemeye dön</button>
        </div>
      </div>
    )
  }
  return (
    <div style={{ marginTop: "16px" }}>
      <div style={{ display: "flex", gap: "8px" }}>
        <button onClick={tt.degisti ? tt.kaydet : undefined} aria-disabled={!tt.degisti} style={ana(tt.degisti)}>
          {tt.degisti ? "Temayı kaydet" : tt.kaydedildi ? (<><Check size={16} /> Kaydedildi</>) : "Değişiklik yok"}
        </button>
        {tt.degisti && <button onClick={tt.geriAl} style={ikincil} title="Son kaydedilen renklere dön"><Undo2 size={15} /> Geri al</button>}
      </div>
      <div style={{ fontSize: "11px", color: theme.textSecondary, textAlign: "center", marginTop: "8px", lineHeight: 1.45 }}>
        Seçilen renk hemen uygulanır; kalıcı olması için kaydedilmelidir.
      </div>
    </div>
  )
}
