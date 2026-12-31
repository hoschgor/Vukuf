/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* VUKUF — AÇILIŞ SAHNESİNİN HEDEF NOKTALARI
   src/data/acilisHedef.js

   Görünmez duran asıl giriş çizimini (çerçeve + rozet SVG'leri) küçük bir tuvale basar, dolu pikselleri nokta
   listesine çevirir. Sahnenin zerreleri bu noktalara iner; sonra asıl çizim fark edilmeden yerlerini alır. */
export async function hedefOrnekle(kap, tuval) {
  const K = tuval.getBoundingClientRect(), OLCEK = 1.25
  const W = Math.round(K.width * OLCEK), H = Math.round(K.height * OLCEK)
  const c = document.createElement("canvas"); c.width = W; c.height = H
  const x = c.getContext("2d", { willReadFrequently: true })
  const rozet = kap.querySelector("[data-acilis-rozet]")?.getBoundingClientRect()
  for (const svg of kap.querySelectorAll("svg")) {
    const r = svg.getBoundingClientRect()
    if (!r.width || !r.height) continue
    const k = svg.cloneNode(true), st = getComputedStyle(svg)
    k.setAttribute("xmlns", "http://www.w3.org/2000/svg")
    k.setAttribute("width", r.width); k.setAttribute("height", r.height)
    k.setAttribute("style", `color:${st.color};overflow:visible`)
    k.querySelectorAll("style").forEach(e => e.remove())
    const img = new Image()
    const yuklendi = new Promise((ok, hata) => { img.onload = ok; img.onerror = hata })
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(k))
    try { await yuklendi } catch { continue }
    const m = st.transform && st.transform !== "none" ? new DOMMatrix(st.transform) : { a: 1, d: 1 }
    x.setTransform(OLCEK * Math.sign(m.a), 0, 0, OLCEK * Math.sign(m.d), (r.left - K.left + r.width / 2) * OLCEK, (r.top - K.top + r.height / 2) * OLCEK)
    x.drawImage(img, -r.width / 2, -r.height / 2, r.width, r.height)
  }
  const D = x.getImageData(0, 0, W, H).data, l = []
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const a = D[(j * W + i) * 4 + 3] / 255
    if (a < 0.16) continue
    const cx = i / OLCEK + K.left, cy = j / OLCEK + K.top
    const cer = !(rozet && cx > rozet.left - 4 && cx < rozet.right + 4 && cy > rozet.top - 4 && cy < rozet.bottom + 4)
    l.push({ x: (i + 0.5) / W * 2 - 1, y: 1 - (j + 0.5) / H * 2, a, boy: 1.2 / OLCEK, cer })
  }
  return l
}
