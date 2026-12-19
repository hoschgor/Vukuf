/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
import { useEffect } from "react"

// ════════════════════════════════════════════════════════════════
// PANEL KAYDIRMA KİLİDİ
//
// Bir menü/panel açıkken mobilde parmakla kaydırınca ARKADAKİ SAYFA kımıldıyordu
// (lastik gibi gerilip geri geliyordu). Arka taraf HİÇ kımıldamasın amaçladık.
// 19 Aralık 2026: panelin "burası kaymıyor" sarsıntısı kaldırıldı — gereksiz bulundu ve
// kitap düzenindeki sayfalar arası geçiş animasyonunu bozuyordu.
//
// Nasıl çalışır:
//  • Belge düzeyinde tek bir touchmove dinleyicisi kurulur (passive: false) — YALNIZ DOM'da
//    açık bir panel varken (14 Aralık 2026). Belgede beklemeyen (passive: false) bir touchmove
//    dinleyicisi varken iOS her parmak hareketinde ana iş parçacığını beklemek zorunda kalıyor;
//    sayfalar çizilirken kaydırma parmak durmaya yaklaşınca başlıyordu ("kasıyor" durumu).
//    Panel varlığı DOM değişimlerinden (kare başına bir kez) izlenir.
//  • Panel varsa: dokunulan yerin PANEL İÇİNDEKİ kaydırılabilir bir kutusu varsa
//    (ör. uzun ayar listesi) dokunmaya karışılmaz; yoksa olay iptal edilir (arka sayfa
//    kımıldamaz).
//  • Yukarı yürüyüş panelin sınırında durur → panelin dışındaki okuma konteyneri
//    "kaydırılabilir" sayılıp arka sayfanın kaymasına izin verilmez.
//
// Panel kutularının sınıfı: .vukuf-panel (KuranOkuma + ortak bileşenler) veya
// .okuma-panel (OkumaEkrani'de zaten vardı).
// ════════════════════════════════════════════════════════════════

const PANEL_SECICI = ".vukuf-panel, .okuma-panel"
const STIL_ID = "vukuf-panel-kilit-stil"

function stiliKur() {
  if (typeof document === "undefined" || document.getElementById(STIL_ID)) return
  const s = document.createElement("style")
  s.id = STIL_ID
  // Panel İÇİNDEKİ her kaydırılabilir kutu, sonuna gelince kaydırmayı arka sayfaya
  // ZİNCİRLEMESİN. Tek yerden verilir; her panele ayrı ayrı yazmaya gerek kalmaz.
  s.textContent = `.vukuf-panel,.okuma-panel,.vukuf-panel *,.okuma-panel *{overscroll-behavior:contain}`
  document.head.appendChild(s)
}

// Dokunulan noktadan yukarı yürü: panelin İÇİNDE gerçekten kaydırılabilir bir kutu var mı?
function panelIcindeKaydirilabilir(el) {
  let n = el
  while (n && n !== document.body) {
    if (n.scrollHeight > n.clientHeight + 2) {
      const ov = getComputedStyle(n).overflowY
      if (ov === "auto" || ov === "scroll") return true
    }
    // Yana kayan şeritler (ör. Yazı panelinin sekme çubuğu) de parmakla kaysın (20 Aralık 2026)
    if (n.scrollWidth > n.clientWidth + 2) {
      const ox = getComputedStyle(n).overflowX
      if (ox === "auto" || ox === "scroll") return true
    }
    // Panel sınırına geldik: dışarısı (okuma konteyneri) sayılmaz
    if (n.classList && (n.classList.contains("vukuf-panel") || n.classList.contains("okuma-panel"))) return false
    n = n.parentElement
  }
  return false
}

export default function usePanelKilidi() {
  useEffect(() => {
    stiliKur()
    const dokunHareket = (e) => {
      if (!document.querySelector(PANEL_SECICI)) return   // açık panel yok → karışma
      const t = e.target
      // Kendi dokunma işini yapan öğelere KARIŞMA: kaydırıcılar (range/color), metin
      // girişleri ve sürükle-bırak listeleri. Aksi hâlde slider çekilemez, sıralama bozulur.
      if (t && t.closest && t.closest("input, textarea, select, [data-panel-surukle]")) return
      if (panelIcindeKaydirilabilir(t)) return            // panelin kendi listesi kaysın
      if (e.cancelable) e.preventDefault()               // arka sayfa HİÇ kımıldamasın
    }
    let bagli = false, bekliyor = false
    const guncelle = () => {
      bekliyor = false
      const var_ = !!document.querySelector(PANEL_SECICI)
      if (var_ && !bagli) { document.addEventListener("touchmove", dokunHareket, { passive: false }); bagli = true }
      else if (!var_ && bagli) { document.removeEventListener("touchmove", dokunHareket); bagli = false }
    }
    let mo = null
    try {
      mo = new MutationObserver(() => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(guncelle) } })
      mo.observe(document.body, { childList: true, subtree: true })
    } catch { /* yoksay */ }
    guncelle()
    return () => {
      try { mo && mo.disconnect() } catch { /* yoksay */ }
      if (bagli) document.removeEventListener("touchmove", dokunHareket)
    }
  }, [])
}
