<!-- بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
     وَبِهِ نَسْتَعِينُ * -->
# Osmanlıca imlâ — Risale-i Nur Latin metninden Osmanlıca metin üretimi için başvuru

Kodlama kararları metin olarak yapıştırılan kaynakla (Yirmi Dokuzuncu Mektup) doğrulandı; görselden okunan eski örnekler bu kodlamaya çevrildi.

Bu dosya kuralları, `osmanlica-sozluk.tsv` doğrulanmış kelime çiftlerini tutar. Kurallar kaynak
sayfalarla (Latin + Osmanlıca) karşılaştırıldıkça düzeltilir; her kuralın yanında görüldüğü örnek yazılır.
İşaretler: **[görüldü]** kaynak sayfada doğrulandı · **[bilgi]** genel imlâ bilgisi, kaynakta henüz görülmedi.

## 0. Kodlama kararları (üretilen metin)

| Ses / iş | Kod noktası | Not |
|---|---|---|
| kef | ك U+0643 | Farsça ک (06A9) kullanılmaz [görüldü: كوچك، كندى] |
| gef (ince g) | گ U+06AF | [görüldü: گبى، گوسترن] |
| sağır kef (ñ / genitif -ın/-in) | ڭ U+06AD | [görüldü: استادڭ، اللّٰهڭ، يالڭز] |
| ye (son) | ى U+0649 | [görüldü: كندى، گبى، إيمانى] |
| ye (baş/orta) | ي U+064A | Farsça ی (06CC) kullanılmaz |
| izafet he'si | ه + ِ + ٔ (U+0647 U+0650 U+0654) | Metin kaynağında böyle; ۀ (06C0) kullanılmaz [görüldü: مسئلهِٔ عظيمه، معجزهِٔ قدرت، درجهِٔ حرمت] |
| tenvin + elif | ًا (tenvin elifin önündeki harfte) | متسلسلًا، إجمالًا [görüldü]; ة/ء üstünde: مكافاةً، بناءً |
| ek ayırma | ZWNJ U+200C | Metin kaynağında doğrulandı (Yirmi Dokuzuncu Mektup'ta 75 kez) [görüldü: ترجمه‌ده، آينه‌در، مسئله‌يه] |
| rakamlar | ٠١٢٣٤٥٦٧٨٩ U+0660–0669 (Arapça-Hint) | [görüldü: [١٠٤] — ٤ Arapça biçimli]; köşeli ayraç [ ] aynen |
| noktalama | , → ،  ; → ؛  "…" → «…»  ! : . ( ) … aynen | [görüldü: يعنى؛ · يا ربّ! · كه:] |

Fontlar: Vukuf, Vukuf İnce, Vukuf Nesih ve KFGQPC bu sayfadaki bütün harfleri bağlantılı biçimleriyle
çiziyor (Nesih'te "…" yok, Vukuf'tan geliyor). Üç Ondokuz, Me Quran ve Indopak'ta پ چ ژ گ ڭ yok;
Osmanlıca modda bu fontlar seçilmemeli.

## 1. Harfler ve ses değerleri

| Harf | Türkçe kelimede | Arapça/Farsça kelimede |
|---|---|---|
| ا | a, e (başta), uzun â | â; başta hemze taşıyıcı (أ إ) |
| ب پ ت ث | b, p, t, — | b, p (Fa.), t, s (ث) |
| ج چ ح خ | c, ç, —, h (kalın) | c, ç (Fa.), h (ح), h (خ) |
| د ذ ر ز ژ | d, —, r, z, j | d, z (ذ), r, z, j (Fa.) |
| س ش ص ض | s (ince), ş, s (kalın), — | s, ş, s (ص), z/d (ض) |
| ط ظ ع غ | t (kalın), —, —, ğ/g (kalın) | t (ط), z (ظ), ayın, ğ (غ) |
| ف ق ك گ ڭ | f, k (kalın), k/g/ğ/ñ (ince), g, ñ | f, k (ق), k (ك) |
| ل م ن | l, m, n | l, m, n |
| و | v, o, ö, u, ü | v, uzun û |
| ه | h; sonda e/a | h; sonda ة'nin yerine e/a |
| ي ى | y, ı, i | y, uzun î; sonda ى (nisbet -î, elif-i maksûre) |

## 2. Türkçe kelimeler

### 2.1 Ünlüler
- **a**: Türkçe kelimenin başında آ (آنجق [ancak], آلدم [aldım], آلان, آرامق [aramak], آلتى [altı], آلمق) [görüldü];
  ortada genellikle ا yazılır (قارتال, يالڭز, بولامادم, طايانوب) [görüldü]. Sonda ه (قيصه [kısa]) [görüldü].
- **e**: başta ا (ايده‌مدم, ايله); ortada çoğu kez yazılmaz (بر [bir], كندى [kendi], يرلرده [yerlerde]);
  sonda ه (ده, نه); "veya" ويا [görüldü].
- **ı / i**: ي/ى; başta اي (ايله, ايتدم, ايچون). Kalın ı içte çoğu kez yazılmaz: قالمش [kalmış], إختيارمه [ihtiyarıma],
  صاغمده‌كى [sağımdaki], باقدم [baktım]; ince i daha çok yazılır: درديمه [derdime], پدريمڭ, دينيلن, گزديردم [görüldü].
  Kelime sonundaki ı/i her zaman ى: آلتى, دينيلدى, ويردى [görüldü].
- **o ö u ü**: و; başta او (اولاجق, اوچوشيله, اويغون, اون) [görüldü]. Tek heceli "o" → او [görüldü].
  "evet" → أوت (hemzeli elif) [görüldü].

### 2.2 Kalınlık–incelik eşleri (Türkçe kelimede ünsüz kelimenin ünlüsüne göre seçilir)
| Ses | Kalın (a ı o u) | İnce (e i ö ü) | Örnek [görüldü] |
|---|---|---|---|
| k | ق | ك | قالمش · كوچك، كندى |
| g / ğ | غ | گ / ك | اويغون، اولديغندن · گبى، چويرمگه |
| t | ط (kökte) | ت | طار [dar]، طاووق [tavuk]، طوقويه [doku-] · تقليد |
| s | ص (kökte) | س | قيصه [kısa] · سنه |
| d (kalın kök başı) | ط | د | طاغ [dağ]، طاش [taş]، طمار [damar]، طوپراق، طولديرمق، طانيمق، طوقات، طايانمق · ديمك، دوه |

Eklerde t çoğunlukla ت kalır; kalınlık ekin ünsüzünde (ق/ك, غ/گ) görünür: اولمق [olmak] / ايتمك.
Kalın Türkçe köklerde ص/ق/غ/ط [görüldü, Birinci Söz]: صوقمق [sokmak], صاچمق [saçmak], صاغ, قورتولمق, قالديرمق,
قوجه, قويون, قزغان [kazan], آغاج, آغز, پارمق, ياپراق, يوموشاق, اوقومق, چاليشديرمق, چيقمق.
Kelime sonunda Türkçe ç/p/t/k yumuşamış yazılabilir: چشيد [çeşit] [görüldü].

### 2.3 Sağır kef ڭ
Tamlayan eki -(n)ın/-(n)in ve ikinci tekil iyelik: استادڭ، حقّڭ، شاهنڭ، مؤلّفنڭ، دماغيه‌مڭ، عجزڭ [aczin]، دشمنڭ [görüldü].
İkinci tekil kişi ekleri: -sın/-sin سڭ (سيّاحسڭ، بيليرسڭ، قورتولاسڭ), -dın/-din دڭ (ايستدڭ), -san/-sen سه‌ڭ
(ايسترسه‌ڭ، گورسه‌ڭ), -dığın ديغڭ (اولديغڭ), -diğin ديگڭ (گوونديگڭ) [görüldü].
Kökte ñ sesi (Latin metinde n): يالڭز [yalnız], بڭا / سڭا / اوڭا [bana/sana/ona], ديڭله [dinle], آڭلامق [anlamak],
بڭزر [benzer], أڭ [en], بيڭ [bin] [görüldü]; دڭز [deniz], صوڭ [son] [bilgi].

### 2.3.1 İkinci kişi / üçüncü kişi ayrımı (Latin metinde kaybolur) [görüldü, Onyedinci Söz]
Latin metinde n ile ñ aynı yazıldığı için "başına, kendine, yolunda, vücûduna" iki türlü okunur:
- üçüncü kişi (onun): باشنه، كندينه، يولنده (Hâlık'ın yolunda)
- ikinci kişi (senin): باشڭه (aklını başına al)، كنديڭه، وجوديڭه، أنانيتڭه، يولڭده (Senin yolunda)، وجوديڭى
Hastalar Risalesi'nde "Ey … hasta!" diye başlayan bölümlerin tamamı ikinci kişiyle yazılmış: سنڭ خسته‌لغڭ، سرمايه‌ڭى،
عمريڭى، قبريڭى [görüldü]. Hitapla başlayan paragraf ikinci kişi için güçlü bir işarettir. Kaynak da her yerde tutarlı
değil: "senin başındaki" bir yerde باشنده‌كى yazılmış.
Seçim cümleden yapılır: cümlede "sen/senin/sana", emir kipi ya da -sın/-san ekli fiil varsa ikinci kişi.
Çevirici bu kelimeleri bağlama göre seçer ve emin olamadığında işaretler.

### 2.4 Ekler (kaynakta görülen biçimler)
| Ek | Yazılış | Örnek |
|---|---|---|
| çoğul -lar/-ler | لر | حقيقتلره، يرلرده، اوچوشلرينى، بلالر |
| 1. tekil -ım/-im (iyelik, kişi) | م | نفسم، گزرم، ديمشدم، گورويورم |
| 1. çoğul -ız/-iz | ز | باشلارز، ويرييورز، ديمشدك ← -dık دك |
| -malı/-meli + -yız | ملى‌يز / مه‌لى‌يز | ويرملى‌يز، ديمه‌لى‌يز، آلمامالى‌يز |
| -cık/-cik, -ciğe | جق / جك، جگه | حكايه‌جكلر، ذرّه‌جكلر، حكايه‌جگه |
| -ca/-ce | جه | اوزونجه، قيصه‌جه، آيلرجه |
| -cı/-ci, -cılık/-cilik | جى، جيلق / جيلك | شفاعتجى، طبله‌جى، طبله‌جيلق، ديلنجيلك |
| -lık/-lik | لق / لك | عسكرلك |
| 2. çoğul emir -ınız/-iniz; -sanız | يڭز؛ سه‌ڭز | آليڭز، ايديڭز، قزانيڭز، ايتديريڭز؛ ايسترسه‌ڭز |
| 2. çoğul iyelik | ڭز / يڭز | إيمانڭز، باشڭز، اوڭڭز، خسته‌لقلريڭز |
| 2. çoğul geçmiş -dınız; -sınız (ek fiil) | ديڭز؛ سڭز | چيقارديڭز؛ سزلرسڭز |
| 2. çoğul -ınız/-iniz, sizin | ڭز، سزڭ | اوچڭز [üçünüz]، ثناڭز [senânız]، ويرديگڭزدن [verdiğinizden] |
| -an/-en, -mayan (sıfat-fiil) | ان / ن، ميان | طاشييان، گلن، قالديرميان |
| -ken | كن | واركن |
| -sa idi / -saydı | سيدى، سه ايدى، سه‌يدى | اولسيدى، اولماسه ايدى، أسمسه‌يدى، ياقالاسه‌يدى |
| -ıncaya kadar | نجه‌يه قدر | اويانديرنجه‌يه قدر |
| -yor (kök a/e ile biterse) | ايور / ه‌يور | باشلايور، آڭلايورم، ايسته‌يور |
| emir "de", fiil "yer" | دى، يير | «اوخ!» دى، طوقات يير |
| -dıkça/-dikçe | دقجه / دكجه | گولدكجه |
| -erek/-arak | ه‌رك / ارق | ايده‌رك، اولارق |
| -sın/-sin (3. emir) | سين | آلسين، گيرسين، ديڭله‌سين |
| belirtme -ı/-i | ى / ـنى (iyelikten sonra) | خاطرى، كنديمى، مئالنى، قدرينى |
| yönelme -a/-e | ه / يه (ünlüden sonra) | حقيقتلره، أصلنه، توركجه‌يه |
| bulunma / ayrılma | ده / دن (ünlü uyumu ve -ta/-te/-tan yazıya yansımaz) | يرلرده، اوندن، كلّياتندن، جهتده [cihette]، زماندن |
| tamlayan | ڭ / نڭ | استادڭ، مؤلّفنڭ |
| ile | ايله ayrı; bitişik يله | ايله، عنايتيله، اوچوشيله |
| -ki (sıfat eki) | ‌كى | أصلنده‌كى، صاغمده‌كى، دونكى |
| ki (bağlaç) | كه ayrı | دينيلدى كه، گوردم كه |
| mı/mi (soru) | مى ayrı | يتمز مى |
| -sız/-süz | سز | توكّلسز |
| -lı/-li | لى | وحشتلى، أُنسيتلى |
| -ıp/-ip/-up/-üp (zarf-fiil) | وب (her zaman) | طايانوب، قورتولوب، چيقوب، ايدوب، گتيروب، اوپوب |
| -dığı/-diği | ديغى / ديگى | اولديغى، اولديغنى، ايتديگم، ايستديگى، ديلنجيلگندن |
| -ır/-er (geniş zaman) | ر / ير | گوسترر، گورور، چكر، ايدر، طايانير، بيليرسڭ |
| -maz/-mez | ماز / مز | قالماز، توكنمز، ايديلمز |
| -dır/-dir | در | دگلدر، آينه‌در |
| -dı (geçmiş; -tı/-ti de) | د (‑dım دم, ‑dı دى) | آلدم، بولامادم، ايتدم، باقدم [baktım]، گوردم، ويردى |
| -mıştır / -mişti | مشدر / مشدى | يازيلمشدر، ايديلمشدى |
| -mış | مش | قالمش، ايديلمش |
| -acak/-ecek; -acaktır; -eceğim | اجق / اجك; اجقدر; ه‌جگم | اولاجق، اولاجقدر، دييه‌جگم |
| -mak/-mek | مق / مك | اولمقله |
| -maya/-meye (eski -mağa/-meğe) | مغه / مگه | چويرمگه |
| -yor (kök ünsüzle biterse ييور; kökte u/ü/o/ö varsa ويور) | (fiil + ي/و) يور | ايدييورم، طاشييور، گيدييورلر، گورويورم، وورويور، صوقويور، ايسته‌يور |
| -abil/-ebil | ه‌بيل (son ه'den sonra) | ايده‌بيلدم، طوقويه‌بيلدم |
| olumsuz -ma/-me | مه / م | ايده‌مه‌مش، ايده‌مدم، ايده‌مز |
| değil | دگل | دگلدر |

### 2.5 ZWNJ (ek ayırma)
- Son ه'den (e/a sesi) sonra gelen ek ayrılır: ترجمه‌ده، آينه‌در، كسوه‌يى، ايده‌مدم [görüldü].
- Arapça özel ad/kelime + Türkçe ek: عربى‌دن [görüldü].
- "-ki" eki: أصلنده‌كى، طوپراقده‌كى [görüldü].
- Ünlüyle biten fiil kökünden sonra: تيتره‌ر [titrer], تيتره‌مه‌دن, ايليشه‌مز [görüldü].
- ى'den sonra gelen -yız: ديمه‌لى‌يز، منعمِ حقيقى‌يى [görüldü].

### 2.6 Tarihî yazımlar (okunuşla yazılış farklı)
قارداش [kardeş], طار [dar], قيصه [kısa], طاووق [tavuk], بيوك [büyük], كوچك [küçük], بويله [böyle],
گبى [gibi], دگل [değil], ايتمك / ايده‌ [etmek / ede-], ايچون [için], بڭا / سڭا [bana / sana], ويرمك [vermek: ويردى],
گچمش [geçmiş], گون [gün], دونكى [dünkü], صاغ [sağ], فقط [fakat], درد [dert] [görüldü].
"etmek" ile birleşen Arapça masdarlar ayrı yazılır: درج ايديلمشدى [dercedilmişti], عدّ ايدييورم, طىّ ايتدم,
ربط ايدوب [rabtedip], سَوق ايتدى [sevketti], درك ايتمك [derketmek], شَقّ ايدر [şakk eder]; "olmak" ile de: قيد اولور
[kaydolur], دفع اولور [def'olur] [görüldü]. Latin metinde bitişik yazılsa da Osmanlıcada ayrıdır.
Birleşik yazılanlar: برقاچ [birkaç]; ayrı: هر بر [herbir], هيچ بر [hiçbir], راست گلسه [rastgelse] [görüldü].
Diğer: ديلنجيلك, چاديره [çadıra], سيغاره [sigara], كاغد [kağıt], اينجه [ince], ايپك, يشيل, يميش, سوت, كوك, گوز, دوه,
اينك, كچى, ير, سرت, تَكْ, شيمدى, براز, اوته‌كى [öteki], ايشته [işte], چونكه [çünkü] [görüldü].

### 2.7 Aynı kaynakta iki yazım [görüldü, İhtiyarlar Risalesi ve 29. Mektup]
Kaynak kendi içinde de her zaman tek biçim kullanmıyor: بولامدم / بولامادم [bulamadım], طقسان / طوقسان [doksan],
گتيرر / گتيرير [getirir], ايجاد / إيجاد [icad], عينى / عين [aynı]. Sözlükte iki biçim de durur; çevirici sözlükte
daha sık görülen biçimi seçer.
- "ile" eki: projedeki Latin metin çoğu yerde bitişik (-la/-le) yazıyor, kaynak bazen ayrı: إنتظام ايله [intizamla],
  غفلت ايله [gafletle], ميزان ايله [mizanla]; aynı kelime başka yerde bitişik (إنتظامله, غفلتله). Latin metinden
  çıkarılamaz; varsayılan bitişik yazımdır, sözlükte ayrı biçim varsa o kullanılır.
- "hapis" bu risalede hep حپس (حپسده، حپسه، حپسِ منفرد); daha önceki örnekte حبس görülmüştü.
- Yabancı özel adlar okunduğu gibi, o/u için و ile: وارشووا [Varşova], آووستوريا [Avusturya], وولغا [Volga],
  قوستورما [Kostroma], روسيه [Rusya], آنقره [Ankara], أسكيشهر [Eskişehir], إسپارطه [Isparta]; yabancı kelimeler:
  قومونيست، آنارشيست، قوميسر، پوليس، پلان، موده‌ل، پروغرام، فهرسته، سينه‌ما، ماكينه، قونسروه، فابريقه.
- İmza: سعيد النورسى [Said Nursî]; مدرسة الزّهرا [Medresetü'z-Zehra] Arapça imlâsıyla (ة).
- Kaynaktaki dizgi hataları sözlüğe alınmaz: ايچڭ (haşiyede "için" yerine), إيماني (noktalı ي).

## 3. Arapça kökenli kelimeler
- Aslî imlâ korunur; Latin harfler ünsüzü belirlemez (z: ز ذ ض ظ; s: س ث ص; t: ت ط; h: ه ح خ; k: ك ق).
  **Bu yüzden Arapça/Farsça kelimeler sözlükten gelmeli, kuralla üretilemez.**
- Ünlüyle başlayan Arapça kelimede elif hemzeli yazılıyor (kaynağın tutumu): أوّلجه، أجداد، أكبر، أحباب، إيمان،
  إقتدار، إختيار، أُنسيت [görüldü]. Türkçe kelimede hemze yok (او، اولان، اولارق).
- Arapça kalıp sözler aslıyla ve ayrı: مع التأسّف [maatteessüf], يا ربّ [Yâ Rab], معنًا [mânen] [görüldü].
- Latin metinde orta hecesi düşen Arapça kelimeler aslıyla yazılır: إسم [isim], أمر [emir], نفس [nefis], شهر [şehir],
  ذكر [zikir], فكر [fikir], شكر [şükür], مدح [medih], قبر [kabir], عجز [acz], فقر [fakr] [görüldü].
- Latin düzeltme işareti ayını da gösterebilir: نعمت [nîmet], تعريف [târif], معنًا [mânen], أعضا [âzâ], معجزه [mûcize],
  منعم [mün'im], دفع [def'], قاطع الطريقه [kàtıü't-tarîka] [görüldü]. Yani â/î/û her zaman ا/ي/و demek değildir.
- Latin metinde sonu sertleşmiş ünsüz Osmanlıcada aslıyla: شاهد [şâhit], فرياد [feryat], عائد [ait], خارج [hariç],
  محتاج [muhtaç], أحباب [ahbap], عرب [Arap], إستناد [istinat] [görüldü].
- Tenvinli zarflar (-en/-an): ًا ya da ةً — إشارةً، صورةً، نسبةً، قلبًا، قسمًا، حالاً، قالاً، إجمالاً، متّفقًا، متماديًا،
  ثانيًا، عينًا، أوّلا [görüldü].
- Kalıplar: إن شاء الله [inşaallah], الله رحمت ايتسين [Allah rahmet etsin], بِالعكس [bilâkis], باخصوص [bahusus],
  أزجمله [ezcümle], يا هو [yâ Hû], آه / اوخ [ah / oh] [görüldü].
- Batı kökenli kelimeler (Onuncu Söz): شمندوفر [şimendifer], طيّاره [tayyare], تلفون, فوطوغراف, ده‌پو [depo], سيويل,
  مانوره, واغون [vagon]; Türkçe: أكمك [ekmek], آناختار [anahtar], أُميد [ümit], حپس مپس [hapis mapis], ياهو [yahu] [görüldü].
- Batı kökenli kelimeler okunduğu gibi, kalınlık-incelik eşleriyle: دوقتور [doktor], فابريقه [fabrika], سيغاره [sigara],
  سينه‌ما [sinema], موده‌للك [modellik] [görüldü].
- Diğer: آمان [aman], أفندى [efendi], شَشْ بَشْ [şeşbeş], يَكْنَسَقْ [yeknesak], أسماء الحسنى [Esmâü'l-Hüsnâ], حكيم [hekim] [görüldü].
- Yer adı + -lı: بارلالى، بوردورلى؛ ايلامالى، إسلام‌كويلى [görüldü].
- Arapça dişil nisbet sıfatı -iye: قرآنيه [Kur'âniye], معنويه [manevîye] [görüldü].
- Hemze: شيئه [şeye], رئيس, سؤال [suâl], دائما, كائنات, فيآت [fiat] [görüldü].
- Uzun ünlüler harfle: â ا, î ي, û و (إيمانى, جسيم, لسانى); kısa ünlüler yazılmaz [görüldü].
- Latin kà/gà/là (kalın, uzun a): قا (قاصر, حقائق); kâ/gâ/lâ: كا/گا/لا (ince ünsüzle) [görüldü: kàsır قاصر, hakàik حقائق].
- Ayın/hemze: Latin ' çoğu kez ayın ya da hemze; bazen hiç gösterilmez (avn عون, Arabî عربى, ulviyet علويت).
  Hemze taşıyıcıları: meâl مئال, müellif مؤلّف, Kur'ân قرآن, eser أثر, asıl أصل [görüldü].
- Tâ-i merbûta: Türkçede okunan "-et/-at" → ت (حقيقت, قوّت, علويت, عنايت); "-e/-a" → ه (محافظه, سنه, ترجمه, كسوه) [görüldü].
- Şedde: Latin çift ünsüz ya da Arapçada şeddeli harf → ّ (yalnız gerekli yerde yazılır): قوّت, موفّق, حقّ, عدّ, طىّ, كلّيات [görüldü].
- Nisbet -î → ى: إيمانى, قرآنى, معنوى, عربى [görüldü].
- Tenvin -en/-an: ًا / ةً — نسبًا [neseben], بعضًا [bazen], حقيقةً [hakikaten] [görüldü].
- Harf-i tarif: Latin "-üz-, -ül-" asimilasyonu Arapça aslıyla yazılır: بديع الزمان [Bediüzzaman], المثنوىّ العربى [görüldü].
- Arapça kelime + Türkçe ek: kelime değişmez, ek Türkçe kurala göre eklenir: حقيقتلره, مئالنى, مؤلّفنڭ [görüldü].

## 4. Farsça yapılar
- **İzafet** (Latin -ı/-i bağı):
  - Ünsüzle biten kelimede kesre çoğu kez yazılmaz: مؤلّف محترم [müellif-i muhterem]; bazen esre konur: أولادِ وطنه [evlâd-ı vatan] [görüldü].
  - Son ه'de هِٔ: رسالهِٔ نور, فابريقهِٔ دماغيه [görüldü].
  - Son ا / ى'da ىِ: عصاىِ موسٰى [Asâ-yı Mûsa], أعضاىِ إبراهيم [âzâ-yı İbrahim] [görüldü]; دنياى [dünya-yı] [bilgi].
  - İzafet esresi çoğu kez konuyor: لسانِ حال، وردِ زبان، مالكِ أبدى، حاكمِ أزلى، جنابِ حقّ، كمالِ سهولت، شدّتِ حرارت، آبِ حيات،
    منعمِ حقيقى [görüldü]; هِٔ: خزينهِٔ رحمت، مطبخهِٔ قدرت، خارقهِٔ صنعت، معجزهِٔ قدرت، هديهِٔ رحمت [görüldü].
- Türkçe isim tamlaması ise Farsça izafete çevrilmez: "Hubâb Risalesi'nde" → حباب رساله‌سنده [görüldü].
- Birleşik sıfat/ad: جهان بها [cihan-bahâ] ayrı, جوهربها [cevher-bahâ] bitişik, قيمتدار, بختيار [görüldü].
  Ayrı/bitişik yazım kelimeye göre değişiyor; sözlükte tutulmalı.
- Atıf vavı "ve": و ayrı yazılır [görüldü]. Farsça "ü" bağlacı da و: مدح و ثناڭز [medh ü senânız], سعى و غيرت [sa'y ü gayret] [görüldü].
- Farsça "-ender" ayrı kelime: بلا أندر، خطا أندر، صَفَا أندر [görüldü].
- Farsça izafet (u/ü ile de): نُورِ إيمان [nur-u îmân], لطفِ رحمٰن [lütf-u Rahmân] [görüldü].

### 4.1 Latin harfle yazılmış Farsça ibareler [görüldü, Altıncı Mektûb]
Latin metinde Latin harfle verilen Farsça mısralar Osmanlıcada **tam harekeli** yazılır ve kelime kelime
kurala dökülemez (بِى‌كَسَمْ، نَاتُوَانَمْ، زِدَرْگَاهَتْ). Bunlar sözlükte satır olarak tutulur; satır sözlükte yoksa
çevrilmez, işaretlenir. Latin harfli **Türkçe** manzume (Bırak bîçâre feryâdı…) normal Türkçe kurallarla çevrilir.

## 5. Harekeler
Metin büyük ölçüde harekesiz; kaynakta karışabilecek kelimelere hareke konmuş: مُعَنْوَن، عُلْويت، قُوَّت،
بَعْضًا، بَشْ، نُور [görüldü]. Hangi kelimelere konacağı kaynağa göre sözlükte tutulur.

## 6. Latin metinde zaten Arapça harfli olan ibareler
Âyetler, hadisler, Arapça ve Farsça ibareler (beyitler, başlık altı Arapça satırlar) Latin metindeki hâliyle,
harekeleri ve yerleriyle aynen kalır; yalnız Latin harfli kısımlar çevrilir [görüldü: Onyedinci Söz münâcâtı].
Haşiye işareti "(Hâşiye)" → "(حاشيه)", haşiye kutusunun metni de çevrilir [görüldü].

### 6.1 Latin harfle yazılmış Arapça kalıplar Arapça yazılır [görüldü, Birinci Söz]
- "Bismillâh" → «(بِسْمِ اللّٰهِ)», "Elhamdülillâh" → «(اَلْحَمْدُ لِلّٰهِ)» (harekeli, ayraç içinde, tırnaklı).
- "(as)" kısaltması açılır → (عَلَيْهِ السَّلَامُ).
- "vesselâm" → والسّلام; "Elcevap" → الجواب; "Suâl" → سؤال.
- "Fesübhânallâh" → «فسبحان الله» (ayraçsız, harekesiz); "Lillâhi'l-Hamd" → لله الحمد; "Risaletü'n-Nur" → رسالة النّور [görüldü].
  Hangi kalıbın ayraçlı/harekeli yazılacağı sözlükte kalıp kalıp tutulur.
- "Risale-i Nur": Mesnevî'de رسالهِٔ نور, Barla Lâhikası'nda رسالهِٔ النّور [görüldü] — esere göre değişebilir.
- "(Tercüme)" → (ترجمه) [görüldü].
- Allah: tek başına الله; yönelme eki alınca اللّٰهه [Allah'a]; Türkçe ek alınca اللّٰهڭ [Allah'ın]; Rahmân → رحمٰن, Mûsa → موسٰى.

### 6.2 Noktalama ayrıntıları
- Latin ".." → ‥ (iki nokta: آل‥ [al..]) — kod noktası metin örneğiyle doğrulanacak.
- İç içe tırnak: «… «(بِسْمِ اللّٰهِ)» دير.» [görüldü].

### 6.3 Mektup numaraları
Kaynakta mektuplar numaralanmamış; mektup numaralarını biz ekleyeceğiz. Metin içindeki rakamlar (âyet/madde
numaraları, tarihler) Arapça-Hint rakamlarına çevrilir: [100] → [١٠٠].

## 6.4 Projedeki Latin metin ile kaynak Latin metin farkı
Çeviricinin girdisi projedeki Latin metin (public/kitap-metin). Bu baskı:
- Osmanlıcaya daha yakın: "Hem O vermiştir" (هَمْ او ويرمشدر), "bir fiyatı verir" (بر فيآتى ويرر); kaynak Latin
  baskısında "hem o veriyor", "fiat veriyor" yazıyor.
- Daha az düzeltme işareti taşıyor: istikbale, saadet, iman, mahiyet (kaynakta istikbâle, saâdet, îmân, mâhiyet).
- Düzeltme işareti atılınca bazı kelimeler çakışıyor: âli / Ali (عالى / على), hâkim / hakîm (حاكم / حكيم).
  Çevirici önce işaretli biçimi birebir arar, bulamazsa normalleştirilmiş anahtara iner.
- Kesme/tire/bitişik yazım farklı: cüz-i / cüz'-i / cüz-ü, derc edilmiştir / dercedilmiştir, vaz geçip / vazgeçip,
  yıldızböceği / yıldız böceği, balarısı / bal arısı; haşiye "Haşiye-1" biçiminde.
**Sözlük araması bu yüzden normalleştirilmiş anahtarla yapılmalı**: küçük harf, â î û à → a i u a, kesme ve tire yok
sayılır, birleşik/ayrı yazım denenir. Düzeltme işareti ayın gösterebildiği için (نعمت) anahtardan atılır, yazım sözlükten gelir.
- Kaynak Latin baskısında Farsça mısraların altındaki "Farsî" tercüme kutuları Osmanlıcada yok; projede de yok.

## 7. Okuma yardımı
Osmanlıca metin Latin metinden kelime kelime üretileceği için her Osmanlıca kelimenin okunuşu, karşılık
geldiği Latin kelimedir. Okuma yardımı ayrı bir çözümleyiciye gerek duymadan bu eşlemeden gelir.

## 7.1 Araçlar
- `osmanlica_paragraf.py`: kaynaktan gelen Osmanlıca satırları projedeki Latin satırlarla eşler (sözlük isabeti +
  uzunluk); paralel dosyaya eklenecek satırları üretir, atlanan ve zayıf eşleri listeler.
  `python araclar/osmanlica_paragraf.py osm.txt public/kitap-metin/lemalar-metin.json "başlangıç" "bitiş" araclar/osmanlica-sozluk.tsv cikti.tsv`
- `osmanlica-paralel.tsv`: paragraf eşli Latin–Osmanlıca metin (doğruluk ölçümü için de kullanılır).
- `osmanlica_hizala.py`: paragraf eşlerinden kelime çiftleri çıkarır (ünsüz iskeleti + sözlük ile sıralı hizalama).
  `python araclar/osmanlica_hizala.py araclar/osmanlica-paralel.tsv araclar/osmanlica-sozluk.tsv`

## 8. Üretim yolu (plan)
1. Latin metni kelimelere ayır; Arapça harfli parçaları ve noktalamayı koru.
2. Kelimeyi doğrulanmış sözlükte ara (tam biçim).
3. Yoksa kök + ek ayır: kök sözlükte (Arapça/Farsça kökler dahil) → ekleri 2.4 kurallarıyla ekle.
4. Kök Türkçeyse ve sözlükte yoksa 2.1–2.3 kurallarıyla üret; **emin olunamayan kelime işaretlenir**
   (Arapça kökenli görünen ama sözlükte olmayan kelime asla tahminle yazılmaz).
5. İşaretli kelimeler örnek sayfalarla doğrulanıp sözlüğe eklenir.

## 9. Açık sorular (metin örnekleriyle doğrulanacak)
- ياردىملريله: ortadaki noktasız ye kaynakta gerçekten var mı (görselden okundu)?
- Hemzeli elif kuralı (إقتدار، إختيار) tutarlı mı, yoksa bazı kelimelerde düz elif de var mı? (Birinci Söz'de de
  tutarlı: إسلام، إسم، إستفاده، إحتياجات، إنتشار، إمتثال، إستناد، أهالى، أصل، أمر، أحد، أعضا، أڭ.)
- "-malı" eki: ويرملى‌يز ile ديمه‌لى‌يز aynı sayfada farklı; hangisi esas?
- Türkçe kelimede hemzeli elif: أزيلير [ezilir], أل [el: ألمده، أليمڭ، ألندن، ألده], أسكيمش [eskimiş], أگدم [eğdim],
  إشبو [işbu] görüldü; ايت- [et-], ايكى, ايشته, ايله ise hemzesiz. Kelimeye bağlı; sözlükten gelmeli.
- ئولوم [ölüm] ئ ile başlıyor (ئولومنى) — eski yazım.
- "gül" (çiçek) گُلْ ile "gül-" (fiil) گُول farklı yazılıyor; eş yazılışlı kelimeler bağlama göre seçilmeli.
- Kaynakta kapanış tırnağı birkaç yerde eksik («سكز سوزى، / «حباب رساله‌سنده): dizgi hatası, biz kapatıyoruz.
- Yapıştırılan metinde ardışık Arapça ibareler boşluksuz birleşmiş (وَالذَّارِيَاتِوَالْمُرْسَلَاتِ): kopyalama kusuru, ibareler aynen korunur.
