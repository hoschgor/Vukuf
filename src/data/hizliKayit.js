/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — HIZLI VİDEO DIŞA AKTARMA (WebCodecs + Mediabunny)
   src/data/hizliKayit.js

   14 Ekim 2026 — video dışa aktarma süresini kısaltmak amaçlandı.

   ESKİ YOL (MediaRecorder): tuval canlı çizilir, tarayıcı saatle kaydeder →
   12 dk'lık sûre 12 dk'da hazırlanır. Yedek olarak duruyor.
   YENİ YOL: kareler tek tek, beklemeden çizilir ve doğrudan donanım kodlayıcısına
   verilir; âyet sesleri OfflineAudioContext ile tek parça hâlinde (anında) birleştirilir
   ve kodlanır. Mediabunny ikisini MP4 dosyasında birleştirir. Çıktı her cihazda MP4.

   NE ZAMAN KULLANILIR: tarayıcı VideoEncoder'ı biliyorsa ve uygun bir görüntü (ve ses
   isteniyorsa ses) kodeği bulunursa. Arka plan galerisindeki VİDEOLAR da (14 Ekim 2026,
   2. adım) <video> ile oynatılmıyor; Mediabunny ile kare kare ÇÖZÜLÜYOR (videoOkuyucuKur)
   → onlar da gerçek zamandan hızlı. Bir galeri videosu bu yolla çözülemezse ya da
   herhangi bir adımda hata olursa çağıran eski (gerçek zamanlı) yola döner.

   Kütüphane yalnız kayıt anında yüklenir (dinamik import) — uygulamanın açılışına yük yok.
   İzleme modu bu dosyayı KULLANMAZ; yalnız Görsel Oluştur'un video kaydı kullanır.
   ═══════════════════════════════════════════════════════════════════════════ */

export const HIZLI_FPS = 30
const SES_HIZI = 48000

/** Tarayıcı hızlı yolu tanıyor mu (eşzamanlı, kaba denetim — arayüz metni için). */
export function hizliKayitOlasi() {
  return typeof window !== "undefined" && typeof window.VideoEncoder === "function"
    && typeof window.VideoFrame === "function"
}

/** Kullanılabilecek kodekleri bulur; bulunamazsa null (eski yola dönülür). */
export async function hizliKodekler(W, H, sesVar) {
  if (!hizliKayitOlasi()) return null
  try {
    const mb = await import("mediabunny")
    const video = await mb.getFirstEncodableVideoCodec(["avc", "vp9", "av1"], { width: W, height: H, frameRate: HIZLI_FPS })
    if (!video) return null
    let ses = null
    if (sesVar) {
      ses = await mb.getFirstEncodableAudioCodec(["aac", "opus"], { numberOfChannels: 2, sampleRate: SES_HIZI })
      if (!ses) return null                     // sesli video istendi, ses kodlanamıyor → eski yol
    }
    return { video, ses }
  } catch { return null }
}

/**
 * GALERİ VİDEOSU OKUYUCU — videoyu kare kare çözer. kare(T): T saniyesindeki kareyi
 * taşıyan tuval (sıralı ileri okumada her kare bir kez çözülür; geri gidilirse — döngü —
 * okuma o noktadan yeniden başlar). Çözülemiyorsa null döner.
 */
export async function videoOkuyucuKur(blob, azamiKenar = 1280) {
  const mb = await import("mediabunny")
  const girdi = new mb.Input({ source: new mb.BlobSource(blob), formats: mb.ALL_FORMATS })
  try {
    const iz = await girdi.getPrimaryVideoTrack()
    if (!iz || !(await iz.canDecode())) { girdi.dispose(); return null }
    const dw = iz.displayWidth, dh = iz.displayHeight
    const k = Math.min(1, azamiKenar / Math.max(dw || 1, dh || 1))
    const w = Math.max(2, Math.round(dw * k / 2) * 2), h = Math.max(2, Math.round(dh * k / 2) * 2)
    // Havuz: elde aynı anda en çok 2 kare tutuluyor (şimdiki + sıradaki) → 4 güvenli
    const sink = new mb.CanvasSink(iz, { width: w, height: h, fit: "fill", poolSize: 4 })
    let it = null, simdiki = null, siradaki = null, bitti = false
    const bastan = (T) => {
      try { it && it.return && it.return() } catch { /* yoksay */ }
      it = sink.canvases(Math.max(0, T)); simdiki = null; siradaki = null; bitti = false
    }
    return {
      async kare(T) {
        if (!it || (simdiki && T < simdiki.timestamp - 0.001)) bastan(T)
        while (!bitti) {
          if (!siradaki) {
            const r = await it.next()
            if (r.done) { bitti = true; break }
            siradaki = r.value
          }
          if (siradaki.timestamp <= T + 0.0005 || !simdiki) { simdiki = siradaki; siradaki = null }
          else break
        }
        return simdiki ? simdiki.canvas : null
      },
      kapat() {
        try { it && it.return && it.return() } catch { /* yoksay */ }
        try { girdi.dispose() } catch { /* yoksay */ }
      },
    }
  } catch { try { girdi.dispose() } catch { /* yoksay */ } return null }
}

/**
 * Âyet sesini peş peşe eklemeye hazırlar (âyetler arası boşluk / takılma olmasın):
 *  • Baştaki sessizlik ve MP3 çözücünün eklediği dijital boşluk (~25 ms) tamamen atılır.
 *    Kâri dosyaları çoğu zaman sessizliksiz, sesin ortasında kesik geliyor; o yüzden asıl
 *    takılma bu baş boşluğu + sert kesik birleşiminden çıkıyordu (videoda ölçüldü).
 *  • Sondaki uzun sessizlik kırpılır (sönüm için 0,12 sn pay); sondaki dijital dolgu atılır.
 *  • Uçlara yalnız tık önleyecek kadar (4 ms) yumuşatma uygulanır. Asıl geçiş ortusmeBul ile:
 *    dosyalar sürekli kaydın dilimleri ve uçları zaten soluyor; ek uzun solma çentiği derinleştiriyordu.
 */
export const SES_ORTUSME = 0.004         // sn — en az üst üste binme (tık önleme)
export function sessizligiKirp(ctx, b) {
  try {
    const kanallar = Array.from({ length: b.numberOfChannels }, (_, k) => b.getChannelData(k))
    const sr = b.sampleRate, N = b.length
    const pen = Math.max(1, Math.round(sr * 0.005))
    let tepe = 0
    for (const d of kanallar) for (let i = 0; i < N; i += 4) { const v = Math.abs(d[i]); if (v > tepe) tepe = v }
    if (tepe < 0.01) return b
    // Eşik tepenin ~50 dB altı: yalnız gerçek sessizlik (oda gürültüsü, dijital boşluk) atılır.
    // Daha yüksek eşik (−36 dB) âyet başındaki/sonundaki doğal nefes seslerini de kırpıyordu.
    const esik = Math.max(0.0006, tepe * 0.0032)
    const pencereAsiyor = (bas) => {
      const son = Math.min(N, bas + pen)
      for (const d of kanallar) for (let i = bas; i < son; i++) if (Math.abs(d[i]) > esik) return true
      return false
    }
    let ilk = 0
    while (ilk < N && !pencereAsiyor(ilk)) ilk += pen
    let son = N - pen
    while (son > ilk && !pencereAsiyor(son)) son -= pen
    // Son duyulabilir örnek (dijital dolgu bunun ötesinde)
    let sonOrnek = N
    while (sonOrnek > 0 && kanallar.every(d => Math.abs(d[sonOrnek - 1]) < 1e-4)) sonOrnek--
    const bas = Math.max(0, ilk - Math.round(sr * 0.02))      // nefesin yumuşak girişi kalsın
    const bit = Math.min(sonOrnek, son + pen + Math.round(sr * 0.12))
    const L = bit - bas
    if (L < sr * 0.25) return b
    const yeni = ctx.createBuffer(b.numberOfChannels, L, sr)
    const giris = Math.round(sr * SES_ORTUSME), cikis = Math.round(sr * SES_ORTUSME)
    kanallar.forEach((d, k) => {
      const h = d.slice(bas, bit)
      for (let i = 0; i < giris && i < L; i++) h[i] *= i / giris
      for (let i = 0; i < cikis && i < L; i++) h[L - 1 - i] *= i / cikis
      yeni.copyToChannel(h, k)
    })
    yeni.vkBas = bas / sr             // kırpılan baş (sn): dosyadaki konumu hesaplamak için
    return yeni
  } catch { return b }
}

/**
 * İki âyet sesinin ne kadar üst üste bindirileceği (sn). Kâri dosyaları sürekli bir kaydın
 * dilimleri ve her dilimin sonu/başı ~60–100 ms soluyor; peş peşe eklenince bu iki solma bir
 * "kesilme" çentiği yapıyordu (Nebe 31–35 Alafasy videosunda ölçüldü). Sonun ve başın ses
 * gücü 5 ms'lik pencerelerle çıkarılır; birleşme yerindeki düşüş, iki dosyanın iç kısmındaki
 * olağan düşüşten derin olmayacak EN KISA bindirme seçilir (çentik yoksa yalnız tık payı).
 */
export function ortusmeBul(a, b, azami = 0.2) {
  try {
    if (!a || !b || a.sampleRate !== b.sampleRate) return SES_ORTUSME
    const sr = a.sampleRate, w = Math.round(sr * 0.005), P = 60          // 60 × 5 ms = 300 ms
    const nA = Math.min(P, Math.floor(a.length / w)), nB = Math.min(P, Math.floor(b.length / w))
    if (nA < 20 || nB < 20) return SES_ORTUSME
    // 5 ms'lik pencerelerin gücü (dB), komşularla hafifçe yumuşatılmış
    const egri = (buf, bas, adet) => {
      const d = buf.getChannelData(0), r = []
      for (let k = 0; k < adet; k++) {
        let t = 0; const i0 = bas + k * w
        for (let i = i0; i < i0 + w; i++) { const v = d[i] || 0; t += v * v }
        r.push(t / w)
      }
      return r.map((_, k) => 10 * Math.log10(((r[k - 1] ?? r[k]) / 4 + r[k] / 2 + (r[k + 1] ?? r[k]) / 4) + 1e-12))
    }
    const orta = (x) => { const y = [...x].sort((m, n) => m - n); return y[Math.floor(y.length / 2)] }
    const dA = egri(a, a.length - nA * w, nA), dB = egri(b, 0, nB)
    const sevA = orta(dA.slice(0, Math.floor(nA / 2))), sevB = orta(dB.slice(Math.ceil(nB / 2)))
    // Solma: uçtan içeri doğru, olağan seviyenin 6 dB altında kalan kısım
    let k = nA - 1
    while (k > nA / 2 && dA[k] < sevA - 6) k--
    let m = 0
    while (m < nB / 2 && dB[m] < sevB - 6) m++
    // Kesim solması kısa (yarısı ≤ 70 ms). Daha uzun alçak kısım nefes ya da doğal sönüş:
    // onun üstüne bindirilirse nefes önceki âyetin sesinin altında kayboluyor → yalnız tık payı
    const solma = (x) => (x > 0.07 ? 0.01 : x)
    const solA = solma((nA - 1 - k) * 0.005)
    const solB = solma(m * 0.005)
    // −6 dB noktası doğrusal solmanın yarısına denk geliyor → iki yarımın toplamı ≈ solma süresi
    return Math.min(azami, Math.max(SES_ORTUSME, solA + solB))
  } catch { return SES_ORTUSME }
}

/** Âyet seslerini zaman çizelgesine göre TEK bir AudioBuffer'da birleştirir (gerçek zamanlı değil, anında). */
export async function sesleriBirlestir(tamponlar, cizelge, toplam) {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext
  if (!OAC) return null
  const uzunluk = Math.max(1, Math.ceil(toplam * SES_HIZI))
  const oac = new OAC(2, uzunluk, SES_HIZI)
  let var_ = false
  cizelge.forEach((c, i) => {
    const b = tamponlar[i]
    if (!b) return
    const src = oac.createBufferSource()
    src.buffer = b
    src.connect(oac.destination)
    src.start(c.bas)
    var_ = true
  })
  if (!var_) return null
  return await oac.startRendering()
}

// Arayüze nefes aldır (setTimeout arka sekmede yavaşlıyor; MessageChannel yavaşlamıyor)
const nefes = () => new Promise(cz => {
  const k = new MessageChannel()
  k.port1.onmessage = () => cz()
  k.port2.postMessage(0)
})

/**
 * Kareleri tek tek çizip kodlar, MP4 Blob döndürür. İptal edilirse null.
 *  canvas   : çizilen tuval (önizleme tuvali olabilir)
 *  kareCiz  : async (t) => void — t anındaki kareyi tuvale çizer
 *  ses      : AudioBuffer | null (sesleriBirlestir sonucu)
 *  ilerleme : (oran 0..1, kalanSn) => void
 *  iptal    : () => boolean
 */
export async function hizliKaydet({ canvas, W, H, toplam, kod, kareCiz, ses, ilerleme, iptal }) {
  const mb = await import("mediabunny")
  const cikti = new mb.Output({
    format: new mb.Mp4OutputFormat({ fastStart: "in-memory" }),
    target: new mb.BufferTarget(),
  })
  const bit = W * H >= 1800 * 1000 ? 8000000 : 5000000
  const goruntu = new mb.CanvasSource(canvas, { codec: kod.video, bitrate: bit, keyFrameInterval: 2 })
  cikti.addVideoTrack(goruntu, { frameRate: HIZLI_FPS })
  let sesKaynak = null
  if (ses && kod.ses) {
    sesKaynak = new mb.AudioBufferSource({ codec: kod.ses, bitrate: 128000 })
    cikti.addAudioTrack(sesKaynak)
  }
  await cikti.start()
  try {
    if (sesKaynak) { await sesKaynak.add(ses); sesKaynak.close() }
    const N = Math.max(1, Math.ceil(toplam * HIZLI_FPS))
    const bas = performance.now()
    for (let i = 0; i < N; i++) {
      if (iptal()) { await cikti.cancel(); return null }
      const t = i / HIZLI_FPS
      await kareCiz(t)
      await goruntu.add(t, 1 / HIZLI_FPS)
      if (i % 6 === 5 || i === N - 1) {
        const oran = (i + 1) / N
        const gecen = (performance.now() - bas) / 1000
        ilerleme(oran, oran > 0.03 ? Math.max(0, gecen / oran - gecen) : null)
        await nefes()
      }
    }
    goruntu.close()
    await cikti.finalize()
  } catch (e) {
    try { await cikti.cancel() } catch { /* yoksay */ }
    throw e
  }
  return new Blob([cikti.target.buffer], { type: "video/mp4" })
}
