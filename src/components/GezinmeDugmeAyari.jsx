/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — GERİ DÖN / KÖPRÜ DÜĞMESİ AYARLARI (ortak içerik)
   src/components/GezinmeDugmeAyari.jsx

   Ana menü Ayarlar'ında ve iki okuma ekranının "Gezinme" çekmecesinde aynı içerik
   (ayarlar ortak: data/donusNoktalari.js, data/hapGorunum.js).
   ═══════════════════════════════════════════════════════════════════════════ */

import IosSwitch from "./IosSwitch"
import { useDonusAyari } from "../data/donusNoktalari"
import { useHapGorunum, hapGorunumYaz, KAYBOLMA_SURELERI } from "../data/hapGorunum"
import { hapKonumlariniSifirla } from "./DonusDugmesi"

function Satir({ theme, baslik, aciklama, acik, onDegis, yazi, altYazi, ic = false }) {
  return (
    <div onClick={() => onDegis(!acik)} role="button" aria-pressed={acik}
      style={{ display: "flex", alignItems: "center", gap: "12px", padding: ic ? "6px 4px 4px 14px" : "6px 4px", cursor: "pointer" }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: `${ic ? yazi - 1 : yazi}px`, color: theme.text }}>{baslik}</div>
        {aciklama && <div style={{ fontSize: `${altYazi}px`, color: theme.textSecondary, lineHeight: 1.45, marginTop: "2px" }}>{aciklama}</div>}
      </div>
      <IosSwitch acik={acik} theme={theme} boyut={ic ? 0.72 : 0.82} />
    </div>
  )
}

function SureSecici({ theme, deger, onSec, altYazi }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", padding: "2px 4px 6px 14px" }}>
      {KAYBOLMA_SURELERI.map(s => {
        const sec = s === deger
        return (
          <button key={s} onClick={() => onSec(s)} aria-pressed={sec}
            style={{
              padding: "4px 10px", borderRadius: "999px", fontFamily: "inherit", fontSize: `${altYazi + 0.5}px`, cursor: "pointer",
              border: `1px solid ${sec ? theme.accent : theme.border}`,
              background: sec ? `${theme.accent}18` : "transparent", color: sec ? theme.accent : theme.textSecondary, fontWeight: sec ? 700 : 500,
            }}>{s} sn</button>
        )
      })}
    </div>
  )
}

/** yazi / altYazi: satır ve açıklama yazı boyutu (px) */
export default function GezinmeDugmeAyari({ theme, yazi = 13, altYazi = 11 }) {
  const [donusAcik, setDonusAcik] = useDonusAyari()
  const g = useHapGorunum()
  const kaybolma = (tur) => (
    <>
      <Satir theme={theme} yazi={yazi} altYazi={altYazi} ic
        baslik="Kendiliğinden kaybolsun" acik={g[tur].sureli}
        aciklama={g[tur].sureli ? "Düğmenin rengi süre boyunca azalır, süre dolunca düğme kaybolur." : null}
        onDegis={(v) => hapGorunumYaz(tur, { sureli: v })} />
      {g[tur].sureli && <SureSecici theme={theme} altYazi={altYazi} deger={g[tur].sure} onSec={(s) => hapGorunumYaz(tur, { sure: s })} />}
    </>
  )
  return (
    <div>
      <Satir theme={theme} yazi={yazi} altYazi={altYazi} baslik="Geri dön düğmesi" acik={donusAcik} onDegis={setDonusAcik}
        aciklama={'Eser içinde başka bir yere gitmeden önce okuduğunuz yere "Geri dön" ile dönülür.'} />
      {donusAcik && kaybolma("geri")}
      <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "6px 4px" }} />
      <Satir theme={theme} yazi={yazi} altYazi={altYazi} baslik="Köprü düğmeleri" acik={g.kopru.acik} onDegis={(v) => hapGorunumYaz("kopru", { acik: v })}
        aciklama="Arama, Kayıtlar, Geçmiş ya da ana sayfadan bir yere gidilince oraya dönüş düğmesi gösterilir." />
      {g.kopru.acik && kaybolma("kopru")}
      <button onClick={hapKonumlariniSifirla} style={{
        margin: "8px 4px 2px", padding: 0, background: "none", border: "none", cursor: "pointer",
        fontSize: `${altYazi}px`, fontFamily: "inherit", color: theme.accent,
        textDecoration: "underline", textUnderlineOffset: "2px",
      }}>Düğme konumlarını sıfırla</button>
    </div>
  )
}
