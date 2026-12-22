/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* KESİNTİSİZ OKUMA MOTORU (21 Aralık 2026) — "Âyet arası: Kesintisiz" seçeneği.
   Mevcut <audio> oynatıcısına dokunmadan, onun yanında çalışan ayrı bir yol:
   âyet sesleri indirilip çözülür, baş/son sessizliği kırpılır (Âyet Tasarımı videosuyla aynı
   işlev) ve Web Audio ile örnek hassasiyetinde, uç solmaları kadar üst üste binerek (ortusmeBul) peş
   peşe çalınır. <audio> yolundaki "çal dendikten sonra sesin gelme süresi" tahmini burada yok.
   Aynı anda en çok çalan + bir sonraki âyet zamanlanır; bellekte çalan + iki sonraki tutulur
   (tek kanala indirilir; uzun âyette bellek yarıya iner).
   Sınırlar (seçerken kullanıcıya söyleniyor): hız 1× dışında perde değişeceği için kullanılmıyor;
   iPhone'da arka planda Web Audio askıya alınabiliyor. */
import { sessizligiKirp, ortusmeBul } from "./hizliKayit"

const BEKLEME = 25000          // tek dosya indirme sınırı (ms)
const PAY = 0.03               // ilk âyetin başlama payı (sn)
const ILERI_PAY = 0.05         // bu kadar ileride başlayan âyet "zamanlanmış" sayılır (sn)

export function kesintisizDestekli() {
  return typeof window !== "undefined" && !!(window.AudioContext || window.webkitAudioContext)
}

/**
 * kaynakAl(url) : önden inmiş yerel blob adresi varsa onu, yoksa url'yi döndürür
 * onAyet(indis) : sıradaki âyet duyulmaya başladı
 * onBitti()     : kuyruk sonu
 * onHata(indis) : bu âyetin sesi alınamadı (çağıran eski yola döner)
 */
export function kesintisizMotorKur({ kaynakAl, onAyet, onBitti, onHata }) {
  let ctx = null, kazanc = null
  let kuyruk = [], sonraki = () => -1, adres = () => ""
  let plan = []                 // { indis, T, uzunluk, bas, d, src }
  let zamanlar = []
  let nesil = 0                 // eski işlerin sonuçları yok sayılsın
  let bitisPlanli = false
  let durakladi = false
  const bellek = new Map()      // url → Promise<{ buf, bas, d }>

  const baglam = () => {
    if (ctx) return ctx
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    try {
      ctx = new AC({ latencyHint: "playback" })
    } catch { try { ctx = new AC() } catch { return null } }
    kazanc = ctx.createGain()
    kazanc.connect(ctx.destination)
    return ctx
  }
  const simdi = () => (ctx ? ctx.currentTime : 0)

  const baytAl = async (url) => {
    const yerel = kaynakAl ? kaynakAl(url) : url
    if (yerel && yerel !== url) {
      try { const y = await fetch(yerel); if (y.ok) return await y.arrayBuffer() } catch { /* ağdan */ }
    }
    try {
      if (typeof caches !== "undefined") {
        const k = await caches.open("vukuf-ses")
        const y = await k.match(url, { ignoreVary: true })
        if (y && y.ok) { const ab = await y.arrayBuffer(); if (ab.byteLength) return ab }
      }
    } catch { /* ağdan */ }
    for (let deneme = 0; deneme < 2; deneme++) {
      const kontrol = new AbortController()
      const z = setTimeout(() => kontrol.abort(), BEKLEME)
      try {
        const y = await fetch(url, { mode: "cors", credentials: "omit", signal: kontrol.signal })
        if (!y.ok) throw new Error(String(y.status))
        return await y.arrayBuffer()
      } catch (e) {
        if (deneme === 1) throw e
      } finally { clearTimeout(z) }
    }
    throw new Error("indirilemedi")
  }
  const coz = (ab) => new Promise((ok, red) => {
    try {
      const p = ctx.decodeAudioData(ab, ok, red)       // eski Safari yalnız geri çağırmalı
      if (p && p.then) p.then(ok, red)
    } catch (e) { red(e) }
  })
  const tekKanal = (b) => {
    if (b.numberOfChannels === 1) return b
    const m = ctx.createBuffer(1, b.length, b.sampleRate)
    const h = m.getChannelData(0), n = b.numberOfChannels
    for (let k = 0; k < n; k++) { const d = b.getChannelData(k); for (let i = 0; i < d.length; i++) h[i] += d[i] / n }
    return m
  }
  const yukle = (url) => {
    let p = bellek.get(url)
    if (!p) {
      p = (async () => {
        const ham = await coz(await baytAl(url))
        const buf = sessizligiKirp(ctx, tekKanal(ham))
        return { buf, bas: buf.vkBas || 0, d: ham.duration }
      })()
      bellek.set(url, p)
      p.catch(() => { if (bellek.get(url) === p) bellek.delete(url) })
    }
    return p
  }
  // Bellekte yalnız çalan + iki sonraki kalsın
  const bellekBudama = (indis) => {
    const tut = new Set()
    let j = indis
    for (let n = 0; n < 3 && j >= 0; n++) { const it = kuyruk[j]; if (it) tut.add(adres(it)); j = sonraki(j) }
    for (const u of bellek.keys()) if (!tut.has(u)) bellek.delete(u)
    j = sonraki(indis)
    for (let n = 0; n < 2 && j >= 0; n++) { const it = kuyruk[j]; if (it) yukle(adres(it)).catch(() => {}); j = sonraki(j) }
  }

  const zamanla = (fn, sn) => {
    const z = setTimeout(() => { zamanlar = zamanlar.filter(x => x !== z); fn() }, Math.max(0, sn * 1000))
    zamanlar.push(z)
  }
  const kaynaklariDurdur = () => {
    for (const p of plan) { try { p.src.onended = null; p.src.stop() } catch { /* yoksay */ } }
    plan = []
    for (const z of zamanlar) clearTimeout(z)
    zamanlar = []
    bitisPlanli = false
  }

  const planla = (indis, veri, T) => {
    const src = ctx.createBufferSource()
    src.buffer = veri.buf
    src.connect(kazanc)
    src.start(T)
    const g = { indis, T, uzunluk: veri.buf.duration, bas: veri.bas, d: veri.d, src }
    plan.push(g)
    const benim = nesil
    // Âyet duyulmaya başlayınca: üst bileşene bildir, bir sonrakini zamanla
    const basladi = () => {
      if (benim !== nesil) return
      const kalan = T - simdi()
      if (kalan > 0.02) { zamanla(basladi, kalan); return }      // askıdaydı: saat geride
      plan = plan.filter(p => p === g || p.T > g.T)
      onAyet(indis)
      bellekBudama(indis)
      ileriPlanla()
    }
    zamanla(basladi, T - simdi())
    src.onended = () => { try { src.disconnect() } catch { /* yoksay */ } }
  }

  // Çalanın ardından en çok BİR âyet zamanlanmış olsun
  const ileriPlanla = () => {
    if (!ctx || bitisPlanli || !plan.length) return
    const t = simdi()
    // Zamanlayıcı birkaç ms erken gelebiliyor: yeni başlayan âyet "ileride" sayılmasın
    if (plan.some(p => p.T > t + ILERI_PAY)) return
    const son = plan[plan.length - 1]
    const j = sonraki(son.indis)
    const benim = nesil
    if (j < 0 || !kuyruk[j]) {
      bitisPlanli = true
      const bitis = () => {
        if (benim !== nesil) return
        const kalan = son.T + son.uzunluk - simdi()
        if (kalan > 0.02) { zamanla(bitis, kalan); return }
        motor.aktif = false
        onBitti()
      }
      zamanla(bitis, son.T + son.uzunluk - t)
      return
    }
    yukle(adres(kuyruk[j])).then(veri => {
      if (benim !== nesil) return
      if (plan.some(p => p.T > simdi() + ILERI_PAY)) return         // bu arada zamanlandı
      // Uç solmaları kadar üst üste (dosyalar sürekli kaydın dilimleri; düz eklenince çentik kalıyordu)
      const T = Math.max(son.T + son.uzunluk - ortusmeBul(son.src.buffer, veri.buf), simdi() + 0.02)
      planla(j, veri, T)
    }).catch(() => { if (benim === nesil) { kaynaklariDurdur(); motor.aktif = false; onHata(j) } })
  }

  const motor = {
    aktif: false,
    // Kullanıcı hareketi sırasında çağrılmalı (iOS bağlamı ancak böyle açar)
    uyandir() {
      const c = baglam()
      if (c && c.state !== "running" && !durakladi) { try { const p = c.resume(); if (p && p.catch) p.catch(() => {}) } catch { /* yoksay */ } }
    },
    baslat({ kuyruk: q, indis, sonraki: s, adres: a, ses = 1, gecikme = 0 }) {
      if (!baglam()) return false
      nesil++
      kaynaklariDurdur()
      kuyruk = q; sonraki = s; adres = a
      durakladi = false
      motor.aktif = true
      motor.sesAyarla(ses)
      motor.uyandir()
      const it = kuyruk[indis]
      if (!it) return false
      const benim = nesil
      bellekBudama(indis)
      yukle(adres(it)).then(veri => {
        if (benim !== nesil) return
        planla(indis, veri, simdi() + Math.max(PAY, gecikme))
      }).catch(() => { if (benim === nesil) { motor.aktif = false; onHata(indis) } })
      return true
    },
    duraklat() {
      durakladi = true
      if (ctx && ctx.state === "running") { try { ctx.suspend() } catch { /* yoksay */ } }
    },
    async devam() {
      durakladi = false
      if (!ctx) return false
      try { await ctx.resume() } catch { return false }
      return ctx.state === "running"
    },
    calisiyor() { return !!ctx && ctx.state === "running" && !durakladi },
    durdur() {
      nesil++
      kaynaklariDurdur()
      bellek.clear()
      motor.aktif = false
      durakladi = false
    },
    // Çalan âyet ve DOSYADAKİ konumu (kırpılan baş eklenir → kelime takibi asıl dosya süresiyle uyumlu)
    konum() {
      if (!ctx || !plan.length) return null
      const t = simdi() - (ctx.outputLatency || 0)
      let g = plan[0]
      for (const p of plan) if (p.T <= t) g = p
      return { indis: g.indis, t: g.bas + Math.max(0, t - g.T), d: g.d, duruyor: !motor.calisiyor() }
    },
    sesAyarla(v) {
      if (!kazanc) return
      try { kazanc.gain.value = Math.min(1, Math.max(0, Number(v) || 0)) } catch { /* yoksay */ }
    },
    kapat() {
      motor.durdur()
      const c = ctx
      ctx = null; kazanc = null
      try { c && c.close() } catch { /* yoksay */ }
    },
  }
  return motor
}
