/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — KATLANIR BÖLÜM (accordion satırı)
   src/components/Katlanir.jsx

   Ayarlar panelindeki bölümleri açılır çekmeceye çevirir: başlık satırı her
   zaman görünür, içerik yalnız açıkken çizilir.

   ── TASARIM KARARLARI ──────────────────────────────────────────────────────
   • ÖZET BAŞLIKTA. Sağdaki küçük yazı ("38.4 GB ayrıldı", "61 kayıt") bölümü
     AÇMADAN önemli sayıyı gösterir. Amaç, kullanıcının bilgiye ulaşmak için
     çekmece açmak zorunda kalmaması — panel sade dursun ama kör olmasın.
   • YÜKSEKLİK ANİMASYONU YOK, bilerek. İçeriğin yüksekliği önceden bilinmediği
     için `max-height` ile animasyon ya içeriği kırpar ya da abartılı bir tavan
     ister; ikisi de daha önce bu projede sorun çıkardı (Arama.jsx'teki sonuç
     çekmecesinde 2000px sınırı uzun listeleri kesiyordu). Onun yerine içerik
     açılırken kısa bir opaklık + kayma geçişi var; ölçüye hiç dokunulmuyor.
   • İÇERİK KAPALIYKEN HİÇ ÇİZİLMİYOR (`{acik && children}`). Böylece kapalı
     bölümlerdeki efektler/ölçümler de çalışmıyor — panel hafif kalıyor.
   • Kapsayıcı `AltSayfa` her render'da kaydırılabilirliği yeniden ölçtüğü için
     açılıp kapanma onun sürükleme davranışını bozmaz; burada ek iş gerekmiyor.
   ═══════════════════════════════════════════════════════════════════════════ */

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import CekmeceOku from "./CekmeceOku"
import { SayfaKosesi, Kandil } from "./HoverSus"

/* KİTAP KİPİ (18 Aralık 2026) — ana menü Ayarlar'ında akordiyonda birden çok çekmecenin
   alt alta açılması karışık duruyordu. `kitap` verilince bölümler bir fihrist gibi
   listeleniyor; birine girilince öbürleri gizleniyor, bölüm yeni bir sayfa gibi açılıyor
   ve başlığı (geri düğmesiyle) üste yapışıyor. İçerideki alt çekmeceler (ör. Veriler)
   eskisi gibi akordiyon kalıyor. kitap = { gizli, ust, sira, kenar, onceki, sonraki, geri, konum } — ust: geri düğmesinin adı; kenar: yapışkan
   başlığın panel kenarına uzanması (px). */
export const KITAP_STIL = `
@keyframes kt-sayfa { from { opacity: 0; transform: perspective(1100px) rotateY(-9deg) translateX(22px) } to { opacity: 1; transform: none } }
@keyframes kt-fihrist { from { opacity: 0; transform: translateX(-12px) } to { opacity: 1; transform: none } }
@keyframes kt-sayfa-geri { from { opacity: 0; transform: perspective(1100px) rotateY(9deg) translateX(-22px) } to { opacity: 1; transform: none } }
.kt-sayfa { animation: kt-sayfa .26s cubic-bezier(.2,.7,.3,1); transform-origin: left center; touch-action: pan-y }
.kt-sayfa.kt-geri-yon { animation-name: kt-sayfa-geri; transform-origin: right center }
.kt-nokta { width: 6px; height: 6px; padding: 0; border: none; border-radius: 50%; cursor: pointer; transition: transform .2s ease, background .2s ease }
.kt-nokta:hover { transform: scale(1.4) }
.kt-satir { animation: kt-fihrist .2s ease both }
.kt-satir:hover { background: var(--kt-uzeri) }
.kt-satir:active { transform: scale(.985) }
.kt-geri:hover { background: var(--kt-uzeri) }
@media (prefers-reduced-motion: reduce) { .kt-sayfa, .kt-satir { animation: none } }
`

export function KitapSatiri({ theme, Ikon, baslik, ozet, onAc, sira }) {
  return (
    <button
      className="kt-satir"
      onClick={onAc}
      aria-expanded={false}
      style={{
        "--kt-uzeri": `${theme.accent}0d`,
        animationDelay: `${Math.min(sira || 0, 10) * 18}ms`,
        width: "100%", display: "flex", alignItems: "center", gap: "12px",
        padding: "11px 6px", margin: 0, background: "none", border: "none",
        borderBottom: `1px solid ${theme.border}`, borderRadius: 0,
        cursor: "pointer", fontFamily: "inherit", textAlign: "left", color: theme.text,
        transition: "background .15s ease, transform .1s ease",
      }}
    >
      {Ikon && (
        <span aria-hidden="true" style={{
          width: "32px", height: "32px", borderRadius: "10px", flexShrink: 0,
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          background: `${theme.accent}14`, color: theme.accent,
          boxShadow: `inset 0 0 0 1px ${theme.accent}22`,
        }}><Ikon size={15} /></span>
      )}
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "2px" }}>
        <span style={{ fontSize: "14.5px", fontWeight: 500 }}>{baslik}</span>
        {ozet && (
          <span style={{
            fontSize: "11.5px", color: theme.textSecondary,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>{ozet}</span>
        )}
      </span>
      <ChevronRight size={16} aria-hidden="true" className="vk-cok" data-acik="0" style={{ flexShrink: 0, color: theme.textSecondary, opacity: 0.7 }} />
      <SayfaKosesi renk={theme.accent} zemin={theme.background} />
    </button>
  )
}

// Bölüm sayfasının başı: geri · simge + başlık · süs çizgisi. Kaydırırken üstte kalır.
// dar: dar panellerde (okuma ekranı Ayarlar'ı) geri düğmesi yalnız ok — başlığa yer kalsın
// konum = { sira, toplam, git(i) } verilirse süs çizgisinin ortasında sayfa noktaları (dokununca o bölüm)
// duz: yapışkan değil (komşu önizlemesinde)
/* BAŞLIK ŞERİDİ (21 Aralık 2026) — kitap sayfasının başlığı kayan bir şerit: açık bölüm
   ortada, komşu başlıklar iki yanda soluk ve yarım görünür. Şerit parmakla (fare tekerleğiyle)
   kaydırılıp başka başlığa dokununca o bölüme geçilir; yazı tipi panelindeki sekme şeridi gibi.
   Açık başlığa dokunmak eskisi gibi fihriste döner. Sayfa sürüklemesi şeritten başlamaz.
   Kaydırılıp bırakılınca ortaya gelen başlığın bölümü kendiliğinden açılır. */
function BaslikSeridi({ theme, basliklar, sira, git, onAc, Ikon, baslik }) {
  const kutu = useRef(null)
  const ilk = useRef(true)
  const siraRef = useRef(sira); siraRef.current = sira
  const gitRef = useRef(git); gitRef.current = git
  useLayoutEffect(() => {
    const k = kutu.current, el = k && k.querySelector('[aria-current="true"]')
    if (!el) return
    const hedef = el.offsetLeft - (k.clientWidth - el.offsetWidth) / 2
    if (ilk.current) { k.scrollLeft = hedef; ilk.current = false } else k.scrollTo({ left: hedef, behavior: "smooth" })
  }, [sira])
  useEffect(() => {
    const k = kutu.current
    if (!k) return
    /* DURULUNCA GEÇİŞ (21 Aralık 2026): şerit elle kaydırılıp durunca ortadaki başlığın bölümü
       kendiliğinden açılır; ayrıca dokunmak gerekmez. Yalnız parmak / tekerlekle başlayan
       kaydırma sayılır (başlığı ortalayan kod kaydırması geçiş yapmaz). */
    let basili = false, elle = false, t = 0
    const otur = () => {
      if (basili || !elle) return
      elle = false
      const orta = k.scrollLeft + k.clientWidth / 2
      let en = null, fark = Infinity
      k.querySelectorAll("[data-sira]").forEach(b => {
        const d = Math.abs(b.offsetLeft + b.offsetWidth / 2 - orta)
        if (d < fark) { fark = d; en = b }
      })
      if (!en) return
      const j = Number(en.dataset.sira)
      if (j !== siraRef.current) gitRef.current(j)
      else k.scrollTo({ left: en.offsetLeft - (k.clientWidth - en.offsetWidth) / 2, behavior: "smooth" })
    }
    const zamanla = () => { clearTimeout(t); t = setTimeout(otur, 220) }
    const kaydi = () => { if (basili) elle = true; if (elle) zamanla() }
    // Dokunmada kaydırma başlayınca tarayıcı pointercancel gönderiyor: parmak için yalnız touch olayları
    const bas = (e) => { if (e.pointerType === "touch") return; basili = true; clearTimeout(t) }
    const birak = (e) => { if (e.pointerType === "touch") return; basili = false; if (elle) zamanla() }
    const teker = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) { k.scrollBy({ left: e.deltaY, behavior: "smooth" }); e.preventDefault() }
      elle = true; zamanla()
    }
    k.addEventListener("wheel", teker, { passive: false })
    k.addEventListener("scroll", kaydi, { passive: true })
    k.addEventListener("pointerdown", bas); k.addEventListener("touchstart", bas, { passive: true })
    window.addEventListener("pointerup", birak); window.addEventListener("pointercancel", birak)
    window.addEventListener("touchend", birak); window.addEventListener("touchcancel", birak)
    return () => {
      clearTimeout(t)
      k.removeEventListener("wheel", teker); k.removeEventListener("scroll", kaydi)
      k.removeEventListener("pointerdown", bas); k.removeEventListener("touchstart", bas)
      window.removeEventListener("pointerup", birak); window.removeEventListener("pointercancel", birak)
      window.removeEventListener("touchend", birak); window.removeEventListener("touchcancel", birak)
    }
  }, [])
  const solma = "linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent)"
  return (
    <div ref={kutu} data-kaydir-yok="" role="tablist" aria-label="Bölümler" style={{
      position: "relative",   // offsetLeft şeride göre ölçülsün (yapışkan başlığa göre değil)
      flex: 1, minWidth: 0, display: "flex", alignItems: "center", overflowX: "auto", scrollbarWidth: "none",
      overscrollBehaviorX: "contain", touchAction: "pan-x", scrollSnapType: "x proximity", WebkitOverflowScrolling: "touch",
      WebkitMaskImage: solma, maskImage: solma,
    }}>
      <span aria-hidden="true" style={{ flex: "0 0 45%" }} />
      {basliklar.map((b, j) => {
        if (!b) return null
        const ac = j === sira
        const Ik = ac ? (Ikon || b.Ikon) : null
        return (
          <button key={j} role="tab" data-sira={j} aria-current={ac} aria-selected={ac}
            onClick={() => (ac ? onAc() : git(j))}
            aria-expanded={ac ? true : undefined}
            style={{
              flex: "0 0 auto", display: "inline-flex", alignItems: "center", gap: "7px",
              padding: ac ? "6px 12px" : "6px 10px", margin: 0, border: "none", background: "none", cursor: "pointer",
              fontFamily: "inherit", whiteSpace: "nowrap", scrollSnapAlign: "center",
              color: ac ? theme.accent : theme.textSecondary, opacity: ac ? 1 : 0.62,
              fontSize: ac ? "16px" : "13px", fontWeight: ac ? 600 : 500,
              transition: "color .2s ease, opacity .2s ease, font-size .2s ease",
            }}>
            {Ik && <Ik size={16} style={{ flexShrink: 0 }} />}
            {ac ? baslik : b.baslik}
          </button>
        )
      })}
      <span aria-hidden="true" style={{ flex: "0 0 45%" }} />
    </div>
  )
}

export function KitapBasligi({ theme, Ikon, baslik, ust, onAc, kenar = 20, dar = false, konum = null, duz = false }) {
  const cizgi = (yon) => ({
    flex: 1, height: "1px",
    background: `linear-gradient(to ${yon}, transparent, ${theme.accent}66)`,
  })
  return (
    <div style={{
      position: duz ? "relative" : "sticky", top: 0, zIndex: 2,
      margin: `0 -${kenar}px`, padding: `2px ${kenar}px 8px`,
      background: theme.surface,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "6px", minHeight: "40px" }}>
        <button
          className="kt-geri"
          onClick={onAc}
          aria-label={`${ust || "Geri"} listesine dön`}
          title={ust ? `${ust} listesine dön` : "Geri"}
          style={{
            "--kt-uzeri": `${theme.accent}14`,
            display: "inline-flex", alignItems: "center", gap: "2px",
            padding: dar ? "6px" : "6px 10px 6px 4px", margin: 0, border: "none", borderRadius: "999px",
            background: "none", color: theme.textSecondary, cursor: "pointer",
            fontFamily: "inherit", fontSize: "12.5px", flexShrink: 0,
            transition: "background .15s ease",
          }}
        >
          <ChevronLeft size={18} />
          {!dar && ust}
          <Kandil renk={theme.accent} />
        </button>
        {konum && konum.basliklar && konum.toplam > 1 ? (
          <BaslikSeridi theme={theme} basliklar={konum.basliklar()} sira={konum.sira} git={konum.git} onAc={onAc} Ikon={Ikon} baslik={baslik} />
        ) : (
        <button
          onClick={onAc}
          aria-expanded={true}
          style={{
            flex: 1, minWidth: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
            padding: "6px 0", margin: 0, border: "none", background: "none", cursor: "pointer",
            fontFamily: "inherit", color: theme.accent,
          }}
        >
          {Ikon && <Ikon size={16} style={{ flexShrink: 0 }} />}
          <span style={{ fontSize: "16px", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{baslik}</span>
        </button>
        )}
        {/* Başlık ortada kalsın diye geri düğmesi kadar boşluk (görünmez) */}
        <span aria-hidden="true" style={{ visibility: "hidden", display: "inline-flex", alignItems: "center", gap: "2px", padding: dar ? "6px" : "6px 10px 6px 4px", fontSize: "12.5px", flexShrink: 0 }}>
          <ChevronLeft size={18} />{!dar && ust}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "0 18px" }}>
        <span style={cizgi("right")} />
        {konum && konum.toplam > 1 ? (
          <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", flexShrink: 0 }} aria-label={`${konum.toplam} bölümden ${konum.sira + 1}.`}>
            {Array.from({ length: konum.toplam }, (_, i) => (
              <button key={i} className="kt-nokta" onClick={() => konum.git(i)} aria-label={`${i + 1}. bölüm`} aria-current={i === konum.sira}
                style={i === konum.sira
                  ? { background: theme.accent, transform: "rotate(45deg)" }
                  : { background: `${theme.accent}55` }} />
            ))}
          </span>
        ) : (
          <span style={{ width: "6px", height: "6px", transform: "rotate(45deg)", background: theme.accent, opacity: 0.75, flexShrink: 0 }} />
        )}
        <span style={cizgi("left")} />
      </div>
    </div>
  )
}

/* KİTAP SAYFASI (19 Aralık 2026) — açık bölüm sağa/sola sürüklenerek (parmak, kalem ya da
   fare) bir önceki / sonraki bölüme geçer. Sayfa parmağı izler; yanından geçilecek bölümün
   başlığı ve özeti aynı hizada görünür (komsu). Bırakınca yeterince kaydırıldıysa sayfa
   kayarak çekilir ve yeni bölüm girişsiz yerine oturur; değilse geri döner. Dikey kaydırma
   bozulmasın diye yön ilk 10 px'te belirlenir; yazı alanı, kaydırıcı ve yatay kayan şeritlerde
   başlamaz. Bilgisayarda ← → tuşları da çevirir. geri: girişin soldan gelmesi.
   ÇERÇEVE: bölümler arası geçişte panelin yüksekliği eski boyundan yenisine yumuşakça
   büyüyüp küçülür (son yükseklik panel başına saklanır). */
const KAYDIRMA_YOK = "input, textarea, select, [role='slider'], [contenteditable='true'], [data-kaydir-yok]"
const CERCEVE = ".yp-altsayfa, .vukuf-panel, .okuma-panel"
const ARALIK = 28                       // sayfa ile komşu önizlemesi arasındaki boşluk (px)
const sonBoy = new WeakMap()            // çerçeve → { h, t }
let girisAtla = false                   // sürükleyerek çevrilince yeni sayfa girişsiz oturur
function yatayKayanVar(el, kok) {
  for (let n = el; n && n !== kok; n = n.parentElement) {
    if (n.scrollWidth > n.clientWidth + 2 && /(auto|scroll)/.test(getComputedStyle(n).overflowX)) return true
  }
  return false
}
function KomsuOnizleme({ bilgi, taraf, ust, theme, dar }) {
  if (!bilgi) return null
  return (
    <div aria-hidden="true" style={{
      position: "absolute", top: ust, width: "100%", pointerEvents: "none",
      [taraf === "sag" ? "left" : "right"]: `calc(100% + ${ARALIK}px)`,
    }}>
      <KitapBasligi theme={theme} Ikon={bilgi.Ikon} baslik={bilgi.baslik} ust={bilgi.ust} onAc={() => {}} kenar={0} dar={dar} duz />
      {bilgi.ozet && (
        <div style={{ textAlign: "center", fontSize: "12px", color: theme.textSecondary, padding: "10px 8px 0", lineHeight: 1.5 }}>{bilgi.ozet}</div>
      )}
    </div>
  )
}
export function KitapSayfasi({ onOnceki, onSonraki, komsu, theme, dar = false, geri = false, className = "", style, children }) {
  const ref = useRef(null)
  const cbRef = useRef({ onOnceki, onSonraki, komsu })
  cbRef.current = { onOnceki, onSonraki, komsu }
  const [golge, setGolge] = useState(null)       // { onceki, sonraki, ust } — sürüklerken
  const [girissiz] = useState(() => { const g = girisAtla; girisAtla = false; return g })

  // Çerçeve yüksekliği: açılırken önceki sayfanın boyundan yenisine geçiş
  useLayoutEffect(() => {
    const el = ref.current, fr = el?.closest(CERCEVE)
    if (!fr) return
    const k = sonBoy.get(fr)
    if (k && k.t && performance.now() - k.t < 900 && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      const h1 = fr.offsetHeight
      if (Math.abs(h1 - k.h) > 2) {
        const onceki = fr.style.transition
        fr.style.height = `${k.h}px`
        void fr.offsetHeight
        fr.style.transition = `${onceki ? `${onceki}, ` : ""}height .34s cubic-bezier(.2,.75,.25,1)`
        fr.style.height = `${h1}px`
        setTimeout(() => { fr.style.height = ""; fr.style.transition = onceki }, 360)
      }
    }
    const kaydet = () => { if (!fr.style.height) sonBoy.set(fr, { h: fr.offsetHeight, t: 0 }) }
    kaydet()
    let ro = null
    try { ro = new ResizeObserver(kaydet); ro.observe(fr) } catch { /* yoksay */ }
    return () => {
      try { ro && ro.disconnect() } catch { /* yoksay */ }
      const v = sonBoy.get(fr)
      if (v) v.t = performance.now()             // ayrılış anı: yeni sayfa bu boydan başlasın
    }
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    /* AKICILIK (20 Aralık 2026): parmağın konumu kare başına bir kez yazılır (rAF); bırakışta
       hız da hesaba girer — kısa ama hızlı bir fiske de çevirir; kayış süresi kalan yola ve
       hıza göre (yavaş bırakılan sayfa yavaş, fiskelenen çabuk gider). */
    let bas = null, yatay = null, dx = 0, surukledi = false, bitiyor = false, kare = 0, izler = []
    const yaz = () => {
      kare = 0
      const var_ = dx < 0 ? cbRef.current.onSonraki : cbRef.current.onOnceki
      const x = dx * (var_ ? 1 : 0.18)
      el.style.transform = `translate3d(${x}px,0,0)`
    }
    const sifirla = (anim) => {
      if (kare) { cancelAnimationFrame(kare); kare = 0 }
      el.style.transition = anim ? "transform .3s cubic-bezier(.25,.9,.3,1)" : ""
      el.style.transform = ""
      setTimeout(() => { if (el) { el.style.transition = ""; el.style.willChange = "" } setGolge(null) }, anim ? 320 : 0)
    }
    const asagi = (e) => {
      if (bitiyor || (e.pointerType === "mouse" && e.button !== 0)) return
      if (e.target.closest?.(KAYDIRMA_YOK) || yatayKayanVar(e.target, el)) return
      bas = { x: e.clientX, y: e.clientY, id: e.pointerId }; yatay = null; dx = 0; izler = [{ x: e.clientX, t: e.timeStamp }]
    }
    const hareket = (e) => {
      if (!bas || e.pointerId !== bas.id) return
      const ddx = e.clientX - bas.x, ddy = e.clientY - bas.y
      if (yatay === null) {
        if (Math.abs(ddx) < 10 && Math.abs(ddy) < 10) return
        yatay = Math.abs(ddx) > Math.abs(ddy) * 1.4
        if (!yatay) { bas = null; return }
        try { el.setPointerCapture(e.pointerId) } catch { /* yoksay */ }
        el.style.animation = "none"; el.style.willChange = "transform"
        // Önizleme, kaydırılmış sayfada da başlığın göründüğü hizada dursun
        const sc = (() => { let n = el.parentElement; while (n && !(n.scrollHeight > n.clientHeight && /(auto|scroll)/.test(getComputedStyle(n).overflowY))) n = n.parentElement; return n })()
        const ust = sc ? Math.max(0, sc.getBoundingClientRect().top - el.getBoundingClientRect().top) : 0
        const k = cbRef.current.komsu
        setGolge({ onceki: k ? k(-1) : null, sonraki: k ? k(1) : null, ust })
      }
      dx = ddx
      izler.push({ x: e.clientX, t: e.timeStamp })
      while (izler.length > 2 && e.timeStamp - izler[0].t > 100) izler.shift()
      if (!kare) kare = requestAnimationFrame(yaz)
    }
    const yukari = (e) => {
      if (!bas || e.pointerId !== bas.id) return
      const y = yatay
      bas = null; yatay = null
      if (!y) return
      surukledi = true
      setTimeout(() => { surukledi = false }, 50)
      if (kare) { cancelAnimationFrame(kare); kare = 0 }
      const ilk = izler[0], son = izler[izler.length - 1]
      const hiz = son && ilk && son.t > ilk.t ? (son.x - ilk.x) / (son.t - ilk.t) : 0   // px/ms
      const f = dx < 0 ? cbRef.current.onSonraki : cbRef.current.onOnceki
      const en = el.offsetWidth || 1
      const yeter = Math.abs(dx) > Math.min(70, en * 0.22) || (Math.abs(hiz) > 0.35 && Math.abs(dx) > 18 && Math.sign(hiz) === Math.sign(dx))
      if (yeter && f) {
        // Sayfa sonuna kadar kayar; komşu önizleme tam yerine geldiğinde bölüm değişir
        bitiyor = true
        const yol = (en + ARALIK) * (dx < 0 ? -1 : 1)
        const sure = Math.round(Math.min(280, Math.max(140, Math.abs(yol - dx) / Math.max(Math.abs(hiz), 1.3))))
        el.style.transition = `transform ${sure}ms cubic-bezier(.2,.75,.3,1)`
        el.style.transform = `translate3d(${yol}px,0,0)`
        setTimeout(() => { girisAtla = true; f() }, sure)
      } else sifirla(true)
    }
    const tik = (e) => { if (surukledi) { e.stopPropagation(); e.preventDefault() } }
    const iptal = () => { if (bas && yatay) sifirla(true); bas = null; yatay = null }
    const tus = (e) => {
      if (e.target.closest?.(KAYDIRMA_YOK)) return
      if (e.key === "ArrowRight" && cbRef.current.onSonraki) cbRef.current.onSonraki()
      else if (e.key === "ArrowLeft" && cbRef.current.onOnceki) cbRef.current.onOnceki()
    }
    el.addEventListener("pointerdown", asagi)
    el.addEventListener("pointermove", hareket)
    el.addEventListener("pointerup", yukari)
    el.addEventListener("pointercancel", iptal)
    el.addEventListener("click", tik, true)
    window.addEventListener("keydown", tus)
    return () => {
      el.removeEventListener("pointerdown", asagi)
      el.removeEventListener("pointermove", hareket)
      el.removeEventListener("pointerup", yukari)
      el.removeEventListener("pointercancel", iptal)
      el.removeEventListener("click", tik, true)
      window.removeEventListener("keydown", tus)
    }
  }, [])
  return (
    <div ref={ref} className={`kt-sayfa${geri ? " kt-geri-yon" : ""}${className ? ` ${className}` : ""}`}
      style={{ position: "relative", ...(girissiz ? { animation: "none" } : null), ...style }}>
      <style>{KITAP_STIL}</style>
      {golge && theme && <KomsuOnizleme bilgi={golge.onceki} taraf="sol" ust={golge.ust} theme={theme} dar={dar} />}
      {golge && theme && <KomsuOnizleme bilgi={golge.sonraki} taraf="sag" ust={golge.ust} theme={theme} dar={dar} />}
      {children}
    </div>
  )
}

// stil / className (11 Kasım 2026): yatay Ayarlar'da açılan bölüm öne alınıyor (order), Navbar verir
export default function Katlanir({ theme, ikon: Ikon, baslik, ozet, acik, onAc, children, stil, className, kitap }) {
  if (kitap) {
    kitap.kaydet?.({ baslik, ozet, Ikon, ust: kitap.ust })
    if (kitap.gizli) return null
    if (!acik) return <><style>{KITAP_STIL}</style><KitapSatiri theme={theme} Ikon={Ikon} baslik={baslik} ozet={ozet} onAc={onAc} sira={kitap.sira} /></>
    return (
      <KitapSayfasi style={stil} onOnceki={kitap.onceki} onSonraki={kitap.sonraki} geri={kitap.geri} komsu={kitap.komsu} theme={theme}>
        <KitapBasligi theme={theme} Ikon={Ikon} baslik={baslik} ust={kitap.ust} onAc={onAc} kenar={kitap.kenar} konum={kitap.konum} />
        <div style={{ padding: "10px 2px 14px" }}>{children}</div>
      </KitapSayfasi>
    )
  }
  return (
    <div className={className} style={{ borderBottom: `1px solid ${theme.border}`, ...stil }}>
      <button
        onClick={onAc}
        aria-expanded={acik}
        style={{
          width: "100%", display: "flex", alignItems: "center", gap: "9px",
          padding: "13px 4px", background: "none", border: "none",
          cursor: "pointer", fontFamily: "inherit", textAlign: "left",
          color: acik ? theme.accent : theme.text,
        }}
      >
        {Ikon && <Ikon size={14} style={{ flexShrink: 0, opacity: 0.8 }} />}
        <span style={{ flex: 1, minWidth: 0, fontSize: "14px", fontWeight: 500 }}>
          {baslik}
        </span>
        {ozet && (
          <span style={{
            flexShrink: 0, fontSize: "11px", color: theme.textSecondary,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            maxWidth: "45%",
          }}>{ozet}</span>
        )}
        <CekmeceOku acik={acik} theme={theme} boyut={16} />
      </button>

      {acik && (
        <div className="katlanir-ic" style={{ padding: "0 2px 14px" }}>
          {children}
        </div>
      )}

      <style>{`
        @keyframes katlanir-ac { from { opacity: 0; transform: translateY(-4px) } to { opacity: 1; transform: none } }
        .katlanir-ic { animation: katlanir-ac 0.18s ease }
      `}</style>
    </div>
  )
}
