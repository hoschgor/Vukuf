/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — OKUNAN ÂYETİN ALT DALI ("Alt bant → Dal")
   src/data/okunanDal.js

   Kelimelerin altında tekrar eden uzun bir sarmaşık şeridi: oval kıvrımlı gövde, ortası
   damarlı yapraklar, yer yer küçük hatâyî çiçeği, lâle tomurcuğu ve kıvrık filiz. Gövde ve
   yapraklar rozet dalının renginde (âyet no rengi; temaya göre değişir), çiçekler rozetteki
   çiçeğin renk dilinden (CiniAyetRozeti → cicekRenkleri).
   "Dallar hafifçe salınsın" açıkken yapraklar, çiçekler ve tomurcuklar tabanlarından hafifçe
   sallanır (SVG içi animasyon; gövde sabit, sayfa düzenine dokunmaz).
   Şerit 12 yazı eni uzunluğunda ve 3 çeşidi var (âyete göre seçilir) → her yer aynı görünmez.
   Desen kelimeden kelimeye kesilmesin diye her kelime şeridi kendi satırdaki yerine göre
   kaydırır (MushafKelime: background-position = -offsetLeft) → satır boyunca tek dal.
   dalDikey: aynı dal dik olarak; vurgulu öğelerin sol kenarındaki çentik yerine (DalCentik).
   ═══════════════════════════════════════════════════════════════════════════ */

import { cicekRenkleri } from "../components/CiniAyetRozeti"

const W = 480, H = 24, Y0 = 12          // şerit kutusu (svg birimi) ve gövdenin orta çizgisi
const YARIM = 40                         // yarım dalga eni → 12 yarım dalga, uçlar aynı evrede
export const DAL_EN = 12                 // şerit eni (yazı boyutunun katı)
export const DAL_BOY = (DAL_EN * H) / W  // şerit boyu (yazı boyutunun katı)
export const DAL_ORAN = W / H            // en / boy
export const DAL_CESIT = 3

// Sabit tohumlu sözde-rastgele (aynı çeşit hep aynı çizilir)
function tohumlu(t) {
  let s = t >>> 0
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
}
const f = (n) => Math.round(n * 100) / 100

// İki rengi karıştır (y: a'nın yüzdesi); hex değilse a döner
function hexRgb(h) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(h || "").trim())
  if (!m) return null
  const t = m[1].length === 3 ? m[1].split("").map(c => c + c).join("") : m[1]
  return [0, 2, 4].map(i => parseInt(t.slice(i, i + 2), 16))
}
// İki rengi karıştır: a'dan %y (onaltılık renkler; değilse a döner)
export function karis(a, b, y) {
  const x = hexRgb(a), z = hexRgb(b)
  if (!x || !z) return a
  return "#" + x.map((v, i) => Math.round(v * y / 100 + z[i] * (100 - y) / 100).toString(16).padStart(2, "0")).join("")
}

// Salınım: öğe (x, y) tabanı çevresinde ±genlik derece döner; süre ve başlangıç öğeye göre
let salRnd = null
function salla(x, y, icerik, genlik) {
  if (!salRnd) return icerik
  const sure = 2.8 + salRnd() * 1.6, bas = salRnd() * sure
  const d = `${f(genlik)} ${f(x)} ${f(y)}`, e = `${f(-genlik * 0.6)} ${f(x)} ${f(y)}`
  return `<g><animateTransform attributeName='transform' type='rotate' values='${e};${d};${e}' keyTimes='0;.5;1' calcMode='spline' keySplines='.45 0 .55 1;.45 0 .55 1' dur='${f(sure)}s' begin='-${f(bas)}s' repeatCount='indefinite'/>${icerik}</g>`
}

function yaprak(x, y, aci, boy, renk, damar) {
  const en = boy * 0.4
  return salla(x, y, `<g transform='translate(${f(x)} ${f(y)}) rotate(${f(aci)})'>`
    + `<path d='M0 0 C${f(boy * 0.28)} ${f(-en)} ${f(boy * 0.74)} ${f(-en * 0.95)} ${f(boy)} 0 C${f(boy * 0.7)} ${f(en * 0.62)} ${f(boy * 0.3)} ${f(en * 0.72)} 0 0Z' fill='${renk}'/>`
    + `<path d='M${f(boy * 0.08)} 0 Q${f(boy * 0.5)} ${f(-en * 0.18)} ${f(boy * 0.9)} ${f(-en * 0.04)}' fill='none' stroke='${damar}' stroke-width='.45' stroke-linecap='round' opacity='.7'/>`
    + `</g>`, 9)
}
function cicek(x, y, r, c, don) {
  let s = `<g transform='translate(${f(x)} ${f(y)}) rotate(${f(don)})'>`
  for (let i = 0; i < 5; i++) {
    s += `<ellipse cx='0' cy='${f(-r * 0.62)}' rx='${f(r * 0.42)}' ry='${f(r * 0.62)}' fill='${c.tacOrta}' transform='rotate(${i * 72})'/>`
  }
  s += `<circle r='${f(r * 0.42)}' fill='${c.tacIc}'/><circle r='${f(r * 0.2)}' fill='${c.gobek}'/></g>`
  return salla(x, y, s, 7)
}
function tomurcuk(x, y, aci, boy, c) {
  return salla(x, y, `<g transform='translate(${f(x)} ${f(y)}) rotate(${f(aci)})'>`
    + `<path d='M0 0 C${f(-boy * 0.42)} ${f(-boy * 0.3)} ${f(-boy * 0.36)} ${f(-boy * 0.8)} 0 ${f(-boy)} C${f(boy * 0.36)} ${f(-boy * 0.8)} ${f(boy * 0.42)} ${f(-boy * 0.3)} 0 0Z' fill='${c.tacOrta}'/>`
    + `<path d='M0 ${f(-boy * 0.15)} C${f(-boy * 0.12)} ${f(-boy * 0.45)} ${f(-boy * 0.08)} ${f(-boy * 0.7)} 0 ${f(-boy * 0.85)}' fill='none' stroke='${c.tacIc}' stroke-width='.5' opacity='.8'/>`
    + `<path d='M0 0 C${f(-boy * 0.5)} ${f(-boy * 0.05)} ${f(-boy * 0.55)} ${f(-boy * 0.3)} ${f(-boy * 0.42)} ${f(-boy * 0.42)} C${f(-boy * 0.25)} ${f(-boy * 0.2)} ${f(-boy * 0.1)} ${f(-boy * 0.08)} 0 0Z' fill='${c.yaprak}'/>`
    + `<path d='M0 0 C${f(boy * 0.5)} ${f(-boy * 0.05)} ${f(boy * 0.55)} ${f(-boy * 0.3)} ${f(boy * 0.42)} ${f(-boy * 0.42)} C${f(boy * 0.25)} ${f(-boy * 0.2)} ${f(boy * 0.1)} ${f(-boy * 0.08)} 0 0Z' fill='${c.yaprakAcik}'/>`
    + `</g>`, 8)
}
function filiz(x, y, yon, c) {
  // küçük kıvrık sürgün (yön: -1 yukarı, 1 aşağı)
  const d = yon
  return `<path d='M${f(x)} ${f(y)} q1.6 ${f(2.8 * d)} 4.4 ${f(3.2 * d)} q2 ${f(0.1 * d)} 1.6 ${f(-1.6 * d)} q-0.5 ${f(-1.1 * d)} -1.7 ${f(-0.3 * d)}' fill='none' stroke='${c.dal}' stroke-width='.7' stroke-linecap='round' opacity='.85'/>`
}

const bellek = new Map()
/** renk: rozet dalı rengi (âyet no rengi) · zemin / yazi: tema renkleri · cesit: 0..DAL_CESIT-1
    hareket: salınım → data URI */
export function dalSeridi(renk, zemin, yazi, cesit = 0, hareket = false) {
  return svgUri(`y|${renk}|${zemin}|${yazi}|${cesit}|${hareket ? 1 : 0}`, () =>
    // preserveAspectRatio none: piksele yuvarlanan karo boyunda kenarlarda boşluk kalmasın
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' preserveAspectRatio='none'>`
    + dalIcerik(renk, zemin, yazi, cesit, hareket) + `</svg>`)
}

/** Aynı dalın dikey şeridi (eni H, boyu W birim) — vurgulu öğenin solundaki "çentik" (DalCentik) */
export function dalDikey(renk, zemin, yazi, cesit = 0, hareket = false) {
  return svgUri(`d|${renk}|${zemin}|${yazi}|${cesit}|${hareket ? 1 : 0}`, () =>
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${H} ${W}' preserveAspectRatio='none'>`
    + `<g transform='translate(${H} 0) rotate(90)'>${dalIcerik(renk, zemin, yazi, cesit, hareket)}</g></svg>`)
}

function svgUri(anahtar, kur) {
  const hazir = bellek.get(anahtar)
  if (hazir) return hazir
  const v = `data:image/svg+xml;utf8,${encodeURIComponent(kur())}`
  bellek.set(anahtar, v)
  return v
}

function dalIcerik(renk, zemin, yazi, cesit, hareket) {
  const c = {
    ...cicekRenkleri(renk, zemin, yazi),                // çiçek renkleri
    dal: renk, yaprak: renk, yaprakAcik: karis(renk, zemin, 62),
  }
  const damarKoyu = karis(renk, zemin, 45)            // koyu yaprakta açık damar
  const rnd = tohumlu(7 + cesit * 1013)
  // Salınım değerleri ayrı dizi → desen hareket açık/kapalı aynı kalır
  salRnd = hareket ? tohumlu(91 + cesit * 37) : null
  const A = 3.6                                       // kıvrım yüksekliği (oval tepe)
  // GÖVDE — oval yarım dalgalar; düğümlerde eğim eşit → kırık yok, uçlar aynı evrede (dikişsiz)
  let govde = `M0 ${Y0}`
  for (let i = 0; i < W / YARIM; i++) {
    const x = i * YARIM, s = i % 2 ? 1 : -1
    govde += ` C${x + 9} ${f(Y0 + s * A * 1.33)} ${x + 31} ${f(Y0 + s * A * 1.33)} ${x + YARIM} ${Y0}`
  }
  // Gövde üstündeki nokta (yarım dalga i, 0..1 arası t) — yaklaşık: kosinüs tepe
  const nokta = (i, t) => {
    const s = i % 2 ? 1 : -1
    return [i * YARIM + t * YARIM, Y0 + s * A * Math.sin(Math.PI * t)]
  }
  let alt = "", ust = ""
  // Çiçek ve tomurcuk yerleri çeşide göre kayar (her şeritte 2 çiçek, 2 tomurcuk)
  const cicekYeri = new Set([(1 + cesit * 5) % 12, (6 + cesit * 3) % 12])
  const tomurcukYeri = new Set([(3 + cesit * 2) % 12, (9 + cesit) % 12])
  for (let i = 0; i < W / YARIM; i++) {
    const s = i % 2 ? 1 : -1                          // s=-1 tepe yukarıda, 1 aşağıda
    const [tx, ty] = nokta(i, 0.5)
    if (cicekYeri.has(i)) {
      // gövdenin üstünde çiçek, iki yanında yaprak
      alt += yaprak(tx - 2.5, ty, 180 + s * (25 + rnd() * 15), 7.5, c.yaprak, damarKoyu)
      alt += yaprak(tx + 2.5, ty, s * (25 + rnd() * 15), 7.5, c.yaprakAcik, c.dal)
      ust += cicek(tx, ty, 3.9 + rnd() * 0.5, c, rnd() * 72)
    } else if (tomurcukYeri.has(i)) {
      ust += tomurcuk(tx, ty, s < 0 ? -12 + rnd() * 24 : 168 + rnd() * 24, 7 + rnd() * 1.4, c)
      alt += yaprak(tx + 1, ty, s < 0 ? 20 + rnd() * 15 : -20 - rnd() * 15, 6.5, c.yaprakAcik, c.dal)
    } else {
      // tepeden dışa bir yaprak, çoğu zaman yanında ikincisi
      const boy = 8 + rnd() * 2.5
      const aci = s < 0 ? -(130 + rnd() * 25) : 130 + rnd() * 25
      const koyu = rnd() < 0.5
      alt += yaprak(tx - 1.5, ty, aci, boy, koyu ? c.yaprak : c.yaprakAcik, koyu ? damarKoyu : c.dal)
      if (rnd() < 0.7) alt += yaprak(tx + 1.5, ty, s < 0 ? -(25 + rnd() * 25) : 25 + rnd() * 25, boy * 0.8, c.yaprakAcik, c.dal)
    }
    // yamaçta küçük yaprak ya da kıvrık filiz (dışa doğru)
    const r = rnd()
    if (r < 0.4) { const [x, y] = nokta(i, 0.85); alt += yaprak(x, y, s < 0 ? -(30 + rnd() * 20) : 30 + rnd() * 20, 5.5, c.yaprak, damarKoyu) }
    else if (r < 0.65) { const [x, y] = nokta(i, 0.82); alt += filiz(x, y, s, c) }
  }
  const susler = alt + ust
  salRnd = null
  const icerik = `<path d='${govde}' fill='none' stroke='${c.dal}' stroke-width='1.05' stroke-linecap='round' opacity='.85'/>`
    + `<g opacity='.92'>${susler}</g>`
  if (!hareket) return icerik
  // Gövde de salınır: dal orta çizgisi çevresinde dikeyde hafifçe toplanıp açılır (yalnız küçülür →
  // şeridin dışına, harekelere taşmaz; her karo aynı anda oynadığı için dal kesintisiz kalır)
  return `<g transform='translate(0 ${Y0})'><g><animateTransform attributeName='transform' type='scale' values='1 1;1 .78;1 1' keyTimes='0;.5;1' calcMode='spline' keySplines='.45 0 .55 1;.45 0 .55 1' dur='4.2s' repeatCount='indefinite'/>`
    + `<g transform='translate(0 ${-Y0})'>${icerik}</g></g></g>`
}

/* ── DAL ÇERÇEVE ──────────────────────────────────────────────────────────────
   Bir kartın kenarını dolaşan dal (DalCerceve): yuvarlak köşeli dikdörtgen boyunca hafif
   dalgalı gövde; yapraklar dışa doğru, köşelerde çiçek ve tomurcuk. Kartın ölçüsüne göre
   çizilir (w × h piksel, 1 birim = 1 px); pay: kenarın dışında yaprak payı. */
// olcek (17 Aralık 2026): dal, yaprak, çiçek ve aralık bu oranla küçülür (çekmece kutularında 0,6)
export function dalCerceve(w, h, renk, zemin, yazi, { r = 18, pay = 9, tohum = 0, hareket = false, olcek = 1 } = {}) {
  const k_ = olcek
  const c = { ...cicekRenkleri(renk, zemin, yazi), dal: renk, yaprak: renk, yaprakAcik: karis(renk, zemin, 62) }
  const damarKoyu = karis(renk, zemin, 45)
  const rnd = tohumlu(17 + tohum * 131)
  salRnd = hareket ? tohumlu(53 + tohum * 29) : null
  const x0 = pay + 0.5, y0 = pay + 0.5, W = Math.max(2 * r + 2, w - 1), H = Math.max(2 * r + 2, h - 1)
  const duzY = W - 2 * r, duzD = H - 2 * r, yay = (Math.PI * r) / 2
  const P = 2 * duzY + 2 * duzD + 4 * yay
  // Saat yönünde çevre: üst kenar (sol köşe yayından sonra) → sağ üst yay → sağ kenar → …
  const parcalar = [
    ["d", duzY, x0 + r, y0, 1, 0], ["y", yay, x0 + W - r, y0 + r, -90],
    ["d", duzD, x0 + W, y0 + r, 0, 1], ["y", yay, x0 + W - r, y0 + H - r, 0],
    ["d", duzY, x0 + W - r, y0 + H, -1, 0], ["y", yay, x0 + r, y0 + H - r, 90],
    ["d", duzD, x0, y0 + H - r, 0, -1], ["y", yay, x0 + r, y0 + r, 180],
  ]
  const koseOrta = []
  { let s = 0; for (const p of parcalar) { if (p[0] === "y") koseOrta.push(s + p[1] / 2); s += p[1] } }
  // s → [x, y, tx, ty] (birim teğet)
  const nokta = (s) => {
    s = ((s % P) + P) % P
    for (const p of parcalar) {
      if (s <= p[1]) {
        if (p[0] === "d") return [p[2] + p[4] * s, p[3] + p[5] * s, p[4], p[5]]
        const a = (p[4] + (s / r) * (180 / Math.PI)) * Math.PI / 180
        return [p[2] + r * Math.cos(a), p[3] + r * Math.sin(a), -Math.sin(a), Math.cos(a)]
      }
      s -= p[1]
    }
    return [x0 + r, y0, 1, 0]
  }
  /* BOYDAN BAĞIMSIZ DESEN (14 Aralık 2026): kart uzarken dalın üst kısmı yerinde kalıp alt kısım
     uzayarak tamamlansın diye (DalCerceve) yaprak aralığı sabit; her kenarın dalgası ve yaprakları o
     kenarın üst/sol ucundan ölçülür ve her yaprak kendi tohumundan. Böylece boy değişince yalnız
     alt kenar ve yan kenarların alt ucu değişir; üst kısım birebir aynı kalır. */
  const A = 1.3 * k_, L = 30 * k_
  // Düz kenarlar: [başlangıç s, uzunluk, ilerleme teğeti, yerel konum → nokta, ilerleme yönü yerelde ters mi]
  const kenarlar = [
    { bas: 0, uz: duzY, t: [1, 0], n: (q) => [x0 + r + q, y0], ters: false },
    { bas: duzY + yay, uz: duzD, t: [0, 1], n: (q) => [x0 + W, y0 + r + q], ters: false },
    { bas: duzY + yay + duzD + yay, uz: duzY, t: [-1, 0], n: (q) => [x0 + r + q, y0 + H], ters: true },
    { bas: 2 * duzY + duzD + 3 * yay, uz: duzD, t: [0, -1], n: (q) => [x0, y0 + r + q], ters: true },
  ]
  let govde = ""
  for (let s = 0; s < P; s += 3) {
    const [x, y, tx, ty] = nokta(s)
    let d = 0
    for (const k of kenarlar) {
      const t = s - k.bas
      if (t < 0 || t > k.uz) continue
      const q = k.ters ? k.uz - t : t
      const uc = Math.min(t, k.uz - t)            // köşeye yaklaşırken dalga söner (kenarlar arası kesinti olmasın)
      d = A * Math.sin((2 * Math.PI * q) / L) * Math.min(1, Math.max(0, uc / (12 * k_)))
      break
    }
    govde += `${s ? "L" : "M"}${f(x + ty * d)} ${f(y - tx * d)}`
  }
  govde += "Z"
  const derece = (vx, vy) => (Math.atan2(vy, vx) * 180) / Math.PI
  let alt = "", ust = ""
  // Köşeler: çapraz iki köşede çiçek, ötekilerde tomurcuk (dışa bakar)
  koseOrta.forEach((s, i) => {
    const [x, y, tx, ty] = nokta(s), nx = ty, ny = -tx
    const bx = x + nx * 1.5 * k_, by = y + ny * 1.5 * k_
    if ((i + tohum) % 2 === 0) {
      alt += yaprak(bx, by, derece(nx + tx * 1.4, ny + ty * 1.4), 7.5 * k_, c.yaprak, damarKoyu)
      alt += yaprak(bx, by, derece(nx - tx * 1.4, ny - ty * 1.4), 7.5 * k_, c.yaprakAcik, c.dal)
      ust += cicek(bx + nx * 1.5 * k_, by + ny * 1.5 * k_, (4 + rnd() * 0.5) * k_, c, rnd() * 72)
    } else {
      ust += tomurcuk(bx, by, derece(nx, ny) + 90 + (rnd() - 0.5) * 20, 7.5 * k_, c)
    }
  })
  // Kenarlar: dalganın dışa bükülen tepelerinde yaprak (köşe süslerinden uzak)
  const kosePay = r * 0.9 + 6 * k_ - yay / 2
  kenarlar.forEach((k, ki) => {
    const [tx, ty] = k.t, nx = ty, ny = -tx
    for (let j = 0; ; j++) {
      const q = L * (j + 0.25)
      if (q > k.uz) break
      if (q < kosePay || k.uz - q < kosePay) continue
      const lr = tohumlu(17 + tohum * 131 + ki * 7919 + j * 104729); lr()
      const [x, y] = k.n(q)
      const bx = x + nx * A, by = y + ny * A
      const yon = lr() < 0.5 ? 1 : -1, egim = 0.7 + lr() * 0.9
      const koyu = lr() < 0.5, boy = (6.5 + lr() * 2) * k_
      alt += yaprak(bx, by, derece(nx + tx * yon * egim, ny + ty * yon * egim), boy, koyu ? c.yaprak : c.yaprakAcik, koyu ? damarKoyu : c.dal)
      if (lr() < 0.45) alt += yaprak(bx, by, derece(nx - tx * yon * 1.6, ny - ty * yon * 1.6), boy * 0.72, c.yaprakAcik, c.dal)
      else if (lr() < 0.3) {
        const fq = k.ters ? q - L * 0.35 : q + L * 0.35
        if (fq > 0 && fq < k.uz) {
          const [fx, fy] = k.n(fq)
          alt += filizYon(fx + ty * 0.3, fy - tx * 0.3, ty, -tx, tx * yon, ty * yon, c, k_)
        }
      }
    }
  })
  salRnd = null
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w + 2 * pay} ${h + 2 * pay}'>`
    + `<path d='${govde}' fill='none' stroke='${c.dal}' stroke-width='${f(1.1 * Math.sqrt(k_))}' stroke-linejoin='round' opacity='.85'/>`
    + `<g opacity='.92'>${alt}${ust}</g></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}
// Dışa doğru kıvrılan küçük filiz (n: dış normal, t: ilerleme yönü)
function filizYon(x, y, nx, ny, tx, ty, c, k = 1) {
  const p = (a, b) => `${f(x + nx * a * k + tx * b * k)} ${f(y + ny * a * k + ty * b * k)}`
  return `<path d='M${p(0, 0)} Q${p(3, 1)} ${p(3.6, 4)} Q${p(3.9, 6)} ${p(2.2, 5.6)} Q${p(1.3, 5)} ${p(2, 4.2)}' fill='none' stroke='${c.dal}' stroke-width='.7' stroke-linecap='round' opacity='.85'/>`
}
