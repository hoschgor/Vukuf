/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — SERVİS İŞÇİSİ
   public/sw.js        (site kökünden servis edilmeli: kapsamı tüm origin)

   ── NİÇİN ELDE YAZILDI, vite-plugin-pwa DEĞİL ──────────────────────────────
   Eklenti derleme anında bir "precache manifest" üretir ve oradaki her şeyi ilk
   açılışta indirir. Bizim public/ klasörümüz ~62 MB (kitap metinleri 42 MB) —
   bunu ilk açılışta indirtmek kabul edilemez. Ayrıca yeni bir bağımlılık ve
   derleme sihri girmiş olurdu. Onun yerine ÇALIŞMA ZAMANI ÖNBELLEĞİ: kullanıcı
   neyi açtıysa o çevrimdışı çalışır. Toplu indirme ayrı ve İSTEĞE BAĞLI olacak.

   ── ÖNBELLEK BÖLÜNMESİ — EN ÖNEMLİ KARAR ───────────────────────────────────
   Üç ayrı önbellek var ve ikisi sürümlü, biri DEĞİL:
     vukuf-kabuk-<SURUM>   → index.html (gezinme yanıtı)
     vukuf-varlik-<SURUM>  → /assets/* (Vite'ın hash'li JS/CSS'i)
     vukuf-veri            → SÜRÜMSÜZ: json, font, görsel
   Sebep: her yayında sürüm artınca kabuk ve varlık önbellekleri silinir (eski
   kod kalmasın). Ama VERİ önbelleği silinmemeli — kullanıcının indirdiği 40 MB
   kitap metni her güncellemede yeniden inmemeli. Veri tazeliği "bayatken
   tazele" ile sağlanıyor: önbellekten anında veriliyor, arkada yenisi çekilip
   üzerine yazılıyor.

   ── BAYAT KOD TUZAĞI ───────────────────────────────────────────────────────
   Servis işçisinin bilinen bedeli: yeni sürüm yayınlanır, cihaz eskisini
   çalıştırmaya devam eder, olmayan hatalar aranır. Üç önlem birlikte konuldu:
     1) `skipWaiting` KENDİLİĞİNDEN çağrılmıyor — kullanıcı okurken uygulamayı
        altından çekmek doğru değil. Sayfa "yeni sürüm var" çubuğu gösteriyor,
        dokununca SKIP_WAITING mesajı geliyor.
     2) Gezinme istekleri ÖNCE AĞDAN çekiliyor (network-first) — çevrimiçiyken
        her zaman en yeni index.html, dolayısıyla en yeni hash'li paket.
     3) Ayarlar > Veriler > Çevrimdışı'da "önbelleği temizle ve yenile" var.

   ⚠ YAYIN ÖNCESİ: aşağıdaki SURUM değerini artırın. Artırılmazsa yeni kabuk ve
     varlık önbelleği oluşmaz; hash'li dosya adları değiştiği için uygulama yine
     de çalışır ama eski varlıklar önbellekte birikir.
   ═══════════════════════════════════════════════════════════════════════════ */

const SURUM = "28-12-2026-1"
// Sürüm notları: araclar/surum.py yazar; sayfadaki "Yeni sürüm hazır" çubuğu bekleyen işçiden SURUM mesajıyla alır
const NOTLAR = ["Ana menü yenilendi: yan menüde sayfa eğik kart olarak yanda görünüyor, menü açıkken sayfa değiştirilebiliyor.", "Menü istenirse altta ya da solda dallı çubuk olabiliyor ve sürüklenerek taşınabiliyor.", "Sayfa geçişleri kitap gibi çevirme ya da yığından (Ayarlar → Ana menü)."]
// Son sürümlerin notları (yeniden eskiye) — birkaç sürüm atlayan kullanıcı aradakilerin hepsini görür
const GECMIS = [{"surum": "28-12-2026-1", "notlar": ["Ana menü yenilendi: yan menüde sayfa eğik kart olarak yanda görünüyor, menü açıkken sayfa değiştirilebiliyor.", "Menü istenirse altta ya da solda dallı çubuk olabiliyor ve sürüklenerek taşınabiliyor.", "Sayfa geçişleri kitap gibi çevirme ya da yığından (Ayarlar → Ana menü)."]}, {"surum": "26-12-2026-1", "notlar": ["Haşiye/dipnot kutusu kapanınca işaretine dönülüyor.", "Açık konumda da kapatma düğmesi var.", "Ardışık Arapça kısımlarda her dipnot kendi kısmının altında.", "Eser açılışında hemen kaydırınca oluşan sayfa atlaması giderildi."]}, {"surum": "25-12-2026-2", "notlar": ["Önerilen okuma düzeninde haşiye ve dipnotlar varsayılan olarak altında açılıyor."]}, {"surum": "25-12-2026-1", "notlar": ["Eserlerde haşiyeler için Gizli / Açık seçeneği eklendi.", "Açıkken haşiye metni dallı bir kutuda satır içinde görünüyor."]}, {"surum": "23-12-2026-2", "notlar": ["Haşiye penceresi üst perdenin altından başlıyor.", "Haşiyeden açılan lügat penceresi haşiyeye dokununca kapanıyor."]}, {"surum": "23-12-2026-1", "notlar": ["Eserlerde kelime altında anlam için Lügat / Renk / Renksiz seçeneği eklendi.", "Haşiyelerde lügat renklendirmesi geldi, haşiye penceresi ekran dışına taşmıyor."]}, {"surum": "22-12-2026-6", "notlar": ["Âyet geçişlerinde doğal nefes sesleri korunuyor."]}, {"surum": "22-12-2026-5", "notlar": ["Âyet geçişlerindeki kesilme hissi giderildi.", "Video ve Kesintisiz okumada âyetler birbirine akarak bağlanıyor."]}, {"surum": "22-12-2026-4", "notlar": ["Oynatıcıya deneysel Kesintisiz okuma seçeneği eklendi."]}, {"surum": "22-12-2026-3", "notlar": ["Oynatıcıya deneysel Kesintisiz okuma seçeneği eklendi.", "Âyetler arada boşluk olmadan tek parça gibi okunuyor."]}, {"surum": "22-12-2026-2", "notlar": ["Âyet Tasarımı videolarında âyet geçişlerindeki kısa ses takılması giderildi."]}, {"surum": "22-12-2026-1", "notlar": ["Görsel / Video bölümünün adı Âyet Tasarımı oldu.", "Çoklu âyet videolarında sesler arada duraksama olmadan birleşiyor. Dal animasyonu yumuşak dal gibi sallanacak şekilde yenilendi."]}, {"surum": "21-12-2026-11", "notlar": ["Dal animasyonu yumuşak dal gibi doğal sallanacak şekilde yenilendi.", "Dallar hep çizili, Kur'ân'da kaydırma animasyonu durdurmuyor."]}, {"surum": "21-12-2026-10", "notlar": ["Sayfa sonu dal canlandırması Kur'ân ve eserler için ayrı seçilebilir oldu.", "Kur'ân'da kaydırırken de açılır."]}, {"surum": "21-12-2026-9", "notlar": ["Sayfa sonu dal canlandırması Kur'ân ve eserler için ayrı seçilebilir oldu.", "Eserlerde dal canlandırmasının geç açılması giderildi."]}, {"surum": "21-12-2026-8", "notlar": ["Ufak odak modu geliştirmesi yapıldı."]}, {"surum": "21-12-2026-7", "notlar": ["Tema paylaşma özelliği eklendi."]}, {"surum": "21-12-2026-6", "notlar": ["Odak Modu isimlendirildi."]}, {"surum": "21-12-2026-5", "notlar": ["Buton stilleri güncellendi.", "Okuma Ekranı \"(Önerilen)\" seçeneği ilave edildi.", "Ana menü için sadeleştirme seçeneği eklendi.", "Birkaç kullanım kolaylığı geliştirmesi yapıldı."]}, {"surum": "21-12-2026-4", "notlar": ["Muhtelif Eserler'e kelime altında anlam (Risale lügatinden) eklendi."]}, {"surum": "21-12-2026-3", "notlar": ["KFGQPC'nin desteklemediği karakterler (؟ ؛ Farsça rakamlar ve harfler) artık Klasik yazı tipinden gösteriliyor."]}, {"surum": "21-12-2026-2", "notlar": ["Sayfa numarası ve dalı büyütülebiliyor.", "Dal canlandırması ayarı ana menüye, Ayarlar → Düğme boyutu bölümüne taşındı."]}, {"surum": "21-12-2026-1", "notlar": ["Bölüm modundan çıkınca menünün açık görünmesi giderildi."]}, {"surum": "20-12-2026-9", "notlar": ["Sayfa sonu çizgisi artık dal biçiminde.", "Açılma canlandırması ayarlardan açılıp kapatılabiliyor. Kelime altı anlamlarla kaydırma hafifletildi.", "Sayfalar ölçülüp yerinde tutuluyor."]}, {"surum": "20-12-2026-8", "notlar": ["Okuma ekranındaki kasma sorunu incelendi."]}, {"surum": "20-12-2026-7", "notlar": ["Sayfa sonlarındaki dal animasyonunun sistemi yavaşlatması hatası üzerine incelemeler devam ediyor."]}, {"surum": "20-12-2026-6", "notlar": ["Kur'ân'a bölüm modu eklendi: âyet âyet okuma, uzun âyetler vakıf yerlerinden bölünüyor, otomatik geçiş okuma hızına göre ayarlanıyor ve hız düğmesiyle görerek değiştirilebiliyor.", "Gösterilecek bilgiler ve arka plan seçilebiliyor, aşağı çekince moddan çıkılıyor. Ebrû teması eklendi, yeni tema ilk seferde kaydedilebiliyor. Seçili düğmeler dal süslü oldu.", "Sayfa sonu çizgilerine dal animasyonu eklendi."]}, {"surum": "20-12-2026-5", "notlar": ["Menülerdeki seçili ögelerin görünümü (dal sarmasıyla gösteriliyor.) güncellendi."]}, {"surum": "20-12-2026-4", "notlar": ["Eser içi aramada önizleme sağa sola kaydırılarak önceki ve sonraki sonuca geçiyor.", "Yazı panelindeki sekme çubuğu parmakla kayabilme özelliği eklendi."]}, {"surum": "20-12-2026-3", "notlar": ["Arama önizlemesinde sağa sola kaydırarak önceki ve sonraki sonuca geçiliyor.", "Sağa sola geçişler daha akıcı.", "Boyut panelinde Yazı, Arayüz ve Birlikte seçenekleri var.", "Sekme çubuğu kolay kayıyor."]}, {"surum": "20-12-2026-2", "notlar": ["Özel temada renkler anında uygulanıyor ve kaydedince pencere açık kalıyor.", "Yakınlaştırınca altta yazı ve arayüz boyutu paneli açılıyor.", "Kâbe yayını güncellendi."]}, {"surum": "20-12-2026-1", "notlar": ["Canlı yayınlara Kâbe ve Mescid-i Nebevî eklendi.", "Yazı paneline Arayüz sekmesi ve sayfa çevirme eklendi.", "Yakınlaştırınca yazıyı büyütme önerisi getirildi."]}, {"surum": "19-12-2026-16", "notlar": ["İnceleme'ye hazır incelemeler, geçmiş incelemeler ve vakıf işaretleri sayımı eklendi.", "Sonuçların geçtiği yerler listelenip mushafta gösterilebilir."]}, {"surum": "19-12-2026-15", "notlar": ["İnceleme'ye hazır incelemeler ve yazılışların otomatik sınıflanması eklendi."]}, {"surum": "19-12-2026-14", "notlar": ["Sürüm notları gün, hafta ve ay olarak çekmecelerde gruplanabilir."]}, {"surum": "19-12-2026-13", "notlar": ["İnceleme'ye bulunan yazılışlar listesi eklendi: İstenmeyen yazılışlar sayımdan çıkarılabilir."]}, {"surum": "19-12-2026-12", "notlar": ["İnceleme'de geçişlerin listesi ve çıkarma işlemi gösterimi eklendi."]}, {"surum": "19-12-2026-11", "notlar": ["İnceleme'ye ilk ve son geçiş bilgisi eklendi: Kelimenin geçtiği sûrelerin Kur'ân'daki âyet, kelime ve harf aralığı görülebilir."]}, {"surum": "19-12-2026-10", "notlar": ["İnceleme'ye özel biçim araması eklendi: Kelimeden harf çıkarılıp yandaki kelimelerden harf eklenerek arama yapılabilir."]}, {"surum": "19-12-2026-9", "notlar": ["İnceleme'ye Ölçü sekmesi eklendi: İki yer arasındaki âyet, kelime ve harf sayısı ile Kur'ân'ın başından itibaren konum görülebilir."]}]

const KABUK = `vukuf-kabuk-${SURUM}`
const VARLIK = `vukuf-varlik-${SURUM}`
const VERI = "vukuf-veri"          // SÜRÜMSÜZ — bilerek
const SES = "vukuf-ses"            // SÜRÜMSÜZ ve AYRI — aşağıdaki nota bak

// Veri sayılan uzantılar (bayatken tazele ile yönetilir)
// `.webmanifest` BURADA YOK (11 Ekim 2026): uygulama ayar dosyası sürümsüz veri
// önbelleğinden "bayatken tazele" ile veriliyordu; Android kurulumda sayfanın
// o an elindeki manifest'i kullandığı için `display: fullscreen` değişikliği
// sürüm atlansa, uygulama silinip yüklense bile görülmüyordu (eski manifest).
// Artık manifest işçiden hiç geçmiyor, doğrudan ağdan geliyor.
// `webp`, `avif`, `gif` EKLENDİ (24 Ekim 2026): raf resimleri public/raflar/*.webp;
// desen yalnız png/jpg/svg tanıdığı için işçi bu istekleri hiç ele almıyordu →
// önbelleğe girmiyor, internet yokken kitaplıktaki resimler gelmiyordu.
const VERI_DESENI = /\.(json|ttf|otf|woff2?|png|jpe?g|webp|avif|gif|svg|ico)$/i

/* ── YÖNLENDİRME TUZAĞI ───────────────────────────────────────────────────
   Sunucu "/" için yönlendirme yapıyorsa yanıtın `redirected` bayrağı true olur; böyle bir yanıt
   önbellekten bir GEZİNME isteğine verilirse tarayıcı reddeder ve soğuk açılışta beyaz ekran
   kalır (uygulama açıkken sorun görünmez). Çözüm: bayrağı taşımayan yeni bir yanıt kurmak. */
async function yonlendirmesiz(y) {
  if (!y || !y.redirected) return y
  const govde = await y.blob()
  return new Response(govde, { status: y.status, statusText: y.statusText, headers: y.headers })
}

/* Kabuk araması — ÜÇ anahtar ve iki gevşetme birden.
   `ignoreVary`: sunucu `Vary: Accept-Encoding` gönderiyorsa, sonradan kurulan
     sentetik istek başlıkları tutmadığı için eşleşme SESSİZCE başarısız olur.
   `ignoreSearch`: ana ekrandan açılış bazen `?` ekli bir adresle gelir.
   Anahtar sırası: "/" → "/index.html" → isteğin kendisi. */
async function kabukBul(istek) {
  const k = await caches.open(KABUK)
  const secenek = { ignoreVary: true, ignoreSearch: true }
  return (await k.match("/", secenek))
      || (await k.match("/index.html", secenek))
      || (istek ? await k.match(istek, secenek) : null)
      || null
}

/* Kabuğu ağdan alıp sakla. Hem kurulumda hem etkinleşmede hem de her başarılı
   gezinmede çağrılıyor — kurulum anında ağ yoksa bile ilk çevrimiçi açılışta
   telafi edilsin diye. Tek bir yere bırakmak, o yer başarısız olduğunda
   uygulamayı kalıcı olarak çevrimdışı-çalışmaz bırakıyordu. */
async function kabugaAl() {
  try {
    const y0 = await fetch(new Request("/", { cache: "reload" }))
    if (!y0 || !y0.ok) return false
    const y = await yonlendirmesiz(y0)
    const k = await caches.open(KABUK)
    await k.put("/", y.clone())
    await k.put("/index.html", y.clone())
    return true
  } catch { return false }
}

/* ── UYGULAMA PARÇALARINI ÖNDEN AL (29 Eylül 2026) ────────────────────────
   Sayfalar artık ayrı parçalar (App.jsx → lazy): açılış yalnız Kitaplık'ı
   indiriyor. Ama /assets yalnız İSTENDİĞİNDE önbelleğe alınıyordu — hiç
   açılmamış bir sayfanın (ör. Kur'ân) parçası önbellekte olmaz, çevrimdışı
   açılamazdı. Derleme `varlik-listesi.json` üretiyor (vite.config.js);
   kurulumda listedeki HER dosya bu sürümün varlık önbelleğine alınıyor.
   Böylece bir kez çevrimiçi açılan sürüm tamamen çevrimdışı çalışır.
   İndirilen miktar eskisiyle aynı (eskiden tek paket hepsini içeriyordu);
   fark, telefonun artık hepsini açılışta AYRIŞTIRMAMASI.
   Hata kurulumu DÜŞÜRMEZ: liste yoksa (geliştirme, eski derleme) eski
   davranış — istendikçe önbelleğe alma — sürer. */
const LISTE = "/varlik-listesi.json"
async function varliklariAl() {
  try {
    const y = await fetch(new Request(LISTE, { cache: "no-store" }))
    if (!y || !y.ok) return
    const tur = (y.headers.get("content-type") || "").toLowerCase()
    if (tur.includes("text/html")) return              // SPA yönlendirmesi: liste yok
    const { dosyalar } = await y.json()
    if (!Array.isArray(dosyalar)) return
    const k = await caches.open(VARLIK)
    // Aynı anda en çok 6 istek — telefonda ağı boğmasın
    const kuyruk = dosyalar.filter(d => typeof d === "string" && d.startsWith("/assets/"))
    const isci = async () => {
      while (kuyruk.length) {
        const d = kuyruk.shift()
        try {
          if (await k.match(d)) continue
          const v = await fetch(new Request(d, { cache: "reload" }))
          const vt = (v.headers.get("content-type") || "").toLowerCase()
          if (saklanabilir(v) && !vt.includes("text/html")) await k.put(d, v)
        } catch { /* tek dosya düşerse ötekiler sürsün */ }
      }
    }
    await Promise.all(Array.from({ length: 6 }, isci))
  } catch { /* liste okunamadı — istendikçe önbelleğe alma sürer */ }
}

/* ── KURULUM ────────────────────────────────────────────────────────────── */
self.addEventListener("install", (olay) => {
  olay.waitUntil(Promise.all([kabugaAl(), varliklariAl()]))
})

/* ── ETKİNLEŞME ───────────────────────────────────────────────────────────
   Eski SÜRÜMLÜ önbellekler siliniyor; `vukuf-veri` korunuyor. */
self.addEventListener("activate", (olay) => {
  olay.waitUntil((async () => {
    const adlar = await caches.keys()
    await Promise.all(adlar.map(ad => {
      if (!ad.startsWith("vukuf-")) return null
      if (ad === KABUK || ad === VARLIK || ad === VERI || ad === SES || ad === "vukuf-ses-motoru") return null
      return caches.delete(ad)
    }))
    // Eski işçilerin veri önbelleğine koyduğu bayat manifest kaydını sil.
    try {
      const kv = await caches.open(VERI)
      for (const r of await kv.keys()) {
        if (new URL(r.url).pathname.endsWith(".webmanifest")) await kv.delete(r)
      }
    } catch { /* temizlik başarısızsa da sorun değil — artık okunmuyor */ }
    await self.clients.claim()
    // Kurulum sırasında ağ yoksa kabuk boş kalmış olabilir; burada telafi et.
    if (!(await kabukBul(null))) await kabugaAl()
    // Parçalar için de aynı telafi (önbellekte olanlar atlanıyor, ucuz)
    await varliklariAl()
  })())
})

/* ── STRATEJİLER ─────────────────────────────────────────────────────────── */

/* ── KÂRİ SESLERİ ─────────────────────────────────────────────────────────
   Sesler DIŞ KAYNAKTAN (everyayah.com) geliyor ve iki ayrı kuralı çiğniyor:

   1) `type === "basic"` ŞARTI TUTMUYOR. CORS'lu bir dış yanıtın türü "cors"tur.
      Aşağıdaki `saklanabilir()` yalnız "basic" kabul ettiği için, toplu indirme
      SESSİZCE HİÇBİR ŞEY SAKLAMAZDI — ilerleme çubuğu dolar, önbellek boş kalırdı.
      Bu yüzden sesler için ayrı bir ölçüt var. "opaque" YİNE kabul edilmiyor:
      içeriği okunamaz, 404 bile başarılı görünür ve kotada şişer.

   2) OYNATICI KISMİ İSTEK (Range) GÖNDERİYOR. `<audio>` bir mp3'ü çoğu zaman
      `Range: bytes=0-` ile ister ve buna 200 yerine 206 + `Content-Range` bekler.
      Önbellekteki tam yanıtı olduğu gibi vermek Safari'de sessizce başarısız
      olur. Bu yüzden istek Range taşıyorsa yanıt burada DİLİMLENİP 206 olarak
      kuruluyor.

   Önbellek AYRI (`vukuf-ses`): yüzlerce MB olabiliyor, kullanıcı metinleri
   silmeden sesleri silebilsin ve kota hesabı karışmasın diye.

   ── DİYANET HAFIZLARI (12 Kasım 2026) ─────────────────────────────────────
   Türk hafızların âyet âyet kayıtları kuran.diyanet.gov.tr'den geliyor
   (data/hooks/useAudioPlayer.js → DIYANET_SES_URL). Bu kök listede değilken
   toplu indirme onları "veri" sanıp CORS'suz çekiyordu → yanıt opak → hiçbiri
   saklanmıyordu (internetsiz dinleme çalışmıyordu). Artık ses sayılıyor:
   CORS kipinde indirilip `vukuf-ses`e giriyor, çalarken oradan veriliyor.
   Sunucu `Cross-Origin-Resource-Policy: same-site` gönderdiği için oynatıcı bu
   adresleri zaten `crossorigin="anonymous"` ile istiyor; işçi isteği olduğu gibi
   iletiyor, önbellekten verilen yanıt da sayfa tarafında sorunsuz çalıyor.
   Ekstralar → Kur'an Dinle'nin uzun kayıtları (archive.org, way2quran) burada
   YOK: indirilmiyorlar, doğrudan akıyorlar — işçi onlara dokunmuyor. */
const SES_KOKLERI = [
  "https://everyayah.com/",
  "https://kuran.diyanet.gov.tr/api/audio/",
]

function sesMi(url) {
  const u = String(url)
  return SES_KOKLERI.some(k => u.startsWith(k))
}

function saklanabilirSes(y) {
  return y && y.ok && (y.type === "basic" || y.type === "cors")
}

async function menzilYaniti(yanit, menzilBasligi) {
  const tampon = await yanit.arrayBuffer()
  const toplam = tampon.byteLength
  const m = /bytes=(\d*)-(\d*)/.exec(menzilBasligi || "")
  let bas = m && m[1] ? parseInt(m[1], 10) : 0
  let son = m && m[2] ? parseInt(m[2], 10) : toplam - 1
  if (!Number.isFinite(bas) || bas < 0) bas = 0
  if (!Number.isFinite(son) || son >= toplam) son = toplam - 1
  if (bas > son) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${toplam}` } })
  }
  const parca = tampon.slice(bas, son + 1)
  return new Response(parca, {
    status: 206,
    statusText: "Partial Content",
    headers: {
      "Content-Type": yanit.headers.get("content-type") || "audio/mpeg",
      "Content-Length": String(parca.byteLength),
      "Content-Range": `bytes ${bas}-${son}/${toplam}`,
      "Accept-Ranges": "bytes",
    },
  })
}

async function sesVer(istek) {
  const k = await caches.open(SES)
  // Anahtar Range'SİZ: aynı dosya farklı aralıklarla istendiğinde hep aynı
  // kayda düşsün diye tam adresle aranıyor.
  const bulunan = await k.match(istek.url, { ignoreVary: true })
  const menzil = istek.headers.get("range")
  if (bulunan) return menzil ? menzilYaniti(bulunan, menzil) : bulunan.clone()
  try { return await fetch(istek) } catch { return Response.error() }
}

function saklanabilir(y) {
  // `basic` = aynı kaynaklı ve saydam. Opak (cors dışı) yanıtlar saklanmıyor:
  // içerikleri okunamaz, 404 bile "başarılı" görünür ve kotada şişerler.
  return y && y.ok && y.type === "basic"
}

/* SUNUCUDA YOK MU — iki biçimde gelebiliyor:
     1) Dürüst 404/410.
     2) SPA yönlendirmesi: bazı barındırıcılar (Vercel/Netlify/nginx
        `try_files … /index.html`) olmayan HER adrese 200 ile index.html
        döndürüyor. Bir .json/.ttf adresine HTML gelmesi bu demek; saklanırsa
        dosya "indirildi" sayılıyor ama açıldığında JSON diye HTML okunuyor.
   Her iki durumda da dosya SAKLANMIYOR ve sayfaya "yok" olarak bildiriliyor. */
function sunucudaYok(adres, y) {
  if (!y) return false
  if (y.status === 404 || y.status === 410) return true
  if (!y.ok) return false
  let yol = ""
  try { yol = new URL(adres, self.location.origin).pathname } catch { return false }
  const tur = (y.headers.get("content-type") || "").toLowerCase()
  return VERI_DESENI.test(yol) && tur.includes("text/html")
}

/* Gezinme: önce ağ, ama saklı kabuk varsa en çok KABUK_BEKLE kadar beklenir. İnternet zayıfken
   ağ isteği uzun süre asılı kalıyor, uygulama siyah ekranda bekliyordu; artık süre dolunca saklı
   kabukla hemen açılır, ağdan gelen yanıt arkada kabuğu tazeler (bir sonraki açılışta o kullanılır).
   Hızlı bağlantıda davranış aynı: en yeni kabuk. */
const KABUK_BEKLE = 900
async function agOnce(istek, olay) {
  const agdan = fetch(istek)
    .then(yonlendirmesiz)
    .then(async (y) => {
      if (saklanabilir(y)) {
        const k = await caches.open(KABUK)
        // İki anahtarla birden saklanıyor: hangi adresle açılırsa açılsın bulunsun.
        await Promise.all([k.put("/", y.clone()), k.put("/index.html", y.clone())])
      }
      return y
    })
  const sakli = await kabukBul(istek)
  if (sakli) {
    if (olay) olay.waitUntil(agdan.catch(() => null))
    const y = await Promise.race([agdan.catch(() => null), uyu(KABUK_BEKLE).then(() => null)])
    return y || sakli
  }
  try {
    return await agdan
  } catch {
    const bulunan = await kabukBul(istek)
    if (bulunan) return bulunan
    // Kabuk gerçekten yoksa boş ekran yerine AÇIKLAYICI bir sayfa göster —
    // "hiç gelmiyor" ile "önbellek boş" ayırt edilebilsin.
    return new Response(
      `<!doctype html><meta charset="utf-8">
       <meta name="viewport" content="width=device-width, initial-scale=1">
       <body style="margin:0;display:flex;align-items:center;justify-content:center;
                    height:100vh;font:15px/1.6 -apple-system,system-ui,sans-serif;
                    background:#f4ecd8;color:#2a2118;text-align:center;padding:24px">
         <div><b>Çevrimdışısınız</b><br>
         Uygulama kabuğu henüz saklanmamış.<br>
         Bir kez çevrimiçi açtıktan sonra burası da çalışacak.</div></body>`,
      { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }
    )
  }
}

// Hash'li varlık: önce önbellek. Dosya adı içeriğe bağlı olduğu için tazelik
// sorunu yok — adı değişmeyen dosyanın içeriği de değişmemiştir.
async function oncePreOnbellek(istek, adi) {
  const k = await caches.open(adi)
  const bulunan = await k.match(istek)
  if (bulunan) return bulunan
  const y = await fetch(istek)
  if (saklanabilir(y)) k.put(istek, y.clone())
  return y
}

// Veri: bayatken tazele. Önbellekteki ANINDA veriliyor, arkada yenisi çekilip
// üzerine yazılıyor. Böylece çevrimdışı çalışır, çevrimiçiyken de tazelenir.
async function bayatIkenTazele(istek, adi) {
  const k = await caches.open(adi)
  // `ignoreVary`: toplu indirmede kayıtlar DİZGE adresle konuyor; sonradan
  // gelen gerçek isteğin başlıkları farklı olduğu için Vary eşleşmesi sessizce
  // başarısız olabilirdi — dosya önbellekte olduğu hâlde "yok" sayılırdı.
  const bulunan = await k.match(istek, { ignoreVary: true })
  const agdan = fetch(istek)
    .then(y => {
      // SPA yönlendirmesinin döndürdüğü index.html veri adresi altına saklanmasın.
      if (saklanabilir(y) && !sunucudaYok(istek.url, y)) k.put(istek, y.clone())
      return y
    })
    .catch(() => null)
  if (bulunan) return bulunan
  const y = await agdan
  return y || Response.error()
}

/* ── YÖNLENDİRME ─────────────────────────────────────────────────────────── */
self.addEventListener("fetch", (olay) => {
  const istek = olay.request
  if (istek.method !== "GET") return

  // SES ÖNCE: Range başlığı ve dış kaynak atlamalarından ÖNCE bakılıyor,
  // çünkü ses istekleri her ikisini de taşıyor.
  if (sesMi(istek.url)) { olay.respondWith(sesVer(istek)); return }

  // Aynı kaynaklı kısmi istekler elleçlenmiyor.
  if (istek.headers.has("range")) return

  let url
  try { url = new URL(istek.url) } catch { return }
  // Diğer dış kaynaklar (ör. qurancdn kelime sesi) dokunulmadan geçiyor.
  if (url.origin !== self.location.origin) return

  if (istek.mode === "navigate") { olay.respondWith(agOnce(istek, olay)); return }
  // Parça listesi her zaman ağdan (veri önbelleğine girip bayatlamasın)
  if (url.pathname === LISTE) return
  // Uygulama ayar dosyası her zaman ağdan (bkz. VERI_DESENI notu)
  if (url.pathname.endsWith(".webmanifest")) return
  if (url.pathname.startsWith("/assets/")) { olay.respondWith(oncePreOnbellek(istek, VARLIK)); return }
  if (VERI_DESENI.test(url.pathname)) { olay.respondWith(bayatIkenTazele(istek, VERI)); return }
})

/* ── SAYFAYLA HABERLEŞME ─────────────────────────────────────────────────── */
self.addEventListener("message", (olay) => {
  const veri = olay.data || {}
  if (veri.tip === "SKIP_WAITING") {
    self.skipWaiting()
    return
  }
  if (veri.tip === "KABUK_DURUM") {
    // Panel "kabuk saklandı mı" diye soruyor — soğuk açılış teşhisi için.
    olay.waitUntil((async () => {
      const v = Boolean(await kabukBul(null))
      if (olay.ports && olay.ports[0]) olay.ports[0].postMessage({ kabuk: v })
    })())
    return
  }
  if (veri.tip === "SURUM") {
    // MessageChannel ile geldi: doğrudan cevapla.
    if (olay.ports && olay.ports[0]) olay.ports[0].postMessage({ surum: SURUM, notlar: NOTLAR, gecmis: GECMIS })
    return
  }
  /* TOPLU İNDİRME — GÜVENLİ SÜRÜM (18 Kasım 2026): kitap indirirken uygulamanın çöküp yeniden
     başlaması durumu ile karşılaştık; ağı ve belleği yormayan bir yol amaçlandı.
     • TEK KUYRUK: ikinci bir ON_YUKLE yeni döngü başlatmaz, kuyruğa eklenir.
     • ÖNCEDEN İNMİŞ DOSYA ATLANIR (zorla: false): yarıda kalan indirme kaldığı yerden sürer.
       Varlık keys() ile bakılır (WebKit'te match() gövdeyi belleğe alıyor).
     • GÖVDE KOPYALANMAZ: put(a, y) — clone() okunmayan kopyayı bellekte tamponluyordu.
     • DOSYALAR ARASI SOLUK (60 ms) ve SEYREK BİLDİRİM (~400 ms'de bir + son); bildirim inen
       dosyaların boyunu da taşır (boyutlar: { adres: bayt }), sayfa önbelleği taramaz. */
  if (veri.tip === "ON_YUKLE" && Array.isArray(veri.adresler)) {
    // kimlik: sayfanın hangi indirmeyi dinlediği (kuyruktaki işlerin bildirimleri karışmasın)
    const is = { adresler: veri.adresler.slice(), zorla: !!veri.zorla, kimlik: veri.kimlik || null }
    onYukleKuyruk.push(is)
    if (!onYukleSuruyor) {
      onYukleSuruyor = onYukleYurut().finally(() => { onYukleSuruyor = null })
    }
    olay.waitUntil(onYukleSuruyor)
  }
})

const onYukleKuyruk = []
let onYukleSuruyor = null
const ON_YUKLE_SOLUK = 60          // ms — dosyalar arası
const ON_YUKLE_BILDIRIM = 400      // ms — en sık ilerleme bildirimi
const uyu = (ms) => new Promise(r => setTimeout(r, ms))

async function onYukleYurut() {
  const kVeri = await caches.open(VERI)
  const kSes = await caches.open(SES)
  while (onYukleKuyruk.length) {
    const is = onYukleKuyruk.shift()
    const toplam = is.adresler.length
    let tamam = 0, hata = 0
    // Sunucuda OLMAYAN adresler ayrı bildiriliyor: sayfa bunları sayaçtan
    // düşüyor. Yoksa hiç inemeyecek bir dosya sayacı sonsuza dek eksik tutar
    // (içindekiler dosyası her kitapta yok).
    const yok = []
    let boyutlar = {}
    let sonBildirim = 0
    const bildir = async (son) => {
      const simdi = Date.now()
      if (!son && simdi - sonBildirim < ON_YUKLE_BILDIRIM) return
      sonBildirim = simdi
      const b = boyutlar; boyutlar = {}
      try {
        const hepsi = await self.clients.matchAll()
        hepsi.forEach(c => c.postMessage({ tip: "ON_YUKLE_ILERLEME", kimlik: is.kimlik, tamam, hata, yok, toplam, boyutlar: b }))
      } catch { /* yoksay */ }
    }
    // Önbellekte zaten olanlar (yalnız adresler — gövde okunmaz)
    let mevcut = new Set()
    if (!is.zorla) {
      try {
        const [a, b] = await Promise.all([kVeri.keys(), kSes.keys()])
        mevcut = new Set([...a, ...b].map(r => r.url))
      } catch { mevcut = new Set() }
    }
    for (const a of is.adresler) {
      try {
        const ses = sesMi(a)
        let tam = a
        try { tam = new URL(a, self.location.href).href } catch { /* yoksay */ }
        if (mevcut.has(tam)) { tamam++; await bildir(false); continue }
        // Dış kaynaktan CORS'lu indirme: `mode: "cors"` açıkça isteniyor ki
        // yanıt "opaque" değil "cors" olsun ve içeriği doğrulanabilsin.
        const y = await fetch(a, ses ? { mode: "cors", cache: "no-cache" } : { cache: "no-cache" })
        if (!ses && sunucudaYok(a, y)) {
          yok.push(a); hata++
          // Eski sürüm işçi SPA'nın index.html'ini bu adresle saklamış olabilir;
          // o bayat kayıt da temizleniyor ki sayaç onu "hazır" saymasın.
          await kVeri.delete(a, { ignoreVary: true })
          try { await y.body?.cancel() } catch { /* yoksay */ }
        }
        else {
          const uygun = ses ? saklanabilirSes(y) : saklanabilir(y)
          if (uygun) {
            const bayt = Number(y.headers.get("content-length") || 0)
            await (ses ? kSes : kVeri).put(a, y)
            boyutlar[a] = bayt
            tamam++
          } else { hata++; try { await y.body?.cancel() } catch { /* yoksay */ } }
        }
      } catch { hata++ }
      await bildir(false)
      await uyu(ON_YUKLE_SOLUK)
    }
    await bildir(true)
  }
}
