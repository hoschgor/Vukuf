/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — DİYANET TV (Ekstralar → canlı yayın)
   src/components/DiyanetTvKarti.jsx

   14 Kasım 2026 — Ekstralar içinde Diyanet TV canlı yayını (resmî yerleştirme izni olan yoldan).

   KAYNAK: Diyanet TV'nin resmî sitesi (diyanet.tv/canli-izle) canlı yayını kendi YouTube
   kanalındaki (DiyanetTV · @diyanettv) yayından, YouTube oynatıcısı gömerek veriyor. Burada
   da AYNI resmî yayın, AYNI yolla (YouTube'un gömme oynatıcısı) gösteriliyor — yayın
   kopyalanmıyor, başka bir sunucudan çekilmiyor. (IPTV listelerindeki .m3u8 adresleri resmî
   değil, kullanılmadı.) youtube-nocookie.com; oynatıcı "İzle"ye basılınca yüklenir.

   SÜREKLİ OYNATMA (14 Kasım 2026 — başka ekrana geçince küçük pencerede sürmesi amaçlandı): oynatıcının kendisi uygulama kökünde (data/diyanetTv.jsx +
   components/TvKatmani.jsx). Bu kart yalnız YER tutar: oynatıcı kart açıkken buranın tam
   üstüne oturur; kart kapanınca ya da başka ekrana geçilince köşede küçük pencerede sürer.
   Masaüstü Chrome/Edge'de "Ekran içinde ekran" ile ayrı, hep üstte kalan pencereye alınır.
   20 Aralık 2026 — bölüm "Canlı yayınlar" oldu: Diyanet TV, Kâbe ve Mescid-i Nebevî kanalları
   üstteki seçicide; kanallar data/diyanetTv.jsx TV_KANALLARI'nda.
   ═══════════════════════════════════════════════════════════════════════════ */

import { useCallback } from "react"
import SecimSusu, { secimCerceve } from "./SecimSusu"
import { Tv, Play, ExternalLink, RefreshCw, X, PictureInPicture2, Undo2 } from "lucide-react"
import { Kart, useBolum } from "./EkstraKart"
import { useDiyanetTv, pipDestekli, TV_KANALLARI } from "../data/diyanetTv"

export default function DiyanetTvKarti({ theme }) {
  const bolum = useBolum("tv")
  const ac = theme.accent
  const tv = useDiyanetTv()
  const acik = !!tv?.acik
  // Yer tutucu: oynatıcı katmanı bunun ölçüsünü alıp tam üstüne oturur
  const setYuva = tv?.setYuva
  const yuvaRef = useCallback((el) => { if (setYuva) setYuva(el) }, [setYuva])

  const k = tv?.kanalBilgi
  const ozet = acik ? `${k.ad} · ${tv.pip ? "ekran içinde ekranda oynuyor" : "canlı yayın açık"}` : "Diyanet TV · Kâbe · Mescid-i Nebevî"
  const kucukDugme = {
    display: "inline-flex", alignItems: "center", gap: "5px", padding: "6px 10px", borderRadius: "999px",
    border: `1px solid ${theme.border}`, background: "transparent", color: theme.textSecondary,
    fontFamily: "inherit", fontSize: "11.5px", cursor: "pointer", textDecoration: "none", whiteSpace: "nowrap",
  }
  if (!tv) return null

  return (
    <Kart theme={theme} Ikon={Tv} sus="tv" baslik="Canlı yayınlar" alt={k.ad} bolum={bolum} ozet={ozet}>
      {/* Kanal seçici — açıkken değiştirilirse yeni kanal hemen başlar */}
      <div role="tablist" style={{ display: "grid", gridTemplateColumns: `repeat(${TV_KANALLARI.length}, minmax(0, 1fr))`, gap: "6px", marginBottom: "10px" }}>
        {TV_KANALLARI.map(x => {
          const sec = x.id === tv.kanal
          return (
            <button key={x.id} role="tab" aria-selected={sec} onClick={() => tv.setKanal(x.id)}
              style={{
                minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1px", padding: "6px 4px", borderRadius: "10px",
                border: `1px solid ${theme.border}`, background: "transparent",
                color: sec ? ac : theme.text, fontFamily: "inherit", cursor: "pointer", whiteSpace: "nowrap", ...secimCerceve(theme, sec),
              }}>
              <SecimSusu sec={sec} theme={theme} yaricap={10} dal={false} />
              <span style={{ maxWidth: "100%", fontSize: "12.5px", lineHeight: 1.25, textAlign: "center", whiteSpace: "normal", fontWeight: sec ? 600 : 500 }}>{x.ad}</span>
              <span style={{ maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", fontSize: "10px", color: theme.textSecondary }}>{x.alt}</span>
            </button>
          )
        })}
      </div>
      <div ref={yuvaRef} style={{
        position: "relative", width: "100%", aspectRatio: "16 / 9", borderRadius: "12px", overflow: "hidden",
        background: "#0b0b0b", border: `1px solid ${theme.border}`,
      }}>
        {!acik && (
          <button onClick={tv.baslat} aria-label={`${k.ad} canlı yayınını izle`}
            style={{
              position: "absolute", inset: 0, width: "100%", height: "100%", border: "none", padding: 0, cursor: "pointer",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "10px",
              background: `radial-gradient(circle at 50% 45%, ${ac}55, #0b0b0b 70%)`, color: "#fff", fontFamily: "inherit",
            }}>
            <span style={{
              width: "58px", height: "58px", borderRadius: "50%", background: ac, display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 6px 20px rgba(0,0,0,0.35)",
            }}>
              <Play size={26} style={{ marginLeft: "3px" }} />
            </span>
            <span style={{ fontSize: "14px", fontWeight: 600, letterSpacing: "0.2px" }}>Canlı yayını izle</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "10px", letterSpacing: "0.08em", fontWeight: 700, color: "#ff8a80" }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#e53935" }} /> CANLI
            </span>
          </button>
        )}
        {acik && tv.pip && (
          <div style={{
            position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "10px",
            color: "#fff", textAlign: "center", padding: "12px",
          }}>
            <PictureInPicture2 size={28} color={ac} />
            <span style={{ fontSize: "13px", fontWeight: 600 }}>Yayın ekran içinde ekranda oynuyor</span>
            <button onClick={tv.pipKapat} style={{ ...kucukDugme, color: "#fff", borderColor: "rgba(255,255,255,0.35)" }}>
              <Undo2 size={13} /> Buraya geri al
            </button>
          </div>
        )}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px", marginTop: "10px" }}>
        {acik && (
          <button onClick={tv.kapat} style={kucukDugme} title="Yayını kapat">
            <X size={13} /> Kapat
          </button>
        )}
        {acik && !tv.pip && pipDestekli() && (
          <button onClick={tv.pipAc} style={{ ...kucukDugme, color: ac, borderColor: `${ac}66` }} title="Ayrı, hep üstte kalan pencerede oynat">
            <PictureInPicture2 size={13} /> Ekran içinde ekran
          </button>
        )}
        {k.video && (
          <button onClick={() => { tv.setKaynak(tv.kaynak === "video" ? "kanal" : "video"); if (!acik) tv.baslat() }} style={kucukDugme}
            title={tv.kaynak === "video" ? "Kanalın şu anki canlı yayınını aç" : "Önce açılan yayını aç"}>
            <RefreshCw size={13} /> {tv.kaynak === "video" ? "Açılmazsa: kanalın canlı yayını" : k.id === "diyanet" ? "Resmî sitedeki yayına dön" : "İlk yayına dön"}
          </button>
        )}
        <a href={k.site} target="_blank" rel="noopener noreferrer" style={kucukDugme} title={k.site.replace(/^https:\/\/(www\.)?/, "")}>
          <ExternalLink size={13} /> {k.siteAd}
        </a>
      </div>
      <div style={{ fontSize: "10.5px", color: theme.textSecondary, lineHeight: 1.45, margin: "8px 2px 0" }}>
        {k.id === "diyanet"
          ? "Yayın, Diyanet TV'nin resmî YouTube kanalından ve resmî sitesindeki gibi YouTube oynatıcısıyla gösterilir; başlayınca öbür sesler duraklar."
          : `Yayın, Suudi Arabistan yayın kurumunun YouTube'daki sürekli canlı yayınından (${k.id === "kabe" ? "Mescid-i Harâm, Mekke" : "Mescid-i Nebevî, Medine"}) YouTube oynatıcısıyla gösterilir; başlayınca öbür sesler duraklar. Kanal o an yayında değilse ya da yerleştirmeye izin vermiyorsa "${k.siteAd}" ile izlenebilir.`}
        Kart kapatıldığında ya da başka bir bölüme geçildiğinde yayın köşedeki küçük pencerede sürer.
        {pipDestekli() ? " \"Ekran içinde ekran\" ile başka bir uygulamaya geçildiğinde de üstte kalır." : " Telefon kilitlenince ya da uygulama arka plana alınınca YouTube yayını durdurur."}
      </div>
    </Kart>
  )
}
