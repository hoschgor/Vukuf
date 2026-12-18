/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
 *  VUKUF — ÇEVRİMDIŞI YÖNETİMİ (sayfa tarafı)
 *  src/data/cevrimdisi.js
 *
 *  `public/sw.js` ile konuşan ince katman. React yok, saf yardımcı.
 *
 *  ── GELİŞTİRME SUNUCUSUNDA KAYIT YAPILMIYOR ────────────────────────────────
 *  Servis işçisi `npm run dev` sırasında açıkken kaynak değişiklikleri önbelleğe
 *  takılır ve "değiştirdim ama olmadı" saatleri başlar. `import.meta.env.PROD`
 *  kontrolü bunu baştan keser. Ayrıca güvenli bağlam (HTTPS/localhost) şart —
 *  http://192.168.x.x gibi bir adreste `navigator.serviceWorker` hiç yoktur.
 *  ═══════════════════════════════════════════════════════════════════════════ */

export function destekVar() {
  try {
    return Boolean(
      typeof window !== "undefined" &&
      window.isSecureContext &&
      "serviceWorker" in navigator
    )
  } catch { return false }
}

/* Kayıt. `onGuncelleme(kayit)` YENİ bir sürüm hazır beklemeye geçtiğinde
 *  çağrılıyor — sayfa "yeni sürüm var" çubuğunu o zaman gösteriyor.
 *  `skipWaiting` BURADA ÇAĞRILMIYOR: kullanıcı okurken uygulamayı altından
 *  çekmek doğru değil, kararı ona bırakıyoruz. */
export async function swKaydet(onGuncelleme) {
  if (!destekVar()) return null
    try {
      const kayit = await navigator.serviceWorker.register("/sw.js", { scope: "/" })

      // Zaten bekleyen bir sürüm varsa (önceki ziyarette inmiş) hemen bildir.
      if (kayit.waiting && navigator.serviceWorker.controller) onGuncelleme?.(kayit)

        kayit.addEventListener("updatefound", () => {
          const yeni = kayit.installing
          if (!yeni) return
            yeni.addEventListener("statechange", () => {
              // `controller` yoksa bu İLK kurulumdur; güncelleme bildirimi gösterme.
              if (yeni.state === "installed" && navigator.serviceWorker.controller) {
                onGuncelleme?.(kayit)
              }
            })
        })
        return kayit
    } catch {
      return null
    }
}

/* Bekleyen sürüme geç ve sayfayı yenile.
 *  `controllerchange` bir kez dinleniyor — iki kez yenilenmeyi önlemek için
 *  bayrak kullanılıyor (bilinen bir tuzak: bazı tarayıcılar olayı tekrarlıyor). */
let yenileniyor = false
const yenile = () => { if (yenileniyor) return; yenileniyor = true; window.location.reload() }
export function swGuncelle(kayit) {
  if (!kayit || !kayit.waiting) { yenile(); return }
  navigator.serviceWorker.addEventListener("controllerchange", yenile)
  kayit.waiting.postMessage({ tip: "SKIP_WAITING" })
  // Yeni işçinin etkinleşmesi (eski önbelleklerin silinmesi) uzun sürünce ya da
  // controllerchange hiç gelmeyince düğme takılı kalıyordu: en geç 5 sn'de yenilenir
  setTimeout(yenile, 5000)
}

/* Bekleyen (henüz etkin olmayan) sürümün damgası ve sürüm notları — "Yeni sürüm hazır"
 *  çubuğunda gösteriliyor. sw.js'deki NOTLAR / GECMIS dizilerinden gelir; eski işçide yoksa boş.
 *  gecmis: [{ surum, notlar }] yeniden eskiye (20 Aralık 2026 — birkaç sürüm atlayan kullanıcı
 *  aradaki notların hepsini görsün diye; bkz. birikenNotlar). */
export function bekleyenSurum(kayit, zamanAsimi = 1500) {
  return new Promise((coz) => {
    const isci = kayit && kayit.waiting
    if (!isci) { coz(null); return }
    let bitti = false
    const kanal = new MessageChannel()
    kanal.port1.onmessage = (e) => {
      if (bitti) return
      bitti = true
      const d = e.data || {}
      coz({
        surum: d.surum || null,
        notlar: Array.isArray(d.notlar) ? d.notlar.filter(Boolean).slice(0, 6) : [],
        gecmis: Array.isArray(d.gecmis) ? d.gecmis.filter(k => k && k.surum && Array.isArray(k.notlar)) : null,
      })
    }
    setTimeout(() => { if (!bitti) { bitti = true; coz(null) } }, zamanAsimi)
    try { isci.postMessage({ tip: "SURUM" }, [kanal.port2]) } catch { if (!bitti) { bitti = true; coz(null) } }
  })
}

/* Sürüm damgası "GG-AA-YYYY-N" → sıralanabilir sayı (tanınmazsa null) */
export function surumSirasi(s) {
  const m = /^(\d{2})-(\d{2})-(\d{4})-(\d+)$/.exec(String(s || ""))
  return m ? ((+m[3]) * 10000 + (+m[2]) * 100 + (+m[1])) * 1000 + (+m[4]) : null
}

/* Çalışan sürümden (mevcut) bekleyen sürüme kadar yayınlanan bütün sürümlerin notları,
 *  yeniden eskiye: [{ surum, notlar }]. Çalışan sürüm bilinmiyorsa ya da geçmiş yoksa
 *  yalnız bekleyen sürümün notları. */
export function birikenNotlar(bekleyen, mevcut) {
  if (!bekleyen) return []
  const tek = bekleyen.notlar && bekleyen.notlar.length ? [{ surum: bekleyen.surum, notlar: bekleyen.notlar }] : []
  const alt = surumSirasi(mevcut), ust = surumSirasi(bekleyen.surum)
  if (!bekleyen.gecmis || alt == null || ust == null) return tek
  const l = bekleyen.gecmis.filter(k => { const s = surumSirasi(k.surum); return s != null && s > alt && s <= ust && k.notlar.length })
  return l.length ? l : tek
}

/* "19-12-2026-3" → "19 Aralık 2026 · 3. yayın" */
const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
export function surumAdi(s) {
  const m = /^(\d{2})-(\d{2})-(\d{4})-(\d+)$/.exec(String(s || ""))
  return m ? `${+m[1]} ${AYLAR[+m[2] - 1]} ${m[3]} · ${m[4]}. yayın` : (s || "")
}

/* Ayarlar → Sürüm notları (20 Aralık 2026): çalışan sürüm ve son sürümlerin notları.
 *  Önce çalışan işçiye sorulur (internetsiz de çalışır); işçi yoksa (geliştirme ya da ilk
 *  açılış) sw.js okunup GECMIS satırı çözülür. → { surum, gecmis: [{ surum, notlar }] } | null */
export async function surumNotlari(zamanAsimi = 1500) {
  const isciden = await new Promise((coz) => {
    if (!destekVar() || !navigator.serviceWorker.controller) { coz(null); return }
    let bitti = false
    const kanal = new MessageChannel()
    kanal.port1.onmessage = (e) => { if (!bitti) { bitti = true; coz(e.data || null) } }
    setTimeout(() => { if (!bitti) { bitti = true; coz(null) } }, zamanAsimi)
    try { navigator.serviceWorker.controller.postMessage({ tip: "SURUM" }, [kanal.port2]) } catch { if (!bitti) { bitti = true; coz(null) } }
  })
  if (isciden && Array.isArray(isciden.gecmis)) return { surum: isciden.surum || null, gecmis: isciden.gecmis }
  try {
    const metin = await (await fetch("/sw.js", { cache: "no-store" })).text()
    const g = /^const GECMIS = (\[.*\])$/m.exec(metin)
    const s = /const SURUM = "([^"]+)"/.exec(metin)
    return { surum: (isciden && isciden.surum) || (s ? s[1] : null), gecmis: g ? JSON.parse(g[1]) : [] }
  } catch {
    return isciden ? { surum: isciden.surum || null, gecmis: [] } : null
  }
}

/* Çalışan servis işçisinin sürüm damgası. Panelde gösteriliyor ki "hangi kod
 *  çalışıyor" sorusu tahminle değil bakarak cevaplansın. */
export function swSurum(zamanAsimi = 1500) {
  return new Promise((coz) => {
    if (!destekVar() || !navigator.serviceWorker.controller) { coz(null); return }
    let bitti = false
    const kanal = new MessageChannel()
    kanal.port1.onmessage = (e) => {
      if (bitti) return
        bitti = true
        coz(e.data && e.data.surum ? e.data.surum : null)
    }
    setTimeout(() => { if (!bitti) { bitti = true; coz(null) } }, zamanAsimi)
    try {
      navigator.serviceWorker.controller.postMessage({ tip: "SURUM" }, [kanal.port2])
    } catch { if (!bitti) { bitti = true; coz(null) } }
  })
}

/* Kabuk saklandı mı? Soğuk açılış teşhisinin can alıcı sorusu: veri önbelleği
 *  doluyken bile kabuk boşsa uygulama çevrimdışı AÇILMAZ ama açıkken her şey
 *  çalışır — karşılaşılan belirti buydu. */
export function kabukDurumu(zamanAsimi = 1500) {
  return new Promise((coz) => {
    if (!destekVar() || !navigator.serviceWorker.controller) { coz(null); return }
    let bitti = false
    const kanal = new MessageChannel()
    kanal.port1.onmessage = (e) => {
      if (bitti) return
        bitti = true
        coz(Boolean(e.data && e.data.kabuk))
    }
    setTimeout(() => { if (!bitti) { bitti = true; coz(null) } }, zamanAsimi)
    try {
      navigator.serviceWorker.controller.postMessage({ tip: "KABUK_DURUM" }, [kanal.port2])
    } catch { if (!bitti) { bitti = true; coz(null) } }
  })
}

/* Önbellek dökümü: hangi önbellekte kaç kayıt var.
 *  BAYT SAYMIYORUZ bilerek — her yanıtın gövdesini okumak gerekirdi ve veri
 *  önbelleği onlarca MB olabilir. Toplam yer zaten `navigator.storage.estimate()`
 *  ile Depolama bölümünde gösteriliyor; burada "kaç dosya" yeterli. */
export async function onbellekDokumu() {
  try {
    const adlar = (await caches.keys()).filter(a => a.startsWith("vukuf-"))
    const satirlar = []
    for (const ad of adlar) {
      const k = await caches.open(ad)
      satirlar.push({ ad, adet: (await k.keys()).length })
    }
    return satirlar.sort((a, b) => b.adet - a.adet)
  } catch {
    return []
  }
}

/* Kill switch: bütün vukuf önbelleklerini sil, servis işçisini kaydından
 *  düşür, sayfayı yenile. "Bayat kod" şüphesi doğduğunda ilk başvurulacak yer.
 *  localStorage'a DOKUNMUYOR — kullanıcının işaretleri, notları, ayarları
 *  burada silinmez; onlar için Sıfırla bölümü var. */
export async function onbellegiTemizle() {
  let silinen = 0
  try {
    const adlar = (await caches.keys()).filter(a => a.startsWith("vukuf-"))
    for (const ad of adlar) { if (await caches.delete(ad)) silinen++ }
  } catch { /* yoksay */ }
  try {
    if (destekVar()) {
      const kayitlar = await navigator.serviceWorker.getRegistrations()
      await Promise.all(kayitlar.map(k => k.unregister()))
    }
  } catch { /* yoksay */ }
  return silinen
}

/* Toplu ön yükleme — servis işçisine adres listesi gönderir, ilerlemeyi
 *  `onIlerleme({tamam, hata, toplam})` ile bildirir. Dönen fonksiyon dinleyiciyi
 *  kaldırır. İndirme İŞÇİDE yürüyor: sayfa kapansa bile sürer. */
// zorla (18 Kasım 2026): true → önbellekte olanlar da yeniden indirilir ("Yeniden indir");
// false → işçi zaten inmiş dosyaları atlar (yarıda kalan indirme kaldığı yerden sürer).
export function onYukle(adresler, onIlerleme, zorla = false) {
  if (!destekVar() || !navigator.serviceWorker.controller) return () => {}
  // Her indirmenin kimliği var: işçi kuyruktaki başka bir indirmenin bildirimini de yayınlıyor,
  // yalnız bu indirmeninki dinlenir. (Kimliksiz bildirim = eski sürüm işçi → eskisi gibi kabul.)
  const kimlik = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
  const dinle = (e) => {
    const d = e.data || {}
    if (d.tip === "ON_YUKLE_ILERLEME" && (!d.kimlik || d.kimlik === kimlik)) onIlerleme?.(d)
  }
  navigator.serviceWorker.addEventListener("message", dinle)
  navigator.serviceWorker.controller.postMessage({ tip: "ON_YUKLE", adresler, zorla, kimlik })
  return () => navigator.serviceWorker.removeEventListener("message", dinle)
}
