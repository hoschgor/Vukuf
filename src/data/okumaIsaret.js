/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — ESER METNİNDE SATIR İŞARETİ (sesli okuma cümlesi, arama / köprü vurgusu)
   src/data/okumaIsaret.js

   • satirKutulari: işaretlenecek metnin SATIR kutuları. Kelime altı anlamlar ve ölçü kopyaları
     ([data-secim-disi]) sayılmaz; yoksa satır kutuları aşağı uzayıp üst üste biniyordu.
     Her satır için dalUst: alt çizgi yerine çizilen dalın başlayacağı yer (taban çizgisinin hemen altı).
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
  // Dal, yazının taban çizgisinin hemen altında. Metin kutusunun altı yazı tipinin alt payıyla
  // (font descent) birlikte geliyor; bazı yazı tiplerinde bu pay büyük, dal satırdan kopuk
  // duruyordu. Taban çizgisi = kutu altı − yazı tipinin alt payı (canvas ölçümü).
  const { pay, fs } = altPayOlc(kok)
  for (const g of satirlar) g.dalUst = Math.min(g.bottom - 1, g.bottom - pay + fs * 0.1)
  return satirlar
}

const payBellek = new Map()
function altPayOlc(kok) {
  const st = getComputedStyle(kok)
  const fs = parseFloat(st.fontSize) || 18
  const font = `${st.fontStyle} ${st.fontWeight} ${fs}px ${st.fontFamily}`
  if (payBellek.has(font)) return { pay: payBellek.get(font), fs }
  let pay = fs * 0.25
  try {
    const c = document.createElement("canvas").getContext("2d")
    c.font = font
    const m = c.measureText("Hgy")
    if (m.fontBoundingBoxDescent > 0) pay = m.fontBoundingBoxDescent
  } catch { /* yoksay */ }
  // Yazı tipi henüz yüklenmediyse ölçüm yedek yazı tipine ait olabilir: yalnız yüklüyse saklanır
  try { if (!document.fonts || document.fonts.check(`${fs}px ${st.fontFamily}`)) payBellek.set(font, pay) } catch { payBellek.set(font, pay) }
  return { pay, fs }
}

/** Yazı boyutuna göre dal boyu (px) */
export const dalBoyu = (yaziPx) => Math.max(8, Math.round((yaziPx || 18) * 0.36))

/** Dal şeridinin arka plan değeri (yatay tekrar) */
export function dalArkaPlan(theme, boy, { cesit = 0, hareket = false } = {}) {
  const uri = dalSeridi(theme.ayetNoRengi || theme.accent, theme.background, theme.text, cesit, hareket)
  return `url("${uri}") left 0 top 0 / ${Math.round(boy * DAL_ORAN)}px ${boy}px repeat-x`
}
