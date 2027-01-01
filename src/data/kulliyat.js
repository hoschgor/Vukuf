/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — RİSALE-İ NÛR KÜLLİYATI (eser listesi, fihristleri, eserler arası geçiş)
   src/data/kulliyat.js

   İçindekiler menüsündeki "Külliyat" seçeneği bunu kullanır. Eserler kitaplar.js'teki "Büyük Eserler"
   sırasıyladır. Bir eserin fihristi ilk açıldığında alınır, oturum boyunca bellekte kalır.
   ═══════════════════════════════════════════════════════════════════════════ */
import { kategoriler } from "./kitaplar"

export const KULLIYAT = (() => {
  const risale = kategoriler.find(k => k.id === "risale")
  return ((risale?.alimler || []).find(a => a.id === "buyuk-eserler")?.kitaplar || []).filter(k => k.dosya)
})()
export const kulliyattaMi = (id) => KULLIYAT.some(k => k.id === id)

/* Küçük kapaklar: on beş kapak tek dosyada, yan yana (asıl kapaklar 2,5–3 MB; listede onları çizmek telefonu yorar).
   Sıra dosyadaki sıradır; kapak eklenir ya da değişirse kulliyat-mini-2.webp yeniden üretilir (adı da değişmeli: eskisi telefonlarda saklı kalıyor). */
const MINI_SIRA = ["sozler", "mektubat", "lemalar", "sualar", "mesnevi-i-nuriye", "isaratul-icaz", "asa-yi-musa", "barla-lahikasi", "kastamonu-lahikasi", "emirdag-lahikasi", "iman-ve-kufur-muvazeneleri", "sikke-i-tasdik-i-gaybi", "muhakemat", "tarihce-i-hayat", "ilk-donem-eserleri"]
export function miniKapak(id) {
  const i = MINI_SIRA.indexOf(id)
  return i < 0 ? null : {
    backgroundImage: "url(/kitap-kapak/kulliyat-mini-2.webp)", backgroundSize: `${MINI_SIRA.length * 100}% 100%`,
    backgroundPosition: `${i / (MINI_SIRA.length - 1) * 100}% 0`, backgroundColor: "#5c0d0d",   // dosya gelene dek cilt rengi
  }
}

/** Düz içindekiler listesini seviyelere göre ağaca çevirir; idx = listedeki sıra */
export function icindekilerAgaci(list) {
  const kok = []
  const stack = []
  ;(list || []).forEach((item, idx) => {
    const node = { ...item, idx, cocuklar: [] }
    const sv = item.seviye || 1
    while (stack.length && stack[stack.length - 1].seviye >= sv) stack.pop()
    if (stack.length) stack[stack.length - 1].node.cocuklar.push(node)
    else kok.push(node)
    stack.push({ node, seviye: sv })
  })
  return kok
}
/** idx'li düğüme inen yol: kökten başlayan idx'ler, düğümün kendisi dahil (yoksa boş) */
export function fihristYolu(agac, idx) {
  for (const d of agac || []) {
    if (d.idx === idx) return [d.idx]
    if (d.cocuklar.length) { const y = fihristYolu(d.cocuklar, idx); if (y.length) return [d.idx, ...y] }
  }
  return []
}

const AGACLAR = new Map(), ISTEKLER = new Map()
/** Alınmış fihrist ağacı ya da undefined */
export const fihristHazir = (id) => AGACLAR.get(id)
/** Okunan eserin zaten elde olan ağacı: menü açılır açılmaz okunan yer bulunabilsin */
export const fihristKoy = (id, agac) => { if (!AGACLAR.has(id)) AGACLAR.set(id, agac) }
/** Eserin fihrist ağacını getirir; alınamazsa hata verir, sonraki çağrı yeniden dener */
export function fihristAl(id) {
  if (AGACLAR.has(id)) return Promise.resolve(AGACLAR.get(id))
  if (ISTEKLER.has(id)) return ISTEKLER.get(id)
  const kitap = KULLIYAT.find(k => k.id === id)
  const istek = fetch(`/bolumler/${kitap.dosya.replace(/-metin\.json$/, "-icindekiler.json")}`)
    .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json() })
    .then(l => { if (!Array.isArray(l)) throw new Error("biçim"); const a = icindekilerAgaci(l); AGACLAR.set(id, a); return a })
    .finally(() => ISTEKLER.delete(id))
  ISTEKLER.set(id, istek)
  return istek
}

/* ── ESERLER ARASI GEÇİŞ ──────────────────────────────────────────────────
   Hedef başlık yeni eser açılırken okunur; gelinen eser "geri dön" köprüsü için saklanır. */
const HEDEF = "vukuf-kulliyat-hedef", GELINEN = "vukuf-donus-eser"
const birKezOku = (a) => { try { const v = JSON.parse(localStorage.getItem(a) || "null"); localStorage.removeItem(a); return v } catch { return null } }
export function kulliyatGecisi(kitapId, dugum, gelinen) {
  try {
    if (dugum) {
      const { sayfa, satir, oran, baslik, seviye, aciklama } = dugum
      localStorage.setItem(HEDEF, JSON.stringify({ kitapId, sayfa, satir, oran, baslik, seviye, aciklama }))
    } else localStorage.removeItem(HEDEF)
    if (gelinen) localStorage.setItem(GELINEN, JSON.stringify(gelinen))
  } catch { /* yoksay */ }
  return `/kitap/${kitapId}`
}
export function kulliyatHedefi(kitapId) { const h = birKezOku(HEDEF); return h && h.kitapId === kitapId && h.sayfa ? h : null }
export function gelinenEser(kitapId) { const g = birKezOku(GELINEN); return g && g.id && g.id !== kitapId ? g : null }
