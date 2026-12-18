/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ÇEKMECE OKU (14 Aralık 2026) — açılıp kapanan bölümlerin oku. Açıkken vurgu renginde ve
   yuvarlak bir zeminle sarılı: bölümü kapatmak için dokunulacak yer kolayca bulunsun amaçlandı.
   tur: "asagi" (kapalı ↓, açık ↑) · "sag" (kapalı →, açık ↓)
   Fareli cihazda kapalı ok gizli, satırın üzerine gelince satır aydınlanır (index.css .vk-cok). */
import { ChevronDown, ChevronRight } from "lucide-react"

export default function CekmeceOku({ acik, theme, boyut = 16, tur = "asagi", style }) {
  const Ikon = tur === "sag" ? ChevronRight : ChevronDown
  const donus = acik ? (tur === "sag" ? "rotate(90deg)" : "rotate(180deg)") : "none"
  const kutu = Math.round(boyut * 1.55)
  return (
    <span aria-hidden="true" className="vk-cok" data-acik={acik ? "1" : "0"} style={{
      width: `${kutu}px`, height: `${kutu}px`, borderRadius: "50%", flexShrink: 0,
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      background: acik ? `${theme.accent}1f` : "transparent",
      boxShadow: acik ? `inset 0 0 0 1px ${theme.accent}66` : "none",
      color: acik ? theme.accent : theme.textSecondary,
      transition: "background .2s ease, box-shadow .2s ease, color .2s ease",
      ...style,
    }}>
      <Ikon size={boyut} style={{ transition: "transform .2s ease", transform: donus }} />
    </span>
  )
}
