/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — ANA MENÜNÜN YERİ VE SAYFA GEÇİŞİ (Ayarlar → Ana menü)
   src/components/SayfaMenusuAyari.jsx

   Seçenekler sırayla ve yalnız geçerli olduklarında görünür: menünün yeri → (yan menüde)
   görünüş → (önizlemeli yan menüde) sayfa seçilince → geçiş efekti. Her seçenekte küçük bir
   şema var; seçili olanın açıklaması grubun altında yazılır.
   ═══════════════════════════════════════════════════════════════════════════ */
import SecimSusu, { secimCerceve } from "./SecimSusu"
import { useSayfaMenusu, sayfaMenusuYaz } from "../data/sayfaMenusu"

/* Şemalar: 40×28 alanda menü (dolu) ve sayfa (çizgi) */
const Sema = ({ tur, renk }) => {
  const c = { fill: "none", stroke: renk, strokeWidth: 1.3, strokeLinejoin: "round", strokeLinecap: "round" }
  const dolu = { fill: renk, opacity: 0.28 }
  const satir = (x, y, w) => <path d={`M${x} ${y}h${w}`} {...c} strokeWidth={1} opacity={0.55} />
  const icerik = {
    yan: <><rect x="3" y="3" width="13" height="22" rx="2" {...dolu} />{satir(5, 8, 8)}{satir(5, 12, 7)}{satir(5, 16, 8)}<path d="M20 6l15-2v20l-15-2z" {...c} /></>,
    alt: <><rect x="4" y="19" width="32" height="6" rx="3" {...dolu} />{satir(8, 7, 24)}{satir(8, 11, 20)}{satir(8, 15, 22)}</>,
    sol: <><rect x="3" y="3" width="7" height="22" rx="3" {...dolu} />{satir(14, 8, 21)}{satir(14, 12, 17)}{satir(14, 16, 19)}</>,
    onizleme: <><rect x="3" y="3" width="13" height="22" rx="2" {...dolu} /><path d="M20 6l15-2v20l-15-2z" {...c} />{satir(23, 10, 9)}{satir(23, 14, 7)}</>,
    klasik: <><rect x="3" y="3" width="34" height="22" rx="2" {...c} opacity={0.5} /><rect x="3" y="3" width="17" height="22" rx="2" {...dolu} />{satir(6, 8, 10)}{satir(6, 12, 8)}{satir(6, 16, 10)}</>,
    acik: <><rect x="3" y="3" width="13" height="22" rx="2" {...dolu} /><path d="M20 6l15-2v20l-15-2z" {...c} /><path d="M6 13l3 3 5-6" {...c} /></>,
    kapan: <><rect x="3" y="3" width="8" height="22" rx="2" {...dolu} opacity={0.15} /><rect x="15" y="3" width="22" height="22" rx="2" {...c} /><path d="M10 14h-6m2.5-3l-3 3 3 3" {...c} /></>,
    hemen: <><rect x="9" y="3" width="28" height="22" rx="2" {...c} /><path d="M3 9l4 5-4 5" {...c} /><path d="M14 14h16" {...c} strokeWidth={1} opacity={0.55} /></>,
    cevir: <><rect x="5" y="4" width="30" height="20" rx="1.5" {...c} opacity={0.5} /><path d="M20 4c6 1 11 3 15 0v20c-4 3-9 1-15 0z" {...c} /><path d="M20 4v20" {...c} /></>,
    yigin: <><rect x="11" y="3" width="24" height="16" rx="2" {...c} opacity={0.4} /><rect x="8" y="6" width="24" height="16" rx="2" {...c} opacity={0.7} /><rect x="5" y="9" width="24" height="16" rx="2" {...c} /></>,
    yok: <><rect x="4" y="6" width="14" height="16" rx="2" {...c} /><rect x="22" y="6" width="14" height="16" rx="2" {...c} /><path d="M18.5 14h3" {...c} /></>,
  }[tur]
  return <svg width="40" height="28" viewBox="0 0 40 28" aria-hidden="true" style={{ display: "block", margin: "0 auto 4px" }}>{icerik}</svg>
}

const KONUMLAR = [
  ["yan", "Yan menü", "Üstteki menü düğmesiyle açılır."],
  ["alt", "Altta", "Sayfalar alttaki çubukta durur."],
  ["sol", "Solda", "Sayfalar soldaki çubukta durur."],
]
const STILLER = [
  ["onizleme", "Önizlemeli", "Sayfa küçülüp yanda eğik bir kart olarak görünür."],
  ["klasik", "Klasik", "Düz panel soldan gelir; sayfa yerinde kalır, sayfa seçilince menü kapanır."],
]
const SECINCE = [
  ["acik", "Açık kalsın", "Kart yeni sayfaya geçer, menü açık kalır; başka sayfalara da bakılabilir."],
  ["kapan", "Sonra kapansın", "Geçiş bitince menü kendiliğinden kapanır."],
  ["hemen", "Hemen kapansın", "Geçiş efekti beklenmeden menü kapanır, yeni sayfa açılır."],
]
const EFEKTLER = [
  ["cevir", "Sayfa çevirme", "Kitap yaprağı gibi: ileri giderken sağdan sola, geri giderken soldan sağa döner."],
  ["yigin", "Yığından", "Eski sayfa kenara kayar, yenisi arkadaki yığından gelir."],
  ["yok", "Efektsiz", "Sayfa animasyonsuz değişir."],
]

const ad = (liste, k) => liste.find(x => x[0] === k)?.[1] || ""
export const sayfaMenusuOzeti = (m) => {
  const yan = m.konum === "yan"
  const ikinci = yan && m.stil === "klasik" ? "klasik"
    : yan && m.secince === "hemen" ? "hemen kapanır"
    : ad(EFEKTLER, m.efekt).toLocaleLowerCase("tr")
  return `${ad(KONUMLAR, m.konum)} · ${ikinci}`
}

export default function SayfaMenusuAyari({ theme }) {
  const m = useSayfaMenusu()
  const yan = m.konum === "yan"
  const efektGecerli = !(yan && (m.stil === "klasik" || m.secince === "hemen"))

  const grup = (baslik, secenekler, alan, ek) => {
    const deger = m[alan]
    return (
      <div style={{ margin: "4px 4px 14px" }}>
        <div style={{ fontSize: "11px", letterSpacing: "1.2px", textTransform: "uppercase", color: theme.textSecondary, margin: "0 0 6px 2px" }}>{baslik}</div>
        <div role="radiogroup" aria-label={baslik} style={{ display: "flex", gap: "6px" }}>
          {secenekler.map(([k, etiket]) => {
            const sec = deger === k
            return (
              <button key={k} role="radio" aria-checked={sec} onClick={() => sayfaMenusuYaz({ [alan]: k })} style={{
                flex: "1 1 0", minWidth: 0, padding: "8px 4px 7px", borderRadius: "10px", fontFamily: "inherit", cursor: "pointer", textAlign: "center",
                border: `1px solid ${sec ? theme.accent : theme.border}`, background: sec ? `${theme.accent}14` : "transparent",
                ...secimCerceve(theme, sec),
              }}>
                <SecimSusu sec={sec} theme={theme} />
                <Sema tur={k} renk={sec ? theme.accent : theme.textSecondary} />
                <span style={{ display: "block", fontSize: "12px", fontWeight: sec ? 700 : 500, color: sec ? theme.accent : theme.text, lineHeight: 1.25 }}>{etiket}</span>
              </button>
            )
          })}
        </div>
        <div style={{ fontSize: "12px", color: theme.textSecondary, lineHeight: 1.5, margin: "6px 4px 0" }}>
          {secenekler.find(x => x[0] === deger)?.[2]}{ek ? " " + ek : ""}
        </div>
      </div>
    )
  }

  return (
    <>
      {grup("Menünün yeri", KONUMLAR, "konum", yan ? "" :
        `Sığmayan sayfalar için çubuğun içi kaydırılabilir; çubuk basılı tutulup sürüklenerek ${m.konum === "alt" ? "sola" : "alta"} taşınabilir.${m.konum === "alt" ? " Sayfada sola kaydırınca sonraki, sağa kaydırınca önceki sayfa açılır." : ""}`)}
      {yan && grup("Menü açılınca", STILLER, "stil")}
      {yan && m.stil === "onizleme" && grup("Sayfa seçilince", SECINCE, "secince")}
      {efektGecerli && grup("Geçiş efekti", EFEKTLER, "efekt")}
    </>
  )
}
