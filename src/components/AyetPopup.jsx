/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
import { useRef } from "react"
import { Play, Pause, X, ScanSearch } from "lucide-react"
import { useEkranIcinde, BALONCUK_MAX_BOY } from "../data/hooks/useEkranIcinde"

// onIncele (19 Aralık 2026): verilirse ortada "İncele" düğmesi — âyetin kelime / harf sayımı
export default function AyetPopup({ sure, ayetNo, meal, mealGizli = false, konum, player, theme, onKapat, onIncele = null }) {
  // KONUM ÖLÇÜLEREK (29 Eylül 2026) — yatayda baloncuğun başı ekran dışına
  // taşıyordu (bkz. useEkranIcinde). Kanca `return`'den ÖNCE olmalı.
  const kutuRef = useRef(null)
  const yer = useEkranIcinde(kutuRef, sure ? konum : null)

  if (!sure) return null

  
  const caliniyor =
    player?.durum === "caliyor" &&
    player?.aktifAyet?.sureNo === sure.id &&
    player?.aktifAyet?.ayetNo === ayetNo

  const duraklatildi =
    player?.durum === "duraklatildi" &&
    player?.aktifAyet?.sureNo === sure.id &&
    player?.aktifAyet?.ayetNo === ayetNo

  // Sure tamamı mı çalıyor (besmele butonundan başlatıldıysa)
  const sureCaliyor =
    player?.durum === "caliyor" &&
    player?.aktifAyet?.sureNo === sure.id

  // Eski tahmin (`asagiMi` hiç doğru olamıyordu → hep ekran boyunun %20'si
  // kadar yukarı) yalnız ölçümden önceki ilk hesap için; boyanmadan önce
  // useEkranIcinde gerçek yeri veriyor.
  const topDeger = yer ? yer.top : konum.y
  const leftDeger = yer ? yer.left : konum.x

  function sesTikla() {
    if (!player) return
    if (caliniyor) {
      player.duraklat()
    } else if (duraklatildi) {
      player.devamEt()
    } else {
      // Âyet sayısı da veriliyor: oynatıcı kuyruğa sûrenin tamamını koyup o
      // âyetten başlıyor, böylece ileri/geri düğmeleri çalışıyor.
      player.ayetCal(sure.id, ayetNo, sure.ayetSayisi)
    }
  }

  // Sure başından bu ayete kadar çal
  function sureyiCalTikla() {
    if (!player) return
    if (sureCaliyor) {
      player.duraklat()
    } else {
      player.sureCal(sure.id, sure.ayetSayisi, ayetNo)
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onKapat}
        style={{ position: "fixed", inset: 0, zIndex: 299 }}
      />


    

      {/* Popup kutusu */}
      <div ref={kutuRef} style={{
        position: "fixed",
        left: leftDeger,
        top: topDeger,
        maxHeight: BALONCUK_MAX_BOY,
        overflowY: "auto",
        zIndex: 300,
        background: theme.surface,
        border: `1px solid ${theme.border}`,
        borderRadius: "14px",
        padding: "14px 16px",
        maxWidth: "300px",
        minWidth: "220px",
        boxShadow: "0 4px 24px rgba(0,0,0,0.15)",
      }}>

        {/* Üst satır: sure · ayet + kapat */}
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "10px",
          gap: "8px",
        }}>
          <div>
            <span style={{
              fontSize: "13px",
              fontWeight: "600",
              color: theme.accent,
            }}>
              {sure.isim}
            </span>
            {ayetNo && (
              <span style={{ fontSize: "12px", color: theme.textSecondary, marginLeft: "6px" }}>
                {ayetNo}. Âyet
              </span>
            )}
          </div>
          <button
            onClick={onKapat}
            style={{
              background: "none", border: "none",
              cursor: "pointer", color: theme.textSecondary,
              display: "flex", padding: "2px", flexShrink: 0,
            }}
          >
            <X size={14} />
          </button>
        </div>

        {/* Meal — ayarlardan "Âyet meali" kapalıysa çizilmez (balon yine açılır) */}
        {!mealGizli && <div style={{
          fontSize: "13px",
          color: theme.text,
          lineHeight: "1.75",
          direction: "ltr",
          marginBottom: "12px",
          paddingBottom: "10px",
          borderBottom: `1px solid ${theme.border}`,
          whiteSpace: "pre-line",
        }}>
          {meal || (
            <span style={{ color: theme.textSecondary, fontStyle: "italic" }}>
              Bu âyet için meal henüz eklenmemiş.
            </span>
          )}
        </div>}

        {/* Alt: ses butonları */}
        {ayetNo && (
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "8px",
          }}>
          {/* Tek ayet dinle */}
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <button
              onClick={sesTikla}
              title={caliniyor ? "Duraklat" : "Bu âyeti dinle"}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                width: "28px", height: "28px", borderRadius: "50%",
                border: `1px solid ${theme.accent}40`,
                background: caliniyor ? theme.accent : `${theme.accent}18`,
                color: caliniyor ? "#fff" : theme.accent,
                cursor: "pointer", transition: "all 0.15s",
              }}
            >
              {caliniyor ? <Pause size={11} /> : <Play size={11} />}
            </button>
            <span style={{ fontSize: "11px", color: theme.textSecondary }}>
              Âyeti dinle
            </span>
          </div>

          {onIncele && (
            <button onClick={onIncele} title="Kelime ve harf sayımı" style={{
              display: "flex", alignItems: "center", gap: "4px", padding: "4px 9px", borderRadius: "999px",
              border: `1px solid ${theme.accent}40`, background: `${theme.accent}18`, color: theme.accent,
              fontSize: "11px", cursor: "pointer", fontFamily: "inherit",
            }}><ScanSearch size={11} /> İncele</button>
          )}

          {/* Bu ayetten sureyi çal */}
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ fontSize: "11px", color: theme.textSecondary }}>
              Buradan oku
            </span>
            <button
              onClick={sureyiCalTikla}
              title={sureCaliyor ? "Duraklat" : "Bu âyetten sureyi dinle"}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                width: "28px", height: "28px", borderRadius: "50%",
                border: `1px solid ${theme.accent}40`,
                background: sureCaliyor ? theme.accent : `${theme.accent}18`,
                color: sureCaliyor ? "#fff" : theme.accent,
                cursor: "pointer", transition: "all 0.15s",
              }}
            >
              {sureCaliyor ? <Pause size={11} /> : <Play size={11} />}
            </button>
          </div>
        </div>
        )}
      </div>
    </>
  )
}
