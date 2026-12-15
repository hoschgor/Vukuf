/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */

/* ÂYET DOSYASI SESSİZLİK ÖLÇÜMÜ (15 Aralık 2026)
   Âyet arası boşluğun dosyaların kendi baş/son sessizliğinden geldiği, kâriden kâriye ve
   âyetten âyete çok değiştiği durumu ile karşılaştık (ölçüm: Alafasy 0–160 ms, Husary
   0,3–2,8 sn, Minshawy 7,5 sn'ye kadar). Önden inen dosyanın yalnız BAŞI (~8 sn) ve SONU
   (~4 sn) çözülüp ölçülüyor; bütün dosyayı çözmek uzun âyette telefonda çok bellek ister.
   Sonuç saniye cinsinden { bas, son }; ölçülemezse null (geçiş eski usulle yapılır). */

const PENCERE = 0.01                     // 10 ms
const ESIK = Math.pow(10, -50 / 20)      // -50 dBFS (ölçülen zemin -62…-90 dB, tepe -9…-16 dB)
const BAS_SN = 8
const SON_SN = 4

// MP3 bit hızı (kbps): ID3v2 atlanıp ilk çerçeve başlığından; bulunamazsa 128
const KBPS = {
  1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],   // MPEG-1 Layer III
  2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],       // MPEG-2/2.5 Layer III
}
function basBilgisi(u8) {
  let i = 0
  if (u8[0] === 0x49 && u8[1] === 0x44 && u8[2] === 0x33 && u8.length > 10) {
    i = 10 + ((u8[6] & 0x7f) << 21 | (u8[7] & 0x7f) << 14 | (u8[8] & 0x7f) << 7 | (u8[9] & 0x7f))
  }
  const id3 = i
  for (; i + 3 < u8.length; i++) {
    if (u8[i] !== 0xff || (u8[i + 1] & 0xe0) !== 0xe0) continue
    const surum = (u8[i + 1] >> 3) & 3          // 3: MPEG-1
    const katman = (u8[i + 1] >> 1) & 3         // 1: Layer III
    const bi = (u8[i + 2] >> 4) & 15
    if (katman !== 1 || bi === 0 || bi === 15 || surum === 1) continue
    return { id3, kbps: KBPS[surum === 3 ? 1 : 2][bi] }
  }
  return { id3, kbps: 128 }
}

let baglam = null
function cozucu() {
  if (baglam) return baglam
  const O = typeof window !== "undefined" && (window.OfflineAudioContext || window.webkitOfflineAudioContext)
  if (!O) return null
  for (const oran of [16000, 22050, 44100]) {
    try { baglam = new O(1, oran, oran); return baglam } catch { /* sonraki oran */ }
  }
  return null
}
function coz(buf) {
  const c = cozucu()
  if (!c) return Promise.reject(new Error("çözücü yok"))
  return new Promise((ok, red) => {
    try {
      const p = c.decodeAudioData(buf, ok, red)    // eski Safari yalnız geri çağırmalı
      if (p && p.then) p.then(ok, red)
    } catch (e) { red(e) }
  })
}

// 10 ms'lik pencerelerin "ses var mı" dizisi (kanalların en yükseği)
function sesliPencereler(ab) {
  const n = Math.max(1, Math.round(ab.sampleRate * PENCERE))
  const kanallar = []
  for (let k = 0; k < Math.min(2, ab.numberOfChannels); k++) kanallar.push(ab.getChannelData(k))
  const adet = Math.floor(ab.length / n)
  const sesli = new Uint8Array(adet)
  for (let w = 0; w < adet; w++) {
    for (const d of kanallar) {
      let t = 0
      for (let i = w * n, s = i + n; i < s; i++) t += d[i] * d[i]
      if (Math.sqrt(t / n) > ESIK) { sesli[w] = 1; break }
    }
  }
  return sesli
}
const ilkSesli = (s) => { for (let i = 0; i < s.length; i++) if (s[i]) return i; return -1 }
const sonSesli = (s) => { for (let i = s.length - 1; i >= 0; i--) if (s[i]) return i; return -1 }

// Aynı anda tek ölçüm (geçiş sırasında işlemciyi yormasın)
let sira = Promise.resolve()

export function sessizlikOlc(blob) {
  const is = sira.then(async () => {
    const boy = blob.size
    const bilgi = basBilgisi(new Uint8Array(await blob.slice(0, Math.min(boy, 65536)).arrayBuffer()))
    const bps = Math.max(1000, bilgi.kbps * 125)
    const basBoy = Math.min(boy, bilgi.id3 + Math.ceil(bps * BAS_SN))
    const sonBoy = Math.min(boy, Math.ceil(bps * SON_SN))
    if (basBoy + sonBoy >= boy) {
      const s = sesliPencereler(await coz(await blob.arrayBuffer()))
      const i = ilkSesli(s), j = sonSesli(s)
      if (i < 0) return null
      return { bas: i * PENCERE, son: (s.length - 1 - j) * PENCERE }
    }
    const sb = sesliPencereler(await coz(await blob.slice(0, basBoy).arrayBuffer()))
    const ss = sesliPencereler(await coz(await blob.slice(boy - sonBoy).arrayBuffer()))
    const i = ilkSesli(sb), j = sonSesli(ss)
    // Baş parçada hiç ses yoksa ölçüm güvenilmez (8 sn'den uzun giriş): hiç dokunulmaz
    if (i < 0 || j < 0) return null
    return { bas: i * PENCERE, son: (ss.length - 1 - j) * PENCERE }
  })
  sira = is.catch(() => null)
  return is.catch(() => null)
}
