/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — EKSTRALAR → KUR'AN DİNLE KARTI
   src/components/KuranDinleKarti.jsx

   11 Kasım 2026 — kârinin hangi biçimde (cüz / sûre / âyet) kaydı varsa o seçenek açık, olmayanlar koyu belirteçle kapalı görünür; otomatik kapanma burada da düğmeyle.
   • Kâri seçilir → Cüz / Sûre / Âyet seçeneklerinden o kârinin kaydı olanlar açık,
     olmayanlar çizgili koyu belirteçle kapalı. Kayıtta eksik olan tek tek cüz/sûreler
     de aynı belirteçle kapalı (ör. bir arşiv kaydında bulunmayan sûre).
   • Parçaya dokunulunca çalar; çalan parçaya yeniden dokunulunca duraklar/sürer.
   • Sürekli çalma (anahtar): parça bitince sıradaki. Otomatik kapanma (anahtar + süre).
   • Kaldığınız yer: son dinlenen parça (uzun kayıtlarda dakikasıyla) — "Devam" ile sürer.
     Önceki oturumlar "Son dinlenenler" çekmecesinde; saklanabilir ya da silinebilir.
   Ses uygulama kökünde (data/kuranDinle.jsx); sayfadan çıkınca küçük hap görünür.
   ═══════════════════════════════════════════════════════════════════════════ */

import OneriDugmesi from "./OneriDugmesi"
import SecimSusu, { secimCerceve } from "./SecimSusu"
import { DalSarma, HizbYildizi } from "./HoverSus"
import { isValidElement, useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Headphones, Play, Pause, X, Loader2, ExternalLink, Repeat, RotateCcw, History, Search, Pencil, Check, Eye, EyeOff, Plus, ChevronLeft, Share2, ListMusic, ListPlus, Shuffle, Trash2, GripHorizontal, Mic, BookOpen, Hourglass, Settings2, Bookmark } from "lucide-react"
import { DndContext, closestCenter, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors } from "@dnd-kit/core"
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, rectSortingStrategy, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Kart, useBolum, dugmeStil } from "./EkstraKart"
import IosSwitch from "./IosSwitch"
import OtomatikDurdurmaSecici from "./OtomatikDurdurmaSecici"
import { sureAdi, SURE_ADLARI } from "../data/sureAdlari"
import {
  useKuranDinle, KARILER, TURLER, AYET_SAYILARI, kariBul, kaynakBilgisi, parcaAdi,
  useParcaListesi, useDinleZamani, sureYazisi,
  useDinleGecmisi, gecmisSil, gecmisTemizle, useSaklananlar, saklananEkle, saklananSil,
  useEkKariler, ekKariEkle, ekKariSil, way2Dizin, way2Ara, rivayetAdi, sureAra,
  useKariDuzen, kariDuzenYaz, kariGizleDegis, kariSirala,
  useCalmaListesi, calmaListesiYaz, listeSirasi, listeIlki,
} from "../data/kuranDinle"
import PaylasimPenceresi from "./PaylasimPenceresi"
import { OncekiSimgesi, SonrakiSimgesi, OnSaniyeSimgesi, DurdurSimgesi, AmblemDugmesi } from "./CerceveliSimge"
import { DINLE_PAYLASIM_ANAHTAR } from "../data/paylasim"
import { useMediaQuery } from "../data/hooks/useMediaQuery"
// Çalar paneli küçük hapla aynı görünüm (12 Kasım 2026): rahle amblemi + yuvarlak düğmeler
import { DinleAmblemi, DINLE_HAP_CSS, useHapIlerleme, hapIlerlemeYaz } from "./MiniKuranDinle"
import EkstraSesDugmesi from "./EkstraSesDugmesi"
import CekmeceOku from "./CekmeceOku"
import DalCerceve from "./DalCerceve"
import MiniDalCerceve from "./MiniDalCerceve"
import { karis } from "../data/okunanDal"
import { sivSil, kaydirSil, geriAlGoster } from "../data/sivSilme"

const KARI_ANAHTAR = "vukuf-kuran-dinle-kari"
const TUR_ANAHTAR = "vukuf-kuran-dinle-tur"           // { kariId: "cuz" | "sure" | "ayet" }
const oku = (k, v) => { try { const x = JSON.parse(localStorage.getItem(k) || "null"); return x ?? v } catch { return v } }
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* yoksay */ } }

// Mevcut olmayan seçenekler için koyu, çizgili belirteç
const kapaliZemin = (theme) =>
  `repeating-linear-gradient(135deg, ${theme.text}45 0 5px, ${theme.text}26 5px 10px)`

const besmeleli = (s) => s !== 1 && s !== 9

/* ÇALAR EKLERİ (15 Kasım 2026) — ek düğmeler bir okla açılıp kapanır: 10 sn ileri/geri ve paylaş. Ses düğmesi de
   buraya alındı (ana satır sadeleşsin). Kendi bileşeni: zaman her saniye değiştiği için yalnız
   bu küçük satır yeniden çizilir. */
function CalarEkleri({ theme, dinle, stil, onPaylas }) {
  const z = useDinleZamani()
  const atla10 = (y) => dinle.sar(Math.max(0, (z.su || 0) + y * 10))
  const onluk = (yon, etiket, tikla) => (
    <button onClick={tikla} aria-label={etiket} title={etiket} style={stil}>
      <OnSaniyeSimgesi yon={yon} ac={theme.accent} />
    </button>
  )
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", padding: "0 4px" }}>
      {onluk(-1, "10 saniye geri", () => atla10(-1))}
      {onluk(1, "10 saniye ileri", () => atla10(1))}
      <EkstraSesDugmesi theme={theme} stil={stil} cerceve="yildiz" />
      <button onClick={() => onPaylas(Math.floor(z.su || 0))} aria-label="Paylaş" title="Paylaş" style={stil}><Share2 size={15} /></button>
    </div>
  )
}

function Ilerleme({ theme, dinle }) {
  const z = useDinleZamani()
  const [suruk, setSuruk] = useState(null)
  const su = suruk ?? z.su
  const toplam = z.toplam || 0
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <span style={{ fontSize: "11px", color: theme.textSecondary, minWidth: "38px", fontVariantNumeric: "tabular-nums" }}>{sureYazisi(su)}</span>
      <input type="range" min="0" max={toplam || 1} step="1" value={Math.min(su, toplam || 1)} disabled={!toplam}
        aria-label="Konum"
        onChange={(e) => setSuruk(+e.target.value)}
        onPointerUp={() => { if (suruk != null) { dinle.sar(suruk); setSuruk(null) } }}
        onKeyUp={() => { if (suruk != null) { dinle.sar(suruk); setSuruk(null) } }}
        onBlur={() => { if (suruk != null) { dinle.sar(suruk); setSuruk(null) } }}
        style={{ flex: 1, minWidth: 0, accentColor: theme.accent }} />
      <span style={{ fontSize: "11px", color: theme.textSecondary, minWidth: "38px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{toplam ? sureYazisi(toplam) : "–:––"}</span>
    </div>
  )
}

/* ÇALMA LİSTESİ ÇİPİ (16 Kasım 2026) — parçalar sürüklenerek sıralanır. Çipin kendisi sürüklenir (dokunmatikte kısa basılı tutup); × listeden çıkarır. */
// "Bugün 14:20" / "Dün 09:05" / "3 gün önce" / "12 Kasım"
function neZaman(t) {
  if (!t) return ""
  const d = new Date(t), b = new Date()
  const gun = Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5)
  const saat = d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })
  return gun <= 0 ? `Bugün ${saat}` : gun === 1 ? `Dün ${saat}` : gun < 7 ? `${gun} gün önce` : d.toLocaleDateString("tr-TR", { day: "numeric", month: "long" })
}
const gecmisKonumu = (g) => [parcaAdi(g.tur, g.parca, g.ayet), g.bitti ? "dinlendi" : g.zaman > 0 ? sureYazisi(g.zaman) : ""].filter(Boolean).join(" · ")

/* SAKLAMA SEÇİMİ (14 Aralık 2026): saklanırken kaydın kaldığı yerden mi, bölüm (cüz/sûre) başından mı
   başlayacağı sorulur. Tek seçenek varsa (bitmiş ya da hiç ilerlememiş kayıt) sormadan saklanır. */
const bolumAdi = (g) => (g.tur === "ayet" ? `${sureAdi(g.parca)} Sûresi` : parcaAdi(g.tur, g.parca))
const ilerlemisMi = (g) => !g.bitti && ((g.zaman || 0) > 0 || (g.tur === "ayet" && (g.ayet || 0) > 1))
function saklaIste(g, setSecim) {
  if (ilerlemisMi(g)) setSecim(g)
  else saklananEkle(g, true)
}
function SaklaSecimi({ g, theme, kapat }) {
  const ac = theme.accent
  const sec = (bas) => { saklananEkle(g, bas); kapat() }
  const dugme = (vurgu) => ({
    flex: "1 1 140px", minWidth: 0, padding: "7px 10px", borderRadius: "10px", cursor: "pointer", fontFamily: "inherit",
    fontSize: "12px", lineHeight: 1.3, textAlign: "center",
    border: `1px solid ${vurgu ? ac : theme.border}`, background: vurgu ? `${ac}14` : "transparent", color: vurgu ? ac : theme.text,
  })
  return (
    <div role="group" aria-label="Nereden saklansın" style={{ padding: "8px 0 4px", display: "flex", flexDirection: "column", gap: "6px" }}>
      <span style={{ fontSize: "11.5px", color: theme.textSecondary }}>Kayıt nereden başlasın?</span>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
        <button onClick={() => sec(false)} style={dugme(true)}>Kaldığım yerden<br /><span style={{ fontSize: "10.5px", opacity: 0.8 }}>{gecmisKonumu(g)}</span></button>
        <button onClick={() => sec(true)} style={dugme(false)}>{bolumAdi(g)}<br /><span style={{ fontSize: "10.5px", opacity: 0.8 }}>başından</span></button>
      </div>
      <button onClick={kapat} style={{ alignSelf: "center", background: "none", border: "none", color: theme.textSecondary, fontSize: "11.5px", cursor: "pointer", fontFamily: "inherit", padding: "2px 8px" }}>Vazgeç</button>
    </div>
  )
}
const sakliKonumu = (s) => (s.bas ? `${bolumAdi(s)} · baştan` : [parcaAdi(s.tur, s.parca, s.ayet), s.zaman > 0 ? sureYazisi(s.zaman) : ""].filter(Boolean).join(" · "))

/* SON DİNLENENLER çekmecesi: saklananlar üstte (sabit yer işaretleri; dokununca o yerden başlar,
   listede kalır); altında oturumlar — satırdan devam, sakla, sil */
const GECMIS_ACIK_ANAHTAR = "vukuf-kuran-dinle-gecmis-acik"
function SonDinlenenler({ theme, satirlar, sakliler, onDevam, onSakliCal }) {
  const ac = theme.accent
  const [acik, setAcik] = useState(() => { try { return localStorage.getItem(GECMIS_ACIK_ANAHTAR) === "1" } catch { return false } })
  const [secim, setSecim] = useState(null)
  const acikYaz = (v) => { setAcik(v); try { localStorage.setItem(GECMIS_ACIK_ANAHTAR, v ? "1" : "0") } catch { /* yoksay */ } }
  if (!satirlar.length && !sakliler.length) return null
  const kucuk = { width: "30px", height: "30px", borderRadius: "50%", flexShrink: 0, padding: 0, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", border: "none", background: "transparent" }
  const sakliVar = (g) => sakliler.some(x => x.kariId === g.kariId && x.tur === g.tur && x.parca === g.parca)
  const satir = (g) => (
    <div key={g.oturum} data-sil-satir ref={kaydirSil(() => geriAlGoster("Dinleme kaydı silindi", gecmisSil(g.oturum)))} style={{ borderTop: `1px solid ${theme.border}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "6px 0" }}>
        <button onClick={() => onDevam(g)} aria-label={`${kariBul(g.kariId)?.ad}, ${gecmisKonumu(g)} — dinle`} title={g.bitti ? "Baştan dinle" : "Buradan devam"}
          style={{ ...kucuk, border: `1px solid ${ac}66`, color: ac }}><Play size={13} fill={ac} /></button>
        <span style={{ flex: 1, minWidth: 0, lineHeight: 1.25 }}>
          <span style={{ display: "block", fontSize: "12px", color: theme.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{kariBul(g.kariId)?.ad} · {gecmisKonumu(g)}</span>
          <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>{neZaman(g.t)}</span>
        </span>
        <button onClick={() => (secim && secim.oturum === g.oturum ? setSecim(null) : saklaIste(g, setSecim))} aria-label="Sakla" title="Sakla"
          style={{ ...kucuk, color: sakliVar(g) ? ac : theme.textSecondary }}><Bookmark size={15} fill={sakliVar(g) ? ac : "none"} /></button>
        <button onClick={(e) => sivSil(e, () => geriAlGoster("Dinleme kaydı silindi", gecmisSil(g.oturum)))} aria-label="Sil" title="Sil" style={{ ...kucuk, color: theme.textSecondary }}><Trash2 size={14} /></button>
      </div>
      {secim && secim.oturum === g.oturum && <SaklaSecimi g={g} theme={theme} kapat={() => setSecim(null)} />}
    </div>
  )
  const sakliSatir = (s) => (
    <div key={s.id} ref={kaydirSil(() => geriAlGoster("Saklanan kayıt silindi", saklananSil(s.id)))} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "6px 0", borderTop: `1px solid ${theme.border}` }}>
      <button onClick={() => onSakliCal(s)} aria-label={`${kariBul(s.kariId)?.ad}, ${sakliKonumu(s)} — dinle`} title={s.bas ? "Baştan dinle" : "Saklanan yerden dinle"}
        style={{ ...kucuk, border: `1px solid ${ac}66`, color: ac }}><Play size={13} fill={ac} /></button>
      <span style={{ flex: 1, minWidth: 0, lineHeight: 1.25 }}>
        <span style={{ display: "block", fontSize: "12px", color: theme.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{kariBul(s.kariId)?.ad} · {sakliKonumu(s)}</span>
        <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>{neZaman(s.t)} saklandı</span>
      </span>
      <button onClick={(e) => sivSil(e, () => geriAlGoster("Saklanan kayıt silindi", saklananSil(s.id)))} aria-label="Saklananlardan çıkar" title="Saklananlardan çıkar" style={{ ...kucuk, color: theme.textSecondary }}><Trash2 size={14} /></button>
    </div>
  )
  const grupBaslik = (y) => <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.06em", color: theme.textSecondary, padding: "8px 0 4px" }}>{y}</div>
  return (
    <div className="vk-kd-kutu" data-acik={acik ? "1" : "0"} style={kutuStil(acik, theme, { marginTop: "10px" })}>
      <KutuDal acik={acik} tohum={5} theme={theme} />
      <button onClick={() => acikYaz(!acik)} aria-expanded={acik}
        style={{ width: "100%", display: "flex", alignItems: "center", gap: "8px", padding: "9px 10px", margin: 0, background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left", color: theme.text }}>
        <History size={16} color={theme.textSecondary} style={{ flexShrink: 0 }} />
        <span style={{ flex: 1, minWidth: 0, fontSize: "12.5px", fontWeight: 600, color: acik ? theme.accent : undefined }}>
          Son dinlenenler
          <span className="vk-kd-alt" style={{ fontWeight: 400, color: theme.textSecondary }}><span className="vk-kd-alt-ic"> · {satirlar.length}{sakliler.length ? ` (${sakliler.length} saklı)` : ""}</span></span>
        </span>
        <span className="vk-kd-ok" style={{ display: "flex", flexShrink: 0 }}><CekmeceOku acik={acik} theme={theme} boyut={16} /></span>
      </button>
      {acik && (
        <div style={{ padding: "0 10px 6px" }}>
          {sakliler.length > 0 && <>{grupBaslik("SAKLANANLAR")}{sakliler.map(sakliSatir)}</>}
          {satirlar.length > 0 && <>{sakliler.length > 0 && grupBaslik("DİĞERLERİ")}{satirlar.map(satir)}</>}
          {satirlar.length > 1 && (
            <button onClick={gecmisTemizle}
              style={{ display: "block", margin: "6px auto 2px", padding: "5px 12px", borderRadius: "999px", border: `1px solid ${theme.border}`, background: "transparent", color: theme.textSecondary, fontSize: "11px", fontFamily: "inherit", cursor: "pointer" }}>
              Geçmişi temizle
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function ListeCipi({ n, sira, ad, vr, theme, onSil }) {
  const ac = theme.accent
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: String(n) })
  return (
    <span ref={setNodeRef} {...attributes} {...listeners} title="Sırasını değiştirmek için sürükleyin"
      style={{
        display: "inline-flex", alignItems: "center", gap: "4px", padding: "3px 4px 3px 8px", borderRadius: "999px",
        border: `1px solid ${isDragging ? ac : theme.border}`, background: theme.surface, fontSize: "11.5px", color: theme.text,
        opacity: vr ? 1 : 0.55, cursor: isDragging ? "grabbing" : "grab", touchAction: "manipulation", userSelect: "none",
        transform: CSS.Transform.toString(transform), transition, position: "relative", zIndex: isDragging ? 5 : "auto",
        boxShadow: isDragging ? "0 8px 20px rgba(0,0,0,0.2)" : "none",
      }}>
      <span style={{ color: ac, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{sira}</span> {ad}
      <button onClick={onSil} onPointerDown={(e) => e.stopPropagation()}
        aria-label={`${ad} listeden çıkarılsın`} title="Listeden çıkar"
        style={{ display: "flex", padding: "1px", background: "none", border: "none", cursor: "pointer", color: theme.textSecondary }}>
        <X size={12} />
      </button>
    </span>
  )
}

/* KÂRİ ÇİPİ (14 Kasım 2026) — düzenleme kipinde sürüklenerek sıralanır (dnd-kit, ızgara);
   göz ile gizlenir; aramadan eklenen (kesik çizgili) × ile listeden çıkarılır. */
function KariCipi({ k, sec, calarK, gizli, duzenle, theme, onSec, onGizle, onSil }) {
  const ac = theme.accent
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: k.id, disabled: !duzenle })
  const alt = k.ek && k.alt !== "Hafs" ? k.alt : null
  const ortak = {
    display: "inline-flex", alignItems: "center", gap: "5px", fontFamily: "inherit", fontSize: "12.5px",
    color: sec ? "#fff" : theme.text, fontWeight: sec ? 600 : 500,
  }
  const cerceve = {
    display: "inline-flex", alignItems: "center", borderRadius: "999px",
    border: `1px ${k.ek ? "dashed" : "solid"} ${sec || isDragging ? ac : theme.border}`, background: sec ? ac : theme.surface,
    opacity: gizli ? 0.45 : 1,
    transform: CSS.Transform.toString(transform), transition,
    boxShadow: isDragging ? "0 8px 20px rgba(0,0,0,0.2)" : "none", position: "relative", zIndex: isDragging ? 5 : "auto",
  }
  if (!duzenle) {
    return (
      <span ref={setNodeRef} style={cerceve}>
        <button onClick={() => onSec(k.id)} aria-pressed={sec}
          title={k.ek ? `${k.ad} · ${k.alt} · way2quran` : TURLER.filter(t => k.kaynaklar[t.id]).map(t => t.ad).join(" · ")}
          style={{ ...ortak, padding: "6px 11px", border: "none", background: "none", cursor: "pointer", borderRadius: "999px" }}>
          {calarK && <span aria-hidden="true" className="vk-kerahat-nokta" style={{ width: 6, height: 6, borderRadius: "50%", background: sec ? "#fff" : ac }} />}
          {k.ad}
          {alt && <span style={{ fontSize: "10.5px", opacity: 0.8 }}>· {alt}</span>}
        </button>
      </span>
    )
  }
  const kucuk = (etiket, Ikon, tikla, renk) => (
    <button type="button" onClick={(e) => { e.stopPropagation(); tikla() }}
      onPointerDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}
      aria-label={etiket} title={etiket}
      style={{ display: "flex", alignItems: "center", padding: "6px 7px", border: "none", background: "none", cursor: "pointer", color: renk }}>
      <Ikon size={13} />
    </button>
  )
  return (
    <span ref={setNodeRef} {...attributes} {...listeners}
      style={{ ...cerceve, cursor: "grab", touchAction: "manipulation", userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none", WebkitTapHighlightColor: "transparent" }}>
      <span style={{ ...ortak, padding: "6px 2px 6px 11px" }}>
        {k.ad}
        {alt && <span style={{ fontSize: "10.5px", opacity: 0.8 }}>· {alt}</span>}
        {gizli && <span style={{ fontSize: "10px", opacity: 0.8, marginLeft: "2px" }}>gizli</span>}
      </span>
      {kucuk(gizli ? `${k.ad} — göster` : `${k.ad} — gizle`, gizli ? EyeOff : Eye, () => onGizle(k.id), sec ? "#fff" : gizli ? theme.textSecondary : ac)}
      {k.ek && kucuk(`${k.ad} — listeden çıkar`, X, () => onSil(k.id), sec ? "#fff" : theme.textSecondary)}
      {!k.ek && <span style={{ width: "4px" }} />}
    </span>
  )
}

/* WAY2QURAN KÂRİ ARAMASI (12 Kasım 2026) — kayıtlı kâriler değişmez; buradan seçilen kâri
   "ek kâri" olur. 14 Kasım 2026: ek kâri artık KÂRİ listesinin içine girer (kesik çizgili
   çip); düzenleme kipinde × ile çıkarılır. Dizin ilk açılışta indirilir (~100 KB).
   listede: zaten listede olan kimlikler (düğme "Listede" yazar, dokununca yalnız seçer). */
function KariArama({ theme, onSec, onKapat, listede }) {
  const ac = theme.accent
  const [sorgu, setSorgu] = useState("")
  const [dizin, setDizin] = useState(null)
  const [durum, setDurum] = useState("yukleniyor")      // yukleniyor | hazir | yok
  const [deneme, setDeneme] = useState(0)
  useEffect(() => {
    let iptal = false
    setDurum("yukleniyor")
    way2Dizin().then(d => { if (!iptal) { setDizin(d); setDurum("hazir") } }).catch(() => { if (!iptal) setDurum("yok") })
    return () => { iptal = true }
  }, [deneme])
  const sonuc = useMemo(() => (dizin && sorgu.trim().length >= 2 ? way2Ara(dizin, sorgu, 40) : []), [dizin, sorgu])
  // Dizin değeri: 114 | [sûre no…] | { n: 114 | […], f: {…} }
  const sayiOf = (v) => {
    const n = v && typeof v === "object" && !Array.isArray(v) ? v.n : v
    return Array.isArray(n) ? n.length : Number(n) || 0
  }
  return (
    <div style={{ margin: "0 0 12px", padding: "10px", borderRadius: "14px", border: `1px solid ${ac}55`, background: `${ac}08` }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <Search size={15} color={theme.textSecondary} style={{ flexShrink: 0 }} />
        <input value={sorgu} onChange={e => setSorgu(e.target.value)} autoFocus placeholder="Kâri adı (ör. Alafasy, Minshawi)"
          aria-label="Kâri ara" enterKeyHint="search"
          style={{ flex: 1, minWidth: 0, padding: "7px 10px", borderRadius: "10px", border: `1px solid ${theme.border}`, background: theme.background, color: theme.text, fontFamily: "inherit", fontSize: "13px" }} />
        <button onClick={onKapat} aria-label="Aramayı kapat" title="Kapat"
          style={{ width: "30px", height: "30px", borderRadius: "50%", border: "none", background: "transparent", color: theme.textSecondary, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <X size={15} />
        </button>
      </div>
      <div style={{ fontSize: "11px", color: theme.textSecondary, margin: "6px 2px 0", lineHeight: 1.45 }}>
        {durum === "yukleniyor" && <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}><Loader2 size={12} className="vk-don" /> Kâri dizini hazırlanıyor…</span>}
        {durum === "yok" && (
          <span>Kâri dizini şu an alınamadı. <button onClick={() => setDeneme(x => x + 1)} style={{ background: "none", border: "none", padding: 0, color: ac, cursor: "pointer", fontFamily: "inherit", fontSize: "11px", textDecoration: "underline" }}>Tekrar dene</button></span>
        )}
        {durum === "hazir" && sorgu.trim().length < 2 && `${dizin.length.toLocaleString("tr-TR")} kâri arasında aranabilir · kayıtlar way2quran.com'dan çalınır`}
        {durum === "hazir" && sorgu.trim().length >= 2 && !sonuc.length && "Bu adla bir kâri bulunamadı."}
      </div>
      {sonuc.length > 0 && (
        <div style={{ marginTop: "8px", maxHeight: "260px", overflowY: "auto", overscrollBehavior: "contain", display: "flex", flexDirection: "column", gap: "4px" }}>
          {sonuc.map(x => {
            const rivayetler = Object.entries(x.r)
            return (
              <div key={x.s} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "7px 8px", borderRadius: "10px", border: `1px solid ${theme.border}`, background: theme.surface }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "13px", fontWeight: 600, color: theme.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{x.a}</div>
                </div>
                <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", justifyContent: "flex-end" }}>
                  {rivayetler.map(([rv, v]) => {
                    const varMi = listede && listede.has(`way2:${x.s}:${rv}`)
                    return (
                      <button key={rv} onClick={() => onSec({ slug: x.s, ad: x.a, rivayet: rv, kapsam: v })}
                        title={`${x.a} · ${rivayetAdi(rv)} · ${sayiOf(v)} sûre${varMi ? " · listede" : " · listeye ekle"}`}
                        style={{
                          display: "inline-flex", alignItems: "center", gap: "3px",
                          padding: "5px 9px", borderRadius: "999px", cursor: "pointer", fontFamily: "inherit", fontSize: "11.5px", fontWeight: 600, whiteSpace: "nowrap",
                          border: `1px solid ${ac}`, background: varMi ? "transparent" : ac, color: varMi ? ac : "#fff",
                        }}>
                        {varMi ? <Check size={12} /> : <Plus size={12} />}
                        {rivayetler.length > 1 ? rivayetAdi(rv) : varMi ? "Listede" : "Ekle"}
                        <span style={{ fontWeight: 400, opacity: 0.85 }}> · {sayiOf(v)}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

const AYARLAR_ANAHTAR = "vukuf-kuran-dinle-ayarlar-acik"
const BOLUM_SIRASI_ANAHTAR = "vukuf-kuran-dinle-bolum-sirasi"
/* KAPALI ÇEKMECE (15 Aralık 2026) — kutu kapalıyken yan düğmeler (arama, kalem, ok) gizli; kutuya
   dokununca açılıyor ve düğmeler o zaman görünüyor. Fareli cihazda üstüne gelince yalnız ok beliriyor.
   Kutu: className="vk-kd-kutu" data-acik; yan düğmeler .vk-kd-yan, ok .vk-kd-ok (BOLUM_CSS). */
/* AÇIK ÇEKMECE ÇERÇEVESİ (17 Aralık 2026) — açık kutunun kenarı düz çizgi yerine kartınki gibi dal
   (components/DalCerceve.jsx); açık olduğu ve çekmecenin sınırı uzaktan seçilsin diye. */
// (17 Aralık 2026) İç menü olduğu seçilsin diye: dal kartınkinden açık tonda (vurgu %55 + zemin),
// kutunun içi hafif gölgeli ve renkli (içe gömülü panel gibi).
const kutuStil = (acik, theme, ek) => ({
  position: "relative", borderRadius: "11px", border: `1px solid ${acik ? "transparent" : theme.border}`,
  ...(acik ? { background: `${theme.accent}0a`, boxShadow: `inset 0 1px 4px ${theme.text}14` } : null),
  ...ek,
})
// Kartın dalından küçük (olcek 0,55): kutular arası dar boşlukta taşmasın, kartla yarışmasın
function KutuDal({ acik, tohum, theme }) {
  if (!acik) return null
  return <DalCerceve yaricap={11} tohum={tohum} olcek={0.55} renk={karis(theme.accent, theme.background, 55)} />
}
// Kâri ve Kısımlar kutularının başlık satırı (Dinleme ayarları ile aynı ölçüler)
const BASLIK_SATIR = { display: "flex", alignItems: "center", gap: "4px", padding: "4px 4px 4px 0" }
const BASLIK_DUGME = {
  flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: "8px", padding: "5px 0 5px 10px", margin: 0,
  background: "none", border: "none", fontFamily: "inherit", textAlign: "left", cursor: "pointer",
}
const BOLUM_VARSAYILAN = ["calan", "liste", "kari", "kisimlar", "kalan", "son", "ayarlar"]
// Saklı sıra: bilinmeyenler atılır, eksikler varsayılan yerlerine eklenir
function bolumSirasiDuzelt(v) {
  const l = Array.isArray(v) ? v.filter((x, i) => BOLUM_VARSAYILAN.includes(x) && v.indexOf(x) === i) : []
  BOLUM_VARSAYILAN.forEach((id, i) => { if (!l.includes(id)) l.splice(Math.min(i, l.length), 0, id) })
  return l
}
const BOLUM_CSS = `.vk-kd-bolum { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none }
.vk-kd-bolum input, .vk-kd-bolum textarea { -webkit-user-select: text; user-select: text }
.vk-kd-bolum > :first-child, .vk-kd-bolum > .vk-kd-tutamak + * { margin-top: 0 !important }
.vk-kd-bolum > :last-child { margin-bottom: 0 !important }
.vk-kd-kutu[data-acik="0"] .vk-kd-yan { display: none !important }
.vk-kd-kutu[data-acik="0"] .vk-kd-ok { display: none !important }
/* Fareli cihazda kapalı kutunun oku yerine kutu aydınlanır (19 Aralık 2026) — ok gereksiz kalıyordu */
@media (hover: hover) and (pointer: fine) {
  .vk-kd-kutu[data-acik="0"] { transition: box-shadow .18s ease }
  .vk-kd-kutu[data-acik="0"]:hover { box-shadow: inset 0 0 0 999px color-mix(in srgb, currentColor 6%, transparent) !important }
}
.vk-kd-ipucu .vk-kd-alt { animation: vk-kd-alt-gor 4s ease-out forwards }
.vk-kd-ipucu .vk-kd-alt-ic { position: relative; animation: vk-kd-alt-gir 4s ease-out forwards }
@keyframes vk-kd-alt-gor { 0%, 70% { opacity: 0 } 100% { opacity: 1 } }
@keyframes vk-kd-alt-gir { 0%, 70% { left: -10px } 100% { left: 0 } }
@media (prefers-reduced-motion: reduce) { .vk-kd-ipucu .vk-kd-alt, .vk-kd-ipucu .vk-kd-alt-ic { animation: none } }
.vk-kd-bolum:has(> .vk-kd-kutu[data-acik="1"]) > .vk-kd-tutamak { top: 23px !important }
@keyframes vk-kd-tutamak { 0% { opacity: 0 } 10%, 72% { opacity: 1; clip-path: inset(0 0 0 0) } 100% { opacity: 1; clip-path: inset(0 0 0 100%) } }
.vk-kd-tutamak { animation: vk-kd-tutamak 4s linear forwards }
@media (prefers-reduced-motion: reduce) { .vk-kd-tutamak { animation: none; opacity: .8 } }`
// Yazı alanlarında basılı tutmak imleç içindir; sürükleme başlatmaz
const yaziAlaniMi = (e) => !!(e.target && e.target.closest && e.target.closest("input, textarea, select, [contenteditable]"))
function SiraliBolum({ id, ipucu, theme, children }) {
  const { setNodeRef, listeners, transform, transition, isDragging } = useSortable({ id })
  const dinleyici = useMemo(() => Object.fromEntries(Object.entries(listeners || {})
    .map(([k, f]) => [k, (e) => { if (!yaziAlaniMi(e)) f(e) }])), [listeners])
  return (
    <div ref={setNodeRef} {...dinleyici} className="vk-kd-bolum" data-kd-bolum={id}
      style={{
        position: "relative", display: "flow-root",
        transform: transform ? CSS.Translate.toString({ ...transform, x: 0 }) : undefined, transition,
        // Sürüklerken bölümü minik dal sarar (kesik çizgi yerine; yalnız sürüklerken)
        ...(isDragging ? { zIndex: 5, borderRadius: "14px", background: theme.surface, boxShadow: `0 8px 22px ${theme.accent}33` } : {}),
      }}>
      {isDragging && <MiniDalCerceve theme={theme} olcek={0.55} yaricap={14} tasma={4} tohum={id.length + 2} />}
      {/* Altı noktalı tutamak: kapalı kutunun tam ortasında (açık kutuda başlık hizasında); birkaç saniye sonra
          silinir, kutuların alt yazıları da (.vk-kd-alt-ic) o sırada yerine kayarak gelir (17 Aralık 2026).
          (17 Aralık 2026) Kutuların dışında, aradaki boşlukta kalınca neye ait olduğunun anlaşılmadığı durumu ile karşılaştık. */}
      {(ipucu || isDragging) && (
        <span aria-hidden="true" className={isDragging ? undefined : "vk-kd-tutamak"}
          style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", height: "8px", zIndex: 3, display: "flex", alignItems: "center", color: theme.accent, pointerEvents: "none" }}>
          <GripHorizontal size={16} />
        </span>
      )}
      {children}
    </div>
  )
}

export default function KuranDinleKarti({ theme }) {
  const dinle = useKuranDinle()
  const hapIlerleme = useHapIlerleme()
  const [ayarlarAcik, setAyarlarAcik] = useState(() => { try { return localStorage.getItem(AYARLAR_ANAHTAR) !== "0" } catch { return true } })
  const ayarlarAcikYaz = (v) => { setAyarlarAcik(v); try { localStorage.setItem(AYARLAR_ANAHTAR, v ? "1" : "0") } catch { /* yoksay */ } }
  const bolum = useBolum("kuran-dinle")
  const [bolumSirasi, setBolumSirasi] = useState(() => { try { return bolumSirasiDuzelt(JSON.parse(localStorage.getItem(BOLUM_SIRASI_ANAHTAR) || "null")) } catch { return BOLUM_VARSAYILAN } })
  const bolumSirasiYaz = (v) => { setBolumSirasi(v); try { localStorage.setItem(BOLUM_SIRASI_ANAHTAR, JSON.stringify(v)) } catch { /* yoksay */ } }
  // Bölüm sürüklemesi basılı tutunca başlar (kısa dokunuş ve kaydırma etkilenmesin diye)
  const bolumSensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { delay: 300, tolerance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 350, tolerance: 8 } }),
  )
  const [tutamakIpucu, setTutamakIpucu] = useState(false)
  useEffect(() => {
    if (!bolum[0]) { setTutamakIpucu(false); return }
    setTutamakIpucu(true)
    const t = setTimeout(() => setTutamakIpucu(false), 4200)
    return () => clearTimeout(t)
  }, [bolum[0]])   // eslint-disable-line react-hooks/exhaustive-deps
  const ac = theme.accent
  const [kariId, setKariIdD] = useState(() => (kariBul(oku(KARI_ANAHTAR, null)) ? oku(KARI_ANAHTAR, null) : KARILER[0].id))
  const [turlar, setTurlar] = useState(() => oku(TUR_ANAHTAR, {}) || {})
  const ekKariler = useEkKariler()          // aramadan eklenenler (değişince yeniden çizilsin)
  const [aramaAcik, setAramaAcik] = useState(false)
  // KÂRİ LİSTESİ DÜZENİ (14 Kasım 2026): kayıtlı + eklenen kâriler tek listede; sıra, gizli, çekmece
  const duzen = useKariDuzen()
  const [kariDuzenle, setKariDuzenle] = useState(false)
  const tumKariler = useMemo(() => [...KARILER, ...ekKariler], [ekKariler])
  const kariSira = useMemo(() => kariSirala(duzen.sira, tumKariler.map(k => k.id)), [duzen.sira, tumKariler])
  const kariMap = useMemo(() => new Map(tumKariler.map(k => [k.id, k])), [tumKariler])
  const sirali = useMemo(() => kariSira.map(id => kariMap.get(id)).filter(Boolean), [kariSira, kariMap])
  const gorunen = useMemo(() => sirali.filter(k => !duzen.gizli.includes(k.id)), [sirali, duzen.gizli])
  const cekmeceKapali = duzen.kapali && !kariDuzenle
  const listedeKimlikler = useMemo(() => new Set(ekKariler.map(k => k.id)), [ekKariler])
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 170, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  // Sûre araması (Sûre ve Âyet kipinde) — 12 Kasım 2026
  const [sureAramaAcik, setSureAramaAcik] = useState(false)
  const [sureSorgu, setSureSorgu] = useState("")
  const sureSonuc = useMemo(() => (sureSorgu.trim() ? sureAra(sureSorgu) : null), [sureSorgu])
  const kari = kariBul(kariId) || KARILER[0]
  const ilkTur = TURLER.find(t => kari.kaynaklar[t.id])?.id
  const tur = turlar[kari.id] && kari.kaynaklar[turlar[kari.id]] ? turlar[kari.id] : ilkTur
  const setKari = (id) => { setKariIdD(id); yaz(KARI_ANAHTAR, id) }
  // Seçili kâri gizlenirse (ya da listeden çıkarılırsa) görünen ilk kâriye geçilir
  useEffect(() => {
    if (kariDuzenle || !gorunen.length) return
    if (!gorunen.some(k => k.id === kari.id)) setKari(gorunen[0].id)
  }, [kariDuzenle, gorunen, kari.id])   // eslint-disable-line react-hooks/exhaustive-deps
  const kariGizle = (id) => {
    // Son görünen kâri gizlenemez (liste boş kalmasın)
    if (!duzen.gizli.includes(id) && gorunen.length <= 1) return
    kariGizleDegis(id)
  }
  const kariCikar = (id) => {
    if (id === kari.id) { const b = gorunen.find(k => k.id !== id) || KARILER[0]; setKari(b.id) }
    ekKariSil(id)
  }
  const kariSuruk = ({ active, over }) => {
    if (!over || active.id === over.id) return
    const a = kariSira.indexOf(active.id), b = kariSira.indexOf(over.id)
    if (a < 0 || b < 0) return
    kariDuzenYaz({ sira: arrayMove(kariSira, a, b) })
  }
  const setTur = (t) => { const y = { ...turlar, [kari.id]: t }; setTurlar(y); yaz(TUR_ANAHTAR, y) }

  /* PARÇA LİSTESİ ÇEKMECESİ (15 Kasım 2026) — liste çekmecede; aramada yalnız sonuçlar, çekmece açıkken tamamı. Kapalı başlar; açık/kapalı cihazda saklanır. */
  const [listeAcik, setListeAcikD] = useState(() => oku("vukuf-kuran-dinle-liste-acik", false) === true)
  const setListeAcik = (v) => { setListeAcikD(v); yaz("vukuf-kuran-dinle-liste-acik", !!v) }
  // ÇALMA LİSTESİ (15 Kasım 2026) — data/kuranDinle.jsx; sûre ve cüz için ayrı
  const cl = useCalmaListesi()
  const lt = tur === "ayet" ? null : cl[tur]
  /* LİSTEYE EKLEME (16 Kasım 2026) — ayrı "Listeye ekle" düğmesi yerine kısımlar çekmecesinden eklenir. Çalma listesi açıkken
     KISIMLAR çekmecesinden dokunulan parça listeye eklenir/çıkar — çalarken ve "Kalanını sıraya göre
     ekle" basılıyken de (çekmece açılınca). */
  const secimKipi = cl.acik && !!lt       // parçaya dokunmak listeye ekler/çıkarır
  /* SÜRÜKLEME İPUCU — "Sıra değiştirmek için çiplerin sürükleneceği bilgisini 5 sn erase ile verelim
     ama kutu boyutunu bozmadan yapalım": başlıktaki "N parça" yazısının YERİNDE (tek satır) 5 sn
     görünür, sonra soldan sağa silinerek "N parça"ya döner — panelin boyu değişmez. Liste ikinci
     parçayı alınca (ya da panel açılınca) bir kez. */
  const [listePaneliAcik, setListePaneliAcik] = useState(() => oku("vukuf-kuran-dinle-liste-paneli-acik", true) !== false)
  const listePaneliAcikYaz = (v) => { setListePaneliAcik(v); yaz("vukuf-kuran-dinle-liste-paneli-acik", !!v) }
  const coklu = !!lt && lt.parcalar.length > 1
  const [suruklemeIpucu, setSuruklemeIpucu] = useState(false)
  useEffect(() => {
    if (!cl.acik || !coklu || !listePaneliAcik) { setSuruklemeIpucu(false); return }
    setSuruklemeIpucu(true)
    const t = setTimeout(() => setSuruklemeIpucu(false), 5000)
    return () => clearTimeout(t)
  }, [cl.acik, coklu, tur, listePaneliAcik])
  const listeyeDokun = (no) => {
    const l = lt.parcalar.includes(no) ? lt.parcalar.filter(x => x !== no) : [...lt.parcalar, no]
    calmaListesiYaz({ [tur]: { ...lt, parcalar: l } })
  }
  const listeSirasiNo = (no) => (cl.acik && lt ? lt.parcalar.indexOf(no) + 1 : 0)
  // Paylaşma (15 Kasım 2026) — kâri + parça; detaylı paylaşımda dinlenen saniye
  const isMobile = useMediaQuery("(max-width: 768px)")
  const [paylasVeri, setPaylasVeri] = useState(null)
  const [ekAcik, setEkAcik] = useState(false)          // çalardaki fazlalık düğmeler
  const kartRef = useRef(null)
  /* KÂRİ SEÇİNCE ÇALMAYA HAZIR (28 Aralık 2026): çalma listesi açık ve doluysa "Listeyi çal"ın
     bulunduğu liste çekmecesi, değilse oynat düğmelerinin olduğu KISIMLAR çekmecesi açılır ve
     görünür yere kaydırılır */
  const kariSecVeAc = (id) => {
    setKari(id)
    const listeyle = cl.acik && lt && lt.parcalar.length > 0
    if (listeyle) listePaneliAcikYaz(true)
    else if (!listeAcik && !sureAramaAcik) setListeAcik(true)
    const hedef = listeyle ? "liste" : "kisimlar"
    setTimeout(() => {
      const el = kartRef.current && kartRef.current.querySelector(`[data-kd-bolum="${hedef}"]`)
      if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" })
    }, 120)
  }

  // GELEN PAYLAŞIM (15 Kasım 2026): data/paylasim.js "?d=…" bağlantısını buraya bırakır
  useEffect(() => {
    let g = null
    try { g = JSON.parse(localStorage.getItem(DINLE_PAYLASIM_ANAHTAR) || "null"); localStorage.removeItem(DINLE_PAYLASIM_ANAHTAR) } catch { g = null }
    if (!g || !dinle) return
    if (!kariBul(g.kariId) && String(g.kariId).startsWith("way2:")) {
      const [, slug, rivayet] = String(g.kariId).split(":")
      if (slug && rivayet) ekKariEkle({ slug, rivayet, ad: g.ad || slug })
    }
    if (!kariBul(g.kariId)) return
    setKari(g.kariId)
    setTurlar(t => { const y = { ...t, [g.kariId]: g.tur }; yaz(TUR_ANAHTAR, y); return y })
    if (g.tur === "ayet") setAyetSure(g.parca)
    // Tarayıcı dokunuşsuz sesli başlatmaya izin vermezse "duraklatıldı" kalır, ▶ ile o saniyeden sürer
    dinle.baslat({ kariId: g.kariId, tur: g.tur, parca: g.parca, ayet: g.ayet, zaman: g.zaman || 0 })
    setTimeout(() => { try { kartRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }) } catch { /* yoksay */ } }, 350)
  }, [])   // eslint-disable-line react-hooks/exhaustive-deps

  const liste = useParcaListesi(kari, tur)
  const calan = dinle?.calan || null
  const durum = dinle?.durum || "kapali"
  const buKari = calan && calan.kariId === kari.id && calan.tur === tur
  const [ayetSure, setAyetSure] = useState(() => (calan && calan.tur === "ayet" ? calan.parca : 1))
  useEffect(() => { if (buKari && calan.tur === "ayet") setAyetSure(calan.parca) }, [buKari, calan?.parca])   // eslint-disable-line react-hooks/exhaustive-deps

  // Kaldığınız yer = en son oturum; geri kalanlar Son dinlenenler çekmecesinde
  const gecmis = useDinleGecmisi()
  const gecerliGecmis = useMemo(() => gecmis.filter(g => kariBul(g.kariId)), [gecmis, ekKariler])   // eslint-disable-line react-hooks/exhaustive-deps
  const son = calan ? null : gecerliGecmis[0] || null
  const cekmeceSatirlari = gecerliGecmis.filter(g => (calan ? g.oturum !== calan.oturum : g !== son))

  const calarDurum = durum === "caliyor" || durum === "yukleniyor"
  const ozet = calan
    ? `${kariBul(calan.kariId)?.ad} · ${parcaAdi(calan.tur, calan.parca, calan.ayet)} · ${durum === "caliyor" ? "çalıyor" : durum === "yukleniyor" ? "yükleniyor" : durum === "hata" ? "açılamadı" : durum === "bitti" ? "bitti" : "duraklatıldı"}`
    : son ? `Kaldığınız yer: ${kariBul(son.kariId)?.ad} · ${parcaAdi(son.tur, son.parca, son.ayet)}` : undefined

  const dokun = (parca, ayet = null) => {
    if (!dinle) return
    const ayni = calan && calan.kariId === kari.id && calan.tur === tur && calan.parca === parca &&
      (tur !== "ayet" || calan.ayet === ayet || (ayet === 1 && calan.ayet === 0))
    if (ayni && durum !== "hata" && durum !== "bitti") { calarDurum ? dinle.duraklat() : dinle.devam(); return }
    if (tur === "ayet") dinle.baslat({ kariId: kari.id, tur, parca, ayet: ayet === 1 && besmeleli(parca) ? 0 : ayet })
    else dinle.baslat({ kariId: kari.id, tur, parca })
  }
  // Geçmişteki bir oturumu sürdürür (aynı oturum kimliğiyle → satırı güncellenir)
  const devamEt = (g = son) => {
    if (!g || !dinle) return
    setKari(g.kariId)
    setTurlar(t => { const y = { ...t, [g.kariId]: g.tur }; yaz(TUR_ANAHTAR, y); return y })
    dinle.baslat({ kariId: g.kariId, tur: g.tur, parca: g.parca, ayet: g.ayet, zaman: g.bitti ? 0 : g.zaman || 0, oturum: g.oturum })
  }
  // Saklanan yer: yeni oturumla başlar → saklanan kayıt değişmez, listede kalır
  const sakliCal = (s) => {
    if (!s || !dinle) return
    setKari(s.kariId)
    setTurlar(t => { const y = { ...t, [s.kariId]: s.tur }; yaz(TUR_ANAHTAR, y); return y })
    const ayet = s.tur === "ayet" ? (s.bas || s.ayet == null ? (s.parca !== "dua" && besmeleli(s.parca) ? 0 : 1) : s.ayet) : undefined
    dinle.baslat({ kariId: s.kariId, tur: s.tur, parca: s.parca, ...(ayet !== undefined ? { ayet } : {}), zaman: s.bas ? 0 : s.zaman || 0 })
  }
  const sakliler = useSaklananlar().filter(x => kariBul(x.kariId))
  const [sonSecim, setSonSecim] = useState(null)

  const kaynak = kaynakBilgisi(kari.kaynaklar[tur])
  // Küçük haptaki yuvarlak düğmeler (MiniKuranDinle / MiniRadyo ile aynı ölçü ve renk)
  const yuvarlak = (vurgu) => ({
    width: "34px", height: "34px", borderRadius: "50%", flexShrink: 0, padding: 0,
    display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
    border: "none", background: vurgu ? ac : "transparent", color: vurgu ? "#fff" : theme.textSecondary,
  })
  const varSayisi = liste.parcalar.filter(p => p.var && p.no !== "dua").length
  const toplamSayi = tur === "cuz" ? 30 : 114

  // ── parça düğmesi biçimi
  const parcaStil = (vr, aktif, genis, listede = 0) => ({
    position: "relative", padding: genis ? "7px 9px" : "8px 0", borderRadius: "9px", fontFamily: "inherit",
    fontSize: genis ? "12.5px" : "13px", fontWeight: aktif ? 700 : 500, textAlign: genis ? "left" : "center",
    cursor: vr ? "pointer" : "not-allowed", minWidth: 0,
    whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
    border: `1px solid ${aktif ? ac : theme.border}`,
    background: aktif ? ac : vr ? "transparent" : kapaliZemin(theme),
    color: aktif ? "#fff" : vr ? theme.text : theme.textSecondary,
    opacity: vr ? 1 : 0.6,
    ...(listede > 0 && !aktif ? { borderColor: ac, boxShadow: `inset 0 0 0 1px ${ac}`, background: `${ac}14` } : {}),
    ...(listede > 0 ? { paddingRight: genis ? "26px" : "14px" } : {}),
  })
  // Çalma listesindeki sıra rozeti
  const sira = (no) => {
    const n = listeSirasiNo(no)
    if (!n) return null
    return (
      <span aria-label={`listede ${n}.`} style={{
        position: "absolute", top: "50%", right: "3px", transform: "translateY(-50%)",
        minWidth: "15px", height: "15px", padding: "0 3px", borderRadius: "8px", boxSizing: "border-box",
        background: ac, color: "#fff", fontSize: "9px", fontWeight: 700, lineHeight: "15px", textAlign: "center",
      }}>{n}</span>
    )
  }
  const parcaTikla = (no) => (secimKipi ? listeyeDokun(no) : dokun(no))
  const aktifMi = (no, ayet = null) => buKari && calan.parca === no && (tur !== "ayet" || calan.ayet === ayet || (ayet === 1 && calan.ayet === 0))
  const simge = (no, ayet) => (aktifMi(no, ayet)
    ? (durum === "yukleniyor" ? <Loader2 size={11} className="vk-don" style={{ marginRight: 3, verticalAlign: "-1px" }} />
      : durum === "caliyor" ? <Pause size={11} style={{ marginRight: 3, verticalAlign: "-1px" }} /> : null)
    : null)

  const ayetSayisi = AYET_SAYILARI[ayetSure - 1] || 0
  const ayetNolari = useMemo(() => Array.from({ length: ayetSayisi }, (_, i) => i + 1), [ayetSayisi])

  /* BÖLÜM SIRASI (14 Aralık 2026) — kart içindeki bölümler basılı tutup sürüklenerek yer
     değiştirebiliyor; sıra cihazda saklanıyor. Kart açılınca bölüm aralarında altı noktalı tutamak
     birkaç saniye görünüp siliniyor (yazılı bilgi verilmiyor). */
  const B_calan = (
    <>
      {/* ÇALAN — kartın en üstünde; çalarken denetimler kâri ve kısım seçiminin üstünde kalsın diye (14 Aralık 2026) */}
      {/* ÇALAR — küçük hapın görünümü (12 Kasım 2026 — devamlı oynatmadaki düğme dili Ekstralar'da da): kesik çizgili kapsül, rahle amblemi (çalarken dalgalar
          atar), vurgu renkli yuvarlak oynat/duraklat, yanında yuvarlak sade düğmeler. */}
      {calan && (
        <div style={{
          padding: "5px 5px 8px", borderRadius: "22px",
          border: `1.5px dashed ${ac}`, background: `linear-gradient(90deg, ${ac}12, ${theme.surface} 45%)`, backgroundColor: theme.surface,
          display: "flex", flexDirection: "column", gap: "6px",
        }}>
          <style>{DINLE_HAP_CSS}</style>
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            {/* Baştaki amblem oynat/duraklat; önceki/sonraki yıldız çerçeveli, kapatma "tamamen durdur"
                (15 Kasım 2026 — Kur'ân oynatıcısıyla aynı dil; components/CerceveliSimge.jsx) */}
            <AmblemDugmesi calar={durum === "caliyor"} yukleniyor={durum === "yukleniyor"} ac={ac} etiket="Kur'an Dinle"
              onClick={() => (calarDurum ? dinle.duraklat() : dinle.devam())}>
              {({ isaret }) => <DinleAmblemi ac={ac} zemin={theme.surface} calar={durum === "caliyor"} boy={40} isaret={isaret} />}
            </AmblemDugmesi>
            <div style={{ flex: 1, minWidth: 0, padding: "0 4px" }}>
              <div style={{ fontSize: "14px", fontWeight: 600, color: theme.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {parcaAdi(calan.tur, calan.parca, calan.ayet)}
              </div>
              <div className="vk-kd-alt" style={{ fontSize: "11.5px", color: durum === "hata" ? "#c0392b" : theme.textSecondary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                <span className="vk-kd-alt-ic">{durum === "hata" ? "Kayıt açılamadı · amblemle yeniden denenebilir"
                  : durum === "bitti" ? `${kariBul(calan.kariId)?.ad} · bitti`
                  : `${kariBul(calan.kariId)?.ad}${calan.tur === "ayet" && calan.ayet > 0 ? ` · ${calan.ayet} / ${AYET_SAYILARI[calan.parca - 1]}` : ""}`}</span>
              </div>
            </div>
            <button onClick={() => dinle.atla(-1)} aria-label="Önceki" title="Önceki" style={yuvarlak(false)}><OncekiSimgesi ac={ac} /></button>
            <button onClick={() => dinle.atla(1)} aria-label="Sonraki" title="Sonraki" style={yuvarlak(false)}><SonrakiSimgesi ac={ac} /></button>
            {/* Fazlalık düğmeler okla (15 Kasım 2026): ±10 sn, ses, paylaş */}
            <button onClick={() => setEkAcik(v => !v)} aria-expanded={ekAcik} aria-label={ekAcik ? "Diğer düğmeleri gizle" : "Diğer düğmeler"} title={ekAcik ? "Diğer düğmeleri gizle" : "Diğer düğmeler"}
              style={{ ...yuvarlak(false), width: "26px", color: ekAcik ? ac : theme.textSecondary }}>
              <ChevronLeft size={16} style={{ transition: "transform .2s", transform: ekAcik ? "rotate(-90deg)" : "none" }} />
            </button>
            <button onClick={() => dinle.kapat()} aria-label="Durdur ve kapat" title="Durdur ve kapat" style={yuvarlak(false)}><DurdurSimgesi ac={ac} /></button>
          </div>
          {ekAcik && (
            <CalarEkleri theme={theme} dinle={dinle} stil={yuvarlak(false)}
              onPaylas={(zaman) => setPaylasVeri({
                tip: "dinle", kariId: calan.kariId, kariAd: kariBul(calan.kariId)?.ad || "",
                tur: calan.tur, parca: calan.parca, ayet: calan.ayet, zaman,
              })} />
          )}
          {calan.tur !== "ayet" && <div style={{ padding: "0 8px" }}><Ilerleme theme={theme} dinle={dinle} /></div>}
        </div>
      )}
    </>
  )
  const B_kari = (
    <div className="vk-kd-kutu" data-acik={cekmeceKapali ? "0" : "1"} style={kutuStil(!cekmeceKapali, theme)}>
      <KutuDal acik={!cekmeceKapali} tohum={1} theme={theme} />
      {/* KÂRİ (14 Kasım 2026) — sağda: çekmece (aç/kapat), arama, düzenle. Kayıtlı ve aramadan
          eklenen kâriler TEK listede; düzenleme kipinde sürüklenerek sıralanır, gözle gizlenir,
          eklenenler × ile çıkarılır. Çekmece kapalıyken yalnız seçili kâri görünür. */}
      {(() => {
        const dugme = (etiket, Ikon, tikla, basili = false) => (
          <button onClick={tikla} aria-pressed={basili} aria-label={etiket} title={etiket}
            style={{
              width: "32px", height: "32px", borderRadius: "50%", border: "none", cursor: "pointer", padding: 0,
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              background: basili ? `${ac}33` : "transparent", color: basili ? ac : theme.textSecondary,
            }}>
            {isValidElement(Ikon) ? Ikon : <Ikon size={16} />}
          </button>
        )
        const gizliSayi = sirali.length - gorunen.length
        const acik = !cekmeceKapali
        const digerleri = gorunen.filter(k => k.id !== kari.id)
        return (
          <div style={BASLIK_SATIR}>
            <button onClick={() => { if (!kariDuzenle) { kariDuzenYaz({ kapali: !duzen.kapali }); setAramaAcik(false) } }} aria-expanded={acik}
              style={{ ...BASLIK_DUGME, cursor: kariDuzenle ? "default" : "pointer", color: theme.text }}>
              <Mic size={16} color={theme.textSecondary} style={{ flexShrink: 0 }} />
              <span style={{ flex: 1, minWidth: 0, fontSize: "12.5px", fontWeight: 600, lineHeight: 1.25, color: acik ? ac : undefined }}>
                Kâri
                {/* Kapalıyken: seçili kâri ve listedeki sırayla diğerleri (en çok iki satır) */}
                <span className="vk-kd-alt" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", fontSize: "10px", fontWeight: 400, color: theme.textSecondary, lineHeight: 1.35 }}>
                  <span className="vk-kd-alt-ic">{kariDuzenle ? `${sirali.length} kâri${gizliSayi ? ` · ${gizliSayi} gizli` : ""}`
                    : acik ? `${kari.ad} · ${gorunen.length} kâri`
                      : <><span style={{ color: ac, fontWeight: 600 }}>{kari.ad}</span>{digerleri.length ? ` · ${digerleri.map(k => k.ad).join(" · ")}` : ""}</>}</span>
                </span>
              </span>
            </button>
            <span className="vk-kd-yan" style={{ display: "flex", alignItems: "center", gap: "2px", flexShrink: 0 }}>
              {!kariDuzenle && dugme("Başka kâri ara (way2quran)", Search, () => setAramaAcik(v => !v), aramaAcik)}
              {dugme(kariDuzenle ? "Düzenlemeyi bitir" : "Kâri listesini düzenle (sırala, gizle)", kariDuzenle ? Check : Pencil, () => { setKariDuzenle(v => !v); setAramaAcik(false) }, kariDuzenle)}
            </span>
            {/* Çekmece oku en sağda (diğer çekmecelerle aynı yerde) */}
            <span className="vk-kd-ok" style={{ display: "flex", flexShrink: 0 }}>
              {!kariDuzenle && dugme(cekmeceKapali ? "Kâri listesini aç" : "Kâri listesini kapat (yalnız seçili kalsın)", <CekmeceOku acik={acik} theme={theme} boyut={16} />, () => kariDuzenYaz({ kapali: !duzen.kapali }), false)}
            </span>
          </div>
        )
      })()}
      {!cekmeceKapali && <div style={{ padding: "2px 10px 10px" }}>
      {aramaAcik && !kariDuzenle && (
        <KariArama theme={theme} listede={listedeKimlikler} onKapat={() => setAramaAcik(false)}
          onSec={(e) => { const id = ekKariEkle(e); if (duzen.gizli.includes(id)) kariGizleDegis(id); setKari(id); setAramaAcik(false) }} />
      )}
      {kariDuzenle && (
        <div style={{ fontSize: "11px", color: theme.textSecondary, lineHeight: 1.45, margin: "0 2px 8px" }}>
          Sıralamak için çipler sürüklenebilir (dokunmatikte kısa basılı tutup). Göz simgesi kâriyi listeden gizler; aramadan eklenenler çarpı ile çıkarılır.
        </div>
      )}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={kariSuruk}>
        <SortableContext items={kariSira} strategy={rectSortingStrategy}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {(kariDuzenle ? sirali : gorunen).map(k => (
              <KariCipi key={k.id} k={k} theme={theme} duzenle={kariDuzenle}
                sec={k.id === kari.id} gizli={duzen.gizli.includes(k.id)}
                calarK={!!(calan && calan.kariId === k.id && durum === "caliyor")}
                onSec={kariSecVeAc} onGizle={kariGizle} onSil={kariCikar} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      </div>}
    </div>
  )
  const kisimAcik = listeAcik || sureAramaAcik
  const kisimDegis = () => { if (kisimAcik) { setListeAcik(false); setSureAramaAcik(false); setSureSorgu("") } else setListeAcik(true) }
  const B_kisimlar = (
    <div className="vk-kd-kutu" data-acik={kisimAcik ? "1" : "0"} style={kutuStil(kisimAcik, theme)}>
      <KutuDal acik={kisimAcik} tohum={2} theme={theme} />
      {/* KISIMLAR (15 Kasım 2026) — arama başlığa alındı; Cüz/Sûre/Âyet kutuları da çekmeceyle gizlenir. Başlık satırı: KISIMLAR · seçili biçim; sağda sûre araması ve
          çekmece oku. Çekmece kapalıyken Cüz/Sûre/Âyet kutuları da listeyle birlikte gizlenir. */}
      {(() => {
        const turAdi = TURLER.find(t => t.id === tur)?.ad || ""
        const ozetYazi = liste.durum === "hazir" && tur !== "ayet" && varSayisi < toplamSayi && !liste.yedek
          ? `${varSayisi} / ${toplamSayi} ${tur === "cuz" ? "cüz" : "sûre"}`
          : tur === "cuz" ? "30 cüz" : tur === "sure" ? "114 sûre" : sureAdi(ayetSure)
        const dugme = (etiket, icerik, tikla, basili) => (
          <button onClick={tikla} aria-pressed={basili} aria-label={etiket} title={etiket}
            style={{
              width: "32px", height: "32px", borderRadius: "50%", border: "none", cursor: "pointer", padding: 0,
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              background: basili ? `${ac}33` : "transparent", color: basili ? ac : theme.textSecondary,
            }}>
            {icerik}
          </button>
        )
        return (
          <div style={BASLIK_SATIR}>
            <button onClick={kisimDegis} aria-expanded={kisimAcik} style={{ ...BASLIK_DUGME, color: theme.text }}>
              <BookOpen size={16} color={theme.textSecondary} style={{ flexShrink: 0 }} />
              <span style={{ flex: 1, minWidth: 0, fontSize: "12.5px", fontWeight: 600, lineHeight: 1.25, color: kisimAcik ? ac : undefined }}>
                Kısımlar
                <span className="vk-kd-alt" style={{ display: "block", fontSize: "10px", fontWeight: 400, color: theme.textSecondary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  <span className="vk-kd-alt-ic"><span style={{ color: ac, fontWeight: 600 }}>{turAdi}</span> · {ozetYazi}</span>
                </span>
              </span>
            </button>
            <span className="vk-kd-yan" style={{ display: "flex", alignItems: "center", gap: "2px", flexShrink: 0 }}>
              {(tur === "sure" || tur === "ayet") && dugme("Sûre ara", <Search size={16} />, () => { setSureAramaAcik(v => !v); setSureSorgu("") }, sureAramaAcik)}
            </span>
            <span className="vk-kd-ok" style={{ display: "flex", flexShrink: 0 }}>
              {dugme(kisimAcik ? "Kısımları kapat" : "Kısımları ve listeyi aç", <CekmeceOku acik={kisimAcik} theme={theme} boyut={16} />, kisimDegis, false)}
            </span>
          </div>
        )
      })()}
      {kisimAcik && <div style={{ padding: "2px 10px 10px" }}>
      {listeAcik && (
        <>
          <div role="radiogroup" aria-label="Okuma biçimi" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "6px", marginBottom: "4px" }}>
            {TURLER.map(t => {
              const vr = !!kari.kaynaklar[t.id]
              const sec = vr && t.id === tur
              return (
                <button key={t.id} role="radio" aria-checked={sec} aria-disabled={!vr} disabled={!vr}
                  onClick={() => vr && setTur(t.id)}
                  title={vr ? `${t.ad} ${t.id === "ayet" ? "âyet" : t.id === "cuz" ? "cüz" : "sûre"} dinle` : `${kari.ad} için ${t.ad.toLocaleLowerCase("tr-TR")} kaydı bulunmuyor`}
                  style={{
                    padding: "8px 4px", borderRadius: "10px", fontFamily: "inherit", fontSize: "13px",
                    fontWeight: sec ? 700 : 500, cursor: vr ? "pointer" : "not-allowed",
                    border: `1px solid ${sec ? ac : theme.border}`,
                    background: sec ? ac : vr ? "transparent" : kapaliZemin(theme),
                    color: sec ? ac : vr ? theme.text : theme.textSecondary,
                    opacity: vr ? 1 : 0.65, lineHeight: 1.15, ...secimCerceve(theme, sec),
}}><SecimSusu sec={sec} theme={theme} dal={false} />
                  {t.ad}
                  {!vr && <span style={{ display: "block", fontSize: "9.5px", letterSpacing: "0.3px", marginTop: "1px" }}>kayıt yok</span>}
                </button>
              )
            })}
          </div>
          {kaynak && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", fontSize: "11px", color: theme.textSecondary, margin: "6px 2px 8px" }}>
              <span style={{ minWidth: 0 }}>
                {liste.durum === "hazir" && tur !== "ayet" && varSayisi < toplamSayi && !liste.yedek
                  ? `Bu kayıtta ${varSayisi} / ${toplamSayi} ${tur === "cuz" ? "cüz" : "sûre"} var`
                  : tur === "ayet" ? "Sûre seçilip başlanacak âyete dokunulabilir" : tur === "cuz" ? "Tam hatim · 30 cüz" : "114 sûre"}
              </span>
              <a href={kaynak.sayfa} target="_blank" rel="noopener noreferrer"
                style={{ display: "inline-flex", alignItems: "center", gap: "3px", color: theme.textSecondary, textDecoration: "none", whiteSpace: "nowrap", flexShrink: 0 }}>
                {kaynak.ad} <ExternalLink size={11} />
              </a>
            </div>
          )}
        </>
      )}
      {/* SÛRE ARAMASI — ad (Türkçe büyük/küçük harf, şapka, tire fark etmez) ya da numara */}
      {sureAramaAcik && (tur === "sure" || tur === "ayet") && (
        <div style={{ marginBottom: "8px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <input value={sureSorgu} onChange={e => setSureSorgu(e.target.value)} autoFocus enterKeyHint="search"
              placeholder="Sûre adı ya da numarası (ör. Âl-i İmrân, Yâsîn, 36)" aria-label="Sûre ara"
              onKeyDown={e => {
                if (e.key === "Enter" && sureSonuc && sureSonuc.length) {
                  if (tur === "ayet") { setAyetSure(sureSonuc[0]); setSureAramaAcik(false); setSureSorgu(""); setListeAcik(true) }
                }
                if (e.key === "Escape") { setSureAramaAcik(false); setSureSorgu("") }
              }}
              style={{ flex: 1, minWidth: 0, padding: "7px 10px", borderRadius: "10px", border: `1px solid ${theme.border}`, background: theme.background, color: theme.text, fontFamily: "inherit", fontSize: "13px" }} />
            {sureSorgu && (
              <button onClick={() => setSureSorgu("")} aria-label="Aramayı temizle"
                style={{ width: "28px", height: "28px", borderRadius: "50%", border: "none", background: "transparent", color: theme.textSecondary, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <X size={14} />
              </button>
            )}
          </div>
          {sureSonuc && !sureSonuc.length && (
            <div style={{ fontSize: "11px", color: theme.textSecondary, margin: "6px 2px 0" }}>Bu adla bir sûre bulunamadı.</div>
          )}
          {/* Âyet kipinde: bulunan sûreler düğme olarak — dokununca o sûrenin âyetleri açılır */}
          {tur === "ayet" && sureSonuc && sureSonuc.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "5px", marginTop: "6px" }}>
              {sureSonuc.slice(0, 12).map(n => (
                <button key={n} onClick={() => { setAyetSure(n); setSureAramaAcik(false); setSureSorgu(""); setListeAcik(true) }}
                  style={{ ...parcaStil(true, n === ayetSure, true), padding: "5px 9px", flex: "0 0 auto" }}>
                  <span style={{ opacity: 0.6 }}>{n}</span> {sureAdi(n)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PARÇALAR */}
      {liste.durum === "yukleniyor" && (
        <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "14px 4px", fontSize: "12.5px", color: theme.textSecondary }}>
          <Loader2 size={15} className="vk-don" /> Kayıt listesi hazırlanıyor…
        </div>
      )}
      {liste.durum === "hata" && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", padding: "10px", borderRadius: "10px", border: `1px solid ${theme.border}`, fontSize: "12.5px", color: theme.textSecondary }}>
          <span>Kayıt listesi şu an alınamadı.</span>
          <OneriDugmesi tur="ikincil" theme={theme} onClick={liste.tekrar} style={{ padding: "6px 10px", fontSize: "12px" }}><RotateCcw size={13} /> Tekrar dene</OneriDugmesi>
        </div>
      )}
      {liste.durum === "hazir" && listeAcik && tur === "cuz" && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(46px, 1fr))", gap: "6px" }}>
            {liste.parcalar.filter(p => p.no !== "dua").map(p => (
              <button key={p.no} disabled={!p.var} aria-label={`${p.no}. Cüz${p.var ? "" : " — kayıtta yok"}`}
                title={p.var ? `${p.no}. Cüz` : "Bu cüz kayıtta bulunmuyor"}
                onClick={() => p.var && parcaTikla(p.no)} style={parcaStil(p.var, aktifMi(p.no), false, listeSirasiNo(p.no))}>
                {simge(p.no)}{p.no}{sira(p.no)}
              </button>
            ))}
          </div>
          {liste.parcalar.some(p => p.no === "dua") && (
            <button onClick={() => parcaTikla("dua")} style={{ ...parcaStil(true, aktifMi("dua"), true, listeSirasiNo("dua")), width: "100%", marginTop: "6px", textAlign: "center" }}>
              {simge("dua")}Hatim duası{sira("dua")}
            </button>
          )}
        </>
      )}
      {liste.durum === "hazir" && tur === "sure" && (listeAcik || (sureAramaAcik && sureSonuc)) && (
        <div style={{ maxHeight: "300px", overflowY: "auto", overscrollBehavior: "contain", paddingRight: "2px",
          display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(132px, 1fr))", gap: "6px" }}>
          {(sureAramaAcik && sureSonuc
            ? sureSonuc.map(n => liste.parcalar.find(p => p.no === n)).filter(Boolean)
            : liste.parcalar).map(p => (
            <button key={p.no} disabled={!p.var} aria-label={`${sureAdi(p.no)} Sûresi${p.var ? "" : " — kayıtta yok"}`}
              title={p.var ? `${p.no}. ${sureAdi(p.no)}` : "Bu sûre kayıtta bulunmuyor"}
              onClick={() => p.var && parcaTikla(p.no)} style={parcaStil(p.var, aktifMi(p.no), true, listeSirasiNo(p.no))}>
              {simge(p.no)}<span style={{ opacity: 0.6, fontVariantNumeric: "tabular-nums" }}>{p.no}</span> {sureAdi(p.no)}{sira(p.no)}
            </button>
          ))}
        </div>
      )}
      {liste.durum === "hazir" && listeAcik && tur === "ayet" && (
        <>
          <select value={ayetSure} onChange={e => setAyetSure(+e.target.value)} aria-label="Sûre"
            style={{ width: "100%", padding: "8px 10px", borderRadius: "10px", border: `1px solid ${theme.border}`, background: theme.background, color: theme.text, fontFamily: "inherit", fontSize: "13px", marginBottom: "8px" }}>
            {SURE_ADLARI.map((ad, i) => <option key={i} value={i + 1}>{i + 1}. {ad} · {AYET_SAYILARI[i]} âyet</option>)}
          </select>
          <div style={{ maxHeight: "220px", overflowY: "auto", overscrollBehavior: "contain", paddingRight: "2px",
            display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(40px, 1fr))", gap: "5px" }}>
            {ayetNolari.map(a => (
              <button key={a} aria-label={`${sureAdi(ayetSure)} ${a}. âyetten dinle`} onClick={() => dokun(ayetSure, a)}
                style={{ ...parcaStil(true, aktifMi(ayetSure, a), false), padding: "6px 0", fontSize: "12px" }}>
                {a}
              </button>
            ))}
          </div>
        </>
      )}
      </div>}
    </div>
  )
  const B_kalan = (
    <>
      {/* KALDIĞINIZ YER */}
      {!calan && son && (
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: "10px", marginTop: "12px", padding: "8px 10px", borderRadius: "11px", background: `${ac}0a` }}>
          {/* Kenar: kesik çizgi yerine minik kesik dallar (28 Aralık 2026) */}
          <MiniDalCerceve theme={theme} kesik olcek={0.9} yaricap={11} tasma={1} tohum={4} />
          <History size={16} color={ac} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1, minWidth: 0, fontSize: "12.5px", color: theme.text, lineHeight: 1.3 }}>
            Kaldığınız yer
            <span className="vk-kd-alt" style={{ display: "block", fontSize: "11.5px", color: theme.textSecondary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              <span className="vk-kd-alt-ic">{kariBul(son.kariId)?.ad} · {gecmisKonumu(son)}</span>
            </span>
          </span>
          <button onClick={() => (sonSecim ? setSonSecim(null) : saklaIste(son, setSonSecim))} aria-label="Sakla" title="Sakla"
            style={{ width: "30px", height: "30px", borderRadius: "50%", flexShrink: 0, padding: 0, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", border: "none", background: "transparent", color: sonSecim ? ac : theme.textSecondary }}>
            <Bookmark size={15} fill={sonSecim ? ac : "none"} />
            <HizbYildizi renk={ac} pay={1} />
          </button>
          <OneriDugmesi tur="birincil" theme={theme} onClick={() => devamEt()} style={{ padding: "7px 12px", fontSize: "12.5px" }}><Play size={13} /> {son.bitti ? "Baştan" : "Devam"}<DalSarma renk={ac} pay={4} sure={700} /></OneriDugmesi>
        </div>
      )}
      {!calan && son && sonSecim && (
        <div style={{ padding: "0 10px" }}><SaklaSecimi g={son} theme={theme} kapat={() => setSonSecim(null)} /></div>
      )}
    </>
  )
  const B_son = (
    <>
      <SonDinlenenler theme={theme} satirlar={cekmeceSatirlari} sakliler={sakliler} onDevam={devamEt} onSakliCal={sakliCal} />
    </>
  )
  const B_ayarlar = (
    <>
      {/* AYARLAR — başlığa dokununca katlanır (seçim cihazda saklanır) */}
      <div className="vk-kd-kutu" data-acik={ayarlarAcik ? "1" : "0"} style={kutuStil(ayarlarAcik, theme, { marginTop: "10px" })}>
        <KutuDal acik={ayarlarAcik} tohum={3} theme={theme} />
        <button onClick={() => ayarlarAcikYaz(!ayarlarAcik)} aria-expanded={ayarlarAcik}
          style={{
            width: "100%", display: "flex", alignItems: "center", gap: "8px", padding: "9px 10px", margin: 0,
            background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left", color: theme.text,
            borderBottom: ayarlarAcik ? `1px solid ${theme.border}` : "none",
          }}>
          <Settings2 size={16} color={theme.textSecondary} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1, minWidth: 0, fontSize: "12.5px", fontWeight: 600, lineHeight: 1.25, color: ayarlarAcik ? ac : undefined }}>
            Dinleme ayarları
            {!ayarlarAcik && (
              <span className="vk-kd-alt" style={{ display: "block", fontSize: "10px", fontWeight: 400, color: theme.textSecondary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                <span className="vk-kd-alt-ic">{[hapIlerleme && "İlerleme görünümü", dinle?.surekli && "Sürekli çalma", cl.acik && tur !== "ayet" && "Çalma listesi"].filter(Boolean).join(" · ") || "Tümü kapalı"}</span>
              </span>
            )}
          </span>
          <span className="vk-kd-ok" style={{ display: "flex", flexShrink: 0 }}><CekmeceOku acik={ayarlarAcik} theme={theme} boyut={16} /></span>
        </button>
        {ayarlarAcik && <div style={{ padding: "0 10px 4px" }}>
        {/* İlerleme görünümü: başka sayfadaki hapta çizgi, küçük hâlde halka */}
        <div role="switch" aria-checked={hapIlerleme} onClick={() => hapIlerlemeYaz(!hapIlerleme)}
          style={{ display: "flex", alignItems: "center", gap: "8px", padding: "7px 0", cursor: "pointer", borderBottom: `1px solid ${theme.border}` }}>
          <Hourglass size={16} color={hapIlerleme ? ac : theme.textSecondary} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1, minWidth: 0, fontSize: "12px", color: theme.text, lineHeight: 1.25 }}>
            İlerleme görünümü
            <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>
              {hapIlerleme ? "Başka sayfadaki küçük oynatıcıda ilerleme görünür (küçültülünce halka)" : "Başka sayfadaki küçük oynatıcıda ilerleme gösterilmez"}
            </span>
          </span>
          <IosSwitch acik={hapIlerleme} theme={theme} boyut={0.72} />
        </div>
        <div role="switch" aria-checked={!!dinle?.surekli} onClick={() => dinle && dinle.setSurekli(!dinle.surekli)}
          style={{ display: "flex", alignItems: "center", gap: "8px", padding: "7px 0", cursor: "pointer", borderBottom: `1px solid ${theme.border}` }}>
          <Repeat size={16} color={dinle?.surekli ? ac : theme.textSecondary} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1, minWidth: 0, fontSize: "12px", color: theme.text, lineHeight: 1.25 }}>
            Sürekli çalma
            <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>
              {tur === "ayet" ? "Sûre bitince sıradaki sûreye geçer" : `Bitince sıradaki ${tur === "cuz" ? "cüz" : "sûre"} çalar`}
            </span>
          </span>
          <IosSwitch acik={!!dinle?.surekli} theme={theme} boyut={0.72} />
        </div>
        <div role="switch" aria-checked={cl.acik} aria-disabled={tur === "ayet"}
          onClick={() => { if (tur === "ayet") return; const a = !cl.acik; calmaListesiYaz({ acik: a }); if (a) { setListeAcik(!(lt && lt.kalan)); setSureAramaAcik(false) } }}
          style={{ display: "flex", alignItems: "center", gap: "8px", padding: "7px 0", cursor: tur === "ayet" ? "not-allowed" : "pointer", borderBottom: `1px solid ${theme.border}`, opacity: tur === "ayet" ? 0.55 : 1 }}>
          <ListMusic size={16} color={cl.acik && tur !== "ayet" ? ac : theme.textSecondary} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1, minWidth: 0, fontSize: "12px", color: theme.text, lineHeight: 1.25 }}>
            Çalma listesi
            <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>
              {tur === "ayet" ? "Sûre ya da cüz kipinde kullanılabilir"
                : cl.acik ? `${tur === "cuz" ? "Cüzlere" : "Sûrelere"} dokunarak listeye eklenebilir; liste sırayla çalar`
                  : `Birden fazla ${tur === "cuz" ? "cüz" : "sûre"} seçilip sırayla dinlenebilir`}
            </span>
          </span>
          <IosSwitch acik={cl.acik && tur !== "ayet"} theme={theme} boyut={0.72} />
        </div>
        {dinle && (
          <OtomatikDurdurmaSecici anahtarli theme={theme} uyku={dinle.uyku} baslik="Otomatik kapanma" eylem="kapanacak"
            aciklama="Seçilen süre sonunda dinleme durur; kaldığınız yer saklanır" />
        )}
        </div>}
      </div>
    </>
  )
  const B_liste = (
    <>
      {/* ÇALMA LİSTESİ PANELİ — ayrı bölüm, varsayılan yeri çaların altı (14 Aralık 2026): seçilenler, "Kalanını sıraya göre ekle", Döngü, Rastgele, çal, temizle */}
      {cl.acik && lt && liste.durum === "hazir" && (() => {
        const ad = (n) => (tur === "cuz" ? (n === "dua" ? "Hatim duası" : `${n}. Cüz`) : sureAdi(n))
        const sirasi = listeSirasi(tur, cl)
        const varMi = (n) => liste.parcalar.some(p => p.no === n && p.var)
        const ilk = sirasi.find(varMi)
        // Döngü / Rastgele: açıkken Kalanını sıraya göre ekle düğmesi gibi çerçeveli ve vurgulu
        const secmeli = (acik, simge, yazi, ipucu, onClick) => (
          <button onClick={onClick} aria-pressed={acik} title={ipucu}
            style={{
              flex: "0 0 auto", display: "flex", alignItems: "center", justifyContent: "center", gap: "5px",
              padding: "7px 10px", borderRadius: "10px", cursor: "pointer", fontFamily: "inherit", fontSize: "12px", fontWeight: 600,
              border: `1.5px solid ${acik ? ac : theme.border}`, background: acik ? `${ac}22` : "transparent",
              color: acik ? ac : theme.text, boxShadow: acik ? `0 0 0 3px ${ac}33` : "none",
              ...secimCerceve(theme, acik),
            }}>
            <SecimSusu sec={acik} theme={theme} dal={false} />
            {simge} {yazi}
          </button>
        )
        const kalanSayi = sirasi.length - lt.parcalar.length
        // Çekmece: kapalıyken yalnız başlık (Dinleme ayarları gibi) ve kısa özet görünür
        const ozetYazi = [sirasi.length ? `${sirasi.length} parça` : "boş", lt.dongu && "Döngü", lt.rastgele && "Rastgele"].filter(Boolean).join(" · ")
        return (
          <div className="vk-kd-kutu" data-acik={listePaneliAcik ? "1" : "0"} style={kutuStil(listePaneliAcik, theme)}>
            <KutuDal acik={listePaneliAcik} tohum={4} theme={theme} />
            <div role="button" tabIndex={0} aria-expanded={listePaneliAcik}
              onClick={() => listePaneliAcikYaz(!listePaneliAcik)}
              onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); listePaneliAcikYaz(!listePaneliAcik) } }}
              style={{
                display: "flex", alignItems: "center", gap: "8px", padding: "9px 10px", cursor: "pointer", color: theme.text,
                borderBottom: listePaneliAcik ? `1px solid ${theme.border}` : "none",
              }}>
              <ListMusic size={16} color={ac} style={{ flexShrink: 0 }} />
              <span style={{ flex: 1, minWidth: 0, fontSize: "12.5px", fontWeight: 600, lineHeight: 1.25, color: listePaneliAcik ? ac : undefined }}>
                Çalma listesi · {tur === "cuz" ? "Cüz" : "Sûre"}
                <span className="vk-kd-alt" style={{ display: "block", fontSize: "10px", fontWeight: 400, color: theme.textSecondary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  <span className="vk-kd-alt-ic">{listePaneliAcik && suruklemeIpucu
                    ? <span className="vk-cl-ipucu" style={{ color: ac }}>sıra için çipler sürüklenebilir</span>
                    : ozetYazi}</span>
                </span>
                <style>{`@keyframes vk-cl-sil { 0%, 82% { clip-path: inset(0 0 0 0) } 100% { clip-path: inset(0 0 0 100%) } }
.vk-cl-ipucu { display: inline-block; animation: vk-cl-sil 5s linear forwards }
@media (prefers-reduced-motion: reduce) { .vk-cl-ipucu { animation: none } }`}</style>
              </span>
              {listePaneliAcik && lt.parcalar.length > 0 && (
                <button onClick={(e) => { e.stopPropagation(); calmaListesiYaz({ [tur]: { ...lt, parcalar: [], kalan: false } }) }} title="Listeyi temizle" aria-label="Listeyi temizle"
                  style={{ display: "flex", padding: "4px", background: "none", border: "none", cursor: "pointer", color: theme.textSecondary }}>
                  <Trash2 size={14} />
                </button>
              )}
              <span className="vk-kd-ok" style={{ display: "flex", flexShrink: 0 }}><CekmeceOku acik={listePaneliAcik} theme={theme} boyut={16} /></span>
            </div>
            {listePaneliAcik && <div style={{ padding: "8px 10px" }}>
            {lt.parcalar.length === 0 ? (
              <div style={{ fontSize: "11px", color: theme.textSecondary, lineHeight: 1.45, marginBottom: "8px" }}>
                {`Listeye eklemek istediğiniz ${tur === "cuz" ? "cüzlere" : "sûrelere"} KISIMLAR listesinden sırayla dokunabilirsiniz.`}
              </div>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginBottom: "8px" }}>
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={({ active, over }) => {
                  if (!over || active.id === over.id) return
                  const ids = lt.parcalar.map(String)
                  const a = ids.indexOf(String(active.id)), b = ids.indexOf(String(over.id))
                  if (a < 0 || b < 0) return
                  calmaListesiYaz({ [tur]: { ...lt, parcalar: arrayMove(lt.parcalar, a, b) } })
                }}>
                  <SortableContext items={lt.parcalar.map(String)} strategy={rectSortingStrategy}>
                    {lt.parcalar.map((n, i) => (
                      <ListeCipi key={n} n={n} sira={i + 1} ad={ad(n)} vr={varMi(n)} theme={theme}
                        onSil={() => calmaListesiYaz({ [tur]: { ...lt, parcalar: lt.parcalar.filter(x => x !== n) } })} />
                    ))}
                  </SortableContext>
                </DndContext>
                {lt.kalan && kalanSayi > 0 && (
                  <span style={{ display: "inline-flex", alignItems: "center", padding: "3px 8px", borderRadius: "999px", border: `1px dashed ${ac}`, fontSize: "11.5px", color: ac }}>
                    + kalan {kalanSayi} {tur === "cuz" ? "cüz" : "sûre"} sırayla
                  </span>
                )}
              </div>
            )}
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {/* Kalanını sıraya göre ekle: basılıyken liste kapanır, düğme çerçeveli görünür;
                  yeniden basılınca liste açılır, ekleme sürer */}
              <button onClick={() => {
                const k = !lt.kalan
                calmaListesiYaz({ [tur]: { ...lt, kalan: k } })
                setListeAcik(!k)
              }} aria-pressed={lt.kalan}
                title={lt.kalan ? "Kapatılırsa liste yeniden açılır; KISIMLAR okuyla da açılıp ekleme yapılabilir" : "Listede olmayan bütün parçalar doğal sırayla arkaya eklenir"}
                style={{
                  flex: "1 1 170px", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                  padding: "7px 10px", borderRadius: "10px", cursor: "pointer", fontFamily: "inherit", fontSize: "12px", fontWeight: 600,
                  border: `1.5px solid ${lt.kalan ? ac : theme.border}`, background: lt.kalan ? `${ac}22` : "transparent",
                  color: lt.kalan ? ac : theme.text, boxShadow: lt.kalan ? `0 0 0 3px ${ac}33` : "none",
                  ...secimCerceve(theme, lt.kalan),
                }}>
                <SecimSusu sec={lt.kalan} theme={theme} dal={false} />
                {lt.kalan ? <Check size={14} /> : <ListPlus size={14} />} Kalanını sıraya göre ekle
              </button>
              {secmeli(lt.dongu, <Repeat size={14} />, "Döngü",
                lt.dongu ? "Liste bitince baştan çalmaya devam eder" : "Açılırsa liste bitince başa dönülür; kapalıyken liste bir kez çalıp durur",
                () => calmaListesiYaz({ [tur]: { ...lt, dongu: !lt.dongu } }))}
              {secmeli(lt.rastgele, <Shuffle size={14} />, "Rastgele",
                lt.rastgele ? "Listedeki parçalar karışık sırayla çalar" : "Açılırsa listedeki parçalar karışık sırayla çalar",
                () => calmaListesiYaz({ [tur]: { ...lt, rastgele: !lt.rastgele } }))}
              <OneriDugmesi tur="birincil" theme={theme} disabled={!ilk} onClick={() => { const n = listeIlki(tur, varMi); if (n !== undefined && dinle) dinle.baslat({ kariId: kari.id, tur, parca: n }) }} style={{ flex: "0 0 auto", padding: "7px 12px", fontSize: "12px", opacity: ilk !== undefined ? 1 : 0.5, cursor: ilk !== undefined ? "pointer" : "not-allowed" }}>
                <Play size={13} /> Listeyi çal
              </OneriDugmesi>
            </div>
            </div>}
          </div>
        )
      })()}
    </>
  )
  const bolumIcerik = {
    calan: calan ? B_calan : null,
    liste: cl.acik && lt && liste.durum === "hazir" ? B_liste : null,
    kari: B_kari,
    kisimlar: B_kisimlar,
    kalan: !calan && son ? B_kalan : null,
    son: cekmeceSatirlari.length || sakliler.length ? B_son : null,
    ayarlar: B_ayarlar,
  }
  const gorunenBolumler = bolumSirasi.filter(id => bolumIcerik[id])
  return (
    <div ref={kartRef} style={{ scrollMarginTop: "70px" }}>
    <Kart theme={theme} Ikon={Headphones} sus="rahle" baslik="Kur'an Dinle" alt="Hafızlardan cüz, sûre ve âyet kayıtları" bolum={bolum} ozet={ozet}>
      <style>{BOLUM_CSS}</style>
      <DndContext sensors={bolumSensors} collisionDetection={closestCenter} onDragEnd={({ active, over }) => {
        if (!over || active.id === over.id) return
        const a = bolumSirasi.indexOf(active.id), b = bolumSirasi.indexOf(over.id)
        if (a >= 0 && b >= 0) bolumSirasiYaz(arrayMove(bolumSirasi, a, b))
      }}>
        <SortableContext items={gorunenBolumler} strategy={verticalListSortingStrategy}>
          <div className={tutamakIpucu ? "vk-kd-ipucu" : undefined} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {gorunenBolumler.map(id => (
              <SiraliBolum key={id} id={id} ipucu={tutamakIpucu} theme={theme}>{bolumIcerik[id]}</SiraliBolum>
            ))}
          </div>
        </SortableContext>
      </DndContext>
      {/* Kart içi taşma/dönüşüm pencereyi kırpmasın diye gövdeye */}
      {paylasVeri && createPortal(
        <PaylasimPenceresi acik veri={paylasVeri} theme={theme} isMobile={isMobile} kapat={() => setPaylasVeri(null)} />,
        document.body,
      )}
    </Kart>
    </div>
  )
}
