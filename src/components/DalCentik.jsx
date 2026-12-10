/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — DAL ÇENTİK
   src/components/DalCentik.jsx

   Vurgulu öğenin (okunan âyet / paragraf, seçili satır, etkin menü) sol kenarındaki düz
   çizgi yerine minik dikey dal: okunan âyetin alt dalıyla aynı desen ve renk dili
   (rozet dalı rengi), uçları yumuşakça silinir. "Dallar hafifçe salınsın" ayarına uyar.
   Kap `position: relative` olmalı; dal kabın sol kenarında, üstten alta uzanır.
   ═══════════════════════════════════════════════════════════════════════════ */

import { useApp } from "../AppContext"
import { dalDikey, DAL_ORAN, DAL_CESIT } from "../data/okunanDal"
import { useOkunanGorunum } from "../data/okunanGorunum"

/** renk: yoksa âyet no rengi · gorunur: false iken saydam (geçişli) · en: px
    tohum: aynı ekranda dallar birbirinin tıpkısı olmasın diye çeşit seçimi */
export default function DalCentik({ renk, gorunur = true, en = 12, sol = 1, ust = 6, alt = 6, tohum = 0, style }) {
  const { theme } = useApp()
  const { hareket } = useOkunanGorunum()
  const r = renk || theme.ayetNoRengi || theme.accent
  const cesit = Math.abs(Math.round(tohum)) % DAL_CESIT
  const url = dalDikey(r, theme.background, theme.text, cesit, !!hareket && gorunur)
  const boy = Math.round(en * DAL_ORAN)
  const silik = "linear-gradient(transparent, #000 min(14px, 28%), #000 calc(100% - min(14px, 28%)), transparent)"
  return (
    <span aria-hidden="true" data-secim-disi="" style={{
      position: "absolute", left: `${sol}px`, top: `${ust}px`, bottom: `${alt}px`, width: `${en}px`,
      pointerEvents: "none", userSelect: "none",
      background: `url("${url}") center top / ${en}px ${boy}px repeat-y`,
      WebkitMaskImage: silik, maskImage: silik,
      opacity: gorunur ? 1 : 0, transition: "opacity .8s ease",
      ...style,
    }} />
  )
}

/** Metin anahtarından küçük bir sayı (DalCentik tohumu) */
export const dalTohum = (s) => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) | 0; return h }
