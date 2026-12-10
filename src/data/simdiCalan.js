/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — "ŞİMDİ ÇALAN" KAYDINI BIRAKMA
   src/data/simdiCalan.js

   iPhone'da ana ekrana eklenmiş birden fazla web uygulaması varken, ses durduktan sonra
   kilit ekranında / Denetim Merkezi'nde kalan "Şimdi Çalan" kartı başka bir web uygulamasını
   açabiliyor (iOS hatası; bütün ana ekran uygulamaları aynı sistem kabuğunda çalışıyor).
   Ses tamamen durunca kart kalmasın diye: <audio> kaynağı gerçekten boşaltılır
   (src = "" sayfanın kendi adresini yüklemeye çalışıyordu, oturum açık kalıyordu) ve
   Media Session bilgisi silinir. Eylem işleyicilerine dokunulmaz (bir sonraki çalmada gerekli).
   ═══════════════════════════════════════════════════════════════════════════ */
export function sesOgesiniBosalt(a) {
  if (!a) return
  try { a.pause() } catch { /* yoksay */ }
  try { a.removeAttribute("src"); a.load() } catch { /* yoksay */ }
}

export function simdiCalanBirak(...ogeler) {
  for (const a of ogeler) sesOgesiniBosalt(a)
  try {
    if (typeof navigator !== "undefined" && "mediaSession" in navigator) {
      navigator.mediaSession.metadata = null
      navigator.mediaSession.playbackState = "none"
    }
  } catch { /* yoksay */ }
}
