/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — UYGULAMANIN KENDİ KAYDIRMASI
   src/data/kendiKaydirma.js

   14 Aralık 2026 — okuma ekranı konumu korumak ya da hizalamak için scrollTop'a kendisi
   yazdığında da tarayıcı "scroll" olayı gönderiyor. Bilgi şeridi/menü bu olayları elle kaydırma
   sanıyordu: açılıştan sonraki yerleşme sürerken boş yere dokununca menü "sayfa akıyor"
   sayılıp açılmıyordu. Kendi yazımlarımız burada işaretlenir; dinleyiciler onları atlar.
   hassasKaydir: tam sayıya yuvarlanan scrollTop'un küsuratı biriktirilip sonraki yazıma
   eklenir (her düzeltmede yarım piksellik titreme birikmesin).
   ═══════════════════════════════════════════════════════════════════════════ */

let son = -1e9
export function kendiKaydirdi() { son = performance.now() }
export function kendiKaydirmaMi(ms = 150) { return performance.now() - son < ms }

const KALAN = new WeakMap()
export function hassasKaydir(el, d) {
  if (!el || !d) return 0
  const k = (KALAN.get(el) || 0) + d
  const once = el.scrollTop
  el.scrollTop = once + k
  const uygulanan = el.scrollTop - once
  const kalan = k - uygulanan
  KALAN.set(el, Math.abs(kalan) < 1 ? kalan : 0)
  kendiKaydirdi()
  return uygulanan
}
