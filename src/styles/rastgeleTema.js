/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* RASTGELE TEMA (20 Aralık 2026) — her dokunuşta yeni ama okunur renkler. Hazır temalardan
   türetilmez; yalnız ton (aydınlık / karanlık) dışarıdan gelir, öbür her şey rastgeledir: zemin
   tonu, doygunluğu ve açıklığı, vurgu ile işaret renklerinin tonları.
   Okunurluk ölçülerek sağlanır (WCAG karşıtlık, zemin ve yüzey üzerinde): yazı ≥ 7 · ikincil
   yazı, vurgu, lügat, kavram, Arapça ≥ 4.5 · âyet no ≥ 3. Sınır tutmazsa açıklık adım adım kaydırılır. */
const hsl = (h, s, l) => {
  h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l))
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l)
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))
  return "#" + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, "0")).join("")
}
const parlaklik = (hex) => {
  const k = [1, 3, 5].map(i => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2]
}
/* Görünen ad: ebrû gibi her seferinde yeni bir renk düzeni (ilk adı "Rastgele" idi; kimlik ve
   saklama anahtarı "rastgele" olarak kaldı ki kayıtlı tema bozulmasın). */
export const RASTGELE_AD = "Ebrû"

export const karsitlik = (a, b) => { const x = parlaklik(a), y = parlaklik(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }

// Renk (h, s, l) iki zemine karşı en az `sinir` karşıtlığa ulaşana dek açıklığı kaydırır
function okunur(h, s, l, zeminler, sinir, koyu) {
  let ll = l
  for (let i = 0; i < 40; i++) {
    const c = hsl(h, s, ll)
    if (zeminler.every(z => karsitlik(c, z) >= sinir)) return c
    ll += koyu ? 0.015 : -0.015
  }
  return hsl(h, s, koyu ? 0.95 : 0.08)
}

const r = (a, b) => a + Math.random() * (b - a)
const sec = (l) => l[Math.floor(Math.random() * l.length)]

/** ton: "acik" | "koyu" → tam tema nesnesi (hazır temalardaki bütün alanlarla) */
export function rastgeleTema(ton = "acik") {
  const koyu = ton === "koyu"
  const h = Math.random() * 360
  // Zemin: doygunluğu ve açıklığı da rastgele (soluk griden renkli zemine dek)
  const zs = koyu ? r(0.04, 0.55) : r(0.04, 0.75)
  const zl = koyu ? r(0.04, 0.15) : r(0.88, 0.98)
  const background = hsl(h, zs, zl)
  const yh = h + r(-14, 14)                         // yüzey: yakın bir ton
  const surface = koyu ? hsl(yh, zs, zl + r(0.04, 0.08)) : hsl(yh, zs * r(0.7, 1), zl - r(0.04, 0.08))
  const border = koyu ? hsl(yh, zs * 0.9, zl + r(0.12, 0.18)) : hsl(yh, zs * 0.8, zl - r(0.14, 0.2))
  const Z = [background, surface]
  // Vurgu: uyumlu bir aralıktan ya da tamamen serbest
  const hv = sec([h, h + 30, h - 30, h + 120, h - 120, h + 150, h + 180, h + 210, Math.random() * 360])
  const text = okunur(h, r(0.04, 0.3), koyu ? r(0.8, 0.9) : r(0.1, 0.22), Z, 7, koyu)
  const textSecondary = okunur(h + r(-20, 20), r(0.08, 0.3), koyu ? 0.62 : 0.38, Z, 4.5, koyu)
  const accent = okunur(hv, r(0.35, 0.85), koyu ? r(0.6, 0.72) : r(0.3, 0.44), Z, 4.5, koyu)
  // İşaret renkleri: birbirinden ayırt edilsin diye tonlar 120° aralıklı, başlangıcı rastgele
  const q = Math.random() * 360
  const isaret = (hh) => okunur(hh, r(0.45, 0.85), koyu ? r(0.62, 0.74) : r(0.3, 0.42), Z, 4.5, koyu)
  const lugatHighlight = isaret(q), kavramHighlight = isaret(q + 120), arabicHighlight = isaret(q + 240)
  const ayetNoRengi = okunur(hv + r(-15, 15), r(0.4, 0.8), koyu ? 0.7 : 0.42, Z, 3, koyu)
  return {
    name: RASTGELE_AD, aciklama: "Her dokunuşta yeni renkler",
    background, surface, text, textSecondary, accent, lugatHighlight, kavramHighlight, arabicHighlight, ayetNoRengi, border,
  }
}
