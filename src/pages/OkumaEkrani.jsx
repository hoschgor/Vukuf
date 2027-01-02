/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
import OneriDugmesi from "../components/OneriDugmesi"
import { SusDagitici } from "../components/HoverSus"
import { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo, memo, lazy, Suspense } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { flushSync } from "react-dom"
import { useApp, ozelMi } from "../AppContext"
import { kitaplar, kategoriler } from "../data/kitaplar"
import { okumaKaydet, trFold } from "../data/okumaKayit"
import { esnekBul, esnekHazirla } from "../data/esnekArama"
import { satirKutulari, dalArkaPlan, dalBoyu } from "../data/okumaIsaret"
import { useOkunanGorunum } from "../data/okunanGorunum"
import { RISALE_ANLAM, useAltAnlam, altAnlamYaz, risaleAnlamYukle, derlemeAnlamYukle, sayfaAnlamlari, anlamHaritasiKur, ilkAnlam, anlamYuklemeHatasi, useKelimeEtki, kelimeEtkiYaz, etkiRenkTercihi, KELIME_ETKILERI } from "../data/risaleAnlam"
import { derlemeKaynaklari, derlemeMetni, derlemeFihristi } from "../data/kucukEserler"
import { ElmasCizgi } from "../components/AyarKarti"
import { kavramRengi } from "../styles/themes"
import { kelimeAltBekle } from "../data/kuranKelimeVeri"
import AramaOnizleme, { OnizleDugmesi } from "../components/AramaOnizleme"
import SiraSecici from "../components/SiraSecici"
import FihristAgaci, { DizinSatiri, KulliyatFihristi } from "../components/FihristAgaci"
import { kulliyattaMi, kulliyatGecisi, kulliyatHedefi, gelinenEser, icindekilerAgaci, fihristYolu, fihristKoy } from "../data/kulliyat"
import SesliOkumaKontrol from "../components/SesliOkumaKontrol"
import LugatArama from "../components/LugatArama"
import PaylasimPenceresi, { PaylasimNotu } from "../components/PaylasimPenceresi"
import { dokunulanSecim, cumleyeGenislet, araligiKutula } from "../data/paylasimSecim"
import { sesKilidiAc, sesliOkuyucu } from "../data/sesliOkuma"
import { ICINDEKILER_SIRALARI, ICINDEKILER_SIRA_ANAHTAR, agaciSirala, agaciDizinle, siraOku, siraYaz } from "../data/sureSirasi"
/* ── risale-lugat.json IMPORT'U KALDIRILDI (24 Eylül 2026) ──────────────────
   `veri_denetim.py --ikizler` iki dosyanın sha256'sının AYNI olduğunu gösterdi:
   src/data/lugat.json ve src/data/risale-lugat.json BAYT BAYT aynı (42.288 kayıt).
   Aşağıdaki arama `lugatVerisi[k] || risaleLugat[k]` yazıyordu; ikinci terim
   birinciyle aynı nesne olduğu için HİÇBİR ZAMAN yeni bir sonuç üretemezdi.
   Buna karşılık Vite ikisini AYRI modül olarak paketliyordu → aynı 2,46 MB
   pakete İKİ KEZ giriyor ve her açılışta iki kez ayrıştırılıyordu.
   NOT: İleride gerçekten ayrı bir Risale lügatı üretilirse (ör. şu an
   public/risale/lugat/risale-lugat.json'da duran 4,55 MB'lık sürüm) import
   geri eklenir ve aşağıdaki satıra `|| risaleLugat[temiz]` yazılır. */
import KitapAyraci from "../components/KitapAyraci"
// Kur'ân ekranı yalnız kitap kimliği "kuran" ise gerekiyor; büyük parçası (kelime anlamları,
// Arapça lügat) her eser açılışında indirilip ayrıştırılmasın diye tembel
const KuranOkuma = lazy(() => Promise.all([import("./KuranOkuma"), kelimeAltBekle()]).then(([m]) => m))
import { DuzenleDugmesi, KayitSatiri, YerineKoySorusu } from "../components/KayitOgeleri"
import SayfaFarkiBildirimi, { sayfaFarkiOlustur } from "../components/SayfaFarkiBildirimi"
import YuklemeEkrani from "../components/YuklemeEkrani"
import IosSwitch from "../components/IosSwitch"
// KİTAP MODU (5 Kasım 2026): sayfa sayfa okuma — kaydırmalı düzen aynen korunur
import SayfaKitabi, { SayfaSigdir, useKitapModu, useGuvenliUst, KITAP_MODU_ESER, yayilimBasi } from "../components/SayfaKitabi"
import { EserCercevesi } from "../components/SayfaSusleri"
import { pencereKapatmaDokunusu } from "../data/pencereDokunusu"
import { useOrtaMenu, useOrtaBilgi, OrtaMenuCercevesi, OrtaIpucu, BilgiSeridi, BarKonumSecici, barKonumOku, barKonumYaz, ORTA_OLCEK, barEtiketle, OpaklikAyarlari, useOrtaOpaklik, yariSaydam } from "../components/OrtaMenu"
import { AyarCekmecesi, AltCekmece, AltBaslik, AyarKitabi, AYAR_IKON } from "../components/AyarCekmecesi"
import DonusDugmesi, { KopruDugmesi, hapKonumlariniSifirla } from "../components/DonusDugmesi"
import { History as GecmisIkon } from "lucide-react"
import { otoKurulduMu, otoKurulduYaz, OTO_ILK_IPUCU, useOtoKaydirma, useOtoKaydirmaHizi, useOtoEtkilesim, OTO_EN_COK } from "../data/hooks/useOtoKaydirma"
import OtoPopupTakip from "../components/OtoPopupTakip"
import { useEkranUyanik } from "../data/ekranUyanik"
import { useBarOlcegi, useBilgiOlcegi } from "../data/arayuzOlcegi"
import KaydirmaMenusu from "../components/KaydirmaMenusu"
import { useOkumaGecmisi, OKUMA_HEDEF_ANAHTAR } from "../data/gecmis"
import { useDonusAyari, donusAcikMi, noktalariOku, noktaEkle, noktayaDon, noktalariTemizle } from "../data/donusNoktalari"
import PanelAyirac, { PanelAcilir, panelBolumeHizala } from "../components/PanelAyirac"
import GeriIkonu from "../components/GeriIkonu"
import TemaSecici from "../components/TemaSecici"
import { SekmeCubugu, SekmeSayfasi, Kaydirici, sekmeOku, sekmeYaz } from "../components/AyarSekmeleri"
import ArayuzBoyutAyari from "../components/ArayuzBoyutAyari"
import SecimSusu, { secimCerceve } from "../components/SecimSusu"
import DalliCizgi, { dalMesgul } from "../components/DalliCizgi"
import { useSayfaNoOlcegi } from "../data/arayuzOlcegi"
import { useTemaTaslagi, TaslakDugmeleri } from "../components/OzelTemaTaslak"
import YakinlastirmaOnerisi from "../components/YakinlastirmaOnerisi"
import { Scaling } from "lucide-react"
import { ypDegisken } from "../components/yatayDuzen"
import {
  ArrowLeft, BookOpen, Eye, EyeOff, Play, Pause,
  Plus, Minus, AlignJustify, AlignLeft, AlignCenter, ChevronsUp, ChevronsDown,
  Bookmark, X, Type, StickyNote, Palette,
  Search, Highlighter, ChevronDown, Clock, Settings,
  ChevronUp, ChevronRight, Edit2, Pencil, Circle, Feather, List, Check, Shuffle, Asterisk, ArrowRight,
  GripVertical, Eye as EyeIkon, UnfoldHorizontal, Camera, FoldHorizontal, ImagePlay, MoveVertical,
  Headphones, BookA, Share2, Library,
} from "lucide-react"
import { useMediaQuery } from '../data/hooks/useMediaQuery'
import usePanelKilidi from "../data/hooks/usePanelKilidi"
import { kendiKaydirdi, hassasKaydir } from "../data/kendiKaydirma"
import useZoomOnar from "../data/hooks/useZoomOnar"
import BarSiraPaneli, { barSatirOlc } from '../components/BarSiraPaneli'
import GorselOlustur from '../components/GorselOlustur'
import GezinmeDugmeAyari from "../components/GezinmeDugmeAyari"
import BarGizlemeSekli, { useGizlemeTipi, useKaydirmaylaBar } from "../components/BarGizlemeSekli"
import { useHoverDestek, useHoverZamanlayici } from "../data/hooks/useHoverAnlam"
import { geriAlGoster } from "../data/sivSilme"

// ════════════════════════════════════════════════════════════════
// SABİTLER
// ════════════════════════════════════════════════════════════════

const FONT_GRUPLARI = {
  turkce: {
    label: "Türkçe",
    fontlar: [
      { id: "Vukuf",           label: "Klasik",                     style: "'Vukuf', serif",},
      { id: "VukufInce",       label: "Klasik (İnce)",              style: "'Vukuf Ince', serif" },
      { id: "souvenir",        label: "Souvenir",                   style: "'Souvenir', 'Souvenir Medium', serif" },
      { id: "CooperLightBT",   label: "CooperLightBT",              style: "'CooperLightBT', 'CooperLightBT', serif" },
      { id: "bookerly",        label: "Bookerly",                   style: "'Bookerly', 'Bookerly Display', serif" },
    ],
  },
  osmanlica: {
    label: "Osmanlıca",
    fontlar: [
      { id: "crimson",   label: "Crimson Text",    style: "'Crimson Text', serif",    google: "Crimson+Text:ital,wght@0,400;0,600;1,400" },
      { id: "garamond",  label: "EB Garamond",     style: "'EB Garamond', serif",     google: "EB+Garamond:ital,wght@0,400;0,500;1,400" },
      { id: "cormorant", label: "Cormorant",       style: "'Cormorant', serif",       google: "Cormorant:ital,wght@0,300;0,400;1,300" },
      { id: "im-fell",   label: "IM Fell English", style: "'IM Fell English', serif", google: "IM+Fell+English:ital@0;1" },
    ],
  },
  arapca: {
    label: "Arapça",
    fontlar: [
      { id: "Vukuf",             label: "Klasik",                     style: "'Vukuf', serif",                            google: null },
      { id: "VukufInce",         label: "Klasik (İnce)",              style: "'Vukuf Ince', serif",                       google: null },
      // Nesih (17 Aralık 2026): yalnız Arapça çizimli; Latin harfler Vukuf'tan (Fraunces) gelir
      { id: "VukufNesih",        label: "Nesih",                      style: "'Vukuf Nesih', 'Vukuf', serif",             google: null },
      { id: "kfgqpc",            label: "KFGQPC Uthmanic",            style: "'KFGQPC Uthmanic', 'me_quran', serif",      google: null },
      { id: "uc_ondokuz",        label: "Üç Ondokuz",                 style: "'uc_ondokuz', serif",                       google: null },
      { id: "me-quran",          label: "Me Quran",                   style: "'me_quran', serif",                         google: null },
      { id: "IndopakNastaleeq",  label: "Indopak Nastaleeq",          style: "'IndopakNastaleeq', 'me_quran', serif",     google: null },
    ],
  },
}

const TUM_FONTLAR = Object.values(FONT_GRUPLARI).flatMap(g => g.fontlar)

const PALET_ALANLARI = [
  { key: "background",   label: "Ana Arka Plan" },
  { key: "surface",      label: "Yüzey Rengi" },
  { key: "text",         label: "Yazı Rengi" },
  { key: "textSecondary",label: "İkincil Yazı" },
  { key: "accent",       label: "Vurgu Rengi" },
  { key: "lugatHighlight",label: "Lügat Rengi" },
  { key: "kavramHighlight",label: "Kavram Rengi" },
  { key: "border",       label: "Kenarlık Rengi" },
]

const HAZIR_RENKLER = [
  "#f4ecd8", "#ffffff", "#1a1a2e", "#0d0d0d", "#2c3e50",
  "#8b5e3c", "#c0392b", "#27ae60", "#2980b9", "#8e44ad",
  "#d4b896", "#3b2f2f",
]

const VURGU_RENKLERI = [
  { id: "sari",    renk: "#fde68a", label: "Sarı" },
  { id: "yesil",   renk: "#bbf7d0", label: "Yeşil" },
  { id: "mavi",    renk: "#bfdbfe", label: "Mavi" },
  { id: "pembe",   renk: "#fbcfe8", label: "Pembe" },
  { id: "turuncu", renk: "#fed7aa", label: "Turuncu" },
]

// Bar'da gösterilip gizlenebilen öğeler (Geri ve Ayarlar hariç)
// sadeVarsayilan: true = sade modda GİZLİ. 3 Kasım 2026: sade modda başlangıçta
// düğmelerden yalnız Geri, İçerik menüsü, Yazı tipi, Otomatik kaydırma ve Ayarlar görünsün;
// bilgilerden yalnız OKUMA SÜRESİ gizlensin (sayfa ve kısım bilgisi görünür). Gerisi
// Ayarlar → Sade mod içeriklerinden açılabilir. (Kayıtlı tercihi olanlarda değişmez;
// Ayarlar → Okuma ekranı'ndan mod yeniden seçilince bu varsayılanlara dönülür.)
// Bilgi ögeleri Öge Görüntüleme'de ayrı başlık altında (21 Aralık 2026)
const BILGI_OGELERI = new Set(["sayfa", "sure", "kisim"])
const BAR_OGELERI = [
  { key: "menu",  label: "İçindekiler",       sadeVarsayilan: false },
  { key: "sayfa", label: "Sayfa Bilgisi",     sadeVarsayilan: false },
  { key: "lugat", label: "Lügat",             sadeVarsayilan: true },
  { key: "lugatAra", label: "Lügat Araması",  sadeVarsayilan: true },   // 17 Ekim 2026
  { key: "yazi",  label: "Yazı Tipi (Aa)",    sadeVarsayilan: false },
  { key: "vurgu", label: "Vurgulama",         sadeVarsayilan: true },
  { key: "kayit", label: "Kayıtlar",          sadeVarsayilan: true },
  { key: "arama", label: "Arama",             sadeVarsayilan: true },
  { key: "oto",   label: "Otomatik Kaydırma", sadeVarsayilan: false },
  { key: "gorsel", label: "Görsel / Video",   sadeVarsayilan: true },
  { key: "sesli", label: "Sesli Okuma",       sadeVarsayilan: true },
  { key: "paylas", label: "Paylaş",           sadeVarsayilan: true },   // 18 Ekim 2026
  { key: "sure",  label: "Okuma Süresi",      sadeVarsayilan: true },
  { key: "kisim", label: "Kısım Bilgisi",     sadeVarsayilan: false },
  { key: "sade",  label: "Sade Mod",          sadeVarsayilan: true },
  { key: "tema",  label: "Tema",              sadeVarsayilan: true },
]

// Alt bardaki SIRALANABİLİR öğeler: sıra + sol/sağ yaslama (BarSiraPaneli ile düzenlenir).
// `taraf` = varsayılan yaslama (mevcut görünümü birebir korur).
const BAR_SIRA_OGELERI = [
  { key: "geri",    label: "Geri",              Ikon: GeriIkonu,   taraf: "sol" },
  { key: "menu",    label: "İçindekiler",       Ikon: List,        taraf: "sol" },
  { key: "sayfa",   label: "Sayfa Bilgisi",     Ikon: BookOpen,    taraf: "sol" },
  { key: "lugat",   label: "Lügat",             Ikon: EyeIkon,     taraf: "sol" },
  { key: "lugatAra", label: "Lügat Araması",    Ikon: BookA,       taraf: "sol" },
  { key: "yazi",    label: "Yazı Tipi (Aa)",    Ikon: Feather,     taraf: "sol" },
  { key: "vurgu",   label: "Vurgulama",         Ikon: Highlighter, taraf: "sol" },
  { key: "kayit",   label: "Kayıtlar",          Ikon: Bookmark,    taraf: "sol" },
  { key: "arama",   label: "Arama",             Ikon: Search,      taraf: "sol" },
  { key: "oto",     label: "Otomatik Kaydırma", Ikon: Play,        taraf: "sol" },
  { key: "gorsel",  label: "Görsel / Video",    Ikon: ImagePlay,   taraf: "sol" },
  { key: "sesli",   label: "Sesli Okuma",       Ikon: Headphones,  taraf: "sol" },
  { key: "paylas",  label: "Paylaş",            Ikon: Share2,      taraf: "sol" },
  { key: "sade",    label: "Sade Mod",          Ikon: Circle,      taraf: "sag" },
  { key: "tema",    label: "Tema",              Ikon: Palette,     taraf: "sag" },
  { key: "ayarlar", label: "Ayarlar",           Ikon: Settings,    taraf: "sag" },
  { key: "kisim",   label: "Kısım Bilgisi",     Ikon: Asterisk,    taraf: "sag" },
  { key: "sure",    label: "Okuma Süresi",      Ikon: Clock,       taraf: "sag" },
]
const BAR_SIRA_VARSAYILAN = BAR_SIRA_OGELERI.map(o => o.key)
const BAR_TARAF_VARSAYILAN = Object.fromEntries(BAR_SIRA_OGELERI.map(o => [o.key, o.taraf]))

function AyarToggle({ etiket, aktif, onToggle, theme, acikLabel = "Açık", kapaliLabel = "Kapalı" }) {
  // Varsayılan (Açık/Kapalı) → yalnız anahtar; özel etiket (ör. Gizli/Görünür) → anlam korunsun diye yazı da
  const ozelEtiket = acikLabel !== "Açık" || kapaliLabel !== "Kapalı"
  return (
    <div onClick={onToggle} role="button" aria-pressed={aktif} style={{
      width: "100%", padding: "7px 10px", borderRadius: "8px", fontSize: "13px",
      color: theme.text,
      cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between",
      gap: "12px", marginBottom: "3px",
    }}>
      <span>{etiket}</span>
      <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        {ozelEtiket && (
          <span style={{ fontSize: "11px", fontWeight: 600, color: aktif ? theme.accent : theme.textSecondary }}>
            {aktif ? acikLabel : kapaliLabel}
          </span>
        )}
        <IosSwitch acik={aktif} theme={theme} boyut={0.8} />
      </span>
    </div>
  )
}

// ════════════════════════════════════════════════════════════════
// YARDIMCI FONKSİYONLAR
// ════════════════════════════════════════════════════════════════

// Sık geçen bağlaç/edat gibi kelimeler lügatta gösterilmesin (gereksiz/yanlış eşleşme)
const STOPKELIMELER = new Set([
  "ve", "veya", "ya", "ile", "ki", "de", "da", "mi", "mı", "mu", "mü",
  "o", "bu", "şu", "bir", "en", "çok", "daha", "her", "hem", "ne", "ise",
  "ki,", "de,", "da,",
])
/* LÜGAT VE KAVRAM VERİSİ TEMBEL (≈4 MB): eser açılışında ilk sayfanın çizilmesini beklemesin.
   Modül yüklenir yüklenmez arkada inmeye başlar; gelince sayfalar lugatSurum ile yeniden çizilir. */
let lugatVerisi = {}, kavramlarVerisi = {}, lugatHazir = false
const lugatYuklemesi = Promise.all([import("../data/lugat.json"), import("../data/kavramlar.json")])
  .then(([l, k]) => {
    lugatVerisi = l.default || l; kavramlarVerisi = k.default || k; lugatHazir = true
    KOK_ONBELLEK.clear()
  })
  .catch(() => { /* çevrimdışı ve önbellekte yoksa lügat renksiz kalır */ })
/* RİSALE DIŞI ESERLERİN LÜGATİ (13 Aralık 2026) — Risale lügati öbür eserlerde Risale'ye özgü ya da
   ansiklopedik anlamlar veriyordu ("adam" → ada "bk. Adapazarı", "yıldızlar" → "bk. Yıldız Sarayı").
   Risale dışı eserler artık Osmanlıca→Türkçe sözlükten okur (data/genel-lugat.json; kaynak:
   TurkOpenDataOrg/Ottoman2Turkish_dictionary, Apache-2.0; üretim betiği data/genelLugatKur.py).
   Günlük Türkçede çok geçen kelimeler (data/yaygin-kelimeler.json, wordfreq zipf ≥ 4,5) ve kökleri
   bu eserlerde işaretlenmez. Anahtarlar katlanmış: küçük harf, düzeltme işareti ve kesme yok. */
let genelMod = false, genelVerisi = null, yayginKume = null, genelYuklemesi = null
/* (13 Aralık 2026, Riyâzü's-Sâlihîn) Özel adlar ("Müslim" → müslüman, "Mes'ud" → mutlu, "Buhârî" → buhar)
   ve kalıp sözler ("sallallahu aleyhi vesellem" → karşı) yanlış anlam veriyordu. Eser açılınca bütün
   metin taranır: hep büyük harfle yazılan kelimeler (kesmeden önceki kısım) o eserin özel adları
   sayılır ve lügatte aranmaz. Okuyucunun "Bu kelimede gösterme" dediği kelimeler de cihazda saklanır. */
let ozelAdKume = new Set()
const GENEL_KALIP = new Set(["aleyhi", "aleyh", "aleyhim", "aleyha", "aleyhima", "vesellem", "sallallahu"])
const GIZLI_ANAHTAR = "vukuf-genel-lugat-gizli"
let gizliKume = (() => { try { return new Set(JSON.parse(localStorage.getItem(GIZLI_ANAHTAR) || "[]")) } catch { return new Set() } })()
function genelGizle(kelime) {
  const k = genelKatla(kelime)
  if (!k) return
  gizliKume.add(k)
  try { localStorage.setItem(GIZLI_ANAHTAR, JSON.stringify([...gizliKume])) } catch { /* yoksay */ }
  KOK_ONBELLEK.clear()
}
const OZEL_BAS = /^[^\p{L}]+/u
const ozelAdTabani = (kelime) => genelKatla(String(kelime || "").replace(OZEL_BAS, "").split(/[’'`]/)[0])
// Eserin özel adları: en az 2 kez büyük harfle ve küçük harfle yazılışı bunun %10'unu geçmiyor
function ozelAdlariBul(sayfalar) {
  const buy = new Map(), kuc = new Map()
  for (const sf of sayfalar || []) {
    for (const w of String(sf.metin || "").split(/\s+/)) {
      const w2 = w.replace(OZEL_BAS, "")
      if (!w2 || /[\u0600-\u06FF\d]/.test(w2)) continue
      const t = genelKatla(w2.split(/[’'`]/)[0])
      if (!t) continue
      const m = /^\p{Lu}/u.test(w2) ? buy : kuc
      m.set(t, (m.get(t) || 0) + 1)
    }
  }
  const s = new Set()
  for (const [k, c] of buy) if (c >= 2 && (kuc.get(k) || 0) <= c * 0.1) s.add(k)
  return s
}
function genelLugatYukle() {
  if (!genelYuklemesi) {
    genelYuklemesi = Promise.all([import("../data/genel-lugat.json"), import("../data/yaygin-kelimeler.json")])
      .then(([g, y]) => { genelVerisi = g.default || g; yayginKume = new Set(y.default || y); KOK_ONBELLEK.clear() })
      .catch(() => { genelYuklemesi = null })
  }
  return genelYuklemesi
}
const genelKatla = (s) => String(s || "").replace(/İ/g, "i").replace(/I/g, "ı").toLowerCase()
  .replace(/[’‘ʼ'`´"]/g, "").replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u")
  .replace(/^[\s.,;:!?()[\]«»“”-]+|[\s.,;:!?()[\]«»“”-]+$/g, "")
function genelAra(temiz) {
  if (!genelVerisi) return null
  const k = genelKatla(temiz)
  if (!k || k.length < 3 || yayginKume.has(k) || GENEL_KALIP.has(k) || gizliKume.has(k) || ozelAdKume.has(k)) return null
  return genelVerisi[k] || null
}
function kelimeAra(kelime) {
  // "İ" → "i" (toLowerCase "i̇" veriyordu; "İnsan" gibi büyük harfle başlayanlar eşleşmiyordu)
  const temiz = kelime.replace(/İ/g, "i").toLowerCase().replace(/[.,!?;:'"()\[\]]/g, "").trim()
  if (!temiz || STOPKELIMELER.has(temiz)) return null
  if (genelMod) return ozelAdKume.has(ozelAdTabani(kelime)) ? null : genelAra(temiz)
  return lugatVerisi[temiz] || null
}
/* EKLİ KELİME → KÖK (17 Ekim 2026 — ekli kelimelerde lügat karşılığı bulunamıyordu; kelime bölünmeden işaretlenir).
   Tam eşleşme yoksa kelimenin sonundan harf harf kırpılıp lügatta bulunan EN UZUN baş kısım
   aranır ("hakikatlerin" → hakikat, "Mün'im-i" → mün'im, "Hakikîyi" → hakikî). Yanlış eşleşmeyi
   azaltmak için kök en az 4 harf ve (5+ harf ya da kelimenin en az yarısı) olmalı.
   Dönen { kok, anlam, kavram, son } — `son`: ORİJİNAL yazımda kökün bittiği konum (noktalama,
   kesme ve büyük harf korunarak); ekranda kelime bölünmeden yalnız o kısım lügat renginde. */
/* KISA KÖK + BİLİNEN EK (17 Ekim 2026 — "nehyledilmiş" gibi kısa kökler bulunamıyordu). 3-4 harflik kökler (nehy, ilm, akl, nur, hak…) yukarıdaki oran kuralına
   takılıyordu. Artık kökten sonra kalan kısım tanınan bir ek dizisiyse de kabul ediliyor:
   • Yardımcı fiil: [l/y] + ed/et/ol/eyle/kıl/buyur… → nehyedilmiş, nehyledilmiş, kalbolunur
   • İsim ekleri (çokluk, iyelik, hâl, ek-fiil sırasıyla): nehyi, nehyini, ilmin, aklından, nurları
   • Ünsüz ikizleşmesi: hak+kı, hak+kında (kökün son harfi ekin başında tekrar ediyor) */
const KOK_EK_FIIL = /^[ly]?(?:ed|et|ol|eyl|kıl|kil|buyur)/
const KOK_EK_ISIM = new RegExp(
  "^(?:s[ıiuü]z|l[ıiuü]k?|c[ıiuü]|ç[ıiuü])?" +                                    // yapım: -siz, -li, -lik, -ci
  "(?:l[ae]r)?" +                                                                   // çokluk
  "(?:[ıiuü]?m(?:[ıiuü]z)?|[ıiuü]?n(?:[ıiuü]z)?|s?[ıiuü]|l[ae]r[ıi])?" +           // iyelik
  "(?:y?[ıiuü]|y?[ae]|n?[ıiuü]n|n[ıiuü]|n[ae]|n?[dt][ae]n?|y?l[ae]|ki|[cç][ae])?" + // hâl
  "(?:[dt][ıiuü]r)?$")                                                              // ek-fiil
function kokEkiUygun(kok, ek) {
  if (!ek) return false
  if (KOK_EK_FIIL.test(ek)) return true
  // ikizleşme: hak + kında → "ında"
  // (yalnız Arapça kökenli ikizleşen ünsüzlerde; "l" hariç — "belli" bel+li değil)
  const e = ek[0] === kok[kok.length - 1] && /[kstdnrbzmfcç]/.test(ek[0]) ? ek.slice(1) : ek
  if (!(e.length > 0 && e.length <= 8 && KOK_EK_ISIM.test(e))) return false
  // 3 harflik kökte yapım eki kabul edilmez ("belli" → bel+li, "nurlu" gibi azınlığa değmez)
  return kok.length >= 4 || !/^(?:s[ıiuü]z|l[ıiuü]|c[ıiuü]|ç[ıiuü])/.test(e)
}
const KOK_ONBELLEK = new Map()
const KOK_ATILAN = /[.,!?;:'"()\[\]]/
function kokBul(kelime) {
  if (!kelime) return null
  if (KOK_ONBELLEK.has(kelime)) return KOK_ONBELLEK.get(kelime)
  // kelimeAra ile AYNI temizlik, ama her temiz karakterin orijinaldeki yeri tutuluyor
  let temiz = "", yer = []
  for (let i = 0; i < kelime.length; i++) {
    const c = kelime[i]
    if (KOK_ATILAN.test(c)) continue
    const k = c === "İ" ? "i" : c.toLowerCase()          // "İ".toLowerCase() = "i̇" (iki karakter) olmasın
    for (let j = 0; j < k.length; j++) { temiz += k[j]; yer.push(i) }
  }
  let sonuc = null
  const T = temiz.trim()
  // Risale dışı eserde: günlük kelimenin kendisi ("adam", "yıldızlar") hiç kırpılmaz
  const genelKapali = genelMod && (!genelVerisi || yayginKume.has(genelKatla(T)) || GENEL_KALIP.has(genelKatla(T))
    || ozelAdKume.has(ozelAdTabani(kelime)))
  if (T.length >= 4 && !STOPKELIMELER.has(T) && !genelKapali) {
    // Risale dışı eserde 3 harflik kök çok belirsiz ("deyince" → dey, "hurma" → hur)
    for (let n = T.length - 1; n >= (genelMod ? 4 : 3); n--) {
      const kok = T.slice(0, n)
      if (kok.endsWith("-") || kok.endsWith(" ")) continue
      const a = genelMod ? genelAra(kok) : (lugatVerisi[kok] || null), k = kavramlarVerisi[kok] || null
      if (!a && !k) continue
      // Uzun kök (eski kural) ya da kısa kök + tanınan ek
      // Risale dışı eserde ek tanınmalı ("Tablacı" → tabl + acı olmasın); çok uzun kökte oran yeter
      const uygun = genelMod
        ? (kokEkiUygun(kok, T.slice(n)) || (n >= 6 && n / T.length >= 0.7))
        : ((n >= 4 && (n >= 5 || n / T.length >= 0.5)) || kokEkiUygun(kok, T.slice(n)))
      // Risale dışı eserde: kökten uzun bir günlük kelime de varsa ("kadınla" → kadın) kelime günlük Türkçedir
      if (uygun && genelMod && a) {
        let gunluk = false
        for (let m = n + 1; m <= T.length; m++) if (yayginKume.has(genelKatla(T.slice(0, m)))) { gunluk = true; break }
        if (gunluk) break
      }
      if (uygun) {
        sonuc = { kok, anlam: a, kavram: k, son: yer[n - 1] + 1 }
        break
      }
    }
  }
  if (KOK_ONBELLEK.size > 20000) KOK_ONBELLEK.clear()
  KOK_ONBELLEK.set(kelime, sonuc)
  return sonuc
}
const kavramVarMi = (k) => (Array.isArray(k) ? k.length > 0 : !!k)
function kavramAra(kelime) {
  const temiz = kelime.replace(/İ/g, "i").toLowerCase().replace(/[.,!?;:'"()\[\]]/g, "").trim()
  if (!temiz || STOPKELIMELER.has(temiz)) return null
  return kavramlarVerisi[temiz] || null
}
// İzafet birleşik ("sırr-ı vahdetle") — tam eşleşme yoksa SON kelimenin ekini kırparak dene
// ("sırr-ı vahdet"). Dönen: {kelime, anlam, kavram} ya da null.
function birlesikBul(bk) {
  const parcalar = bk.split(" ")
  const son = parcalar[parcalar.length - 1]
  const enFazla = Math.min(5, Math.max(0, son.length - 2))
  for (let kes = 0; kes <= enFazla; kes++) {
    const aday = kes === 0 ? bk : parcalar.slice(0, -1).concat(son.slice(0, son.length - kes)).join(" ")
    const a = kelimeAra(aday), k = kavramAra(aday)
    if (a || k) return { kelime: aday, anlam: a, kavram: k }
  }
  return null
}
function bugunAnahtar() {
  const d = new Date()
  return `vukuf_sure_${d.getFullYear()}_${d.getMonth()}_${d.getDate()}`
}

function okumaVerisiYukle(kitapId) {
  try {
    return {
      notlar:   JSON.parse(localStorage.getItem(`vukuf_notlar_${kitapId}`))   || {},
      vurgular: JSON.parse(localStorage.getItem(`vukuf_vurgular_${kitapId}`)) || {},
    }
  } catch { return { notlar: {}, vurgular: {} } }
}

function notlariKaydet(kitapId, notlar) {
  localStorage.setItem(`vukuf_notlar_${kitapId}`, JSON.stringify(notlar))
}

function vurguKaydet(kitapId, vurgular) {
  localStorage.setItem(`vukuf_vurgular_${kitapId}`, JSON.stringify(vurgular))
}

function sureyiYukle() {
  return parseInt(localStorage.getItem(bugunAnahtar()) || "0", 10)
}

function sureyiKaydet(saniye) {
  localStorage.setItem(bugunAnahtar(), String(saniye))
}

function dakikaFormatla(saniye) {
  const saat = Math.floor(saniye / 3600)
  const dakika = Math.floor((saniye % 3600) / 60)
  if (saat === 0 && dakika === 0) return "1 dk'dan az"
  return `${saat > 0 ? saat + " sa " : ""}${dakika > 0 ? dakika + " dk" : ""}`.trim()
}

function fontYukle(fontId) {
  const font = TUM_FONTLAR.find(f => f.id === fontId)
  if (!font) return
  // Google fontuysa stylesheet linkini enjekte et
  if (font.google) {
    const linkId = `font-${fontId}`
    if (!document.getElementById(linkId)) {
      const link = document.createElement("link")
      link.id = linkId
      link.rel = "stylesheet"
      link.href = `https://fonts.googleapis.com/css2?family=${font.google}&display=swap`
      document.head.appendChild(link)
    }
  }
  // Yerel (@font-face) veya uzak fontu FİİLEN getir → yedek-font parlamasını önler,
  // "yüklü değilse yükle" isteğini karşılar (FontFace API tembel yüklemeyi tetikler).
  try {
    if (document.fonts && document.fonts.load) {
      const aile = (font.style.match(/'[^']+'|"[^"]+"|[^,]+/) || [font.style])[0].trim()
      document.fonts.load(`16px ${aile}`)
      document.fonts.load(`bold 16px ${aile}`)
    }
  } catch {}
}

function fontBul(fontId) {
  return TUM_FONTLAR.find(f => f.id === fontId) || TUM_FONTLAR[0]
}

// ════════════════════════════════════════════════════════════════
// OTOFIT — metni yatay taşmaya karşı kutusuna sığdırır.
//   Kelimeler normal kaydığı sürece dokunmaz; tek bir kelime bile kutu
//   genişliğini aşıyorsa (yatay kaydırmaya yol açacaksa) font px düşürülür.
// ════════════════════════════════════════════════════════════════
function OtoFit({ children, maxFont, minFont = 16, as: Tag = "div", style, ...rest }) {
  const ref = useRef(null)
  const [font, setFont] = useState(maxFont)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const sigdir = () => {
      let cur = maxFont, guard = 0
      el.style.fontSize = cur + "px"
      while (cur > minFont && el.scrollWidth > el.clientWidth + 1 && guard++ < 300) {
        cur -= 2
        el.style.fontSize = cur + "px"
      }
      setFont(prev => (prev === cur ? prev : cur))
    }
    sigdir()
    const hedef = el.parentElement || el
    let ro
    try { ro = new ResizeObserver(sigdir); ro.observe(hedef) } catch {}
    return () => { try { ro && ro.disconnect() } catch {} }
  }, [children, maxFont, minFont])
  return <Tag ref={ref} style={{ ...style, fontSize: font + "px" }} {...rest}>{children}</Tag>
}

// ════════════════════════════════════════════════════════════════
// METİN PARCASI
// ════════════════════════════════════════════════════════════════
const ARAP_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/
// ── kfgqpc UYUMSUZLUK TABLOSU (ARTIK NEREDEYSE BOŞ) ──────────────────────────────
// Eskiden kfgqpc bazı işaretleri ve Fars/Osmanlı harflerini ◉ placeholder çiziyordu; bu yüzden
// o karakterleri — hatta Persli harf içeren KELİMENİN TAMAMINI — MeQuran span'ine almak
// gerekiyordu. Kelime ortasında font değiştirmek harf bağını bozduğu için bu çözüm göze batıyordu.
// FONT ONARILDI: kfgqpc'ye پ چ گ ژ ڭ ک ی harfleri (baş/orta/son/tek dört biçimiyle ve
// init/medi/fina kurallarıyla) ve ◉'ye düşen işaretler (060C ، · 0615 ط · 0658 · 06DF ·
// 06E3 · 06EA · 06EB · 06ED) fontun KENDİ bileşenlerinden inşa edilip eklendi.
// Artık metin TEK FONTLA çizilir; span bölme yok.
// Geriye yalnız Urduca'ya özgü, Osmanlıca metinde geçmeyen birkaç harf kaldı; nadiren çıkarsa
// yine yedek fonta düşsünler diye listede bırakıldı.
const KF_FARS = new Set([0x0679, 0x0688, 0x0691, 0x06BE, 0x06C1, 0x06D2])
const MQ_STIL = { fontFamily: "'me_quran', serif" }
const farsHarfVar = (s) => { for (const ch of s) if (KF_FARS.has(ch.codePointAt(0))) return true; return false }
// Düz Arapça metin parçası: normalde olduğu gibi tek parça döner. Yalnız yukarıdaki nadir
// Urduca harflerden biri geçiyorsa o kelime yedek fonta alınır.
function arapParcaRender(p, anahtar) {
  if (!farsHarfVar(p)) return <span key={anahtar}>{p}</span>
  const tokenlar = p.split(/(\s+)/)
  return <span key={anahtar}>{tokenlar.map((tk, j) => {
    if (!tk) return null
    if (/^\s+$/.test(tk)) return tk
    if (farsHarfVar(tk)) return <span key={j} style={MQ_STIL}>{tk}</span>
    return tk
  })}</span>
}
/* TÜRKÇE SATIR İÇİNDEKİ ARAPÇA KOŞU: ardışık (en az iki) Arapça kelime tek parça olarak dizilir.
   Satıra sığıyorsa bölünmez, sığmazsa bütünüyle alt satıra geçer; satırdan uzunsa kendi içinde
   sağdan sola sarar. Böylece Arapçanın bir kısmı satır sonunda, kalanı alt satırın başında
   ters sırada kalmaz. Aradaki noktalama/işaret jetonları koşuyu bölmez, Latin harfli jeton böler. */
// notBoler: altında/açık kipte [n] işareti koşuyu böler — her Arapça kısmın kutusu kendi
// ardından gelsin, sonraki Arapça kısım kutudan sonra başlasın (kutu RTL koşunun içinde kalmasın)
function arapKosulari(kelimeler, notBoler = false) {
  const tur = kelimeler.map(k => {
    const t = k.replace(/⟦H\d+⟧/g, "")
    if (notBoler && /^\[\d+\]$/.test(t)) return "l"
    return ARAP_RE.test(t) ? "a" : (/[\p{L}\p{N}]/u.test(t) ? "l" : "n")
  })
  const bas = new Map(), son = new Set()
  let i = 0
  while (i < tur.length) {
    if (tur[i] !== "a") { i++; continue }
    let j = i, adet = 1
    for (let k = i + 1; k < tur.length; k++) {
      if (tur[k] === "a") { j = k; adet++ } else if (tur[k] === "l") break
    }
    if (adet >= 2) { bas.set(i, j); son.add(j) }
    i = j + 1
  }
  return { bas, son }
}
const ARAP_KOSU_STIL = {
  display: "inline-block", maxWidth: "100%", direction: "rtl", unicodeBidi: "isolate",
  textAlign: "right", textIndent: 0,
}
const HASIYE_RE = /\u27E6H(\d+)\u27E7/g
// Ba\u015Fl\u0131k metni normalizasyonu (DOM aramas\u0131 i\u00E7in): k\u00FC\u00E7\u00FCk harf + bo\u015Fluk sadele\u015Ftir + sondaki noktalama
const bnormR = (s) => (s || "").toLowerCase().replace(/\s+/g, " ").trim().replace(/[:.\-\u2013\u2014\u2022*\u00B7\s]+$/, "")

// T\u00FCrk\u00E7e-duyarl\u0131, UZUNLU\u011EU KORUYAN k\u00FC\u00E7\u00FCk harf (\u0130\u2192i, I\u2192\u0131\u2192i): indexOf ofsetleri
// orijinal metinle hizal\u0131 kals\u0131n diye normalize (NFD) de\u011Fil locale-lower kullan\u0131l\u0131r.
// Arama/e\u015fle\u015ftirme: \u015fapka/aksan + b\u00fcy\u00fck-k\u00fc\u00e7\u00fck duyars\u0131z, UZUNLUK KORUYAN (offset g\u00fcvenli)
const trLower = trFold

// Bir k\u00F6k eleman\u0131n metninde aranan ifadeyi bulup Range d\u00F6nd\u00FCr\u00FCr (span'lar aras\u0131 da).
// Ayraç duyarsız (11 Ekim 2026): "lisanıhal" aranınca metindeki "lisan-ı hâl" bulunur.
function araliktaBul(kok, aranan) {
  if (!kok || !(aranan || "").trim()) return null
  // Kelime altı anlamlar ([data-secim-disi]) aranan metne karışmasın
  const dugumler = []
  const tw = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT)
  for (let n = tw.nextNode(); n; n = tw.nextNode()) if (!n.parentElement?.closest("[data-secim-disi]")) dugumler.push(n)
  const bulunan = esnekBul(dugumler.map(n => n.textContent).join(""), aranan, trLower)
  if (!bulunan) return null
  const bas = bulunan.bas, son = bulunan.son
  const r = document.createRange()
  let sayac = 0, basAyar = false
  for (const node of dugumler) {
    const uz = node.textContent.length
    if (!basAyar && sayac + uz > bas) { r.setStart(node, Math.max(0, bas - sayac)); basAyar = true }
    if (basAyar && sayac + uz >= son) { r.setEnd(node, Math.min(uz, son - sayac)); return r }
    sayac += uz
  }
  return basAyar ? r : null
}
const LATIN_RE = /[A-Za-zÇĞİıÖŞÜçğöşü]/

// Lügat vurgusunun zemini: lügat renginin %15'i.
// NEDEN ELLE ÇÖZÜLÜYOR: `${renk}26` kısayolu YALNIZ 6 haneli hex'te doğru çalışır.
// Kullanıcı renk seçiciden hep #rrggbb veriyor ama temadan 3 haneli (#a07) bir renk
// gelirse `#a0726` 5 haneli geçersiz bir değer olur ve zemin sessizce KAYBOLUR —
// mushaf tarafında tam olarak bu tuzağa düşülmüştü. Burada 3 hane genişletiliyor,
// tanınmayan biçimlerde (rgb(), renk adı, color-mix) nötr bir griye düşülüyor.
function lugatZemin(renk) {
  const r = String(renk || "").trim()
  const k3 = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(r)
  if (k3) return `#${k3[1]}${k3[1]}${k3[2]}${k3[2]}${k3[3]}${k3[3]}26`
  if (/^#[0-9a-f]{6}$/i.test(r)) return `${r}26`
  if (/^#[0-9a-f]{8}$/i.test(r)) return r            // zaten alfalı
  return "rgba(127,127,127,0.18)"
}

function MetinParcasiIc({
  metin, sayfaNo, lugatAktif, onKelimeTikla,
  // Fareyle üzerine gelince lügat (29 Aralık 2026): (icinde, kelime, anlam, kavram, secenekler, el)
  onKelimeFare,
  // kayitModu (14 Kasım 2026): kayıt koyma kipinde lügat kelimesine dokunmak lügat açmaz;
  // dokunuş yalnız kaydın yerini seçer (kapsayıcının tıklaması işler)
  kayitModu = false,
  theme, fontSize, baslikBoyutu = 2, hizalama, metinFont, arapcaFont, arapBoyut = 6,
  vurguModu, vurguRengi, sayfaVurgulari, onVurguEkle, duzenleMod, onVurguKelimeSil,
  dipnotlar, satirAraligi = 1.9, harfAraligi = 0, kelimeAraligi = 0, onDipnotTikla,
  basliklar, baslikFont, ortala = false, lugatRenk, kavramRenk, arapRenk, hasiyeler, hafif = false,
  // ZORUNLU ORTALAMA — yalnız Risale eserlerinde. Risale metinlerinde ⟦C⟧ ön eki künye,
  // imza ve ayraç satırları için konmuştu; oradaki ortalama metnin bir parçası. Risale
  // HARİCİ eserlerde ise bu, çerçeve oturana kadar konmuş bir iskeleydi ve kullanıcının
  // hizalama ayarını hükümsüz bırakıyordu (ayar değişiyor, metin ortada kalıyordu).
  // false verilince hem ⟦C⟧ hem de 1. sayfa kuralı yok sayılır; ⟦C⟧ işareti YİNE de
  // metinden ayıklanır (ayıklama ortalamaya bağlanırsa ekranda "⟦C⟧" yazısı görünürdü).
  zorunluOrtalama = true,
  // Açık lügat baloncuğunun anahtarı. Öbeğin BÜTÜN kelimeleri aynı anahtarı taşır
  // (lgKey `...-c-<grup>`), o yüzden vurgu tek kelimeye değil öbeğin tamamına iner.
  aktifLugatKey = null, onLugatSecim,
  // EŞLEMELİ LÜGAT (Risale; data/risaleAnlam.js): sayfanın [[söz, anlam]] listesi. Verilince
  // lügat sözlükten tahminle değil bu eşlemeden çalışır (yalnız eşlenmiş sözler renkli, anlam o
  // yere göre); altAnlamGoster: ilk anlam kelimenin altında yazar
  eslemeli = null, altAnlamGoster = false, anlamRenk,
  // Eşleme verisi olmayan eserde alt anlam sözlükten (Risale'de Risale lügati, öbürlerinde genel lügat)
  sozlukAnlam = false,
  // Alt anlam açıkken anlamlı kelimeler: "lugat" (lügat davranışı) | "renk" (yalnız renk) | "renksiz"
  kelimeEtki = "lugat",
  // Haşiye / dipnot görünümü: "baloncuk" | "altinda" | "acik" (HasiyeNotu / DipnotNotu)
  hasiyeMod = "baloncuk", dipnotMod = "baloncuk",
  // Haşiyeler kelime altında anlama dahil mi (yalnız altında/açık kipte)
  hasiyeAltAnlam = false, lugatSurum,
}) {
  const [secimBaslangic, setSecimBaslangic] = useState(null)
  // VURGU ARTIK ZAMANLAYICIYLA DEĞİL, BALONCUĞUN ÖMRÜYLE YAŞIYOR.
  // Eskiden tıklayınca 1.4 sn yanıp sönen yerel bir `basili` durumu vardı; ayrıca
  // kelimelerde inline `onMouseEnter/onMouseLeave` ile opacity 0.75 uygulanıyordu.
  // iOS'ta dokunma sahte bir `mouseenter` üretiyor ama `mouseleave` başka bir yere
  // dokunulana kadar GELMİYOR — iOS'ta dokunulan kelimede kalan efekt buydu: yalnız parmağın değdiği kelimeye inen, öbeğin diğer kelimesine
  // geçmeyen bir kalıntı. Artık vurgu bizim kendi durumumuz: baloncuk açıkken öbeğin
  // tamamında durur, baloncuk kapanınca gider, her cihazda aynıdır. Fare üzerinde
  // gezinme efekti ise CSS'e taşındı (@media (hover: hover)) — dokunmatikte hiç çalışmaz.
  const vurguluMu = (key) => !!key && aktifLugatKey === key
  const basiliYak = (key) => onLugatSecim?.(key)
  // Efekt: lügat renginde ALT ÇİZGİ (eskiden olduğu gibi) + hafif zemin.
  // skipInk:none → g/y gibi inen harflerde çizgi kesilmez.
  // Zemin, satır sonunda bölünen kelimede de düzgün dursun diye box-decoration-break:clone.
  // Dolgu/kenarlık YOK: sayfa akışını kaydırmasın (vurgu açılıp kapanırken metin oynamasın).
  const basiliZemin = (key, renk = lugatRenk) => (vurguluMu(key)
    ? {
        textDecoration: "underline", textDecorationColor: renk,
        textUnderlineOffset: "0.18em", textDecorationThickness: "1.5px",
        textDecorationSkipInk: "none", WebkitTextDecorationSkipInk: "none",
        background: lugatZemin(renk), borderRadius: "3px",
        boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone",
      }
    : null)
  const satirlar = metin.split("\n")
  const hasiyeMap = hasiyeler || {}
  const hasiyeAnlamli = altAnlamGoster && hasiyeAltAnlam && hasiyeMod !== "baloncuk"
  const notAnahtari = (si, ki, not) => `${sayfaNo}-${si}-${ki}-${not}-${(metin || "").slice(0, 16)}`
  const anlamHaritasi = useMemo(() => (eslemeli ? anlamHaritasiKur(metin.split("\n"), eslemeli) : null), [eslemeli, metin])
  // Anlamlı kelime: kelime üstte, ilk anlamı altında küçük ve ayrı renkte (dokunmadan okunur).
  // Boşluk sütunun DIŞINDA kalır (esnek kutuda sondaki boşluk yutulur, kelimeler bitişirdi).
  const altAnlamli = (anlam, kelimeEl) => (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", verticalAlign: "baseline" }}>
      {kelimeEl}
      <span aria-hidden="true" data-secim-disi="" style={{
        fontSize: "0.56em", lineHeight: 1.15, marginTop: "-0.1em", maxWidth: "10em", textAlign: "center",
        whiteSpace: "normal", overflowWrap: "normal", wordBreak: "normal", hyphens: "none", color: anlamRenk || theme.accent, fontStyle: "italic", letterSpacing: 0,
        userSelect: "none", pointerEvents: "none", opacity: 0.92,
      }}>{anlam}</span>
    </span>
  )

  const basliklarMap = useMemo(() => {
    const m = {}
    for (const b of (basliklar || [])) m[b.satir] = b
    return m
  }, [basliklar])

  // Dipnot haritası: önce prop (dipnotlar), yoksa § satırlarından çıkar
  const dipnotMap = useMemo(() => {
    if (dipnotlar) return dipnotlar
    const m = {}
    for (const l of satirlar) {
      const mm = l.match(/^§\[(\d+)\]\s*(.*)$/)
      if (mm) m[mm[1]] = mm[2]
    }
    return m
  }, [dipnotlar, metin])

  // Bitişik Arapça satır bloklarında dipnotu tüm bloğa yay (herhangi satıra tıklayınca açılsın)
  const arapBlokDipnot = useMemo(() => {
    const map = {}
    const arapMi = (s) => s.trim() && !s.startsWith("§") && ARAP_RE.test(s) && !LATIN_RE.test(s)
    let i = 0
    while (i < satirlar.length) {
      if (!arapMi(satirlar[i])) { i++; continue }
      let j = i, dp = null
      while (j < satirlar.length && arapMi(satirlar[j])) {
        if (!dp) { const m = satirlar[j].match(/\[\s*(\d+)\s*\]/); if (m && dipnotMap[m[1]]) dp = dipnotMap[m[1]] }
        j++
      }
      // Bloğun içinde işaret yoksa, hemen ardından gelen satır [n] ile başlıyorsa o dipnot
      if (!dp && j < satirlar.length) { const m = satirlar[j].trim().match(/^\[\s*(\d+)\s*\]/); if (m && dipnotMap[m[1]]) dp = dipnotMap[m[1]] }
      for (let k = i; k < j; k++) map[k] = dp
      i = j
    }
    return map
  }, [metin, dipnotMap])

  function vurgulananMi(satirIdx, kelimeIdx) {
    if (!sayfaVurgulari?.length) return null
    for (const v of sayfaVurgulari) {
      const { baslangic: b, bitis: bi } = v
      let icinde = false
      if (b.satir === bi.satir) {
        icinde = satirIdx === b.satir && kelimeIdx >= b.kelime && kelimeIdx <= bi.kelime
      } else if (satirIdx === b.satir) { icinde = kelimeIdx >= b.kelime }
      else if (satirIdx === bi.satir) { icinde = kelimeIdx <= bi.kelime }
      else { icinde = satirIdx > b.satir && satirIdx < bi.satir }
      if (icinde) return v
    }
    return null
  }

  function kelimeMouseDown(satirIdx, kelimeIdx, e) {
    if (!vurguModu) return
    e.preventDefault()
    setSecimBaslangic({ satir: satirIdx, kelime: kelimeIdx })
  }
  function kelimeMouseUp(satirIdx, kelimeIdx) {
    if (!vurguModu || !secimBaslangic) return
    let b = secimBaslangic
    let bi = { satir: satirIdx, kelime: kelimeIdx }
    if (bi.satir < b.satir || (bi.satir === b.satir && bi.kelime < b.kelime)) { [b, bi] = [bi, b] }
    const tekTik = b.satir === bi.satir && b.kelime === bi.kelime
    // Düzenleme modu: vurgulu tek kelimeye dokununca o kelimeyi çıkar (blok bölünür)
    if (duzenleMod && tekTik && vurgulananMi(satirIdx, kelimeIdx)) {
      onVurguKelimeSil?.(sayfaNo, satirIdx, kelimeIdx)
      setSecimBaslangic(null)
      return
    }
    onVurguEkle(sayfaNo, b, bi, vurguRengi)
    setSecimBaslangic(null)
  }

  return (
    <div style={{ fontSize: `${fontSize}px`, fontFamily: metinFont, overflowWrap: "anywhere", wordBreak: "break-word", maxWidth: "100%" }}>
      {satirlar.map((satir, si) => {
        if (!satir.trim()) return <br key={si} />
        // Dipnot metni satırları (§...) artık altta gösterilmiyor; hover'a taşındı
        if (satir.startsWith("§")) return null
        // ⟦C⟧ ön eki: ortalı normal satır (künye, imza, ayraç). İŞARET HER ZAMAN AYIKLANIR;
        // ortalanıp ortalanmayacağına `zorunluOrtalama` karar verir (bkz. prop notu).
        const merkezIsareti = satir.startsWith("⟦C⟧")
        const gosterilecek = merkezIsareti ? satir.replace(/^⟦C⟧/, "") : satir
        const merkez = merkezIsareti && zorunluOrtalama

        // Lâhika bölüm ayracı "- N -" → ortalı süslü ayraç (TÜRKÇE/Latin rakam), iki yanı ince çizgi
        const mektupM = gosterilecek.trim().match(/^-\s*(\d+)\s*-$/)
        if (mektupM) {
          return (
            <div key={si} data-satir={`${sayfaNo}-${si}`} id={`baslik-${sayfaNo}-${si}`}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", margin: "32px 0 20px", color: theme.accent }}>
              <span style={{ flex: 1, maxWidth: "80px", height: "1px", background: theme.border }} />
              <span style={{ fontSize: `${fontSize * 0.85}px`, opacity: 0.85 }}>❁</span>
              <span style={{ fontFamily: baslikFont || "PlayfairDisplay, serif", fontSize: `${fontSize + 20}px`, fontWeight: 700, lineHeight: 1, minWidth: "1.4em", textAlign: "center" }}>
                {mektupM[1]}
              </span>
              <span style={{ fontSize: `${fontSize * 0.85}px`, opacity: 0.85 }}>❁</span>
              <span style={{ flex: 1, maxWidth: "80px", height: "1px", background: theme.border }} />
            </div>
          )
        }

        // Ana/alt başlık (contents.json'dan) — ortalı, LivaNur, hover açıklama
        const bh = basliklarMap[si]
        if (bh) {
          return (
            <OtoFit key={si} as="div" id={`baslik-${sayfaNo}-${si}`} data-satir={`${sayfaNo}-${si}`}
              maxFont={Math.round(fontSize * (bh.seviye <= 1 ? baslikBoyutu : baslikBoyutu * 0.82))} minFont={fontSize + 4}
              style={{
                textAlign: "center", margin: (bh.seviye <= 1) ? "34px 0 18px" : "24px 0 12px",
                fontFamily: baslikFont || "inherit",
                fontWeight: 700, color: theme.accent, lineHeight: 1.35,
                userSelect: "text",
              }}>
              {gosterilecek.replace(/⟦H\d+⟧/g, "")}
              {bh.aciklama && (
                <sup data-secim-disi="" onClick={!vurguModu ? (e) => { e.stopPropagation(); onDipnotTikla(bh.aciklama, e, "AÇIKLAMA") } : undefined}
                  title="Açıklama"
                  style={{ fontSize: "0.32em", color: theme.textSecondary, cursor: !vurguModu ? "pointer" : "default", marginLeft: "0.15em", verticalAlign: "super", fontFamily: "inherit", userSelect: "none" }}>
                  <Feather size={18} style={{ verticalAlign: "middle" }} />
                </sup>
              )}
            </OtoFit>
          )
        }

        // Tamamen Arapça satır: sağdan sola + lügat rengi; işarete/satıra tıklayınca dipnot popup
        if (ARAP_RE.test(satir) && !LATIN_RE.test(satir)) {
          const dpMetin = arapBlokDipnot[si] || null
          const arapPStil = {
            marginBottom: "12px", lineHeight: "2", direction: "rtl", textAlign: "center",
            fontFamily: arapcaFont || undefined, fontSize: `${fontSize + arapBoyut}px`,
            color: arapRenk, userSelect: "text",
          }
          // Altında / açık kip: satır işaretlerden bölünür, her kısmın kutusu kendi altında (ArapNotluSatir)
          const satirNolari = dipnotMod !== "baloncuk" ? [...gosterilecek.matchAll(/\[\s*(\d+)\s*\]/g)].map(m => m[1]).filter(n => dipnotMap[n]) : []
          if (satirNolari.length) return (
            <ArapNotluSatir key={si} mod={dipnotMod} dipnotMap={dipnotMap} hasiyeMap={hasiyeMap} theme={theme}
              anahtar={notAnahtari(si, "a", "d")} pStil={arapPStil} pOzellik={{ "data-satir": `${sayfaNo}-${si}` }}
              metin={gosterilecek} onDipnotTikla={onDipnotTikla} vurguModu={vurguModu} />
          )
          return (
            <p key={si} data-satir={`${sayfaNo}-${si}`}
              onClick={dpMetin && !vurguModu ? (e) => { e.stopPropagation(); onDipnotTikla(dpMetin, e) } : undefined}
              // Açıklaması olan Arapça: dokunuş menüyü açmasın (menü dokunuşu iptal edip tıklamayı yutuyordu, 14 Aralık 2026)
              data-orta-disari={dpMetin && !vurguModu ? "" : undefined}
              style={{
                marginBottom: "12px", lineHeight: "2", direction: "rtl", textAlign: "center",
                fontFamily: arapcaFont || undefined, fontSize: `${fontSize + arapBoyut}px`,
                color: arapRenk, cursor: dpMetin && !vurguModu ? "pointer" : undefined,
                userSelect: "text",   // seçim satırlar arasında kopmasın (kap "none")
              }}>
              {renderMarkerli(gosterilecek, dipnotMap, onDipnotTikla, theme, hasiyeMap)}
            </p>
          )
        }

        const kelimeler = gosterilecek.replace(/\[\s*(\d+)\s*\]/g, "[$1]").split(" ")
        const kosu = arapKosulari(kelimeler, dipnotMod !== "baloncuk")
        // ARAPÇA KISMIN AÇIKLAMASI (12 Aralık 2026): karışık satırda Arapça öbeğin hemen ardından
        // (araya yalnız noktalama girebilir) gelen [n] dipnotu o öbeğin açıklamasıdır; yalnız
        // rakama değil Arapçaya dokununca da açılsın amaçladık. Türkçe sözlerin dipnotları ve
        // haşiyeler eskisi gibi. ki → dipnot metni
        const arapDipnot = new Map()
        {
          let obek = []
          for (let ki = 0; ki < kelimeler.length; ki++) {
            const t = kelimeler[ki].replace(/⟦H\d+⟧/g, "")
            const dm = t.match(/^\[(\d+)\]$/)
            if (dm) { if (obek.length && dipnotMap[dm[1]]) for (const k of obek) arapDipnot.set(k, dipnotMap[dm[1]]); obek = []; continue }
            if (ARAP_RE.test(t)) { obek.push(ki); continue }
            if (/[\p{L}\p{N}]/u.test(t)) obek = []   // Türkçe söz öbeği bitirir; noktalama bitirmez
          }
        }
        const arapYazi = { fontSize: `${fontSize + arapBoyut}px`, ...(arapcaFont ? { fontFamily: arapcaFont } : {}) }
        // KELİME ALTINDA ANLAM öbekleri: sözün bütün kelimeleri tek parça, anlam öbeğin ortasında.
        // ki → { son, anlam } (öbek bu satırda bitmiyorsa satır sonuna kadar)
        const anlamGrup = new Map(), anlamGrupSon = new Set()
        if (altAnlamGoster && anlamHaritasi) {
          for (let ki = 0; ki < kelimeler.length; ki++) {
            const e = anlamHaritasi.get(`${si}-${ki}`)
            if (!e || !e.ilk) continue
            let j = ki
            if (!e.son) {
              // noktalama jetonlarının eşlemesi yok; aynı sözün kelimeleri arasında atlanır
              for (let k = ki + 1; k < kelimeler.length && k - ki <= 10; k++) {
                const f = anlamHaritasi.get(`${si}-${k}`)
                if (!f) continue
                if (f.kok !== e.kok) break
                j = k
                if (f.son) break
              }
            }
            anlamGrup.set(ki, { son: j, anlam: ilkAnlam(e.anlam) })
            anlamGrupSon.add(j)
            ki = j
          }
        } else if (altAnlamGoster && sozlukAnlam && (genelMod ? genelVerisi : lugatHazir)) {
          // Eşleme verisi yok (Risale dışı eser ya da Muhtelif Eserler gibi eşlenmemiş Risale kitabı):
          // lügatte bulunan kelimenin ilk anlamı altına yazılır
          for (let ki = 0; ki < kelimeler.length; ki++) {
            const t = kelimeler[ki]
            if (!t.trim() || t.includes("⟦H") || ARAP_RE.test(t) || /^\[\d+\]$/.test(t)) continue
            let a = kelimeAra(t)
            if (!a) { const k = kokBul(t); if (k && k.anlam) a = k.anlam }
            if (!a) continue
            anlamGrup.set(ki, { son: ki, anlam: ilkAnlam(a) })
            anlamGrupSon.add(ki)
          }
        }
        // "Renk" etkisi: lügat kapalıyken anlamı yazılan kelimeler lügat renginde (dokunma yok)
        const altRenkli = new Set()
        if (!lugatAktif && kelimeEtki === "renk") for (const [ki, g] of anlamGrup) for (let k = ki; k <= g.son; k++) altRenkli.add(k)
        // Anlam öbeğin altında. Öbek en az anlamın (en fazla 6,5em'lik) genişliği kadar olur:
        // kısa kelimede yan yana anlamlar üst üste binmez; uzun kelimede anlam kelime genişliğini
        // kullanır. Görünmez ölçü kopyası (yükseklik 0) yalnız bu en küçük genişliği verir.
        const anlamYazi = {
          fontSize: "0.56em", lineHeight: 1.15, padding: "0 0.3em", textAlign: "center",
          whiteSpace: "normal", overflowWrap: "normal", wordBreak: "normal", hyphens: "none",
          fontStyle: "italic", letterSpacing: 0, wordSpacing: 0,
        }
        const anlamSar = (dilim, anlam, key) => (
          <span key={key} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", verticalAlign: "baseline", maxWidth: "100%" }}>
            <span style={{ display: "block", whiteSpace: "nowrap" }}>{dilim}</span>
            <span aria-hidden="true" data-secim-disi="" style={{ display: "flex", justifyContent: "center", width: 0, minWidth: "100%", pointerEvents: "none", userSelect: "none" }}>
              <span style={{
                ...anlamYazi, marginTop: "-0.1em", flexShrink: 0, width: "100%", boxSizing: "border-box",
                color: anlamRenk || theme.accent, opacity: 0.92,
              }}>{anlam}</span>
            </span>
            <span aria-hidden="true" data-secim-disi="" style={{ ...anlamYazi, display: "block", maxWidth: "6.5em", height: 0, overflow: "hidden", visibility: "hidden", userSelect: "none" }}>{anlam}</span>
          </span>
        )
        // Arapça koşular ve anlam öbekleri sarılır; sarmalayıcının son boşluğu dışarıda kalır
        // (satır orada kırılabilsin)
        const kosuSar = (ogeler) => {
          if (!kosu.bas.size && !anlamGrup.size) return ogeler
          const n = ogeler.length
          const ic = (bas, son, kosuIci) => {
            const o = []
            for (let ki = bas; ki <= son; ki++) {
              const g = anlamGrup.get(ki)
              if (!g) { o.push(ogeler[ki]); continue }
              const gs = Math.min(g.son, son)
              o.push(anlamSar(ogeler.slice(ki, gs + 1), g.anlam, "ag" + ki))
              if (gs < son || (!kosuIci && gs < n - 1)) o.push(" ")
              ki = gs
            }
            return o
          }
          const cikti = []
          for (let ki = 0; ki < n;) {
            const e = kosu.bas.get(ki)
            if (e != null) {
              cikti.push(<span key={"ak" + ki} style={ARAP_KOSU_STIL}>{ic(ki, e, true)}</span>)
              if (e < n - 1) cikti.push(" ")
              ki = e + 1
              continue
            }
            let son = ki
            while (son + 1 < n && !kosu.bas.has(son + 1)) son++
            cikti.push(...ic(ki, son, false))
            ki = son + 1
          }
          return cikti
        }
        const pStil = {
          marginBottom: "10px", lineHeight: satirAraligi,
          letterSpacing: `${harfAraligi}px`,
          textAlign: (ortala || merkez) ? "center" : (hizalama || "left"),
          wordSpacing: `${kelimeAraligi}px`,
          cursor: vurguModu ? "text" : "default",
          // SEÇİM BOŞLUKLARI (26 Ekim 2026): kaydırma kabı userSelect "none", yalnız kelime
          // span'ları "text" idi. Aradaki sarmalayıcılar (izafet ekinin siyah kalanı, haşiyeli
          // kelimenin boşluğu) "none" kaldığı için seçim boyanırken buralar boş görünüyordu
          // (kopyalanan metin tamdı). Satırın tamamı seçilebilir; H/[n] işaretleri yine "none".
          userSelect: "text",
        }
        // Hafif mod: aynı <p> stiliyle düz metin → tam moda geçişte YÜKSEKLİK DEĞİŞMEZ
        if (hafif) {
          // Arapça kelimeler tam moddaki boyda; koşular aynı sarmalayıcıda (yükseklik tutsun)
          const sade = kelimeler.map(w => w.replace(/⟦H\d+⟧/g, ""))
          const ogeler = sade.map((w, ki) => {
            const bos = ki < sade.length - 1 && !kosu.son.has(ki) ? " " : ""
            // İşaretler ve açık kutular tam moddaki gibi (yükseklik tutsun); dokunma işleyicisi yok
            const dmH = w.match(/^\[(\d+)\]$/)
            if (dmH && dipnotMap[dmH[1]]) return <span key={ki}><DipnotNotu mod={dipnotMod} no={dmH[1]} metin={dipnotMap[dmH[1]]} theme={theme} anahtar={notAnahtari(si, ki, "d" + dmH[1])} />{bos}</span>
            const ek = kelimeler[ki].includes("⟦H")
              ? [...new Set([...kelimeler[ki].matchAll(/⟦H(\d+)⟧/g)].map(m => m[1]))].map(n => hasiyeMap[n]
                ? <HasiyeNotu key={"h" + n} mod={hasiyeMod} metin={hasiyeMap[n]} theme={theme} altAnlam={hasiyeAnlamli} etki={kelimeEtki} lugatSurum={lugatSurum} anahtar={notAnahtari(si, ki, "h" + n)} /> : null)
              : null
            if (ek) return <span key={ki}>{ARAP_RE.test(w) ? <span style={arapYazi}>{w}</span> : w}{ek}{bos}</span>
            return ARAP_RE.test(w) ? <span key={ki} style={arapYazi}>{w}{bos}</span> : w + bos
          })
          return <p key={si} data-satir={`${sayfaNo}-${si}`} style={pStil}>{kosuSar(ogeler)}</p>
        }
        // İZAFET birleşik ön-tarama: "şahsiyet-i beşeriye" gibi eşleşen kısmı işaretle.
        // rol "bas": ilk kelime (tam kırmızı); rol "ek": sonraki kelimede eşleşen ÖN kısım
        // kırmızı+tıklanabilir, kalan ek siyah. secenekler = [birleşik, (ilk), (sonraki)].
        const birlesikMap = {}
        if (lugatAktif && !anlamHaritasi) {
          const sadeleş = (w) => (w || "").replace(/⟦H\d+⟧/g, "").replace(/[.,!?;:'"()\[\]]/g, "").trim()
          const sade = kelimeler.map(sadeleş)
          for (let wi = 0; wi < sade.length - 1; wi++) {
            if (birlesikMap[wi]) continue
            const wT = sade[wi]
            if (!wT.includes("-") || ARAP_RE.test(wT)) continue
            // En UZUN izafet eşleşmesi: wi'den başlayarak 2..4 kelime; son kelimenin eki kırpılabilir
            let best = null
            for (let n = 2; n <= 4 && wi + n - 1 < sade.length; n++) {
              const parcalar = sade.slice(wi, wi + n)
              if (parcalar.some(p => !p || ARAP_RE.test(p))) break
              const son = parcalar[n - 1]
              const enFazla = Math.min(6, Math.max(0, son.length - 2))
              for (let kes = 0; kes <= enFazla; kes++) {
                const sonKirp = son.slice(0, son.length - kes)
                const aday = parcalar.slice(0, -1).concat(sonKirp).join(" ")
                const a = kelimeAra(aday), k = kavramAra(aday)
                if (a || k) { best = { n, kesim: sonKirp.length, kelime: aday, anlam: a, kavram: k }; break }
              }
            }
            if (!best) continue
            const secenekler = [{ kelime: best.kelime, anlam: best.anlam, kavram: best.kavram }]
            const iA = kelimeAra(wT), iK = kavramAra(wT)
            if (iA || iK) secenekler.push({ kelime: wT, anlam: iA, kavram: iK })
            const sonKel = sade[wi + best.n - 1]
            const lA = kelimeAra(sonKel), lK = kavramAra(sonKel)
            if (lA || lK) secenekler.push({ kelime: sonKel, anlam: lA, kavram: lK })
            for (let d = 0; d < best.n; d++) {
              const idx = wi + d
              birlesikMap[idx] = (d === best.n - 1)
                ? { rol: "ek", kesim: best.kesim, secenekler, grup: wi }
                : { rol: "tam", secenekler, grup: wi }
            }
          }
        }
        const birlesikTikla = (sec, e) => onKelimeTikla(sec[0].kelime, sec[0].anlam, sec[0].kavram, e, sec.length > 1 ? sec : null)
        return (
          <p key={si} data-satir={`${sayfaNo}-${si}`} style={pStil}>
            {kosuSar(kelimeler.map((kelime, ki) => {
              if (!kelime.trim()) return " "
              // Haşiye işaretlerini (⟦Hn⟧) ayıkla — kelimenin sonuna gömülüdür
              const hasNosRaw = []
              const temiz = kelime.replace(/⟦H(\d+)⟧/g, (_, n) => { hasNosRaw.push(n); return "" })
              const hasNos = [...new Set(hasNosRaw)]   // aynı haşiye tek işaret
              const hasHasiye = hasNos.length > 0
              const bosluk = ki < kelimeler.length - 1 && !kosu.son.has(ki) && !anlamGrupSon.has(ki) ? " " : ""
              const hasiyeEk = hasHasiye ? hasNos.map((n, hi) => (
                !hasiyeMap[n] ? null
                  : <HasiyeNotu key={"h" + hi} mod={hasiyeMod} metin={hasiyeMap[n]} theme={theme} vurguModu={vurguModu} onDipnotTikla={onDipnotTikla} anahtar={notAnahtari(si, ki, "h" + n)}
                      lugatAktif={lugatAktif} altAnlam={hasiyeAnlamli} etki={kelimeEtki} lugatRenk={lugatRenk} kavramRenk={kavramRenk}
                      onKelimeTikla={kayitModu ? undefined : onKelimeTikla} lugatSurum={lugatSurum} />
              )) : null
              // Dipnot işareti [n]: kipine göre pencere / altında / açık
              const dm = temiz.match(/^\[(\d+)\]$/)
              if (dm && dipnotMap[dm[1]]) {
                return (
                  <span key={ki}>
                    <DipnotNotu mod={dipnotMod} no={dm[1]} metin={dipnotMap[dm[1]]} onDipnotTikla={onDipnotTikla} theme={theme} anahtar={notAnahtari(si, ki, "d" + dm[1])} />
                    {hasiyeEk}{bosluk}
                  </span>
                )
              }
              if (!temiz) {   // yalnız haşiye işaretinden ibaret jeton
                return <span key={ki}>{hasiyeEk}{bosluk}</span>
              }
              const bil = birlesikMap[ki]
              // İZAFET EKİ: eşleşen ön kısım kırmızı+tıklanabilir, kalan ek siyah
              if (bil && bil.rol === "ek" && !hasHasiye) {
                const on = temiz.slice(0, bil.kesim)
                const kalan = temiz.slice(bil.kesim)
                const lgKey = `${sayfaNo}-${si}-c-${bil.grup}`   // satır+grup: benzersiz
                const ekRenk = kavramVarMi(bil.secenekler[0].kavram) ? (kavramRenk || lugatRenk) : lugatRenk
                const ekEl = (
                  <span>
                    <span className="lugat-kelime"
                      onClick={e => { if (!vurguModu && !kayitModu) { basiliYak(lgKey); birlesikTikla(bil.secenekler, e) } }}
                      style={{ color: ekRenk, cursor: vurguModu ? "text" : "pointer", userSelect: "text", ...basiliZemin(lgKey, ekRenk) }}>
                      {on}
                    </span>
                    {kalan && <span style={{ color: "inherit" }}>{kalan}</span>}
                  </span>
                )
                const ekAnlam = null
                return (
                  <span key={ki}>
                    {ekAnlam ? altAnlamli(ekAnlam, ekEl) : ekEl}
                    {hasiyeEk}{bosluk}
                  </span>
                )
              }
              const arapKelime = ARAP_RE.test(temiz)
              // EŞLEMELİ: bu kelime eşlenmiş bir sözün parçası mı (Risale)
              const es = anlamHaritasi ? anlamHaritasi.get(`${si}-${ki}`) : null
              // Haşiyeli kelimeyi lügat sayma (H + kuş tüyü ile karışmasın)
              let anlam    = anlamHaritasi ? (es ? es.anlam : null) : ((arapKelime || hasHasiye) ? null : kelimeAra(temiz))
              let kavram   = (arapKelime || hasHasiye) ? null : kavramAra(es ? es.soz : temiz)
              // İZAFET birleşiğin TAM (son olmayan) kelimeleri: tam kırmızı, tıklayınca birleşik anlam
              let secenekler = null
              if (bil && bil.rol === "tam") {
                secenekler = bil.secenekler
                if (!anlam) anlam = secenekler[0].anlam
                if (!kavram) kavram = secenekler[0].kavram
              }
              // Tam eşleşme yoksa EKLİ kelimede kökü ara (kelime bölünmeden, yalnız kök renkli).
              // Eşlemeli modda tahmin yok; sözün son kelimesinde yalnız sözün kendisi renklenir (ek değil).
              let kok = null
              if (es) {
                if (es.son && lugatAktif) {
                  const bas = (temiz.match(/^[^\p{L}]*/u) || [""])[0].length
                  const n = bas + es.uzunluk
                  if (n > 0 && n < temiz.length) kok = { son: n }
                }
              } else if (!anlamHaritasi) {
                kok = (!anlam && !kavram && !secenekler && lugatAktif && !arapKelime && !hasHasiye) ? kokBul(temiz) : null
                if (kok) { anlam = kok.anlam; kavram = kok.kavram }
              }
              const lugatliMi = (anlam || kavram || secenekler) && lugatAktif
              const arapDp = arapKelime ? arapDipnot.get(ki) : null   // Arapça öbeğin açıklaması (lügatten önce gelir)
              // Kavramı olan kelime lügatten ayrı renkte
              const kelimeRenk = kavramVarMi(kavram) ? (kavramRenk || lugatRenk) : lugatRenk
              const vurgulu  = vurgulananMi(si, ki)
              const lgKey = es ? `${sayfaNo}-e-${es.kok}` : (bil && bil.rol === "tam") ? `${sayfaNo}-${si}-c-${bil.grup}` : `${sayfaNo}-${si}-w-${ki}`
              // Birleşikte pop-up başlığı = EŞLEŞEN kısım (secenekler[0].kelime), tüm kelime değil
              const lugatArg = () => secenekler ? [secenekler[0].kelime, secenekler[0].anlam, secenekler[0].kavram, secenekler.length > 1 ? secenekler : null]
                : es ? [es.soz, anlam, kavram, null]
                : kok ? [temiz.slice(0, kok.son), anlam, kavram, null]
                : [temiz, anlam, kavram, null]
              const lugatTikla = (e) => { if (!vurguModu && !kayitModu && lugatliMi) {
                basiliYak(lgKey)
                const [k, a, kv, sc] = lugatArg()
                if (sc) onKelimeTikla(k, a, kv, e, sc)
                else onKelimeTikla(k, a, kv, e)
              } }
              const fareAcik = onKelimeFare && lugatliMi && !arapDp && !vurguModu && !kayitModu && !altAnlamGoster
              // Çok kelimeli öbekte ("Kadîr-i Rahîm") aradaki boşluk da öbeğe ait: dokununca aynı lügat
              const grupDevam = lugatliMi && ((es && !es.son) || (bil && bil.rol === "tam"))
              const kelimeEl = (
                <span
                  className={lugatliMi ? "lugat-kelime" : ""}
                  data-orta-disari={arapDp && !vurguModu ? "" : undefined}
                  data-vurgu={vurgulu ? vurgulu.id : undefined}
                  onMouseDown={e => kelimeMouseDown(si, ki, e)}
                  onMouseUp={() => kelimeMouseUp(si, ki)}
                  onMouseEnter={fareAcik ? (e) => onKelimeFare(true, ...lugatArg(), e.currentTarget) : undefined}
                  onMouseLeave={fareAcik ? () => onKelimeFare(false) : undefined}
                  onClick={arapDp
                    ? (e) => { if (!vurguModu && !kayitModu) { e.stopPropagation(); onDipnotTikla(arapDp, e) } }
                    : lugatTikla}
                  style={{
                    ...(vurgulu ? { background: vurgulu.renk } : basiliZemin(lgKey, kelimeRenk)),
                    borderRadius: vurgulu ? "2px" : "0",
                    color: arapKelime ? arapRenk : (lugatliMi && !kok ? kelimeRenk : altRenkli.has(ki) ? kelimeRenk : "inherit"),
                    borderBottom: "none",
                    cursor: vurguModu ? "text" : ((lugatliMi || arapDp) ? "pointer" : "default"),
                    padding: vurgulu ? "0 1px" : "0",
                    userSelect: "text",
                    ...(arapKelime ? arapYazi : {}),
                  }}
                >
                  {/* Boşluğu vurgulanan kelimenin içine al ki ardışık vurgular birleşsin */}
                  {kok
                    ? <><span style={{ color: kelimeRenk }}>{temiz.slice(0, kok.son)}</span>{temiz.slice(kok.son)}</>
                    : temiz}{hasHasiye ? "" : bosluk}
                </span>
              )
              return (
              <span key={ki}>
                {kelimeEl}
                {hasiyeEk}{hasHasiye ? (grupDevam && bosluk
                  ? <span onClick={lugatTikla} style={{ cursor: vurguModu ? "text" : "pointer", userSelect: "text", ...(vurgulu ? {} : basiliZemin(lgKey, kelimeRenk)) }}>{bosluk}</span>
                  : bosluk) : ""}
              </span>
            )
            }))}
          </p>
        )
      })}
    </div>
  )
}
/* Sayfa bileşeni memo'lu: okuma ekranının her durum değişikliğinde (kaydırma, arama, panel)
   yüzlerce sayfa yeniden çizilmesin. Parent işleyicileri kararlı sarmalayıcıyla verir
   (OkumaEkrani → sabit), boş vurgu listesi sabit dizi. lugatSurum: lügat verisi gelince
   yeniden çizim için. */
const MetinParcasi = memo(MetinParcasiIc)
const BOS_DIZI = []

// SEÇİLEN METNİ AYIKLA (28 Ekim 2026) — görsel oluşturmada seçilen metne sayfa numarası da karışıyordu. getSelection().toString()
// iki sayfa arasındaki ayraçtaki sayfa numarasını, dipnot [n] ve haşiye "H"
// işaretlerini de metne katıyordu. Burada yalnız okuma satırlarındaki ([data-satir])
// yazı alınır; [data-secim-disi] işaretli öğeler atlanır, satırlar boşlukla birleşir.
// Seçim okuma metninin dışındaysa (panel vb.) eski davranış: toString().
function secimMetni(sel) {
  if (!sel || !sel.rangeCount || sel.isCollapsed) return ""
  const parcalar = []
  let sonSatir = null
  for (let r = 0; r < sel.rangeCount; r++) {
    const rng = sel.getRangeAt(r)
    const kok = rng.commonAncestorContainer
    const kokEl = kok.nodeType === 1 ? kok : kok.parentElement
    if (!kokEl) continue
    const okumaIci = kokEl.closest("[data-satir]") || kokEl.querySelector("[data-satir]")
    if (!okumaIci) { parcalar.push(rng.toString()); continue }
    const al = (n) => {
      const el = n.parentElement
      if (!el || el.closest("[data-secim-disi]")) return
      const satir = el.closest("[data-satir]")
      if (!satir) return
      let bas = 0, son = n.data.length
      if (n === rng.startContainer) bas = rng.startOffset
      if (n === rng.endContainer) son = rng.endOffset
      if (son <= bas) return
      if (sonSatir && satir !== sonSatir) parcalar.push(" ")
      sonSatir = satir
      parcalar.push(n.data.slice(bas, son))
    }
    if (kok.nodeType === 3) { al(kok); continue }
    const gezgin = document.createTreeWalker(kokEl, NodeFilter.SHOW_TEXT)
    for (let n = gezgin.nextNode(); n; n = gezgin.nextNode()) {
      if (rng.intersectsNode(n)) al(n)
    }
  }
  return parcalar.join("").replace(/\s+/g, " ").trim()
}

// Dipnot işareti — tıklanınca dipnot popup'ı açar
// Dipnot işareti [n]. onTikla verilirse pencere yerine o çalışır (altında kipi: metni aç/kapat)
function DipnotSup({ no, metin, onDipnotTikla, theme, onTikla, acik }) {
  return (
    <sup
      data-secim-disi=""
      aria-expanded={onTikla ? !!acik : undefined}
      onClick={onDipnotTikla || onTikla ? (e) => { e.stopPropagation(); if (onTikla) onTikla(); else onDipnotTikla(metin, e) } : undefined}
      style={{ color: theme.accent, cursor: "pointer", fontWeight: 700, padding: "0 2px", userSelect: "none" }}
    >[{no}]</sup>
  )
}

// Haşiye işareti — "Haşiye" (Risale başlık yazısı LivaNur) + kuş tüyü. onTikla: altında kipinde aç/kapat
function HasiyeSup({ metin, onDipnotTikla, theme, vurguModu, onTikla, acik }) {
  const tiklanir = !vurguModu && (onTikla || onDipnotTikla)
  return (
    <sup
      data-secim-disi=""
      aria-expanded={onTikla ? !!acik : undefined}
      onClick={tiklanir ? (e) => { e.stopPropagation(); if (onTikla) onTikla(); else onDipnotTikla(metin, e, "HAŞİYE") } : undefined}
      title="Haşiye"
      style={{
        color: theme.accent, cursor: tiklanir ? "pointer" : "default",
        userSelect: "none", marginLeft: "0.06em", verticalAlign: "super",
        whiteSpace: "nowrap", fontWeight: 700,
      }}
    >
      <span style={{ fontSize: "1.15em", lineHeight: 0, fontFamily: "LivaNur, serif", fontWeight: 400 }}>Haşiye</span>
      <Feather size={11} style={{ verticalAlign: "middle", marginLeft: "1px" }} />
    </sup>
  )
}

/* HAŞİYE / DİPNOT KUTUSU (25 Aralık 2026): metin dallarla çevrili bir kutuda eğik yazıyla. Dallar dört
   kenara tekrarlanan SVG arka plan (ölçüm, gözlemci, ek öğe yok → çok notlu sayfada da hafif).
   Yazı metnin ~0,86'sı: boyutla birlikte büyür.
   Kipler (Okuma düzeni → Haşiye / Dipnot): "baloncuk" işaret + pencere · "altinda" işarete dokununca
   kutu açılır, sonundaki kuş tüyü küçültür · "acik" kutu baştan açık. */
const dalKenari = (renk, dikey) => {
  const r = encodeURIComponent(renk)
  const ic = `<path d='M0 5 Q5 2 10 5 T20 5 T30 5 T40 5' fill='none' stroke='${r}' stroke-width='0.8'/>`
    + `<path d='M9 4.4 q2.2 -3 4.6 -2.4 q-1.6 2.6 -4.6 2.4z M29 5.6 q2.2 3 4.6 2.4 q-1.6 -2.6 -4.6 -2.4z' fill='${r}' fill-opacity='0.75'/>`
  const svg = dikey
    ? `<svg xmlns='http://www.w3.org/2000/svg' width='10' height='40'><g transform='rotate(90 5 5)'>${ic}</g></svg>`
    : `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='10'>${ic}</svg>`
  return `url("data:image/svg+xml,${svg.replace(/"/g, "'")}")`
}
const hasiyeKutuStili = (theme) => {
  const renk = `${theme.accent}b0`
  const yatay = dalKenari(renk, false), dikey = dalKenari(renk, true)
  return {
    display: "block", position: "relative", margin: "0.45em 0 0.75em", padding: "0.85em 1.1em",
    direction: "ltr", unicodeBidi: "isolate",   // Arapça (RTL) bağlamda da soldan sağa
    fontStyle: "italic", fontSize: "0.86em", lineHeight: 1.6, whiteSpace: "pre-wrap", textIndent: 0,
    color: theme.text, borderRadius: "10px", background: `${theme.accent}0d`,
    backgroundImage: `${yatay}, ${yatay}, ${dikey}, ${dikey}`,
    backgroundRepeat: "repeat-x, repeat-x, repeat-y, repeat-y",
    backgroundPosition: "left top, left bottom, left top, right top",
    backgroundSize: "40px 10px, 40px 10px, 10px 40px, 10px 40px",
  }
}
/* KAPATINCA İŞARETE DÖNÜŞ (25 Aralık 2026): uzun kutu sonunda kapatılınca okunan yer kutunun ardındaki
   metne geçiyor, cümlenin bağlamı kayboluyordu. Kapatınca kutunun işareti (kutudan hemen önceki öğe:
   haşiye tüyü, [n] ya da Arapça kısım) ekran dışında kaldıysa ekranın üst üçte birine getirilir ve
   kısa bir parıltıyla gösterilir. */
const kaydirmaKabi = (el) => {
  for (let p = el && el.parentElement; p; p = p.parentElement) {
    const oy = getComputedStyle(p).overflowY
    if ((oy === "auto" || oy === "scroll") && p.scrollHeight > p.clientHeight + 1) return p
  }
  return null
}
const isaretOdakla = (isaret, renk) => {
  if (!isaret || !isaret.isConnected) return
  const kap = kaydirmaKabi(isaret)
  if (kap) {
    const r = isaret.getBoundingClientRect(), k = kap.getBoundingClientRect()
    if (r.top < k.top + 72 || r.bottom > k.bottom - 72) {
      kap.scrollTop += r.top - (k.top + k.height * 0.3)
      kendiKaydirdi()
    }
  }
  try {
    isaret.animate([{ backgroundColor: `${renk}55` }, { backgroundColor: `${renk}00` }], { duration: 1100, easing: "ease-out" })
  } catch { /* yoksay */ }
}
// kucult verilirse kutunun alt bitiş köşesinde küçültme düğmesi (haşiyede kuş tüyü, dipnotta yukarı ok)
function NotKutusu({ theme, kucult, KucultIkon = Feather, children }) {
  const stil = hasiyeKutuStili(theme)
  const ref = useRef(null)
  return (
    <span ref={ref} data-hasiye-kutu="" style={kucult ? { ...stil, paddingBottom: "2.3em" } : stil}>
      {children}
      {kucult && (
        <button type="button" data-secim-disi="" aria-label="Kapat" title="Kapat"
          onClick={(e) => {
            e.stopPropagation()
            const isaret = ref.current && ref.current.previousElementSibling
            kucult()
            requestAnimationFrame(() => isaretOdakla(isaret, theme.accent))
          }}
          style={{
            position: "absolute", right: "0.75em", bottom: "0.6em", width: "1.9em", height: "1.9em", padding: 0,
            display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", cursor: "pointer",
            border: `1px solid ${theme.accent}88`, background: theme.surface, color: theme.accent, fontStyle: "normal",
            boxShadow: `0 1px 3px ${theme.accent}22`,
          }}>
          <KucultIkon style={{ width: "1.05em", height: "1.05em" }} />
        </button>
      )}
    </span>
  )
}
/* AÇIK KUTULAR: hangi notun açık olduğu sayfanın dışında tutulur. Sayfa ekrandan uzaklaşıp sade
   çizime geçince ya da yeniden çizilince kutu kapanıp sayfanın boyu değişiyor, kaydırma geri
   atıyordu; artık her çizimde (sade dahil) aynı kutular açık. Kip anahtara eklenir: "açık" kipte
   kutular baştan açık (kapatılabilir), "altında" kipte baştan kapalı. */
const notDurumlari = new Map()
const useNotAcik = (anahtar, varsayilan = false) => {
  const [acik, setAcik] = useState(() => (anahtar && notDurumlari.has(anahtar)) ? notDurumlari.get(anahtar) : varsayilan)
  const degistir = (v) => {
    setAcik(v)
    if (anahtar) notDurumlari.set(anahtar, v)
  }
  return [acik, degistir]
}
// Haşiye metni: lügat açıksa ya da haşiyeler alt anlama dahilse kelimeler işlenir, değilse düz metin
function HasiyeMetni({ metin, lugatAktif, altAnlam, ...o }) {
  return (lugatAktif || altAnlam) ? <HasiyeLugatli metin={metin} lugatAktif={lugatAktif} altAnlam={altAnlam} {...o} /> : metin
}
function HasiyeNotu({ mod, metin, theme, vurguModu, onDipnotTikla, anahtar, ...o }) {
  const kutulu = mod === "acik" || mod === "altinda"
  const [acik, setAcik] = useNotAcik(anahtar && kutulu ? `${anahtar}|${mod}` : null, mod === "acik")
  if (!kutulu) return <HasiyeSup metin={metin} onDipnotTikla={onDipnotTikla} theme={theme} vurguModu={vurguModu} />
  const degistir = vurguModu ? undefined : () => setAcik(!acik)
  return (
    <>
      {mod === "acik"
        // Açık kip: işaret yalnız kuş tüyü; dokununca kapatılmış kutu yeniden açılır
        ? <span data-secim-disi="" role={degistir ? "button" : undefined} aria-label="Haşiye" aria-expanded={acik}
            onClick={degistir ? (e) => { e.stopPropagation(); degistir() } : undefined}
            style={{ color: theme.accent, marginLeft: "0.08em", whiteSpace: "nowrap", userSelect: "none", cursor: degistir ? "pointer" : undefined, borderRadius: "4px" }}>
            <Feather style={{ width: "0.95em", height: "0.95em", verticalAlign: "-0.1em" }} />
          </span>
        : <HasiyeSup metin={metin} theme={theme} vurguModu={vurguModu} acik={acik} onTikla={() => setAcik(!acik)} />}
      {acik && <NotKutusu theme={theme} kucult={() => setAcik(false)}><HasiyeMetni metin={metin} anlamRenk={theme.accent} {...o} /></NotKutusu>}
    </>
  )
}
function DipnotNotu({ mod, no, metin, theme, onDipnotTikla, anahtar }) {
  const kutulu = mod === "acik" || mod === "altinda"
  const [acik, setAcik] = useNotAcik(anahtar && kutulu ? `${anahtar}|${mod}` : null, mod === "acik")
  if (!kutulu) return <DipnotSup no={no} metin={metin} onDipnotTikla={onDipnotTikla} theme={theme} />
  return (
    <>
      <DipnotSup no={no} metin={metin} theme={theme} acik={acik} onTikla={() => setAcik(!acik)} />
      {acik && <NotKutusu theme={theme} kucult={() => setAcik(false)} KucultIkon={ChevronUp}>{metin}</NotKutusu>}
    </>
  )
}

/* HAŞİYE İÇİNDE LÜGAT (22 Aralık 2026): lügatli kelimeler renkli ve dokununca lügat açılır; alt anlam
   değil, metindeki gibi kelime içi renk (ekli kelimede yalnız kök renkli).
   25 Aralık 2026: altında/açık kipte haşiyeler kelime altında anlama dahil edilebiliyor (altAnlam);
   o zaman renk/dokunma kelime etkisine göre: lügat → renkli + dokunulur, renk → yalnız renkli, renksiz → düz. */
const HASIYE_ANLAM_YAZI = {
  display: "block", fontSize: "0.62em", lineHeight: 1.15, marginTop: "-0.1em", maxWidth: "10em", textAlign: "center",
  whiteSpace: "normal", fontStyle: "italic", letterSpacing: 0, userSelect: "none", pointerEvents: "none", opacity: 0.92,
}
function HasiyeLugatli({ metin, lugatRenk, kavramRenk, onKelimeTikla, lugatSurum, lugatAktif = true, altAnlam = false, etki = "lugat", anlamRenk }) {
  const parcalar = useMemo(() => {
    void lugatSurum                                            // lügat verisi gelince yeniden hesapla
    return String(metin || "").split(/(\s+)/).map((p) => {
      if (!p || /^\s+$/.test(p) || ARAP_RE.test(p)) return { p }
      const bas = (p.match(/^[^\p{L}]*/u) || [""])[0], son = (p.match(/[^\p{L}]*$/u) || [""])[0]
      const govde = p.slice(bas.length, p.length - son.length)
      if (govde.length < 2) return { p }
      let anlam = kelimeAra(govde), kavram = kavramAra(govde), kok = null
      if (!anlam && !kavram) { kok = kokBul(govde); if (kok) { anlam = kok.anlam; kavram = kok.kavram } }
      if (!anlam && !kavram) return { p }
      return { p, bas, son, govde, anlam, kavram, kokSon: kok ? kok.son : null }
    })
  }, [metin, lugatSurum])
  const tiklanir = lugatAktif && !!onKelimeTikla
  const renkli = lugatAktif || etki === "renk"
  return parcalar.map((x, i) => {
    if (!x.govde) return x.p
    const renk = renkli ? (kavramVarMi(x.kavram) ? (kavramRenk || lugatRenk) : lugatRenk) : undefined
    const kelime = x.kokSon ? x.govde.slice(0, x.kokSon) : x.govde
    const tikla = tiklanir ? (e) => { e.stopPropagation(); onKelimeTikla(kelime, x.anlam, x.kavram, e) } : undefined
    const kelimeEl = (
      <span className={tiklanir ? "lugat-kelime" : undefined} onClick={tikla} style={{ cursor: tiklanir ? "pointer" : undefined }}>
        {x.kokSon
          ? <><span style={{ color: renk }}>{x.govde.slice(0, x.kokSon)}</span>{x.govde.slice(x.kokSon)}</>
          : <span style={{ color: renk }}>{x.govde}</span>}
      </span>
    )
    const ilk = altAnlam && x.anlam ? ilkAnlam(x.anlam) : null
    return (
      <span key={i}>{x.bas}
        {ilk
          ? <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", verticalAlign: "baseline" }}>
              {kelimeEl}
              <span aria-hidden="true" data-secim-disi="" style={{ ...HASIYE_ANLAM_YAZI, color: anlamRenk }}>{ilk}</span>
            </span>
          : kelimeEl}
        {x.son}
      </span>
    )
  })
}

// Bir satırdaki [n] dipnot ve ⟦Hn⟧ haşiye işaretlerini tıklanır işaretlere çevirir
// Metinde TÜM ayet atıflarını bul: "<Sûre adı> Sûresi, <sure>:<ayet>" (İsrâ Sûresi, 17:44;
// bk. Yunus Sûresi, 10:108; Beled Sûresi, 90:10). "Sûresi" büyük/küçük duyarsız aranır.
// → [{ ad, sureNo, ayetNo }] (tekrarsız). Navigasyon rakamlarla (sure:ayet) yapılır.
function ayetAtiflari(text) {
  if (!text) return []
  const re = /([A-Za-zÇĞİÖŞÜçğıöşüâîûôêÂÎÛ'’.\-]+)\s+s[uû]res[iî]\s*[,:]?\s*(\d{1,3})\s*[:：]\s*(\d{1,3})/gi
  const gorulen = new Set(), sonuc = []
  let m
  while ((m = re.exec(text)) !== null) {
    const sureNo = +m[2], ayetNo = +m[3]
    if (sureNo < 1 || sureNo > 114 || ayetNo < 1) continue
    const k = `${sureNo}:${ayetNo}`
    if (gorulen.has(k)) continue
    gorulen.add(k)
    sonuc.push({ ad: (m[1] || "").replace(/[.\-]+$/g, "").trim(), sureNo, ayetNo })
  }
  return sonuc
}
// Lügat/kavram popup'unun tüm metnini birleştir (atıf taraması için)
function popupMetni(p) {
  if (!p) return ""
  let t = (p.anlam || "")
  const ekle = (arr) => (arr || []).forEach(kv => { t += " " + (kv.aciklama || "") + " " + ((kv.kaynaklar || []).join(" ")) })
  ekle(p.kavram)
  ;(p.secenekler || []).forEach(s => { t += " " + (s.anlam || ""); ekle(s.kavram) })
  return t
}

/* TAMAMEN ARAPÇA SATIRDA DİPNOT — altında / açık kip (25 Aralık 2026): bu satırlar kelime kelime değil
   ayrı çiziliyor. Satır işaretlerden bölünür: her Arapça kısım kendi [n] işaretiyle ortalı bir satır,
   kutusu hemen altında (soldan sağa); sonraki Arapça kısım kutudan sonra gelir. Altında kipte kısma
   ya da işarete dokunmak o kısmın kutusunu açıp kapatır; açık kipte kutular baştan açık. */
function ArapNotKismi({ mod, no, metin, dipnotMap, hasiyeMap, theme, anahtar, pStil, onDipnotTikla, vurguModu, son }) {
  const [acik, setAcik] = useNotAcik(no ? `${anahtar}-${no}|${mod}` : null, mod === "acik")
  const degistir = no && !vurguModu ? () => setAcik(!acik) : null
  return (
    <>
      <p onClick={degistir ? (e) => { e.stopPropagation(); degistir() } : undefined}
        data-orta-disari={degistir ? "" : undefined}
        style={{ ...pStil, marginBottom: son ? pStil.marginBottom : "2px", cursor: degistir ? "pointer" : undefined }}>
        {renderMarkerli(metin, dipnotMap, onDipnotTikla, theme, hasiyeMap,
          (n, i) => <DipnotSup key={i} no={n} metin={dipnotMap[n]} theme={theme} acik={acik} onTikla={degistir || undefined} />)}
      </p>
      {no && acik && (
        <NotKutusu theme={theme} kucult={() => setAcik(false)} KucultIkon={ChevronUp}>
          <span style={{ display: "block", textAlign: "left" }}>{dipnotMap[no]}</span>
        </NotKutusu>
      )}
    </>
  )
}
function ArapNotluSatir({ metin, pOzellik, ...o }) {
  // "metin [1] metin [2] kalan" → [{ metin: "metin [1]", no: "1" }, …, { metin: "kalan", no: null }]
  const kisimlar = []
  let bas = 0
  for (const m of metin.matchAll(/\[\s*(\d+)\s*\]/g)) {
    if (!o.dipnotMap[m[1]]) continue
    const son = m.index + m[0].length
    kisimlar.push({ metin: metin.slice(bas, son), no: m[1] })
    bas = son
  }
  const kalan = metin.slice(bas)
  if (kalan.trim()) kisimlar.push({ metin: kalan, no: null })
  return (
    <div {...pOzellik}>
      {kisimlar.map((k, i) => (
        <ArapNotKismi key={i} {...o} no={k.no} metin={k.metin.trim()} son={i === kisimlar.length - 1} />
      ))}
    </div>
  )
}

function renderMarkerli(text, dipnotMap, onDipnotTikla, theme, hasiyeMap = {}, dipnotIsaret = null) {
  const parcalar = text.split(/(\[\s*\d+\s*\]|⟦H\d+⟧)/g)
  return parcalar.map((p, i) => {
    const m = p.match(/^\[\s*(\d+)\s*\]$/)
    if (m && dipnotMap[m[1]]) {
      if (dipnotIsaret) return dipnotIsaret(m[1], i)
      return <DipnotSup key={i} no={m[1]} metin={dipnotMap[m[1]]} onDipnotTikla={onDipnotTikla} theme={theme} />
    }
    const h = p.match(/^⟦H(\d+)⟧$/)
    if (h) {
      return hasiyeMap[h[1]]
        ? <HasiyeSup key={i} metin={hasiyeMap[h[1]]} onDipnotTikla={onDipnotTikla} theme={theme} />
        : null
    }
    // kfgqpc'nin ◉ çizdiği işaretleri ve Fars/Osmanlı harfli kelimeleri MeQuran'dan çiz
    // (font onarıldı; metin tek fontla çizilir. Detay: KF_FARS / arapParcaRender).
    return arapParcaRender(p, i)
  })
}

// Çift onaylı silme butonu
function OnayliSil({ label, onConfirm, theme }) {
  const [onay, setOnay] = useState(false)
  useEffect(() => {
    if (!onay) return
    const t = setTimeout(() => setOnay(false), 3000)
    return () => clearTimeout(t)
  }, [onay])
  return (
    <button
      onClick={() => { if (onay) { onConfirm(); setOnay(false) } else setOnay(true) }}
      style={{
        width: "100%", marginBottom: "10px", padding: "8px", borderRadius: "8px",
        background: onay ? "#c0392b" : `${theme.accent}12`,
        color: onay ? "#fff" : theme.accent,
        border: `1px solid ${onay ? "#c0392b" : theme.border}`,
        cursor: "pointer", fontSize: "12px",
        display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
      }}>
      <X size={13} /> {onay ? "Emin misin? Tekrar dokun" : label}
    </button>
  )
}

/* ARAMA GİRDİSİ — yazılan değer kendi bileşeninde tutulur, okuma ekranına kısa bir duraksamadan
   sonra (YAZMA_BEKLE) iletilir: her harfte bütün ekran yeniden çizilip eserin tamamı
   taranmasın, klavye takılmasın. Dışarıdan değer değişirse (temizle) girdi de güncellenir. */
const YAZMA_BEKLE = 300
function AramaGirdisi({ deger, onDegis, ...geri }) {
  const [yerel, setYerel] = useState(deger)
  const gonderilen = useRef(deger)
  useEffect(() => {
    if (deger !== gonderilen.current) { gonderilen.current = deger; setYerel(deger) }
  }, [deger])
  useEffect(() => {
    if (yerel === gonderilen.current) return
    const t = setTimeout(() => { gonderilen.current = yerel; onDegis(yerel) }, YAZMA_BEKLE)
    return () => clearTimeout(t)
  }, [yerel])   // eslint-disable-line react-hooks/exhaustive-deps
  // TEMİZLE (12 Aralık 2026): kutunun içinde, yazı varken görünür; yazılanın tamamı silinir.
  // Eski çarpı kutunun dışında küçük kalıyor, dar panelde görünmüyordu.
  const inputRef = useRef(null)
  const { style, ...kalan } = geri
  const temizle = () => {
    setYerel(""); gonderilen.current = ""; onDegis("")
    try { inputRef.current && inputRef.current.focus() } catch { /* yoksay */ }
  }
  return (
    <span style={{ position: "relative", display: "flex", flex: (style && style.flex) || 1, minWidth: 0 }}>
      <input ref={inputRef} value={yerel} onChange={e => setYerel(e.target.value)} autoFocus {...kalan}
        style={{ ...style, flex: 1, minWidth: 0, width: "100%", boxSizing: "border-box", paddingRight: "32px" }} />
      {yerel && (
        <button type="button" onClick={temizle} aria-label="Yazılanı sil" title="Yazılanı sil"
          style={{
            position: "absolute", right: "3px", top: "50%", transform: "translateY(-50%)",
            width: "26px", height: "26px", borderRadius: "50%", padding: 0, border: "none",
            display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
            background: "transparent", color: (style && style.color) || "inherit", opacity: 0.6,
          }}>
          <X size={16} />
        </button>
      )}
    </span>
  )
}

// Sayfa aralığı listesine [a, b] ekle (sıralı, birleşik). Zaten kapsanıyorsa aynı liste döner.
function aralikEkle(liste, a, b) {
  if (liste.some(([x, y]) => a >= x && b <= y)) return liste
  const sirali = [...liste, [a, b]].sort((p, q) => p[0] - q[0])
  const sonuc = []
  for (const [x, y] of sirali) {
    const son = sonuc[sonuc.length - 1]
    if (son && x <= son[1] + 1) son[1] = Math.max(son[1], y)
    else sonuc.push([x, y])
  }
  return sonuc
}
// Fihrist kayıtları sayfaya göre sıralı (kısım bilgisi için; dizi başına bir kez)
const KISIM_ONBELLEK = new WeakMap()
function kisimSiralaOnbellekli(icindekiler) {
  if (!Array.isArray(icindekiler)) return []
  let l = KISIM_ONBELLEK.get(icindekiler)
  if (!l) {
    l = icindekiler.map((b, i) => ({ b, i, s: Number(b && b.sayfa) }))
      .filter(x => x.b && Number.isFinite(x.s) && x.s > 0)
      .sort((x, y) => x.s - y.s || x.i - y.i)
    KISIM_ONBELLEK.set(icindekiler, l)
  }
  return l
}
// Açılan eser metni oturum boyunca bellekte (aynı esere dönüşte yeniden indirilip ayrıştırılmaz)
const METIN_BELLEK = new Map()
function bellegeKoy(anahtar, veri) {
  METIN_BELLEK.set(anahtar, veri)
  if (METIN_BELLEK.size > 3) METIN_BELLEK.delete(METIN_BELLEK.keys().next().value)
  return veri
}
function metinAl(dosya) {
  if (METIN_BELLEK.has(dosya)) return Promise.resolve(METIN_BELLEK.get(dosya))
  return fetch(`/kitap-metin/${dosya}`)
    .then(r => r.text())
    .then(t => {
      // Bazı kaynak metinlerde Arapça, ÖNCEDEN-BİÇİMLENMİŞ harflerle (Arabic Presentation
      // Forms U+FB50–FDFF / U+FE70–FEFF) kaydedilmiş. kfgqpc bu glyph'leri içermiyor →
      // sistem fontuna düşüp harf bağını kırıyor ("ufak atlamalar"). Bu karakterleri NFKC ile
      // TABAN Arapça harflere çeviriyoruz → kfgqpc kendi OpenType şekillendirmesiyle doğru bağlar
      // (mushaftaki gibi). Yalnız presentation-form dizileri dokunulur; Latin/işaretler etkilenmez.
      const norm = t.replace(/[\uFB50-\uFDFF\uFE70-\uFEFF]+/g, m => m.normalize("NFKC"))
      return bellegeKoy(dosya, JSON.parse(norm))
    })
}
const fihristDosyasi = (dosya) => fetch(`/bolumler/${dosya.replace(/-metin\.json$/, "-icindekiler.json")}`)
  .then(r => r.ok ? r.json() : null)
  .then(d => Array.isArray(d) ? d : null)
// Küçük eserler (data/kucukEserler.js): kaynak eserler alınır, bölümler birleştirilir
const kaynaklariAl = (parcalar, al) => Promise.all(derlemeKaynaklari(parcalar).map(e =>
  al(kitaplar.find(k => k.id === e).dosya).then(v => [e, v]))).then(Object.fromEntries)
// Risale kategorisindeki eserler (kendi lügati ve eşlemeli anlamlarıyla)
const RISALE_KITAPLAR = new Set((() => {
  const k = kategoriler.find(x => x.id === "risale")
  return k ? (k.alimler || []).flatMap(a => a.altKategoriler ? a.altKategoriler.flatMap(alt => alt.kitaplar || []) : (a.kitaplar || [])).map(x => x.id) : []
})())

// Sadece görünürken içerik render eden pencereleme sarmalayıcısı
// Sayfa bloğu: görünürken TAM, ulaşılan en derin noktanın üstündeyse (hafifGoster)
// HAFİF (aynı yükseklik) render eder; yalnız alttaki ulaşılmamış sayfalar tahmini
// yer-tutucu olur. Böylece yukarı kaydırırken üstteki sayfalar hep gerçek
// yükseklikte → hiç sıçrama olmaz (iOS'ta native anchoring olmasa bile).
/* ÖNDEN ÇİZİM (12 Aralık 2026): yeni sayfanın boş gelip sonra dolması durumu ile karşılaştık.
   IO kökü verilmediği için kök tarayıcı penceresiydi; kaydırma kabı sayfayı kendi sınırında
   kırptığından rootMargin hiç işlemiyor, sayfa ancak ekrana girince çiziliyordu. Kök artık kaydırma
   kabı (kokRef). Ayrıca iOS hızlı fırlatmada IO bildirimlerini geciktirdiği için okunan sayfanın
   iki yanındaki sayfalar `zorla` ile kaydırma konumundan da çizdiriliyor (KuranOkuma'daki gibi).
   Gözlem yalnız okunan yerin yakınındaki sayfalarda (`izle`): her sayfaya ayrı gözcü kurulunca
   (~1000 eser sayfası) kesişim hesabı kaydırmanın en pahalı işi oluyordu (ölçümde ~1,4 sn). */
function SayfaBlok({ minHeight, kesin = false, margin = "2200px 0px", hafifGoster, render, kokRef, zorla = false, izle = true }) {
  const ref = useRef(null)
  const [gorunur, setGorunur] = useState(false)
  useEffect(() => { if (zorla && !gorunur) setGorunur(true) }, [zorla, gorunur])
  useEffect(() => {
    if (gorunur || !izle) return
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setGorunur(true); io.disconnect() } },
      { root: (kokRef && kokRef.current) || null, rootMargin: margin }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [gorunur, izle])   // eslint-disable-line react-hooks/exhaustive-deps
  const mod = (gorunur || zorla) ? "tam" : (hafifGoster ? "hafif" : null)
  // Yer tutucu işaretli: ölçülen kesin yükseklik doğrudan buna yazılır (KESİN SAYFA YÜKSEKLİĞİ)
  return (
    // flow-root: içerikteki ilk/son kenar boşlukları kutunun içinde kalır → ölçülen yükseklik çizilen
    // sayfanınkiyle birebir (boşluklar dışarı taşınca sayfa başına birkaç px kayma oluyordu)
    // content-visibility: ekrandan uzak çizilmiş sayfanın yerleşimi ve boyaması atlanır (kelime altı
    // anlamlarla sayfalar ağırlaşıyor). Yalnız boyu ÖLÇÜLMÜŞ sayfada: ekran dışında çizilip hiç
    // gösterilmemiş sayfa yedek boyla durur, tahmin yanlışsa görünürken kayardı
    <div ref={ref} data-sayfa-blok="" data-yer-tutucu={mod ? undefined : ""} style={{ display: "flow-root", minHeight: mod ? undefined : `${minHeight}px`,
      ...(mod && kesin ? { contentVisibility: "auto", containIntrinsicSize: `auto ${minHeight}px` } : null) }}>
      {mod ? render(mod) : null}
    </div>
  )
}
/* Görünmez ölçü kutusu (KESİN SAYFA YÜKSEKLİĞİ): kendi durumu olan küçük bileşen — okuma ekranı
   her ölçümde yeniden çizilmesin. Verilen sayfalar çizilir, yükseklikleri boyamadan önce okunur,
   kutu hemen boşaltılır. */
function OlcuKutusu({ apiRef, en, ciz }) {
  const [grup, setGrup] = useState(null)
  const kutuRef = useRef(null)
  const bekleyen = useRef(null)
  apiRef.current = (g) => new Promise((coz) => { bekleyen.current = coz; setGrup(g) })
  useLayoutEffect(() => {
    if (!grup) return
    const sonuc = {}
    const kutu = kutuRef.current
    // Kesirli yükseklik: tamsayıya yuvarlanınca sayfa başına ±1 px birikiyordu
    if (kutu) for (const c of kutu.children) sonuc[c.getAttribute("data-olc")] = Math.round(c.getBoundingClientRect().height * 100) / 100
    setGrup(null)
    const coz = bekleyen.current
    bekleyen.current = null
    if (coz) coz(sonuc)
  }, [grup])
  if (!grup || !en) return null
  return (
    <div ref={kutuRef} aria-hidden="true" style={{ position: "fixed", left: "-20000px", top: 0, width: `${en}px`, visibility: "hidden", pointerEvents: "none", contain: "layout style" }}>
      {grup.map(g => <div key={g.sayfa} data-olc={g.sayfa} style={{ display: "flow-root" }}>{ciz(g)}</div>)}
    </div>
  )
}

// ════════════════════════════════════════════════════════════════
// FONT SEÇİCİ
// ════════════════════════════════════════════════════════════════

/* YAZI TİPİ SEÇİCİ — LİSTE YERİNDE AÇILIR (26 Ekim 2026)
   Yatay düzende yazı tipi listesi tam kaydırılamıyordu.
   NEDEN: liste düğmenin ÜSTÜNE doğru (position: absolute; bottom: 100%) açılıyor,
   arkasına da ekranı kaplayan görünmez bir kapatma katmanı konuyordu.
     1) Kaydırılan panelin TEPESİNDEN taşan kısım kaydırma alanına girmez (tarayıcı
        yukarı taşmayı kaydırmaz) → alçak yatay ekranda listenin başı kesik kalıyordu.
     2) Kapatma katmanı panelin üstünde durduğu için liste açıkken parmak panele
        değil katmana değiyordu → panel hiç kaydırılamıyordu.
   ŞİMDİ: liste düğmenin ALTINDA, akışın içinde açılıyor (panelin kendi kaydırması
   yetiyor), kapatma katmanı yok; açılınca görünür alana kaydırılıyor. Düğmeye
   yeniden dokununca ya da bir yazı tipi seçilince kapanır. */
function FontSecici({ grupId, grup, seciliFontId, onSecim, theme }) {
  const [acik, setAcik] = useState(false)
  const listeRef = useRef(null)
  const secili = grup.fontlar.find(f => f.id === seciliFontId) || null
  useEffect(() => {
    if (!acik || !listeRef.current) return
    const t = setTimeout(() => {
      try { listeRef.current && listeRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" }) } catch { /* yoksay */ }
    }, 30)
    return () => clearTimeout(t)
  }, [acik])

  return (
    <div style={{ marginBottom: "10px" }}>
      <div style={{ fontSize: "11px", color: theme.textSecondary, marginBottom: "4px", letterSpacing: "1px" }}>
        {grup.label.toUpperCase()}
      </div>
      <button
        onClick={() => setAcik(!acik)}
        aria-expanded={acik}
        style={{
          width: "100%", display: "flex", alignItems: "center",
          justifyContent: "space-between", padding: "8px 12px", borderRadius: "8px",
          border: `1px solid ${secili ? theme.accent : theme.border}`,
          background: secili ? `${theme.accent}10` : theme.background,
          color: theme.text, cursor: "pointer", fontSize: "13px",
        }}
      >
        <span style={{ fontFamily: secili?.style, color: acik ? theme.accent : undefined }}>{secili ? secili.label : "—"}</span>
        <ChevronDown className="vk-cok" data-acik={acik ? "1" : "0"} size={13} color={acik ? theme.accent : theme.textSecondary} style={{ transition: "transform 0.2s", transform: acik ? "rotate(180deg)" : "none" }} />
      </button>

      {acik && (
        <div ref={listeRef} style={{
          marginTop: "4px",
          background: theme.surface, border: `1px solid ${theme.border}`,
          borderRadius: "10px", overflow: "hidden",
          boxShadow: "0 2px 10px rgba(0,0,0,0.10)",
        }}>
          {secili && (
            <button
              onClick={() => { onSecim(grupId, null); setAcik(false) }}
              style={{
                width: "100%", padding: "8px 12px", textAlign: "left", fontSize: "12px",
                color: theme.textSecondary, background: "transparent", border: "none",
                cursor: "pointer", borderBottom: `1px solid ${theme.border}`,
              }}
            >
              — Seçimi kaldır
            </button>
          )}
          {grup.fontlar.map((font, i) => (
            <button
              key={font.id}
              onClick={() => { onSecim(grupId, font.id); setAcik(false) }}
              style={{
                width: "100%", display: "flex", alignItems: "center",
                justifyContent: "space-between", padding: "10px 12px",
                background: seciliFontId === font.id ? `${theme.accent}15` : "transparent",
                border: "none", cursor: "pointer",
                borderBottom: i < grup.fontlar.length - 1 ? `1px solid ${theme.border}` : "none", ...secimCerceve(theme, seciliFontId === font.id),
}}
            ><SecimSusu sec={seciliFontId === font.id} theme={theme} dal={false} />
              <span style={{ fontSize: "13px", color: theme.text }}>{font.label}</span>
              <span style={{ fontSize: "15px", fontFamily: font.style, color: theme.textSecondary, fontStyle: "italic" }}>
                Elif بسم
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}


/* ════════════════════════════════════════════════════════════════════════════
   GİDİŞ PAYI — ORTAM ORTAM AYRI (ELLE AYARLANACAK TEK YER)
   ════════════════════════════════════════════════════════════════════════════
   "Pay" = gidilen hedefin, kaydırma alanının ÜSTÜNDEN kaç piksel aşağıda duracağı.
   SAYI BÜYÜRSE hedef ekranda AŞAĞI iner, küçülürse YUKARI çıkar.
   Mobilde hedef çok yukarıda karşılanıyorsa → sayıyı BÜYÜT.

   NİÇİN ORTAM ORTAM AYRI — üç ortamda ekranın üstü farklı şeyle doludur:
     • PWA (ana ekrana eklenmiş): iOS'ta durum çubuğu (saat/pil) İÇERİĞİN ÜSTÜNE
       biner. Bar ALTTAYSA üstte "hiçbir şey yok" sanılır, oysa saat oradadır.
       En çok pay bu duruma gerekir.
     • Mobil tarayıcı (Safari/Chrome sekmesi): adres çubuğu görüntü alanının
       DIŞINDA, üstte. İçeriğin üstü temiz → daha az pay yeter.
     • Web (masaüstü): tarayıcı çerçevesi ayrı; en az pay.
   Bar ÜSTTEYSE barın ÖLÇÜLEN yüksekliği (barYuk) ayrıca eklenir; buradaki sayı
   barın üstüne binen EK paydır, bar yüksekliğini tekrar yazma.

   İKİ AYRI TABLO:
     KAYIT_PAYI     → "kayda git" (efektli ayraç ile karşılayan gidiş)
     ALTBASLIK_PAYI → İçindekiler'deki ALT başlıklar (satır vurgusuyla karşılayan gidiş)
   Ana başlıklar ayrı bir yoldan (odak çizgisi + elemanaGit) gidiyor; onlar
   elemanaGit içindeki ölçülü hizalamayı kullanır.
   ════════════════════════════════════════════════════════════════════════════ */
// KAYIT_PAYI ve ALTBASLIK_PAYI aşağıda (perde ve çentik ayarlarından sonra); değerler elle denenip oturtulan son hâl.
/* ════════════════════════════════════════════════════════════════════════════
   ÜST SOLMA PERDESİ — TEK AYAR NOKTASI
   ════════════════════════════════════════════════════════════════════════════
   Ne işe yarıyor: yukarı kayan satır ekranın üst kenarında KESİLEREK bitmesin,
   arka plana eriyerek bitsin. iOS'ta bar altta olduğunda metin durum çubuğunun
   (saatin) altına kadar çıkıyor; perde oradaki çakışmayı yumuşatıyor.

   ⚠ ŞART: saatin altında da yazılar görülebilmeli — yani perde
   ÖRTMEYECEK, yalnız yumuşatacak. Bu yüzden değerler BİLEREK düşük.
   Bu sayı bir kez 1.0 (tam kapatıyordu) ve 0.55 denendi, ikisi de fazla mat
   bulundu; sonra perde tümden kaldırıldı ve şimdi hafif hâliyle geri geliyor.

   NİÇİN DEĞERLER BİR KEZ DAHA DÜŞTÜ (bulanıklık fazla kaçmıştı):
   0.34 ölçülürken içerik durum çubuğunun ALTINDAN başlıyordu, yani bant yalnız
   tek satırlık ~34px'ti. `black-translucent` ile içerik artık saatin altına
   uzanıyor ve banda `env(safe-area-inset-top)` (iPhone'da ~59px) EKLENİYOR →
   aynı katsayılarla perde ~34px'ten ~93px'e, yani ÜÇ KATINA çıktı. Kapatılan
   alan üçe katlanınca aynı koyuluk "çok fazla" göründü.

   PERDE_KOYULUK : en üstteki (%0) örtme gücü. 0 = perde yok, 1 = tamamen kapatır.
   PERDE_ORTA    : ara noktadaki güç — KOYULUK'tan küçük olmalı.
   PERDE_ORTA_YERI : ara noktanın bandın neresinde olduğu (%). KÜÇÜLT = perde
                   daha çabuk incelir, üst kısım daha çok görünür.
   PERDE_BITIS   : perdenin tamamen bittiği nokta (%). 100 yerine küçük bir sayı,
                   bandın ALT yarısını büsbütün temiz bırakır.
   PERDE_YUKSEKLIK : bandın yüksekliği = satır yüksekliği × bu çarpan
                   (+ bar alttayken çentik payı).
   ⚠ İKİ DOSYADA AYNI OLMALI: KuranOkuma.jsx'te de aynı beş sabit var.
   ════════════════════════════════════════════════════════════════════════════ */
/* ⚠ ÖLÇÜMLE BULUNDU — PERDE VARSAYILAN OLARAK KAPALI (PERDE_YUKSEKLIK = 0).
   Telefonda teşhis cetveliyle ölçüldü: iOS, ana ekrandan açılan uygulamada
   ekranın üst ~90 CSS px'ine KENDİ soluklaştırma perdesini çiziyor ve bu perde
   sayfanın çizebildiği HER ŞEYİN üstünde duruyor (zIndex 9998'lik teşhis
   cetvelimiz bile onun altında kaldı). Aynı kırmızı çizgilerin ölçülen gücü:
       css y=0..60 → %20-27 · y=80 → %58-64 · y=100+ → %100
   Bar ÜSTTEYKEN (bizim perdemiz hiç çizilmiyor) ve bar ALTTAYKEN eğri BİREBİR
   aynı çıktı → soluklaştıran şey bizim perdemiz DEĞİL, iOS.
   Yani perdenin yapmak istediği işi iOS zaten fazlasıyla yapıyor; bizimki
   üstüne binip "fazla soluk" şikâyetini doğuruyordu. İstenirse PERDE_YUKSEKLIK
   0.5-0.7 arası bir değerle geri açılabilir. */
/* ── ÜST ÇENTİK EK PAYI — TEK AYAR NOKTASI ──────────────────────────────────
   `env(safe-area-inset-top)` cihazın bildirdiği çentik payıdır; içerik tam o
   çizgide başlar ve görsel olarak saate "yapışık" durur. Saatle bar arasında birkaç piksel nefes payı amaçlandı; bu sayı o pay:
     BÜYÜT → bar ve içindekiler AŞAĞI iner · KÜÇÜLT → yukarı çıkar · 0 → eski hâl
   Çentiksiz cihazlarda env() 0 döner; orada da bu pay kadar boşluk kalır, o
   yüzden abartılmamalı.
   ⚠ ÜÇ DOSYADA AYNI OLMALI: Navbar.jsx · KuranOkuma.jsx · OkumaEkrani.jsx
   ───────────────────────────────────────────────────────────────────────── */
const UST_CENTIK_EK = 6

const PERDE_KOYULUK    = 0.22
const PERDE_ORTA       = 0.06
const PERDE_ORTA_YERI  = 28
const PERDE_BITIS      = 70
const PERDE_YUKSEKLIK  = 0     // 0 = perde yok (yukarıdaki nota bak)
const PERDE_MASKESI = `linear-gradient(to bottom, rgba(0,0,0,${PERDE_KOYULUK}) 0%, rgba(0,0,0,${PERDE_ORTA}) ${PERDE_ORTA_YERI}%, transparent ${PERDE_BITIS}%)`

const KAYIT_PAYI = {
  pwaUstBar:   32,   // ana ekran uygulaması, bar üstte: ayraç barın altından bu kadar aşağıda karşılanır (bar boyu ayrıca eklenir)
  mobilUstBar: 32,   // mobil tarayıcı, bar üstte: ayracın barın altındaki payı
  webUstBar:   31,   // masaüstü tarayıcı, bar üstte: ayracın barın altındaki payı
  pwaAltBar:   95,   // ana ekran uygulaması, bar altta: saat ve pil içeriğin üstüne bindiği için en büyük pay
  mobilAltBar: 32,   // mobil tarayıcı, bar altta: adres çubuğu görüntü dışında, az pay yeter
  webAltBar:   31,   // masaüstü tarayıcı, bar altta: üstte engel yok, en az pay
}
// ALTBASLIK_PAYI — İçindekiler'deki ALT başlıklara ve lâhikalardaki "- 12 -" gibi rakamla
// bulunan mektup ayraçlarına gidiş: hedef satırın kaydırma alanının üstünden kaç px aşağıda
// vurgulanacağı. Ana başlıklar bundan ayrı, kendi ölçülü hizalamasını kullanır.
// Değerler elle denenip oturtulan son hâl.
const ALTBASLIK_PAYI = {
  pwaUstBar:   64,   // ana ekran uygulaması, bar üstte: başlık satırı barın altından bu kadar aşağıda vurgulanır
  mobilUstBar: 10,   // mobil tarayıcı, bar üstte: başlık satırının barın altındaki payı
  webUstBar:   10,   // masaüstü tarayıcı, bar üstte: başlık satırının barın altındaki payı
  pwaAltBar:   70,   // ana ekran uygulaması, bar altta: saatin altında kalmasın diye büyük pay
  mobilAltBar: 10,   // mobil tarayıcı, bar altta: üst temiz, az pay
  webAltBar:   10,   // masaüstü tarayıcı, bar altta: en az pay
}


// ════════════════════════════════════════════════════════════════
// ANA BİLEŞEN
// ════════════════════════════════════════════════════════════════


// Külliyat fihristinden başka esere geçilince ekran sıfırdan kurulur (kütüphaneden açılmış gibi)
export default function OkumaEkrani() {
  const { id } = useParams()
  return <EserEkrani key={id} id={id} />
}

function EserEkrani({ id }) {
const navigate = useNavigate()
const {
  theme, currentTheme, setCurrentTheme,
  lugatActive, setLugatActive,
  isaretler, isaret_ekle, isaret_sil,
  customTheme, ozelTemaKaydet,
  temaRenkYaz, temaTabanRengi,
} = useApp()

// ── Kitap
const [kitapMetni, setKitapMetni] = useState([])
const [yukleniyor, setYukleniyor] = useState(true)
const kitap = kitaplar.find(k => k.id === id)
// Lügat bu eserde kapalı (ör. dua mecmuaları: kitaplar.js → lugatYok)
const lugatYok = !!(kitap && kitap.lugatYok)
const lugatEtkin = lugatActive && !lugatYok
// Risale kategorisi dışındaki eserler genel (Osmanlıca→Türkçe) lügati kullanır
const genelLugat = !RISALE_KITAPLAR.has(id)
if (genelMod !== genelLugat) { genelMod = genelLugat; KOK_ONBELLEK.clear() }   // sayfalar çizilmeden önce
const [lugatSurum, setLugatSurum] = useState(lugatHazir ? 1 : 0)
const [genelHazir, setGenelHazir] = useState(!!genelVerisi)
// Bu eserin özel adları (sayfalar çizilmeden önce, metin değişince bir kez)
useMemo(() => {
  ozelAdKume = genelLugat && kitapMetni.length ? ozelAdlariBul(kitapMetni) : new Set()
  KOK_ONBELLEK.clear()
}, [genelLugat, kitapMetni])
useEffect(() => {
  if (!genelLugat || genelVerisi) return
  let iptal = false
  genelLugatYukle().then(() => { if (!iptal && genelVerisi) { setGenelHazir(true); setLugatSurum(v => v + 1) } })
  return () => { iptal = true }
}, [genelLugat])   // eslint-disable-line react-hooks/exhaustive-deps
// EŞLEMELİ LÜGAT + KELİME ALTINDA ANLAM (Risale) — veri lügat ya da alt anlam açıkken yüklenir;
// yüklenince lügat bu eşlemeden çalışır (sözlükten kök tahmini yapılmaz)
const anlamVar = RISALE_ANLAM.has(id) || !!kitap?.parcalar
const altAnlamAcik = useAltAnlam()
const hoverDestek = useHoverDestek()
const hoverAcikRef = useRef(false)
const hoverZaman = useHoverZamanlayici({
  ac: (kelime, anlam, kavram, secenekler, el) => {
    if (!hoverAcikRef.current || !el?.isConnected) return
    setPopupKavramAcik(false)
    setPopup(p => (p && !p.hover) ? p : { ...lugatPopupVerisi(kelime, anlam, kavram, el, secenekler), hover: true })
  },
  kapat: () => setPopup(p => (p && p.hover) ? null : p),
})
// KELİME ETKİSİ (data/risaleAnlam.js): kelime altında anlam açıkken lügat anahtarı bu seçime bağlı.
// Açılışta ve anlam açılınca lügat seçime eşitlenir; menüdeki lügat anahtarı da seçimi günceller.
const kelimeEtki = useKelimeEtki()
const kelimeEtkiRef = useRef(kelimeEtki)
kelimeEtkiRef.current = kelimeEtki
useEffect(() => { if (altAnlamAcik && !lugatYok) setLugatActive(kelimeEtkiRef.current === "lugat") }, [altAnlamAcik, lugatYok])   // eslint-disable-line react-hooks/exhaustive-deps
const lugatDegistir = (v) => { setLugatActive(v); if (altAnlamAcik) kelimeEtkiYaz(v ? "lugat" : etkiRenkTercihi()) }
const kelimeEtkiSec = (v) => { kelimeEtkiYaz(v); setLugatActive(v === "lugat") }
const sayfaEtki = lugatEtkin ? "lugat" : kelimeEtki
const okunanGorunum = useOkunanGorunum()   // vurgu dallarının salınımı mushaftaki ayarla aynı
const anlamGerek = anlamVar && (altAnlamAcik || lugatEtkin)
hoverAcikRef.current = hoverDestek && lugatEtkin && !altAnlamAcik
const [anlamVeri, setAnlamVeri] = useState(null)
const [anlamHata, setAnlamHata] = useState(false)
useEffect(() => {
  if (!anlamGerek) return
  let iptal = false
  setAnlamHata(false)
  ;(kitap?.parcalar ? derlemeAnlamYukle(derlemeKaynaklari(kitap.parcalar)) : risaleAnlamYukle(id)).then(v => { if (iptal) return; if (v) setAnlamVeri(v); else setAnlamHata(true) })
  return () => { iptal = true }
}, [id, anlamGerek])
useEffect(() => { setAnlamVeri(null) }, [id])
const sayfaEslemeli = (sf) => (anlamGerek && anlamVeri ? sayfaAnlamlari(anlamVeri, sf.sayfa, sf.metin, sf.kaynak) : null)
const kitapIsaretleri = isaretler[id] || []

// Son/Sık Okunanlar rafları için okuma kaydı
useEffect(() => { if (id) okumaKaydet(id) }, [id])

// ── Okuma ayarları
const [yaziBoyutu, setYaziBoyutu] = useState(() => parseInt(localStorage.getItem("vukuf-yazi-boyutu") || "16"))
const [satirAraligi, setSatirAraligi] = useState(() => parseFloat(localStorage.getItem("vukuf-satir-araligi") || "1.9"))
const [harfAraligi, setHarfAraligi]   = useState(() => parseFloat(localStorage.getItem("vukuf-harf-araligi") || "0"))
const [kelimeAraligi, setKelimeAraligi] = useState(() => parseFloat(localStorage.getItem("vukuf-kelime-araligi") || "0"))
const [hizalama, setHizalama] = useState(() => localStorage.getItem("vukuf-hizalama") || "left")
const [arapBoyutu, setArapBoyutu] = useState(() => parseInt(localStorage.getItem("vukuf-arap-boyutu") || "6"))
// Başlık boyutu: gövde yazısının KATI (çarpan). seviye-1 = ×katsayı, seviye-2 biraz küçük.
const [baslikBoyutu, setBaslikBoyutu] = useState(() => parseFloat(localStorage.getItem("vukuf-baslik-boyutu") || "2"))
// İlk oturum mu? (font tercihi henüz kaydedilmemişse)
const ilkOturumRef = useRef(localStorage.getItem("vukuf-fontlar") == null)
const [fontSecimler, setFontSecimler] = useState(() => {
  const VARSAYILAN = { turkce: "bookerly", osmanlica: null, arapca: "kfgqpc" }
  try {
    const k = JSON.parse(localStorage.getItem("vukuf-fontlar") || "null")
    if (k && typeof k === "object") {
      // Daha önce seçim yapılmışsa kayıtlı seçim; Türkçe/Arapça boşsa varsayılana tamamla
      return { turkce: k.turkce || "bookerly", osmanlica: k.osmanlica ?? null, arapca: k.arapca || "kfgqpc" }
    }
  } catch {}
  return VARSAYILAN   // ilk oturum → zorla varsayılan
})
const aktifFontId = fontSecimler.turkce || fontSecimler.osmanlica || fontSecimler.arapca || "bookerly"
const aktifFont   = fontBul(aktifFontId)
const metinFont  = fontBul(fontSecimler.turkce || fontSecimler.osmanlica || "bookerly").style
// Aa panelinde önizlemenin ALTINDA ve "YAZI TİPİ" düğmesinde yazan ad — tek yerden.
// İki yerde iki ayrı ifade yazılsaydı biri değiştiğinde diğeri sessizce eskirdi.
const aktifMetinFontAdi = fontBul(fontSecimler.turkce || fontSecimler.osmanlica || "bookerly").label || "Varsayılan"
// Kitap "Evrad ve Ezkar" kısmında mı? → Arapça yazı fontu varsayılan Me Quran
const evradKitabiMi = useMemo(() => {
  const kat = kategoriler.find(k => (k.alimler || []).some(a =>
    (a.altKategoriler ? a.altKategoriler.flatMap(x => x.kitaplar || []) : (a.kitaplar || [])).some(b => b.id === id)
  ))
  return kat?.id === "evrad-ezkar"
}, [id])
// Evrad/Ezkar VARSAYILANI Me Quran; ama kullanıcı Arapça fontu menüden bir kez seçtiyse
// (arapcaElle) artık ONA saygı duy — kilit yok, her yerde seçim geçerli.
const [arapcaElle, setArapcaElle] = useState(() => localStorage.getItem("vukuf-arapca-elle") === "1")
const arapcaFont = (evradKitabiMi && !arapcaElle)
  ? fontBul("me-quran").style
  : (fontSecimler.arapca ? fontBul(fontSecimler.arapca).style : null)
// Risale eseri mi? Tek ölçüt yazarın Nursî olması — başlık fontu zaten buna bakıyordu,
// zorunlu ortalama da aynı ölçüte bağlandı ki iki yerde iki ayrı tanım oluşmasın.
const risaleEseri = /Nurs[iî]/.test(kitap?.yazar || "")
const baslikFont = risaleEseri ? "LivaNur, serif" : metinFont
const [arapcaRenk, setArapcaRenk] = useState(() => localStorage.getItem("vukuf-arapca-renk") || "")
const [lugatRenkOzel, setLugatRenkOzel] = useState(() => localStorage.getItem("vukuf-lugat-renk") || "")
const lugatRenk = lugatRenkOzel || theme.lugatHighlight   // Latin lügat kelimeleri rengi
const kavramRenk = kavramRengi(theme)                       // kavramı olan kelimeler
const paletTaban = (k) => (k === "kavramHighlight" ? kavramRengi(theme) : theme[k])
const arapRenk  = arapcaRenk || theme.arabicHighlight     // Arapça-yazı rengi (ayrı)

// ── Scroll
const scrollRef    = useRef(null)
const sayfaRefs    = useRef({})
const sonScrollRef = useRef(0)
const sonKonumRef  = useRef(null)   // { sayfa, oran } — son okuma konumu
// Ekran döndürme durumu — zoom efekti de bunu okuduğu için BURADA tanımlı
// (aşağıdaki "EKRAN DÖNDÜRME" bölümünden önce gelmeli).
const donmeKilidiRef = useRef(false)
const donmeCipaRef = useRef(null)
// KARARLI ÇIPA (28 Eylül 2026): dönmede çıpa OLAY ANINDA alınmıyor — iOS
// yerleşimi bizim olay dinleyicimizden ÖNCE yeniden yapıyor, o an okunan satır
// zaten kaymış oluyor. Bunun yerine kaydırma DURULUNCA okunan satır burada
// saklanıyor; hangi genişlikte alındığı da tutuluyor (genişlik değişmişse o an
// okunan her şey yeni yerleşime aittir, çıpa sayılmaz).
const stabilCipaRef = useRef(null)
const stabilGenislikRef = useRef(null)
const cipaZamanRef = useRef(null)
const donmeTetikRef = useRef(null)   // dönme işleyicisi (kaydırma/RO içinden çağrılır)
const sayfaTakipRef = useRef(null)   // kaydırma takibi (kilit açılınca bir kez çalıştırılır)
// İçindekiler menüsü kaydırma konumu (oturum içi): panel kapanıp açılınca aynı yere döner;
// kitaptan çıkıp geri gelince bileşen yeniden bağlanır → ref sıfırlanır (0'dan başlar).
const menuListeRef = useRef(null)
const menuScrollRef = useRef(0)
const konumYuklendiRef = useRef(false)
const [donusEser, setDonusEser] = useState(null)   // { id, ad }: külliyat fihristinden gelinen eser
const [donusTip, setDonusTip] = useState("")   // "arama" | "tefeul" — geldiği yere dönüş pill'i
// DÖNÜŞ NOKTALARI (3 Ekim 2026) — İçindekiler/arama/sayfaya git/işaret ile
// atlamadan önce okunan yer yığına konur; "Geri dön" oraya götürür. Her kitabın
// listesi ayrı. Ayrıntı: data/donusNoktalari.js. Ayar KuranOkuma ile ortak.
const donusKapsam = `okuma-${id}`
const [donusAcik, setDonusAcik] = useDonusAyari()
const [donusNoktalari, setDonusNoktalari] = useState(() => noktalariOku(donusKapsam))
useEffect(() => { setDonusNoktalari(noktalariOku(donusKapsam)) }, [donusKapsam])
const [mevcutSayfa, setMevcutSayfa] = useState(1)
const sayfaNoOlcegi = useSayfaNoOlcegi()   // Ayarlar → Düğme boyutu → Sayfa numarası
const mevcutSayfaRef = useRef(1)
mevcutSayfaRef.current = mevcutSayfa
const [maxSayfa, setMaxSayfa] = useState(1)   // ulaşılan en derin sayfa (üstü hafif render edilir)
const maxSayfaRef = useRef(1)
/* HAFİF ARALIKLAR — okunan yerin üstündeki sayfalar "hafif" (gerçek yükseklikte düz metin)
   çizilir ki yukarı kaydırırken sıçrama olmasın. Eskiden ulaşılan sayfanın üstündekilerin
   HEPSİ birden çiziliyordu: 800. sayfadan açılan eserde 800 sayfa → telefonda saniyelerce boş
   ekran (ölçüldü: ~5 sn). Şimdi yalnız hedefin hemen üstü (HAFIF_YAKIN) hemen çizilir; gerisi
   kullanıcı kaydırmıyorken küçük parçalarla (HAFIF_ADIM) doldurulur, her parçada okunan yer
   yerinde tutulur (hafifCapaRef). */
const HAFIF_YAKIN = 8, HAFIF_ADIM = 12, HAFIF_ARA = 40
const [hafifAraliklar, setHafifAraliklar] = useState(() => [[1, 1]])
const hafifRef = useRef(hafifAraliklar)
const hafifCapaRef = useRef(null)
const hafifKendiRef = useRef({ t: 0, st: 0 })   // son kendi yazımımız (zaman + yazılan konum)
const gezinmeZamanRef = useRef(0)   // son gidişin zamanı (gidişten hemen sonra doldurma beklenir)
const hafifEkle = (a, b) => {
  const y = aralikEkle(hafifRef.current, a, b)
  if (y !== hafifRef.current) { hafifRef.current = y; setHafifAraliklar(y) }
}
const hafifMi = (n) => { for (const [a, b] of hafifAraliklar) if (n >= a && n <= b) return true; return false }
const maxSayfaGuncelle = (n) => {
  if (n > maxSayfaRef.current) { maxSayfaRef.current = n; setMaxSayfa(n) }
  hafifEkle(Math.max(1, n - HAFIF_YAKIN), n)
}

// ── Otomatik kaydırma
const otomatikRef = useRef(null)
const [otomatikKaydirma, setOtomatikKaydirma] = useState(false)
useEkranUyanik("eser-oto-kaydirma", otomatikKaydirma)   // kayarken ekran kilitlenmesin
// SESLİ OKUMA (15 Ekim 2026) — Web Speech API; denetim: components/SesliOkumaKontrol.jsx
// "Devamlı okuma" ile süren okuma bu kitabınsa denetim açık gelir ve okumaya bağlanır (17 Ekim 2026)
const [sesliAcik, setSesliAcik] = useState(() => {
  try { const d = sesliOkuyucu.durum(); return d.durum !== "kapali" && sesliOkuyucu.kitap() === id } catch { return false }
})
// Küçük haptaki "okumaya dön" aynı kitaptayken (yol değişmeden) denetimi yeniden açar
useEffect(() => {
  const ac = (e) => { if (!e.detail || e.detail.kitapId === id) setSesliAcik(true) }
  window.addEventListener("vukuf-sesli-ac", ac)
  return () => window.removeEventListener("vukuf-sesli-ac", ac)
}, [id])
// LÜGAT ARAMASI (17 Ekim 2026) — components/LugatArama.jsx
const [lugatAramaAcik, setLugatAramaAcik] = useState(false)
// PAYLAŞ (18 Ekim 2026) — düğme seçim kipini açar; metne dokununca o kelimenin CÜMLESİ seçilir
// (vurgulanır) ve components/PaylasimPenceresi açılır (orada "yalnız kelime"ye geçilebilir).
const [paylasSecim, setPaylasSecim] = useState(false)
const [paylasVeri, setPaylasVeri] = useState(null)
const paylasKutuSilRef = useRef(null)      // seçilen cümlenin vurgu kutularını kaldırır
const [paylasimNotu, setPaylasimNotu] = useState(null)   // bağlantıyla gelindiyse "Size paylaşılan yer"
const [kaydirmaHizi, setKaydirmaHizi]         = useOtoKaydirmaHizi()   // 1–40, iki ekranda ortak (16 Kasım 2026)
const [kaydirmaMenu, setKaydirmaMenu]         = useState(false)       // alttaki kaydırma menüsü
const [otoDurdu, setOtoDurdu]                 = useState(false)       // dokunuşla / menüden duraklatıldı
const [otoEtkilesim, setOtoEtkilesim]         = useOtoEtkilesim()     // kayarken lügat/dipnot dokunuşu (parmak düğmesi)
const [duraklatildi, setDuraklatildi]         = useState(false)

// ── Bar
const barZamanRef = useRef(null)
const [barGorunur, setBarGorunur]           = useState(true)
const barRef = useRef(null)
const [barYuk, setBarYuk] = useState(56)   // ölçülen bar yüksekliği (safe-area padding dahil)
// Bar TEK SATIRA sığmıyor mu? Sığmıyorsa sol/sağ ayrımı bırakılır (ortada boşluk kalmasın)
// ve öğeler tespit edilen satır sayısına DENGELİ dağıtılır (bkz. aşağıdaki ölçüm).
const [barCokSatir, setBarCokSatir] = useState(false)
const [barSatirKes, setBarSatirKes] = useState([])   // satır kırma ayraçlarının order değerleri
const barOlcRef = useRef(null)                       // ölçüm fonksiyonu (buton seti değişince tetiklenir)
const [gecisHazir, setGecisHazir] = useState(false)  // padding geçişi: açılıştaki ölçüm oturana kadar KAPALI (kayma olmasın)
// Açılış örtüsü: konum oturana dek rozet göster, oturunca kaymadan aç (KuranOkuma ile tutarlı)
const [okumaHazir, setOkumaHazir] = useState(false)
const [acilisOrtu, setAcilisOrtu] = useState(true)
const okumayiGoster = useCallback(() => setOkumaHazir(true), [])
useEffect(() => {
  if (!okumaHazir) return
  const t = setTimeout(() => setAcilisOrtu(false), 420)
  return () => clearTimeout(t)
}, [okumaHazir])
// PWA (ana ekrana eklenmiş / standalone) modu: iOS burada safe-area-inset-bottom'u gerçek
// ~34px verir → alt bar fazla boşluklu görünür. Tarayıcıda inset ~0, kompakt. Bu yüzden
// safe-area katkısını YALNIZ PWA'da bir miktar kırpıyoruz (web'e dokunmuyoruz).
const [pwaModu, setPwaModu] = useState(() => {
  try { return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true } catch { return false }
})
useEffect(() => {
  try {
    const mq = window.matchMedia("(display-mode: standalone)")
    const guncelle = () => setPwaModu(mq.matches || window.navigator.standalone === true)
    mq.addEventListener ? mq.addEventListener("change", guncelle) : mq.addListener(guncelle)
    return () => { mq.removeEventListener ? mq.removeEventListener("change", guncelle) : mq.removeListener(guncelle) }
  } catch {}
}, [])
// PWA'da alt barın DOĞRUDAN alt boşluğu (px). Büyüt = daha çok boşluk, küçült = daha az.
// safe-area/max karmaşası yok; web bundan etkilenmez (web'de pwaModu=false).
// ~8 web'e yakın kompakt durur; home-indicator payı istersen 16-20 yapabilirsin.
const pwaAltBosluk = 8
// BAR KONUMU: "ust" | "alt" | "orta" (28 Ekim 2026).
// "orta" = MENÜ GİBİ BAR — Android'de alttan çıkan Google araması barı kullanılamaz hâle getiriyordu; dokununca ortada çerçeveli menü açılır, başka yere dokununca kapanır. Okuma/yazma ve bütün davranış components/OrtaMenu.jsx'te; mushafla
// ORTAK (Üst/Alt "vukuf-bar-konum"da, "orta" ayrı bayrakta → orta'dan çıkınca Üst/Alt geri gelir).
const [barKonum, setBarKonum] = useState(barKonumOku)
const ortaBar = barKonum === "orta"
const [ortaBilgi, setOrtaBilgi] = useOrtaBilgi()      // menü modunda altta bilgi şeridi
// Bar (üst/alt) ya da menü zemini opaklığı — Ayarlar → Opaklık (4 Kasım 2026)
const { menu: barOpak } = useOrtaOpaklik()
const ortaSerit = ortaBar && ortaBilgi
const [seritYuk, setSeritYuk] = useState(0)           // şeridin ekran altından kapladığı yer
const seritPay = ortaSerit ? seritYuk : 0
// Ortak depo (17 Kasım 2026, data/arayuzOlcegi.js) — Ayarlar → Düğme boyutu ile de değişir
const [barUiOlcegi, setBarUiOlcegi] = useBarOlcegi()
const [altBilgiOlcegi] = useBilgiOlcegi()   // alt bilgi şeridi (20 Aralık 2026): arayüzden ayrı ayarlanabilir
const [bilgiOlcegi, setBilgiOlcegi] = useState(() => parseFloat(localStorage.getItem("vukuf-bilgi-olcegi") || "1"))
// Menü/panel açıkken arka sayfa HİÇ kaymasın; onun yerine panel kısa bir sarsıntı yapsın
usePanelKilidi()

/* ══ KİTAP MODU (5 Kasım 2026) ══════════════════════════════════════════════
   Sayfa sayfa okuma: Arapça eserlerde sola, öbürlerinde sağa ilerler; kaydırmalı okuma hiç değişmez. Açıkken kaydırma kutusu GİZLENİR ve içine sayfa
   çizilmez; yerine components/SayfaKitabi. Gösterilen sayfa = mevcutSayfa → fihrist,
   sayfaya git, arama, kayıtlar onu zaten ayarlıyor. Taşan sayfa önce biraz küçültülür
   (en çok %80'e), yine sığmazsa sayfanın içi kaydırılır. */
const [kitapModu, setKitapModu] = useKitapModu(KITAP_MODU_ESER)
// HAŞİYE / DİPNOT GÖRÜNÜMÜ (25 Aralık 2026): "baloncuk" (işaret, dokununca pencere) | "altinda" (işarete
// dokununca altında kutu) | "acik" (kutu baştan açık). Eski "gizli" → baloncuk.
const NOT_KIPLERI = ["altinda", "baloncuk", "acik"]
const notKipiOku = (k) => { try { const v = localStorage.getItem(k); return NOT_KIPLERI.includes(v) ? v : "baloncuk" } catch { return "baloncuk" } }
const [hasiyeGorunum, setHasiyeGorunum] = useState(() => notKipiOku("vukuf-hasiye-gorunum"))
const [dipnotGorunum, setDipnotGorunum] = useState(() => notKipiOku("vukuf-dipnot-gorunum"))
const [hasiyeAltAnlam, setHasiyeAltAnlam] = useState(() => { try { return localStorage.getItem("vukuf-hasiye-alt-anlam") === "1" } catch { return false } })
useEffect(() => { try { localStorage.setItem("vukuf-hasiye-gorunum", hasiyeGorunum) } catch { /* yoksay */ } }, [hasiyeGorunum])
useEffect(() => { try { localStorage.setItem("vukuf-dipnot-gorunum", dipnotGorunum) } catch { /* yoksay */ } }, [dipnotGorunum])
useEffect(() => { try { localStorage.setItem("vukuf-hasiye-alt-anlam", hasiyeAltAnlam ? "1" : "0") } catch { /* yoksay */ } }, [hasiyeAltAnlam])
const hasiyeAltta = hasiyeGorunum !== "baloncuk"
const notImzasi = `${hasiyeGorunum[0]}${dipnotGorunum[0]}${hasiyeAltta && hasiyeAltAnlam ? "a" : "-"}`
const guvenliUst = useGuvenliUst()
/* PENCERELERİN ÜST SINIRI (22 Aralık 2026): bar üstteyse barın altı; değilse durum çubuğunun ve iOS'un
   üstteki soluklaştırma perdesinin altı (perde çentik payının ~40 px altına kadar sürüyor, ölçüldü). */
const pencereUstSiniri = () => ((barKonum === "ust" && barGorunur) ? barYuk + 8 : guvenliUst ? guvenliUst + 40 : 8)
const kitapElleRef = useRef(0)
const kitapCiftRef = useRef(false)
// Kitap modunda iki sayfa yan yanayken bar/şeritte "13-14" (5 Kasım 2026)
const [kitapCift, setKitapCift] = useState(false)
const kitapMevcutRef = useRef(mevcutSayfa)
kitapMevcutRef.current = mevcutSayfa
const kitapModuRef = useRef(kitapModu)
kitapModuRef.current = kitapModu
// Eserin yönü: ilk sayfalarda Arapça harfler Latin harflerinden çoksa sağdan sola
const kitapYon = useMemo(() => {
  let ar = 0, la = 0
  for (const sf of kitapMetni.slice(0, 6)) {
    const m = String(sf.metin || "")
    ar += (m.match(/[\u0600-\u06FF]/g) || []).length
    la += (m.match(/[A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû]/g) || []).length
  }
  return ar > la ? "rtl" : "ltr"
}, [kitapMetni])
// sayfa numarası ↔ sıra (1'den)
const kitapSiraNo = useMemo(() => new Map(kitapMetni.map((sf, i) => [sf.sayfa, i + 1])), [kitapMetni])
const sayfaEtiketi = (() => {
  if (!kitapModu || !kitapCift) return mevcutSayfa
  const i = kitapSiraNo.get(mevcutSayfa)
  if (!i) return mevcutSayfa
  const b = yayilimBasi(i, true)
  const s1 = kitapMetni[b - 1], s2 = kitapMetni[b]
  return s1 && s2 ? `${s1.sayfa}-${s2.sayfa}` : (s1 ? s1.sayfa : mevcutSayfa)
})()
// Kitap modunda konum kaydı (kaydırma takibi çalışmadığı için burada). Açılışta geri
// yükleme bitmeden (okumaHazir) yazılmaz — yoksa kayıtlı yer 1. sayfayla ezilirdi.
useEffect(() => {
  if (!kitapModu || !okumaHazir || !id || !mevcutSayfa) return
  sonKonumRef.current = { sayfa: mevcutSayfa, oran: 0 }
  try { localStorage.setItem(`vukuf_son_konum_${id}`, JSON.stringify(sonKonumRef.current)) } catch {}
}, [kitapModu, okumaHazir, mevcutSayfa, id])
// Sesli okuma başka sayfaya geçince sayfayı çevir (elle çevrildiyse 8 sn bekle)
useEffect(() => {
  if (!kitapModu || !id) return
  const kontrol = () => {
    let d = null
    try { d = sesliOkuyucu.durum() } catch { return }
    if (!d || d.durum !== "okuyor" || !d.birim || sesliOkuyucu.kitap() !== id) return
    const i = kitapSiraNo.get(d.birim.sayfa), j = kitapSiraNo.get(kitapMevcutRef.current)
    if (!i || !j) return
    const cift = kitapCiftRef.current
    if (yayilimBasi(i, cift) === yayilimBasi(j, cift)) return
    if (Date.now() - kitapElleRef.current < 8000) return
    setMevcutSayfa(d.birim.sayfa)
  }
  kontrol()
  return sesliOkuyucu.abone(kontrol)
}, [kitapModu, id, kitapSiraNo])
// Kitaptan kaydırmalı düzene dönünce aynı sayfaya git
const kitapIlkRef = useRef(kitapModu)
useEffect(() => {
  if (kitapIlkRef.current === kitapModu) return
  kitapIlkRef.current = kitapModu
  if (kitapModu) return
  const no = kitapMevcutRef.current
  const t = setTimeout(() => { try { sayfayaGit(no, 0) } catch { /* yoksay */ } }, 40)
  return () => clearTimeout(t)
}, [kitapModu]) // eslint-disable-line react-hooks/exhaustive-deps
// ── Aa paneli: açılır bölümler
// TEK AÇIK BÖLÜM. Panel çok uzamıştı — altı kaydırıcı tek başına ekranı
// dolduruyordu. Kaydırıcıları tek bir düğmenin altına alıp aynı anda tek bölüm
// açık tutmak, panelin varsayılan hâlini birkaç satıra indiriyor. İki ayrı
// bayrak yerine tek durum: hangisi açıksa o. (Mushaf panelinde de aynı kural.)
const [acikBolum, setAcikBolum] = useState(null)   // null | "boyut" | "font"  (eski açılır bölümler — artık sekme)
// Yazı paneli SEKMESİ (açılır bölümlerin yerine) — son açılan hatırlanıyor
const [aaSekme, setAaSekme] = useState(() => sekmeOku("vukuf-okuma-aa-sekme", "boyut", ["boyut", "aralik", "font", "sayfa", "renk", "arayuz"]))
const aaSekmeSec = (id) => { setAaSekme(id); sekmeYaz("vukuf-okuma-aa-sekme", id) }
const yaziTipiBtnRef = useRef(null)
const yaziTipiListeRef = useRef(null)
const boyutBtnRef = useRef(null)
const boyutIcerikRef = useRef(null)
const aaPanelRef = useRef(null)

const bolumDegis = useCallback((ad, yon) => {
  setAcikBolum(o => (o === ad ? null : ad))
  if (acikBolum === ad) return                      // kapanıyor → hizalama gerekmez
  const icerikRef = ad === "font" ? yaziTipiListeRef : boyutIcerikRef
  const dugmeRef = ad === "font" ? yaziTipiBtnRef : boyutBtnRef
  // İçerik henüz boyanmadıysa (React flush'ı gecikirse) birkaç kare dene.
  let deneme = 0
  const hizala = () => {
    if (!panelBolumeHizala(aaPanelRef.current, icerikRef.current, yon, dugmeRef.current) && deneme++ < 3) {
      requestAnimationFrame(hizala)
    }
  }
  requestAnimationFrame(hizala)
}, [acikBolum])
const [gorselVeri, setGorselVeri] = useState(null)   // görsel oluşturucuya gidecek metin
const [gorselIpucu, setGorselIpucu] = useState(null)  // görsel düğmesi uyarı metni (null = yok)
const gorselIpucuTimerRef = useRef(null)
const sonSecimRef = useRef("")                        // en SON boş olmayan metin seçimi
// Seçim yapıldığı ANDA sakla. Mobilde düğmeye dokunmak seçimi kaldırdığı için
// düğme anındaki getSelection() boş dönüyordu; kayıtlı seçim bu boşluğu kapatır.
useEffect(() => {
  const yakala = () => {
    try {
      const m = window.getSelection ? secimMetni(window.getSelection()) : ""
      if (m) sonSecimRef.current = m
    } catch { /* yoksay */ }
  }
  document.addEventListener("selectionchange", yakala)
  return () => document.removeEventListener("selectionchange", yakala)
}, [])
const [ogeGorunur, setOgeGorunur] = useState(() => {
  try { return JSON.parse(localStorage.getItem("vukuf-bar-gorunur")) || {} } catch { return {} }
})
const [ogeSade, setOgeSade] = useState(() => {
  const k = localStorage.getItem("vukuf-bar-sade")
  if (k) { try { return JSON.parse(k) } catch { /* yoksay */ } }
  const d = {}; BAR_OGELERI.forEach(o => { if (o.sadeVarsayilan) d[o.key] = true }); return d
})
const [sadeMode, setSadeMode]               = useState(() => localStorage.getItem("vukuf-sade-mode") === "true")
// Varsayılan KAPALI. Not: bu anahtar KuranOkuma ile ORTAK. Eskiden burada varsayılan
// AÇIK'tı (!== "false"); aşağıdaki kaydetme efekti mount'ta "true" yazdığı için
// KuranOkuma varsayılanı kapalı olmasına rağmen orada da açık geliyordu.
const [otomatikGizleme, setOtomatikGizleme] = useState(() => localStorage.getItem("vukuf-otomatik-gizleme") === "true")
const [gizlemeSuresi, setGizlemeSuresi] = useState(() => parseInt(localStorage.getItem("vukuf-gizleme-suresi") || "5"))
// Gizlenme şekli: süre dolunca (zamanlayıcı) ya da kaydırma yönüne göre (components/BarGizlemeSekli.jsx)
const gizlemeTipi = useGizlemeTipi()
const sureliGizleme = otomatikGizleme && gizlemeTipi === "sure"
const [sureGoster, setSureGoster]           = useState(true)
const isMobile = useMediaQuery('(max-width: 768px)')
const genisEkran = useMediaQuery('(min-width: 1024px)')   // yatay telefon (<1024) bar sağa kaymasın

// ── Paneller
const [ayarlarAcik, setAyarlarAcik]     = useState(false)
const [sayfaGitAcik, setSayfaGitAcik]   = useState(false)
const [sayfaGitInput, setSayfaGitInput] = useState("")
// Bardaki sayfa göstergesi tipi: "tam" (202/1050) | "sayfa" (202) | "ikon" (yalnız simge)
// VARSAYILAN "sayfa": yalnız bulunulan sayfa yazar, toplam yazmaz. Eskiden "tam"dı
// (12 / 486); toplam sayı barda yer kaplıyor ve okurken işe yaramıyordu — mushaf
// tarafının varsayılanı da "sayfa". Kullanıcının kayıtlı tercihi varsa o korunur.
const [sayfaGosterim, setSayfaGosterim] = useState(() => localStorage.getItem("vukuf-sayfa-gosterim") || "sayfa")
const [sayfaGosterimAcik, setSayfaGosterimAcik] = useState(false)
const [aaAcik, setAaAcik]               = useState(false)
const [kayitAcik, setKayitAcik]         = useState(false)
const [kayitSekme, setKayitSekme]       = useState("isaretler")
const [temaAcik, setTemaAcik]           = useState(false)
const [aramaAcik, setAramaAcik]         = useState(false)
const [menuAcik, setMenuAcik]           = useState(false)
const [gorunumAcik, setGorunumAcik]     = useState(false)
const [siraAcik, setSiraAcik]           = useState(false)
// TAM GENİŞLİK: metni ekran boyunca yayar, kenar boşluğu bırakmaz (web + mobil).
const [tamGenislik, setTamGenislik] = useState(() => localStorage.getItem("vukuf-okuma-tam-genislik") === "true")
// KENAR BOŞLUĞU: Tam Genişlik'in tersi. Metin genişliği yazı boyutuyla BÜYÜMEZ; ekranın sabit
// bir yüzdesinde kalır → yazı ne kadar büyürse büyüsün kenarlarda boşluk durur, satır uzunluğu
// sabit kaldığı için (özellikle webde) satır takibi kolaylaşır. İkisi aynı anda açılamaz.
const [kenarBosluk, setKenarBosluk] = useState(() => localStorage.getItem("vukuf-okuma-kenar-bosluk") === "true")
useEffect(() => { localStorage.setItem("vukuf-okuma-tam-genislik", String(tamGenislik)) }, [tamGenislik])
useEffect(() => { localStorage.setItem("vukuf-okuma-kenar-bosluk", String(kenarBosluk)) }, [kenarBosluk])
// Genişlik değişince metin yeniden sarılır: üstteki satır önceden yakalanır, değişimden sonra
// yazı boyutundaki gibi aynı yere geri çekilir (okunan sayfa değişmez).
const tamGenislikDegis = () => { fontAnkorRef.current = ustSatirYakala(); setTamGenislik(v => { const y = !v; if (y) setKenarBosluk(false); return y }) }
const kenarBoslukDegis = () => { fontAnkorRef.current = ustSatirYakala(); setKenarBosluk(v => { const y = !v; if (y) setTamGenislik(false); return y }) }
const [butonSirasi, setButonSirasi] = useState(() => {
  try {
    const k = JSON.parse(localStorage.getItem("vukuf-okuma-buton-sirasi") || "null")
    if (Array.isArray(k)) {
      const temiz = k.filter(x => BAR_SIRA_VARSAYILAN.includes(x))
      return [...temiz, ...BAR_SIRA_VARSAYILAN.filter(x => !temiz.includes(x))]
    }
  } catch {}
  return BAR_SIRA_VARSAYILAN
})
const [butonTaraf, setButonTaraf] = useState(() => {
  try {
    const k = JSON.parse(localStorage.getItem("vukuf-okuma-buton-taraf") || "null")
    if (k && typeof k === "object") return { ...BAR_TARAF_VARSAYILAN, ...k }
  } catch {}
  return BAR_TARAF_VARSAYILAN
})
const [sadeIcerikAcik, setSadeIcerikAcik] = useState(false)
const [menuAcikDugum, setMenuAcikDugum] = useState(() => new Set())
// İÇİNDEKİLER SIRASI (15 Ekim 2026): kitap sırası | A–Z (ağaç korunur) | dizin (düz A–Z) —
// seçim hatırlanır, "Sıfırla" onaysız olağan sıraya döndürür
const [icSira, setIcSiraHam] = useState(() => siraOku(ICINDEKILER_SIRA_ANAHTAR, ICINDEKILER_SIRALARI, null))   // null: seçim yapılmamış
// Külliyat yalnız külliyat eserlerinde; başka eserde saklı seçim kitap sırası sayılır
const kulliyatEseri = kulliyattaMi(id)
// Seçim yapılmamışsa: telefon ve tablette külliyat eserleri Külliyat ile, öbürleri kitap sırasıyla açılır
const [dokunmatik] = useState(() => { try { return matchMedia("(pointer: coarse)").matches } catch { return false } })
const icSiraVarsayilan = kulliyatEseri && dokunmatik ? "kulliyat" : "kitap"
const icSiraGecerli = icSira === "kulliyat" && !kulliyatEseri ? "kitap" : icSira || icSiraVarsayilan
const icSiraSecenekleri = kulliyatEseri ? ICINDEKILER_SIRALARI : ICINDEKILER_SIRALARI.filter(s => s.id !== "kulliyat")
const [fihristKonum, setFihristKonum] = useState(null)   // okunan başlığa inen yol (idx'ler); menü kapalıyken null
const setIcSira = (v) => { const y = v === icSiraVarsayilan ? null : v; setIcSiraHam(y); siraYaz(ICINDEKILER_SIRA_ANAHTAR, y, null) }
// İÇİNDEKİLER ARAMASI (15 Ekim 2026): başlıklarda esnek arama (â=a, I/İ, ayraç duyarsız —
// esnekArama + trFold; metin aramasıyla aynı kural)
const [icArama, setIcArama] = useState("")
const [duzenleNot, setDuzenleNot] = useState(null)   // { sayfaNo, notId }
const [duzenleNotMetni, setDuzenleNotMetni] = useState("")
const [duzenleVurgu, setDuzenleVurgu] = useState(null)   // { sayfaNo, vurguId }
const [duzenleVurguMetni, setDuzenleVurguMetni] = useState("")
const [vurguDuzenle, setVurguDuzenle] = useState(false)  // vurgu düzenleme modu (kelime ekle/çıkar)

// ── Component'li işaretler (konum-bazlı kayıtlar)
const [kayitlar, setKayitlar] = useState(() => {
  try { return JSON.parse(localStorage.getItem(`vukuf_kayitlar_${id}`)) || [] } catch { return [] }
})
const [kayitKonumModu, setKayitKonumModu] = useState(false)
// İŞARETLER (19 Ekim 2026): kalem/sil yalnız "Düzenle"de; yeni işarette "yerine koy" sorusu
const [isaretDuzenle, setIsaretDuzenle] = useState(false)
const [bekleyenKayit, setBekleyenKayit] = useState(null)   // { sayfa, oran }
// "Yerine koy" sonrası 3 sn: "N sayfa okundu" / "N sayfa geri gelindi" (26 Ekim 2026)
const [sayfaFarki, setSayfaFarki] = useState(null)   // { nonce, eski, yeni }
const [odakKonum, setOdakKonum] = useState(null)   // { sayfa, oran, nonce }
const odakZamanRef = useRef(null)
const [aramaVurgu, setAramaVurgu] = useState(null) // { sayfa, kutular:[{top,left,width,height}], nonce }
const aramaZamanRef = useRef(null)

// ── İçindekiler (contents.json'dan üretilecek <slug>-icindekiler.json)
const [icindekiler, setIcindekiler] = useState(null)

const herhangiPanelAcik = ayarlarAcik || sayfaGitAcik || aaAcik || kayitAcik || temaAcik || aramaAcik || menuAcik

// ── Lügat popup
const [popup, setPopup] = useState(null)
// Açık baloncuğun ait olduğu lügat kalıbının anahtarı → o kalıbın BÜTÜN kelimeleri
// (öbekse ikisi de) baloncuk açık kaldığı sürece vurgulu durur. Baloncuk nerede
// kapatılırsa kapatılsın (çarpı, dışarı tıklama, sayfa değişimi, Esc) tek bir yerden
// temizlensin diye `popup`a bağlı bir etki kullanılıyor; her setPopup(null) çağrısına
// ayrı ayrı temizleme eklemek, bir tanesini atlayınca vurgunun ekranda unutulmasına
// yol açardı.
const [aktifLugatKey, setAktifLugatKey] = useState(null)
// Lügat baloncuğunun vurgusu yalnız o sayfaya iner (öteki sayfalar yeniden çizilmez)
const sayfaLugatKey = (n) => (aktifLugatKey && aktifLugatKey.startsWith(`${n}-`) ? aktifLugatKey : null)
// Kararlı işleyiciler: her çağrıda güncel işlevi çağırır, kendisi hiç değişmez (MetinParcasi memo)
const isleyiciRef = useRef(null)
if (!isleyiciRef.current) {
  const g = {}
  isleyiciRef.current = {
    g,
    kelimeTikla: (...a) => g.kelimeTikla(...a),
    kelimeFare: (...a) => g.kelimeFare(...a),
    vurguEkle: (...a) => g.vurguEkle(...a),
    vurguKelimeSil: (...a) => g.vurguKelimeSil(...a),
    dipnotTikla: (...a) => g.dipnotTikla(...a),
  }
}
const sabit = isleyiciRef.current
Object.assign(sabit.g, { kelimeTikla, kelimeFare, vurguEkle, vurguKelimeSil, dipnotTikla })
useEffect(() => {
  if (lugatHazir) return
  let iptal = false
  lugatYuklemesi.then(() => { if (!iptal && lugatHazir) setLugatSurum(v => v + 1) })
  return () => { iptal = true }
}, [])
useEffect(() => { if (!popup) setAktifLugatKey(null) }, [popup])
const [popupKavramAcik, setPopupKavramAcik] = useState(false)
const popupRef = useRef(null)
// Pop-up'ı kelimenin kutusuna göre yerleştir: öncelik ALTTA (çizgiden sonra küçük boşluk);
// altta sığmazsa (bar/ekran) hemen ÜSTTE; yatayda kelimeye en yakın sığan konum.
useLayoutEffect(() => {
  if (!popup || !popup.rect || popup.yerlesti) return
  const el = popupRef.current
  if (!el) return
  const ph = el.offsetHeight, pw = el.offsetWidth
  const bosluk = 8, kenar = 8, vw = window.innerWidth, vh = window.innerHeight
  const altBar = (barKonum === "alt" && barGorunur) ? barYuk : 0
  const altSinir = vh - altBar - kenar, ustSinir = pencereUstSiniri()
  const r = popup.rect
  // 16 Kasım 2026 — pencere okunacak satırları örtmesin. Öncelik ÜSTTE (okunmuş satır örtülür), sığmazsa altta.
  let y
  if (r.top - bosluk - ph >= ustSinir) y = r.top - bosluk - ph          // üstte sığıyor
  else if (r.bottom + bosluk + ph <= altSinir) y = r.bottom + bosluk    // altta sığıyor
  else y = Math.max(ustSinir, Math.min(altSinir - ph, r.top - ph / 2))  // en yakın sığan yer
  let x = r.left + r.width / 2 - pw / 2                                 // yatayda kelime ortası
  x = Math.max(kenar, Math.min(x, vw - pw - kenar))                    // taşarsa en yakın sığan konum
  setPopup(p => (p && !p.yerlesti ? { ...p, x, y, yerlesti: true } : p))
}, [popup, barKonum, barGorunur, barYuk])
const [dipnotPopup, setDipnotPopup] = useState(null)
// Atıf kaynağı: bir popup/dipnot açılırken tıklanan SATIRI hatırla → Kur'an'a atıfla gidip
// "Okumaya dön" ile geri gelince tam o satıra odaklan + işaretle (odak biraz aşağıda karşılamasın).
const atifKaynakRef = useRef(null)
const atifKaynakYakala = (e) => {
  try {
    const line = e?.currentTarget?.closest?.("[data-satir]")
    const key = line?.getAttribute?.("data-satir")
    if (!key) { atifKaynakRef.current = null; return }
    const sayfa = parseInt(key.split("-")[0]) || null
    const arabic = line.getAttribute("dir") === "rtl" || (line.style && line.style.direction === "rtl")
    atifKaynakRef.current = { satirKey: key, sayfa, arabic }
  } catch { atifKaynakRef.current = null }
}

// ── Notlar & Vurgular
const [notlar, setNotlar]     = useState(() => okumaVerisiYukle(id).notlar)
const [vurgular, setVurgular] = useState(() => okumaVerisiYukle(id).vurgular)
const [notMetni, setNotMetni] = useState("")

// ── Vurgulama modu
const [vurguModu, setVurguModu]   = useState(false)
const [vurguRengi, setVurguRengi] = useState(VURGU_RENKLERI[0].renk)

// ── Arama
const [aramaMetni, setAramaMetni]           = useState("")
const [aramaEslesmeler, setAramaEslesmeler] = useState([])
// Arama sonucu önizlemesi (sonucun sırası) — metin değişince ya da panel kapanınca kapanır
const [aramaOnizleme, setAramaOnizleme] = useState(null)
const [tamArama, setTamArama]               = useState(false)  // * : birebir (tam) arama — normalize yok
const [aramaIndeks, setAramaIndeks]         = useState(0)

// ── Okuma süresi
const [bugunSure, setBugunSure] = useState(sureyiYukle)
const sureSayacRef = useRef(null)

// ── Özel tema
const [ozelTemaPanelAcik, setOzelTemaPanelAcik] = useState(false)
const [ozelRenkler, setOzelRenkler] = useState(customTheme || {})
const [aktifRenk, setAktifRenk]     = useState(null)
// Renkler kaydetmeden uygulanır; kaydedince pencere açık kalır (components/OzelTemaTaslak.jsx)
const ozelTaslak = useTemaTaslagi({
  acik: ozelTemaPanelAcik, taslak: ozelRenkler, setTaslak: setOzelRenkler,
  kaydetFn: (t) => {
    ozelTemaKaydet(t, t.id)
    setArapcaRenk(""); setLugatRenkOzel("")   // eski ezmeler paletteki seçimi gölgelemesin
  },
  kapatFn: () => { setAktifRenk(null); setOzelTemaPanelAcik(false) },
})

const dokunusBaslangicRef = useRef(null)

// ════════════════════════════════════════════════════
// Bar zamanlayıcısı
// ════════════════════════════════════════════════════


const barGoster = useCallback(() => {
  if (barKonum === "orta") { setBarGorunur(false); return }   // menü modunda bar yerinde durmaz
  setBarGorunur(true)
  if (barZamanRef.current) clearTimeout(barZamanRef.current)
  if (sureliGizleme && !herhangiPanelAcik) {
    barZamanRef.current = setTimeout(() => setBarGorunur(false), gizlemeSuresi * 1000)
  }
}, [sureliGizleme, herhangiPanelAcik, gizlemeSuresi, barKonum])

const barGizle = useCallback(() => {
  if (barZamanRef.current) clearTimeout(barZamanRef.current)
  setBarGorunur(false)
}, [])

useEffect(() => {
  if (barKonum === "orta") {
    if (barZamanRef.current) clearTimeout(barZamanRef.current)
    setBarGorunur(false)
    return
  }
  if (herhangiPanelAcik) {
    if (barZamanRef.current) clearTimeout(barZamanRef.current)
    setBarGorunur(true)
  } else if (sureliGizleme) {
    if (barZamanRef.current) clearTimeout(barZamanRef.current)
    barZamanRef.current = setTimeout(() => setBarGorunur(false), gizlemeSuresi * 1000)
  }
  return () => { if (barZamanRef.current) clearTimeout(barZamanRef.current) }
}, [herhangiPanelAcik, sureliGizleme, gizlemeSuresi, barKonum])

// Kaydırma yönüne göre gizleme: aşağı kaydırınca gizlenir, yukarı kaydırınca görünür (panel açıkken dokunulmaz)
const panelAcikRef = useRef(false)
panelAcikRef.current = herhangiPanelAcik
useKaydirmaylaBar({ etkin: otomatikGizleme && gizlemeTipi === "kaydirma" && barKonum !== "orta",
  kapRef: scrollRef, setGorunur: setBarGorunur, engelRef: panelAcikRef, hazir: !yukleniyor })

useEffect(() => { barGoster() }, [])

// ── MENÜ GİBİ BAR ("orta") — ortak davranış components/OrtaMenu.jsx'te (mushafla aynı)
const ortaMenu = useOrtaMenu({
  aktif: ortaBar,
  // Otomatik kaydırma sürerken tek dokunuş menüyü açsın (kayma "akarken dokunma" sayılmasın)
  otoKaydiriyor: () => otomatikKaydirma,
  // Bir panel / pencere açıkken çift dokunma menüyü açmaz
  // Bir pencere (lügat, dipnot) açıkken dokunuş onu kapatır, menüyü açmaz (tek dokunma)
  // Otomatik kaydırma açıkken dokunuş kaydırma menüsünü açar; menü (bar) açılmaz
  engelli: () => otomatikKaydirma || herhangiPanelAcik || lugatAramaAcik || !!gorselVeri || !!paylasVeri || paylasSecim || kayitKonumModu
    || !!popup || !!dipnotPopup || vurguModu,
  haric: (el) => !!(popupRef.current && popupRef.current.contains(el)),
  secimKapsami: "[data-satir]",
  metinAl: secimMetni,
  acilinca: () => { setPopup(null); setDipnotPopup(null) },
  // Bunlardan biri açılınca menü kapanır (lügat, vurgu, oto kaydırma gibi aç/kapalarda açık kalır)
  // TEMA paneli BİLEREK yok: menü açıkken tema değiştirilince menü açık kalsın, yeni tema
  // menüde de görülsün (tema açılınca menü kapanıyordu).
  kapatanlar: [ayarlarAcik, sayfaGitAcik, aaAcik, kayitAcik, aramaAcik, menuAcik, lugatAramaAcik, !!gorselVeri, paylasSecim, sesliAcik, kayitKonumModu],
})

// ════════════════════════════════════════════════════
// Okuma süresi sayacı
// ════════════════════════════════════════════════════

useEffect(() => {
  sureSayacRef.current = setInterval(() => {
    setBugunSure(prev => { const y = prev + 1; sureyiKaydet(y); return y })
  }, 1000)
  return () => clearInterval(sureSayacRef.current)
}, [])

// ════════════════════════════════════════════════════
// JSON yükle
// ════════════════════════════════════════════════════

useEffect(() => {
  if (!kitap) return
  const anahtar = kitap.dosya || kitap.id
  const bellekte = METIN_BELLEK.get(anahtar)
  if (bellekte) { setKitapMetni(bellekte); setYukleniyor(false); return }
  ;(kitap.parcalar
    ? kaynaklariAl(kitap.parcalar, metinAl).then(m => bellegeKoy(anahtar, derlemeMetni(kitap.parcalar, m)))
    : metinAl(kitap.dosya))
    .then(veri => { setKitapMetni(veri); setYukleniyor(false) })
    .catch(() => setYukleniyor(false))
}, [kitap])

// İçindekiler dosyasını dene (varsa)
useEffect(() => {
  if (!kitap?.dosya && !kitap?.parcalar) { setIcindekiler(null); return }
  ;(kitap.parcalar
    ? kaynaklariAl(kitap.parcalar, fihristDosyasi).then(f => derlemeFihristi(kitap.parcalar, f))
    : fihristDosyasi(kitap.dosya))
    .then(setIcindekiler)
    .catch(() => setIcindekiler(null))
}, [kitap])

/* ── KLAVYE YAKINLAŞMASI ────────────────────────────────────────────────────
   Bir yazı alanına (arama, not) odaklanınca iOS sayfayı yakınlaştırıyor, yazı
   bitince geri açmıyordu. Eskiden burada `ZOOM_SIFIRLA` adlı bir efekt vardı;
   hem bayrağı `false` (kapalı) idi hem de açık olsa bu sorunu çözemezdi:
   "pencere ölçüsü değiştiyse pinch değildir" kapısı, ölçüyü tam da klavyenin
   değiştirdiği durumu eliyordu. Gerekçe ve yeni yaklaşım
   src/data/hooks/useZoomOnar.js dosyasında.
   Dönme kilidi geçiriliyor: iOS'ta dönme sırasında viewport meta'sına yazmak
   yerleşimi eski genişlikte donduruyor. */
useZoomOnar({ etkin: isMobile, kilitRef: donmeKilidiRef })

// Sayfa içeriği: ekrandaki SayfaBlok ile görünmez ölçü kutusu aynı çizimi kullanır
const sayfaIcerik = (sayfa, mod) => (
  <MetinParcasi
    hafif={mod === "hafif"}
    metin={sayfa.metin}
    sayfaNo={sayfa.sayfa}
    lugatAktif={lugatEtkin}
    eslemeli={sayfaEslemeli(sayfa)}
    altAnlamGoster={altAnlamAcik}
    kelimeEtki={sayfaEtki}
    hasiyeMod={hasiyeGorunum} dipnotMod={dipnotGorunum} hasiyeAltAnlam={hasiyeAltAnlam}
    sozlukAnlam={!anlamVar}
    kayitModu={kayitKonumModu}
    onKelimeTikla={sabit.kelimeTikla}
    onKelimeFare={sabit.kelimeFare}
    aktifLugatKey={sayfaLugatKey(sayfa.sayfa)}
    lugatSurum={lugatSurum}
    onLugatSecim={setAktifLugatKey}
    theme={theme}
    fontSize={yaziBoyutu}
    baslikBoyutu={baslikBoyutu}
    hizalama={hizalama}
    metinFont={metinFont}
    arapcaFont={arapcaFont}
    arapBoyut={arapBoyutu}
    vurguModu={vurguModu}
    vurguRengi={vurguRengi}
    sayfaVurgulari={vurgular[sayfa.sayfa] || BOS_DIZI}
    onVurguEkle={sabit.vurguEkle}
    duzenleMod={vurguDuzenle}
    onVurguKelimeSil={sabit.vurguKelimeSil}
    dipnotlar={sayfa.dipnotlar}
    satirAraligi={satirAraligi}
    harfAraligi={harfAraligi}
    kelimeAraligi={kelimeAraligi}
    onDipnotTikla={sabit.dipnotTikla}
    basliklar={sayfa.basliklar}
    baslikFont={baslikFont}
    ortala={risaleEseri && sayfa.sayfa === 1 && (sayfa.metin || "").split("\n").filter(l => l.trim() && !l.startsWith("§")).length <= 6}
    zorunluOrtalama={risaleEseri}
    lugatRenk={lugatRenk} kavramRenk={kavramRenk}
    arapRenk={arapRenk}
    hasiyeler={sayfa.hasiyeler}
  />
)

// ════════════════════════════════════════════════════
// Sayfa yükseklik tahmini (LazySayfa yer-tutucusu gerçek yüksekliğe yakın olsun
// ki mount olunca sıçrama minimal kalsın). Yapı bir kez ölçülür, boyut canlı.
// ════════════════════════════════════════════════════
const sayfaYapisi = useMemo(() => {
  const kpl = isMobile ? 50 : 82   // satır başına ~ karakter (font-bağımsız yaklaşık)
  return kitapMetni.map(sf => {
    let latinWrap = 0, arapWrap = 0, nPara = 0, nBos = 0
    const baslikSet = new Set((sf.basliklar || []).map(b => b.satir))
    const satirlar = (sf.metin || "").split("\n")
    for (let i = 0; i < satirlar.length; i++) {
      const s = satirlar[i]
      if (s.startsWith("§") || baslikSet.has(i)) continue   // başlık ayrı sayılıyor
      if (!s.trim()) { nBos++; continue }
      const wrap = Math.max(1, Math.ceil(s.length / kpl))
      if (ARAP_RE.test(s) && !LATIN_RE.test(s)) arapWrap += wrap
      else latinWrap += wrap
      nPara++
    }
    return { latinWrap, arapWrap, nPara, nBos, nBaslik: (sf.basliklar || []).length }
  })
}, [kitapMetni, isMobile])

/* TAHMİN ORANI (25 Aralık 2026) — ölçüsü olmayan (ilk açılış ya da yazı ayarı değişmiş) eserde
   yer tutucular gerçek boydan ~%15–25 kısa kalıyordu; üstteki sayfalar doldurulurken her parçada
   ~1800 px düzeltme yazılıyor, açılıştan hemen sonra kaydırınca bu düzeltmeler fırlatmayla
   çakışıp okunan yer sayfalarca atlıyordu. Açılışta hedefin üstündeki çizilmiş sayfalardan
   gerçek/tahmin oranı bulunur, bütün tahminler onunla çarpılır ve eser için saklanır. */
const TAHMIN_ORAN_ANAHTAR = `vukuf-tahmin-oran-${id}`
const [tahminOrani, setTahminOrani] = useState(() => {
  try { const o = Number(localStorage.getItem(TAHMIN_ORAN_ANAHTAR)); return o > 0.5 && o < 2.5 ? o : 1 } catch { return 1 }
})
const tahminOraniRef = useRef(tahminOrani)
tahminOraniRef.current = tahminOrani
const tahminOraniOlc = () => {
  let gercek = 0, tahmin = 0, adet = 0
  for (let i = 0; i < kitapMetni.length; i++) {
    const kok = sayfaRefs.current[kitapMetni[i].sayfa]
    const blok = kok && kok.firstElementChild && kok.querySelector(":scope > [data-sayfa-blok]:not([data-yer-tutucu])")
    if (!blok || !blok.querySelector("[data-satir]")) continue
    const h = blok.getBoundingClientRect().height
    const t = tahminYukHam(i) / tahminOraniRef.current
    if (h > 0 && t > 0) { gercek += h; tahmin += t; adet++ }
  }
  if (adet < 3) return
  const o = Math.min(2.4, Math.max(0.6, gercek / tahmin))
  if (Math.abs(o - tahminOraniRef.current) / tahminOraniRef.current < 0.03) return
  try { localStorage.setItem(TAHMIN_ORAN_ANAHTAR, o.toFixed(3)) } catch { /* yoksay */ }
  tahminOraniRef.current = o
  flushSync(() => setTahminOrani(o))
}
const tahminYukHam = (i) => {
  const t = sayfaYapisi[i]
  if (!t) return 400 * tahminOrani
  const lh = yaziBoyutu * satirAraligi
  const arapLh = (yaziBoyutu + arapBoyutu) * 2
  return (t.latinWrap * lh + t.arapWrap * arapLh +
    t.nPara * 10 + t.nBos * (yaziBoyutu * 0.8) +
    t.nBaslik * ((yaziBoyutu + 84) * 1.35 + 52)) * tahminOrani
}

// ════════════════════════════════════════════════════
// Font/boyut değişiminde OKUMA YERİNİ KORU (sayfa atlamasın)
// Değişimden önce en üstte görünen satırı yakala; reflow sonrası aynı satırı
// aynı yüksekliğe geri çek. useLayoutEffect → paint öncesi, kayma/flash yok.
// ════════════════════════════════════════════════════
const fontAnkorRef = useRef(null)
const aaAcikRef = useRef(false)
// Okunabilir alanın üst referans Y'si (üst bar altı)
const ustReferansY = () => {
  const el = scrollRef.current
  if (!el) return 0
  return el.getBoundingClientRect().top + ((barKonum === "ust" && barGorunur) ? barYuk : 0) + 4
}
// En üstte (referansın altında) görünen ilk satırı yakala → {satir, ofset, oran}
// `oran`: referans çizgisinin paragrafın NERESİNE düştüğü (0-1). Genişlik değişince
// paragraf yeniden sarılıp uzuyor/kısalıyor; piksel ofseti aynı kalırsa paragrafın
// içinde başka bir satıra düşülüyordu (uzun paragrafta ~140 harf kayma ölçüldü).
// Oran, yeni yükseklikte aynı göreli noktayı veriyor.
// Satırlar belge sırasında → alt kenarları artan → İKİLİ ARAMA (her satırın
// rect'ini okumak binlerce satırlık kitapta pahalıydı; artık ~12 okuma).
const ustSatirYakala = () => {
  const el = scrollRef.current
  if (!el) return null
  const refY = ustReferansY()
  const satirlar = el.querySelectorAll("[data-satir]")
  let lo = 0, hi = satirlar.length - 1, bul = -1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (satirlar[mid].getBoundingClientRect().bottom > refY + 1) { bul = mid; hi = mid - 1 }
    else lo = mid + 1
  }
  if (bul < 0) return null
  const r = satirlar[bul].getBoundingClientRect()
  const ofset = r.top - refY
  const oran = ofset < 0 && r.height > 0 ? Math.min(1, -ofset / r.height) : 0
  return { satir: satirlar[bul].getAttribute("data-satir"), ofset, oran }
}
// Yakalanan satırı aynı yüksekliğe geri çek
const ustSatirGeriYukle = (ank) => {
  const el = scrollRef.current
  if (!el || !ank || !ank.satir) return
  const h = el.querySelector(`[data-satir="${ank.satir}"]`)
  if (!h) return
  const r = h.getBoundingClientRect()
  const hedef = ank.oran > 0 ? -ank.oran * r.height : ank.ofset
  koruyarakKaydir(el, (r.top - ustReferansY()) - hedef)
}
// Kaydırma efektinin içinden (bağımlılıksız) en güncel işleve ulaşmak için
const ustSatirYakalaRef = useRef(null)
const fontDegisimRef = useRef(0)   // kaydırma çıpası bu sürede devreye girmez
// Konumu KORUMAK için yapılan kaydırmalar (hafif doldurma, satır geri çekme) çıpaya bildirilir;
// çıpa onları gidiş saymaz (KAYDIRMA ÇIPASI notu)
const capaKaydirRef = useRef(null)
const koruyarakKaydir = (el, d) => {
  const u = hassasKaydir(el, d)
  hafifKendiRef.current = { t: performance.now(), st: el.scrollTop }
  capaKaydirRef.current?.(u)
}
ustSatirYakalaRef.current = ustSatirYakala

// ════════════════════════════════════════════════════
// Scroll takibi
// ════════════════════════════════════════════════════

useEffect(() => {
  const el = scrollRef.current
  if (!el) return
  if (stabilGenislikRef.current == null) stabilGenislikRef.current = el.clientWidth
  const sayfaNolari = kitapMetni.map(sf => sf.sayfa)
  /* KAYDIRMA ÇIPASI (11 Aralık 2026) — gidişten sonra (aramadan açılış gibi) doğru yere gelip
     ardından başka bir yere kayma durumu ile karşılaştık. iOS Safari tarayıcının kendi kaydırma
     çıpasını (overflow-anchor) desteklemiyor; görünen yerin ÜSTÜNDE bir şey uzayınca (yer-tutucu →
     tam sayfa, hafif → tam, geç gelen anlam/lügat verisi, başlık sığdırma, font yüklenmesi)
     okunan yer aşağı itiliyordu. Gidişin hizalama döngüsü bittikten sonraki uzamalar telafi
     edilmiyordu. Artık ekranın ortasına yakın bir satır çıpa tutuluyor; içerik boyu her
     değiştiğinde o satır ekranda aynı yükseklikte kalacak şekilde scrollTop düzeltiliyor.
     Tarayıcının kendi çıpası (Chromium) kapatıldı ki iki düzeltme üst üste binmesin.
     (12 Aralık 2026) İlk sürümde satır her kaydırma olayında elementsFromPoint ile aranıyordu;
     kaydırmanın en pahalı işi oydu (ölçümde ~2 sn/150 adım), kasma ve geç dolan sayfalar
     görüldü. Artık çıpa ekranın bandında kaldıkça yalnız tek ölçümle izleniyor; banttan
     çıkınca sayfa ve satır ikili aramayla bulunuyor. */
  let capa = null
  // GİDİŞTEN HEMEN SONRA GENİŞLİK DEĞİŞİMİ: yön (dikey/yatay) aynı kaldıysa bu bir dönme değil,
  // açılışta yerleşimin oturmasıdır; dönme işleyicisi gidişten önceki konuma geri çekmesin.
  const yonu = () => (window.innerWidth > window.innerHeight ? "y" : "d")
  let stabilYon = yonu()
  const genislikDegisti = () => {
    if (!donmeKilidiRef.current && yonu() === stabilYon && performance.now() - gezinmeZamanRef.current < 3000) {
      stabilGenislikRef.current = el.clientWidth
      capaSec()
      return
    }
    stabilYon = yonu()
    capa = null
    if (donmeTetikRef.current) donmeTetikRef.current()
  }
  // ELLE KAYDIRMA SÜRERKEN (parmak basılı ya da fırlatma sürüyor) scrollTop yazılmaz (capaTut notu).
  let parmak = false, sonElle = 0, sonOlay = 0
  const ellePB = () => { parmak = true; sonElle = performance.now() }
  const elleBitti = () => { parmak = false; sonElle = performance.now() }
  const elleTeker = () => { sonElle = performance.now() }
  el.addEventListener("touchstart", ellePB, { passive: true })
  el.addEventListener("touchend", elleBitti, { passive: true })
  el.addEventListener("touchcancel", elleBitti, { passive: true })
  el.addEventListener("wheel", elleTeker, { passive: true })
  const elleKayiyor = () => parmak || (performance.now() - sonElle < 2500 && performance.now() - sonOlay < 160)
  // y yüksekliğindeki sayfa (sayfalar sıralı → ikili arama; eksik ref varsa düz tarama)
  const sayfaBul = (y) => {
    let bulunan = null, eksik = false
    let alt = 0, ust = sayfaNolari.length - 1
    while (alt <= ust) {
      const o = (alt + ust) >> 1
      const ref = sayfaRefs.current[sayfaNolari[o]]
      if (!ref) { eksik = true; break }
      if (ref.getBoundingClientRect().top <= y) { bulunan = sayfaNolari[o]; alt = o + 1 } else ust = o - 1
    }
    if (eksik) {
      bulunan = null
      for (const [no, ref] of Object.entries(sayfaRefs.current)) {
        if (!ref) continue
        const r = ref.getBoundingClientRect()
        if (r.top <= y && r.bottom >= y) { bulunan = Number(no); break }
        if (r.top <= y) bulunan = Number(no)
      }
    }
    return bulunan
  }
  const capaSec = () => {
    capa = null
    if (kitapModuRef.current) return
    const r = el.getBoundingClientRect()
    if (!r.height) return
    const y = r.top + r.height * 0.4
    const no = sayfaBul(y)
    const sf = no != null ? sayfaRefs.current[no] : null
    if (!sf) return
    const satirlar = sf.querySelectorAll("[data-satir]")
    let lo = 0, hi = satirlar.length - 1, bul = -1
    while (lo <= hi) {
      const m = (lo + hi) >> 1
      if (satirlar[m].getBoundingClientRect().bottom > y) { bul = m; hi = m - 1 } else lo = m + 1
    }
    if (bul < 0) return
    const sat = satirlar[bul]
    capa = { el: sat, anahtar: sat.getAttribute("data-satir"), top: sat.getBoundingClientRect().top, st: el.scrollTop }
  }
  // Çıpa satırı beklenen yerde değilse (arada içerik uzadıysa) geri getir. Kaydırma olayında da
  // çağrılır: olay, boy değişimi gözlemcisinden ÖNCE gelip düzeni okuyabiliyor; o an çıpa yeniden
  // seçilirse kayma "olmuş" sayılıp telafi edilmiyordu. Çıpa ekranın bandındaysa yeniden aranmaz.
  const capaTut = () => {
    const c = capa
    if (c && performance.now() - fontDegisimRef.current >= 700) {
      const sat = c.el.isConnected ? c.el : el.querySelector(`[data-satir="${c.anahtar}"]`)
      if (sat) {
        const beklenen = c.top - (el.scrollTop - c.st)   // arada kaydırma olduysa o pay düşülür
        let ust = sat.getBoundingClientRect().top
        const fark = ust - beklenen
        // 1,5 px altı ölçüm gürültüsü. Elle kaydırma (parmak ya da fırlatma) sürerken HİÇ yazılmaz
        // (14 Aralık 2026): iOS fırlatmayı arayüz tarafında sürdürürken scrollTop yazımı okunan
        // değere yansımıyor; her olayda aynı fark yeniden eklenip okunan yer sayfalarca atlıyordu.
        if (Math.abs(fark) > 0.6 && !elleKayiyor()) { hassasKaydir(el, fark); hafifKendiRef.current = { t: performance.now(), st: el.scrollTop }; ust = sat.getBoundingClientRect().top }
        const r = el.getBoundingClientRect()
        if (ust > r.top + r.height * 0.08 && ust < r.top + r.height * 0.75) {
          capa = { el: sat, anahtar: c.anahtar, top: ust, st: el.scrollTop }
          return
        }
      }
    }
    capaSec()
  }
  capaKaydirRef.current = (d) => { if (capa) capa.st += d }
  function onScroll() {
    /* KİTAP MODU (5 Kasım 2026 — kitap moduna geçince kitap baştan açılıyordu). Kutu gizlenip içi boşalınca tarayıcı scrollTop'u
       sıfırlayıp bir scroll olayı gönderiyor; gizli kutuda bütün ölçüler 0 olduğundan
       aşağıdaki arama 1. sayfayı "bulup" mevcutSayfa'yı ezer. Kitap modunda takip yok. */
    if (kitapModuRef.current) { capa = null; return }
    sonOlay = performance.now()
    sonScrollRef.current = el.scrollTop
    // EKRAN DÖNERKEN konum takibi DONAR. Dönme sırasında tarayıcı scrollTop'u piksel
    // olarak koruduğu için gelen scroll olayları YANLIŞ sayfayı gösterir; burada
    // mevcutSayfa/sonKonumRef güncellenirse geri çekeceğimiz konum da bozulur.
    if (donmeKilidiRef.current) return
    // GENİŞLİK DEĞİŞMİŞ ama kilit henüz yok: iOS yerleşimi dönme olayından ÖNCE
    // yapıp bu kaydırma olayını gönderdi. Bu olay konum SAYILMAZ — dönmeyi buradan
    // başlat (çıpa, önceki kararlı çıpa olur).
    if (el.clientWidth !== stabilGenislikRef.current) {
      genislikDegisti()
      return
    }
    capaTut()
    // Kararlı çıpa: kaydırma durulunca bir kez oku (her olayda satır aramak pahalı)
    if (cipaZamanRef.current) clearTimeout(cipaZamanRef.current)
    cipaZamanRef.current = setTimeout(() => {
      cipaZamanRef.current = null
      if (donmeKilidiRef.current || el.clientWidth !== stabilGenislikRef.current) return
      stabilCipaRef.current = ustSatirYakalaRef.current ? ustSatirYakalaRef.current() : null
    }, 140)
    // Aa paneli açıkken kullanıcı kaydırırsa font-ankorunu tazele (geri çekilecek satır güncel kalsın)
    if (aaAcikRef.current) fontAnkorRef.current = ustSatirYakala()
    const merkez = el.getBoundingClientRect().top + el.clientHeight / 2
    const bulunan = sayfaBul(merkez)
    if (bulunan != null) {
      setMevcutSayfa(bulunan)
      maxSayfaGuncelle(bulunan)
      const ref = sayfaRefs.current[bulunan]
      if (ref) {
        const r = ref.getBoundingClientRect()
        const oran = Math.max(0, Math.min(1, (merkez - r.top) / Math.max(1, r.height)))
        sonKonumRef.current = { sayfa: bulunan, oran }
      }
    }
  }
  el.addEventListener("scroll", onScroll, { passive: true })
  sayfaTakipRef.current = onScroll
  onScroll()
  // Kaydırma alanının GENİŞLİĞİ değişince (dönme, pencere boyutu) dönme işleyicisi —
  // orientationchange/medya sorgusu geç gelse ya da hiç gelmese de yakalanır.
  let ro = null
  try {
    ro = new ResizeObserver(() => {
      if (stabilGenislikRef.current != null && el.clientWidth !== stabilGenislikRef.current) genislikDegisti()
    })
    ro.observe(el)
  } catch {}
  // İçerik boyu değişince çıpa satırını yerinde tut (yukarıdaki not)
  let icerikRo = null
  try {
    icerikRo = new ResizeObserver(() => {
      if (kitapModuRef.current || donmeKilidiRef.current || el.clientWidth !== stabilGenislikRef.current) { capa = null; return }
      capaTut()   // yazı ayarı değişirken (700 ms) yalnız çıpa tazelenir; geri çekmeyi font efekti yapıyor
    })
    if (el.firstElementChild) icerikRo.observe(el.firstElementChild)
  } catch {}
  return () => {
    el.removeEventListener("scroll", onScroll)
    el.removeEventListener("touchstart", ellePB); el.removeEventListener("touchend", elleBitti)
    el.removeEventListener("touchcancel", elleBitti); el.removeEventListener("wheel", elleTeker)
    try { ro && ro.disconnect() } catch {}
    try { icerikRo && icerikRo.disconnect() } catch {}
    capaKaydirRef.current = null
    if (cipaZamanRef.current) { clearTimeout(cipaZamanRef.current); cipaZamanRef.current = null }
  }
}, [yukleniyor, kitapMetni])

// Aa paneli açılınca üst satırı yakala (ref senkronu + ilk ankor)
useEffect(() => { aaAcikRef.current = aaAcik }, [aaAcik])
useEffect(() => { if (aaAcik) fontAnkorRef.current = ustSatirYakala() }, [aaAcik])

// İçindekiler açılınca okunan başlık bulunur; ona inen dallar ve kendi alt başlıkları açılır (liste bundan sonra çizilir)
useLayoutEffect(() => {
  if (!menuAcik || !icindekiler?.length) { setFihristKonum(null); return }
  const agac = icindekilerAgaci(icindekiler), yol = fihristYolu(agac, fihristKonumuBul())
  const tekKok = agac.length === 1 && agac[0].cocuklar.length ? agac[0].idx : null
  if (kulliyatEseri) fihristKoy(id, agac)
  setMenuAcikDugum(s => {
    const n = new Set(s)
    yol.forEach(i => (i === tekKok ? n.delete(i) : n.add(i)))   // tek kökte küme "kapatıldı" demek
    return n
  })
  setFihristKonum(yol)
}, [menuAcik, icindekiler])   // eslint-disable-line react-hooks/exhaustive-deps
// Okunan yer değiştiyse (ya da sıra değişince) liste o başlığa kayar; değişmediyse bırakılan yere döner
const fihristSonRef = useRef("")
useLayoutEffect(() => {
  const l = menuListeRef.current
  if (!menuAcik || !fihristKonum || !l || icArama.trim()) return
  const anahtar = `${icSiraGecerli}|${fihristKonum.join(".")}`, h = l.querySelector("[data-fihrist-konum]")
  if (h && fihristSonRef.current !== anahtar) l.scrollTop += h.getBoundingClientRect().top - l.getBoundingClientRect().top - l.clientHeight * 0.3
  else l.scrollTop = menuScrollRef.current
  fihristSonRef.current = anahtar
}, [menuAcik, fihristKonum, icSiraGecerli])   // eslint-disable-line react-hooks/exhaustive-deps

// Font/boyut/aralık/hizalama değişince: reflow sonrası aynı satıra geri çek (paint öncesi)
const fontIlkRef = useRef(true)
useLayoutEffect(() => {
  if (fontIlkRef.current) { fontIlkRef.current = false; return }  // ilk mount: atla
  const ank = fontAnkorRef.current
  if (!ank) return
  fontDegisimRef.current = performance.now()
  ustSatirGeriYukle(ank)
  // Font-family DEĞİŞİMİNDE yeni font ASENKRON yüklenip metni yeniden akıtabilir → tek restore
  // yetmez. rAF + kısa timeout + fonts.ready ile birkaç kez geri çek (OtoFit/başlık de geç oturabilir).
  const rafId = requestAnimationFrame(() => ustSatirGeriYukle(ank))
  const t1 = setTimeout(() => ustSatirGeriYukle(ank), 90)
  const t2 = setTimeout(() => ustSatirGeriYukle(ank), 260)
  let iptal = false
  try { document.fonts && document.fonts.ready && document.fonts.ready.then(() => { if (!iptal) ustSatirGeriYukle(ank) }) } catch {}
  return () => { cancelAnimationFrame(rafId); clearTimeout(t1); clearTimeout(t2); iptal = true }
}, [yaziBoyutu, satirAraligi, harfAraligi, kelimeAraligi, hizalama, arapBoyutu, baslikBoyutu, fontSecimler, tamGenislik, kenarBosluk])

// ── Son okuma konumu: çıkışta kaydet, açılışta geri dön (sistemi yormadan)
const konumKaydet = useCallback(() => {
  const k = sonKonumRef.current
  if (!k || !id) return
  try { localStorage.setItem(`vukuf_son_konum_${id}`, JSON.stringify(k)) } catch {}
}, [id])

// Arama/Tefeül'den mi gelindi? (bir kez oku, bayrağı temizle → yalnız bu kitapta göster)
useEffect(() => {
  try {
    const d = localStorage.getItem("vukuf-donus")
    const g = gelinenEser(id)
    if (g) { setDonusEser(g); setDonusTip("eser"); localStorage.removeItem("vukuf-donus"); return }
    if (d === "arama" || d === "tefeul" || d === "gecmis" || d === "kayitlar" || d === "paylasim") {
      setDonusTip(d)
      localStorage.removeItem("vukuf-donus")
    }
  } catch {}
}, [])

// PAYLAŞ seçim kipi: metne dokunuş YAKALANIR (lügat, dipnot vb. açılmaz) → cümle + kelime
useEffect(() => {
  if (!paylasSecim) return
  const el = scrollRef.current
  if (!el) return
  const tik = (e) => {
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation?.()
    const s = dokunulanSecim(e.clientX, e.clientY, e.target)
    if (!s || !(s.cumle || s.kelime)) return
    // Seçilen cümle kutuyla işaretlenir (::highlight iPhone'da silinmeyebiliyor — paylasimSecim.js)
    try { paylasKutuSilRef.current?.(); paylasKutuSilRef.current = araligiKutula(s.cumleAralik, `${theme.accent}40`) } catch { /* yoksay */ }
    setPaylasSecim(false)
    setPaylasVeri({
      tip: "kitap", kitapId: id, kitapAdi: (kitap && kitap.baslik) || "",
      sayfa: s.sayfa, satir: s.satir, cumle: s.cumle || s.kelime, kelime: s.kelime,
    })
  }
  el.addEventListener("click", tik, true)
  return () => el.removeEventListener("click", tik, true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [paylasSecim, id])

// Kaydetme: yalnız sekme gizlenince / sayfa kapanınca / bileşen sökülünce (scroll'da değil)
useEffect(() => {
  const gizlenince = () => { if (document.visibilityState === "hidden") konumKaydet() }
  window.addEventListener("pagehide", konumKaydet)
  document.addEventListener("visibilitychange", gizlenince)
  return () => {
    konumKaydet()
    window.removeEventListener("pagehide", konumKaydet)
    document.removeEventListener("visibilitychange", gizlenince)
  }
}, [konumKaydet])

// Açılışta: önce Arama'dan gelen hedef (varsa) → o satıra git + vurgula;
// yoksa son okuma konumuna dön. (yalnız bir kez, kitap yüklendikten sonra)
useEffect(() => {
  if (yukleniyor || !kitapMetni.length || konumYuklendiRef.current) return
  /* AÇILIŞ ÖRTÜSÜ HİZALAMA BİTİNCE KALKAR (14 Aralık 2026): dışarıdan (Kayıtlar, Arama, Geçmiş,
     paylaşım) gelince örtü hemen kalktığı için sayfalar yerleşirken okunan yerin sayfalarca
     gezdiği görülüyor, bu sırada kaydırınca da atlıyordu. Artık örtü hedef oturunca kalkar
     (en geç 2,5 sn). */
  let gosterildi = false
  const acilistaGoster = () => { if (!gosterildi) { gosterildi = true; okumayiGoster() } }
  const yedek = setTimeout(acilistaGoster, 2500)
  void yedek

  // 1) Arama hedefi (Arama.jsx'ten): kullanıcıya göstermeden o sonuca git
  let aramaHedef = null
  try { aramaHedef = JSON.parse(localStorage.getItem("vukuf-arama-hedef") || "null") } catch {}
  if (aramaHedef && aramaHedef.kitapId === id) {
    konumYuklendiRef.current = true
    try { localStorage.removeItem("vukuf-arama-hedef") } catch {}
    const sn = Math.min(Math.max(1, aramaHedef.sayfaNo || 1), kitapMetni.length)
    // DÖNÜŞ NOKTASI: bu kitapta daha önce kalınan yer (kitabın başıysa bırakılmaz)
    try {
      const onceki = JSON.parse(localStorage.getItem(`vukuf_son_konum_${id}`) || "null")
      if (onceki && onceki.sayfa && (onceki.sayfa > 1 || (onceki.oran || 0) > 0.02)) donusBirak(aramaHedef.kaynak === "paylasim" ? "paylasim" : "arama", sn, onceki)
    } catch { /* yoksay */ }
    // Paylaşılan bağlantıyla gelindiyse (data/paylasim.js) kısa not + daha uzun vurgu
    const paylasimdan = aramaHedef.kaynak === "paylasim"
    if (paylasimdan) setPaylasimNotu(aramaHedef.not || (kitap && kitap.baslik) || "")
    maxSayfaGuncelle(sn)
    setTimeout(() => {
      elemanaGit(sn,
        () => document.querySelector(`[data-satir="${sn}-${aramaHedef.satirIdx}"]`),
        0, false, (el) => {
          aramaVurgula(sn, el,
            aramaHedef.genislet ? cumleyeGenislet(el, aramaHedef.aranan) : aramaHedef.aranan,
            true, false, null, paylasimdan ? 8000 : 3600)
          acilistaGoster()   // hizalama oturdu → açılış örtüsü solar
        })
    }, 200)
    return
  }

  // 1') KÜLLİYAT FİHRİSTİ: başka eserin menüsünden seçilen başlık
  const fihristHedef = kulliyatHedefi(id)
  if (fihristHedef) {
    konumYuklendiRef.current = true
    const sn = Math.min(Math.max(1, fihristHedef.sayfa), kitapMetni.length)
    try {
      const onceki = JSON.parse(localStorage.getItem(`vukuf_son_konum_${id}`) || "null")
      if (onceki && onceki.sayfa && (onceki.sayfa > 1 || (onceki.oran || 0) > 0.02)) donusBirak("icindekiler", sn, onceki)
    } catch { /* yoksay */ }
    maxSayfaGuncelle(sn)
    setTimeout(() => basligaGit(sn, fihristHedef.satir, fihristHedef.oran || 0, fihristHedef.baslik, fihristHedef.seviye, fihristHedef.aciklama, acilistaGoster), 200)
    return
  }

  // 1a) GEÇMİŞ'TEN KÖPRÜ (4 Ekim 2026): { kitapId, sayfa, oran, merkez? } — okuma
  //     oturumunun başlangıcı ya da bitişi. Konum dönüş noktalarıyla aynı üst
  //     referansta ölçüldü (merkez: true ise ekran ortası referansı).
  let gecmisHedef = null
  try { gecmisHedef = JSON.parse(localStorage.getItem(OKUMA_HEDEF_ANAHTAR) || "null") } catch {}
  if (gecmisHedef && gecmisHedef.kitapId === id && gecmisHedef.sayfa) {
    konumYuklendiRef.current = true
    try { localStorage.removeItem(OKUMA_HEDEF_ANAHTAR) } catch {}
    const sn = Math.min(Math.max(1, gecmisHedef.sayfa), kitapMetni.length)
    try {
      const onceki = JSON.parse(localStorage.getItem(`vukuf_son_konum_${id}`) || "null")
      if (onceki && onceki.sayfa && (onceki.sayfa > 1 || (onceki.oran || 0) > 0.02)) donusBirak(gecmisHedef.kaynak === "kayitlar" ? "kayitlar" : "gecmis", sn, onceki)
    } catch { /* yoksay */ }
    maxSayfaGuncelle(sn)
    setTimeout(() => {
      const el = scrollRef.current
      if (gecmisHedef.merkez && el) sayfayaGit(sn, gecmisHedef.oran || 0, 0, el.clientHeight / 2, acilistaGoster)
      else sayfayaGit(sn, gecmisHedef.oran || 0, 0, null, acilistaGoster)
    }, 160)
    return
  }

  // 1b) Kur'an atıfından "Okumaya dön" ile geri gelindiyse → tam KAYNAK SATIRA odaklan + işaretle
  let donusOdak = null
  try { donusOdak = JSON.parse(localStorage.getItem("vukuf-okuma-donus-odak") || "null") } catch {}
  if (donusOdak && donusOdak.kitapId === id && donusOdak.satirKey) {
    konumYuklendiRef.current = true
    try { localStorage.removeItem("vukuf-okuma-donus-odak") } catch {}
    const sn = Math.min(Math.max(1, donusOdak.sayfa || 1), kitapMetni.length)
    maxSayfaGuncelle(sn)
    setTimeout(() => {
      elemanaGit(sn,
        () => document.querySelector(`[data-satir="${donusOdak.satirKey}"]`),
        0, false, (el) => { aramaVurgula(sn, el, "", true, true); acilistaGoster() })   // satırın tamamını işaretle (Arapça bölüm dahil)
    }, 240)
    return
  }

  // 2) Son okuma konumu
  konumYuklendiRef.current = true
  let kayitli = null
  try { kayitli = JSON.parse(localStorage.getItem(`vukuf_son_konum_${id}`) || "null") } catch {}
  if (kayitli && kayitli.sayfa > 1 || (kayitli && kayitli.oran > 0.02)) {
    const hedef = Math.min(Math.max(1, kayitli.sayfa || 1), kitapMetni.length)
    maxSayfaGuncelle(hedef)   // üstteki sayfalar hafif render → yukarı kaydırma sıçramaz
    setTimeout(() => { try { tahminOraniOlc() } catch { /* yoksay */ } sayfayaGit(hedef, kayitli.oran || 0, 0, null, acilistaGoster) }, 160)
  } else {
    okumayiGoster()   // hedef yok (baştan) → hemen aç
  }
}, [yukleniyor, kitapMetni, id])

// Hafif sayfaları arkada doldur: kullanıcı kaydırmıyorken okunan yerden yukarı doğru küçük parçalar
useEffect(() => {
  if (yukleniyor || !okumaHazir || kitapModu) return
  const el = scrollRef.current
  if (!el) return
  let iptal = false, zaman = null
  const adim = () => {
    if (iptal) return
    const liste = hafifRef.current
    // Aralıklar birleşik: doldurulacak en yüksek boşluk, son aralığın başının hemen altı
    let p = null
    for (let i = liste.length - 1; i >= 0; i--) if (liste[i][0] > 1) { p = liste[i][0] - 1; break }
    if (p == null) return
    const sim = performance.now()
    // Menü ya da bir panel açıkken de bekler: arkadaki sayfa yerinde dursun (14 Aralık 2026)
    const menuAcik_ = !!document.querySelector("[data-orta-menu-acik], .okuma-panel")
    if (menuAcik_ || elleHareketRef.current.parmak || sim - elleHareketRef.current.son < 500 || sim - gezinmeZamanRef.current < 700) { zaman = setTimeout(adim, 200); return }
    // Çıpa: ŞU AN ekranın üstündeki satır. Eskiden mevcutSayfa kullanılıyordu; bir gidişin hemen
    // ardından o henüz eski sayfayı gösterebiliyordu ve araya eklenen sayfalar kadar kaydırma
    // yapılıp okunan yer başka bir sayfaya atlıyordu (nadir).
    const u = ustSatirYakalaRef.current ? ustSatirYakalaRef.current() : null
    const capa = (u && el.querySelector(`[data-satir="${u.satir}"]`)) || sayfaRefs.current[mevcutSayfaRef.current]
    hafifCapaRef.current = capa ? { el: capa, ust: capa.getBoundingClientRect().top } : null
    // Denetim, çizim ve konum düzeltmesi aynı görevde: arada dokunuş girip düzeltme parmak
    // ekrandayken yazılmasın
    flushSync(() => hafifEkle(Math.max(1, p - HAFIF_ADIM + 1), p))
    zaman = setTimeout(adim, HAFIF_ARA)
  }
  zaman = setTimeout(adim, 500)
  return () => { iptal = true; clearTimeout(zaman) }
}, [yukleniyor, okumaHazir, kitapModu, maxSayfa])   // eslint-disable-line react-hooks/exhaustive-deps
/* ELLE KAYDIRMA İZİ (14 Aralık 2026) — bir gidişten hemen sonra kaydırınca okunan yerin birkaç sayfa
   ileri atlaması durumu ile karşılaştık. Doldurma efekti `maxSayfa` her arttığında yeniden kuruluyor,
   kendi içindeki "son hareket" sayacı sıfırlanıyordu; gidişten sonra aşağı kaydırırken her yeni sayfada
   doldurma, kullanıcı hâlâ kaydırırken çalışıp üstteki sayfaları büyütüyor ve konumu düzeltmek için
   scrollTop yazıyordu (iOS'ta fırlatma sırasında yazım kayıyor). İz artık efektten bağımsız bir ref'te;
   parmak ekrandayken ve fırlatma bitene dek doldurma bekler. */
const elleHareketRef = useRef({ parmak: false, son: 0 })
useEffect(() => {
  const el = scrollRef.current
  if (!el) return
  const h = elleHareketRef.current
  // Kendi yazımımızın olayı sayılmaz; ama konum yazdığımızdan farklıysa (fırlatma sürüyor) sayılır.
  // Eskiden yalnız süreye bakılıyordu: doldurma 40 ms'de bir yazınca fırlatmanın olayları hep
  // "kendi yazımı" sayılıp doldurma fırlatma sürerken de çalışabiliyordu.
  const kaydi = () => {
    const k = hafifKendiRef.current, sim = performance.now()
    if (h.parmak || sim - k.t > 80 || Math.abs(el.scrollTop - k.st) > 1.5) h.son = sim
  }
  const bas = () => { h.parmak = true; h.son = performance.now() }
  const bit = () => { h.parmak = false; h.son = performance.now() }
  el.addEventListener("scroll", kaydi, { passive: true })
  el.addEventListener("touchstart", bas, { passive: true })
  el.addEventListener("touchend", bit, { passive: true })
  el.addEventListener("touchcancel", bit, { passive: true })
  el.addEventListener("wheel", bit, { passive: true })
  return () => {
    el.removeEventListener("scroll", kaydi); el.removeEventListener("touchstart", bas)
    el.removeEventListener("touchend", bit); el.removeEventListener("touchcancel", bit); el.removeEventListener("wheel", bit)
  }
}, [yukleniyor, okumaHazir])
// Doldurulan parça okunan yerin üstündeyse okunan yer kaymasın
useLayoutEffect(() => {
  const c = hafifCapaRef.current
  if (!c) return
  hafifCapaRef.current = null
  const el = scrollRef.current
  if (!el || !c.el.isConnected) return
  const fark = c.el.getBoundingClientRect().top - c.ust
  if (Math.abs(fark) > 0.5) koruyarakKaydir(el, fark)
}, [hafifAraliklar])

/* KESİN SAYFA YÜKSEKLİĞİ (21 Aralık 2026) — eser ilk açılışta bir yerde başlayıp başka yere
   sıçrıyor, kaydırınca da sayfalarca atlıyordu. Kök sebep: henüz çizilmemiş sayfalar TAHMİNÎ
   yükseklikte yer tutucuydu; çizilince gerçek boya geçiyor, okunan yerin üstündeki her fark
   içeriği itiyordu. iOS'ta fırlatma sürerken scrollTop yazımı tutmadığı için çıpa düzeltmesi de
   yapılamıyordu. Artık sayfalar, kullanıcı kaydırmıyorken, görünmez bir ölçü kutusunda ekrandaki
   çizimin aynısıyla (sayfaIcerik) okunan yerden dışa doğru küçük gruplar hâlinde ölçülür; ölçü
   yer tutucuya yazılır. Okunan yerin üstündeki yer tutucular değişirken okunan satır yerinde
   tutulur. Sonradan çizilen sayfa aynı yükseklikte olduğu için hiçbir şey kaymaz.
   Ölçüler eser + yerleşim imzasıyla (genişlik, yazı ayarları) saklanır: sonraki açılışta hemen
   kesin. Yazı ayarı ya da genişlik değişince imza değişir, ölçüm baştan yapılır. */
const icerikRef = useRef(null)
const yukRef = useRef({ imza: "", y: new Map(), degisti: false })
const olcuApiRef = useRef(null)       // OlcuKutusu: grup → Promise<{ sayfa: px }>
const olculenRef = useRef(0)          // bu açılışta ölçülen sayfa sayısı
const [olcuEn, setOlcuEn] = useState(0)
const YUK_ANAHTAR = `vukuf-sayfa-yuk-${id}`
const yukImzasi = () => {
  const k = icerikRef.current
  if (!k || kitapModu) return ""
  const cs = getComputedStyle(k)
  // Kesirli genişlik: yuvarlanırsa ölçü kutusunda satırlar başka yerden kırılabiliyor
  const en = Math.round((k.getBoundingClientRect().width - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0)) * 100) / 100
  if (en < 50) return ""
  return [en, yaziBoyutu, satirAraligi, harfAraligi, kelimeAraligi, hizalama, metinFont, arapcaFont, arapBoyutu, baslikBoyutu, baslikFont,
    altAnlamAcik && (anlamVar ? anlamVeri : (genelLugat ? genelHazir : lugatHazir)) ? "a" : "-", lugatEtkin ? "l" : "-", notImzasi].join("|")
}
const yukKaydet = () => {
  const d = yukRef.current
  if (!d.degisti || !d.imza) return
  d.degisti = false
  try {
    const dizi = kitapMetni.map(sf => d.y.get(sf.sayfa) || 0)
    localStorage.setItem(YUK_ANAHTAR, JSON.stringify({ i: d.imza, y: dizi }))
  } catch { /* kota dolu olabilir */ }
}
// Ölçülenleri yer tutuculara yaz; okunan yerin üstündekiler değişiyorsa okunan satır yerinde kalır
const yukBekleyenRef = useRef(new Set())
const elleHareketVar = () => {
  const h = elleHareketRef.current
  return h.parmak || performance.now() - h.son < 400
}
const yukUygula = (sayfalar) => {
  const el = scrollRef.current
  if (!el) return
  const ust = el.getBoundingClientRect().top
  const isler = []
  // Ölçüm sonucu kullanıcı kaydırmaya başladıktan sonra gelebilir: okunan yerin üstündeki değişiklik
  // (konum düzeltmesi ister) hareket bitene dek bekletilir, alttakiler hemen yazılır
  const hareket = elleHareketVar()
  for (const s of sayfalar) {
    const kap = sayfaRefs.current[s] && sayfaRefs.current[s].querySelector(":scope > [data-yer-tutucu]")
    const h = yukRef.current.y.get(s)
    if (!kap || !h) continue
    if (Math.abs(kap.getBoundingClientRect().height - h) < 0.05) continue
    const yukarida = kap.getBoundingClientRect().bottom <= ust + 2
    if (yukarida && hareket) { yukBekleyenRef.current.add(s); continue }
    yukBekleyenRef.current.delete(s)
    isler.push({ kap, h, yukarida })
  }
  if (!isler.length) return
  const capa = isler.some(x => x.yukarida) && ustSatirYakalaRef.current ? ustSatirYakalaRef.current() : null
  for (const x of isler) x.kap.style.minHeight = `${x.h}px`
  if (capa) ustSatirGeriYukle(capa)
}
// Kayıtlı ölçüler, ilk çizimden hemen sonra (açılıştaki gidişten ÖNCE) yer tutuculara yazılır
const yukDiskten = (imza) => {
  const y = new Map()
  try {
    const k = JSON.parse(localStorage.getItem(YUK_ANAHTAR) || "null")
    if (k && k.i === imza && Array.isArray(k.y)) k.y.forEach((h, i) => { if (h > 0 && kitapMetni[i]) y.set(kitapMetni[i].sayfa, h) })
  } catch { /* yoksay */ }
  return y
}
useLayoutEffect(() => {
  if (yukleniyor || kitapModu || !kitapMetni.length) return
  const imza = yukImzasi()
  if (!imza || yukRef.current.imza === imza) return
  yukRef.current = { imza, y: yukDiskten(imza), degisti: false }
  setOlcuEn(Number(imza.split("|")[0]))
  yukUygula(kitapMetni.map(sf => sf.sayfa))
}, [yukleniyor, kitapModu, kitapMetni])   // eslint-disable-line react-hooks/exhaustive-deps
useEffect(() => {
  if (yukleniyor || kitapModu || !kitapMetni.length) return
  try { if (localStorage.getItem("vukuf-yuk-olcum") === "0") return } catch { /* yoksay */ }   // "0": ölçüm kapalı (karşılaştırma için)
  let iptal = false, z = 0, kayitZ = 0
  const n = kitapMetni.length
  const adim = () => {
    if (iptal) return
    const imza = yukImzasi()
    if (!imza) { z = setTimeout(adim, 400); return }
    const d = yukRef.current
    if (d.imza !== imza) {
      yukKaydet()
      yukRef.current = { imza, y: yukDiskten(imza), degisti: false }
      setOlcuEn(Number(imza.split("|")[0]))
      yukUygula(kitapMetni.map(sf => sf.sayfa))
    }
    // Kullanıcı kaydırırken ya da bir panel açıkken beklenir
    const h = elleHareketRef.current, sim = performance.now()
    // Sayfa sonu dalı açılırken de beklenir (telefonda ölçüm açılmayı geciktiriyordu)
    if (h.parmak || sim - h.son < 300 || sim - gezinmeZamanRef.current < 400 || dalMesgul()) { z = setTimeout(adim, 250); return }
    if (yukBekleyenRef.current.size) yukUygula([...yukBekleyenRef.current])
    // Okunan yerden dışa doğru ölçülmemiş ilk sayfalar
    const y = yukRef.current.y, m = Math.max(0, (kitapSiraNo.get(mevcutSayfaRef.current) || 1) - 1)
    // Okunan yerin yakını (ilk 24 sayfa) hızlı, gerisi seyrek ve tek tek: ölçüm boşta bile kareleri yormasın
    const boyut = olculenRef.current < 24 ? 2 : 1
    const grup = []
    for (let dd = 0; dd < n && grup.length < boyut; dd++) {
      for (const i of [m + dd, m - dd - 1]) {
        if (i < 0 || i >= n || grup.length >= boyut) continue
        const sf = kitapMetni[i]
        if (y.has(sf.sayfa)) continue
        // Çizilmiş sayfa ölçü kutusuna gerek duymaz: gerçek yüksekliği okunur
        const kok = sayfaRefs.current[sf.sayfa]
        const blok = kok && [...kok.children].find(c => c.hasAttribute && !c.hasAttribute("data-yer-tutucu") && c.querySelector && c.querySelector("[data-satir]") && c.parentElement === kok)
        const bh = blok ? Math.round(blok.getBoundingClientRect().height * 100) / 100 : 0
        if (bh > 0) { y.set(sf.sayfa, bh); yukRef.current.degisti = true; continue }
        grup.push({ sayfa: sf.sayfa, i })
      }
    }
    if (!grup.length) {
      if (y.size >= n) { yukKaydet(); return }
      z = setTimeout(adim, 60); return
    }
    if (!olcuApiRef.current) { z = setTimeout(adim, 200); return }
    olcuApiRef.current(grup).then((sonuc) => {
      if (iptal) return
      if (!Object.keys(sonuc).length) { z = setTimeout(adim, 300); return }   // kutu henüz hazır değil
      for (const [sn, hh] of Object.entries(sonuc)) if (hh > 0) { yukRef.current.y.set(Number(sn), hh); yukRef.current.degisti = true; olculenRef.current++ }
      yukUygula(grup.map(g => g.sayfa))
      if (!kayitZ) kayitZ = setTimeout(() => { kayitZ = 0; yukKaydet() }, 4000)   // en çok 4 sn'de bir yazılır
      const ara = olculenRef.current < 24 ? 16 : 160
      // Boşta çalışır (destekleyen tarayıcıda requestIdleCallback; iOS'ta bekleme)
      if (typeof requestIdleCallback === "function") z = setTimeout(() => requestIdleCallback(() => { z = setTimeout(adim, 0) }, { timeout: 500 }), ara)
      else z = setTimeout(adim, ara)
    })
  }
  let fontsZ = 0
  try { (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { if (!iptal) fontsZ = setTimeout(adim, 300) }) } catch { z = setTimeout(adim, 600) }
  return () => { iptal = true; clearTimeout(z); clearTimeout(fontsZ); clearTimeout(kayitZ); yukKaydet() }
  // Yazı ayarları değişince imza değişir; adım bunu kendisi algılar ama döngü yeniden kurulsun
}, [yukleniyor, kitapModu, kitapMetni, yaziBoyutu, satirAraligi, harfAraligi, kelimeAraligi, hizalama, metinFont, arapcaFont, arapBoyutu, baslikBoyutu, baslikFont, altAnlamAcik, anlamVeri, lugatEtkin, notImzasi, tamGenislik, kenarBosluk])   // eslint-disable-line react-hooks/exhaustive-deps

// Güvenlik: içerik en geç bu süre içinde görünür olsun
useEffect(() => {
  if (yukleniyor) return
  const t = setTimeout(okumayiGoster, 1500)
  return () => clearTimeout(t)
}, [yukleniyor, okumayiGoster])

// ════════════════════════════════════════════════════
// Otomatik kaydırma
// ════════════════════════════════════════════════════

/* 16 Kasım 2026 — ortak motor (data/hooks/useOtoKaydirma.js): basılı tutma durdurur, elle
   kaydırma (yukarı da) zorlanmaz, kısa dokunuş alttaki KAYDIRMA MENÜSÜNÜ açar/kapatır
   (hız sürgüsü + rakam, çarpı modu kapatır). Mod açılınca menü bir kez görünür. */
/* Dokunuş (16 Kasım 2026): menü açıkken → menü gizlenir, kayma sürer; menü kapalı ve
   kayarken → duraklar, menü (Devam düğmesiyle) açılır; duraklamışken menü kapalıysa → menü açılır. */
const { hedefRef: otoHedefRef } = useOtoKaydirma({
  elRef: scrollRef, acik: otomatikKaydirma && !kitapModu, hiz: kaydirmaHizi, durdu: otoDurdu,
  // Parmak düğmesi açıkken lügat kelimesi / dipnot dokunuşu kendi penceresini açar, kayma sürer
  etkilesim: otoEtkilesim, etkilesimSecici: ".lugat-kelime, sup",
  onDokun: () => {
    if (popup || dipnotPopup) { setPopup(null); setDipnotPopup(null); return }   // açık pencereyi kapat
    if (kaydirmaMenu) { setKaydirmaMenu(false); return }
    if (!otoDurdu) setOtoDurdu(true)
    setKaydirmaMenu(true)
  },
  onSon: () => setOtomatikKaydirma(false),
  dokunEngel: () => vurguModu || paylasSecim || kayitKonumModu,
})
// Başlatınca menü kapalı, kayma hemen başlar; kapatınca her şey sıfırlanır
// Başlatınca (16 Kasım 2026):
// orta menü kapanır, kayma hemen başlar; kaydırma menüsü yalnız ilk kurulumda görünür.
const [kaydirmaKisa, setKaydirmaKisa] = useState(false)
// İLK KURULUM: hiç ayarlanmadıysa duraklatılmış başlar, menü açık kalır (hız seçilip ▶ ile başlatılır)
const [otoIlk, setOtoIlk] = useState(false)
useEffect(() => {
  setOtoDurdu(false)
  if (otomatikKaydirma) {
    try { ortaMenu && ortaMenu.hemenKapat && ortaMenu.hemenKapat() } catch { /* yoksay */ }
    if (!otoKurulduMu()) { setOtoIlk(true); setOtoDurdu(true); setKaydirmaKisa(false); setKaydirmaMenu(true) }
    else setKaydirmaMenu(false)   // ayarlıysa menü görünmeden hemen kayar
  } else { setKaydirmaMenu(false); setOtoIlk(false) }
}, [otomatikKaydirma]) // eslint-disable-line react-hooks/exhaustive-deps
// İlk kurulumda ▶ ile başlatılınca ayar tamam sayılır
useEffect(() => {
  if (otoIlk && otomatikKaydirma && !otoDurdu) { otoKurulduYaz(); setOtoIlk(false) }
}, [otoDurdu]) // eslint-disable-line react-hooks/exhaustive-deps
useEffect(() => { if (!kaydirmaMenu) setKaydirmaKisa(false) }, [kaydirmaMenu])

// ════════════════════════════════════════════════════
// Font yükle
// ════════════════════════════════════════════════════

useEffect(() => {
  // İlk oturum: varsayılan Türkçe+Arapça fontları zorla yükle ve kalıcı kaydet.
  if (ilkOturumRef.current) {
    fontYukle("bookerly"); fontYukle("kfgqpc")
    try { localStorage.setItem("vukuf-fontlar", JSON.stringify({ turkce: "bookerly", osmanlica: null, arapca: "kfgqpc" })) } catch {}
    ilkOturumRef.current = false
  }
  Object.values(fontSecimler).forEach(fid => { if (fid) fontYukle(fid) })
  // MeQuran'ı HER durumda yükle: kfgqpc/Indopak yedek zincirindeki 'me_quran' adı çözülebilsin
  // (eksik işaretler MeQuran'dan gelsin; yüklü değilse tarayıcı doğrudan serif'e düşerdi).
  fontYukle("me-quran")
}, [fontSecimler, evradKitabiMi])

// ════════════════════════════════════════════════════
// Metin içi arama
// ════════════════════════════════════════════════════

// Arama için satırlar bir kez bölünür (her aramada bütün eseri yeniden bölmesin)
const aramaSatirlari = useMemo(() => kitapMetni.map(sf => (sf.metin || "").split("\n").map(l => l.replace(/^⟦C⟧/, ""))), [kitapMetni])
useEffect(() => {
  if (!aramaMetni.trim() || !kitapMetni.length) { setAramaEslesmeler([]); return }
  // tamArama: birebir (büyük/küçük + şapka/aksan duyarlı); değilse trLower ile normalize
  const aranan = tamArama ? aramaMetni : trLower(aramaMetni)
  // Esnek arama (11 Ekim 2026): "lisanıhal" / "lisan ı hal" / "lisan - ı hal" →
  // "lisan-ı hâl" (data/esnekArama.js). Birebir (*) aramada eski davranış.
  const sorguHazir = tamArama ? null : esnekHazirla(aramaMetni, trLower)
  const eslesmeler = []
  for (let pi = 0; pi < kitapMetni.length; pi++) {
    const sayfa = kitapMetni[pi]
    const satirlar = aramaSatirlari[pi]
    for (let si = 0; si < satirlar.length; si++) {
      const satir = satirlar[si]
      if (satir.startsWith("§")) continue
      let idx, uzunluk
      if (tamArama) {
        idx = satir.indexOf(aranan); uzunluk = aranan.length
        if (idx === -1) continue
      } else {
        const b = esnekBul(satir, sorguHazir, trLower)
        if (!b) continue
        idx = b.bas; uzunluk = b.son - b.bas
      }
      const bas = Math.max(0, idx - 30)
      const son = idx + uzunluk + 50
      const onizleme = (bas > 0 ? "…" : "") + satir.slice(bas, son).trim() + (satir.length > son ? "…" : "")
      eslesmeler.push({ sayfaNo: sayfa.sayfa, satirIdx: si, onizleme })
      if (eslesmeler.length >= 300) break
    }
    if (eslesmeler.length >= 300) break
  }
  setAramaEslesmeler(eslesmeler)
  setAramaIndeks(0)
  setAramaOnizleme(null)
}, [aramaMetni, aramaSatirlari, tamArama])   // eslint-disable-line react-hooks/exhaustive-deps
useEffect(() => { if (!aramaAcik) setAramaOnizleme(null) }, [aramaAcik])
// Önizlemede aranan sözü işaretlemek için (aramayla aynı kural)
const aramaBul = useMemo(() => {
  const q = aramaMetni.trim()
  if (!q) return null
  if (tamArama) return (satir) => { const i = satir.indexOf(q); return i === -1 ? null : { bas: i, son: i + q.length } }
  const h = esnekHazirla(q, trLower)
  return (satir) => esnekBul(satir, h, trLower)
}, [aramaMetni, tamArama])

useEffect(() => { localStorage.setItem("vukuf-yazi-boyutu", yaziBoyutu) }, [yaziBoyutu])
useEffect(() => { localStorage.setItem("vukuf-satir-araligi", satirAraligi) }, [satirAraligi])
useEffect(() => { localStorage.setItem("vukuf-harf-araligi", harfAraligi) }, [harfAraligi])
useEffect(() => { localStorage.setItem("vukuf-kelime-araligi", kelimeAraligi) }, [kelimeAraligi])
useEffect(() => { localStorage.setItem("vukuf-hizalama", hizalama) }, [hizalama])
useEffect(() => { localStorage.setItem("vukuf-arap-boyutu", String(arapBoyutu)) }, [arapBoyutu])
useEffect(() => { localStorage.setItem("vukuf-baslik-boyutu", String(baslikBoyutu)) }, [baslikBoyutu])
useEffect(() => { localStorage.setItem("vukuf-fontlar", JSON.stringify(fontSecimler)) }, [fontSecimler])
useEffect(() => { barKonumYaz(barKonum) }, [barKonum])
// Bar yüksekliğini ölç (safe-area padding dahil offsetHeight); dönme/yeniden boyutta güncelle
useLayoutEffect(() => {
  const el = barRef.current
  if (!el) return
  const olc = () => {
    const h = el.offsetHeight; if (h && barKonum !== "orta") setBarYuk(prev => (Math.abs(prev - h) > 1 ? h : prev))
    // Sarma tespiti + DENGELİ DAĞITIM (barSatirOlc). Doğal sarma 1. satırı tıka basa doldurup
    // 2. satırı neredeyse boş bırakıyordu. Bunun yerine gereken satır sayısı bulunur ve öğeler
    // satır genişlikleri birbirine en yakın olacak biçimde bölünür; kırma noktalarına tam
    // genişlikte, yüksekliksiz görünmez ayraç konur.
    const { cokSatir, kes } = barSatirOlc(el)
    setBarCokSatir(cokSatir)
    setBarSatirKes(p => (p.length === kes.length && p.every((v, i) => v === kes[i]) ? p : kes))
  }
  barOlcRef.current = olc
  olc()
  let ro
  try { ro = new ResizeObserver(olc); ro.observe(el) } catch {}
  window.addEventListener("resize", olc); window.addEventListener("orientationchange", olc)
  // Fontlar yüklenince yeniden ölç (metin metrikleri değişip barı büyütebilir) —
  // sonra padding geçişini AÇ. Böylece açılıştaki ölçüm düzeltmesi animasyonsuz olur:
  // içerik "boşluklu açılıp sonra kayma" yapmaz; geçiş yalnız bar göster/gizle için kalır.
  let zaman
  const gecisiAc = () => setGecisHazir(true)
  if (typeof document !== "undefined" && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { olc(); zaman = setTimeout(gecisiAc, 80) }).catch(() => { zaman = setTimeout(gecisiAc, 400) })
  } else {
    zaman = setTimeout(gecisiAc, 400)
  }
  return () => { try { ro && ro.disconnect() } catch {}; window.removeEventListener("resize", olc); window.removeEventListener("orientationchange", olc); if (zaman) clearTimeout(zaman) }
  // `yukleniyor` BAĞIMLILIKTA OLMAK ZORUNDA: kitap yüklenirken bileşen daha yukarıda
  // `if (yukleniyor) return <YuklemeEkrani/>` ile erken dönüyor, yani bar HENÜZ DOM'da yok.
  // Bu efekt o anda çalışıp `if (!el) return` ile çıkıyor ve barOlcRef hiç kurulmuyordu;
  // bağımlılıklar değişmediği için yükleme bitince BİR DAHA ÇALIŞMIYORDU. Sonuç: ilk
  // açılışta bar düzeni uygulanmıyor, ancak kullanıcı bar boyutunu değiştirince
  // (barUiOlcegi değişir → efekt yeniden kurulur) devreye giriyordu. Tarayıcıda doğrulandı.
}, [barKonum, isMobile, barUiOlcegi, yukleniyor])

// Bar yüksekliği DEĞİŞMEDEN buton seti/sırası/metni değişebilir (sade mod, kısım adı,
// süre...). ResizeObserver bunu görmez. KuranOkuma ile AYNI yapı: bağımlılıksız layout
// effect her render'dan sonra ölçer. Sonuç aynıysa state referansı korunur → döngü olmaz.
useLayoutEffect(() => {
  if (barOlcRef.current) barOlcRef.current()
  const id = requestAnimationFrame(() => { try { barOlcRef.current && barOlcRef.current() } catch {} })
  return () => cancelAnimationFrame(id)
})

// ════════════════════════════════════════════════════════════════
// EKRAN DÖNDÜRME — OKUNAN YERİ KORU
// ════════════════════════════════════════════════════════════════
// SORUN: dönünce satırlar yeniden sarıyor, sayfa yükseklikleri değişiyor;
// tarayıcı scrollTop'u PİKSEL olarak koruduğu için aynı piksel başka bir yere
// denk geliyor. Reflow sırasında akan scroll olayları da mevcutSayfa/sonKonumRef'i
// yanlış yere yazıyor, yani geri döndüğünde zaten bozulmuş bir konuma dönülüyor.
//
// ÇÖZÜM: dönme başlar başlamaz (a) konum takibini dondur, (b) o an üstte duran
// SATIRI çıpa al (font değişiminde kullandığımız ustSatirYakala/GeriYukle),
// (c) reflow otururken aynı satırı aynı yüksekliğe birkaç kez geri çek.
//
// "BİRDEN FAZLA DÖNDÜRÜNCE BOZULUYOR" HATASI: bu efektin bağımlılıkları vardı
// (barKonum, barGorunur, barYuk). Dönünce bar yeniden ÖLÇÜLÜYOR → barYuk
// değişiyor → efekt SÖKÜLÜP yeniden kuruluyor → temizleyici, geri çekme
// zamanlayıcılarını iptal ediyor ve kilidi açıyordu. İlk dönüşte bazen
// yetişiyordu, sonrakilerde hiç yetişmiyordu. Artık efekt BİR KEZ kuruluyor
// ([] bağımlılık); her render'da tazelenen donmeIslevRef sayesinde içerideki
// işlevler (ve okudukları barYuk/barKonum) yine de hiç bayatlamıyor.
const donmeIslevRef = useRef(null)
donmeIslevRef.current = { ustSatirYakala, ustSatirGeriYukle, sayfayaGit }
useEffect(() => {
  let zamanlar = []
  let acmaZamani = null
  const temizle = () => { zamanlar.forEach(clearTimeout); zamanlar = [] }
  const geriCek = () => {
    const k = donmeCipaRef.current
    if (!k) return
    // Bu arada başka bir gidiş başladıysa (ya da elle kaydırıldıysa) eski yere geri çekilmez
    if (k.g != null && k.g !== gezinmeRef.current) return
    const f = donmeIslevRef.current
    if (k.cipa) f.ustSatirGeriYukle(k.cipa)
    else if (k.konum) { try { f.sayfayaGit(k.konum.sayfa, k.konum.oran || 0); k.g = gezinmeRef.current } catch {} }
  }
  const bitir = () => {
    geriCek()
    donmeKilidiRef.current = false
    donmeCipaRef.current = null
    const el = scrollRef.current
    if (el) stabilGenislikRef.current = el.clientWidth
    // Yeni genişlikte çıpayı ve sayfa takibini tazele
    try { stabilCipaRef.current = donmeIslevRef.current.ustSatirYakala() } catch {}
    if (sayfaTakipRef.current) sayfaTakipRef.current()
  }
  const donunce = () => {
    if (!scrollRef.current) return
    // Dönme BAŞLADI: konumu hemen dondur.
    // ⚠ ÇIPA BURADA DOM'DAN OKUNMUYOR (28 Eylül 2026 düzeltmesi). Eskiden
    // `ustSatirYakala()` bu anda çağrılıyordu; ama iOS yerleşimi bu olaydan ÖNCE
    // yeniyor (KuranOkuma'da da ölçülmüştü) ve o an en üstteki satır zaten başka
    // bir satır oluyordu. Her dönmede çıpa biraz ileri kayıyor, kısa sayfalı
    // kitaplarda (Evrâd) bu ~10 sayfa ediyordu. Laboratuvarda olay geç
    // gönderilerek birebir üretildi. Artık kaydırma durulunca saklanan KARARLI
    // çıpa kullanılıyor; kullanıcı dönmeden hemen önce (140 ms içinde) kaydırıyor
    // idiyse o çıpa eski sayılır ve sayfa+oran konumuna düşülür.
    if (!donmeKilidiRef.current) {
      donmeKilidiRef.current = true
      const tazeDegil = !!cipaZamanRef.current
      if (cipaZamanRef.current) { clearTimeout(cipaZamanRef.current); cipaZamanRef.current = null }
      donmeCipaRef.current = {
        cipa: tazeDegil ? null : stabilCipaRef.current,
        konum: sonKonumRef.current ? { ...sonKonumRef.current } : null,
        g: gezinmeRef.current,
      }
    }
    temizle()
    if (acmaZamani) clearTimeout(acmaZamani)
    // Reflow tek karede oturmuyor: yeniden akıtma + tembel mount + font metrikleri
    // + barın yeniden ölçülmesi. Aynı geri çekme birkaç kez tekrarlanıyor. Bu
    // işleyici genişlik her değiştiğinde (RO) yeniden çağrıldığı için süre SON
    // değişiklikten itibaren sayılıyor.
    for (const ms of [0, 60, 180, 340, 520, 760]) zamanlar.push(setTimeout(geriCek, ms))
    acmaZamani = setTimeout(bitir, 950)
  }
  donmeTetikRef.current = donunce
  window.addEventListener("orientationchange", donunce)
  // orientationchange her tarayıcıda gelmiyor; medya sorgusu geliyor. İkisi de
  // bağlı; aynı dönüşte ikisi birden tetiklerse kilit ikinci çıpayı yutuyor.
  let mq = null
  try {
    mq = window.matchMedia("(orientation: portrait)")
    mq.addEventListener ? mq.addEventListener("change", donunce) : mq.addListener(donunce)
  } catch {}
  return () => {
    window.removeEventListener("orientationchange", donunce)
    try { mq && (mq.removeEventListener ? mq.removeEventListener("change", donunce) : mq.removeListener(donunce)) } catch {}
    temizle(); if (acmaZamani) clearTimeout(acmaZamani)
    donmeKilidiRef.current = false
    donmeTetikRef.current = null
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [])
useEffect(() => { localStorage.setItem("vukuf-otomatik-gizleme", String(otomatikGizleme)) }, [otomatikGizleme])
useEffect(() => { localStorage.setItem("vukuf-gizleme-suresi", gizlemeSuresi) }, [gizlemeSuresi])
useEffect(() => { localStorage.setItem("vukuf-sade-mode", sadeMode) }, [sadeMode])
useEffect(() => { localStorage.setItem("vukuf-bilgi-olcegi", String(bilgiOlcegi)) }, [bilgiOlcegi])
useEffect(() => { localStorage.setItem("vukuf-sayfa-gosterim", sayfaGosterim) }, [sayfaGosterim])
useEffect(() => { localStorage.setItem("vukuf-arapca-renk", arapcaRenk || "") }, [arapcaRenk])
useEffect(() => { localStorage.setItem("vukuf-lugat-renk", lugatRenkOzel || "") }, [lugatRenkOzel])
useEffect(() => { localStorage.setItem("vukuf-bar-gorunur", JSON.stringify(ogeGorunur)) }, [ogeGorunur])
useEffect(() => { localStorage.setItem("vukuf-bar-sade", JSON.stringify(ogeSade)) }, [ogeSade])


// ════════════════════════════════════════════════════
// Dokunma
// ════════════════════════════════════════════════════

function dokunusBasladi(e) {
  dokunusBaslangicRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, zaman: Date.now() }
}

function dokunusBitti(e) {
  if (!dokunusBaslangicRef.current) return
  // Otomatik kaydırmada dokunuş kaydırma menüsünü açar (useOtoKaydirma) — bar açılmaz
  if (otomatikKaydirma) { dokunusBaslangicRef.current = null; return }
  const dx = Math.abs(e.changedTouches[0].clientX - dokunusBaslangicRef.current.x)
  const dy = Math.abs(e.changedTouches[0].clientY - dokunusBaslangicRef.current.y)
  const sure = Date.now() - dokunusBaslangicRef.current.zaman
  dokunusBaslangicRef.current = null
  const dokunus = dx < 10 && dy < 10 && sure < 300
  // MENÜ MODU: tek dokunuş barı açmaz; çift dokunma aşağıdaki pencere dinleyicisinde
  if (barKonum === "orta") return
  if (dokunus) barGoster()
}

// ════════════════════════════════════════════════════
// İçerik tıklama — bar toggle
// ════════════════════════════════════════════════════

function icerikTiklandi(e) {
  // İşaret ekleme modu: tıklanan konumu kaydet
  if (kayitKonumModu) { kayitKonumSec(e); return }
  if (e.target.closest(".lugat-kelime")) return
  if (e.target.closest(".okuma-bar"))   return
  if (e.target.closest(".okuma-panel")) return
  if (barKonum === "orta") return          // menü modunda tek tıklama barı açıp kapamaz
  if (barGorunur) {
    setBarGorunur(false)
    if (barZamanRef.current) clearTimeout(barZamanRef.current)
  } else {
    barGoster()
  }
}

// ════════════════════════════════════════════════════
// Panel yönetimi
// ════════════════════════════════════════════════════

function tumPanelleriKapat() {
  setAyarlarAcik(false); setSayfaGitAcik(false); setAaAcik(false)
  setKayitAcik(false); setTemaAcik(false); setAramaAcik(false)
  setMenuAcik(false); setLugatAramaAcik(false); setPaylasSecim(false)
}

function togglePanel(setter, deger) {
  tumPanelleriKapat()
  setter(deger)
}

// ════════════════════════════════════════════════════
// Yardımcı işlemler
// ════════════════════════════════════════════════════

// Fren efektli kaydırma çekirdeği: hedefTop() her karede yeniden ölçülür
// (lazy mount yüksekliği değiştirir). Yerleşince onSettle() çağrılır.
// Anında zıpla + lazy-mount ölçümleri oturana kadar sessizce düzelt, sonra tek
// kısa smooth = fren. Yerleşince onSettle() bir kez çağrılır.
/* GEZİNME SIRASI: her gidiş yeni bir numara alır. Önceki gidişin süren hizalama döngüsü,
   bekleyen eleman araması ve yumuşak kaydırması numara değişince durur. Eskiden art arda iki
   gidişte (ya da bir gidişin eleman araması sürerken yenisi başlayınca) eski döngü sayfayı
   kendi hedefine geri çekiyordu: sayfaya gelip başka bir sayfaya atlama buydu. Elle kaydırma
   (tekerlek / parmakla sürükleme) da süren hizalamayı bırakır. */
const gezinmeRef = useRef(0)
const yeniGezinme = () => { gezinmeZamanRef.current = performance.now(); return ++gezinmeRef.current }
useEffect(() => {
  const el = scrollRef.current
  if (!el) return
  const birak = () => { gezinmeRef.current++ }
  el.addEventListener("wheel", birak, { passive: true })
  el.addEventListener("touchmove", birak, { passive: true })
  return () => { el.removeEventListener("wheel", birak); el.removeEventListener("touchmove", birak) }
}, [yukleniyor, okumaHazir])

/* GÖRELİ YUMUŞAK KAYDIRMA (12 Aralık 2026): tarayıcının smooth scrollTo'su hedefi MUTLAK piksel
   olarak tutar. Kayma sürerken üstte içerik uzayıp çıpa konumu düzeltince eski piksele gidilip
   başka bir yere düşülebiliyordu (iOS'ta scrollTop yazımı süren yumuşak kaymayı kesmeyebiliyor).
   Burada hedef her karede öğeden yeniden ölçülür; yeni bir gidiş ya da elle kaydırma kaymayı bırakır. */
function goreceliKaydir(hedefTop, g, bitti, sure = 300) {
  const el = scrollRef.current
  if (!el) return
  const t0 = performance.now()
  const adim = () => {
    if (g !== gezinmeRef.current) return
    const kalan = hedefTop() - el.scrollTop
    const t = performance.now() - t0
    if (Math.abs(kalan) < 1 || t >= sure) { if (Math.abs(kalan) >= 1) el.scrollTop += kalan; kendiKaydirdi(); if (bitti) bitti(); return }
    el.scrollTop += kalan * Math.min(1, 0.22 + t / sure * 0.5); kendiKaydirdi()
    requestAnimationFrame(adim)
  }
  requestAnimationFrame(adim)
}

function frenKaydir(hedefTop, onSettle, g = yeniGezinme()) {
  const el = scrollRef.current
  if (!el || g !== gezinmeRef.current) return
  el.scrollTop = hedefTop(); kendiKaydirdi()      // 1) anında zıpla
  let bitti = false, sabit = 0, adim = 0
  const gecerli = () => g === gezinmeRef.current
  const tamamla = () => { if (onSettle) requestAnimationFrame(() => requestAnimationFrame(() => { if (gecerli()) onSettle() })) }
  const bitir = (fark) => {
    if (bitti) return
    bitti = true
    if (!gecerli()) return
    if (Math.abs(fark) > 3) goreceliKaydir(hedefTop, g, tamamla)
    else tamamla()
  }
  const otur = () => {
    if (!gecerli()) { bitti = true; return }
    if (bitti || ++adim > 40) return bitir(0)
    const fark = hedefTop() - el.scrollTop
    if (Math.abs(fark) <= 2) { if (++sabit >= 3) return bitir(0); return requestAnimationFrame(otur) }
    sabit = 0
    if (Math.abs(fark) > 80) { el.scrollTop = hedefTop(); kendiKaydirdi(); requestAnimationFrame(otur) }
    else bitir(fark)
  }
  requestAnimationFrame(otur)
}

// ── GİDİŞ PAYI ──────────────────────────────────────────────────────────────
// Ayarlanacak sayılar dosyanın başındaki KAYIT_PAYI / ALTBASLIK_PAYI tablolarında.
// `tablo` hangi gidişin ayarlandığını söyler; bar üstteyse ÖLÇÜLEN bar yüksekliği
// ayrıca eklenir (tahmin değil, offsetHeight ölçümü).
function gidisPayi(tablo) {
  const olculen = (barKonum === "ust" && barGorunur) ? barYuk : 0
  let elle
  if (barKonum === "ust") {
    if (pwaModu)       elle = tablo.pwaUstBar      // Pwa bölümü üst bar aktifken
    else if (isMobile) elle = tablo.mobilUstBar    // mobil üst bar aktifken
    else               elle = tablo.webUstBar      // web üst bar aktifken
  } else {
    if (pwaModu)       elle = tablo.pwaAltBar      // Pwa bölümü alt bar aktifken
    else if (isMobile) elle = tablo.mobilAltBar    // mobil alt bar aktifken
    else               elle = tablo.webAltBar      // web alt bar aktifken
  }
  return olculen + elle
}

// `mutlakPay` verilirse bar/ekstra hesabı atlanır ve DOĞRUDAN o pay kullanılır
// (kayda gidişte ortam ortam ayarlanan pay böyle geçiyor).
/* ── DÖNÜŞ NOKTALARI ──────────────────────────────────────────────────────
   Etiket: sayfa no + o sayfadaki (ya da öncesindeki) son İçindekiler başlığı. */
function okumaKonumEtiketi(sayfa) {
  let baslik = ""
  for (const b of icindekiler || []) {
    if (b && b.sayfa && b.sayfa <= sayfa) baslik = b.baslik || baslik
  }
  return baslik ? `s. ${sayfa} · ${baslik}` : `Sayfa ${sayfa}`
}
/* ★ "BARİZ AŞAĞIDA YAKALIYOR" (4 Ekim 2026). sonKonumRef ekranın ORTASINDAKİ
   noktayı tutuyor (sayfa takibi merkeze bakıyor), sayfayaGit ise verilen oranı
   ekranın ÜSTÜNE (bar payı kadar aşağı) koyuyor → dönüşte görünüm yarım ekran
   aşağıdan başlıyordu. Dönüş noktası artık sayfayaGit'in kullandığı AYNI
   referansla, ekranın üst payındaki noktadan ölçülüyor → aynı yere tam döner. */
const donusPayi = () => (barKonum === "ust" ? 80 : 12)
function ustKonumOku(pay = donusPayi()) {
  const el = scrollRef.current
  if (!el) return null
  const y = el.getBoundingClientRect().top + pay
  /* ★ (4 Ekim 2026, "normal eserler geçmişe kaydolmuyor") İlk sürüm yalnız
     y'yi İÇEREN sayfayı arıyordu; kitabın başında y kitap adı/başlık
     bölgesine (ilk sayfanın üstüne) ya da iki sayfa arasındaki boşluğa denk
     gelince hiçbir sayfa bulunmuyor ve konum "yok" sayılıyordu → geçmiş
     oturumu hiç açılmıyordu (dönüş noktası da bırakılmıyordu). ARTIK: üstü
     y'yi geçmeyen SON sayfa alınır (oran 0..1'e sıkıştırılır); y bütün
     sayfaların üstündeyse ilk sayfanın başı. */
  let enIyi = null, ilk = null
  for (const [no, ref] of Object.entries(sayfaRefs.current)) {
    if (!ref) continue
    const n = Number(no)
    const r = ref.getBoundingClientRect()
    if (!ilk || n < ilk.n) ilk = { n, r }
    if (r.top <= y && (!enIyi || r.top > enIyi.r.top)) enIyi = { n, r }
  }
  if (enIyi) return { sayfa: enIyi.n, oran: Math.max(0, Math.min(1, (y - enIyi.r.top) / Math.max(1, enIyi.r.height))) }
  if (ilk) return { sayfa: ilk.n, oran: 0 }
  return null
}
function donusBirak(kaynak, hedefSayfa = null, konum = null) {
  if (!donusAcikMi()) return
  // `konum` yalnız aramadan gelişte verilir: kayıtlı son konum (ORTA referanslı) → merkez: true
  const k = konum ? { ...konum, merkez: true } : ustKonumOku()
  if (!k || !k.sayfa) return
  const nokta = { sayfa: k.sayfa, oran: k.oran || 0, merkez: !!k.merkez, kaynak, etiket: okumaKonumEtiketi(k.sayfa) }
  setDonusNoktalari(noktaEkle(donusKapsam, nokta, hedefSayfa ? { sayfa: hedefSayfa } : null))
}
// Noktaya dön: dönülen nokta listede KALIR, ayrılınan yer sona eklenir (donusNoktalari.js)
function donuseGit(i) {
  const n = donusNoktalari[i]
  if (!n) return
  const m = ustKonumOku()
  setDonusNoktalari(noktayaDon(donusKapsam, i, m ? { ...m, etiket: okumaKonumEtiketi(m.sayfa) } : null))
  const el = scrollRef.current
  // Merkez referanslı nokta (aramadan gelişte kayıtlı son konum) ekranın ORTASINA hizalanır
  if (n.merkez && el) sayfayaGit(n.sayfa, n.oran || 0, 0, el.clientHeight / 2)
  else sayfayaGit(n.sayfa, n.oran || 0)
}

/* GEÇMİŞ — okuma oturumu (Ayarlar → Geçmiş açıksa). Konum dönüş noktalarıyla
   aynı üst referanstan; ekran kapanırken DOM gitmişse son ölçülen kullanılır.
   Ayrıntı: data/gecmis.js */
useOkumaGecmisi({
  hazir: !yukleniyor && okumaHazir && !!kitap && kitap.id !== "kuran",
  kaynak: "kitap",
  kitapId: id,
  baslik: (kitap && kitap.baslik) || "Kitap",
  konumOku: () => {
    const k = ustKonumOku()
    return k ? { ...k, etiket: okumaKonumEtiketi(k.sayfa) } : null
  },
})

function sayfayaGit(sayfaNo, oran = 0, ekstra = 0, mutlakPay = null, onSettle = null) {
  setSayfaGitAcik(false)
  setSayfaGitInput("")
  const el = scrollRef.current
  if (!el) return
  const ofset = mutlakPay != null ? mutlakPay : ((barKonum === "ust" ? 80 : 12) + ekstra)
  const hedefTop = () => {
    const ref = sayfaRefs.current[sayfaNo]
    if (!ref) return el.scrollTop
    const r = ref.getBoundingClientRect()
    const base = r.top - el.getBoundingClientRect().top + el.scrollTop
    return base + oran * (ref.offsetHeight || 0) - ofset
  }
  setMevcutSayfa(sayfaNo)
  maxSayfaGuncelle(sayfaNo)
  frenKaydir(hedefTop, onSettle, yeniGezinme())
}

// Bir DOM elemanına tam git (başlık/vurgu). cizgi=false ise odak çizgisi çizilmez.
// Tek fren döngüsü kullanır -> fazladan scroll olmaz; eleman gerçek konumundan hizalanır.
function elemanaGit(sayfaNo, selectorFn, fallbackOran = 0, cizgi = true, onLand = null, mutlakPay = null) {
  const el = scrollRef.current
  if (!el) return
  const g = yeniGezinme()
  setMevcutSayfa(sayfaNo)
  maxSayfaGuncelle(sayfaNo)
  // Üst bar hedefi örtmesin: sabit değil, ölçülen bar yüksekliği + pay kadar aşağı hizala.
  // `mutlakPay` verilmişse (alt başlık gidişi) ortam ortam ayarlanan pay kullanılır.
  // ESKİ ALT BAR DEĞERİ 4'tü: hedef ekranın en tepesine yapışıyordu, PWA'da saatin
  // altında kalıyordu; ayrıca aramaVurgula ardından 60'a çekip ikinci bir kayma yapıyordu.
  const ofset = mutlakPay != null ? mutlakPay
    : (barKonum === "ust" ? (barGorunur ? barYuk + 80 : 0) : 4)

  // Önce sayfaya yaklaş ki lazy mount tetiklensin (henüz fren yok)
  const ref0 = sayfaRefs.current[sayfaNo]
  if (ref0) {
    const r = ref0.getBoundingClientRect()
    el.scrollTop = r.top - el.getBoundingClientRect().top + el.scrollTop + fallbackOran * (ref0.offsetHeight || 0) - ofset
    kendiKaydirdi()
  }

  let adim = 0
  const dene = () => {
    if (g !== gezinmeRef.current) return          // bu arada başka bir gidiş başladı
    const hedef = selectorFn()
    if (!hedef) {
      if (adim++ < 25) { setTimeout(dene, 90); return }
      return sayfayaGit(sayfaNo, fallbackOran)   // eleman bulunamadı -> yaklaşık oran
    }
    const hedefTop = () => hedef.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - ofset
    frenKaydir(hedefTop, () => {
      const pref = sayfaRefs.current[sayfaNo]
      if (pref) {
        const o = (hedef.getBoundingClientRect().top - pref.getBoundingClientRect().top) / Math.max(1, pref.offsetHeight)
        odakAyarla(sayfaNo, Math.max(0, Math.min(1, o)), cizgi)
      }
      if (onLand) onLand(hedef)
    })
  }
  setTimeout(dene, 60)
}

// Bulunan öğede aranan metni seçili gibi vurgula (kutular sayfaya göre konumlanır) +
// kelime görünür değilse ona kaydır. Kısa süre sonra söner.
function aramaVurgula(sayfaNo, el, aranan, altCizgi = true, tumEleman = false, mutlakPay = null, sureMs = 3600) {
  const sc = scrollRef.current, pref = sayfaRefs.current[sayfaNo]
  if (!el || !sc || !pref) return
  // tumEleman: başlık gibi hedeflerde SATIRIN TAMAMINI işaretle → 2 satıra sarıyorsa
  // (görünen 2. satır dahil) her satır için ayrı kutu çıkar, alt satır boş kalmaz.
  // Satır kutuları ve dal yeri: data/okumaIsaret.js (kelime altı anlamlar sayılmaz)
  const r = tumEleman ? null : araliktaBul(el, aranan)
  let gruplar = satirKutulari(el, r)
  if (!gruplar.length) {
    const t = document.createRange(); t.selectNodeContents(el)
    gruplar = Array.from(t.getClientRects()).filter(x => x.width > 0 && x.height > 0)
      .map(x => ({ top: x.top, bottom: x.bottom, left: x.left, right: x.right, dalUst: x.bottom }))
  }
  if (!gruplar.length) return
  const rects = gruplar
  const prefRect = pref.getBoundingClientRect()
  const kutular = gruplar.map(g => ({
    top: g.top - prefRect.top, left: g.left - prefRect.left, width: g.right - g.left, height: g.bottom - g.top,
    dalUst: g.dalUst - prefRect.top,
  }))
  const dalBoy = dalBoyu(parseFloat(getComputedStyle(el).fontSize))
  // kelime görünüm dışında/çok yukarıdaysa ona doğru ince ayar kaydır
  // Üst bar hedefi örtmesin: ölçülen bar yüksekliği + pay (sabit 110 çentik+2 satırda yetmiyordu).
  // `mutlakPay` verilmişse (alt başlık gidişi) elemanaGit ile AYNI pay kullanılır;
  // böylece elemanaGit hedefi yerine oturttuktan sonra burası onu tekrar oynatmaz
  // (iki farklı sayı iki ayrı kayma demekti: "biraz daha düzeltilmesi gerekiyor").
  const ofset = mutlakPay != null ? mutlakPay
    : (barKonum === "ust" ? (barGorunur ? barYuk + 24 : 24) : 60)
  const scRect = sc.getBoundingClientRect()
  const rTop = rects[0].top - scRect.top
  if (rTop < ofset - 2 || rTop > sc.clientHeight * 0.65) {
    // Hedef, satır öğesine göre (içerik uzasa da doğru yere gidilir)
    const ic = rects[0].top - el.getBoundingClientRect().top
    goreceliKaydir(() => el.getBoundingClientRect().top + ic - sc.getBoundingClientRect().top + sc.scrollTop - ofset, gezinmeRef.current)
  }
  if (aramaZamanRef.current) clearTimeout(aramaZamanRef.current)
  setAramaVurgu({ sayfa: sayfaNo, kutular, altCizgi, dalBoy, nonce: Date.now() })
  aramaZamanRef.current = setTimeout(() => setAramaVurgu(null), sureMs)
}

// Odak işaretini (çizgi/ayraç) ayarla
function odakAyarla(sayfaNo, oran, cizgi = true) {
  if (odakZamanRef.current) clearTimeout(odakZamanRef.current)
  setOdakKonum({ sayfa: sayfaNo, oran, cizgi, nonce: Date.now() })
  odakZamanRef.current = setTimeout(() => setOdakKonum(null), 2600)
}

function isaretToggle(sayfaNo) {
  if (kitapIsaretleri.includes(sayfaNo)) isaret_sil(id, sayfaNo)
  else isaret_ekle(id, sayfaNo)
}

function notKaydet() {
  if (!notMetni.trim()) return
  const yeni = { ...notlar, [mevcutSayfa]: [...(notlar[mevcutSayfa] || []), { id: Date.now(), metin: notMetni.trim() }] }
  setNotlar(yeni); notlariKaydet(id, yeni); setNotMetni("")
}

function notSil(sayfaNo, notId) {
  const yeni = { ...notlar, [sayfaNo]: (notlar[sayfaNo] || []).filter(n => n.id !== notId) }
  if (!yeni[sayfaNo]?.length) delete yeni[sayfaNo]
  setNotlar(yeni); notlariKaydet(id, yeni)
}

function notGuncelle(sayfaNo, notId, yeniMetin) {
  const yeni = { ...notlar, [sayfaNo]: (notlar[sayfaNo] || []).map(n => n.id === notId ? { ...n, metin: yeniMetin } : n) }
  setNotlar(yeni); notlariKaydet(id, yeni)
}

// Aynı renkli, bitişik/örtüşen vurguları tek parçaya birleştir
function mergeVurgular(list) {
  const lin = (p) => p.satir * 100000 + p.kelime
  const arr = list.map(v => ({ ...v, s: lin(v.baslangic), e: lin(v.bitis) })).sort((a, b) => a.s - b.s)
  const out = []
  for (const v of arr) {
    const last = out[out.length - 1]
    if (last && v.renk === last.renk && v.s <= last.e + 1) {
      if (v.e > last.e) { last.e = v.e; last.bitis = v.bitis }
      if (!last.isim && v.isim) last.isim = v.isim
    } else {
      out.push({ ...v })
    }
  }
  return out.map(v => ({ id: v.id, renk: v.renk, baslangic: v.baslangic, bitis: v.bitis, isim: v.isim || "" }))
}

function vurguEkle(sayfaNo, baslangic, bitis, renk) {
  const birlesik = mergeVurgular([...(vurgular[sayfaNo] || []), { id: Date.now(), baslangic, bitis, renk, isim: "" }])
  const yeni = { ...vurgular, [sayfaNo]: birlesik }
  setVurgular(yeni); vurguKaydet(id, yeni)
}

function vurguGuncelle(sayfaNo, vurguId, isim) {
  const yeni = { ...vurgular, [sayfaNo]: (vurgular[sayfaNo] || []).map(v => v.id === vurguId ? { ...v, isim } : v) }
  setVurgular(yeni); vurguKaydet(id, yeni)
}

// Tek kelimeyi vurgudan çıkar (gerekiyorsa bloğu böl)
function vurguKelimeSil(sayfaNo, satir, kelime) {
  const lin = (s, k) => s * 100000 + k
  const konum = (pos) => ({ satir: Math.floor(pos / 100000), kelime: pos % 100000 })
  const p = lin(satir, kelime)
  const liste = vurgular[sayfaNo] || []
  const hedef = liste.find(v => {
    const s = lin(v.baslangic.satir, v.baslangic.kelime)
    const e = lin(v.bitis.satir, v.bitis.kelime)
    return p >= s && p <= e
  })
  if (!hedef) return
  const s = lin(hedef.baslangic.satir, hedef.baslangic.kelime)
  const e = lin(hedef.bitis.satir, hedef.bitis.kelime)
  const parcalar = []
  if (p > s) parcalar.push({ id: `${Date.now()}a`, renk: hedef.renk, isim: hedef.isim || "", baslangic: hedef.baslangic, bitis: konum(p - 1) })
  if (p < e) parcalar.push({ id: `${Date.now()}b`, renk: hedef.renk, isim: "", baslangic: konum(p + 1), bitis: hedef.bitis })
  const kalan = liste.filter(v => v.id !== hedef.id).concat(parcalar)
  const yeni = { ...vurgular, [sayfaNo]: kalan }
  if (!yeni[sayfaNo].length) delete yeni[sayfaNo]
  setVurgular(yeni); vurguKaydet(id, yeni)
}

function vurguSil(sayfaNo, vurguId) {
  const yeni = { ...vurgular, [sayfaNo]: (vurgular[sayfaNo] || []).filter(v => v.id !== vurguId) }
  if (!yeni[sayfaNo]?.length) delete yeni[sayfaNo]
  setVurgular(yeni); vurguKaydet(id, yeni)
}

function vurguTumSil() {
  setVurgular({}); vurguKaydet(id, {})
}

function notTumSil() {
  setNotlar({}); notlariKaydet(id, {})
}

// ── Konum-bazlı işaretler (kayıtlar)
function kayitlariKaydet(list) {
  localStorage.setItem(`vukuf_kayitlar_${id}`, JSON.stringify(list))
}
function kayitEkle(sayfaNo, oran, baslik) {
  const yeni = [...kayitlar, {
    id: Date.now().toString(), sayfa: sayfaNo,
    oran: Math.max(0, Math.min(1, oran)),
    baslik: baslik || `Sayfa ${sayfaNo}`, olusturma: Date.now(),
  }]
  setKayitlar(yeni); kayitlariKaydet(yeni)
}
function kayitAdDegistir(kayitId, baslik) {
  const yeni = kayitlar.map(k => (k.id === kayitId ? { ...k, baslik } : k))
  setKayitlar(yeni); kayitlariKaydet(yeni)
}
// Seçilen işaretin adı korunur, yeri yeni konuma taşınır (fazladan işaret birikmez)
function kayitYerineKoy(kayitId, sayfaNo, oran) {
  const eski = kayitlar.find(k => k.id === kayitId)
  if (eski) setSayfaFarki(sayfaFarkiOlustur({ eski: eski.sayfa, yeni: sayfaNo,
    gecenSn: (eski.guncelleme || eski.olusturma) ? (Date.now() - (eski.guncelleme || eski.olusturma)) / 1000 : null,
    kaynak: "kitap", kitapId: id, eser: (kitap && kitap.baslik) || null,
    // GERİ AL: yalnız bu kaydın yeri/tarihi eski hâline döner (başka hiçbir şey değişmez)
    geriAl: () => setKayitlar(prev => {
      const y = prev.map(k => (k.id === kayitId ? eski : k))
      kayitlariKaydet(y)
      return y
    }) }))
  const yeni = kayitlar.map(k => (k.id === kayitId
    ? { ...k, sayfa: sayfaNo, oran: Math.max(0, Math.min(1, oran)), guncelleme: Date.now() } : k))
  setKayitlar(yeni); kayitlariKaydet(yeni)
}
function kayitSil(kayitId) {
  const i = kayitlar.findIndex(k => k.id === kayitId), silinen = kayitlar[i]
  const yeni = kayitlar.filter(k => k.id !== kayitId)
  setKayitlar(yeni); kayitlariKaydet(yeni)
  if (silinen) geriAlGoster("Kayıt silindi", () => setKayitlar(cur => {
    if (cur.some(k => k.id === kayitId)) return cur
    const y = [...cur]; y.splice(Math.min(i, y.length), 0, silinen); kayitlariKaydet(y); return y
  }))
}
function kayitTumSil() {
  setKayitlar([]); kayitlariKaydet([])
}

// Bir konuma git + odak (focus) efekti
// Genel odak git. opt.cizgi === false -> çizgi yerine yalnız ayraç döner (kayıt git).
function odakGit(sayfaNo, oran = 0, opt = {}) {
  sayfayaGit(sayfaNo, oran, opt.ekstra || 0, opt.mutlakPay != null ? opt.mutlakPay : null)
  odakAyarla(sayfaNo, oran, opt.cizgi !== false)
}

// Başlığın sayfadaki satırı: extractor verdiyse o; yoksa metinde başlık aranır.
// Başlık gövdede geçmiyorsa AÇIKLAMA ile aranır (ör. "Mülk Suresi" yok → aciklama "Tebareke").
function baslikSatiri(sayfa, satir, baslikMetni = "", aciklama = "") {
  const sonuc = { satir, mektupOdak: false, terim: baslikMetni }
  if (satir != null) return sonuc
  const sf = kitapMetni.find(s => s.sayfa === sayfa)
  if (!sf) return sonuc
  const norm = (s) => trLower(s || "").replace(/⟦[^⟧]*⟧/g, "").replace(/\[\d+\]/g, "").replace(/\s+/g, " ").trim()
  const satirlar = sf.metin.split("\n")
  const ara = (terim) => {
    if (!terim) return -1
    const hedef = norm(terim)
    if (!hedef) return -1
    const mm = terim.match(/(\d+)\s*\.\s*mektup/i)
    const mektupRe = mm ? new RegExp(`^-\\s*${mm[1]}\\s*-$`) : null
    for (let i = 0; i < satirlar.length; i++) {
      if (satirlar[i].startsWith("§")) continue
      if (mektupRe && mektupRe.test(satirlar[i].replace(/⟦C⟧/g, "").trim())) { sonuc.mektupOdak = true; return i }
      const ln = norm(satirlar[i])
      if (!ln) continue
      if (ln === hedef || ln.startsWith(hedef) || (hedef.length >= 6 && ln.includes(hedef))) return i
    }
    return -1
  }
  let r = ara(baslikMetni)
  if (r < 0 && aciklama) { r = ara(aciklama); if (r >= 0) sonuc.terim = aciklama }
  if (r >= 0) sonuc.satir = r
  return sonuc
}
// Fihristte okunan yer: ekranın üst dörtte birine kadar başlamış son başlık (içindekiler dizisindeki sırası)
function fihristKonumuBul() {
  const el = scrollRef.current
  const pay = el ? Math.max(donusPayi() + 60, el.clientHeight * 0.28) : 0
  const yer = kitapModu ? null : ustKonumOku(pay)
  const sayfa = yer ? yer.sayfa : mevcutSayfaRef.current
  let son = null
  for (const { b, s } of kisimSiralaOnbellekli(icindekiler)) {
    if (s > sayfa) break
    if (s === sayfa && yer) {
      const { satir } = baslikSatiri(s, b.satir, b.baslik, b.aciklama)
      const o = satir == null ? null : document.getElementById(`baslik-${s}-${satir}`) || el.querySelector(`[data-satir="${s}-${satir}"]`)
      if (o ? o.getBoundingClientRect().top > el.getBoundingClientRect().top + pay : (b.oran || 0) > yer.oran) continue
    }
    son = b
  }
  return son ? icindekiler.indexOf(son) : 0   // ilk başlıktan önceki sayfalar: ilk başlık
}

// İçindekiler'den git. Ana başlık → #baslik + odak çizgisi. Alt başlık → başlığı
// ham METİNDE (arama mantığıyla) bulup satır indeksini çıkar, [data-satir]'a git ve
// kelime araması gibi (alt çizgisiz) işaretle.
function basligaGit(sayfa, satir, oran = 0, baslikMetni = "", seviye = 1, aciklama = "", oturdu = null) {
  setMenuAcik(false)
  const anaBaslik = (seviye || 1) <= 1
  const { satir: hedefSatir, mektupOdak, terim: bulunanTerim } = baslikSatiri(sayfa, satir, baslikMetni, aciklama)

  const sel = () => (hedefSatir == null ? null :
    (document.getElementById(`baslik-${sayfa}-${hedefSatir}`) ||
     document.querySelector(`[data-satir="${sayfa}-${hedefSatir}"]`)))

  const odakla = anaBaslik || mektupOdak   // mektup ayracı: satır başını üste odakla (vurgu arama yok)
  // PAY KİMLERE UYGULANIR:
  //  • ALT BAŞLIK → evet. Hem hizalama hem satır vurgusu AYNI payı kullanıyor,
  //    böylece tek kayma tek duruş oluyor.
  //  • MEKTUP AYRACI (lâhikalarda "- 12 -" gibi RAKAMLA bulunan satır) → evet.
  //    Bu yol başlığı metinde arayıp bulunan SATIRA gidiyor, yani alt başlıkla
  //    aynı iş; ama pay bırakılmadığı için satır ekranın en tepesine yapışıyordu.
  //  • ANA BAŞLIK → hayır. O #baslik elemanına gidiyor ve kendi ölçülü
  //    hizalaması sorunsuz çalışıyor; dokunulmadı.
  const altPay = (anaBaslik && !mektupOdak) ? null : gidisPayi(ALTBASLIK_PAYI)
  elemanaGit(sayfa, sel, oran,
    odakla,                                               // ana başlık / mektup: odak çizgisi
    odakla ? oturdu : (el) => { aramaVurgula(sayfa, el, bulunanTerim, false, true, altPay); oturdu && oturdu() }, // alt başlık: SATIRIN TAMAMINI vurgula (2 satır sarıyorsa alt satır dahil)
    altPay)
}

// Popup'taki ayet atfına git: hedefi+dönüşü sakla, Kur'an Okuma'yı aç (üstte "Okumaya dön" çıkar)
function ayeteGit(atif) {
  try {
    localStorage.setItem("vukuf-kuran-hedef", JSON.stringify({ sureNo: atif.sureNo, ayetNo: atif.ayetNo }))
    localStorage.setItem("vukuf-donus", "okuma")
    localStorage.setItem("vukuf-donus-yol", `/kitap/${id}`)
    localStorage.setItem("vukuf-donus-ad", (kitap && kitap.baslik) || "")   // köprü düğmesinde kitabın adı
    // Geri dönüşte tam kaynağa odaklan
    if (atifKaynakRef.current && atifKaynakRef.current.satirKey)
      localStorage.setItem("vukuf-okuma-donus-odak", JSON.stringify({ kitapId: id, ...atifKaynakRef.current }))
    else
      localStorage.removeItem("vukuf-okuma-donus-odak")
  } catch {}
  setPopup(null); setDipnotPopup(null)
  navigate("/kuran")
}
// Atıf ok(lar)ı — birden fazla sûre atfı varsa hepsi kompakt rozet olarak, göz yormadan
const atifOklari = (atiflar) => {
  if (!atiflar || !atiflar.length) return null
  return (
    <div style={{ marginTop: "10px", display: "flex", flexWrap: "wrap", gap: "6px" }}>
      {atiflar.map((a, i) => (
        <button key={i} onClick={() => ayeteGit(a)} title={`${a.ad ? a.ad + " " : ""}${a.sureNo}:${a.ayetNo} âyetine git`}
          style={{ display: "flex", alignItems: "center", gap: "5px", background: `${theme.accent}18`, color: theme.accent,
            border: `1px solid ${theme.accent}40`, borderRadius: "20px", padding: "5px 11px", fontSize: "12px", fontWeight: 500, cursor: "pointer" }}>
          <ArrowRight size={13} /> {a.ad || "Âyet"} {a.sureNo}:{a.ayetNo}
        </button>
      ))}
    </div>
  )
}

// Vurguya git — vurgulanan ilk kelimenin DOM konumuna ([data-vurgu]) tam hizala
function vurguGit(sayfaNo, v) {
  const sf = kitapMetni.find(s => s.sayfa === sayfaNo)
  const satirSayisi = sf ? Math.max(1, sf.metin.split("\n").length) : 1
  const oran = Math.max(0, Math.min(0.95, (v?.baslangic?.satir || 0) / satirSayisi))
  if (v?.id != null) {
    elemanaGit(sayfaNo, () => document.querySelector(`[data-vurgu="${v.id}"]`), oran, true)
  } else {
    odakGit(sayfaNo, oran)
  }
}

// Ekrandan konum seçilince işaret oluştur
function kayitKonumSec(e) {
  const el = scrollRef.current
  if (!el) { setKayitKonumModu(false); return }
  const y = e.clientY
  let secilenSayfa = null, oran = 0
  for (const [no, ref] of Object.entries(sayfaRefs.current)) {
    if (!ref) continue
    const r = ref.getBoundingClientRect()
    if (y >= r.top && y <= r.bottom) {
      secilenSayfa = Number(no)
      oran = (y - r.top) / Math.max(1, r.height)
      break
    }
  }
  if (secilenSayfa == null) secilenSayfa = mevcutSayfa
  setKayitKonumModu(false)
  // Ad sorulur; işaret varsa "yeni mi, bir işaretin yerine mi?" de (YerineKoySorusu)
  setBekleyenKayit({ sayfa: secilenSayfa, oran })
}

function fontSecimDegistir(grupId, fontId) {
  setFontSecimler(prev => ({ ...prev, [grupId]: fontId }))
  // Arapça fontu elle seçildi → Evrad'daki Me Quran kilidini kaldır (seçim her yerde geçerli)
  if (grupId === "arapca") { setArapcaElle(true); try { localStorage.setItem("vukuf-arapca-elle", "1") } catch {} }
}

// Lügat penceresinin verisi. Konum TIKLAMA noktasına göre değil, KELİMENİN kutusuna göre (rect);
// yerlesimEfekti ölçüp yerleştirir
function lugatPopupVerisi(kelime, anlam, kavram, el, secenekler = null) {
  let rect = null
  try { const rr = el?.getBoundingClientRect?.(); if (rr) rect = { top: rr.top, bottom: rr.bottom, left: rr.left, width: rr.width } } catch {}
  const pw = Math.min(300, window.innerWidth * 0.92)
  let x = 10, y = 60
  if (rect) { x = Math.max(8, Math.min(rect.left + rect.width / 2 - pw / 2, window.innerWidth - pw - 8)); y = rect.bottom + 8 }
  return { kelime, anlam, kavram, secenekler, rect, x, y, yerlesti: !rect }   // rect yoksa doğrudan göster
}

function kelimeTikla(kelime, anlam, kavram, e, secenekler = null) {
  if (kayitKonumModu) return          // kayıt koyma kipinde lügat açılmaz (14 Kasım 2026)
  // Açık bir panel/pencere varken yapılan dokunuş onu KAPATIR, lügat penceresi açmaz (5 Kasım 2026)
  if (pencereKapatmaDokunusu()) { tumPanelleriKapat(); return }
  atifKaynakYakala(e)   // atıf için tıklanan satırı hatırla
  hoverZaman.iptal()   // fareyle açılmış pencere tıklamayla sabitlenir
  setPopupKavramAcik(false)
  setPopup(lugatPopupVerisi(kelime, anlam, kavram, e?.currentTarget, secenekler))
}

/* ÜZERİNE GELİNCE LÜGAT (29 Aralık 2026) — fareli ekranda lügat açık, anlam kelimenin altında DEĞİLKEN
   kelimenin üstünde durunca pencere açılır, ayrılınca kapanır. Tıklamayla açılan pencere sabit kalır. */
function kelimeFare(icinde, kelime, anlam, kavram, secenekler, el) {
  if (!hoverAcikRef.current || kayitKonumModu) return
  if (icinde && el) hoverZaman.gir(kelime, anlam, kavram, secenekler, el)
  else hoverZaman.cik()
}

function dipnotTikla(metin, e, etiket = "DİPNOT") {
  if (pencereKapatmaDokunusu()) { tumPanelleriKapat(); return }   // açık paneli kapatan dokunuş
  atifKaynakYakala(e)   // atıf için tıklanan satırı hatırla
  const gx = e?.clientX ?? window.innerWidth / 2
  const gy = e?.clientY ?? window.innerHeight / 2
  const x = Math.max(10, Math.min(gx - 150, window.innerWidth - 310))
  /* Altta yer yoksa pencere dokunulan yerin HEMEN ÜSTÜNE oturur: alt kenarı dokunuşa
     bağlanır (eskiden üst kenarı 260 px yukarı konuyordu; kısa metinde pencere — ör. menü
     modunda alttaki bilgi şeridinin kısım bilgisi — dokunulan yerden çok uzakta kalıyordu.
     5 Kasım 2026 — kısım bilgisine yakın açılması amaçlandı). */
  /* 16 Kasım 2026 — öncelik ÜSTTE ("kelimenin bir üst satırına"): pencerenin alt kenarı dipnot
     işaretinin satırına oturur; üstte en az 120 px yer yoksa işaretin hemen altına açılır. */
  const H = window.innerHeight
  const kutu = e?.currentTarget?.getBoundingClientRect?.()
  const ust = kutu && kutu.height && kutu.height < 120 ? kutu.top : gy
  const altK = kutu && kutu.height && kutu.height < 120 ? kutu.bottom : gy
  const ustSinir = pencereUstSiniri()
  const ustYer = ust - 6 - ustSinir
  if (ustYer >= 120) {
    setDipnotPopup({ metin, x, y: null, alt: Math.max(10, H - ust + 6), maxH: ustYer, etiket })
    return
  }
  // Ne üstte ne altta yeterli yer yok: pencere ekranın dışına taşmasın, üst sınırdan başlasın
  // (22 Aralık 2026 — eskiden en az 120 px yükseklik verilip alt kenara bağlanıyor, üstü ekran dışına çıkıyordu)
  if (gy + 12 + 260 > H) {
    setDipnotPopup({ metin, x, y: ustSinir, maxH: Math.max(120, H - ustSinir - 10), etiket })
    return
  }
  setDipnotPopup({ metin, x, y: Math.max(ustSinir, altK + 6), etiket })
}

// Toplam sayılar
const toplamNot   = Object.values(notlar).reduce((a, arr) => a + arr.length, 0)
const toplamVurgu = Object.values(vurgular).reduce((a, arr) => a + arr.length, 0)
const toplamKayit = kayitlar.length + toplamNot + toplamVurgu

// ════════════════════════════════════════════════════
// Erken dönüş
// ════════════════════════════════════════════════════

if (!kitap)     return <div style={{ padding: "40px", color: theme.text }}>Kitap bulunamadı.</div>
if (kitap.id === "kuran") return <Suspense fallback={<YuklemeEkrani theme={theme} yukseklik="100vh" />}><KuranOkuma kitap={kitap} /></Suspense>
if (yukleniyor) return <YuklemeEkrani theme={theme} yukseklik="100vh" />

// ════════════════════════════════════════════════════
// Ortak stiller
// ════════════════════════════════════════════════════

// Menü modunda bar öğeleri büyür (dokunması rahat olsun)
// MENÜ MODUNDA ölçek yumuşatılır (12 Kasım 2026): arayüz %160'ta menü düğmeleri ×1,79 oluyor,
// orta menü ekranı kaplıyordu. Artık arayüz büyümesinin %60'ı yansır (×1,52) — düğmeler yine
// rahat seçilir ama menü ekranı doldurmaz.
const barOlcegi = ortaBar ? (1 + (barUiOlcegi - 1) * 0.6) * ORTA_OLCEK : barUiOlcegi
const barButonStil = (aktif = false) => ({
  color: theme.accent,
  display: "flex", alignItems: "center", gap: "4px",
  fontSize: `${Math.round(13 * barOlcegi)}px`,
  padding: `${Math.round(6 * barOlcegi)}px ${Math.round(8 * barOlcegi)}px`,
  // EŞİT KUTU: bardaki simgeler 11-17px arasında değişiyordu, dolayısıyla her
  // düğme farklı genişlikteydi ve aralar düzensiz görünüyordu. Kutuyu sabitleyip
  // içeriği ortalıyoruz; yazılı düğmeler (sayfa no, süre) doğal genişliğinde
  // kalır çünkü bu bir TABAN değer.
  // TABAN 33 DEĞİL 31: 33, bardaki EN BÜYÜK simgeye (geri, 17) göreydi ve bu,
  // dar simgeli düğmelere fazladan 2px dolgu ekliyordu — simgeler arasındaki
  // optik boşluk, özellikle iki dar simge yan yana geldiğinde, gereğinden fazla
  // açılıyordu. 31 = barın OLAĞAN simgesi (15) + yatay dolgu (2×8).
  minWidth: `${Math.round(31 * barOlcegi)}px`,
  justifyContent: "center",
  boxSizing: "border-box",
  borderRadius: "6px",
  background: aktif ? `${theme.accent}15` : "transparent",
  border: "none", cursor: "pointer",
})

// Bir bar öğesi görünür mü? (gizlenmemiş VE sade modda gizlenmeye ayarlı değil)
const gorunurMu = (key) => (ogeGorunur[key] !== false) && !(sadeMode && ogeSade[key])
// Bar ikon boyutu — arayüz ölçeğiyle orantılı
const bIkon = (n) => Math.round(n * barOlcegi)

// Mevcut sayfadaki kısım yolu (ana/alt başlık zinciri) — hook değil, düz hesap
// (14 Aralık 2026) Fihristi sayfa sırasında olmayan ya da sayfası yazıyla/boş verilmiş eserde kısım
// bilgisinin hiç görünmemesi durumu ile karşılaştık: ilk sıradışı kayıtta döngü bitiyordu. Artık
// kayıtlar bir kez sayfaya göre (eşitlikte fihristteki sırayla) diziliyor, sayfasız kayıtlar atlanıyor.
// (Bu noktada erken dönüşler var; kanca yerine fihrist dizisine bağlı önbellek)
const kisimSirali = kisimSiralaOnbellekli(icindekiler)
const mevcutKisimYolu = (() => {
  if (!kisimSirali.length) return []
  const path = []
  for (const { b, s } of kisimSirali) {
    if (s > mevcutSayfa) break
    const sv = Math.max(1, Number(b.seviye) || 1)
    path[sv] = b
    path.length = sv + 1
  }
  return path.filter(Boolean)
})()
// İlk fihrist kaydından önceki sayfalarda (Muhâkemat'ta 6, İlk Dönem Eserleri'nde 4. sayfadan önce)
// kısım bilgisinin hiç görünmemesi durumu ile karşılaştık; bu sayfalarda eserin adı gösteriliyor.
const mevcutKisim = mevcutKisimYolu.length ? mevcutKisimYolu[mevcutKisimYolu.length - 1]
  : (kisimSirali.length && (kitap?.baslik || kitap?.isim) ? { baslik: kitap.baslik || kitap.isim, aciklama: kitap.aciklama || "" } : null)
// Bar ve bilgi şeridinde içten dışa yazılır (en alttaki kısım başta, kitap adı en sonda) →
// kısalınca kesilen kitap adı olur, okunan kısım görünür kalır
const kisimYazisi = mevcutKisimYolu.length ? [...mevcutKisimYolu].reverse().map(b => b.baslik).join(" / ") : (mevcutKisim?.baslik || "")

// ── GÖRSEL OLUŞTUR: seçili metinden paylaşım görseli
// Kullanıcı metni parmağıyla seçer (uzun basıp tutamakları kaydırarak), sonra
// fotoğraf makinesi düğmesine basar. Seçim yoksa kısa bir yönlendirme gösterilir.
// Görsele girecek metnin AZAMİ uzunluğu. Bunun üstünde yazı okunmaz hâle geldiği için
// KIRPMA YAPILMAZ, panel AÇILMAZ: kullanıcıya daha kısa bir bölüm seçmesi söylenir.
const GORSEL_AZAMI = 900
// Uyarıyı göster ve 4 sn sonra kaldır (üst üste basılırsa sayaç sıfırlanır)
const gorselUyar = (tip, uzunluk) => {
  const mesaj = tip === "uzun"
    ? `Seçtiğiniz bölüm biraz uzun (${uzunluk} karakter). Görselde rahat okunabilmesi için lütfen en fazla ${GORSEL_AZAMI} karakterlik bir bölüm seçiniz.`
    : "Lütfen önce görselde kullanmak istediğiniz bölümü veya cümleyi seçiniz, sonra bu düğmeye dokununuz."
  setGorselIpucu(mesaj)
  if (gorselIpucuTimerRef.current) clearTimeout(gorselIpucuTimerRef.current)
  gorselIpucuTimerRef.current = setTimeout(() => setGorselIpucu(null), 4000)
}
const gorselYap = () => {
  // MOBİLDE ÖNEMLİ: düğmeye dokunulduğu anda tarayıcı metin seçimini kaldırıyor, bu yüzden
  // burada getSelection() BOŞ dönüyordu ("seçtim ama çalışmıyor"). Bu yüzden seçim, olduğu
  // anda `sonSecimRef`e yazılıyor; düğme onu okuyor. Canlı seçim varsa o önceliklidir.
  let sec = ""
  try { sec = window.getSelection ? secimMetni(window.getSelection()) : "" } catch { sec = "" }
  sec = sec.replace(/\s+/g, " ").trim()
  // MENÜ MODU: çift dokunma seçimi kaldırıyor; menünün KORUDUĞU seçim kullanılır.
  // (sonSecimRef burada kullanılmaz: çok önceki, artık görünmeyen bir seçimi getirebilir.)
  if (!sec && ortaBar) sec = (ortaMenu.korunan?.metin || "").trim()
  else if (!sec) sec = (sonSecimRef.current || "").trim()
  if (!sec) { gorselUyar("yok"); return }
  if (sec.length > GORSEL_AZAMI) { gorselUyar("uzun", sec.length); return }
  const yol = mevcutKisimYolu.map(b => b.baslik).join(" · ")
  setGorselVeri({
    metin: sec,
    kaynak: [kitap?.baslik || kitap?.isim, yol, `s. ${mevcutSayfa}`].filter(Boolean).join(" · "),
  })
  sonSecimRef.current = ""
  try { window.getSelection()?.removeAllRanges() } catch { /* yoksay */ }
}

// YATAY TELEFON: `en` yatayda istenen genişlik; boy ekranın kalanına bağlı
// (56 px bar payı + karşı kenarda 12 px). Dikey düzende etkisi yok (yatayDuzen.js).
// ARAYÜZ BOYUTU → PANEL ENİ (12 Kasım 2026): yazılar arayüz ölçeğiyle büyürken panel eni sabit
// kalıyor, içerik taşıyordu. En de ölçekle büyür (küçülürken eski en kalır), ekranı aşmaz.
// EKRANI KAPLAMASIN (12 Kasım 2026 — büyük arayüz ölçeğinde menüler ekranı kaplıyordu): en, yazıyla birlikte değil en çok ×1,3 büyür ve ekranın
// %78'ini geçmez; büyük yazı içeride satır kırarak sığar.
const olcekliEn = (n) => `min(${Math.round(n * Math.min(1.3, Math.max(1, barUiOlcegi)))}px, 78vw, calc(100vw - 56px))`
const panelStil = (konum = "center", en = 620) => ({
  position: "fixed",
  overflowX: "hidden",                 // yatay kaydırma olmasın (yazılar sarar)
  // MENÜ MODUNDA bar yok ve menü ortada açılıyor → öbür pencereler de (Ayarlar, Tema…)
  // ekranın ORTASINDA açılır (12 Kasım 2026).
  ...(ortaBar
    ? { top: "50%", left: "50%", transform: "translate(-50%, -50%)" }
    : { [barKonum === "alt" ? "bottom" : "top"]: "56px" }),
  ...ypDegisken({ pay: ortaBar ? 24 : 68, en, cizgi: theme.border }),
  ...(ortaBar ? null : konum === "center"
    ? { left: "50%", transform: "translateX(-50%)" }
    : { [konum]: "16px" }),
  background: theme.surface,
  border: `1px solid ${theme.border}`,
  borderRadius: "16px",
  padding: "16px",
  zIndex: 100,
  boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
  // Panel kendi sonuna gelince kaydırma ARKA SAYFAYA zincirlenmesin
  overscrollBehavior: "contain",
})

// ════════════════════════════════════════════════════════════════
// AA PANELİ
// ════════════════════════════════════════════════════════════════

// ÖZEL RENKLENDİRME — Tema panelinde çekmece, Yazı tercihlerinde "Renklendirme" sekmesi (ortak içerik)
const renklendirmeIcerik = () => (
  <>
    {/* RENKLER (5 Kasım 2026) — yazı, Arapça ve lügat rengi artık ÖZEL TEMAYA işlenir
        (AppContext.temaRenkYaz): hazır temadaysa 1. özel tema o temadan kurulup seçilir,
        özel temadaysa o düzenlenir; soru sorulmaz. Eski "üstüne binen" tercihler
        (arapcaRenk / lugatRenkOzel) ilk değişiklikte temizlenir. */}
    {/* Yazı rengi */}
    <div className="yp-renk">
      <div style={{ fontSize: "11px", color: theme.textSecondary, marginBottom: "8px", letterSpacing: "1px" }}>YAZI RENGİ</div>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <input type="color" value={theme.text}
          onChange={e => temaRenkYaz("text", e.target.value)}
          style={{ width: "40px", height: "28px", border: `1px solid ${theme.border}`, borderRadius: "6px", background: theme.background, cursor: "pointer", padding: "2px" }} />
        <span style={{ flex: 1, fontSize: "12px", color: theme.text }}>Okunan metin</span>
        {ozelMi(currentTheme) && theme.text !== temaTabanRengi("text") && (
          <button onClick={() => temaRenkYaz("text", temaTabanRengi("text"))} title="Temaya sıfırla" style={{ fontSize: "11px", color: theme.textSecondary, background: "none", border: "none", cursor: "pointer" }}>Sıfırla</button>
        )}
      </div>
    </div>

    {/* Arapça harf rengi */}
    <div className="yp-renk" style={{ marginTop: "10px" }}>
      <div style={{ fontSize: "11px", color: theme.textSecondary, marginBottom: "8px", letterSpacing: "1px" }}>ARAPÇA HARF RENGİ</div>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <input type="color" value={arapcaRenk || theme.arabicHighlight}
          onChange={e => { setArapcaRenk(""); temaRenkYaz("arabicHighlight", e.target.value) }}
          style={{ width: "40px", height: "28px", border: `1px solid ${theme.border}`, borderRadius: "6px", background: theme.background, cursor: "pointer", padding: "2px" }} />
        <span style={{ flex: 1, fontSize: "12px", color: arapcaRenk || theme.arabicHighlight }}>بِسْمِ اللّٰه · Bismillâh</span>
        {(arapcaRenk || (ozelMi(currentTheme) && theme.arabicHighlight !== temaTabanRengi("arabicHighlight"))) && (
          <button onClick={() => { setArapcaRenk(""); if (ozelMi(currentTheme)) temaRenkYaz("arabicHighlight", temaTabanRengi("arabicHighlight")) }} title="Temaya sıfırla" style={{ fontSize: "11px", color: theme.textSecondary, background: "none", border: "none", cursor: "pointer" }}>Sıfırla</button>
        )}
      </div>
    </div>

    {/* Lügat (Latin) kelime rengi */}
    <div className="yp-renk" style={{ marginTop: "10px" }}>
      <div style={{ fontSize: "11px", color: theme.textSecondary, marginBottom: "8px", letterSpacing: "1px" }}>LÜGAT RENGİ</div>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <input type="color" value={lugatRenkOzel || theme.lugatHighlight}
          onChange={e => { setLugatRenkOzel(""); temaRenkYaz("lugatHighlight", e.target.value) }}
          style={{ width: "40px", height: "28px", border: `1px solid ${theme.border}`, borderRadius: "6px", background: theme.background, cursor: "pointer", padding: "2px" }} />
        <span style={{ flex: 1, fontSize: "12px", color: lugatRenkOzel || theme.lugatHighlight }}>nasihat · hakikat</span>
        {(lugatRenkOzel || (ozelMi(currentTheme) && theme.lugatHighlight !== temaTabanRengi("lugatHighlight"))) && (
          <button onClick={() => { setLugatRenkOzel(""); if (ozelMi(currentTheme)) temaRenkYaz("lugatHighlight", temaTabanRengi("lugatHighlight")) }} title="Temaya sıfırla" style={{ fontSize: "11px", color: theme.textSecondary, background: "none", border: "none", cursor: "pointer" }}>Sıfırla</button>
        )}
      </div>
    </div>

    {/* Kavram rengi — kavram açıklaması olan kelimeler */}
    <div className="yp-renk" style={{ marginTop: "10px" }}>
      <div style={{ fontSize: "11px", color: theme.textSecondary, marginBottom: "8px", letterSpacing: "1px" }}>KAVRAM RENGİ</div>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <input type="color" value={kavramRenk}
          onChange={e => temaRenkYaz("kavramHighlight", e.target.value)}
          style={{ width: "40px", height: "28px", border: `1px solid ${theme.border}`, borderRadius: "6px", background: theme.background, cursor: "pointer", padding: "2px" }} />
        <span style={{ flex: 1, fontSize: "12px", color: kavramRenk }}>tevhid · haşir · nübüvvet</span>
        {ozelMi(currentTheme) && theme.kavramHighlight && theme.kavramHighlight !== kavramRengi({ ...theme, kavramHighlight: null }) && (
          <button onClick={() => temaRenkYaz("kavramHighlight", kavramRengi({ ...theme, kavramHighlight: null }))} title="Temaya sıfırla" style={{ fontSize: "11px", color: theme.textSecondary, background: "none", border: "none", cursor: "pointer" }}>Sıfırla</button>
        )}
      </div>
    </div>
  </>
)

const AaPanel = aaAcik && (
  <>
    <div onClick={() => setAaAcik(false)} style={{ position: "fixed", inset: 0, zIndex: 95 }} />
    {/* PANELİN ÜST DOLGUSU YOK (padding: "0 16px 16px").
        Üstteki blok `position: sticky`. Eskiden panelin dolgusunu negatif marjla
        telafi etmeye çalışıyordu ama YANLIŞ SAYIYLA: buradaki panelin dolgusu
        16px, blok ise 12px'e göre yazılmıştı (mushaf panelinden kopyalanmıştı).
        Aradaki 4px, kaydırılan yazıların üstten ve yanlardan sızdığı şeritti.
        Üst dolguyu bloğun KENDİ dolgusuna taşıyınca sticky doğrudan `top: 0`a
        oturuyor; telafi edilecek bir sayı kalmadığı için yanlış da olamıyor. */}
    {/* YATAY TELEFON: yp-aa → önizleme solda sabit; hizalama, sekmeler ve ayarlar sağda */}
    <div ref={aaPanelRef} className="okuma-panel yp-panel yp-genis yp-aa" style={{ ...panelStil("center", 660), padding: "0 16px 16px", width: olcekliEn(300), maxHeight: "80vh", overflowY: "auto", overflowX: "hidden" }}>

      {/* TEK ÖNİZLEME — panelin tepesinde SABİT durur; aşağıdaki BÜTÜN ayarlar
          (boyutlar, aralıklar, hizalama, yazı tipleri) onu anında değiştirir.
          Düzen mushaf panelindekiyle (KuranOkuma) BİREBİR aynı: ortalanmış bölüm
          başlığı, kutu içinde önizleme, altında ortalanmış aktif yazı tipi adı.
          yp-aa-onizleme: yatay telefonda sol sütun (yatayDuzen.js). */}
      <div className="yp-aa-onizleme" style={{
        position: "sticky", top: 0, zIndex: 2,
        background: theme.surface,
        margin: "0 -16px 12px", padding: "16px 16px 10px",
        borderBottom: `1px solid ${theme.border}`,
      }}>
        <div style={{ fontSize: "11px", color: theme.textSecondary, marginBottom: "12px", letterSpacing: "1px", textAlign: "center" }}>
          YAZI TERCİHLERİ
        </div>
        <div style={{
          padding: "10px 12px", borderRadius: "9px",
          background: theme.background, border: `1px solid ${theme.border}`,
          overflow: "hidden",
        }}>
          <div style={{
            fontFamily: baslikFont || "inherit",
            fontSize: `${Math.round(Math.min(yaziBoyutu * baslikBoyutu, 34))}px`,
            textAlign: "center", color: theme.accent, fontWeight: 700, lineHeight: 1.2,
            marginBottom: "6px",
          }}>
            Örnek Başlık
          </div>
          <div style={{
            fontFamily: metinFont,
            fontSize: `${Math.min(yaziBoyutu, 26)}px`,
            lineHeight: satirAraligi, letterSpacing: `${harfAraligi}px`, wordSpacing: `${kelimeAraligi}px`,
            color: theme.text, textAlign: hizalama === "justify" ? "justify" : hizalama,
          }}>
            Bismillâh her hayrın başıdır.
          </div>
          <div style={{
            marginTop: "6px",
            fontFamily: arapcaFont || undefined,
            fontSize: `${Math.min(yaziBoyutu + arapBoyutu, 34)}px`,
            direction: "rtl", textAlign: "center", color: arapRenk, lineHeight: 1.9,
          }}>
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ
          </div>
        </div>
        <div style={{ fontSize: "10px", color: theme.textSecondary, letterSpacing: "1px", marginTop: "6px", textAlign: "center", opacity: 0.8 }}>
          {aktifMetinFontAdi}
        </div>
      </div>

      {/* METİN HİZALAMA — EN ÜSTTE (28 Eylül 2026). AÇILIR BÖLÜME KONMADI, ÜSTELİK TEK DOKUNUŞ.
          Ortalanmış başlık + üç geniş metin düğmesi olarak duruyordu ve panelin
          geri kalanına benzemiyordu: çevresindeki her şey "ikon + etiket + sağda
          denetim" biçiminde tek satırlık kabuklar. Buraya da aynı kabuk verildi.
          Üç seçenek yazı yerine İKON: "Sola / İki Tarafa / Orta" satırı kaplıyor,
          ikonlar hizalamayı zaten gösteriyor (ad `title`de duruyor). Açılır bir
          bölüme taşımak sadeliği artırırdı ama hizalamayı değiştirmek iki
          dokunuşa çıkardı — istenen bu değildi. */}
      <div className="yp-aa-ilk" style={{
        display: "flex", alignItems: "center", gap: "9px",
        padding: "9px 10px", marginTop: "0", borderRadius: "9px",
        border: `1px solid ${theme.border}`, color: theme.text,
      }}>
        <AlignJustify size={15} color={theme.accent} style={{ flexShrink: 0 }} />
        <span style={{ flex: 1, minWidth: 0, fontSize: "10px", letterSpacing: "1px", color: theme.textSecondary }}>
          METİN HİZALAMA
        </span>
        <span style={{ display: "flex", gap: "4px", flexShrink: 0 }}>
          {[
            { value: "left", label: "Sola", Ikon: AlignLeft },
            { value: "justify", label: "İki tarafa", Ikon: AlignJustify },
            { value: "center", label: "Ortaya", Ikon: AlignCenter },
          ].map(h => (
            <button
              key={h.value}
              onClick={() => setHizalama(h.value)}
              title={h.label}
              aria-label={h.label}
              aria-pressed={hizalama === h.value}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                width: "30px", height: "26px", borderRadius: "7px", cursor: "pointer",
                background: hizalama === h.value ? theme.accent : `${theme.accent}12`,
                color: hizalama === h.value ? theme.accent : theme.textSecondary,
                border: "none", ...secimCerceve(theme, hizalama === h.value),
}}
            ><SecimSusu sec={hizalama === h.value} theme={theme} dal={false} />
              <h.Ikon size={14} />
            </button>
          ))}
        </span>
      </div>

      {/* SEKMELER — açılır bölümlerin yerine (bkz. components/AyarSekmeleri.jsx).
          İçerik yerinde değişiyor; panel zıplamıyor, kaydırmak gerekmiyor. */}
      <SekmeCubugu
        theme={theme}
        secili={aaSekme}
        onSec={aaSekmeSec}
        esnek kaydir
        sekmeler={AA_SEKMELERI}
      />
      {/* İçerik alanı sabit en az yükseklikte — sekme değişince panel boyu zıplamasın */}
      <SekmeSayfasi theme={theme} sekmeler={AA_SEKMELERI} secili={aaSekme} onSec={aaSekmeSec} className="yp-aa-icerik" style={{ minHeight: "186px" }}>

      {aaSekme === "boyut" && (<>
        <Kaydirici theme={theme} etiket="YAZI BOYUTU" deger={yaziBoyutu} gosterim={(v) => `${v}px`}
          min={14} max={40} step={1} onChange={setYaziBoyutu} />
        <Kaydirici theme={theme} etiket="ARAPÇA YAZI BOYUTU" deger={arapBoyutu} gosterim={(v) => `${yaziBoyutu + v}px`}
          min={-6} max={40} step={1} onChange={setArapBoyutu} />
        {/* BAŞLIK: üst sınır 3 → 5 kat (başlık küçük kalabiliyordu).
            Satıra sığmayan başlık OtoFit ile düzgün alta geçiyor. */}
        <Kaydirici theme={theme} etiket="BAŞLIK BOYUTU" deger={baslikBoyutu} gosterim={(v) => `${Math.round(yaziBoyutu * v)}px`}
          min={1.2} max={5} step={0.1} onChange={setBaslikBoyutu} />
      </>)}

      {aaSekme === "aralik" && (<>
        <Kaydirici theme={theme} etiket="SATIR ARALIĞI" deger={satirAraligi} gosterim={(v) => v.toFixed(1)}
          min={1.4} max={3} step={0.1} onChange={setSatirAraligi} />
        <Kaydirici theme={theme} etiket="HARF ARALIĞI" deger={harfAraligi} gosterim={(v) => `${v.toFixed(1)}px`}
          min={0} max={2} step={0.1} onChange={setHarfAraligi} />
        <Kaydirici theme={theme} etiket="KELİME ARALIĞI" deger={kelimeAraligi} gosterim={(v) => `${v.toFixed(1)}px`}
          min={0} max={10} step={0.5} onChange={setKelimeAraligi} />
      </>)}

      {aaSekme === "font" && (
        <div>
          {Object.entries(FONT_GRUPLARI).filter(([grupId]) => grupId !== "osmanlica").map(([grupId, grup]) => (
            <FontSecici
              key={grupId}
              grupId={grupId}
              grup={grup}
              seciliFontId={fontSecimler[grupId]}
              onSecim={fontSecimDegistir}
              theme={theme}
            />
          ))}
        </div>
      )}

      {aaSekme === "sayfa" && (<>
      {/* TAM GENİŞLİK — web + mobil */}
      <div
        onClick={tamGenislikDegis}
        role="button"
        aria-pressed={tamGenislik}
        style={{
          display: "flex", alignItems: "center", gap: "9px",
          padding: "9px 10px", marginTop: "0", marginBottom: "8px", borderRadius: "9px",
          cursor: "pointer", color: theme.text,
          background: tamGenislik ? `${theme.accent}12` : "transparent",
          border: `1px solid ${tamGenislik ? `${theme.accent}44` : theme.border}`,
          ...secimCerceve(theme, tamGenislik),
        }}
      >
        <SecimSusu sec={tamGenislik} theme={theme} yaricap={9} />
        <UnfoldHorizontal size={16} color={theme.accent} style={{ flexShrink: 0 }} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: "block", fontSize: "12px", fontWeight: 600 }}>Tam Genişlik</span>
          <span style={{ display: "block", fontSize: "11px", color: theme.textSecondary, lineHeight: 1.35 }}>
            Yazıyı ekran boyunca yayar, kenar boşluklarını kaldırır.
          </span>
        </span>
        <IosSwitch acik={tamGenislik} theme={theme} boyut={0.82} />
      </div>

      {/* KENAR BOŞLUĞU — Tam Genişlik'in tersi; ikisi birlikte açılamaz */}
      <div
        onClick={kenarBoslukDegis}
        role="button"
        aria-pressed={kenarBosluk}
        style={{
          display: "flex", alignItems: "center", gap: "9px",
          padding: "9px 10px", borderRadius: "9px",
          cursor: "pointer", color: theme.text,
          background: kenarBosluk ? `${theme.accent}12` : "transparent",
          border: `1px solid ${kenarBosluk ? `${theme.accent}44` : theme.border}`,
          ...secimCerceve(theme, kenarBosluk),
        }}
      >
        <SecimSusu sec={kenarBosluk} theme={theme} yaricap={9} />
        <FoldHorizontal size={16} color={theme.accent} style={{ flexShrink: 0 }} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: "block", fontSize: "12px", fontWeight: 600 }}>Kenar Boşluğu</span>
          <span style={{ display: "block", fontSize: "11px", color: theme.textSecondary, lineHeight: 1.35 }}>
            Yazı büyüse de kenarlarda boşluk kalır; metin ortada, satır takibi kolay.
          </span>
        </span>
        <IosSwitch acik={kenarBosluk} theme={theme} boyut={0.82} />
      </div>
      </>)}

      {aaSekme === "renk" && renklendirmeIcerik()}

      {aaSekme === "arayuz" && <ArayuzBoyutAyari theme={theme} />}
      </SekmeSayfasi>
    </div>
  </>
)

// ════════════════════════════════════════════════════════════════
// KAYIT PANELİ — İşaretler | Notlar | Vurgular
// ════════════════════════════════════════════════════════════════

const KayitPanel = kayitAcik && (
  <>
    <div onClick={() => { setKayitAcik(false); setIsaretDuzenle(false) }} style={{ position: "fixed", inset: 0, zIndex: 95 }} />
    <div className="okuma-panel yp-panel yp-genis" style={{ ...panelStil("center", 520), width: olcekliEn(320), maxHeight: "480px", display: "flex", flexDirection: "column" }}>

      {/* Sekmeler */}
      <div style={{ display: "flex", gap: "4px", marginBottom: "12px" }}>
        {[
          { id: "isaretler", label: `İşaretler${kayitlar.length ? ` (${kayitlar.length})` : ""}` },
          { id: "notlar",    label: `Notlar${toplamNot ? ` (${toplamNot})` : ""}` },
          { id: "vurgular",  label: `Vurgular${toplamVurgu ? ` (${toplamVurgu})` : ""}` },
        ].map(s => (
          <button key={s.id} onClick={() => setKayitSekme(s.id)} style={{
            flex: 1, padding: "6px 4px", borderRadius: "8px", fontSize: "11px",
            background: `${theme.accent}15`,
            color: kayitSekme === s.id ? theme.accent : theme.text, fontWeight: kayitSekme === s.id ? 700 : 400,
            border: "none", cursor: "pointer",
            ...secimCerceve(theme, kayitSekme === s.id),
          }}><SecimSusu sec={kayitSekme === s.id} theme={theme} dal={false} />
            {s.label}
          </button>
        ))}
      </div>

      <div style={{ overflowY: "auto", flex: 1 }}>

        {/* ── İşaretler ── */}
        {kayitSekme === "isaretler" && (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
              <OneriDugmesi tur="birincil" theme={theme} onClick={() => { setIsaretDuzenle(false); setKayitKonumModu(true); setKayitAcik(false) }} style={{ flex: 1 }}>
                <Bookmark size={14} /> Yeni işaret ekle
              </OneriDugmesi>
              <DuzenleDugmesi duzenle={isaretDuzenle} setDuzenle={setIsaretDuzenle} theme={theme} gizli={!kayitlar.length} />
            </div>
            {kayitlar.length === 0
              ? <div style={{ color: theme.textSecondary, fontSize: "13px", textAlign: "center", padding: "16px 0", opacity: 0.6 }}>Henüz işaret eklenmedi</div>
              : <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {kayitlar.slice().sort((a, b) => a.sayfa - b.sayfa || a.oran - b.oran).map(k => (
                    <KayitSatiri key={k.id} kayit={k} theme={theme} duzenle={isaretDuzenle}
                      aktif={k.sayfa === mevcutSayfa}
                      // ESKİDEN: ekstra: barKonum === "ust" ? (isMobile ? 40 : -8) : 20 — artık ortam
                      // ortam ayrı pay (dosya başındaki KAYIT_PAYI tablosu)
                      onGit={(kk) => { donusBirak("isaret", kk.sayfa); odakGit(kk.sayfa, kk.oran || 0, { cizgi: false, mutlakPay: gidisPayi(KAYIT_PAYI) }); setKayitAcik(false) }}
                      onAdDegistir={kayitAdDegistir}
                      onSil={kayitSil} />
                  ))}
                </div>
            }
            {isaretDuzenle && kayitlar.length > 1 && (
              <div style={{ marginTop: "10px" }}>
                <OnayliSil label={`Tüm işaretleri sil (${kayitlar.length})`} onConfirm={() => { kayitTumSil(); setIsaretDuzenle(false) }} theme={theme} />
              </div>
            )}
          </>
        )}

        {/* ── Notlar ── */}
        {kayitSekme === "notlar" && (
          <>
            <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
              <textarea
                value={notMetni}
                onChange={e => setNotMetni(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); notKaydet() } }}
                placeholder={`Sayfa ${mevcutSayfa} için not... (Enter)`}
                rows={2}
                style={{
                  flex: 1, padding: "8px 12px", borderRadius: "8px",
                  border: `1px solid ${theme.border}`, background: theme.background,
                  color: theme.text, fontSize: "13px", resize: "none",
                  outline: "none", fontFamily: "inherit", lineHeight: "1.5",
                }}
              />
              <OneriDugmesi tur="birincil" theme={theme} onClick={notKaydet} style={{ padding: "9px 20px", fontSize: "11.5px", alignSelf: "flex-end" }}>
                Ekle
              </OneriDugmesi>
            </div>
            {toplamNot > 0 && (
              <OnayliSil label={`Tüm notları sil (${toplamNot})`} onConfirm={notTumSil} theme={theme} />
            )}
            {toplamNot === 0
              ? <div style={{ color: theme.textSecondary, fontSize: "13px", textAlign: "center", padding: "16px 0", opacity: 0.6 }}>Henüz not eklenmedi</div>
              : Object.entries(notlar).sort(([a], [b]) => Number(a) - Number(b)).map(([sayfaNo, sayfaNotlari]) => (
                <div key={sayfaNo} style={{ marginBottom: "12px" }}>
                  <div style={{ fontSize: "10px", color: theme.textSecondary, letterSpacing: "1px", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                    <div style={{ flex: 1, height: "1px", background: theme.border }} />
                    SAYFA {sayfaNo}
                    <button onClick={() => { donusBirak("isaret", Number(sayfaNo)); sayfayaGit(Number(sayfaNo)) }} style={{ color: theme.accent, background: "none", border: "none", cursor: "pointer", fontSize: "10px" }}><ChevronRight size={13} /></button>
                    <div style={{ flex: 1, height: "1px", background: theme.border }} />
                  </div>
                  {sayfaNotlari.map(not => (
                    <div key={not.id} style={{ display: "flex", gap: "8px", padding: "7px 10px", borderRadius: "8px", background: `${theme.accent}08`, border: `1px solid ${theme.border}`, marginBottom: "4px", alignItems: "center" }}>
                      {duzenleNot && duzenleNot.notId === not.id ? (
                        <>
                          <input value={duzenleNotMetni} autoFocus
                            onChange={e => setDuzenleNotMetni(e.target.value)}
                            onKeyDown={e => { if (e.key === "Enter") { notGuncelle(Number(sayfaNo), not.id, duzenleNotMetni.trim()); setDuzenleNot(null) } }}
                            style={{ flex: 1, padding: "5px 8px", borderRadius: "6px", border: `1px solid ${theme.border}`, background: theme.background, color: theme.text, fontSize: "12px", outline: "none" }} />
                          <button onClick={() => { notGuncelle(Number(sayfaNo), not.id, duzenleNotMetni.trim()); setDuzenleNot(null) }} style={{ color: theme.accent, background: "none", border: "none", cursor: "pointer", flexShrink: 0, fontSize: "11px" }}>Kaydet</button>
                        </>
                      ) : (
                        <>
                          <div style={{ flex: 1, fontSize: "12px", color: theme.text, lineHeight: "1.5" }}>{not.metin}</div>
                          <button onClick={() => { setDuzenleNot({ sayfaNo: Number(sayfaNo), notId: not.id }); setDuzenleNotMetni(not.metin) }} title="Düzenle" style={{ color: theme.textSecondary, background: "none", border: "none", cursor: "pointer", padding: "0", flexShrink: 0 }}><Pencil size={12} /></button>
                          <button onClick={() => notSil(Number(sayfaNo), not.id)} style={{ color: theme.textSecondary, background: "none", border: "none", cursor: "pointer", padding: "0", flexShrink: 0 }}><X size={12} /></button>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              ))
            }
          </>
        )}

        {/* ── Vurgular ── */}
        {kayitSekme === "vurgular" && (
          toplamVurgu === 0
            ? <div style={{ color: theme.textSecondary, fontSize: "13px", textAlign: "center", padding: "24px 0", opacity: 0.6 }}>Henüz vurgu eklenmedi</div>
            : <>
              <OnayliSil label={`Tüm vurguları sil (${toplamVurgu})`} onConfirm={vurguTumSil} theme={theme} />
              {Object.entries(vurgular).sort(([a], [b]) => Number(a) - Number(b)).map(([sayfaNo, sayfaVurgulari]) => (
              <div key={sayfaNo} style={{ marginBottom: "12px" }}>
                <div style={{ fontSize: "10px", color: theme.textSecondary, letterSpacing: "1px", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                  <div style={{ flex: 1, height: "1px", background: theme.border }} />
                  SAYFA {sayfaNo}
                  <button onClick={() => { donusBirak("isaret", Number(sayfaNo)); sayfayaGit(Number(sayfaNo)) }} style={{ color: theme.accent, background: "none", border: "none", cursor: "pointer", fontSize: "10px" }}><ChevronRight size={13} /></button>
                  <div style={{ flex: 1, height: "1px", background: theme.border }} />
                </div>
                {sayfaVurgulari.map(v => (
                  <div key={v.id} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "6px 10px", borderRadius: "8px", background: `${theme.accent}08`, border: `1px solid ${theme.border}`, marginBottom: "4px" }}>
                    <div style={{ width: "12px", height: "12px", borderRadius: "2px", background: v.renk, flexShrink: 0 }} />
                    {duzenleVurgu && duzenleVurgu.vurguId === v.id ? (
                      <>
                        <input value={duzenleVurguMetni} autoFocus
                          onChange={e => setDuzenleVurguMetni(e.target.value)}
                          onKeyDown={e => { if (e.key === "Enter") { vurguGuncelle(Number(sayfaNo), v.id, duzenleVurguMetni.trim()); setDuzenleVurgu(null) } }}
                          placeholder="Vurgu adı..."
                          style={{ flex: 1, padding: "4px 8px", borderRadius: "6px", border: `1px solid ${theme.border}`, background: theme.background, color: theme.text, fontSize: "12px", outline: "none" }} />
                        <button onClick={() => { vurguGuncelle(Number(sayfaNo), v.id, duzenleVurguMetni.trim()); setDuzenleVurgu(null) }} style={{ fontSize: "11px", color: theme.accent, background: "none", border: "none", cursor: "pointer" }}>Kaydet</button>
                      </>
                    ) : (
                      <>
                        <span style={{ flex: 1, fontSize: "12px", color: v.isim ? theme.text : theme.textSecondary }}>
                          {v.isim || `${v.baslangic.satir}:${v.baslangic.kelime} – ${v.bitis.satir}:${v.bitis.kelime}`}
                        </span>
                        <button onClick={() => { setDuzenleVurgu({ sayfaNo: Number(sayfaNo), vurguId: v.id }); setDuzenleVurguMetni(v.isim || "") }} title="İsim ver" style={{ color: theme.textSecondary, background: "none", border: "none", cursor: "pointer" }}><Pencil size={12} /></button>
                        <button onClick={() => { setVurguModu(true); setVurguDuzenle(true); vurguGit(Number(sayfaNo), v); setKayitAcik(false) }} title="Düzenle (kelime ekle/çıkar)" style={{ color: theme.textSecondary, background: "none", border: "none", cursor: "pointer" }}><Settings size={13} /></button>
                        <button onClick={() => { donusBirak("isaret", Number(sayfaNo)); vurguGit(Number(sayfaNo), v); setKayitAcik(false) }} style={{ fontSize: "11px", color: theme.accent, background: "none", border: "none", cursor: "pointer" }}><ChevronRight size={13} /></button>
                        <button onClick={() => vurguSil(Number(sayfaNo), v.id)} style={{ color: theme.textSecondary, background: "none", border: "none", cursor: "pointer" }}><X size={12} /></button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            ))}
            </>
        )}
      </div>
    </div>
  </>
)

// ════════════════════════════════════════════════════════════════
// ════════════════════════════════════════════════════════════════
// ════════════════════════════════════════════════════════════════
// ════════════════════════════════════════════════════════════════
// TEMA PANELİ
// ════════════════════════════════════════════════════════════════

const TemaPanel = temaAcik && (
  <>
    <div onClick={() => setTemaAcik(false)} style={{ position: "fixed", inset: 0, zIndex: 95 }} />
    {/* Ton anahtarı ve Otomatik'teki iki grup paneli uzatabiliyor → kısa ekranda kaydırılsın */}
    {/* YATAY TELEFON: yp-tema → tema satırları 2-3 sütun, renk ayarları yan yana */}
    <div className="okuma-panel yp-panel yp-genis yp-sag yp-tema" style={{ ...panelStil("right", 600), width: olcekliEn(240), maxHeight: "80vh", overflowY: "auto" }}>
      <div className="yp-tam yp-tam-baslik" style={{ fontSize: "11px", color: theme.textSecondary, marginBottom: "10px", letterSpacing: "1px" }}>TEMA</div>
      {/* Ton anahtarı + önizlemeli liste — ortak bileşen (components/TemaSecici.jsx).
          Hazır tema seçilince panel eskisi gibi kapanır; yalnız Otomatik modda
          ekrana yansımayan (öbür tonun) seçimde açık kalır ki işaret görülsün. */}
      <TemaSecici
        theme={theme}
        duzen="satir"
        onOzel={(t) => { setOzelRenkler({ ...(t || customTheme) }); setTemaAcik(false); setOzelTemaPanelAcik(true) }}
        // Seçimden sonra panel AÇIK kalır (7 Ekim 2026 — seçim okuma ekranında önizleme gibi görülsün) — ana menüdeki gibi.
        onSec={() => {}}
      />

      {/* ÖZEL RENKLENDİRME çekmecesi: yazı, Arapça harf ve lügat rengi */}
      <div className="yp-tam" style={{ borderTop: `1px solid ${theme.border}`, marginTop: "10px", paddingTop: "10px" }}>
        <AyarCekmecesi id="eser-ozel-renklendirme" baslik="Özel Renklendirme" theme={theme} isMobile={isMobile}>
          <div>{renklendirmeIcerik()}</div>
        </AyarCekmecesi>
      </div>
    </div>
  </>
)

// ════════════════════════════════════════════════════════════════
// ════════════════════════════════════════════════════════════════
// AYARLAR PANELİ
// ════════════════════════════════════════════════════════════════

const AyarlarPanel = ayarlarAcik && (
  <>
    <div onClick={() => setAyarlarAcik(false)} style={{ position: "fixed", inset: 0, zIndex: 95 }} />
    {/* YATAY TELEFON: yp-iki → iki sütun */}
    <div className="okuma-panel yp-panel yp-genis yp-sag yp-iki" style={{ ...panelStil("right", 640), width: olcekliEn(280), maxHeight: "80vh", overflowY: "auto", display: "flex", flexDirection: "column", gap: "8px" }}>

      {/* KİTAP DÜZENİ (19 Aralık 2026) — çekmeceler fihrist gibi; girilen bölüm tek başına açılır */}
      <AyarKitabi>
      {/* ── ÇEKMECELER (10 Kasım 2026) — Kur'ân ekranıyla aynı düzen: Okuma Düzeni ·
            Menü ve Bar · Öge Görüntüleme · Gezinme. Başlıkta kısa özet; açık/kapalı
            durumu cihazda saklanıyor. Yatay telefonda (yp-iki) iki sütun. */}

      {/* OKUMA DÜZENİ — kitap modu (+ otomatik kaydırma açıksa hızı) */}
      <AyarCekmecesi id="eser-okuma-duzeni" baslik="Okuma Düzeni" ikon={AYAR_IKON.duzen} ozet={kitapModu ? "Kitap modu" : "Kaydırmalı"} theme={theme}>
        <div onClick={() => {
          // Kaydırmalıdan kitaba geçerken ekranın ÜSTÜNDEKİ satırın sayfası esas alınır
          // (mevcutSayfa ekranın ortasındaki sayfayı tutuyor; okunan yer üstteki satırdır)
          if (!kitapModu) { try { const k = ustKonumOku(); if (k && k.sayfa) setMevcutSayfa(k.sayfa) } catch { /* yoksay */ } }
          setKitapModu(v => !v)
        }} role="button" aria-pressed={kitapModu} style={{
          display: "flex", alignItems: "center", gap: "9px", padding: "9px 10px", borderRadius: "9px",
          cursor: "pointer", color: theme.text,
          background: kitapModu ? `${theme.accent}12` : "transparent",
          border: `1px solid ${kitapModu ? `${theme.accent}44` : theme.border}`,
          ...secimCerceve(theme, kitapModu),
        }}>
          <SecimSusu sec={kitapModu} theme={theme} yaricap={9} />
          <BookOpen size={16} color={theme.accent} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "block", fontSize: "13px", fontWeight: 600 }}>Kitap modu</span>
            <span style={{ display: "block", fontSize: "11px", color: theme.textSecondary, lineHeight: 1.35 }}>
              Eser sayfa sayfa gösterilir; Arapça eserlerde sola, ötekilerde sağa çevrilir. Geniş ekranda iki sayfa yan yana.
            </span>
          </span>
          <IosSwitch acik={kitapModu} theme={theme} boyut={0.82} />
        </div>


        {/* KELİME ALTINDA ANLAM — eşlemeli Risale kitabında eşlemeden, eşlenmemiş Risale kitabında Risale lügatinden, öbür eserlerde genel lügatten */}
        {(anlamVar || !lugatYok) && (
          <div onClick={() => altAnlamYaz(!altAnlamAcik)} role="button" aria-pressed={altAnlamAcik} style={{
            display: "flex", alignItems: "center", gap: "9px", padding: "9px 10px", borderRadius: "9px",
            cursor: "pointer", color: theme.text,
            background: altAnlamAcik ? `${theme.accent}12` : "transparent",
            border: `1px solid ${altAnlamAcik ? `${theme.accent}44` : theme.border}`,
            ...secimCerceve(theme, altAnlamAcik),
          }}>
            <SecimSusu sec={altAnlamAcik} theme={theme} yaricap={9} />
            <BookA size={16} color={theme.accent} style={{ flexShrink: 0 }} />
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontSize: "13px", fontWeight: 600 }}>Kelime altında anlam</span>
              <span style={{ display: "block", fontSize: "11px", color: theme.textSecondary, lineHeight: 1.35 }}>
                Lügatli kelimelerin bu yerdeki ilk anlamı kelimenin altında yazar; dokunmaya gerek kalmaz.
              </span>
              {/* Durum: veri yüklendi mi, okunan sayfa veride bulundu mu (sorun olursa nedeni görünsün) */}
              <span style={{ display: "block", fontSize: "10.5px", color: anlamHata ? "#c0392b" : theme.accent, lineHeight: 1.35, marginTop: "3px" }}>
                {genelLugat ? (genelHazir ? "Sözlük hazır · anlamlar Osmanlıca–Türkçe sözlükten" : "Sözlük yükleniyor…")
                  : !anlamVar ? (lugatHazir ? "Lügat hazır · anlamlar Risale lügatinden" : "Lügat yükleniyor…")
                  : anlamHata ? `Anlamlar yüklenemedi: ${anlamYuklemeHatasi() || "bilinmeyen hata"}`
                  : !anlamGerek ? "Lügat ya da bu anahtar açılınca anlamlar yüklenir."
                  : !anlamVeri ? "Anlamlar yükleniyor…"
                  : (() => {
                      const sf = kitapMetni.find(x => x.sayfa === mevcutSayfa)
                      const l = sf ? sayfaAnlamlari(anlamVeri, sf.sayfa, sf.metin, sf.kaynak) : null
                      return l ? `Anlamlar hazır · bu sayfada ${l.length} söz eşlendi` : `Anlamlar hazır · ${mevcutSayfa}. sayfa veride bulunamadı`
                    })()}
              </span>
            </span>
            <IosSwitch acik={altAnlamAcik} theme={theme} boyut={0.82} />
          </div>
        )}
        {(anlamVar || !lugatYok) && altAnlamAcik && (
          <div style={{ margin: "10px 4px 2px 30px" }}>
            <ElmasCizgi theme={theme} etiket="KELİME ETKİSİ" secenekler={KELIME_ETKILERI}
              secili={sayfaEtki} onSec={kelimeEtkiSec} yazi={12} />
            <span style={{ display: "block", fontSize: "10.5px", color: theme.textSecondary, lineHeight: 1.35, marginTop: "4px" }}>
              {sayfaEtki === "lugat" ? "Anlamlı kelimeler renkli; dokununca lügat açılır."
                : sayfaEtki === "renk" ? "Anlamlı kelimeler renkli; dokunma lügat açmaz."
                  : "Kelimeler renklendirilmez; yalnız alttaki anlam görünür (en hafif)."}
            </span>
            {/* Haşiyeler alt anlama dahil mi — yalnız haşiye altında/açık kipteyken */}
            <div style={{ marginTop: "12px", opacity: hasiyeAltta ? 1 : 0.45, pointerEvents: hasiyeAltta ? "auto" : "none" }} aria-disabled={!hasiyeAltta}>
              <ElmasCizgi theme={theme} etiket="HAŞİYELER" secenekler={[{ id: "dahil", ad: "Dahil" }, { id: "haric", ad: "Hariç" }]}
                secili={hasiyeAltAnlam ? "dahil" : "haric"} onSec={v => setHasiyeAltAnlam(v === "dahil")} yazi={12} />
              <span style={{ display: "block", fontSize: "10.5px", color: theme.textSecondary, lineHeight: 1.35, marginTop: "4px" }}>
                {!hasiyeAltta ? "Haşiye Altında ya da Açık gösterilirken seçilebilir."
                  : hasiyeAltAnlam ? "Haşiye kutusundaki kelimelerin de altında anlamı yazar." : "Haşiye kutusunda kelime altında anlam yazmaz."}
              </span>
            </div>
          </div>
        )}

        {/* HAŞİYE ve DİPNOT — baloncuk: işaret + pencere · altında: işarete dokununca dallı kutu · açık: kutu baştan açık */}
        {[
          { ad: "Haşiye", Ikon: Feather, deger: hasiyeGorunum, sec: setHasiyeGorunum },
          { ad: "Dipnot", Ikon: Asterisk, deger: dipnotGorunum, sec: setDipnotGorunum },
        ].map(({ ad, Ikon, deger, sec }) => (
          <div key={ad} style={{ padding: "9px 10px", borderRadius: "9px", border: `1px solid ${theme.border}`, color: theme.text }}>
            <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
              <Ikon size={16} color={theme.accent} style={{ flexShrink: 0 }} />
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: "block", fontSize: "13px", fontWeight: 600 }}>{ad}</span>
                <span style={{ display: "block", fontSize: "11px", color: theme.textSecondary, lineHeight: 1.35 }}>
                  {deger === "altinda" ? `${ad} işaretine dokununca metin hemen altında, dallı bir kutuda açılır; kutunun sonundaki kuş tüyü küçültür.`
                    : deger === "acik" ? `${ad} metni baştan açık; işaretin hemen ardından dallı bir kutuda görünür.`
                      : `${ad} işaretle gösterilir; dokununca pencerede açılır.`}
                </span>
              </span>
            </div>
            <div style={{ margin: "8px 4px 0 25px" }}>
              <ElmasCizgi theme={theme} secenekler={[{ id: "altinda", ad: "Altında" }, { id: "baloncuk", ad: "Baloncuk" }, { id: "acik", ad: "Açık" }]}
                secili={deger} onSec={sec} yazi={12} />
            </div>
          </div>
        ))}

        {/* Otomatik kaydırma hızı — yalnız otomatik kaydırma açıkken */}
        {otomatikKaydirma && (
          // Değer hemen görünür, kısa duraksamadan sonra uygulanır (Kaydirici)
          <Kaydirici theme={theme} etiket="KAYDIRMA HIZI" deger={kaydirmaHizi}
            min={1} max={OTO_EN_COK} step={1} onChange={setKaydirmaHizi} />
        )}
      </AyarCekmecesi>

      {/* MENÜ VE BAR — konum (+ bilgi şeridi), opaklık, boyutlar, otomatik gizleme */}
      <AyarCekmecesi id="eser-menu-bar" baslik="Menü ve Bar" ikon={AYAR_IKON.bar}
        ozet={barKonum === "orta" ? "Menü" : barKonum === "alt" ? "Altta" : "Üstte"} theme={theme}>
        <div>
          <AltBaslik theme={theme}>Bar konumu</AltBaslik>
          <BarKonumSecici theme={theme} deger={barKonum} onSec={setBarKonum}
            UstIkon={ChevronsUp} AltIkon={ChevronsDown} ikonBoy={13} yaziBoy={13}
            bilgiAcik={ortaBilgi} onBilgi={setOrtaBilgi} />
        </div>

        <AltCekmece id="eser-opaklik" baslik="Opaklık" theme={theme}>
          <OpaklikAyarlari theme={theme} yaziBoy={13} />
        </AltCekmece>

        <AltCekmece id="eser-boyut" baslik="Boyut ayarları" theme={theme}>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: theme.text, marginBottom: "2px" }}>
                <span>Arayüz</span>
                <span style={{ color: theme.accent, fontWeight: "bold" }}>{Math.round(barUiOlcegi * 100)}%</span>
              </div>
              <input type="range" min="0.8" max="1.6" step="0.05" value={barUiOlcegi}
                aria-label="Arayüz boyutu"
                onChange={e => setBarUiOlcegi(parseFloat(e.target.value))}
                style={{ width: "100%", accentColor: theme.accent }}
              />
            </div>
            {/* Bilgi menüsü (hover/popup) boyutu */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: theme.text, marginBottom: "2px" }}>
                <span>Bilgi menüsü</span>
                <span style={{ color: theme.accent, fontWeight: "bold" }}>{Math.round(bilgiOlcegi * 100)}%</span>
              </div>
              <input type="range" min="0.85" max="1.6" step="0.05" value={bilgiOlcegi}
                aria-label="Bilgi menüsü boyutu"
                onChange={e => setBilgiOlcegi(parseFloat(e.target.value))}
                style={{ width: "100%", accentColor: theme.accent }}
              />
            </div>
          </div>
        </AltCekmece>

        {/* Menü düzeninde bar ekranda durmuyor; gizleme yalnız bilgi şeridinin kendi ayarıyla */}
        {!ortaBar && (
          <div>
            <div onClick={() => setOtomatikGizleme(!otomatikGizleme)} role="button" aria-pressed={otomatikGizleme} style={{
              width: "100%", padding: "7px 4px", borderRadius: "8px", fontSize: "13px",
              color: theme.text, boxSizing: "border-box",
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px",
            }}>
              <span>Otomatik gizleme</span>
              <IosSwitch acik={otomatikGizleme} theme={theme} boyut={0.82} />
            </div>
            {otomatikGizleme && (
              <BarGizlemeSekli theme={theme}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: theme.textSecondary, marginBottom: "4px" }}>
                  <span>Gizlenme süresi</span><span>{gizlemeSuresi} sn.</span>
                </div>
                <input type="range" min="2" max="15" value={gizlemeSuresi}
                  aria-label="Gizlenme süresi"
                  onChange={e => setGizlemeSuresi(Number(e.target.value))}
                  style={{ width: "100%", accentColor: theme.accent }}
                />
              </BarGizlemeSekli>
            )}
          </div>
        )}
      </AyarCekmecesi>

      {/* ÖGE GÖRÜNTÜLEME — menü ögeleri ve sade mod ögeleri (iki iç çekmece korunuyor) */}
      <AyarCekmecesi id="eser-oge" baslik="Öge Görüntüleme" ikon={AYAR_IKON.oge} ozet={sadeMode ? "Sade mod açık" : ""} theme={theme}>
        <AltCekmece baslik="Menü ögeleri" acik={gorunumAcik} onDegis={() => setGorunumAcik(v => !v)} theme={theme}>
          <button
            onClick={() => setSiraAcik(true)}
            style={{
              width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
              gap: "8px", padding: "9px 10px", marginBottom: "10px",
              background: `${theme.accent}12`, border: `1px solid ${theme.accent}33`,
              borderRadius: "9px", cursor: "pointer", color: theme.text, fontSize: "13px", fontFamily: "inherit",
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <GripVertical size={15} color={theme.accent} />
              Buton Sıralaması
            </span>
            <ChevronRight size={15} color={theme.textSecondary} />
          </button>
          {[true, false].map(bilgi => (
            <div key={bilgi ? "b" : "d"}>
              <AltBaslik theme={theme}>{bilgi ? "Bilgi" : "Menü butonları"}</AltBaslik>
              {BAR_OGELERI.filter(o => BILGI_OGELERI.has(o.key) === bilgi).map(o => (
                <AyarToggle key={o.key} etiket={o.label} theme={theme}
                  aktif={ogeGorunur[o.key] !== false}
                  onToggle={() => setOgeGorunur(p => ({ ...p, [o.key]: (p[o.key] === false) }))}
                />
              ))}
              {bilgi && <div style={{ height: "8px" }} />}
            </div>
          ))}
        </AltCekmece>

        {/* Sade modun kendisi iç çekmecenin DIŞINDA — bar düğmesi sade modda gizli olabilir */}
        <AyarToggle etiket="Sade mod" theme={theme} aktif={sadeMode} onToggle={() => setSadeMode(!sadeMode)} />
        <AltCekmece baslik="Sade mod ögeleri" acik={sadeIcerikAcik} onDegis={() => setSadeIcerikAcik(v => !v)} theme={theme}>
          <AltBaslik theme={theme}>Sade modda görünecek ögeler</AltBaslik>
          {/* Düz mantık: anahtar AÇIK = öğe sade modda GÖSTERİLİR. ogeSade[key]=true "gizli"
              anlamına geldiği için anahtar bunun TERSİ (gösteriliyor mu). */}
          {[true, false].map(bilgi => (
            <div key={bilgi ? "b" : "d"}>
              <div style={{ fontSize: "10.5px", letterSpacing: "0.08em", color: theme.textSecondary, margin: bilgi ? "2px 2px 2px" : "10px 2px 2px" }}>{bilgi ? "BİLGİ" : "MENÜ BUTONLARI"}</div>
              {BAR_OGELERI.filter(o => BILGI_OGELERI.has(o.key) === bilgi).map(o => (
                <AyarToggle key={o.key} etiket={o.label} theme={theme}
                  aktif={!ogeSade[o.key]}
                  onToggle={() => setOgeSade(p => ({ ...p, [o.key]: !p[o.key] }))}
                />
              ))}
            </div>
          ))}
        </AltCekmece>
      </AyarCekmecesi>

      {/* GEZİNME — dönüş noktaları (ayar öbür okuma ekranıyla ortak) */}
      <AyarCekmecesi id="eser-gezinme" baslik="Gezinme" ikon={AYAR_IKON.gezinme} ozet={donusAcik ? "Açık" : "Kapalı"} theme={theme}>
        {/* Geri dön ve köprü düğmeleri (ana menü Ayarlar'ıyla ortak) */}
        <GezinmeDugmeAyari theme={theme} />
      </AyarCekmecesi>
      </AyarKitabi>
    </div>
    </>
)


// ════════════════════════════════════════════════════════════════
// ÖZEL TEMA PANELİ
// ════════════════════════════════════════════════════════════════

const OzelTemaPanel = ozelTemaPanelAcik && (
  <>
    <div
      onClick={ozelTaslak.kapatIste}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 300 }}
    />
    {/* YATAY TELEFON: genişliyor, renk listesi iki sütun */}
    <div className="yp-panel yp-genis" style={{
      ...ypDegisken({ pay: 24, en: 620 }),
      position: "fixed",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      background: theme.surface,
      border: `1px solid ${theme.border}`,
      borderRadius: "24px",
      padding: "24px",
      zIndex: 400,
      width: olcekliEn(320),
      maxHeight: "90vh",
      overflowY: "auto",
      boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
        <h2 style={{ fontSize: "16px", color: theme.text, fontFamily: "PlayfairDisplay, serif" }}>
          {ozelRenkler.name ? `${ozelRenkler.name} Tema` : "Özel Tema"}
        </h2>
        <button onClick={ozelTaslak.kapatIste} style={{ color: theme.textSecondary }}>
          <X size={18} />
        </button>
      </div>

      {/* Renk paleti */}
      <div className="yp-iki" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {PALET_ALANLARI.map(palet => (
          <div key={palet.key}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <button
                onClick={() => setAktifRenk(aktifRenk === palet.key ? null : palet.key)}
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "24px",
                  background: ozelRenkler[palet.key] || paletTaban(palet.key) || "#888",
                  border: `2px solid ${aktifRenk === palet.key ? theme.accent : theme.border}`,
                  cursor: "pointer",
                  flexShrink: 0,
                  boxShadow: aktifRenk === palet.key ? `0 0 0 2px ${theme.accent}40` : "none",
                }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "13px", color: theme.text }}>{palet.label}</div>
                <div style={{ fontSize: "11px", color: theme.textSecondary }}>
                  {ozelRenkler[palet.key] || paletTaban(palet.key)}
                </div>
              </div>
            </div>

            {aktifRenk === palet.key && (
              <div style={{ marginTop: "8px", marginLeft: "48px" }}>
                <input
                  type="color"
                  value={ozelRenkler[palet.key] || paletTaban(palet.key) || "#000000"}
                  onChange={(e) => setOzelRenkler(prev => ({ ...prev, [palet.key]: e.target.value }))}
                  style={{
                    width: "100%",
                    height: "40px",
                    borderRadius: "24px",
                    border: `1px solid ${theme.border}`,
                    cursor: "pointer",
                    padding: "2px",
                    background: theme.background,
                  }}
                />
                <div style={{ display: "flex", gap: "6px", marginTop: "8px", flexWrap: "wrap" }}>
                  {HAZIR_RENKLER.map(renk => (
                    <button
                      key={renk}
                      onClick={() => setOzelRenkler(prev => ({ ...prev, [palet.key]: renk }))}
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "24px",
                        background: renk,
                        border: `2px solid ${(ozelRenkler[palet.key] || theme[palet.key]) === renk ? theme.accent : theme.border}`,
                        cursor: "pointer",
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Önizleme */}
      <div style={{
        marginTop: "16px",
        padding: "12px",
        borderRadius: "10px",
        background: ozelRenkler.background || theme.background,
        border: `1px solid ${ozelRenkler.border || theme.border}`,
      }}>
        <div style={{ fontSize: "11px", color: theme.textSecondary, marginBottom: "6px", letterSpacing: "1px" }}>
          ÖNİZLEME
        </div>
        <div style={{ fontSize: "13px", color: ozelRenkler.text || theme.text, marginBottom: "4px" }}>
          Örnek metin rengi
        </div>
        <div style={{ fontSize: "12px", color: ozelRenkler.textSecondary || theme.textSecondary, marginBottom: "6px" }}>
          İkincil metin rengi
        </div>
        <span style={{
          fontSize: "12px",
          color: ozelRenkler.lugatHighlight || theme.lugatHighlight,
          borderBottom: `1px dotted ${ozelRenkler.lugatHighlight || theme.lugatHighlight}`,
        }}>
          lügat kelimesi
        </span>
        {" "}
        <span style={{
          fontSize: "12px",
          padding: "2px 8px",
          borderRadius: "4px",
          background: `${ozelRenkler.accent || theme.accent}20`,
          color: ozelRenkler.accent || theme.accent,
        }}>
          vurgu
        </span>
      </div>

      <TaslakDugmeleri theme={theme} tt={ozelTaslak} yazi="PlayfairDisplay, serif" />
    </div>
  </>
)
// ════════════════════════════════════════════════════════════════
// ARAMA PANELİ
// ════════════════════════════════════════════════════════════════

// Arama sonucuna git (dönüş düğmesi bırakılır, bulunan söz vurgulanır)
function aramaSonucunaGit(es) {
  const sf = kitapMetni.find(s => s.sayfa === es.sayfaNo)
  const ls = sf ? Math.max(1, sf.metin.split("\n").length) : 1
  const oran = Math.max(0, Math.min(0.95, (es.satirIdx || 0) / ls))
  const aranan = aramaMetni
  donusBirak("arama", es.sayfaNo)
  elemanaGit(es.sayfaNo, () => document.querySelector(`[data-satir="${es.sayfaNo}-${es.satirIdx}"]`), oran, false,
    (el) => aramaVurgula(es.sayfaNo, el, aranan))
  setAramaAcik(false)
}
const AramaPanel = aramaAcik && (
  <>
    <div onClick={() => setAramaAcik(false)} style={{ position: "fixed", inset: 0, zIndex: 95 }} />
    <div className="okuma-panel yp-panel" style={{ ...panelStil("center"), width: olcekliEn(aramaOnizleme != null ? 440 : 300) }}>
      <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "10px" }}>
        <Search size={14} color={theme.textSecondary} />
        <AramaGirdisi
          deger={aramaMetni}
          onDegis={setAramaMetni}
          placeholder="Metinde ara..."
          style={{
            flex: 1, padding: "6px 10px", borderRadius: "8px",
            border: `1px solid ${theme.border}`, background: theme.background,
            color: theme.text, fontSize: "14px", outline: "none",
          }}
        />
        <button onClick={() => setTamArama(v => !v)} title={tamArama ? "Birebir arama açık (tam yazıldığı gibi)" : "Birebir arama (tam yazıldığı gibi ara)"}
          style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "26px", height: "26px", borderRadius: "6px", flexShrink: 0,
            background: tamArama ? theme.accent : `${theme.accent}15`, color: tamArama ? "#fff" : theme.accent,
            border: "none", cursor: "pointer", fontSize: "15px", fontWeight: "bold", lineHeight: 1 }}>
          <Asterisk size={15} />
        </button>
      </div>
      {aramaEslesmeler.length > 0 ? (
        <>
          <div style={{ fontSize: "11px", color: theme.textSecondary, marginBottom: "6px" }}>
            {aramaEslesmeler.length}{aramaEslesmeler.length >= 300 ? "+" : ""} sonuç
          </div>
          {aramaOnizleme != null && aramaEslesmeler[aramaOnizleme] ? (
            <AramaOnizleme key={aramaOnizleme} theme={theme} isMobile={isMobile} sayfalar={kitapMetni}
              sonuc={{ kitapAd: (kitap && kitap.baslik) || "", sayfaNo: aramaEslesmeler[aramaOnizleme].sayfaNo, satirIdx: aramaEslesmeler[aramaOnizleme].satirIdx }}
              bul={aramaBul} acEtiket="Oraya git" yukseklik="min(50vh, 440px)" girdi
              // Önizleme sağa sola çevrilerek önceki / sonraki sonuca geçer (20 Aralık 2026)
              sira={aramaOnizleme + 1} toplam={aramaEslesmeler.length}
              onOnceki={aramaOnizleme > 0 ? () => setAramaOnizleme(aramaOnizleme - 1) : null}
              onSonraki={aramaOnizleme < aramaEslesmeler.length - 1 ? () => setAramaOnizleme(aramaOnizleme + 1) : null}
              komsu={(yon) => { const e = aramaEslesmeler[aramaOnizleme + yon]; return e ? { kitapAd: (kitap && kitap.baslik) || "", sayfaNo: e.sayfaNo, onizleme: e.onizleme } : null }}
              onKucult={() => { const i = aramaOnizleme; setAramaOnizleme(null); requestAnimationFrame(() => document.getElementById(`okuma-arama-${i}`)?.scrollIntoView({ block: "nearest" })) }}
              onAc={() => aramaSonucunaGit(aramaEslesmeler[aramaOnizleme])} />
          ) : (
          <div style={{ maxHeight: "230px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "6px" }}>
            {aramaEslesmeler.map((es, i) => (
              <div key={i} id={`okuma-arama-${i}`} role="button" tabIndex={0} className="vk-onizle-kart"
                onClick={() => aramaSonucunaGit(es)}
                onKeyDown={(e) => { if (e.key === "Enter" && e.target === e.currentTarget) aramaSonucunaGit(es) }}
                style={{
                  textAlign: "left", padding: "8px 10px", borderRadius: "8px",
                  background: `${theme.accent}08`, border: `1px solid ${theme.border}`,
                  color: theme.text, cursor: "pointer",
                }}>
                <div style={{ fontSize: "10px", color: theme.accent, marginBottom: "2px" }}>Sayfa {es.sayfaNo}</div>
                <div style={{ display: "flex", alignItems: "flex-end", gap: "8px" }}>
                  <div style={{ flex: 1, minWidth: 0, fontSize: "12px", color: theme.textSecondary, lineHeight: "1.5" }}>{es.onizleme}</div>
                  <OnizleDugmesi theme={theme} onClick={() => setAramaOnizleme(i)} title="Bu yeri önizle" />
                </div>
              </div>
            ))}
          </div>
          )}
        </>
      ) : aramaMetni ? (
        <div style={{ fontSize: "12px", color: theme.textSecondary, textAlign: "center", padding: "8px 0" }}>Eşleşme bulunamadı</div>
      ) : null}
    </div>
  </>
)

// ════════════════════════════════════════════════════════════════
// SAYFAYA GİT PANELİ
// ════════════════════════════════════════════════════════════════

const SayfaGitPopup = sayfaGitAcik && (
  <>
    <div onClick={() => setSayfaGitAcik(false)} style={{ position: "fixed", inset: 0, zIndex: 95 }} />
    <div className="okuma-panel yp-panel" style={{ ...panelStil("center"), width: olcekliEn(280) }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
        <div style={{ fontSize: "12px", color: theme.textSecondary }}>SAYFAYA GİT (1 – {kitapMetni.length})</div>
        <button onClick={() => setSayfaGosterimAcik(v => !v)} title="Bardaki görünüm tipi"
          style={{ background: sayfaGosterimAcik ? `${theme.accent}20` : "none", border: "none", borderRadius: "6px", cursor: "pointer", color: theme.textSecondary, padding: "3px", display: "flex" }}>
          <Settings size={14} />
        </button>
      </div>
      {sayfaGosterimAcik && (
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "12px", padding: "8px", borderRadius: "8px", background: theme.background, border: `1px solid ${theme.border}` }}>
          <div style={{ fontSize: "10px", color: theme.textSecondary, letterSpacing: "1px", marginBottom: "2px" }}>BARDA GÖRÜNÜM</div>
          {[{ id: "ikon", on: null }, { id: "sayfa", on: `${mevcutSayfa}` }, { id: "tam", on: `${mevcutSayfa} / ${kitapMetni.length}` }].map(o => (
            <button key={o.id} onClick={() => { setSayfaGosterim(o.id); setSayfaGosterimAcik(false) }}
              style={{ display: "flex", alignItems: "center", gap: "6px", padding: "7px 10px", borderRadius: "8px",
                border: `1px solid ${sayfaGosterim === o.id ? theme.accent : theme.border}`,
                background: sayfaGosterim === o.id ? `${theme.accent}12` : "transparent",
                color: theme.text, cursor: "pointer", fontSize: "13px", ...secimCerceve(theme, sayfaGosterim === o.id) }}>
              <SecimSusu sec={sayfaGosterim === o.id} theme={theme} dal={false} />
              <BookOpen size={13} color={theme.accent} />
              {o.on && <span>{o.on}</span>}
              {sayfaGosterim === o.id && <Check size={13} style={{ marginLeft: "auto", color: theme.accent }} />}
            </button>
          ))}
        </div>
      )}
      <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
        <input
          type="number" min={1} max={kitapMetni.length}
          value={sayfaGitInput} onChange={e => setSayfaGitInput(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") { const n = Math.min(Math.max(1, Number(sayfaGitInput)), kitapMetni.length); donusBirak("sayfa", n); sayfayaGit(n) } }}
          placeholder="Sayfa no..." autoFocus
          style={{ flex: 1, padding: "8px 12px", borderRadius: "8px", border: `1px solid ${theme.border}`, background: theme.background, color: theme.text, fontSize: "14px", outline: "none" }}
        />
        <OneriDugmesi tur="birincil" theme={theme} onClick={() => { const n = Math.min(Math.max(1, Number(sayfaGitInput)), kitapMetni.length); donusBirak("sayfa", n); sayfayaGit(n) }} style={{ padding: "8px 20px", fontSize: "11.5px" }}>
          Git
        </OneriDugmesi>
      </div>
      <input type="range" min={1} max={kitapMetni.length} value={mevcutSayfa}
        onChange={e => setMevcutSayfa(Number(e.target.value))}
        onMouseUp={e => { donusBirak("sayfa", Number(e.target.value)); sayfayaGit(Number(e.target.value)) }}
        onTouchEnd={e => { donusBirak("sayfa", Number(e.target.value)); sayfayaGit(Number(e.target.value)) }}
        style={{ width: "100%", accentColor: theme.accent }}
      />
      <div style={{ textAlign: "center", fontSize: "16px", fontWeight: "bold", color: theme.accent, marginTop: "6px" }}>{mevcutSayfa}</div>
    </div>
  </>
)

// ════════════════════════════════════════════════════════════════
// İÇİNDEKİLER MENÜSÜ (iskele — contents.json bağlanacak)
// ════════════════════════════════════════════════════════════════

// Başlığa git (ağaç ve dizin satırı ortak)
const icindekilerdenGit = (node) => {
  if (node.sayfa) { donusBirak("icindekiler", node.sayfa); basligaGit(node.sayfa, node.satir, node.oran || 0, node.baslik, node.seviye, node.aciklama) }
  setMenuAcik(false)
}
// Külliyat: aynı eserdeyse başlığa gidilir, başka eserse o eser açılıp başlığa gidilir
const kulliyattanGit = (kitapId, node = null) => {
  if (kitapId === id) { if (node) icindekilerdenGit(node); return }
  setMenuAcik(false)
  navigate(kulliyatGecisi(kitapId, node, { id, ad: kitap?.baslik || "" }))
}
// Seçili sıraya göre içindekiler listesi (menü açıkken çağrılır; ucuz)
const icindekilerListesi = () => {
  const ortak = { theme, olcek: barUiOlcegi }
  if (icSiraGecerli === "kulliyat") {
    return <KulliyatFihristi {...ortak} kitapId={id} yol={fihristKonum} arama={icArama}
      ara={(aranan, baslik) => esnekBul(baslik, esnekHazirla(aranan, trFold), trFold)} onGit={kulliyattanGit} onAc={kulliyattanGit} />
  }
  const agac = icindekilerAgaci(icindekiler), konumIdx = fihristKonum[fihristKonum.length - 1]
  const dizin = (l) => l.map(x => <DizinSatiri key={x.dugum.idx} {...ortak} oge={x} konum={x.dugum.idx === konumIdx} onGit={icindekilerdenGit} />)
  // Arama varsa: eşleşen başlıklar tek listede (kitap sırasında ya da seçiliyse alfabetik)
  if (icArama.trim()) {
    const hazir = esnekHazirla(icArama, trFold)
    const sonuc = []
    for (const x of agaciDizinle(agac, undefined, icSiraGecerli !== "kitap")) {
      const bulunan = esnekBul(x.dugum.baslik || "", hazir, trFold)
      if (bulunan) sonuc.push({ ...x, bulunan })
    }
    if (!sonuc.length) {
      return (
        <div style={{ padding: "22px 16px", textAlign: "center", color: theme.textSecondary, fontSize: `${Math.round(12.5 * barUiOlcegi)}px`, lineHeight: 1.6 }}>
          “{icArama.trim()}” ile eşleşen başlık bulunamadı.
        </div>
      )
    }
    return dizin(sonuc)
  }
  if (icSiraGecerli === "dizin") return dizin(agaciDizinle(agac))
  // Tek kök (yalnız kitap adı) varsa o kök açık başlar → içindekiler hemen görünür.
  // Tek kökte küme "kapatıldı" anlamına gelir (varsayılan açık); öbürlerinde "açıldı"
  const tekKokIdx = agac.length === 1 && agac[0].cocuklar.length ? agac[0].idx : null
  return <FihristAgaci {...ortak} dugumler={icSiraGecerli === "alfabe" ? agaciSirala(agac) : agac} yol={fihristKonum} onGit={icindekilerdenGit}
    acikMi={(d) => menuAcikDugum.has(d.idx) !== (d.idx === tekKokIdx)}
    cevir={(d) => setMenuAcikDugum(s => { const n = new Set(s); n.has(d.idx) ? n.delete(d.idx) : n.add(d.idx); return n })} />
}

const menuUstBar = barKonum === "ust" && barGorunur ? barYuk : 0, menuAltBar = barKonum === "alt" && barGorunur ? barYuk : 0
const MenuPanel = menuAcik && (
  <>
    <div onClick={() => setMenuAcik(false)} style={{ position: "fixed", inset: 0, zIndex: 149 }} />
    <div className="okuma-panel" style={{
      position: "fixed", left: 0, width: `${Math.round(300 * Math.min(1.3, Math.max(1, barUiOlcegi)))}px`, maxWidth: "82vw", overflowX: "hidden",
      // MENÜ BARIN ÜSTÜNE BİNMEZ — mushaf tarafındaki sûre menüsüyle aynı mantık.
      // Eskiden `top: 0, bottom: 0` idi ve panel (zIndex 150) barı (zIndex 90)
      // tamamen örtüyordu: menü açıkken bar görünmüyor, son öge de barın altında
      // kalıyordu. Pay BARIN KONUMUNA göre veriliyor (üstteyse top, alttaysa
      // bottom) ve bar otomatik gizlendiğinde (barGorunur false) pay sıfırlanıp
      // menü tam boya uzuyor — mushaftaki `menuStil` ile birebir aynı kural.
      // ÇENTİK PAYI: barın olmadığı kenarda menü ekranın ucuna kadar uzanır (arada okuma metni
      // görünmesin); saat ve ana ekran çizgisi payı içeriden, başlığın üstünde ve listenin sonunda
      // verilir. Görünen barın ölçülen yüksekliği bu payı zaten içerir.
      top:    `${menuUstBar}px`,
      bottom: `${menuAltBar}px`,
      transition: "top 0.3s ease, bottom 0.3s ease",
      background: theme.surface, borderRight: `1px solid ${theme.border}`,
      zIndex: 150, display: "flex", flexDirection: "column",
      boxShadow: "4px 0 24px rgba(0,0,0,0.15)",
    }}>
      <div style={{ padding: "14px 16px", ...(menuUstBar ? null : { paddingTop: "calc(14px + env(safe-area-inset-top))" }), borderBottom: `1px solid ${theme.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: `${Math.round(15 * barUiOlcegi)}px`, fontWeight: 600, color: theme.accent }}>İçindekiler</span>
        <button onClick={() => setMenuAcik(false)} style={{ background: "none", border: "none", cursor: "pointer", color: theme.textSecondary }}><X size={Math.round(16 * barUiOlcegi)} /></button>
      </div>
      {/* Başlık araması (15 Ekim 2026) — mushaftaki sûre aramasıyla aynı görünüm */}
      {icindekiler && icindekiler.length > 1 && (
        <div style={{
          display: "flex", alignItems: "center", gap: "8px",
          padding: `${Math.round(9 * barUiOlcegi)}px 12px`, borderBottom: `1px solid ${theme.border}`,
        }}>
          <Search size={Math.round(15 * barUiOlcegi)} color={theme.accent} style={{ flexShrink: 0 }} />
          <input
            type="text" value={icArama} onChange={e => setIcArama(e.target.value)}
            placeholder={icSiraGecerli === "kulliyat" ? "Bütün eserlerin başlıklarında ara..." : "Başlıklarda ara..."} aria-label="Başlıklarda ara"
            onKeyDown={e => { if (e.key === "Escape" && icArama) { e.stopPropagation(); setIcArama("") } }}
            style={{
              flex: 1, minWidth: 0, background: "transparent", border: "none", outline: "none",
              fontSize: `${Math.round(13 * barUiOlcegi)}px`, color: theme.text, fontFamily: "inherit",
            }}
          />
          {icArama && (
            <button onClick={() => setIcArama("")} aria-label="Aramayı temizle"
              style={{ color: theme.textSecondary, display: "flex", background: "none", border: "none", cursor: "pointer", padding: 0 }}>
              <X size={Math.round(15 * barUiOlcegi)} />
            </button>
          )}
        </div>
      )}
      {/* Sıra: Kitap sırası · A–Z · Dizin · (külliyat eserlerinde) Külliyat (15 Ekim 2026) — listeyle birlikte kaymaz */}
      {icindekiler && icindekiler.length > 1 && (
        <SiraSecici theme={theme} olcek={barUiOlcegi} secenekler={icSiraSecenekleri} basaAl
          deger={icSiraGecerli} varsayilan={icSiraVarsayilan} onSec={setIcSira} />
      )}
      <div ref={menuListeRef} onScroll={e => { menuScrollRef.current = e.currentTarget.scrollTop }}
        style={{ flex: 1, overflowY: "auto", padding: menuAltBar ? "0 0 4px" : "0 0 calc(4px + env(safe-area-inset-bottom))" }}>
        {(icindekiler && icindekiler.length > 0) ? (
          fihristKonum && icindekilerListesi()
        ) : (
          <div style={{ padding: "24px 16px", textAlign: "center", color: theme.textSecondary, fontSize: "13px", lineHeight: "1.7", opacity: 0.8 }}>
            İçindekiler verisi henüz eklenmedi.
          </div>
        )}
      </div>
    </div>
  </>
)

// ════════════════════════════════════════════════════════════════
// BAR
// ════════════════════════════════════════════════════════════════

// Bar öğesi görünür mü? (ayar + sade mod). gorunurMu'dan SONRA tanımlı olmalı.
const barOgeAcik = (k) => {
  if (k === "geri" || k === "ayarlar") return true
  if (k === "kisim") return gorunurMu("kisim") && !!mevcutKisim
  return gorunurMu(k)
}
// Sıra + taraf: "sag" öğeler 50+ order alır; GÖRÜNÜR ilk sağ öğe marginLeft:auto ile boşluğu iter.
const barSira = (k) => { const i = butonSirasi.indexOf(k); return i === -1 ? 99 : i }
const ilkSagKey = butonSirasi.find(k => butonTaraf[k] === "sag" && barOgeAcik(k))
// order 10'un katları: satır kırma ayraçları aradaki tek sayıya (ör. 35) yerleşebilsin.
const barOge = (k) => ({
  order: ((butonTaraf[k] === "sag" ? 50 : 0) + barSira(k)) * 10,
  ...(!barCokSatir && !ortaBar && k === ilkSagKey ? { marginLeft: "auto" } : {}),
})

/* ÜST SOLMA PERDESİ — ölçüleri tek yerde (mushaf tarafıyla birebir aynı kural).
   perdeBandi: YALNIZ satır payı; çentik payı EKLENMİYOR (çift sayım olurdu).
   TABAN YOK → PERDE_YUKSEKLIK 0 gerçekten perdeyi kaldırır.
   perdeVar: bar ÜSTTEYKEN perde hiç çizilmiyor; bar o bölgeyi zaten opak kaplıyor. */
const perdeBandi = PERDE_YUKSEKLIK > 0
  ? Math.min(60, Math.round(yaziBoyutu * satirAraligi * PERDE_YUKSEKLIK))
  : 0
// MENÜ MODUNDA PERDE YOK (29 Ekim 2026) — menü bir kez açılıp kapanınca üstteki solma kayboluyordu; perdesiz tam ekran amaçlandı.
// Bar ekranda durmadığı için metin ekranın en üstüne kadar akar.
const perdeVar = barKonum === "alt" && PERDE_KOYULUK > 0 && perdeBandi > 0

const Bar = (
  <div ref={barRef} className="okuma-bar" style={ortaBar ? {
    // MENÜ MODU: bar çerçevenin (OrtaMenu) içinde, akışta durur; öğeler ortalı ve ferah
    position: "relative", width: "100%", boxSizing: "border-box",
    display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap",
    gap: `${Math.round(8 * barOlcegi)}px`,
    rowGap: barSatirKes.length ? "0px" : "10px",
    padding: "2px",
  } : {
    position: "fixed", left: 0, right: 0,
    [barKonum === "alt" ? "bottom" : "top"]: 0,
    background: yariSaydam(theme.surface, barOpak),
    ...(barOpak < 1 ? { backdropFilter: "blur(10px) saturate(1.15)", WebkitBackdropFilter: "blur(10px) saturate(1.15)" } : null),
    borderTop:    barKonum === "alt" ? `1px solid ${theme.border}` : "none",
    borderBottom: barKonum === "ust" ? `1px solid ${theme.border}` : "none",
    // Dikey padding + safe-area: max() → çift boşluk YOK (baz+inset yerine büyüğü kadar)
    // Baz padding azaltıldı: bar gereksiz uzamasın, ögeler orta bölümde tıklanabilir kalsın.
    // PWA'da alt boşluk DOĞRUDAN pwaAltBosluk (safe-area yok); web'de eskisi gibi max(base, inset).
    paddingTop:    barKonum === "ust" ? `calc(max(${isMobile ? 5 : 3}px, env(safe-area-inset-top)) + ${UST_CENTIK_EK}px)` : `${isMobile ? 5 : 3}px`,
    paddingBottom: barKonum === "alt"
      ? (pwaModu
          ? `${pwaAltBosluk}px`
          : `max(${isMobile ? 5 : 3}px, env(safe-area-inset-bottom))`)
      : `${isMobile ? 5 : 3}px`,
    // YAN DOLGU — tek satırda uç düğmeler köşede kalmasın diye artırıldı (12→18→26).
    // İKİNCİ ARTIŞIN SEBEBİ KAVİSLİ EKRANLAR: kenarları kıvrık telefonlarda parmak
    // ekranın son birkaç milimetresine düz basamıyor, uç düğmeye isabet zorlaşıyor.
    // `env(safe-area-inset-*)` bunu çözmüyor — dikey kullanımda o değer çoğu
    // cihazda 0'dır, yalnız çentik/yatay kullanımda dolar. Bu yüzden sabit pay.
    // Tek satırda ilk SAĞ öğe `marginLeft: auto` alıyor; bu, sol grubu tamamen sola,
    // sağ grubu tamamen sağa itiyor ve uç düğmeler ekran köşesine yapışıyordu —
    // parmakla, hele köşe jestlerinin olduğu telefonda, isabet ettirmek zordu.
    // Dolgu `barCokSatir`a BAĞLANMADI bilerek: bağlansaydı "tek satır → dolgu ekle →
    // sığmayıp iki satıra düş → dolgu küçül → yine tek satır" döngüsü kurulabilirdi.
    // Sabit dolgu, satır genişliğinden mobilde toplam 12px götürüyor; OkumaEkrani'nde
    // "Geri" yazısının kalkması bundan fazlasını geri kazandırıyor.
    paddingLeft:   `max(${isMobile ? 26 : 20}px, env(safe-area-inset-left))`,
    paddingRight:  `max(${isMobile ? 26 : 20}px, env(safe-area-inset-right))`,
    display: "flex", alignItems: "center", gap: `${Math.round(4 * barOlcegi)}px`,
    justifyContent: "center",
    zIndex: 90, flexWrap: "wrap",
    // Ayraç varken satır arası ayracın kendi yüksekliğinden gelir; rowGap iki kez uygulanıp
    // bar gereksiz uzamasın diye sıfırlanır.
    rowGap: barSatirKes.length ? "0px" : "4px",
    transition: "opacity 0.3s ease",
    opacity: barGorunur ? 1 : 0,
    pointerEvents: barGorunur ? "auto" : "none",
  }}>

    {/* Fareyle düğmelere gelince süs (yalnız fareli cihaz) */}
    <SusDagitici renk={theme.accent} pay={0} />

    {/* GERİ — yazısız. "Geri" kelimesi kalktı: simge zaten kitaplığa dönmeyi
        anlatıyor ve o yazı tek satırlık barda ~34px yer kaplıyordu. */}
    <button onClick={() => navigate("/")} title="Kitaplığa dön" aria-label="Kitaplığa dön"
      style={{ ...barButonStil(), ...barOge("geri") }}>
      <GeriIkonu boyut={bIkon(16.7)} />
    </button>

    {gorunurMu("menu") && (
      <button onClick={() => togglePanel(setMenuAcik, !menuAcik)} style={{ ...barButonStil(menuAcik), ...barOge("menu") }} title="İçindekiler">
        <List size={bIkon(16)} />
      </button>
    )}

    {gorunurMu("sayfa") && (
      <button onClick={() => togglePanel(setSayfaGitAcik, !sayfaGitAcik)} style={{ ...barButonStil(sayfaGitAcik), background: `${theme.accent}15`, color: theme.text, ...barOge("sayfa") }}>
        <BookOpen size={bIkon(13)} color={theme.accent} />
        {sayfaGosterim === "ikon" ? null : (sayfaGosterim === "sayfa" ? sayfaEtiketi : `${sayfaEtiketi} / ${kitapMetni.length}`)}
      </button>
    )}

    {gorunurMu("lugat") && !lugatYok && (
      <button onClick={() => lugatDegistir(!lugatActive)} style={{ ...barButonStil(lugatActive), ...barOge("lugat") }} title="Lügat">
        <svg width={bIkon(15)} height={bIkon(15)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12 C4.5 7 8 5 12 5 C16 5 19.5 7 22 12 C19.5 17 16 19 12 19 C8 19 4.5 17 2 12 Z" />
          <circle cx="12" cy="12" r="3" />
          {!lugatActive && <line x1="3" y1="3" x2="21" y2="21" />}
        </svg>
      </button>
    )}

    {gorunurMu("lugatAra") && (
      <button onClick={() => { const y = !lugatAramaAcik; tumPanelleriKapat(); setLugatAramaAcik(y) }}
        style={{ ...barButonStil(lugatAramaAcik), ...barOge("lugatAra") }}
        title="Lügat araması — kelime ya da anlam ara">
        <BookA size={bIkon(15)} />
      </button>
    )}

    {gorunurMu("yazi") && (
      <button onClick={() => togglePanel(setAaAcik, !aaAcik)} style={{ ...barButonStil(aaAcik), ...barOge("yazi") }} title="Yazı tipi / boyut">
        <Feather size={bIkon(15)} />
      </button>
    )}

    {gorunurMu("vurgu") && (
      <button onClick={() => { const y = !vurguModu; setVurguModu(y); if (!y) setVurguDuzenle(false) }} style={{ ...barButonStil(vurguModu), ...barOge("vurgu") }} title="Vurgulama modu">
        <Highlighter size={bIkon(15)} />
        {vurguModu && (
          <div style={{ display: "flex", gap: "3px", marginLeft: "4px", ...barOge("oto") }} onClick={e => e.stopPropagation()}>
            {VURGU_RENKLERI.map(vr => (
              <button key={vr.id} onClick={() => setVurguRengi(vr.renk)} title={vr.label} style={{
                width: "14px", height: "14px", borderRadius: "50%", background: vr.renk,
                border: `2px solid ${vurguRengi === vr.renk ? theme.accent : "transparent"}`,
                cursor: "pointer", padding: 0,
              }} />
            ))}
          </div>
        )}
      </button>
    )}

    {gorunurMu("kayit") && (
      <button onClick={() => {
        // 14 Kasım 2026 — Kur'ân ekranındaki kayıt düzeni eserlerde de.
        // Kur'ân ekranındaki gibi: düğme doğrudan kayıt koyma kipini açar (yeniden basınca kapatır);
        // kayıt menüsü (İşaretler · Notlar · Vurgular) alttaki şeridin liste düğmesinden açılır.
        if (kayitKonumModu) { setKayitKonumModu(false); return }
        tumPanelleriKapat(); setPopup(null); setKayitKonumModu(true)
      }} style={{ ...barButonStil(kayitAcik || kayitKonumModu), ...barOge("kayit") }} title={kayitKonumModu ? "Kayıt koymaktan vazgeç" : "Kayıt koy"}>
        <Bookmark size={bIkon(15)} />
        {toplamKayit > 0 && (
          <span style={{ fontSize: "10px", background: theme.accent, color: "#fff", borderRadius: "10px", padding: "1px 5px", marginLeft: "2px" }}>
            {toplamKayit}
          </span>
        )}
      </button>
    )}

    {gorunurMu("arama") && (
      <button onClick={() => togglePanel(setAramaAcik, !aramaAcik)} style={{ ...barButonStil(aramaAcik), ...barOge("arama") }} title="Metinde ara">
        <Search size={bIkon(15)} />
      </button>
    )}

    {gorunurMu("gorsel") && (
      <button
        onClick={gorselYap}
        // Düğmeye basmak metin seçimini kaldırmasın (masaüstü); mobilde de zararsız
        onMouseDown={(e) => e.preventDefault()}
        style={{ ...barButonStil(!!gorselVeri), ...barOge("gorsel") }}
        title="Seçili metinden görsel veya video oluştur"
      >
        <ImagePlay size={bIkon(15)} />
      </button>
    )}

    {gorunurMu("sesli") && (
      <button onClick={() => { if (!sesliAcik) sesKilidiAc(); setSesliAcik(v => !v) }} style={{ ...barButonStil(sesliAcik), ...barOge("sesli") }}
        title="Sesli okuma — metin cihazın sesiyle okunur">
        <Headphones size={bIkon(15)} />
      </button>
    )}

    {gorunurMu("paylas") && (
      <button onClick={() => { const y = !paylasSecim; tumPanelleriKapat(); setVurguModu(false); setPaylasSecim(y) }}
        style={{ ...barButonStil(paylasSecim), ...barOge("paylas") }}
        title="Paylaş — bir kelimeye dokunarak cümlesini paylaşabilirsiniz" aria-pressed={paylasSecim}>
        <Share2 size={bIkon(15)} />
      </button>
    )}

    {gorunurMu("oto") && (
      // 16 Kasım 2026: kapalıyken başlatır; açıkken kaydırma menüsünü açar (mod menüdeki çarpıyla kapanır)
      <button onClick={() => (otomatikKaydirma ? setKaydirmaMenu(v => !v) : setOtomatikKaydirma(true))}
        style={{ ...barButonStil(otomatikKaydirma), ...barOge("oto") }} title={otomatikKaydirma ? "Kaydırma menüsü" : "Otomatik kaydırma"}>
        {otomatikKaydirma ? <ChevronsDown size={bIkon(15)} /> : <Play size={bIkon(15)} />}
      </button>
    )}
    {/* (Hız kutusu barda değil, kaydırma menüsünde — 16 Kasım 2026) */}
      {gorunurMu("sade") && (
        <button onClick={() => setSadeMode(!sadeMode)} style={{ ...barButonStil(sadeMode), padding: "4px", ...barOge("sade") }} title="Sade mod">
          <Circle size={bIkon(15)} />
        </button>
      )}
      {gorunurMu("tema") && (
        <button onClick={() => togglePanel(setTemaAcik, !temaAcik)} style={{ ...barButonStil(temaAcik), padding: "4px", ...barOge("tema") }} title="Tema">
          <Palette size={bIkon(15)} />
        </button>
      )}
      <button onClick={() => togglePanel(setAyarlarAcik, !ayarlarAcik)} style={{ ...barButonStil(ayarlarAcik), padding: "4px", ...barOge("ayarlar") }} title="Ayarlar">
        <Settings size={bIkon(15)} />
      </button>
      {!ortaSerit && gorunurMu("kisim") && mevcutKisim && (
        <span onClick={(e) => dipnotTikla(mevcutKisim.aciklama || kisimYazisi, e, kisimYazisi)}
          title={kisimYazisi}
          style={{ fontSize: `${Math.round(11 * barOlcegi)}px`, color: theme.accent, padding: "4px 6px", maxWidth: isMobile ? "150px" : "260px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", cursor: "pointer", ...barOge("kisim") }}>
          {kisimYazisi}
        </span>
      )}
      {!ortaSerit && gorunurMu("sure") && (
        <span style={{ fontSize: `${Math.round(11 * barOlcegi)}px`, color: theme.accent, padding: "4px 6px", display: "flex", alignItems: "center", gap: "3px", ...barOge("sure") }}>
          <Clock size={bIkon(11)} /> {dakikaFormatla(bugunSure)}
        </span>
      )}

      {/* Satır kırma ayraçları: tam genişlikte, yüksekliksiz. order değerleri ölçümle
          hesaplanır; öğeler satırlara dengeli dağılsın diye araya girerler. */}
      {barSatirKes.map((o, i) => (
        <span
          key={`bar-kes-${i}`}
          data-bar-kes="1"
          aria-hidden="true"
          style={{ flexBasis: "100%", width: "100%", height: ortaBar ? "10px" : "4px", order: o, pointerEvents: "none" }}
        />
      ))}
  </div>
)

// ════════════════════════════════════════════════════════════════
// RENDER
// ════════════════════════════════════════════════════════════════

// MENÜ GİBİ BAR — perde + tezhipli, dallı çerçeve (components/OrtaMenu.jsx). Bar içinde.
// Menüde düğmelerin altında kısa adlar (5 Kasım 2026: içindekiler düğmesi "Menü" → "Fihrist")
const BAR_KISA_ADLAR = {
  geri: "Geri", menu: "Fihrist", sayfa: "Sayfa", lugat: "Lügat", lugatAra: "Sözlük", yazi: "Yazı",
  vurgu: "Vurgu", kayit: "Kayıtlar", arama: "Ara", gorsel: "Görsel", sesli: "Dinle", paylas: "Paylaş",
  oto: "Kaydır", sade: "Sade", tema: "Tema", ayarlar: "Ayarlar",
}
const OrtaMenu = ortaBar && (
  <OrtaMenuCercevesi menu={ortaMenu} theme={theme} olcek={barUiOlcegi}>
    {/* Kayarken "Kaydır" düğmesi durdurur → adı "Durdur" (11 Kasım 2026) */}
    {/* Kayarken "Durdur" vurgu renginde dolu kapsül olarak öne çıkar (12 Kasım 2026) */}
    {barEtiketle(Bar, new Map(Object.entries({ ...BAR_KISA_ADLAR, oto: otomatikKaydirma ? "Kaydırma" : "Kaydır" }).map(([k, ad]) => [barOge(k).order, ad])),
      { theme, olcek: barOlcegi, vurgulu: otomatikKaydirma ? [barOge("oto").order] : [] })}
  </OrtaMenuCercevesi>
)
// Alt bilgi şeridi — içerik bar öğelerinin açık/kapalı ayarından
// Sesli okuma açıkken de şerit durur; sesli okuma denetimi şeridin üstüne yerleşir (altPay)
const BilgiSeridiOgesi = ortaSerit && (
  <BilgiSeridi theme={theme} olcek={altBilgiOlcegi} onYukseklik={setSeritYuk} ogeler={[
    gorunurMu("kisim") && mevcutKisim ? (
      // Dokununca kısmın açıklaması açılır (bardaki kısım bilgisiyle aynı)
      <span role="button" title="Kısım bilgisi"
        onClick={(e) => { e.stopPropagation(); dipnotTikla(mevcutKisim.aciklama || kisimYazisi, e, kisimYazisi) }}
        style={{ overflow: "hidden", textOverflow: "ellipsis", maxWidth: isMobile ? "46vw" : "360px", pointerEvents: "auto", cursor: "pointer", textDecoration: "underline dotted", textUnderlineOffset: "3px" }}>
        {kisimYazisi}
      </span>
    ) : null,
    gorunurMu("sayfa") && sayfaGosterim !== "ikon" ? (
      <><BookOpen size={Math.round(11 * barUiOlcegi)} />{sayfaGosterim === "sayfa" ? sayfaEtiketi : `${sayfaEtiketi} / ${kitapMetni.length}`}</>
    ) : null,
    gorunurMu("sure") ? (<><Clock size={Math.round(11 * barUiOlcegi)} />{dakikaFormatla(bugunSure)}</>) : null,
  ]} />
)

const GorselPaneli = (
  <GorselOlustur
    acik={!!gorselVeri}
    kapat={() => setGorselVeri(null)}
    arapca={null}
    meal={gorselVeri?.metin || null}
    kaynak={gorselVeri?.kaynak || null}
    arapcaFont={null}
    theme={theme}
    isMobile={isMobile}
  />
)

const GorselIpucu = gorselIpucu && (
  <div style={{
    position: "fixed",
    // Bar GİZLİYKEN onun payı bırakılmaz
    top: barKonum === "ust" ? `${(barGorunur ? barYuk : 0) + 12}px` : (ortaBar ? "24vh" : "auto"),
    bottom: barKonum === "alt" ? `${(barGorunur ? barYuk : 0) + 12}px` : "auto",
    left: "50%", transform: "translateX(-50%)",
    background: theme.surface, border: `1px solid ${theme.accent}`,
    borderRadius: "12px", padding: "10px 16px", zIndex: 499,
    color: theme.text, fontSize: "12px", maxWidth: "92vw",
    display: "flex", alignItems: "center", gap: "9px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.18)", pointerEvents: "none",
    lineHeight: 1.4,
  }}>
    <Camera size={14} color={theme.accent} style={{ flexShrink: 0 }} />
    <span>{gorselIpucu}</span>
  </div>
)

const SiraPaneli = (
  <BarSiraPaneli
    acik={siraAcik}
    kapat={() => setSiraAcik(false)}
    ogeler={BAR_SIRA_OGELERI}
    sira={butonSirasi}
    taraf={butonTaraf}
    acikMi={barOgeAcik}
    onKaydet={(yeniSira, yeniTaraf) => {
      setButonSirasi(yeniSira); setButonTaraf(yeniTaraf)
      localStorage.setItem("vukuf-okuma-buton-sirasi", JSON.stringify(yeniSira))
      localStorage.setItem("vukuf-okuma-buton-taraf", JSON.stringify(yeniTaraf))
      setSiraAcik(false)
    }}
    theme={theme}
    isMobile={isMobile}
  />
)

return (
  <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: theme.background, position: "relative" }}>

    {/* AÇILIŞ ÖRTÜSÜ — konum oturana dek rozet; oturunca kaymadan solar. */}
    {acilisOrtu && (
      <div style={{
        position: "absolute", inset: 0, zIndex: 95,
        background: theme.background,
        opacity: okumaHazir ? 0 : 1,
        pointerEvents: okumaHazir ? "none" : "auto",
        transition: "opacity 0.35s ease",
      }}>
        <YuklemeEkrani theme={theme} yukseklik="100%" arkaplan={false} fade={false} />
      </div>
    )}

    <style>{`@keyframes odakYanip { 0%{opacity:0} 15%{opacity:1} 70%{opacity:1} 100%{opacity:0} }
@keyframes aramaVurguAnim { 0%{opacity:0} 12%{opacity:1} 75%{opacity:1} 100%{opacity:0} }
@keyframes aramaVurguZemin { 0%{opacity:0} 12%{opacity:.27} 75%{opacity:.27} 100%{opacity:0} }
.lugat-kelime, .lugat-kelime * { -webkit-tap-highlight-color: transparent; }
/* Fare üzerinde gezinme efekti. INLINE onMouseEnter/onMouseLeave YERİNE CSS:
   iOS dokunuşta sahte bir mouseenter üretip mouseleave'i göndermediği için inline
   sürüm, dokunulan kelimede kalıcı bir soluklaşma bırakıyordu. (hover: hover) sorgusu
   bunu gerçek fareli cihazlara kilitler; dokunmatikte hiç çalışmaz. */
@media (hover: hover) and (pointer: fine) {
  .lugat-kelime:hover { opacity: 0.75; }
}`}</style>

    {barKonum === "ust" && Bar}

    {SayfaGitPopup}
    {AaPanel}
    {/* Ctrl + / Ctrl − ya da parmakla 3 kez yakınlaştırılırsa altta yazı ve arayüz boyutu paneli açılır (20 Aralık 2026) */}
    <YakinlastirmaOnerisi theme={theme} olcek={barUiOlcegi} altPay={(barKonum === "alt" && barGorunur ? barYuk : 0) + seritPay}
      yazi={{ deger: yaziBoyutu, set: setYaziBoyutu, min: 14, max: 40, adim: 1 }}
      arayuz={{ deger: barUiOlcegi, set: setBarUiOlcegi }} />
    {KayitPanel}
    <YerineKoySorusu
      acik={!!bekleyenKayit}
      yeniEtiket={bekleyenKayit ? `Sayfa ${bekleyenKayit.sayfa}` : ""}
      kayitlar={kayitlar}
      etiket={(k) => `s. ${k.sayfa}`}
      theme={theme} isMobile={isMobile}
      onVazgec={() => setBekleyenKayit(null)}
      onYeni={(ad) => { const b = bekleyenKayit; setBekleyenKayit(null); if (b) kayitEkle(b.sayfa, b.oran, ad || `Sayfa ${b.sayfa}`) }}
      onYerine={(kid) => { const b = bekleyenKayit; setBekleyenKayit(null); if (b) kayitYerineKoy(kid, b.sayfa, b.oran) }}
    />
    {/* KAYIT KOYMA ŞERİDİ (14 Kasım 2026) — Kur'ân ekranındakiyle aynı: altta (bar üstteyse üstte)
        açıklama + kayıt menüsü (liste) + vazgeç. Eskiden metnin başında yapışkan bir bant vardı. */}
    {kayitKonumModu && (() => {
      const yz = Math.round((isMobile ? 12 : 13) * barUiOlcegi)
      const dg = Math.round(34 * Math.min(1.3, barUiOlcegi))
      const ik = Math.round(16 * Math.min(1.3, barUiOlcegi))
      const yuvarlak = {
        width: `${dg}px`, height: `${dg}px`, borderRadius: "50%", flexShrink: 0, padding: 0, cursor: "pointer",
        display: "flex", alignItems: "center", justifyContent: "center", border: "none", fontFamily: "inherit",
      }
      return (
        <div role="status" className="okuma-panel" onClick={(e) => e.stopPropagation()} style={{
          position: "fixed", left: 0, right: 0, margin: "0 auto", width: "max-content", zIndex: 140,
          top: barKonum === "ust" ? `calc(${(barGorunur ? barYuk : 0) + 14}px + env(safe-area-inset-top))` : "auto",
          bottom: barKonum === "ust" ? "auto" : `calc(${(barGorunur && barKonum === "alt" ? barYuk : 0) + seritPay + 14}px + env(safe-area-inset-bottom))`,
          display: "flex", alignItems: "center", gap: "8px",
          padding: "6px 6px 6px 14px", borderRadius: "999px",
          maxWidth: "calc(100vw - 24px)", boxSizing: "border-box",
          background: theme.surface, color: theme.text,
          border: `1.5px dashed ${theme.accent}`, boxShadow: "0 6px 22px rgba(0,0,0,0.18)",
        }}>
          <Bookmark size={Math.round(15 * barUiOlcegi)} color={theme.accent} style={{ flexShrink: 0 }} />
          <span style={{ fontSize: `${yz}px`, lineHeight: 1.25, minWidth: 0 }}>İşaret koymak istediğiniz yere dokunun</span>
          {/* Kayıt menüsü: dolu vurgu renginde, yazılı — şeritteki öbür öğelerden ayırt edilsin */}
          <span aria-hidden="true" style={{ width: "1px", alignSelf: "stretch", margin: "4px 0", background: `${theme.accent}55`, flexShrink: 0 }} />
          <button onClick={(e) => { e.stopPropagation(); setKayitKonumModu(false); setKayitSekme("isaretler"); setKayitAcik(true) }}
            title="Kayıt menüsü" aria-label="Kayıt menüsü"
            style={{
              flexShrink: 0, display: "flex", alignItems: "center", gap: "5px", cursor: "pointer", fontFamily: "inherit",
              height: `${Math.round(34 * Math.min(1.3, barUiOlcegi))}px`, padding: `0 ${Math.round(12 * Math.min(1.3, barUiOlcegi))}px 0 ${Math.round(10 * Math.min(1.3, barUiOlcegi))}px`,
              borderRadius: "999px", border: "none", background: theme.accent, color: "#fff",
              fontSize: `${Math.round((isMobile ? 12 : 13) * barUiOlcegi)}px`, fontWeight: 700, boxShadow: `0 2px 8px ${theme.accent}55`,
            }}>
            <List strokeWidth={2.4} size={ik} />
            Kayıtlar
          </button>
          <button onClick={(e) => { e.stopPropagation(); setKayitKonumModu(false) }}
            title="Vazgeç" aria-label="İşaret koymaktan vazgeç"
            style={{ ...yuvarlak, background: "transparent", color: theme.textSecondary }}>
            <X size={ik} />
          </button>
        </div>
      )
    })()}
    <SayfaFarkiBildirimi
      bildirim={sayfaFarki}
      theme={theme}
      olcek={barUiOlcegi}
      altBosluk={barKonum === "alt" && barGorunur ? barYuk : seritPay}
    />
    {TemaPanel}
    {OzelTemaPanel}
    {AyarlarPanel}
    {SiraPaneli}
    {GorselPaneli}
    {GorselIpucu}
    {AramaPanel}
    {MenuPanel}
    {/* PAYLAŞ — seçim ipucu (18 Ekim 2026) */}
    {paylasSecim && (
      <div style={{
        position: "fixed", left: "50%", transform: "translateX(-50%)", zIndex: 140,
        top: barKonum === "ust" ? `${(barGorunur ? barYuk : 0) + 12}px` : "auto",
        bottom: barKonum === "ust" ? "auto" : `${(barGorunur ? barYuk : 0) + seritPay + 12}px`,
        background: theme.surface, border: `1px solid ${theme.accent}`, borderRadius: "12px",
        padding: "9px 10px 9px 14px", fontSize: "13px", color: theme.text,
        display: "flex", alignItems: "center", gap: "10px", boxShadow: "0 4px 20px rgba(0,0,0,0.18)",
        maxWidth: "min(440px, 92vw)",
      }}>
        <Share2 size={15} color={theme.accent} style={{ flexShrink: 0 }} />
        <span style={{ lineHeight: 1.4 }}>Paylaşmak istediğiniz yerdeki bir kelimeye dokunabilirsiniz; o kelimenin cümlesi seçilir.</span>
        <button onClick={() => setPaylasSecim(false)} aria-label="Vazgeç" title="Vazgeç"
          style={{ background: "transparent", border: "none", color: theme.textSecondary, cursor: "pointer", padding: "4px", display: "flex", flexShrink: 0 }}>
          <X size={15} />
        </button>
      </div>
    )}
    <PaylasimPenceresi
      acik={!!paylasVeri} veri={paylasVeri} theme={theme} isMobile={isMobile}
      kapat={() => { setPaylasVeri(null); try { paylasKutuSilRef.current?.(); paylasKutuSilRef.current = null } catch { /* yoksay */ } }}
    />
    {paylasimNotu != null && (
      <PaylasimNotu metin={paylasimNotu} theme={theme} kapat={() => setPaylasimNotu(null)}
        ust={barKonum === "ust" && barGorunur ? barYuk + 10 : 12} />
    )}

    <LugatArama
      acik={lugatAramaAcik} kapat={() => setLugatAramaAcik(false)}
      theme={theme} isMobile={isMobile} olcek={bilgiOlcegi}
      lugat={lugatVerisi} kavramlar={kavramlarVerisi}
    />
    <SesliOkumaKontrol
      acik={sesliAcik} kapat={() => setSesliAcik(false)}
      theme={theme} isMobile={isMobile} olcek={barUiOlcegi}
      kitapId={id} kitapMetni={kitapMetni} kitapAdi={(kitap && kitap.baslik) || ""}
      arapcaKapali={evradKitabiMi}
      baslangicAl={() => {
        const u = ustSatirYakala()
        if (!u || !u.satir) return { sayfa: mevcutSayfa, satir: 0 }
        const [s, si] = String(u.satir).split("-").map(Number)
        return { sayfa: s, satir: si || 0 }
      }}
      scrollEl={() => scrollRef.current}
      onSayfayaGit={(sayfa, satir) => elemanaGit(sayfa, () => document.querySelector(`[data-satir="${sayfa}-${satir}"]`), 0, false)}
      altPay={barKonum === "alt" && barGorunur ? barYuk + 12 : 16 + seritPay}
    />

    {/* Kayarken (parmak düğmesi açık) açılan pencere öğesiyle birlikte kayar (16 Kasım 2026) */}
    <OtoPopupTakip etkin={otomatikKaydirma && otoEtkilesim && !!(popup || dipnotPopup) && !!otoHedefRef.current}
      anahtar={popup ? `l-${popup.kelime}-${popup.x}-${popup.y}` : dipnotPopup ? `d-${dipnotPopup.x}-${dipnotPopup.y}-${dipnotPopup.alt}` : ""}
      hedefRef={otoHedefRef} alanRef={scrollRef}
      ustSinir={pencereUstSiniri}
      onDisari={() => { setPopup(null); setDipnotPopup(null) }}>
    {/* Dipnot popup */}
    {dipnotPopup && (
      <>
        <div onClick={() => setDipnotPopup(null)} style={{ position: "fixed", inset: 0, zIndex: 299 }} />
        {/* Haşiyedeki kelimeden açılan lügat penceresi, haşiyenin içine dokununca kapanır (kelimeler kendi dokunuşunu durdurur) */}
        <div onClick={() => { if (popup) setPopup(null) }} style={{
          position: "fixed", left: dipnotPopup.x,
          ...(dipnotPopup.alt != null ? { bottom: dipnotPopup.alt } : { top: dipnotPopup.y }),
          background: theme.surface, border: `1px solid ${theme.border}`,
          borderRadius: "12px", padding: "14px 16px", zIndex: 300,
          width: "300px", maxWidth: "92vw", overflowY: "auto",
          maxHeight: dipnotPopup.maxH ? `min(45vh, ${dipnotPopup.maxH}px)` : "45vh",
          boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
            <span style={{ fontSize: "11px", color: theme.accent, letterSpacing: "1px" }}>{dipnotPopup.etiket || "DİPNOT"}</span>
            <button onClick={() => setDipnotPopup(null)} style={{ background: "none", border: "none", cursor: "pointer", color: theme.textSecondary, padding: "2px" }}><X size={14} /></button>
          </div>
          <div style={{ color: theme.text, fontSize: `${Math.round(15 * bilgiOlcegi)}px`, lineHeight: "1.7", whiteSpace: "pre-wrap" }}>
            {dipnotPopup.etiket === "HAŞİYE" && lugatEtkin
              ? <HasiyeLugatli metin={dipnotPopup.metin} lugatRenk={lugatRenk} kavramRenk={kavramRenk} onKelimeTikla={kelimeTikla} lugatSurum={lugatSurum} />
              : dipnotPopup.metin}
          </div>
          {/* Dipnotta ayet atfı/atıfları → Kur'an Okuma'ya köprü (birden fazlaysa hepsi) */}
          {atifOklari(ayetAtiflari(dipnotPopup.metin))}
        </div>
      </>
    )}

    {/* Lügat popup */}
    {popup && (
      <>
        {!popup.hover && <div onClick={() => setPopup(null)} style={{ position: "fixed", inset: 0, zIndex: 299 }} />}
        <div ref={popupRef} onMouseEnter={popup.hover ? hoverZaman.kal : undefined} onMouseLeave={popup.hover ? hoverZaman.cik : undefined} style={{
          position: "fixed", left: popup.x, top: popup.y,
          background: theme.surface, border: `1px solid ${theme.border}`,
          borderRadius: "12px", padding: "14px 18px", zIndex: 300,
          width: "300px", maxWidth: "92vw", maxHeight: "25vh", overflowY: "auto",
          boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
          visibility: popup.yerlesti ? "visible" : "hidden",
        }}>
          {popup.secenekler && popup.secenekler.length > 1 ? (
            // Birden çok aday (izafet birleşik) — hepsini seçenek olarak göster
            popup.secenekler.map((s, i) => (
              <div key={i} style={{ marginBottom: i < popup.secenekler.length - 1 ? "12px" : "0", paddingBottom: i < popup.secenekler.length - 1 ? "12px" : "0", borderBottom: i < popup.secenekler.length - 1 ? `1px solid ${theme.border}` : "none" }}>
                <div style={{ color: theme.accent, fontWeight: "bold", fontSize: `${Math.round(15 * bilgiOlcegi)}px`, marginBottom: "4px" }}>{s.kelime}</div>
                {s.anlam && <div style={{ color: theme.textSecondary, fontSize: `${Math.round(13.5 * bilgiOlcegi)}px`, lineHeight: "1.5" }}>{s.anlam}</div>}
                {s.kavram && s.kavram.map((kv, j) => (
                  <div key={j} style={{ marginTop: "6px" }}>
                    <div style={{ fontSize: `${Math.round(12.5 * bilgiOlcegi)}px`, fontWeight: 600, color: theme.text }}>{kv.terim}</div>
                    <div style={{ fontSize: `${Math.round(12 * bilgiOlcegi)}px`, color: theme.text, lineHeight: "1.6", whiteSpace: "pre-wrap" }}>{kv.aciklama}</div>
                  </div>
                ))}
              </div>
            ))
          ) : (<>
          <div style={{ color: theme.accent, fontWeight: "bold", fontSize: `${Math.round(16 * bilgiOlcegi)}px`, marginBottom: "6px" }}>{popup.kelime}</div>
          {popup.anlam && (
            <div style={{ color: theme.textSecondary, fontSize: `${Math.round(14 * bilgiOlcegi)}px`, lineHeight: "1.5" }}>{popup.anlam}</div>
          )}
          {/* Risale dışı eserde yanlış eşleşen kelime okuyucu tarafından kapatılabilir (cihazda saklanır) */}
          {genelLugat && popup.anlam && (
            <button onClick={() => { genelGizle(popup.kelime); setPopup(null); setLugatSurum(v => v + 1) }}
              style={{
                marginTop: "10px", display: "inline-flex", alignItems: "center", gap: "5px",
                background: "transparent", color: theme.textSecondary, border: `1px solid ${theme.border}`,
                borderRadius: "20px", padding: "4px 11px", fontSize: "11px", cursor: "pointer", fontFamily: "inherit",
              }}>
              <EyeOff size={11} /> Bu kelimede gösterme
            </button>
          )}
          {popup.kavram && (
            <div style={{ marginTop: popup.anlam ? "10px" : "0", borderTop: popup.anlam ? `1px solid ${theme.border}` : "none", paddingTop: popup.anlam ? "10px" : "0" }}>
              <button onClick={() => setPopupKavramAcik(v => !v)} style={{
                display: "flex", alignItems: "center", gap: "6px",
                background: `${theme.accent}18`, color: theme.accent,
                border: `1px solid ${theme.accent}40`, borderRadius: "20px",
                padding: "4px 12px", fontSize: "11px", fontWeight: 500, cursor: "pointer",
              }}>
                <BookOpen size={11} /> Kavram {popupKavramAcik ? "▾" : "▸"}
              </button>
              {popupKavramAcik && popup.kavram.map((kv, i) => (
                <div key={i} style={{ marginTop: "10px" }}>
                  <div style={{ fontSize: `${Math.round(13 * bilgiOlcegi)}px`, fontWeight: 600, color: theme.text, marginBottom: "4px" }}>{kv.terim}</div>
                  <div style={{ fontSize: `${Math.round(12.5 * bilgiOlcegi)}px`, color: theme.text, lineHeight: "1.7", whiteSpace: "pre-wrap" }}>{kv.aciklama}</div>
                  {kv.kaynaklar?.length > 0 && (
                    <div style={{ marginTop: "8px", fontSize: `${Math.round(11 * bilgiOlcegi)}px`, color: theme.textSecondary, lineHeight: "1.6" }}>
                      {kv.kaynaklar.map((k, j) => <div key={j}>{k}</div>)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          </>)}
          {/* Ayet atfı/atıfları varsa → âyete git (Kur'an Okuma'da açılır, üstte "Okumaya dön") */}
          {atifOklari(ayetAtiflari(popupMetni(popup)))}
        </div>
      </>
    )}
    </OtoPopupTakip>

    {/* Ana içerik */}
    <div
      ref={scrollRef}
      onClick={icerikTiklandi}
      onMouseDown={(e) => {
        // Menü modunda çift tıklama kelime SEÇMESİN (önceki seçim görsel için saklı kalsın)
        if (barKonum === "orta" && e.detail >= 2 && !vurguModu) e.preventDefault()
      }}
      onTouchStart={dokunusBasladi}
      onTouchEnd={dokunusBitti}
      style={{
        flex: 1, overflowY: "auto", overflowX: "hidden", userSelect: "none",
        overflowAnchor: "none",   // çıpa elle tutuluyor (KAYDIRMA ÇIPASI notu)
        // KİTAP MODU: kaydırma kutusu yalnız gizlenir (başka hiçbir ölçüsü değişmez)
        ...(kitapModu ? { display: "none" } : null),
        WebkitTapHighlightColor: "transparent",   // dokununca gri kutu çıkmasın
        // Üst/alt boşluk BAR YÜKSEKLİĞİNE eşit ve SABİT (barGorunur'a bağlı DEĞİL) →
        // bar gizlenip görününce padding değişmiyor, dolayısıyla scroll kaymıyor
        // (KuranOkuma'daki gibi; bar sabit bir katman olarak kayıp gösteriliyor).
        paddingTop:    barKonum === "ust" ? `${barYuk}px` : "24px",
        paddingBottom: barKonum === "alt" ? `${barYuk}px` : `${Math.max(24, seritPay + 10)}px`,
        paddingLeft: "env(safe-area-inset-left)",
        paddingRight: "env(safe-area-inset-right)",
      }}
    >
      <div ref={icerikRef} style={{
        maxWidth: tamGenislik ? "100%"
          : kenarBosluk ? (isMobile ? "90%" : "62%")
          : `${Math.round((isMobile ? 480 : 720) * (yaziBoyutu / 16))}px`,
        width: "100%", margin: "0 auto",
        padding: tamGenislik ? (isMobile ? "0 6px" : "0 10px") : "0 24px",
        boxSizing: "border-box",
      }}>

        {/* Vurgulama modu bandı */}
        {vurguModu && (
          <div style={{
            position: "sticky", top: 0, zIndex: 50,
            background: `${vurguRengi}dd`, padding: "6px 12px", borderRadius: "8px",
            marginBottom: "12px", fontSize: "12px", color: "#333",
            display: "flex", alignItems: "center", gap: "8px",
          }}>
            <Highlighter size={13} />
            {vurguDuzenle ? "Düzenleme modu — kelimeye dokun: çıkar · seçerek ekle" : "Vurgu modu — seçerek ekle"}
            <button onClick={() => setVurguDuzenle(v => !v)} title={vurguDuzenle ? "Ekleme moduna geç" : "Düzenleme moduna geç"} style={{ marginLeft: "auto", background: vurguDuzenle ? "#00000022" : "transparent", borderRadius: "6px", border: "none", cursor: "pointer", color: "#333", padding: "2px 4px", display: "flex" }}>
              <Settings size={13} />
            </button>
            <button onClick={() => { setVurguModu(false); setVurguDuzenle(false) }} style={{ background: "none", border: "none", cursor: "pointer", color: "#333" }}>
              <X size={13} />
            </button>
          </div>
        )}

        {/* Kitap başlığı */}
        {!kitapModu && <div style={{ textAlign: "center", marginBottom: "48px", paddingTop: "24px" }}>
          <OtoFit as="h1" maxFont={kitap.parcalar && kitap.baslik.length > 16 ? (isMobile ? 60 : 92) : (isMobile ? 98 : 158)} minFont={isMobile ? 20 : 36}
            style={{ color: theme.accent, marginBottom: "8px", lineHeight: 1.1, fontFamily: /Nurs[iî]/.test(kitap.yazar || "") ? "LivaNur, serif" : "PlayfairDisplay, serif" }}>
            {kitap.baslik}
          </OtoFit>
          <p style={{ color: theme.textSecondary, fontSize: "44px" }}>{kitap.yazar}</p>
        </div>}

        {/* Sayfalar */}
          {!kitapModu && kitapMetni.map((sayfa, index) => {
            const ham = tahminYukHam(index)
            return (
            <div key={sayfa.sayfa} ref={el => { if (el) sayfaRefs.current[sayfa.sayfa] = el }} style={{ position: "relative" }}>
              {odakKonum && odakKonum.sayfa === sayfa.sayfa && odakKonum.cizgi !== false && (
                <div key={odakKonum.nonce} style={{
                  position: "absolute", left: "-10px", right: "-10px",
                  top: `${odakKonum.oran * 100}%`, height: "3px",
                  background: theme.accent, borderRadius: "2px",
                  boxShadow: `0 0 10px 2px ${theme.accent}`,
                  zIndex: 6, opacity: 0, animation: "odakYanip 2.4s ease-out forwards",
                }} />
              )}
              {aramaVurgu && aramaVurgu.sayfa === sayfa.sayfa && (<>
                {/* Zemin: tam renkli kutular tek katmanda, opaklık katmanda (üst üste gelen satırlar koyulaşmaz) */}
                <div key={aramaVurgu.nonce + "-z"} aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 5, pointerEvents: "none", opacity: 0, animation: "aramaVurguZemin 3.4s ease-out forwards" }}>
                  {aramaVurgu.kutular.map((kt, ki) => (
                    <div key={ki} style={{
                      position: "absolute", top: `${kt.top - 1}px`, left: `${kt.left - 2}px`,
                      width: `${kt.width + 4}px`, height: `${kt.height + 2}px`,
                      background: theme.accent, borderRadius: "3px",
                    }} />
                  ))}
                </div>
                {/* Alt çizgi yerine dal */}
                {aramaVurgu.altCizgi && (
                  <div key={aramaVurgu.nonce + "-d"} aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 5, pointerEvents: "none", opacity: 0, animation: "aramaVurguAnim 3.4s ease-out forwards" }}>
                    {aramaVurgu.kutular.map((kt, ki) => (
                      <div key={ki} style={{
                        position: "absolute", top: `${kt.dalUst}px`, left: `${kt.left - 2}px`,
                        width: `${kt.width + 4}px`, height: `${aramaVurgu.dalBoy}px`,
                        background: dalArkaPlan(theme, aramaVurgu.dalBoy, { hareket: !!okunanGorunum.hareket }),
                      }} />
                    ))}
                  </div>
                )}
              </>)}
              {kayitlar.filter(k => k.sayfa === sayfa.sayfa).map(k => (
                <div key={k.id} style={{ position: "absolute", top: `${(k.oran || 0) * 100}%`, right: "6px", zIndex: 30 }}>
                  <div style={{ position: "relative" }}>
                    <KitapAyraci
                      kayit={k}
                      theme={theme}
                      vurgulu={odakKonum?.sayfa === sayfa.sayfa && odakKonum?.cizgi === false && Math.abs((k.oran || 0) - (odakKonum.oran || 0)) < 0.03}
                      onTikla={() => togglePanel(setKayitAcik, true)}
                    />
                  </div>
                </div>
              ))}
              <SayfaBlok
                kokRef={scrollRef}
                zorla={Math.abs(sayfa.sayfa - mevcutSayfa) <= 2}
                izle={Math.abs(sayfa.sayfa - mevcutSayfa) <= 12}
                minHeight={yukRef.current.y.get(sayfa.sayfa) ?? Math.max(300, Math.round(ham))}
                kesin={yukRef.current.y.has(sayfa.sayfa)}
                margin={isMobile ? "3000px 0px" : "2200px 0px"}
                hafifGoster={hafifMi(sayfa.sayfa)}
                render={(mod) => sayfaIcerik(sayfa, mod)}
              />
              {notlar[sayfa.sayfa]?.length > 0 && (
                <div
                  onClick={() => { setMevcutSayfa(sayfa.sayfa); togglePanel(setKayitAcik, true); setKayitSekme("notlar") }}
                  style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "11px", color: theme.accent, cursor: "pointer", marginBottom: "4px", opacity: 0.8 }}
                >
                  <StickyNote size={11} /> {notlar[sayfa.sayfa].length} not
                </div>
              )}
              {index < kitapMetni.length - 1 && (
                <div data-secim-disi="" style={{ display: "flex", alignItems: "center", gap: "12px", margin: "32px 0", userSelect: "none", WebkitUserSelect: "none" }}>
                  {/* Çizgiler ekrana ilk girdiğinde üzerlerinden dal geçer (components/DalliCizgi) */}
                  <DalliCizgi kapsam="eser" yon="sol" cizgi={theme.border} renk={theme.accent} zemin={theme.background} olcek={sayfaNoOlcegi} />
                  <span style={{ fontSize: `${Math.round(11 * sayfaNoOlcegi * 10) / 10}px`, color: theme.textSecondary, opacity: 0.6 }}>{sayfa.sayfa}</span>
                  <DalliCizgi kapsam="eser" yon="sag" cizgi={theme.border} renk={theme.accent} zemin={theme.background} olcek={sayfaNoOlcegi} />
                </div>
              )}
            </div>
            )
          })}
      </div>
    </div>

    {/* Görünmez ölçü kutusu (KESİN SAYFA YÜKSEKLİĞİ) — yalnız ölçüm anında dolu, boyanmadan boşalır */}
    {!kitapModu && <OlcuKutusu apiRef={olcuApiRef} en={olcuEn} ciz={(g) => sayfaIcerik(kitapMetni[g.i], "hafif")} />}

    {/* ── KİTAP MODU (5 Kasım 2026) — sayfa sayfa; Arapça eserde sola, ötekilerde sağa ilerler ── */}
    {kitapModu && kitapMetni.length > 0 && (
      <SayfaKitabi
        toplam={kitapMetni.length}
        sayfa={kitapSiraNo.get(mevcutSayfa) || 1}
        onSayfa={(i) => {
          const sf = kitapMetni[i - 1]
          if (!sf) return
          kitapElleRef.current = Date.now()
          setPopup(null)
          setMevcutSayfa(sf.sayfa); maxSayfaGuncelle(sf.sayfa)
        }}
        onCift={(c) => { kitapCiftRef.current = c; setKitapCift(c) }}
        yon={kitapYon}
        theme={theme}
        olcekAnahtar={`${yaziBoyutu}|${satirAraligi}|${harfAraligi}|${kelimeAraligi}|${hizalama}|${metinFont}|${arapBoyutu}|${baslikBoyutu}`}
        style={{ userSelect: vurguModu ? "text" : "none", WebkitTapHighlightColor: "transparent" }}
        etkilesimli={kayitKonumModu ? ".okuma-bar, .okuma-panel, [data-secim-disi]" : ".lugat-kelime, sup, .okuma-bar, .okuma-panel, [data-secim-disi], [data-orta-disari]"}
        jestKapali={vurguModu}
        ustPay={barKonum === "ust" ? barYuk + 6 : guvenliUst + 6}
        altPay={barKonum === "alt" ? barYuk + 6 : barKonum === "orta" ? Math.max(10, seritPay + 10) : 10}
        onOrtaDokunus={(e) => icerikTiklandi(e)}
        onSayfaTikla={(i, oran) => {
          if (!kayitKonumModu) return false
          const sf = kitapMetni[i - 1]
          if (!sf) return true
          setKayitKonumModu(false)
          setBekleyenKayit({ sayfa: sf.sayfa, oran })
          return true
        }}
        sayfaCiz={(i, { w, h, taraf }) => {
          const sayfa = kitapMetni[i - 1]
          if (!sayfa) return null
          return (
            <EserCercevesi theme={theme} w={w} h={h} sayfaNo={sayfa.sayfa} taraf={taraf} yon={kitapYon}
              baslik={taraf === "sag" && kitap.yazar ? kitap.yazar : kitap.baslik}>
              {(gw, gh) => (
                <SayfaSigdir w={gw} h={gh} minOlcek={0.8} ortala={false} carpan={Math.max(0.85, Math.min(1.4, yaziBoyutu / 16))}
                  yenile={`${sayfa.sayfa}|${yaziBoyutu}|${satirAraligi}|${harfAraligi}|${kelimeAraligi}|${hizalama}|${metinFont}|${arapBoyutu}|${baslikBoyutu}`}>
                  <div style={{ position: "relative" }}>
                    {i === 1 && (
                      <div style={{ textAlign: "center", margin: "6px 0 22px" }}>
                        <div style={{ color: theme.accent, fontSize: `${Math.round(yaziBoyutu * 1.9)}px`, lineHeight: 1.15, fontFamily: /Nurs[iî]/.test(kitap.yazar || "") ? "LivaNur, serif" : "PlayfairDisplay, serif" }}>{kitap.baslik}</div>
                        {kitap.yazar && <div style={{ color: theme.textSecondary, fontSize: `${Math.round(yaziBoyutu * 1.05)}px`, marginTop: "6px" }}>{kitap.yazar}</div>}
                      </div>
                    )}
                    {/* Ayraçlar: sol sayfada solda ve aynalı (yansıma gibi) */}
                    {kayitlar.filter(k => k.sayfa === sayfa.sayfa).map(k => (
                      <div key={k.id} style={{ position: "absolute", top: `${(k.oran || 0) * 100}%`, zIndex: 30,
                        ...(taraf === "sol" ? { left: "0px", transform: "scaleX(-1)" } : { right: "0px" }) }}>
                        <div style={{ position: "relative" }}>
                          <KitapAyraci kayit={k} theme={theme}
                            vurgulu={odakKonum?.sayfa === sayfa.sayfa && odakKonum?.cizgi === false && Math.abs((k.oran || 0) - (odakKonum.oran || 0)) < 0.03}
                            onTikla={() => togglePanel(setKayitAcik, true)} />
                        </div>
                      </div>
                    ))}
                    <MetinParcasi
                      metin={sayfa.metin}
                      sayfaNo={sayfa.sayfa}
                      lugatAktif={lugatEtkin}
                      eslemeli={sayfaEslemeli(sayfa)}
                      altAnlamGoster={altAnlamAcik}
                      kelimeEtki={sayfaEtki}
                      hasiyeMod={hasiyeGorunum} dipnotMod={dipnotGorunum} hasiyeAltAnlam={hasiyeAltAnlam}
                      sozlukAnlam={!anlamVar}
                      kayitModu={kayitKonumModu}
                      onKelimeTikla={sabit.kelimeTikla}
                      onKelimeFare={sabit.kelimeFare}
                      aktifLugatKey={sayfaLugatKey(sayfa.sayfa)}
                      lugatSurum={lugatSurum}
                      onLugatSecim={setAktifLugatKey}
                      theme={theme}
                      fontSize={yaziBoyutu}
                      baslikBoyutu={baslikBoyutu}
                      hizalama={hizalama}
                      metinFont={metinFont}
                      arapcaFont={arapcaFont}
                      arapBoyut={arapBoyutu}
                      vurguModu={vurguModu}
                      vurguRengi={vurguRengi}
                      sayfaVurgulari={vurgular[sayfa.sayfa] || BOS_DIZI}
                      onVurguEkle={sabit.vurguEkle}
                      duzenleMod={vurguDuzenle}
                      onVurguKelimeSil={sabit.vurguKelimeSil}
                      dipnotlar={sayfa.dipnotlar}
                      satirAraligi={satirAraligi}
                      harfAraligi={harfAraligi}
                      kelimeAraligi={kelimeAraligi}
                      onDipnotTikla={sabit.dipnotTikla}
                      basliklar={sayfa.basliklar}
                      baslikFont={baslikFont}
                      ortala={risaleEseri && sayfa.sayfa === 1 && (sayfa.metin || "").split("\n").filter(l => l.trim() && !l.startsWith("§")).length <= 6}
                      zorunluOrtalama={risaleEseri}
                      lugatRenk={lugatRenk} kavramRenk={kavramRenk}
                      arapRenk={arapRenk}
                      hasiyeler={sayfa.hasiyeler}
                    />
                    {notlar[sayfa.sayfa]?.length > 0 && (
                      <div data-etkilesim=""
                        onClick={(e) => { e.stopPropagation(); setMevcutSayfa(sayfa.sayfa); togglePanel(setKayitAcik, true); setKayitSekme("notlar") }}
                        style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "11px", color: theme.accent, cursor: "pointer", marginTop: "6px", opacity: 0.8 }}>
                        <StickyNote size={11} /> {notlar[sayfa.sayfa].length} not
                      </div>
                    )}
                  </div>
                </SayfaSigdir>
              )}
            </EserCercevesi>
          )
        }}
      />
    )}
    {/* ÜST SOLMA PERDESİ — ayarlar dosyanın başındaki PERDE_* sabitlerinde.
        Maske kullanılıyor (gradyan değil): perde DÜZ arka plan rengi, solma
        perdenin kendi maskesiyle → 3 haneli hex / rgb() temalarda da bozulmaz.
        İşaret/vurgu modu bandı kabın tepesine YAPIŞIYOR (sticky) ve perde kabın
        kardeşi olduğu için onun üstünde kalırdı; o modlarda perde çizilmiyor.

        ── ÇENTİK PAYI ÇIKARILDI, BAR ÜSTTEYKEN PERDE YOK — mushaf tarafıyla birebir
        aynı gerekçe. Kısaca: `black-translucent` gerçekten devreye girdikten sonra
        içeriğin üstü zaten ekranın tepesinde (y=0), `+ env(safe-area-inset-top)`
        çift sayım oldu ve bandı ~34px'ten ~93px'e çıkardı; ayrıca `Math.max(24, …)`
        tabanı PERDE_YUKSEKLIK 0 yapılsa bile bandı 24+59=83px'te tutuyordu, yani
        ayar bağlı değilmiş gibi davranıyordu. Şimdi bant yalnız satır payı kadar
        ve PERDE_YUKSEKLIK 0 = perde yok. Bar üstteyken bar o bölgeyi zaten opak
        kapladığı için perde hiç çizilmiyor. */}
    {perdeVar && !kayitKonumModu && !vurguModu && !kitapModu && (
    <div
      aria-hidden="true"
      style={{
        position: "absolute", left: 0, right: 0, top: 0,
        height: `${perdeBandi}px`,
        background: theme.background,
        maskImage: PERDE_MASKESI,
        WebkitMaskImage: PERDE_MASKESI,
        pointerEvents: "none", zIndex: 10,
      }}
    />
    )}

    {barKonum === "alt" && Bar}
    {OrtaMenu}
    {BilgiSeridiOgesi}
    {ortaBar && <OrtaIpucu menu={ortaMenu} theme={theme} />}

    {/* GERİ DÖN — dönüş noktaları (solda; sağdaki "Aramaya dön" ile çakışmaz) */}
    {donusAcik && (
      <DonusDugmesi
        theme={theme}
        // Dolu alan: bar (hap onun üstünde/altında kalır, onu örtmez)
        altPay={barKonum === "alt" && barGorunur ? barYuk : seritPay}
        ustPay={barKonum === "ust" && barGorunur ? barYuk : 0}
        // Etiket gösterimde tazeleniyor: nokta bırakıldığında İçindekiler henüz yüklenmemiş olabilir
        noktalar={donusNoktalari.map(n => ({ ...n, etiket: okumaKonumEtiketi(n.sayfa) }))}
        altta={barKonum === "alt"}
        onGit={donuseGit}
        onTemizle={() => setDonusNoktalari(noktalariTemizle(donusKapsam))}
      />
    )}

    {/* KÖPRÜ — başka ekrana dönüş (4 Ekim 2026: "Geri dön" hapıyla aynı
        çerçeveli görünüm, SAĞDA). Tıklama davranışı değişmedi. */}
    {/* KAYDIRMA MENÜSÜ (16 Kasım 2026) — otomatik kaydırma açıkken altta */}
    <KaydirmaMenusu acik={otomatikKaydirma && kaydirmaMenu && !kitapModu} hiz={kaydirmaHizi} setHiz={setKaydirmaHizi}
      durdu={otoDurdu} setDurdu={setOtoDurdu} etkilesim={otoEtkilesim} setEtkilesim={setOtoEtkilesim} gizlemeMs={kaydirmaKisa ? 2500 : 6000}
      onGizle={() => setKaydirmaMenu(false)} onModuKapat={() => setOtomatikKaydirma(false)} ipucu={otoIlk ? OTO_ILK_IPUCU : null}
      theme={theme} olcek={barUiOlcegi} altPay={(barKonum === "alt" && barGorunur ? barYuk : 0) + seritPay} />

    {donusTip && (
      <KopruDugmesi
        theme={theme}
        altta={barKonum === "alt"}
        // "Geri dön" hapı da görünüyorsa bir sıra yukarıda (dar ekranda yan yana sığmıyorlar)
        altPay={barKonum === "alt" && barGorunur ? barYuk : seritPay}
        ustPay={barKonum === "ust" && barGorunur ? barYuk : 0}
        ustuste={donusAcik && donusNoktalari.length > 0}
        ikon={donusTip === "eser" ? Library : donusTip === "paylasim" ? Library : donusTip === "tefeul" ? Shuffle : donusTip === "gecmis" ? GecmisIkon : donusTip === "kayitlar" ? Bookmark : Search}
        baslik={donusTip === "eser" ? "Önceki esere dön" : donusTip === "paylasim" ? "Ana sayfaya dön" : donusTip === "tefeul" ? "Tefeüle dön" : donusTip === "gecmis" ? "Geçmiş'e dön" : donusTip === "kayitlar" ? "Kayıtlar'a dön" : "Aramaya dön"}
        alt={donusTip === "eser" ? donusEser?.ad : donusTip === "paylasim" ? "Kitaplığa" : donusTip === "tefeul" ? "Tefeül ekranına" : donusTip === "gecmis" ? "Geçmiş listesine" : donusTip === "kayitlar" ? "Kayıt listesine" : "Arama sonuçlarına"}
        onGit={() => {
          if (donusTip === "eser") { navigate(`/kitap/${donusEser.id}`); return }
          if (donusTip === "paylasim") { navigate("/"); return }
          if (donusTip === "gecmis") { navigate("/gecmis"); return }
          if (donusTip === "kayitlar") { navigate("/kayitlar"); return }
          try { localStorage.setItem(`vukuf-${donusTip}-devam`, "1") } catch {}
          let tefeulYolu = "/okuma-tefeul"
          try { tefeulYolu = localStorage.getItem("vukuf-tefeul-yol") || tefeulYolu } catch { /* yoksay */ }
          navigate(donusTip === "tefeul" ? tefeulYolu : "/arama")
        }}
        onKapat={() => setDonusTip("")}
      />
    )}
  </div>
)
}

// Yazı paneli sekmeleri (20 Aralık 2026: Arayüz eklendi; içerik sağa/sola çevrilebilir)
const AA_SEKMELERI = [
  { id: "boyut", etiket: "Boyut", Ikon: Type },
  { id: "aralik", etiket: "Aralık", Ikon: MoveVertical },
  { id: "font", etiket: "Yazı tipi", Ikon: Feather },
  { id: "sayfa", etiket: "Sayfa", Ikon: UnfoldHorizontal },
  { id: "renk", etiket: "Renklendirme", Ikon: Palette },
  { id: "arayuz", etiket: "Arayüz", Ikon: Scaling },
]
