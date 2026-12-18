/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* İNDİRİLEBİLİR ÖĞELER (18 Aralık 2026) — eserlerin içinde kullanılan, isteğe bağlı inen
   sesler tek yerde: indirme durumu, boyut, indir / sil. Kâri sesleri "Sesler"de kalıyor.
   İndirme durumu modül düzeyinde tutuluyor: panel kapatılıp açılınca ilerleme kaybolmasın
   amaçladık (indirme panelden bağımsız sürüyor). Ses motoru iki seste ortak; tek ses
   silinince motor kalıyor, "Tümünü sil" motoru da siliyor. */
import { useEffect, useState, useSyncExternalStore } from "react"
import { Download, Trash2, Check, Loader, AudioLines, Languages, X } from "lucide-react"
import { DalSarma } from "./HoverSus"

const sesModulu = () => import("../data/vukufSes")

export const OGELER = [
  { grup: "antalia", ad: "Antalia", alt: "Türkçe sesli okuma", ikon: AudioLines,
    aciklama: "Eserlerde sesli okumayı cihazın kendi sesi yerine daha doğal bir sesle yapar." },
  { grup: "ar", ad: "Kerîm", alt: "Arapça ibareler", ikon: Languages,
    aciklama: "Sesli okumada kaynağı bilinmeyen Arapça ibareleri okur; harekeli metinde daha doğrudur." },
]

// ── Ortak indirme durumu ──────────────────────────────────────────────────
let durum = {}            // grup → { oran, ad } | { hata, ayrinti }
const dinleyiciler = new Set()
const iptaller = {}
const yay = () => dinleyiciler.forEach(f => f())
const durumYaz = (grup, d) => { durum = { ...durum, [grup]: d }; yay() }
const abone = (f) => { dinleyiciler.add(f); return () => dinleyiciler.delete(f) }
const anlik = () => durum

export async function ogeIndir(grup, bitti) {
  if (durum[grup] && !durum[grup].hata) return
  const k = new AbortController()
  iptaller[grup] = k
  durumYaz(grup, { oran: 0, ad: "" })
  try {
    const m = await sesModulu()
    await m.indir((p) => durumYaz(grup, { oran: p.oran, ad: p.ad }), k.signal, grup)
    durumYaz(grup, null)
  } catch (e) {
    durumYaz(grup, k.signal.aborted ? null : { hata: true, ayrinti: e?.message || "" })
  } finally {
    delete iptaller[grup]
    bitti?.()
  }
}
const ogeIptal = (grup) => iptaller[grup]?.abort()

const mbYaz = (mb) => (mb == null ? "" : mb >= 1 ? `${Math.round(mb)} MB` : "1 MB'tan az")

export default function IndirilebilirOgeler({ theme, onDegis }) {
  const indirmeler = useSyncExternalStore(abone, anlik, anlik)
  const [hazir, setHazir] = useState({})       // grup → true/false (null: bilinmiyor)
  const [eksik, setEksik] = useState({})       // grup → eksik MB
  const [tik, setTik] = useState(0)
  const [silOnay, setSilOnay] = useState(null) // grup | "hepsi"

  useEffect(() => {
    let iptal = false
    sesModulu().then(async m => {
      const h = {}, e = {}
      for (const o of OGELER) {
        h[o.grup] = await m.indirilmisMi(o.grup)
        if (!h[o.grup]) e[o.grup] = await m.eksikMb(o.grup)
      }
      if (!iptal) { setHazir(h); setEksik(e) }
    }).catch(() => {})
    return () => { iptal = true }
  }, [tik])

  const tazele = () => { setTik(t => t + 1); onDegis?.() }
  const sil = async (grup) => {
    setSilOnay(null)
    const m = await sesModulu()
    await m.sil(grup === "hepsi" ? undefined : grup)
    tazele()
  }

  const herhangiHazir = OGELER.some(o => hazir[o.grup])
  const kucukDugme = (yazi, Ikon, tikla, vurgulu, dal) => (
    <button onClick={tikla} style={{
      display: "inline-flex", alignItems: "center", gap: "5px", flexShrink: 0,
      padding: "6px 11px", borderRadius: "999px", fontSize: "12px", fontFamily: "inherit", cursor: "pointer",
      border: `1px solid ${vurgulu ? `${theme.accent}66` : theme.border}`,
      background: vurgulu ? `${theme.accent}14` : "transparent",
      color: vurgulu ? theme.accent : theme.textSecondary,
    }}>{Ikon && <Ikon size={13} />}{yazi}{dal && <DalSarma renk={theme.accent} pay={3} sure={650} />}</button>
  )

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ fontSize: "12px", color: theme.textSecondary, lineHeight: 1.55, margin: "0 2px" }}>
        Eserlerin içinde kullanılan sesler bir kez indirilir, sonra internetsiz çalışır.
        Kâri sesleri Sesler bölümünde.
      </div>

      {OGELER.map(o => {
        const d = indirmeler[o.grup]
        const iniyor = d && !d.hata
        const h = hazir[o.grup]
        const Ikon = o.ikon
        return (
          <div key={o.grup} style={{
            border: `1px solid ${h ? `${theme.accent}44` : theme.border}`, borderRadius: "12px",
            padding: "11px 12px", background: theme.background,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span aria-hidden="true" style={{
                width: "30px", height: "30px", borderRadius: "9px", flexShrink: 0,
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                background: `${theme.accent}14`, color: theme.accent,
              }}><Ikon size={15} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: "13.5px", color: theme.text }}>
                  {o.ad} <span style={{ fontSize: "11.5px", color: theme.textSecondary }}>· {o.alt}</span>
                </div>
                <div style={{ fontSize: "11.5px", color: h ? theme.accent : theme.textSecondary, marginTop: "2px", display: "flex", alignItems: "center", gap: "4px" }}>
                  {h == null ? "Denetleniyor…"
                    : h ? <><Check size={12} /> Cihazda</>
                    : iniyor ? `İniyor · %${Math.round(d.oran * 100)}`
                    : `İndirilmedi · yaklaşık ${mbYaz(eksik[o.grup])}`}
                </div>
              </div>
              {h === false && !iniyor && kucukDugme("İndir", Download, () => ogeIndir(o.grup, tazele), true, true)}
              {iniyor && kucukDugme("Durdur", X, () => ogeIptal(o.grup))}
              {h && silOnay !== o.grup && kucukDugme("Sil", Trash2, () => setSilOnay(o.grup))}
            </div>

            <div style={{ fontSize: "11.5px", color: theme.textSecondary, lineHeight: 1.5, marginTop: "7px" }}>{o.aciklama}</div>

            {iniyor && (
              <div style={{ marginTop: "8px" }}>
                <div style={{ height: "6px", borderRadius: "3px", overflow: "hidden", background: `${theme.accent}20` }}>
                  <div style={{ height: "100%", width: `${Math.round(d.oran * 100)}%`, background: theme.accent, transition: "width .2s ease" }} />
                </div>
                <div style={{ fontSize: "11px", color: theme.textSecondary, marginTop: "4px", display: "flex", alignItems: "center", gap: "5px" }}>
                  <Loader size={11} className="vukuf-don" /> {d.ad || "Hazırlanıyor"} · bu panel kapatılabilir
                </div>
              </div>
            )}
            {d?.hata && (
              <div style={{ marginTop: "8px", fontSize: "11.5px", color: theme.text, lineHeight: 1.5 }}>
                İndirme tamamlanamadı; bağlantı denetlenip yeniden denenebilir.
                {d.ayrinti && <span style={{ display: "block", color: theme.textSecondary, marginTop: "3px", wordBreak: "break-word" }}>Ayrıntı: {d.ayrinti}</span>}
              </div>
            )}
            {silOnay === o.grup && (
              <div style={{ marginTop: "9px", display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <span style={{ flex: 1, fontSize: "12px", color: theme.text }}>{o.ad} sesi silinsin mi?</span>
                {kucukDugme("Vazgeç", null, () => setSilOnay(null))}
                {kucukDugme("Sil", Trash2, () => sil(o.grup), true)}
              </div>
            )}
          </div>
        )
      })}

      {herhangiHazir && (
        silOnay === "hepsi" ? (
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", margin: "2px 2px 0" }}>
            <span style={{ flex: 1, fontSize: "12px", color: theme.text }}>Sesler ve ortak ses motoru silinsin mi?</span>
            {kucukDugme("Vazgeç", null, () => setSilOnay(null))}
            {kucukDugme("Tümünü sil", Trash2, () => sil("hepsi"), true)}
          </div>
        ) : (
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            {kucukDugme("Tümünü sil (ses motoru dahil)", Trash2, () => setSilOnay("hepsi"))}
          </div>
        )
      )}
      <style>{`@keyframes vukuf-don { to { transform: rotate(360deg) } } .vukuf-don { animation: vukuf-don 1s linear infinite }`}</style>
    </div>
  )
}
