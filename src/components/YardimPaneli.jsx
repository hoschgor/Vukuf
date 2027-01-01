/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — YARDIM (KULLANIM REHBERİ)
   src/components/YardimPaneli.jsx

   8 Ekim 2026 — ana sayfada ayarların yanında yardım: bölümlerin ve bar öğelerinin ne işe yaradığı, aranabilir biçimde, emir kipi kullanmadan nazik dille.

   YAPI
   • Navbar'daki (?) düğmesi bu paneli açar; gövde Ayarlar'la aynı `AltSayfa`.
   • Üstte arama kutusu: başlık, özet, metin ve gizli anahtar kelimelerde arar
     (aksan/büyük-küçük harf duyarsız, `normHarf`). Arama varken bölüm süzgeci
     devre dışı kalır, bütün rehberde arar.
   • Bölüm çipleri: Tümü · Kitaplık · Kur'ân-ı Kerîm · Dinleme · Hıfz · Görsel ve İzleme ·
     Kitap Okuma · Arama ve Lügat · Ayarlar.
   • Her konu bir kart: simge + başlık + kısa özet; dokununca ayrıntı açılır.
     "Nerede" satırı o özelliğin bulunduğu yolu gösterir (ör. Ayarlar → Görünüm).

   DİL: Açıklamalar edilgen / "-ebilirsiniz" kalıbında; emir kipi yok.
   İÇERİK EKLEMEK: aşağıdaki KONULAR dizisine bir nesne eklemek yeterli.
   ARA BAŞLIK (17 Ekim 2026): `metin` içinde { alt: "Kur'ân-ı Kerîm" } gibi bir öğe
   küçük bir ara başlık olarak çizilir — bir kartta Kur'ân ve Türkçe eserler ayrı
   anlatılabilsin diye (Oynatıcı, Ses ve hız, Devamlı okuma kartları).
   ═══════════════════════════════════════════════════════════════════════════ */

import { Kart } from "./EkstraKart"
import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  Glasses, BookOpen, Search, Pencil, FolderPlus, EyeOff, Sparkles, Menu, Bookmark, Repeat,
  Gem, Feather, Play, Circle, Palette, Settings, Layers, Undo2, Headphones, Volume2,
  MessageSquareText, Brain, ImagePlay, MonitorPlay, List, Eye, Highlighter, Type, Shuffle,
  History, HardDrive, Smartphone, Hash, ChevronDown, X, MousePointerClick, Library, Star,
  RotateCcw, Info, LayoutGrid, BookA, SlidersHorizontal, Share2, Timer, Compass,
  ScanSearch, GalleryHorizontal,
  Trash2,
} from "lucide-react"
import AltSayfa from "./AltSayfa"
import { Secim } from "./AyarOgeleri"
import { useMediaQuery } from "../data/hooks/useMediaQuery"
import { normHarf } from "../data/okumaKayit"

const BOLUMLER = [
  { id: "tumu",    ad: "Tümü" },
  { id: "kitaplik", ad: "Kitaplık" },
  { id: "kuran",   ad: "Kur'ân-ı Kerîm" },
  { id: "dinleme", ad: "Dinleme" },
  { id: "hifz",    ad: "Hıfz" },
  { id: "gorsel",  ad: "Görsel ve İzleme" },
  { id: "kitap",   ad: "Kitap Okuma" },
  { id: "arama",   ad: "Arama ve Lügat" },
  { id: "ayarlar", ad: "Ayarlar" },
]

// metin: paragraflar dizisi · nerede: bulunduğu yol · anahtar: aramada yakalansın diye ek kelimeler
const KONULAR = [
  // ── KİTAPLIK ───────────────────────────────────────────────────────────
  {
    bolum: "kitaplik", ikon: Library, baslik: "Raflar, âlimler ve eserler",
    ozet: "Kitaplıkta gezinmenin temeli.",
    metin: [
      "Her raf bir ilim dalını temsil eder. Rafa dokunulduğunda altında bir çekmece açılır ve o dalın âlimleri listelenir; âlimin adına dokunulunca eserleri görünür, bir esere dokunulduğunda okuma ekranı açılır.",
      "Rafın içindeki dikey kitaplar raftaki eserleri, yatay kitaplar ise âlimleri temsil eder. Bir dikey kitaba dokunarak doğrudan o esere, bir yatay cilde dokunarak da o âlimin bölümüne geçilebilir.",
      "Âlimler rafında bütün âlimler alfabe sırasıyla bir arada bulunur. Bir âlimin farklı raflardaki eserleri burada birlikte görülebilir; eserler yine aynı şekilde açılır.",
      "Birden fazla raf aynı anda açık kalabilir. Geniş ekranda raflar yan yana dizilir. Aynı hizadaki iki raf birlikte açılırsa çekmeceleri de yan yana, her biri kendi rafının altında açılır (ortadaki direk korunur) ve eserler üç sıra hâlinde dizilir; hizada tek raf açıksa çekmece dolabın bütün enince açılır. Kitaplık başlığının yanındaki, arama düğmesinin hemen sağındaki ok simgesiyle bütün raflar tek seferde açılıp kapatılabilir. Kalabalık bir rafta eserler iki sıra hâlinde yana doğru dizilir; raf yana kaydırılarak gezilebilir.",
    ],
    anahtar: "raf çekmece alim âlim âlimler eser kitap aç kategori kısım alfabe tümünü aç kapat iki sıra",
  },
  {
    bolum: "kitaplik", ikon: Search, baslik: "Kitaplıkta arama",
    ozet: "Bütün kitaplıkta, bir rafta ya da bir âlimin eserlerinde arama.",
    nerede: "Kitaplık → başlığın yanındaki büyüteç",
    metin: [
      "Başlığın yanındaki büyüteç bütün kitaplıkta eser ve âlim adlarında arama yapar; sonuca dokunulduğunda ilgili esere ya da âlime gidilir.",
      "Açık bir rafın levhasındaki büyüteç yalnız o rafta, âlim satırındaki büyüteç ise yalnız o âlimin eserleri arasında arar.",
      "Gizlenmiş raflar da aramaya katılsın istenirse arama kutusundaki göz simgesi kullanılabilir.",
    ],
    anahtar: "bul ara kitap âlim isim",
  },
  {
    bolum: "kitaplik", ikon: Pencil, baslik: "Düzenleme ve sıralama",
    ozet: "Rafları, âlimleri ve eserleri sürükleyerek yeniden dizmek.",
    nerede: "Kitaplık → kalem simgesi",
    metin: [
      "Sağ üstteki kalem simgeli düğmeyle düzenleme moduna geçilir. Bu modda raflar, âlimler ve eserler sürüklenerek yeniden sıralanabilir; telefonda kısa bir süre basılı tutulduktan sonra sürükleme başlar.",
      "Düzenlerken kitaplık kısa ve sade görünür: raflar resimsiz levhalara iner ve açık raflar kapanır, böylece bütün raflar bir bakışta sıralanabilir. Âlimleri ya da eserleri sıralamak için bir raf yine açılabilir. Düzenleme bitince seçili raf görünümüne (resimli, çizimli ya da sade) dönülür ve önceden açık olan raflar yeniden açılır.",
      "İş bitince aynı yerdeki onay (✓) düğmesi düzenlemeyi kapatır. Sıralama cihazınızda saklanır ve bir sonraki açılışta aynen durur.",
    ],
    anahtar: "sürükle taşı sırala sıra yer değiştir",
  },
  {
    bolum: "kitaplik", ikon: FolderPlus, baslik: "Özel raf oluşturma",
    ozet: "Sevdiğiniz eserleri kendi rafınızda toplamak.",
    nerede: "Kitaplık → kalem → Raf Ekle",
    metin: [
      "Raf Ekle düğmesiyle önce rafa bir isim verilir, ardından listeden kitaplar seçilir.",
      "Özel rafa alt raflar eklenebilir; isimler kalem simgesiyle değiştirilebilir, kitaplar \"+ Kitap\" düğmesiyle eklenip kırmızı çarpıyla çıkarılabilir. Çöp kutusu simgesi, onay istendikten sonra rafı siler.",
      "Düzenleme sırasında rafın adının yanındaki resim simgesiyle rafa resim eklenebilir: kısım raflarındaki hazır resimlerden biri seçilebilir ya da cihazdan bir resim yüklenebilir. Önizlemede resim sürüklenerek rafta görünecek kısım seçilir. Resim, Kitaplık'ın \"Resimli\" görünümünde gösterilir ve yedeğe de girer.",
    ],
    anahtar: "favori kendi rafım yeni raf alt raf ekle sil resim fotoğraf görsel",
  },
  {
    bolum: "kitaplik", ikon: EyeOff, baslik: "Rafları gizleme",
    ozet: "Kullanılmayan rafları görünümden kaldırmak.",
    nerede: "Kitaplık → kalem → göz simgesi",
    metin: [
      "Göz simgesi gizleme modunu açar; her rafın levhasında beliren göze dokunularak raf gizlenebilir ya da geri getirilebilir. Bir raf açıldığında içindeki âlimlerin yanında da göz belirir; âlimler de aynı şekilde tek tek gizlenebilir. Kendi oluşturduğunuz raflar ve bu rafların alt rafları da aynı yoldan gizlenebilir. Gizliler bu modda soluk görünür.",
      "Bilgisayarda (fareyle) düzenleme modundayken gizleme modunu açmaya gerek yoktur: bir rafın, âlimin ya da alt rafın üzerine gelince göz simgesi belirir, ona tıklanarak gizlenebilir.",
      "Hepsini birden geri getirmek için \"Gizlileri göster\" düğmesi kullanılabilir.",
      "Aynı yerdeki \"Boş rafları gizle\" seçeneği açıldığında içinde eser olmayan raflar, âlimler ve alt raflar kendiliğinden gizlenir; bir rafa sonradan eser eklenirse raf yeniden görünür. Seçenek tekrar dokunularak kapatılabilir.",
    ],
    anahtar: "sakla göster gizli raf boş eser yok âlim alim",
  },
  {
    bolum: "kitaplik", ikon: Library, baslik: "Kitaplık modu",
    ozet: "Tüm eserler, seçilen eserler ya da Risale-i Nûr.",
    nerede: "Ayarlar → Kitaplık modu",
    metin: [
      "Uygulama ilk açıldığında kitaplığın nasıl görüneceği sorulur; bu tercih daha sonra Ayarlar → Kitaplık modu bölümünden değiştirilebilir. Aynı bölümdeki \"Hızlı mod değiştirme\" açıldığında Kitaplık başlığının altında bir mod düğmesi görünür ve mod oradan da değiştirilebilir.",
      "Tüm eserler modunda bütün raflar görünür. Risale-i Nûr modunda Kur'ân-ı Kerîm, Evrâd u Ezkâr ve Risale-i Nûr rafları görünür. Seçilen eserler modunda istenen raflar işaretlenebilir; bir rafın yalnız bazı âlimleri de seçilebilir.",
      "Son ve Sık Okunanlar ile kendi oluşturduğunuz raflar her modda görünür. Mod yalnız görünen rafları değiştirir; sıralama, kayıtlar ve gizleme ayarları korunur.",
      "Arama ve tefeül bölümleri de moda uyar: kapsam seçicide yalnız görünen raflar listelenir, \"Tüm kitaplar\" görünen raflardaki eserleri kapsar; Kur'ân-ı Kerîm rafı görünmüyorsa sûre sonuçları ve Kur'ân seçeneği çıkmaz.",
    ],
    anahtar: "mod kitaplık modu risale nur seçilen eserler tüm eserler raf seç âlim seç",
  },
  {
    bolum: "kitaplik", ikon: Star, baslik: "Son ve Sık Okunanlar",
    ozet: "Okudukça kendiliğinden oluşan iki raf.",
    metin: [
      "Okudukça kitaplıkta iki raf belirir: en son açılan eserler ve en sık okunanlar. Bu raflar da diğerleri gibi sıralanabilir ve gizlenebilir.",
    ],
    anahtar: "son okunan sık okunan istatistik",
  },
  {
    bolum: "kitaplik", ikon: Sparkles, baslik: "Dinamik mod (akan kapaklar)",
    ozet: "Eserleri kapaklarıyla, kaydırarak gezmek.",
    nerede: "Ayarlar → Görünüm → Dinamik Mod",
    metin: [
      "Dinamik mod açıldığında rafların içindeki eserler kapaklarıyla, sağa sola kaydırılarak gezilen akan bir görünümde listelenir.",
      "Ortadaki kapağa dokunmak eseri açar; yandaki bir kapağa dokunmak onu ortaya getirir.",
    ],
    anahtar: "coverflow kapak akan görünüm kaydır",
  },
  {
    bolum: "kitaplik", ikon: LayoutGrid, baslik: "Raf görünümü (resimli, çizimli, sade)",
    ozet: "Rafların içinin nasıl görüneceğini seçmek.",
    nerede: "Ayarlar → Görünüm → Raf Görünümü",
    metin: [
      "Resimli görünümde her bölümün rafında o bölüme özel bir resim yer alır; resim, ekran genişliğine göre aynı oranda gösterilir.",
      "Çizimli görünümde raflar resimsizdir; içlerinde eserleri temsil eden dikey kitaplar, âlimleri temsil eden yatay ciltler, kandil ve mumlar bulunur.",
      "Sade görünümde rafların içi gösterilmez, yalnız raf levhaları kalır; liste en kısa hâline gelir.",
    ],
    anahtar: "resim görsel resimsiz sade çizim raf görünüm mod",
  },
  {
    bolum: "kitaplik", ikon: RotateCcw, baslik: "Kitaplığı sıfırlama",
    ozet: "Sıralamayı ve özel rafları başlangıç hâline döndürmek.",
    nerede: "Kitaplık → kalem → Sıfırla",
    metin: [
      "Sıfırla düğmesi sıralamayı, gizli ve özel rafları ve okuma istatistiklerini başlangıç hâline döndürür. Yanlışlıkla dokunulmasın diye üç kez onay ister; \"vazgeç\" ile iptal edilebilir.",
    ],
    anahtar: "sıfırla başa dön temizle",
  },

  // ── KUR'ÂN OKUMA ───────────────────────────────────────────────────────
  {
    bolum: "kuran", ikon: Menu, baslik: "Sûre menüsü",
    ozet: "Sûre, cüz ve hizb arasında hızlı geçiş.",
    nerede: "Kur'ân-ı Kerîm → bardaki menü simgesi",
    metin: [
      "Menüde Sûre ve Cüz olarak iki başlık bulunur; bir cüz açıldığında hizbleri de listelenir. Bir sûreye, cüze ya da hizbe dokunulduğunda doğrudan oraya gidilir.",
      "Menünün üstündeki kutuya sûre adı yazılarak arama yapılabilir.",
    ],
    anahtar: "sure cüz hizb fihrist git atla",
  },
  {
    bolum: "kuran", ikon: Hash, baslik: "Sayfa bilgisi ve sayfaya gitme",
    ozet: "Bulunulan sayfayı görmek, istenen sayfaya geçmek.",
    nerede: "Kur'ân-ı Kerîm → bardaki kitap simgesi",
    metin: [
      "Kitap simgesi bulunulan sayfayı gösterir; dokunulduğunda açılan kutuya sayfa numarası yazılarak istenen sayfaya geçilebilir.",
    ],
    anahtar: "sayfa numara git mushaf sayfası",
  },
  {
    bolum: "kuran", ikon: MousePointerClick, baslik: "Kelime ve âyete dokunma",
    ozet: "Kelime anlamı, âyet meali ve dinleme.",
    metin: [
      "Kelime meali açıkken Arapça bir kelimeye dokunulduğunda kelimenin anlamı ve okunuşu küçük bir pencerede görünür; kelime ya da âyeti buradan dinlenebilir. Penceredeki Kelime ve Âyet seslendirme düğmeleri Ayarlar → Öge Görüntüleme → Kelime penceresinden gizlenebilir.",
      "Âyet numarasına dokunulduğunda âyetin meali ve dinleme düğmeleri açılır: âyet tek başına ya da o âyetten itibaren sûre dinlenebilir.",
      "Kelime meali ve âyet meali, Ayarlar → Meal bölümünden ayrı ayrı açılıp kapatılabilir. Başlangıçta kelime meali kapalı, âyet meali açıktır. Kelime meali kapalıyken kelimeler düz metin gibidir; dokunulduğunda menü açılır (kitap modunda sayfa kenarına dokunmak sayfayı çevirir). Âyet meali kapalıyken balon yine açılır, yalnız meal metni gösterilmez.",
      "Meal açıkken altında yer seçimi belirir: kelime mealinde \"Altında / Kelimede\", âyet mealinde \"Altında / Rozette\". Kelimede ve Rozette eskisi gibidir: meal, kelimeye ya da âyet rozetine dokununca açılan pencerede görünür. Fareyle kullanılan ekranlarda (bilgisayarda) Kelimede seçiliyken kelimenin üzerinde biraz durmak da pencereyi açar; fare kelimeden ve pencereden çıkınca kapanır, tıklanırsa pencere açık kalır. Kelime penceresindeki göz simgesiyle kelime meali oradan da kapatılabilir. Kelime mealinde \"Altında\" seçilirse her Arapça kelimenin hemen altında Türkçe anlamı yazar (birleşik yazılan kelimelerde anlam ilk kelimenin altında bir kez); hıfz açıkken anlamlar gösterilmez. Âyet mealinde \"Altında\" seçilirse âyetler sıra sıra, her âyetin altında meali olacak şekilde gösterilir.",
      "Kelime anlamları altındayken \"Kelimeleri farklı renklendir\" anahtarı açılabilir: her kelime ve altındaki anlamı aynı, komşusundan farklı bir renkte görünür; böylece hangi anlamın hangi kelimeye ait olduğu kolay seçilir. Renkler rastgele dağılır ve anahtar her açıldığında yenilenir. Renkli tecvid, renkli hareke ve kelime/kalıp renklendirmesi bu renklerin üstünde kalır.",
      "Kelime mealinin altındaki \"Morfoloji bilgisi\" anahtarı açıkken kelime penceresinde fiil çekimi (şahıs, sayı, cins, kip; edilgen fiillerde çatı) görünür. Anlamlar kelimelerin altında yazıyorken bu anahtar kapatılırsa kelimeye dokunmak hiçbir şey açmaz; kelimeler düz metin gibi davranır.",
      "Âyet meali altındayken \"Âyetleri renklendir\" açılabilir: her âyetin Arapçası ve altındaki meali aynı renkte görünür, ardışık âyetler farklı renk alır. Renkler rastgele dağılır ve anahtar her açıldığında yenilenir. Kelimeleri farklı renklendir de açıksa kelimeler kendi renklerini alır; lafzatullah ve besmele kendi renginde kalır.",
    ],
    nerede: "Kur'ân-ı Kerîm → Ayarlar → Meal",
    anahtar: "kelime anlam meal çeviri tercüme dinle ses âyet numarası kelime meali âyet meali kapat aç ayar altında gizli satır arası renklendir renkli kelime morfoloji sarf çekim fiil âyet rengi",
  },
  {
    bolum: "kuran", ikon: ScanSearch, baslik: "İnceleme: kelime, harf ve vakıf sayımı",
    ozet: "Bir kelimenin ya da harfin kaç kez geçtiğini görmek.",
    metin: [
      "Menüdeki (barda) \"İncele\" düğmesine dokunulduktan sonra bir kelimeye ya da âyet numarasına dokunulur; inceleme paneli o kelimeyle ya da âyetle açılır. Düğme Ayarlar → Öge Görüntüleme → Menü ögelerinden gizlenebilir.",
      "Panelin üstünde âyetin kelimeleri durur; dokunulan kelime incelenir. Uzun âyetlerde kelimeler tek satırda kaydırılır, yanlardaki oklarla kelime kelime ilerlenebilir; \"Tüm kelimeler\" ile hepsi bir arada görülebilir.",
      "Kelime sayımında kelime harekeli, harekesiz, geniş (ى/ي, ؤ/و, ئ/ي, ة/ه aynı sayılır) ya da başka kelimelerin içinde geçen biçimiyle aranır. Âyet, sayfa, sûre, cüz ve Kur'ân için o yerden önce ve sonra kaç kez geçtiği, bu geçişin kaçıncı olduğu ve en çok geçtiği sûreler gösterilir.",
      "\"Özel biçim\" seçilince incelenen kelimenin ve iki yanındaki kelimenin harfleri kare kare gösterilir. Harflere dokunarak kelimeden harf çıkarılabilir ya da yandaki kelimelerden harf eklenebilir; biçim kutuya elle de yazılabilir. Mushaftaki kelime bölünüşü aranan biçimle aynı olmayabileceği için örneğin والشمس kelimesinden yalnız شمس aranabilir. Arama kelimenin içinde, tam kelime olarak ya da kelime sınırı gözetmeden (iki kelimeye yayılan biçim de bulunur) yapılabilir; \"Harf birliği\" ile ى/ي, ة/ه, ؤ/و, ئ/ي aynı sayılır. \"Bulunan yazılışlar\" listesinde biçimin geçtiği bütün yazılışlar sayılarıyla görünür; yazılışlar yalın, ön ekli, zamirli, ikil/çoğul, birleşik ve farklı kelime olarak sınıflanır; başlangıçta yalnız yalın ve ön ekli olanlar sayılır, öbürleri kendiliğinden ayıklanır. Sınıfa ya da tek bir yazılışa dokunarak sayıma eklenip çıkarılabilir. \"Hazır incelemeler\" çekmecesi, sayısal denge üzerine yaygın yayınlarda geçen sayımları (Yevm, Şehr, Dünyâ ve Âhiret, Melâike ve Şeytân, Kul ve Kâlû, Rahmân ve Rahîm, Cennet ve Cehennem gibi) kural açıklamasıyla tek dokunuşla kurar. Her birinde bu kurala göre hesaplanan sayı ile kaynaklarda geçen sayı yan yana gösterilir; ikisi farklıysa belirtilir. Sayılar her seferinde mushaf verisinden hesaplanır.",
      "\"Geçtiği yerler\" çekmecesinde sayıma giren her geçiş, sûresi, âyeti ve yanındaki kelimelerle listelenir. Bir geçişe dokunulduğunda konumu (sayfa, cüz, Kur'ân'ın başından kaçıncı âyet, kelime ve harf olduğu) üstte yazılır. \"Mushafta göster\" o âyete götürür; panel kapanmadan gizlenir ve \"İncelemeye devam et\" düğmesiyle kaldığı yerden açılır. Böylece her sayının dayanağı tek tek görülebilir.",
      "Ölçü sekmesinde iki uç seçilir: incelenen kelime, kelimenin ilk, önceki, sonraki ya da son geçişi veya elle seçilen bir sûre, âyet ve istenirse kelime (kelime yazılmazsa âyetin tamamı). Her ucun Kur'ân'ın ve sûresinin başından kaçıncı âyet, kelime ve harf olduğu, iki uç arasındaki fark, arada kalan ve uçlar dahil âyet, kelime ve harf sayıları görülür. \"Geçişlerin listesi\"nde kelimenin bütün geçişleri sırasıyla ve Kur'ân'ın kaçıncı âyeti olduklarıyla görünür; A ya da B düğmesi o geçişi uç yapar. Sonuçta sıra numaralarının çıkarma işlemi de yazılır (ör. 3.616 − 2.079 = 1.537). Hazır kalıplar (İlk → Son gibi) seçimi tek dokunuşla kurar; geçişler bütün Kur'ân'da ya da yalnız bu sûrede aranabilir. Kelime sayımı sekmesinde de incelenen kelimenin Kur'ân'ın başından kaçıncı âyet, kelime ve harf olduğu yazar; \"İlk ve son geçtiği yer\" bölümünde kelimenin ilk, incelenen ve son geçişinin konumu ile geçtiği sûrenin Kur'ân'ın kaçıncı âyetinden, kelimesinden ve harfinden kaçıncısına kadar sürdüğü görülür.",
      "Harf sayımında kelimenin harflerinden ya da bütün harflerden biri seçilir; aynı kapsamlarda bu kelimeden önce, bu kelimede ve sonra kaç kez geçtiği ile âyetin, sayfanın, sûrenin ve cüzün kelime ve harf sayıları görünür. Hemzeli biçimler istenirse ana harfe katılır.",
      "Vakıf sekmesinde vakıf işaretleri (م, ط, ج, ز, ص, ق, قف, لا, ∴, س) Kur'ân, sûre, cüz, sayfa ya da âyet kapsamında sayılır: toplam, âyet sonunda ve âyet içinde. \"İşaretli âyet sayısı\" seçilince işaret yerine işareti taşıyan âyetler sayılır. Bir satıra dokunulduğunda o işaretin geçtiği yerler açılır. Kur'ân kapsamında âyet sayısına besmelelerin ve âyet içindeki لا işaretlerinin katıldığı hesap da gösterilir; vakıf işaretlerinin yeri mushaf baskılarına göre değişebilir.",
      "\"Geçmiş incelemeler\" çekmecesinde yapılan incelemeler birikir; dokunulan inceleme kaldığı hâliyle yeniden kurulur. Kayıtlar tek tek ya da toplu silinebilir.",
      "İnceleme modu açıkken mushafta bir kelimeye dokunmak paneli doğrudan o kelimeyle açar. Sayım Diyanet mushaf yazımına göredir; küçük elif ve vakıf işaretleri harf sayılmaz.",
    ],
    nerede: "Kur'ân-ı Kerîm → menü → İncele",
    anahtar: "inceleme sayım say kelime harf kaç kez geçiyor istatistik hesap sûre cüz sayfa harekeli harekesiz vakıf işareti lâ 6666 hazır geçmiş geçtiği yerler",
  },
  {
    bolum: "kuran", ikon: Bookmark, baslik: "Kayıtlar (ayraç)",
    ozet: "Kaldığınız satırı işaretlemek ve oraya dönmek.",
    nerede: "Kur'ân-ı Kerîm → bardaki ayraç simgesi",
    metin: [
      "Bardaki ayraç simgesine dokunulduğunda kayıt koyma kipi açılır: ekranda kaydedilecek satıra dokunulur. Bu sırada altta beliren şeritteki liste simgesi kayıt menüsünü açar, çarpı ise kayıt koymaktan vazgeçer.",
      "Konum seçilince kaydın adı sorulur; kutu boş bırakılırsa kayda sayfa adı verilir (ör. \"Sayfa 87\"). Daha önce kayıt varsa aynı pencerede \"yeni kayıt olarak ekle\" ya da \"bir kaydın yerine koy\" seçilebilir. Kayıtlar menüden yeniden adlandırılabilir ya da silinebilir; bir kayda dokunulduğunda tam o satıra gidilir.",
    ],
    anahtar: "işaret ayraç kaldığım yer kayıt kayıt menüsü",
  },
  {
    bolum: "kuran", ikon: Repeat, baslik: "Tekrar (döngü)",
    ozet: "Bir âyeti, aralığı, sayfayı ya da sûreyi tekrar tekrar dinlemek.",
    nerede: "Kur'ân-ı Kerîm → bardaki döngü simgesi",
    metin: [
      "Döngü simgesiyle bir âyet, bir âyet aralığı, bir sayfa ya da bir sûre istenen sayıda tekrar dinlenebilir. Ezber ve dinleme çalışmalarında kolaylık sağlar.",
    ],
    anahtar: "tekrar döngü loop ezber dinle",
  },
  {
    bolum: "kuran", ikon: Gem, baslik: "İşaretler ve tecvid bilgisi",
    ozet: "Vakıf ve tecvid işaretlerinin anlamları.",
    nerede: "Kur'ân-ı Kerîm → bardaki mücevher simgesi",
    metin: [
      "Mücevher simgesi, mushaftaki vakıf (durak) ve tecvid işaretlerinin ne anlama geldiğini anlatan bilgi panelini açar.",
      "Her işaretin altında geçtiği örnek âyetler yer alır; istenirse bir örneğe dokunularak o âyete gidilebilir. Önceki yere dönüş noktası üzerinden geri dönülebilir.",
    ],
    anahtar: "vakıf durak tecvid işaret lazım caiz örnek âyete git",
  },
  {
    bolum: "kuran", ikon: Gem, baslik: "Âyet rozeti",
    ozet: "Âyet numarasının çiçekli çerçevesi.",
    nerede: "Kur'ân-ı Kerîm → âyet numaraları",
    metin: [
      "Âyet numaraları çiçekli bir rozetle çerçevelenir: iki yanda rûmî uçlu ince birer kavis, ortalarında da cami kitâbelerindeki gibi kat kat yapraklı bir hatâyî çiçeği yer alır; çiçekten uçlara ince dallar uzanır.",
      "Aynı rozet mushaf sayfasında, âyet bilgi pencerelerinde, izleme modunda ve oluşturulan görsel ile videolarda kullanılır.",
      "Rozetin renkleri temanın âyet no renginden türetilir; Ayarlar → Tema'dan âyet no rengi değiştirilirse rozet de ona uyar. İzleme modunda ve görsellerde rozet, yazı renginde ve kat kat saydamlıkla çizilir.",
    ],
    anahtar: "âyet rozeti numara parantez çiçekli hatayi kitâbe klasik çerçeve çiçek",
  },
  {
    bolum: "kuran", ikon: Gem, baslik: "Renkli tecvid",
    ozet: "Tecvid kurallarının geçtiği harfleri renkle göstermek.",
    nerede: "Kur'ân-ı Kerîm → mücevher simgesi → Renkli Tecvid",
    metin: [
      "Mücevher panelinin başındaki \"Renkli Tecvid\" bölümünden açılabilir; başta kapalıdır. Açıldığında ihfâ, idğâm, iklâb, ğunne, kalkale, lâm-ı şemsiyye ve medlerin geçtiği harfler kendi renkleriyle gösterilir.",
      "Her kuralın yanında rengi, kısa açıklaması ve mushaftan bir örneği bulunur; kurallar tek tek açılıp kapatılabilir. Çok sık geçtiği için medd-i tabiî ve okunmayan harfler başta kapalıdır.",
      "Kurallar, bu uygulamadaki mushafın (Diyanet imlâsı) metninden çıkarılır; Medine mushafına göre hazırlanmış renkli mushaflarla küçük farklar görülebilir. Lafzatullah ve besmele kendi renginde kalır.",
    ],
    anahtar: "renkli tecvid ihfa idgam iklab gunne kalkale med medd muttasıl munfasıl lazım arız şemsi renk",
  },
  {
    bolum: "kuran", ikon: Gem, baslik: "Renkli hareke, kelime renklendirme",
    ozet: "Harekeleri ve seçilen kelimeleri renkli göstermek.",
    nerede: "Kur'ân-ı Kerîm → tema ayarları → en alt",
    metin: [
      "\"Harekeleri renklendir\" açılınca üstün, esre, ötre, cezm, şedde, tenvin ve uzatma işaretleri harflerden ayrı bir renkte görünür. Başlangıç rengi temanın zıt (vurgu) rengidir; renk beneğine dokunularak değiştirilebilir, \"Sıfırla\" temanın rengine döndürür.",
      "\"Özel hareke\" açılınca her hareke türü ayrı renklendirilebilir; başta hepsi üstteki ortak renktedir. Bir türün yanındaki dönüş simgesi onu ortak renge geri alır.",
      "Renkli hareke için seçili yazı tipinin harekesiz ve yalnız harekeli kopyaları ilk açılışta cihazda hazırlanır; bu birkaç saniye sürebilir. Lafzatullah, besmele ve kûfî yazı kendi görünüşünde kalır. Bazı yazı tiplerinde (ör. Hint-Pakistan hattı) kullanılamaz.",
      { alt: "Kelime / kalıp renklendir" },
      "Eşleşme biçimi ve renk seçilip \"Kelime / kalıp seç\"e dokunulur, ardından mushaftan bir kelimeye dokunulup alttaki şeritte \"Onayla\"ya basılır: bütün mushafta eşleşen yerler o renkte görünür. Kalıp için birden çok kelimeye sırayla dokunulur (yeniden dokunulan seçimden çıkar); onaylanınca bu kelimeler arka arkaya geçtiği her yerde birlikte boyanır. Sayfa sonundan ertesi sayfaya taşan kalıp boyanmaz. \"Aynı kelime\" harekesi farklı olsa da aynı harflerle yazılanları, \"Harekesiyle\" birebir aynı yazılanları, \"İçinde geçen\" bu harfleri içeren bütün kelimeleri boyar. Seçim kipinden alttaki şeritteki çarpıyla çıkılır.",
      "Eklenen kelimeler panelde listelenir; renk beneğiyle rengi değiştirilir, çarpıyla kaldırılır. Sonra eklenen kural öncelikli olur. Boyanan kelimede tecvid renkleri gösterilmez.",
    ],
    anahtar: "renkli hareke harekeler üstün esre ötre cezm sükun şedde tenvin med renk kelime kalıp renklendir boya eşleşme",
  },
  {
    bolum: "kuran", ikon: Feather, baslik: "Yazı tercihleri",
    ozet: "Yazı tipi, boyutu ve renkleri.",
    nerede: "Kur'ân-ı Kerîm → bardaki kuş tüyü simgesi",
    metin: [
      "Arapça yazı tipi, yazı boyutu ve satır aralığının yanı sıra yazı ve âyet numarası renkleri buradan ayarlanabilir. Değişiklikler önizlemede hemen görünür.",
      "Sekmeler arasında dokunarak ya da içerik sağa sola sürüklenerek (kitap sayfası çevirir gibi) geçilebilir; bilgisayarda ← → tuşları da çevirir. Sekmeler sığmazsa sekme çubuğu parmakla, farede sürükleyerek, tekerlekle ya da kenardaki oklarla yana kaydırılır; seçili sekme ortaya gelir.",
      "Özel temada seçilen renk kaydetmeden bütün uygulamaya hemen uygulanır; kaydedince pencere açık kalır ve düğme \"Kaydedildi\" olur. \"Geri al\" son kaydedilen renklere döner; kaydedilmemiş değişiklikle kapatılırken sorulur.",
      "\"Arayüz\" sekmesinde bar, menü ve kaydırma menüsünün boyutu ile alt bilgi şeridinin boyutu ayrı ayrı ayarlanır. Alt bilgi şeridi ayrı ayarlanmadıkça arayüz boyutunu izler; \"Arayüzle aynı olsun\" ile yeniden bağlanır. Aynı ayarlar eser okuma ekranında da vardır.",
      "Sayfa tarayıcıda yakınlaştırılınca ya da uzaklaştırılınca (bilgisayarda Ctrl + / Ctrl −, telefonda iki parmakla) ekranın altında, kaydırma menüsü gibi bir boyut paneli açılır. \"Yazı\", \"Arayüz\" ya da ikisinin aynı oranda değişmesi için \"Birlikte\" seçilir; sürgü seçilenin boyutunu değiştirir (Yazı ve Arayüz sırayla ayrı ayrı ayarlanabilir). Sürgüdeki ince çizgi önerilen oranı gösterir; \"Eski hâli\" ilk değerlere döner. Panel sürüklenebilir; \"Bir daha sorma\" ile öneri kapatılabilir.",
    ],
    anahtar: "font yazı tipi boyut büyüt küçült renk satır aralığı arayüz alt bilgi şeridi yakınlaştır zoom ctrl",
  },
  {
    bolum: "kuran", ikon: Play, baslik: "Otomatik kaydırma",
    ozet: "Sayfanın kendiliğinden ilerlemesi.",
    nerede: "Kur'ân-ı Kerîm → bardaki oynat simgesi",
    metin: [
      "Oynat simgesi sayfayı kendiliğinden kaydırmaya başlatır (Kur'ân-ı Kerîm'de ve eserlerde aynı). İlk seferde kayma duraklatılmış başlar ve kaydırma menüsü açık kalır: hız seçilip ▶ ile başlatılır. Sonraki seferlerde orta menü kapanır, kayma menü görünmeden seçilen hızla hemen başlar. Kaydırma sürerken ekrana bir kez dokunmak kaydırmayı duraklatır ve alttaki kaydırma menüsünü açar; menüdeki soldaki düğme o sırada \"Devam\" olur, dokununca kayma sürer ve düğme yeniden \"Duraklat\"a döner. Menü açıkken ekrana dokunmak menüyü gizler, kayma duraklamadan sürer. Kayarken menü bir süre dokunulmazsa kendiliğinden gizlenir; duraklatılmışken açık kalır. Menüde hız 1 ile 70 arasında sürgüyle sürüklenerek ya da rakam yazılarak seçilir; hız iki ekranda ortaktır ve hatırlanır. Menüdeki parmak düğmesi kelime, âyet numarası ve sûre başlığı (eserlerde lügat kelimesi ve dipnot) dokunuşunu açıp kapatır: kapalıyken (parmağın üstü çizili) bunlara dokunmak bir şey açmaz, dokunuş yalnız kaydırmayı yönetir; açıkken dokunulan öğenin penceresi yerinde açılır ve kayma durmaz. Ekranın alt ve orta kısmında açılan pencere öğeyle birlikte yukarı kayar, yukarı çıktıkça solar ve üst sınıra varınca kaybolur; ekranın üst kısmında açılan pencere iki üç saniye görünüp kendiliğinden kapanır (pencereye dokunmak bu süreyi yeniler). Kur'ân-ı Kerîm'de kelime dokunuşu kelime mealine, âyet numarası ve sûre başlığı âyet mealine bağlıdır; ikisi de kapalıysa parmak düğmesi görünmez. Eserlerde dipnotlar olduğu için düğme her zaman görünür. Açık pencere varken boş yere dokunmak onu kapatır. Menüdeki belirgin çarpı otomatik kaydırmayı kapatır. Kaydırma menüsü boş bir yerinden tutulup ekranda istenen yere taşınabilir; yeri hatırlanır (sürgü ve rakam kutusu taşımaz). Bardaki (ya da menüdeki) kaydırma düğmesi kaydırma sürerken bu menüyü açar. Kaydırma açıkken ekran kendiliğinden kilitlenmez.",
      "Ekrana basılı tutmak kaydırmayı durdurur, bırakınca sürer. Elle kaydırıldığında (yukarı da, aşağı da) otomatik kaydırma o hareket bitene kadar bekler; yukarı dönerken aşağı itmez. Sona gelince kaydırma kendiliğinden kapanır.",
    ],
    anahtar: "kaydır otomatik akış hız kaydırma menüsü sürgü durdur çarpı",
  },
  {
    bolum: "kuran", ikon: Circle, baslik: "Sade mod",
    ozet: "Barı sadeleştirip yalnız metne odaklanmak.",
    nerede: "Kur'ân-ı Kerîm → bardaki daire simgesi",
    metin: [
      "Daire simgesi barı sadeleştirir. Sade modda hangi öğelerin görüneceği Ayarlar → Öge Görüntüleme → Sade mod ögeleri bölümünden seçilebilir; sade mod da aynı çekmecedeki anahtarla açılıp kapatılabilir.",
      "Uygulamanın ilk açılışında Sade ya da Tam okuma ekranı seçilebilir; bu seçim sonradan ana menüdeki Ayarlar → Okuma ekranı bölümünden değiştirilebilir. Değiştirildiğinde iki okuma ekranı da seçilen modun başlangıç düzenine döner.",
      "Sade modda başlangıçta düğmelerden Geri, içerik menüsü (sûre menüsü ya da içindekiler), Yazı tipi, Otomatik kaydırma ve Ayarlar görünür. Bilgilerden yalnız okuma süresi ve hizb bilgisi gizlenir; sayfa, sûre, cüz ve kısım bilgisi görünür. Diğer öğeler istenince açılabilir.",
    ],
    anahtar: "sade odak gizle bar",
  },
  {
    bolum: "kuran", ikon: BookOpen, baslik: "Kitap modu (sayfa sayfa)",
    ozet: "Mushafı basılı nüsha gibi sayfa sayfa okumak.",
    nerede: "Kur'ân-ı Kerîm → Ayarlar → Okuma Düzeni",
    metin: [
      "Kitap modu açıldığında mushaf kaydırılarak değil, sayfa sayfa okunur. Her sayfa süslü bir çerçeve içinde gösterilir; üstte sûre ve cüz levhaları, altta sayfa numarası bulunur. Süsler seçili temanın renklerini alır.",
      "Sayfa sola doğru ilerler: sonraki sayfaya geçmek için parmak sağa çekilebilir ya da ekranın sol kenarına dokunulabilir; önceki sayfa için tersi. Klavyede ← ve → tuşları da kullanılabilir. Ortaya düz dokunmak barı ya da menüyü açar; parmakla çevirirken ve kenarlara dokunurken menü açılmaz.",
      "Tablet ve bilgisayarda ekran yeterince genişse iki sayfa yan yana açılır. Sayfa ekrana sığmıyorsa yazı biraz küçültülerek sığdırılır; okunmayacak kadar küçülecekse sayfanın içi kaydırılabilir. Yazı boyutu ayarı bu modda da yazıyı büyütür (aşırıya kaçmadan); sığmayan kısım sayfanın içinde kaydırılır.",
      "Bütün sayfalar basılı nüsha gibi aynı yazı boyuyla gösterilir; okuma sırasında, sayfa çevrilirken ya da kârî okurken yazı boyu değişmez. Daha dolu bir sayfa sığmazsa yazı küçülmez, sayfanın içi kaydırılır.",
      "Kayıtlar sayfada dokunulan yere konur; iki sayfa yan yanayken sol sayfanın ayracı sol kenarda, aynalı görünür. Bir kayda, fihristten bir yere ya da dönüş noktasına gidildiğinde sayfa kısa bir çevirmeyle açılır.",
      "İki sayfa yan yanayken bardaki ve alttaki bilgi şeridindeki sayfa bilgisi iki sayfayı birlikte gösterir (ör. 13-14); tek sayfada tek numara yazar.",
      "Sûre menüsü, sayfaya gitme ve kayıtlar bu modda da çalışır. Okuma sürerken okunan âyet sonraki sayfaya geçince sayfa kendiliğinden çevrilir; elle sayfa çevrildiyse bir süre beklenir. Sürekli odak (gözlük) açıkken, içi kaydırılan bir sayfada okunan âyet aşağıda kalırsa tamamı görünecek kadar kaydırılır; ekrana sığmayan uzun âyetin başı üste getirilir. Kitap modu kapatılınca kaydırmalı okumaya aynı sayfadan devam edilir.",
    ],
    anahtar: "kitap modu sayfa sayfa çevir mushaf çerçeve süs iki sayfa yan yana tablet",
  },
  {
    bolum: "kuran", ikon: GalleryHorizontal, baslik: "Odak modu (âyet âyet)",
    ozet: "Her ekranda bir âyet ve meali; sayfayı okuyan çevirir.",
    nerede: "Kur'ân-ı Kerîm → alt bardaki odak modu düğmesi ya da Ayarlar → Okuma Düzeni → Odak modu",
    metin: [
      "Odak modu, kaydırmalı okumada ekranın üstünde görünen âyetten açılır (kitap modunda bulunulan sayfanın ilk âyetinden). Her ekranda bir âyetin Arapçası, altında da kendi içinde kaydırılabilen bir kutuda meali yer alır. Sûre başında sûrenin adı ve besmele de gösterilir. Otomatik geçiş açıkken ekranın ortasına dokunmak süreyi durdurur, yeniden dokunmak sürdürür; basılı tutulduğu sürece de süre işlemez.",
      "Yazı mushaftakiyle aynı çizilir: kasr, medd ve nûn etiketleri, vakıf işaretleri ve âyet rozeti mushaftakinin aynısıdır. Üstte sûre ve âyet numarasının altında sayfa, cüz, hizb ve bugünkü okuma süresi, Kur'ân ekranındaki bilgi tercihlerinize göre yazar.",
      "Ekrana sığmayan uzun âyetler vakıf işaretlerinden (ط ج ز ص م ق قف ∴ س) bölünür; lâ (لا) işaretinde durulmadığı için oradan bölünmez. Her parça ayrı bir sayfadır ve üstte \"2:282 · 1/3\" gibi yazar; âyetin meali her parçanın altında tam olarak durur. Vakıf yeri yetmezse kelime sonundan bölünür.",
      "Sayfa; ayarlarda seçilen yönde parmakla çekerek, ekranın kenarlarına dokunarak, alttaki oklarla ya da klavyeyle (← → ↑ ↓, boşluk) çevrilebilir. Yön olarak mushaf gibi (sağa çekince sonraki), kitap gibi (sola çekince sonraki) ya da alt alta (yukarı çekince sonraki) seçilebilir.",
      "Ortadaki ▶ düğmesi otomatik geçişi açar. Bekleme süresi otomatik kaydırmayla denktir: parçanın mushafta kaç satır tuttuğu hesaplanır ve otomatik kaydırma hızınızda o kadar satırın geçtiği süre beklenir. Kısa âyette kısa, uzun âyette uzun bekler; her sayfaya ayrıca bir odaklanma payı eklenir (varsayılan 2,5 sn, ayarlardan 1–8 sn) ve en kısa âyet bile en az 3,5 sn ekranda kalır. Hız iki yerde ortaktır; süre çarpanıyla tüm süreler uzatılıp kısaltılabilir. Üstteki ince çizgi kalan süreyi gösterir; ayarlar açıkken süre işlemez.",
      "Üstte, ayarların yanındaki hız düğmesi otomatik kaydırmadaki hız menüsünü altta açar (kapalıysa otomatik geçişi de başlatır). Menü açıkken ilerleme çubuğu, ayarda kapalı olsa da görünür; hız her değiştirildiğinde o sayfanın süresi baştan sayılır, böylece hız görülerek ayarlanabilir. Düğme Okuma sekmesinden gizlenebilir.",
      "Düğmeler (üstteki çıkış ve ayarlar ile alttakiler) isteğe bağlı olarak belirlenen süre sonra gizlenir; bilgi satırı yerinde kalır. Gizliyken de yerlerine dokununca çalışırlar; ekranın ortasına dokununca yeniden görünürler. Otomatik geçişteki ilerleme çubuğu da ayarlardan kapatılabilir.",
      "Ayarların Bilgi sekmesinden sayfa, cüz, hizb ve okuma süresi ayrı ayrı açılıp kapatılabilir; sayfa, toplam sayfa sayısıyla (48 / 605) ya da yalnız sayfa numarasıyla (48) gösterilebilir. İlk değerler Kur'ân ekranındaki tercihlerden gelir.",
      "Sayfa yana çevriliyorsa ekranı aşağı çekmek odak modundan çıkarır (alt alta çevirmede aşağı çekmek önceki sayfaya döner; çıkmak için çarpı düğmesi kullanılır).",
      "Ayarların Arka plan sekmesinden tema rengi yerine tek bir resim seçilebilir: hazır resimler, desenler ya da izleme modundaki galeriden bir resim. \"Resim ekle\" ile eklenen resim galeriye de kaydedilir. Odak modunda slayt gösterisi yoktur. Resim seçiliyken karartma ve yazı rengi ayarlanabilir; resim saat şeridinin (çentik / dinamik ada) altına kadar uzanır.",
      "Çıkıldığında Kur'ân son okunan âyetten açılır. Yazı tipi, yazı boyutu ve satır aralığı okuma ekranındaki ayarlardan alınır. Alt bardaki düğme Ayarlar → Öge Görüntüleme'den gizlenebilir.",
    ],
    anahtar: "odak modu âyet âyet tek tek meal vakıf parça otomatik geçiş süre kaydırma yönü",
  },
  {
    bolum: "kuran", ikon: Share2, baslik: "Âyet paylaşma",
    ozet: "Bir âyetin bağlantısını göndermek.",
    nerede: "Kur'ân-ı Kerîm → bardaki paylaş simgesi",
    metin: [
      "Paylaş simgesine dokunulduktan sonra âyetin numarasına dokunulduğunda paylaşma penceresi açılır. Mesajda sûre adı, âyet numarası ve bağlantı yer alır.",
      "WhatsApp, Telegram, Facebook, X, e-posta ya da mesajla gönderilebilir; \"Diğer\" ile telefondaki başka uygulamalar da seçilebilir. Bağlantı ya da mesajın tamamı kopyalanabilir.",
      "Bağlantıyı açan kişi önce ana sayfayı görür, ardından âyete götürülür; \"Size paylaşılan yer\" notu ve ana sayfaya dönüş düğmesi görünür.",
    ],
    anahtar: "paylaş paylaşım bağlantı link gönder whatsapp facebook telegram kopyala âyet",
  },
  {
    bolum: "kuran", ikon: Palette, baslik: "Tema değiştirme",
    ozet: "Yazı ve ekran öğelerinin renkleri.",
    nerede: "Kur'ân-ı Kerîm ve kitaplar → bardaki palet simgesi",
    metin: [
      "Palet simgesi, yazının ve ekran öğelerinin temasını değiştirmeye yarar.",
      "Aynı paneldeki renkler (yazı rengi, âyet numarası; kitaplarda yazı, Arapça harf ve lügat rengi) değiştirildiğinde değişiklik özel temaya işlenir: hazır bir tema seçiliyse 1. özel tema o temanın renkleriyle kurulup seçilir, bir özel tema seçiliyse o düzenlenir. \"Sıfırla\" rengi temanın kendi rengine döndürür.",
    ],
    anahtar: "tema renk gece gündüz karanlık yazı rengi lügat rengi arapça özel tema",
  },
  {
    bolum: "kuran", ikon: LayoutGrid, baslik: "Bar konumu ve menü",
    ozet: "Bar üstte, altta ya da ortada açılan bir menü olarak.",
    nerede: "Kur'ân-ı Kerîm ve kitaplar → Ayarlar (dişli) → Menü ve Bar",
    metin: [
      "Bar üç biçimde kullanılabilir: Üst, Alt ve Menü. Başlangıçta Menü seçilidir.",
      "Menü seçiliyken bar ekranda durmaz; metne dokunulunca (bilgisayarda tıklanınca) ekranın ortasında tezhipli bir çerçeve içinde açılır. Düğmelerin altında kısa adları yazar; sûre menüsünü ya da içindekileri açan düğmenin adı \"Fihrist\"tir. Başka bir yere dokunulunca ya da bir panel açılınca kendiliğinden kapanır. Tema paneli açıldığında menü açık kalır, böylece yeni tema menüde de görülebilir.",
      "Lügat kelimeleri, mushaftaki kelimeler ve âyet numaraları dokununca kendi pencerelerini açar; menü bunların dışındaki boş yere dokunularak açılır. Otomatik kaydırma sürerken dokunmak kaydırma menüsünü açar; basılı tutmak kaydırmayı durdurur.",
      "Bazı telefonlarda metin seçilince altta tarayıcının arama çubuğu çıkıp alttaki barı örtebiliyor; Menü bu durumda da rahat kullanılabilsin diye ortada açılır.",
      "Bir bölüm seçiliyken metne dokunulursa seçim korunur: menünün başında \"Seçili\" olarak görünür ve görsel oluşturma gibi işlerde kullanılır. Yanındaki × ile bırakılabilir.",
      "Bilgi şeridindeki kısım adına dokunulunca o kısmın açıklaması açılır. Mushafta oynatıcı açıkken şerit oynatıcının üst kenarına yapışık bir sekme olarak durur; kitaplarda sesli okuma denetimi şeridin üstüne yerleşir. Ayarlar → Menü ve Bar → Opaklık bölümünden barın ya da menünün zemini (bar konumu ne olursa olsun) ve bilgi şeridinin opaklığı ayrı ayrı seçilebilir.",
      "Menü seçiliyken \"Altta bilgi şeridi\" anahtarıyla sayfa, kısım, okuma süresi gibi bilgiler ekranın altında yarı saydam bir şeritte gösterilebilir. Şeritte hangi bilgilerin yer alacağı, bar öğelerinin açık/kapalı ayarına göre belirlenir. Altındaki \"Otomatik gizle\" açılırsa gizlenme şekli seçilebilir: \"Süre dolunca\" (boş bir yere dokunulunca ya da hızlı kaydırılınca seçilen süre kadar görünüp yine solar) ya da \"Kaydırma yönüne göre\" (aşağı kaydırınca küçülerek gizlenir, yukarı kaydırınca büyüyerek gelir). Şerit okurken (aşağı kaydırırken) küçük durur, yukarı kaydırınca yumuşakça büyür.",
      "Bar üstte ya da alttayken (Menü düzeninde bu ayar görünmez) \"Otomatik gizleme\" açılırsa gizlenme şekli seçilebilir: \"Süre dolunca\" (dokununca görünür, seçilen süre sonunda gizlenir) ya da \"Kaydırma yönüne göre\" (aşağı kaydırınca gizlenir, yukarı kaydırınca görünür; sayfanın en başında hep görünür).",
    ],
    anahtar: "bar konum üst alt orta menü dokun tek dokunuş tezhip bilgi şeridi kısım google arama çubuğu seçim düğme adı",
  },
  {
    bolum: "kuran", ikon: Settings, baslik: "Barın ayarları",
    ozet: "Konum, gizlenme, boyut ve hangi öğelerin görüneceği.",
    nerede: "Kur'ân-ı Kerîm → bardaki dişli simgesi",
    metin: [
      "Ayarlar başlıklar altında açılıp kapanan çekmecelerde toplanır: Okuma Düzeni, Meal, Menü ve Bar, Öge Görüntüleme ve Gezinme. Her başlığın yanında o bölümün mevcut durumu kısaca yazar; çekmeceler açık bırakıldıkları gibi hatırlanır.",
      "Menü ve Bar çekmecesinde barın üstte mi, altta mı yoksa ortada açılan bir menü olarak mı duracağı (bkz. \"Bar konumu ve menü\"), opaklık, arayüz ve meal penceresi boyutu ile kaydırırken kendiliğinden gizlenip gizlenmeyeceği seçilebilir.",
      "Öge Görüntüleme çekmecesinde, Menü ögeleri bölümünden bardaki öğeler tek tek açılıp kapatılabilir; \"Buton Sıralaması\" ile öğelerin sırası ve sağa ya da sola yaslanması düzenlenebilir. Sade mod anahtarı ve sade modda görünecek öğeler de aynı çekmecededir.",
    ],
    anahtar: "bar üst alt gizle boyut sırala görünüm ayar",
  },
  {
    bolum: "kuran", ikon: Layers, baslik: "Bardaki bilgiler",
    ozet: "Okuma süresi, sûre ve cüz/hizb bilgisi.",
    nerede: "Kur'ân-ı Kerîm → barın sağ tarafı",
    metin: [
      "Barın sağında bugünkü okuma süresi, bulunulan sûre ve cüz/hizb bilgisi yer alır. Her biri Ayarlar → Öge Görüntüleme → Menü ögeleri bölümünden açılıp kapatılabilir.",
      "Bar konumu Menü seçiliyken bu bilgiler ekranın altındaki bilgi şeridinde görünür; şeride bulunulan sayfa da eklenebilir (Ayarlar → Öge Görüntüleme → Menü ögeleri → Sayfa bilgisi). Bar üstte ya da alttayken sayfa numarası zaten bardaki sayfa düğmesinde yazar.",
    ],
    anahtar: "süre zaman sure cüz hizb bilgi sayfa şerit",
  },
  {
    bolum: "kuran", ikon: Undo2, baslik: "Dönüş noktaları",
    ozet: "Atlamadan önceki yere geri dönmek.",
    nerede: "Ayarlar → Geri dön ve köprü düğmeleri (okuma ekranlarında Ayarlar → Gezinme)",
    metin: [
      "Sûre menüsü, arama, sayfaya gitme ya da bir kayıtla başka bir yere geçildiğinde ekranda küçük bir \"Geri dön\" düğmesi belirir; dokunulduğunda önceki yere dönülür. Birden fazla nokta varsa yanındaki sayıyla liste açılır.",
      "Arama, Kayıtlar, Geçmiş ya da ana sayfadan bir yere gidilince sağda o ekrana dönüş için bir köprü düğmesi (ör. \"Aramaya dön\") belirir. Köprü düğmeleri ayarlardan tamamen kapatılabilir.",
      "\"Kendiliğinden kaybolsun\" açılırsa düğmenin rengi seçilen süre (3–30 sn) boyunca azalır ve süre dolunca düğme kaybolur; yeni bir dönüş noktası ya da köprü gelince yeniden belirir. Fareyle düğmenin üzerindeyken süre durur.",
      "Düğme sürüklenerek istenen yere taşınabilir; yerler \"Düğme konumlarını sıfırla\" ile eski hâline getirilebilir.",
      "Düğmelerin boyutu Ayarlar → Arayüz boyutları bölümünden değiştirilebilir: \"Yüzen düğmeler\" oynatıcı haplarını, küçük hâllerini, Geri dön ve köprü düğmelerini, canlı yayın şeridini ve en üstteki menü düğmelerini; \"Okuma barı ve menüsü\" okuma ekranlarının barını ve menüsünü büyütür ya da küçültür. \"Otomatik\"te bilgisayarda daha büyük, telefonda normal boyut kullanılır. Büyütülen oynatıcı hapı ya da kaydırma menüsü ekrana sığmazsa düğmeler alt satıra iner; ekrandan taşmaz.",
    ],
    anahtar: "geri dön önceki yer köprü aramaya dön",
  },

  // ── DİNLEME ────────────────────────────────────────────────────────────
  {
    bolum: "dinleme", ikon: Headphones, baslik: "Oynatıcı",
    ozet: "Kur'ân'da âyetleri, Türkçe eserlerde metni sesli dinlemek.",
    nerede: "Kur'ân-ı Kerîm → âyet numarası ya da sûre başlığı · Kitap → bardaki kulaklık simgesi",
    metin: [
      { alt: "Kur'ân-ı Kerîm" },
      "Bir âyet dinlenmeye başlandığında alt kısımda oynatıcı açılır. Önceki ve sonraki âyet, duraklatma ve durdurma düğmeleri buradadır; solda çalan sûre, âyet ve kârînin adı görünür. Sûre başlığındaki oynat düğmesiyle sûre baştan dinlenebilir. Okunan âyet mushafta kesintisiz, tek parça bir bantla belirtilir.",
      "Gözlük simgesi (Okunan âyete odaklan), sayfa başka bir yere kaydırılmış olsa bile ekranı çalan âyete getirir. Meal penceresi ve izleme modu düğmeleri de oynatıcıda yer alır.",
      { alt: "Türkçe eserler (sesli okuma)" },
      "Kitap okuma ekranında bardaki kulaklık simgesine dokunulduğunda eser, ekranda bulunulan yerden itibaren sesli okunmaya başlar ve küçük bir sesli okuma denetimi açılır. Okunan cümle metinde işaretlenir; sayfa da okumayı takip eder.",
      "Denetimde önceki ve sonraki cümle, duraklatma ve kapatma düğmeleri bulunur. Denetim, solundaki tutamaktan sürüklenerek ekranda istenen yere taşınabilir.",
      "Hedef simgesi (Okunacak cümleyi seç) seçildikten sonra metinde bir kelimeye dokunulduğunda okuma o kelimenin cümlesinden itibaren devam eder.",
      "Okunan cümle takip edilir: ekranın rahat bölgesinden çıkınca sayfa onu yeniden göz hizasına getirir. Gözlük takibi kilitler ya da bırakır; kilitliyken gözlük vurgulu görünür. Bırakılınca ya da sayfa elle kaydırılınca ekranda serbestçe gezilebilir ve vurgu kalkar; gözlüğe yeniden dokunulunca okunan cümleye odaklanılır ve takip kilitlenir (başka bir sayfadaysanız okunan sayfaya gidilir). Elle uzaklaşıldığında okuma sürse de sayfa okunan cümleye kaymaz; takip yalnız gözlüğe dokununca yeniden başlar. Sesli okuma sürerken ekran kendiliğinden kilitlenmez.",
    ],
    anahtar: "ses dinle oynat durdur sonraki önceki sesli okuma kitap oku cümle seç hedef gözlük hizala takip kulaklık",
  },
  {
    bolum: "dinleme", ikon: Volume2, baslik: "Kârî, ses ve hız",
    ozet: "Okuyucuyu seçmek, sesi ve okuma hızını ayarlamak.",
    nerede: "Oynatıcı ya da sesli okuma → ayar düğmesi",
    metin: [
      { alt: "Kur'ân-ı Kerîm" },
      "Kârî (okuyucu) oynatıcının ayar düğmesinden seçilebilir. Oynatıcıdan değiştirildiğinde okuma kesilmez, aynı âyetten yeni kârînin sesiyle sürer.",
      "Ses seviyesi ve okuma hızı oynatıcının ayar düğmesinden değiştirilebilir; yanlarındaki küçük düğmeler değerleri tek dokunuşla varsayılana döndürür.",
      "Otomatik durdurma: aynı kutudaki anahtar açılınca süreler görünür; bir süre (5–90 dk ya da \"Özel\" ile istenen dakika) seçilirse oynatıcı o sürenin sonunda kendiliğinden kapanır, kalan süre kutuda görünür. Anahtar kapatılınca sayaç durur. Kur'ân ekranından çıkılıp dinlemeye devam edilirken de çalışır.",
      { alt: "Türkçe eserler" },
      "Sesli okuma denetimindeki ayar düğmesi (üzerinde okuma hızı yazar) ses, hız ve devamlı okuma kutusunu açar. Hız 0,5× ile 2× arasında ayarlanabilir; ses simgesine dokunulduğunda ses kısılır, yeniden dokunulduğunda eski seviyesine döner.",
      "Otomatik durdurma: aynı kutudan bir süre (5–90 dk ya da \"Özel\" ile istenen dakika) seçilirse sesli okuma o sürenin sonunda kendiliğinden durur; kalan süre kutuda ve ekrandan çıkılınca görünen küçük oynatıcıda (☾) görünür.",
      "Ses %200'e kadar yükseltilebilir. %100'ün üstü Vukuf sesinde etkilidir; hafız kayıtları ve cihaz sesi en fazla %100 seviyesinde çalar.",
    ],
    anahtar: "kari hafız okuyucu ses yüksek arttır kıs sessiz hız yavaş hızlı yüzde otomatik durdurma uyku zamanlayıcı süre",
  },
  {
    bolum: "dinleme", ikon: SlidersHorizontal, baslik: "Sesli okuma ayarları",
    ozet: "Ses kaynağı, âyetler ve Arapça ibareler.",
    nerede: "Sesli okuma → dişli simgesi",
    metin: [
      "Ses kaynağı olarak Vukuf sesi ya da cihaz sesi seçilebilir. Vukuf sesi bir kez indirilir ve sonra internet olmadan da okur; cihaz sesi telefonun ya da tarayıcının kendi sesidir.",
      "Âyetler bölümünde kaynağı belli âyetlerin nasıl okunacağı seçilebilir: hafız sesiyle seçildiğinde sûre adı ve âyet numarasından sonra hafız kaydı, ardından meal okunur; \"Arapça sesle\" seçildiğinde hafız kaydı yerine metinde alıntılanan kısım (âyetin tamamı değil) Arapça sesle okunur, Arapça ses yoksa hafız kaydı çalınır; \"Yalnız meal\" seçildiğinde hafız kaydı atlanır.",
      "Kaynağı belirtilmemiş Arapça ibarelerde haber verilmesi, atlanması ya da Arapça sesle okunması seçilebilir. Arapça ses olarak bir kez indirilen Kerîm sesi ya da cihaz sesi kullanılabilir. Evrad ve Ezkâr'da Arapça kısımlar yapay sesle okunmaz. Yapay Arapça okuyuşta zaman zaman hatalar olabilir.",
      "Âyetlerden ve Arapça ibarelerden önce kısa bir işaret sesi çalınır; bu ses ve okunan yerin takibi buradan açılıp kapatılabilir. İndirilen sesler yine buradan silinebilir; kapladıkları yer Ayarlar → Veriler → Depolama bölümünde görünür.",
    ],
    anahtar: "vukuf sesi cihaz sesi indir kerîm arapça âyet hafız meal işaret sesi takip sil ses kaynağı",
  },
  {
    bolum: "dinleme", ikon: MonitorPlay, baslik: "Devamlı okuma ve küçük oynatıcı",
    ozet: "Ekrandan çıkınca da dinlemeye devam etmek.",
    nerede: "Oynatıcı → ayar düğmesi → Devamlı oynatma · Sesli okuma → ayar düğmesi → Devamlı okuma",
    metin: [
      "Devamlı oynatma açıkken Kur'ân-ı Kerîm ya da bir Türkçe eser ekranından çıkılsa da okuma devam eder ve diğer ekranlarda küçük bir oynatıcı görünür. Kur'ân için oynatıcının ayarlarındaki \"Devamlı oynatma\", eserler için sesli okuma kutusundaki \"Devamlı okuma\" anahtarı kullanılır.",
      "Küçük oynatıcıda duraklatma, okumaya dönme ve durdurma düğmeleri bulunur; Kur'ân'da sonraki âyete de geçilebilir. Kitap simgesi okunan yere geri götürür: Kur'ân çalan âyette, eser okunan sayfada açılır ve sesli okuma kaldığı yerden sürer.",
      "Küçük oynatıcı sürüklenerek taşınabilir. Baştaki amblem (Kur'ân'da mushaf düğmesi, eserlerde rahle üstünde kitap) çalarken dokununca duraklatır, durunca yeniden dokununca devam ettirir; dururken amblemin içinde ▶ işareti görünür; çalmaya başlayınca ilk 10 saniye amblemin içinde nabız atan ❚❚ işareti buradan duraklatılabileceğini gösterir. Düğmeler (odak gözlüğü, okumaya dön, küçült, önceki, sonraki, ses) sade bir şemse (sekiz köşe) içinde, ortalarındaki işaretle ayrılır; geri dönüş düğmesinde gidilecek bölümün minik simgesi durur (Kur'ân'da sekiz yapraklı tezhip gülü, eserlerde yazılı açık kitap, Kur'an Dinle'de rahle, radyoda anten, TV'de ekran); şemsedeki çarpı durdurup kapatır. Lâle çerçeveli küçült düğmesiyle ya da bir süre dokunulmadığında tek yuvarlak düğmeye küçülür: Kur'ân'da bir şemse, eserlerde rahle üstünde açık bir kitap görünür. Okuma sürerken amblem hareket eder, duraklatıldığında durur; dokunulduğunda oynatıcı yeniden açılır. Kur'ân ve eser oynatıcıları birlikte açıksa üst üste binmez.",
      "Devamlı okuma kapalıyken ekrandan çıkıldığında okuma da durur. Kapatma ve durdurma düğmeleri okumayı her durumda bitirir.",
      "Telefon kilitliyken ya da uygulama arka plandayken Kur'ân oynatıcısı kilit ekranındaki kontrollerle de yönetilebilir.",
    ],
    anahtar: "arka plan kilit ekranı devam devamlı oynatma okuma mini küçük oynatıcı küçült şemse rahle sürekli",
  },
  {
    bolum: "dinleme", ikon: Glasses, baslik: "Odak (gözlük)",
    ozet: "Okunan âyeti ya da cümleyi sakin bir takiple göstermek.",
    nerede: "Oynatıcıdaki gözlük · küçük oynatıcıdaki gözlük",
    metin: [
      "Kur'ân ekranında oynatıcıdaki gözlüğe dokunulunca mushaf okunan âyete yavaşça gelir ve ardından okumayı takip eder. Takip açıkken ve okuma sürerken ekran kendiliğinden kilitlenmez. Âyet ekranın rahat bölgesinde durdukça mushaf kımıldamaz; oradan çıkınca göz hizasına yumuşak bir geçişle kayar. Gözlüğe yeniden dokunulunca takip kapanır.",
      "Takip açıkken mushaf elle kaydırılırsa takip askıya alınır; gözlüğün üstünde küçük bir nokta görünür ve gözlüğe dokunulunca okunan yere dönülür.",
      "Başka bir ekrandayken küçük oynatıcıdaki gözlük odak penceresini açar: Kur'ân'da çalan sûrenin âyetleri (Arapça ve meal ayrı ayrı açılıp kapatılabilir), kitaplarda sesli okunan cümleler görünür. Okunan öğe vurgulanır, okunanlar soluklaşır; yazı boyutu T düğmesiyle büyütülebilir. Pencere elle kaydırılırsa \"Okunan yere dön\" düğmesi çıkar.",
      "Okunan âyetin getirileceği yükseklik oynatıcının ayar düğmesi → Görünüm ve konum → Âyetin karşılanacağı yer bölümünden, küçük telefon önizlemesindeki vurgulu şerit çekilerek seçilebilir (varsayılan ekranın %15'i; gerekirse eksi değere, ekranın üst kenarının biraz üstüne kadar inilebilir). Okunan âyetin başı bu yüksekliğe gelir; ekrana sığmayan uzun âyet tamamı görünecek kadar yukarı alınır. Aynı sayfada oynatıcının alt kenardan yüksekliği ile zemin ve düğme opaklığı ayrı ayrı ayarlanabilir: zemin saydamlaştırılınca düğmeler ve sûre yazısı kendi zeminleriyle okunaklı kalır.",
      "Oynatıcı ayarlarındaki Sürekli odak açıksa Kur'ân ekranı takip açık başlar. Altındaki \"Akıcı takip\" açılırsa sayfa âyet âyet sıçramak yerine okunan âyetin süresine göre sürekli ve yavaşça kayar: âyet biterken sonraki âyetin başı karşılama yerine gelir; ses durursa kaydırma da bekler. Elle kaydırınca takip yine askıya alınır, gözlük okunan yere döndürür. Devamlı oynatma (Kur'ân) ya da devamlı okuma (kitap) açıkken altında \"Görünür / Gizli\" anahtarı çıkar: Görünür seçilirse başka bir ekrana geçildiğinde okunan âyetler ya da cümleler odak penceresinde sırayla gösterilir; Gizli seçilirse (varsayılan) pencere açılmaz, yalnız ses sürer. Odak penceresindeki raptiye aynı ayarı değiştirir; pencere elle kapatılırsa o okuma boyunca yeniden açılmaz.",
    ],
    anahtar: "odak gözlük takip okunan âyet cümle yumuşak kaydırma sürekli odak pencere vurgula",
  },
  {
    bolum: "dinleme", ikon: Timer, baslik: "Otomatik gizleme",
    ozet: "Oynatıcının bir süre sonra küçük düğmeye inmesi.",
    nerede: "Oynatıcı ya da sesli okuma → ayar düğmesi → Otomatik gizleme",
    metin: [
      "Otomatik gizleme açıkken oynatıcıya seçilen süre boyunca (3–30 saniye) dokunulmazsa oynatıcı tek yuvarlak düğmeye iner; okuma ya da dinleme sürer. Süre, ses ve hız gibi kaydırıcıyla seçilir.",
      "Küçük düğme sürüklenerek istenen yere taşınabilir. Dokunulduğunda oynatıcı yeniden açılır: Kur'ân'da barın yanındaki yerinde (alt ya da üst), eserlerde sesli okuma denetiminin son bırakıldığı yerde.",
      "Kur'ân oynatıcısında ve eserlerdeki sesli okumada \"Simge görünümü\" kapatılırsa oynatıcı küçük düğmeye inmek yerine kenara çekilir. Çekilme şekli seçilebilir: \"Süre dolunca\" (bilgi şeridi gibi ekrana dokununca ya da hızlı kaydırınca geri gelir) ya da \"Kaydırma yönüne göre\" (aşağı kaydırınca çekilir, yukarı kaydırınca yumuşakça geri gelir). Başta otomatik gizleme açık ve \"Kaydırma yönüne göre\" seçilidir. Okunan âyeti takip eden otomatik kaydırma oynatıcıyı gizlemez.",
    ],
    anahtar: "otomatik gizle gizleme küçült küçük düğme saniye süre oynatıcı sürükle simge görünümü kaydırma yönü çekil",
  },
  {
    bolum: "dinleme", ikon: Sparkles, baslik: "Okunan âyetin görünümü",
    ozet: "Okunan âyetin arka planı, alt bandı ve harf rengi.",
    nerede: "Oynatıcı → ayar düğmesi → Okunan âyet görünümü",
    metin: [
      "Kâri okurken okunan âyetin işareti parça parça seçilir. Arka plan: Yok, Hafif ya da Belirgin. Alt bant: Yok, Bant (kelimelerin altında ince düz şerit) ya da Dal (yapraklı, yer yer çiçekli sarmaşık; satır boyunca kesintisiz, rengi rozet dalıyla aynı). İsteğe bağlı \"Rozet dalı\" âyet sonu rozetinin üstüne ve altına yapraklı dallar ekler. \"Dallar hafifçe salınsın\" hem rozet dalını hem alttaki dalı sallar. Başlangıçta arka plan yok, alt bant dal, harfler tema renginde, rozet dalı ve salınımı açıktır; hepsi değiştirilebilir.",
      "\"Harfleri renklendir\" açıkken okunan âyetin yazısı seçilen renkte görünür. Altındaki yuvarlak düğmelerden renk seçilir: \"T\" işaretli ilk üçü temanın kendi renkleridir (vurgu, lügat ve âyet rozeti rengi; tema değişince onlar da değişir), ardından sabit renkler gelir; en sondaki gökkuşağı düğmesi, hemen yanında küçük bir renk penceresi açar: alanda ve renk şeridinde sürükleyerek ya da renk kodu (#rrggbb) yazarak seçilip \"Seç\" ile uygulanır. Rozet dalları hafifçe salınabilir; telefonda akıcılık düşerse bu hareket aynı yerden kapatılabilir.",
      "Oynatıcıdaki küçük ok, takip (gözlük), meal ve izleme düğmeleriyle önceki ve sonraki âyet düğmelerini gizleyip gösterir; oynat, durdur ve ayar düğmeleri yerinden oynamaz. Kapalıyken takip, meal ya da izlemeden biri açıksa okun üstünde küçük bir nokta görünür.",
    ],
    anahtar: "okunan âyet işaret vurgu dal süs zemin arka plan alt bant renk harf hareket salınım rozet oynatıcı ok gizle düğme",
  },
  {
    bolum: "dinleme", ikon: MessageSquareText, baslik: "Meal penceresi",
    ozet: "Çalan âyetin mealini ayrı pencerede okumak.",
    nerede: "Oynatıcı → meal düğmesi",
    metin: [
      "Meal düğmesi, çalan âyetin mealini ayrı bir pencerede gösterir; âyet değiştikçe meal de kendiliğinden güncellenir. Pencerenin boyutu ayarlardan değiştirilebilir.",
    ],
    anahtar: "meal çeviri tercüme türkçe",
  },

  // ── HIFZ ───────────────────────────────────────────────────────────────
  {
    bolum: "hifz", ikon: Brain, baslik: "Hıfz modu (mushafta çalışma)",
    ozet: "Sayfayı perdeleyerek ezberden okumak.",
    nerede: "Kur'ân-ı Kerîm → bardaki beyin simgesi",
    metin: [
      "Beyin simgesiyle sayfa perdelenir; kelimeler gizlenir ve ezberden okumaya çalışılır. Perdeli bir kelimeye dokunulduğunda açılır; dilenirse kelimenin okunması da sağlanabilir (Hıfz panelindeki \"dokununca\" ayarları).",
      "Çalışmanın sonunda âyetler Kolay, Orta ya da Zor olarak değerlendirilir; tekrar zamanları bu değerlendirmeye göre belirlenir.",
    ],
    anahtar: "ezber hafız perde gizle ipucu",
  },
  {
    bolum: "hifz", ikon: Brain, baslik: "Hıfz ekranı (plan ve tekrarlar)",
    ozet: "Bugün tekrarı gelenler, ilerleme ve zor âyetler.",
    nerede: "Ana menü → Hıfz",
    metin: [
      "Hıfz sayfası çalışma planını gösterir: bugün tekrarı gelen âyetler, ilerleme haritası ve zorlanılan âyetler.",
      "Bir tekrar, ezberden okunup doğrudan değerlendirilerek ya da \"Mushafta aç\" ile perdeli çalışılarak tamamlanabilir. Hatırlatma ve yedekleme seçenekleri de bu sayfadadır.",
    ],
    anahtar: "ezber plan tekrar hatırlatma takvim ilerleme",
  },

  // ── GÖRSEL VE İZLEME ───────────────────────────────────────────────────
  {
    bolum: "gorsel", ikon: ImagePlay, baslik: "Görsel ve video oluşturma",
    ozet: "Âyeti paylaşılabilir bir görsele ya da kısa videoya dönüştürmek.",
    nerede: "Kur'ân-ı Kerîm → bardaki görsel simgesi",
    metin: [
      "Görsel simgesine dokunulduktan sonra âyet numarası seçilir; âyetin yazısı, meali ve kaynağıyla bir görsel ya da kısa video hazırlanır.",
      "Arka plan, renkler, hareket ve hava efektleri panelden değiştirilebilir; vakıf işaretleri ayrı bir renkle gösterilebilir.",
    ],
    anahtar: "resim görsel video paylaş indir instagram",
  },
  {
    bolum: "gorsel", ikon: MonitorPlay, baslik: "İzleme modu",
    ozet: "Tam ekranda, resimler eşliğinde dinlemek.",
    nerede: "Oynatıcı → izleme düğmesi",
    metin: [
      "İzleme modu tam ekran bir okuma sahnesi açar: âyet okundukça yazısı ve meali değişir, arkada seçilen resim ya da resimler (slayt) hareketli efektlerle akar.",
      "Yazı rengi, kar ve yağmur gibi efektler, ışıklar ve galeriden eklenen kendi resimleriniz ayarlardan seçilebilir.",
      "Üstteki ses simgesi küçük bir ses kutusu açar: kaydırıcıyla ses kısılıp açılabilir, kutudaki simgeye dokunulduğunda ses tamamen kısılır ve yeniden dokunulduğunda eski seviyesine döner. Seviye oynatıcıdaki sesle ortaktır.",
    ],
    anahtar: "tam ekran slayt arka plan efekt kar yağmur galeri ses sessiz",
  },

  // ── KİTAP OKUMA ────────────────────────────────────────────────────────
  {
    bolum: "kitap", ikon: List, baslik: "İçindekiler ve kısım bilgisi",
    ozet: "Eserin bölümleri arasında gezinmek.",
    nerede: "Kitap → bardaki liste simgesi",
    metin: [
      "Liste simgesi eserin başlık ağacını açar; okunan başlık vurgulu ve açık görünür. Bir başlığa dokunulduğunda o bölüme gidilir. Üstteki seçeneklerle kitap sırası, alfabetik sıra (A–Z) ya da bütün başlıkların tek listesi (Dizin) seçilebilir; seçilen seçenek en sola geçer.",
      "Risale-i Nûr Külliyatı eserlerinde \"Külliyat\" seçeneği de vardır (telefon ve tablette menü bu seçenekle açılır; başka bir seçenek seçilirse o hatırlanır): bütün eserler listelenir, bir eserin adına dokununca fihristi eser açılmadan görülür. Başka bir eserin başlığına dokununca o eser açılıp başlığa gidilir; eser adının yanındaki ok eseri kaldığı yerden açar. Üstteki arama bu seçenekte bütün eserlerin başlıklarında arar. Açılan eserde \"Önceki esere dön\" düğmesiyle geri gelinebilir.",
      "Barın sağındaki kısım bilgisi bulunulan bölümü gösterir; dokunulduğunda bölümün açıklaması görünür.",
    ],
    anahtar: "içindekiler bölüm başlık fihrist kısım külliyat risale eserler arası geçiş dizin sıra",
  },
  {
    bolum: "kitap", ikon: Eye, baslik: "Lügat (kelime anlamları)",
    ozet: "Metindeki kelimelerin anlamını görmek.",
    nerede: "Kitap → bardaki göz simgesi",
    metin: [
      "Göz simgesi lügati açıp kapatır. Açıkken anlamı bilinen kelimeler renkli görünür; dokunulduğunda anlamı ve varsa kavram açıklaması açılır.",
      "Ek almış kelimelerde anlamı bilinen kök kısmı renklendirilir; kelime bölünmeden bütün hâliyle okunur.",
      "Risale-i Nur'un büyük eserlerinde lügat sözlükten tahminle değil, kelimelere tek tek eşlenmiş anlamlardan çalışır: yalnız eşlenmiş sözler renklenir ve anlam o yere göre verilir (\"hakkında\" gibi ek almış bir kelimede yanlış kök işaretlenmez).",
      "Bu eserlerde Ayarlar → Okuma Düzeni → \"Kelime altında anlam\" açılırsa kelimelerin o yerdeki ilk anlamı kelimenin altında küçük ve ayrı renkte yazar; okurken dokunmaya gerek kalmaz. Dokununca lügat yine açılır. Bu ayar kapalıyken fareyle kullanılan ekranlarda (bilgisayarda) lügat kelimesinin üzerinde biraz durmak da lügat penceresini açar; fare kelimeden ve pencereden çıkınca kapanır, tıklanırsa pencere açık kalır.",
      "Dua mecmualarında (ör. Hizb'ul Hakaik) lügat kullanılmaz; göz simgesi bu eserlerde görünmez.",
    ],
    anahtar: "lügat sözlük anlam kelime kavram osmanlıca altında anlam risale",
  },
  {
    bolum: "kitap", ikon: BookA, baslik: "Lügat araması",
    ozet: "Okuma ekranından ayrılmadan kelime anlamı aramak.",
    nerede: "Kitap → bardaki lügat simgesi",
    metin: [
      "Lügat simgesi, okumayı bırakmadan kelime ya da anlam aramaya yarar; telefonda alttan açılan bir pencere, geniş ekranda ortada bir kutu olarak görünür.",
      "Yazıldıkça sonuçlar listelenir; şapkalı harfler ve büyük-küçük harf fark etmez, birleşik kelimeler ayraçsız yazılsa da bulunur. Anlamlar içinde de arama yapılabilir. Son aramalar hatırlanır, bir dokunuşla yeniden açılabilir.",
      "Pencere dışına dokunularak, aşağı doğru çekilerek ya da kapatma düğmesiyle kapatılabilir.",
    ],
    anahtar: "lügat sözlük ara anlam kelime kavram osmanlıca pencere",
  },
  {
    bolum: "kitap", ikon: Share2, baslik: "Cümle ya da kelime paylaşma",
    ozet: "Okunan yerden bir cümleyi bağlantısıyla göndermek.",
    nerede: "Kitap → bardaki paylaş simgesi",
    metin: [
      "Paylaş simgesine dokunulduktan sonra metinde bir kelimeye dokunulduğunda o kelimenin cümlesi seçilir ve paylaşma penceresi açılır. Pencerede \"Yalnız kelime\" seçilerek yalnızca kelime de paylaşılabilir.",
      "Mesajda seçilen metin, eserin adı, sayfa numarası ve bağlantı yer alır. WhatsApp, Telegram, Facebook, X, e-posta ya da mesajla gönderilebilir; bağlantı ya da mesajın tamamı kopyalanabilir.",
      "Bağlantıyı açan kişi önce ana sayfayı görür, ardından paylaşılan yere götürülür ve cümle vurgulanır; \"Size paylaşılan yer\" notu ve ana sayfaya dönüş düğmesi görünür.",
      "iPhone'da ana ekrana eklenmiş uygulama, gelen bağlantıyı kendisi açamaz; bağlantı Safari'de açılır. Pencerede \"iPhone\" seçilince mesaj, uygulamada nasıl açılacağı notuyla kopyalanır. Mesajı alan kişi onu kopyalayıp uygulamanın sağ üstündeki Bağlantı (🔗) simgesine dokunduğunda paylaşılan yer uygulamanın içinde açılır. Bu simge yalnız iPhone ve iPad'de ana ekrandan açılan uygulamada görünür.",
    ],
    anahtar: "paylaş paylaşım bağlantı link gönder whatsapp facebook telegram kopyala cümle kelime alıntı iphone ios ana ekran yapıştır",
  },
  {
    bolum: "kitap", ikon: Info, baslik: "Dipnotlar ve açıklamalar",
    ozet: "Dipnotları sayfanın sonuna inmeden okumak.",
    metin: [
      "Metindeki [n] işaretlerine ya da Arapça satırlara dokunulduğunda ilgili dipnot küçük bir pencerede görünür. Başlıkların yanındaki kuş tüyü simgesi bölümün açıklamasını gösterir.",
    ],
    anahtar: "dipnot haşiye açıklama not",
  },
  {
    bolum: "kitap", ikon: Highlighter, baslik: "Vurgulama",
    ozet: "Önemli satırları renklendirmek.",
    nerede: "Kitap → bardaki fosforlu kalem simgesi",
    metin: [
      "Fosforlu kalem simgesiyle vurgulama moduna geçilir ve seçilen yerler renklendirilir. Vurgular panelde listelenir; tek tek ya da toplu olarak silinebilir.",
    ],
    anahtar: "vurgu renklendir altını çiz highlight",
  },
  {
    bolum: "kitap", ikon: Bookmark, baslik: "Kayıtlar ve notlar",
    ozet: "Metinde bir yeri işaretlemek, not almak.",
    nerede: "Kitap → bardaki ayraç simgesi",
    metin: [
      "Bardaki ayraç simgesine dokunulduğunda işaret koyma kipi açılır: metinde bir yere dokunularak o konum kaydedilir. Bu sırada lügat kelimelerine dokunmak lügat penceresini açmaz; dokunulan yer yalnız işaret için kullanılır.",
      "Kip açıkken altta beliren şeritteki liste simgesi kayıt menüsünü (İşaretler · Notlar · Vurgular) açar, çarpı ise işaret koymaktan vazgeçer. Menüdeki \"Yeni işaret ekle\" de aynı kipi açar. Bir işarete dokunulduğunda tam o satıra gidilir.",
    ],
    anahtar: "işaret ayraç not kaldığım yer kayıt menüsü",
  },
  {
    bolum: "kitap", ikon: Search, baslik: "Eser içinde arama",
    ozet: "Kitabın içinde bir kelimeyi bulmak.",
    nerede: "Kitap → bardaki büyüteç",
    metin: [
      "Büyüteç simgesi eserin içinde arama yapar; sonuçlar çevresindeki cümleyle birlikte listelenir ve birine dokunulduğunda o yere gidilir.",
      "Sonucun yanındaki göz simgesi o yeri aynı pencerede önizler: öncesi ve sonrası kaydırılarak okunabilir. Önizleme sağa sola sürüklenerek (ya da başlıktaki oklarla, bilgisayarda ← → tuşlarıyla) bir önceki ya da sonraki sonuca geçer; sürüklerken komşu sonuç yanından görünür. \"Küçült\" ile sonuçlara dönülür, \"Oraya git\" ile o yere gidilir. Bilgisayarda göz simgesi sonucun üzerine gelince görünür.",
      "Aramada büyük/küçük harf, şapka, tire, kesme ve noktalama işaretleri (virgül, nokta, noktalı virgül, iki nokta, soru, ünlem, tırnak, parantez) fark etmez: \"kalb ruh\" yazıldığında \"kalb, ruh\" da, \"lisan ı hal\" yazıldığında \"lisan-ı hâl\" de bulunur. Yazıldığı gibi aramak için yıldız (*) düğmesiyle birebir arama açılabilir.",
    ],
    anahtar: "bul ara kelime metin içi virgül nokta noktalama",
  },
  {
    bolum: "kitap", ikon: BookOpen, baslik: "Kitap modu (sayfa sayfa)",
    ozet: "Eseri basılı kitap gibi sayfa sayfa okumak.",
    nerede: "Kitap okuma → Ayarlar → Okuma Düzeni",
    metin: [
      "Kitap modu açıldığında eser kaydırılarak değil, kendi sayfalarıyla tek tek okunur. Sayfalar sade bir çerçeve içinde gösterilir; üstte eserin adı, altta sayfa numarası bulunur.",
      "Türkçe eserlerde sayfa sağa doğru ilerler: sonraki sayfa için parmak sola çekilebilir ya da sağ kenara dokunulabilir. Arapça eserlerde mushaf gibi sola doğru ilerler. Klavyede ← ve → tuşları da kullanılabilir; ortaya dokunmak barı açıp kapatır.",
      "Uzun bir sayfa önce yazı biraz küçültülerek sığdırılmaya çalışılır; yine sığmazsa sayfanın içi kaydırılabilir. Yazı boyutu ayarı bu modda da yazıyı büyütür (aşırıya kaçmadan). Tablet ve bilgisayarda iki sayfa yan yana açılabilir; sol sayfanın ayraçları sol kenarda, aynalı görünür. Ortaya düz dokunmak barı ya da menüyü açar; parmakla çevirirken ve kenarlara dokunurken menü açılmaz.",
      "Bütün sayfalar aynı yazı boyuyla gösterilir; sayfa çevrildikçe yazı boyu değişmez. İki sayfa yan yanayken sayfa bilgisi iki sayfayı birlikte gösterir (ör. 13-14).",
      "Fihrist, sayfaya gitme, arama ve kayıtlar bu modda da çalışır; sesli okuma sürerken okunan yer sonraki sayfaya geçince sayfa kendiliğinden çevrilir. Vurgu modunda parmakla çevirme kapanır, sayfalar kenardaki oklarla ya da tuşlarla çevrilebilir.",
    ],
    anahtar: "kitap modu sayfa sayfa çevir çerçeve iki sayfa yan yana tablet",
  },
  {
    bolum: "kitap", ikon: Type, baslik: "Yazı ve okuma ayarları",
    ozet: "Yazı tipi, boyut ve aralıklar.",
    nerede: "Kitap → Ayarlar (dişli)",
    metin: [
      "Yazı tipi, boyutu, satır, harf ve kelime aralıkları ayarlardan değiştirilebilir. Ayarlar çekmecelerde toplanır: Menü ve Bar çekmecesinde bar konumu (Üst, Alt ya da Menü), opaklık, arayüz ve bilgi menüsü boyutu; Öge Görüntüleme çekmecesinde bardaki öğeler ve sade modda görünecekler seçilebilir.",
    ],
    anahtar: "font yazı boyut aralık satır harf kelime bar",
  },

  // ── ARAMA VE LÜGAT ─────────────────────────────────────────────────────
  {
    bolum: "arama", ikon: Search, baslik: "Arama sayfası",
    ozet: "Bütün eserlerde ve Kur'ân'da kelime aramak.",
    nerede: "Ana menü → Arama",
    metin: [
      "Arama sayfası eserlerin ve Kur'ân'ın içinde kelime aramaya imkân verir. Kapsam seçiciyle aramanın hangi kitaplarda yapılacağı belirlenebilir.",
      "Aramada büyük/küçük harf, şapka, tire, kesme ve noktalama işaretleri (virgül, nokta, noktalı virgül, iki nokta, soru, ünlem, tırnak, parantez) fark etmez: \"kalb ruh\" yazıldığında \"kalb, ruh\" da, \"lisan ı hal\" yazıldığında \"lisan-ı hâl\" de bulunur. Yazıldığı gibi aramak için yıldız (*) düğmesiyle birebir arama açılabilir.",
      "Bir sonuca dokunulduğunda o yere gidilir; okuma ekranında beliren \"Aramaya dön\" düğmesiyle sonuçlara geri dönülebilir.",
      "Kitap sonuçlarındaki göz simgesi (bilgisayarda sonucun üzerine gelince görünür) o yeri sonucun içinde, kitap açılmış gibi gösterir: yukarı ve aşağı kaydırılarak öncesi ve sonrası okunabilir. \"Küçült\" ile sonuçlara dönülür, \"Kitapta aç\" ile kitap o yerde açılır.",
      "Sûre adı yazıldığında çıkan sûre satırına âyet numarası yazılabilir (ya da \"Bakara, 255\" gibi aranabilir). Göz simgesi sûreyi Arapça ve mealiyle o âyetten gösterir; önizlemenin başındaki kutudan başka âyete geçilebilir. \"Kur'an'da aç\" Kur'ân-ı Kerîm'i seçilen âyette açar.",
    ],
    anahtar: "ara bul kelime kapsam sonuç virgül nokta noktalama önizle sûre âyet",
  },
  {
    bolum: "arama", ikon: Type, baslik: "Lügat sayfası",
    ozet: "Kelime anlamlarını doğrudan aramak.",
    nerede: "Ana menü → Lügat",
    metin: [
      "Lügat sayfasında Osmanlıca ve Arapça kelimelerin anlamları aranabilir.",
    ],
    anahtar: "sözlük anlam osmanlıca arapça kelime",
  },
  {
    bolum: "arama", ikon: Shuffle, baslik: "Söz ve Okuma Tefeülü",
    ozet: "Rastgele bir söz ya da okuma bölümü.",
    nerede: "Ana menü → Söz Tefeülü / Okuma Tefeülü",
    metin: [
      "Söz Tefeülü rastgele bir söz, Okuma Tefeülü ise rastgele bir okuma bölümü sunar; oradan esere geçildiğinde \"Tefeüle dön\" düğmesiyle geri gelinebilir.",
      "Söz Tefeülü'nde sözlerin arasında Kur'ân-ı Kerîm'den rastgele bir âyetin meali ya da bir sûre de çıkar; filtreden yalnız Kur'ân-ı Kerîm de seçilebilir. \"Âyete git\" ya da \"Sûreyi aç\" Kur'ân'ı o yerde açar, \"Tefeüle dön\" aynı karta geri getirir.",
      "Söz Tefeülü'ndeki \"Görsel\" düğmesi ekrandaki karttan paylaşılabilir bir görsel hazırlar. Sözde okuma ekranlarındaki görsel penceresi söz, söyleyeni ve kaynağıyla açılır. Âyet ya da sûre kartında Kur'ân ekranının görsel penceresi açılır (sûrede ilk âyet); pencere kapatılınca aynı tefeül kartına dönülür.",
      "Söz Tefeülü'ndeki \"Paylaş\" düğmesi ekrandaki kartı okuma ekranlarındaki paylaşma penceresiyle paylaşır: sözde söz, söyleyeni ve kaynağı; âyette Kur'ân ekranındaki gibi âyetin yeri ve bağlantısı; sûrede sûrenin bağlantısı gider. Pencere kapatılınca aynı kart yerinde kalır. Söz bağlantısını açan kişi Söz Tefeülü'nde o sözü görür.",
    ],
    anahtar: "tefeül rastgele fal söz okuma kuran âyet sûre meal",
  },
  {
    bolum: "arama", ikon: Bookmark, baslik: "Kayıtlar sayfası",
    ozet: "Bütün işaret, not ve vurguları tek listede görmek.",
    nerede: "Ana menü → Kayıtlar",
    metin: [
      "Kur'ân-ı Kerîm'de ve eserlerde kayıt menüsünden koyduğunuz işaretler, notlar ve vurgular burada kaynak kaynak (Kur'ân ve her eser ayrı) sayfa sırasıyla listelenir. Üstteki seçimle yalnız işaretler, notlar ya da vurgular gösterilebilir; arama kutusu ad, not metni, eser adı ve sayfa numarasında arar. Kaynak başlığına dokunulunca o grup kapanıp açılır.",
      "Bir kayda dokununca oraya gidilir; Kur'ân işaretlerinde ayraç birkaç saniye vurgulanır. Okuma ekranının sağ altında \"Kayıtlar'a dön\" köprüsü belirir; ayrılınan okuma yeri de \"Geri dön\" listesine eklenir.",
      "Kayıtlar okuma ekranlarındaki kayıt menüsünden eklenir, adlandırılır ve silinir; bu sayfa yalnız listeler.",
    ],
    anahtar: "kayıtlar işaret ayraç yer imi not vurgu liste git köprü",
  },
  {
    bolum: "arama", ikon: History, baslik: "Geçmiş",
    ozet: "Aramaların ve okumaların kaydı.",
    nerede: "Ayarlar → Geçmiş → Geçmişi tut",
    metin: [
      "Geçmiş açıkken aramalarınız ve okuduğunuz yerler tarih ve süreleriyle kaydedilir; ana menüde Geçmiş sayfası görünür ve bir kayda dokunulduğunda oraya dönülür.",
      "Kayıtlar yalnız bu cihazda tutulur. Geçmiş kapatıldığında kayıtlar silinir; bundan önce onay istenir.",
      "Bir kayıt ileri taşındığında kaç sayfa okunduğu kısa bir bildirimle gösterilir; aynı gün aynı eserde daha önce de okunduysa altında o günün toplamı yazar. Kısa sürede çok ileri taşınan kayıtlarda \"okundu\" yerine \"ilerlendi\" yazar. Kayıt yanlışlıkla taşındıysa bildirimdeki \"Geri al\" düğmesiyle yalnız bu taşıma geri alınabilir; kayıt eski yerine döner ve günün toplamı düzelir.",
      "Geçmiş sayfasındaki okuma özeti bugünün, son 7 ve son 30 günün okunan sayfalarını ve okuma sürelerini gösterir; bir esere dokunulduğunda gün gün ayrıntısı açılır. \"Dönemlik özet\" ile bir gün, hafta, ay ya da yıl seçilebilir; oklarla önceki ve sonraki döneme geçilir, ortadaki tarihe dokunulduğunda takvimden istenen gün seçilebilir. Toplam süre ve okunan sayfa gün gün (yılda ay ay) ya da eser eser görüntülenebilir. Okunan sayfalar ve geçen süre, Ayarlar → Geçmiş bölümünden ayrı ayrı açılıp kapatılabilir.",
    ],
    anahtar: "geçmiş kayıt son arama okuma süre sayfa okunan toplam özet bugün hafta ay yıl dönem dönemlik takvim tarih ilerlendi bildirim geri al",
  },

  {
    bolum: "arama", ikon: Compass, baslik: "Ekstralar",
    ozet: "Namaz vakitleri, mübarek günler, Kur'an dinle, Diyanet radyoları, kıble, camiler, zikirmatik.",
    nerede: "Ana menü → Ekstralar",
    metin: [
      "Bölümler başlıklarına dokunularak açılıp kapatılır; hangi bölümün açık kaldığı hatırlanır. Başlangıçta yalnız Namaz Vakitleri açıktır. Kapalı bölümün başlığında kısa bir özet görünür: sıradaki vakit, yaklaşan mübarek gün, çalan radyo, kıble açısı ya da zikir sayısı.",
      "Sağ üstteki kalem simgeli düğmeyle bölümler kısa satırlara iner: satırlar sürüklenerek sıralanabilir (dokunmatikte kısa basılı tutup). Göz düğmesi gizleme kipini açar; her satırdaki gözle bölüm gizlenir ya da yeniden gösterilir. Bilgisayarda satırın üzerine gelince de göz belirir. \"Gizlileri göster\" ve \"Sırayı sıfırla\" iki dokunuşla onaylanır; onay (✓) düğmesiyle sayfaya dönülür. Radyo ya da Kur'an Dinle kartı gizlenmişse küçük hapı Ekstralar'da da görünür.",
      { alt: "Namaz vakitleri" },
      "Konumdan bulunabilir ya da il ve ilçe seçilebilir. Yaklaşan vakit ve kalan süre (saniyesiyle) caminin mihrabında yazar. Bir vakte dokunulunca mihrapta o vakte kalan ya da üzerinden geçen süre görünür; \"Yaklaşan vakte dön\" ile ya da aynı vakte yeniden dokunularak geri dönülür. Altında günün vakitleri, miladî ve hicrî tarih görünür. Cami çizimi seçili temanın renklerini alır; üstündeki gökte gündüz güneş doğudan batıya doğru ilerler; ay ise bulunduğunuz yerden o an göründüğü gibi çizilir: gökteki yönü ve yüksekliği, aydınlık kısmı ve hilalin yatıklığı konuma ve saate göre hesaplanır (internetsiz). Ay ufkun altındaysa gökte görünmez; gündüz gökteyse soluk görünür. Hicrî tarih ve dinî günler bu çizimden değil, Diyanet'in kendi verisinden gelir. Vakitler Diyanet'in aylık vakitlerinden alınır ve cihazda saklanır; internetsiz de görünür.",
      "\"Takvime ekle\" elde olan yaklaşık 30 günün vakitlerini telefonun takvimine aktarır; ay dolunca yeniden eklenebilir. İndirmeden önce hatırlatma seçilebilir (vaktinde ya da 5–30 dk önce); uyarıyı telefonun takvimi verir, uygulama kapalıyken de çalışır. Bazı takvim uygulamaları dosyadaki hatırlatmayı almayabilir.",
      "\"Aylık vakitler\" elde olan günlerin vakitlerini tablo hâlinde gösterir; bugünün satırı vurguludur.",
      "Vakitlerin altındaki \"İşlevler\" düğmesi bir çekmece açar: Takvime ekle, Aylık vakitler (Ramazan'da İmsakiye), Konumu değiştir ve Kütüphane'ye kart olarak ekle.",
      "\"Kütüphane'ye kart olarak ekle\" ile şehir adı, cami ve vakitler (kerahat vakitleri ve mübarek gün sayacı dahil), miladi ve hicrî tarih Kitaplık'ta rafların üstünde görünür; orada da bir vakte dokunulunca o vakte kalan ya da geçen süre görünür. Kart, Kitaplık dolabının en üst rafı olur (sürüklenmez, hep en üstte kalır). Kapalıyken bir raf gibidir: resimli görünümde içinde cami içi fotoğrafı durur; levhasında sıradaki vakit ve kalan süre yazar, kerahat vakti içindeyse sağda küçük bir kerahat rozeti (kalan süresiyle) belirir. Rafa ya da levhaya dokununca fotoğraf kapanır ve vakitler yükselir; levhaya yeniden dokununca raf kapanır. Kart aynı çekmecedeki \"Kütüphaneden kaldır\" ile kaldırılır.",
      "Caminin solundaki boşlukta günün kerahat vakitleri (şurûk, istivâ, gurûb) liste hâlinde yazar; içinde bulunulan aralık vurgulanır, geçenler soluklaşır. Kerahat vaktindeyken caminin sağında bitiş saati ve kalan süreyle (dakika ve saniye) bir bildirim görünür; bir sonraki kerahat vaktine bir saatten az kalınca da aynı yerde başlangıç saati ve geri sayım belirir. Altında en yakın mübarek gün ve kalan gün sayısı yazar. Aralıklar Diyanet'in fetvalarında Merğînânî'ye (el-Hidâye) dayanarak verilen sürelerden alınmıştır: güneşin doğuşundan sonraki 50 dk, öğle vaktinden önceki 10 dk ve akşam vaktinden önceki 50 dk.",
      { alt: "Cuma hutbesi" },
      "Bu haftanın Cuma'sını ve Diyanet'in hutbe sayfasını gösterir. Hutbe metni ve sesli hutbe Diyanet'in sayfasında açılır; uygulamaya kopyalanmaz.",
      "Hava durumu: caminin göğünün sol üst köşesinde o anki sıcaklık yazar; kapalı havada bulut, yağmurda damla, karda kar tanesi, gök gürültüsünde şimşek, siste sis çizgileri çizilir (açık havada gökte güneş ya da ay vardır). Hava yarım saatte bir tazelenir; Kitaplık'taki vakit rafının levhasında da görünür. Veriler Open-Meteo'dan alınır.",
      { alt: "Kandiller ve mübarek günler" },
      "Diyanet'in dinî günler takviminden yaklaşan kandiller, Ramazan, bayramlar ve diğer mübarek günler kalan gün sayısıyla listelenir. Kandiller o günün akşamı idrak edilir.",
      { alt: "Kur'an dinle" },
      "Türk hafızlardan Kur'ân kayıtları internet üzerinden dinlenir; cihaza bir şey indirilmez. Önce kâri seçilir. Kârinin kaydı cüz cüz ise Cüz, sûre sûre ise Sûre, âyet âyet ise Âyet seçeneği açık olur; kaydı bulunmayan seçenekler çizgili koyu bir belirteçle kapalı görünür. Bazı kâriler birden çok biçimde dinlenebilir (ör. Davut Kaya: sûre ve âyet). Kâri seçilince çalmaya hazır bölüm kendiliğinden açılır: çalma listesi açık ve doluysa \"Listeyi çal\" düğmesinin bulunduğu liste, değilse oynat düğmelerinin bulunduğu KISIMLAR.",
      "Kâri listesinin altındaki KISIMLAR satırı seçili biçimi (Cüz, Sûre ya da Âyet) gösterir. Satıra ya da sağdaki ok düğmesine dokunulunca Cüz / Sûre / Âyet kutuları ve listenin tamamı açılır, yeniden dokunulunca kapanır. Kapalıyken büyüteçle arama yapılırsa yalnız arama sonuçları görünür.",
      "Listeden cüze, sûreye ya da âyete dokunulunca çalmaya başlar; çalan parçaya yeniden dokunulunca duraklar. Kayıtta bulunmayan tek tek cüz ya da sûreler de aynı belirteçle kapalıdır. Âyet kipinde sûre seçilip başlanacak âyete dokunulur; sûre başında besmele okunur.",
      "Sürekli çalma açıkken parça bitince sıradaki cüz ya da sûre çalar (kayıtta olmayanlar atlanır); âyet kipinde sûre bitince sıradaki sûreye geçilir. Otomatik kapanma anahtarı açılınca süre seçilebilir; süre dolunca dinleme durur.",
      "Çalma listesi: Sürekli çalmanın altındaki anahtar açılınca listedeki cüz ya da sûrelere dokunmak onları sırayla listeye ekler (dokunulan parçada sıra numarası görünür, yeniden dokunulunca çıkar). Sûre ve cüz için ayrı liste tutulur; âyet kipinde kullanılmaz. Listenin altındaki \"Kalanını sıraya göre ekle\" düğmesi, seçilmeyen bütün parçaları doğal sırasıyla arkaya ekler; bu sırada liste kapanır ve düğme çerçeveli görünür. Düğmeye yeniden dokunulunca liste açılır, ekleme sürdürülebilir. \"Listeyi çal\" ilk parçadan başlatır; parça bitince listedeki sıradaki çalar, liste bitince dinleme durur. Önceki/sonraki düğmeleri de liste sırasıyla ilerler. Listedeki çipler sürüklenerek sıralanabilir (dokunmatikte kısa basılı tutup). Listeye ekleme dinleme sürerken de yapılabilir: KISIMLAR satırındaki okla liste açılır, dokunulan parçalar listeye eklenir (\"Kalanını sıraya göre ekle\" basılıyken de). Liste ikinci parçayı alınca başlıkta 5 saniye \"sıra için çipler sürüklenebilir\" yazar.",
      "Ayarlar \"Dinleme ayarları\" başlığı altında toplanır; başlığa dokunulunca katlanır, kapalıyken açık olan ayarlar başlığın altında kısaca yazar. İlk sıradaki İlerleme görünümü (varsayılan açık) başka bir sayfadaki küçük Kur'an Dinle oynatıcısında çalan parçanın ilerlemesini gösterir: açık hâlde altta ince bir çizgi, küçültülünce düğmenin çevresinde bir halka.",
      "Çalardaki ok düğmesi ek düğmeleri açar: 10 saniye geri, 10 saniye ileri, ses düzeyi ve paylaş. Paylaşılan bağlantı kârinin adını ve cüz, sûre ya da âyeti taşır; açan kişide Kur'an Dinle'de aynı kayıt hazır olur. Kayıt bir süre dinlendiyse paylaşma penceresindeki \"Dinlediğim yerden başlasın\" seçeneğiyle bağlantıya o saniye de eklenir.",
      "Kaldığınız yer saklanır: kart kapalıyken başlığında, açıkken listenin altında \"Kaldığınız yer\" görünür; uzun cüz kayıtlarında dakikasıyla birlikte. \"Devam\" ile oradan sürer.",
      "Önceki dinlemeler \"Son dinlenenler\" çekmecesinde durur (her dinleme ayrı satır, kâri farklı olsa da). Bir parça yanlışlıkla baştan başlatılırsa eski satır dakikasıyla yerinde kalır; satırdaki oynat düğmesi oradan sürdürür. Yer imi düğmesine dokununca kaydın nereden başlayacağı sorulur: kalınan yerden mi, yoksa bölümün (sûre ya da cüz) başından mı. Seçilen yer \"Saklananlar\" altında sabit bir kayıt olur: dokununca o yerden başlar, dinlerken değişmez ve listeden düşmez; çöp kutusuyla çıkarılır. Geçmiş satırlarındaki çöp kutusu satırı siler, \"Geçmişi temizle\" saklananlara dokunmadan geçmişi temizler.",
      "Otomatik kapanmada \"Özel\" ile yazılan süre hatırlanır: sonraki seferde \"Özel\"e dokunmak o süreyi doğrudan kurar, yeniden dokunmak süreyi değiştirme kutusunu açar. Kur'ân oynatıcısı, radyo ve sesli okumada ortaktır.",
      "Dinleme sayfadan çıkınca da sürer; diğer ekranlarda rahle amblemli küçük bir hap görünür (baştaki amblem duraklatır ve devam ettirir; sonraki, ses, rahle simgesiyle Ekstralar'a dön, çizgiyle küçült, çarpıyla durdurup kapat — hepsi çarkıfelek çerçeveli). Kur'ân oynatıcısı ya da radyo başlarsa Kur'an Dinle duraklar; Kur'an Dinle başlarsa ötekiler susar. Kilit ekranındaki ve kulaklıktaki düğmeler de çalan kaydı yönetir.",
      "Başka bir kâri dinlemek için KÂRİ başlığının sağındaki büyüteç düğmesine dokunulur ve ad yazılır (ör. Alafasy, Minshawi). way2quran.com'daki kâriler arasında arama yapılır; sonuçtaki \"Ekle\" (birden çok rivayeti olan kâride rivayetin adı) düğmesiyle kâri listeye eklenir ve sûre sûre dinlenebilir. Eklenen kâriler kesik çizgili çiple ayırt edilir; zaten listede olanlar \"Listede\" diye görünür.",
      "Kalem düğmesi kâri listesini düzenleme kipine alır: çipler sürüklenerek sıralanır (dokunmatikte kısa basılı tutup), göz simgesiyle istenen kâri (kayıtlı olanlar da) gizlenir ya da yeniden gösterilir, aramadan eklenenler çarpı ile listeden çıkarılır. Onay işaretiyle düzenleme biter.",
      "Liste kalabalıklaşırsa başlığın sağındaki ok düğmesiyle çekmece kapatılır: yalnız seçili kâri görünür, yanındaki \"… kâri daha\" çipi ya da ok düğmesi listeyi yeniden açar.",
      "Sûre ya da Âyet seçiliyken KISIMLAR satırındaki büyüteçle sûre aranabilir: adı (büyük/küçük harf, şapka ve tire fark etmez — \"ali imran\", \"ALİ İMRAN\", \"Âl-i İmrân\" aynıdır), bilinen öbür adı (Gâfir, Şerh…) ya da numarası yazılır. Sûre kipinde liste süzülür; âyet kipinde bulunan sûreye dokununca onun âyetleri açılır.",
      "Kaynaklar: İsmail Biçer, Mahmoud Ali Al-Banna ve İslam Sobhi (sûre sûre) ile aramadan eklenen kâriler — way2quran.com; Mahmoud Ali Al-Banna âyet âyet — EveryAyah; hatim ve sûre kayıtları — Internet Archive (archive.org); âyet âyet kayıtlar — Diyanet Kur'an portalı. Her kârinin kaynağı kartta bağlantı olarak durur.",
      { alt: "Diyanet radyoları" },
      "Diyanet Radyo, Diyanet Kur'an Radyo ve Diyanet Risalet Radyo canlı dinlenebilir. Radyo sayfadan çıkınca da çalmaya devam eder; diğer ekranlarda \"Ekstralar · Canlı\" yazılı küçük radyo hapı görünür. Hap sürüklenebilir, küçültülebilir; baştaki anten amblemi duraklatır ve devam ettirir, anten simgeli şemse Ekstralar'a döner, çarpı radyoyu durdurup kapatır.",
      "Otomatik kapanma: kartın altındaki anahtar açılınca süre (5–90 dk ya da \"Özel\" ile istenen dakika) seçilebilir; süre dolunca radyo kendiliğinden kapanır, başka ekrandayken de. Kalan süre küçük radyo hapında görünür.",
      "Radyo başlarken Kur'ân oynatıcısı çalıyorsa duraklatılır; Kur'ân dinlenmeye başlanınca da radyo duraklar. Yayını doğrudan çalamayan tarayıcılarda resmî siteye bağlantı vardır.",
      { alt: "Canlı yayınlar" },
      "Diyanet TV, Kâbe (Mescid-i Harâm) ve Mescid-i Nebevî canlı yayınları izlenebilir; kanal kartın üstündeki seçiciden değiştirilir. Diyanet TV yayını resmî YouTube kanalından ve resmî sitesindeki gibi, Kâbe ve Mescid-i Nebevî yayınları Suudi Arabistan yayın kurumunun YouTube'daki sürekli canlı yayınından YouTube oynatıcısıyla gösterilir; oynatıcı \"Canlı yayını izle\"ye dokununca yüklenir. Yayın başlayınca Kur'ân oynatıcısı, radyo ve Kur'an Dinle duraklar; onlardan biri başlarsa da yayın duraklar.",
      "Yayın açılmazsa (ör. kanal yayını yeniden başlattıysa) alttaki düğmeyle kanalın o anki canlı yayınına geçilebilir; resmî siteye de bağlantı vardır.",
      "Sürekli izleme: kart kapatıldığında ya da başka bir bölüme geçildiğinde yayın kesilmez, köşedeki küçük pencerede sürer. Pencere üst şeridinden sürüklenebilir; şeritteki ekran simgeli şemse Ekstralar'a döner, çarpı yayını durdurup kapatır. Bilgisayarda (Chrome, Edge) \"Ekran içinde ekran\" düğmesi yayını ayrı, hep üstte kalan bir pencereye alır; başka bir uygulamaya geçildiğinde de görünür kalır.",
      "Yalnız ses olarak (görüntüsüz) dinleme yoktur: yayın YouTube oynatıcısıyla verildiği için oynatıcının görünür kalması gerekir; telefon kilitlenince ya da uygulama arka plana alınınca YouTube yayını durdurur. Arka planda dinlemek için Diyanet radyoları kullanılabilir.",
      { alt: "Ses düzeyi" },
      "Çalan radyonun ve Kur'an Dinle çalarının yanındaki ses simgesi (küçük haplarda da) küçük bir ses kutusu açar: kaydırıcıyla ses kısılıp açılabilir, kutudaki simgeye dokunulduğunda ses tamamen kısılır ve yeniden dokunulduğunda eski seviyesine döner. Düzey radyo ve Kur'an Dinle için ortaktır ve Kur'ân oynatıcısının sesinden ayrıdır. iPhone'da ses düzeyi cihazın ses tuşlarıyla ayarlanır; kutudan ses tamamen kısılıp açılabilir.",
      { alt: "Kıble, camiler, zikirmatik" },
      "Kıble pusulası konuma göre Kâbe yönünü ve uzaklığını gösterir. Telefonun pusulası varsa kadran telefonla birlikte döner; Kâbe işareti üstteki oka gelince kıbleye dönülmüş olur. iPhone'da hareket ve yön izni istenir.",
      "Pil için pusula, uygulama arka plandayken çalışmaz ve açıldıktan 5 dakika sonra kendiliğinden kapanır; \"Pusulayı aç\" ile yeniden açılır, \"Pusulayı kapat\" ile istenince kapatılır.",
      "Yakındaki camiler harita uygulamasında açılır. Zikirmatik dokundukça sayar ve seçilen hedefe (33, 99, 100) gelince titreşir.",
      { alt: "Konum izni" },
      "Konum yalnız ilgili düğmeye dokunulduğunda bir kez okunur; arka planda takip edilmez, koordinatlar saklanmaz. İzin sorulduğunda \"Bir kez izin ver\" seçilirse izin saklanmaz ve her kullanımda yeniden sorulur.",
      "Konum izni kartı iznin durumunu gösterir, kayıtlı il/ilçeyi silebilir ve tarayıcı iznini sıfırlamanın yolunu cihaza göre anlatır (tarayıcı izni uygulamanın içinden geri alınamıyor).",
      { alt: "Namaz & hatim takibi" },
      "Sayfanın en altındaki bölümün üç sekmesi vardır. Günlük: bugün kılınan namazlar işaretlenir, son 7 gün görünür; geçmiş bir günün işaretlenmemiş farzları \"Kazaya ekle\" ile kaza sayılarına eklenir.",
      "Kaza: her vakit ve vitir için kalan sayı tutulur. \"Kıldım\" bir düşer ve kılınanlara ekler; − ve + düzeltme içindir. Özel düzenlemede vakitler seçilip (Tümü ya da tek tek) girilen sayı seçilen her vakte toplu eklenir ya da çıkarılır; çıkarma kılınanlara eklenmez.",
      "Hatim: başlangıç ve bitiş tarihiyle bir hatim planı kurulur; okunan cüzler işaretlenir, günlük hedef ve plana göre ileride/geride olma görünür. Sıradaki cüz tek dokunuşla Kur'ân ekranında açılır, oradaki dönüş düğmesi takibe getirir.",
      "Grup hatmi: grup adı, tarih aralığı, hatim sayısı ve katılımcılar girilir; cüzler sırayla ya da dönüşümlü dağıtılır, sonra elle de değiştirilebilir. Paylaşım iki türlüdür: Toplu paylaşımda tek mesajda herkesin adı soyadı, cüz numaraları ve kendi bağlantısı yer alır (grup sohbetine uygun); Kişisel paylaşımda düzenlenebilen mesaj, kişinin cüz sırası ve bağlantısı kişiye ayrı gönderilir (kişinin yanındaki paylaş düğmesi). Bağlantı açılınca uygulama doğrudan Namaz & Hatim Takibi bölümüne gelir ve o kişi için tek bir hatim programı kaydı oluşur (aynı bağlantı yeniden açılırsa çoğalmaz); bağlantıyı açan kişi cüzlerini kendi cihazında görür, okuduklarını işaretleyip \"Okuduğumu bildir\" ile grubu kurana bir bağlantı gönderir. Grubu kuran o bağlantıyı açınca liste kendiliğinden güncellenir. Ortak bir sunucu kullanılmaz; kayıtlar cihazlarda tutulur.",
    ],
    anahtar: "ekstra düzenle sırala gizle sıfırla kuran dinle hafız kâri hatim cüz sûre âyet ismail biçer sürekli çalma kaldığım yer namaz vakit ezan imsak öğle ikindi akşam yatsı kalan süre takvim ics kandil mübarek gün bayram ramazan radyo diyanet canlı otomatik kapanma uyku kıble pusula yön kabe cami harita zikir tesbih zikirmatik hicri konum izin sıfırla pil şarj bir kez bölüm aç kapat cami hatırlatma alarm aylık tablo imsakiye kerahat mekruh hutbe cuma kaza günlük hatim cüz grup dağıt davet takip",
  },

  // ── AYARLAR ────────────────────────────────────────────────────────────
  {
    bolum: "ayarlar", ikon: Circle, baslik: "Okuma ekranı (Sade / Tam)",
    ozet: "Okuma ekranlarındaki barın başlangıç düzeni.",
    nerede: "Ana menü → Ayarlar → Okuma ekranı",
    metin: [
      "İlk açılışta seçilen okuma ekranı modu buradan değiştirilebilir. Seçim yapıldığında kitap ve Kur'ân-ı Kerîm ekranları seçilen modun başlangıç düzenine döner.",
      "Sade modda barda temel öğeler kalır; Tam modda bütün öğeler görünür. Öğeler daha sonra okuma ekranlarının kendi ayarlarından tek tek açılıp kapatılabilir.",
    ],
    anahtar: "okuma ekranı sade tam mod başlangıç sıfırla bar öğe",
  },
  {
    bolum: "ayarlar", ikon: Circle, baslik: "Ana menünün yeri ve sayfa geçişi",
    ozet: "Yan menü ya da alt/sol çubuk; kitap gibi çevirme ya da yığından geçiş.",
    nerede: "Ayarlar → Ana menü",
    metin: [
      "Yan menüde sol üstteki menü düğmesine dokunulunca ya da sayfanın solundan veya ortasından sağa sürükleyince sayfa küçülüp sağa eğik bir kart olarak çekilir, arkada sayfanın bulanık yansıması görünür. Menüden başka bir sayfa seçildiğinde menü açık kalır, kart yeni sayfaya geçer. Karta ya da boş bir yere dokunmak, sola kaydırmak, çarpıya basmak veya seçili sayfayı yeniden seçmek menüyü kapatır; sayfa tam ekrana döner.",
      "Menü altta ya da solda bir çubuk olarak da durabilir. Çubukta bir sayfaya dokunulunca sayfa yerinden ayrılmadan yeni sayfaya geçer. Çubuk yarım saniye basılı tutulup sürüklenerek alttan sola ya da soldan alta taşınabilir; sığmayan sayfalar için çubuğun içi parmakla kaydırılır (altta sağa-sola, solda yukarı-aşağı). Çubuk alttayken sayfanın üzerinde sola kaydırmak sonraki, sağa kaydırmak önceki sayfayı açar (yatay kayan raflarda ve şeritlerde değil).",
      "Yan menü iki türlü açılabilir: \"Önizlemeli\" seçiliyse sayfa yanda eğik bir kart olarak durur; \"Klasik\" seçiliyse düz panel soldan gelir, sayfa yerinde kalır ve sayfa seçilince menü kapanır. Önizlemeli yan menüde sayfa seçilince ne olacağı da seçilir: menü açık kalabilir, geçiş bitince kapanabilir ya da hemen kapanabilir.",
      "Geçiş efekti \"Sayfa çevirme\" ise sayfa kitap yaprağı gibi çevrilir: sonraki bir sayfaya geçerken yaprak sağdan sola, önceki bir sayfaya geçerken soldan sağa döner. Yan menüde yaprak menünün üzerine kadar kapanır. \"Yığından\" ise eski sayfa kenara kayar, yenisi arkadaki yığından gelir. \"Efektsiz\" ile sayfa animasyonsuz değişir. Seçenekler yalnız geçerli oldukları durumda görünür; her birinde küçük bir şema bulunur.",
      "Ayarlar → Ana menü'deki sayfa listesinde sayfalar basılı tutulup sürüklenerek sıralanır; yan menü ve çubuk bu sırayı izler. Bölüm açılınca satırların ortasında beliren altı nokta bunu hatırlatır. Kitaplık ve Arama dışındaki sayfalar anahtarlarıyla menüden kaldırılabilir; Lügat başlangıçta kapalıdır.",
    ],
    anahtar: "ana menü yan menü alt çubuk sol çubuk sürükle taşı kaydır sırala sıra gizle sayfa geçişi çevirme kitap yaprak yığın animasyon dal",
  },
  {
    bolum: "ayarlar", ikon: Palette, baslik: "Tema",
    ozet: "Açık, koyu ve özel temalar.",
    nerede: "Ayarlar → Tema",
    metin: [
      "Açık ve koyu temalar arasından seçim yapılabilir; \"otomatik\" seçildiğinde cihazın gece/gündüz ayarına uyulur.",
      "Kendi renklerinizle en çok on özel tema oluşturulabilir. \"Yeni tema\" görünen temanın renkleriyle yeni bir özel tema açar; kalem simgesiyle renkleri düzenlenir, çöp kutusuyla silinir (ilk özel tema silinmez). Özel temaya dokunmak onu seçer; önizlemede renklerin nasıl görüneceği hemen izlenebilir. Düzenleme penceresindeki \"Paylaş\" düğmesiyle tema bağlantı olarak gönderilebilir; bağlantıyı açan kişi renkleri önizler ve beğenirse kendi özel teması olarak kaydeder. iPhone ana ekran uygulamasında bağlantı, kopyalanıp sağ üstteki Bağlantı simgesiyle açılır.",
      "Caminin mihrabında seçilen temanın renkleriyle bir âyet ve bir söz görünür. Sözdeki işaretli kelimeye (saadet) dokunulunca, okuma ekranındaki gibi lügat penceresi açılıp anlamını gösterir. Caminin yan kanatlarındaki parantezler seçili âyet rozetine (Çiçekli ya da Klasik) uyar.",
      "Ekran yatayken Ayarlar iki sütun olur: cami ve tema bilgisi solda sabit durur, ayar bölümleri sağdadır. Bir bölüme dokunulunca o bölüm listenin başına gelir ve açılır. Telefon yatayken cami ekrana sığacak kadar küçülür.",
    ],
    anahtar: "tema renk karanlık gece açık koyu özel cami mihrap lügat saadet yatay iki sütun",
  },
  {
    bolum: "ayarlar", ikon: HardDrive, baslik: "Yedek, geri yükleme ve sıfırlama",
    ozet: "Kayıtları korumak ya da başka cihaza taşımak.",
    nerede: "Ayarlar → Veriler",
    metin: [
      "Kayıtlar, vurgular, notlar ve ayarlar bir yedek dosyası olarak indirilebilir; bu dosya başka bir cihazda geri yüklenebilir.",
      "Sıfırlama bölümü verileri temizler. Önce yedek alınması hatırlatılır, yedek alınmadıysa ayrıca uyarılır.",
    ],
    anahtar: "yedek yedekle indir geri yükle taşı sıfırla sil veri depolama",
  },
  {
    bolum: "ayarlar", ikon: HardDrive, baslik: "Depolama",
    ozet: "Cihazda ne kadar yer kullanıldığını görmek.",
    nerede: "Ayarlar → Veriler → Depolama",
    metin: [
      "Depolama bölümü, uygulamanın cihazda kullandığı yeri bölüm bölüm gösterir: kitap ve Kur'ân metinleri, kâri sesleri, sesli okuma sesleri, izleme galerisi, kişisel veriler ve ayarlar gibi. Toplam kullanılan, ayrılan ve boş alan da burada görülebilir.",
      "İndirilen sesli okuma sesleri sesli okumanın ayarlarından silinerek yer açılabilir.",
    ],
    anahtar: "depolama alan yer boyut mb gb indir sil önbellek ses",
  },
  {
    bolum: "ayarlar", ikon: Sparkles, baslik: "Giriş animasyonu",
    ozet: "Uygulama açılışındaki sahne.",
    nerede: "Ayarlar → Görünüm → Giriş Animasyonu",
    metin: [
      "Uygulama açılırken harfler girdap gibi dönerek ciltli bir kitabı örer ve kitap açılır. Sonrası her açılışta rastgele ikisinden biridir: ya yapraklar biter, kitap kapanıp samanyolu gibi bir galaksiye çözülür ve kapaktaki şemse Vukuf simgesine dönüşür; ya da sayfalardaki yazılar satır satır kalkıp çerçeveyi ve simgeyi çizer. Son görünüm tezhipli giriş ekranıdır. Zemin, harfler ve yıldızlar seçili temanın renklerindedir. Ekrana dokunulunca hemen geçilir.",
      "Bu ayarla kapatılabilir; değişiklik bir sonraki açılışta geçerli olur. Cihazda hareketi azaltma açıksa ya da tarayıcı sahneyi desteklemiyorsa yalnız tezhipli giriş ekranı görünür.",
    ],
    anahtar: "açılış giriş animasyon splash kitap açılış sahne harf simge galaksi samanyolu yıldız satır rastgele",
  },
  {
    bolum: "ayarlar", ikon: Trash2, baslik: "Sola kaydırarak silme",
    ozet: "Silinebilen satırlar sola sürüklenerek silinir.",
    nerede: "Kayıtlar, bildirimler, Geçmiş, Kur'an Dinle listeleri, inceleme kayıtları, özel temalar",
    metin: [
      "Silinebilen bir satır sola sürüklenince içeriği sola kayar, sağ kenarda çöp kutusu belirir. Satır dörtte birden biraz fazla sürüklenip bırakılırsa ya da sola fırlatılırsa düzenleme düğmesine basmadan silinir; az sürüklenirse yerine geri döner.",
      "Satırın içinde tema renginde bir şerit iki uca çekilir, uzadıkça incelip ortadan kopar ve satır kapanır. Aynı görünüm çöp kutusu düğmesiyle silerken de oynar.",
      "Silmeden sonra altta 8 saniye \"Geri al\" çubuğu görünür; dokununca silinen satır eski yerine döner.",
    ],
    anahtar: "sil silme kaydır sürükle sola çöp kutusu kayıt bildirim geçmiş",
  },
  {
    bolum: "ayarlar", ikon: Smartphone, baslik: "Saat şeridi (iPhone)",
    ozet: "Ana ekran uygulamasında en üstteki şeridin görünümü.",
    nerede: "Ayarlar → Görünüm → Saat Şeridi",
    metin: [
      "iPhone'da ana ekrana eklenen uygulamanın en üstündeki saat ve pil şeridi iki biçimde kullanılabilir. \"Saydam\"da sayfa saatin altına kadar uzanır; iOS bu şeridin üstüne kendi gölgesini (perde) çizebilir ve bu perde zaman zaman gelip gidebilir. \"Tema renginde\"de perde olmaz; şerit seçili temanın rengini alır ve sayfa saatin altından başlar.",
      "iOS bu ayarı uygulama ana ekrana eklenirken sakladığı için seçim, uygulama ana ekrandan kaldırılıp Safari'den yeniden eklendiğinde geçerli olur.",
    ],
    anahtar: "durum çubuğu status bar perde gölge saat pil çentik iphone ana ekran",
  },
  {
    bolum: "ayarlar", ikon: Smartphone, baslik: "Uygulama olarak kurma ve çevrimdışı kullanım",
    ozet: "Ana ekrana eklemek, internetsiz okumak.",
    metin: [
      "Vukuf, tarayıcının \"Ana ekrana ekle\" seçeneğiyle telefona uygulama gibi kurulabilir.",
      "Bir kez açılan bölümler internet olmadan da çalışır. Yeni bir sürüm hazır olduğunda ekranda kısa bir bilgi gösterilir.",
      "Kitaplar ve sesler Ayarlar → Veriler → Kitapları indir bölümünden önceden indirilebilir. İndirme arka planda, dosyalar tek tek ve aralıklı inecek şekilde yürür; panel kapatılabilir. Yarıda kalırsa (bağlantı kopması, telefonun uygulamayı arka planda durdurması) inen dosyalar saklanır ve yeniden dokunulduğunda indirme kaldığı yerden sürer. \"Yeniden indir\" ise hepsini baştan indirir.",
    ],
    anahtar: "pwa uygulama kur ana ekran çevrimdışı internetsiz offline güncelleme",
  },
]

// Konu kartı Ekstralar'daki ortak kartı kullanır: kapalıyken sade satır; açıkken başlık
// çerçeveye oturan etiket (duzen="etiket"). BOLUM_SILUETI kapalı satırda kullanılmıyor, sus olarak geçer.
const BOLUM_SILUETI = { kitaplik: "kitap", kuran: "mushaf", dinleme: "rahle", kitap: "kitap" }
function KonuKarti({ konu, acik, onAc, theme, bolumAdi }) {
  const Ikon = konu.ikon || BookOpen
  return (
    <Kart theme={theme} Ikon={Ikon} sus={BOLUM_SILUETI[konu.bolum]} baslik={konu.baslik} alt={bolumAdi ? `${bolumAdi} · ${konu.ozet}` : konu.ozet} bolum={[acik, onAc]} duzen="etiket">
        <div>
          {konu.nerede && (
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12px",
              color: theme.accent, background: `${theme.accent}14`, border: `1px solid ${theme.accent}33`,
              borderRadius: "999px", padding: "3px 10px", marginBottom: "10px",
            }}>
              <span style={{ opacity: 0.8 }}>Nerede:</span> {konu.nerede}
            </div>
          )}
          {konu.metin.map((p, i) => (typeof p === "string" ? (
            <p key={i} style={{ margin: i ? "8px 0 0" : 0, fontSize: "14px", lineHeight: 1.6, color: theme.text }}>{p}</p>
          ) : (
            /* Ara başlık: Kur'ân-ı Kerîm / Türkçe eserler */
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: "8px", margin: i ? "14px 0 0" : 0,
              fontSize: "12.5px", fontWeight: 700, letterSpacing: "0.02em", color: theme.accent,
            }}>
              <span>{p.alt}</span>
              <span aria-hidden="true" style={{ flex: 1, height: "1px", background: `${theme.accent}33` }} />
            </div>
          )))}
        </div>
    </Kart>
  )
}

export default function YardimPaneli({ kapat, theme }) {
  const isMobile = useMediaQuery("(max-width: 768px)")
  const [arama, setArama] = useState("")
  const [bolum, setBolum] = useState("tumu")
  const [acikKonu, setAcikKonu] = useState(null)
  const navigate = useNavigate()
  // Bir sayfaya geçilirken panel kapanır; geçilen sayfa altta kalmasın.
  const sayfayaGit = (yol) => { kapat?.(); navigate(yol) }

  const q = normHarf(arama.trim())
  const liste = useMemo(() => {
    if (q) {
      const kelimeler = q.split(/\s+/).filter(Boolean)
      return KONULAR.filter(k => {
        const metin = normHarf([k.baslik, k.ozet, k.nerede || "", k.anahtar || "", ...k.metin.map(p => (typeof p === "string" ? p : p.alt || ""))].join(" "))
        return kelimeler.every(w => metin.includes(w))
      })
    }
    return bolum === "tumu" ? KONULAR : KONULAR.filter(k => k.bolum === bolum)
  }, [q, bolum])

  const bolumAdi = (id) => BOLUMLER.find(b => b.id === id)?.ad || ""
  // Tümü'nde ve aramada bölümler başlıklarla ayrılır
  const gruplu = !q && bolum === "tumu"

  return (
    <AltSayfa kapat={kapat} theme={theme} baslik="YARDIM" maxYukseklik="88vh" maxGenislik={isMobile ? "520px" : "760px"}>
      <p style={{ margin: "0 2px 12px", fontSize: "13.5px", lineHeight: 1.55, color: theme.textSecondary }}>
        Vukuf'un bölümlerinin ve bardaki düğmelerin nasıl kullanıldığı burada anlatılıyor. Aradığınız konunun adını ya da bir kelimesini yazarak hızlıca bulabilirsiniz.
      </p>

      {/* Arama */}
      <div style={{
        display: "flex", alignItems: "center", gap: "10px", padding: "10px 14px", marginBottom: "12px",
        background: theme.background, border: `1px solid ${theme.accent}40`, borderRadius: "24px",
      }}>
        <Search size={16} color={theme.accent} />
        <input
          value={arama}
          onChange={e => { setArama(e.target.value); setAcikKonu(null) }}
          placeholder="Örn. ayraç, meal, yedek, kârî…"
          aria-label="Yardımda ara"
          style={{ flex: 1, minWidth: 0, background: "transparent", border: "none", outline: "none", fontSize: "16px", color: theme.text }}
        />
        {arama && (
          <button onClick={() => setArama("")} aria-label="Aramayı temizle" style={{ display: "flex", background: "none", border: "none", color: theme.textSecondary, cursor: "pointer", padding: "2px" }}>
            <X size={15} />
          </button>
        )}
      </div>

      {/* Bölümler (aramada gizli) — 8 Ekim 2026: yana kayan çip şeridi yerine
          hıfz paneli ve görsel oluşturmadaki gibi bölünmüş düğme (AyarOgeleri
          Secim). Telefonda 3 sütun, geniş ekranda satıra sarılır; sağa
          kaydırmaya gerek kalmaz, hiçbir bölüm kesik görünmez. */}
      {!q && (
        <div style={{ marginBottom: "12px" }}>
          <Secim
            theme={theme}
            deger={bolum}
            onSec={(id) => { setBolum(id); setAcikKonu(null) }}
            sutun={isMobile ? 3 : undefined}
            secenekler={BOLUMLER.map(b => ({ id: b.id, ad: b.ad }))}
          />
        </div>
      )}

      {q && (
        <div style={{ fontSize: "12px", color: theme.textSecondary, margin: "0 4px 8px" }}>
          {liste.length ? `${liste.length} konu bulundu` : ""}
        </div>
      )}

      {liste.length === 0 ? (
        <div style={{ textAlign: "center", padding: "28px 12px", color: theme.textSecondary, fontSize: "14px", lineHeight: 1.6 }}>
          Bu kelimeyle eşleşen bir konu bulunamadı.<br />Farklı bir kelimeyle aramak sonuç verebilir.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column" }}>
          {liste.map((k, i) => {
            const anahtar = `${k.bolum}-${k.baslik}`
            const baslikGoster = gruplu && (i === 0 || liste[i - 1].bolum !== k.bolum)
            return (
              <div key={anahtar}>
                {baslikGoster && (
                  <div style={{ fontSize: "11px", letterSpacing: "1.5px", color: theme.textSecondary, margin: i ? "14px 4px 8px" : "2px 4px 8px" }}>
                    {/* CSS uppercase Türkçe bilmez (Kitaplık → KITAPLIK); tr-TR ile çevriliyor */}
                    {bolumAdi(k.bolum).toLocaleUpperCase("tr-TR")}
                  </div>
                )}
                <KonuKarti
                  konu={k}
                  theme={theme}
                  acik={acikKonu === anahtar}
                  onAc={() => setAcikKonu(a => (a === anahtar ? null : anahtar))}
                  bolumAdi={q ? bolumAdi(k.bolum) : null}
                />
              </div>
            )
          })}
        </div>
      )}

      {/* Alt bilgi: Hakkında sayfasına kısa yol */}
      <div style={{ display: "flex", justifyContent: "center", marginTop: "18px" }}>
        <button
          onClick={() => sayfayaGit("/hakkinda")}
          style={{
            display: "inline-flex", alignItems: "center", gap: "6px", padding: "6px 10px",
            background: "none", border: "none", cursor: "pointer",
            fontSize: "12.5px", color: theme.textSecondary,
          }}
        >
          <Info size={14} color={theme.accent} /> Vukuf hakkında
        </button>
      </div>

      <div style={{ height: "10px" }} />
    </AltSayfa>
  )
}
