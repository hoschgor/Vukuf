/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — ARAMA: SÛRE ÖNİZLEMESİ
   src/components/SureOnizleme.jsx

   Arama → Kur'ân-ı Kerîm · Sûreler satırındaki "Önizle" ile açılır: sûrenin bütün âyetleri
   (Arapça + meal) kitabın içindeymiş gibi kaydırılan bir kutuda; seçilen âyet vurgulu ve
   kutunun üst kısmında. Başlıktaki âyet kutusu değişince o âyete gidilir.
   Düğmeler: "Küçült" (sonuçlara dön) · "Kur'an'da aç" (seçilen âyette).
   Meal hemen gelir; Arapça metin mushaf verisi yüklenince eklenir (data/odak.js).
   ═══════════════════════════════════════════════════════════════════════════ */

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { BookOpen, Minimize2 } from "lucide-react"
import { mushafYukle, mealYukle, ayetMetni } from "../data/odak"
import AyetRozeti from "./AyetRozeti"
import DalCentik from "./DalCentik"

/** sure: { no, ad } · ayet: başlangıç âyeti (yoksa 1) · ayetSayisi · onKucult · onAc(ayetNo) */
export default function SureOnizleme({ theme, sure, ayet, ayetSayisi, onKucult, onAc, isMobile }) {
  const ac = theme.accent
  const kutuRef = useRef(null)
  const [secili, setSecili] = useState(() => Math.min(Math.max(1, ayet || 1), ayetSayisi))
  const [girdi, setGirdi] = useState(String(secili))
  const [meal, setMeal] = useState(null)
  const [mushaf, setMushaf] = useState(null)
  useEffect(() => {
    let iptal = false
    mealYukle().then(m => { if (!iptal) setMeal(m || {}) })
    mushafYukle().then(m => { if (!iptal) setMushaf(m) })
    return () => { iptal = true }
  }, [])
  const mushafSure = mushaf ? mushaf.find(s => s.id === sure.no) : null

  // Seçilen âyet kutunun üst kısmına (Arapça metin gelince yer değiştiği için yeniden).
  // Listede âyete dokunarak seçilince kaydırılmaz (zaten görünüyor).
  const kaydirma = useRef(true)
  useLayoutEffect(() => {
    if (!kaydirma.current) { kaydirma.current = true; return }
    const kutu = kutuRef.current
    const el = kutu?.querySelector(`[data-ayet-no="${secili}"]`)
    if (kutu && el) kutu.scrollTop = Math.max(0, el.offsetTop - kutu.clientHeight * 0.18)
  }, [secili, !!meal, !!mushafSure])   // eslint-disable-line react-hooks/exhaustive-deps

  const git = (v) => {
    const n = parseInt(v, 10)
    if (n >= 1 && n <= ayetSayisi) setSecili(n)
  }
  const dugme = (vurgu) => ({
    display: "inline-flex", alignItems: "center", gap: "6px", padding: "7px 12px", borderRadius: "999px",
    border: `1px solid ${vurgu ? ac : theme.border}`, background: vurgu ? ac : theme.surface,
    color: vurgu ? "#fff" : theme.text, fontSize: "12.5px", fontWeight: 600, fontFamily: "inherit", cursor: "pointer", flexShrink: 0,
  })
  const numaralar = Array.from({ length: ayetSayisi }, (_, i) => i + 1)

  return (
    <div style={{ borderRadius: "12px", border: `1px solid ${ac}55`, background: theme.surface, overflow: "hidden", boxShadow: "0 4px 18px rgba(0,0,0,0.08)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 10px", borderBottom: `1px solid ${theme.border}`, background: `${ac}0d`, flexWrap: "wrap" }}>
        <span style={{ flex: "1 0 auto", fontSize: "12px", color: ac, display: "flex", alignItems: "center", gap: "6px" }}>
          <b style={{ whiteSpace: "nowrap" }}>{sure.ad} Sûresi</b>
          <input type="number" inputMode="numeric" min="1" max={ayetSayisi} value={girdi} aria-label="Âyet"
            onChange={e => { setGirdi(e.target.value); git(e.target.value) }}
            style={{ width: "54px", padding: "3px 6px", borderRadius: "7px", border: `1px solid ${ac}66`, background: theme.background, color: theme.text, fontSize: "13px", fontFamily: "inherit" }} />
          <span style={{ color: theme.textSecondary, whiteSpace: "nowrap" }}>/ {ayetSayisi}</span>
        </span>
        <span style={{ display: "flex", gap: "6px", marginLeft: "auto" }}>
          <button onClick={onKucult} style={dugme(false)} title="Önizlemeyi küçült, sonuçlara devam">
            <Minimize2 size={14} /> Küçült
          </button>
          <button onClick={() => onAc(secili)} style={dugme(true)} title="Kur'ân-ı Kerîm'i bu âyette aç">
            <BookOpen size={14} /> Kur'an'da aç
          </button>
        </span>
      </div>
      <div ref={kutuRef}
        style={{
          position: "relative",
          height: isMobile ? "58vh" : "min(62vh, 560px)", overflowY: "auto", overscrollBehavior: "contain",
          padding: "12px 14px 24px", color: theme.text, WebkitOverflowScrolling: "touch",
        }}>
        {!meal && <div style={{ textAlign: "center", fontSize: "12.5px", color: theme.textSecondary }}>Yükleniyor…</div>}
        {meal && !mushafSure && <div style={{ textAlign: "center", fontSize: "11.5px", color: theme.textSecondary, marginBottom: "8px" }}>Arapça metin hazırlanıyor…</div>}
        {meal && numaralar.map(no => {
          const bu = no === secili
          const ar = mushafSure ? ayetMetni(mushafSure.ayetler[no - 1]) : ""
          return (
            <div key={no} data-ayet-no={no} onClick={() => { if (no !== secili) kaydirma.current = false; setSecili(no); setGirdi(String(no)) }}
              style={{
                position: "relative", padding: "8px 10px 8px 18px", margin: "0 0 6px", borderRadius: "10px", cursor: "pointer",
                background: bu ? `${ac}14` : "transparent",
              }}>
              {bu && <DalCentik en={11} sol={2} tohum={no} />}
              {ar && (
                <p lang="ar" dir="rtl" style={{ margin: 0, textAlign: "right", fontFamily: "'KFGQPC Uthmanic', serif", fontSize: isMobile ? "23px" : "26px", lineHeight: 2, color: theme.text }}>
                  {ar}{" "}
                  <span style={{ display: "inline-block", verticalAlign: "middle" }}><AyetRozeti theme={theme} sayi={no} size={30} ac={theme.ayetNoRengi || ac} /></span>
                </p>
              )}
              <p style={{ margin: ar ? "4px 0 0" : 0, fontSize: "14.5px", lineHeight: 1.65 }}>
                <span style={{ color: ac, fontWeight: 700, marginRight: "6px" }}>{no}.</span>{meal?.[sure.no]?.[no] || ""}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
