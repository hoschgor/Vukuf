/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* HAZIR İNCELEMELER (20 Aralık 2026) — Kur'ân'daki sayısal denge üzerine yaygın yayınlarda geçen
   kelime sayımları. Her öğe bir özel biçim ve onu sayma kuralıdır; sonuç her seferinde mushaf
   verisinden hesaplanır (kodda yazılı değildir). "kaynak", o yayınlarda belirtilen sayıdır;
   hesapla aynı çıkmazsa ikisi de gösterilir.
   Alanlar: form (harekesiz biçim) · siniflar (sayılan sınıflar; yoksa varsayılan) ·
   haric / dahil (tek tek yazılış ayarları) · ayir (harekeli metne uyan desen: aynı yazılan
   başka kelimeleri ayırmak için) · kural (ne sayıldığının açıklaması). */

export const KAYNAK_NOTU =
  "\"Kaynaklarda\" sayıları, Kur'ân'daki sayısal denge üzerine yazılmış yaygın yayınlarda (Abdürrezzâk Nevfel'in çalışmalarına dayanan listeler gibi) geçen sayılardır. Bu yayınlar çoğu zaman hangi biçimleri saydığını belirtmez; burada gösterilen sayı, yazılan kurala göre mushaf verisinden hesaplanır."

export const HAZIR_GRUPLAR = [
  {
    id: "zaman", ad: "Gün ve ay",
    ogeler: [
      { id: "yevm", ad: "Yevm", anlam: "gün", form: "يوم", kaynak: 365,
        kural: "Tekil \"gün\" kelimesi; başındaki ekler (ve, ile, için, el-) sayılır. يومئذ \"o gün\", ikil يومين \"iki gün\", zamirli biçimler (\"gününüz\", \"günleri\") ve başka bir kelime olan القيوم (el-Kayyûm) sayılmaz." },
      { id: "sehr", ad: "Şehr", anlam: "ay", form: "شهر", kaynak: 12,
        kural: "Tekil \"ay\" kelimesi; başındaki ekler sayılır. Çoğul أشهر \"aylar\" ve ikil شهرين \"iki ay\" sayılmaz." },
    ],
  },
  {
    id: "dunya", ad: "Dünyâ ve âhiret",
    ogeler: [
      { id: "dunya", ad: "Dünyâ", anlam: "dünya", form: "دنيا", kaynak: 115,
        kural: "الدنيا \"dünya\" kelimesi; başındaki ekler sayılır." },
      { id: "ahiret", ad: "Âhiret", anlam: "âhiret", form: "اخرة", kaynak: 115,
        kural: "الآخرة \"âhiret\" kelimesi; başındaki ekler (ve, ile, için) sayılır." },
    ],
  },
  {
    id: "melek", ad: "Melekler ve şeytan",
    ogeler: [
      { id: "melaike", ad: "Melâike", anlam: "melekler", form: "ملئكة", kaynak: 68,
        kural: "Çoğul \"melekler\" kelimesi; başındaki ekler sayılır. Tekil ملك \"melek\" yazılışı \"mülk\" ve \"melik (hükümdar)\" ile aynı olduğundan bu incelemeye katılmadı." },
      { id: "seytan", ad: "Şeytân", anlam: "şeytan", form: "شيطان", kaynak: 68,
        kural: "Tekil \"şeytan\" kelimesi; başındaki ekler ve belirsiz شيطانا biçimi sayılır. Çoğul شياطين \"şeytanlar\" sayılmaz." },
    ],
  },
  {
    id: "kul", ad: "De ve dediler",
    ogeler: [
      { id: "kul", ad: "Kul", anlam: "de", form: "قل", kaynak: 332, ayir: "^قَلّ",
        kural: "Emir \"de!\" kelimesi; başındaki و ve ف sayılır. Aynı yazılan قَلَّ \"az oldu\" ile قلوب \"kalpler\", قليل \"az\", قلنا \"dedik\" gibi başka kelimeler sayılmaz." },
      { id: "kalu", ad: "Kâlû", anlam: "dediler", form: "قالوا", kaynak: 332,
        kural: "\"Dediler\" kelimesi; başındaki و, ف ve ل sayılır." },
    ],
  },
  {
    id: "rahman", ad: "Rahmân ve Rahîm",
    ogeler: [
      { id: "rahman", ad: "Rahmân", anlam: "Rahmân", form: "رحمن", kaynak: 57, haric: ["رحمنا"],
        kural: "الرحمن \"Rahmân\" ismi; başındaki ekler sayılır. Aynı harfleri taşıyan رحمنا \"merhamet ettik\", ارحمنا \"bize merhamet et\" gibi fiiller sayılmaz." },
      { id: "rahim", ad: "Rahîm", anlam: "Rahîm", form: "رحيم", kaynak: 114,
        kural: "\"Rahîm\" ismi; belirli, belirsiz ve رحيما biçimleriyle sayılır." },
    ],
  },
  {
    id: "gunes", ad: "Güneş ve nûr",
    ogeler: [
      { id: "sems", ad: "Şems", anlam: "güneş", form: "شمس", kaynak: 33,
        kural: "\"Güneş\" kelimesi; başındaki ekler sayılır." },
      { id: "nur", ad: "Nûr", anlam: "ışık", form: "نور", kaynak: 33,
        kural: "\"Nûr\" kelimesinin yalın hâli; başındaki ekler sayılır. Zamirli biçimler (نوره \"O'nun nûru\", نورهم \"onların nûru\") sayılmaz." },
    ],
  },
  {
    id: "ibadet", ad: "Namaz ve zekât",
    ogeler: [
      { id: "salat", ad: "Salât", anlam: "namaz", form: "صلوة", kaynak: 67,
        kural: "\"Namaz\" kelimesi (mushaf yazımıyla الصلوة); başındaki ekler sayılır." },
      { id: "zekat", ad: "Zekât", anlam: "zekât", form: "زكوة", kaynak: 32,
        kural: "\"Zekât\" kelimesi (mushaf yazımıyla الزكوة); başındaki ekler sayılır." },
    ],
  },
  {
    id: "ebrar", ad: "İyiler ve kötüler",
    ogeler: [
      { id: "ebrar", ad: "Ebrâr", anlam: "iyiler", form: "ابرار", kaynak: 6,
        kural: "الأبرار \"iyiler\" kelimesi; başındaki ekler sayılır." },
      { id: "fuccar", ad: "Füccâr", anlam: "kötüler", form: "فجار", kaynak: 3,
        kural: "الفجار \"kötüler\" kelimesi; başındaki ekler sayılır." },
    ],
  },
  {
    id: "cennet", ad: "Cennet ve cehennem",
    ogeler: [
      { id: "cennet", ad: "Cennet", anlam: "cennet", form: "جنة", kaynak: 77, ayir: "ج[\u0650\u064F]ن",
        kural: "Tekil \"cennet\" kelimesi; başındaki ekler sayılır. Harekesiz yazılışı aynı olan جِنَّة \"cinler, delilik\" ve جُنَّة \"kalkan\" harekelerine bakılarak ayrılır ve sayılmaz; çoğul جنات \"cennetler\" ve ikil جنتان sayılmaz." },
      { id: "cehennem", ad: "Cehennem", anlam: "cehennem", form: "جهنم", kaynak: 77,
        kural: "\"Cehennem\" kelimesi; başındaki ekler sayılır." },
    ],
  },
  {
    id: "hayat", ad: "Hayat ve ölüm",
    ogeler: [
      { id: "hayat", ad: "Hayât", anlam: "hayat", form: "حيوة", kaynak: 145,
        kural: "\"Hayat\" kelimesi (mushaf yazımıyla الحيوة); başındaki ekler sayılır. Kaynaklardaki sayıya aynı kökten fiillerin de katıldığı anlaşılıyor; bu inceleme yalnız kelimenin kendisini sayar." },
      { id: "mevt", ad: "Mevt", anlam: "ölüm", form: "موت", kaynak: 145,
        kural: "\"Ölüm\" kelimesi; başındaki ekler sayılır. الموتى \"ölüler\", يموت \"ölür\" gibi aynı kökten kelimeler sayılmaz." },
    ],
  },
  {
    id: "isimler", ad: "İsimler",
    ogeler: [
      { id: "adem", ad: "Âdem", anlam: "Âdem", form: "ادم", kaynak: 25,
        kural: "\"Âdem\" ismi; başındaki ل ve nidâ (يا \"Ey\") sayılır. نادمين \"pişman olanlar\" sayılmaz." },
      { id: "isa", ad: "Îsâ", anlam: "Îsâ", form: "عيسى", kaynak: 25,
        kural: "\"Îsâ\" ismi; başındaki ekler sayılır." },
      { id: "iblis", ad: "İblîs", anlam: "İblîs", form: "ابليس", kaynak: 11,
        kural: "\"İblîs\" ismi; nidâ (يا \"Ey\") ile gelenler de sayılır." },
      { id: "muhammed", ad: "Muhammed", anlam: "Muhammed", form: "محمد", kaynak: 4,
        kural: "\"Muhammed\" ismi." },
    ],
  },
  {
    id: "kamer", ad: "Ay (gök cismi)",
    ogeler: [
      { id: "kamer", ad: "Kamer", anlam: "ay", form: "قمر", kaynak: 27,
        kural: "Gökteki \"ay\" kelimesi; başındaki ekler sayılır." },
    ],
  },
]

export const HAZIR = HAZIR_GRUPLAR.flatMap(g => g.ogeler.map(o => ({ ...o, grup: g.id })))
