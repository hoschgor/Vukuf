/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
import SecimSusu, { secimCerceve } from "./SecimSusu"
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import { createPortal } from "react-dom"
import { Sun, Moon, Pencil, Plus, Trash2, X, Droplets } from "lucide-react"
import { rastgeleTema } from "../styles/rastgeleTema"
import { useApp, temaTonu, ozelMi, OZEL_EN_COK } from "../AppContext"
import { themes } from "../styles/themes"
import { mushafYukle, mushafHazirMi } from "../data/mushafVerisi"
import { tecvidAyikla, ozelOkuyusAyikla } from "./MushafKelime"
import AyetRozeti from "./AyetRozeti"
import { CicekliYarimCizim, ciniPalet } from "./CiniAyetRozeti"
import { dalPaleti } from "./DalSusu"
// Yatay telefonda kart düzeni iki sütun, satır düzeni çok sütun (bkz. yatayDuzen.js)
import "./yatayDuzen"
import { sivSil, kaydirSil, geriAlGoster } from "../data/sivSilme"

/* ═══════════════════════════════════════════════════════════════════════════
   TEMA SEÇİCİ — CAMİ + MİHRAP + TEZHİP ROZETLERİ (28 Eylül 2026)
   Üç yerde AYNI bileşen:
     • Navbar → AYARLAR → Tema         (duzen="kart")
     • OkumaEkrani → tema paneli        (duzen="satir": dar, 240 px panel)
     • KuranOkuma → tema paneli         (duzen="satir")

   Yaygın tema kartları yerine uygulamaya özgü bir önizleme amaçlandı.
   Beş taslaktan ikisi seçildi ve birleştirildi:
     ÜSTTE  CAMİ silüeti, ortasında MİHRAP — CANLI ÖNİZLEME — seçili temanın kendi
            renkleriyle besmele, âyet halkası, meal yerine içeriksiz çizgiler
            (uydurma meal yok), lügat rengi, ad kartuşta. Renkler geçişli değişir.
     ALTTA  her tema sekiz yapraklı bir TEZHİP ROZETİ: dış yapraklar zemin,
            iç yapraklar yüzey, çizgiler vurgu, göbek âyet no rengi. Seçili
            rozetin çevresinde yavaş dönen kesikli halka (hareket azaltma
            tercihinde durur).

   Ton anahtarı: Aydınlık · Karanlık · Otomatik (mantık AppContext'te).
   Otomatik'te iki rozet grubu; her tonun favorisi halkalı. Öbür tonun bir
   rozetine dokunulunca önizleme onu gösterir ve "… uygulanacak" notu çıkar.
   ═══════════════════════════════════════════════════════════════════════════ */

// Sıra ve açıklamalar themes.js'ten (tek kaynak): yeni tema eklemek için
// yalnız oraya bir nesne yazmak yeter, seçici kendiliğinden gösterir.
const TEMALAR = Object.entries(themes).map(([id, t]) => ({ id, aciklama: t.aciklama || "" }))

const TON_ADI = { acik: "Aydınlık", koyu: "Karanlık" }

// "Otomatik" simgesi: yarısı dolu daire. lucide'ın SunMoon'u sürüme göre
// bulunmayabildiği için satır içi çiziliyor (bağımlılıksız).
function OtoSimge({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none" />
    </svg>
  )
}

// dar=true (240 px okuma paneli): simge üstte, ad altta — yan yana "Aydınlık"
// sığmıyor ve "Aydı…" diye kesiliyordu.
function TonAnahtari({ theme, tonModu, tonSec, dar }) {
  const secenekler = [
    { id: "acik", ad: "Aydınlık", Simge: Sun },
    { id: "koyu", ad: "Karanlık", Simge: Moon },
    { id: "oto",  ad: "Otomatik", Simge: OtoSimge },
  ]
  return (
    <div role="radiogroup" aria-label="Tema tonu" style={{
      display: "flex", gap: "3px", padding: "3px", borderRadius: "11px",
      background: theme.background, border: `1px solid ${theme.border}`,
    }}>
      {secenekler.map(({ id, ad, Simge }) => {
        const sec = tonModu === id
        return (
          <button
            key={id}
            role="radio"
            aria-checked={sec}
            onClick={() => tonSec(id)}
            style={{
              flex: 1, minWidth: 0,
              display: "flex", flexDirection: dar ? "column" : "row",
              alignItems: "center", justifyContent: "center", gap: dar ? "2px" : "5px",
              padding: dar ? "5px 2px" : "7px 4px", borderRadius: "8px",
              fontSize: dar ? "10.5px" : "12px", fontWeight: sec ? 600 : 400, fontFamily: "inherit",
              color: sec ? theme.accent : theme.textSecondary,
              background: sec ? theme.surface : "transparent",
              // Açık temada surface = background olabiliyor → seçili hâl kenarla da belli olsun
              border: `1px solid ${sec ? `${theme.accent}55` : "transparent"}`,
              boxShadow: sec ? "0 1px 3px rgba(0,0,0,0.16)" : "none",
              cursor: "pointer", whiteSpace: "nowrap",
            }}
          >
            <Simge size={dar ? 15 : 14} />
            <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{ad}</span>
          </button>
        )
      })}
    </div>
  )
}


// Rozet halkasının dönüşü ve dokunma geri bildirimi — bir kez eklenir.
const STIL = `
@keyframes vukufRozetDon { to { transform: rotate(360deg) } }
.vukuf-rozet-halka { transform-origin: 32px 32px; animation: vukufRozetDon 26s linear infinite }
.vukuf-rozet-dugme svg.vukuf-rozet { transition: transform .15s ease }
.vukuf-rozet-dugme:active svg.vukuf-rozet { transform: scale(.93) }
@media (prefers-reduced-motion: reduce) { .vukuf-rozet-halka { animation: none } }
`

const GECIS = "fill .35s ease, stroke .35s ease"

/* ── CAMİ ÖNİZLEME ───────────────────────────────────────────────────────
   Üst kısım cami, ortası mihrap; çiçekler bölümlerin içinde. viewBox 300×262, genişliğe göre
   ölçeklenir. Parçalar ve renkleri (hepsi seçili temadan):
     kubbe · yan kubbeler · kasnak pencereleri · iki kalem minare  → yüzey + vurgu
     cephe (gövde)                                                → yüzey / kenarlık
     kitabe (tema adı)                                            → zemin + vurgu çerçeve
     ORTADA MİHRAP nişi                                           → ZEMİN — içinde besmele,
       âyet halkası, meal yerine içeriksiz çizgiler (uydurma meal yok), lügat parçası
     ROZETLER: ana kubbede, iki yan kanatta ve mihrap köşeliklerinde — seçicideki
       çiçeğin aynısı (RozetSekli), temanın kendi renkleriyle
   Boyamalar `style` ile: tema değişince renkler CSS geçişiyle döner. */
export function RozetSekli({ cx, cy, r, t }) {
  const k = r / 32
  const dis = [], ic = []
  for (let i = 0; i < 8; i++) {
    dis.push(<ellipse key={"d" + i} cx="32" cy="13" rx="7.5" ry="12" transform={`rotate(${i * 45} 32 32)`}
      style={{ fill: t.background, stroke: t.border, strokeWidth: 1.2, transition: GECIS }} />)
    ic.push(<ellipse key={"i" + i} cx="32" cy="17.5" rx="4" ry="7" transform={`rotate(${i * 45 + 22.5} 32 32)`}
      style={{ fill: t.surface, stroke: t.accent, strokeWidth: 1.1, transition: GECIS }} />)
  }
  return (
    <g transform={`translate(${cx - r} ${cy - r}) scale(${k})`}>
      {dis}{ic}
      <circle cx="32" cy="32" r="10" style={{ fill: t.background, stroke: t.accent, strokeWidth: 1.6, transition: GECIS }} />
      <circle cx="32" cy="32" r="4" style={{ fill: t.ayetNoRengi, transition: GECIS }} />
    </g>
  )
}

/* Yatık hilal (alem): ağzı SAĞ ÜSTE bakan, 45° eğik. Yerel koordinatta ağız
   +x yönünde: dış çember (0,0) R, iç çember (0.45R,0) 0.82R; iki büyük yay
   kesişim noktalarında birleşiyor. OTURUŞ (örnek görsellere göre): hilal
   direğin TAM ÜSTÜNDE ORTALI — dış çemberin EN ALT noktası direk ucuna
   (ux,uy) değiyor; o nokta hilalin dolu sırtında kaldığı için (boynuzlar
   ağız yönünden ±54°, alt nokta ağızdan 135° uzakta) direk gövdeye girer. */
export function hilalYolu(ux, uy, R, aci = -45) {
  const d = 0.45 * R, r2 = 0.82 * R
  const kx = (R * R - r2 * r2 + d * d) / (2 * d)
  const ky = Math.sqrt(Math.max(0, R * R - kx * kx))
  const cx = ux, cy = uy - R * 0.96   // hafif gömülü: direk ile hilal arasında boşluk kalmasın
  return {
    d: `M${kx} ${-ky} A${R} ${R} 0 1 0 ${kx} ${ky} A${r2} ${r2} 0 1 1 ${kx} ${-ky} Z`,
    transform: `translate(${cx.toFixed(2)} ${cy.toFixed(2)}) rotate(${aci})`,
  }
}

/* ── ÖNİZLEME METİNLERİ ────────────────────────────────────────────────────
   ÂYET (Bakara 2:32) ELLE YAZILMADI: `kuran-mushaf.json`dan, uygulamanın
   kendi yükleyicisiyle (mushafYukle) okunuyor; kelimeler sayfadaki gibi
   tecvid/özel-okuyuş işaretlerinden ayıklanıyor (KuranOkuma'daki panel
   örneğiyle aynı yol). 5 MB'lık veri yalnız Tema bölümü açıkken ve boşta
   yükleniyor; bellekteyse (Kur'ân ekranı açılmışsa) anında geliyor. Yüklenemezse
   (çevrimdışı ilk açılış) niş boş çizgilerle kalıyor — uydurma metin yok.
   SÖZ: İmam Gazâlî, İhyâ — Kitâbü'l-İlm: ilmin fazileti bahsi (ilim kendi zatında
   lezzetlidir, bu yüzden kendisi için istenir; âhiret saadetine de vesiledir). Kısa
   Türkçe ifadesi — birebir tercüme değil, doğrulanmalı. Ağır değil, ümit verici bir söz seçildi (önceki iki söz: "amelsiz ilim cünûndur",
   "yüz sene ilim okusan…"). Ortadaki "saadet" lügat kelimesi, temanın lügat rengiyle. */
const ORNEK_SURE = 2, ORNEK_AYET = 32
let ornekAyetBellek = null   // { kelimeler: [...] } — modül ömrü boyunca bir kez
function ornekAyetMetni(m) {
  const sure = (m || []).find(x => x.id === ORNEK_SURE)
  const ayet = sure && (sure.ayetler || []).find(a => a.no === ORNEK_AYET)
  if (!ayet || !Array.isArray(ayet.kelimeler) || !ayet.kelimeler.length) return null
  const k = ayet.kelimeler.map(kel => {
    try { return ozelOkuyusAyikla(tecvidAyikla(kel).metin).metin.replace(/\s+/g, " ").trim() } catch { return "" }
  }).filter(Boolean)
  return k.length ? k.join(" ") : null
}
function useOrnekAyet(etkin) {
  const [metin, setMetin] = useState(ornekAyetBellek)
  useEffect(() => {
    if (!etkin || metin) return
    let iptal = false
    const al = () => mushafYukle()
      .then(m => { const t = ornekAyetMetni(m); if (t) { ornekAyetBellek = t; if (!iptal) setMetin(t) } })
      .catch(() => {})
    // Bellekteyse hemen; değilse panel açılış animasyonunu bozmamak için biraz sonra
    const z = setTimeout(al, mushafHazirMi() ? 0 : 350)
    return () => { iptal = true; clearTimeout(z) }
  }, [etkin, metin])
  return metin
}

/* Âyet sonu rozetinin bir yarısı — yan kanatlarda pencere yerine: solda açılış, sağda
   aynalanmış kapanış; mihrabı âyet gibi çerçeveliyor. 11 Kasım 2026'dan beri çiçekli rozetin
   yarısı (CiniAyetRozeti ile aynı yollar, aynı palet); 12 Kasım 2026'da klasik dal kaldırıldı
   (yedeği MushafAyetRozeti.jsx.yedek). */
function RozetYarisi({ x, y, k = 1, ayna = false, renk, t }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${ayna ? -k : k} ${k})`}>
      <CicekliYarimCizim p={ciniPalet(renk, t.surface, t.text, t.lugatHighlight)} />
    </g>
  )
}

// viewBox ve yerleşim — metin katmanı (HTML) aynı sayılardan % hesaplıyor
const VB_Y = -2, VB_G = 300, VB_Y2 = 340
const ZEMIN = 334
const AYIRAC_Y = 283   // âyet ile söz arasındaki süs dalı
const SOZ_UST = 290
const yuzde = (x, y) => ({ left: `${(x / VB_G) * 100}%`, top: `${((y - VB_Y) / (VB_Y2 - VB_Y)) * 100}%` })

// Sivri yaprak: p kök, a açı, L boy, W yarı en (DalSusu'daki yaprağın küçüğü)
function yaprakYolu(x, y, a, L, W) {
  const dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx
  const ux = x + dx * L, uy = y + dy * L
  const c1x = x + dx * L * 0.4 + px * W, c1y = y + dy * L * 0.4 + py * W
  const c2x = x + dx * L * 0.4 - px * W, c2y = y + dy * L * 0.4 - py * W
  const r = (n) => n.toFixed(2)
  return `M${r(x)} ${r(y)} Q${r(c1x)} ${r(c1y)} ${r(ux)} ${r(uy)} Q${r(c2x)} ${r(c2y)} ${r(x)} ${r(y)}Z`
}
function AyiracDali({ y, t }) {
  const { dal, koyu } = dalPaleti(t.accent, t.background)
  const dolgu = koyu ? 0.3 : 0.38, cizgi = koyu ? 0.85 : 0.72
  const s = { transition: GECIS }
  // Simetrik değil: sol kol biraz uzun, yapraklar farklı açılarda; ortada küçük gonca
  const yapraklar = [
    [118, y + 1.2, -2.6, 7, 2.2], [126, y - 1.6, -0.9, 6, 1.9], [136, y + 2.0, 0.9, 6.5, 2.1],
    [164, y - 1.8, -1.2, 6.5, 2.0], [174, y + 1.6, 1.0, 6, 1.9], [182, y - 0.8, -0.35, 7, 2.2],
  ]
  return (
    <g>
      <path d={`M108 ${y + 2} C122 ${y - 5}, 132 ${y + 5}, 146 ${y} M154 ${y} C168 ${y - 5}, 178 ${y + 5}, 192 ${y - 1.5}`}
        style={{ ...s, fill: "none", stroke: dal, strokeWidth: 1.05, strokeLinecap: "round", opacity: 0.85 }} />
      {yapraklar.map(([x, yy, a, L, W], i) => (
        <path key={i} d={yaprakYolu(x, yy, a, L, W)}
          style={{ ...s, fill: dal, fillOpacity: dolgu, stroke: dal, strokeOpacity: cizgi, strokeWidth: 0.6 }} />
      ))}
      <RozetSekli cx={150} cy={y} r={4.2} t={t} />
    </g>
  )
}

/* ── ÖRNEK LÜGAT KELİMESİ (11 Kasım 2026) ─────────────────────────────────
   Örnek sözdeki "saadet" okuma ekranındaki gibi işaretli ve dokunulabilir; anlamı aynı pencerede açılır. Yalnız kök kelime
   işaretli (eki düz yazı); dokununca okuma ekranındaki lügat penceresinin aynısı açılır.
   Anlam uygulamanın lügatinden (data/lugat.json) — 2,5 MB olduğu için ana pakete girmesin
   diye ilk dokunuşta ayrı parça olarak yüklenir. Pencere body'ye taşınıyor (portal): alt
   sayfa transform'lu, içindeki position:fixed ona göre konumlanırdı. */
let lugatBellek = null
function lugatAnlami(kelime) {
  if (lugatBellek) return Promise.resolve(lugatBellek[kelime] || null)
  return import("../data/lugat.json").then(m => { lugatBellek = m.default || m; return lugatBellek[kelime] || null })
}
function OrnekLugat({ t, kelime }) {
  const { theme } = useApp()
  const [p, setP] = useState(null)
  const kutuRef = useRef(null)
  const ac = (e) => {
    e.stopPropagation()
    const r = e.currentTarget.getBoundingClientRect()
    const pw = Math.min(300, window.innerWidth * 0.92)
    const x = Math.max(8, Math.min(r.left + r.width / 2 - pw / 2, window.innerWidth - pw - 8))
    const altta = r.bottom + 8 + 120 <= window.innerHeight
    setP({ x, y: altta ? r.bottom + 8 : null, alt: altta ? null : window.innerHeight - r.top + 8, anlam: undefined })
    lugatAnlami(kelime).then(a => setP(o => (o ? { ...o, anlam: a } : o))).catch(() => setP(o => (o ? { ...o, anlam: null } : o)))
  }
  useEffect(() => {
    if (!p) return
    const tus = (e) => { if (e.key === "Escape") setP(null) }
    window.addEventListener("keydown", tus)
    return () => window.removeEventListener("keydown", tus)
  }, [p])
  const th = theme || t
  return (
    <>
      <span role="button" tabIndex={0} onClick={ac} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ac(e) } }}
        aria-label={`${kelime} — lügat`}
        style={{ color: t.lugatHighlight, borderBottom: `1px dotted ${t.lugatHighlight}`, transition: "color .35s ease", cursor: "pointer", pointerEvents: "auto" }}>
        {kelime}
      </span>
      {p && typeof document !== "undefined" && createPortal(
        <>
          <div onClick={() => setP(null)} style={{ position: "fixed", inset: 0, zIndex: 1299 }} />
          <div ref={kutuRef} role="dialog" aria-label={`${kelime} anlamı`} style={{
            position: "fixed", left: p.x, ...(p.y != null ? { top: p.y } : { bottom: p.alt }),
            background: th.surface, border: `1px solid ${th.border}`,
            borderRadius: "12px", padding: "14px 18px", zIndex: 1300,
            width: "300px", maxWidth: "92vw", maxHeight: "25vh", overflowY: "auto", boxSizing: "border-box",
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)", fontFamily: "inherit", textAlign: "left",
          }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "8px" }}>
              <div style={{ color: th.accent, fontWeight: "bold", fontSize: "16px", marginBottom: "6px" }}>{kelime}</div>
              <button onClick={() => setP(null)} aria-label="Kapat" style={{ background: "none", border: "none", cursor: "pointer", color: th.textSecondary, padding: "2px", display: "flex" }}><X size={14} /></button>
            </div>
            <div style={{ color: th.textSecondary, fontSize: "14px", lineHeight: "1.5" }}>
              {p.anlam === undefined ? "…" : (p.anlam || "Lügatte bulunamadı.")}
            </div>
          </div>
        </>,
        document.body,
      )}
    </>
  )
}

function CamiOnizleme({ t, ad }) {
  const f = (fill, stroke, sw, ek) => ({ fill, stroke, strokeWidth: sw, transition: GECIS, ...ek })
  const yuzey = f(t.surface, t.border, 1.2)
  const hat = f(t.surface, t.accent, 1.1)
  const ayet = useOrnekAyet(true)
  // Sûre adı hattı (SureBasligi/MealPopup ile aynı kaynak: surah-name-v2-icon,
  // U+E000 + sûre no). Font yüklenmediyse HİÇ yazılmıyor — PUA glifi yedek yazı
  // tipinde boş kutu çıkarırdı.
  const [hatVar, setHatVar] = useState(false)
  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts) return
    let iptal = false
    document.fonts.load("26px 'surah-name-v2-icon'", "\uE001")
      .then(y => { if (!iptal) setHatVar(!!(y && y.length)) })
      .catch(() => {})
    return () => { iptal = true }
  }, [])

  // Kutu genişliği → yazı boyları (1 birim = gen/300 px). ResizeObserver: panel
  // genişliği değişince (dönme, masaüstü) yazılar çizimle birlikte ölçeklenir.
  const kutuRef = useRef(null)
  const [gen, setGen] = useState(290)
  useEffect(() => {
    const el = kutuRef.current
    if (!el) return
    const olc = () => { const w = el.clientWidth; if (w) setGen(p => (Math.abs(p - w) > 0.5 ? w : p)) }
    olc()
    let ro
    try { ro = new ResizeObserver(olc); ro.observe(el) } catch {}
    return () => { try { ro && ro.disconnect() } catch {} }
  }, [])
  const k = gen / VB_G

  // Âyet nişe sığmazsa (uzun satır kırılımı, font yüklenmeden ölçüm) yazı küçülür
  const ayetRef = useRef(null)
  const [ayetOlcek, setAyetOlcek] = useState(1)
  useLayoutEffect(() => { setAyetOlcek(1) }, [ayet, gen])
  useLayoutEffect(() => {
    const el = ayetRef.current
    if (!el || !ayet) return
    // En fazla %20 küçülür — okunaklılık sınırı (ilk sürümde %62'ye kadar iniyor,
    // okunmuyordu). Yer darlığı artık alanı büyüterek çözülüyor.
    if (el.scrollHeight > el.clientHeight + 1 && ayetOlcek > 0.8) setAyetOlcek(o => +(o * 0.94).toFixed(3))
  })
  // Önizleme biraz büyüdü, rozet dengeli büyür, söz 2 satırı aşabilir.
  // SIKIŞIK (11 Kasım 2026): yatay telefonda Ayarlar'ın sol sütununda cami ekran boyuna
  // sığsın diye ~250 px'e iniyor → alt sınırlar küçülür, künye kısalır (taşmasın).
  const sikisik = k < 0.95
  const ayetFs = Math.max(sikisik ? 10 : 14, 14.6 * k * ayetOlcek)

  const minare = (x) => (
    <g>
      {/* gövde, iki şerefe, külah, alem */}
      <rect x={x - 6} y="46" width="12" height={ZEMIN - 46} style={yuzey} />
      <rect x={x - 9} y="84" width="18" height="4" rx="1" style={hat} />
      <rect x={x - 9} y="128" width="18" height="4" rx="1" style={hat} />
      <path d={`M${x - 6} 46 L${x} 12 L${x + 6} 46 Z`} style={f(t.accent, t.accent, 1, { fillOpacity: 0.85 })} />
      <line x1={x} y1="12" x2={x} y2="6" style={f("none", t.accent, 1.1)} />
      {/* yatık hilal */}
      <path {...hilalYolu(x, 6.4, 3.1)} style={f(t.accent, "none", 0)} />
    </g>
  )
  const pencere = (x, y, g, h) => (
    <path d={`M${x} ${y + h} L${x} ${y + g / 2} Q${x} ${y}, ${x + g / 2} ${y - 2} Q${x + g} ${y}, ${x + g} ${y + g / 2} L${x + g} ${y + h} Z`}
      style={f(t.background, t.accent, 0.9)} />
  )
  const katman = { position: "absolute", boxSizing: "border-box", pointerEvents: "none" }
  return (
    <div ref={kutuRef} style={{ position: "relative", width: "100%" }}>
      <svg viewBox={`0 ${VB_Y} ${VB_G} ${VB_Y2 - VB_Y}`} width="100%" role="img" aria-label={`${ad} önizlemesi`}
        style={{ display: "block", overflow: "visible", filter: "drop-shadow(0 4px 10px rgba(0,0,0,.12))" }}>
        {minare(20)}
        {minare(280)}

        {/* yan kubbeler + ana kubbe (kasnağıyla) + alem */}
        <path d="M46 112 A32 24 0 0 1 110 112 Z" style={hat} />
        <path d="M190 112 A32 24 0 0 1 254 112 Z" style={hat} />
        <rect x="98" y="88" width="104" height="24" style={yuzey} />
        {[108, 128, 162, 182].map(x => <g key={x}>{pencere(x, 94, 10, 14)}</g>)}
        <path d="M94 90 A56 50 0 0 1 206 90 Z" style={hat} />
        {/* kubbe alemi: direk + iki top + yatık hilal (kubbe içi çiçek kaldırıldı) */}
        <line x1="150" y1="40" x2="150" y2="21" style={f("none", t.accent, 1.4)} />
        <circle cx="150" cy="32" r="2.8" style={f(t.accent, "none", 0)} />
        <circle cx="150" cy="25" r="2" style={f(t.accent, "none", 0)} />
        <path {...hilalYolu(150, 21.5, 7)} style={f(t.accent, "none", 0)} />

        {/* cephe */}
        <rect x="32" y="112" width="236" height={ZEMIN - 112} style={yuzey} />

        {/* kitabe: tema adı */}
        <rect x="100" y="118" width="100" height="20" rx="2" style={f(t.background, t.accent, 1)} />
        <text x="150" y="132.5" textAnchor="middle"
          style={{ fill: t.text, transition: GECIS, fontSize: 12.5, fontWeight: 600, fontFamily: "inherit" }}>
          {ad}
        </text>

        {/* yan kanatlar: çiçek + âyet rozetinin açılış / kapanış yarısı */}
        <RozetSekli cx={49} cy={160} r={12} t={t} />
        <RozetSekli cx={251} cy={160} r={12} t={t} />
        <RozetYarisi x={54} y={246} k={0.95} renk={t.ayetNoRengi || t.accent} t={t} />
        <RozetYarisi x={246} y={246} k={0.95} ayna renk={t.ayetNoRengi || t.accent} t={t} />

        {/* MİHRAP: çerçeve (pîştak) + sivri kemerli niş — metin için genişletildi */}
        <rect x="68" y="144" width="164" height={ZEMIN - 144} style={f(t.surface, t.accent, 1.1)} />
        <path d={`M78 ${ZEMIN} L78 190 C78 168, 124 162, 150 150 C176 162, 222 168, 222 190 L222 ${ZEMIN} Z`}
          style={f(t.background, t.accent, 1.1)} />
        <RozetSekli cx={80} cy={156} r={7} t={t} />
        <RozetSekli cx={220} cy={156} r={7} t={t} />

        {/* âyet henüz yüklenmediyse yer tutucu çizgiler */}
        {!ayet && <>
          <rect x="100" y="198" width="100" height="4" rx="2" style={f(t.textSecondary, "none", 0, { opacity: 0.35 })} />
          <rect x="108" y="210" width="84" height="4" rx="2" style={f(t.textSecondary, "none", 0, { opacity: 0.35 })} />
          <rect x="116" y="222" width="68" height="4" rx="2" style={f(t.textSecondary, "none", 0, { opacity: 0.35 })} />
        </>}

        {/* ÂYET · SÖZ AYIRACI — minik dal (düz çizgi yerine tema renkli minik dal; alttaki söz âyet meali sanılmasın). Renk, meal
            penceresindeki dal süsüyle aynı hesaptan (dalPaleti). */}
        <AyiracDali y={AYIRAC_Y} t={t} />

        {/* zemin çizgisi */}
        <line x1="2" y1={ZEMIN + 0.5} x2="298" y2={ZEMIN + 0.5} style={f("none", t.border, 1.4)} />
      </svg>

      {/* ── NİŞ İÇİ METİN KATMANI (HTML — satır kırma için) ── */}
      {ayet && (
        <div ref={ayetRef} lang="ar" dir="rtl" style={{
          ...katman, ...yuzde(81, 172), width: `${(138 / VB_G) * 100}%`, height: `${((AYIRAC_Y - 6 - 172) / (VB_Y2 - VB_Y)) * 100}%`,
          display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden",
          textAlign: "center", color: t.text, transition: "color .35s ease",
          fontFamily: "'KFGQPC Uthmanic', serif", fontSize: `${ayetFs}px`, lineHeight: 1.7,
          unicodeBidi: "isolate",
        }}>
          <span>
            {ayet}
            {" "}
            <span style={{ display: "inline-block", verticalAlign: "middle" }}>
              <AyetRozeti theme={t} sayi={ORNEK_AYET} size={ayetFs * 1.9} ac={t.ayetNoRengi || t.accent} />
            </span>
            {/* Rozetin yanında sûre adı hattı ("Sûretü'l-Bakara") — kaynak gösterir gibi */}
            {hatVar && (
              <span style={{
                display: "inline-block", verticalAlign: "middle", whiteSpace: "nowrap",
                fontFamily: "'surah-name-v2-icon', serif", fontSize: `${ayetFs * 1.55}px`, lineHeight: 1,
                color: t.accent, opacity: 0.9, transition: "color .35s ease", marginInlineStart: `${ayetFs * 0.35}px`,
              }}>{String.fromCodePoint(0xE000 + ORNEK_SURE)}</span>
            )}
          </span>
        </div>
      )}
      {/* Söz nişin DİBİNE yaslı (söz en altta bitsin) —
          âyetle arasında süs dalı var, meal sanılmasın diye. */}
      <div style={{
        ...katman, ...yuzde(82, SOZ_UST), width: `${(136 / VB_G) * 100}%`,
        height: `${((ZEMIN - 5 - SOZ_UST) / (VB_Y2 - VB_Y)) * 100}%`,
        display: "flex", flexDirection: "column", justifyContent: "flex-end",
        textAlign: "center", color: t.textSecondary, transition: "color .35s ease",
        fontSize: `${Math.max(sikisik ? 8 : 9.5, 8.6 * k)}px`, lineHeight: sikisik ? 1.28 : 1.35, fontFamily: "inherit",
      }}>
        <div style={{ color: t.text, transition: "color .35s ease" }}>
          İlim bizzat lezzetlidir; âhiret{" "}
          <OrnekLugat t={t} kelime="saadet" />ine{" "}de vesiledir.
        </div>
        <div style={{ fontSize: `${Math.max(sikisik ? 7.5 : 8.5, 7.2 * k)}px`, marginTop: `${1.5 * k}px`, opacity: 0.85 }}>
          {sikisik ? "İmam Gazâlî · İhyâ" : "İmam Gazâlî · İhyâ, Kitâbü'l-İlm"}
        </div>
      </div>
    </div>
  )
}

/* ── TEZHİP ROZETİ ───────────────────────────────────────────────────────
   Dış 8 yaprak: zemin / kenarlık · iç 8 yaprak (yarım adım dönük): yüzey /
   vurgu · göbek: zemin + âyet no rengi. Seçiliyse kesikli halka (panel
   vurgusuyla — rozetin kendi rengiyle değil, hangi temada olunursa görünsün). */
function Rozet({ t, secili, boyut, halkaRengi }) {
  const dis = [], ic = []
  for (let i = 0; i < 8; i++) {
    dis.push(<ellipse key={"d" + i} cx="32" cy="13" rx="7.5" ry="12" transform={`rotate(${i * 45} 32 32)`}
      style={{ fill: t.background, stroke: t.border, strokeWidth: 1.2 }} />)
    ic.push(<ellipse key={"i" + i} cx="32" cy="17.5" rx="4" ry="7" transform={`rotate(${i * 45 + 22.5} 32 32)`}
      style={{ fill: t.surface, stroke: t.accent, strokeWidth: 0.9 }} />)
  }
  return (
    <svg className="vukuf-rozet" width={boyut} height={boyut} viewBox="0 0 64 64" aria-hidden="true"
      style={{ display: "block", overflow: "visible" }}>
      {secili && (
        <circle className="vukuf-rozet-halka" cx="32" cy="32" r="31.5" fill="none"
          stroke={halkaRengi} strokeWidth="1.6" strokeDasharray="3.2 3" />
      )}
      {dis}{ic}
      <circle cx="32" cy="32" r="10" style={{ fill: t.background, stroke: t.accent, strokeWidth: 1.5 }} />
      <circle cx="32" cy="32" r="4" style={{ fill: t.ayetNoRengi }} />
    </svg>
  )
}

/**
 * @param theme    görünen (uygulanmış) tema — panelin kendi renkleri için
 * @param duzen    "kart" (Ayarlar, geniş) | "satir" (dar okuma paneli)
 * @param onOzel   Özel'e dokunulunca (düzenleme panelini açar)
 * @param onSec    (id, uygulandiMi) — hazır temaya dokunulunca, seçimden SONRA
 * @param kalemBoyu satir düzeninde Özel kalem simgesinin boyu (okuma barı ölçeği)
 * (sutun eski düzenden kalma; kabul ediliyor, kullanılmıyor)
 */
/* ÇOKLU ÖZEL TEMA (5 Kasım 2026): en çok 10 özel tema (OZEL_EN_COK) listede ayrı ayrı. Dokununca SEÇİLİR
   (hazır temalar gibi, anında); kalem düzenleme panelini açar; ilk tema dışındakilerde çöp kutusu
   siler. Liste dolmadıysa sonda kısa "Yeni tema" düğmesi: görünen temanın renkleriyle yeni
   bir özel tema kurar, seçer ve düzenleme panelini açar. onOzel(tema) düzenlenecek temayı alır. */
/* ── GÖSTERİLEN TEMA (önizleme) — ortak depo (11 Kasım 2026) ──────────────
   Yatay ekranda Ayarlar iki sütun: cami önizlemesi SOLDA ayrı (TemaOnizlemesi), rozetler
   SAĞDA Tema bölümünde (TemaSecici onizlemesiz). Otomatik tonda öbür tonun rozetine
   dokununca önizleme onu göstermeli → "önizlenen tema" iki bileşen arasında paylaşılıyor. */
let onizDurum = null
const onizDinleyici = new Set()
function onizYaz(v) { if (onizDurum === v) return; onizDurum = v; onizDinleyici.forEach(f => f()) }
const onizAbone = (f) => { onizDinleyici.add(f); return () => onizDinleyici.delete(f) }
function useGosterilenTema(theme) {
  const { currentTheme, customTheme, ozelTemalar = [], rastgeleTema: rt, ozelOtoMu } = useApp()
  const onizId = useSyncExternalStore(onizAbone, () => onizDurum, () => onizDurum)
  const ozelBul = (id) => ozelTemalar.find(t => t.id === id)
  const gosterilen = onizId || currentTheme
  const gt = gosterilen === "rastgele" && rt ? rt : ozelMi(gosterilen) ? (ozelBul(gosterilen) || customTheme) : (themes[gosterilen] || theme)
  const gAd = ozelMi(gosterilen) ? (gt.name || "Özel") : gt.name
  const gAciklama = gosterilen === "rastgele" ? "Her dokunuşta yeni renkler · beğenirseniz + ile özel tema olarak kaydedilebilir"
    : ozelMi(gosterilen) ? (ozelOtoMu && ozelOtoMu(gt) ? "Seçili temanın kopyası · düzenlenebilir" : "Kişisel renk ayarları") : (gt.aciklama || "")
  const bekleyenTon = onizId ? temaTonu(gt) : null
  return { gt, gAd, gAciklama, bekleyenTon }
}

function OnizlemeAlani({ theme, dar = false }) {
  const { gt, gAd, gAciklama, bekleyenTon } = useGosterilenTema(theme)
  return (
    <>
      {/* Önizleme panel genişliğince büyür (400 px'e kadar) — mihraptaki âyet ve
          söz küçük ekranda da okunaklı kalsın (küçükken okunmuyordu). */}
      <div className="vts-cami" style={{ maxWidth: "400px", margin: "18px auto 0", padding: "0 2px" }}>
        <CamiOnizleme t={gt} ad={gAd} />
      </div>
      <div style={{
        textAlign: "center", fontSize: dar ? "10.5px" : "11.5px", color: theme.textSecondary,
        margin: "6px 4px 0", minHeight: "1.3em", lineHeight: 1.35,
      }}>
        {bekleyenTon
          ? <>Cihaz {TON_ADI[bekleyenTon].toLocaleLowerCase("tr")} tona geçince uygulanacak</>
          : gAciklama}
      </div>
    </>
  )
}

/* Yatay Ayarlar'ın sol sütunu: cami + tema bilgisi (TemaSecici onizlemesiz ile birlikte) */
export function TemaOnizlemesi({ theme }) {
  const { currentTheme, tonModu } = useApp()
  useEffect(() => { onizYaz(null) }, [currentTheme, tonModu])
  return <div className="vts-onizleme-yan"><OnizlemeAlani theme={theme} /></div>
}

export default function TemaSecici({ theme, duzen = "kart", onOzel, onSec, kalemBoyu, onizlemesiz = false }) {
  const {
    currentTheme, setCurrentTheme, customTheme,
    tonModu, tonSec, tonFavori, sistemTonu,
    ozelTemalar = [], ozelTemaEkle, ozelTemaSil, ozelTemaGeriKoy, rastgeleTema: rt, rastgeleUret, ozelOtoMu,
  } = useApp()
  // Henüz rastgele üretilmediyse rozette gösterilecek örnek (her tonda bir kez)
  const [ornekRastgele] = useState(() => ({ acik: rastgeleTema("acik"), koyu: rastgeleTema("koyu") }))
  const setOnizId = onizYaz
  const dar = duzen === "satir"
  const oto = tonModu === "oto"
  const gruplar = oto ? ["acik", "koyu"] : [tonModu]
  const ozelBul = (id) => ozelTemalar.find(t => t.id === id)

  // Otomatik'te öbür tonun rozetine dokununca tema hemen uygulanmıyor; önizleme
  // yine de onu göstersin. Görünen tema ya da mod değişince sıfırlanır.
  useEffect(() => { setOnizId(null) }, [currentTheme, tonModu])   // eslint-disable-line react-hooks/exhaustive-deps

  function ogeler(ton) {
    const liste = TEMALAR
      .filter(x => themes[x.id] && temaTonu(themes[x.id]) === ton)
      .map(x => ({ ...x, t: themes[x.id] }))
    // Özel: Otomatik'te yalnız kendi tonunun grubunda (iki kez görünmesin);
    // elle seçilmiş tonda her zaman sonda — oluşturma/düzenleme kapısı kaybolmasın.
    for (const ot of ozelTemalar) {
      const otom = ozelOtoMu && ozelOtoMu(ot)
      if (!oto || temaTonu(ot) === ton) liste.push({ id: ot.id, aciklama: otom ? "Seçili temanın kopyası" : "Kişisel renk ayarları", t: ot, ozel: true })
    }
    // RASTGELE (20 Aralık 2026) — o anki tonda üretilir; Otomatik'te yalnız şu anki tonun grubunda
    if (!oto || ton === sistemTonu) {
      const t = rt && temaTonu(rt) === ton ? rt : ornekRastgele[ton]
      liste.push({ id: "rastgele", aciklama: "Her dokunuşta yeni renkler", t, rastgele: true })
    }
    // "Yeni tema" — elle seçilmiş tonda sonda; Otomatik'te yalnız şu anki tonun grubunda.
    // 1. özel tema henüz seçili temanın kopyasıysa yeni tema ona yazılır (liste dolu olsa da)
    const ilkOto = ozelOtoMu && ozelOtoMu(ozelTemalar.find(t => t.id === "custom"))
    if ((ozelTemalar.length < OZEL_EN_COK || ilkOto) && (!oto || ton === sistemTonu)) liste.push({ id: "__yeni", yeni: true })
    return liste
  }

  function duzenle(id) { const t = ozelBul(id); onOzel && onOzel(t || customTheme) }
  function yeniEkle() {
    const t = ozelTemaEkle && ozelTemaEkle()
    if (t) onOzel && onOzel(t)
  }
  function sil(id) {
    const t = ozelBul(id)
    if (!t) return
    ozelTemaSil && ozelTemaSil(id)
    if (ozelTemaGeriKoy) geriAlGoster(`"${t.name}" teması silindi`, () => ozelTemaGeriKoy(t))
  }

  function sec(id) {
    if (id === "__yeni") { yeniEkle(); return }
    if (id === "rastgele") { rastgeleUret && rastgeleUret(); setOnizId(null); onSec && onSec(id, true); return }
    const uygulandi = !oto || temaTonu(themes[id]) === sistemTonu
    setCurrentTheme(id)
    setOnizId(uygulandi ? null : id)
    onSec && onSec(id, uygulandi)
  }

  const seciliMi = (id, ton) => (oto ? tonFavori[ton] === id : currentTheme === id)
  const boyut = dar ? 44 : 54

  return (
    <div className={dar ? "yp-tam" : onizlemesiz ? undefined : "vts-kart"}>
    {/* YATAY TELEFON (kart düzeni): cami önizleme solda sabit, ton anahtarı ve
        rozetler sağda — kabuk ≥540 px ise (yatayDuzen.js, kap sorgusu). Kap
        kendi kendini biçimleyemediği için ızgara bu iç sarmalayıcıda. */}
    <div className={dar || onizlemesiz ? undefined : "vts-kart-ic"}>
      <style>{STIL}</style>
      <TonAnahtari theme={theme} tonModu={tonModu} tonSec={tonSec} dar={dar} />

      {/* ── Cami önizleme (ortada mihrap) — YALNIZ Ayarlar'da. Okuma panelleri
          dar ve zaten arkalarında sayfanın kendisi görünüyor; orada cami yok,
          liste satırlarında soldaki küçük kutu yerine tezhip çiçeği var. ── */}
      {!dar && !onizlemesiz && <div className="vts-onizleme">
        <OnizlemeAlani theme={theme} dar={dar} />
      </div>}

      {oto && (
        <div style={{ fontSize: "11px", color: theme.textSecondary, margin: "10px 2px 0", lineHeight: 1.4, textAlign: dar ? "left" : "center" }}>
          Cihazın ayarına uyar — şu an <b style={{ color: theme.text, fontWeight: 600 }}>{TON_ADI[sistemTonu]}</b>.
          Her ton için bir tema seç.
        </div>
      )}

      {/* ── Rozetler ── */}
      {gruplar.map(ton => (
        <div key={ton} style={{ marginTop: dar ? "12px" : "16px" }}>
          {oto && (
            <div style={{
              fontSize: "10.5px", letterSpacing: "1px", color: theme.textSecondary,
              margin: "0 2px 8px", display: "flex", alignItems: "center", gap: "6px",
            }}>
              {ton === "acik" ? <Sun size={11} /> : <Moon size={11} />}
              {ton === "acik" ? "AYDINLIKTA" : "KARANLIKTA"}
              {ton === sistemTonu && <span style={{ color: theme.accent, letterSpacing: 0 }}>· şu an</span>}
            </div>
          )}
          {dar ? (
            /* Okuma paneli: önceki satır düzeni — soldaki önizleme kutusu yerine rozet.
               Yatay telefonda satırlar 2-3 sütuna dağılıyor (vts-satirlar). */
            <div className="vts-satirlar">
              {ogeler(ton).map(x => {
                if (x.yeni) return (
                  <button key="__yeni" onClick={yeniEkle} title="Görünen temanın renkleriyle özel tema kur ve düzenle"
                    style={{
                      width: "100%", boxSizing: "border-box", display: "flex", alignItems: "center", gap: "10px",
                      padding: "6px 8px", borderRadius: "8px", fontSize: "13px", fontFamily: "inherit",
                      color: theme.accent, background: "transparent", border: `1px dashed ${theme.accent}66`,
                      cursor: "pointer", marginTop: "4px",
                    }}>
                    <span style={{ width: "36px", height: "36px", flexShrink: 0, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", border: `1px dashed ${theme.accent}88` }}>
                      <Plus size={16} />
                    </span>
                    <span style={{ flex: 1, textAlign: "left" }}>Yeni tema</span>
                  </button>
                )
                const secili = seciliMi(x.id, ton)
                const ad = x.ozel ? (x.t.name || "Özel") : x.t.name
                return (
                  <button
                    key={x.id}
                    ref={x.ozel && x.id !== "custom" ? kaydirSil(() => sil(x.id)) : undefined}
                    className="vukuf-rozet-dugme"
                    onClick={() => sec(x.id)}
                    aria-label={ad}
                    aria-pressed={secili}
                    style={{
                      width: "100%", boxSizing: "border-box", display: "flex", alignItems: "center", gap: "10px",
                      padding: "6px 8px", borderRadius: "8px", fontSize: "13px", fontFamily: "inherit",
                      color: secili ? theme.accent : theme.text,
                      background: secili ? `${theme.accent}15` : "transparent",
                      border: "none", cursor: "pointer", marginBottom: "2px", ...secimCerceve(theme, secili),
}}
                  ><SecimSusu sec={secili} theme={theme} dal={false} />
                    <span style={{ flexShrink: 0, padding: "2px" }}>
                      <Rozet t={x.t} secili={secili} boyut={32} halkaRengi={theme.accent} />
                    </span>
                    <span style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
                      <span style={{ display: "block", fontSize: "13px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {ad}
                        {oto && currentTheme === x.id && <span style={{ fontSize: "9.5px", color: theme.accent, marginLeft: "6px" }}>şu an</span>}
                      </span>
                      <span style={{ display: "block", fontSize: "10px", color: theme.textSecondary }}>{x.aciklama}</span>
                    </span>
                    {x.ozel ? (
                      <span style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
                        {x.id !== "custom" && (
                          <span role="button" aria-label={`${ad} temasını sil`} title="Sil"
                            onClick={(e) => sivSil(e, () => sil(x.id))}
                            style={{ display: "flex", padding: "2px", color: theme.textSecondary }}>
                            <Trash2 size={(kalemBoyu || 12) - 1} />
                          </span>
                        )}
                        <span role="button" aria-label={`${ad} temasını düzenle`} title="Düzenle"
                          onClick={(e) => { e.stopPropagation(); duzenle(x.id) }}
                          style={{ display: "flex", padding: "2px", color: theme.textSecondary }}>
                          <Pencil size={kalemBoyu || 12} />
                        </span>
                      </span>
                    ) : x.rastgele ? (
                      <Droplets size={(kalemBoyu || 12) + 1} color={secili ? theme.accent : theme.textSecondary} style={{ flexShrink: 0 }} />
                    ) : secili && <span style={{ fontSize: "10px", color: theme.accent }}>✓</span>}
                  </button>
                )
              })}
            </div>
          ) : (
          <div style={{
              display: "grid",
              gridTemplateColumns: `repeat(auto-fill, minmax(${dar ? 62 : 74}px, 1fr))`,
              gap: dar ? "10px 2px" : "14px 4px",
            }}>
              {ogeler(ton).map(x => {
                if (x.yeni) return (
                  <button key="__yeni" onClick={yeniEkle} title="Görünen temanın renkleriyle özel tema kur ve düzenle"
                    style={{
                      display: "flex", flexDirection: "column", alignItems: "center", gap: "5px",
                      padding: "4px 0", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", minWidth: 0,
                    }}>
                    <span style={{ width: `${boyut}px`, height: `${boyut}px`, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", border: `1.5px dashed ${theme.accent}88`, color: theme.accent }}>
                      <Plus size={Math.round(boyut * 0.38)} />
                    </span>
                    <span style={{ fontSize: dar ? "10.5px" : "11.5px", color: theme.accent }}>Yeni tema</span>
                  </button>
                )
                const secili = seciliMi(x.id, ton)
                const ad = x.ozel ? (x.t.name || "Özel") : x.t.name
                return (
                  <button
                    key={x.id}
                    ref={x.ozel && x.id !== "custom" ? kaydirSil(() => sil(x.id)) : undefined}
                    className="vukuf-rozet-dugme"
                    onClick={() => sec(x.id)}
                    title={`${ad} — ${x.aciklama}`}
                    aria-label={ad}
                    aria-pressed={secili}
                    style={{
                      display: "flex", flexDirection: "column", alignItems: "center", gap: "5px",
                      padding: "4px 0", background: "none", border: "none", cursor: "pointer",
                      fontFamily: "inherit", minWidth: 0, position: "relative",
                    }}
                  >
                    <Rozet t={x.t} secili={secili} boyut={boyut} halkaRengi={theme.accent} />
                    {x.rastgele && (
                      <span aria-hidden="true" style={{
                        position: "absolute", top: `${boyut - 12}px`, left: "50%", marginLeft: `${boyut / 2 - 12}px`,
                        width: "20px", height: "20px", borderRadius: "50%", display: "flex",
                        alignItems: "center", justifyContent: "center",
                        background: theme.surface, border: `1px solid ${theme.border}`,
                      }}>
                        <Droplets size={11} color={theme.textSecondary} />
                      </span>
                    )}
                    {x.ozel && (
                      <span role="button" aria-label={`${ad} temasını düzenle`} title="Düzenle"
                        onClick={(e) => { e.stopPropagation(); duzenle(x.id) }}
                        style={{
                        position: "absolute", top: `${boyut - 12}px`, left: "50%", marginLeft: `${boyut / 2 - 12}px`,
                        width: "20px", height: "20px", borderRadius: "50%", display: "flex",
                        alignItems: "center", justifyContent: "center",
                        background: theme.surface, border: `1px solid ${theme.border}`,
                      }}>
                        <Pencil size={11} color={theme.textSecondary} />
                      </span>
                    )}
                    {x.ozel && x.id !== "custom" && (
                      <span role="button" aria-label={`${ad} temasını sil`} title="Sil"
                        onClick={(e) => sivSil(e, () => sil(x.id))}
                        style={{
                        position: "absolute", top: `${boyut - 12}px`, left: "50%", marginLeft: `${-boyut / 2 - 6}px`,
                        width: "20px", height: "20px", borderRadius: "50%", display: "flex",
                        alignItems: "center", justifyContent: "center",
                        background: theme.surface, border: `1px solid ${theme.border}`,
                      }}>
                        <Trash2 size={10} color={theme.textSecondary} />
                      </span>
                    )}
                    <span style={{
                      fontSize: dar ? "10.5px" : "11.5px", maxWidth: "100%",
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                      color: secili ? theme.accent : theme.textSecondary,
                      fontWeight: secili ? 600 : 400,
                    }}>{ad}</span>
                    {oto && currentTheme === x.id && (
                      <span style={{ fontSize: "9.5px", color: theme.accent, marginTop: "-4px" }}>şu an</span>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      ))}
    </div>
    </div>
  )
}
