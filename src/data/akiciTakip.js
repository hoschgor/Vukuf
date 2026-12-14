/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — AKICI TAKİP (Kur'ân ekranı, okunan âyetin sesine göre sürekli kaydırma)
   src/data/akiciTakip.js

   Sayfanın konumu her karede çalan sesin zamanından hesaplanır (hız değil, konum):
     ilerleme = çalan saniye / âyetin süresi
     âyetin başı karşılama çizgisinde başlar; âyet okundukça satır satır yukarı kayar ve âyet
     bittiğinde SONRAKİ âyetin başı aynı çizgiye gelmiş olur → âyet geçişinde ayrı kaydırma yok.
   • Ses durur / takılır / yavaşlarsa kaydırma da bekler; hız ayarı kendiliğinden izlenir.
   • İlerleme âyet içinde geri gitmez (erken geçişte sıradaki ses bir an önce başlıyor).
   • Süre bilinmiyorsa (bazı akışlarda duration = Infinity) son âyetlerden öğrenilen
     "saniyede kaç px" ile tahmin edilir; âyet bitmeden sonrakinin başına varılmaz.
   • Okunan yer çizgiden çok uzaksa bir kez yumuşakça yetişir, sonra sürekli takip.
   bas: âyetin başını gösteren öğe (önceki âyetin rozeti / sûre başlığı)
   sonraki: sonraki âyetin başını gösteren öğe (bu âyetin rozeti / sonraki sûre başlığı)
   ═══════════════════════════════════════════════════════════════════════════ */
import { kendiKaydirdi } from "./kendiKaydirma"
import { yumusakKaydir } from "./odak"

let pxSaniye = 0          // son âyetlerden öğrenilen ortalama kayma hızı (süre bilinmeyince)

/* KARŞILAMA YERİ: akıcı takipte âyet, normal takibin karşılama çizgisinden bu kadar (ekran
   oranı) aşağıda karşılanır — sürekli kaydırmada çok yukarıda karşılanan âyet okuma dikkatini
   bozuyordu; ekranın ortasına yakın bir yer amaçlandı. Karşılama ayarıyla birlikte kayar. */
export const AKICI_EK = 0.22
export const akiciCizgi = (oran) => Math.min(0.55, oran + AKICI_EK)

/* yumusatma: hedefe yaklaşma süresi (ms). Büyüdükçe hareket daha ağır ve yumuşak olur;
   âyet geçişindeki hız değişimi de o kadar yayılır. */
export function akiciTakip({ kap, bas, sonraki, sesZamani, oran, yumusatma = 650 }) {
  if (!kap || !bas || !sonraki || !sesZamani) return () => {}
  let id = 0, yetisme = null, yetisiyor = 0, onceki = performance.now(), konum = kap.scrollTop, pEn = 0
  let bilinenSure = 0, sonYol = 0
  const adim = (an) => {
    id = requestAnimationFrame(adim)
    const dt = Math.min(100, an - onceki); onceki = an
    // Yetişme sürerken bekle (dokunuşla kesilirse en geç 2,5 sn sonra takip sürer)
    if (yetisiyor && an - yetisiyor < 2500) return
    yetisiyor = 0
    const z = sesZamani()
    if (!z || z.duruyor) return
    const kr = kap.getBoundingClientRect(), H = kap.clientHeight
    const basTop = bas.getBoundingClientRect().top
    const yol = Math.max(0, sonraki.getBoundingClientRect().top - basTop)
    sonYol = yol
    let p
    if (z.d > 0 && isFinite(z.d)) { p = z.t / z.d; bilinenSure = z.d }
    else if (pxSaniye > 0 && yol > 0) p = Math.min(0.97, (z.t * pxSaniye) / yol)
    else p = 0
    pEn = Math.max(pEn, Math.max(0, Math.min(1, p)))
    const cizgi = oran * H
    const enFazla = Math.max(0, kap.scrollHeight - kap.clientHeight)
    const hedef = Math.max(0, Math.min(enFazla, kap.scrollTop + (basTop - kr.top) - cizgi + pEn * yol))
    // Biz yazmadıysak (tarayıcı düzeltmesi, sayfa yüklenmesi) güncel konumdan devam
    if (Math.abs(kap.scrollTop - konum) > 2) konum = kap.scrollTop
    const fark = hedef - konum
    if (Math.abs(fark) > H * 0.35) {
      yetisiyor = an
      yetisme = yumusakKaydir(kap, hedef, { bitti: () => { yetisiyor = 0; konum = kap.scrollTop } })
      return
    }
    if (Math.abs(fark) < 0.2) return
    konum += fark * (1 - Math.exp(-dt / yumusatma))
    kap.scrollTop = konum
    kendiKaydirdi()
  }
  id = requestAnimationFrame(adim)
  return () => {
    cancelAnimationFrame(id)
    if (yetisme) yetisme()
    // Süresi bilinen âyetten kayma hızını öğren (süresi bilinmeyen akışlar için)
    if (bilinenSure > 0 && sonYol > 0) pxSaniye = pxSaniye ? pxSaniye * 0.7 + (sonYol / bilinenSure) * 0.3 : sonYol / bilinenSure
  }
}
