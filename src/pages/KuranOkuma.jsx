/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
import OneriDugmesi from "../components/OneriDugmesi"
import { SusDagitici } from "../components/HoverSus"
import { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo, lazy, Suspense } from "react"
import { createPortal } from "react-dom"
import { useNavigate } from "react-router-dom"
import { useApp, ozelMi } from "../AppContext"
import { okumaKaydet, KURAN_ID } from "../data/okumaKayit"
// Arapça lügat ve KONUMA BAĞLI kelime anlamları (quran.com word-by-word, Türkçe; wbw.py üretir)
// ayrı parçada, arkada iner (data/kuranKelimeVeri.js)
import { kelimeVeriYukle, kelimeAnlamAl, arapcaLugatAl, arapcaLugatAnahtarlari, kelimeVeriHazir, useKelimeVeriSurum } from "../data/kuranKelimeVeri"
import kelimeGrup from "../data/kelime-grup.json"
// ÖBEK: komşu ama AYRI iki kelimenin aynı anlamı paylaştığı yerler. Anlam
// dosyasına dokunmadan yalnız GÖSTERİM için üretildi (wbw.py --obek-uret).
import kelimeObek from "../data/kelime-obek.json"
import ayetMeal from "../data/ayet-meal.json"
import sayfaHaritaJson from "../data/sayfa-harita.json"
import SureBasligi from "../components/SureBasligi"
import Besmele from "../components/Besmele"
import MushafSayfa from "../components/MushafSayfa"
import AyetRozeti from "../components/AyetRozeti"
import { gorselIcinTemizle, tecvidAyikla, ozelOkuyusAyikla, VAKIF_HARF_KOD } from "../components/MushafKelime"
import RenkliTecvidBolumu from "../components/RenkliTecvidBolumu"
import PlayerBar from "../components/PlayerBar"
import KitapAyraci from "../components/KitapAyraci"
import KayitPaneli from "../components/KayitPaneli"
import { YerineKoySorusu } from "../components/KayitOgeleri"
import SayfaFarkiBildirimi, { sayfaFarkiOlustur } from "../components/SayfaFarkiBildirimi"
import KelimePopup from "../components/KelimePopup"
// İnceleme (kelime / harf sayımı) yalnız açılınca yüklenir
const IncelemePaneli = lazy(() => import("../components/IncelemePaneli"))
import YuklemeEkrani from "../components/YuklemeEkrani"
import IosSwitch from "../components/IosSwitch"
import HarekeRenkAyarlari from "../components/HarekeRenkAyarlari"
import { kelimeRengiEkle } from "../data/harekeRenk"
import { useMealGorunum, mealGorunumYaz } from "../data/mealGorunum"
import { otoKurulduMu, otoKurulduYaz, OTO_ILK_IPUCU, useOtoKaydirma, useOtoKaydirmaHizi, useOtoEtkilesim } from "../data/hooks/useOtoKaydirma"
import OtoPopupTakip from "../components/OtoPopupTakip"
import { useEkranUyanik } from "../data/ekranUyanik"
import { useBarOlcegi, useBilgiOlcegi } from "../data/arayuzOlcegi"
import KaydirmaMenusu from "../components/KaydirmaMenusu"
import { useOrtaMenu, useOrtaBilgi, OrtaMenuCercevesi, OrtaIpucu, BilgiSeridi, BarKonumSecici, barKonumOku, barKonumYaz, ORTA_OLCEK, barEtiketle, OpaklikAyarlari, useOrtaOpaklik, yariSaydam } from "../components/OrtaMenu"
import { AyarCekmecesi, AltCekmece, AltBaslik, AyarKitabi, AYAR_IKON } from "../components/AyarCekmecesi"
import PanelAyirac, { PanelAcilir, panelBolumeHizala } from "../components/PanelAyirac"
import GeriIkonu from "../components/GeriIkonu"
import TemaSecici from "../components/TemaSecici"
import { SekmeCubugu, SekmeSayfasi, Kaydirici, sekmeOku, sekmeYaz } from "../components/AyarSekmeleri"
import ArayuzBoyutAyari from "../components/ArayuzBoyutAyari"
import SecimSusu, { secimCerceve } from "../components/SecimSusu"
import BolumOkuma from "../components/BolumOkuma"
import YakinlastirmaOnerisi from "../components/YakinlastirmaOnerisi"
import { useTemaTaslagi, TaslakDugmeleri } from "../components/OzelTemaTaslak"
import { Scaling, GalleryHorizontal } from "lucide-react"
import { ypDegisken } from "../components/yatayDuzen"
import { useIzlemeAyar } from "../data/izlemeAyar"
import { eslemeYukle, kelimeSesCal, kelimeSesDurdur } from "../data/kelimeSes"
/* ── DÖNME TEŞHİSİ — ⏸ YORUMDA (30 Eylül 2026) ─────────────────────────────
   Ölçüm tamamlandı, sonuç (iPhone, 44 sayfa): dönmede ekran 6-12 kez çiziliyor
   ama TOPLAM çizim yalnız ~150-200 ms (her biri 20-49 ms) ve hiçbir yerel
   durum (useState) değişmiyor — çizimler üst bileşenden/kancalardan geliyor.
   İlk resize'dan sonraki ~560 ms'lik blokta yalnız ~22 ms'lik BİR çizim var:
   o blok React değil, tarayıcının yeni ölçüdeki yerleşimi. Kalan donma
   (~1,4 sn) sayfanın yerleşimi; güvenli kazanımlar (sade kelime, süsler resim)
   kalıcı yapıldı, riskli yollar (sayfa erteleme/sökme) sıçrama yüzünden reddedildi.
   Yeniden açmak için: aşağıdaki bloğun, KuranOkuma gövdesindeki "GEÇİCİ — dönme
   teşhisi" satırlarının ve react içe aktarımındaki `useState as _useState`un
   yorumunu kaldır; MushafSayfa/MushafKelime'deki sayaç satırları ve Veriler'deki
   bölüm de aynı işaretle yorumda.
// GEÇİCİ — dönme teşhisi (bkz. data/donmeTeshis.js; ölçüm bitince silinecek)
import {
  donmeOlceriKur, SAYAC as DONME_SAYAC,
  donmeDurumAdlari, donmeCizimBasla, donmeCizimBitti, donmeDurumDegisti,
} from "../data/donmeTeshis"

/* GEÇİCİ — DÖNME TEŞHİSİ: hangi durum (useState) ekranı yeniden çizdirdi?
   Bu dosyadaki useState çağrıları bu sarmalayıcıdan geçiyor; KuranOkuma
   gövdesi çalışırken (izIndeks ≥ 0) her durumun değeri bir önceki çizimle
   kıyaslanıyor, değişenin SIRASI teşhise bildiriliyor. Sıra → ad eşlemesi
   (KURAN_DURUM_ADLARI) kaynak koddaki sırayla ÜRETİLDİ; teşhis bitince bu
   blok, sarmalayıcı ve liste silinecek. Diğer bileşenlerde (gövde dışında)
   izIndeks -1 olduğundan sarmalayıcı düz useState gibi davranıyor. *∕
let izIndeks = -1
const izOnceki = []
function useState(ilk) {
  const sonuc = _useState(ilk)
  if (izIndeks >= 0) {
    const i = izIndeks++
    if (i < izOnceki.length && !Object.is(izOnceki[i], sonuc[0])) donmeDurumDegisti(i)
    izOnceki[i] = sonuc[0]
  }
  return sonuc
}
const KURAN_DURUM_ADLARI = ["odakAyet", "odakSure", "odakAyrac", "donusTip", "donusYol", "tekrarModu", "donguAyarAcik", "tmMod", "tmSayfaBas", "tmSayfaSon", "tmSure", "tmSureArama", "tmAyetBas", "tmAyetSon", "tmBesmele", "kariSecAcik", "sureUyari", "kayitPaneliAcik", "mushafData", "yukleniyor", "scrollKilitli", "popup", "mevcutSayfa", "?", "konumHazir", "acilisOrtu", "sayfaGirdi", "sayfaGirdiAcik", "kayitKonumModu", "gorselModu", "gorselVeri", "mealModu", "kelimeMeali", "ayetMeali", "izlemeModu", "hifzAcik", "hifzEzber", "hifzKismi", "hifzYon", "hifzTekrarYontem", "hifzBagla", "hifzDonus", "hifzManuel", "hifzSureSira", "hifzEzberSurum", "hifzKademe", "hifzZincir", "hifzTekrar", "hifzBirim", "hifzAktif", "hifzIpucu", "hifzDokunAc", "hifzDokunSes", "kayitlar", "yaziBoyutu", "satirAraligi", "ustCentik", "mealOlcu", "tamGenislik", "kenarBosluk", "harfAraligi", "barGorunur", "barKonum", "sadeMode", "otomatikGizleme", "gizlemeSuresi", "sureGoster", "barKilitli", "sureBilgisiGoster", "cuzBilgisiGoster", "hizbBilgisiGoster", "sureMenuGoster", "kayitGoster", "sayfaGitGoster", "sadeModGoster", "temaGoster", "yaziTipiGoster", "otoOynatGoster", "tekrarBtnGoster", "bilgiGoster", "gorselGoster", "hifzGoster", "bilgiAcik", "butonSirasi", "butonTaraf", "siraAcik", "siraTaslak", "tarafTaslak", "sifirlaOnay", "sadeGizli", "sadeIcerikAcik", "gorunumAcik", "scrollbarGorunur", "aaAcik", "temaAcik", "ayarlarAcik", "ozelTemaPanelAcik", "sayfaGitAcik", "sayfaGitInput", "sayfaGosterim", "sayfaGosterimAcik", "ozelRenkler", "aktifRenk", "acikBolum", "aaSekme", "arapcaFontId", "yaziRengi", "ayetNoRengi", "bugunSure", "menuAcik", "menuArama", "acikSure", "anaBaslik", "sureSira", "cuzArama", "acikCuz", "ayetArama", "otomatikKaydirma", "kaydirmaHizi", "duraklatildi", "barYuksekligi", "barDugumu", "pwaModu", "playerYuk", "barCokSatir", "barSatirKes", "barUiOlcegi", "sarfSozluk"]
donmeDurumAdlari(KURAN_DURUM_ADLARI)
*/
import AyetPopup from "../components/AyetPopup"
import MealPopup from "../components/MealPopup"
import IzlemeModu from "../components/IzlemeModu"
import HifzPaneli from "../components/HifzPaneli"
import DonusDugmesi, { KopruDugmesi, hapKonumlariniSifirla } from "../components/DonusDugmesi"
import { useOkumaGecmisi } from "../data/gecmis"
import { useDonusAyari, donusAcikMi, noktalariOku, noktaEkle, noktayaDon, noktalariTemizle } from "../data/donusNoktalari"
import {
  hifzOku, ayarGuncelle as hifzAyarGuncelle, gizlemeHaritasi, perdeCss,
  sayfaKismiSec, cuzSayfalari, donusDizisi, baglamaAdimlari, duzAdimlar, adimlariListele,
  PERDE_SINIF, ACIK_SINIF, ipucuAlindi, ezberlendi, calisildi, ezberleEksikleri, geriAl as hifzGeriAl,
  bekleyenTekrarlar, sonrakiKademe, oncekiKademe, HEDEF_ANAHTAR, DONUS_ANAHTAR,
} from "../data/hifz"
import { barSatirOlc } from "../components/BarSiraPaneli"
import GorselOlustur from "../components/GorselOlustur"
// KİTAP MODU (5 Kasım 2026): sayfa sayfa okuma — kaydırmalı düzen aynen korunur
import SayfaKitabi, { SayfaSigdir, useKitapModu, KITAP_MODU_KURAN, yayilimBasi, kitapAyetGoster } from "../components/SayfaKitabi"
import { MushafCercevesi } from "../components/SayfaSusleri"
import { pencereKapatmaDokunusu } from "../data/pencereDokunusu"
import { useHoverDestek, useHoverZamanlayici, hoverOlayi } from "../data/hooks/useHoverAnlam"
import { useMushaf, sureBaslangicSayfasi, ayetSayfasi } from "../data/hooks/useMushaf"
import { BESMELE_OKUYANLAR } from "../data/hooks/useAudioPlayer"
// Oynatıcı artık uygulama kökünde (src/data/oynatici.jsx) — ekrandan çıkınca da sürebilsin
import { useOynatici, arkaCalmaAcikMi, useDokunCal } from "../data/oynatici"
import { useMediaQuery } from "../data/hooks/useMediaQuery"
import usePanelKilidi from "../data/hooks/usePanelKilidi"
import useZoomOnar from "../data/hooks/useZoomOnar"
import { flushSync } from "react-dom"
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, TouchSensor, useSensor, useSensors } from "@dnd-kit/core"
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import SiraSecici from "../components/SiraSecici"
import { SURE_SIRALARI, SURE_SIRA_ANAHTAR, sureleriSirala, nuzulSirasi, siraOku, siraYaz } from "../data/sureSirasi"
import {
  ArrowLeft, Search, X, ChevronRight, ChevronDown, Menu,
  Play, Pause, Plus, Minus, Type, Palette,
  Settings, Circle, Clock, ChevronsUp, ChevronsDown,
  ChevronLeft, Bookmark, BookOpen, Feather,
  Layers, Check, Shuffle, Mic, Repeat, Gem, UnfoldHorizontal, GripVertical, RotateCcw, Save, AlignLeft, AlignRight,
  Camera, FoldHorizontal, ChevronUp, ImagePlay, Brain, ScanSearch, History, Share2, Library, ListChecks, List,
} from "lucide-react"
// Paylaşma (18 Ekim 2026): âyet rozetine dokunarak paylaşma penceresi
import PaylasimPenceresi, { PaylasimNotu } from "../components/PaylasimPenceresi"
import { useOdak, hizayaGetir, odakBandi } from "../data/odak"
import { akiciTakip, akiciCizgi } from "../data/akiciTakip"
import GezinmeDugmeAyari from "../components/GezinmeDugmeAyari"
import BarGizlemeSekli, { useGizlemeTipi, useKaydirmaylaBar } from "../components/BarGizlemeSekli"
import { geriAlGoster } from "../data/sivSilme"

// ── Arapça font listesi
const ARAPCA_FONTLAR = [
  { id: "Vukuf",             label: "Klasik",                     style: "'Vukuf', serif",                            google: null },
  { id: "VukufInce",         label: "Klasik (İnce)",              style: "'Vukuf Ince', serif",                       google: null },
  // Nesih (17 Aralık 2026): yalnız Arapça çizimli; Latin harfler Vukuf'tan (Fraunces) gelir
  { id: "VukufNesih",        label: "Nesih",                      style: "'Vukuf Nesih', 'Vukuf', serif",             google: null },
  { id: "kfgqpc",            label: "KFGQPC Uthmanic",            style: "'KFGQPC Uthmanic', serif",                  google: null },
  { id: "uc_ondokuz",        label: "Üç Ondokuz",                 style: "'uc_ondokuz', serif",                       google: null },
  { id: "me-quran",          label: "Me Quran",                   style: "'me_quran', serif",                         google: null },
  { id: "IndopakNastaleeq",  label: "Indopak Nastaleeq",          style: "'IndopakNastaleeq', serif",                 google: null },
]

// ── Meal yazı tipi (21 Aralık 2026; okuma ekranının Türkçe yazı tipleri + eski varsayılan Souvenir Demi)
const MEAL_FONTLARI = [
  { id: "SouvenirDemi",  label: "Souvenir Demi",  style: "'SouvenirDemi', Georgia, serif" },
  { id: "Vukuf",         label: "Klasik",         style: "'Vukuf', serif" },
  { id: "VukufInce",     label: "Klasik (İnce)",  style: "'Vukuf Ince', serif" },
  { id: "souvenir",      label: "Souvenir",       style: "'Souvenir', 'Souvenir Medium', serif" },
  { id: "CooperLightBT", label: "CooperLightBT",  style: "'CooperLightBT', serif" },
  { id: "bookerly",      label: "Bookerly",       style: "'Bookerly', 'Bookerly Display', serif" },
]

/* YAZI TİPİ AÇILIR LİSTESİ — okuma ekranındaki (OkumaEkrani FontSecici) görünümün aynısı:
   grup adı, seçili yazı tipi düğmesi, dokununca altında liste. ornek: listede gösterilen örnek yazı */
function YaziTipiAcilir({ baslik, fontlar, secili, onSec, ornek, theme }) {
  const [acik, setAcik] = useState(false)
  const listeRef = useRef(null)
  const f = fontlar.find(x => x.id === secili) || fontlar[0]
  useEffect(() => {
    if (!acik || !listeRef.current) return
    const t = setTimeout(() => { try { listeRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }) } catch { /* yoksay */ } }, 30)
    return () => clearTimeout(t)
  }, [acik])
  return (
    <div style={{ marginBottom: "10px" }}>
      <div style={{ fontSize: "11px", color: theme.textSecondary, marginBottom: "4px", letterSpacing: "1px" }}>{baslik}</div>
      <button onClick={() => setAcik(v => !v)} aria-expanded={acik} style={{
        width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px",
        padding: "8px 12px", borderRadius: "8px", border: `1px solid ${theme.accent}`, background: `${theme.accent}10`,
        color: theme.text, cursor: "pointer", fontSize: "13px", fontFamily: "inherit",
      }}>
        <span style={{ color: acik ? theme.accent : undefined }}>{f.label}</span>
        <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontFamily: f.style, fontSize: "16px", color: theme.textSecondary }}>{ornek}</span>
          <ChevronDown size={13} color={acik ? theme.accent : theme.textSecondary} style={{ transition: "transform 0.2s", transform: acik ? "rotate(180deg)" : "none" }} />
        </span>
      </button>
      {acik && (
        <div ref={listeRef} style={{ marginTop: "4px", background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "10px", overflow: "hidden", boxShadow: "0 2px 10px rgba(0,0,0,0.10)" }}>
          {fontlar.map((font, i) => {
            const sec = font.id === f.id
            return (
              <button key={font.id} onClick={() => { onSec(font.id); setAcik(false) }} style={{
                width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px",
                background: "transparent", border: "none", cursor: "pointer", fontFamily: "inherit",
                borderBottom: i < fontlar.length - 1 ? `1px solid ${theme.border}` : "none",
                ...secimCerceve(theme, sec),
              }}>
                <SecimSusu sec={sec} theme={theme} dal={false} yaricap={0} />
                <span style={{ fontSize: "13px", color: sec ? theme.accent : theme.text }}>{font.label}</span>
                <span style={{ fontSize: "17px", fontFamily: font.style, color: sec ? theme.accent : theme.textSecondary }}>{ornek}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

// Sûre adı araması için normalize: büyük/küçük + şapka/aksan duyarsız (â→a, İ/I, ş→s…)
// Kesme, tire ve BOŞLUK da yok sayılıyor (11 Ekim 2026) → "rad" = Ra'd, "aliimran" / "al-i imran"
// / "ali imran" = Âl-i İmrân. Sûre menüsü ve tekrar/hıfz sûre kutusu bunu kullanıyor.
function srNorm(s) {
  return (s || "").replace(/İ/g, "i").replace(/I/g, "ı").toLowerCase()
    .replace(/[âàáäā]/g, "a").replace(/[îïíìī]/g, "i").replace(/[ûüúùū]/g, "u")
    .replace(/[ôöóòō]/g, "o").replace(/[êëéèē]/g, "e")
    .replace(/ç/g, "c").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ı/g, "i")
    .replace(/['`´’‘ʼʻʿʾ\-‐–.\s]/g, "")
}

// ── Özel tema sabitleri
const PALET_ALANLARI = [
  { key: "background",   label: "Ana Arka Plan" },
  { key: "surface",      label: "Yüzey Rengi" },
  { key: "text",         label: "Yazı Rengi" },
  { key: "textSecondary",label: "İkincil Yazı" },
  { key: "accent",       label: "Vurgu Rengi" },
  { key: "lugatHighlight",label: "Allah lafızları" },
  { key: "ayetNoRengi",  label: "Âyet Numarası" },
  { key: "border",       label: "Kenarlık Rengi" },
]

const HAZIR_RENKLER = [
  "#f4ecd8", "#ffffff", "#1a1a2e", "#0d0d0d",
  "#8b5e3c", "#c41e3a", "#2e8b57", "#4a90e2", "#9b59b6", "#e67e22",
  "#3a3a3a", "#666666", "#999999", "#cccccc",
]

// ── Yardımcı fonksiyonlar
// LÜGAT ANAHTARI — kelime.arabic'i sözlükteki biçime indirger.
// Buradaki her satır TAHMİN DEĞİL, ölçümle seçildi (src/py/lugat_denetim.py,
// 77.429 kelime × 11.600 kayıtlık sözlük üzerinde):
//
//   • 08D2/08D5/08D7/08D9/08DE temizliğe EKLENDİ → +279 kelime, kayıp 0.
//     (08D2 ilk turda ATLANMIŞTI: 08D1 eklenip 08D2 unutulmuştu, bu yüzden
//      "اُو۫تُوا" gibi 247 yerde anahtarın sonunda ࣒ takılı kalıyordu.)
//     Bunlar veride 376 kez geçiyor ama listede olmadıkları için anahtarın
//     sonunda takılı kalıyor ve eşleşmeyi kesin olarak bozuyorlardı.
//   • Kelime SONUNDAKİ ي → ى                 → +3161 kelime, KAYIP 0.
//     Sözlük Osmanî imlâda ("فى", "لذى"), mushaf ise "فِي" yazıyor.
//
// DENENİP REDDEDİLENLER (ölçüm negatif çıktı, eklemeyin):
//   ا→ءا (-4408) · ى→ي (-2407) · her yerde ي→ى (-9869) · ة→ه (-1771)
//   وا→و (-2856) · baştaki ل→ال (-13584) · ءا→ا (+9 ama 15 kelime KAYBETTİRİYOR)
//
// SİLİNMEMESİ GEREKENLER: U+06E5, U+06E6, U+06DE, U+06E9 — sözlüğün KENDİ
// anahtarlarında geçiyorlar (294/153/64/11 kayıt). Temizliğe eklenirlerse
// hâlihazırda tutan eşleşmeler bozulur.
//
// Toplam eşleşme: %79,5 → %84,0
function normalize(k) {
  k = k.replace(/[\u0610-\u061A\u064B-\u065F\u0640\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED\u08D1\u08D2\u08D5\u08D6\u08D7\u08D9\u08DE]/g, "")
  k = k.replace(/[\u0671\u0622\u0623\u0625]/g, "\u0627")
  k = k.replace(/^\u0627\u0644/, "\u0644")
  k = k.trim()
  return k.replace(/\u064A$/, "\u0649")   // kelime sonu ي → ى
}

// <input type="color"> YALNIZ #rrggbb kabul eder; başka bir biçim (#fff, rgb(),
// isimli renk) verilirse sessizce siyaha düşer ve kutu yanlış renk gösterir.
function hexGuvenli(renk, yedek = "#000000") {
  const s = String(renk || "").trim()
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s
  if (/^#[0-9a-fA-F]{3}$/.test(s)) return "#" + [...s.slice(1)].map(c => c + c).join("")
  return yedek
}

function dakikaFormatla(saniye) {
  const saat   = Math.floor(saniye / 3600)
  const dakika = Math.floor((saniye % 3600) / 60)
  if (saat === 0 && dakika === 0) return "1 dk'dan az"
  return `${saat > 0 ? saat + " sa " : ""}${dakika > 0 ? dakika + " dk" : ""}`.trim()
}

function bugunAnahtari() {
  const now = new Date()
  return `vukuf-sure-kuran-${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`
}

// x/y: eski tahmin (ölçümden önceki ilk kare); ax/ay: DOKUNULAN NOKTANIN KENDİSİ —
// baloncuklar (AyetPopup, KelimePopup) kendi boylarını ölçüp buna göre altına/üstüne
// yerleşiyor (data/hooks/useEkranIcinde.js).
// Hıfz: perde AÇILMADAN yalnız DİNLENEN perdeli kelime — ipucu kelime başına bir kez sayılsın
const HIFZ_DINLENDI = "hifz-dinlendi"

// 16 Kasım 2026 — dokunulan kelimenin / âyet rozetinin / sûre başlığının kutusu (ust, alt):
// baloncuk kelimenin bir üst satırına yerleşir (useEkranIcinde). Kelime sarmalayıcısı
// `display: contents` olduğundan boyu sıfırdır → ilk çocuğu ölçülür.
function dokunulanKutu(e) {
  try {
    let el = e?.target?.closest?.('[data-kelime], [data-sure][data-ayet], [data-sure-baslik]') || e?.target
    for (let i = 0; i < 4 && el; i++) {
      const r = el.getBoundingClientRect()
      if (r.width > 0 || r.height > 0) return r.height < window.innerHeight * 0.5 ? { ust: r.top, alt: r.bottom } : null
      el = el.firstElementChild
    }
  } catch { /* yoksay */ }
  return null
}

// Kelime penceresinin verisi (tıklama ve üzerine gelme ortak kullanır)
function kelimePopupVerisi(kelime, sure, ayet, konum) {
    const ham = kelime.id ? kelimeAnlamAl(kelime.id) : null
    const yerAnlami = Array.isArray(ham)
      ? ham.filter(Boolean).map(String)
      : (ham ? [String(ham)] : null)
    const lugatSonuc = yerAnlami && yerAnlami.length ? null : lugat(kelime.arabic)
    // OKUNUŞ ANLAMDAN BAĞIMSIZ ARANIR. Önceden okunuş yalnız `lugatSonuc`tan
    // okunuyordu; o da SADECE konum anlamı bulunamadığında dolduruluyor. Konum
    // anlamı %100'e çıktığından `lugatSonuc` artık hep null kalıyor ve baloncukta
    // okunuş satırı HİÇ görünmüyordu. Sözlük ayrıca sorulur: okunuş kelimenin
    // biçimine bağlı, anlamın nereden geldiğiyle ilgisi yok.
    const okunusKaydi = lugatSonuc || lugat(kelime.arabic)
    // BİRLEŞİK KELİME: quran.com'un tek kelime saydığı yeri biz iki kelimeye
    // bölmüşsek (174 yer, ör. "يَا" + "بَنٖي"), baloncuk bunları TEK BİRİM
    // göstermeli. Aksi hâlde iki ayrı kelimede aynı anlam çıkıyor ve kelime
    // kelime ilerlerken tekrar/atlama hissi veriyor.
    const grup = kelime.id ? kelimeGrup[kelime.id] : null
    const uyeler = grup?.uyeler || null
    // Öbek yalnız grup DEĞİLSE bakılır (bir kelime ikisine birden girmesin).
    const obek = (!grup && kelime.id) ? kelimeObek[kelime.id] : null
    const position = kelime.id ? parseInt(kelime.id.split(":")[2]) : 0
    return {
      tip: "kelime",
      kelime: {
        // KELİME KİMLİĞİ — baloncuk WBW ses dosyasını bununla buluyor
        // (kelime-mapping: bizim id → quran.com sırası). Eskiden buraya
        // KONMUYORDU, dolayısıyla eşleme tablosu yalnız grup üyelerinde
        // devreye giriyor, tek kelimelerde ham `position`a düşülüyordu —
        // bölünmenin ayrıştığı âyetlerde yanlış kelime çalıyordu.
        id:       kelime.id,
        ham:      grup?.ar || kelime.arabic,
        // Baloncuk ve kelime kelime ilerleme bunu kullanır: grup üyeleri tek
        // adım sayılır, ikinci üyeye ayrıca durulmaz.
        grupUyeleri: uyeler,
        okunus:   okunusKaydi?.okunuş || "",
        // Baloncuk bunu "bu anlam şu kelimelerin tamamına ait" diye söyler;
        // kullanıcı aynı anlamı iki kelimede görünce kusur sanmasın.
        obek:     obek ? { uyeSayisi: obek.uyeler.length, ar: obek.ar } : null,
        anlamlar: (yerAnlami && yerAnlami.length) ? yerAnlami : (lugatSonuc?.anlamlar || []),
        position,
      },
      sureNo: sure.id,
      ayetNo: ayet.no,
      konum,
    }
}

function popupKonum(e) {
  const x = Math.min(e.clientX, window.innerWidth - 310)
  const y = e.clientY + 12 + 220 > window.innerHeight
    ? e.clientY - 200
    : e.clientY + 12
  return { x, y, ax: e.clientX, ay: e.clientY, ...(dokunulanKutu(e) || {}) }
}

// ── ELİFSİZ YEDEK İNDEKS ───────────────────────────────────────────────────
// Sözlük OSMANÎ imlâda: uzun â'yı elifsiz yazıp üstüne küçük elif koyuyor.
// normalize o küçük elifi (U+0670) sildiği için sözlük anahtarı elifsiz kalıyor,
// bizim metinde ise tam elif var — aynı kelime iki farklı biçimde:
//     لكتاب ↔ لكتب · لعالمين ↔ لعلمين · جنات ↔ جنت · خالدين ↔ خلدين
// Çözüm: tam eşleşme tutmazsa elifsiz biçimle BİR KEZ daha ara.
// ÖLÇÜLDÜ (lugat_denetim.py): 4142 kelime kurtuluyor, oran %84,0 → %89,3.
//
// GÜVENLİK: elif düşürmek iki farklı kelimeyi aynı biçime indirebilir. Sözlükte
// 722 böyle çakışma var ve bunlar indekse HİÇ ALINMIYOR — o kelimelerde (852 yer)
// anlam gösterilmez. Yanlış anlam göstermektense boş bırakmak evlâdır; nitekim
// "kelimeyi sonrakiyle birleştir" denemesi ölçülünce 17 eşleşmenin çoğunun
// tesadüfi ve YANLIŞ olduğu görülmüş ve o fikir bu yüzden uygulanmamıştı.
const elifsiz = (t) => (t ? t.slice(0, 1) + t.slice(1).replace(/\u0627/g, "") : t)

// Lügat gelince ilk aramada bir kez kurulur (eskiden modül yüklenirken kuruluyordu)
let ELIFSIZ_YEDEK = null
function elifsizYedek() {
  if (ELIFSIZ_YEDEK || !kelimeVeriHazir()) return ELIFSIZ_YEDEK
  const grup = new Map()
  for (const anah of arapcaLugatAnahtarlari()) {
    const e = elifsiz(anah)
    grup.set(e, grup.has(e) ? null : anah)   // ikinci kez görülen biçim → çakışma
  }
  const m = new Map()
  for (const [e, anah] of grup) if (anah) m.set(e, anah)
  ELIFSIZ_YEDEK = m
  return m
}
kelimeVeriYukle()

// ── Lugat arama
function lugat(kelimeHam) {
  const temiz = normalize(kelimeHam)
  const tam = arapcaLugatAl(temiz)
  if (tam) return tam
  const yedek = elifsizYedek()
  const hedef = yedek ? yedek.get(elifsiz(temiz)) : null
  return hedef ? arapcaLugatAl(hedef) : null
}
/* MEAL PENCERESİ BOYUTU kaydırıcısı — AYRI BİLEŞEN, bilerek: izleme ayarlarına
   abone olan bu küçük parça; KuranOkuma'nın kendisi abone olsaydı meal penceresi
   her sürüklendiğinde bütün okuma ekranı yeniden çizilirdi. */
function MealOlcekAyari({ theme, etiketStil }) {
  const [ayar, guncelle] = useIzlemeAyar()
  const olcek = ayar.meal.olcek || 1
  return (
    <div>
      <div style={{ ...etiketStil, display: "flex", justifyContent: "space-between" }}>
        <span>Meal penceresi</span>
        <span style={{ color: theme.accent, fontWeight: "bold" }}>{Math.round(olcek * 100)}%</span>
      </div>
      <input
        type="range" min="0.85" max="1.6" step="0.05"
        value={olcek}
        aria-label="Meal penceresi boyutu"
        onChange={e => guncelle("meal", { olcek: parseFloat(e.target.value) })}
        style={{ width: "100%", accentColor: theme.accent }}
      />
    </div>
  )
}

function AyarToggle({ etiket, aktif, onToggle, theme, isMobile, barUiOlcegi }) {
  return (
    <div onClick={onToggle} role="button" aria-pressed={aktif} style={{
      width: "100%", padding: "7px 10px", borderRadius: "8px",
      fontSize: `${Math.round((isMobile ? 12 : 13) * barUiOlcegi)}px`,
      color: theme.text,
      cursor: "pointer", display: "flex", alignItems: "center",
      justifyContent: "space-between", gap: "12px", marginBottom: "3px",
    }}>
      <span>{etiket}</span>
      <IosSwitch acik={aktif} theme={theme} boyut={0.8} />
    </div>
  )
}

// Sade modda gösterilip gizlenebilen bar öğeleri (Sade Mod İçerikleri bölümü + gizleme mantığı)
// Videoda gösterilecek AZAMİ âyet sayısı (Bakara gibi uzun sûreler için sınır)
const VIDEO_AZAMI_AYET = 25

const SADE_BILGI = new Set(["okumaZamani", "sureBilgisi", "cuzBilgisi", "hizbBilgisi"])
const SADE_OGELERI = [
  { key: "sureMenu",    label: "Sûre Menüsü" },
  { key: "kayit",       label: "Kayıt Menüsü" },
  { key: "sayfaGit",    label: "Sayfaya Gitme" },
  { key: "tekrar",      label: "Tekrar (Döngü)" },
  { key: "yaziTipi",    label: "Yazı Tipi" },
  { key: "otoOynat",    label: "Otomatik Oynatma" },
  { key: "tema",        label: "Tema Paneli" },
  { key: "okumaZamani", label: "Okuma Zamanı" },
  { key: "sureBilgisi", label: "Sûre Bilgisi" },
  { key: "cuzBilgisi",  label: "Cüz Bilgisi" },
  { key: "hizbBilgisi", label: "Hizb Bilgisi" },
  { key: "bilgi",       label: "Bilgi (İşaretler)" },
  { key: "gorsel",      label: "Âyet Tasarımı" },
  { key: "paylas",      label: "Paylaş" },
  { key: "hifz",        label: "Hıfz Modu" },
  { key: "inceleme",    label: "İnceleme" },          // 19 Aralık 2026
  { key: "bolum",       label: "Odak Modu" },        // 20 Aralık 2026
  { key: "sadeMod",     label: "Sade Mod Düğmesi" },   // 3 Kasım 2026
]

// Alt bardaki SIRALANABİLİR butonlar (varsayılan sıra). Geri tuşu ve sağdaki
// sade/tema/ayarlar kümesi sabittir.
const SIRALANABILIR = [
  { key: "geri",        label: "Geri",               Ikon: GeriIkonu, taraf: "sol" },
  { key: "sureMenu",    label: "Sûre Menüsü",        Ikon: Menu,      taraf: "sol" },
  { key: "kayit",       label: "Kayıt",              Ikon: Bookmark,  taraf: "sol" },
  { key: "sayfaGit",    label: "Sayfaya Gitme",      Ikon: BookOpen,  taraf: "sol" },
  { key: "tekrar",      label: "Tekrar (Döngü)",     Ikon: Repeat,    taraf: "sol" },
  { key: "bilgi",       label: "Bilgi (İşaretler)",  Ikon: Gem,  taraf: "sol" },
  { key: "gorsel",      label: "Âyet Tasarımı",      Ikon: ImagePlay, taraf: "sol" },
  { key: "paylas",      label: "Paylaş",             Ikon: Share2,    taraf: "sol" },
  { key: "hifz",        label: "Hıfz Modu",          Ikon: Brain,     taraf: "sol" },
  { key: "inceleme",    label: "İnceleme",           Ikon: ScanSearch, taraf: "sol" },
  { key: "bolum",       label: "Odak Modu",          Ikon: GalleryHorizontal, taraf: "sol" },
  { key: "yaziTipi",    label: "Yazı Tipi",          Ikon: Feather,   taraf: "sol" },
  { key: "otoOynat",    label: "Otomatik Kaydırma",  Ikon: Play,      taraf: "sol" },
  { key: "sadeMod",     label: "Sade Mod",           Ikon: Circle,    taraf: "sag" },
  { key: "tema",        label: "Tema Paneli",        Ikon: Palette,   taraf: "sag" },
  { key: "ayarlar",     label: "Ayarlar",            Ikon: Settings,  taraf: "sag" },
  { key: "okumaZamani", label: "Okuma Zamanı",       Ikon: Clock,     taraf: "sag" },
  { key: "sureBilgisi", label: "Sûre Bilgisi",       Ikon: Layers,    taraf: "sag" },
  { key: "cuzHizb",     label: "Cüz / Hizb Bilgisi", Ikon: BookOpen,  taraf: "sag" },
]
const VARSAYILAN_SIRA = SIRALANABILIR.map(o => o.key)
const SIRA_BILGI = Object.fromEntries(SIRALANABILIR.map(o => [o.key, o]))
const VARSAYILAN_TARAF = Object.fromEntries(SIRALANABILIR.map(o => [o.key, o.taraf]))

// Sürüklenebilir sıra satırı — ana menüdeki (Kütüphane) davranışın aynısı: 6 noktalı
// tutamaktan sürüklenir. Sağda öğenin SOLA mı SAĞA mı yaslanacağı seçilir.
function SiraSatiri({ k, taraf, onTaraf, theme, isMobile }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: k })
  const o = SIRA_BILGI[k]
  if (!o) return null
  const Ikon = o.Ikon
  const yasBtn = (deger, Simge) => (
    <button
      // Bu düğmeler sürüklemeyi BAŞLATMASIN (satırın tamamı sürükleme tutamağı)
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onClick={(e) => { e.stopPropagation(); onTaraf(k, deger) }}
      title={deger === "sol" ? "Sola yasla" : "Sağa yasla"}
      style={{
        display: "flex", alignItems: "center", padding: "4px",
        borderRadius: "5px", cursor: "pointer",
        border: `1px solid ${taraf === deger ? theme.accent : theme.border}`,
        background: taraf === deger ? `${theme.accent}1e` : "transparent",
        color: taraf === deger ? theme.accent : theme.textSecondary, ...secimCerceve(theme, taraf === deger),
}}
    ><SecimSusu sec={taraf === deger} theme={theme} dal={false} /><Simge size={12} /></button>
  )
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={{
        transform: CSS.Transform.toString(transform), transition,
        display: "flex", alignItems: "center", gap: "8px",
        padding: "7px 8px", borderRadius: "8px",
        background: theme.background,
        border: `1px solid ${isDragging ? theme.accent : theme.border}`,
        boxShadow: isDragging ? "0 6px 18px rgba(0,0,0,0.25)" : "none",
        marginBottom: "5px", position: "relative", zIndex: isDragging ? 5 : 1,
        // Satırın TAMAMI tutamak; yazı seçilmesin ki sürükleme kesilmesin
        cursor: isDragging ? "grabbing" : "grab",
        touchAction: "none",
        userSelect: "none", WebkitUserSelect: "none", msUserSelect: "none",
        WebkitTouchCallout: "none", WebkitTapHighlightColor: "transparent",
      }}
    >
      <span style={{ color: theme.textSecondary, display: "flex", flexShrink: 0 }}>
        <GripVertical size={16} />
      </span>
      <Ikon size={15} color={theme.accent} style={{ flexShrink: 0 }} />
      <span style={{
        flex: 1, minWidth: 0, color: theme.text,
        fontSize: isMobile ? "12px" : "13px",
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
      }}>{o.label}</span>
      <span style={{ display: "flex", gap: "3px", flexShrink: 0 }}>
        {yasBtn("sol", AlignLeft)}
        {yasBtn("sag", AlignRight)}
      </span>
    </div>
  )
}

// ── BİLGİ PANELİ İÇERİĞİ ──────────────────────────────────────────────────────
// Renkler MushafKelime'deki çizim renkleriyle BİREBİR aynı tutulmalı (VAKIF_RENK / TECVID_ISARET).
//
// ÖRNEK ÂYETLER ARTIK ELLE YAZILMIYOR — MUSHAFTAN TARANIYOR (bkz. isaretOrnekleri).
// Eskiden her satırda `ornek: "Bakara 41"` gibi elle girilmiş bir metin vardı ve
// Kasr/Medd satırlarında örneğin yanına elle yazılmış Arapça kelime de konuyordu.
// O kelimeler YANLIŞ KOD NOKTALARIYLA yazılmıştı (U+06DF / U+06EB), oysa bu veride
// kasr ve medd U+08D1 / U+08D2'dir; sonuç ekranda "tofu" kutusuydu — karşılaşılan hata buydu. Elle girilen referans, veri değiştiğinde de sessizce eskiyor.
// Bunun yerine her satıra bir `kod` (Unicode kod noktası) veriliyor; panel açılınca
// mushafın tamamı bir kez taranıp o kodun GERÇEKTEN geçtiği âyetler bulunuyor.
// Böylece: yanlış referans imkânsız, kelime doğru kodlarla ve mushaf fontuyla çizilir,
// veride hiç geçmeyen bir işaret için de hiç örnek gösterilmez.
// `ornek` alanı YEDEKTİR (veri henüz yüklenmemişse ya da işaret taramada
// bulunamazsa) ve artık serbest metin değil [sûreNo, âyetNo] çiftleridir — böylece
// yedek örnek de tıklanabilir bir köprü olarak çizilir, sûre adı veriden okunur.
const BILGI_BOLUMLERI = [
  {
    baslik: "Sayfa İşaretleri",
    satirlar: [
      { secde: true, kod: "secde", renk: "#2e7d4f", ad: "Secde âyeti", aciklama: "Okunduğunda tilâvet secdesi gerekir. Kur'ân'da 14 yerdedir; sayfa kenarında bu rozetle gösterilir.", ornek: [[7, 206]] },
      { blok: "الجزء", ad: "Cüz başlangıcı", aciklama: "Kur'ân 30 cüze bölünmüştür. Yeni cüzün başladığı sayfada, cüz numarasıyla birlikte çıkar." },
      { rozet: true, ad: "Âyet sonu rozeti", aciklama: "Âyetin bittiği yeri ve numarasını gösterir. Durak işareti değildir; nefes almak burada câizdir." },
    ],
  },
  {
    // KAYNAK: kuran-mushaf.json tamamı tarandı (isaret_dok.py). Buradaki her satır
    // veride GERÇEKTEN geçen bir işarettir; parantezdeki sayı sıklığıdır. Hiç geçmeyen
    // işaretler (قلى, yuvarlak/dikdörtgen sıfır, قصر, مد) bilerek listelenmiyor —
    // okuyucuya mushafta hiç görmeyeceği bir işareti öğretmenin anlamı yok.
    // Hüküm ağırlığı renkle sezdirilir: kırmızı = en bağlayıcı.
    // Renkler MushafKelime'deki VAKIF_RENK tablosuyla BİREBİR aynıdır (tek kaynak).
    baslik: "Vakıf (Durak) İşaretleri",
    satirlar: [
      { sembol: "م",  kod: 0x06D8, renk: "#e74c3c", ad: "Vakf-ı lâzım",        aciklama: "DURMAK VÂCİPTİR. Geçilirse mânâ bozulur, hatta bozuk mânâ doğar." },
      { sembol: "لا", kod: 0x06D9, renk: "#e67e22", ad: "Lâ vakfe",            aciklama: "BURADA DURULMAZ. Yanlışlıkla durulduysa geri alıp önceki kelimeden tekrarlanır. Âyet sonundaysa durmak câizdir." },
      { sembol: "ط",  kod: 0x0615, renk: "#e67e22", ad: "Vakf-ı mutlak",       aciklama: "Durmak evlâdır; mânâ burada tamamlanır. Bu mushafta en sık görülen duraktır." },
      { sembol: "ج",  kod: 0x06DA, renk: "#f39c12", ad: "Vakf-ı câiz",         aciklama: "Durmak da geçmek de eşit derecede câizdir." },
      { sembol: "ص",  kod: 0x08D5, renk: "#2ecc71", ad: "Vakf-ı murahhas",     aciklama: "Mânâ tamam değildir; sırf nefes yetmediği için durmaya ruhsat verilmiştir. Geçmek evlâdır." },
      { sembol: "ز",  kod: 0x0617, renk: "#d4ac0d", ad: "Vakf-ı mücevvez",     aciklama: "Durmak câizdir fakat GEÇMEK evlâdır.", ornek: [[2, 41]] },
      { sembol: "ق",  kod: 0x08D7, renk: "#3498db", ad: "Kîle aleyhi'l-vakf",  aciklama: "\"Burada durulur\" denmiştir; tercih edilen ise geçmektir." },
      { sembol: "قف", kod: 0x08DE, renk: "#3498db", ad: "Kıf (dur)",           aciklama: "Okuyanın geçip gideceği sanılan yerde \"dur\" uyarısıdır." },
      { sembol: "صلى", kod: 0x06D6, renk: "#95a5a6", ad: "el-Vaslu evlâ",      aciklama: "Geçmek (vasl) daha iyidir; durmak da câizdir.", ornek: [[18, 58]] },
      { sembol: "مع", kod: 0x06DB, renk: "#9b59b6", ad: "Muânaka (sarmaşık)",  aciklama: "Daima ÇİFT gelir. İki noktadan YALNIZ BİRİNDE durulur; ikisinde birden durmak da hiçbirinde durmamak da doğru değildir." },
      { sembol: "ع",  kod: 0x08D6, renk: "#95a5a6", ad: "Rukû' sonu",          aciklama: "Durak hükmü değildir. Konu bütünlüğü olan bölümün (rukû) bittiğini gösterir; namazda okumayı burada bitirmek uygundur." },
    ],
  },
  {
    // Bu simgeleri font değil UYGULAMA çizer (MushafKelime → TECVID_ISARET),
    // çünkü fontlar bir kısmını yanlış glife düşürüyor.
    baslik: "Tecvid / Kıraat İşaretleri",
    satirlar: [
      { sembol: "س", kod: 0x06DC, renk: "#1abc9c", ad: "Sekte",                aciklama: "Nefes ALMADAN kısa bir duruş. Hafs rivâyetinde tam dört yerdedir.", ornek: [[18, 1], [36, 52], [75, 27], [83, 14]] },
      { sembol: "س", kod: 0x06E3, renk: "#c0392b", ad: "Kıraat farkı: sîn",    aciklama: "Harfin ALTINDA. Kelimenin sîn ile de okunabileceğini gösterir.", ornek: [[2, 245], [7, 69]] },
      { sembol: "○", kod: 0x06EB, renk: "#16a085", ad: "İşmâm",                aciklama: "Ses çıkarmadan, yalnız dudakları ötre şeklinde yumarak harekeyi göstermek. Kulak duymaz, göz görür.", ornek: [[12, 11]] },
      { sembol: "م", kod: 0x06ED, renk: "#2980b9", ad: "İdgâm-ı mütecâniseyn", aciklama: "Mahreçleri aynı, sıfatları ayrı iki harften birincisinin ikincisine katılması. Burada bâ, mîm'e idgâm olur.", ornek: [[11, 42]] },
      { sembol: "◆", kod: "imale", renk: "#8e44ad", ad: "İmâle",               aciklama: "Elifi \"e\" sesine meylettirerek okumak. Hafs rivâyetinde TEK bir yerdedir.", ornek: [[11, 41]] },
      { sembol: "●", kod: 0x06EC, renk: "#7f8c8d", ad: "Teshîl",               aciklama: "Harfin üstünde içi dolu küçük daire. İki hemzeden ikincisini hemze ile elif arası bir sesle, kolaylaştırarak okumak. Bu işareti fontun kendisi çizer, renklendirilmez.", ornek: [[41, 44]] },
    ],
  },
  {
    baslik: "Özel Okuyuş İşaretleri",
    satirlar: [
      { sembol: "ن", kod: 0x08D9, renk: "#c0392b", ad: "Nûn-i sağîre", aciklama: "Küçük nûn. Yalnız geçerek okunduğunda (vasl) telaffuz edilen ince nûn; durulursa okunmaz." },
      // U+08D1 / U+08D2 — anlamları MUSHAFTAN doğrulandı (Bakara 5, 14, 16, 27, 39, 40).
      // Bir ara "zâid harf / okunmayan harf" diye açıklanmışlardı; YANLIŞTI.
      // Unicode adları (daire / noktalı daire) bu veride yanıltıcı: kasr ve medd'dirler.
      // Örnek kelimeler artık ELLE YAZILMIYOR: eskiden buraya yazılan اُو۟لٰٓئِكَ / مُسْتَهْزِؤُ۫نَ
      // yanlış kodlarla (U+06DF, U+06EB) girilmişti ve ekranda boş kutu çiziliyordu.
      { sembol: "قصر", kod: 0x08D1, renk: "#c0392b", ad: "Kasr", aciklama: "Uzatmadan, KISA okuma. Harfin altında sade daire ile gösterilir.", ornek: [[2, 5], [2, 16], [2, 27], [2, 39]] },
      { sembol: "مد",  kod: 0x08D2, renk: "#c0392b", ad: "Medd", aciklama: "UZATARAK okuma. Harfin altında içi noktalı daire ile gösterilir.", ornek: [[2, 14], [2, 40]] },
    ],
  },
]

// ── ÖRNEK ÂYETLERİ MUSHAFTAN BUL ──────────────────────────────────────────────
// Panel açılınca BİR KEZ çalışır (sonucu önbelleğe alınır). Kaynak `sayfaMap`:
// sayfayı çizen yapının ta kendisi, yani burada bulduğumuz şey ekranda gerçekten
// görünen şeydir. Elle yazılmış referans yok → yanlış örnek de olamaz; veride hiç
// geçmeyen bir işaret için hiç örnek çıkmaz (sessizce yanlış bilgi vermek yerine).
// BİR İŞARET İÇİN EN ÇOK 5 ÖRNEK. Önce "ilk 24 yer · toplam N" yazılıyordu; toplam
// sayı okuyucuya bir şey katmıyor, uzun liste de paneli şişiriyordu. Beş örnek bir
// işareti tanımaya yeter. TEK İSTİSNA secde: 14 âyetin hepsi buradan kontrol
// edilebilsin diye tam liste verilir.
const ORNEK_SINIR = 5
const TAM_LISTE = new Set(["secde"])
const ILGILI_KODLAR = new Set(
  BILGI_BOLUMLERI.flatMap(b => b.satirlar.map(s => s.kod)).filter(k => typeof k === "number")
)
// Ön eleme: kelimelerin büyük çoğunluğunda bu işaretlerden hiçbiri yok. Her kelimenin
// her harfini tek tek dolaşmak yerine önce tek bir regex testi yapılıyor — tarama
// süresi ölçümde 53 ms'den 19 ms'ye indi (54 bin kelime, masaüstü Chromium).
const ILGILI_RE = new RegExp("[" + [...ILGILI_KODLAR].map(cp => "\\u" + cp.toString(16).padStart(4, "0")).join("") + "]")

// Örnekte gösterilecek kelime: tecvid ve özel-okuyuş işaretleri ÇIKARILIR.
// Sebep dosyanın başındaki nottur — U+08D1/08D2/08D9'un Unicode glifi gerçek bir
// dairedir, sayfada bunları uygulama kendi etiketiyle (قصر/مد/ن) çiziyor. Panelde
// o overlay düzeneği yok; işaret metinde bırakılırsa ya daire ya boş kutu çıkar.
function ornekKelimeMetni(kel) {
  try {
    const { metin } = tecvidAyikla(kel)
    return ozelOkuyusAyikla(metin).metin.replace(/\s+/g, " ").trim()
  } catch { return "" }
}

function isaretOrnekleriTara(sayfaMap) {
  const bulgu = new Map()
  if (!sayfaMap || !sayfaMap.size) return bulgu
  const ekle = (anahtar, sureId, sureAd, ayetNo, kel) => {
    let k = bulgu.get(anahtar)
    if (!k) { k = { yerler: [], gorulen: new Set(), sinir: TAM_LISTE.has(anahtar) ? Infinity : ORNEK_SINIR }; bulgu.set(anahtar, k) }
    if (k.yerler.length >= k.sinir) return  // kota doldu — `gorulen` de büyümesin
    const im = `${sureId}:${ayetNo}`
    if (k.gorulen.has(im)) return           // aynı âyette birden çok geçerse tek say
    k.gorulen.add(im)
    k.yerler.push({ sureId, sureAd, ayetNo, kelime: ornekKelimeMetni(kel) })
  }
  for (const elemanlar of sayfaMap.values()) {
    for (const el of elemanlar) {
      if (el.tip !== "kelime" || !el.kelime) continue
      const sureId = el.sure?.id
      const sureAd = el.sure?.isim
      const ayetNo = Number(el.ayet?.no)
      if (!sureId || !ayetNo) continue
      const kel = el.kelime
      if (kel.secde) ekle("secde", sureId, sureAd, ayetNo, kel)
      // İmâle kuralı MushafKelime'de: yalnız Hûd 11:41. Karakterden değil kelimeden
      // anlaşıldığı için burada da aynı fonksiyona soruyoruz (ikinci kopya yazmadan).
      if (sureId === 11 && ayetNo === 41) {
        try {
          if (tecvidAyikla(kel).tecvidler.some(t => t.sembol === "◆")) ekle("imale", sureId, sureAd, ayetNo, kel)
        } catch { /* yoksay */ }
      }
      const metin = String(kel.arabic || "")
      if (ILGILI_RE.test(metin)) {
        for (const c of metin) {
          const cp = c.codePointAt(0)
          if (ILGILI_KODLAR.has(cp)) ekle(cp, sureId, sureAd, ayetNo, kel)
        }
      }
      // Vakıf bazı kayıtlarda metnin içinde değil ayrı alanda (harf olarak) duruyor.
      const vkod = kel.vakif && VAKIF_HARF_KOD[kel.vakif]
      if (vkod && ILGILI_KODLAR.has(vkod)) ekle(vkod, sureId, sureAd, ayetNo, kel)
    }
  }
  return bulgu
}

// Bir satırın örnek âyet bloğu: ilk örnek her zaman görünür, geri kalanı "▾ N âyet"
// düğmesiyle AÇILIR. Her örnek tıklanabilir köprüdür — veriden gelen de, yedekten
// gelen de (yedek artık [sûreNo, âyetNo] çifti olduğu için köprü kurulabiliyor;
// serbest metinken "el-Vaslu evlâ" satırında köprü kurulamıyordu).
function OrnekAyetler({ bulgu, yedek, theme, isMobile, arapcaFont, git, sureAdi }) {
  const [acik, setAcik] = useState(false)
  const boyut = isMobile ? "10px" : "11px"
  const yerler = (bulgu && bulgu.yerler.length)
    ? bulgu.yerler
    : (yedek || []).map(([sureId, ayetNo]) => ({ sureId, ayetNo, sureAd: sureAdi(sureId), kelime: "" }))
  if (!yerler.length) return null
  const bag = (y, anahtar) => (
    <button
      key={anahtar}
      onClick={() => git(y.sureId, y.ayetNo)}
      title={`${y.sureAd} sûresi ${y.ayetNo}. âyete git`}
      style={{
        background: "none", border: "none", padding: 0, margin: 0,
        font: "inherit", fontSize: boyut, color: theme.accent, cursor: "pointer",
        textDecoration: "underline", textUnderlineOffset: "2px",
        textDecorationColor: `${theme.accent}80`,
      }}
    >{y.sureAd} {y.ayetNo}</button>
  )
  const ilk = yerler[0]
  const kalanlar = yerler.slice(1)

  return (
    <span style={{ display: "block", marginTop: "3px", fontSize: boyut, lineHeight: 1.5 }}>
      <span style={{ color: theme.textSecondary, opacity: 0.9 }}>Örnek Âyet: </span>
      {bag(ilk, "ilk")}
      {ilk.kelime && (
        <span style={{
          fontFamily: arapcaFont, direction: "rtl", unicodeBidi: "isolate",
          color: theme.text, fontSize: isMobile ? "14px" : "15px",
          marginInlineStart: "6px", verticalAlign: "middle",
        }}>{ilk.kelime}</span>
      )}
      {kalanlar.length > 0 && (
        <>
          <button
            onClick={() => setAcik(a => !a)}
            style={{
              background: "none", border: "none", padding: "0 0 0 6px", margin: 0,
              font: "inherit", fontSize: boyut, color: theme.textSecondary,
              cursor: "pointer", opacity: 0.9,
            }}
          >{acik ? "▴" : "▾"} {yerler.length} âyet</button>
          {acik && (
            <span style={{
              display: "flex", flexWrap: "wrap", gap: "4px 12px",
              marginTop: "4px", paddingInlineStart: "8px",
              borderInlineStart: `2px solid ${theme.accent}33`,
            }}>
              {kalanlar.map((y, i) => bag(y, i))}
            </span>
          )}
        </>
      )}
    </span>
  )
}

// Ayete odaklanırken kaydırma çıpası:
//  - data-ayet ayet-sonu ROZETİNDE (ayet numarası). Ayetin BAŞI = önceki ayet
//    rozetinin bir sonraki kardeşi (ilk kelime). Onu üste hizalarsak ayet başı
//    en üstte olur; ayet yeni satırdaysa o satır, aynı satırdaysa önceki ayetin
//    bitişiyle birlikte üstte gelir.
//  - Ayet 1 / sayfanın ilk ayeti → sûre başlığı ya da sayfa bloğu başı.
function odakKaydirElemani(el, sureId, ayetNo, hedefEl) {
  const sayfaEl = hedefEl.closest("[data-index]")
  // Ayet 1 → sûre başlığı (yoksa sayfa başı)
  if (!ayetNo || ayetNo <= 1) {
    const baslik = el.querySelector(`[data-sure-baslik="${sureId}"]`)
    if (baslik && (!sayfaEl || baslik.closest("[data-index]") === sayfaEl)) return baslik
    return sayfaEl || hedefEl
  }
  // Önceki ayet AYNI sayfada ise: ayetin ilk kelimesi = önceki rozetin sonraki kardeşi
  const onceki = el.querySelector(`[data-sure="${sureId}"][data-ayet="${ayetNo - 1}"]`)
  if (onceki && sayfaEl && onceki.closest("[data-index]") === sayfaEl) {
    let ilk = onceki.nextElementSibling
    // Kelime, display:contents SARMALAYICI (data-kelime) içinde → getBoundingClientRect boş
    // döner. Gerçek KUTULU kelime elemanını (içteki çocuk) al ki hizalama doğru olsun.
    if (ilk && ilk.getAttribute && ilk.getAttribute("data-kelime") != null) ilk = ilk.firstElementChild || ilk
    if (ilk) return ilk
  }
  // Önceki ayet farklı sayfada / yok → ayet bu sayfanın BAŞINDA başlıyor → sayfa başı
  return sayfaEl || hedefEl
}

// ════════════════════════════════════════════════════════════════
// SAYFA BLOK — akış modeli (react-virtual YOK). Sayfa görünüme YAKLAŞINCA gerçek içeriği
// render eder ve bir daha KALDIRMAZ → sayfa sınırlarında yeniden-render/göz kırpma olmaz.
// Sayfalar normal akışta olduğu için tarayıcının doğal scroll-anchoring'i konumu sabit tutar
// (sıçrama yok) ve her sayfa DOM'da (yer tutucu) olduğundan gidişler anındadır.
// ════════════════════════════════════════════════════════════════
const NOOP_OLCUM = () => {}
// Sayfa bloğu: içerik iki yoldan mount edilir → (1) IntersectionObserver (yavaş/normal kaydırma),
// (2) `zorla` — üst bileşenin SCROLL konumundan hesapladığı pencere. iOS'ta momentum (fling)
// kaydırması sırasında IO geri-çağrıları kısılıyor → sayfa görünüme mount OLMADAN giriyordu
// (boş kare) sonra dolup sıçrıyordu. Scroll dinleyicisi momentum'da da tetiklendiği için `zorla`
// pencresi sayfaları görünüme GİRMEDEN ÖNCE mount eder → boş kare yok, sıçrama yok.
function SayfaBlok({ minHeight, margin, gorunur0 = false, zorla = false, uzak = false, cocuk, scrollRef }) {
  const ref = useRef(null)
  const [ioGor, setIoGor] = useState(gorunur0)
  const goster = ioGor || zorla
  useEffect(() => {
    if (ioGor) return
    const el = ref.current
    if (!el) return
    // ÖNEMLİ: root = SCROLL KONTEYNERİ (varsayılan viewport DEĞİL). IO burada yalnız yedek
    // tetikleyici; asıl mount `zorla` (scroll-penceresi) ile önden yapılıyor.
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setIoGor(true); io.disconnect() } },
      { root: (scrollRef && scrollRef.current) || null, rootMargin: margin }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ioGor, margin])

  // NOT: scrollTop TELAFİSİ KALDIRILDI. iOS'ta momentum (fling) sırasında programatik scrollTop
  // yazımı fling'i ANINDA durduruyordu ("sıçrayıp duruyor"). Onun yerine konumu tarayıcının DOĞAL
  // scroll-anchoring'i tutuyor (konteynerde overflowAnchor:auto) — compositor'da çalışır, momentum'u
  // kesmez. Scroll-penceresi sayfaları önden mount ettiği için anchoring'in tutunacağı gerçek içerik
  // hazır olur (boş kare yok).
  // ── YAN ÇEVİRME MALİYETİ: UZAK SAYFALARDA YERLEŞİMİ ATLA ──────────────────
  // Ekran döndüğünde iOS, mount edilmiş BÜTÜN sayfaları yeniden yerleştiriyor —
  // ve bunu bizim `orientationchange` dinleyicimiz çalışmadan ÖNCE yapıyor, yani
  // JS'ten pencere daraltmak geç kalıyor (telefonda ölçüldü: SURE 316 ms ama
  // BLOK ~5750 ms; iOS resize'ı anında gönderiyor, kilitlenen ana iş parçacığı).
  // Tek gerçek çare yerleşimin KENDİSİNİ ucuzlatmak: `content-visibility: auto`
  // ekranda olmayan alt ağacın yerleşimini tarayıcıya atlatıyor.
  // Chromium ölçümü (604 sayfa DOM'da, 43'ü mount, sayfa başına ~130 kelime):
  //   content-visibility yok → 8 ms · var → 1 ms (8x) · pencereyi 5 sayfaya
  //   daraltmak ise yalnız 3 ms (2.7x) ve üstelik geç kalıyor.
  // NİÇİN YALNIZ "UZAK" SAYFALAR: `sureGit`/`ayetGit` hedef sayfadaki bir ÂYET
  // elemanının rect'ini okuyup hizalıyor; o sayfa yerleşimi atlanmış olsaydı
  // ölçüm yanlış çıkabilirdi. Bu iki gidiş kusursuz çalışıyor, riske atılmıyor: mevcut sayfanın yakınındakiler eskisi gibi tam
  // yerleşiyor, uzaktakiler (asıl maliyet onlarda) atlanıyor.
  // ── SIÇRAMA HATASI ve DÜZELTMESİ ──────────────────────────────────────────
  // ŞİKÂYET: "yukarı doğru kaydırırken sayfa başlarına gelince sıçrama yapıyor".
  // SEBEP (Chromium'da ÖLÇÜLDÜ): sayfa MOUNT edilirken zaten UZAK olduğu için
  // içerik ile `content-visibility: auto` AYNI ANDA veriliyordu. Tarayıcı o
  // sayfanın gerçek yerleşimini hiç yapmadığından `contain-intrinsic-size`daki
  // TAHMİNİ kullanıyor; sayfa YAKIN_SAYFA sınırına girip atlama kalkınca
  // yükseklik bir anda tahminden gerçeğe zıplıyor.
  //   ÖLÇÜM (130 kelimelik sayfa, tahmin 500px): atlanmış 521px → gerçek 681px
  //   = SAYFA BAŞINA 160 px. Yukarı kayarken bu sayfa görünümün ÜSTÜNDE olduğu
  //   için altındaki her şey (yani okunan satır) 160px kayıyor → sıçrama.
  //   Aşağı kayarken zıplayan sayfa görünümün ALTINDA kaldığından fark edilmiyor;
  //   sıçramanın yukarı kaydırırken görülmesi bu yüzden.
  // DÜZELTME İKİ PARÇA:
  //   (1) `contain-intrinsic-size: auto <tahmin>` artık SÜREKLİ duruyor (yalnız
  //       atlarken değil). `auto` anahtar sözcüğü ancak eleman GERÇEKTEN
  //       çizilirken yazılıysa son gerçek ölçüyü kaydediyor.
  //   (2) `olculdu` kapısı: sayfa mount edildikten sonra en az BİR kare gerçek
  //       yerleşimle duruyor; atlama ancak ondan sonra açılıyor. Böylece tarayıcı
  //       hatırlayacak gerçek bir ölçü ediniyor.
  //   ÖLÇÜM (aynı düzenek, bu sırayla): atlanmış 681px → geri 681px = SIÇRAMA 0 px.
  // Buna rağmen HIZLI_YERLESIM varsayılanı `false`: yukarıdaki düzeltme
  // Chromium'da doğrulandı, iOS Safari'nin "son hatırlanan ölçü" desteği bu
  // ortamda sınanamadı ve bu sıçrama uzun süre uğraştıran bir hataydı.
  // Dönme hızını sağlayan şey zaten bu değil, MOBIL_CIHAZ düzeltmesiydi.
  const [olculdu, setOlculdu] = useState(false)
  useEffect(() => {
    if (!goster || olculdu) return
    let id2 = 0
    const id1 = requestAnimationFrame(() => {
      id2 = requestAnimationFrame(() => setOlculdu(true))
    })
    return () => { cancelAnimationFrame(id1); if (id2) cancelAnimationFrame(id2) }
  }, [goster, olculdu])

  const atla = uzak && goster && olculdu
  return (
    <div
      ref={ref}
      style={{
        minHeight: goster ? undefined : `${minHeight}px`,
        ...(goster && uzak ? {
          // SÜREKLİ duruyor — (1) numaralı düzeltme.
          containIntrinsicSize: `auto ${minHeight}px`,
        } : null),
        ...(atla ? { contentVisibility: "auto" } : null),
      }}
    >
      {goster ? cocuk : null}
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════════════════
   KAYDA GİDİŞ PAYI — ORTAM ORTAM AYRI (ELLE AYARLANACAK TEK YER)
   ════════════════════════════════════════════════════════════════════════════
   "Pay" = kayda gidilince hedefin, kaydırma alanının ÜSTÜNDEN kaç piksel aşağıda
   duracağı. SAYI BÜYÜRSE hedef ekranda AŞAĞI iner, küçülürse YUKARI çıkar.
   Mobilde hedef çok yukarıda karşılanıyorsa → sayıyı BÜYÜT.

   NİÇİN ORTAM ORTAM AYRI — üç ortamda ekranın üstü farklı şeyle doludur:
     • PWA (ana ekrana eklenmiş): iOS'ta durum çubuğu (saat/pil) İÇERİĞİN ÜSTÜNE
       biner. Bar ALTTAYSA üstte hiçbir şey yok demektir; oysa saat orada durur.
       En çok pay bu duruma gerekir.
     • Mobil tarayıcı (Safari/Chrome sekmesi): adres çubuğu zaten görüntü alanının
       DIŞINDA, üstte. İçeriğin üstü temiz → daha az pay yeter.
     • Web (masaüstü): tarayıcı çerçevesi zaten ayrı; en az pay.
   Bar ÜSTTEYSE barın ÖLÇÜLEN yüksekliği ayrıca eklenir (aşağıdaki kayitGidisPayi),
   yani buradaki sayı barın üstüne binen EK paydır; bar yüksekliğini tekrar yazma.

   Denemek için: tek tek büyüt/küçült, uygulamayı yenile, kayda git.
   ════════════════════════════════════════════════════════════════════════════ */
// KAYIT_PAYI aşağıda (perde ve çentik ayarlarından sonra); değerler elle denenip oturtulan son hâl.
/* ════════════════════════════════════════════════════════════════════════════
   YAN ÇEVİRME HIZI
   ════════════════════════════════════════════════════════════════════════════
   HIZLI_YERLESIM: mevcut sayfadan UZAK sayfalara `content-visibility: auto`
   uygulanır; tarayıcı onların yerleşimini atlar ve ekran döndürme anındaki
   donma kalkar. YAKIN_SAYFA kadar komşu her zaman tam yerleşir, çünkü
   sûre/âyet gidişi o sayfalardaki elemanların ölçüsünü okuyor.
   Kaydırmada ya da sûre/âyet gidişinde tuhaflık görürsen HIZLI_YERLESIM'i
   false yap; her şey eski davranışına döner.
   ════════════════════════════════════════════════════════════════════════════ */
/* ── CİHAZ MOBİL Mİ — YÖNDEN BAĞIMSIZ ───────────────────────────────────────
   Ekranın KISA kenarı ölçülüyor; bu değer telefon döndürülünce DEĞİŞMEZ.
   (iOS zaten `screen` ölçüsünü her iki yönde de 440x956 diye bildiriyor.)
   Modül düzeyinde bir kez hesaplanıyor → hiç abone yok, hiç yeniden çizim yok.
   Bunu false'a sabitlemek istersen (eski davranış) değeri elle `false` yap;
   o zaman telefon yatayken masaüstü düzenine geçer ve donma geri gelir.
   ───────────────────────────────────────────────────────────────────────── */
const MOBIL_CIHAZ = (() => {
  try {
    const s = window.screen
    if (!s || !s.width || !s.height) return false
    return Math.min(s.width, s.height) <= 768
  } catch { return false }
})()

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
   0.34 ölçülürken içerik durum çubuğunun ALTINDAN başlıyordu, yani bandın
   yüksekliği yalnız tek satırlık ~34px'ti. `black-translucent` ile içerik artık
   saatin altına uzanıyor ve banda `env(safe-area-inset-top)` (iPhone'da ~59px)
   EKLENİYOR → aynı katsayılarla perde bir anda ~34px'ten ~93px'e, yani üç katına
   çıktı. Kapatılan alan üçe katlanınca aynı koyuluk "çok fazla" göründü. Çözüm
   koyulukları düşürmek DEĞİL yalnız: solmanın NEREDE bittiği de öne çekildi.

   PERDE_KOYULUK : en üstteki (%0) örtme gücü. 0 = perde yok, 1 = tamamen kapatır.
                   Yazı daha net olsun istersen KÜÇÜLT.
   PERDE_ORTA    : ara noktadaki güç — KOYULUK'tan küçük olmalı, solma ani
                   kesilmesin diye var.
   PERDE_ORTA_YERI : ara noktanın bandın neresinde olduğu (%). KÜÇÜLT = perde
                   daha çabuk incelir, yani üst kısım daha çok görünür.
   PERDE_BITIS   : perdenin tamamen bittiği nokta (%). 100 yerine daha küçük bir
                   sayı vermek, bandın ALT yarısını büsbütün temiz bırakır —
                   "üst kısım daha fazla görünmeli" isteğinin asıl karşılığı bu.
   PERDE_YUKSEKLIK : bandın yüksekliği = satır yüksekliği × bu çarpan
                   (+ bar alttayken çentik payı). Küçült = daha ince bant.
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

/* HIZLI_YERLESIM — ARTIK VARSAYILAN OLARAK KAPALI. Gerekçesi SayfaBlok'un
   içindeki uzun notta; kısacası açıkken YUKARI kaydırmada sayfa başlarında
   sıçrama üretiyordu (ölçüldü: sayfa başına 160 px). Uygulaması düzeltildi,
   ama asıl dönme hızını sağlayan şey bu değil (o MOBIL_CIHAZ idi), o yüzden
   varsayılan güvenli tarafta bırakıldı. */

const HIZLI_YERLESIM = false
const YAKIN_SAYFA = 3

/* ── MOUNT PENCERESİ — DENEY İÇİN TEK YERDE ─────────────────────────────────
   Aynı anda DOM'da içeriği dolu duran mushaf sayfası sayısı:
       PENCERE_UST + PENCERE_ALT + 1   (varsayılan 30 + 12 + 1 = 43 sayfa)
   Bu tampon, hızlı kaydırmada (fling) yukarı doğru hazır sayfa bitmesin diye
   geniş tutulmuştu. Ama ekran döndüğünde tarayıcı mount edilmiş HER sayfayı
   yeni genişlikte yeniden yerleştiriyor — yani dönme maliyeti doğrudan bu
   sayıya bağlı olabilir.
   DENEY: `PENCERE_UST_SAYI = 8`, `PENCERE_ALT_SAYI = 6` yap (43 → 15 sayfa) ve
   yan çevirip rozetteki BLOK değerine bak.
     • BLOK belirgin düştüyse → suçlu mount edilen sayfa sayısı, pencereyi
       kalıcı olarak küçültür ya da duruma göre ayarlarız.
     • BLOK aynı kaldıysa → suçlu yerleşim değil, React'in yeniden çizimi;
       o zaman rozetteki RND (dönme başına render sayısı) yol gösterir.
   Küçültmenin bilinen bedeli: çok hızlı yukarı kaydırmada sayfa hazır
   bitebilir; okuma akışında fark edilmezse küçük kalabilir.
   ───────────────────────────────────────────────────────────────────────── */
const PENCERE_UST_SAYI = 30   // kaydırma tamponu eski rahatlığında
const PENCERE_ALT_SAYI = 12   // (deneyde 8/6 denendi, BLOK'a etkisi ÇIKMADI)

const KAYIT_PAYI = {
  pwaUstBar:   50,   // ana ekran uygulaması, bar üstte: ayraç barın altından bu kadar aşağıda karşılanır (bar boyu ayrıca eklenir)
  mobilUstBar: 30,   // mobil tarayıcı, bar üstte: ayracın barın altındaki payı
  webUstBar:   30,   // masaüstü tarayıcı, bar üstte: ayracın barın altındaki payı
  pwaAltBar:   95,   // ana ekran uygulaması, bar altta: saat ve pil içeriğin üstüne bindiği için en büyük pay
  mobilAltBar: 30,   // mobil tarayıcı, bar altta: adres çubuğu görüntü dışında, az pay yeter
  webAltBar:   30,   // masaüstü tarayıcı, bar altta: üstte engel yok, en az pay
}




// ════════════════════════════════════════════════════════════════
// ANA BİLEŞEN
// ════════════════════════════════════════════════════════════════
export default function KuranOkuma({ kitap }) {
  // GEÇİCİ — dönme teşhisi: çizim başlangıcı + durum izleme (bkz. dosya başı)
  // izIndeks = 0; donmeCizimBasla()   // ⏸ dönme teşhisi (yorumda)
  const {
    // temaTaban: seçili temanın HAM hâli. Kullanıcının "Yazı Rengi" / "Âyet No Rengi"
    // tercihleri bunun üstüne bindirilerek aşağıda `theme` üretilir.
    theme: temaTaban, currentTheme, setCurrentTheme,
    customTheme, ozelTemaKaydet: ozelTemaKaydetFromContext,
    temaRenkYaz, temaTabanRengi,
  } = useApp()
  const navigate  = useNavigate()
  // ⚠ ÖNEMLİ: isMobile ARTIK DÖNMEDE DEĞİŞMİYOR. Eskiden yalnız
  // `(max-width: 768px)` idi; telefon yan çevrilince genişlik 440 → 956 olup
  // EŞİĞİ GEÇİYOR ve "mobil" değeri true → false dönüyordu. Bu tek bayrak
  // mushafın her kelimesine kadar iniyor: MushafKelime içinde de aynı sorgu
  // vardı, yani 43 sayfa × ~130 kelime = ~5590 AYRI abone birden tetikleniyor
  // ve 5590 kelime bileşeni yeniden çiziliyordu. Telefonda ölçülen 8-9 sn'lik
  // donmanın kaynağı buydu: RND'ye yansımıyordu (o yalnız bu bileşeni sayıyor)
  // ve MushafSayfa'nın memo'suna da takılmıyordu (güncelleme çocuklardan başlar).
  // ÇÖZÜM: cihazın KISA KENARINA bak — dönmeyle değişmez. Telefon yatayken de
  // telefondur. Masaüstünde (kısa kenar > 768) eski davranış korunuyor, yani
  // pencere daraltılınca mobil düzene geçiş sürüyor.
  const isMobile  = MOBIL_CIHAZ || useMediaQuery("(max-width: 768px)")
  const genisEkran = useMediaQuery("(min-width: 1024px)")   // yatay telefon (<1024) bar sağa kaymasın
  const scrollRef = useRef(null)
  // GEÇİCİ — dönme teşhisi: çizim sayacı + ölçer (ölçüm kapalıysa ölçer hiçbir şey yapmaz)
  // DONME_SAYAC.kuran++; useEffect(() => donmeOlceriKur(), [])   // ⏸ dönme teşhisi (yorumda)

  // Son/Sık Okunanlar rafları için okuma kaydı
  useEffect(() => { okumaKaydet(KURAN_ID) }, [])
  const [odakAyet, setOdakAyet] = useState(null)
  const [odakSure, setOdakSure] = useState(null)
  const odakSureNonce = useRef(0)
  const odakSureTimeoutRef = useRef(null)
  const [odakAyrac, setOdakAyrac] = useState(null)
  const odakAyracTimeoutRef = useRef(null)
  const kuranHedefRef = useRef(false)   // Arama'dan gelen sure hedefi işlendi mi
  const [donusTip, setDonusTip] = useState("")   // "arama" | "tefeul" | "okuma"
  const [donusYol, setDonusYol] = useState("")   // "okuma" için geri dönülecek kitap yolu
  const [donusAd, setDonusAd] = useState("")     // "okuma" için kitabın adı (köprü düğmesinde)
  // DÖNÜŞ NOKTALARI (3 Ekim 2026) — İçindekiler/arama/sayfaya git/işaret ile
  // atlamadan önce okunan yer yığına konur; "Geri dön" oraya götürür.
  // Ayrıntı: data/donusNoktalari.js. Ayar iki okuma ekranında ortak.
  const [donusAcik, setDonusAcik] = useDonusAyari()
  const [donusNoktalari, setDonusNoktalari] = useState(() => noktalariOku("kuran"))
  // ── TEKRAR / DÖNGÜ ──
  const [tekrarModu, setTekrarModu] = useState(null)     // aktif mod: null | "sayfa" | "ayet" | "sure"
  const [donguAyarAcik, setDonguAyarAcik] = useState(false)
  const [tmMod, setTmMod] = useState("ayet")             // panel form: seçili mod
  const [tmSayfaBas, setTmSayfaBas] = useState(1)
  const [tmSayfaSon, setTmSayfaSon] = useState(1)
  const [tmSure, setTmSure] = useState(1)
  const [tmSureArama, setTmSureArama] = useState("")   // sûre adı arama kutusu
  const [tmAyetBas, setTmAyetBas] = useState(1)
  const [tmAyetSon, setTmAyetSon] = useState(1)
  const [tmBesmele, setTmBesmele] = useState(true)   // döngüde sûre başına gelince besmele ile başla
  const [kariSecAcik, setKariSecAcik] = useState(false)   // döngü panelinde kâri seçim listesi açık mı
  const [sureUyari, setSureUyari] = useState("")     // Sûre modunda maks aşımı: 3 sn'lik uyarı
  const sureUyariTimerRef = useRef(null)
  const sureUyariGoster = useCallback((mesaj) => {
    setSureUyari(mesaj)
    if (sureUyariTimerRef.current) clearTimeout(sureUyariTimerRef.current)
    sureUyariTimerRef.current = setTimeout(() => setSureUyari(""), 3000)
  }, [])
  const barZamanRef  = useRef(null)
  const sureSayacRef = useRef(null)
  const scrollHiziRef = useRef({ sonScrollTop: 0, sonZaman: Date.now(), scrollSayisi: 0 })
  const scrollOranRef = useRef(0)
  const [kayitPaneliAcik, setKayitPaneliAcik] = useState(false)

  // ── Ses sistemi
  const player = useOynatici()

  // ── Veri
  const [mushafData, setMushafData] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [scrollKilitli, setScrollKilitli] = useState(false)

  // ── Popup
  // Menü/panel açıkken arka sayfa HİÇ kaymasın; onun yerine panel kısa bir sarsıntı yapsın
  usePanelKilidi()
  const [popup, setPopup] = useState(null)
  const [inceleme, setInceleme] = useState(null)   // incelenen kelimenin kimliği ("s:a:k")
  const [incelemeGizli, setIncelemeGizli] = useState(false)   // "Mushafta göster" ile gizlendi; durum korunuyor
  // İNCELEME MODU (19 Aralık 2026): açıkken kelimeye dokunmak doğrudan İnceleme panelini açar
  const [incelemeModu, setIncelemeModu] = useState(() => { try { return localStorage.getItem("vukuf-inceleme-modu") === "1" } catch { return false } })
  const incelemeModuRef = useRef(incelemeModu); incelemeModuRef.current = incelemeModu
  // Menüden başlatılan tek seferlik seçim: bir kelimeye ya da âyet numarasına dokunulması beklenir
  const [incelemeSecim, setIncelemeSecim] = useState(false)
  const incelemeSecimRef = useRef(false); incelemeSecimRef.current = incelemeSecim
  const incelemeModuYaz = (v) => { setIncelemeModu(v); try { localStorage.setItem("vukuf-inceleme-modu", v ? "1" : "0") } catch { /* yoksay */ } }

  // ── Sayfa navigasyonu
  const [mevcutSayfa, setMevcutSayfa] = useState(() =>
    parseInt(localStorage.getItem("vukuf-son-sayfa") || "1")
  )
  // Son konum: mount'ta bir kez oku (scroll takibi ezmeden önce), geri yükle.
  // {sayfa, oran} → sayfa ORTASINDA çıkıldıysa oraya (satır hizasına) dönebilmek için oran da saklanır.
  const sonKonumOku = () => {
    try { const k = JSON.parse(localStorage.getItem("vukuf-son-konum") || "null"); if (k && k.sayfa) return k } catch {}
    return { sayfa: parseInt(localStorage.getItem("vukuf-son-sayfa") || "1") || 1, oran: 0 }
  }
  const _sonKonum0 = sonKonumOku()
  const hedefSayfaRef = useRef(_sonKonum0.sayfa)
  const hedefOranRef = useRef(_sonKonum0.oran || 0)
  const sonKonumRef = useRef({ sayfa: _sonKonum0.sayfa, oran: _sonKonum0.oran || 0 })  // anlık konum (kaydetmek için)
  const geriYuklendiRef = useRef(false)
  // Ekran döndürme: reflow sırasında konum takibini dondurmak için (aşağıda "EKRAN DÖNDÜRME")
  const donmeKilidiRef = useRef(false)
  const donmeCipaRef = useRef(null)
  // ════════════════════════════════════════════════════════════════
  // SCROLL-PENCERESİ (mobil sıçrama çözümü)
  // Temel kural: bir sayfa mount olunca yüksekliği tahminden GERÇEĞE atlar. Bu fark, sayfa
  // görünümün ÜSTÜNDEYSE altındaki her şeyi kaydırır = SIÇRAMA. Safari (iOS) scroll-anchoring'i
  // DESTEKLEMEDİĞİ için tarayıcı bunu gizleyemiyor (Chrome/Firefox gizlediğinden webde sorun yok).
  // Çözüm, farkı telafi etmek değil, MOMENTUM SIRASINDA ÜSTTE HİÇ MOUNT ETMEMEK:
  //  • AŞAĞI yöndeki sayfalar her zaman mount edilir → görünümü kaydırmaz, sıçrama üretmez.
  //  • YUKARI yöndeki sayfalar YALNIZ parmak ekrandayken veya kaydırma durmuşken mount edilir;
  //    o anda momentum yoktur, konumu ölçüm-tabanlı "yeniden sabitleme" ile birebir koruruz.
  //  • Fling (parmak kalkmış, kayıyor) sırasında üst pencere DONDURULUR → hiç yükseklik değişmez
  //    → hiç sıçrama olmaz. Üst tampon geniş tutulduğu için fling boyunca hazır sayfa biter değil.
  // ════════════════════════════════════════════════════════════════
  const PENCERE_ALT = PENCERE_ALT_SAYI   // aşağı tampon (her zaman güvenli, sıçrama üretmez)
  const PENCERE_UST = PENCERE_UST_SAYI   // yukarı tampon: fling boyunca hazır sayfa bitmesin
  const UST_ADIM = 8         // yukarı tampon kademeli büyür (tek seferde donma olmasın)
  const gosterSetRef = useRef(new Set())
  const [, setGosterNonce] = useState(0)
  const dokunuyorRef = useRef(false)      // parmak ekranda mı
  const sonScrollAnRef = useRef(0)        // son scroll olayının zamanı
  const sonScrollTopRef = useRef(-1)      // "gerçekten durdu mu" kontrolü
  const durakTimerRef = useRef(null)      // kaydırma durunca üst tamponu büyüt
  const oturtRef = useRef(null)           // geç oturan yükseklikleri yutan kısa "sabit tut" döngüsü
  const beklenenTopRef = useRef(-1)       // BİZİM yazdığımız son scrollTop (kullanıcı kaydırmasını ayırt etmek için)

  // Çıpayı ölçüp konumu birebir geri koyar. Tek atışta yapmak yetmiyordu: tarayıcı scrollTop'u
  // yuvarlıyor ve geriye ~1px artık kalıyordu (kendiliğinden duruşta "1px yukarı kayma").
  // Ölç → yaz → TEKRAR ölç döngüsüyle artık 0.25px altına iner.
  const konumSabitle = (sc, cipa, hedefTop, tur = 3) => {
    for (let i = 0; i < tur; i++) {
      const d = (cipa.getBoundingClientRect().top - sc.getBoundingClientRect().top) - hedefTop
      if (Math.abs(d) < 0.25) break
      sc.scrollTop += d
    }
    beklenenTopRef.current = sc.scrollTop
  }

  // AŞAĞI pencere: görünümün ALTINA sayfa eklemek görüneni kaydırmaz → telafi GEREKTİRMEZ.
  // Kaydırma dinleyicisinden (momentum dâhil) serbestçe çağrılabilir.
  const altPencere = useCallback((no) => {
    if (!no) return
    const set = gosterSetRef.current
    let degisti = false
    for (let p = no; p <= no + PENCERE_ALT; p++) {
      if (!set.has(p)) { set.add(p); degisti = true }
    }
    if (degisti) setGosterNonce(n => n + 1)
  }, [])

  // Gidiş/açılış: hedefin iki yanını da doldur. Sonrasında zaten hedefe kaydırılacağı için
  // konum düzeltmesi YAPILMAZ (düzeltme o kaydırmayla çakışırdı).
  const pencereHazirla = useCallback((no) => {
    if (!no) return
    const set = gosterSetRef.current
    let degisti = false
    for (let p = Math.max(1, no - PENCERE_UST); p <= no + PENCERE_ALT; p++) {
      if (!set.has(p)) { set.add(p); degisti = true }
    }
    if (degisti) setGosterNonce(n => n + 1)
  }, [])

  // YUKARI pencere — YALNIZ kaydırma TAMAMEN durmuşken çağrılır.
  // Üste sayfa eklemek görüneni kaydırır, bunu telafi etmek gerekir. KRİTİK: ölçüm ile DOM
  // mutasyonu AYNI SENKRON BLOKTA olmalı. Önceki sürümde ölçüm zamanlayıcıda, mutasyon sonraki
  // render'da yapılıyordu; arada kaydırma bir tık ilerlediği için telafi "büyümeyi" değil ESKİ
  // KAYDIRMA KONUMUNU geri yüklüyor ve dururken geriye sıçratıyordu (videoda +36/+38 px).
  // flushSync ile mutasyon senkron yapılır → araya kaydırma giremez → telafi birebir doğru.
  const ustPencereBuyut = useCallback(() => {
    const sc = scrollRef.current
    if (!sc || dokunuyorRef.current) return
    // Dönme sürerken üst tamponu BÜYÜTME: her adım 8 sayfa daha mount ediyor ve
    // reflow'un üstüne reflow biniyor. Dönme bitince normal akışında büyür.
    if (donmeKilidiRef.current) return
    const no = sonKonumRef.current?.sayfa
    const cipa = no && sayfaRefs.current[no]
    if (!no || !cipa) return
    const set = gosterSetRef.current
    let enKucuk = no
    while (enKucuk > 1 && set.has(enKucuk - 1)) enKucuk--
    const kademe = Math.max(Math.max(1, no - PENCERE_UST), enKucuk - UST_ADIM)
    if (kademe >= enKucuk) return                    // büyüyecek yer yok
    let eklendi = false
    for (let p = kademe; p < enKucuk; p++) { if (!set.has(p)) { set.add(p); eklendi = true } }
    if (!eklendi) return

    const oncekiTop = cipa.getBoundingClientRect().top - sc.getBoundingClientRect().top
    flushSync(() => setGosterNonce(n => n + 1))      // DOM'u SENKRON güncelle
    konumSabitle(sc, cipa, oncekiTop)                // büyümeyi birebir telafi et (görünmez)

    // Geç oturan yükseklikler (font/ölçüm) için kısa süre çıpayı sabit tut. Kullanıcı dokunursa
    // ya da ARAYA GERÇEK BİR KAYDIRMA girerse DERHAL bırak: momentum sırasında scrollTop'a
    // yazmak iOS'ta akışı öldürüyor ("yukarı çekip bıraktığımda yarıda duruyor").
    if (oturtRef.current) cancelAnimationFrame(oturtRef.current)
    const bitis = performance.now() + 300
    const tut = () => {
      oturtRef.current = null
      if (dokunuyorRef.current) return
      const s2 = scrollRef.current, c2 = sayfaRefs.current[no]
      if (!s2 || !c2) return
      // Bizim yazdığımızdan başka bir sebeple konum değiştiyse (momentum ya da elle kaydırma) → çekil
      if (beklenenTopRef.current >= 0 && Math.abs(s2.scrollTop - beklenenTopRef.current) > 1.5) return
      const d = (c2.getBoundingClientRect().top - s2.getBoundingClientRect().top) - oncekiTop
      if (Math.abs(d) > 0.5) konumSabitle(s2, c2, oncekiTop, 2)
      if (performance.now() < bitis) oturtRef.current = requestAnimationFrame(tut)
    }
    oturtRef.current = requestAnimationFrame(tut)
  }, [])
  // İlk açılışta VE bir âyete/sayfaya giderken (mobilde) kaydırma "oturana" kadar
  // içeriği gizle → kullanıcı ara geçişi/mini sıçramayı görmez, doğrudan hedefte açılır.
  const [konumHazir, setKonumHazir] = useState(false)
  const konumHazirRef = useRef(false)
  const konumGoster = useCallback((v) => {   // iki yönlü (gizle/göster)
    konumHazirRef.current = v
    setKonumHazir(v)
  }, [])
  const konumuGoster = useCallback(() => konumGoster(true), [konumGoster])
  const gecisGosterTimerRef = useRef(null)   // gizli kalırsa en geç bu süre sonra göster (emniyet)
  // Açılış örtüsü: ilk açılış/atıf'ta konum oturana dek rozet gösterilir; oturunca (konumHazir)
  // solarak kalkar (içerik altında zaten doğru konumda → kayma görünmez). Sonra DOM'dan kalkar.
  const [acilisOrtu, setAcilisOrtu] = useState(true)
  useEffect(() => {
    if (!konumHazir) return
    const t = setTimeout(() => setAcilisOrtu(false), 420)   // fade süresinden biraz sonra kaldır
    return () => clearTimeout(t)
  }, [konumHazir])
  
  const [sayfaGirdi, setSayfaGirdi] = useState("")
  const [sayfaGirdiAcik, setSayfaGirdiAcik] = useState(false)
  const [kayitKonumModu, setKayitKonumModu] = useState(false)
  // KELİME / KALIP RENKLENDİR (15 Kasım 2026): { eslesme, renk } — açıkken kelimeye dokunmak o
  // kelimeyi (ve bütün mushafta eşleşenleri) renklendirir; lügat açılmaz
  const [kelimeRenkSec, setKelimeRenkSec] = useState(null)      // { eslesme, renk, secim: [{ id, arabic }] }
  const kelimeRenkSecRef = useRef(null); kelimeRenkSecRef.current = kelimeRenkSec
  // Seçilen kelimeler mushaf sırasıyla (sûre:âyet:kelime) — kalıp böyle kurulur
  const kelimeRenkSecimi = useMemo(() => {
    if (!kelimeRenkSec) return []
    const no = (id) => String(id).split(":").map(x => parseInt(x, 10) || 0)
    return [...kelimeRenkSec.secim].sort((a, b) => {
      const x = no(a.id), y = no(b.id)
      for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]
      return 0
    })
  }, [kelimeRenkSec])
  const kelimeRenkSecimIds = kelimeRenkSec ? kelimeRenkSec.secim.map(x => x.id).join(",") : ""
  const kelimeRenkSecimRengi = useMemo(() => (kelimeRenkSecimIds ? { renk: kelimeRenkSec.renk, ids: kelimeRenkSecimIds } : null),
    [kelimeRenkSecimIds, kelimeRenkSec?.renk])   // eslint-disable-line react-hooks/exhaustive-deps
  const kelimeRenkOnayla = () => {
    if (!kelimeRenkSec || !kelimeRenkSecimi.length) return
    kelimeRengiEkle(kelimeRenkSecimi.map(x => x.arabic), kelimeRenkSec.renk, kelimeRenkSec.eslesme)
    setKelimeRenkSec(null)
  }
  // YENİ KAYIT → "yerine koy" sorusu (19 Ekim 2026): seçilen konum bekler; kayıt varsa sorulur
  const [bekleyenKayit, setBekleyenKayit] = useState(null)   // { sayfa, scrollY }
  // "Yerine koy" sonrası 3 sn: "N sayfa okundu" / "N sayfa geri gelindi" (26 Ekim 2026)
  const [sayfaFarki, setSayfaFarki] = useState(null)   // { nonce, eski, yeni }
  // GÖRSEL OLUŞTUR: fotoğraf makinesi butonu "âyet seçme modunu" açar; kullanıcı bir âyete
  // dokununca o âyetin verisiyle görsel paneli açılır. ayetTikla useCallback([]) olduğundan
  // mod ve açıcı REF üzerinden okunur (kimlik değişip MushafSayfa'yı boşa render etmesin).
  const [gorselModu, setGorselModu] = useState(false)
  const gorselModuRef = useRef(false)
  // PAYLAŞ (18 Ekim 2026). Görsel kipindeki gibi: düğme → âyet numarasına dokunulur → PaylasimPenceresi.
  const [paylasModu, setPaylasModu] = useState(false)
  const paylasModuRef = useRef(false)
  const [paylasAyet, setPaylasAyet] = useState(null)       // { tip:"ayet", sureNo, ayetNo, sureAdi }
  const [paylasimNotu, setPaylasimNotu] = useState(null)   // bağlantıyla gelindiyse "Size paylaşılan yer"
  useEffect(() => { paylasModuRef.current = paylasModu }, [paylasModu])
  const gorselAcRef = useRef(null)
  const [gorselVeri, setGorselVeri] = useState(null)
  useEffect(() => { gorselModuRef.current = gorselModu }, [gorselModu])

  // MEAL MODU — PlayerBar'daki çeviri düğmesi. Pencere çalan âyeti takip ettiği
  // için ayrı bir "hangi âyet" durumu YOK; tercih ise kalıcı.
  const [mealModu, setMealModu] = useState(() => {
    try { return localStorage.getItem("vukuf-meal-modu") === "true" } catch { return false }
  })
  useEffect(() => {
    try { localStorage.setItem("vukuf-meal-modu", String(mealModu)) } catch { /* yoksay */ }
  }, [mealModu])

  // KELİME / ÂYET MEALİ (10 Kasım 2026) — ayarlardan ayrı ayrı açılıp kapanır.
  //   Kelime meali BAŞTA KAPALI: kapalıyken kelimeye dokunmak bir şey açmaz
  //   (açık bir pencere varsa yine onu kapatır; hıfz ipucu bundan etkilenmez).
  //   Âyet meali BAŞTA AÇIK: kapalıyken âyet balonu yine açılır (Âyeti dinle /
  //   Buradan oku), yalnız meal metni gösterilmez. Sûre başlığı balonu (sûre
  //   bilgisi) bu ayardan etkilenmez — o meal değil.
  //   Kelime dokunuşu sabit kimlikli (useCallback) → değer REF'ten okunur; âyet
  //   balonundaki meal ise çizimde ayetMeali'ye bakar (açıkken değiştirilse de uyar).
  const [kelimeMeali, setKelimeMeali] = useState(() => {
    try { return localStorage.getItem("vukuf-kelime-meali") === "true" } catch { return false }
  })
  const [ayetMeali, setAyetMeali] = useState(() => {
    try { return localStorage.getItem("vukuf-ayet-meali") !== "false" } catch { return true }
  })
  const kelimeMealiRef = useRef(kelimeMeali)
  useEffect(() => {
    kelimeMealiRef.current = kelimeMeali
    try { localStorage.setItem("vukuf-kelime-meali", String(kelimeMeali)) } catch { /* yoksay */ }
    // Kapatılınca açık kelime balonu da kapansın
    if (!kelimeMeali) setPopup(p => (p?.tip === "kelime" ? null : p))
  }, [kelimeMeali])
  useEffect(() => {
    try { localStorage.setItem("vukuf-ayet-meali", String(ayetMeali)) } catch { /* yoksay */ }
  }, [ayetMeali])
  // SEÇİLİ KELİME (10 Kasım 2026) — kelime balonu açıkken o kelimenin YAZI RENGİ değişir
  // (etrafına kutu çizilmez). Birleşik kelimede (يَا + بَنٖي) iki üye birden. Metin anahtar:
  // MushafSayfa'nın memo karşılaştırması ucuz kalsın, yalnız ilgili sayfa yeniden çizilsin.
  const seciliKelime = popup?.tip === "kelime" && popup.kelime?.id
    ? (Array.isArray(popup.kelime.grupUyeleri) && popup.kelime.grupUyeleri.length
        ? popup.kelime.grupUyeleri.join(",") : String(popup.kelime.id))
    : ""

  // İZLEME MODU — tam ekran. Kalıcı DEĞİL: uygulama izleme ekranında açılmasın.
  const [izlemeModu, setIzlemeModu] = useState(false)

  /* HIFZ MODU — perdeleme mushafın ÜZERİNDE yürüyor (gerekçesi data/hifz.js'te).
     Mod kalıcı değil, ama kademe/zincir/tekrar tercihleri kalıcı. */
  const [hifzAcik, setHifzAcik] = useState(false)
  /* MEALİN YERİ (15 Kasım 2026, data/mealGorunum.js) — "Altında" seçilen meal mushafta gösterilir.
     Hıfz açıkken kelime anlamı çizilmez (perdenin cevabını vermesin). */
  const mealGor = useMealGorunum()
  const kelimeVeriSurum = useKelimeVeriSurum()   // kelime anlamları gelince sayfalar tazelensin
  const mealAltinda = `${kelimeMeali && mealGor.kelime === "altinda" && !hifzAcik ? "k" : ""}${ayetMeali && mealGor.ayet === "altinda" ? "a" : ""}${kelimeMeali && mealGor.kelime === "altinda" && !hifzAcik && mealGor.renkli ? `r${mealGor.tohum}` : ""}${ayetMeali && mealGor.ayet === "altinda" && mealGor.ayetRenkli ? `R${mealGor.ayetTohum}` : ""}`
  /* KELİMEYE DOKUNMA (15 Kasım 2026) — anlam altında yazıyorken morfoloji de kapalıysa kelime
     penceresi açılmaz (gösterecek yeni bir şey yok); kelime düz metin gibi davranır. */
  const kelimeDokunAcik = kelimeMeali && !(mealGor.kelime === "altinda" && !mealGor.morfoloji)
  const kelimeDokunAcikRef = useRef(kelimeDokunAcik); kelimeDokunAcikRef.current = kelimeDokunAcik
  useEffect(() => { if (!kelimeDokunAcik) setPopup(p => (p?.tip === "kelime" ? null : p)) }, [kelimeDokunAcik])
  /* EZBER PLANI (30 Eylül 2026) — ayrıntısı data/hifz.js "EZBER PLANI"nda.
     hifzKapsam artık AYRI DURUM DEĞİL, ezber tercihinden türüyor: sûre →
     "sure", sayfa ve dönüş → "sayfa" (dönüşte sayfa, dönüş dizisinden gelir). */
  const [hifzEzber, setHifzEzber] = useState(() => hifzOku().ayarlar.ezber || "sayfa")
  const [hifzKismi, setHifzKismi] = useState(() => hifzOku().ayarlar.sayfaKismi || "tam")
  const [hifzYon, setHifzYon] = useState(() => hifzOku().ayarlar.yon || "yukari")
  const [hifzTekrarYontem, setHifzTekrarYontem] = useState(() => hifzOku().ayarlar.tekrarYontem || "duz")
  const [hifzBagla, setHifzBagla] = useState(() => hifzOku().ayarlar.bagla !== false)
  const [hifzDonus, setHifzDonus] = useState(() => ({ bas: "son", sira: 0, ...(hifzOku().ayarlar.donus || {}) }))
  // MANUEL (30 Eylül 2026): sûre ve âyet aralığı elle yazılıyor
  const [hifzManuel, setHifzManuel] = useState(() => ({ sure: 1, bas: 1, son: 7, ...(hifzOku().ayarlar.manuel || {}) }))
  // Sûre listesinin sırası + "Ezberledim"den sonra ✓ işaretlerini tazelemek için sayaç
  const [hifzSureSira, setHifzSureSira] = useState(() => hifzOku().ayarlar.sureSira || "orijinal")
  const [hifzEzberSurum, setHifzEzberSurum] = useState(0)
  const hifzKapsam = hifzEzber === "sure" ? "sure" : hifzEzber === "manuel" ? "manuel" : "sayfa"
  const setHifzKapsam = (k) => setHifzEzber(k === "sure" ? "sure" : k === "manuel" ? "manuel" : "sayfa")
  const [hifzKademe, setHifzKademe] = useState(() => hifzOku().ayarlar.kademe)
  const [hifzZincir, setHifzZincir] = useState(() => hifzOku().ayarlar.zincir)
  const [hifzTekrar, setHifzTekrar] = useState(() => hifzOku().ayarlar.tekrarSayisi)
  // Perdenin birimi: "kelime" (âyetin baştan bir kısmı açık) | "ayet" (ya hep ya hiç)
  const [hifzBirim, setHifzBirim] = useState(() => hifzOku().ayarlar.birim || "kelime")
  const [hifzAktif, setHifzAktif] = useState(0)              // zincirde kaçıncı âyet
  const [hifzIpucu, setHifzIpucu] = useState(0)              // bu oturumdaki ipucu
  const hifzAcikRef = useRef(false)
  useEffect(() => { hifzAcikRef.current = hifzAcik }, [hifzAcik])
  // kelimeTikla gibi kimliği sabit kalan callback'ler ayarı REF'ten okuyor.
  const hifzBirimRef = useRef(hifzBirim)
  useEffect(() => { hifzBirimRef.current = hifzBirim }, [hifzBirim])
  // DOKUNUNCA NE OLSUN (29 Eylül 2026 — ayarla seçilir): perdeyi aç ve/veya kelimeyi okut.
  // İkisi bağımsız; "aç" eskiden hep açıktı (varsayılan açık), "okut" yeni
  // (varsayılan kapalı). kelimeTikla kimliği sabit → REF'ten okunuyor.
  const [hifzDokunAc, setHifzDokunAc] = useState(() => hifzOku().ayarlar.dokunAc !== false)
  const [hifzDokunSes, setHifzDokunSes] = useState(() => !!hifzOku().ayarlar.dokunSes)
  const hifzDokunRef = useRef({ ac: hifzDokunAc, ses: hifzDokunSes })
  // Oynatıcı her render'da yeni nesne; sabit kimlikli kelimeTikla güncelini buradan okur
  const hifzPlayerRef = useRef(null)
  /* DEVAMLI OYNATMA KAPALIYSA ekrandan çıkınca ses durur (eski davranış). Oynatıcı
     artık uygulama kökünde yaşadığı için bunu kendisi yapmıyor; açıksa ses sürer
     ve başka ekranlarda mini oynatıcı görünür (components/MiniOynatici.jsx). */
  useEffect(() => () => {
    if (!arkaCalmaAcikMi()) { try { hifzPlayerRef.current?.durdur() } catch { /* yoksay */ } }
  }, [])
  /* GEÇMİŞ — okuma oturumu (Ayarlar → Geçmiş açıksa). Konum sonKonumRef'ten
     (dönüş noktalarıyla aynı referans); ses çalarken etkileşim olmasa da süre
     sayılır — dinlemek de okumadır. Ayrıntı: data/gecmis.js */
  useOkumaGecmisi({
    hazir: !yukleniyor && konumHazir,
    kaynak: "kuran",
    baslik: "Kur'ân-ı Kerîm",
    konumOku: () => {
      const k = sonKonumRef.current
      return k && k.sayfa ? { sayfa: k.sayfa, oran: k.oran || 0, etiket: kuranKonumEtiketi(k.sayfa, k.oran || 0) } : null
    },
    etkinMi: () => hifzPlayerRef.current?.durum === "caliyor",
  })
  hifzPlayerRef.current = player
  useEffect(() => { hifzDokunRef.current = { ac: hifzDokunAc, ses: hifzDokunSes } }, [hifzDokunAc, hifzDokunSes])
  // Okutma açıksa kelime eşleme tablosu hıfz açılır açılmaz önden isteniyor —
  // ilk dokunuşta beklemeden (iOS dokunuş kuralı bozulmadan) çalabilsin.
  useEffect(() => {
    if (hifzAcik && hifzDokunSes) eslemeYukle().catch(() => {})
    if (!hifzAcik) kelimeSesDurdur()
  }, [hifzAcik, hifzDokunSes])
  useEffect(() => {
    hifzAyarGuncelle({
      kademe: hifzKademe, zincir: hifzZincir, tekrarSayisi: hifzTekrar, birim: hifzBirim,
      dokunAc: hifzDokunAc, dokunSes: hifzDokunSes,
      ezber: hifzEzber, sayfaKismi: hifzKismi, yon: hifzYon,
      tekrarYontem: hifzTekrarYontem, bagla: hifzBagla, donus: hifzDonus, manuel: hifzManuel,
      sureSira: hifzSureSira,
    })
  }, [hifzKademe, hifzZincir, hifzTekrar, hifzBirim, hifzDokunAc, hifzDokunSes,
      hifzEzber, hifzKismi, hifzYon, hifzTekrarYontem, hifzBagla, hifzDonus, hifzManuel, hifzSureSira])
  /* `sureGit` bileşen gövdesinde her render'da yeniden kurulan bir fonksiyon;
     useCallback'e kapatılsaydı ilk render'ın bayat kapanışı saklanırdı. Onun
     için her render'da REF'e yazılıyor (dosyadaki donmeIslevRef ile aynı usul). */
  const hifzSureGitRef = useRef(null)
  const hifzSayfaGitRef = useRef(null)   // dönüşte dizideki sayfaya gitmek için
  // Hıfz açılırken / zincir ilerlerken odak isteği buraya yazılıyor.
  const hifzOdakIsteRef = useRef(false)
  // /hifz ekranından gelen hedef âyet, kapsam oturana kadar burada bekliyor.
  const hifzHedefRef = useRef(null)
  

  const [kayitlar, setKayitlar] = useState(() => {
    try { return JSON.parse(localStorage.getItem("vukuf-kayitlar") || "[]") }
    catch { return [] }
  })
  const mevcutKayit = kayitlar.find(k => k.sayfa === mevcutSayfa)
  
  
  // ── Yazı boyutu
  const [yaziBoyutu, setYaziBoyutu] = useState(() =>
    // Kuran'ın kendi yazı boyutu anahtarı → Okuma ekranından BAĞIMSIZ (birbirini etkilemez)
    parseInt(localStorage.getItem("vukuf-kuran-yazi-boyutu") || localStorage.getItem("vukuf-yazi-boyutu") || "20")
  )
  const [satirAraligi, setSatirAraligi] = useState(() =>
    parseFloat(localStorage.getItem("vukuf-satir-araligi") || "2.4")
  )

  /* ÇENTİK PAYI — TAHMİN DEĞİL ÖLÇÜM.
     Bar ALTTAYKEN üst tarafta hiçbir opak eleman yok; kök kapsayıcı `100vh` ve
     güvenli alan payı vermiyor, yani içerik ekranın gerçek tepesinden (y=0)
     başlıyor. Bu yüzden odaklanılan âyet 16px payla hizalanınca saatin/perdenin
     altında kalıyordu. `env(safe-area-inset-top)` CSS'te bir sayı değil; görünmez
     bir kutuya yükseklik olarak verilip ÖLÇÜLÜYOR. Çentiksiz cihazda 0 döner,
     dolayısıyla masaüstü ve normal tarayıcı davranışı hiç değişmez. */
  const [ustCentik, setUstCentik] = useState(0)
  useEffect(() => {
    const kutu = document.createElement("div")
    kutu.setAttribute("aria-hidden", "true")
    kutu.style.cssText = "position:fixed;top:0;left:0;width:0;height:env(safe-area-inset-top);visibility:hidden;pointer-events:none"
    document.body.appendChild(kutu)
    const oku = () => setUstCentik(Math.round(kutu.getBoundingClientRect().height) || 0)
    oku()
    /* 5 Kasım 2026 — perdenin bazen gelip bazen gitmesi (odaklamayı da etkiliyordu) durumu ile karşılaştık. iOS çentik payını açılıştan SONRA değiştirebiliyor (ana ekran
       uygulamasında açılışta 0 gelip sonra dolabiliyor) ve bu bir `resize` doğurmuyor.
       Ölçü kutusunun boyu doğrudan izleniyor; uygulamaya geri dönülünce de yeniden ölçülüyor. */
    let ro = null
    try { ro = new ResizeObserver(oku); ro.observe(kutu) } catch { /* eski tarayıcı */ }
    const gorunur = () => { if (document.visibilityState === "visible") oku() }
    const t1 = setTimeout(oku, 400), t2 = setTimeout(oku, 1500)
    window.addEventListener("resize", oku)
    window.addEventListener("orientationchange", oku)
    window.addEventListener("pageshow", oku)
    document.addEventListener("visibilitychange", gorunur)
    return () => {
      clearTimeout(t1); clearTimeout(t2)
      try { ro && ro.disconnect() } catch { /* yoksay */ }
      window.removeEventListener("resize", oku)
      window.removeEventListener("orientationchange", oku)
      window.removeEventListener("pageshow", oku)
      document.removeEventListener("visibilitychange", gorunur)
      kutu.remove()
    }
  }, [])

  // Meal penceresinin ÖLÇÜLEN yeri ve boyu: { yuk, konum } | null. Üstteyken
  // hizalama payına giriyor, yoksa odaklanan âyet pencerenin arkasında kalıyor.
  const [mealOlcu, setMealOlcu] = useState(null)
  // TAM GENİŞLİK: sayfa metnini ekran boyunca yayar, kenar boşluğu bırakmaz (web + mobil;
  // yüksek çözünürlüklü ekranda küçük puntoyla tam ekran okumak isteyenler için).
  const [tamGenislik, setTamGenislik] = useState(() => localStorage.getItem("vukuf-tam-genislik") === "true")
  useEffect(() => { localStorage.setItem("vukuf-tam-genislik", String(tamGenislik)) }, [tamGenislik])
  // KENAR BOŞLUĞU: Tam Genişlik'in tersi. Metin genişliği yazı boyutuyla BÜYÜMEZ; ekranın
  // sabit bir yüzdesinde kalır → yazı ne kadar büyürse büyüsün kenarlarda boşluk durur ve
  // satır uzunluğu sabit kaldığı için (özellikle webde) satır takibi kolaylaşır.
  const [kenarBosluk, setKenarBosluk] = useState(() => localStorage.getItem("vukuf-kenar-bosluk") === "true")
  useEffect(() => { localStorage.setItem("vukuf-kenar-bosluk", String(kenarBosluk)) }, [kenarBosluk])
  // İkisi aynı anda açık olamaz (biri kenar boşluğunu kaldırır, diğeri ekler)
  // Genişlik değişince metin yeniden sarılır: üstteki satır önceden yakalanır, değişimden sonra
  // yazı boyutundaki gibi aynı yere geri çekilir (okunan sayfa değişmez).
  const tamGenislikDegis = () => { fontAnkorRef.current = ustSatirYakala(); setTamGenislik(v => { const y = !v; if (y) setKenarBosluk(false); return y }) }
  const kenarBoslukDegis = () => { fontAnkorRef.current = ustSatirYakala(); setKenarBosluk(v => { const y = !v; if (y) setTamGenislik(false); return y }) }
  const [harfAraligi, setHarfAraligi] = useState(() =>
    parseFloat(localStorage.getItem("vukuf-harf-araligi") || "0")
  )

  // ── Bar
  const [barGorunur, setBarGorunur]       = useState(true)
  const [barKonum, setBarKonum]           = useState(barKonumOku)   // "ust" | "alt" | "orta" (components/OrtaMenu.jsx)
  // MENÜ GİBİ BAR (28 Ekim 2026) — okuma ekranıyla ORTAK davranış (components/OrtaMenu.jsx).
  const ortaBar = barKonum === "orta"
  const ortaBarRef = useRef(ortaBar)
  ortaBarRef.current = ortaBar
  const [ortaBilgi, setOrtaBilgi] = useOrtaBilgi()
  // Bar (üst/alt) ya da menü zemini opaklığı — Ayarlar → Opaklık (4 Kasım 2026)
  const { menu: barOpak } = useOrtaOpaklik()
  const ortaSerit = ortaBar && ortaBilgi
  const [seritYuk, setSeritYuk] = useState(0)
  const seritPay = ortaSerit ? seritYuk : 0

  /* ÜST SOLMA PERDESİ — ölçüleri tek yerde. (Hizalama payı `ustPay` bunu okuduğu
     için tanım ondan ÖNCE duruyor; çizim çok aşağıda.)
     perdeBandi: bandın yüksekliği, YALNIZ satır payı kadar. Çentik payı EKLENMİYOR;
       `black-translucent` ile içeriğin üstü zaten ekranın gerçek tepesinde (y=0),
       eklemek çift sayım olur ve bandı üç katına çıkarır.
     TABAN YOK: eskiden `Math.max(24, …)` vardı, bu yüzden PERDE_YUKSEKLIK 0 yapılsa
       bile bant 24px kalıyor, ayar "bağlı değilmiş" gibi görünüyordu. Artık 0 = perde yok.
     perdeVar: bar ÜSTTEYKEN perde hiç çizilmiyor — bar o bölgeyi zaten opak kaplıyor. */
  const perdeBandi = PERDE_YUKSEKLIK > 0
    ? Math.min(60, Math.round(yaziBoyutu * satirAraligi * PERDE_YUKSEKLIK))
    : 0
  // MENÜ MODUNDA PERDE YOK (29 Ekim 2026) — menü bir kez açılıp kapanınca üstteki solma kayboluyordu; perdesiz tam ekran amaçlandı.
  // Bar ekranda durmadığı için metin ekranın en üstüne kadar akar.
  const perdeVar = barKonum === "alt" && PERDE_KOYULUK > 0 && perdeBandi > 0
  const [sadeMode, setSadeMode]           = useState(() => localStorage.getItem("vukuf-sade-mod") === "true")
  const [otomatikGizleme, setOtomatikGizleme] = useState(() => localStorage.getItem("vukuf-otomatik-gizleme") === "true")   // varsayılan KAPALI (yeni kullanıcı bar gizlemeden başlar)
  const [gizlemeSuresi, setGizlemeSuresi] = useState(() => parseInt(localStorage.getItem("vukuf-gizleme-suresi") || "5"))
  // Gizlenme şekli: süre dolunca ya da kaydırma yönüne göre (components/BarGizlemeSekli.jsx)
  const gizlemeTipi = useGizlemeTipi()
  const sureliGizleme = otomatikGizleme && gizlemeTipi === "sure"
  const [sureGoster, setSureGoster] = useState(() =>
    localStorage.getItem("vukuf-okuma-zamani") !== "false"
  )
  const touchBaslangicRef = useRef({ x: 0, y: 0 })
  const touchHareketRef = useRef(false)
  const [barKilitli, setBarKilitli] = useState(false)
  const [sureBilgisiGoster, setSureBilgisiGoster] = useState(() => localStorage.getItem("vukuf-sure-bilgisi") !== "false")
  const [cuzBilgisiGoster, setCuzBilgisiGoster] = useState(() => localStorage.getItem("vukuf-cuz-bilgisi") !== "false")
  const [hizbBilgisiGoster, setHizbBilgisiGoster] = useState(() => localStorage.getItem("vukuf-hizb-bilgisi") !== "false")
  // SAYFA BİLGİSİ (5 Kasım 2026) — menü modunda alttaki bilgi şeridinde sayfa numarası.
  // Bar (üst/alt) kipinde bardaki "Sayfaya Gitme" düğmesi zaten sayfayı gösteriyor.
  const [sayfaBilgisiGoster, setSayfaBilgisiGoster] = useState(() => localStorage.getItem("vukuf-kuran-sayfa-bilgisi") !== "false")
  const [sureMenuGoster, setSureMenuGoster]   = useState(() => localStorage.getItem("vukuf-btn-sure")   !== "false")
  const [kayitGoster, setKayitGoster]         = useState(() => localStorage.getItem("vukuf-btn-kayit")  !== "false")
  const [sayfaGitGoster, setSayfaGitGoster]   = useState(() => localStorage.getItem("vukuf-btn-sayfa")  !== "false")
  const [sadeModGoster, setSadeModGoster]     = useState(() => localStorage.getItem("vukuf-btn-sade")   !== "false")
  const [temaGoster, setTemaGoster]           = useState(() => localStorage.getItem("vukuf-btn-tema")   !== "false")
  const [yaziTipiGoster, setYaziTipiGoster] = useState(() => localStorage.getItem("vukuf-btn-yazitipi") !== "false")
  const [otoOynatGoster, setOtoOynatGoster] = useState(() => localStorage.getItem("vukuf-btn-otooynat") !== "false")
  const [tekrarBtnGoster, setTekrarBtnGoster] = useState(() => localStorage.getItem("vukuf-btn-tekrar") !== "false")
  const [bilgiGoster, setBilgiGoster] = useState(() => localStorage.getItem("vukuf-btn-bilgi") !== "false")   // işaret/tecvid bilgi paneli butonu
  const [gorselGoster, setGorselGoster] = useState(() => localStorage.getItem("vukuf-btn-gorsel") !== "false") // âyet paylaşım görseli butonu
  const [paylasGoster, setPaylasGoster] = useState(() => localStorage.getItem("vukuf-btn-paylas") !== "false") // âyet bağlantısı paylaşma (18 Ekim 2026)
  const [hifzGoster, setHifzGoster] = useState(() => localStorage.getItem("vukuf-btn-hifz") !== "false")
  const [incelemeGoster, setIncelemeGoster] = useState(() => localStorage.getItem("vukuf-btn-inceleme") !== "false")   // 19 Aralık 2026
  const [bolumGoster, setBolumGoster] = useState(() => localStorage.getItem("vukuf-btn-bolum") !== "false")   // 20 Aralık 2026
  const [bolumModu, setBolumModu] = useState(false)   // menü kancası bunu okuduğu için yukarıda
  // Kelime penceresindeki düğmeler (19 Aralık 2026) — { kelime, ayet, inceleme }; sesler açık, İnceleme (21 Aralık 2026) kapalı başlar
  const [kelimePencereSes, setKelimePencereSes] = useState(() => {
    try { const v = JSON.parse(localStorage.getItem("vukuf-kelime-pencere-ses") || "null"); return { kelime: v?.kelime !== false, ayet: v?.ayet !== false, inceleme: v?.inceleme === true } } catch { return { kelime: true, ayet: true, inceleme: false } }
  })
  const kelimePencereSesYaz = (deg) => setKelimePencereSes(p => {
    const y = { ...p, ...deg }
    try { localStorage.setItem("vukuf-kelime-pencere-ses", JSON.stringify(y)) } catch { /* yoksay */ }
    return y
  })
  const [bilgiAcik, setBilgiAcik] = useState(false)
  // Buton sıralaması: alt bar flex olduğundan sıra CSS `order` ile veriliyor (JSX yeri değişmez).
  const [butonSirasi, setButonSirasi] = useState(() => {
    try {
      const k = JSON.parse(localStorage.getItem("vukuf-buton-sirasi") || "null")
      if (Array.isArray(k)) {
        const temiz = k.filter(x => VARSAYILAN_SIRA.includes(x))
        // Yeni düğme varsayılan sıradaki komşusunun arkasına girer (ör. İnceleme → Hıfz'ın yanına)
        for (const x of VARSAYILAN_SIRA) {
          if (temiz.includes(x)) continue
          const onceki = VARSAYILAN_SIRA[VARSAYILAN_SIRA.indexOf(x) - 1]
          const yer = temiz.indexOf(onceki)
          if (yer >= 0) temiz.splice(yer + 1, 0, x); else temiz.push(x)
        }
        return temiz
      }
    } catch {}
    return VARSAYILAN_SIRA
  })
  const [butonTaraf, setButonTaraf] = useState(() => {
    try {
      const k = JSON.parse(localStorage.getItem("vukuf-buton-taraf") || "null")
      if (k && typeof k === "object") return { ...VARSAYILAN_TARAF, ...k }
    } catch {}
    return VARSAYILAN_TARAF
  })
  const [siraAcik, setSiraAcik] = useState(false)
  const [siraTaslak, setSiraTaslak] = useState(VARSAYILAN_SIRA)      // kaydedilene dek uygulanmaz
  const [tarafTaslak, setTarafTaslak] = useState(VARSAYILAN_TARAF)
  const [sifirlaOnay, setSifirlaOnay] = useState(false)
  const sira = (k) => { const i = butonSirasi.indexOf(k); return i === -1 ? 99 : i }
  const siraSensors = useSensors(
    // Sürükleme KOLAY başlasın: kısa mesafe / kısa basılı tutma
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 110, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )
  const siraPaneliAc = () => {
    setSiraTaslak(butonSirasi); setTarafTaslak(butonTaraf); setSifirlaOnay(false); setSiraAcik(true)
  }
  const siraKaydet = () => {
    setButonSirasi(siraTaslak); setButonTaraf(tarafTaslak)
    localStorage.setItem("vukuf-buton-sirasi", JSON.stringify(siraTaslak))
    localStorage.setItem("vukuf-buton-taraf", JSON.stringify(tarafTaslak))
    setSiraAcik(false)
  }   // döngü/tekrar barda görünsün mü (sade modda da geçerli)
  // Sade modda GİZLENECEK öğeler (true = gizli). 3 Kasım 2026: sade modda
  // başlangıçta düğmelerden yalnız Geri, Sûre menüsü, Yazı tipi, Otomatik kaydırma ve Ayarlar;
  // bilgilerden yalnız OKUMA ZAMANI ve HİZB gizli (sayfa, sûre, cüz görünür). Gerisi Ayarlar →
  // Sade mod içeriklerinden açılabilir. Kayıtlı tercihi olanlarda değişmez; Ayarlar → Okuma
  // ekranı'ndan mod yeniden seçilince bu varsayılanlara dönülür.
  const [sadeGizli, setSadeGizli] = useState(() => {
    try { const v = JSON.parse(localStorage.getItem("vukuf-kuran-sade-gizli") || "null"); if (v && typeof v === "object") return v } catch {}
    const d = {}
    SADE_OGELERI.forEach(o => { if (!["sureMenu", "yaziTipi", "otoOynat", "sayfaGit", "sureBilgisi", "cuzBilgisi"].includes(o.key)) d[o.key] = true })
    return d
  })
  const [sadeIcerikAcik, setSadeIcerikAcik] = useState(false)   // "Sade Mod İçerikleri" bölümü açık mı
  const [gorunumAcik, setGorunumAcik] = useState(false)
  

const maxWidth = useMemo(() => 
  `${Math.round((isMobile ? 480 : 720) * (yaziBoyutu / 20))}px`
, [isMobile, yaziBoyutu])

  // ── Scrollbar (natif değil; kendi çizdiğimiz kaplama tutamak)
  const [scrollbarGorunur, setScrollbarGorunur] = useState(false)
  const scrollbarTimeoutRef = useRef(null)
  const sbTutamakRef = useRef(null)     // kaplama tutamağın DOM düğümü
  const sbSurukleRef = useRef(null)     // fare ile sürükleme durumu
  const sbCerceveRef = useRef(0)        // rAF kimliği (kare başına tek yazma)
  const sbIcerikRef = useRef(null)      // kaydırılan içerik sarmalayıcısı (boy değişimi izlenir)


  // ── Paneller
  const [aaAcik, setAaAcik]                     = useState(false)
  const [temaAcik, setTemaAcik]                 = useState(false)
  const [ayarlarAcik, setAyarlarAcik]           = useState(false)
  const [ozelTemaPanelAcik, setOzelTemaPanelAcik] = useState(false)
  const [sayfaGitAcik, setSayfaGitAcik] = useState(false)
  const [sayfaGitInput, setSayfaGitInput] = useState("")
  // Bardaki sayfa göstergesi tipi: "tam" (202/604) | "sayfa" (202) | "ikon" (yalnız simge)
  const [sayfaGosterim, setSayfaGosterim] = useState(() => localStorage.getItem("vukuf-kuran-sayfa-gosterim") || "sayfa")
  const [sayfaGosterimAcik, setSayfaGosterimAcik] = useState(false)

  // ── Özel tema
  const [ozelRenkler, setOzelRenkler] = useState(() => {
    const k = localStorage.getItem("vukuf-ozel-tema")
    return k ? JSON.parse(k) : {
      background: "#f5f0e8", surface: "#ffffff", text: "#2c2418",
      textSecondary: "#6b5b4e", accent: "#8b5e3c",
      border: "#d4c5b0", lugatHighlight: "#c41e3a", ayetNoRengi: "#8b5e3c",
    }
  })
  const [aktifRenk, setAktifRenk] = useState(null)
  // Renkler kaydetmeden uygulanır; kaydedince pencere açık kalır (components/OzelTemaTaslak.jsx)
  const ozelTaslak = useTemaTaslagi({
    acik: ozelTemaPanelAcik, taslak: ozelRenkler, setTaslak: setOzelRenkler,
    kaydetFn: (t) => {
      ozelTemaKaydetFromContext(t, t.id)
      // Tema panelindeki tek tek renk ezmeleri temanın üstüne biner; kaydedilen renkler görünsün diye temizlenir
      setYaziRengi(""); setAyetNoRengi("")
    },
    kapatFn: () => { setAktifRenk(null); setOzelTemaPanelAcik(false) },
  })

  // ── Aa paneli: açılır bölümler
  // TEK AÇIK BÖLÜM. Panel çok uzamıştı; kaydırıcıları "boyut" bölümünün altına
  // alıp aynı anda tek bölüm açık tutmak paneli varsayılan hâlinde birkaç satıra
  // indiriyor. İki ayrı bayrak yerine tek bir durum: hangisi açıksa o.
  const [acikBolum, setAcikBolum] = useState(null)   // null | "boyut" | "font"  (eski açılır bölümler — artık sekme)
  // Yazı paneli SEKMESİ (açılır bölümlerin yerine) — son açılan hatırlanıyor
  const [aaSekme, setAaSekme] = useState(() => sekmeOku("vukuf-kuran-aa-sekme", "boyut", ["boyut", "font", "sayfa", "renk", "arayuz"]))
  const aaSekmeSec = (id) => { setAaSekme(id); sekmeYaz("vukuf-kuran-aa-sekme", id) }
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
  const [arapcaFontId, setArapcaFontId] = useState(() => {
    // Listeden kalkmış bir font kayıtlıysa (ör. artık bulunmayan "Indopak")
    // varsayılana dön — yoksa hiçbir satır seçili görünmez.
    const k = localStorage.getItem("vukuf-kuran-arapca-font")
    return ARAPCA_FONTLAR.some(f => f.id === k) ? k : "kfgqpc"
  })
  const aktifArapcaFont = ARAPCA_FONTLAR.find(f => f.id === arapcaFontId) || ARAPCA_FONTLAR[0]
  const [mealFontId, setMealFontId] = useState(() => {
    try { const k = localStorage.getItem("vukuf-kuran-meal-font"); return MEAL_FONTLARI.some(f => f.id === k) ? k : "SouvenirDemi" } catch { return "SouvenirDemi" }
  })
  const aktifMealFont = MEAL_FONTLARI.find(f => f.id === mealFontId) || MEAL_FONTLARI[0]
  // Meal gösteren bütün yerler (sayfa, balonlar, meal penceresi, bölüm modu) bu değişkeni okur
  useEffect(() => {
    try { localStorage.setItem("vukuf-kuran-meal-font", mealFontId) } catch { /* yoksay */ }
    const kok = document.documentElement
    kok.style.setProperty("--kuran-meal-font", aktifMealFont.style)
    return () => kok.style.removeProperty("--kuran-meal-font")
  }, [mealFontId]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Kullanıcı renk tercihleri (OkumaEkrani'ndaki "Sıfırla"lı yapının aynısı)
  // Boş dize = "tercih yok, temanın rengi geçerli". Özel Tema panelinden farkı:
  // burası seçili temayı DEĞİŞTİRMEZ, yalnız üstüne biner; tek tıkla sıfırlanır.
  const [yaziRengi, setYaziRengi] = useState(() => localStorage.getItem("vukuf-kuran-yazi-renk") || "")
  const [ayetNoRengi, setAyetNoRengi] = useState(() => localStorage.getItem("vukuf-kuran-ayetno-renk") || "")
  useEffect(() => { localStorage.setItem("vukuf-kuran-yazi-renk", yaziRengi || "") }, [yaziRengi])
  useEffect(() => { localStorage.setItem("vukuf-kuran-ayetno-renk", ayetNoRengi || "") }, [ayetNoRengi])

  // Tema + tercihler. Hiç tercih yoksa HAM nesnenin KİMLİĞİ korunur; böylece
  // MushafSayfa'nın `a.theme !== b.theme` memo karşılaştırması boşa bozulmaz.
  const theme = useMemo(() => {
    if (!yaziRengi && !ayetNoRengi) return temaTaban
    const t = { ...temaTaban }
    if (yaziRengi) t.text = yaziRengi
    if (ayetNoRengi) t.ayetNoRengi = ayetNoRengi
    return t
  }, [temaTaban, yaziRengi, ayetNoRengi])

  // ── Okuma süresi
  const [bugunSure, setBugunSure] = useState(() =>
    parseInt(localStorage.getItem(bugunAnahtari()) || "0")
  )
  const menuKapatildiRef = useRef(false)
  // ── Sure menüsü
  const [menuAcik, setMenuAcik]   = useState(false)
  const [menuArama, setMenuArama] = useState("")
  const [acikSure, setAcikSure]   = useState(null)
  const [anaBaslik, setAnaBaslik] = useState(null)   // iki çekmece de KAPALI başlar; oturum içinde hatırlanır
  // SÛRE SIRASI (15 Ekim 2026): mushaf | nüzul | alfabetik — seçim hatırlanır, "Sıfırla" onaysız
  const [sureSira, setSureSiraHam] = useState(() => siraOku(SURE_SIRA_ANAHTAR, SURE_SIRALARI, "mushaf"))
  const setSureSira = (v) => { setSureSiraHam(v); siraYaz(SURE_SIRA_ANAHTAR, v, "mushaf") }
  const [cuzArama, setCuzArama] = useState("")
  const [acikCuz, setAcikCuz]     = useState(null)
  const [ayetArama, setAyetArama] = useState({})

  // ── Otomatik kaydırma
  const [otomatikKaydirma, setOtomatikKaydirma] = useState(false)
  const [kaydirmaHizi, setKaydirmaHizi] = useOtoKaydirmaHizi()   // 1–40, iki ekranda ortak (16 Kasım 2026)
  const [kaydirmaMenu, setKaydirmaMenu] = useState(false)       // alttaki kaydırma menüsü
  const [otoDurdu, setOtoDurdu] = useState(false)               // dokunuşla / menüden duraklatıldı
  const [otoEtkilesim, setOtoEtkilesim] = useOtoEtkilesim()     // kayarken kelime/âyet dokunuşu (parmak düğmesi)
  const [duraklatildi, setDuraklatildi] = useState(false)
  const otomatikRef = useRef(null)

  // Panel açık mı kontrolü
  const herhangiPanelAcik = aaAcik || temaAcik || ozelTemaPanelAcik || popup !== null

  // ════════════════════════════════════════════════════════════════
  // EFFECT'LER
  // ════════════════════════════════════════════════════════════════

  useEffect(() => { localStorage.setItem("vukuf-kuran-yazi-boyutu", String(yaziBoyutu))     }, [yaziBoyutu])
  useEffect(() => { barKonumYaz(barKonum) }, [barKonum])
  // Menü modunda bar yerinde durmaz; menüden çıkınca bar görünür
  useEffect(() => { setBarGorunur(!ortaBar) }, [ortaBar])
  useEffect(() => { localStorage.setItem("vukuf-sade-mod",          String(sadeMode))       }, [sadeMode])
  useEffect(() => { localStorage.setItem("vukuf-otomatik-gizleme",  String(otomatikGizleme))}, [otomatikGizleme])
  useEffect(() => { localStorage.setItem("vukuf-gizleme-suresi",    String(gizlemeSuresi))  }, [gizlemeSuresi])
  useEffect(() => { if (geriYuklendiRef.current) localStorage.setItem("vukuf-son-sayfa", String(mevcutSayfa)) }, [mevcutSayfa])
  useEffect(() => { localStorage.setItem("vukuf-kuran-sayfa-gosterim", sayfaGosterim)       }, [sayfaGosterim])
  useEffect(() => { localStorage.setItem("vukuf-satir-araligi",     String(satirAraligi))   }, [satirAraligi])
  useEffect(() => { localStorage.setItem("vukuf-harf-araligi",      String(harfAraligi))    }, [harfAraligi])
  useEffect(() => {
    localStorage.setItem("vukuf-okuma-zamani", String(sureGoster))
    localStorage.setItem("vukuf-sure-bilgisi", String(sureBilgisiGoster))
    localStorage.setItem("vukuf-cuz-bilgisi",  String(cuzBilgisiGoster))
    localStorage.setItem("vukuf-hizb-bilgisi", String(hizbBilgisiGoster))
    localStorage.setItem("vukuf-kuran-sayfa-bilgisi", String(sayfaBilgisiGoster))
    localStorage.setItem("vukuf-btn-sure",     String(sureMenuGoster))
    localStorage.setItem("vukuf-btn-kayit",    String(kayitGoster))
    localStorage.setItem("vukuf-btn-sayfa",    String(sayfaGitGoster))
    localStorage.setItem("vukuf-btn-sade",     String(sadeModGoster))
    localStorage.setItem("vukuf-btn-tema",     String(temaGoster))
    localStorage.setItem("vukuf-btn-yazitipi", String(yaziTipiGoster))
    localStorage.setItem("vukuf-btn-otooynat", String(otoOynatGoster))
    localStorage.setItem("vukuf-btn-tekrar",   String(tekrarBtnGoster))
    localStorage.setItem("vukuf-btn-bilgi",    String(bilgiGoster))
    localStorage.setItem("vukuf-btn-gorsel",   String(gorselGoster))
    localStorage.setItem("vukuf-btn-paylas",   String(paylasGoster))
    localStorage.setItem("vukuf-btn-hifz",     String(hifzGoster))
    localStorage.setItem("vukuf-btn-inceleme", String(incelemeGoster))
    localStorage.setItem("vukuf-btn-bolum", String(bolumGoster))
  }, [sureGoster, sureBilgisiGoster, cuzBilgisiGoster, hizbBilgisiGoster, sayfaBilgisiGoster, sureMenuGoster, kayitGoster, sayfaGitGoster, sadeModGoster, temaGoster, yaziTipiGoster, otoOynatGoster, tekrarBtnGoster, bilgiGoster, gorselGoster, paylasGoster, hifzGoster, incelemeGoster, bolumGoster])
  useEffect(() => { try { localStorage.setItem("vukuf-kuran-sade-gizli", JSON.stringify(sadeGizli)) } catch {} }, [sadeGizli])


  useEffect(() => {
    sureSayacRef.current = setInterval(() => {
      setBugunSure(prev => {
        const yeni = prev + 1
        localStorage.setItem(bugunAnahtari(), String(yeni))
        return yeni
      })
    }, 1000)
    return () => clearInterval(sureSayacRef.current)
  }, [])

  useEffect(() => {
    const font = ARAPCA_FONTLAR.find(f => f.id === arapcaFontId)
    
    const url = font?.google 
      ? `https://fonts.googleapis.com/css2?family=${font.google}&display=swap`
      : font?.cdnUrl || null

    if (url) {
      const linkId = `kuran-font-${arapcaFontId}`
      if (!document.getElementById(linkId)) {
        const link = document.createElement("link")
        link.id   = linkId
        link.rel  = "stylesheet"
        link.href = url
        document.head.appendChild(link)
      }
    }
    localStorage.setItem("vukuf-kuran-arapca-font", arapcaFontId)
    // Fontu önden yükle (akış modelinde ölçüm tazeleme gerekmez; tarayıcı doğal akışta yeniden dizer)
    try {
      const aile = (font?.style.match(/'[^']+'|"[^"]+"|[^,]+/) || [""])[0].trim()
      if (aile && document.fonts && document.fonts.load) document.fonts.load(`24px ${aile}`).catch(() => {})
    } catch {}
  }, [arapcaFontId])

  // KAYIT KOYMA KİPİ (14 Kasım 2026) — Kayıt düğmesi doğrudan kayıt koyma kipini açar; çarpıyla kapanır. Eskiden kip 3 sn sonra kendiliğinden kapanıyordu;
  // artık satıra dokununca, alttaki şeridin çarpısıyla ya da Kayıt düğmesine yeniden basınca
  // kapanır. Kip açıkken bar kilitli (gizlenmez).
  useEffect(() => { setBarKilitli(kayitKonumModu) }, [kayitKonumModu])
  
  useEffect(() => {
    fetch("/kuran-mushaf.json")
      .then(r => r.json())
      .then(data => { setMushafData(data); setYukleniyor(false) })
      .catch(() => setYukleniyor(false))
  }, [])

  // ── Otomatik kaydırma (rAF + zaman-tabanlı, alt-piksel)
  // ESKİ: setInterval ile her seferinde tam 1px → hız 1'de 5px/sn (sürünüyordu) ve 1px'lik
  // sıçramalar "sekme" olarak görünüyordu; kare süresiyle senkron olmadığı için de titriyordu.
  // YENİ: requestAnimationFrame ile geçen SÜREYE göre kesirli ilerleme (px/sn). Her karede
  // ekran yenilemesiyle senkron, alt-piksel → tamamen pürüzsüz. Hız kademeleri geometrik
  // ilerler; 1 rahat okuma temposu, 10 hızlı tarama.
  /* 16 Kasım 2026 — motor ortak dosyada (data/hooks/useOtoKaydirma.js; bu ekrandaki rAF motoru
     oraya taşındı, hız 40'a çıktı): basılı tutma durdurur, elle kaydırma (yukarı da) zorlanmaz,
     kısa dokunuş alttaki KAYDIRMA MENÜSÜNÜ açar/kapatır; çarpı modu kapatır. */
  /* Dokunuş (16 Kasım 2026): menü açıkken → menü gizlenir, kayma sürer; menü kapalı ve
     kayarken → duraklar, menü (Devam düğmesiyle) açılır; duraklamışken menü kapalıysa → menü açılır. */
  /* Parmak düğmesi yalnız etkileşimli bir şey varken (16 Kasım 2026): kelime dokunuşu açıksa kelimeler, âyet meali açıksa
     âyet no / sûre başlığı geçer; ikisi de yoksa düğme görünmez, her dokunuş menüyü yönetir. */
  const otoEtkSecici = [kelimeDokunAcik ? '[data-kelime="1"]' : null, ayetMeali ? "[data-sure][data-ayet], [data-sure-baslik]" : null].filter(Boolean).join(", ")
  const otoEtkVar = !!otoEtkSecici
  const otoEtkAcik = otoEtkilesim && otoEtkVar
  const { hedefRef: otoHedefRef } = useOtoKaydirma({
    elRef: scrollRef, acik: otomatikKaydirma, hiz: kaydirmaHizi, durdu: otoDurdu,
    // Parmak düğmesi açıkken kelime / âyet no / sûre başlığı dokunuşu kendi penceresini açar, kayma sürer
    etkilesim: otoEtkAcik, etkilesimSecici: otoEtkSecici || null,
    onDokun: () => {
      if (popup) { setPopup(null); return }          // açık pencere varsa dokunuş onu kapatır
      if (kaydirmaMenu) { setKaydirmaMenu(false); return }
      if (!otoDurdu) setOtoDurdu(true)
      setKaydirmaMenu(true)
    },
    onSon: () => setOtomatikKaydirma(false),
    dokunEngel: () => kayitKonumModu || !!kelimeRenkSecRef.current,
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

  // menuAcik useEffect — dışarı tıklayınca kapat
  useEffect(() => {
    if (!menuAcik) return
    function disariTikla(e) {
      const menu = document.querySelector('.sure-menusu')
      if (menu && !menu.contains(e.target)) {
        menuKapatildiRef.current = true
        setMenuAcik(false)
        setTimeout(() => { menuKapatildiRef.current = false }, 100)
      }
    }
    document.addEventListener('mousedown', disariTikla, true)
    return () => document.removeEventListener('mousedown', disariTikla, true)
  }, [menuAcik])

  const [barYuksekligi, setBarYuksekligi] = useState(48)
  /* ⚠ BAR DÜĞÜMÜ DURUMDA TUTULUYOR — ÖLÇÜMÜN KAYNAK HATASI BUYDU.
     `Bar` ağaçta İKİ AYRI YERDE render ediliyor ({barKonum === "ust" && Bar} ve
     {barKonum === "alt" && Bar}). Konum değişince React eskisini söküp yenisini
     monte ediyor, yani DOM düğümü DEĞİŞİYOR. Ölçüm efektinin bağımlılığı
     [yukleniyor] olduğu için efekt yeniden çalışmıyor ve ResizeObserver
     SÖKÜLMÜŞ düğümü gözlemeye devam ediyordu → `barYuksekligi` eski konumun
     değerinde donuyordu. PWA'da iki konumun yüksekliği çok farklı (üstte çentik
     payı var, altta yok), sonuç: bar aşağı alınınca oynatıcı çubuğu barın epey
     ÜSTÜNDE kalıyor, yukarı alınınca saatin/perdenin ALTINA giriyordu.
     Çözüm: düğümü geri-çağırma ref'i ile DURUMA yazmak; düğüm değişince efekt
     kendiliğinden yeniden bağlanıyor. Bağımlılık listesi unutmaya kapalı. */
  const [barDugumu, setBarDugumu] = useState(null)
  const barOlcRef = useCallback((el) => setBarDugumu(el), [])
  // PWA (standalone) modu: iOS'ta safe-area-inset-bottom gerçek ~34px → alt bar fazla boşluklu.
  // Tarayıcıda inset ≈0. Bu yüzden safe-area'yı yalnız PWA'da bir miktar kırpıyoruz.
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
  // PWA'da alt barın DOĞRUDAN alt boşluğu (px). Büyüt = daha çok, küçült = daha az. Web etkilenmez.
  const pwaAltBosluk = 8
  const [playerYuk, setPlayerYuk] = useState(0)  // PlayerBar'ın ÖLÇÜLEN yüksekliği
  // Bar TEK SATIRA sığmıyor mu? Sığmıyorsa iki şey yapılır:
  //  1) sol/sağ yaslama bırakılır (ortada boşluk kalmasın, öğeler sırayla ortalansın),
  //  2) öğeler tespit edilen SATIR SAYISINA DENGELİ dağıtılır (barSatirOlc). Doğal sarma
  //     1. satırı tıka basa doldurup 2. satırı neredeyse boş bırakıyordu; bunun yerine gereken
  //     satır sayısı bulunur ve öğeler satır genişlikleri birbirine en yakın olacak biçimde
  //     bölünür. Kırma noktalarına tam genişlikte, yüksekliksiz görünmez ayraç konur.
  const [barCokSatir, setBarCokSatir] = useState(false)
  const [barSatirKes, setBarSatirKes] = useState([])   // ayraçların order değerleri

useLayoutEffect(() => {
  if (!barDugumu) return
  const olcSatir = () => {
    const el = barDugumu
    if (!el) return
    const { cokSatir, kes } = barSatirOlc(el)
    setBarCokSatir(cokSatir)
    setBarSatirKes(p => (p.length === kes.length && p.every((v, i) => v === kes[i]) ? p : kes))
  }
  const observer = new ResizeObserver(() => {
    // offsetHeight = padding + border dahil (contentRect padding'i atlıyordu → player bara biniyordu)
    if (!ortaBarRef.current) setBarYuksekligi(Math.ceil(barDugumu.offsetHeight))
    olcSatir()
  })
  observer.observe(barDugumu)
  return () => observer.disconnect()
  // ⚠ BAĞIMLILIK DİZİSİ ŞARTTI — eskiden YOKTU ve bu bir döngü kuruyordu:
  // dizi olmayınca efekt HER RENDER'DA yeniden çalışıyor, temizleyici observer'ı
  // söküyor, yerine YENİ bir ResizeObserver kuruluyor. Yeni observer ilk gözlemi
  // ANINDA bildirir; o geri çağırma setBarYuksekligi + olcSatir çağırır; değer
  // değiştiyse yeni render olur; yeni render yine yeni observer kurar...
  // Normalde değerler oturunca duruyor, ama EKRAN DÖNERKEN bar yüksekliği ve
  // sarma düzeni gerçekten değiştiği için salınım büyüyor. Telefonda ölçüldü:
  // bir dönmede bileşen 14-22 kez render oluyordu (rozetteki RND) ve her render
  // 604 sayfa ögesini baştan geçiyor. Blokun asıl kaynağı burası.
  // `yukleniyor` bağımlılıkta ÇÜNKÜ kitap yüklenirken bar henüz DOM'da değil
  // (yukarıda erken return var); dizi boş bırakılırsa efekt bir daha hiç
  // çalışmaz ve bar hiç ölçülmez. (Aynı tuzağa OkumaEkrani'nde düşülmüştü.)
}, [barDugumu, yukleniyor])

// Player kapanınca ölçülen yüksekliği sıfırla (tahmine dön)
useEffect(() => { if (player.durum === "kapali") setPlayerYuk(0) }, [player.durum])


// Arayüz ölçeği ortak depoda (17 Kasım 2026, data/arayuzOlcegi.js): Ayarlar → Düğme boyutu'ndan
// da değişir, eser ekranıyla aynı değer; geniş ekranda (web) otomatik değer daha büyük.
const [barUiOlcegi, setBarUiOlcegi] = useBarOlcegi()
const [altBilgiOlcegi] = useBilgiOlcegi()   // alt bilgi şeridi (20 Aralık 2026): arayüzden ayrı ayarlanabilir

// Bir bar öğesi sade modda görünür mü? (sade değilse hep görünür; sade modda sadeGizli'ye bağlı)
const sadeGorunur = (key) => !(sadeMode && sadeGizli[key])

const gorunurOgeSayisi = useMemo(() => {
  let n = 2 // Geri + Ayarlar
  if (sureMenuGoster && sadeGorunur("sureMenu")) n++
  if (kayitGoster && sadeGorunur("kayit")) n++
  if (sayfaGitGoster && sadeGorunur("sayfaGit")) n++
  if (tekrarBtnGoster && sadeGorunur("tekrar")) n++
  if (bilgiGoster && sadeGorunur("bilgi")) n++
  if (gorselGoster && sadeGorunur("gorsel")) n++
  if (paylasGoster && sadeGorunur("paylas")) n++
  if (hifzGoster && sadeGorunur("hifz")) n++
  if (incelemeGoster && sadeGorunur("inceleme")) n++
  if (bolumGoster && sadeGorunur("bolum")) n++
  if (yaziTipiGoster && sadeGorunur("yaziTipi")) n++
  if (otoOynatGoster && sadeGorunur("otoOynat")) n++
  if (sadeModGoster) n++
  if (temaGoster && sadeGorunur("tema")) n++
  if (sureGoster && sadeGorunur("okumaZamani")) n++
  if (sureBilgisiGoster && sadeGorunur("sureBilgisi")) n++
  if ((cuzBilgisiGoster && sadeGorunur("cuzBilgisi")) || (hizbBilgisiGoster && sadeGorunur("hizbBilgisi"))) n++
  return n
}, [sureMenuGoster, kayitGoster, sayfaGitGoster, tekrarBtnGoster, bilgiGoster, gorselGoster, paylasGoster, hifzGoster, incelemeGoster, bolumGoster, yaziTipiGoster, otoOynatGoster,
    sadeModGoster, temaGoster, sureGoster, sureBilgisiGoster, cuzBilgisiGoster, hizbBilgisiGoster,
    sadeMode, sadeGizli])
const wrapAktif = isMobile && barUiOlcegi > 0.9 && gorunurOgeSayisi >= 5
const tekSatirYuksekligi = isMobile ? 44 : 36
const cokSatir = wrapAktif && barYuksekligi > tekSatirYuksekligi * 1.0

  // ════════════════════════════════════════════════════════════════
  // BAR FONKSİYONLARI
  // ════════════════════════════════════════════════════════════════

  const barGoster = useCallback(() => {
    if (sadeMode || !otomatikGizleme || ortaBarRef.current) return
    setBarGorunur(true)
    if (barZamanRef.current) {
      clearTimeout(barZamanRef.current)
    }
    if (!sureliGizleme) return   // kaydırma yönüne göre: zamanlayıcı yok
    barZamanRef.current = setTimeout(() => {
      setBarGorunur(false)
    }, gizlemeSuresi * 1000)
  }, [otomatikGizleme, sureliGizleme, gizlemeSuresi, sadeMode])

  const barGizle = useCallback(() => {
    if (barZamanRef.current) {
      clearTimeout(barZamanRef.current)
      barZamanRef.current = null
    }
    if (otomatikGizleme) {
      setBarGorunur(false)
    }
  }, [otomatikGizleme])

  // ── Bar toggle (görünür/gizli değiştir)
  const barToggle = useCallback(() => {
  if (menuAcikRef.current) {
    setMenuAcik(false)
    return
  }
  if (herhangiPanelAcik) return
  if (ortaBarRef.current) return            // menü modunda tek dokunuş barı açıp kapamaz
  if (barZamanRef.current) {
    clearTimeout(barZamanRef.current)
    barZamanRef.current = null
  }
  setBarGorunur(prev => {
    const yeni = !prev
    // Bar göründüğünde otomatik gizleme timer'ı başlat
    if (yeni && sureliGizleme && !sadeMode) {
      barZamanRef.current = setTimeout(() => {
        setBarGorunur(false)
      }, gizlemeSuresi * 1000)
    }
    return yeni
  })
}, [herhangiPanelAcik, sureliGizleme, gizlemeSuresi, sadeMode])

  // Kaydırma yönüne göre gizleme: aşağı kaydırınca gizlenir, yukarı kaydırınca görünür (panel açıkken dokunulmaz)
  const panelAcikRef = useRef(false)
  panelAcikRef.current = herhangiPanelAcik
  useKaydirmaylaBar({ etkin: otomatikGizleme && gizlemeTipi === "kaydirma" && !ortaBar && !sadeMode,
    kapRef: scrollRef, setGorunur: setBarGorunur, engelRef: panelAcikRef, hazir: !yukleniyor })

  // ── MENÜ GİBİ BAR ("orta") ─────────────────────────────────────────────────
  const ortaMenu = useOrtaMenu({
    aktif: ortaBar,
    // Otomatik kaydırma sürerken tek dokunuş menüyü açsın (kayma "akarken dokunma" sayılmasın)
    otoKaydiriyor: () => otomatikKaydirma,
    // Bir panel açıkken dokunma menüyü açmaz; otomatik kaydırmada dokunuş kaydırma menüsünü açar
    engelli: () => otomatikKaydirma || ayarlarAcik || aaAcik || temaAcik || ozelTemaPanelAcik || sayfaGitAcik || menuAcik
      || kayitPaneliAcik || donguAyarAcik || bilgiAcik || !!gorselVeri || kayitKonumModu || izlemeModu || kariSecAcik || !!kelimeRenkSec
      // tek dokunma: açık kelime/âyet penceresi varken dokunuş onu kapatır, menüyü açmaz
      || popup !== null,
    // Kelime/âyet penceresinin İÇİ sayılmaz (saydam perdesi sayılır): pencere z-index 300
    haric: (el) => {
      if (el?.closest?.(".meal-pencere")) return true          // meal penceresinin içi
      // Dokunarak âyet seçme açık ve oynatıcı açıkken âyete/kelimeye dokunuş çalmaya gider, menüyü açmaz
      if (dokunCalRef.current && hifzPlayerRef.current && hifzPlayerRef.current.durum !== "kapali"
        && el?.closest?.("[data-kelime], [data-ayet]")) return true
      // İnceleme modunda kelimeye dokunuş paneli açar, menüyü açmaz
      if (incelemeModuRef.current && el?.closest?.("[data-kelime]")) return true
      if (incelemeSecimRef.current && el?.closest?.("[data-kelime], [data-ayet]")) return true
      for (let n = el; n && n !== document.body; n = n.parentElement) {
        const cs = window.getComputedStyle(n)
        if (cs.position === "fixed" && cs.zIndex === "300") return true
      }
      return false
    },
    secimKapsami: "[data-kelime], [data-ayet], [data-sure]",
    acilinca: () => setPopup(null),
    // Tema / özel tema paneli BİLEREK yok: menü açık kalsın, yeni tema menüde de görülsün
    kapatanlar: [ayarlarAcik, aaAcik, sayfaGitAcik, menuAcik, kayitPaneliAcik,
      donguAyarAcik, bilgiAcik, !!gorselVeri, kayitKonumModu, izlemeModu, gorselModu, paylasModu, hifzAcik, !!kelimeRenkSec, incelemeSecim,
      bolumModu],   // bölüm modu açılınca menü kapanır; çıkınca açık kalmış menü görünmesin
  })

  // ════════════════════════════════════════════════════════════════
  // SCROLLBAR FONKSİYONLARI
  // ════════════════════════════════════════════════════════════════

  const scrollbarGoster = useCallback(() => {
    setScrollbarGorunur(true)
    if (scrollbarTimeoutRef.current) {
      clearTimeout(scrollbarTimeoutRef.current)
    }
    scrollbarTimeoutRef.current = setTimeout(() => {
      // Sürükleme sürerken tutamak kaybolmasın
      if (sbSurukleRef.current) return
      setScrollbarGorunur(false)
    }, 2000)
  }, [])

  // Kaplama tutamağın boyu/konumu. React state'ine YAZMAZ — her scroll karesinde
  // yeniden render tetiklerse momentum kaydırma tökezler; doğrudan DOM'a yazılır.
  const sbTutamakYerlestir = useCallback(() => {
    sbCerceveRef.current = 0
    const el = scrollRef.current
    const tut = sbTutamakRef.current
    if (!el || !tut) return
    const gorunen = el.clientHeight
    const toplam = el.scrollHeight
    if (toplam <= gorunen + 1) { tut.style.height = "0px"; return }   // kaydırılacak şey yok
    const boy = Math.max(40, Math.round(gorunen * (gorunen / toplam)))
    const gezinme = gorunen - boy
    const oran = el.scrollTop / (toplam - gorunen)
    // Ray, kaydırma kutusunun kendi kutusudur. Kutu `position:relative` sarmalayıcının
    // içindedir; bar/player yüksekliği değişince offsetTop da değişir, sabit sayı yazmıyoruz.
    tut.style.top = `${el.offsetTop}px`
    tut.style.height = `${boy}px`
    tut.style.transform = `translateY(${Math.round(Math.min(1, Math.max(0, oran)) * gezinme)}px)`
  }, [])

  const sbTutamakTazele = useCallback(() => {
    if (sbCerceveRef.current) return
    sbCerceveRef.current = requestAnimationFrame(sbTutamakYerlestir)
  }, [sbTutamakYerlestir])

  // ── Scroll hızını algıla
  const scrollHiziAlgila = useCallback(() => {
    const el = scrollRef.current
    if (!el) return

    const suAn = Date.now()
    const deltaZaman = suAn - scrollHiziRef.current.sonZaman
    const deltaScroll = Math.abs(el.scrollTop - scrollHiziRef.current.sonScrollTop)

    // Mobil için daha hassas değerler
    const zamanEsik = isMobile ? 400 : 300
    const scrollEsik = isMobile ? 20 : 30
    
    if (deltaZaman < zamanEsik && deltaScroll > scrollEsik) {
      scrollHiziRef.current.scrollSayisi += 1
      
      // Mobilde 1 kez yeterli olsun
      const sayiEsik = isMobile ? 2 : 1
      if (scrollHiziRef.current.scrollSayisi >= sayiEsik) {
        scrollbarGoster()
        scrollHiziRef.current.scrollSayisi = 0
      }
    } else {
      scrollHiziRef.current.scrollSayisi = Math.max(0, scrollHiziRef.current.scrollSayisi - 1)
    }

    scrollHiziRef.current.sonScrollTop = el.scrollTop
    scrollHiziRef.current.sonZaman = suAn
    scrollOranRef.current = el.scrollHeight > el.clientHeight
      ? el.scrollTop / (el.scrollHeight - el.clientHeight)
      : 0
      localStorage.setItem("vukuf-son-scroll", String(el.scrollTop))
    }, [scrollbarGoster, isMobile])


    const menuAcikRef = useRef(false)

    useEffect(() => {
      menuAcikRef.current = menuAcik
    }, [menuAcik])
  // ════════════════════════════════════════════════════════════════
  // SCROLL OLAYLARI
  // ════════════════════════════════════════════════════════════════

  const handleScroll = useCallback(() => {
    scrollHiziAlgila()    // ← hız algılama ayrı devam eder (scroll oranı + kayıt)
    sbTutamakTazele()     // ← kaplama tutamağı konumla (rAF ile, kare başına bir kez)
    // Scrollbar HER kaydırmada belirir. Önceden yalnız scrollHiziAlgila içindeki
    // "hızlı kaydırma" eşiği (tek olayda >30px) tetikliyordu; yumuşak kaydırma ve
    // touchpad'de olay başına delta ~10-20px olduğu için eşik hiç geçilmiyor,
    // scrollbar hiç görünmüyordu. Tarayıcıda ölçülerek doğrulandı.
    scrollbarGoster()
    // Aa paneli açıkken kaydırılırsa font-ankorunu tazele
    if (aaAcikRef.current && ustSatirYakalaRef.current) fontAnkorRef.current = ustSatirYakalaRef.current()
  }, [scrollHiziAlgila, sbTutamakTazele, scrollbarGoster])

  // ════════════════════════════════════════════════════════════════
  // DOKUNMA FONKSİYONLARI
  // ════════════════════════════════════════════════════════════════

  // (Basılı tutunca durma artık useOtoKaydirma'da — 16 Kasım 2026)
  function dokunusBasladi() {}
  function dokunusBitti() {}

  // Scroll event listener'ları
  useEffect(() => {
  const scrollElement = scrollRef.current
    if (!scrollElement) return

    scrollElement.addEventListener('scroll', handleScroll, { passive: true })

    // Tembel sayfalar mount oldukça scrollHeight değişiyor → tutamağın boyu da
    // değişmeli. Sayfa boyu ölçüsü scroll olayı üretmediği için ayrıca izlenir.
    let ro = null
    try {
      ro = new ResizeObserver(() => sbTutamakTazele())
      ro.observe(scrollElement)
      // İçerik sarmalayıcısı: tembel sayfalar açıldıkça BOYU büyür, tutamak kısalmalı.
      if (sbIcerikRef.current) ro.observe(sbIcerikRef.current)
    } catch { ro = null }
    sbTutamakTazele()

    return () => {
      scrollElement.removeEventListener('scroll', handleScroll)
      try { ro && ro.disconnect() } catch { /* yoksay */ }
      if (sbCerceveRef.current) { cancelAnimationFrame(sbCerceveRef.current); sbCerceveRef.current = 0 }
      if (scrollbarTimeoutRef.current) {
        clearTimeout(scrollbarTimeoutRef.current)
      }
    }
  }, [handleScroll, sbTutamakTazele])

  /* ── KLAVYE YAKINLAŞMASI ──────────────────────────────────────────────────
     Bir yazı alanına odaklanınca iOS sayfayı yakınlaştırıyor, yazı bitince geri
     açmıyordu. Eskiden burada `ZOOM_SIFIRLA` adlı bir efekt vardı; hem bayrağı
     `false` (kapalı) idi hem de açık olsa bu sorunu çözemezdi: "pencere ölçüsü
     değiştiyse pinch değildir" kapısı, ölçüyü tam da klavyenin değiştirdiği
     durumu eliyordu. Ayrıntılı gerekçe ve yeni yaklaşım hooks/useZoomOnar.js'te.
     Dönme kilidi geçiriliyor: iOS'ta dönme sırasında viewport meta'sına yazmak
     yerleşimi eski genişlikte donduruyor (projenin bilinen tuzağı). */
  useZoomOnar({ etkin: isMobile, kilitRef: donmeKilidiRef })

  // ════════════════════════════════════════════════════════════════
  // VERİ HAZIRLAMA
  // ════════════════════════════════════════════════════════════════
  const { sayfaMap, sureler, toplamSayfa, sureSayfaLookup, ayetSayfaLookup } = useMushaf(mushafData, sayfaHaritaJson)
  // Bu üçü, kimliği sabit kalması gereken callback'lerden REF üzerinden okunur.
  // (Doğrudan bağımlılık verilirse useMushaf her render'da yeni nesne döndürdüğünde
  //  callback kimlikleri değişip aşağı doğru gereksiz yeniden hesaplama zinciri kuruluyor.)
  const mushafRef = useRef(null)
  mushafRef.current = { sayfaMap, ayetSayfaLookup, mevcutSayfa }

  // ── BİLGİ PANELİ ÖRNEKLERİ ──────────────────────────────────────────────────
  // Tarama ~50 bin kelime dolaşır; mushaf açılırken yapılırsa ilk kareyi geciktirir.
  // Bu yüzden YALNIZ panel ilk kez açıldığında çalışır ve sonucu ref'te durur;
  // aynı oturumda panel tekrar açılınca yeniden taranmaz.
  const isaretOrnekRef = useRef(null)
  const isaretOrnekleri = useMemo(() => {
    if (!bilgiAcik) return isaretOrnekRef.current
    if (isaretOrnekRef.current) return isaretOrnekRef.current
    if (!sayfaMap || !sayfaMap.size) return null
    isaretOrnekRef.current = isaretOrnekleriTara(sayfaMap)
    return isaretOrnekRef.current
  }, [bilgiAcik, sayfaMap])

  // Yedek örnekler [sûreNo, âyetNo] çifti olarak duruyor; sûre adı veriden okunur ki
  // panelde yazan ad ile menüde yazan ad aynı olsun (ikinci bir ad listesi tutmadan).
  const sureAdiVer = useCallback(
    (id) => sureler.find(s => s.id === id)?.isim || `Sûre ${id}`,
    [sureler]
  )

  // Aa paneli açılınca üst ayeti yakala (ref senkronu + ilk ankor)
  useEffect(() => { aaAcikRef.current = aaAcik }, [aaAcik])
  useEffect(() => { if (aaAcik) fontAnkorRef.current = ustSatirYakala() }, [aaAcik])
  // Font/boyut/aralık değişince: reflow sonrası aynı ayete geri çek (birkaç kez — reflow oturana dek)
  const fontIlkRef = useRef(true)
  useLayoutEffect(() => {
    if (fontIlkRef.current) { fontIlkRef.current = false; return }
    const ank = fontAnkorRef.current
    if (!ank) return
    ustSatirGeriYukle(ank)
    let r1, r2, t
    r1 = requestAnimationFrame(() => {
      ustSatirGeriYukle(ank)
      r2 = requestAnimationFrame(() => ustSatirGeriYukle(ank))
    })
    t = setTimeout(() => ustSatirGeriYukle(ank), 80)   // reflow geç oturursa son bir düzeltme
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); clearTimeout(t) }
  }, [yaziBoyutu, satirAraligi, harfAraligi, arapcaFontId, tamGenislik, kenarBosluk])

  const mevcutSureBilgisi = useMemo(() => {
    if (!sayfaMap?.size) return null
    const elemanlar = sayfaMap.get(mevcutSayfa) || []
    const sureBaslik = elemanlar.find(el => el.tip === "sure-baslik")
    if (sureBaslik) return sureBaslik.sure
    const kelime = elemanlar.find(el => el.tip === "kelime")
    return kelime?.sure || null
  }, [sayfaMap, mevcutSayfa])

  
  
  /* ── HIFZ: çalışılan âyetler ────────────────────────────────────────────
     Kelime sayıları SAYFADAN değil MUSHAF VERİSİNDEN alınıyor: bir âyet iki
     sayfaya bölünmüş olabiliyor, sayfadaki parçasına göre perdelenseydi
     "yarısı" kademesi âyetin yarısı değil sayfadaki parçasının yarısı olurdu. */
  // DÖNÜŞ: cüz sınırları ve dönüş dizisi mushaf verisinden (elle yazılmış tablo yok)
  const hifzDonusDizi = useMemo(() => {
    if (!hifzAcik || hifzEzber !== "donus" || !mushafData || !mushafData.length) return []
    return donusDizisi(cuzSayfalari(mushafData), hifzDonus.bas)
  }, [hifzAcik, hifzEzber, mushafData, hifzDonus.bas])
  const hifzDonusYer = hifzDonusDizi.length
    ? hifzDonusDizi[Math.max(0, Math.min(hifzDonus.sira || 0, hifzDonusDizi.length - 1))]
    : null
  // Çalışılan SAYFA: dönüşte dönüş dizisinin sayfası (kaydırınca kaymaz), öbürlerinde bulunulan sayfa
  const hifzSayfa = (hifzEzber === "donus" && hifzDonusYer) ? hifzDonusYer.sayfa : mevcutSayfa

  const hifzBirimler = useMemo(() => {
    if (!hifzAcik) return []
    const kelimeSay = (sureNo, ayetNo) => {
      const sr = mushafData.find(x => x.id === sureNo)
      const ay = sr && (sr.ayetler || []).find(y => y.no === ayetNo)
      return (ay && ay.kelimeler && ay.kelimeler.length) || 1
    }
    if (hifzKapsam === "sure" || hifzKapsam === "manuel") {
      const sr = mushafData.find(x => x.id === (hifzKapsam === "manuel" ? hifzManuel.sure : mevcutSureBilgisi?.id))
      if (!sr) return []
      // Manuelde yalnız yazılan âyet aralığı
      const bas = hifzKapsam === "manuel" ? Math.min(hifzManuel.bas, hifzManuel.son) : 1
      const son = hifzKapsam === "manuel" ? Math.max(hifzManuel.bas, hifzManuel.son) : Infinity
      return (sr.ayetler || []).filter(a => a.no >= bas && a.no <= son).map(a => ({
        anahtar: `${sr.id}:${a.no}`, sureNo: sr.id, ayetNo: a.no,
        kelime: (a.kelimeler || []).length || 1,
      }))
    }
    const els = (sayfaMap && sayfaMap.get(hifzSayfa)) || []
    const gorulen = new Set(), cikti = []
    for (const el of els) {
      if (el.tip !== "kelime") continue
      const k = `${el.sure.id}:${el.ayet.no}`
      if (gorulen.has(k)) continue
      gorulen.add(k)
      cikti.push({ anahtar: k, sureNo: el.sure.id, ayetNo: el.ayet.no, kelime: kelimeSay(el.sure.id, el.ayet.no) })
    }
    // Sayfanın üst/alt yarısı (sayfa ve dönüşte)
    return sayfaKismiSec(cikti, hifzKismi)
  }, [hifzAcik, hifzKapsam, hifzSayfa, hifzKismi, sayfaMap, mushafData, mevcutSureBilgisi, hifzManuel])

  // Zincirde bulunduğumuz âyet, liste kısalırsa taşmasın.
  // hifzAktif ÖĞRENME SIRASINDAKİ adım; aşağıdan yukarı ezberde adım 0 sayfanın
  // SON âyeti. hifzIndeks ise listedeki gerçek yer (perde ve odak bunu kullanır).
  const hifzSinir = Math.max(0, hifzBirimler.length - 1)
  const hifzAdim = Math.min(hifzAktif, hifzSinir)
  const hifzIndeks = hifzYon === "asagi" ? hifzSinir - hifzAdim : hifzAdim
  // Kimliği sabit kalması gereken callback'ler (odaklama) bunları ref'ten okuyor.
  const hifzBirimlerRef = useRef(hifzBirimler)
  const hifzAktifRef = useRef(0)
  hifzBirimlerRef.current = hifzBirimler
  hifzAktifRef.current = hifzIndeks

  /* Perde, React yerine ÜRETİLEN CSS ile sürülüyor: sayfalar kaydırdıkça monte
     olup söküldüğü için elle sınıf yazmak yeni gelen kelimeleri perdesiz
     bırakırdı; ayrıca yüzlerce kelimeye prop geçmediğimiz için yeniden çizim yok. */
  /* KAPSAM DIŞI SAYFALAR — "seçili kısımlar hariç bulansın" isteğinin karşılığı.
     Kapsam dışı olan her kelimeye ayrı kural yazmak yanlış olurdu: sanallaştırma
     sırasında 40'tan fazla sayfa monte duruyor, yani ~5000 kelime için ayrı
     bulanıklık katmanı açılırdı. Onun yerine SAYFA KABUĞUNA tek kural gidiyor.
     Yalnız komşu iki sayfa yazılıyor — ekranın kenarından görünebilecek olanlar
     bunlar; uzaktakiler zaten görünmüyor ve boşa katman açmıyor. */
  const hifzDisSayfalar = useMemo(() => {
    if (!hifzAcik) return []
    let ilk = hifzSayfa, son = hifzSayfa
    if (hifzKapsam === "sure" || hifzKapsam === "manuel") {
      const sr = mushafData.find(x => x.id === (hifzKapsam === "manuel" ? hifzManuel.sure : mevcutSureBilgisi?.id))
      const lo = hifzKapsam === "manuel" ? Math.min(hifzManuel.bas, hifzManuel.son) : 1
      const hi = hifzKapsam === "manuel" ? Math.max(hifzManuel.bas, hifzManuel.son) : Infinity
      const sayfalar = sr ? (sr.ayetler || []).filter(a => a.no >= lo && a.no <= hi).map(a => a.sayfa).filter(Boolean) : []
      if (sayfalar.length) { ilk = Math.min(...sayfalar); son = Math.max(...sayfalar) }
    }
    const dis = []
    for (let n = ilk - 2; n <= son + 2; n++) {
      if (n < 1 || n > toplamSayfa) continue
      if (n >= ilk && n <= son) continue
      dis.push(n)
    }
    return dis
  }, [hifzAcik, hifzKapsam, hifzSayfa, mushafData, mevcutSureBilgisi, toplamSayfa, hifzManuel])

  const hifzCss = useMemo(() => {
    if (!hifzAcik || !hifzBirimler.length) return ""
    const boy = new Map(hifzBirimler.map(b => [b.anahtar, b.kelime]))
    // Zincirde ARTIK TÜM ARALIK haritaya giriyor: aktiften sonrakiler de
    // perdeleniyor (gizlemeHaritasi 0 veriyor). Eskiden `slice(0, i+1)` ile
    // kesiliyordu, yani sıradaki âyet ekranda apaçık duruyordu.
    const harita = gizlemeHaritasi({
      anahtarlar: hifzBirimler.map(b => b.anahtar),
      kademe: hifzKademe,
      zincir: hifzZincir,
      birim: hifzBirim,
      aktifAnahtar: hifzZincir ? (hifzBirimler[hifzIndeks] || {}).anahtar : null,
      kelimeSayisi: (a) => boy.get(a) || 1,
      yon: hifzYon,
    })
    return perdeCss(harita, { disSayfalar: hifzDisSayfalar })
  }, [hifzAcik, hifzBirimler, hifzKademe, hifzZincir, hifzBirim, hifzIndeks, hifzDisSayfalar, hifzYon])

  const hifzEtiket = useMemo(() => {
    if (!hifzBirimler.length) return "Hıfz"
    const ilk = hifzBirimler[0], son = hifzBirimler[hifzBirimler.length - 1]
    const ad = sureler.find(x => x.id === ilk.sureNo)?.isim || `Sûre ${ilk.sureNo}`
    return ilk.sureNo === son.sureNo
      ? `${ad} ${ilk.ayetNo}-${son.ayetNo}`
      : `${ad} ${ilk.ayetNo} → ${(sureler.find(x => x.id === son.sureNo)?.isim) || son.sureNo} ${son.ayetNo}`
  }, [hifzBirimler, sureler])

  // Açılan ipuçlarını temizle (kelimelere elle eklenen sınıf)
  const hifzIpuclariniSil = useCallback(() => {
    try {
      document.querySelectorAll("." + ACIK_SINIF).forEach(el => el.classList.remove(ACIK_SINIF))
      document.querySelectorAll("." + HIFZ_DINLENDI).forEach(el => el.classList.remove(HIFZ_DINLENDI))
    }
    catch { /* yoksay */ }
    setHifzIpucu(0)
  }, [])

  const hifzAcKapa = useCallback(() => {
    setHifzAcik(a => {
      if (a) { hifzIpuclariniSil(); return false }
      setHifzAktif(0); setHifzIpucu(0)
      hifzOdakIsteRef.current = true      // açılışta çalışılan âyete hizalanılsın
      return true
    })
  }, [hifzIpuclariniSil])

  /* ODAKLAMA — perde açıkken gözün doğru yerde olması modun yarısı: her yer
     bulanıkken sayfanın ortasında durmak hiçbir şey anlatmıyor.
     `sureGit` çağrılıyor (hizalaması kusursuz, dokunulmadı); o aynı zamanda
     âyeti kısa süre vurguluyor, bu da "şu an buradayız" demenin en kısa yolu. */
  const hifzOdakla = useCallback((indeks) => {
    const liste = hifzBirimlerRef.current
    if (!liste || !liste.length) return
    const i = Math.max(0, Math.min(indeks ?? hifzAktifRef.current, liste.length - 1))
    const b = liste[i]
    if (b && hifzSureGitRef.current) hifzSureGitRef.current(b.sureNo, b.ayetNo)
  }, [])

  // Sayfa/kapsam değişince zincir başa döner, açılan ipuçları kalkar.
  // (Sayfa değişiminde ODAKLAMA YAPILMIYOR: kullanıcı serbest kaydırırken
  //  ekranı kendi kendine geri çekmek kaydırmayla güreşmek olurdu.)
  useEffect(() => {
    if (!hifzAcik) return
    if (!hifzHedefRef.current) setHifzAktif(0)   // devirle gelen hedef varsa ona dokunma
    hifzIpuclariniSil()
  }, [hifzAcik, hifzKapsam, hifzSayfa, hifzKismi, hifzYon, hifzManuel, hifzIpuclariniSil])

  /* AÇILIŞ ODAĞI — kapsam (hifzBirimler) oturduğu anda bir kez hizalanıyor.
     Mod açıldığında sayfanın âyetleri henüz hesaplanmamış olabiliyor, onun için
     istek bir bayrakla bekletiliyor. */
  useEffect(() => {
    if (!hifzAcik) { hifzOdakIsteRef.current = false; return }
    if (!hifzOdakIsteRef.current || !hifzBirimler.length) return
    if (hifzHedefRef.current) return             // hedefli giriş kendi hizalamasını yapıyor
    const b = hifzBirimler[hifzIndeks]
    if (!b || !hifzSureGitRef.current) return    // istek duruyor, sonraki turda denenir
    hifzOdakIsteRef.current = false
    const t = setTimeout(() => hifzSureGitRef.current?.(b.sureNo, b.ayetNo), 60)
    return () => clearTimeout(t)
  }, [hifzAcik, hifzBirimler, hifzIndeks])

  /* /hifz EKRANINDAN DEVİR — "mushafta aç" hedefi. Mushaf yüklenmeden `sureGit`
     hizalayamayacağı için yükleme bitene kadar bekleniyor; hedef bir kez
     karşılanıp siliniyor (bayrak, çift çalışmaya karşı). */
  const hifzDevirRef = useRef(false)
  useEffect(() => {
    if (hifzDevirRef.current || yukleniyor || !sayfaMap || !sayfaMap.size) return
    let hedef = null
    try { hedef = localStorage.getItem(HEDEF_ANAHTAR) } catch { /* yoksay */ }
    if (!hedef) return
    hifzDevirRef.current = true
    try { localStorage.removeItem(HEDEF_ANAHTAR) } catch { /* yoksay */ }
    // Biçim: "sûre:âyet" ya da "sûre:âyet|kapsam" (kapsam "sayfa" | "sure" |
    // "manuel:baş-son" — Hıfz ekranındaki tekrar aralığı, 3 Ekim 2026).
    const [konum, kapsam] = String(hedef).split("|")
    const [sn, an] = String(konum).split(":").map(Number)
    if (!sn || !an) return
    setHifzAcik(true)
    if (kapsam && kapsam.startsWith("manuel:")) {
      const [mb, ms] = kapsam.slice(7).split("-").map(Number)
      const bas = mb || an, son = ms || bas
      setHifzManuel({ sure: sn, bas: Math.min(bas, son), son: Math.max(bas, son) })
      setHifzEzber("manuel")
    } else setHifzKapsam(kapsam === "sure" ? "sure" : "sayfa")
    setHifzAktif(0)
    // Zincirdeki SIRASI burada bilinemiyor: kapsam mevcut sayfadan türüyor ve
    // hedefin sayfası daha gelmedi. Anahtar bekletiliyor, aşağıdaki efekt
    // kapsam oturunca indisi buluyor.
    hifzHedefRef.current = `${sn}:${an}`
    sureGit(sn, an)
    // `sureGit` bileşen gövdesinde tanımlı bir fonksiyon; bağımlılığa konulsa
    // her render'da kimliği değişip efekti boşuna tetiklerdi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [yukleniyor, sayfaMap])

  /* Bekleyen hedef âyet kapsama girince zincir ona ayarlanıyor. Bu efekt,
     yukarıdaki "sayfa değişince başa dön" efektinden SONRA tanımlı olmak
     zorunda: ikisi aynı render turunda çalışıyor ve son yazan kazanıyor. */
  useEffect(() => {
    if (!hifzAcik || !hifzHedefRef.current || !hifzBirimler.length) return
    const i = hifzBirimler.findIndex(b => b.anahtar === hifzHedefRef.current)
    if (i < 0) return                    // hedefin sayfası daha yerleşmedi
    hifzHedefRef.current = null
    // Liste yeri → öğrenme adımı (aşağıdan yukarıda ters sayılıyor)
    setHifzAktif(hifzYon === "asagi" ? (hifzBirimler.length - 1 - i) : i)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hifzAcik, hifzBirimler])

  /* ── DÖNÜŞ: dizideki sayfaya git ─────────────────────────────────────────
     Dönüş seçildiğinde ve dizide ilerlendikçe mushaf o sayfaya gidiyor.
     Sayfa elle kaydırılsa da çalışılan sayfa DEĞİŞMİYOR (dizi belirler). */
  const hifzDonusSayfasi = hifzAcik && hifzEzber === "donus" && hifzDonusYer ? hifzDonusYer.sayfa : null
  useEffect(() => {
    if (!hifzDonusSayfasi || !hifzSayfaGitRef.current) return
    const t = setTimeout(() => hifzSayfaGitRef.current?.(hifzDonusSayfasi), 30)
    return () => clearTimeout(t)
  }, [hifzDonusSayfasi])

  /* ── BAĞLAMA: komşu (önceden ezberlenmiş) âyet ────────────────────────────
     Sayfada: çalışılan kısmın hemen ÖNCESİ (önceki sayfanın son âyeti; alt
     yarıda üst yarının son âyeti). Cüz sonundan dönüşte: hemen SONRASI (bir
     önceki dönüşte ezberlenen, sonraki sayfanın ilk âyeti) — o da AYNI CÜZDE
     ise. Sûre ezberinde yok (sûre kendi başından başlar). */
  const hifzBagAyeti = useMemo(() => {
    // Sûre ezberinde bağ yok (sûre kendi başından başlar); manuelde aralığın öncesi
    if (!hifzAcik || !hifzBagla || hifzEzber === "sure" || !hifzBirimler.length || !mushafData) return null
    const sonra = hifzEzber === "donus" && hifzDonus.bas === "son"
    const uc = sonra ? hifzBirimler[hifzBirimler.length - 1] : hifzBirimler[0]
    const sr = mushafData.find(x => x.id === uc.sureNo)
    if (!sr) return null
    const ayetler = sr.ayetler || []
    const i = ayetler.findIndex(a => a.no === uc.ayetNo)
    let hedefSure = sr, hedef = null
    if (sonra) {
      if (i >= 0 && i + 1 < ayetler.length) hedef = ayetler[i + 1]
      else { hedefSure = mushafData.find(x => x.id === uc.sureNo + 1); hedef = hedefSure && (hedefSure.ayetler || [])[0] }
    } else {
      if (i > 0) hedef = ayetler[i - 1]
      else { hedefSure = mushafData.find(x => x.id === uc.sureNo - 1); const l = hedefSure && hedefSure.ayetler; hedef = l && l[l.length - 1] }
    }
    if (!hedef || !hedefSure) return null
    // Manuelde komşu aynı sûrede olmalı (aralık sûrenin başıysa bağ yok)
    if (hifzEzber === "manuel" && hedefSure.id !== uc.sureNo) return null
    // Dönüşte komşu aynı cüzde olmalı (öbür cüzün o sayfası henüz ezberlenmedi)
    if (hifzEzber === "donus") {
      const ucAyet = i >= 0 ? ayetler[i] : null
      if (!ucAyet || ucAyet.cuz !== hedef.cuz) return null
    }
    const b = { sureNo: hedefSure.id, ayetNo: hedef.no }
    // Çalışılan kısmın içindeyse (sayfaya bölünmüş âyet) bağ sayılmaz
    if (hifzBirimler.some(x => x.sureNo === b.sureNo && x.ayetNo === b.ayetNo)) return null
    return b
  }, [hifzAcik, hifzBagla, hifzEzber, hifzBirimler, mushafData, hifzDonus.bas])

  /* ── KISA SÛRELER (sûre ezberi için) — en çok 2 sayfaya yayılanlar,
     mushaf verisinden hesaplanıyor. */
  // ayetSayisi/kelime: "kısadan uzuna" sıralama için; ezber: bütün âyetleri
  // "ezberlendi" (✓, listenin sonuna iner — öneri üzerine)
  const hifzKisaSureler = useMemo(() => {
    if (!hifzAcik || hifzEzber !== "sure" || !mushafData) return []
    const kayit = hifzOku().birimler || {}
    const l = []
    for (const sr of mushafData) {
      const ay = sr.ayetler || []
      const s = ay.map(a => a.sayfa).filter(Boolean)
      if (!s.length) continue
      if (Math.max(...s) - Math.min(...s) + 1 <= 2) l.push({
        id: sr.id, isim: sureler.find(x => x.id === sr.id)?.isim || `Sûre ${sr.id}`,
        ayetSayisi: ay.length,
        kelime: ay.reduce((t, a) => t + ((a.kelimeler || []).length || 1), 0),
        ezber: ay.length > 0 && ay.every(a => (kayit[`${sr.id}:${a.no}`] || {}).d === 2),   // DURUM.EZBERLENDI
      })
    }
    return l
    // hifzEzberSurum: "Ezberledim" sonrası ✓'ların tazelenmesi için
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hifzAcik, hifzEzber, mushafData, sureler, hifzEzberSurum])

  /* ── BAĞLAMA ÇALARKEN ZİNCİRİ İZLE ─────────────────────────────────────
     Bağlamada her YENİ âyet başladığında zincir o âyete geçiyor: perde yeni
     âyeti açık, öncekileri perdeli gösteriyor. Birlikte okunan bloklarda
     yalnız öğrenilmiş âyetler çaldığı için zincir geri gitmiyor. */
  // (Vakıf işaretinin yarısının silinmesi: sebebi 0 genişlikli birleşen işaretti;
  //  11 Aralık 2026'da MushafKelime'de çözüldü — VAKIF_KOD_HARF notu.)
  const hifzBaglamaCaliyorRef = useRef(false)
  useEffect(() => {
    if (player.durum === "kapali") { hifzBaglamaCaliyorRef.current = false; return }
    if (!hifzAcik || !hifzBaglamaCaliyorRef.current || !player.aktifAyet) return
    const { sureNo, ayetNo } = player.aktifAyet
    const i = hifzBirimler.findIndex(b => b.sureNo === sureNo && b.ayetNo === ayetNo)
    if (i < 0) return
    const adim = hifzYon === "asagi" ? hifzBirimler.length - 1 - i : i
    setHifzAktif(a => (adim > a ? adim : a))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.aktifAyet, player.durum])

  const filtreliSureler = useMemo(() => {
    // Seçili sıra (mushaf / nüzul / alfabetik) aramadan SONRA uygulanır
    const sirala = (liste) => (sureSira === "mushaf" ? liste : sureleriSirala(liste, sureSira, s => s.isim))
    if (!menuArama) return sirala(sureler)
    const q = srNorm(menuArama)  // şapka/aksan, büyük-küçük, kesme/tire/boşluk duyarsız
    if (!q) return sirala(sureler)
    return sirala(sureler.filter(s =>
      srNorm(s.isim).includes(q) ||
      String(s.id).includes(menuArama.trim())
    ))
  }, [sureler, menuArama, sureSira])

  
  // ── SAYFA LİSTESİ ──
  const sayfaListesi = useMemo(() => {
    if (!sayfaMap || sayfaMap.size === 0) return []
    const sayfaNolari = Array.from(sayfaMap.keys()).sort((a, b) => a - b)
    return sayfaNolari.map(sayfaNo => ({
      tip: "sayfa",
      sayfaNo,
      elemanlar: sayfaMap.get(sayfaNo) || [],
    }))
  }, [sayfaMap])

    useLayoutEffect(() => {
  if (geriYuklendiRef.current) return
  if (yukleniyor || !sayfaListesi.length) return

  // Arama/Tefeül'den sure hedefi geldiyse restore ATLA (sureGit devralır).
  let h = null
  try { h = JSON.parse(localStorage.getItem("vukuf-kuran-hedef") || "null") } catch {}
  if (h && (h.sureNo || h.sayfa)) { geriYuklendiRef.current = true; return }

  geriYuklendiRef.current = true
  const sayfa = hedefSayfaRef.current
  const oran = hedefOranRef.current || 0
  if (!sayfa || (sayfa <= 1 && oran < 0.01)) { konumuGoster(); return }   // Fatiha başı

  // AKIŞ MODELİ: sayfa div'i hep DOM'da (yer tutucu). İLK hizalama BOYAMADAN ÖNCE (layout
  // effect, senkron) yapılır → kullanıcı hiç Fatiha'yı görüp sonra sıçramaz; spinner GEREKMEZ.
  // SayfaBlok içeriği render olurken yükseklik oturana dek birkaç kez daha hizalanır.
  let tries = 0
  const git = () => {
    sayfayaHizala(sayfa, { ust: 12, oran })
    if (++tries < 6) setTimeout(git, 60)
    else konumuGoster()
  }
  git()   // senkron ilk hizalama (paint öncesi)
}, [yukleniyor, sayfaListesi.length])

// Güvenlik: içerik en geç bu süre içinde görünür olsun
useEffect(() => {
  if (yukleniyor) return
  const t = setTimeout(konumuGoster, 1500)
  return () => clearTimeout(t)
}, [yukleniyor])

// Arama'dan gelen sure hedefi: Kuran açılınca o sureye git (bir kez)
useEffect(() => {
  if (kuranHedefRef.current || !sayfaListesi.length) return
  let h = null
  try { h = JSON.parse(localStorage.getItem("vukuf-kuran-hedef") || "null") } catch {}
  // CÜZ HEDEFİ (4 Kasım 2026 — Namaz & Hatim takibi): { cuz } → cüzün ilk âyeti
  if (h && h.cuz && !h.sureNo) {
    bul: for (const sure of mushafData) {
      for (const ayet of sure.ayetler) {
        if (Number(ayet.cuz) === Number(h.cuz)) { h = { ...h, sureNo: sure.id, ayetNo: ayet.no }; break bul }
      }
    }
  }
  if (h && h.sureNo) {
    kuranHedefRef.current = true
    try { localStorage.removeItem("vukuf-kuran-hedef") } catch {}
    // Paylaşılan bağlantıyla gelindiyse kısa "Size paylaşılan yer" notu (data/paylasim.js)
    if (h.kaynak === "paylasim") setPaylasimNotu(h.not || "")
    // DÖNÜŞ NOKTASI: aramaya gitmeden önce okunan yer (açılışta geri yüklenmedi,
    // sonKonumRef hâlâ kayıtlı son konumu tutuyor). Mushafın başıysa bırakılmaz.
    {
      const k = sonKonumRef.current
      if (k && (k.sayfa > 1 || (k.oran || 0) > 0.02)) {
        donusBirak(h.kaynak || "arama", ayetSayfasi(h.sureNo, h.ayetNo || 1, ayetSayfaLookup), { ...k })
      }
    }
    setTimeout(() => {
      // sureGit kendi hizalaması oturunca içeriği gösterir (bitir → konumuGoster).
      // Mobilde zaten gizli; masaüstünde ilk-açılış-atıf durumunda da bitir gösterecek.
      sureGit(h.sureNo, h.ayetNo || null)   // ayetNo varsa ayete, yoksa sure başlığına
    }, 180)
  } else if (h && h.sayfa) {
    /* GEÇMİŞ'TEN KÖPRÜ (4 Ekim 2026): { sayfa, oran } — okuma oturumunun
       başlangıcı ya da bitişi. Konum dönüş noktalarıyla AYNI referansta
       (kaydırma alanının üstünün 2 px altı) ölçüldü → `ust: 2` ile tam o yer. */
    kuranHedefRef.current = true
    try { localStorage.removeItem("vukuf-kuran-hedef") } catch {}
    {
      const k = sonKonumRef.current
      if (k && (k.sayfa > 1 || (k.oran || 0) > 0.02)) donusBirak(h.kaynak === "kayitlar" ? "kayitlar" : "gecmis", h.sayfa, { ...k })
    }
    const sayfa = Math.max(1, Math.min(toplamSayfa || h.sayfa, h.sayfa))
    setTimeout(() => {
      setMevcutSayfa(sayfa)
      pencereHazirla(sayfa)
      let tries = 0
      const git = () => {
        sayfayaHizala(sayfa, { ust: 2, oran: h.oran || 0 })
        if (++tries < 6) setTimeout(git, 60)
        else konumuGoster()
      }
      requestAnimationFrame(git)
      // KAYITLAR'DAN (16 Kasım 2026): gidilen işaretin ayracı birkaç saniye vurgulanır
      if (h.kayitId) {
        if (odakAyracTimeoutRef.current) clearTimeout(odakAyracTimeoutRef.current)
        setOdakAyrac(h.kayitId)
        odakAyracTimeoutRef.current = setTimeout(() => { setOdakAyrac(null); odakAyracTimeoutRef.current = null }, 6000)
      }
    }, 180)
  }
}, [sayfaListesi.length])

// Arama/Tefeül/Okuma'dan mı gelindi? (bir kez oku, bayrağı temizle)
useEffect(() => {
  try {
    const d = localStorage.getItem("vukuf-donus")
    if (d === "arama" || d === "tefeul" || d === "gecmis" || d === "kayitlar" || d === "paylasim" || d === "takip") {
      setDonusTip(d)
      localStorage.removeItem("vukuf-donus")
    } else if (d === "okuma") {
      // Okuma ekranındaki popup'tan ayete gelindi → "Okumaya dön" (kitaba geri git)
      setDonusTip("okuma")
      setDonusYol(localStorage.getItem("vukuf-donus-yol") || "/")
      setDonusAd(localStorage.getItem("vukuf-donus-ad") || "")
      localStorage.removeItem("vukuf-donus")
    }
  } catch {}
}, [])

  const cuzListesi = useMemo(() => {
  const map = new Map()
  for (const sure of mushafData) {
    for (const ayet of sure.ayetler) {
      const mevcut = map.get(ayet.cuz)
      if (mevcut === undefined || ayet.sayfa < mevcut) map.set(ayet.cuz, ayet.sayfa)
    }
  }
  return [...map.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([no, baslangic]) => ({ no, baslangic }))
}, [mushafData])

// Cüz araması: yalnız rakam (ör. "12" → 12. cüz). Boşsa tüm cüzler.
// NOT: cuzListesi'nden SONRA tanımlanmalı — önce tanımlanırsa render sırasında TDZ hatası verir.
const filtreliCuzler = useMemo(() => {
  const q = (cuzArama || "").replace(/\D/g, "")
  if (!q) return cuzListesi
  return cuzListesi.filter(c => String(c.no).includes(q))
}, [cuzListesi, cuzArama])

// Sayfa içine ortalı Arapça CÜZ işareti: sayfa no → o sayfada BAŞLAYAN cüz no
const sayfaCuzBaslangic = useMemo(() => {
  const m = {}
  for (const c of cuzListesi) if (m[c.baslangic] == null) m[c.baslangic] = c.no
  return m
}, [cuzListesi])

// HİZB işareti: veride ayet.hizb varsa her hizb değerinin İLK sayfası → o sayfada başlar.
// (Cüz başı olan sayfalarda cüz işareti öncelikli olduğundan buradan çıkarılır.)
const sayfaHizbBaslangic = useMemo(() => {
  const ilkSayfa = {}   // hizbNo → min sayfa
  let varMi = false
  for (const sure of mushafData) for (const a of (sure.ayetler || [])) {
    const hz = a.hizb ?? a.hizip ?? a.hzb
    if (hz == null) continue
    varMi = true
    if (ilkSayfa[hz] == null || a.sayfa < ilkSayfa[hz]) ilkSayfa[hz] = a.sayfa
  }
  if (!varMi) return {}
  const m = {}   // sayfa → hizb no
  for (const hz of Object.keys(ilkSayfa)) {
    const sf = ilkSayfa[hz]
    if (sayfaCuzBaslangic[sf] != null) continue   // cüz başı → cüz işareti gösterilecek
    if (m[sf] == null) m[sf] = Number(hz)
  }
  return m
}, [mushafData, sayfaCuzBaslangic])

const mevcutCuzHizb = useMemo(() => {
  if (!cuzListesi.length) return null

  let cuz = cuzListesi[0]
  for (const c of cuzListesi) {
    if (c.baslangic <= mevcutSayfa) cuz = c
    else break
  }


  const i = cuzListesi.findIndex(c => c.no === cuz.no)
  const bas = cuz.baslangic
  const son = (cuzListesi[i + 1]?.baslangic ?? toplamSayfa + 1) - 1
  const uzunluk = son - bas + 1

  let hizb = 1
  for (let k = 1; k < 4; k++) {
    if (bas + Math.round((uzunluk * k) / 4) <= mevcutSayfa) hizb = k + 1
  }

  return { cuz: cuz.no, hizb }
}, [cuzListesi, mevcutSayfa, toplamSayfa])


const hizbSayfalari = (cuzNo) => {
  const i = cuzListesi.findIndex(c => c.no === cuzNo)
  if (i === -1) return []
  const bas = cuzListesi[i].baslangic
  const son = (cuzListesi[i + 1]?.baslangic ?? toplamSayfa + 1) - 1
  const uzunluk = son - bas + 1
  return [0, 1, 2, 3].map(k => ({
    hizb: k + 1,
    sayfa: bas + Math.round((uzunluk * k) / 4),
  }))
}
  const playerBarYuksekligi = (playerYuk || (isMobile
  ? 41 + Math.max(0, Math.round((1 - barUiOlcegi) * 1))
  : 40 + Math.max(0, Math.round((1 - barUiOlcegi) * 8))))
  /* Dönüş/köprü haplarının varsayılan yeri ve sınırı için DOLU alanlar (4 Ekim
     2026: "geri dön düğmesi playerbar'ın üzerine çıkabiliyor"). Bar ve oynatıcı
     aynı kenarda duruyor; bar gizlenince oynatıcı kenara iner, hap da onu izler. */
  const hapDolu = (barGorunur ? barYuksekligi : 0) + (player.durum !== "kapali" ? playerBarYuksekligi : 0)
  const hapAltPay = barKonum !== "ust" ? hapDolu + seritPay : 0
  // Altta dolu alan (bar + oynatıcı + menü modunda bilgi şeridi) — alttan yerleşen pencereler için
  const altBarDolu = barKonum === "ust" ? 0
    : (barGorunur ? barYuksekligi : 0) + (player.durum !== "kapali" ? playerBarYuksekligi : 0) + seritPay
  const hapUstPay = barKonum === "ust" ? hapDolu : 0

  /* ══ KİTAP MODU (5 Kasım 2026) ════════════════════════════════════════════
     Sayfa sayfa okuma: Kur'ân'da sola ilerler; kaydırmalı okuma hiç değişmez.
     Açıkken kaydırma kutusu GİZLENİR ve içine sayfa çizilmez (kaydırmalı düzenin
     hiçbir satırı değişmedi); yerine components/SayfaKitabi gösterilir. Gösterilen
     sayfa = mevcutSayfa → sureGit, sayfaya git, fihrist, kayıtlar onu zaten ayarlıyor,
     kitap modunda da kendiliğinden doğru sayfayı açar. */
  const [kitapModu, setKitapModu] = useKitapModu(KITAP_MODU_KURAN)
  /* BÖLÜM MODU (20 Aralık 2026) — her ekranda bir âyet + meali; açılınca mevcut sayfanın ilk
     âyetinden başlar, çıkınca son okunan âyete gidilir. */
  const [bolumBas, setBolumBas] = useState(null)
  const [bolumSatirEn, setBolumSatirEn] = useState(null)
  // Başlangıç: kaydırmalı okumada ekranın üstünde görünen âyet; kitap modunda (ya da
  // bulunamazsa) bulunulan sayfanın ilk âyeti.
  const bolumAc = () => {
    let bas = null
    if (!kitapModu) {
      try { const u = ustSatirYakalaRef.current && ustSatirYakalaRef.current(); if (u && u.sure) bas = { sure: Number(u.sure), ayet: Number(u.ayet) } } catch { /* yoksay */ }
    }
    if (!bas) {
      const l = sayfaMap?.get?.(mevcutSayfa) || []
      const k = l.find(e => e && e.tip === "kelime")
      if (k) bas = { sure: k.sure?.id ?? k.sure, ayet: k.ayet?.no ?? k.ayet }
    }
    setBolumBas(bas || { sure: 1, ayet: 1 })
    // Otomatik geçiş süresi için kaydırmalı okumadaki satır genişliği
    try { const k = scrollRef.current && scrollRef.current.querySelector(".mushaf-kelime"); const d = k && k.closest("div"); setBolumSatirEn(d ? d.clientWidth : null) } catch { /* yoksay */ }
    setAyarlarAcik(false); setAaAcik(false); setTemaAcik(false)
    setBolumModu(true)
  }
  // Cüz / hizb, sayfa numarasından (alt şeritteki hesabın aynısı)
  const cuzHizbBul = (sayfa) => {
    if (!cuzListesi.length) return null
    let i = 0
    for (let k = 0; k < cuzListesi.length; k++) { if (cuzListesi[k].baslangic <= sayfa) i = k; else break }
    const bas = cuzListesi[i].baslangic
    const son = (cuzListesi[i + 1]?.baslangic ?? toplamSayfa + 1) - 1
    const uzunluk = son - bas + 1
    let hizb = 1
    for (let k = 1; k < 4; k++) if (bas + Math.round((uzunluk * k) / 4) <= sayfa) hizb = k + 1
    return { cuz: cuzListesi[i].no, hizb }
  }
  const kitapModuRef = useRef(kitapModu)
  kitapModuRef.current = kitapModu
  const kitapCiftRef = useRef(false)
  /* SAYFA ETİKETİ (5 Kasım 2026) — iki sayfa yan yanayken "13-14" gibi. Kitap modunda iki
     sayfa yan yanayken bar ve bilgi şeridinde yayılımın iki sayfası yazılır. */
  const [kitapCift, setKitapCift] = useState(false)
  const kitapElleRef = useRef(0)          // son elle çevirme anı (oynatıcı takibi bir süre beklesin)
  const kitapIlkRef = useRef(kitapModu)
  // Kipler arası geçiş: kitaptan kaydırmaya dönünce aynı sayfaya git; kitaba geçince içerik görünür
  useEffect(() => {
    if (kitapIlkRef.current === kitapModu) { if (kitapModu) konumuGoster(); return }
    kitapIlkRef.current = kitapModu
    if (kitapModu) { konumuGoster(); return }
    const no = mevcutSayfa
    const t = setTimeout(() => sayfayaGit(no), 30)
    return () => clearTimeout(t)
  }, [kitapModu]) // eslint-disable-line react-hooks/exhaustive-deps
  // Kitap modunda konum kaydı (kaydırma takibi çalışmadığı için burada)
  useEffect(() => {
    if (!kitapModu || !mevcutSayfa) return
    sonKonumRef.current = { sayfa: mevcutSayfa, oran: 0 }
    try { localStorage.setItem("vukuf-son-konum", JSON.stringify(sonKonumRef.current)) } catch {}
  }, [kitapModu, mevcutSayfa])
  // Okunan âyet başka sayfaya geçince sayfayı çevir (elle çevrildiyse 8 sn bekle)
  useEffect(() => {
    if (!kitapModu) return
    const a = player.aktifAyet
    if (!a || !a.sureNo || player.durum !== "caliyor") return
    /* BESMELE (5 Kasım 2026 — sûre başında sayfa Fâtiha'ya gidip geliyordu). Sûre başında önce besmele çalınıyor ve o sırada aktifAyet = Fâtiha 1
       (sureNo 1), asıl sûre besmeleIcin'de. Bu yüzden sayfa önce Fâtiha'ya çevrilip sonra
       geri dönüyordu. Besmele çalarken hedef, besmelesi okunan sûrenin başladığı sayfa. */
    const sf = a.besmeleIcin
      ? sureBaslangicSayfasi(a.besmeleIcin, sureSayfaLookup)
      : ayetSayfasi(a.sureNo, a.ayetNo || 1, ayetSayfaLookup)
    if (!sf) return
    const cift = kitapCiftRef.current
    if (yayilimBasi(sf, cift) === yayilimBasi(mevcutSayfa, cift)) return
    if (Date.now() - kitapElleRef.current < 8000) return
    setMevcutSayfa(sf)
  }, [kitapModu, player.aktifAyet, player.durum]) // eslint-disable-line react-hooks/exhaustive-deps
  // Sayfa başlığı bilgisi: sayfanın ilk âyetinin sûresi ve cüzü
  const kitapSayfaBilgi = useMemo(() => {
    const m = new Map()
    for (const sf of sayfaListesi) {
      const el = sf.elemanlar.find(e => e.sure && (e.tip === "kelime" || e.tip === "ayet-sonu")) || sf.elemanlar.find(e => e.sure)
      if (!el) continue
      const cuz = el.ayet && el.ayet.cuz != null ? Number(el.ayet.cuz) : null
      m.set(sf.sayfaNo, { sure: el.sure.isimArapca || el.sure.isim || "", cuz })
    }
    return m
  }, [sayfaListesi])
  /* Oynatıcı payı: oynatıcının ÖLÇÜLEN gerçek boyu (playerYuk). Küçük yuvarlak düğmeye
     indiğinde 0 → yer ayrılmaz. (5 Kasım 2026 — mobilde kitap modunda yan çevirince altta fazla boşluk kalıyordu: önceki sürüm görülen EN BÜYÜK boyu ve oynatıcı
     küçükken de varsayılan boyu ayırıyordu.) 1-2 px'lik oynamaları SayfaKitabi zaten yok sayar. */
  const kitapOynatici = player.durum !== "kapali" ? (playerYuk || 0) : 0
  const sayfaEtiketi = (() => {
    if (!kitapModu || !kitapCift) return mevcutSayfa
    const b = yayilimBasi(mevcutSayfa, true)
    const s2 = Math.min(b + 1, toplamSayfa || b + 1)
    return s2 > b ? `${b}-${s2}` : b
  })()
  const kitapUstPay = barKonum === "ust"
    ? barYuksekligi + kitapOynatici + 6
    : ustCentik + 4
  const kitapAltPay = ortaBar
    ? kitapOynatici + seritPay + 6
    : barKonum === "alt" ? barYuksekligi + kitapOynatici + 6 : 6

  // ════════════════════════════════════════════════════
  // Font/boyut değişiminde OKUMA YERİNİ KORU (sayfa atlamasın)
  // En üstte görünen ayeti (data-sure+data-ayet) yakala; reflow sonrası aynı yere çek.
  // ════════════════════════════════════════════════════
  const fontAnkorRef = useRef(null)
  const aaAcikRef = useRef(false)
  const ustReferansY = () => {
    const el = scrollRef.current
    if (!el) return 0
    const ustKaplama = barKonum === "ust"
      ? ((barGorunur ? barYuksekligi : 0) + (player.durum !== "kapali" ? playerBarYuksekligi : 0))
      : 0
    return el.getBoundingClientRect().top + ustKaplama + 4
  }
  const ustSatirYakala = () => {
    const el = scrollRef.current
    if (!el) return null
    const refY = ustReferansY()
    const ayetler = el.querySelectorAll("[data-sure][data-ayet]")
    for (let i = 0; i < ayetler.length; i++) {
      const r = ayetler[i].getBoundingClientRect()
      if (r.bottom > refY + 1) return {
        sure: ayetler[i].getAttribute("data-sure"),
        ayet: ayetler[i].getAttribute("data-ayet"),
        ofset: r.top - refY,
      }
    }
    return null
  }
  const ustSatirGeriYukle = (ank) => {
    const el = scrollRef.current
    if (!el || !ank || !ank.sure) return
    const h = el.querySelector(`[data-sure="${ank.sure}"][data-ayet="${ank.ayet}"]`)
    if (!h) return
    const simdi = h.getBoundingClientRect().top - ustReferansY()
    el.scrollTop += (simdi - ank.ofset)
  }
  const ustSatirYakalaRef = useRef(null)
  ustSatirYakalaRef.current = ustSatirYakala   // handleScroll her zaman güncel sürümü çağırsın

  // ── SAYFA YÜKSEKLİKLERİ ──
  const sayfaYukseklikleri = useMemo(() => {
    if (!sayfaListesi.length) return []
    const mobile = isMobile
    
    return sayfaListesi.map((sayfa) => {
      const elemanlar = sayfa.elemanlar
      let toplamYukseklik = 0
      toplamYukseklik += mobile ? 20 : 30
      
      let mevcutInlineElemanlar = []
      
      elemanlar.forEach((el) => {
        if (el.tip === "sure-baslik" || el.tip === "besmele" || el.tip === "sure-sonu") {
          if (mevcutInlineElemanlar.length > 0) {
            const kelimeSayisi = mevcutInlineElemanlar.filter(e => e.tip === "kelime").length
            const fontBoyutu = mobile ? yaziBoyutu : yaziBoyutu + 2
            const lineHeight = mobile ? 2.2 : 2.0
            const satirYuksekligi = fontBoyutu * lineHeight
            const satirBasiKelime = mobile ? 12 : 16
            const kelimeSatirSayisi = Math.max(1, Math.ceil(kelimeSayisi / satirBasiKelime))
            const inlineYukseklik = kelimeSatirSayisi * satirYuksekligi * 1.3 + 20
            toplamYukseklik += inlineYukseklik
            mevcutInlineElemanlar = []
          }
          
          if (el.tip === "sure-baslik") {
            toplamYukseklik += mobile ? 55 : 75
            toplamYukseklik += mobile ? 6 : 8
          } else if (el.tip === "besmele") {
            toplamYukseklik += mobile ? 35 : 50
            toplamYukseklik += mobile ? 4 : 6
          } else if (el.tip === "sure-sonu") {
            toplamYukseklik += mobile ? 35 : 50
            toplamYukseklik += mobile ? 4 : 6
          }
        } else {
          mevcutInlineElemanlar.push(el)
        }
      })
      
      if (mevcutInlineElemanlar.length > 0) {
        const kelimeSayisi = mevcutInlineElemanlar.filter(e => e.tip === "kelime").length
        const fontBoyutu = mobile ? yaziBoyutu : yaziBoyutu + 2
        const lineHeight = mobile ? 2.2 : 2.0
        const satirYuksekligi = fontBoyutu * lineHeight
        const satirBasiKelime = mobile ? 12 : 16
        const kelimeSatirSayisi = Math.max(1, Math.ceil(kelimeSayisi / satirBasiKelime))
        // *1.3: âyet rozetleri + kelime dolgusu/işaretleri gerçek satır yüksekliğini büyütür.
        // (Orta gruplarla TUTARLI: tek-gruplu sayfaların çoğu burayı kullanıyor; 1.3 olmadan
        // eksik tahmin edilip mount'ta büyüyorlardı → yukarı kaydırmada sıçrama.)
        const inlineYukseklik = kelimeSatirSayisi * satirYuksekligi * 1.3 + 20
        toplamYukseklik += inlineYukseklik
      }
      
      toplamYukseklik += mobile ? 16 : 24
      return Math.max(toplamYukseklik, mobile ? 200 : 300)
    })
  }, [sayfaListesi, yaziBoyutu, isMobile])

  // ── AKIŞ MODELİ (react-virtual YOK) ──
  // Tüm sayfalar SayfaBlok ile normal akışta render edilir; her sayfa div'i DOM'da (yer tutucu)
  // olduğundan gidişler ANINDA (scrollIntoView) ve tarayıcının doğal scroll-anchoring'i konumu
  // sabit tuttuğundan ölçüm kilidi / kalibrasyon / shouldAdjust / gizleme GEREKMEZ.
  const sayfaRefs = useRef({})            // sayfaNo → sayfa div'i (anında gidiş için)
  const scrollYonRef = useRef(null)       // (touch handler'ları set eder; şu an kullanılmıyor)
  const sonTouchYRef = useRef(0)
  const sonKayitZamanRef = useRef(0)      // vukuf-son-konum yazımını kısması (throttle)

  // Bir sayfayı üste hizala (anında). ofset = üstteki bar/oynatıcı payı.
  const sayfayaHizala = useCallback((sayfaNo, opt = {}) => {
    const el = scrollRef.current
    const node = sayfaRefs.current[sayfaNo]
    if (!el || !node) return false
    const scRect = el.getBoundingClientRect()
    const nRect = node.getBoundingClientRect()
    const ust = opt.ust != null ? opt.ust : 12
    el.scrollTop += (nRect.top - scRect.top) - ust + (opt.oran ? (node.offsetHeight * opt.oran) : 0)
    return true
  }, [])

// ════════════════════════════════════════════════════════════════
// KAYIT BÖLÜMÜ
// ════════════════════════════════════════════════════════════════
const kayitEkle = useCallback((baslik, scrollY) => {
  const el = scrollRef.current
  if (!el) return

  let oran = scrollY
  if (oran === undefined) {
    const node = sayfaRefs.current[mevcutSayfa]
    if (!node) return
    const scRect = el.getBoundingClientRect()
    const nRect = node.getBoundingClientRect()
    const noktaY = el.clientHeight * 0.25   // viewport üstünden ~%25
    oran = (noktaY - (nRect.top - scRect.top)) / (node.offsetHeight || 1)
  }

  const yeniKayit = {
    id: Date.now().toString(),
    sayfa: mevcutSayfa,
    scrollY: Math.max(0, Math.min(1, oran)),
    baslik: baslik || `Sayfa ${mevcutSayfa}`,
    olusturma: Date.now(),
  }

  setKayitlar(prev => {
    const yeni = [...prev, yeniKayit]
    localStorage.setItem("vukuf-kayitlar", JSON.stringify(yeni))
    return yeni
  })
}, [mevcutSayfa])

// Kayıt güncelleme fonksiyonu
const kayitGuncelle = useCallback((id, baslik) => {
  setKayitlar(prev => {
    const yeni = prev.map(k => 
      k.id === id ? { ...k, baslik: baslik } : k
    )
    localStorage.setItem("vukuf-kayitlar", JSON.stringify(yeni))
    return yeni
  })
}, [])

// Kayıt silme fonksiyonu
const kayitSil = useCallback((id) => {
  setKayitlar(prev => {
    const yeni = prev.filter(k => k.id !== id)
    localStorage.setItem("vukuf-kayitlar", JSON.stringify(yeni))
    return yeni
  })
}, [])



const sayfayaKaydir = useCallback((sayfaNo) => { sayfayaHizala(sayfaNo, { ust: 12 }) }, [sayfayaHizala])

// Üst içerik payı (bar/oynatıcı örtüşü) — hizalama ofseti.
// Sûre-git / âyet-git bunu kullanıyor; ÇALIŞAN DAVRANIŞ KORUNDU: eklenen iki terim
// de ilgili engel YOKKEN 0 döner, yani eski durumların hiçbirinde sayı değişmez.
//   • ustCentik + perdeBandi: yalnız bar ALTTAYKEN — üstte opak bir şey olmadığı
//     için 16px pay âyeti saatin/perdenin altına bırakıyordu.
//   • mealUstEngel: meal penceresi ÜSTTE ve açıkken; kapalıyken 0.
const mealUstEngel = () => (mealOlcu && mealOlcu.konum === "ust" ? mealOlcu.yuk + 10 : 0)
const ustPay = () => (barKonum === "ust"
  ? ((barGorunur ? barYuksekligi : 0) + (player.durum !== "kapali" ? playerBarYuksekligi : 0) + 8 + mealUstEngel())
  : (ustCentik + (perdeVar ? perdeBandi : 0) + 16 + mealUstEngel()))

// ── KAYDA GİDİŞ PAYI ────────────────────────────────────────────────────────
// Sûre/âyet gidişinden AYRI tutuldu: oralar ölçülü bir elemana (âyet başı, sûre
// başlığı) hizalanıyor; kayıt ise sayfa içi ORANA hizalanıyor ve ekranın üstünde
// ne olduğu (PWA durum çubuğu / tarayıcı çerçevesi) ortamdan ortama değişiyor.
// Ayarlanacak sayılar dosyanın başındaki KAYIT_PAYI tablosunda.
const kayitGidisPayi = () => {
  // Bar üstteyse onun ÖLÇÜLEN yüksekliği + varsa oynatıcı barı: bunlar tahmin değil, ölçüm.
  const olculen = barKonum === "ust"
    ? ((barGorunur ? barYuksekligi : 0) + (player.durum !== "kapali" ? playerBarYuksekligi : 0))
    : 0
  let elle
  if (barKonum === "ust") {
    if (pwaModu)       elle = KAYIT_PAYI.pwaUstBar      // Pwa bölümü üst bar aktifken
    else if (isMobile) elle = KAYIT_PAYI.mobilUstBar    // mobil üst bar aktifken
    else               elle = KAYIT_PAYI.webUstBar      // web üst bar aktifken
  } else {
    if (pwaModu)       elle = KAYIT_PAYI.pwaAltBar      // Pwa bölümü alt bar aktifken
    else if (isMobile) elle = KAYIT_PAYI.mobilAltBar    // mobil alt bar aktifken
    else               elle = KAYIT_PAYI.webAltBar      // web alt bar aktifken
  }
  return olculen + elle
}

// NOT: Arka plan ön-ölçüm + kalıcı yükseklik önbelleği KALDIRILDI — font değiştirilince tüm
// önbelleği geçersiz kılıp 604 sayfayı yeniden ölçüyor, bu da içeriği sürekli kaydırıyordu.
// Yukarı-kaydırma: (1) mount SCROLL-PENCERESİNDEN sürülür (momentum'da IO kısıldığından boş kare
// olmasın), (2) konumu tarayıcının DOĞAL scroll-anchoring'i tutar (overflowAnchor:auto) — manuel
// scrollTop telafisi KALDIRILDI çünkü iOS'ta fling'i durduruyordu ("sıçrayıp duruyor").

const sayfaGercekYukseklikleriRef = useRef({})   // (geri uyumluluk; artık kullanılmıyor)
// Kayıtlı konuma ANINDA git — üst bar payını bırak, sayfa içi oranı uygula, işaret vurgusu.
const kayitSayfaGit = useCallback((sayfa, scrollY, kayitId) => {
  pencereHazirla(sayfa)   // gidiş: hedefin iki yanını hazırla (telafi yok, zaten kaydırılacak)
  // ESKİDEN: ustPay() + (isMobile ? 6 : 4) → mobil/PWA'da hedef ekranın en tepesinde,
  // PWA'da saatin altında kalıyordu. Artık ortam ortam ayrı (KAYIT_PAYI tablosu).
  const ust = kayitGidisPayi()
  let tries = 0
  const git = () => {
    sayfayaHizala(sayfa, { ust, oran: scrollY || 0 })
    if (++tries < 6) setTimeout(git, 60)
  }
  requestAnimationFrame(git)
  if (kayitId) {
    if (odakAyracTimeoutRef.current) clearTimeout(odakAyracTimeoutRef.current)
    setOdakAyrac(kayitId)
    odakAyracTimeoutRef.current = setTimeout(() => { setOdakAyrac(null); odakAyracTimeoutRef.current = null }, 6000)
  }
}, [isMobile, pwaModu, barKonum, barGorunur, barYuksekligi, playerBarYuksekligi, player.durum, sayfayaHizala])

// Üstteki sayfayı takip et (header) + son konumu (mid-page) kaydet — sayfaRefs ile
useEffect(() => {
  const el = scrollRef.current
  if (!el || !sayfaListesi.length) return
  pencereHazirla(hedefSayfaRef.current || mevcutSayfa)   // açılış: hedefin çevresini önden hazırla
  let raf = 0
  const sayfaGuncelle = () => {
    raf = 0
    if (!konumHazirRef.current) return
    // KİTAP MODU: gizlenen kutunun sıfırlanan kaydırması mevcutSayfa'yı ezmesin (bkz. OkumaEkrani)
    if (kitapModuRef.current) return
    // EKRAN DÖNERKEN BU TAKİP SUSAR. Gerekçe v146'da tersineydi ("altPencere
    // burada sürülüyor, durdurursak sayfalar mount olmaz") — ama dönmede YENİ
    // sayfa mount etmemiz gerekmiyor: aynı sayfada kalıyoruz ve çevresi zaten
    // mount. Buna karşılık her scroll olayı setMevcutSayfa + setGosterNonce
    // yazıp yeni bir render doğuruyor; hizalama yazımlarımız da scroll üretiyor.
    // Telefon ölçümü: dönme başına 14-22 render (RND) ve her render 604 sayfa
    // ögesini baştan geçiyor → blokun büyük kısmı bu.
    // Kilit ~950 ms sonra açılıyor; sonraki ilk gerçek kaydırmada takip normale
    // dönüyor ve pencere kaldığı yerden büyümeye devam ediyor.
    if (donmeKilidiRef.current) return
    const scTop = el.getBoundingClientRect().top + 2
    // Sayfalar belge akışında sıralı → ikili arama: top'u scTop'u geçmeyen SON sayfa
    let lo = 0, hi = sayfaListesi.length - 1, idx = 0
    while (lo <= hi) {
      const mid = (lo + hi) >> 1
      const n = sayfaRefs.current[sayfaListesi[mid].sayfaNo]
      if (!n) { hi = mid - 1; continue }   // ölçülemeyen düğüm → sola daral
      if (n.getBoundingClientRect().top <= scTop) { idx = mid; lo = mid + 1 }
      else hi = mid - 1
    }
    const s = sayfaListesi[idx]
    const node = s ? sayfaRefs.current[s.sayfaNo] : null
    const no = node ? s.sayfaNo : null
    if (no != null && node) {
      setMevcutSayfa(no)
      altPencere(no)   // yalnız AŞAĞI (güvenli). Yukarısı ancak kaydırma tam durunca büyür.
      const r = node.getBoundingClientRect()
      const oran = Math.max(0, Math.min(1, (scTop - r.top) / (node.offsetHeight || 1)))
      sonKonumRef.current = { sayfa: no, oran }
      const simdi = Date.now()
      // Dönme sürerken kaydetme: o anki konum reflow yüzünden yanlış.
      if (!donmeKilidiRef.current && simdi - sonKayitZamanRef.current > 600) {
        sonKayitZamanRef.current = simdi
        try { localStorage.setItem("vukuf-son-konum", JSON.stringify(sonKonumRef.current)) } catch {}
      }
    }
  }
  const onScroll = () => {
    sonScrollAnRef.current = performance.now()
    // Bu kaydırma BİZİM yazdığımız değerden mi geliyor, yoksa gerçek (parmak/momentum) mi?
    // Gerçekse "oturt" döngüsünü derhal bırak — momentum sırasında scrollTop'a yazmak akışı öldürür.
    if (oturtRef.current && beklenenTopRef.current >= 0 &&
        Math.abs(el.scrollTop - beklenenTopRef.current) > 1.5) {
      cancelAnimationFrame(oturtRef.current); oturtRef.current = null
    }
    if (!raf) raf = requestAnimationFrame(sayfaGuncelle)
    // Üst tamponu YALNIZ kaydırma GERÇEKTEN durunca büyüt. "Durdu" için iki şart: (1) parmak
    // ekranda değil, (2) son kontrolden bu yana scrollTop hiç değişmemiş. Yavaşlayan momentumun
    // kuyruğunda scroll olayları seyrekleştiği için tek başına zamanlayıcıya güvenmek, hâlâ
    // kayarken müdahale edip DURURKEN GERİYE SIÇRAMAYA yol açıyordu.
    if (durakTimerRef.current) clearTimeout(durakTimerRef.current)
    durakTimerRef.current = setTimeout(function dene() {
      const sc = scrollRef.current
      if (!sc) return
      // ÜÇ şart birden: (1) parmak yok, (2) son kontrolden beri scrollTop hiç değişmedi,
      // (3) en az 260 ms'dir HİÇ scroll olayı gelmedi. (3) olmadan, ana iş parçacığı bir render
      // yüzünden tıkanıp olaylar birikince zamanlayıcı önce çalışabiliyor ve momentum sürerken
      // "durdu" sanıp scrollTop'a yazıyorduk → fling başlangıcında nadiren yarıda duruş.
      if (dokunuyorRef.current ||
          sc.scrollTop !== sonScrollTopRef.current ||
          performance.now() - sonScrollAnRef.current < 260) {
        sonScrollTopRef.current = sc.scrollTop            // hâlâ hareket var → tekrar bak
        durakTimerRef.current = setTimeout(dene, 140)
        return
      }
      const oncekiBoyut = gosterSetRef.current.size
      ustPencereBuyut()
      if (gosterSetRef.current.size !== oncekiBoyut) {
        durakTimerRef.current = setTimeout(dene, 160)     // tampon dolana dek kademeli devam
      }
    }, 200)
  }
  el.addEventListener('scroll', onScroll, { passive: true })
  return () => {
    el.removeEventListener('scroll', onScroll)
    if (durakTimerRef.current) clearTimeout(durakTimerRef.current)
    if (oturtRef.current) cancelAnimationFrame(oturtRef.current)
  }
}, [sayfaListesi])

// ════════════════════════════════════════════════════════════════
// EKRAN DÖNDÜRME — OKUNAN YERİ KORU
// ════════════════════════════════════════════════════════════════
// SORUN: ekran yan çevrilince sayfa değişiyor, geri çevrilince başka bir yere gidiliyordu.
// SEBEP: dönünce satır genişliği değişiyor, sayfa yükseklikleri yeniden
// hesaplanıyor; tarayıcı scrollTop'u PİKSEL olarak koruduğu için aynı piksel
// bambaşka bir sayfaya denk geliyor.
//
// İLK DENEMEDE İKİ HATA YAPILDI, İKİSİ DE BURADA DÜZELTİLDİ:
//  (1) Kilit, sayfa takibinin TAMAMINI durduruyordu. Oysa bu ekranda sayfa
//      içeriğini DOM'a ekleyen "scroll penceresi" (altPencere/ustPencereBuyut)
//      de aynı takibin içinden sürülüyor. Kilit açıkken hiçbir sayfa mount
//      olmuyordu → "yazılar oturmuyor, işlem olmuyor gibi". Artık kilit YALNIZ
//      localStorage yazımını durduruyor; konumu zaten dönme başında KOPYALIYORUZ,
//      dolayısıyla sonKonumRef'in bu arada bozulması bizi etkilemiyor.
//  (2) Dinleyici efektinin bağımlılıkları vardı (barYuksekligi, player...).
//      Dönünce bar yeniden ölçülüyor → efekt SÖKÜLÜYOR → temizleyici, geri
//      çekme zamanlayıcılarını iptal ediyordu. İlk dönüşte bazen yetişiyordu,
//      ikinci-üçüncüde hiç yetişmiyordu → "birden fazla döndürünce bozuluyor".
//      Artık efekt bir kez kuruluyor ([] bağımlılık); değişebilen işlevler
//      donmeIslevRef üzerinden HER RENDER'DA tazeleniyor, yani hiç bayatlamıyor.
//
// ÇIPA: burada DOM elemanı aranmıyor. Mushaf sayfası sabit içerikli olduğundan
// (sayfa + sayfa içi oran) çifti dönmeden dönmeye güvenilir; zaten kayda gidiş
// de aynı yolu kullanıyor. Parmak ekrandayken ASLA scrollTop'a yazılmıyor —
// iOS'ta momentum sırasında yazmak akışı öldürüyor (donma buradan geliyordu).
const donmeIslevRef = useRef(null)
donmeIslevRef.current = { sayfayaHizala, ustPay }
useEffect(() => {
  let zamanlar = []
  let acmaZamani = null
  const temizle = () => { zamanlar.forEach(clearTimeout); zamanlar = [] }
  const donunce = () => {
    if (!scrollRef.current) return
    // Dönme BAŞLADI: konumu KOPYALA. BAŞKA HİÇBİR ŞEY YAPMA.
    // v152'de burada `pencereDaralt` çağrılıyordu (mount penceresini 43 sayfadan
    // 5'e indirip reflow'u ucuzlatmak için). İKİ SEBEPLE KALDIRILDI:
    //  (1) GEÇ KALIYOR: iOS, `orientationchange` bize ulaşmadan ÖNCE mount edilmiş
    //      bütün sayfaları yeniden yerleştiriyor — fatura zaten ödenmiş oluyor.
    //  (2) ÜSTÜNE MASRAF EKLİYOR: 38 mushaf sayfasını söküp sonra geri takmak
    //      demek; Chromium'da ölçüldü → dokunmayınca 0 ms, sök-tak 62 ms.
    //      Telefonda gerçek Arapça fontlarla ve React uzlaştırmasıyla bu kat kat
    //      fazla. Dönme sırasında en iyi iş, HİÇ İŞ YAPMAMAK.
    if (!donmeKilidiRef.current) {
      donmeKilidiRef.current = true
      const k = sonKonumRef.current || { sayfa: 1, oran: 0 }
      donmeCipaRef.current = { sayfa: k.sayfa, oran: k.oran || 0 }
    }
    temizle()
    if (acmaZamani) clearTimeout(acmaZamani)
    const hizala = () => {
      const k = donmeCipaRef.current
      if (!k || dokunuyorRef.current) return       // parmak ekrandaysa KARIŞMA
      donmeIslevRef.current.sayfayaHizala(k.sayfa, { ust: donmeIslevRef.current.ustPay(), oran: k.oran })
    }
    // Yalnız hizalama — mount penceresine DOKUNULMUYOR (yukarıdaki gerekçe).
    // Sayfalar zaten mount; hizalama sadece scrollTop yazıyor, reflow üretmiyor.
    for (const ms of [80, 200, 380, 560, 760]) zamanlar.push(setTimeout(hizala, ms))
    acmaZamani = setTimeout(() => {
      donmeKilidiRef.current = false
      donmeCipaRef.current = null
      try { localStorage.setItem("vukuf-son-konum", JSON.stringify(sonKonumRef.current)) } catch {}
    }, 950)
  }
  window.addEventListener("orientationchange", donunce)
  // orientationchange her tarayıcıda gelmiyor; medya sorgusu geliyor. İkisi de
  // bağlı; aynı dönüşte ikisi birden tetiklerse kilit ikinci kopyayı yutuyor.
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
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [])

// Sayfadan çıkarken / gizlenince anlık konumu (mid-page) kesin kaydet
useEffect(() => {
  const kaydet = () => { try { localStorage.setItem("vukuf-son-konum", JSON.stringify(sonKonumRef.current)) } catch {} }
  const gizlenince = () => { if (document.visibilityState === "hidden") kaydet() }
  window.addEventListener("pagehide", kaydet)
  document.addEventListener("visibilitychange", gizlenince)
  return () => { kaydet(); window.removeEventListener("pagehide", kaydet); document.removeEventListener("visibilitychange", gizlenince) }
}, [])

  // ════════════════════════════════════════════════════════════════
  // NAVİGASYON
  // ════════════════════════════════════════════════════════════════

  function oncekiSayfa() {
    setMevcutSayfa(p => Math.max(1, p - 1))
    setPopup(null)
  }

  function sonrakiSayfa() {
    setMevcutSayfa(p => Math.min(toplamSayfa, p + 1))
    setPopup(null)
  }

function sayfayaGit(no) {
  const n = parseInt(no)
  if (n < 1 || n > toplamSayfa) return
  setMevcutSayfa(n); pencereHazirla(n); setAyetArama({}); setPopup(null)
  const ust = ustPay()
  let tries = 0
  const git = () => { sayfayaHizala(n, { ust }); if (++tries < 6) setTimeout(git, 60) }
  requestAnimationFrame(git)
}

// AKIŞ MODELİ: sayfaya anında git (div hep DOM'da), içerik render olunca âyet/sûre elemanına
// tam hizala. react-virtual/gizleme/settle YOK — anında ve göz kırpmasız.
function sureGit(sureId, ayetNo) {
  const sayfa = ayetNo
    ? ayetSayfasi(sureId, ayetNo, ayetSayfaLookup)
    : sureBaslangicSayfasi(sureId, sureSayfaLookup)
  if (!sayfa) return

  setMevcutSayfa(sayfa)
  pencereHazirla(sayfa)
  setMenuAcik(false); setMenuArama(""); setAcikSure(null); setAyetArama({}); setPopup(null); setAcikCuz(null)

  const offset = ustPay() + (ayetNo ? 6 : 8)
  sayfayaHizala(sayfa, { ust: offset })   // önce sayfaya (içerik render tetiklenir)

  const selector = ayetNo
    ? `[data-sure="${sureId}"][data-ayet="${ayetNo}"]`
    : `[data-sure-baslik="${sureId}"]`
  let tries = 0, hizaAdim = 0
  const hizala = () => {
    const el = scrollRef.current
    if (!el) return
    // Kullanıcı bu arada kaydırmaya başladıysa hizalamayı BIRAK: momentum sırasında
    // scrollTop'a yazmak iOS'ta akışı öldürüyor (yarıda duruş).
    if (dokunuyorRef.current) { konumuGoster(); return }
    const hedefEl = el.querySelector(selector)
    if (!hedefEl) { if (++tries < 16) setTimeout(hizala, 60); else konumuGoster(); return }   // sayfa henüz render olmadı
    const kaydirEl = odakKaydirElemani(el, sureId, ayetNo, hedefEl)
    const scRect = el.getBoundingClientRect()
    const kRect = kaydirEl.getBoundingClientRect()
    const fark = (kRect.top - scRect.top) - offset
    if (Math.abs(fark) > 1) el.scrollTop += fark
    if (++hizaAdim < 4) setTimeout(hizala, 70)   // içerik otururken birkaç kez daha
    else konumuGoster()                          // hizalama oturdu → açılış örtüsü (varsa) kalkar
  }
  requestAnimationFrame(hizala)

  if (ayetNo) {
    setOdakAyet({ sureNo: sureId, ayetNo })
    setTimeout(() => setOdakAyet(null), 2200)
  } else {
    odakSureNonce.current += 1
    setOdakSure({ id: sureId, nonce: odakSureNonce.current })
    if (odakSureTimeoutRef.current) clearTimeout(odakSureTimeoutRef.current)
    odakSureTimeoutRef.current = setTimeout(() => { setOdakSure(null); odakSureTimeoutRef.current = null }, 4200)
  }
}

// Hıfz odaklaması buradan geçiyor. `sureGit` KUSURSUZ ÇALIŞTIĞI İÇİN
// DOKUNULMUYOR; yalnız her render'da güncel kopyası ref'e alınıyor.
hifzSureGitRef.current = sureGit
hifzSayfaGitRef.current = sayfayaGit

/* ── DÖNÜŞ NOKTALARI ──────────────────────────────────────────────────────
   Atlamadan ÖNCE okunan yeri (sonKonumRef: sayfa + sayfa içi oran) bırak.
   Etiket mushaf verisinden: o sayfadaki âyetlerden orana denk gelen. */
function kuranKonumEtiketi(sayfa, oran) {
  const liste = []
  for (const sr of mushafData || []) {
    for (const a of sr.ayetler || []) if (a.sayfa === sayfa) liste.push([sr.id, a.no])
  }
  if (!liste.length) return `Sayfa ${sayfa}`
  const [sn, an] = liste[Math.min(liste.length - 1, Math.floor((oran || 0) * liste.length))]
  const ad = (sureler.find(x => x.id === sn) || {}).isim || `Sûre ${sn}`
  return `${ad} ${an} · s. ${sayfa}`
}
function donusBirak(kaynak, hedefSayfa = null, konum = null) {
  if (!donusAcikMi()) return
  const k = konum || sonKonumRef.current
  if (!k || !k.sayfa) return
  const nokta = { sayfa: k.sayfa, oran: k.oran || 0, kaynak, etiket: kuranKonumEtiketi(k.sayfa, k.oran || 0) }
  setDonusNoktalari(noktaEkle("kuran", nokta, hedefSayfa ? { sayfa: hedefSayfa } : null))
}
// İçindekiler'deki sûre/âyet gidişleri — hedef sayfa önceden biliniyor (aynı sayfaya atlama nokta bırakmaz)
function sureyeGitDonuslu(kaynak, sureId, ayetNo) {
  const hedef = ayetNo ? ayetSayfasi(sureId, ayetNo, ayetSayfaLookup) : sureBaslangicSayfasi(sureId, sureSayfaLookup)
  donusBirak(kaynak, hedef)
  sureGit(sureId, ayetNo)
}
/* Noktaya dön (4 Ekim 2026): dönülen nokta listede KALIR, ayrılınan yer sona
   eklenir (bkz. donusNoktalari.js). Konum TAM geri gelsin diye kayıttaki
   ölçüyle aynı referans kullanılıyor: sonKonumRef, kaydırma alanının üst
   kenarının 2 px altındaki noktanın sayfa içi oranı → hizalama da `ust: 2`.
   (kayitSayfaGit bar payı bırakıyordu; işaret için doğru, dönüş için değil.) */
function donuseGit(i) {
  const n = donusNoktalari[i]
  if (!n) return
  const k = sonKonumRef.current
  const mevcut = k && k.sayfa ? { sayfa: k.sayfa, oran: k.oran || 0, etiket: kuranKonumEtiketi(k.sayfa, k.oran || 0) } : null
  setDonusNoktalari(noktayaDon("kuran", i, mevcut))
  if (kitapModu) { setMevcutSayfa(n.sayfa); return }   // KİTAP MODU: yalnız sayfayı çevir
  pencereHazirla(n.sayfa)
  let tries = 0
  const git = () => {
    sayfayaHizala(n.sayfa, { ust: 2, oran: n.oran || 0 })
    if (++tries < 6) setTimeout(git, 60)
  }
  requestAnimationFrame(git)
}


  // ════════════════════════════════════════════════════════════════
  // POPUP YÖNETİMİ
  // ════════════════════════════════════════════════════════════════

  // ── SARF (fiil çekimi) — TEMBEL YÜKLENİR ────────────────────────
  // kelime-sarf.json ~2,5 MB. Statik `import` ile getirilirse mushaf AÇILIRKEN
  // indiriliyor; oysa bilgi yalnız kelime baloncuğunda lâzım. Onun için ilk
  // kelimeye tıklandığında bir kez istenir, sonra bellekte kalır. Geldiğinde
  // state değiştiği için açık baloncuk da kendiliğinden tazelenir.
  const [sarfSozluk, setSarfSozluk] = useState(null)
  const sarfIstendiRef = useRef(false)
  const sarfIste = useCallback(() => {
    if (sarfIstendiRef.current) return
    sarfIstendiRef.current = true
    import("../data/kelime-sarf.json")
      .then((m) => setSarfSozluk(m.default || m))
      .catch(() => { sarfIstendiRef.current = false })   // ağ hatası → bir daha denenebilsin
  }, [])

  // Kelime/âyet dokunuşu açık paneli kapatsın (useCallback'ler bağımlılıksız → ref)
  const panelleriKapatRef = useRef(() => {})
  panelleriKapatRef.current = () => {
    setMenuAcik(false); setKayitPaneliAcik(false); setBilgiAcik(false); setSayfaGitAcik(false)
    setAaAcik(false); setTemaAcik(false); setAyarlarAcik(false); setDonguAyarAcik(false)
  }
  /* DOKUNARAK ÂYET SEÇME (16 Aralık 2026, data/oynatici.jsx) — ayar açık ve oynatıcı açıkken
     dokunulan âyet çalınır, kelime/âyet pencereleri açılmaz. Âyet çalınan kuyruktaysa ona atlanır
     (tek âyet / "buradan çal" / tekrar kipi sürer); değilse kipine göre tek âyet ya da oradan sûre.
     Tekrar ya da hıfz açıkken liste dışındaki âyete dokunmak bir şey yapmaz (liste bozulmasın). */
  const [dokunCalAcik] = useDokunCal()
  const dokunCalRef = useRef(dokunCalAcik); dokunCalRef.current = dokunCalAcik
  // Etkin: ayar açık ve oynatıcı açık → âyet/kelime dokunuşu bar ve menüyü değiştirmez (kelime meali kapalıyken de)
  const dokunCalEtkin = dokunCalAcik && !!player && player.durum !== "kapali"
  const tekrarModuRef = useRef(tekrarModu); tekrarModuRef.current = tekrarModu
  const dokunlaCalRef = useRef(() => false)
  dokunlaCalRef.current = (sure, ayetNo) => {
    const pl = hifzPlayerRef.current
    if (!dokunCalRef.current || !pl || pl.durum === "kapali" || !sure || !ayetNo) return false
    if (pl.kuyruktaGit && pl.kuyruktaGit(sure.id, ayetNo)) return true
    if (tekrarModuRef.current || hifzBaglamaCaliyorRef.current || hifzAcikRef.current) return true
    if (pl.tekAyetMi && pl.tekAyetMi()) pl.ayetCal(sure.id, ayetNo, sure.ayetSayisi)
    else pl.sureCal(sure.id, sure.ayetSayisi, ayetNo)
    return true
  }
  const kelimeTikla = useCallback((kelime, sure, ayet, e) => {
    // Kelime / kalıp renklendirme kipi: dokunulan kelime renklendirilir, başka hiçbir şey olmaz
    // 15 Kasım 2026 — kalıpta birden çok kelime seçilip onaylanır:
    // dokunuş kelimeyi seçime ekler/çıkarır; renk alttaki şeritteki onayla uygulanır.
    if (kelimeRenkSecRef.current) {
      const id = kelime.id ? String(kelime.id) : `${sure?.id}:${ayet?.no}:${kelime.arabic}`
      setKelimeRenkSec(k => {
        if (!k) return k
        const var_ = k.secim.some(x => x.id === id)
        return { ...k, secim: var_ ? k.secim.filter(x => x.id !== id) : [...k.secim, { id, arabic: kelime.arabic }] }
      })
      return
    }
    // Açık bir panel/pencere varken yapılan dokunuş onu KAPATIR, yeni pencere açmaz (5 Kasım 2026)
    if (pencereKapatmaDokunusu()) { panelleriKapatRef.current(); return }
    if ((incelemeSecimRef.current || incelemeModuRef.current) && kelime.id) { setIncelemeSecim(false); setIncelemeGizli(false); setInceleme(String(kelime.id)); return }
    if (dokunlaCalRef.current(sure, ayet?.no)) return
    /* HIFZ MODU: kelime anlamı yerine İPUCU. Perdeli kelimeye dokununca yalnız
       o kelime açılıyor; sınıf DOM'a doğrudan yazılıyor çünkü React durumunda
       tutmak her dokunuşta sayfayı yeniden çizerdi. */
    if (hifzAcikRef.current) {
      const anahtar = `${sure.id}:${ayet.no}`
      const { ac, ses } = hifzDokunRef.current
      const el = e && e.currentTarget
      // Perdeli mi? Kapsam dışı ya da zaten açık kelimeye dokunmak ipucu değil.
      const perdeliMi = (k) => {
        try { return !!k && !k.classList.contains(ACIK_SINIF) && getComputedStyle(k).filter !== "none" }
        catch { return false }
      }
      const perdeli = perdeliMi(el)
      let ipucu = false

      // 1) PERDEYİ AÇ (ayar açıksa)
      if (ac) {
        // ÂYET BİRİMİNDE ipucu da âyet ölçüsünde: tek kelime açmak orada bir şey
        // ifade etmiyor (âyet ya hep ya hiç perdeli), âyetin tamamı açılıyor.
        if (hifzBirimRef.current === "ayet") {
          try {
            document.querySelectorAll(`[data-hifz="${anahtar}"]`).forEach(k => {
              if (!k.classList.contains(ACIK_SINIF)) { k.classList.add(ACIK_SINIF); ipucu = true }
            })
          } catch { /* yoksay */ }
        } else if (el && el.classList && !el.classList.contains(ACIK_SINIF)) {
          el.classList.add(ACIK_SINIF)
          ipucu = true
        }
      }

      // 2) KELİMEYİ OKUT (ayar açıksa). Perde açılmıyor olsa bile perdeli
      //    kelimeyi DUYMAK da ipucudur → kelime başına bir kez sayılır.
      if (ses) {
        // kelimeTikla'nın kimliği sabit (useCallback) → oynatıcı REF'ten okunuyor
        const pl = hifzPlayerRef.current
        if (pl && pl.durum === "caliyor") pl.duraklat()
        const grup = kelime.id ? kelimeGrup[kelime.id] : null
        kelimeSesCal({
          sureNo: sure.id, ayetNo: ayet.no,
          kelime: { id: kelime.id, grupUyeleri: grup?.uyeler || null, position: kelime.id ? parseInt(kelime.id.split(":")[2]) : 0 },
        })
        if (!ac && perdeli && el && !el.classList.contains(HIFZ_DINLENDI)) {
          el.classList.add(HIFZ_DINLENDI)
          ipucu = true
        }
      }

      if (ipucu) { setHifzIpucu(n => n + 1); ipucuAlindi(anahtar) }
      return
    }
    // Kelime meali kapalı (varsayılan): dokunuş bir şey açmaz
    if (!kelimeMealiRef.current || !kelimeDokunAcikRef.current) return
    sarfIste()
    hoverZamanRef.current?.iptal()   // fareyle açılmış pencere tıklamayla sabitlenir
    setPopup(kelimePopupVerisi(kelime, sure, ayet, popupKonum(e)))
  }, [sarfIste])

  /* ÜZERİNE GELİNCE ANLAM (29 Aralık 2026) — fareli ekranda kelime anlamı "Kelimede" (gizli) iken kelimenin
     üstünde durunca pencere açılır, ayrılınca kapanır. Tıklamayla açılmış (sabit) pencereye dokunulmaz.
     Kimliği sabit; ayarlar REF'ten okunur, MushafSayfa yeniden çizilmez. */
  const hoverDestek = useHoverDestek()
  const hoverAcikRef = useRef(false)
  hoverAcikRef.current = hoverDestek && kelimeMeali && mealGor.kelime !== "altinda" && !hifzAcik && !kelimeRenkSec && !incelemeModu && !incelemeSecim && !kayitKonumModu
  const hoverZaman = useHoverZamanlayici({
    ac: (kelime, sure, ayet, olay) => {
      if (!hoverAcikRef.current) return
      sarfIste()
      setPopup(p => (p && !p.hover) ? p : { ...kelimePopupVerisi(kelime, sure, ayet, popupKonum(olay)), hover: true })
    },
    kapat: () => setPopup(p => (p && p.hover) ? null : p),
  })
  const hoverZamanRef = useRef(null)
  hoverZamanRef.current = hoverZaman
  const kelimeFare = useCallback((icinde, kelime, sure, ayet, el) => {
    if (!hoverAcikRef.current) return
    if (icinde && el) hoverZamanRef.current.gir(kelime, sure, ayet, hoverOlayi(el))
    else hoverZamanRef.current.cik()
  }, [])

  // Bir âyetin ARAPÇA metnini SAYFA ELEMANLARINDAN toplar — sayfayı çizen kaynağın aynısı,
  // böylece veri şekli ne olursa olsun ekranda görünenle birebir aynı metni alırız.
  // Âyet iki sayfaya taşabildiği için komşu sayfalara da bakılır.
  // Görsel/video için âyet metni. Fontlar onarıldığı için işaretlerin HEPSİNİ font çiziyor:
  // uzatma (U+0656) metinde bırakılır, vakıf ise kelimenin sonuna o vakfın BİRLEŞİK işareti
  // olarak eklenir (ط→U+0615, م→U+06D8, ج→U+06DA…). Böylece işareti font yerleştirir; bizim
  // harf sayıp konum tahmin etmemize gerek kalmaz — kelimeden kelimeye kayma sorunu biter.
  // Âyet sonu rakamı metne yazılmaz (rozet canvas'a çizilir). Seçili fontun çizemediği bir
  // işaret kalırsa GorselOlustur'daki `eksikGlifAt` süzgeci onu ayıklar.
  // Dönüş: { metin, secde }.
  const ayetArapcasi = useCallback((sureNo, ayetNo) => {
    // Vakıf harfi → mushaf imlâsındaki küçük ÜST işaret (birleşik karakter)
    const VAKIF_ISARET = {
      'ط': 'ؕ', 'م': 'ۘ', 'ج': 'ۚ', 'ص': 'ۖ',
      'مع': 'ۛ', 'ق': 'ۗ', 'س': 'ۜ', 'لا': 'ۙ',
    }
    const sayfaMap = mushafRef.current.sayfaMap
    const ayetSayfaLookup = mushafRef.current.ayetSayfaLookup
    if (!sayfaMap || !sayfaMap.size) return { metin: "", secde: false }
    const bas = ayetSayfasi(sureNo, ayetNo, ayetSayfaLookup) || 1
    const kelimeler = []
    let secde = false
    for (let p = Math.max(1, bas - 1); p <= bas + 1; p++) {
      for (const el of (sayfaMap.get(p) || [])) {
        if (el.tip === "kelime" && el.sure?.id === sureNo && Number(el.ayet?.no) === Number(ayetNo)) {
          let w = gorselIcinTemizle(el.kelime.arabic)
          const vk = el.kelime.vakif && VAKIF_ISARET[el.kelime.vakif]
          if (vk && !w.endsWith(vk)) w += vk
          if (w) kelimeler.push(w)
          if (el.kelime.secde) secde = true
        }
      }
    }
    const metin = kelimeler.join(" ").replace(/\s+/g, " ").trim()
    return { metin, secde }
  }, [])

  const gorselAc = useCallback((sure, ayetNo) => {
    const meal = ayetMeal[sure.id]?.[ayetNo] || null
    const { metin, secde } = ayetArapcasi(sure.id, ayetNo)
    setGorselVeri({
      arapca: metin || null,
      meal,
      kaynak: `${sure.isim} sûresi, ${ayetNo}. âyet`,
      sureNo: sure.id,
      ayetNo,
      secde,
    })
    setGorselModu(false)
  }, [ayetArapcasi])

  /* TEFEÜLDEN GÖRSEL (4 Kasım 2026) — Söz Tefeülü'ndeki âyet/sûre kartının "Görsel"
     düğmesi: { sureNo, ayetNo, donus } bırakır. Mushaf yüklenince görsel penceresi
     doğrudan açılır; sayfa kaydırılmaz (okuma konumu değişmez). Pencere kapatılınca
     (vazgeçilince de) `donus` yoluna, aynı tefeül kartına dönülür. */
  const gorselDonusRef = useRef(null)
  useEffect(() => {
    if (!mushafData.length || !sayfaMap?.size) return
    let h = null
    try { h = JSON.parse(localStorage.getItem("vukuf-kuran-gorsel") || "null"); localStorage.removeItem("vukuf-kuran-gorsel") } catch { /* yoksay */ }
    if (!h || !h.sureNo) return
    const sure = mushafData.find(x => x.id === h.sureNo)
    if (!sure) return
    gorselDonusRef.current = h.donus || null
    gorselAc(sure, h.ayetNo || 1)
  }, [mushafData, sayfaMap, gorselAc])
  const gorselKapat = useCallback(() => {
    setGorselVeri(null)
    const yol = gorselDonusRef.current
    if (!yol) return
    gorselDonusRef.current = null
    try { localStorage.setItem("vukuf-tefeul-devam", "1") } catch { /* yoksay */ }
    navigate(yol)
  }, [navigate])

  // ── VİDEO SESİ ──────────────────────────────────────────────────────────────
  // useAudioPlayer `mp3Url(kariId, sureNo, ayetNo)` fonksiyonunu dışa veriyor
  // (everyayah.com/data/<kari>/SSSAAA.mp3) → tahmine/öğrenmeye gerek yok.
  const ayetSesUrl = useCallback((sureNo, ayetNo) => {
    try {
      if (typeof player.mp3Url === "function") return player.mp3Url(player.kariId, sureNo, ayetNo)
    } catch { /* yoksay */ }
    return null
  }, [player])

  // Videoda gösterilecek âyet listesi.
  //   adet: sayı | "hepsi" (sûrenin tamamı) | "sayfa" (âyetin bulunduğu mushaf sayfası)
  //         | "ozel" (baslangic..bitis arası)
  // Uzun sûre/sayfa seçimlerinde VIDEO_AZAMI_AYET ile kırpılır.
  // Sûre başından başlıyorsa (Fâtiha/Tevbe hariç ve kâri kaydında besmele okumuyorsa)
  // başa BESMELE parçası eklenir. "Tek Sayfa" iki sûreye taşabildiği için her parçanın
  // etiketi KENDİ sûresinin adıyla kurulur.
  const videoAyetListesi = useCallback((sureNo, baslangic, adet, bitis) => {
    const sureBul = (id) => mushafData.find(x => x.id === id)
    const sure = sureBul(sureNo)
    if (!sure) return { liste: [], kirpildi: false, toplamAyet: 0, sureAdi: "" }
    const toplamAyet = (sure.ayetler || []).length

    let ciftler = []
    if (adet === "sayfa") {
      const { sayfaMap, ayetSayfaLookup } = mushafRef.current
      const sayfa = ayetSayfasi(sureNo, baslangic, ayetSayfaLookup) || mushafRef.current.mevcutSayfa || 1
      const gorulen = new Set()
      for (const el of (sayfaMap.get(sayfa) || [])) {
        if (el.tip !== "kelime" || !el.sure || !el.ayet) continue
        const k = `${el.sure.id}:${el.ayet.no}`
        if (gorulen.has(k)) continue
        gorulen.add(k)
        ciftler.push({ sureNo: el.sure.id, ayetNo: Number(el.ayet.no) })
      }
    } else {
      const sonAyet = adet === "hepsi"
        ? toplamAyet
        : adet === "ozel"
          ? Math.min(Math.max(Number(bitis) || baslangic, baslangic), toplamAyet)
          : Math.min(baslangic + Number(adet) - 1, toplamAyet)
      for (let a = baslangic; a <= sonAyet; a++) ciftler.push({ sureNo, ayetNo: a })
    }

    const istenen = ciftler.length
    const kirpildi = istenen > VIDEO_AZAMI_AYET
    if (kirpildi) ciftler = ciftler.slice(0, VIDEO_AZAMI_AYET)

    const liste = []
    const ilk = ciftler[0]
    if (ilk && ilk.ayetNo === 1 && ilk.sureNo !== 1 && ilk.sureNo !== 9
        && !BESMELE_OKUYANLAR.includes(player.kariId)) {
      const s0 = sureBul(ilk.sureNo)
      liste.push({
        tip: "besmele", sureNo: ilk.sureNo, ayetNo: 0,
        arapca: "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّح۪يمِ",
        meal: null,
        etiket: `${s0?.isim || ""} Sûresi`,
      })
    }
    for (const c of ciftler) {
      const s0 = sureBul(c.sureNo)
      const { metin, secde } = ayetArapcasi(c.sureNo, c.ayetNo)
      liste.push({
        tip: "ayet", sureNo: c.sureNo, ayetNo: c.ayetNo,
        arapca: metin || null,
        secde,
        meal: ayetMeal[c.sureNo]?.[c.ayetNo] || null,
        etiket: `${s0?.isim || ""} Sûresi · ${c.ayetNo}`,
      })
    }
    return { liste, sureAdi: sure.isim, toplamAyet, kirpildi }
  }, [mushafData, ayetArapcasi, player.kariId])


  useEffect(() => { gorselAcRef.current = gorselAc }, [gorselAc])

  // Panel proplarını MEMO'la: her render'da yeni nesne göndermek panelde gereksiz
  // yeniden hesaplamaya yol açıyordu.
  const gorselAyetProp = useMemo(
    () => (gorselVeri?.sureNo ? { sureNo: gorselVeri.sureNo, ayetNo: gorselVeri.ayetNo } : null),
    [gorselVeri?.sureNo, gorselVeri?.ayetNo]
  )

  /* İzleme modunun içerik sağlayıcısı: çalan âyetin Arapçası, meali ve kaynağı.
     Arapça metin `ayetArapcasi` ile mushaf verisinden geliyor — görsel modunun
     kullandığı işlevin aynısı, yani iki ekran aynı metni gösteriyor. */
  const izlemeIcerik = useCallback((a) => {
    if (!a) return null
    const hedef = a.besmeleIcin || a.sureNo
    const sure = mushafData.find(x => x.id === hedef)
    if (a.besmeleIcin) {
      // Besmele çalıyor: metin Fâtiha 1:1, kaynak ise GİRİLEN sûre.
      const { metin } = ayetArapcasi(1, 1)
      return {
        arapca: metin || null,
        meal: "Rahmân ve Rahîm olan Allah'ın adıyla.",
        kaynak: sure ? `${sure.isim} sûresi` : "",
        sureNo: hedef, ayetNo: null, secde: false,
      }
    }
    const { metin, secde } = ayetArapcasi(a.sureNo, a.ayetNo)
    return {
      arapca: metin || null,
      meal: ayetMeal[a.sureNo]?.[a.ayetNo] || null,
      kaynak: sure ? `${sure.isim} sûresi, ${a.ayetNo}. âyet` : "",
      sureNo: a.sureNo, ayetNo: a.ayetNo, secde,
    }
  }, [mushafData, ayetArapcasi])

  /* İzleme düğmesi: ses çalmıyorsa önce oynatmayı başlatır (karar: izleme kâri
     sesine bağlı ilerler, sessiz izleme yok). Duraklatılmışsa kaldığı yerden. */
  const izlemeAcKapa = useCallback(() => {
    setIzlemeModu(acikMi => {
      if (acikMi) return false
      if (player.durum === "duraklatildi") player.devamEt()
      else if (player.durum === "kapali") {
        const s = mevcutSureBilgisi
        if (!s) return false           // hangi sûrede olduğumuz bilinmiyorsa açma
        player.sureCal(s.id, s.ayetSayisi, 1)
      }
      return true
    })
  }, [player, mevcutSureBilgisi])

  /* ── ODAK TAKİBİ — PlayerBar'daki gözlük (4 Kasım 2026) ─────────────────────
     İsteğe bağlı sürekli odak; sonraki âyete sert değil, yavaş ve dengeli geçiş.
     Gözlük: kapalı → AÇ (okunan âyete yavaşça gel, sonra takip et) · açık → KAPAT ·
     askıda (elle kaydırıldı) → okunan yere dön ve takibe devam. Takip, âyet ekranın
     rahat bandından (≈%14–%60) çıkınca onu göz hizasına (≈%38) 0,8–1,8 sn'de yumuşakça
     getirir (data/odak.js → hizayaGetir); bant içindeyken mushaf kımıldamaz. Âyet
     sayfası henüz çizilmemişse (uzak) sureGit ile gidilir. "Sürekli odak" açıksa
     (odak penceresi / oynatıcı ayarları) Kur'ân ekranı takip açık başlar.
     sureGit / ayetGit / ustPay'e dokunulmadı; yalnız çağrılıyor. */
  const odakDurumu = useOdak()
  const [odakTakip, setOdakTakip] = useState(() => odakDurumu.surekli)
  const [odakAskida, setOdakAskida] = useState(false)
  // Ekran kilitlenmesin: otomatik kaydırma açıkken ve âyet takibi (gözlük) çalarken
  useEkranUyanik("kuran-oto-kaydirma", otomatikKaydirma)
  useEkranUyanik("kuran-takip", odakTakip && player.durum === "caliyor")
  const odakDurdurRef = useRef(() => {})
  useEffect(() => { if (odakDurumu.surekli) { setOdakTakip(true); setOdakAskida(false) } }, [odakDurumu.surekli])
  const odakHizala = useCallback((zorla) => {
    const a = player.aktifAyet
    /* KİTAP MODU (5 Kasım 2026): sayfayı oynatıcı takibi zaten çeviriyor; burada yalnız içi
       kaydırılan sayfada âyet görünür kılınır (components/SayfaKitabi → kitapAyetGoster).
       Sayfa yeni çevrildiyse çizilmesi beklenir. Kaydırmalı düzen aşağıda değişmeden. */
    if (kitapModuRef.current) {
      if (!a || a.besmeleIcin) return
      odakDurdurRef.current()
      let iptal = false, durdur = () => {}
      const dene = (kalan) => {
        if (iptal) return
        const sayfalar = [...document.querySelectorAll("[data-kitap-sayfa]")].filter(e => !e.closest('[aria-hidden="true"]'))
        const ogeler = []
        for (const sf of sayfalar) {
          ogeler.push(...sf.querySelectorAll(`[data-hifz="${a.sureNo}:${a.ayetNo}"]`))
          ogeler.push(...sf.querySelectorAll(`[data-sure="${a.sureNo}"][data-ayet="${a.ayetNo}"]`))
        }
        if (!ogeler.length) { if (kalan > 0) t = setTimeout(() => dene(kalan - 1), 220); return }
        durdur = kitapAyetGoster(ogeler)
      }
      let t = setTimeout(() => dene(4), 60)
      odakDurdurRef.current = () => { iptal = true; clearTimeout(t); durdur() }
      return
    }
    const kap = scrollRef.current
    if (!a || !kap) return
    const sec = a.besmeleIcin ? `[data-sure-baslik="${a.besmeleIcin}"]` : `[data-sure="${a.sureNo}"][data-ayet="${a.ayetNo}"]`
    /* Âyetin KAPLADIĞI ALAN: mushafta data-ayet yalnız âyet SONU rozetinde var (kelimelerde
       yok). Âyetin başı = bir önceki âyetin sonu rozetinin satırı (1. âyette sûre başlığı);
       sonu = kendi rozeti. İkisi birlikte ölçülünce uzun âyet de kısa âyet de BAŞINDAN
       hizalanır (eskiden yalnız sondaki rozete bakılıyordu → uzun âyetin başı çok yukarıda
       kalıyordu). Önceki rozet çizili değilse (sayfa dışı) yalnız son rozet kullanılır. */
    const bas = a.besmeleIcin ? null
      : a.ayetNo > 1 ? kap.querySelector(`[data-sure="${a.sureNo}"][data-ayet="${a.ayetNo - 1}"]`)
      : kap.querySelector(`[data-sure-baslik="${a.sureNo}"]`)
    const son = [...kap.querySelectorAll(sec)]
    const el = son.length ? [...(bas ? [bas] : []), ...son] : []
    odakDurdurRef.current()
    const { oran, bolge } = odakBandi(odakDurumu.konum)
    if (!el.length) {
      // Uzak sayfa: sureGit ile git, oturunca kullanıcının seçtiği hizaya (perdenin altına
      // düşmesin) yumuşakça getir — sureGit'e dokunulmadı, ardından ince ayar yapılıyor.
      if (a.besmeleIcin) sureGit(a.besmeleIcin); else sureGit(a.sureNo, a.ayetNo)
      let iptal = false
      const t = setTimeout(() => {
        if (iptal) return
        const k2 = scrollRef.current
        const bas2 = !k2 || a.besmeleIcin ? null
          : a.ayetNo > 1 ? k2.querySelector(`[data-sure="${a.sureNo}"][data-ayet="${a.ayetNo - 1}"]`)
          : k2.querySelector(`[data-sure-baslik="${a.sureNo}"]`)
        const el2 = [...(bas2 ? [bas2] : []), ...(k2?.querySelectorAll(sec) || [])]
        if (el2.length) odakDurdurRef.current = hizayaGetir(scrollRef.current, el2, { zorla: true, oran, bolge })
      }, 950)
      odakDurdurRef.current = () => { iptal = true; clearTimeout(t) }
      return
    }
    odakDurdurRef.current = hizayaGetir(kap, el, { zorla, oran, bolge })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.aktifAyet, odakDurumu.konum])
  // Gözlükle açılınca / askıdan dönülünce ilk hizalama zorunlu (bantta olsa da göz hizasına)
  const odakZorlaRef = useRef(false)
  useEffect(() => {
    if (odakTakip && !odakAskida && player.durum !== "kapali") {
      // Akıcı takipte âyet ekrandaysa hizalamayı aşağıdaki sürekli kaydırma yapar; çizilmemiş
      // (uzak) âyete gidiş ve kitap modu yine odakHizala'da
      const a = player.aktifAyet, kap = scrollRef.current
      const sec = a && (a.besmeleIcin ? `[data-sure-baslik="${a.besmeleIcin}"]` : `[data-sure="${a.sureNo}"][data-ayet="${a.ayetNo}"]`)
      if (odakDurumu.akici && !kitapModuRef.current && kap && sec && kap.querySelector(sec)) { odakZorlaRef.current = false; return }
      odakHizala(odakZorlaRef.current); odakZorlaRef.current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.aktifAyet, odakTakip, odakAskida])
  // Elle kaydırma → takip askıya (çalarken); yeni çalma başlayınca askı kalkar
  useEffect(() => {
    if (!odakTakip) return
    const kap = scrollRef.current
    if (!kap) return
    const elle = () => { if (player.durum !== "kapali") { odakDurdurRef.current(); setOdakAskida(true) } }
    kap.addEventListener("wheel", elle, { passive: true })
    kap.addEventListener("touchmove", elle, { passive: true })
    return () => { kap.removeEventListener("wheel", elle); kap.removeEventListener("touchmove", elle) }
  }, [odakTakip, player.durum])
  useEffect(() => { if (player.durum === "kapali") setOdakAskida(false) }, [player.durum])

  /* AKICI TAKİP (10 Aralık 2026; ayar: oynatıcı → Sürekli odak altındaki "Akıcı takip").
     Sayfanın konumu her karede çalan sesin zamanından hesaplanır (hız değil, konum):
       ilerleme = çalan saniye / âyetin süresi
       âyetin başı karşılama çizgisinde başlar, âyet bitince SONRAKİ âyetin başı o çizgiye gelir.
     Ses takılır ya da yavaşlarsa kaydırma da bekler (âyet bitmeden sonrakine geçilmez); hız
     ayarını kendiliğinden izler. Âyet geçişinde hedef süreklidir, sıçrama olmaz.
     Okunan yer çizgiden çok uzaksa (elle kaydırma sonrası, ilk açılış) bir kez yumuşakça yetişir.
     Ölçüler: âyetin başı = önceki âyetin rozeti (1. âyette sûre başlığı); sonraki âyetin başı =
     bu âyetin rozeti (sûrenin son âyetinde sonraki sûrenin başlığı). Kitap modunda çalışmaz. */
  useEffect(() => {
    if (!odakTakip || odakAskida || !odakDurumu.akici || kitapModu || player.durum !== "caliyor") return
    const kap = scrollRef.current, a = player.aktifAyet
    if (!kap || !a || !player.sesZamani) return
    const ilk = (sec) => [...kap.querySelectorAll(sec)].find(e => e.getClientRects().length) || null
    let bas, sonraki
    if (a.besmeleIcin) {
      bas = sonraki = ilk(`[data-sure-baslik="${a.besmeleIcin}"]`)
    } else {
      bas = a.ayetNo > 1 ? ilk(`[data-sure="${a.sureNo}"][data-ayet="${a.ayetNo - 1}"]`) : ilk(`[data-sure-baslik="${a.sureNo}"]`)
      sonraki = ilk(`[data-sure="${a.sureNo}"][data-ayet="${a.ayetNo}"]`)
      if (!ilk(`[data-sure="${a.sureNo}"][data-ayet="${a.ayetNo + 1}"]`)) sonraki = ilk(`[data-sure-baslik="${a.sureNo + 1}"]`) || sonraki
      if (!bas) bas = sonraki
    }
    if (!bas || !sonraki) return
    return akiciTakip({ kap, bas, sonraki, sesZamani: player.sesZamani, oran: akiciCizgi(odakBandi(odakDurumu.konum).oran) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [odakTakip, odakAskida, odakDurumu.akici, odakDurumu.konum, kitapModu, player.durum, player.aktifAyet])
  useEffect(() => () => odakDurdurRef.current(), [])
  const gozlukTikla = () => {
    if (!odakTakip || odakAskida) {
      odakZorlaRef.current = true
      if (!odakTakip) setOdakTakip(true)
      if (odakAskida) setOdakAskida(false)
      return
    }
    odakDurdurRef.current(); setOdakTakip(false)
  }

  // Meal penceresinin içeriği: çalan âyet. `besmeleIcin` doluysa henüz sûrenin
  // besmelesi okunuyor demektir — âyet numarası verilmez.
  const mealPencere = useMemo(() => {
    const a = player.aktifAyet
    if (!a) return null
    const sureNo = a.besmeleIcin || a.sureNo
    const sure = sureler.find(s => s.id === sureNo)
    if (!sure) return null
    return {
      sure,
      besmeleMi: !!a.besmeleIcin,
      ayetNo: a.besmeleIcin ? null : a.ayetNo,
      meal: a.besmeleIcin ? null : (ayetMeal[sureNo]?.[a.ayetNo] || null),
    }
  }, [player.aktifAyet, sureler])
  const gorselSureBilgiProp = useMemo(() => {
    if (!gorselVeri?.sureNo) return null
    const sr = mushafData.find(x => x.id === gorselVeri.sureNo)
    return { ayetSayisi: (sr?.ayetler || []).length, sureAdi: sr?.isim || "" }
  }, [gorselVeri?.sureNo, mushafData])

  const ayetTikla = useCallback((sure, ayetNo, e) => {
    // Açık bir panel/pencere varken yapılan dokunuş onu KAPATIR, yeni pencere açmaz (5 Kasım 2026)
    if (pencereKapatmaDokunusu()) { panelleriKapatRef.current(); return }
    if (gorselModuRef.current) { gorselAcRef.current?.(sure, ayetNo); return }
    if (incelemeSecimRef.current && sure && ayetNo) { setIncelemeSecim(false); setIncelemeGizli(false); setInceleme(`${sure.id}:${ayetNo}:1`); return }
    if (!paylasModuRef.current && dokunlaCalRef.current(sure, ayetNo)) return
    if (paylasModuRef.current) {
      setPaylasModu(false)
      setPaylasAyet({ tip: "ayet", sureNo: sure.id, ayetNo, sureAdi: sure.isim })
      return
    }
    const meal = ayetMeal[sure.id]?.[ayetNo] || null
    setPopup({
      tip:    "ayet",
      sure,
      ayetNo,
      meal,
      konum: e ? popupKonum(e) : { x: window.innerWidth / 2 - 150, y: 120 },
    })
  }, [])

  const sureTikla = useCallback((sure, e) => {
    // Açık bir panel/pencere varken yapılan dokunuş onu KAPATIR, yeni pencere açmaz (5 Kasım 2026)
    if (pencereKapatmaDokunusu()) { panelleriKapatRef.current(); return }
    setPopup({
      tip: "ayet",
      sure,
      ayetNo: null,
      meal: `Anlam: ${sure.anlam}\nNüzul: ${sure.yer}\nÂyet sayısı: ${sure.ayetSayisi}`,
      konum: e ? popupKonum(e) : { x: window.innerWidth / 2 - 150, y: 120 },
    })
  }, [])


  // Tekrar ayar panelini aç — mevcut bağlama göre alanları ön-doldur
  function acDonguAyar() {
    const akt = player.aktifAyet
    // Besmele çalıyorsa gerçek hedef sûre besmeleIcin'de (aktifAyet.sureNo=1/Fatiha olur).
    // O yüzden besmeleIcin varsa onu ve 1. âyeti al → panel "Fatiha 1" yerine o sûreyi gösterir.
    const sn = akt?.besmeleIcin || akt?.sureNo || mevcutSureBilgisi?.id || 1
    const an = akt?.besmeleIcin ? 1 : (akt?.ayetNo || 1)
    setTmSure(sn)
    setTmSureArama("")
    setTmAyetBas(an); setTmAyetSon(an)
    setTmSayfaBas(mevcutSayfa); setTmSayfaSon(mevcutSayfa)
    setDonguAyarAcik(true)
  }
  // Seçilen moda göre âyet listesi kurup döngülü çal (playlist gibi başa döner)
  function tekrariUygula() {
    let liste = []
    if (tmMod === "sure") {
      const s = mushafData.find(x => x.id === +tmSure)
      if (s) liste = (s.ayetler || []).map(a => ({ sureNo: s.id, ayetNo: a.no }))
    } else if (tmMod === "ayet") {
      const s = mushafData.find(x => x.id === +tmSure)
      if (s) {
        const b = Math.max(1, Math.min(+tmAyetBas, +tmAyetSon))
        const e = Math.min(s.ayetSayisi, Math.max(+tmAyetBas, +tmAyetSon))
        for (let a = b; a <= e; a++) liste.push({ sureNo: s.id, ayetNo: a })
      }
    } else if (tmMod === "sayfa") {
      const b = Math.min(+tmSayfaBas, +tmSayfaSon), e = Math.max(+tmSayfaBas, +tmSayfaSon)
      for (const s of mushafData) for (const a of (s.ayetler || [])) {
        if (a.sayfa >= b && a.sayfa <= e) liste.push({ sureNo: s.id, ayetNo: a.no, _sq: s.id * 10000 + a.no })
      }
      liste.sort((x, y) => x._sq - y._sq)
    }
    if (!liste.length) return
    // Besmele ile başla: döngüde bir sûrenin 1. âyetine gelince önüne besmele (sûre 1 ve 9 hariç).
    // Besmeleyi zaten okuyan kâriler (Abdussamed vb.) için ayrı besmele EKLENMEZ → "Fatiha 1"
    // tekrarı / çift besmele olmaz.
    if (tmBesmele && !BESMELE_OKUYANLAR.includes(player.kariId)) {
      const bes = []
      for (const it of liste) {
        if (it.ayetNo === 1 && it.sureNo !== 1 && it.sureNo !== 9) bes.push({ sureNo: 1, ayetNo: 1, besmeleIcin: it.sureNo })
        bes.push(it)
      }
      liste = bes
    }
    // Yalnız kaydedilen mod aktif olsun; diğer modların değerleri sıfırlansın (karışmasın)
    if (tmMod !== "sayfa") { setTmSayfaBas(1); setTmSayfaSon(1) }
    if (tmMod !== "ayet")  { setTmAyetBas(1); setTmAyetSon(1) }
    if (tmMod === "sayfa") { setTmSure(1) }
    setTmSureArama("")
    setTekrarModu(tmMod)
    setDonguAyarAcik(false)
    player.listeCal(liste, true)
  }
  function tekrariSifirla() {
    setTekrarModu(null)
    setDonguAyarAcik(false)
    player.durdur()
  }

  function togglePanel(setter, deger) {
    setAaAcik(false); setTemaAcik(false)
    setAyarlarAcik(false); setOzelTemaPanelAcik(false)
    setter(deger)
  }

  // ════════════════════════════════════════════════════════════════
  // PANEL ve BAR STİLLERİ
  // ════════════════════════════════════════════════════════════════

  // YATAY TELEFON: panelin bar tarafındaki payı + karşı kenarda 12 px → panel
  // boyu ekranın gerçekten kalan kısmına bağlanıyor (yatayDuzen.js). `en` yatayda
  // istenen genişlik; dikey düzende hiçbir etkisi yok.
  const panelPayi = barYuksekligi + (player.durum !== "kapali" ? playerBarYuksekligi : 4)
  /* ARAYÜZ BOYUTU → PANEL ENİ (12 Kasım 2026 — büyük arayüz ölçeğinde yazılar kutulara sığmıyor, menüler yatay kayıyordu).
     Panellerin eni sabit px'ti, içindeki yazılar ise arayüz ölçeğiyle büyüyordu → taşma ve yatay
     kaydırma. Artık en de ölçekle büyür (küçülürken eski en kalır), ekranı aşmaz. */
  // EKRANI KAPLAMASIN (12 Kasım 2026): en en çok ×1,3 büyür ve ekranın %78'ini geçmez;
  // büyük yazı içeride satır kırarak sığar.
  const olcekliEn = (n) => `min(${Math.round(n * Math.min(1.3, Math.max(1, barUiOlcegi)))}px, 78vw, calc(100vw - 56px))`
  const panelStil = (konum, en = 620) => ({
    position: "fixed",
    overflowX: "hidden",                 // yatay kaydırma olmasın (yazılar sarar)
    // MENÜ MODUNDA bar yok ve menü ortada açılıyor → öbür pencereler de ekranın ORTASINDA
    // açılır (12 Kasım 2026). Oynatıcı açıksa onun yüksekliği kadar yukarıda ortalanır.
    ...(ortaBar
      ? { top: `calc(50% - ${player.durum !== "kapali" ? Math.round(playerBarYuksekligi / 2) : 0}px)`, left: "50%", transform: "translate(-50%, -50%)" }
      : { [barKonum === "alt" ? "bottom" : "top"]: `${panelPayi}px` }),
    ...ypDegisken({ pay: ortaBar ? 24 + (player.durum !== "kapali" ? playerBarYuksekligi : 0) : panelPayi + 12, en, cizgi: theme.border }),
    ...(ortaBar ? null : konum === "right"
      ? { right: "12px" }
      : konum === "left"
      ? { left: "12px" }
      : { left: "50%", transform: "translateX(-50%)" }),
    background: theme.surface,
    border: `1px solid ${theme.border}`,
    borderRadius: "24px",
    padding: "12px",
    zIndex: 200,
    boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
    // Panel kendi sonuna gelince kaydırma ARKA SAYFAYA zincirlenmesin
    overscrollBehavior: "contain",
  })

  // Menü modunda bar öğeleri büyür
  // MENÜ MODUNDA ölçek yumuşatılır (12 Kasım 2026): arayüz %160'ta menü düğmeleri ×1,79 oluyor,
  // orta menü ekranı kaplıyordu. Artık arayüz büyümesinin %60'ı yansır (×1,52) — düğmeler yine
  // rahat seçilir ama menü ekranı doldurmaz.
  const barOlcegi = ortaBar ? (1 + (barUiOlcegi - 1) * 0.6) * ORTA_OLCEK : barUiOlcegi
  const barButonStil = (aktif = false) => ({
  display: "flex", alignItems: "center", gap: "4px",
  padding: isMobile 
    ? `${Math.round(3 * barOlcegi)}px ${Math.round(5 * barOlcegi)}px`
    : `${Math.round(6 * barOlcegi)}px ${Math.round(8 * barOlcegi)}px`,
  // EŞİT KUTU: bardaki simgelerin çoğu 18px, dördü 16px çiziliyor; bu da o dört
  // düğmeyi 2px dar bırakıp aralar düzensiz görünüyordu. Kutu en büyük simgeye
  // (18 + 2×5 dolgu) göre sabitlendi, içerik ortalandı. Yazılı düğmeler (sayfa
  // no, süre) doğal genişliğinde kalır — bu bir TABAN değer.
  minWidth: `${Math.round((isMobile ? 28 : 37) * barOlcegi)}px`,
  justifyContent: "center",
  boxSizing: "border-box",
  borderRadius: "8px",
  fontSize: `${Math.round(12 * barOlcegi)}px`,
  background: aktif ? `${theme.accent}20` : "transparent",
  color: theme.accent,
  border: "none", cursor: "pointer", transition: "all 0.15s",
  flexShrink: 0,
})


const menuStil = {
  position: "fixed",
  width: olcekliEn(280),
  overflowX: "hidden",
  flexShrink: 0,
  background: theme.surface,
  borderRight: `1px solid ${theme.border}`,
  display: "flex",
  flexDirection: "column",
  zIndex: 80,
  // Bar + oynatıcı payı; bar GİZLİYSE bar payı düşer (menü otomatik gizlemeyle kayar).
  // Bar gizliyken oynatıcı kenara geçtiğinden onun payı korunur.
  // ÇENTİK PAYI: `black-translucent` durum çubuğuyla içerik artık saatin ALTINA
  // uzanıyor (perdenin var olma sebebi bu). Okuma metni için doğru, ama BAR ALTTAYKEN
  // bu menü `top: 0` ile saatin altından başlıyor ve başlığı okunmaz oluyordu
  // ("menüler üstte yanlış yerden başlıyor"). Bar ÜSTTEYSE zaten barın ölçülen
  // yüksekliği çentiği içeriyor (barın paddingTop'u max(..., env(safe-area-inset-top))),
  // o yüzden ek pay YALNIZ bar üstte değilken veriliyor. Çentiksiz cihazda env 0 döner.
  top: barKonum === "ust"
    ? `${(barGorunur ? barYuksekligi : 0) + (player.durum !== "kapali" ? playerBarYuksekligi : 0)}px`
    : "env(safe-area-inset-top)",
  bottom: (barKonum === "alt" || ortaBar)
    ? `${(barKonum === "alt" && barGorunur ? barYuksekligi : 0) + (player.durum !== "kapali" ? playerBarYuksekligi : 0)}px`
    : "env(safe-area-inset-bottom)",
  transition: "top 0.3s ease, bottom 0.3s ease",
  ...(isMobile ? { left: 0 } : {}),
}

// menuStil zaten bar+oynatıcı payını top/bottom ile ayırıyor; içeride EK boşluk
// gerekmez (eskiden playerBarOffset ile çift sayılıp fazla boşluk kalıyordu).
// Yalnız listenin son öğesi (Nâs) kenara yapışmasın diye ufak nefeslik.
const menuIcerikPadding = { paddingTop: 0, paddingBottom: 0 }

  // ════════════════════════════════════════════════════════════════
  // SAYFAYA GİT POPUP
  // ════════════════════════════════════════════════════════════════
  const SayfaGitPopup = sayfaGitAcik && (
  <>
    <div onClick={() => setSayfaGitAcik(false)} style={{ position: "fixed", inset: 0, zIndex: 95 }} />
    <div className="vukuf-panel yp-panel" style={{ ...panelStil("center"), width: olcekliEn(280), zIndex: 96 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
        <div style={{ fontSize: "12px", color: theme.textSecondary }}>SAYFAYA GİT (1 – {toplamSayfa})</div>
        <button onClick={() => setSayfaGosterimAcik(v => !v)} title="Bardaki görünüm tipi"
          style={{ background: sayfaGosterimAcik ? `${theme.accent}20` : "none", border: "none", borderRadius: "6px", cursor: "pointer", color: theme.textSecondary, padding: "3px", display: "flex" }}>
          <Settings size={14} />
        </button>
      </div>
      {sayfaGosterimAcik && (
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "12px", padding: "8px", borderRadius: "8px", background: theme.background, border: `1px solid ${theme.border}` }}>
          <div style={{ fontSize: "10px", color: theme.textSecondary, letterSpacing: "1px", marginBottom: "2px" }}>BARDA GÖRÜNÜM</div>
          {[{ id: "ikon", on: null }, { id: "sayfa", on: `${mevcutSayfa}` }, { id: "tam", on: `${mevcutSayfa} / ${toplamSayfa}` }].map(o => (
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
          type="number" min={1} max={toplamSayfa}
          value={sayfaGitInput}
          onChange={e => setSayfaGitInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === "Enter") {
              const n = Math.min(Math.max(1, parseInt(sayfaGitInput)), toplamSayfa)
              donusBirak("sayfa", n)
              sayfayaGit(n)
              setSayfaGitAcik(false)
            }
          }}
          placeholder="Sayfa no..." autoFocus
          style={{
            flex: 1, padding: "8px 12px", borderRadius: "8px",
            border: `1px solid ${theme.border}`,
            background: theme.background, color: theme.text,
            fontSize: "14px", outline: "none",
          }}
        />
        <OneriDugmesi tur="birincil" theme={theme} onClick={() => {
            const n = Math.min(Math.max(1, Number(sayfaGitInput)), toplamSayfa)
            donusBirak("sayfa", n)
            sayfayaGit(n)
            setSayfaGitAcik(false)
          }} style={{ padding: "8px 20px", fontSize: "11.5px" }}>
          Git
        </OneriDugmesi>
      </div>
      <input
        type="range" min={1} max={toplamSayfa} value={mevcutSayfa}
        onChange={e => setMevcutSayfa(Number(e.target.value))}
        onMouseUp={e => {
          donusBirak("sayfa", parseInt(e.target.value))
          sayfayaGit(parseInt(e.target.value))
          setSayfaGitAcik(false)
        }}
        onTouchEnd={e => {
          donusBirak("sayfa", parseInt(e.target.value))
          sayfayaGit(parseInt(e.target.value))
          setSayfaGitAcik(false)
        }}
        style={{ width: "100%", accentColor: theme.accent }}
      />
      <div style={{
        textAlign: "center", fontSize: "16px",
        fontWeight: "bold", color: theme.accent, marginTop: "6px",
      }}>
        {mevcutSayfa}
      </div>
    </div>
  </>
)

  // ════════════════════════════════════════════════════════════════
  // AA PANELİ
  // ════════════════════════════════════════════════════════════════

  // ÖZEL RENKLENDİRME — Tema panelinde çekmece, Yazı tercihlerinde "Renklendirme" sekmesi (ortak içerik)
  const renklendirmeIcerik = (kapat) => (
    <>
      {/* ── YAZI RENGİ — seçili temanın metin rengini ezer, temayı değiştirmez */}
      <div className="yp-renk">
        <div style={{ fontSize: "11px", color: theme.textSecondary, marginBottom: "8px", letterSpacing: "1px" }}>YAZI RENGİ</div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {/* 5 Kasım 2026: renk artık ÖZEL TEMAYA işlenir (AppContext.temaRenkYaz) — hazır
              temadaysa 1. özel tema o temadan kurulup seçilir; özel temadaysa o düzenlenir.
              Eski "üstüne binen" tercih (yaziRengi) varsa ilk değişiklikte temizlenir. */}
          <input
            type="color"
            value={hexGuvenli(yaziRengi || temaTaban.text)}
            onChange={e => { setYaziRengi(""); temaRenkYaz("text", e.target.value) }}
            style={{ width: "40px", height: "28px", border: `1px solid ${theme.border}`, borderRadius: "6px", background: theme.background, cursor: "pointer", padding: "2px", flexShrink: 0 }}
          />
          <span style={{
            flex: 1, minWidth: 0, fontSize: "15px", color: theme.text,
            fontFamily: aktifArapcaFont.style, direction: "rtl",
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "clip",
          }}>بِسْمِ ٱللَّهِ</span>
          {(yaziRengi || (ozelMi(currentTheme) && temaTaban.text !== temaTabanRengi("text"))) && (
            <button onClick={() => { setYaziRengi(""); if (ozelMi(currentTheme)) temaRenkYaz("text", temaTabanRengi("text")) }} title="Temaya sıfırla"
              style={{ fontSize: "11px", color: theme.textSecondary, background: "none", border: "none", cursor: "pointer", flexShrink: 0 }}>Sıfırla</button>
          )}
        </div>
      </div>

      {/* ── ÂYET NO RENGİ — rozet rakamı ve âyet numarası vurguları */}
      <div className="yp-renk" style={{ marginTop: "10px" }}>
        <div style={{ fontSize: "11px", color: theme.textSecondary, marginBottom: "8px", letterSpacing: "1px" }}>ÂYET NO RENGİ</div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <input
            type="color"
            value={hexGuvenli(ayetNoRengi || temaTaban.ayetNoRengi || temaTaban.accent)}
            onChange={e => { setAyetNoRengi(""); temaRenkYaz("ayetNoRengi", e.target.value) }}
            style={{ width: "40px", height: "28px", border: `1px solid ${theme.border}`, borderRadius: "6px", background: theme.background, cursor: "pointer", padding: "2px", flexShrink: 0 }}
          />
          {/* Önizleme, okuma ekranındaki ROZETİN TA KENDİSİ olmalı — ham ﴿﴾
              karakterleri farklı görünür ve yönü bidi'ye göre değişir. */}
          <span style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center" }}>
            <AyetRozeti theme={theme} sayi={255} size={26} ac={theme.ayetNoRengi || theme.accent} />
          </span>
          {(ayetNoRengi || (ozelMi(currentTheme) && temaTaban.ayetNoRengi !== temaTabanRengi("ayetNoRengi"))) && (
            <button onClick={() => { setAyetNoRengi(""); if (ozelMi(currentTheme)) temaRenkYaz("ayetNoRengi", temaTabanRengi("ayetNoRengi")) }} title="Temaya sıfırla"
              style={{ fontSize: "11px", color: theme.textSecondary, background: "none", border: "none", cursor: "pointer", flexShrink: 0 }}>Sıfırla</button>
          )}
        </div>
      </div>

      {/* ── RENKLİ HAREKE + KELİME / KALIP RENKLENDİR (15 Kasım 2026) */}
      <HarekeRenkAyarlari theme={theme} arapcaStyle={aktifArapcaFont.style}
        onKelimeSec={(eslesme, renk) => { kapat(); setPopup(null); setKelimeRenkSec({ eslesme, renk, secim: [] }) }} />
    </>
  )

 const AaPanel = aaAcik && (
    <>
      <div onClick={() => setAaAcik(false)} style={{ position: "fixed", inset: 0, zIndex: 195 }} />
      {/* PANELİN ÜST DOLGUSU YOK (padding: "0 12px 12px").
          Sebep: üstteki blok `position: sticky` ile duruyordu ama panelin 12px üst
          dolgusu yüzünden `top: -12px` gibi bir negatif kaçış ve eşit bir iç dolgu
          ile hizalanmak zorundaydı. O aritmetik, panelin giriş animasyonu ya da
          tarayıcı yuvarlaması araya girdiğinde bir-iki piksellik bir şerit
          bırakıyor, kaydırılan içerik oradan sızıyordu. Üst dolguyu bloğun KENDİ
          dolgusuna taşıyınca sticky doğrudan `top: 0`a oturuyor — arada kaçacak
          boşluk kalmıyor. */}
      {/* YATAY TELEFON: yp-aa → önizleme solda sabit, sekmeler ve ayarlar sağda */}
      <div ref={aaPanelRef} className="vukuf-panel yp-panel yp-genis yp-aa" style={{ ...panelStil("center", 640), padding: "0 12px 12px", width: olcekliEn(300), maxHeight: "80vh", overflowY: "auto", overflowX: "hidden", zIndex: 200 }}>

        {/* TEK ÖNİZLEME — panelin üstünde sabit durur, aşağıdaki BÜTÜN ayarlar
            (boyut, satır aralığı, harf aralığı, yazı tipi) bunu anında değiştirir.
            Eskiden her ayarın altında ayrı bir önizleme vardı; menü kalabalıktı.
            yp-aa-onizleme: yatay telefonda sol sütun (yatayDuzen.js). */}
        <div className="yp-aa-onizleme" style={{
          position: "sticky", top: 0, zIndex: 2,
          background: theme.surface,
          margin: "0 -12px 12px", padding: "12px 12px 10px",
          borderBottom: `1px solid ${theme.border}`,
        }}>
          <div style={{ fontSize: "11px", color: theme.textSecondary, marginBottom: "12px", letterSpacing: "1px", textAlign: "center" }}>YAZI TERCİHLERİ</div>

          <div style={{
            padding: "10px 12px", borderRadius: "9px",
            background: theme.background, border: `1px solid ${theme.border}`,
            direction: "rtl", textAlign: "center",
            fontFamily: aktifArapcaFont.style,
            fontSize: `${Math.min(yaziBoyutu, 44)}px`,
            lineHeight: satirAraligi,
            letterSpacing: `${harfAraligi}px`,
            color: theme.text,
            overflow: "hidden",
          }}>
            بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ
          </div>
          {/* Meal yazı tipi önizlemesi: Fâtiha 1. âyetin meali (veriden) */}
          <div style={{ fontFamily: aktifMealFont.style, fontSize: "13px", color: theme.textSecondary, textAlign: "center", marginTop: "4px", lineHeight: 1.4 }}>
            {ayetMeal[1]?.[1]}
          </div>
          <div style={{ fontSize: "10px", color: theme.textSecondary, letterSpacing: "1px", marginTop: "6px", textAlign: "center", opacity: 0.8 }}>
            {aktifArapcaFont.label} · {aktifMealFont.label}
          </div>
        </div>

        {/* SEKMELER — açılır bölümlerin yerine (bkz. components/AyarSekmeleri.jsx).
            Açılır paneller kullanışsızdı.
            İçerik yerinde değişiyor; panel zıplamıyor, kaydırmak gerekmiyor. */}
        <SekmeCubugu
          sinif="yp-aa-ilk"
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
            min={20} max={100} step={5} onChange={setYaziBoyutu} />
          <Kaydirici theme={theme} etiket="SATIR ARALIĞI" deger={satirAraligi} gosterim={(v) => v.toFixed(1)}
            min={1.6} max={3.5} step={0.1} onChange={setSatirAraligi} />
          <Kaydirici theme={theme} etiket="HARF ARALIĞI" deger={harfAraligi} gosterim={(v) => `${v.toFixed(1)}px`}
            min={0} max={isMobile ? 1 : 1.9} step={0.1} onChange={setHarfAraligi} />
        </>)}

        {aaSekme === "font" && (
          <div>
            <YaziTipiAcilir baslik="ARAPÇA" fontlar={ARAPCA_FONTLAR} secili={arapcaFontId} onSec={setArapcaFontId} ornek="بِسۡمِ" theme={theme} />
            <YaziTipiAcilir baslik="MEAL" fontlar={MEAL_FONTLARI} secili={mealFontId} onSec={setMealFontId} ornek="Rahmân" theme={theme} />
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

        {aaSekme === "renk" && renklendirmeIcerik(() => setAaAcik(false))}

        {aaSekme === "arayuz" && <ArayuzBoyutAyari theme={theme} />}
        </SekmeSayfasi>
        </div>

    </>
  )

  // ════════════════════════════════════════════════════════════════
  // TEMA PANELİ
  // ════════════════════════════════════════════════════════════════

  const TemaPanel = temaAcik && (
    <>
      <div onClick={() => setTemaAcik(false)} style={{ position: "fixed", inset: 0, zIndex: 195 }} />
      {/* Renk bölümleri eklendiği için panel uzayabilir → kısa ekranlarda kaydırılabilsin */}
      {/* YATAY TELEFON: yp-tema → tema satırları 2-3 sütun, renk ayarları yan yana */}
      <div className="vukuf-panel yp-panel yp-genis yp-sag yp-tema" style={{
        ...panelStil("right", 600), width: olcekliEn(240), zIndex: 200,
        maxHeight: "80vh", overflowY: "auto", overscrollBehavior: "contain",
      }}>
        <div className="yp-tam yp-tam-baslik" style={{ fontSize: "11px", color: theme.textSecondary, marginBottom: "10px", letterSpacing: "1px" }}>TEMA</div>
        {/* Ton anahtarı + önizlemeli liste — ortak bileşen (components/TemaSecici.jsx).
            Hazır tema seçilince panel eskisi gibi kapanır; yalnız Otomatik modda
            ekrana yansımayan (öbür tonun) seçimde açık kalır ki işaret görülsün. */}
        <TemaSecici
          theme={theme}
          duzen="satir"
          kalemBoyu={Math.round((isMobile ? 18 : 21) * barUiOlcegi)}
          onOzel={(t) => { setOzelRenkler({ ...(t || customTheme) }); setTemaAcik(false); setOzelTemaPanelAcik(true) }}
          // Seçimden sonra panel AÇIK kalır (7 Ekim 2026 — seçim okuma ekranında önizleme gibi görülsün) — ana menüdeki gibi.
          onSec={() => {}}
        />

        {/* ── ÖZEL RENKLENDİRME çekmecesi: yazı / âyet no rengi, renkli hareke, kelime renklendirme */}
        <div className="yp-tam" style={{ borderTop: `1px solid ${theme.border}`, marginTop: "10px", paddingTop: "10px" }}>
          <AyarCekmecesi id="kuran-ozel-renklendirme" baslik="Özel Renklendirme" theme={theme} isMobile={isMobile}>
            <div>{renklendirmeIcerik(() => setTemaAcik(false))}</div>
          </AyarCekmecesi>
        </div>
      </div>
    </>
  )

  // ════════════════════════════════════════════════════════════════
  // ÖZEL TEMA PANELİ
  // ════════════════════════════════════════════════════════════════

  const OzelTemaPanel = ozelTemaPanelAcik && (
    <>
      <div onClick={ozelTaslak.kapatIste}
        style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 300 }} />
      {/* YATAY TELEFON: genişliyor, renk listesi iki sütun */}
      <div className="vukuf-panel yp-panel yp-genis" style={{
        ...ypDegisken({ pay: 24, en: 620 }),
        position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
        background: theme.surface, border: `1px solid ${theme.border}`,
        borderRadius: "24px", padding: "24px", zIndex: 400,
        width: olcekliEn(320), maxHeight: "90vh", overflowY: "auto", overscrollBehavior: "contain",
        boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
          <h2 style={{ fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px`, color: theme.text }}>{ozelRenkler.name ? `${ozelRenkler.name} Tema` : "Özel Tema"}</h2>
          <button onClick={ozelTaslak.kapatIste} style={{ color: theme.textSecondary, background: "none", border: "none", cursor: "pointer" }}>
            <X size={Math.round((isMobile ? 18 : 21) * barUiOlcegi)} />
          </button>
        </div>
        <div className="yp-iki" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {PALET_ALANLARI.map(palet => (
            <div key={palet.key}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <button
                  onClick={() => setAktifRenk(aktifRenk === palet.key ? null : palet.key)}
                  style={{
                    width: "32px", height: "32px", borderRadius: "50%",
                    background: ozelRenkler[palet.key] || theme[palet.key] || "#888",
                    border: `2px solid ${aktifRenk === palet.key ? theme.accent : theme.border}`,
                    cursor: "pointer", flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px`, color: theme.text }}>{palet.label}</div>
                  <div style={{ fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px`, color: theme.textSecondary }}>{ozelRenkler[palet.key]}</div>
                </div>
              </div>
              {aktifRenk === palet.key && (
                <div style={{ marginTop: "8px", marginLeft: "44px" }}>
                  <input
                    type="color"
                    value={ozelRenkler[palet.key] || "#000000"}
                    onChange={e => setOzelRenkler(prev => ({ ...prev, [palet.key]: e.target.value }))}
                    style={{ width: "100%", height: "40px", borderRadius: "8px", border: `1px solid ${theme.border}`, cursor: "pointer", padding: "2px" }}
                  />
                  <div style={{ display: "flex", gap: "6px", marginTop: "8px", flexWrap: "wrap" }}>
                    {HAZIR_RENKLER.map(renk => (
                      <button
                        key={renk}
                        onClick={() => setOzelRenkler(prev => ({ ...prev, [palet.key]: renk }))}
                        style={{
                          width: "24px", height: "24px", borderRadius: "50%", background: renk, cursor: "pointer",
                          border: `2px solid ${ozelRenkler[palet.key] === renk ? theme.accent : theme.border}`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
        <div style={{
          marginTop: "16px", padding: "12px", borderRadius: "10px",
          background: ozelRenkler.background, border: `1px solid ${ozelRenkler.border}`,
        }}>
          <div style={{ fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px`, color: theme.textSecondary, marginBottom: "6px", letterSpacing: "1px" }}>ÖNİZLEME</div>
          <div style={{ fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px`, color: ozelRenkler.text, marginBottom: "4px" }}>Örnek metin</div>
          <div style={{ fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px`, color: ozelRenkler.textSecondary, marginBottom: "6px" }}>İkincil metin</div>
          <span style={{ fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px`, color: ozelRenkler.lugatHighlight, borderBottom: `1px dotted ${ozelRenkler.lugatHighlight}` }}>
          </span>
        </div>
        <TaslakDugmeleri theme={theme} tt={ozelTaslak} />
      </div>
    </>
  )

  // ════════════════════════════════════════════════════════════════
  // AYARLAR PANELİ
  // ════════════════════════════════════════════════════════════════


  // Çekmece içindeki satır yazı boyları (arayüz ölçeğine bağlı)
  const ayarYazi = Math.round((isMobile ? 12 : 13) * barUiOlcegi)
  const ayarAlt = Math.round(11 * barUiOlcegi)

  const AyarlarPanel = ayarlarAcik && (
    <>
      <div onClick={() => setAyarlarAcik(false)} style={{ position: "fixed", inset: 0, zIndex: 195 }}/>
      {/* YATAY TELEFON: yp-iki → iki sütun */}
      <div className="vukuf-panel yp-panel yp-genis yp-sag yp-iki" style={{ 
        ...panelStil("right", 640), 
        width: olcekliEn(270), 
        display: "flex", 
        flexDirection: "column", 
        gap: "8px", 
        zIndex: 200,
        maxHeight: "80vh",
        overflowY: "auto",
      }}>
        {/* KİTAP DÜZENİ (19 Aralık 2026) — çekmeceler fihrist gibi; girilen bölüm tek başına açılır */}
        <AyarKitabi>
        {/* ── ÇEKMECELER (10 Kasım 2026) — ayarlar Okuma Düzeni, Meal, Menü ve Bar, Öge Görüntüleme, Gezinme çekmecelerinde. Her çekmecenin başlığında kısa bir özet var (mevcut
              durum açmadan görülsün); açık/kapalı durumu cihazda saklanıyor.
              Yatay telefonda (yp-iki) çekmeceler iki sütuna diziliyor. */}

        {/* OKUMA DÜZENİ — kitap modu */}
        <AyarCekmecesi id="kuran-okuma-duzeni" baslik="Okuma Düzeni" ikon={AYAR_IKON.duzen}
          ozet={kitapModu ? "Kitap modu" : "Kaydırmalı"}
          theme={theme} olcek={barUiOlcegi} isMobile={isMobile}>
          <div onClick={() => setKitapModu(v => !v)} role="button" aria-pressed={kitapModu} style={{
            display: "flex", alignItems: "center", gap: "9px", padding: "9px 10px", borderRadius: "9px",
            cursor: "pointer", color: theme.text,
            background: kitapModu ? `${theme.accent}12` : "transparent",
            border: `1px solid ${kitapModu ? `${theme.accent}44` : theme.border}`,
            ...secimCerceve(theme, kitapModu),
          }}>
            <SecimSusu sec={kitapModu} theme={theme} yaricap={9} />
            <BookOpen size={16} color={theme.accent} style={{ flexShrink: 0 }} />
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontSize: `${ayarYazi}px`, fontWeight: 600 }}>Kitap modu</span>
              <span style={{ display: "block", fontSize: `${ayarAlt}px`, color: theme.textSecondary, lineHeight: 1.35 }}>
                Mushaf sayfa sayfa gösterilir; sayfa sola doğru çevrilir. Geniş ekranda iki sayfa yan yana.
              </span>
            </span>
            <IosSwitch acik={kitapModu} theme={theme} boyut={0.82} />
          </div>
          <div onClick={bolumAc} role="button" style={{
            display: "flex", alignItems: "center", gap: "9px", padding: "9px 10px", borderRadius: "9px", marginTop: "8px",
            cursor: "pointer", color: theme.text, border: `1px solid ${theme.border}`,
          }}>
            <GalleryHorizontal size={16} color={theme.accent} style={{ flexShrink: 0 }} />
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontSize: `${ayarYazi}px`, fontWeight: 600 }}>Odak modu</span>
              <span style={{ display: "block", fontSize: `${ayarAlt}px`, color: theme.textSecondary, lineHeight: 1.35 }}>
                Her ekranda bir âyet ve meali. Âyet bitince sayfayı çevirebilir ya da otomatik geçişi açabilirsiniz; uzun âyetler vakıf yerlerinden bölünür.
              </span>
            </span>
            <ChevronRight size={16} color={theme.textSecondary} style={{ flexShrink: 0 }} />
          </div>

        </AyarCekmecesi>

        {/* MEAL — kelime ve âyet meali ayrı ayrı */}
        <AyarCekmecesi id="kuran-meal" baslik="Meal" ikon={AYAR_IKON.meal}
          ozet={`Kelime ${kelimeMeali ? (mealGor.kelime === "altinda" ? "altında" : "açık") : "kapalı"} · Âyet ${ayetMeali ? (mealGor.ayet === "altinda" ? "altında" : "açık") : "kapalı"}`}
          theme={theme} olcek={barUiOlcegi} isMobile={isMobile}>
          <div>
            {[
              { id: "kelime", etiket: "Kelime meali", acik: kelimeMeali, degis: () => setKelimeMeali(v => !v),
                aciklama: mealGor.kelime === "altinda" ? "Her kelimenin altında Türkçe anlamı yazar; dokununca ayrıntısı açılır." : "Kelimeye dokununca anlamı gösterilir. Kapalıyken kelimeye dokunmak menüyü açar." },
              { id: "ayet", etiket: "Âyet meali", acik: ayetMeali, degis: () => setAyetMeali(v => !v),
                aciklama: mealGor.ayet === "altinda" ? "Her âyetin altında meali yazar; âyetler sıra sıra gösterilir." : "Âyet numarasına dokununca açılan balonda meal yer alır." },
            ].map(m => (
              <div key={m.etiket}>
                <div onClick={m.degis} role="button" aria-pressed={m.acik} style={{
                  width: "100%", padding: "7px 4px", borderRadius: "8px", boxSizing: "border-box",
                  color: theme.text, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px",
                }}>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: `${ayarYazi}px` }}>{m.etiket}</span>
                    <span style={{ display: "block", fontSize: `${ayarAlt}px`, color: theme.textSecondary, lineHeight: 1.35 }}>{m.aciklama}</span>
                  </span>
                  <IosSwitch acik={m.acik} theme={theme} boyut={0.82} />
                </div>
                {/* MEALİN YERİ (15 Kasım 2026) — Altında / dokununca (kelimede ya da âyet rozetinde; 21 Aralık 2026'da "Gizli" adı değişti) */}
                {m.acik && (
                  <div style={{ margin: "0 4px 6px 14px", paddingLeft: "10px", borderLeft: `2px solid ${theme.accent}44` }}>
                    <div role="radiogroup" aria-label={`${m.etiket} — yeri`} style={{ display: "inline-flex", padding: "2px", borderRadius: "999px", border: `1px solid ${theme.border}`, gap: "2px", margin: "2px 0 4px" }}>
                      {[["altinda", "Altında"], ["gizli", m.id === "kelime" ? "Kelimede" : "Rozette"]].map(([d, ad]) => {
                        const sec = mealGor[m.id] === d
                        return (
                          <button key={d} role="radio" aria-checked={sec} onClick={() => mealGorunumYaz({ [m.id]: d })}
                            style={{
                              padding: `${Math.round(4 * barUiOlcegi)}px ${Math.round(12 * barUiOlcegi)}px`, borderRadius: "999px", border: "none", cursor: "pointer",
                              fontFamily: "inherit", fontSize: `${ayarAlt}px`, fontWeight: sec ? 700 : 500,
                              background: sec ? theme.accent : "transparent", color: sec ? theme.accent : theme.text, ...secimCerceve(theme, sec),
}}><SecimSusu sec={sec} theme={theme} dal={false} />{ad}</button>
                        )
                      })}
                    </div>
                    {m.id === "kelime" && mealGor.kelime === "altinda" && (
                      <div onClick={() => mealGorunumYaz({ renkli: !mealGor.renkli })} role="switch" aria-checked={mealGor.renkli}
                        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "5px 0", cursor: "pointer", color: theme.text }}>
                        <span style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ display: "block", fontSize: `${ayarYazi - 1}px` }}>Kelimeleri farklı renklendir</span>
                          <span style={{ display: "block", fontSize: `${ayarAlt}px`, color: theme.textSecondary, lineHeight: 1.35 }}>Kelime ve anlamı aynı renkte; renkler rastgele dağılır, her açılışta değişir</span>
                        </span>
                        <IosSwitch acik={mealGor.renkli} theme={theme} boyut={0.72} />
                      </div>
                    )}
                    {m.id === "kelime" && (
                      <div onClick={() => mealGorunumYaz({ morfoloji: !mealGor.morfoloji })} role="switch" aria-checked={mealGor.morfoloji}
                        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "5px 0", cursor: "pointer", color: theme.text }}>
                        <span style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ display: "block", fontSize: `${ayarYazi - 1}px` }}>Morfoloji bilgisi</span>
                          <span style={{ display: "block", fontSize: `${ayarAlt}px`, color: theme.textSecondary, lineHeight: 1.35 }}>
                            {mealGor.kelime === "altinda"
                              ? (mealGor.morfoloji ? "Kelimeye dokununca fiil çekimi (şahıs, sayı, cins, kip) gösterilir" : "Kapalı: kelime dokunma etkileşimi tamamen kapanır.")
                              : "Kelime penceresinde fiil çekimi (şahıs, sayı, cins, kip) de gösterilir"}
                          </span>
                        </span>
                        <IosSwitch acik={mealGor.morfoloji} theme={theme} boyut={0.72} />
                      </div>
                    )}
                    {m.id === "ayet" && mealGor.ayet === "altinda" && (
                      <div onClick={() => mealGorunumYaz({ ayetRenkli: !mealGor.ayetRenkli })} role="switch" aria-checked={mealGor.ayetRenkli}
                        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "5px 0", cursor: "pointer", color: theme.text }}>
                        <span style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ display: "block", fontSize: `${ayarYazi - 1}px` }}>Âyetleri renklendir</span>
                          <span style={{ display: "block", fontSize: `${ayarAlt}px`, color: theme.textSecondary, lineHeight: 1.35 }}>Her âyetin Arapçası ve meali aynı renkte; renkler rastgele dağılır, her açılışta değişir</span>
                        </span>
                        <IosSwitch acik={mealGor.ayetRenkli} theme={theme} boyut={0.72} />
                      </div>
                    )}
                    {m.id === "kelime" && mealGor.kelime === "altinda" && hifzAcik && (
                      <div style={{ fontSize: `${ayarAlt}px`, color: theme.textSecondary, lineHeight: 1.35, padding: "2px 0 4px" }}>Hıfz açıkken kelime anlamları gösterilmez.</div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </AyarCekmecesi>

        {/* MENÜ VE BAR — konum (+ bilgi şeridi), opaklık, boyutlar, otomatik gizleme */}
        <AyarCekmecesi id="kuran-menu-bar" baslik="Menü ve Bar" ikon={AYAR_IKON.bar}
          ozet={barKonum === "orta" ? "Menü" : barKonum === "alt" ? "Altta" : "Üstte"}
          theme={theme} olcek={barUiOlcegi} isMobile={isMobile}>
          <div>
            <AltBaslik theme={theme} olcek={barUiOlcegi} isMobile={isMobile}>Bar konumu</AltBaslik>
            <BarKonumSecici theme={theme} deger={barKonum} onSec={setBarKonum}
              UstIkon={ChevronsUp} AltIkon={ChevronsDown}
              ikonBoy={Math.round((isMobile ? 18 : 21) * barUiOlcegi)}
              yaziBoy={ayarAlt + 1}
              bilgiAcik={ortaBilgi} onBilgi={setOrtaBilgi} />
          </div>

          <AltCekmece id="kuran-opaklik" baslik="Opaklık" theme={theme} olcek={barUiOlcegi} isMobile={isMobile}>
            <OpaklikAyarlari theme={theme} yaziBoy={ayarAlt + 1} />
          </AltCekmece>

          <AltCekmece id="kuran-boyut" baslik="Boyut ayarları" theme={theme} olcek={barUiOlcegi} isMobile={isMobile}>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: `${ayarAlt + 1}px`, color: theme.text, marginBottom: "2px" }}>
                  <span>Arayüz</span>
                  <span style={{ color: theme.accent, fontWeight: "bold" }}>{Math.round(barUiOlcegi * 100)}%</span>
                </div>
                <input
                  type="range" min="0.8" max="1.6" step="0.05"
                  value={barUiOlcegi}
                  aria-label="Arayüz boyutu"
                  onChange={e => setBarUiOlcegi(parseFloat(e.target.value))}
                  style={{ width: "100%", accentColor: theme.accent }}
                />
              </div>
              {/* MEAL PENCERESİ BOYUTU — sesli okumada açılan meal penceresini (yazı, başlık,
                  düğmeler, genişlik) birlikte büyütür. Kayıt: izlemeAyar → meal.olcek. */}
              <MealOlcekAyari theme={theme} etiketStil={{ fontSize: `${ayarAlt + 1}px`, color: theme.text, marginBottom: "2px" }} />
            </div>
          </AltCekmece>

          {/* Menü düzeninde bar ekranda durmuyor; gizleme yalnız bilgi şeridinin kendi ayarıyla */}
          {!ortaBar && (
            <div>
              <div onClick={() => setOtomatikGizleme(!otomatikGizleme)} role="button" aria-pressed={otomatikGizleme} style={{
                width: "100%", padding: "7px 4px", borderRadius: "8px", fontSize: `${ayarYazi}px`,
                color: theme.text, boxSizing: "border-box",
                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px",
              }}>
                <span>Otomatik gizleme</span>
                <IosSwitch acik={otomatikGizleme} theme={theme} boyut={0.82} />
              </div>
              {otomatikGizleme && (
                <BarGizlemeSekli theme={theme} yazi={ayarYazi} altYazi={ayarAlt}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: `${ayarAlt}px`, color: theme.textSecondary, marginBottom: "4px" }}>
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
        <AyarCekmecesi id="kuran-oge" baslik="Öge Görüntüleme" ikon={AYAR_IKON.oge} ozet={sadeMode ? "Sade mod açık" : ""}
          theme={theme} olcek={barUiOlcegi} isMobile={isMobile}>
          <AltCekmece baslik="Menü ögeleri" acik={gorunumAcik} onDegis={() => setGorunumAcik(v => !v)}
            theme={theme} olcek={barUiOlcegi} isMobile={isMobile}>
            <button
              onClick={siraPaneliAc}
              style={{
                width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
                gap: "8px", padding: "9px 10px", marginBottom: "10px",
                background: `${theme.accent}12`, border: `1px solid ${theme.accent}33`,
                borderRadius: "9px", cursor: "pointer", color: theme.text,
                fontSize: `${ayarYazi}px`, fontFamily: "inherit",
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <GripVertical size={15} color={theme.accent} />
                Buton Sıralaması
              </span>
              <ChevronRight size={15} color={theme.textSecondary} />
            </button>

            <AltBaslik theme={theme} olcek={barUiOlcegi} isMobile={isMobile}>Bilgi</AltBaslik>
            <AyarToggle etiket="Okuma zamanı"       aktif={sureGoster}        onToggle={() => setSureGoster(v => !v)}        {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="Sûre bilgisi"       aktif={sureBilgisiGoster} onToggle={() => setSureBilgisiGoster(v => !v)} {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="Cüz bilgisi"  aktif={cuzBilgisiGoster}   onToggle={() => setCuzBilgisiGoster(v => !v)}   {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="Hizb bilgisi" aktif={hizbBilgisiGoster}  onToggle={() => setHizbBilgisiGoster(v => !v)}  {...{theme, isMobile, barUiOlcegi}} />
            {/* Yalnız menü modunda (alttaki bilgi şeridi): bar kipinde sayfa zaten "Sayfaya Gitme" düğmesinde */}
            {ortaBar && <AyarToggle etiket="Sayfa bilgisi" aktif={sayfaBilgisiGoster} onToggle={() => setSayfaBilgisiGoster(v => !v)} {...{theme, isMobile, barUiOlcegi}} />}

            <div style={{ height: "8px" }} />
            <AltBaslik theme={theme} olcek={barUiOlcegi} isMobile={isMobile}>Menü butonları</AltBaslik>
            <AyarToggle etiket="Sûre Menüsü"   aktif={sureMenuGoster} onToggle={() => setSureMenuGoster(v => !v)} {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="Kayıt Menüsü"  aktif={kayitGoster}    onToggle={() => setKayitGoster(v => !v)}    {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="Sayfaya Gitme" aktif={sayfaGitGoster} onToggle={() => setSayfaGitGoster(v => !v)} {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="Tekrar (Döngü)" aktif={tekrarBtnGoster} onToggle={() => setTekrarBtnGoster(v => !v)} {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="Bilgi (İşaretler)" aktif={bilgiGoster} onToggle={() => setBilgiGoster(v => !v)} {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="Âyet Tasarımı" aktif={gorselGoster} onToggle={() => setGorselGoster(v => !v)} {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="Paylaş" aktif={paylasGoster} onToggle={() => setPaylasGoster(v => !v)} {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="Hıfz Modu" aktif={hifzGoster} onToggle={() => setHifzGoster(v => !v)} {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="İnceleme" aktif={incelemeGoster} onToggle={() => setIncelemeGoster(v => !v)} {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="Odak Modu" aktif={bolumGoster} onToggle={() => setBolumGoster(v => !v)} {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="Yazı Tipi"         aktif={yaziTipiGoster} onToggle={() => setYaziTipiGoster(v => !v)} {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="Otomatik Oynatma"  aktif={otoOynatGoster} onToggle={() => setOtoOynatGoster(v => !v)} {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="Sade Mod"      aktif={sadeModGoster}  onToggle={() => setSadeModGoster(v => !v)}  {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="Tema Paneli"   aktif={temaGoster}     onToggle={() => setTemaGoster(v => !v)}     {...{theme, isMobile, barUiOlcegi}} />
          </AltCekmece>

          {/* Sade modun kendisi iç çekmecenin DIŞINDA — bar düğmesi sade modda gizli olabilir */}
          <AyarToggle etiket="Sade mod" aktif={sadeMode} onToggle={() => setSadeMode(!sadeMode)} {...{theme, isMobile, barUiOlcegi}} />
          <AltCekmece baslik="Sade mod ögeleri" acik={sadeIcerikAcik} onDegis={() => setSadeIcerikAcik(v => !v)}
            theme={theme} olcek={barUiOlcegi} isMobile={isMobile}>
            <AltBaslik theme={theme} olcek={barUiOlcegi} isMobile={isMobile}>Sade modda görünecek ögeler</AltBaslik>
            {/* Bilgi ögeleri ayrı başlık altında (21 Aralık 2026) */}
            {[true, false].map(bilgi => (
              <div key={bilgi ? "b" : "d"}>
                <div style={{ fontSize: `${ayarAlt - 0.5}px`, letterSpacing: "0.08em", color: theme.textSecondary, margin: bilgi ? "2px 2px" : "10px 2px 2px" }}>{bilgi ? "BİLGİ" : "MENÜ BUTONLARI"}</div>
                {SADE_OGELERI.filter(o => SADE_BILGI.has(o.key) === bilgi).map(o => (
                  <AyarToggle key={o.key} etiket={o.label}
                    aktif={!sadeGizli[o.key]}
                    onToggle={() => setSadeGizli(p => ({ ...p, [o.key]: !p[o.key] }))}
                    {...{theme, isMobile, barUiOlcegi}} />
                ))}
              </div>
            ))}
          </AltCekmece>
          {/* KELİME PENCERESİ (19 Aralık 2026) — kelimeye dokununca açılan penceredeki ses düğmeleri gizlenebilir */}
          <AltCekmece id="kuran-kelime-penceresi" baslik="Kelime penceresi" theme={theme} olcek={barUiOlcegi} isMobile={isMobile}>
            <AltBaslik theme={theme} olcek={barUiOlcegi} isMobile={isMobile}>Kelimeye dokununca açılan pencerede</AltBaslik>
            <AyarToggle etiket="Kelime seslendirme" aktif={kelimePencereSes.kelime}
              onToggle={() => kelimePencereSesYaz({ kelime: !kelimePencereSes.kelime })} {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="Âyet seslendirme" aktif={kelimePencereSes.ayet}
              onToggle={() => kelimePencereSesYaz({ ayet: !kelimePencereSes.ayet })} {...{theme, isMobile, barUiOlcegi}} />
            <AyarToggle etiket="İnceleme" aktif={kelimePencereSes.inceleme}
              onToggle={() => kelimePencereSesYaz({ inceleme: !kelimePencereSes.inceleme })} {...{theme, isMobile, barUiOlcegi}} />
          </AltCekmece>
        </AyarCekmecesi>

        {/* GEZİNME — dönüş noktaları (ayar öbür okuma ekranıyla ortak) */}
        <AyarCekmecesi id="kuran-gezinme" baslik="Gezinme" ikon={AYAR_IKON.gezinme} ozet={donusAcik ? "Açık" : "Kapalı"}
          theme={theme} olcek={barUiOlcegi} isMobile={isMobile}>
          {/* Geri dön ve köprü düğmeleri (ana menü Ayarlar'ıyla ortak) */}
          <GezinmeDugmeAyari theme={theme} yazi={ayarYazi} altYazi={ayarAlt} />
        </AyarCekmecesi>

        </AyarKitabi>

        {/* Kârî seçimi 4 Kasım 2026'da buradan kaldırıldı (oynatıcıda zaten var)
            — oynatıcının ayar düğmesinde (PlayerBar) duruyor. */}
      </div>
    </>
  )

  // ════════════════════════════════════════════════════════════════
  // BAR
  // ════════════════════════════════════════════════════════════════

  // Bar öğesi görünür mü? (ayar + sade mod). Bu yardımcı sadeGorunur / mevcutSureBilgisi /
  // mevcutCuzHizb tanımlandıktan SONRA gelmeli — daha yukarıda tanımlanırsa render sırasında
  // TDZ hatası verir ve ekran beyaz kalır.
  const butonAcikMi = (k) => {
    switch (k) {
      case "geri":        return true
      case "sureMenu":    return sureMenuGoster && sadeGorunur("sureMenu")
      case "kayit":       return kayitGoster && sadeGorunur("kayit")
      case "sayfaGit":    return sayfaGitGoster && sadeGorunur("sayfaGit")
      case "tekrar":      return tekrarBtnGoster && sadeGorunur("tekrar")
      case "bilgi":       return bilgiGoster && sadeGorunur("bilgi")
      case "gorsel":      return gorselGoster && sadeGorunur("gorsel")
      case "paylas":      return paylasGoster && sadeGorunur("paylas")
      case "hifz":        return hifzGoster && sadeGorunur("hifz")
      case "inceleme":    return incelemeGoster && sadeGorunur("inceleme")
      case "bolum":       return bolumGoster && sadeGorunur("bolum")
      case "yaziTipi":    return yaziTipiGoster && sadeGorunur("yaziTipi")
      case "otoOynat":    return otoOynatGoster && sadeGorunur("otoOynat")
      case "sadeMod":     return !!sadeModGoster
      case "tema":        return temaGoster && sadeGorunur("tema")
      case "ayarlar":     return true
      case "okumaZamani": return sureGoster && sadeGorunur("okumaZamani")
      case "sureBilgisi": return !!mevcutSureBilgisi && sureBilgisiGoster && sadeGorunur("sureBilgisi")
      case "cuzHizb":     return !!mevcutCuzHizb && ((cuzBilgisiGoster && sadeGorunur("cuzBilgisi")) || (hizbBilgisiGoster && sadeGorunur("hizbBilgisi")))
      default:            return false
    }
  }
  // Sıra + taraf. "sag" öğeler 50+ order alır; GÖRÜNÜR ilk sağ öğeye marginLeft:auto verilir →
  // o ve sonrası sağa yaslanır. Hiç sağ öğe yoksa hiçbir şey itilmez (düzen bozulmaz).
  const ilkSagKey = butonSirasi.find(k => butonTaraf[k] === "sag" && butonAcikMi(k))
  // order 10'un katları: satır kırma ayraçları aradaki tek sayıya (ör. 35) yerleşebilsin.
  const barOge = (k) => ({
    order: ((butonTaraf[k] === "sag" ? 50 : 0) + sira(k)) * 10,
    ...(!barCokSatir && !ortaBar && k === ilkSagKey ? { marginLeft: "auto" } : {}),
  })

  const Bar = (
  <div
    ref={barOlcRef}
    className="mushaf-bar"
    style={ortaBar ? {
      // MENÜ MODU: bar çerçevenin (OrtaMenuCercevesi) içinde; öğeler ortalı ve ferah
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
      // Dikey padding + safe-area: max() → çift boşluk yok. Baz padding azaltıldı: bar uzamasın.
      // PWA'da alt boşluk DOĞRUDAN pwaAltBosluk (safe-area yok); web'de max(base, inset).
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
    }}
  >
      {/* Fareyle düğmelere gelince süs (yalnız fareli cihaz) */}
      <SusDagitici renk={theme.accent} pay={0} />
      {/* GERİ — KİTAPLIĞA. Burada `navigate(-1)` (tarayıcı geçmişi) vardı; simge
          artık "kitaplığa dön" dediği için hedef de kitaplık yapıldı. Geçmişe
          dönmek, aramadan ya da tefeülden gelindiğinde başka bir yere götürüyor
          ve simge yalan söylemiş oluyordu. */}
      <button onClick={() => navigate("/")} title="Kitaplığa dön" aria-label="Kitaplığa dön"
        style={{ ...barButonStil(), flexShrink: 0, ...barOge("geri") }}>
        <GeriIkonu boyut={Math.round((isMobile ? 18 : 21) * barOlcegi)} />
      </button>
      
            {sureMenuGoster && sadeGorunur("sureMenu") && (
        <button onClick={() => setMenuAcik(!menuAcik)} style={{ ...barButonStil(menuAcik), flexShrink: 0, ...barOge("sureMenu") }}title="Sûre menüsü">
          <Menu size={Math.round((isMobile ? 18 : 21) * barOlcegi)} />
        </button>
      )}

      {kayitGoster && sadeGorunur("kayit") && (
        <button
          onClick={() => {
            // Doğrudan kayıt koyma kipi; kayıt listesi kipin şeridindeki liste düğmesinden
            setKayitPaneliAcik(false)
            setKayitKonumModu(v => !v)
          }}
          style={{ ...barOge("kayit") }} title={kayitKonumModu ? "Kayıt koymaktan vazgeç" : "Kayıt koy"}
        >
          <Bookmark color={theme.accent}
            size={Math.round((isMobile ? 18 : 21) * barOlcegi)}
            fill={kayitlar.some(k => k.sayfa === mevcutSayfa) ? "currentColor" : "none"}
          />
        </button>
      )}
      
      {sayfaGitGoster && sadeGorunur("sayfaGit") && (
        <button
          onClick={() => setSayfaGitAcik(!sayfaGitAcik)}
          style={{
            ...barButonStil(),
            ...barOge("sayfaGit"),
            fontSize: `${Math.round((isMobile ? 11 : 14) * barOlcegi)}px`,
            minWidth: isMobile ? "40px" : "48px",
            justifyContent: "center",
            fontWeight: "500",
            color: theme.accent,
          }}title="Sayfa bilgisi ve sayfaya gitme"
        >
          <BookOpen size={Math.round((isMobile ? 18 : 21) * barOlcegi)} />
          {sayfaGosterim === "ikon" ? null : (sayfaGosterim === "sayfa" ? sayfaEtiketi : `${sayfaEtiketi} / ${toplamSayfa}`)}
        </button>
      )}

      {/* TEKRAR / DÖNGÜ — döngü ayar panelini açar (oynatıcı kapalıyken de erişilir).
          Sade modda da görünür; yalnız kendi görünürlük ayarına bağlı. */}
      {tekrarBtnGoster && sadeGorunur("tekrar") && (
        <button
          onClick={acDonguAyar}
          style={{ ...barButonStil(donguAyarAcik), flexShrink: 0, ...barOge("tekrar") }}
          title="Tekrar (döngü) ayarları"
        >
          <Repeat size={Math.round((isMobile ? 18 : 21) * barOlcegi)} />
        </button>
      )}

      {bilgiGoster && sadeGorunur("bilgi") && (
        <button
          onClick={() => setBilgiAcik(true)}
          style={{ ...barButonStil(bilgiAcik), flexShrink: 0, ...barOge("bilgi") }}
          title="İşaretler ve tecvid bilgisi"
        >
          <Gem size={Math.round((isMobile ? 18 : 21) * barOlcegi)} />
        </button>
      )}

      {gorselGoster && sadeGorunur("gorsel") && (
        <button
          onClick={() => { setPopup(null); setPaylasModu(false); setGorselModu(v => !v) }}
          style={{ ...barButonStil(gorselModu), flexShrink: 0, ...barOge("gorsel") }}
          title="Âyetten görsel veya video oluştur"
        >
          <ImagePlay size={Math.round((isMobile ? 18 : 21) * barOlcegi)} />
        </button>
      )}

      {paylasGoster && sadeGorunur("paylas") && (
        <button
          onClick={() => { setPopup(null); setGorselModu(false); setPaylasModu(v => !v) }}
          style={{ ...barButonStil(paylasModu), flexShrink: 0, ...barOge("paylas") }}
          title="Âyeti paylaş — âyet numarasına dokunarak"
          aria-pressed={paylasModu}
        >
          <Share2 size={Math.round((isMobile ? 18 : 21) * barOlcegi)} />
        </button>
      )}

      {hifzGoster && sadeGorunur("hifz") && (
        <button
          onClick={() => { setPopup(null); hifzAcKapa() }}
          style={{ ...barButonStil(hifzAcik), flexShrink: 0, ...barOge("hifz") }}
          title="Hıfz modu — seçtiğiniz kısım perdelenerek ezberlenebilir"
        >
          <Brain size={Math.round((isMobile ? 18 : 21) * barOlcegi)} />
        </button>
      )}

      {/* İNCELEME (19 Aralık 2026) — dokununca kelime ya da âyet seçilmesi beklenir; seçilince panel açılır */}
      {incelemeGoster && sadeGorunur("inceleme") && (
        <button
          onClick={() => { setPopup(null); setGorselModu(false); setPaylasModu(false); setIncelemeSecim(v => !v) }}
          style={{ ...barButonStil(incelemeSecim || !!inceleme), flexShrink: 0, ...barOge("inceleme") }}
          title="İnceleme — kelime ya da âyet seçerek kelime ve harf sayımı"
          aria-pressed={incelemeSecim}
        >
          <ScanSearch size={Math.round((isMobile ? 18 : 21) * barOlcegi)} />
        </button>
      )}

      {/* BÖLÜM MODU (20 Aralık 2026) — ekrandaki âyetten âyet âyet okumaya geçer */}
      {bolumGoster && sadeGorunur("bolum") && (
        <button onClick={bolumAc} style={{ ...barButonStil(bolumModu), flexShrink: 0, ...barOge("bolum") }}
          title="Odak modu — âyet âyet okuma">
          <GalleryHorizontal size={Math.round((isMobile ? 18 : 21) * barOlcegi)} />
        </button>
      )}

    {yaziTipiGoster && sadeGorunur("yaziTipi") && (
      <button onClick={() => togglePanel(setAaAcik, !aaAcik)} style={{ ...barButonStil(aaAcik), ...barOge("yaziTipi") }}
          title="Yazı Tercihleri">
        <Feather size={Math.round((isMobile ? 18 : 21) * barOlcegi)} />
      </button>
    )}

    {otoOynatGoster && sadeGorunur("otoOynat") && (
      <>
        {/* 16 Kasım 2026: kapalıyken başlatır; açıkken kaydırma menüsünü açar (hız orada,
            mod menüdeki çarpıyla kapanır) */}
        <button
          onClick={() => (otomatikKaydirma ? setKaydirmaMenu(v => !v) : setOtomatikKaydirma(true))}
          style={{ ...barButonStil(otomatikKaydirma), ...barOge("otoOynat") }}
          title={otomatikKaydirma ? "Kaydırma menüsü" : "Otomatik kaydırma"}
        >
          {otomatikKaydirma
            ? <ChevronsDown size={Math.round((isMobile ? 18 : 21) * barOlcegi)}  />
            : <Play size={Math.round((isMobile ? 18 : 21) * barOlcegi)}  />}
        </button>
      </>
    )}

      {sadeModGoster && sadeGorunur("sadeMod") && (
        <button onClick={() => setSadeMode(!sadeMode)} style={{ ...barButonStil(sadeMode), padding: isMobile ? "3px" : "4px", ...barOge("sadeMod") }}
            title="Sade mod">
          <Circle size={Math.round((isMobile ? 18 : 21) * barOlcegi)} />
        </button>
      )}

      {temaGoster && sadeGorunur("tema") && (
        <button onClick={() => togglePanel(setTemaAcik, !temaAcik)} style={{ ...barButonStil(temaAcik), padding: isMobile ? "3px" : "4px", ...barOge("tema") }}
            title="Tema paneli">
          <Palette size={Math.round((isMobile ? 18 : 21) * barOlcegi)} />
        </button>
      )}

      <button onClick={() => togglePanel(setAyarlarAcik, !ayarlarAcik)} style={{ ...barButonStil(ayarlarAcik), padding: isMobile ? "3px" : "4px", ...barOge("ayarlar") }}title="Ayarlar">
        <Settings size={Math.round((isMobile ? 18 : 21) * barOlcegi)} />
      </button>

      {!ortaSerit && sureGoster && sadeGorunur("okumaZamani") && (
        <span style={{
          ...barOge("okumaZamani"),
          fontSize: `${Math.round((isMobile ? 9 : 12) * barOlcegi)}px`,
          color: theme.accent,
          padding: "5px 4px",
          display: "flex",
          alignItems: "center",
          gap: "2px",
        }}>
          <Clock size={Math.round((isMobile ? 18 : 21) * barOlcegi)} />
          {isMobile ? dakikaFormatla(bugunSure) : `Bugün ${dakikaFormatla(bugunSure)}`}
        </span>
      )}
      {!ortaSerit && mevcutSureBilgisi && sureBilgisiGoster && sadeGorunur("sureBilgisi") && (
        <span style={{
          ...barOge("sureBilgisi"),
          fontSize: `${Math.round((isMobile ? 9 : 12) * barOlcegi)}px`,
          color: theme.accent,
          padding: "5px 4px",
          display: "flex",
          alignItems: "center",
          gap: "2px",
        }}>
          <Layers size={Math.round((isMobile ? 18 : 21) * barOlcegi)} />
          {mevcutSureBilgisi.isim}
        </span>
      )}
      {(() => {
        // Cüz ve Hizb ayrı ayarlar. Kısa (mobil) gösterim: tek bilgi açıksa yer olduğu için tam
        // yazılır ("1. Cüz" / "Hizb 1"); İKİSİ birden açıksa sığması için kısaltılır ("9C·3H").
        const cuzAcik  = cuzBilgisiGoster  && sadeGorunur("cuzBilgisi")
        const hizbAcik = hizbBilgisiGoster && sadeGorunur("hizbBilgisi")
        if (ortaSerit || !mevcutCuzHizb || (!cuzAcik && !hizbAcik)) return null
        const metin = isMobile
          ? (cuzAcik && hizbAcik
              ? `${mevcutCuzHizb.cuz}C·${mevcutCuzHizb.hizb}H`
              : cuzAcik ? `${mevcutCuzHizb.cuz}. Cüz` : `Hizb ${mevcutCuzHizb.hizb}`)
          : (cuzAcik && hizbAcik
              ? `${mevcutCuzHizb.cuz}. Cüz · ${mevcutCuzHizb.hizb}. Hizb`
              : cuzAcik ? `${mevcutCuzHizb.cuz}. Cüz` : `${mevcutCuzHizb.hizb}. Hizb`)
        return (
          <span style={{
            ...barOge("cuzHizb"),
            fontSize: `${Math.round((isMobile ? 9 : 12) * barOlcegi)}px`,
            color: theme.accent,
            padding: "5px 4px",
            display: "flex",
            alignItems: "center",
            gap: "2px",
            whiteSpace: "nowrap",
          }}>
            <BookOpen size={Math.round((isMobile ? 18 : 21) * barOlcegi)} />
            {metin}
          </span>
        )
      })()}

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
  // ANA RENDER
  // ════════════════════════════════════════════════════════════════

  // GEÇİCİ — dönme teşhisi: commit anı (çizim süresi) + durum izlemeyi bitir
  // useLayoutEffect(() => { donmeCizimBitti() }); izIndeks = -1   // ⏸ dönme teşhisi (yorumda)


  // MENÜ GİBİ BAR — perde + tezhipli, dallı çerçeve; içinde Bar (components/OrtaMenu.jsx)
  const OrtaMenu = ortaBar && (
    <OrtaMenuCercevesi menu={ortaMenu} theme={theme} olcek={barUiOlcegi} etiket="Mushaf menüsü">
      {barEtiketle(Bar, new Map(Object.entries({
        geri: "Geri", sureMenu: "Fihrist", kayit: "Kayıt", sayfaGit: "Sayfa", tekrar: "Tekrar", bilgi: "İşaretler",
        gorsel: "Tasarım", paylas: "Paylaş", hifz: "Hıfz", inceleme: "İncele", bolum: "Odak", yaziTipi: "Yazı",
        // Kayarken düğme kaydırma menüsünü açar (16 Kasım 2026; mod menüdeki çarpıyla kapanır)
        otoOynat: otomatikKaydirma ? "Kaydırma" : "Kaydır",
        sadeMod: "Sade", tema: "Tema", ayarlar: "Ayarlar",
      }).map(([k, ad]) => [barOge(k).order, ad])), {
        theme, olcek: barOlcegi,
        // Kayarken düğme öne çıkar (12 Kasım 2026)
        vurgulu: otomatikKaydirma ? [barOge("otoOynat").order] : [],
      })}
    </OrtaMenuCercevesi>
  )
  // Alt bilgi şeridi — içerik bar öğelerinin açık/kapalı ayarından; oynatıcı açıksa onun üstünde
  const seritCuz = cuzBilgisiGoster && sadeGorunur("cuzBilgisi")
  const seritHizb = hizbBilgisiGoster && sadeGorunur("hizbBilgisi")
  // Oynatıcı açıkken şerit gizlenmez; oynatıcının üst kenarına yapışık sekme olur (BilgiSeridi)
  const BilgiSeridiOgesi = ortaSerit && (
    <BilgiSeridi theme={theme} olcek={altBilgiOlcegi} onYukseklik={setSeritYuk}
      // Oynatıcı küçük yuvarlak düğmedeyken (ölçülen boy 0) şerit oynatıcı payı bırakmaz
      altPay={player.durum !== "kapali" ? (playerYuk || 0) : 0}
      ogeler={[
        mevcutSureBilgisi && sureBilgisiGoster && sadeGorunur("sureBilgisi")
          ? <><Layers size={Math.round(11 * barUiOlcegi)} />{mevcutSureBilgisi.isim}</> : null,
        // Menü modunda şeritteki sayfa bilgisi kendi ayarına bağlı (Ayarlar → Bilgi → Sayfa bilgisi)
        sayfaBilgisiGoster
          ? <><BookOpen size={Math.round(11 * barUiOlcegi)} />{sayfaGosterim === "tam" ? `${sayfaEtiketi} / ${toplamSayfa}` : sayfaEtiketi}</> : null,
        mevcutCuzHizb && (seritCuz || seritHizb)
          ? (seritCuz && seritHizb ? `${mevcutCuzHizb.cuz}. Cüz · ${mevcutCuzHizb.hizb}. Hizb` : seritCuz ? `${mevcutCuzHizb.cuz}. Cüz` : `${mevcutCuzHizb.hizb}. Hizb`) : null,
        sureGoster && sadeGorunur("okumaZamani")
          ? <><Clock size={Math.round(11 * barUiOlcegi)} />{dakikaFormatla(bugunSure)}</> : null,
      ]} />
  )

  if (yukleniyor) return <YuklemeEkrani theme={theme} yukseklik="100vh" />

  return (
    <div
      style={{ height: "100vh", display: "flex", background: theme.background, overflow: "hidden", position: "relative" }}
    >
      {/* AÇILIŞ ÖRTÜSÜ — konum oturana dek rozet; oturunca kaymadan solar. */}
      {acilisOrtu && (
        <div style={{
          position: "absolute", inset: 0, zIndex: 95,
          background: theme.background,
          opacity: konumHazir ? 0 : 1,
          pointerEvents: konumHazir ? "none" : "auto",
          transition: "opacity 0.35s ease",
        }}>
          <YuklemeEkrani theme={theme} yukseklik="100%" arkaplan={false} fade={false} />
        </div>
      )}

      {/* Paneller */}
      {AaPanel}
      {/* Ctrl + / Ctrl − ya da parmakla yakınlaştırılınca altta yazı ve arayüz boyutu paneli açılır (20 Aralık 2026) */}
      <YakinlastirmaOnerisi theme={theme} olcek={barUiOlcegi} altPay={altBarDolu}
        yazi={{ deger: yaziBoyutu, set: setYaziBoyutu, min: 20, max: 100, adim: 5 }}
        arayuz={{ deger: barUiOlcegi, set: setBarUiOlcegi }} />
      {TemaPanel}
      
      {AyarlarPanel}
      {bolumModu && bolumBas && mushafData.length > 0 && (
        <BolumOkuma theme={theme} mushafData={mushafData} baslangic={bolumBas}
          arapcaFont={aktifArapcaFont.style} yaziBoyutu={yaziBoyutu} satirAraligi={satirAraligi}
          hiz={kaydirmaHizi} setHiz={setKaydirmaHizi} cuzHizbBul={cuzHizbBul} toplamSayfa={toplamSayfa}
          mushafSatirEn={bolumSatirEn} isMobile={isMobile}
          bilgi={{
            // Başlangıç değerleri; bölüm modunda kendi ayarıyla değiştirilebilir
            sayfa: sayfaBilgisiGoster, sayfaTam: sayfaGosterim === "tam", okumaSn: bugunSure,
            sure: sureGoster && sadeGorunur("okumaZamani"),
            cuz: cuzBilgisiGoster && sadeGorunur("cuzBilgisi"), hizb: hizbBilgisiGoster && sadeGorunur("hizbBilgisi"),
          }}
          okumaSuresiYazi={dakikaFormatla}
          onKapat={(sr, ay) => { setBolumModu(false); sureGit(sr, ay) }} />
      )}
      {OzelTemaPanel}
      {SayfaGitPopup}


      {inceleme && (
        <Suspense fallback={null}>
          <IncelemePaneli theme={theme} kelimeId={inceleme} arapcaFont={aktifArapcaFont.style} kapat={() => { setInceleme(null); setIncelemeGizli(false) }}
            modu={incelemeModu} onModu={incelemeModuYaz} gizli={incelemeGizli}
            onGit={(id) => { const [s, a] = String(id).split(":").map(Number); setIncelemeGizli(true); if (s && a) sureGit(s, a) }} />
        </Suspense>
      )}

      {/* Popup'lar — kayarken (parmak düğmesi açık) açıldıysa öğesiyle birlikte kayar (16 Kasım 2026) */}
      <OtoPopupTakip etkin={otomatikKaydirma && otoEtkAcik && !!popup && !!otoHedefRef.current}
        anahtar={popup ? `${popup.tip}-${popup.konum?.ax}-${popup.konum?.ay}` : ""}
        hedefRef={otoHedefRef} alanRef={scrollRef}
        ustSinir={() => (barKonum === "ust" && barGorunur ? barYuksekligi : 0) + 8}
        onDisari={() => setPopup(null)}>
      {popup?.tip === "kelime" && (
        <KelimePopup
          kelime={popup.kelime}
          konum={popup.konum}
          player={player}
          sureNo={popup.sureNo}
          ayetNo={popup.ayetNo}
          theme={theme}
          // Baloncuk mushafta SEÇİLİ fontu kullanmalı: onarılmış font olmadan
          // alt-elif ve Osmanlı işaretleri bozuk çiziliyor (bkz. KelimePopup).
          arapcaFont={aktifArapcaFont.style}
          // Fiil çekimi (şahıs/cins/sayı · kip). Tembel yüklendiği için ilk
          // tıklamada bir an null gelebilir; geldiğinde bu satır tazelenir.
          // Ayarlar → Meal → Morfoloji bilgisi kapalıysa çekim satırı çıkmaz (15 Kasım 2026)
          sarf={popup.kelime?.id && mealGor.morfoloji ? (sarfSozluk?.[popup.kelime.id] || null) : null}
          sesDugmeleri={kelimePencereSes}
          onInceleme={kelimePencereSes.inceleme && popup.kelime?.id ? () => { const id = String(popup.kelime.id); setPopup(null); setIncelemeGizli(false); setInceleme(id) } : null}
          onMealKapat={kelimeMeali ? () => setKelimeMeali(false) : null}
          mealFont={aktifMealFont.style}
          onKapat={() => setPopup(null)}
          hover={!!popup.hover}
          onFareGir={() => hoverZaman.kal()}
          onFareCik={() => hoverZaman.cik()}
        />
      )}

      {popup?.tip === "ayet" && (
        <AyetPopup
          sure={popup.sure}
          ayetNo={popup.ayetNo}
          meal={popup.meal}
          mealGizli={popup.ayetNo != null && !ayetMeali}   // sûre bilgisi balonu (ayetNo yok) etkilenmez
          konum={popup.konum}
          player={player}
          theme={theme}
          onKapat={() => setPopup(null)}
        />
      )}
      </OtoPopupTakip>

      {/* GÖRSEL OLUŞTUR */}
      <GorselOlustur
        acik={!!gorselVeri}
        kapat={gorselKapat}
        arapca={gorselVeri?.arapca || null}
        meal={gorselVeri?.meal || null}
        kaynak={gorselVeri?.kaynak || null}
        secde={gorselVeri?.secde || false}
        arapcaFont={aktifArapcaFont.style}
        theme={theme}
        isMobile={isMobile}
        // Video: âyeti kâri okusun. Nesneler MEMO'lu — her render'da yeni kimlik üretilirse
        // paneldeki hesaplamalar boşuna tekrarlanıyor.
        ayet={gorselAyetProp}
        kariler={player.KARILAR || []}
        kariId={player.kariId}
        onKari={(id) => player.setKariId && player.setKariId(id)}
        sesUrlAl={ayetSesUrl}
        ayetListesiAl={videoAyetListesi}
        sureBilgi={gorselSureBilgiProp}
        azamiAyet={VIDEO_AZAMI_AYET}
      />

      {/* TEKRAR / DÖNGÜ AYAR PANELİ */}
      {donguAyarAcik && (() => {
        const inpStil = { width: "64px", padding: "7px 8px", borderRadius: "8px", border: `1px solid ${theme.border}`, background: theme.background, color: theme.text, fontSize: "14px", textAlign: "center", outline: "none" }
        const modBtn = (mod, etiket) => (
          <button onClick={() => setTmMod(mod)} style={{
            flex: 1, padding: "8px 6px", borderRadius: "10px", cursor: "pointer", fontSize: "13px", fontWeight: 600,
            border: `1px solid ${tmMod === mod ? theme.accent : theme.border}`,
            background: tmMod === mod ? theme.accent : "transparent",
            color: tmMod === mod ? theme.accent : theme.textSecondary, ...secimCerceve(theme, tmMod === mod),
}}><SecimSusu sec={tmMod === mod} theme={theme} dal={false} />{etiket}</button>
        )
        const satir = (label, cocuk) => (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", marginTop: "12px" }}>
            <span style={{ fontSize: "13px", color: theme.textSecondary }}>{label}</span>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>{cocuk}</div>
          </div>
        )
        // Sûre adı arama (â→a, büyük/küçük duyarsız — sure menüsü gibi)
        const seciliSure = mushafData.find(s => s.id === +tmSure) || null
        const maksSure = mushafData.length || 114
        const aramaQ = tmSureArama.trim()
        const sureEslesme = aramaQ
          ? mushafData.filter(s => srNorm(s.isim).includes(srNorm(aramaQ)) || String(s.id).includes(aramaQ)).slice(0, 8) : []
        const sureSec = (s) => { setTmSure(s.id); setTmSureArama(""); setTmAyetBas(1); setTmAyetSon(1) }
        // Yazarken sûre NUMARASI maksimumu aşarsa: uyar (3 sn) + maks sûreye sabitle
        const sureAramaYaz = (v) => {
          const t = v.trim()
          if (/^\d+$/.test(t) && parseInt(t) > maksSure) {
            const maxS = mushafData.find(s => s.id === maksSure)
            if (maxS) sureSec(maxS)
            sureUyariGoster(`En fazla ${maksSure} sûre var — son sûreye sabitlendi.`)
            return
          }
          setTmSureArama(v)
        }
        const sureAramaAlani = (
          <div style={{ position: "relative", width: "168px" }}>
            <input value={tmSureArama} onChange={e => sureAramaYaz(e.target.value)}
              placeholder={seciliSure ? `${seciliSure.id}. ${seciliSure.isim}` : "Sûre adı / no…"}
              style={{ ...inpStil, width: "168px", textAlign: "left" }} />
            {sureEslesme.length > 0 && (
              <div style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 210,
                background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "10px",
                boxShadow: "0 8px 24px rgba(0,0,0,0.2)", maxHeight: "200px", overflowY: "auto", padding: "4px" }}>
                {sureEslesme.map(s => (
                  <button key={s.id} onClick={() => sureSec(s)} style={{ width: "100%", textAlign: "left", padding: "8px 10px",
                    borderRadius: "8px", border: "none", background: "transparent", color: theme.text, cursor: "pointer", fontSize: "13px", fontFamily: "inherit" }}>
                    <span style={{ color: theme.accent, fontWeight: 700 }}>{s.id}.</span> {s.isim}
                  </button>
                ))}
              </div>
            )}
          </div>
        )
        // Sayfa aralığındaki sûre adları (maks 5) + max sayfa sabitleme
        const sayfaClamp = (v) => v === "" ? "" : Math.min(toplamSayfa, Math.max(1, parseInt(v) || 1))
        const sayfaAralikBilgi = () => {
          const b = Math.min(+tmSayfaBas || 1, +tmSayfaSon || 1), e = Math.max(+tmSayfaBas || 1, +tmSayfaSon || 1)
          const adlar = mushafData.filter(s => (s.ayetler || []).some(a => a.sayfa >= b && a.sayfa <= e)).map(s => s.isim)
          if (!adlar.length) return ""
          // Çok sûre varsa: ilk 2 + … + son (ör. "İhlâs, Felâk, …, Nâs Sûreleri")
          const gost = adlar.length <= 3 ? adlar.join(", ") : `${adlar[0]}, ${adlar[1]}, …, ${adlar[adlar.length - 1]}`
          return `${gost} Sûre${adlar.length > 1 ? "leri" : "si"}`
        }
        const ayetClamp = (v) => v === "" ? "" : Math.max(1, Math.min(seciliSure?.ayetSayisi || 999, parseInt(v) || 1))
        const ayetGecersiz = tmMod === "ayet" && seciliSure && +tmAyetBas > +tmAyetSon
        const sayfaGecersiz = tmMod === "sayfa" && (+tmSayfaBas || 1) > (+tmSayfaSon || 1)
        const kaydetGecersiz = (tmMod !== "sayfa" && !seciliSure) || ayetGecersiz || sayfaGecersiz
        return (
          <>
            <div onClick={() => setDonguAyarAcik(false)} style={{ position: "fixed", inset: 0, zIndex: 199, background: "rgba(0,0,0,0.35)" }} />
            <div className="vukuf-panel" style={{ position: "fixed", left: "50%", top: "50%", transform: "translate(-50%,-50%)", zIndex: 200,
              width: "min(92vw, 360px)", background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "16px",
              boxShadow: "0 12px 40px rgba(0,0,0,0.3)", padding: "18px", maxHeight: "82vh", overflowY: "auto", overscrollBehavior: "contain" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
                <span style={{ fontSize: "15px", fontWeight: 700, color: theme.accent }}>Tekrar (Döngü)</span>
                <button onClick={() => setDonguAyarAcik(false)} style={{ background: "none", border: "none", cursor: "pointer", color: theme.textSecondary, display: "flex" }}><X size={16} /></button>
              </div>

              <div style={{ display: "flex", gap: "6px" }}>
                {modBtn("sayfa", "Sayfa")}
                {modBtn("ayet", "Âyet")}
                {modBtn("sure", "Sûre")}
              </div>

              {tmMod === "sayfa" && (
                <>
                  {satir("Başlangıç sayfa", <input type="number" min={1} max={toplamSayfa} value={tmSayfaBas} onChange={e => setTmSayfaBas(sayfaClamp(e.target.value))} style={inpStil} />)}
                  {satir("Bitiş sayfa", <input type="number" min={1} max={toplamSayfa} value={tmSayfaSon} onChange={e => setTmSayfaSon(sayfaClamp(e.target.value))} style={inpStil} />)}
                  {sayfaGecersiz
                    ? <div style={{ fontSize: "11.5px", color: "#c0392b", marginTop: "10px" }}>Başlangıç sayfası bitiş sayfasından büyük olamaz.</div>
                    : (sayfaAralikBilgi() && <div style={{ fontSize: "12.5px", color: theme.accent, marginTop: "10px", fontWeight: 500 }}>{sayfaAralikBilgi()}</div>)}
                  <div style={{ fontSize: "11.5px", color: theme.textSecondary, marginTop: "6px", opacity: 0.85 }}>Seçilen ardışık sayfalar sırayla okunur, sona gelince başa döner.</div>
                </>
              )}
              {tmMod === "ayet" && (
                <>
                  {satir("Sûre", sureAramaAlani)}
                  {sureUyari && <div style={{ fontSize: "11.5px", color: "#c0392b", marginTop: "8px" }}>{sureUyari}</div>}
                  {satir("Başlangıç âyet", <input type="number" min={1} max={seciliSure?.ayetSayisi || 999} value={tmAyetBas} onChange={e => setTmAyetBas(ayetClamp(e.target.value))} style={inpStil} />)}
                  {satir("Bitiş âyet", <input type="number" min={1} max={seciliSure?.ayetSayisi || 999} value={tmAyetSon} onChange={e => setTmAyetSon(ayetClamp(e.target.value))} style={inpStil} />)}
                  {ayetGecersiz && <div style={{ fontSize: "11.5px", color: "#c0392b", marginTop: "8px" }}>Başlangıç âyeti bitişten büyük olamaz.</div>}
                  <div style={{ fontSize: "11.5px", color: theme.textSecondary, marginTop: "6px", opacity: 0.85 }}>Seçilen ardışık âyetler playlist gibi tekrar eder.</div>
                </>
              )}
              {tmMod === "sure" && (
                <>
                  {satir("Sûre", sureAramaAlani)}
                  {sureUyari && <div style={{ fontSize: "11.5px", color: "#c0392b", marginTop: "8px" }}>{sureUyari}</div>}
                  <div style={{ fontSize: "11.5px", color: theme.textSecondary, marginTop: "8px", opacity: 0.85 }}>Seçilen sûre baştan sona tekrar eder.</div>
                </>
              )}

              {/* Kâri seçimi */}
              {(() => {
                const kariler = player.KARILAR || []
                const seciliKari = kariler.find(k => k.id === player.kariId)
                return (
                  <div style={{ position: "relative", marginTop: "14px" }}>
                    <button onClick={() => setKariSecAcik(a => !a)} style={{
                      width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px",
                      padding: "9px 12px", borderRadius: "10px", cursor: "pointer", fontSize: "13px", fontFamily: "inherit",
                      border: `1px solid ${kariSecAcik ? theme.accent : theme.border}`, background: "transparent", color: theme.text,
                    }}>
                      <span style={{ display: "flex", alignItems: "center", gap: "8px", overflow: "hidden" }}>
                        <Mic size={15} style={{ color: theme.accent, flexShrink: 0 }} />
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: kariSecAcik ? theme.accent : undefined }}>{seciliKari?.label || "Kâri seç"}</span>
                      </span>
                      <ChevronDown className="vk-cok" data-acik={kariSecAcik ? "1" : "0"} size={16} style={{ flexShrink: 0, transform: kariSecAcik ? "rotate(180deg)" : "none", transition: "transform .2s", color: kariSecAcik ? theme.accent : theme.textSecondary }} />
                    </button>
                    {kariSecAcik && (
                      <div style={{ position: "absolute", bottom: "calc(100% + 4px)", left: 0, right: 0, zIndex: 210,
                        background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: "10px",
                        boxShadow: "0 8px 24px rgba(0,0,0,0.2)", maxHeight: "220px", overflowY: "auto", padding: "4px" }}>
                        {kariler.map(k => (
                          <button key={k.id} onClick={() => { player.setKariId(k.id); setKariSecAcik(false) }} style={{
                            width: "100%", display: "flex", alignItems: "center", gap: "8px", textAlign: "left",
                            padding: "8px 10px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "13px", fontFamily: "inherit",
                            background: k.id === player.kariId ? `${theme.accent}15` : "transparent",
                            color: k.id === player.kariId ? theme.accent : theme.text, ...secimCerceve(theme, k.id === player.kariId),
}}><SecimSusu sec={k.id === player.kariId} theme={theme} dal={false} />
                            <span style={{ flex: 1 }}>{k.label}</span>
                            {k.id === player.kariId && <Check size={14} color={theme.accent} />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })()}

              {/* Besmele ile başla — döngüde sûre başına gelince */}
              <div onClick={() => setTmBesmele(v => !v)} role="button" aria-pressed={tmBesmele} style={{
                width: "100%", marginTop: "10px", display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "9px 12px", borderRadius: "10px", cursor: "pointer", fontSize: "13px", gap: "12px",
                border: `1px solid ${theme.border}`, background: "transparent", color: theme.text,
              }}>
                <span>Besmele ile başla</span>
                <IosSwitch acik={tmBesmele} theme={theme} boyut={0.82} />
              </div>

              <div style={{ display: "flex", gap: "8px", marginTop: "14px" }}>
                <OneriDugmesi tur="ikincil" theme={theme} onClick={tekrariSifirla} style={{ flex: 1 }}>Sıfırla</OneriDugmesi>
                <OneriDugmesi tur="birincil" theme={theme} onClick={tekrariUygula} disabled={kaydetGecersiz} style={{ flex: 1 }}>Kaydet</OneriDugmesi>
              </div>
            </div>
          </>
        )
      })()}

      {/* Kayıt paneli */}
      {kayitPaneliAcik && (
        <KayitPaneli
          theme={theme}
          kayitlar={kayitlar}
          mevcutSayfa={mevcutSayfa}
          scrollOran={scrollOranRef.current}
          onSayfaGit={(sayfa, scrollY, kayitId) => {
            donusBirak("isaret", sayfa)
            // KİTAP MODU: kaydırma yok → sayfayı çevir (SayfaKitabi kısa çevirme animasyonuyla
            // getirir) ve ayracı vurgula. Kaydırmalı düzende eskisi gibi kayitSayfaGit.
            if (kitapModu) {
              setMevcutSayfa(sayfa); setPopup(null)
              if (kayitId) {
                if (odakAyracTimeoutRef.current) clearTimeout(odakAyracTimeoutRef.current)
                setOdakAyrac(kayitId)
                odakAyracTimeoutRef.current = setTimeout(() => { setOdakAyrac(null); odakAyracTimeoutRef.current = null }, 6000)
              }
              return
            }
            kayitSayfaGit(sayfa, scrollY, kayitId)
          }}
          onKonumSec={() => {
            setKayitKonumModu(true)
            setKayitPaneliAcik(false)
          }}
          onKayitEkle={(baslik) => {
            // scrollY yoksa KİTABIN GENELİNDEKİ oran (scrollOranRef) kullanılıyordu; oysa
            // kayıt gidişinde bu değer SAYFA yüksekliğiyle çarpılıyor. Yani kitabın %10'unda
            // olmak "sayfanın %10'u" diye okunuyordu → kayıt neredeyse hep sayfa başına
            // düşüyordu ("çok yukarıda karşılıyor"un ikinci sebebi). Doğrusu, kaydırma
            // takibinin zaten hesapladığı SAYFA İÇİ oran: sonKonumRef.
            const k = sonKonumRef.current || { sayfa: mevcutSayfa, oran: 0 }
            const yeniKayit = {
              id: Date.now().toString(),
              sayfa: k.sayfa || mevcutSayfa,
              // (KayitPaneli'ne verilen `scrollOran` de aynı yanlış değerdi; o yüzden
              //  dışarıdan gelen scrollY dikkate alınmıyor, konum burada okunuyor.)
              scrollY: k.oran || 0,
              baslik: baslik,
              olusturma: Date.now(),
            }
            setKayitlar(prev => {
              const yeni = [...prev, yeniKayit]
              localStorage.setItem("vukuf-kayitlar", JSON.stringify(yeni))
              return yeni
            })
          }}
          onKayitGuncelle={(id, baslik) => {
            setKayitlar(prev => {
              const yeni = prev.map(k => 
                k.id === id ? { ...k, baslik: baslik } : k
              )
              localStorage.setItem("vukuf-kayitlar", JSON.stringify(yeni))
              return yeni
            })
          }}
          onKayitSil={(id) => {
            const i = kayitlar.findIndex(k => k.id === id), silinen = kayitlar[i]
            setKayitlar(prev => {
              const yeni = prev.filter(k => k.id !== id)
              localStorage.setItem("vukuf-kayitlar", JSON.stringify(yeni))
              return yeni
            })
            if (silinen) geriAlGoster("Kayıt silindi", () => setKayitlar(cur => {
              if (cur.some(k => k.id === id)) return cur
              const y = [...cur]; y.splice(Math.min(i, y.length), 0, silinen)
              localStorage.setItem("vukuf-kayitlar", JSON.stringify(y)); return y
            }))
          }}
          onKapat={() => {
            setKayitPaneliAcik(false)
            setKayitlar(JSON.parse(localStorage.getItem("vukuf-kayitlar") || "[]"))
          }}
        />
      )}

      <YerineKoySorusu
        acik={!!bekleyenKayit}
        yeniEtiket={bekleyenKayit ? `Sayfa ${bekleyenKayit.sayfa}` : ""}
        kayitlar={kayitlar}
        etiket={(k) => `s. ${k.sayfa}`}
        theme={theme} isMobile={isMobile}
        onVazgec={() => setBekleyenKayit(null)}
        onYeni={(ad) => {
          const b = bekleyenKayit
          setBekleyenKayit(null)
          if (!b) return
          const yeniKayit = { id: Date.now().toString(), sayfa: b.sayfa, scrollY: b.scrollY, baslik: ad || `Sayfa ${b.sayfa}`, olusturma: Date.now() }
          setKayitlar(prev => { const y = [...prev, yeniKayit]; localStorage.setItem("vukuf-kayitlar", JSON.stringify(y)); return y })
        }}
        onYerine={(id) => {
          const b = bekleyenKayit
          setBekleyenKayit(null)
          if (!b) return
          const eski = kayitlar.find(k => k.id === id)
          if (eski) setSayfaFarki(sayfaFarkiOlustur({ eski: eski.sayfa, yeni: b.sayfa,
            gecenSn: (eski.guncelleme || eski.olusturma) ? (Date.now() - (eski.guncelleme || eski.olusturma)) / 1000 : null,
            kaynak: "kuran", eser: "Kur'ân-ı Kerîm",
            // GERİ AL: yalnız bu kaydın yeri/tarihi eski hâline döner
            geriAl: () => setKayitlar(prev => {
              const y = prev.map(k => (k.id === id ? eski : k))
              localStorage.setItem("vukuf-kayitlar", JSON.stringify(y))
              return y
            }) }))
          // Ad (ve oluşturma tarihi) korunur; yer yeni konum olur
          setKayitlar(prev => {
            const y = prev.map(k => (k.id === id ? { ...k, sayfa: b.sayfa, scrollY: b.scrollY, guncelleme: Date.now() } : k))
            localStorage.setItem("vukuf-kayitlar", JSON.stringify(y))
            return y
          })
        }}
      />

      <SayfaFarkiBildirimi
        bildirim={sayfaFarki}
        theme={theme}
        olcek={barUiOlcegi}
        altBosluk={altBarDolu}
      />

      {/* KAYDIRMA MENÜSÜ (16 Kasım 2026) — otomatik kaydırma açıkken altta (bar/oynatıcı üstünde) */}
      <KaydirmaMenusu acik={otomatikKaydirma && kaydirmaMenu} hiz={kaydirmaHizi} setHiz={setKaydirmaHizi}
        durdu={otoDurdu} setDurdu={setOtoDurdu} gizlemeMs={kaydirmaKisa ? 2500 : 6000}
        onGizle={() => setKaydirmaMenu(false)} onModuKapat={() => setOtomatikKaydirma(false)} ipucu={otoIlk ? OTO_ILK_IPUCU : null}
        etkilesim={otoEtkAcik} setEtkilesim={otoEtkVar ? setOtoEtkilesim : null}
        theme={theme} olcek={barUiOlcegi} altPay={altBarDolu} />

      {/* KELİME RENKLENDİRME ŞERİDİ (15 Kasım 2026) — kayıt şeridiyle aynı biçim */}
      {kelimeRenkSec && (
        <div role="status" style={{
          position: "fixed", left: 0, right: 0, margin: "0 auto", width: "max-content",
          bottom: barKonum === "ust" ? "auto" : `calc(${altBarDolu + 14}px + env(safe-area-inset-bottom))`,
          top: barKonum === "ust" ? `calc(${(barGorunur ? barYuksekligi : 0) + 14}px + env(safe-area-inset-top))` : "auto",
          display: "flex", alignItems: "center", gap: "8px",
          padding: "6px 6px 6px 12px", borderRadius: "999px",
          maxWidth: "calc(100vw - 24px)", boxSizing: "border-box",
          background: theme.surface, color: theme.text,
          border: `1.5px dashed ${kelimeRenkSec.renk}`, boxShadow: "0 6px 22px rgba(0,0,0,0.18)", zIndex: 499,
        }}>
          <span aria-hidden="true" style={{ width: "14px", height: "14px", borderRadius: "50%", background: kelimeRenkSec.renk, flexShrink: 0 }} />
          {kelimeRenkSecimi.length === 0 ? (
            <span style={{ fontSize: `${Math.round((isMobile ? 12 : 13) * barUiOlcegi)}px`, lineHeight: 1.25, minWidth: 0 }}>
              Kelimeye, kalıp için kelimelerine sırayla dokunun
            </span>
          ) : (
            <span style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: 0 }}>
              <span dir="rtl" style={{ fontFamily: aktifArapcaFont.style, fontSize: `${Math.round(18 * Math.min(1.3, barUiOlcegi))}px`, color: kelimeRenkSec.renk, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: isMobile ? "46vw" : "360px", lineHeight: 1.3 }}>
                {kelimeRenkSecimi.map(x => x.arabic).join(" ")}
              </span>
              <span style={{ fontSize: `${Math.round(11 * barUiOlcegi)}px`, color: theme.textSecondary, whiteSpace: "nowrap" }}>
                {kelimeRenkSecimi.length > 1 ? `${kelimeRenkSecimi.length} kelime` : "1 kelime"}
              </span>
            </span>
          )}
          {kelimeRenkSecimi.length > 0 && (
            <button onClick={(e) => { e.stopPropagation(); kelimeRenkOnayla() }} title="Renklendir" aria-label="Seçilen kelimeyi ya da kalıbı renklendir"
              style={{ height: "32px", borderRadius: "999px", flexShrink: 0, padding: "0 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px", border: "none", background: theme.accent, color: "#fff", fontFamily: "inherit", fontSize: "12.5px", fontWeight: 600 }}>
              <Check size={15} /> Onayla
            </button>
          )}
          <button onClick={(e) => { e.stopPropagation(); setKelimeRenkSec(null) }} title="Vazgeç" aria-label="Kelime renklendirmekten vazgeç"
            style={{ width: "32px", height: "32px", borderRadius: "50%", flexShrink: 0, padding: 0, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", border: "none", background: "transparent", color: theme.textSecondary }}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* KAYIT KOYMA ŞERİDİ (14 Kasım 2026): altta, barın üstünde — açıklama + kayıt listesi
          düğmesi + vazgeç. Listeden kayıt menüsü açılır, çarpıyla kip kapanır. */}
      {kayitKonumModu && (() => {
        const yz = Math.round((isMobile ? 12 : 13) * barUiOlcegi)
        const dg = Math.round(34 * Math.min(1.3, barUiOlcegi))
        const yuvarlak = {
          width: `${dg}px`, height: `${dg}px`, borderRadius: "50%", flexShrink: 0, padding: 0, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", border: "none", fontFamily: "inherit",
        }
        return (
          <div role="status" style={{
            // left/right 0 + margin auto + max-content: "left:50% + translate" ile şerit yarım
            // ekrana sıkışıp yazı dikine kırılıyordu (ölçüldü)
            position: "fixed", left: 0, right: 0, margin: "0 auto", width: "max-content",
            bottom: barKonum === "ust" ? "auto" : `calc(${altBarDolu + 14}px + env(safe-area-inset-bottom))`,
            top: barKonum === "ust" ? `calc(${(barGorunur ? barYuksekligi : 0) + 14}px + env(safe-area-inset-top))` : "auto",
            display: "flex", alignItems: "center", gap: "8px",
            padding: "6px 6px 6px 14px", borderRadius: "999px",
            maxWidth: "calc(100vw - 24px)", boxSizing: "border-box",
            background: theme.surface, color: theme.text,
            border: `1.5px dashed ${theme.accent}`,
            boxShadow: "0 6px 22px rgba(0,0,0,0.18)",
            zIndex: 499,
          }}>
            <Bookmark size={Math.round(15 * barUiOlcegi)} color={theme.accent} style={{ flexShrink: 0 }} />
            <span style={{ fontSize: `${yz}px`, lineHeight: 1.25, minWidth: 0 }}>Kayıt koymak istediğiniz satıra dokunun</span>
            {/* Kayıt menüsü: dolu vurgu renginde, yazılı — şeritteki öbür öğelerden ayırt edilsin */}
            <span aria-hidden="true" style={{ width: "1px", alignSelf: "stretch", margin: "4px 0", background: `${theme.accent}55`, flexShrink: 0 }} />
            <button onClick={(e) => { e.stopPropagation(); setKayitKonumModu(false); setKayitPaneliAcik(true) }}
              title="Kayıt menüsü" aria-label="Kayıt menüsü"
              style={{
                flexShrink: 0, display: "flex", alignItems: "center", gap: "5px", cursor: "pointer", fontFamily: "inherit",
                height: `${Math.round(34 * Math.min(1.3, barUiOlcegi))}px`, padding: `0 ${Math.round(12 * Math.min(1.3, barUiOlcegi))}px 0 ${Math.round(10 * Math.min(1.3, barUiOlcegi))}px`,
                borderRadius: "999px", border: "none", background: theme.accent, color: "#fff",
                fontSize: `${Math.round((isMobile ? 12 : 13) * barUiOlcegi)}px`, fontWeight: 700, boxShadow: `0 2px 8px ${theme.accent}55`,
              }}>
              <List strokeWidth={2.4} size={Math.round(16 * Math.min(1.3, barUiOlcegi))} />
              Kayıtlar
            </button>
            <button onClick={(e) => { e.stopPropagation(); setKayitKonumModu(false) }}
              title="Vazgeç" aria-label="Kayıt koymaktan vazgeç"
              style={{ ...yuvarlak, background: "transparent", color: theme.textSecondary }}>
              <X size={Math.round(16 * Math.min(1.3, barUiOlcegi))} />
            </button>
          </div>
        )
      })()}
      {gorselModu && (
        <div style={{
          position: "fixed",
          top: barKonum === "ust" ? `${(barGorunur ? barYuksekligi : 0) + 12}px` : "auto",
          bottom: barKonum === "ust" ? "auto" : `${altBarDolu + 12}px`,
          left: "50%", transform: "translateX(-50%)",
          background: theme.surface,
          border: `1px solid ${theme.accent}`,
          borderRadius: "12px",
          padding: "10px 16px",
          fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px`,
          color: theme.text,
          zIndex: 499,
          display: "flex", alignItems: "center", gap: "10px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.18)",
          maxWidth: "92vw",
        }}>
          <Camera size={14} color={theme.accent} />
          <span>Lütfen görselde kullanmak istediğiniz âyetin numarasına dokununuz.</span>
          <button
            onClick={() => setGorselModu(false)}
            style={{ background: "transparent", border: "none", color: theme.textSecondary, cursor: "pointer", padding: "2px", display: "flex" }}
            aria-label="Vazgeç"
          ><X size={14} /></button>
        </div>
      )}
      {paylasModu && (
        <div style={{
          position: "fixed",
          top: barKonum === "ust" ? `${(barGorunur ? barYuksekligi : 0) + 12}px` : "auto",
          bottom: barKonum === "ust" ? "auto" : `${altBarDolu + 12}px`,
          left: "50%", transform: "translateX(-50%)",
          background: theme.surface,
          border: `1px solid ${theme.accent}`,
          borderRadius: "12px",
          padding: "10px 16px",
          fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px`,
          color: theme.text,
          zIndex: 499,
          display: "flex", alignItems: "center", gap: "10px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.18)",
          maxWidth: "92vw",
        }}>
          <Share2 size={14} color={theme.accent} />
          <span>Paylaşmak istediğiniz âyetin numarasına dokunabilirsiniz.</span>
          <button
            onClick={() => setPaylasModu(false)}
            style={{ background: "transparent", border: "none", color: theme.textSecondary, cursor: "pointer", padding: "2px", display: "flex" }}
            aria-label="Vazgeç"
          ><X size={14} /></button>
        </div>
      )}
      {/* İNCELEMEYE DEVAM — "Mushafta göster" sonrası panel gizli; durum korunduğu için kaldığı yerden açılır */}
      {inceleme && incelemeGizli && !incelemeSecim && (
        <div style={{
          position: "fixed",
          top: barKonum === "ust" ? `${(barGorunur ? barYuksekligi : 0) + 12}px` : "auto",
          bottom: barKonum === "ust" ? "auto" : `${altBarDolu + 12}px`,
          left: "50%", transform: "translateX(-50%)",
          background: theme.surface, border: `1px solid ${theme.accent}`, borderRadius: "12px",
          padding: "6px 8px 6px 6px", fontSize: `${Math.round((isMobile ? 12 : 13) * barUiOlcegi)}px`, color: theme.text,
          zIndex: 499, display: "flex", alignItems: "center", gap: "6px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.18)", maxWidth: "92vw",
        }}>
          <button onClick={() => setIncelemeGizli(false)}
            style={{ display: "flex", alignItems: "center", gap: "8px", background: `${theme.accent}18`, border: "none", borderRadius: "9px", color: theme.accent, cursor: "pointer", padding: "7px 12px", fontFamily: "inherit", fontSize: "inherit", whiteSpace: "nowrap" }}>
            <ScanSearch size={15} /> İncelemeye devam et
          </button>
          <button onClick={() => { setInceleme(null); setIncelemeGizli(false) }}
            style={{ background: "transparent", border: "none", color: theme.textSecondary, cursor: "pointer", padding: "4px", display: "flex" }}
            aria-label="İncelemeyi kapat" title="İncelemeyi kapat"
          ><X size={14} /></button>
        </div>
      )}
      {incelemeSecim && (
        <div style={{
          position: "fixed",
          top: barKonum === "ust" ? `${(barGorunur ? barYuksekligi : 0) + 12}px` : "auto",
          bottom: barKonum === "ust" ? "auto" : `${altBarDolu + 12}px`,
          left: "50%", transform: "translateX(-50%)",
          background: theme.surface, border: `1px solid ${theme.accent}`, borderRadius: "12px",
          padding: "10px 16px", fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px`, color: theme.text,
          zIndex: 499, display: "flex", alignItems: "center", gap: "10px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.18)", maxWidth: "92vw",
        }}>
          <ScanSearch size={14} color={theme.accent} />
          <span>İncelemek istediğiniz kelimeye ya da âyetin numarasına dokunabilirsiniz.</span>
          <button
            onClick={() => setIncelemeSecim(false)}
            style={{ background: "transparent", border: "none", color: theme.textSecondary, cursor: "pointer", padding: "2px", display: "flex" }}
            aria-label="Vazgeç"
          ><X size={14} /></button>
        </div>
      )}
      <PaylasimPenceresi acik={!!paylasAyet} veri={paylasAyet} kapat={() => setPaylasAyet(null)} theme={theme} isMobile={isMobile} />
      {paylasimNotu != null && (
        <PaylasimNotu metin={paylasimNotu} theme={theme} kapat={() => setPaylasimNotu(null)}
          ust={barKonum === "ust" && barGorunur ? barYuksekligi + 10 : 12} />
      )}
      {/* Sure menüsü */}
      {menuAcik && (
  <>
    <div
      onClick={() => setMenuAcik(false)}
      style={{ 
        position: "fixed", 
        inset: 0, 
        zIndex: 78,
        background: "transparent",
        pointerEvents: "none",
      }}
    />
    <div 
      className="sure-menusu vukuf-panel"
      style={menuStil}
    >
      <div style={{ 
        padding: "12px 16px", 
        borderBottom: `1px solid ${theme.border}`, 
        display: "flex", 
        alignItems: "center", 
        gap: "8px" 
      }}>
        <span style={{
          flex: 1, minWidth: 0,
          color: theme.accent,
          fontSize: isMobile ? "14px" : "15px",
          fontWeight: 600,
          letterSpacing: "0.3px",
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>Sûre &amp; Cüz Menüsü</span>
        <button 
          onClick={() => setMenuAcik(false)} 
          style={{ 
            color: theme.textSecondary, 
            display: "flex", 
            background: "none", 
            border: "none", 
            cursor: "pointer" 
          }}
        >
          <X size={Math.round((isMobile ? 18 : 21) * barUiOlcegi)} />
        </button>
      </div>
      
      <div style={{  
        flex: 1,  
        overflowY: "auto",
        ...menuIcerikPadding,
      }}>
       {/* ── ANA BAŞLIKLAR — arama yokken ── */}
      {/* Cüz + Sûre çekmeceleri — başlıklar her zaman görünür */}
      <>
          {/* Cüz başlığı */}
          <button
            onClick={() => setAnaBaslik(anaBaslik === "cuz" ? null : "cuz")}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "12px 8px",
              background: "none",
              border: "none",
              borderBottom: `1px solid ${theme.border}`,
              cursor: "pointer",
              color: theme.accent,
              fontWeight: 600,
              fontSize: `${Math.round((isMobile ? 12 : 13) * barUiOlcegi)}px`,
            }}
          >
            {anaBaslik === "cuz"
              ? <ChevronDown size={Math.round((isMobile ? 18 : 21) * barUiOlcegi)} />
              : <ChevronRight size={Math.round((isMobile ? 18 : 21) * barUiOlcegi)} />}
            Cüz
          </button>

          {anaBaslik === "cuz" && (
            <div style={{
              display: "flex", alignItems: "center", gap: "8px",
              padding: "10px 8px", borderBottom: `1px solid ${theme.border}`,
            }}>
              <Search size={Math.round((isMobile ? 16 : 19) * barUiOlcegi)} color={theme.accent} />
              <input
                type="text"
                inputMode="numeric"
                placeholder="Cüz numarası..."
                value={cuzArama}
                onChange={e => setCuzArama(e.target.value.replace(/\D/g, ""))}
                style={{
                  flex: 1, background: "transparent", border: "none", outline: "none",
                  fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px`, color: theme.text,
                }}
              />
              {cuzArama && (
                <button onClick={() => setCuzArama("")} style={{ color: theme.textSecondary, display: "flex", background: "none", border: "none", cursor: "pointer" }}>
                  <X size={Math.round((isMobile ? 16 : 19) * barUiOlcegi)} />
                </button>
              )}
            </div>
          )}

          {anaBaslik === "cuz" && filtreliCuzler.map(cuz => (
            <div key={cuz.no}>
              <div style={{
                display: "flex",
                alignItems: "center",
                borderBottom: `1px solid ${theme.border}`,
                background: `${theme.accent}08`,
              }}>
                <button
                  onClick={() => setAcikCuz(acikCuz === cuz.no ? null : cuz.no)}
                  style={{
                    padding: "10px 8px 10px 16px",
                    color: theme.accent,
                    display: "flex",
                    alignItems: "center",
                    flexShrink: 0,
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  {acikCuz === cuz.no
                    ? <ChevronDown size={Math.round((isMobile ? 18 : 21) * barUiOlcegi)} />
                    : <ChevronRight size={Math.round((isMobile ? 18 : 21) * barUiOlcegi)} />}
                </button>
                <button
                  onClick={() => { donusBirak("icindekiler", cuz.baslangic); sayfayaGit(cuz.baslangic); setMenuAcik(false); setMenuArama(""); setAcikCuz(null) }}
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "10px 8px 10px 0",
                    textAlign: "left",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: theme.text,
                  }}
                >
                  <span style={{ fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px` }}>
                    {cuz.no}. Cüz
                  </span>
                  <span style={{
                    fontSize: `${Math.round((isMobile ? 8 : 9) * barUiOlcegi)}px`,
                    color: theme.textSecondary,
                    marginLeft: "auto",
                    paddingRight: "8px",
                  }}>
                    Sayfa {cuz.baslangic}
                  </span>
                </button>
              </div>

              {acikCuz === cuz.no && (
                <div style={{
                  display: "flex",
                  gap: "6px",
                  padding: "8px 12px 8px 24px",
                  background: `${theme.accent}08`,
                  borderBottom: `1px solid ${theme.border}`,
                }}>
                  {hizbSayfalari(cuz.no).map(h => (
                    <button
                      key={h.hizb}
                      onClick={() => { donusBirak("icindekiler", h.sayfa); sayfayaGit(h.sayfa); setMenuAcik(false); setMenuArama(""); setAcikCuz(null) }}
                      style={{
                        flex: 1,
                        height: "28px",
                        fontSize: `${Math.round((isMobile ? 8 : 10) * barUiOlcegi)}px`,
                        color: theme.text,
                        background: theme.background,
                        border: `1px solid ${theme.border}`,
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = `${theme.accent}20` }}
                      onMouseLeave={e => { e.currentTarget.style.background = theme.background }}
                    >
                      Hizb {h.hizb}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Sure başlığı */}
          <button
            onClick={() => setAnaBaslik(anaBaslik === "sure" ? null : "sure")}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "12px 8px",
              background: "none",
              border: "none",
              borderBottom: `1px solid ${theme.border}`,
              cursor: "pointer",
              color: theme.accent,
              fontWeight: 600,
              fontSize: `${Math.round((isMobile ? 12 : 13) * barUiOlcegi)}px`,
            }}
          >
            {anaBaslik === "sure"
              ? <ChevronDown size={Math.round((isMobile ? 18 : 21) * barUiOlcegi)} />
              : <ChevronRight size={Math.round((isMobile ? 18 : 21) * barUiOlcegi)} />}
            Sûre
          </button>
      </>

              {/* ── Sûre araması — listenin en başında */}
              {anaBaslik === "sure" && (
                <div style={{
                  display: "flex", alignItems: "center", gap: "8px",
                  padding: "10px 8px", borderBottom: `1px solid ${theme.border}`,
                }}>
                  <Search size={Math.round((isMobile ? 16 : 19) * barUiOlcegi)} color={theme.accent} />
                  <input
                    type="text"
                    placeholder="Sûre ismi..."
                    value={menuArama}
                    onChange={e => setMenuArama(e.target.value)}
                    style={{
                      flex: 1, background: "transparent", border: "none", outline: "none",
                      fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px`, color: theme.text,
                    }}
                  />
                  {menuArama && (
                    <button onClick={() => setMenuArama("")} style={{ color: theme.textSecondary, display: "flex", background: "none", border: "none", cursor: "pointer" }}>
                      <X size={Math.round((isMobile ? 16 : 19) * barUiOlcegi)} />
                    </button>
                  )}
                </div>
              )}

              {/* ── Sûre sırası: Mushaf · Nüzul · A–Z (15 Ekim 2026) */}
              {anaBaslik === "sure" && (
                <SiraSecici theme={theme} olcek={barUiOlcegi * (isMobile ? 0.95 : 1)}
                  secenekler={SURE_SIRALARI} deger={sureSira} varsayilan="mushaf" onSec={setSureSira}
                  not={sureSira === "nuzul" ? "Yaygın tertibe göre (1924 Mısır mushafı); rivayetlerde birkaç sûrede farklılık vardır." : null} />
              )}

              {/* ── Sûre Listesi */}
              {anaBaslik === "sure" && filtreliSureler.map(sure => (
                <div key={sure.id}>
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    borderBottom: `1px solid ${theme.border}` 
                  }}>
                    <button
                      onClick={() => setAcikSure(acikSure === sure.id ? null : sure.id)}
                      style={{ 
                        padding: "10px 8px", 
                        color: theme.accent, 
                        display: "flex", 
                        alignItems: "center", 
                        flexShrink: 0, 
                        background: "none", 
                        border: "none", 
                        cursor: "pointer" 
                      }}
                    >
                      {acikSure === sure.id 
                        ? <ChevronDown size={Math.round((isMobile ? 18 : 21) * barUiOlcegi)} /> 
                        : <ChevronRight size={Math.round((isMobile ? 18 : 21) * barUiOlcegi)} />
                      }
                    </button>
                    <button
                      onClick={() => sureyeGitDonuslu("icindekiler", sure.id)}
                      style={{ 
                        flex: 1, 
                        display: "flex", 
                        alignItems: "center", 
                        gap: "8px", 
                        padding: "10px 8px 10px 0", 
                        textAlign: "left", 
                        background: "none", 
                        border: "none", 
                        cursor: "pointer", 
                        color: theme.text 
                      }}
                    >
                      <span style={{ 
                        fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px`, 
                        color: theme.accent, 
                        minWidth: "20px" 
                      }}>
                        {sure.id}.
                      </span>
                      <span style={{ fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px` }}>
                        {sure.isim}
                      </span>
                      <span style={{ 
                        fontSize: `${Math.round((isMobile ? 7 : 9) * barUiOlcegi)}px`, 
                        color: theme.textSecondary, 
                        marginLeft: "auto", 
                        paddingRight: "8px" 
                      }}>
                        {sureSira === "nuzul" ? `${nuzulSirasi(sure.id)}. nüzul · ` : ""}{sure.ayetSayisi} Âyet
                      </span>
                    </button>
                  </div>
                  {acikSure === sure.id && (
                    <div style={{ 
                      background: `${theme.accent}08`, 
                      borderBottom: `1px solid ${theme.border}` 
                    }}>
                      <div style={{ 
                        padding: "8px 12px", 
                        borderBottom: `1px solid ${theme.border}` 
                      }}>
                        <div style={{
                          display: "flex", 
                          alignItems: "center", 
                          gap: "6px",
                          background: theme.background, 
                          border: `1px solid ${theme.accent}30`,
                          borderRadius: "16px", 
                          padding: "4px 10px",
                        }}>
                          <Search size={Math.round((isMobile ? 18 : 21) * barUiOlcegi)} color={theme.accent} />
                          <input
                            type="number" 
                            min="1" 
                            max={sure.ayetSayisi}
                            placeholder={`1 - ${sure.ayetSayisi}`}
                            value={ayetArama[sure.id] || ""}
                            onChange={e => setAyetArama(prev => ({ ...prev, [sure.id]: e.target.value }))}
                            onKeyDown={e => {
                              if (e.key === "Enter") {
                                const no = parseInt(ayetArama[sure.id])
                                if (no >= 1 && no <= sure.ayetSayisi) sureyeGitDonuslu("icindekiler", sure.id, no)
                              }
                            }}
                            style={{ 
                              flex: 1, 
                              background: "transparent", 
                              border: "none", 
                              outline: "none", 
                              fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px`, 
                              color: theme.text, 
                              width: "60px" 
                            }}
                          />
                          {ayetArama[sure.id] && (
                            <button
                              onClick={() => { 
                                const no = parseInt(ayetArama[sure.id]); 
                                if (no >= 1 && no <= sure.ayetSayisi) sureyeGitDonuslu("icindekiler", sure.id, no) 
                              }}
                              style={{ 
                                fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px`, 
                                color: theme.accent, 
                                background: "none", 
                                border: "none", 
                                cursor: "pointer" 
                              }}
                            >
                              Git
                            </button>
                          )}
                        </div>
                      </div>
                      <div style={{ 
                        display: "flex", 
                        flexWrap: "wrap", 
                        gap: "4px", 
                        padding: "8px 12px", 
                        maxHeight: "200px", 
                        overflowY: "auto" 
                      }}>
                        {Array.from({ length: sure.ayetSayisi }, (_, i) => i + 1).map(no => (
                          <button
                            key={no}
                            onClick={() => sureyeGitDonuslu("icindekiler", sure.id, no)}
                            style={{
                              width: "32px", 
                              height: "28px", 
                              fontSize: `${Math.round((isMobile ? 11 : 12) * barUiOlcegi)}px`,
                              color: theme.text, 
                              background: theme.background,
                              border: `1px solid ${theme.border}`, 
                              borderRadius: "4px", 
                              cursor: "pointer",
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = `${theme.accent}20` }}
                            onMouseLeave={e => { e.currentTarget.style.background = theme.background }}
                          >
                            {no}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      

      {/* Ana içerik alanı */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflowX: "hidden", overflowY: "visible", position: "relative" }}>
        {barKonum === "ust" && Bar}


        <PlayerBar
          player={player}
          sureler={sureler}
          theme={theme}
          barKonum={ortaBar ? "alt" : barKonum}
          barGorunur={barGorunur}
          barYuksekligi={barYuksekligi}
          playerBarYuksekligi={playerBarYuksekligi}
          barUiOlcegi={barUiOlcegi}
          onOlcum={setPlayerYuk}
          onOdaklan={gozlukTikla}
          odakDurum={!odakTakip ? "kapali" : odakAskida ? "askida" : "acik"}
          onDonguAyar={acDonguAyar}
          tekrarAktif={!!tekrarModu}
          onCeviri={() => setMealModu(v => !v)}
          ceviriAktif={mealModu}
          onIzleme={izlemeAcKapa}
          izlemeAktif={izlemeModu}
        />

        {/* İZLEME MODU — tam ekran; çizim görsel modunun `gorselCiz`i ile aynı */}
        <IzlemeModu
          acik={izlemeModu}
          kapat={() => setIzlemeModu(false)}
          player={player}
          icerikAl={izlemeIcerik}
          arapcaFont={aktifArapcaFont.style}
          theme={theme}
          isMobile={isMobile}
        />

        {/* MEAL PENCERESİ — oynatıcı açıkken ve meal modu seçiliyken görünür.
            Konum/genişlik ayarı kendi dişlisinde (ortak panel). */}
        <MealPopup
          acik={mealModu && player.durum !== "kapali" && !!mealPencere}
          sure={mealPencere?.sure}
          ayetNo={mealPencere?.ayetNo}
          meal={mealPencere?.meal}
          besmeleMi={mealPencere?.besmeleMi}
          theme={theme}
          isMobile={isMobile}
          altBosluk={altBarDolu}
          ustBosluk={barKonum === "ust"
            ? (barGorunur ? barYuksekligi : 0) + (player.durum !== "kapali" ? playerBarYuksekligi : 0)
            : 0}
          onOlcum={setMealOlcu}
          onKapat={() => setMealModu(false)}
        />

        {/* HIFZ PERDESİ — üretilen stil; kelimelere prop geçilmiyor */}
        {hifzCss ? <style>{hifzCss}</style> : null}

        <HifzPaneli
          acik={hifzAcik}
          kapat={hifzAcKapa}
          theme={theme}
          isMobile={isMobile}
          altBosluk={altBarDolu}
          etiket={hifzEtiket}
          kademe={hifzKademe}
          onKademe={(d) => setHifzKademe(k => (
            typeof d === "string" ? d : d > 0 ? sonrakiKademe(k) : oncekiKademe(k)
          ))}
          birim={hifzBirim}
          onBirim={setHifzBirim}
          dokunAc={hifzDokunAc}
          onDokunAc={setHifzDokunAc}
          dokunSes={hifzDokunSes}
          onDokunSes={setHifzDokunSes}
          zincir={hifzZincir}
          onZincir={setHifzZincir}
          aktifSira={hifzAdim + 1}
          toplam={hifzBirimler.length}
          // Zincirde gezinirken odak da birlikte gidiyor: perdeli bir sayfada
          // "sıradaki âyet" ekran dışında kalırsa düğme hiçbir şey yapmış gibi
          // görünüyordu.
          // Önceki/sonraki ÖĞRENME SIRASINDA (aşağıdan yukarıda sayfada yukarı doğru)
          onOnceki={() => { const n = Math.max(0, hifzAdim - 1); setHifzAktif(n); hifzOdakla(hifzYon === "asagi" ? hifzSinir - n : n) }}
          onSonraki={() => { const n = Math.min(hifzSinir, hifzAdim + 1); setHifzAktif(n); hifzOdakla(hifzYon === "asagi" ? hifzSinir - n : n) }}
          ezber={hifzEzber} onEzber={setHifzEzber}
          kismi={hifzKismi} onKismi={setHifzKismi}
          yon={hifzYon} onYon={(y) => { setHifzYon(y); setHifzAktif(0) }}
          tekrarYontem={hifzTekrarYontem} onTekrarYontem={setHifzTekrarYontem}
          bagla={hifzBagla} onBagla={setHifzBagla}
          donusBas={hifzDonus.bas}
          onDonusBas={(b) => setHifzDonus({ bas: b, sira: 0 })}
          donusYer={hifzDonusYer}
          donusToplam={hifzDonusDizi.length}
          donusSira={Math.min(hifzDonus.sira || 0, Math.max(0, hifzDonusDizi.length - 1))}
          onDonusGit={(n) => setHifzDonus(d => ({ ...d, sira: Math.max(0, Math.min(n, hifzDonusDizi.length - 1)) }))}
          kisaSureler={hifzKisaSureler}
          sureSira={hifzSureSira}
          onSureSira={setHifzSureSira}
          sureListesi={(mushafData || []).map(sr => ({
            id: sr.id, isim: sureler.find(x => x.id === sr.id)?.isim || `Sûre ${sr.id}`,
            ayetSayisi: (sr.ayetler || []).length,
          }))}
          manuel={hifzManuel}
          onManuel={(m) => {
            // Geçerli aralığa sıkıştır (âyet sayısı mushaf verisinden)
            const sr = mushafData && mushafData.find(x => x.id === m.sure)
            const n = (sr && sr.ayetler && sr.ayetler.length) || 1
            const bas = Math.max(1, Math.min(n, m.bas | 0 || 1))
            const son = Math.max(1, Math.min(n, m.son | 0 || bas))
            const yeni = { sure: m.sure, bas: Math.min(bas, son), son: Math.max(bas, son) }
            setHifzManuel(yeni); setHifzAktif(0)
            setHifzEzber("manuel")
            hifzSureGitRef.current?.(yeni.sure, yeni.bas)
          }}
          seciliSure={mevcutSureBilgisi?.id}
          onSureSec={(id) => { setHifzAktif(0); hifzSureGitRef.current?.(id, 1) }}
          onOdakla={() => hifzOdakla()}
          onPanel={() => {
            // Köprü: dönüşte bırakılan yere gelinebilsin diye konum yazılıyor.
            const b = hifzBirimler[hifzIndeks]
            try {
              localStorage.setItem(DONUS_ANAHTAR, JSON.stringify({
                sure: b ? b.sureNo : (mevcutSureBilgisi?.id || 1),
                ayet: b ? b.ayetNo : 1,
                kapsam: hifzKapsam,
              }))
            } catch { /* kota */ }
            navigate("/hifz")
          }}
          tekrarSayisi={hifzTekrar}
          onTekrarSayisi={setHifzTekrar}
          calisiyor={player.durum === "caliyor"}
          sesAcik={player.durum !== "kapali"}
          onDurdur={() => player.durdur()}
          onCal={() => {
            // Çalıyorsa duraklat, duraklamışsa devam et — düğme tek başına
            // oynat/duraklat görevi görüyor, durdurma ayrı düğmede.
            if (player.durum === "caliyor") { player.duraklat(); return }
            if (player.durum === "duraklatildi") { player.devamEt(); return }
            const hepsi = hifzBirimler.map(b => ({ sureNo: b.sureNo, ayetNo: b.ayetNo }))
            if (!hepsi.length) return
            let adimlar
            if (hifzTekrarYontem === "baglama") {
              // BAĞLAMA: zincirin bulunduğu adımdan başlar (öncekiler öğrenilmiş
              // sayılır ve birlikte okunan bloklara girer).
              adimlar = baglamaAdimlari({
                ayetler: hepsi, yon: hifzYon, tekrar: hifzTekrar,
                bag: hifzBagAyeti, bas: hifzZincir ? hifzAdim : 0,
              })
              hifzBaglamaCaliyorRef.current = true
            } else {
              // DÜZ: zincirde öğrenilenler (yöne göre), değilse hepsi — N kez
              const kume = !hifzZincir ? hepsi
                : hifzYon === "asagi" ? hepsi.slice(hifzIndeks) : hepsi.slice(0, hifzIndeks + 1)
              adimlar = duzAdimlar({ ayetler: kume, tekrar: hifzTekrar })
              hifzBaglamaCaliyorRef.current = false
            }
            const liste = adimlariListele(adimlar)
            if (!liste.length) return
            calisildi(hifzBirimler.map(b => b.anahtar))
            // Döngü YOK ki bitince dursun.
            player.listeCal(liste, false)
          }}
          ezberliMi={false}
          /* EZBERLEDİM (2 Ekim 2026 — yalnız ipucu sayacı sıfırlanıyordu; sıradaki âyete geçmesi ve sûrenin işaretlenmesi amaçlandı).
             Zincirde: o âna kadar öğrenilenler işaretlenir VE zincir sıradaki
             âyete geçer (odaklanır, ipuçları temizlenir). Son âyette basılınca
             kapsamın TAMAMI işaretlenir → sûre listesinde ✓. Tüm aralıkta:
             hepsi birden. Zaten ezberli âyetin takvimi bozulmasın diye yalnız
             eksikler işaretleniyor. */
          onEzberledim={() => {
            const kume = !hifzZincir ? hifzBirimler
              : hifzYon === "asagi" ? hifzBirimler.slice(hifzIndeks) : hifzBirimler.slice(0, hifzIndeks + 1)
            if (!kume.length) return
            // Bu adımdaki âyet her durumda (yeniden) işaretlenir; öncekiler yalnız eksikse
            const buAyet = hifzBirimler[hifzIndeks]
            ezberleEksikleri(kume.map(b => b.anahtar))
            if (buAyet) ezberlendi([buAyet.anahtar])
            setHifzEzberSurum(n => n + 1)   // sûre listesinde ✓ tazelensin
            setHifzIpucu(0)
            if (hifzZincir && hifzAdim < hifzSinir) {
              const n = hifzAdim + 1
              hifzIpuclariniSil()
              setHifzAktif(n)
              hifzOdakla(hifzYon === "asagi" ? hifzSinir - n : n)
            }
          }}
          // SÛRE LİSTESİNDEN ✓ (öneri üzerine): dokununca sûrenin bütün
          // âyetleri ezberli işaretlenir (yalnız eksikler); ✓'lıyken dokunmak
          // onay sorup işareti kaldırır (tekrar takvimi de silinir).
          onSureEzber={(id, isaretle) => {
            const sr = mushafData && mushafData.find(x => x.id === id)
            if (!sr) return
            const anahtarlar = (sr.ayetler || []).map(a => `${id}:${a.no}`)
            if (isaretle) ezberleEksikleri(anahtarlar)
            else {
              const ad = sureler.find(x => x.id === id)?.isim || `Sûre ${id}`
              if (!window.confirm(`${ad} sûresinin ezber işareti ve tekrar takvimi kaldırılsın mı?`)) return
              hifzGeriAl(anahtarlar)
            }
            setHifzEzberSurum(n => n + 1)
          }}
          onHepsiniAc={hifzIpuclariniSil}
          ipucu={hifzIpucu}
          // Hıfz ekranında uyarılar kapatıldıysa (🔕) panel rozeti de gösterilmez
          bekleyenTekrar={hifzAcik && !hifzOku().ayarlar.bildirimGizle ? bekleyenTekrarlar().length : 0}
        />
        {/* Akış modeli: tüm sayfalar normal belge akışında (SayfaBlok ile tembel içerik) */}
        <div
          ref={scrollRef}
          className={`kuran-scroll-container${hifzAcik ? ` ${PERDE_SINIF}` : ""}`}
          style={{
            /* PERDE BULANIKLIĞI — üretilen CSS bunu okuyor. Yazı boyutuna bağlı:
               sabit bir px değeri, 20 puntoda okunabilir kalırken 60 puntoda
               yalnız hafif bir titreme olurdu. Oran ölçülerek seçildi. */
            ...(hifzAcik ? { "--hifz-bulanik": `${Math.max(4, Math.round(yaziBoyutu * 0.26))}px` } : null),
            flex: 1,
            // KİTAP MODU: kaydırma kutusu yalnız gizlenir (başka hiçbir ölçüsü değişmez)
            ...(kitapModu ? { display: "none" } : null),
            overflowY: "auto",
            overflowX: "hidden",
            overflowAnchor: "auto",   // DOĞAL scroll-anchoring AÇIK: üst sayfa mount olup büyüyünce
                                      // tarayıcı görünen konumu compositor'da tutar (momentum'u kesmez).
                                      // Manuel scrollTop telafisi kaldırıldı (fling'i durduruyordu).
            paddingTop: barKonum === "ust"
              ? `${barYuksekligi + (player.durum !== "kapali" ? playerBarYuksekligi : 0) + 8}px`
              : "16px",
            paddingBottom: ortaBar ? `${Math.max(16, altBarDolu + 8)}px` : barKonum === "alt" 
              ? `${barYuksekligi + (player.durum !== "kapali" ? playerBarYuksekligi : 0) + 8}px` 
              : "16px",
            // Scrollbar YERİ HER ZAMAN AYRILIR. Daha önce genişlik 0px↔6px arası
            // değişiyordu; bu, içerik kutusunun genişliğini değiştirdiği için
            // kaydırma bitince yazılar yana kayıyordu. Artık yalnız TUTAMAĞIN RENGİ
            // solup beliriyor, ölçüler sabit kalıyor. (Kısa sayfalarda da aynı
            // hizalama olsun diye gutter "stable".)
            // Natif scrollbar gizli (aşağıdaki <style>); yerine kendi tutamağımız
            // çiziliyor. Böylece kaydırma sırasında hiçbir ölçü değişmiyor.
            cursor: kayitKonumModu ? "crosshair" : "default",
            // Akış modeli: içerik hep görünür. İlk konumlandırma boyamadan ÖNCE (useLayoutEffect)
            // yapıldığından gizleme/spinner GEREKMEZ — sıçrama zaten görünmez.
          }}
          onClick={(e) => {
            if (kayitKonumModu) {
              const el = scrollRef.current
              if (!el) return
              // Tıklanan sayfayı ve o sayfadaki oranı bul (akış: sayfaRefs)
              let hedefNo = mevcutSayfa
              const cel = e.target?.closest?.("[data-index]")
              if (cel) { const n = parseInt(cel.getAttribute("data-index")); if (n) hedefNo = n }
              const node = sayfaRefs.current[hedefNo]
              if (!node) { setKayitKonumModu(false); return }
              const nRect = node.getBoundingClientRect()
              const oran = Math.max(0, Math.min(1, (e.clientY - nRect.top) / (node.offsetHeight || 1)))
              // kayitEkle mevcutSayfa'yı kullanır → önce onu ayarla, sonra ekle
              setMevcutSayfa(hedefNo)
              setKayitKonumModu(false)
              // Ad sorulur; kayıt varsa "yeni mi, bir kaydın yerine mi?" de (YerineKoySorusu)
              setBekleyenKayit({ sayfa: hedefNo, scrollY: oran })
              return
            }
            if (window.innerWidth <= 768) return
            if (menuKapatildiRef.current) return
            if (popup || aaAcik || temaAcik || ozelTemaPanelAcik || menuAcikRef.current) return
            // Kelime / âyet no / sûre başı-play (etkileşimli öğe) tıklanınca bar durumu DEĞİŞMESİN
            if (e.target?.closest?.('button, [data-kelime="1"], [data-sure], [data-ayet], [data-sure-baslik]')) return
            if (dokunCalEtkin && e.target?.closest?.("[data-kelime]")) return
            barToggle()
          }}
          onTouchStart={(e) => {
            dokunusBasladi()
            dokunuyorRef.current = true   // parmak ekranda → üst pencere büyütme YOK
            if (oturtRef.current) { cancelAnimationFrame(oturtRef.current); oturtRef.current = null }
            // Bekleyen "durdu mu" zinciri iptal + son konum geçersiz: yeni harekete BAYAT bir
            // eşleşmeyle "durdu" kararı vererek fling'i kesmesin.
            if (durakTimerRef.current) { clearTimeout(durakTimerRef.current); durakTimerRef.current = null }
            sonScrollTopRef.current = -1
            beklenenTopRef.current = -1

            // Touch başlangıç pozisyonunu kaydet
            const touch = e.touches[0]
            if (touch) {
              touchBaslangicRef.current = {
                x: touch.clientX,
                y: touch.clientY
              }
              sonTouchYRef.current = touch.clientY
            }
            touchHareketRef.current = false
          }}
          onTouchMove={(e) => {
            // Hareket varsa işaretle
            const touch = e.touches[0]
            if (touch && touchBaslangicRef.current) {
              const deltaX = Math.abs(touch.clientX - touchBaslangicRef.current.x)
              const deltaY = Math.abs(touch.clientY - touchBaslangicRef.current.y)

              // 10px'den fazla hareket varsa kaydırma olarak kabul et
              if (deltaX > 10 || deltaY > 10) {
                touchHareketRef.current = true
              }
              // Kaydırma YÖNÜ = PARMAK yönü (programlı scroll düzeltmesi yönü kirletmesin).
              // Parmak AŞAĞI (y artar) → içerik YUKARI kayar → "up".
              const y = touch.clientY
              if (y > sonTouchYRef.current + 2) scrollYonRef.current = "up"
              else if (y < sonTouchYRef.current - 2) scrollYonRef.current = "down"
              sonTouchYRef.current = y
            }
          }}
          onTouchEnd={(e) => {
            dokunusBitti()
            dokunuyorRef.current = false   // parmak kalktı → bundan sonrası MOMENTUM: üstte mount YOK
            if (barKilitli) return
            if (otomatikKaydirma) return   // dokunuş kaydırma menüsünü açar (useOtoKaydirma), bar değişmez
            // Eğer popup veya panel açık ise işlemi engelle
            if (popup || aaAcik || temaAcik || ozelTemaPanelAcik || menuAcikRef.current) {
              return
            }
            
            // Eğer hareket varsa (kaydırma), toggle yapma
            if (touchHareketRef.current) {
              return
            }
            // Kelime / âyet no / sûre başı-play (etkileşimli öğe) tıklanınca bar durumu DEĞİŞMESİN
            if (e.target?.closest?.('button, [data-kelime="1"], [data-sure], [data-ayet], [data-sure-baslik]')) {
              return
            }
            if (dokunCalEtkin && e.target?.closest?.("[data-kelime]")) return
            // Tıklama ise bar'ı toggle et
            barToggle()
          }}
          onTouchCancel={() => { dokunuyorRef.current = false }}
          onScroll={() => {
            // Scroll'un bar'ı etkilemesini engelle
          }}
        >
          {/* NATİF SCROLLBAR TAMAMEN GİZLİ.
              Sebep: natif scrollbar'ın genişliği değiştiği anda içerik kutusu daralıp
              genişliyor, ortalanmış metin yana kayıyordu. Genişliği sabitleyip yalnız
              rengi soldurmak ise tarayıcıya bağımlı (Chrome, `scrollbar-width`/`-color`
              verildiğinde ::-webkit-scrollbar kurallarını yok sayıyor; `scrollbar-color`
              geçişleri de her yerde güvenilir boyanmıyor).
              Onun yerine AŞAĞIDA kendi tutamağımızı çiziyoruz: position:absolute olduğu
              için düzeni tanım gereği hiç etkilemez, görünürlüğü `opacity` ile
              animasyonlanır — bu her tarayıcıda aynı çalışır. */}
          <style>{`
            .kuran-scroll-container::-webkit-scrollbar { width: 0; height: 0; }
            .kuran-scroll-container { scrollbar-width: none; -ms-overflow-style: none; }
          `}</style>

          <div
            ref={sbIcerikRef}
            style={{
              position: "relative",
              maxWidth: tamGenislik ? "100%"
                : kenarBosluk ? (isMobile ? "90%" : "62%")
                : `${Math.round((isMobile ? 480 : 720) * (yaziBoyutu / 20))}px`,
              width: "100%",
              margin: "0 auto",
              padding: tamGenislik ? (isMobile ? "4px 4px" : "6px 8px") : (isMobile ? "4px 12px" : "6px 24px"),
              boxSizing: "border-box",
            }}
          >
            {!kitapModu && sayfaListesi.map((sayfa, i) => (
              <div
                key={sayfa.sayfaNo}
                ref={el => { if (el) sayfaRefs.current[sayfa.sayfaNo] = el }}
                data-index={sayfa.sayfaNo}
                style={{ position: "relative" }}
              >
                <SayfaBlok
                  minHeight={sayfaYukseklikleri[i] || (isMobile ? 500 : 700)}
                  margin={isMobile ? "4500px 0px" : "3500px 0px"}
                  gorunur0={i < 3}
                  zorla={gosterSetRef.current.has(sayfa.sayfaNo)}
                  uzak={HIZLI_YERLESIM && Math.abs(sayfa.sayfaNo - mevcutSayfa) > YAKIN_SAYFA}
                  scrollRef={scrollRef}
                  cocuk={
                    <MushafSayfa
                      sayfaNo={sayfa.sayfaNo}
                      elemanlar={sayfa.elemanlar}
                      sureler={mushafData}
                      theme={theme}
                      arapcaFont={aktifArapcaFont.style}
                      yaziBoyutu={yaziBoyutu}
                      satirAraligi={satirAraligi}
                      harfAraligi={harfAraligi}
                      player={player}
                      odakAyet={odakAyet}
                      odakSure={odakSure}
                      odakAyrac={odakAyrac}
                      aktifAyet={player.aktifAyet}
                      isMobile={isMobile}
                      cuzBaslangic={sayfaCuzBaslangic[sayfa.sayfaNo] ?? null}
                      hizbBaslangic={sayfaHizbBaslangic[sayfa.sayfaNo] ?? null}
                      onKelimeTikla={kelimeTikla}
                      onKelimeFare={kelimeFare}
                      onAyetTikla={ayetTikla}
                      onSureTikla={(sure, e) => {
                        if (kayitKonumModu) return
                        sureTikla(sure, e)
                      }}
                      kayitKonumModu={kayitKonumModu}
                      kelimeEtkilesimli={kelimeDokunAcik || hifzAcik || !!kelimeRenkSec || incelemeModu || incelemeSecim}
                      seciliKelime={kelimeRenkSec ? null : seciliKelime}
                      mealAltinda={mealAltinda}
                      kelimeVeriSurum={kelimeVeriSurum}
                      secimRengi={kelimeRenkSecimRengi}
                      sayfaKayitlari={kayitlar.filter(k => k.sayfa === sayfa.sayfaNo)}
                      onKayitTikla={(kayit) => {
                        if (window.confirm(`"${kayit.baslik}" kaydını silmek istiyor musun?`)) {
                          const yeni = kayitlar.filter(k => k.id !== kayit.id)
                          setKayitlar(yeni)
                          localStorage.setItem("vukuf-kayitlar", JSON.stringify(yeni))
                        }
                      }}
                      onYukseklikOlcum={NOOP_OLCUM}
                    />
                  }
                />
              </div>
            ))}
          </div>
        </div>

        {/* ── KİTAP MODU (5 Kasım 2026) — sayfa sayfa, sola doğru ilerler ── */}
        {kitapModu && sayfaListesi.length > 0 && (
          <SayfaKitabi
            className={hifzAcik ? PERDE_SINIF : undefined}
            style={hifzAcik ? { "--hifz-bulanik": `${Math.max(4, Math.round(yaziBoyutu * 0.26))}px` } : undefined}
            toplam={toplamSayfa || sayfaListesi.length}
            sayfa={mevcutSayfa}
            onSayfa={(no) => { kitapElleRef.current = Date.now(); setPopup(null); setMevcutSayfa(no) }}
            onCift={(c) => { kitapCiftRef.current = c; setKitapCift(c) }}
            yon="rtl"
            theme={theme}
            olcekAnahtar={`${yaziBoyutu}|${satirAraligi}|${harfAraligi}|${aktifArapcaFont.style}`}
            etkilesimli={dokunCalEtkin ? "[data-kelime]" : ""}
            ustPay={kitapUstPay}
            altPay={kitapAltPay}
            onOrtaDokunus={() => {
              if (ortaBar) return   // menü modunda menüyü OrtaMenu açar (yalnız düz dokunuşta)
              if (barKilitli || menuKapatildiRef.current) return
              if (popup || aaAcik || temaAcik || ozelTemaPanelAcik || menuAcikRef.current) return
              barToggle()
            }}
            onSayfaTikla={(no, oran) => {
              if (!kayitKonumModu) return false
              // Kayıt koyma: kaydırmalı düzendeki tıklamayla aynı kayıt (sayfa + sayfa içi oran)
              setMevcutSayfa(no)
              setKayitKonumModu(false)
              setBekleyenKayit({ sayfa: no, scrollY: oran })
              return true
            }}
            sayfaCiz={(no, { w, h, taraf }) => {
              const sf = sayfaMap.get(no)
              if (!sf) return null
              const bilgi = kitapSayfaBilgi.get(no) || {}
              return (
                <MushafCercevesi theme={theme} w={w} h={h} sayfaNo={no} sureAdi={bilgi.sure} cuzNo={bilgi.cuz} taraf={taraf}>
                  {(gw, gh) => (
                    <SayfaSigdir w={gw} h={gh} minOlcek={0.5} carpan={Math.max(0.85, Math.min(1.45, yaziBoyutu / 20))} yenile={`${no}|${yaziBoyutu}|${satirAraligi}|${harfAraligi}|${aktifArapcaFont.style}`}>
                      <MushafSayfa
                        sayfaNo={no}
                        elemanlar={sf}
                        sureler={mushafData}
                        theme={theme}
                        arapcaFont={aktifArapcaFont.style}
                        yaziBoyutu={yaziBoyutu}
                        satirAraligi={satirAraligi}
                        harfAraligi={harfAraligi}
                        player={player}
                        odakAyet={odakAyet}
                        odakSure={odakSure}
                        odakAyrac={odakAyrac}
                        aktifAyet={player.aktifAyet}
                        isMobile={isMobile}
                        kitapModu
                        ayracSol={taraf === "sol"}
                        cuzBaslangic={sayfaCuzBaslangic[no] ?? null}
                        hizbBaslangic={sayfaHizbBaslangic[no] ?? null}
                        onKelimeTikla={kelimeTikla}
                        onKelimeFare={kelimeFare}
                        onAyetTikla={ayetTikla}
                        onSureTikla={(sure, e) => { if (kayitKonumModu) return; sureTikla(sure, e) }}
                        kayitKonumModu={kayitKonumModu}
                        kelimeEtkilesimli={kelimeDokunAcik || hifzAcik || !!kelimeRenkSec || incelemeModu || incelemeSecim}
                        seciliKelime={kelimeRenkSec ? null : seciliKelime}
                      mealAltinda={mealAltinda}
                      kelimeVeriSurum={kelimeVeriSurum}
                      secimRengi={kelimeRenkSecimRengi}
                        sayfaKayitlari={kayitlar.filter(k => k.sayfa === no)}
                        onKayitTikla={(kayit) => {
                          if (window.confirm(`"${kayit.baslik}" kaydını silmek istiyor musun?`)) {
                            const yeni = kayitlar.filter(k => k.id !== kayit.id)
                            setKayitlar(yeni)
                            localStorage.setItem("vukuf-kayitlar", JSON.stringify(yeni))
                          }
                        }}
                        onYukseklikOlcum={NOOP_OLCUM}
                      />
                    </SayfaSigdir>
                  )}
                </MushafCercevesi>
              )
            }}
          />
        )}

        {/* ── KAPLAMA SCROLLBAR ──
            Kaydırma kutusunun ÜSTÜNDE, position:absolute ile duruyor; bu yüzden
            hiçbir öğenin genişliğini/konumunu değiştirmiyor. Görünürlüğü `opacity`
            ile soluyor (natif scrollbar'ın aksine her tarayıcıda aynı davranır).
            Yüksekliği/konumu React state'i değil, doğrudan DOM yazımıyla güncelleniyor. */}
        <div
          ref={sbTutamakRef}
          onPointerDown={(e) => {
            const el = scrollRef.current
            if (!el) return
            e.preventDefault()
            e.stopPropagation()
            const gorunen = el.clientHeight
            const boy = e.currentTarget.offsetHeight || 40
            sbSurukleRef.current = {
              basY: e.clientY,
              basScroll: el.scrollTop,
              // 1px tutamak hareketi kaç px içerik demek
              carpan: (el.scrollHeight - gorunen) / Math.max(1, gorunen - boy),
            }
            try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* yoksay */ }
            scrollbarGoster()
          }}
          onPointerMove={(e) => {
            const s = sbSurukleRef.current
            const el = scrollRef.current
            if (!s || !el) return
            el.scrollTop = s.basScroll + (e.clientY - s.basY) * s.carpan
          }}
          onPointerUp={(e) => {
            sbSurukleRef.current = null
            try { e.currentTarget.releasePointerCapture(e.pointerId) } catch { /* yoksay */ }
            scrollbarGoster()   // sürükleme bitti → 2 sn sonra sönme sayacı yeniden başlasın
          }}
          onPointerCancel={() => { sbSurukleRef.current = null }}
          style={{
            position: "absolute",
            // DİKKAT: `top`, `height` ve `transform` BİLEREK burada yok — onları
            // sbTutamakYerlestir doğrudan DOM'a yazıyor. Buraya da yazılsalardı
            // React her yeniden render'da kendi değerini geri koyup tutamağı sıfırlardı.
            // Ölçüm yapılana kadar yükseklik doğal olarak 0'dır → görünmez.
            right: "3px",
            width: "6px",
            borderRadius: "10px",
            background: `${theme.accent}70`,
            opacity: scrollbarGorunur ? 1 : 0,
            transition: "opacity 0.3s ease",
            // Sönükken tıklamaları yutmasın; görünürken sürüklenebilsin.
            pointerEvents: scrollbarGorunur && !isMobile ? "auto" : "none",
            cursor: "grab",
            touchAction: "none",
            zIndex: 60,
            willChange: "transform",
          }}
        />

        {/* ── BUTON SIRALAMASI PANELİ: sürükle-bırak + sol/sağ yaslama + canlı önizleme ── */}
        {siraAcik && (
          <div
            onClick={() => setSiraAcik(false)}
            style={{
              position: "fixed", inset: 0, zIndex: 400, background: "rgba(0,0,0,0.45)",
              display: "flex", alignItems: "center", justifyContent: "center",
              // Çentik payı: ortalanan panel kısa/uzun ekranda saatin altına girmesin
              padding: "calc(env(safe-area-inset-top) + 16px) 16px calc(env(safe-area-inset-bottom) + 16px)",
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%", maxWidth: isMobile ? "340px" : "410px",
                maxHeight: "100%", display: "flex", flexDirection: "column",
                background: theme.background, border: `1px solid ${theme.border}`,
                borderRadius: "14px", boxShadow: "0 12px 40px rgba(0,0,0,0.35)", overflow: "hidden",
              }}
            >
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "12px 14px", borderBottom: `1px solid ${theme.border}`,
              }}>
                <span style={{ display: "flex", alignItems: "center", gap: "7px", color: theme.text, fontSize: isMobile ? "14px" : "15px", fontWeight: 600 }}>
                  <GripVertical size={16} color={theme.accent} /> Buton Sıralaması
                </span>
                <button onClick={() => setSiraAcik(false)} style={{
                  background: "transparent", border: "none", color: theme.textSecondary,
                  cursor: "pointer", padding: "4px", display: "flex",
                }} aria-label="Kapat"><X size={17} /></button>
              </div>

              {/* Canlı önizleme — taslak sıra + sol/sağ yaslama; kapalı butonlar soluk */}
              <div style={{ padding: "10px 14px 8px", borderBottom: `1px solid ${theme.border}` }}>
                <div style={{ fontSize: "10px", letterSpacing: "1px", textTransform: "uppercase", color: theme.textSecondary, opacity: 0.7, marginBottom: "6px" }}>Önizleme</div>
                <div style={{
                  display: "flex", alignItems: "center", gap: "6px",
                  padding: "7px 8px", borderRadius: "9px",
                  background: `${theme.accent}0d`, border: `1px solid ${theme.border}`,
                }}>
                  <ArrowLeft size={15} color={theme.textSecondary} style={{ opacity: 0.5 }} />
                  {["sol", "sag"].map(taraf => (
                    <span key={taraf} style={{
                      display: "flex", alignItems: "center", gap: "6px",
                      ...(taraf === "sag" ? { marginLeft: "auto" } : {}),
                    }}>
                      {siraTaslak.filter(k => (tarafTaslak[k] || "sol") === taraf).map(k => {
                        const o = SIRA_BILGI[k]; if (!o) return null
                        const I = o.Ikon
                        return <I key={k} size={15} color={theme.accent} style={{ opacity: butonAcikMi(k) ? 1 : 0.22 }} />
                      })}
                    </span>
                  ))}
                  <Settings size={15} color={theme.textSecondary} style={{ opacity: 0.5 }} />
                </div>
                <div style={{ fontSize: "10px", color: theme.textSecondary, opacity: 0.65, marginTop: "5px" }}>
                  Soluk simgeler kapalı butonlardır.
                </div>
              </div>

              {/* Sürüklenebilir liste */}
              <div data-panel-surukle="1" style={{ overflowY: "auto", overscrollBehavior: "contain", padding: "10px 14px", flex: 1 }}>
                <DndContext
                  sensors={siraSensors}
                  collisionDetection={closestCenter}
                  onDragEnd={({ active, over }) => {
                    if (over && active.id !== over.id) {
                      setSiraTaslak(prev => arrayMove(prev, prev.indexOf(active.id), prev.indexOf(over.id)))
                    }
                  }}
                >
                  <SortableContext items={siraTaslak} strategy={verticalListSortingStrategy}>
                    {siraTaslak.map(k => (
                      <SiraSatiri
                        key={k}
                        k={k}
                        taraf={tarafTaslak[k] || "sol"}
                        onTaraf={(key, deger) => setTarafTaslak(prev => ({ ...prev, [key]: deger }))}
                        theme={theme}
                        isMobile={isMobile}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
              </div>

              {/* Sıfırla (çift onay) / Kaydet */}
              <div style={{ padding: "10px 14px", borderTop: `1px solid ${theme.border}`, display: "flex", gap: "8px" }}>
                <button
                  onClick={() => {
                    if (!sifirlaOnay) { setSifirlaOnay(true); return }
                    setSiraTaslak(VARSAYILAN_SIRA); setTarafTaslak(VARSAYILAN_TARAF); setSifirlaOnay(false)
                  }}
                  style={{
                    flex: 1, padding: "10px 8px", borderRadius: "9px", cursor: "pointer",
                    border: `1px solid ${sifirlaOnay ? "#c0392b" : theme.border}`,
                    background: sifirlaOnay ? "#c0392b12" : "transparent",
                    color: sifirlaOnay ? "#c0392b" : theme.textSecondary,
                    fontSize: isMobile ? "12px" : "13px", fontWeight: 600,
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "5px",
                  }}
                >
                  <RotateCcw size={14} />
                  {sifirlaOnay ? "Emin misin?" : "Sıfırla"}
                </button>
                <button
                  onClick={siraKaydet}
                  style={{
                    flex: 1, padding: "10px 8px", borderRadius: "9px", border: "none",
                    background: theme.accent, color: "#fff", cursor: "pointer",
                    fontSize: isMobile ? "12px" : "13px", fontWeight: 600,
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "5px",
                  }}
                >
                  <Save size={14} /> Kaydet
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── BİLGİ PANELİ: vakıf (durak) işaretleri + tecvid/kıraat simgeleri ──
            Kapanış: Tamam · çarpı · panel dışına tıklama. */}
        {bilgiAcik && (
          <div
            onClick={() => setBilgiAcik(false)}
            style={{
              position: "fixed", inset: 0, zIndex: 400,
              background: "rgba(0,0,0,0.45)",
              display: "flex", alignItems: "center", justifyContent: "center",
              padding: "calc(env(safe-area-inset-top) + 16px) 16px calc(env(safe-area-inset-bottom) + 16px)",
              animation: "vukufBilgiFade 0.18s ease",
            }}
          >
            <style>{`@keyframes vukufBilgiFade{from{opacity:0}to{opacity:1}}`}</style>
            <div
              className="vukuf-panel"
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%", maxWidth: isMobile ? "340px" : "420px",
                maxHeight: "100%", display: "flex", flexDirection: "column",
                background: theme.background,
                border: `1px solid ${theme.border}`,
                borderRadius: "14px",
                boxShadow: "0 12px 40px rgba(0,0,0,0.35)",
                overflow: "hidden",
              }}
            >
              {/* Başlık */}
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "12px 14px", borderBottom: `1px solid ${theme.border}`,
              }}>
                <span style={{ display: "flex", alignItems: "center", gap: "7px", color: theme.text, fontSize: isMobile ? "14px" : "15px", fontWeight: 600 }}>
                  <Gem size={16} color={theme.accent} /> İşaretler ve Tecvid
                </span>
                <button onClick={() => setBilgiAcik(false)} style={{
                  background: "transparent", border: "none", color: theme.textSecondary,
                  cursor: "pointer", padding: "4px", display: "flex", alignItems: "center",
                }} aria-label="Kapat"><X size={17} /></button>
              </div>

              {/* İçerik */}
              <div style={{ overflowY: "auto", padding: "12px 14px", flex: 1 }}>
                {/* Renkli tecvid — ayrı bölüm, ana anahtarı başta kapalı (7 Kasım 2026) */}
                <RenkliTecvidBolumu theme={theme} isMobile={isMobile} arapcaFont={aktifArapcaFont.style} />
                {BILGI_BOLUMLERI.map(bolum => (
                  <div key={bolum.baslik} style={{ marginBottom: "14px" }}>
                    <div style={{
                      fontSize: isMobile ? "10px" : "11px", letterSpacing: "1px",
                      textTransform: "uppercase", color: theme.textSecondary,
                      opacity: 0.75, marginBottom: "7px",
                    }}>{bolum.baslik}</div>
                    {bolum.satirlar.map(s => (
                      <div key={s.ad} style={{
                        display: "flex", alignItems: "center", gap: "10px",
                        padding: "6px 0", borderBottom: `1px solid ${theme.border}22`,
                      }}>
                        <span style={{
                          minWidth: "34px", textAlign: "center", flexShrink: 0,
                          fontFamily: "'Scheherazade New', serif",
                          fontSize: isMobile ? "17px" : "19px", fontWeight: 700,
                          color: s.renk, lineHeight: 1.25,
                          display: "inline-flex", flexDirection: "column",
                          alignItems: "center", gap: "2px",
                        }}>
                          {s.secde ? (
                            /* Mushaftaki secde rozetinin aynısı (bkz. SecdeKenar) */
                            <>
                              <svg width="17" height="17" viewBox="0 0 24 24">
                                <path
                                  d="M12 2 L14.5 8.5 L21.5 8.5 L16 13 L18.5 20 L12 16 L5.5 20 L8 13 L2.5 8.5 L9.5 8.5 Z"
                                  fill="none" stroke="#2e7d4f" strokeWidth="1.5" strokeLinejoin="round"
                                />
                                <circle cx="12" cy="11" r="2.5" fill="#2e7d4f" />
                              </svg>
                              <span style={{ fontSize: "8px", color: "#2e7d4f", lineHeight: 1, fontFamily: aktifArapcaFont.style }}>سَجْدَة</span>
                            </>
                          ) : s.rozet ? (
                            /* Sayfadaki âyet sonu rozetinin aynısı */
                            <AyetRozeti theme={theme} sayi={1} size={20} ac={theme.ayetNoRengi || theme.accent} />
                          ) : s.blok ? (
                            /* Sayfa içindeki cüz/hizb işaretinin aynısı: "الجزء" veya "الحزب"
                               + rakam yeri BOŞ (gerçek sayfada oraya numara gelir). */
                            <span style={{
                              display: "inline-flex", alignItems: "center", gap: "3px",
                              fontFamily: aktifArapcaFont.style, direction: "rtl", whiteSpace: "nowrap",
                            }}>
                              <span style={{ color: theme.accent, fontSize: isMobile ? "15px" : "17px", lineHeight: 1.1 }}>{s.blok}</span>
                              <span style={{
                                display: "inline-block", width: "12px", height: "12px",
                                border: `1.5px dashed ${theme.ayetNoRengi || theme.accent}`,
                                borderRadius: "3px",
                              }} />
                            </span>
                          ) : s.sembol}
                        </span>
                        <span style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ display: "block", color: theme.text, fontSize: isMobile ? "12px" : "13px", fontWeight: 600 }}>{s.ad}</span>
                          <span style={{ display: "block", color: theme.textSecondary, fontSize: isMobile ? "11px" : "12px", lineHeight: 1.4 }}>{s.aciklama}</span>
                          {(s.kod != null || s.ornek) && (
                            <OrnekAyetler
                              bulgu={s.kod != null ? isaretOrnekleri?.get(s.kod) : null}
                              yedek={s.ornek}
                              theme={theme}
                              isMobile={isMobile}
                              arapcaFont={aktifArapcaFont.style}
                              sureAdi={sureAdiVer}
                              git={(sureId, ayetNo) => { setBilgiAcik(false); sureyeGitDonuslu("ornek", sureId, ayetNo) }}
                            />
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {/* Tamam */}
              <div style={{ padding: "10px 14px", borderTop: `1px solid ${theme.border}` }}>
                <OneriDugmesi tur="birincil" theme={theme} onClick={() => setBilgiAcik(false)} style={{ width: "100%" }}>Tamam</OneriDugmesi>
              </div>
            </div>
          </div>
        )}

        {/* ÜST SOLMA PERDESİ — ayarlar dosyanın başındaki PERDE_* sabitlerinde.
            NİÇİN MASKE, GRADYAN DEĞİL: perde arka plan renginden saydama geçmeli.
            Rengi gradyana yazmak için renge alfa eklemek gerekir; tema rengi 3 haneli
            hex ya da rgb() olursa o hesap sessizce bozulur. Onun yerine perde DÜZ arka
            plan rengi, solma da perdenin KENDİ maskesiyle yapılıyor → renk biçimi ne
            olursa olsun çalışır.
            MASKE KABA DEĞİL PERDEYE: kaydırma kabının üstüne maske koymak uzun
            sayfalarda fazladan birleştirme katmanı doğurup kaydırmayı yorar; burada
            maskelenen, sabit duran küçük bir kutu.
            ── BAR ÜSTTEYKEN PERDE ÇİZİLMİYOR (bar üstteyken perde gereksiz).
            Zaten gereksizdi: bar `position:fixed; top:0` ve `background: theme.surface`
            ile durum çubuğu bölgesini tamamen opak kaplıyor; perde onun ALTINDA kalıyor,
            yumuşatacak kesik satır orada yok.

            ── ÇENTİK PAYI ÇIKARILDI — "PERDE AYARINI 0 YAPTIM, DEĞİŞMEDİ"İN SEBEBİ BUYDU.
            v162'de yüksekliğe `+ env(safe-area-inset-top)` eklenmişti; o sırada içerik
            HÂLÂ durum çubuğunun altından başlıyordu, yani perde çentik bölgesine hiç
            ulaşmıyordu ve o ek pay doğruydu. Manifest'ten `theme_color` kalkıp
            `black-translucent` gerçekten devreye girince içeriğin üstü zaten y=0'a,
            yani ekranın gerçek tepesine taşındı — ek pay ÇİFT SAYIM oldu:
                34px (bir satır) + 59px (çentik) = 93px'lik bant
            Üstelik `Math.max(24, …)` tabanı yüzünden PERDE_YUKSEKLIK 0 yapılsa bile
            bant 24 + 59 = 83px kalıyordu; 93 → 83, %11'lik fark. PERDE_YUKSEKLIK 0 yapılınca bir şey değişmemesinin sebebi buydu —
            manifest'le ilgisi yok, ayar zaten bağlı değildi.
            Şimdi bant yalnız satır payı kadar (~34px) ve PERDE_YUKSEKLIK 0 = perde yok. */}
        {perdeVar && (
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

        {/* GERİ DÖN — dönüş noktaları (solda; sağdaki "Aramaya dön" ile çakışmaz).
            Hıfz şeridi alttayken onun üstüne binmesin diye hıfzda gizli (liste durur). */}
        {donusAcik && !hifzAcik && (
          <DonusDugmesi
            theme={theme}
            noktalar={donusNoktalari}
            altta={barKonum !== "ust"}
            // Dolu alanlar: bar + oynatıcı (hap onların üstünde/altında kalır, onları örtmez)
            altPay={hapAltPay}
            ustPay={hapUstPay}
            onGit={donuseGit}
            onTemizle={() => setDonusNoktalari(noktalariTemizle("kuran"))}
          />
        )}

        {/* KÖPRÜ — başka ekrana dönüş (4 Ekim 2026: "Geri dön" hapıyla aynı
            çerçeveli görünüm, SAĞDA). Tıklama davranışı değişmedi. */}
        {donusTip && (
          <KopruDugmesi
            theme={theme}
            altta={barKonum !== "ust"}
            // "Geri dön" hapı da görünüyorsa bir sıra yukarıda (dar ekranda yan yana sığmıyorlar)
            altPay={hapAltPay}
            ustPay={hapUstPay}
            ustuste={donusAcik && !hifzAcik && donusNoktalari.length > 0}
            ikon={donusTip === "paylasim" ? Library : donusTip === "okuma" ? BookOpen : donusTip === "tefeul" ? Shuffle : donusTip === "gecmis" ? History : donusTip === "kayitlar" ? Bookmark : donusTip === "takip" ? ListChecks : Search}
            baslik={donusTip === "paylasim" ? "Ana sayfaya dön" : donusTip === "okuma" ? "Okumaya dön" : donusTip === "tefeul" ? "Tefeüle dön" : donusTip === "gecmis" ? "Geçmiş'e dön" : donusTip === "kayitlar" ? "Kayıtlar'a dön" : donusTip === "takip" ? "Hatim takibine dön" : "Aramaya dön"}
            alt={donusTip === "paylasim" ? "Kitaplığa" : donusTip === "okuma" ? (donusAd || "Kitaptaki yerinize") : donusTip === "tefeul" ? "Tefeül ekranına" : donusTip === "gecmis" ? "Geçmiş listesine" : donusTip === "kayitlar" ? "Kayıt listesine" : donusTip === "takip" ? "Ekstralar" : "Arama sonuçlarına"}
            onGit={() => {
              if (donusTip === "paylasim") { navigate("/"); return }
              if (donusTip === "takip") { navigate("/ekstralar"); return }
              if (donusTip === "okuma") { navigate(donusYol || "/"); return }
              if (donusTip === "gecmis") { navigate("/gecmis"); return }
              if (donusTip === "kayitlar") { navigate("/kayitlar"); return }
              try { localStorage.setItem(`vukuf-${donusTip}-devam`, "1") } catch {}
              // Tefeül: hangi tefeülden gelindiyse oraya (Söz Tefeülü'ndeki Kur'ân kartı → /tefeul)
              let tefeulYolu = "/okuma-tefeul"
              try { tefeulYolu = localStorage.getItem("vukuf-tefeul-yol") || tefeulYolu } catch { /* yoksay */ }
              navigate(donusTip === "tefeul" ? tefeulYolu : "/arama")
            }}
            onKapat={() => setDonusTip("")}
          />
        )}
      </div>
    </div>
  )
}

// Yazı paneli sekmeleri (20 Aralık 2026: Arayüz eklendi; içerik sağa/sola çevrilebilir)
const AA_SEKMELERI = [
  { id: "boyut", etiket: "Boyut · Aralık", Ikon: Type },
  { id: "font", etiket: "Yazı tipi", Ikon: Feather },
  { id: "sayfa", etiket: "Sayfa", Ikon: UnfoldHorizontal },
  { id: "renk", etiket: "Renklendirme", Ikon: Palette },
  { id: "arayuz", etiket: "Arayüz", Ikon: Scaling },
]
