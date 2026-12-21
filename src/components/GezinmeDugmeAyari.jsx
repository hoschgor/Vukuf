/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — GERİ DÖN / KÖPRÜ DÜĞMESİ AYARLARI (ortak içerik)
   src/components/GezinmeDugmeAyari.jsx

   Ana menü Ayarlar'ında ve iki okuma ekranının "Gezinme" çekmecesinde aynı içerik
   (ayarlar ortak: data/donusNoktalari.js, data/hapGorunum.js).
   ═══════════════════════════════════════════════════════════════════════════ */

import { CornerUpLeft, Waypoints } from "lucide-react"
import { useDonusAyari } from "../data/donusNoktalari"
import { useHapGorunum, hapGorunumYaz, KAYBOLMA_SURELERI } from "../data/hapGorunum"
import { hapKonumlariniSifirla } from "./DonusDugmesi"
import { AyarKarti, ElmasCizgi, HapOnizleme } from "./AyarKarti"

// Kaybolma: "Kalıcı" ya da süre — eskiden anahtar + süre hapları ayrı satırdı (21 Aralık 2026 tek çizgi)
const KAYBOLMA = [{ id: "kalici", ad: "Kalıcı" }, ...KAYBOLMA_SURELERI.map(s => ({ id: s, ad: `${s} sn` }))]

/** yazi / altYazi: satır ve açıklama yazı boyutu (px) */
export default function GezinmeDugmeAyari({ theme, yazi = 13, altYazi = 11 }) {
  const [donusAcik, setDonusAcik] = useDonusAyari()
  const g = useHapGorunum()
  const kaybolma = (tur) => (
    <ElmasCizgi theme={theme} etiket="KENDİLİĞİNDEN KAYBOLMA" yazi={altYazi}
      secenekler={KAYBOLMA} secili={g[tur].sureli ? g[tur].sure : "kalici"}
      onSec={(id) => hapGorunumYaz(tur, id === "kalici" ? { sureli: false } : { sureli: true, sure: id })} />
  )
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      <AyarKarti theme={theme} yazi={yazi} altYazi={altYazi} acik={donusAcik} onDegis={setDonusAcik}
        onizleme={<HapOnizleme theme={theme} Ikon={CornerUpLeft} />}
        baslik="Geri dön düğmesi" aciklama="Eser içinde gidilen yerden önceki okuma yerine döner.">
        {kaybolma("geri")}
      </AyarKarti>
      <AyarKarti theme={theme} yazi={yazi} altYazi={altYazi} acik={g.kopru.acik} onDegis={(v) => hapGorunumYaz("kopru", { acik: v })}
        onizleme={<HapOnizleme theme={theme} Ikon={Waypoints} />}
        baslik="Köprü düğmeleri" aciklama="Arama, Kayıtlar, Geçmiş ya da ana sayfadan gelinince oraya döner.">
        {kaybolma("kopru")}
      </AyarKarti>
      <button onClick={hapKonumlariniSifirla} style={{
        alignSelf: "flex-start", margin: "2px 4px 0", padding: 0, background: "none", border: "none", cursor: "pointer",
        fontSize: `${altYazi}px`, fontFamily: "inherit", color: theme.accent,
        textDecoration: "underline", textUnderlineOffset: "2px",
      }}>Düğme konumlarını sıfırla</button>
    </div>
  )
}
