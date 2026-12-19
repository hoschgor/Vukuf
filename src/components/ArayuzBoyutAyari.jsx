/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ARAYÜZ BOYUTU (20 Aralık 2026) — Yazı panelinin "Arayüz" sekmesi; iki okuma ekranında ortak.
   Arayüz (bar, menü, kaydırma menüsü) ve alt bilgi şeridi ayrı ayrı ayarlanır: şerit kayıt
   yoksa arayüzü izler (data/arayuzOlcegi.js). Değerler Ayarlar → Düğme boyutu ile ortaktır. */
import { useBarOlcegi, useBilgiOlcegi, useOlcekAyari, OLCEK_EN_AZ, OLCEK_EN_COK } from "../data/arayuzOlcegi"
import { Kaydirici } from "./AyarSekmeleri"

export default function ArayuzBoyutAyari({ theme, bilgiSeridi = true }) {
  const [bar, setBar] = useBarOlcegi()
  const [bilgi, setBilgi] = useBilgiOlcegi()
  const bilgiAyar = useOlcekAyari("bilgi")
  const yuzde = (v) => `${Math.round(v * 100)}%`
  const cip = {
    padding: "5px 10px", borderRadius: "999px", fontSize: "11px", fontFamily: "inherit", cursor: "pointer",
    border: `1px solid ${theme.border}`, background: "transparent", color: theme.textSecondary,
  }
  return (
    <div>
      <Kaydirici theme={theme} etiket="ARAYÜZ BOYUTU" deger={bar} gosterim={yuzde}
        min={OLCEK_EN_AZ} max={OLCEK_EN_COK} step={0.05} onChange={setBar} />
      <div style={{ fontSize: "10.5px", color: theme.textSecondary, lineHeight: 1.45, margin: "0 2px 6px" }}>
        Bar, menü ve kaydırma menüsünü birlikte büyütür ya da küçültür.
      </div>
      {bilgiSeridi && (<>
        <Kaydirici theme={theme} etiket="ALT BİLGİ ŞERİDİ" deger={bilgi} gosterim={(v) => `${yuzde(v)}${bilgiAyar.oto ? " · arayüzle" : ""}`}
          min={OLCEK_EN_AZ} max={OLCEK_EN_COK} step={0.05} onChange={setBilgi} />
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", margin: "0 2px" }}>
          <span style={{ flex: 1, minWidth: "140px", fontSize: "10.5px", color: theme.textSecondary, lineHeight: 1.45 }}>
            Menü düzeninde ekranın altındaki bilgi şeridi (sayfa, kısım, süre). {bilgiAyar.oto ? "Şu an arayüz boyutunu izliyor." : "Arayüzden ayrı ayarlandı."}
          </span>
          {!bilgiAyar.oto && <button onClick={() => setBilgi(null)} style={cip}>Arayüzle aynı olsun</button>}
        </div>
      </>)}
    </div>
  )
}
