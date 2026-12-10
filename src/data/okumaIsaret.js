/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — ESER METNİNDE SATIR İŞARETİ (sesli okuma cümlesi, arama / köprü vurgusu)
   src/data/okumaIsaret.js

   • satirKutulari: işaretlenecek metnin SATIR kutuları. Kelime altı anlamlar ve ölçü kopyaları
     ([data-secim-disi]) sayılmaz; yoksa satır kutuları aşağı uzayıp üst üste biniyordu.
     Her satır için dalUst: alt çizgi yerine çizilen dalın başlayacağı yer (satırın hemen altı).
   • Zemin, tek bir katmanda tam renkli kutularla çizilip KATMANIN opaklığı düşürülür:
     iki satırın kutusu üst üste gelse de renk koyulaşmaz.
   • Alt çizgi yerine mushaftaki okunan âyetin dalı (data/okunanDal.js).
   ═══════════════════════════════════════════════════════════════════════════ */
import { dalSeridi, DAL_ORAN } from "./okunanDal"

const disarida = (n) => n.parentElement && n.parentElement.closest("[data-secim-disi], sup")

/** kok: satır öğesi; aralik: Range (yoksa öğenin tamamı) → [{ top, bottom, left, right, dalUst }] */
export function satirKutulari(kok, aralik = null) {
  if (!kok) return []
  const rects = []
  const tw = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT)
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    if (!n.data.trim() || disarida(n)) continue
    if (aralik) { try { if (!aralik.intersectsNode(n)) continue } catch { continue } }
    const rg = document.createRange()
    rg.selectNodeContents(n)
    if (aralik) {
      if (n === aralik.startContainer) rg.setStart(n, aralik.startOffset)
      if (n === aralik.endContainer) rg.setEnd(n, aralik.endOffset)
    }
    for (const r of rg.getClientRects()) if (r.width > 0 && r.height > 0) rects.push(r)
  }
  // Aynı satırdaki parçalar tek kutu (kelime araları boş kalmasın)
  const satirlar = []
  for (const rc of rects) {
    const orta = rc.top + rc.height / 2
    const g = satirlar.find(x => orta > x.top && orta < x.bottom)
    if (!g) satirlar.push({ top: rc.top, bottom: rc.bottom, left: rc.left, right: rc.right })
    else { g.top = Math.min(g.top, rc.top); g.bottom = Math.max(g.bottom, rc.bottom); g.left = Math.min(g.left, rc.left); g.right = Math.max(g.right, rc.right) }
  }
  satirlar.sort((a, b) => a.top - b.top)
  // Dal, satırın hemen altında: kelime altı anlamlar satır aralığının alt yarısında kalır,
  // dal ondan önceki boşluğa oturur (vurgu katmanı yazının ve anlamların arkasında)
  for (const g of satirlar) g.dalUst = g.bottom - 1
  return satirlar
}

/** Yazı boyutuna göre dal boyu (px) */
export const dalBoyu = (yaziPx) => Math.max(8, Math.round((yaziPx || 18) * 0.36))

/** Dal şeridinin arka plan değeri (yatay tekrar) */
export function dalArkaPlan(theme, boy, { cesit = 0, hareket = false } = {}) {
  const uri = dalSeridi(theme.ayetNoRengi || theme.accent, theme.background, theme.text, cesit, hareket)
  return `url("${uri}") left 0 top 0 / ${Math.round(boy * DAL_ORAN)}px ${boy}px repeat-x`
}
