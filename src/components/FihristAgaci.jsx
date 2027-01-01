/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — FİHRİST SATIRLARI (içindekiler ağacı, dizin satırı, külliyat listesi)
   src/components/FihristAgaci.jsx

   FihristAgaci: başlık ağacı; okunan yer vurgulu (data-fihrist-konum — menü açılınca oraya kaydırılır).
   DizinSatiri: tek satır başlık + altında üst bölüm yolu (dizin ve arama sonuçları).
   KulliyatFihristi: bütün eserler; okunan eser ve okunan yer açık gelir, öbür eserlerin fihristi
   eser açılmadan görülür. Başlığa dokununca o eser açılıp başlığa gidilir.
   ═══════════════════════════════════════════════════════════════════════════ */
import { useDeferredValue, useEffect, useMemo, useState } from "react"
import { ChevronDown, ChevronRight, ArrowRight } from "lucide-react"
import { KULLIYAT, fihristAl, fihristHazir, miniKapak } from "../data/kulliyat"
import { agaciDizinle } from "../data/sureSirasi"

const SOUVENIR = "'Souvenir', 'Souvenir Medium', serif"

export function DizinSatiri({ theme, olcek: mo, oge: { dugum, yol, bulunan }, konum, onGit }) {
  const b = dugum.baslik || "", ana = (dugum.seviye || 1) === 1
  return (
    <button onClick={() => onGit(dugum)} title={dugum.aciklama || ""} data-fihrist-konum={konum ? "" : undefined} aria-current={konum ? "location" : undefined}
      style={{
        display: "block", width: "100%", textAlign: "left", border: "none", borderBottom: `1px solid ${theme.border}`, cursor: "pointer",
        background: konum ? `${theme.accent}14` : "transparent", boxShadow: konum ? `inset 3px 0 0 ${theme.accent}` : "none",
        color: konum ? theme.accent : theme.text, padding: `${Math.round(8 * mo)}px ${Math.round(14 * mo)}px`,
      }}>
      <span style={{ display: "block", fontSize: `${Math.round(13.5 * mo)}px`, lineHeight: 1.35, fontWeight: ana || konum ? 600 : 400, fontFamily: ana ? SOUVENIR : "inherit" }}>
        {/* Aramada eşleşen kısım vurgulanır (bulunan: orijinal başlıktaki { bas, son }) */}
        {bulunan
          ? <>{b.slice(0, bulunan.bas)}<mark style={{ background: `${theme.accent}2e`, color: "inherit", borderRadius: "3px", padding: "0 1px" }}>{b.slice(bulunan.bas, bulunan.son)}</mark>{b.slice(bulunan.son)}</>
          : b}
      </span>
      {yol && (
        <span style={{ display: "block", fontSize: `${Math.round(11 * mo)}px`, color: theme.textSecondary, marginTop: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{yol}</span>
      )}
    </button>
  )
}

/** acikMi(dugum), cevir(dugum): alt dalın açıklığı · yol: okunan yere inen idx'ler (son öğe okunan başlık) */
export default function FihristAgaci({ theme, olcek: mo, dugumler, acikMi, cevir, onGit, yol }) {
  const dalVar = dugumler.some(d => d.cocuklar.length)   // aynı düzeyde alt dalı olan yoksa sol boşluk dar
  return dugumler.map(node => {
    const cocukVar = node.cocuklar.length > 0, acik = cocukVar && acikMi(node)
    const ana = (node.seviye || 1) === 1, sira = yol ? yol.indexOf(node.idx) : -1, konum = sira >= 0 && sira === yol.length - 1
    return (
      <div key={node.idx}>
        <div data-fihrist-konum={konum ? "" : undefined} style={{
          display: "flex", alignItems: "stretch", borderBottom: `1px solid ${theme.border}`,
          background: konum ? `${theme.accent}14` : "transparent", boxShadow: konum ? `inset 3px 0 0 ${theme.accent}` : "none",
        }}>
          {cocukVar ? (
            // Alt dalı açan düğme parmakla rahat dokunulsun diye geniş (≈44 px) ve satır boyu
            <button onClick={() => cevir(node)} aria-expanded={acik} aria-label={acik ? "Alt başlıkları kapat" : "Alt başlıkları aç"}
              style={{
                width: `${Math.round(42 * mo)}px`, minHeight: `${Math.round(40 * mo)}px`, padding: 0, flexShrink: 0,
                background: acik ? `${theme.accent}0d` : "transparent", border: "none", borderRight: `1px solid ${theme.border}`,
                cursor: "pointer", color: acik ? theme.accent : theme.textSecondary, display: "flex", alignItems: "center", justifyContent: "center",
              }}>
              {acik ? <ChevronDown size={Math.round(19 * mo)} /> : <ChevronRight size={Math.round(19 * mo)} />}
            </button>
          ) : (
            <span style={{ width: `${Math.round((dalVar ? 42 : 6) * mo)}px`, flexShrink: 0 }} />
          )}
          <button onClick={() => onGit(node)} title={node.aciklama || ""} aria-current={konum ? "location" : undefined}
            style={{
              flex: 1, minWidth: 0, textAlign: "left", background: "transparent", border: "none", cursor: "pointer",
              padding: `${Math.round(8 * mo)}px ${Math.round(10 * mo)}px`,
              color: sira >= 0 ? theme.accent : theme.text, fontSize: `${Math.round((ana ? 14 : 13) * mo)}px`,
              fontWeight: ana || konum ? 600 : 400, fontFamily: ana ? SOUVENIR : "inherit",
            }}>
            {node.baslik}
          </button>
        </div>
        {acik && (
          <div style={{ paddingLeft: `${Math.round(12 * mo)}px` }}>
            <FihristAgaci theme={theme} olcek={mo} dugumler={node.cocuklar} acikMi={acikMi} cevir={cevir} onGit={onGit} yol={yol} />
          </div>
        )}
      </div>
    )
  })
}

/* Elle açılıp kapatılanlar: "eser" ya da "eser:idx" → açık mı. Eser değişince de hatırlansın diye modül düzeyinde */
const ACIKLIK = new Map()
const EN_COK_SONUC = 300

/** yol: okunan eserde okunan yere inen idx'ler · ara(baslik) → { bas, son } | null (arama boşken null)
    onGit(kitapId, dugum): başlığa git · onAc(kitapId): eseri kaldığı yerden aç */
export function KulliyatFihristi({ theme, olcek: mo, kitapId, yol, arama, ara, onGit, onAc }) {
  const [, yenile] = useState(() => {
    // Menü her açıldığında okunan eser ve okunan yer açık görünür (önceden kapatılmış olsa da)
    ACIKLIK.delete(kitapId); yol.forEach(i => ACIKLIK.delete(`${kitapId}:${i}`))
    return 0
  })
  const [hata, setHata] = useState({})
  const [denk, setDenk] = useState(0)
  const ciz = () => yenile(n => n + 1)
  const acikMi = (a, varsayilan) => ACIKLIK.get(a) ?? varsayilan
  const aranan = useDeferredValue(arama.trim())
  const istenen = aranan ? KULLIYAT.map(k => k.id) : KULLIYAT.filter(k => acikMi(k.id, k.id === kitapId)).map(k => k.id)
  const eksik = istenen.filter(id => !fihristHazir(id) && !hata[id]).join(",")

  useEffect(() => {
    if (!eksik) return
    let iptal = false
    eksik.split(",").forEach(id => fihristAl(id).then(
      () => { if (!iptal) setDenk(n => n + 1) },
      () => { if (!iptal) setHata(h => ({ ...h, [id]: true })) }))
    return () => { iptal = true }
  }, [eksik])

  const bilgi = { padding: `${Math.round(12 * mo)}px ${Math.round(16 * mo)}px`, color: theme.textSecondary, fontSize: `${Math.round(12.5 * mo)}px`, lineHeight: 1.6 }
  const sonuclar = useMemo(() => {
    if (!aranan) return null
    const l = []
    for (const k of KULLIYAT) for (const x of agaciDizinle(fihristHazir(k.id) || [], undefined, false)) {
      const bulunan = ara(aranan, x.dugum.baslik || "")
      if (bulunan) l.push({ kitapId: k.id, dugum: x.dugum, yol: [k.baslik, x.yol].filter(Boolean).join(" › "), bulunan })
    }
    return l
  }, [aranan, denk])   // eslint-disable-line react-hooks/exhaustive-deps

  if (sonuclar) {
    const alinamadi = Object.keys(hata).length
    return (
      <>
        {sonuclar.slice(0, EN_COK_SONUC).map(x => (
          <DizinSatiri key={`${x.kitapId}:${x.dugum.idx}`} theme={theme} olcek={mo} oge={x} onGit={(d) => onGit(x.kitapId, d)}
            konum={x.kitapId === kitapId && x.dugum.idx === yol[yol.length - 1]} />
        ))}
        {eksik ? <div style={bilgi}>Fihristler alınıyor…</div>
          : !sonuclar.length ? <div style={{ ...bilgi, textAlign: "center" }}>“{aranan}” ile eşleşen başlık bulunamadı.</div>
          : sonuclar.length > EN_COK_SONUC ? <div style={bilgi}>İlk {EN_COK_SONUC} sonuç gösteriliyor ({sonuclar.length} başlık).</div> : null}
        {!eksik && alinamadi > 0 && <div style={bilgi}>{alinamadi} eserin fihristi alınamadı; internet bağlantısı gerekebilir.</div>}
      </>
    )
  }

  return KULLIYAT.map(k => {
    const okunan = k.id === kitapId, acik = acikMi(k.id, okunan), agac = acik ? fihristHazir(k.id) : null
    return (
      <div key={k.id} data-kulliyat-eser={k.id}>
        {/* Açık eserin adı, uzun fihristinde gezerken üstte kalır */}
        <div style={{
          display: "flex", alignItems: "stretch", borderBottom: `1px solid ${theme.border}`,
          ...(acik ? { position: "sticky", top: 0, zIndex: 1, background: `linear-gradient(${theme.accent}12, ${theme.accent}12), ${theme.surface}` } : null),
        }}>
          <button onClick={() => { ACIKLIK.set(k.id, !acik); if (hata[k.id]) setHata(({ [k.id]: _, ...h }) => h); ciz() }} aria-expanded={acik}
            style={{
              flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: `${Math.round(9 * mo)}px`, minHeight: `${Math.round(48 * mo)}px`,
              padding: `${Math.round(6 * mo)}px ${Math.round(6 * mo)}px ${Math.round(6 * mo)}px ${Math.round(10 * mo)}px`,
              background: "transparent", border: "none", cursor: "pointer", textAlign: "left", color: okunan ? theme.accent : theme.text,
            }}>
            <ChevronRight size={Math.round(18 * mo)} style={{ flexShrink: 0, color: acik ? theme.accent : theme.textSecondary, transform: acik ? "rotate(90deg)" : "none", transition: "transform .2s ease" }} />
            <span aria-hidden="true" style={{
              width: `${Math.round(24 * mo)}px`, height: `${Math.round(36 * mo)}px`, flexShrink: 0, borderRadius: "1.5px 3px 3px 1.5px",
              boxShadow: okunan ? `0 0 0 1.5px ${theme.accent}, 0 2px 5px rgba(0,0,0,.3)` : "0 1px 4px rgba(0,0,0,.35)", ...miniKapak(k.id),
            }} />
            <span style={{ fontFamily: SOUVENIR, fontWeight: 600, fontSize: `${Math.round(14 * mo)}px`, lineHeight: 1.3 }}>{k.baslik}</span>
          </button>
          {!okunan && (
            <button onClick={() => onAc(k.id)} aria-label={`${k.baslik}: kaldığı yerden aç`} title="Kaldığı yerden aç"
              style={{ width: `${Math.round(42 * mo)}px`, flexShrink: 0, padding: 0, background: "transparent", border: "none", cursor: "pointer", color: theme.textSecondary, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ArrowRight size={Math.round(16 * mo)} />
            </button>
          )}
        </div>
        {acik && (agac ? (
          <div style={{ paddingLeft: `${Math.round(10 * mo)}px` }}>
            <FihristAgaci theme={theme} olcek={mo} dugumler={agac} yol={okunan ? yol : null} onGit={(d) => onGit(k.id, d)}
              acikMi={(d) => acikMi(`${k.id}:${d.idx}`, okunan && yol.includes(d.idx))}
              cevir={(d) => { const a = `${k.id}:${d.idx}`; ACIKLIK.set(a, !acikMi(a, okunan && yol.includes(d.idx))); ciz() }} />
          </div>
        ) : hata[k.id] ? (
          <div style={bilgi}>Fihrist alınamadı; internet bağlantısı gerekebilir.{" "}
            <button onClick={() => setHata(({ [k.id]: _, ...h }) => h)} style={{ background: "none", border: "none", padding: 0, color: theme.accent, font: "inherit", fontWeight: 600, cursor: "pointer" }}>Yeniden dene</button>
          </div>
        ) : <div style={bilgi}>Fihrist alınıyor…</div>)}
      </div>
    )
  })
}
