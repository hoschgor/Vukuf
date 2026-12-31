/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* İNCELEME PANELİ (19 Aralık 2026) — Kur'ân'da kelime ve harf sayımı (data/kuranSayim.js).
   Kelime: seçilen kelime harekeli / harekesiz / geniş / içinde geçen biçimde, tıklanan yerden
   önce ve sonra kaç kez geçiyor (âyet, sayfa, sûre, cüz, Kur'ân). Harf: seçilen harf aynı
   kapsamlarda bu kelimeden önce / bu kelimede / sonra kaç kez geçiyor; kapsamların kelime ve
   harf sayıları. Âyetin kelimeleri üstte: panel kapanmadan başka kelimeye geçilebilir.
   Hesap yalnız panel açıkken ve seçim değişince yapılıyor; sonuçlar bellekte tutulmuyor. */
import SecimSusu, { secimCerceve } from "./SecimSusu"
import { useEffect, useMemo, useRef, useState } from "react"
import { Hash, Type, Info, ChevronLeft, ChevronRight, Ruler, BookMarked, History, X, Trash2, CirclePause, MapPin, ScanSearch } from "lucide-react"
import AltSayfa from "./AltSayfa"
import IosSwitch from "./IosSwitch"
import {
  dizinYukle, kelimeSay, ozelSay, ozelHarfler, harfSay, SINIFLAR, kapsamOzeti, ayetKelimeleri, kelimeHarfleri, bicimle, HARFLER,
  konum, sureListesi, ayetAraligi, olc, sureKonumu, vakifSay, vakifYerleri, kelimeVakiflari,
} from "../data/kuranSayim"
import { HAZIR, HAZIR_GRUPLAR, KAYNAK_NOTU } from "../data/hazirIncelemeler"
import { sivSil, kaydirSil, geriAlGoster } from "../data/sivSilme"

const BICIMLER = [
  { id: "harekeli", ad: "Harekeli", aciklama: "Yazıldığı gibi, harekeleriyle birlikte" },
  { id: "harekesiz", ad: "Harekesiz", aciklama: "Hareke ve işaretler sayılmadan" },
  { id: "genis", ad: "Geniş", aciklama: "Harekesiz; ayrıca ى/ي, ؤ/و, ئ/ي, ة/ه aynı sayılır" },
  { id: "icinde", ad: "İçinde geçen", aciklama: "Harekesiz; başka kelimelerin içinde geçtiği yerler de sayılır" },
  { id: "ozel", ad: "Özel biçim", aciklama: "Harflere dokunarak çıkarın ya da yandaki kelimelerden ekleyin; kurulan biçim aranır; örneğin والشمس kelimesinden yalnız شمس incelenebilir." },
]
const OZEL_KIPLER = [
  { id: "icinde", ad: "Kelimenin içinde" }, { id: "tam", ad: "Tam kelime" }, { id: "akis", ad: "Kelime sınırı gözetmeden" },
]
const oku = (k, v) => { try { return localStorage.getItem(k) ?? v } catch { return v } }
const yaz = (k, v) => { try { localStorage.setItem(k, v) } catch { /* yoksay */ } }
const sayi = (n) => (n ?? 0).toLocaleString("tr-TR")

// modu / onModu: İnceleme modu (açıkken mushafta kelimeye dokunmak bu paneli açar)
// onGit(kelimeId): mushafta o kelimenin âyetine gidilir (panel gizlenir, "İncelemeye devam et" ile geri gelir)
// gizli: panel açık kalır ama görünmez; durum korunur
export default function IncelemePaneli({ theme, kelimeId, arapcaFont = "'KFGQPC Uthmanic', serif", kapat, modu = false, onModu, onGit, gizli = false }) {
  const ac = theme.accent
  const [d, setD] = useState(null)
  const [hata, setHata] = useState(false)
  const [secili, setSecili] = useState(null)          // kelime dizini (mushaf sırası)
  const [sekme, setSekme] = useState(() => { const v = oku("vukuf-inceleme-sekme", "kelime"); return ["kelime", "harf", "olcu", "vakif"].includes(v) ? v : "kelime" })
  const [bicim, setBicim] = useState(() => { const b = oku("vukuf-inceleme-bicim", "harekesiz"); return BICIMLER.some(x => x.id === b) ? b : "harekesiz" })
  const [harf, setHarf] = useState(null)
  const [birlestir, setBirlestir] = useState(() => oku("vukuf-inceleme-birlestir", "1") === "1")
  const [tumHarfler, setTumHarfler] = useState(false)

  useEffect(() => {
    let iptal = false
    dizinYukle().then(x => { if (!iptal) { setD(x); setSecili(x.kimlik.get(kelimeId) ?? null) } }).catch(() => !iptal && setHata(true))
    return () => { iptal = true }
  }, [kelimeId])

  const kelimeler = useMemo(() => (d && secili != null ? ayetKelimeleri(d, secili) : []), [d, secili])
  const harfleri = useMemo(() => (d && secili != null ? [...new Set(kelimeHarfleri(d.metin[secili]))] : []), [d, secili])
  // Kelime değişince harf, yeni kelimenin ilk harfi olsun (seçili harf o kelimede de varsa kalır)
  useEffect(() => { if (harfleri.length && (!harf || !harfleri.includes(harf)) && !tumHarfler) setHarf(harfleri[0]) }, [harfleri]) // eslint-disable-line react-hooks/exhaustive-deps

  // ÖZEL BİÇİM: incelenen kelime ve iki yanındaki kelimenin harfleri; seçili harfler sırayla biçimi kurar
  const [ozelSecim, setOzelSecim] = useState(null)       // Set("j:k") | null (kelimenin bütün harfleri)
  const [ozelYazi, setOzelYazi] = useState(null)         // elle yazılan biçim (varsa harf seçiminin yerine)
  const [ozelKip, setOzelKip] = useState(() => { const v = oku("vukuf-inceleme-ozel-kip", "icinde"); return OZEL_KIPLER.some(k => k.id === v) ? v : "icinde" })
  const [ozelGenis, setOzelGenis] = useState(() => oku("vukuf-inceleme-ozel-genis", "0") === "1")
  // Geçmişten ya da hazır incelemeden kurulurken, aşağıdaki sıfırlama etkileri kurulan değerleri
  // silmesin diye bekleyen değerler önce uygulanıyor; her işlemeden sonra temizleniyor.
  const bekleyen = useRef(null)
  useEffect(() => { setOzelSecim(null); setOzelYazi(bekleyen.current?.form ?? null) }, [secili])
  // Sayılan yazılış sınıfları (varsayılan: yalın ve ön ekli; öbürleri kendiliğinden ayıklanır) ve
  // tek tek yazılış seçimleri (bicim → sayılsın mı); seçimler biçim değişince sıfırlanır
  const [sinifDahil, setSinifDahil] = useState(() => {
    try { const v = JSON.parse(localStorage.getItem("vukuf-inceleme-ozel-siniflar") || "null"); if (Array.isArray(v)) return new Set(v) } catch { /* yoksay */ }
    return new Set(VARSAYILAN_SINIF)
  })
  const sinifDahilYaz = (y) => { setSinifDahil(y); try { localStorage.setItem("vukuf-inceleme-ozel-siniflar", JSON.stringify([...y])) } catch { /* yoksay */ } }
  const [ozelSecimler, setOzelSecimler] = useState(() => new Map())
  const [hazir, setHazir] = useState(null)          // seçilen hazır inceleme
  const [hazirAcik, setHazirAcik] = useState(false)
  const [gecmisAcik, setGecmisAcik] = useState(false)
  const [gecmis, setGecmis] = useState(gecmisOku)
  const [yerlerAcik, setYerlerAcik] = useState(false)
  const gitVeGizle = (j) => onGit?.(d.kelimeId[j])
  const [vKapsam, setVKapsam] = useState("kuran")     // vakıf sayımı kapsamı
  const [vKip, setVKip] = useState("isaret")          // işaret sayısı | işaretli âyet sayısı
  const ozelKareler = useMemo(() => {
    if (!d || secili == null) return []
    const l = []
    for (const j of [secili - 1, secili, secili + 1]) {
      if (j < 0 || j >= d.n) continue
      ;[...ozelHarfler(d.metin[j], false)].forEach((h, k) => l.push({ j, k, h, anahtar: `${j}:${k}` }))
    }
    return l
  }, [d, secili])
  const ozelSecili = (kr) => (ozelSecim ? ozelSecim.has(kr.anahtar) : kr.j === secili)
  const ozelForm = ozelYazi != null ? ozelYazi : ozelKareler.filter(ozelSecili).map(k => k.h).join("")
  useEffect(() => { setOzelSecimler(new Map(bekleyen.current?.secimler || [])) }, [ozelForm, ozelKip, ozelGenis])
  useEffect(() => { bekleyen.current = null })
  const ozelHaric = useMemo(() => (b, sinif) => (ozelSecimler.has(b) ? !ozelSecimler.get(b) : !sinifDahil.has(sinif)), [ozelSecimler, sinifDahil])
  const yazilisDegis = (b, simdiHaric) => setOzelSecimler(p => { const y = new Map(p); y.set(b, simdiHaric); return y })
  const sinifDegis = (id) => { const y = new Set(sinifDahil); if (y.has(id)) y.delete(id); else y.add(id); sinifDahilYaz(y); setOzelSecimler(new Map()) }
  // ozelSecimler: yazılış → sayılsın mı
  const hazirSecimleri = (h) => [...(h.haric || []).map(b => [b, false]), ...(h.dahil || []).map(b => [b, true])]
  const hazirSec = (h) => {
    const secimler = hazirSecimleri(h)
    bekleyen.current = { form: h.form, secimler }
    setHazir(h.id); bicimSec("ozel"); setOzelYazi(h.form); setOzelSecim(null)
    setOzelKip("icinde"); yaz("vukuf-inceleme-ozel-kip", "icinde"); setOzelGenis(false); yaz("vukuf-inceleme-ozel-genis", "0")
    sinifDahilYaz(new Set(h.siniflar || VARSAYILAN_SINIF)); setOzelSecimler(new Map(secimler))
    setHazirAcik(false); setSekme(s => (s === "harf" ? "kelime" : s))
  }
  const hazirKayit = HAZIR.find(h => h.id === hazir && h.form === ozelForm && bicim === "ozel")
  const ayirDeseni = useMemo(() => (hazirKayit?.ayir ? new RegExp(hazirKayit.ayir) : null), [hazirKayit])
  const kareDegis = (kr) => {
    const y = new Set(ozelSecim || ozelKareler.filter(k => k.j === secili).map(k => k.anahtar))
    if (y.has(kr.anahtar)) y.delete(kr.anahtar); else y.add(kr.anahtar)
    setOzelSecim(y); setOzelYazi(null)
  }
  const kSonuc = useMemo(() => {
    if (!d || secili == null || !(sekme === "kelime" || sekme === "olcu")) return null
    return bicim === "ozel" ? ozelSay(d, secili, ozelForm, ozelKip, ozelGenis, ozelHaric, ayirDeseni) : kelimeSay(d, secili, bicim)
  }, [d, secili, bicim, sekme, ozelForm, ozelKip, ozelGenis, ozelHaric, ayirDeseni])
  const kKonum = useMemo(() => (d && secili != null ? konum(d, secili) : null), [d, secili])
  const hSonuc = useMemo(() => (d && secili != null && sekme === "harf" && harf ? harfSay(d, secili, harf, birlestir) : null), [d, secili, harf, birlestir, sekme])
  const ozet = useMemo(() => (d && secili != null && sekme === "harf" ? kapsamOzeti(d, secili) : null), [d, secili, sekme])

  // Hazır incelemelerin sayıları çekmece ilk açıldığında bir kez hesaplanır (veri değişmez)
  const hazirSayilari = useMemo(() => (d && hazirAcik ? hazirHesapla(d) : null), [d, hazirAcik])

  /* GEÇMİŞ — sonuç 1,5 sn değişmeden kalınca kaydedilir; aynı inceleme yeniden yapılırsa öne
     alınır. Kelimeler arasında hızla gezinirken her dokunuş kayda geçmesin diye beklenir. */
  const kayit = useMemo(() => {
    if (!d || secili == null) return null
    const temel = { kelime: d.kelimeId[secili], metin: d.metin[secili], yer: `${d.sureAd[d.sure[secili]]} ${d.ayet[secili]}`, sekme }
    if (sekme === "harf") return hSonuc ? { ...temel, harf, birlestir, toplam: hSonuc.kapsamlar[hSonuc.kapsamlar.length - 1].toplam } : null
    if (sekme === "vakif") return { ...temel, kapsam: vKapsam, kip: vKip, toplam: vakifSay(d, secili, vKapsam, vKip).toplam.toplam }
    if (!kSonuc) return null
    const k = { ...temel, bicim, toplam: kSonuc.toplam }
    if (bicim === "ozel") Object.assign(k, { form: ozelForm, kip: ozelKip, genis: ozelGenis, hazir: hazirKayit?.id, siniflar: [...sinifDahil], secimler: [...ozelSecimler] })
    return k
  }, [d, secili, sekme, harf, birlestir, hSonuc, kSonuc, bicim, ozelForm, ozelKip, ozelGenis, hazirKayit, sinifDahil, ozelSecimler, vKapsam, vKip])
  const kayitZaman = useRef(null)
  useEffect(() => {
    if (!kayit) return
    kayitZaman.current = setTimeout(() => setGecmis(g => gecmisEkle(g, kayit)), 1500)
    return () => clearTimeout(kayitZaman.current)
  }, [kayit])
  // Silince bekleyen kayıt iptal edilir; yoksa silinen inceleme hemen geri gelirdi
  const gecmisSil = (anahtar) => {
    clearTimeout(kayitZaman.current)
    const i = anahtar ? gecmis.findIndex(x => x.anahtar === anahtar) : -1, silinen = gecmis[i]
    setGecmis(g => gecmisYaz(anahtar ? g.filter(x => x.anahtar !== anahtar) : []))
    if (silinen) geriAlGoster("İnceleme kaydı silindi", () => setGecmis(g => {
      if (g.some(x => x.anahtar === anahtar)) return g
      const y = [...g]; y.splice(Math.min(i, y.length), 0, silinen); return gecmisYaz(y)
    }))
  }
  const gecmisAc = (x) => {
    const j = d.kimlik.get(x.kelime)
    if (j == null) return
    sekmeSec(x.sekme)
    if (x.sekme === "harf") { setHarf(x.harf); birlestirYaz(x.birlestir !== false); setTumHarfler(!kelimeHarfleri(d.metin[j]).includes(x.harf)) }
    else if (x.sekme === "vakif") { setVKapsam(x.kapsam || "kuran"); setVKip(x.kip || "isaret") }
    else {
      bicimSec(x.bicim)
      if (x.bicim === "ozel") {
        bekleyen.current = { form: x.form, secimler: x.secimler || [] }
        setOzelYazi(x.form); setOzelSecim(null); setHazir(x.hazir || null)
        setOzelKip(x.kip || "icinde"); setOzelGenis(!!x.genis)
        sinifDahilYaz(new Set(x.siniflar || VARSAYILAN_SINIF)); setOzelSecimler(new Map(x.secimler || []))
      }
    }
    setSecili(j); setGecmisAcik(false)
  }

  const sekmeSec = (s) => { setSekme(s); yaz("vukuf-inceleme-sekme", s) }
  const bicimSec = (b) => { setBicim(b); yaz("vukuf-inceleme-bicim", b) }
  const birlestirYaz = (v) => { setBirlestir(v); yaz("vukuf-inceleme-birlestir", v ? "1" : "0") }

  const cip = (aktif) => ({
    padding: "6px 11px", borderRadius: "999px", fontSize: "12px", fontFamily: "inherit", cursor: "pointer",
    // Seçilide dolgu ve renkli kenar yok; köşe filizi (SecimSusu) gösterir
    border: `1px solid ${theme.border}`, background: "transparent", position: "relative", isolation: "isolate",
    color: aktif ? ac : theme.textSecondary, fontWeight: aktif ? 600 : 400, whiteSpace: "nowrap",
  })
  const kutu = { border: `1px solid ${theme.border}`, borderRadius: "12px", background: theme.background, padding: "10px 12px" }
  const hucre = { padding: "7px 6px", textAlign: "center", fontVariantNumeric: "tabular-nums" }

  const yer = d && secili != null ? `${d.sureAd[d.sure[secili]]} · ${d.ayet[secili]}. âyet · ${d.sayfa[secili]}. sayfa · ${d.cuz[secili]}. cüz` : ""

  return (
    <AltSayfa kapat={kapat} theme={theme} baslik="İNCELEME" maxYukseklik="88vh" gizli={gizli}>
      {hata && <div style={{ fontSize: "13px", color: theme.textSecondary, padding: "10px 2px" }}>Mushaf verisi alınamadı; bağlantı denetlenip yeniden denenebilir.</div>}
      {!hata && !d && <div style={{ fontSize: "13px", color: theme.textSecondary, padding: "10px 2px" }}>Hazırlanıyor…</div>}
      {d && secili == null && <div style={{ fontSize: "13px", color: theme.textSecondary, padding: "10px 2px" }}>Bu kelime veride bulunamadı.</div>}

      {d && secili != null && (<>
        <div style={{ fontSize: "11.5px", color: theme.textSecondary, margin: "0 2px 8px" }}>{yer}</div>

        {/* Âyetin kelimeleri — dokununca o kelime incelenir. Uzun âyette (Müdâyene gibi) tek satırlık
            kaydırılabilir şerit + önceki/sonraki düğmeleri; "Tümü" ile sarılı, kendi içinde kayan liste. */}
        <KelimeSeridi kelimeler={kelimeler} secili={secili} onSec={setSecili} theme={theme} arapcaFont={arapcaFont} />

        {/* Sekmeler */}
        <div style={{ display: "flex", gap: "6px", padding: "3px", borderRadius: "12px", border: `1px solid ${theme.border}`, marginBottom: "12px" }}>
          {[["kelime", "Kelime", Type], ["harf", "Harf", Hash], ["olcu", "Ölçü", Ruler], ["vakif", "Vakıf", CirclePause]].map(([id, ad, Ikon]) => (
            <button key={id} onClick={() => sekmeSec(id)} aria-pressed={sekme === id}
              style={{
                flex: 1, minWidth: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: "5px", padding: "8px 4px", borderRadius: "9px",
                border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: "13px",
                background: sekme === id ? `${ac}22` : "transparent", color: sekme === id ? ac : theme.textSecondary, ...secimCerceve(theme, sekme === id),
}}><SecimSusu sec={sekme === id} theme={theme} dal={false} /><Ikon size={14} /> {ad}</button>
          ))}
        </div>

        {sekme === "kelime" && (<>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "6px" }}>
            {BICIMLER.map(b => <button key={b.id} onClick={() => bicimSec(b.id)} style={cip(bicim === b.id)}><SecimSusu sec={bicim === b.id} theme={theme} dal={false} />{b.ad}</button>)}
          </div>
          <div style={{ fontSize: "11.5px", color: theme.textSecondary, margin: "0 2px 10px", lineHeight: 1.5 }}>
            {BICIMLER.find(b => b.id === bicim)?.aciklama}
          </div>

          {/* HAZIR İNCELEMELER çekmecesi — bilinen sayımlar tek dokunuşla; kural açıklamasıyla */}
          <Cekmece theme={theme} Ikon={BookMarked} baslik="Hazır incelemeler" acik={hazirAcik} onAc={() => setHazirAcik(v => !v)}
            ozet={hazirKayit ? `Seçili: ${hazirKayit.ad} (${hazirKayit.anlam})` : `${HAZIR.length} inceleme · yaygın yayınlardaki sayımlar`}>
            <HazirListesi theme={theme} sayilar={hazirSayilari} secili={hazirKayit?.id} onSec={hazirSec} />
          </Cekmece>
          {hazirKayit && (
            <div style={{ ...kutu, marginBottom: "10px", fontSize: "12px", color: theme.textSecondary, lineHeight: 1.55 }}>
              <div style={{ color: ac, fontWeight: 600, marginBottom: "2px" }}>{hazirKayit.ad} <span style={{ fontWeight: 400 }}>({hazirKayit.anlam})</span> <span dir="rtl" style={{ fontFamily: "'Scheherazade New', 'Amiri', serif", fontSize: "18px", fontWeight: 400 }}>{hazirKayit.form}</span></div>
              {hazirKayit.kural}
              {kSonuc && (
                <div style={{ marginTop: "6px", color: theme.text }}>
                  Bu kurala göre <b style={{ color: ac }}>{sayi(kSonuc.toplam)}</b> · kaynaklarda {sayi(hazirKayit.kaynak)}
                  {kSonuc.toplam === hazirKayit.kaynak ? " — aynı" : " — farklı"}
                </div>
              )}
              <div style={{ fontSize: "11px", marginTop: "4px", opacity: 0.9 }}>Sayı mushaf verisinden hesaplanır; farklı sayım kuralları farklı sonuç verebilir. Aşağıdaki "Bulunan yazılışlar"dan değiştirilebilir.</div>
            </div>
          )}

          {bicim === "ozel" && (
            <OzelDuzenleyici theme={theme} d={d} secili={secili} kareler={ozelKareler} seciliMi={ozelSecili} onKare={kareDegis}
              form={ozelForm} onYazi={(v) => setOzelYazi(v)} onSifirla={() => { setOzelSecim(null); setOzelYazi(null) }}
              kip={ozelKip} onKip={(v) => { setOzelKip(v); yaz("vukuf-inceleme-ozel-kip", v) }}
              genis={ozelGenis} onGenis={(v) => { setOzelGenis(v); yaz("vukuf-inceleme-ozel-genis", v ? "1" : "0") }} cip={cip} />
          )}

          {bicim === "ozel" && kSonuc?.bicimler?.length > 0 && (
            <YazilisListesi theme={theme} bicimler={kSonuc.bicimler} toplam={kSonuc.toplam} ham={kSonuc.hamToplam}
              sinifDahil={sinifDahil} onSinif={sinifDegis} onYazilis={yazilisDegis}
              onSifirla={() => { if (hazirKayit) { sinifDahilYaz(new Set(hazirKayit.siniflar || VARSAYILAN_SINIF)); setOzelSecimler(new Map(hazirSecimleri(hazirKayit))) } else { sinifDahilYaz(new Set(VARSAYILAN_SINIF)); setOzelSecimler(new Map()) } }} cip={cip} />
          )}

          {!kSonuc && <div style={{ ...kutu, fontSize: "12.5px", color: theme.textSecondary, marginBottom: "10px" }}>Aranacak biçimde en az bir harf olmalı.</div>}
          {kSonuc && (<>

          <div style={{ ...kutu, display: "flex", alignItems: "center", gap: "14px", marginBottom: "10px" }}>
            <span dir="rtl" style={{ fontFamily: bicim === "harekeli" ? arapcaFont : "'Scheherazade New', 'Amiri', serif", fontSize: "26px", color: ac, lineHeight: 1.5 }}>
              {bicim === "harekeli" || bicim === "ozel" ? kSonuc.hedef : bicimle(d.metin[secili], bicim === "icinde" ? "harekesiz" : bicim)}
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: "20px", color: theme.text, fontVariantNumeric: "tabular-nums" }}>{sayi(kSonuc.toplam)} <span style={{ fontSize: "12.5px", color: theme.textSecondary }}>kez · {sayi(kSonuc.sureSayisi)} sûrede</span></div>
              {kSonuc.sira && (
                <div style={{ fontSize: "12px", color: theme.textSecondary, marginTop: "2px" }}>
                  Bu geçiş Kur'ân'da {sayi(kSonuc.sira)}., sûrede {sayi(kSonuc.sureSira)}. sırada
                </div>
              )}
              {kKonum && (
                <div style={{ fontSize: "12px", color: theme.textSecondary, marginTop: "2px" }}>
                  Kur'ân'ın başından {sayi(kKonum.ayet)}. âyet · {sayi(kKonum.kelime)}. kelime · {sayi(kKonum.harf)}. harf
                </div>
              )}
            </div>
          </div>

          <Tablo theme={theme} hucre={hucre} basliklar={["", "Önce", "Sonra", "Toplam"]}
            satirlar={kSonuc.kapsamlar.map(k => [k.ad, sayi(k.once), sayi(k.sonra), sayi(k.toplam)])} />

          <IlkSonGecis d={d} sonuc={kSonuc} secili={secili} theme={theme} />

          {/* GEÇTİĞİ YERLER — sayımın dayanağı: her geçiş, konumu ve mushafta gösterme köprüsüyle */}
          <div style={{ marginTop: "12px" }}>
            <Cekmece theme={theme} Ikon={MapPin} baslik="Geçtiği yerler" acik={yerlerAcik} onAc={() => setYerlerAcik(v => !v)}
              ozet={`${sayi(kSonuc.yerler.length)} geçiş · dokununca konumu yazılır, mushafta gösterilebilir`}>
              <YerListesi theme={theme} d={d} yerler={kSonuc.yerler} secili={secili} arapcaFont={arapcaFont}
                onGit={onGit && gitVeGizle} onIncele={setSecili} />
            </Cekmece>
          </div>

          {kSonuc.sureler.length > 1 && (
            <div style={{ marginTop: "12px" }}>
              <div style={{ fontSize: "12px", color: theme.textSecondary, margin: "0 2px 6px" }}>En çok geçtiği sûreler</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {kSonuc.sureler.slice(0, 8).map(x => (
                  <span key={x.s} style={{ ...cip(x.s === d.sure[secili]), cursor: "default" }}><SecimSusu sec={x.s === d.sure[secili]} theme={theme} dal={false} />{x.ad} · {sayi(x.adet)}</span>
                ))}
              </div>
            </div>
          )}
          </>)}
        </>)}

        {sekme === "olcu" && !kSonuc && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "6px" }}>
            {BICIMLER.map(b => <button key={b.id} onClick={() => bicimSec(b.id)} style={cip(bicim === b.id)}><SecimSusu sec={bicim === b.id} theme={theme} dal={false} />{b.ad}</button>)}
          </div>
        )}
        {sekme === "olcu" && kSonuc && (<>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "6px" }}>
            {BICIMLER.map(b => <button key={b.id} onClick={() => bicimSec(b.id)} style={cip(bicim === b.id)}><SecimSusu sec={bicim === b.id} theme={theme} dal={false} />{b.ad}</button>)}
          </div>
          <div style={{ fontSize: "11.5px", color: theme.textSecondary, margin: "0 2px 10px", lineHeight: 1.5 }}>
            İlk, önceki, sonraki ve son geçiş bu biçime göre bulunur ({sayi(kSonuc.toplam)} geçiş{bicim === "ozel" ? ` · aranan: ${kSonuc.hedef}` : ""}).
          </div>
          <OlcuBolumu d={d} secili={secili} kendi={kSonuc.kendiJ ?? secili} yerler={kSonuc.yerler} theme={theme} />
        </>)}

        {sekme === "vakif" && (
          <VakifBolumu theme={theme} d={d} secili={secili} kapsam={vKapsam} onKapsam={setVKapsam} kip={vKip} onKip={setVKip}
            cip={cip} arapcaFont={arapcaFont} onGit={onGit && gitVeGizle} onIncele={setSecili} />
        )}

        {sekme === "harf" && (<>
          <div dir="rtl" style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "6px" }}>
            {(tumHarfler ? HARFLER : harfleri).map(h => (
              <button key={h} onClick={() => setHarf(h)} aria-pressed={harf === h}
                style={{ ...cip(harf === h), fontFamily: "'Scheherazade New', 'Amiri', serif", fontSize: "20px", padding: "0 12px", lineHeight: 1.5, minWidth: "40px" }}><SecimSusu sec={harf === h} theme={theme} dal={false} />{h}</button>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", margin: "0 2px 10px" }}>
            <button onClick={() => setTumHarfler(!tumHarfler)} style={cip(tumHarfler)}><SecimSusu sec={tumHarfler} theme={theme} dal={false} />{tumHarfler ? "Kelimenin harfleri" : "Bütün harfler"}</button>
            <button onClick={() => birlestirYaz(!birlestir)} style={cip(birlestir)} title="ؤ → و, ئ → ي, ى → ي"><SecimSusu sec={birlestir} theme={theme} dal={false} />Hemzeli biçimler ana harfe katılsın</button>
          </div>

          {hSonuc && (
            <Tablo theme={theme} hucre={hucre} basliklar={["", "Önce", "Bu kelimede", "Sonra", "Toplam"]}
              satirlar={hSonuc.kapsamlar.map(k => [k.ad, sayi(k.once), sayi(k.kelimede), sayi(k.sonra), sayi(k.toplam)])} />
          )}

          {ozet && (
            <div style={{ marginTop: "12px" }}>
              <div style={{ fontSize: "12px", color: theme.textSecondary, margin: "0 2px 6px" }}>Kelime ve harf sayıları</div>
              <Tablo theme={theme} hucre={hucre} basliklar={["", "Kelime", "Harf"]}
                satirlar={ozet.map(o => [o.ad, sayi(o.kelime), sayi(o.harf)])} />
            </div>
          )}
        </>)}

        {onModu && (
          <button onClick={() => onModu(!modu)} aria-pressed={modu}
            style={{
              width: "100%", display: "flex", alignItems: "center", gap: "12px", marginTop: "14px", padding: "10px 12px",
              borderRadius: "12px", border: `1px solid ${modu ? `${ac}66` : theme.border}`, background: modu ? `${ac}10` : "transparent",
              cursor: "pointer", fontFamily: "inherit", textAlign: "left", color: theme.text,
              ...secimCerceve(theme, modu),
            }}>
            <SecimSusu sec={modu} theme={theme} yaricap={12} />
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontSize: "13.5px", color: modu ? ac : theme.text }}>İnceleme modu</span>
              <span style={{ display: "block", fontSize: "11.5px", color: theme.textSecondary, marginTop: "2px", lineHeight: 1.45 }}>
                Açıkken mushafta bir kelimeye dokunulduğunda bu panel o kelimeyle açılır.
              </span>
            </span>
            <IosSwitch acik={modu} theme={theme} />
          </button>
        )}

        {/* GEÇMİŞ İNCELEMELER çekmecesi — dokununca inceleme kurulur; tek tek ya da toplu silinir */}
        <div style={{ marginTop: "14px" }}>
          <Cekmece theme={theme} Ikon={History} baslik="Geçmiş incelemeler" acik={gecmisAcik} onAc={() => setGecmisAcik(v => !v)}
            ozet={gecmis.length ? `${gecmis.length} inceleme kayıtlı` : "Henüz kayıt yok"}>
            <GecmisListesi theme={theme} liste={gecmis} onAc={gecmisAc} onSil={gecmisSil} />
          </Cekmece>
        </div>

        <div style={{ display: "flex", gap: "7px", alignItems: "flex-start", fontSize: "11px", color: theme.textSecondary, lineHeight: 1.55, margin: "14px 2px 0" }}>
          <Info size={12} style={{ flexShrink: 0, marginTop: "2px" }} />
          <span>
            Sayım Diyanet mushaf yazımına göredir; küçük elif (ـٰ) ve vakıf işaretleri harf sayılmaz. "Önce" ve "sonra",
            seçilen kelimenin kendisini saymaz. Sayfa ve cüz, âyetin başladığı sayfaya göre alınır.
          </span>
        </div>
      </>)}
    </AltSayfa>
  )
}

function Tablo({ theme, hucre, basliklar, satirlar }) {
  return (
    <div style={{ border: `1px solid ${theme.border}`, borderRadius: "12px", overflow: "hidden" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px", color: theme.text }}>
        <thead>
          <tr style={{ background: `${theme.accent}10` }}>
            {basliklar.map((b, i) => <th key={i} style={{ ...hucre, fontWeight: 500, fontSize: "11.5px", color: theme.textSecondary, textAlign: i ? "center" : "left", paddingLeft: i ? undefined : "12px" }}>{b}</th>)}
          </tr>
        </thead>
        <tbody>
          {satirlar.map((s, r) => (
            <tr key={r} style={{ borderTop: `1px solid ${theme.border}` }}>
              {s.map((v, i) => (
                <td key={i} style={{ ...hucre, textAlign: i ? "center" : "left", paddingLeft: i ? undefined : "12px", color: i ? theme.text : theme.textSecondary, fontWeight: i === s.length - 1 ? 600 : 400 }}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const UZUN_AYET = 14   // bu sayıdan çok kelimeli âyette şerit görünümü

function KelimeSeridi({ kelimeler, secili, onSec, theme, arapcaFont }) {
  const ac = theme.accent
  const uzun = kelimeler.length > UZUN_AYET
  const [tumu, setTumu] = useState(false)
  const kapRef = useRef(null)
  const sira = kelimeler.findIndex(k => k.i === secili)

  // Seçili kelime görünür alana gelsin (yalnız şeridin/listenin içinde kaydırılır)
  useEffect(() => {
    const kap = kapRef.current, el = kap?.querySelector('[aria-pressed="true"]')
    if (!kap || !el) return
    const k = kap.getBoundingClientRect(), e = el.getBoundingClientRect()
    if (uzun && !tumu) kap.scrollBy({ left: (e.left + e.width / 2) - (k.left + k.width / 2), behavior: "smooth" })
    else if (e.top < k.top || e.bottom > k.bottom) kap.scrollBy({ top: e.top - k.top - 8, behavior: "smooth" })
  }, [secili, tumu, uzun])

  const cipStil = (secik) => ({
    fontFamily: arapcaFont, fontSize: "22px", lineHeight: 1.6, padding: "0 10px", borderRadius: "10px", cursor: "pointer",
    border: `1px solid ${theme.border}`, background: "transparent", position: "relative", isolation: "isolate",
    color: secik ? ac : theme.text, flexShrink: 0, whiteSpace: "nowrap",
  })
  const cipler = kelimeler.map(k => (
    <button key={k.i} onClick={() => onSec(k.i)} aria-pressed={k.i === secili} style={cipStil(k.i === secili)}><SecimSusu sec={k.i === secili} theme={theme} dal={false} />{k.metin}</button>
  ))
  const okDugme = (Ikon, hedef, etiket) => (
    <button onClick={() => hedef && onSec(hedef.i)} disabled={!hedef} aria-label={etiket} title={etiket}
      style={{
        width: "34px", height: "34px", flexShrink: 0, borderRadius: "50%", border: `1px solid ${theme.border}`,
        background: "transparent", color: hedef ? ac : theme.border, cursor: hedef ? "pointer" : "default",
        display: "inline-flex", alignItems: "center", justifyContent: "center",
      }}><Ikon size={17} /></button>
  )

  if (!uzun) {
    return <div ref={kapRef} dir="rtl" style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "12px" }}>{cipler}</div>
  }
  return (
    <div style={{ marginBottom: "12px" }}>
      {tumu ? (
        <div ref={kapRef} dir="rtl" style={{
          display: "flex", flexWrap: "wrap", gap: "6px", maxHeight: "190px", overflowY: "auto", overscrollBehavior: "contain",
          padding: "6px", borderRadius: "12px", border: `1px solid ${theme.border}`,
        }}>{cipler}</div>
      ) : (
        <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          {/* Sağdaki düğme önceki kelime (Arapça sağdan sola okunur) */}
          {okDugme(ChevronRight, kelimeler[sira - 1], "Önceki kelime")}
          <div ref={kapRef} style={{
            flex: 1, minWidth: 0, display: "flex", gap: "6px", overflowX: "auto", overscrollBehavior: "contain",
            scrollbarWidth: "none", padding: "2px 0",
            maskImage: "linear-gradient(to left, transparent 0, #000 18px, #000 calc(100% - 18px), transparent 100%)",
            WebkitMaskImage: "linear-gradient(to left, transparent 0, #000 18px, #000 calc(100% - 18px), transparent 100%)",
          }}>{cipler}</div>
          {okDugme(ChevronLeft, kelimeler[sira + 1], "Sonraki kelime")}
        </div>
      )}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", margin: "6px 2px 0", fontSize: "11.5px", color: theme.textSecondary }}>
        <span>{sira + 1}. kelime · âyette {kelimeler.length} kelime</span>
        <button onClick={() => setTumu(!tumu)} style={{
          background: "none", border: "none", padding: "2px 0", cursor: "pointer", fontFamily: "inherit", fontSize: "11.5px", color: ac,
        }}>{tumu ? "Tek satır" : "Tüm kelimeler"}</button>
      </div>
    </div>
  )
}

/* KONUM · ÖLÇÜ (20 Aralık 2026) — iki uç seçilir (A, B); her uç bu kelime, kelimenin ilk /
   önceki / sonraki / son geçişi ya da elle seçilen bir sûre:âyet[:kelime] olabilir. Her ucun
   Kur'ân'ın ve sûresinin başından kaçıncı âyet, kelime ve harf olduğu; iki uç arasındaki fark,
   arada kalan ve uçlar dahil âyet / kelime / harf sayıları gösterilir. Kelime yazılmazsa uç
   âyetin tamamıdır. Hazır kalıplar sık kullanılan seçimleri tek dokunuşla kurar. */
const UC_TURLERI = [
  { id: "bu", ad: "Bu kelime" }, { id: "ilk", ad: "İlk geçiş" }, { id: "onceki", ad: "Önceki geçiş" },
  { id: "sonraki", ad: "Sonraki geçiş" }, { id: "son", ad: "Son geçiş" }, { id: "elle", ad: "Elle seç" },
]
const KALIPLAR = [
  { ad: "İlk → Bu", A: "ilk", B: "bu" }, { ad: "Bu → Son", A: "bu", B: "son" }, { ad: "İlk → Son", A: "ilk", B: "son" },
  { ad: "Önceki → Bu", A: "onceki", B: "bu" }, { ad: "Bu → Sonraki", A: "bu", B: "sonraki" },
]
function OlcuBolumu({ d, secili, kendi, yerler, theme }) {
  const ac = theme.accent
  const sureler = useMemo(() => sureListesi(d), [d])
  const ilkDurum = () => {
    try { const v = JSON.parse(localStorage.getItem("vukuf-inceleme-olcu") || "null"); if (v && v.A && v.B) return v } catch { /* yoksay */ }
    return { A: { tur: "ilk" }, B: { tur: "bu" }, kapsam: "kuran" }
  }
  const [durum, setDurum] = useState(ilkDurum)
  const degis = (y) => setDurum(p => {
    const n = { ...p, ...y }
    try { localStorage.setItem("vukuf-inceleme-olcu", JSON.stringify(n)) } catch { /* yoksay */ }
    return n
  })
  // Elle seçimin başlangıç değeri: incelenen kelimenin âyeti
  const elleVarsayilan = { sure: d.sure[secili], ayet: d.ayet[secili], kelime: "" }

  const liste = useMemo(() => (durum.kapsam === "sure" ? yerler.filter(j => d.sure[j] === d.sure[secili]) : yerler), [yerler, durum.kapsam, d, secili])
  const coz = (uc) => {
    const i = liste.indexOf(kendi)              // önceki / sonraki: incelenen geçişe göre
    const tek = (j) => (j == null ? null : { bas: j, son: j })
    switch (uc.tur) {
      case "bu": return tek(secili)
      case "ilk": return tek(liste[0])
      case "son": return tek(liste[liste.length - 1])
      case "onceki": return tek(i > 0 ? liste[i - 1] : null)
      case "sonraki": return tek(i >= 0 && i < liste.length - 1 ? liste[i + 1] : null)
      case "elle": {
        const ar = ayetAraligi(d, +uc.sure || elleVarsayilan.sure, +uc.ayet || 1)
        if (!ar) return null
        const k = parseInt(uc.kelime, 10)
        if (k > 0) { const j = Math.min(ar.son, ar.bas + k - 1); return { bas: j, son: j } }
        return { ...ar, butun: true }
      }
      default: return null
    }
  }
  const A = coz(durum.A), B = coz(durum.B)
  const sonuc = A && B ? olc(d, A, B) : null
  const aradaGecis = A && B && A.bas === A.son && B.bas === B.son && liste.includes(A.bas) && liste.includes(B.bas)
    ? Math.max(0, Math.abs(liste.indexOf(B.bas) - liste.indexOf(A.bas)) - 1) : null

  const sayi = (n) => (n ?? 0).toLocaleString("tr-TR")
  const cip = (aktif) => ({
    padding: "5px 10px", borderRadius: "999px", fontSize: "11.5px", fontFamily: "inherit", cursor: "pointer", whiteSpace: "nowrap",
    border: `1px solid ${theme.border}`, background: "transparent", position: "relative", isolation: "isolate", color: aktif ? ac : theme.textSecondary, fontWeight: aktif ? 600 : 400,
  })
  const girdi = { padding: "6px 8px", borderRadius: "8px", border: `1px solid ${theme.border}`, background: theme.background, color: theme.text, fontFamily: "inherit", fontSize: "13px" }

  // Bileşen değil işlev: her çizimde yeniden kurulursa elle girişte imleç kaçıyor
  const ucKarti = (harf, uc, cozulen) => {
    const ayarla = (y) => degis({ [harf]: { ...durum[harf], ...y } })
    const k = cozulen ? konum(d, cozulen.bas) : null
    const sure = cozulen ? sureler[d.sure[cozulen.bas] - 1] : null
    return (
      <div style={{ border: `1px solid ${theme.border}`, borderRadius: "12px", padding: "10px 12px", background: theme.background }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
          <span style={{ width: "22px", height: "22px", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", background: `${ac}22`, color: ac, fontSize: "12px", fontWeight: 600 }}>{harf}</span>
          <span style={{ fontSize: "12px", color: theme.textSecondary }}>{harf === "A" ? "Birinci uç" : "İkinci uç"}</span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
          {UC_TURLERI.map(t => (
            <button key={t.id} style={cip(uc.tur === t.id)}
              onClick={() => ayarla(t.id === "elle" && uc.tur !== "elle" ? { tur: "elle", ...elleVarsayilan } : { tur: t.id })}><SecimSusu sec={uc.tur === t.id} theme={theme} dal={false} />{t.ad}</button>
          ))}
        </div>
        {uc.tur === "elle" && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "8px", alignItems: "center" }}>
            <select value={uc.sure || elleVarsayilan.sure} onChange={(e) => ayarla({ sure: +e.target.value, ayet: 1 })} style={{ ...girdi, flex: "1 1 140px", minWidth: 0 }}>
              {sureler.map(x => <option key={x.no} value={x.no}>{x.no}. {x.ad}</option>)}
            </select>
            <label style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "11.5px", color: theme.textSecondary }}>
              âyet
              <input type="number" inputMode="numeric" min={1} max={sureler[(uc.sure || elleVarsayilan.sure) - 1]?.ayetSayisi || 1}
                value={uc.ayet ?? ""} onChange={(e) => ayarla({ ayet: e.target.value })} style={{ ...girdi, width: "62px" }} />
            </label>
            <label style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "11.5px", color: theme.textSecondary }}>
              kelime
              <input type="number" inputMode="numeric" min={1} placeholder="tümü"
                value={uc.kelime ?? ""} onChange={(e) => ayarla({ kelime: e.target.value })} style={{ ...girdi, width: "62px" }} />
            </label>
          </div>
        )}
        <div style={{ marginTop: "8px", fontSize: "12px", lineHeight: 1.6, color: theme.textSecondary }}>
          {!cozulen ? (
            <span>{uc.tur === "elle" ? "Bu sûrede böyle bir âyet yok." : uc.tur === "onceki" ? "Öncesinde geçmiyor." : uc.tur === "sonraki" ? "Sonrasında geçmiyor." : "Bulunamadı."}</span>
          ) : (<>
            <div style={{ color: theme.text }}>
              {sure?.ad} {d.sure[cozulen.bas]}:{d.ayet[cozulen.bas]}{cozulen.butun ? " · âyetin tamamı" : ` · ${k.ayetKelime}. kelime`}
              {cozulen.bas === secili && !cozulen.butun ? <span style={{ color: ac }}> (incelenen)</span> : null}
            </div>
            <div>Kur'ân'ın başından: {sayi(k.ayet)}. âyet · {sayi(k.kelime)}. kelime · {sayi(k.harf)}. harf</div>
            <div>Sûrenin başından: {sayi(k.sureAyet)}. âyet · {sayi(k.sureKelime)}. kelime · {sayi(k.sureHarf)}. harf</div>
            {cozulen.butun && <div style={{ fontSize: "11px", opacity: 0.85 }}>Kelime ve harf sırası âyetin ilk kelimesine göredir.</div>}
          </>)}
        </div>
      </div>
    )
  }

  const satir = (ad, k) => [ad, sayi(sonuc.fark[k]), sayi(sonuc.arada[k]), sayi(sonuc.dahil[k])]
  // Geçişler listesi: her geçiş tek dokunuşla A ya da B yapılır (elle seçimin yerine)
  const [listeAcik, setListeAcik] = useState(false)
  const [hepsi, setHepsi] = useState(false)
  const ucYap = (harf, j) => degis({ [harf]: { tur: "elle", sure: d.sure[j], ayet: d.ayet[j], kelime: String(j - d.kapsam.ayet.bas[j] + 1) } })
  const ucMu = (U, j) => U && !U.butun && U.bas === j

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
          {KALIPLAR.map(k => (
            <button key={k.ad} style={cip(durum.A.tur === k.A && durum.B.tur === k.B)}
              onClick={() => degis({ A: { tur: k.A }, B: { tur: k.B } })}><SecimSusu sec={durum.A.tur === k.A && durum.B.tur === k.B} theme={theme} dal={false} />{k.ad}</button>
          ))}
        </div>
        <span style={{ display: "inline-flex", gap: "4px" }} title="İlk, önceki, sonraki ve son geçişin arandığı yer">
          <button onClick={() => degis({ kapsam: "kuran" })} style={cip(durum.kapsam !== "sure")}><SecimSusu sec={durum.kapsam !== "sure"} theme={theme} dal={false} />Kur'ân</button>
          <button onClick={() => degis({ kapsam: "sure" })} style={cip(durum.kapsam === "sure")}><SecimSusu sec={durum.kapsam === "sure"} theme={theme} dal={false} />Sûre</button>
        </span>
      </div>

      {/* GEÇİŞLER — sıra, yer ve Kur'ân'ın kaçıncı âyeti; A / B düğmeleriyle uç seçilir */}
      <div style={{ border: `1px solid ${theme.border}`, borderRadius: "12px", overflow: "hidden" }}>
        <button onClick={() => setListeAcik(v => !v)} aria-expanded={listeAcik}
          style={{ width: "100%", display: "flex", alignItems: "center", gap: "8px", padding: "9px 12px", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left", color: listeAcik ? ac : theme.text, fontSize: "12.5px" }}>
          <span style={{ flex: 1 }}>Geçişlerin listesi <span style={{ color: theme.textSecondary }}>({sayi(liste.length)})</span></span>
          <ChevronRight size={15} style={{ transform: listeAcik ? "rotate(90deg)" : "none", transition: "transform .2s" }} />
        </button>
        {listeAcik && (
          <div style={{ borderTop: `1px solid ${theme.border}`, maxHeight: "260px", overflowY: "auto", overscrollBehavior: "contain" }}>
            {(hepsi ? liste : liste.slice(0, 60)).map((j, n) => {
              const kj = konum(d, j)
              return (
                <div key={j} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "6px 12px", borderTop: n ? `1px solid ${theme.border}` : "none", fontSize: "12px", background: j === secili ? `${ac}0c` : "transparent" }}>
                  <span style={{ width: "28px", color: theme.textSecondary, fontVariantNumeric: "tabular-nums" }}>{n + 1}.</span>
                  <span style={{ flex: 1, minWidth: 0, color: theme.text }}>
                    {sureler[d.sure[j] - 1]?.ad} {d.sure[j]}:{d.ayet[j]}
                    <span style={{ display: "block", fontSize: "11px", color: theme.textSecondary }}>Kur'ân'ın {sayi(kj.ayet)}. âyeti · {sayi(kj.kelime)}. kelime</span>
                  </span>
                  {["A", "B"].map(h => {
                    const sec = ucMu(h === "A" ? A : B, j)
                    return <button key={h} onClick={() => ucYap(h, j)} aria-pressed={sec} title={`${h} ucu yap`}
                      style={{ width: "30px", height: "28px", borderRadius: "8px", cursor: "pointer", fontFamily: "inherit", fontSize: "12px", fontWeight: 600,
                        border: `1px solid ${theme.border}`, background: "transparent", position: "relative", isolation: "isolate", color: sec ? ac : theme.textSecondary }}><SecimSusu sec={sec} theme={theme} dal={false} />{h}</button>
                  })}
                </div>
              )
            })}
            {!hepsi && liste.length > 60 && (
              <button onClick={() => setHepsi(true)} style={{ width: "100%", padding: "8px", border: "none", borderTop: `1px solid ${theme.border}`, background: "none", color: ac, cursor: "pointer", fontFamily: "inherit", fontSize: "12px" }}>
                Tümünü göster ({sayi(liste.length)})
              </button>
            )}
          </div>
        )}
      </div>

      {ucKarti("A", durum.A, A)}
      {ucKarti("B", durum.B, B)}

      {sonuc && (
        <div>
          <div style={{ fontSize: "12px", color: theme.textSecondary, margin: "0 2px 6px" }}>
            A ile B arasında{sonuc.cevrildi ? " (B önce geldiği için sıra çevrildi)" : ""}
          </div>
          <Tablo theme={theme} hucre={{ padding: "7px 6px", textAlign: "center", fontVariantNumeric: "tabular-nums" }}
            basliklar={["", "Fark", "Arada", "Uçlar dahil"]}
            satirlar={[satir("Âyet", "ayet"), satir("Kelime", "kelime"), satir("Harf", "harf")]} />
          {/* İşlem: büyük sıra numarasından küçüğü çıkarılır */}
          {(() => {
            const ka = konum(d, sonuc.A.bas), kb = konum(d, sonuc.B.bas)
            return (
              <div style={{ marginTop: "8px", padding: "8px 12px", borderRadius: "10px", background: `${ac}0d`, fontSize: "12.5px", color: theme.text, lineHeight: 1.7, fontVariantNumeric: "tabular-nums" }}>
                <div>Âyet: {sayi(kb.ayet)} − {sayi(ka.ayet)} = <b style={{ color: ac }}>{sayi(sonuc.fark.ayet)}</b></div>
                <div>Kelime: {sayi(kb.kelime)} − {sayi(ka.kelime)} = <b style={{ color: ac }}>{sayi(sonuc.fark.kelime)}</b></div>
                <div>Harf: {sayi(kb.harf)} − {sayi(ka.harf)} = <b style={{ color: ac }}>{sayi(sonuc.fark.harf)}</b></div>
              </div>
            )
          })()}
          <div style={{ fontSize: "11px", color: theme.textSecondary, lineHeight: 1.55, margin: "6px 2px 0" }}>
            Fark: iki ucun sıra numaraları arasındaki fark. Arada: uçlar sayılmadan aradaki âyet, kelime ve harf. Uçlar dahil: iki ucu da içine alan bütün aralık.
            {sonuc.dahil.sure > 1 ? ` Aralık ${sayi(sonuc.dahil.sure)} sûreye yayılıyor.` : ""}
            {aradaGecis != null ? ` Kelime arada ${sayi(aradaGecis)} kez daha geçiyor.` : ""}
          </div>
        </div>
      )}
    </div>
  )
}

/* ÖZEL BİÇİM DÜZENLEYİCİ — incelenen kelimenin ve iki yanındaki kelimenin harfleri kare kare.
   Dokunulan harf biçime girer ya da çıkar; biçim elle de yazılabilir (yazı, harf seçiminin
   yerine geçer; bir harfe dokununca harf seçimine dönülür). */
function OzelDuzenleyici({ theme, d, secili, kareler, seciliMi, onKare, form, onYazi, onSifirla, kip, onKip, genis, onGenis, cip }) {
  const ac = theme.accent
  const gruplar = []
  for (const k of kareler) {
    const g = gruplar[gruplar.length - 1]
    if (g && g.j === k.j) g.l.push(k); else gruplar.push({ j: k.j, l: [k] })
  }
  return (
    <div style={{ border: `1px solid ${ac}44`, borderRadius: "12px", padding: "10px 12px", marginBottom: "10px", background: `${ac}08` }}>
      <div dir="rtl" style={{ display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center", alignItems: "flex-end" }}>
        {gruplar.map(g => (
          <div key={g.j} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "3px", opacity: g.j === secili ? 1 : 0.8 }}>
            <div style={{ display: "flex", gap: "3px" }}>
              {g.l.map(kr => {
                const sec = seciliMi(kr)
                return (
                  <button key={kr.anahtar} onClick={() => onKare(kr)} aria-pressed={sec}
                    style={{
                      width: "32px", height: "40px", borderRadius: "8px", cursor: "pointer", padding: 0,
                      fontFamily: "'Scheherazade New', 'Amiri', serif", fontSize: "21px", lineHeight: 1,
                      border: sec ? `1px solid ${theme.border}` : `1px dashed ${theme.border}`,
                      background: "transparent", position: "relative", isolation: "isolate", color: sec ? ac : theme.textSecondary,
                    }}><SecimSusu sec={sec} theme={theme} dal={false} />{kr.h}</button>
                )
              })}
            </div>
            <span style={{ fontSize: "10px", color: theme.textSecondary }}>{g.j === secili ? "incelenen" : g.j < secili ? "önceki" : "sonraki"}</span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "10px" }}>
        <input dir="rtl" value={form} onChange={(e) => onYazi(e.target.value)} placeholder="biçim"
          style={{
            flex: 1, minWidth: 0, padding: "6px 10px", borderRadius: "9px", border: `1px solid ${theme.border}`,
            background: theme.background, color: theme.text, fontFamily: "'Scheherazade New', 'Amiri', serif", fontSize: "20px",
          }} />
        <button onClick={onSifirla} style={cip(false)}>Kelimeye dön</button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "8px" }}>
        {OZEL_KIPLER.map(k => <button key={k.id} onClick={() => onKip(k.id)} style={cip(kip === k.id)}><SecimSusu sec={kip === k.id} theme={theme} dal={false} />{k.ad}</button>)}
        <button onClick={() => onGenis(!genis)} style={cip(genis)} title="ى/ي, ة/ه, ؤ/و, ئ/ي aynı sayılır"><SecimSusu sec={genis} theme={theme} dal={false} />Harf birliği</button>
      </div>
      <div style={{ fontSize: "11px", color: theme.textSecondary, lineHeight: 1.5, marginTop: "6px" }}>
        {kip === "akis" ? "Biçim iki kelimeye yayılsa da bulunur; eşleşme başladığı kelimede sayılır."
          : kip === "tam" ? "Yalnız bu biçimdeki kelimeler sayılır."
          : "Bu harfleri art arda içeren bütün kelimeler sayılır."}
      </div>
    </div>
  )
}

/* İLK VE SON GEÇİŞ (20 Aralık 2026) — kelimenin ilk geçtiği, incelenen ve son geçtiği yer:
   Kur'ân'ın başından kaçıncı âyet / kelime / harf olduğu ve geçtiği sûrenin Kur'ân içindeki
   aralığı (kaçıncı âyetten kaçıncıya, kelime ve harf olarak) ile sûrenin kendi sayıları. */
function IlkSonGecis({ d, sonuc, secili, theme }) {
  const ac = theme.accent
  const l = sonuc.yerler
  if (!l.length) return null
  const bu = sonuc.kendiJ ?? secili
  const satirlar = [
    { ad: "İlk geçiş", j: l[0] },
    { ad: "İncelenen", j: bu },
    { ad: "Son geçiş", j: l[l.length - 1] },
  ]
  const sayi = (n) => (n ?? 0).toLocaleString("tr-TR")
  return (
    <div style={{ marginTop: "12px" }}>
      <div style={{ fontSize: "12px", color: theme.textSecondary, margin: "0 2px 6px" }}>İlk ve son geçtiği yer</div>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {satirlar.map(({ ad, j }) => {
          const k = konum(d, j), sk = sureKonumu(d, j)
          const ayni = ad !== "İncelenen" && j === bu
          return (
            <div key={ad} style={{
              border: `1px solid ${ad === "İncelenen" ? `${ac}55` : theme.border}`, borderRadius: "12px", padding: "9px 12px",
              background: ad === "İncelenen" ? `${ac}0c` : theme.background, fontSize: "12px", lineHeight: 1.6, color: theme.textSecondary,
            }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: "6px", flexWrap: "wrap" }}>
                <span style={{ color: ac, fontWeight: 600 }}>{ad}</span>
                <span style={{ color: theme.text }}>{sk.ad} {sk.no}:{d.ayet[j]} · {k.ayetKelime}. kelime</span>
                {ayni && <span style={{ fontSize: "11px" }}>(incelenen geçiş)</span>}
              </div>
              <div>Kur'ân'ın başından: {sayi(k.ayet)}. âyet · {sayi(k.kelime)}. kelime · {sayi(k.harf)}. harf</div>
              <div>
                {sk.ad} sûresi ({sk.no}.): Kur'ân'ın {sayi(sk.ilk.ayet)}–{sayi(sk.son.ayet)}. âyetleri · {sayi(sk.ilk.kelime)}–{sayi(sk.son.kelime)}. kelimeleri · {sayi(sk.ilk.harf)}–{sayi(sk.son.harf)}. harfleri
              </div>
              <div style={{ fontSize: "11px", opacity: 0.9 }}>Sûrede {sayi(sk.sayi.ayet)} âyet, {sayi(sk.sayi.kelime)} kelime, {sayi(sk.sayi.harf)} harf var.</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* YAZILIŞLAR (20 Aralık 2026) — özel biçimin bulunduğu kelimelerin yazılışları, sınıflarına
   göre (yalın, ön ekli, zamirli, ikil/çoğul, birleşik, farklı kelime) açıklamalarıyla. Sınıf
   başlığına dokununca o sınıfın hepsi sayılır ya da sayılmaz; tek bir yazılışa dokununca
   yalnız o değişir. Varsayılanda yalın ve ön ekli sayılır, öbürleri kendiliğinden ayıklanır. */
function YazilisListesi({ theme, bicimler, toplam, ham, sinifDahil, onSinif, onYazilis, onSifirla, cip }) {
  const ac = theme.accent
  const [acik, setAcik] = useState(false)
  const haricSayi = bicimler.filter(b => b.haric).length
  const sayi = (n) => (n ?? 0).toLocaleString("tr-TR")
  const gruplar = SINIFLAR.map(s => ({ ...s, l: bicimler.filter(b => b.sinif === s.id) })).filter(g => g.l.length)
  return (
    <div style={{ border: `1px solid ${theme.border}`, borderRadius: "12px", marginBottom: "10px", overflow: "hidden" }}>
      <button onClick={() => setAcik(v => !v)} aria-expanded={acik}
        style={{ width: "100%", display: "flex", alignItems: "center", gap: "8px", padding: "9px 12px", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left", color: acik ? ac : theme.text, fontSize: "12.5px" }}>
        <span style={{ flex: 1 }}>
          Bulunan yazılışlar <span style={{ color: theme.textSecondary }}>({sayi(bicimler.length)})</span>
          <span style={{ display: "block", fontSize: "11px", color: theme.textSecondary }}>
            {haricSayi > 0 ? `${sayi(toplam)} / ${sayi(ham)} sayılıyor · ${sayi(haricSayi)} yazılış ayıklandı` : `Hepsi sayılıyor (${sayi(ham)})`}
          </span>
        </span>
        <ChevronRight size={15} style={{ transform: acik ? "rotate(90deg)" : "none", transition: "transform .2s" }} />
      </button>
      {acik && (
        <div style={{ borderTop: `1px solid ${theme.border}`, padding: "10px 12px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ fontSize: "11px", color: theme.textSecondary, lineHeight: 1.5 }}>
            Yazılışlar sınıflarına ayrıldı. Sınıf adına dokununca o sınıfın hepsi sayılır ya da sayılmaz; tek bir yazılışa dokununca yalnız o değişir. Sınıflama kurala dayalı bir tahmindir.
          </div>
          {gruplar.map(g => {
            const dahil = sinifDahil.has(g.id)
            const adet = g.l.reduce((t, b) => t + b.adet, 0)
            return (
              <div key={g.id}>
                <button onClick={() => onSinif(g.id)} aria-pressed={dahil}
                  style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%", padding: "4px 0", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}>
                  <span style={{ width: "16px", height: "16px", borderRadius: "5px", flexShrink: 0, border: `1.5px solid ${dahil ? ac : theme.border}`, background: dahil ? ac : "transparent", color: "#fff", fontSize: "11px", lineHeight: "13px", textAlign: "center" }}>{dahil ? "✓" : ""}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: "12.5px", color: dahil ? theme.text : theme.textSecondary }}>{g.ad} <span style={{ color: theme.textSecondary }}>· {sayi(adet)}</span></span>
                    <span style={{ display: "block", fontSize: "11px", color: theme.textSecondary }}>{g.aciklama}</span>
                  </span>
                </button>
                <div dir="rtl" style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "4px" }}>
                  {g.l.map(b => (
                    <button key={b.bicim} onClick={() => onYazilis(b.bicim, b.haric)} aria-pressed={!b.haric}
                      style={{
                        display: "inline-flex", alignItems: "center", gap: "6px", padding: "1px 10px", borderRadius: "999px", cursor: "pointer",
                        border: `1px solid ${b.haric ? theme.border : `${ac}77`}`, background: b.haric ? "transparent" : `${ac}14`,
                        color: b.haric ? theme.textSecondary : theme.text, opacity: b.haric ? 0.6 : 1, textDecoration: b.haric ? "line-through" : "none",
                      }}>
                      <span style={{ fontFamily: "'Scheherazade New', 'Amiri', serif", fontSize: "19px", lineHeight: 1.5 }}>{b.bicim}</span>
                      <span dir="ltr" style={{ fontSize: "11.5px", color: b.haric ? theme.textSecondary : ac, fontVariantNumeric: "tabular-nums" }}>{sayi(b.adet)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
          <div><button onClick={onSifirla} style={cip(false)}>Varsayılana dön</button></div>
        </div>
      )}
    </div>
  )
}

/* Varsayılan sayılan sınıflar (20 Aralık 2026). Hazır incelemeler data/hazirIncelemeler.js'te. */
const VARSAYILAN_SINIF = ["yalin", "onekli", "arasi"]

const ARAP = "'Scheherazade New', 'Amiri', serif"
const sayiTr = (n) => (n ?? 0).toLocaleString("tr-TR")

/* ÇEKMECE — panel içindeki açılır bölüm (hazır incelemeler, geçmiş, geçtiği yerler) */
function Cekmece({ theme, Ikon, baslik, ozet, acik, onAc, children }) {
  const ac = theme.accent
  return (
    <div style={{ border: `1px solid ${acik ? `${ac}55` : theme.border}`, borderRadius: "12px", marginBottom: "10px", overflow: "hidden" }}>
      <button onClick={onAc} aria-expanded={acik}
        style={{ width: "100%", display: "flex", alignItems: "center", gap: "10px", padding: "9px 12px", background: acik ? `${ac}0a` : "none", border: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left", color: acik ? ac : theme.text }}>
        {Ikon && <Ikon size={15} style={{ flexShrink: 0, color: acik ? ac : theme.textSecondary }} />}
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: "block", fontSize: "13px" }}>{baslik}</span>
          {ozet && <span style={{ display: "block", fontSize: "11px", color: theme.textSecondary, marginTop: "1px" }}>{ozet}</span>}
        </span>
        <ChevronRight size={15} className="vk-cok" data-acik={acik ? "1" : "0"} style={{ flexShrink: 0, transform: acik ? "rotate(90deg)" : "none", transition: "transform .2s" }} />
      </button>
      {acik && <div style={{ borderTop: `1px solid ${theme.border}`, padding: "10px 12px" }}>{children}</div>}
    </div>
  )
}

/* HAZIR İNCELEMELER — hesap çekmece açılınca bir kez yapılır; kaynaktaki sayıyla karşılaştırılır */
let hazirOnbellek = null
function hazirHesapla(d) {
  if (hazirOnbellek?.d === d) return hazirOnbellek.m
  const m = new Map()
  for (const h of HAZIR) {
    const dahil = new Set(h.siniflar || VARSAYILAN_SINIF)
    const ov = new Map([...(h.haric || []).map(b => [b, false]), ...(h.dahil || []).map(b => [b, true])])
    const r = ozelSay(d, 0, h.form, "icinde", false, (b, s) => (ov.has(b) ? !ov.get(b) : !dahil.has(s)), h.ayir ? new RegExp(h.ayir) : null)
    m.set(h.id, r?.toplam ?? 0)
  }
  hazirOnbellek = { d, m }
  return m
}

function HazirListesi({ theme, sayilar, secili, onSec }) {
  const ac = theme.accent
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <div style={{ fontSize: "11px", color: theme.textSecondary, lineHeight: 1.55 }}>{KAYNAK_NOTU}</div>
      {HAZIR_GRUPLAR.map(g => (
        <div key={g.id}>
          <div style={{ fontSize: "11.5px", color: theme.textSecondary, margin: "0 0 5px", letterSpacing: ".3px" }}>{g.ad}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {g.ogeler.map(h => {
              const n = sayilar?.get(h.id)
              const ayni = n === h.kaynak
              const sec = secili === h.id
              return (
                <button key={h.id} onClick={() => onSec(h)} aria-pressed={sec}
                  style={{
                    display: "flex", alignItems: "center", gap: "10px", padding: "7px 10px", borderRadius: "10px", cursor: "pointer", fontFamily: "inherit", textAlign: "left",
                    border: `1px solid ${sec ? `${ac}88` : theme.border}`, background: sec ? `${ac}14` : "transparent", color: theme.text, ...secimCerceve(theme, sec),
}}><SecimSusu sec={sec} theme={theme} dal={false} />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: "13px", color: sec ? ac : theme.text }}>{h.ad}</span>
                    <span style={{ fontSize: "11.5px", color: theme.textSecondary }}> · {h.anlam}</span>
                    <span style={{ display: "block", fontSize: "11px", color: theme.textSecondary, marginTop: "1px" }}>
                      {n == null ? "Hesaplanıyor…" : `Bu kurala göre ${sayiTr(n)} · kaynaklarda ${sayiTr(h.kaynak)}${ayni ? "" : " (farklı)"}`}
                    </span>
                  </span>
                  <span dir="rtl" style={{ fontFamily: ARAP, fontSize: "20px", lineHeight: 1.4, color: theme.text }}>{h.form}</span>
                  <span style={{ minWidth: "38px", textAlign: "right", fontSize: "15px", fontVariantNumeric: "tabular-nums", color: n == null ? theme.textSecondary : ayni ? ac : theme.text }}>{n == null ? "…" : sayiTr(n)}</span>
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

/* GEÇMİŞ — cihazda saklanır (en çok 60 kayıt, yenisi üstte) */
const GECMIS_ANAHTAR = "vukuf-inceleme-gecmis"
function gecmisOku() { try { const v = JSON.parse(localStorage.getItem(GECMIS_ANAHTAR) || "[]"); return Array.isArray(v) ? v : [] } catch { return [] } }
function gecmisYaz(l) { try { localStorage.setItem(GECMIS_ANAHTAR, JSON.stringify(l)) } catch { /* yoksay */ } return l }
function gecmisEkle(l, k) {
  const anahtar = [k.kelime, k.sekme, k.bicim, k.form, k.kip, k.genis, k.harf, k.kapsam].join("|")
  const eski = l.find(x => x.anahtar === anahtar)
  if (eski && eski.toplam === k.toplam && JSON.stringify(eski.secimler) === JSON.stringify(k.secimler) && JSON.stringify(eski.siniflar) === JSON.stringify(k.siniflar) && l[0] === eski) return l
  return gecmisYaz([{ ...k, anahtar, t: Date.now() }, ...l.filter(x => x.anahtar !== anahtar)].slice(0, 60))
}
const SEKME_AD = { kelime: "Kelime", harf: "Harf", olcu: "Ölçü", vakif: "Vakıf" }
const VKAPSAM = [["kuran", "Kur'ân"], ["sure", "Sûre"], ["cuz", "Cüz"], ["sayfa", "Sayfa"], ["ayet", "Âyet"]]

function GecmisListesi({ theme, liste, onAc, onSil }) {
  const ac = theme.accent
  const [onay, setOnay] = useState(false)
  useEffect(() => { if (!onay) return; const z = setTimeout(() => setOnay(false), 3500); return () => clearTimeout(z) }, [onay])
  if (!liste.length) return <div style={{ fontSize: "12px", color: theme.textSecondary, lineHeight: 1.5 }}>Yapılan incelemeler burada birikir; dokunarak kaldığınız yerden açabilirsiniz.</div>
  const tarih = (t) => new Date(t).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
  const ayrinti = (x) => {
    const h = x.hazir && HAZIR.find(z => z.id === x.hazir)
    if (x.sekme === "harf") return `Harf ${x.harf}`
    if (x.sekme === "vakif") return `${VKAPSAM.find(k => k[0] === x.kapsam)?.[1] || "Kur'ân"} · ${x.kip === "ayet" ? "işaretli âyet" : "işaret sayısı"}`
    if (x.bicim === "ozel") return h ? `Hazır: ${h.ad} (${h.anlam})` : `Özel biçim ${x.form}`
    return BICIMLER.find(b => b.id === x.bicim)?.ad || ""
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      {liste.map(x => (
        <div key={x.anahtar} ref={kaydirSil(() => onSil(x.anahtar))} style={{ display: "flex", alignItems: "stretch", border: `1px solid ${theme.border}`, borderRadius: "10px", overflow: "hidden" }}>
          <button onClick={() => onAc(x)}
            style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: "10px", padding: "6px 10px", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left", color: theme.text }}>
            <span dir="rtl" style={{ fontFamily: ARAP, fontSize: "20px", lineHeight: 1.4, flexShrink: 0, maxWidth: "35%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{x.sekme === "kelime" && x.bicim === "ozel" ? x.form : x.metin}</span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontSize: "12.5px" }}>{SEKME_AD[x.sekme]} · {ayrinti(x)}</span>
              <span style={{ display: "block", fontSize: "11px", color: theme.textSecondary }}>{x.yer} · {tarih(x.t)}</span>
            </span>
            <span style={{ fontSize: "14px", color: ac, fontVariantNumeric: "tabular-nums" }}>{sayiTr(x.toplam)}</span>
          </button>
          <button onClick={(e) => sivSil(e, () => onSil(x.anahtar))} aria-label="Bu kaydı sil" title="Sil" data-sus="yok"
            style={{ width: "38px", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", borderLeft: `1px solid ${theme.border}`, color: theme.textSecondary, cursor: "pointer" }}>
            <X size={14} />
          </button>
        </div>
      ))}
      <button onClick={() => (onay ? (onSil(null), setOnay(false)) : setOnay(true))}
        style={{ alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: "6px", marginTop: "4px", padding: "6px 11px", borderRadius: "999px", fontSize: "12px", fontFamily: "inherit", cursor: "pointer",
          border: `1px solid ${onay ? "#c0392b" : theme.border}`, background: onay ? "#c0392b18" : "transparent", color: onay ? "#c0392b" : theme.textSecondary }}>
        <Trash2 size={13} /> {onay ? "Silmek için yeniden dokunun" : `Tümünü sil (${liste.length})`}
      </button>
    </div>
  )
}

/* YER LİSTESİ — geçişler; dokunulan geçişin konumu üstte yazılır, mushafta gösterilebilir.
   Uzun listeler 80'er 80'er açılır. */
function YerListesi({ theme, d, yerler, secili, arapcaFont, onGit, onIncele }) {
  const ac = theme.accent
  const [aktif, setAktif] = useState(null)
  const [adet, setAdet] = useState(80)
  useEffect(() => { setAktif(null); setAdet(80) }, [yerler])
  const sureAd = (j) => d.sureAd[d.sure[j]]
  const baglam = (j) => {
    const b = d.kapsam.ayet.bas[j], s = d.kapsam.ayet.son[j]
    return [j - 1 >= b ? d.metin[j - 1] : null, d.metin[j], j + 1 < s ? d.metin[j + 1] : null]
  }
  if (!yerler.length) return <div style={{ fontSize: "12px", color: theme.textSecondary }}>Geçiş yok.</div>
  const kj = aktif != null ? konum(d, aktif) : null
  const btn = { display: "inline-flex", alignItems: "center", gap: "6px", padding: "6px 11px", borderRadius: "999px", fontSize: "12px", fontFamily: "inherit", cursor: "pointer", border: `1px solid ${ac}88`, background: `${ac}14`, color: ac }
  return (
    <div>
      {/* Seçilen geçişin konumu */}
      <div style={{ border: `1px solid ${aktif != null ? `${ac}66` : theme.border}`, borderRadius: "10px", padding: "8px 10px", marginBottom: "8px", fontSize: "12px", color: theme.textSecondary, lineHeight: 1.55, background: theme.background }}>
        {aktif == null ? "Bir geçişe dokunulduğunda konumu burada yazılır." : (<>
          <div dir="rtl" style={{ fontFamily: arapcaFont, fontSize: "22px", lineHeight: 1.7, color: theme.text, textAlign: "right" }}>
            {baglam(aktif).map((w, n) => w && <span key={n} style={{ color: n === 1 ? ac : theme.textSecondary, margin: "0 3px" }}>{w}</span>)}
          </div>
          <div style={{ color: theme.text }}>{sureAd(aktif)} {d.sure[aktif]}:{d.ayet[aktif]} · {d.sayfa[aktif]}. sayfa · {d.cuz[aktif]}. cüz</div>
          <div>Kur'ân'ın başından {sayiTr(kj.ayet)}. âyet · {sayiTr(kj.kelime)}. kelime · {sayiTr(kj.harf)}. harf</div>
          <div>Sûrenin {sayiTr(kj.sureKelime)}. kelimesi · âyetin {sayiTr(kj.ayetKelime)}. kelimesi · listede {sayiTr(yerler.indexOf(aktif) + 1)}. sırada</div>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "6px" }}>
            {onGit && <button onClick={() => onGit(aktif)} style={btn}><MapPin size={13} /> Mushafta göster</button>}
            {aktif !== secili && <button onClick={() => onIncele(aktif)} style={{ ...btn, borderColor: theme.border, background: "transparent", color: theme.textSecondary }}><ScanSearch size={13} /> Bu kelimeyi incele</button>}
          </div>
        </>)}
      </div>
      <div style={{ border: `1px solid ${theme.border}`, borderRadius: "10px", maxHeight: "300px", overflowY: "auto", overscrollBehavior: "contain" }}>
        {yerler.slice(0, adet).map((j, n) => {
          const [o, w, s] = baglam(j)
          const sec = j === aktif
          return (
            <button key={j} onClick={() => setAktif(j)} aria-pressed={sec}
              style={{ width: "100%", display: "flex", alignItems: "center", gap: "8px", padding: "5px 10px", border: "none", borderTop: n ? `1px solid ${theme.border}` : "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left",
                background: sec ? `${ac}18` : j === secili ? `${ac}0a` : "transparent", color: theme.text }}>
              <span style={{ width: "30px", flexShrink: 0, fontSize: "11px", color: theme.textSecondary, fontVariantNumeric: "tabular-nums" }}>{n + 1}.</span>
              <span style={{ flexShrink: 0, fontSize: "12px", minWidth: "92px" }}>{sureAd(j)} <span style={{ color: theme.textSecondary }}>{d.sure[j]}:{d.ayet[j]}</span></span>
              <span dir="rtl" style={{ flex: 1, minWidth: 0, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", fontFamily: ARAP, fontSize: "18px", lineHeight: 1.5, textAlign: "right" }}>
                {o && <span style={{ color: theme.textSecondary }}>{o} </span>}<span style={{ color: ac }}>{w}</span>{s && <span style={{ color: theme.textSecondary }}> {s}</span>}
              </span>
            </button>
          )
        })}
        {yerler.length > adet && (
          <button onClick={() => setAdet(a => a + 80)} style={{ width: "100%", padding: "8px", border: "none", borderTop: `1px solid ${theme.border}`, background: "none", color: ac, cursor: "pointer", fontFamily: "inherit", fontSize: "12px" }}>
            Daha fazla göster ({sayiTr(yerler.length - adet)} kaldı)
          </button>
        )}
      </div>
    </div>
  )
}

/* VAKIF — işaretlerin sayımı (toplam / âyet sonunda / âyet içinde), işarete dokununca geçtiği
   yerler; Kur'ân kapsamında âyet sayısı farklılığını açıklamaya yarayan hesap. */
function VakifBolumu({ theme, d, secili, kapsam, onKapsam, kip, onKip, cip, arapcaFont, onGit, onIncele }) {
  const ac = theme.accent
  const [isaret, setIsaret] = useState(null)        // listesi açılan işaretin kodu ("*": hepsi)
  const [yer, setYer] = useState("hepsi")
  const r = useMemo(() => vakifSay(d, secili, kapsam, kip), [d, secili, kapsam, kip])
  const yerler = useMemo(() => (isaret ? vakifYerleri(d, secili, kapsam, isaret === "*" ? null : isaret, yer) : []), [d, secili, kapsam, isaret, yer])
  const kendi = useMemo(() => kelimeVakiflari(d, secili), [d, secili])
  const hucre = { padding: "7px 5px", textAlign: "center", fontVariantNumeric: "tabular-nums" }
  const satir = (x, kod, kalin) => {
    const acik = isaret === kod
    return (
      <tr key={kod} onClick={() => { setIsaret(acik ? null : kod); setYer("hepsi") }} style={{ cursor: "pointer", borderTop: `1px solid ${theme.border}`, background: acik ? `${ac}14` : "transparent" }}>
        <td style={{ padding: "5px 8px", textAlign: "left" }}>
          <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {x.harf && <span dir="rtl" style={{ fontFamily: ARAP, fontSize: "18px", color: ac, minWidth: "24px", textAlign: "center", lineHeight: 1.3 }}>{x.harf}</span>}
            <span style={{ minWidth: 0 }}>
              <span style={{ display: "block", fontSize: "12.5px", fontWeight: kalin ? 600 : 400 }}>{x.ad}</span>
              {x.aciklama && <span style={{ display: "block", fontSize: "10.5px", color: theme.textSecondary, lineHeight: 1.35 }}>{x.aciklama}</span>}
            </span>
          </span>
        </td>
        <td style={{ ...hucre, fontWeight: kalin ? 600 : 400 }}>{sayiTr(x.toplam)}</td>
        <td style={hucre}>{sayiTr(x.son)}</td>
        <td style={hucre}>{sayiTr(x.ic)}</td>
      </tr>
    )
  }
  const tablo = (satirlar, sonSatir) => (
    <div style={{ border: `1px solid ${theme.border}`, borderRadius: "12px", overflow: "hidden" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px", color: theme.text }}>
        <thead><tr style={{ background: theme.background, color: theme.textSecondary, fontSize: "11px" }}>
          <th style={{ padding: "6px 8px", textAlign: "left", fontWeight: 500 }}>İşaret</th>
          <th style={{ ...hucre, fontWeight: 500 }}>Toplam</th><th style={{ ...hucre, fontWeight: 500 }}>Âyet sonunda</th><th style={{ ...hucre, fontWeight: 500 }}>Âyet içinde</th>
        </tr></thead>
        <tbody>{satirlar}{sonSatir}</tbody>
      </table>
    </div>
  )
  const acikAd = isaret === "*" ? "Bütün vakıf işaretleri" : [...r.satirlar, ...r.diger].find(x => x.kod === isaret)?.ad
  const la = r.laIc
  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "6px" }}>
        {VKAPSAM.map(([id, ad]) => <button key={id} onClick={() => onKapsam(id)} style={cip(kapsam === id)}><SecimSusu sec={kapsam === id} theme={theme} dal={false} />{ad}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "6px" }}>
        <button onClick={() => onKip("isaret")} style={cip(kip === "isaret")}><SecimSusu sec={kip === "isaret"} theme={theme} dal={false} />İşaret sayısı</button>
        <button onClick={() => onKip("ayet")} style={cip(kip === "ayet")}><SecimSusu sec={kip === "ayet"} theme={theme} dal={false} />İşaretli âyet sayısı</button>
      </div>
      <div style={{ fontSize: "11.5px", color: theme.textSecondary, margin: "0 2px 10px", lineHeight: 1.5 }}>
        {kip === "ayet" ? "İşareti taşıyan âyetler sayılır; bir âyette birden çok kez geçse de bir sayılır. Bir âyet hem içinde hem sonunda işaret taşıyabilir." : "Her işaret ayrı sayılır."}
        {" "}Satıra dokununca geçtiği yerler açılır.
        {kendi.length > 0 && <> Seçili kelimede: {kendi.map(v => v.ad).join(", ")}.</>}
      </div>

      {tablo(r.satirlar.map(x => satir(x, x.kod)), satir({ ad: kip === "ayet" ? "Vakıf işaretli âyetler" : "Bütün vakıf işaretleri", ...r.toplam }, "*", true))}

      <div style={{ fontSize: "12px", color: theme.textSecondary, margin: "12px 2px 6px" }}>Diğer işaretler (vakıf toplamına katılmaz)</div>
      {tablo(r.diger.map(x => satir(x, x.kod)))}

      {isaret && (
        <div style={{ marginTop: "12px" }}>
          <div style={{ fontSize: "12px", color: theme.text, margin: "0 2px 6px" }}>{acikAd} — geçtiği yerler ({sayiTr(yerler.length)} kelime)</div>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "8px" }}>
            {[["hepsi", "Tümü"], ["son", "Âyet sonunda"], ["ic", "Âyet içinde"]].map(([id, ad]) => <button key={id} onClick={() => setYer(id)} style={cip(yer === id)}><SecimSusu sec={yer === id} theme={theme} dal={false} />{ad}</button>)}
          </div>
          <YerListesi theme={theme} d={d} yerler={yerler} secili={secili} arapcaFont={arapcaFont} onGit={onGit} onIncele={onIncele} />
        </div>
      )}

      {kapsam === "kuran" && r.besmele != null && (
        <div style={{ border: `1px solid ${theme.border}`, borderRadius: "12px", background: theme.background, padding: "10px 12px", marginTop: "12px", fontSize: "12px", color: theme.textSecondary, lineHeight: 1.6 }}>
          <div style={{ color: ac, fontWeight: 600, marginBottom: "4px" }}>Âyet sayısı farklılığı üzerine bir hesap</div>
          Halk arasında anılan 6.666 sayısının açıklamalarından biri, sûre başlarındaki besmelelerin ve لا işaretli yerlerin ayrıca âyet sayılmasıdır. Bu mushaftan hesaplanan sayılar:
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: "2px 14px", margin: "8px 0", color: theme.text, fontVariantNumeric: "tabular-nums" }}>
            <span>Âyet (Kûfe sayımı)</span><span style={{ textAlign: "right" }}>{sayiTr(r.ayetSayisi)}</span><span style={{ textAlign: "right" }}>{sayiTr(r.ayetSayisi)}</span>
            <span>+ Sûre başı besmeleler</span><span style={{ textAlign: "right" }}>{sayiTr(r.besmele)}</span><span style={{ textAlign: "right" }}>{sayiTr(r.besmele)}</span>
            <span>+ Âyet içindeki لا</span><span style={{ textAlign: "right" }}>{sayiTr(la.isaret)}</span><span style={{ textAlign: "right" }}>{sayiTr(la.ayet)}</span>
            <span style={{ borderTop: `1px solid ${theme.border}`, paddingTop: "2px" }}>Toplam</span>
            <b style={{ textAlign: "right", borderTop: `1px solid ${theme.border}`, paddingTop: "2px", color: ac }}>{sayiTr(r.ayetSayisi + r.besmele + la.isaret)}</b>
            <b style={{ textAlign: "right", borderTop: `1px solid ${theme.border}`, paddingTop: "2px", color: ac }}>{sayiTr(r.ayetSayisi + r.besmele + la.ayet)}</b>
            <span /><span style={{ textAlign: "right", fontSize: "10.5px", color: theme.textSecondary }}>işaret</span><span style={{ textAlign: "right", fontSize: "10.5px", color: theme.textSecondary }}>âyet</span>
          </div>
          Fâtiha'nın besmelesi zaten âyet sayıldığı ve Tevbe sûresi besmelesiz olduğu için sûre başı besmeleleri {sayiTr(r.besmele)} tanedir. "İşaret" sütunu her لا işaretini, "âyet" sütunu içinde لا bulunan âyetleri sayar. Vakıf işaretlerinin yeri ve sayısı mushaf baskılarına göre değişebilir; buradaki sayılar bu uygulamadaki mushaf verisinden hesaplanır.
        </div>
      )}
    </div>
  )
}
