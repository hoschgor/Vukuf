/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* SÜRÜM NOTLARI (20 Aralık 2026) — Ayarlar'da son sürümlerde yapılan değişiklikler.
   Yayınlanan sürümlerin notları sw.js'deki GECMIS'ten gelir (araclar/surum.py yazar, son 40
   sürüm). GECMIS tutulmaya başlamadan önceki değişiklikler aşağıda ÖNCEKİ_NOTLAR'da elle
   yazıldı; ileride bu liste değişmez, yeni notlar yalnız yayinla ile eklenir. */
import SecimSusu, { secimCerceve } from "./SecimSusu"
import { useEffect, useMemo, useState } from "react"
import { ChevronRight } from "lucide-react"
import { surumNotlari, surumAdi, surumSirasi } from "../data/cevrimdisi"

const ONCEKI_NOTLAR = [
  {
    baslik: "19 Aralık 2026", tarih: "2026-12-19",
    notlar: [
      "Kur'ân-ı Kerîm'e İnceleme eklendi: Bir kelimenin ya da harfin âyette, sayfada, sûrede, cüzde ve bütün Kur'ân'da kaç kez geçtiği görülebilir.",
      "Ayarlar kitap düzenine geçti; bölümler arasında sağa sola sürükleyerek ya da noktalara dokunarak geçilebilir.",
      "Okuma ekranlarının Ayarlar paneli de kitap düzeninde açılıyor.",
      "Veriler bölümüne İndirilebilir öğeler eklendi; okuma sesleri, kâri sesleri ve kitaplar tek yerde toplandı.",
      "Bilgisayarda düğmelerin üzerine gelince süsler beliriyor; gereksiz çekmece okları kaldırıldı.",
      "Kerîm sesi artık uygulamanın kendi sunucusundan indiriliyor.",
      "iPhone'da paylaşılan bağlantıları uygulamanın içinde açmak için Bağlantı penceresi eklendi.",
    ],
  },
  {
    baslik: "Aralık 2026 · önceki sürümler", tarih: null,
    notlar: [
      "Ana menü Ayarlar'ı kitap gibi açılan bir düzene geçti.",
      "\"Yeni sürüm hazır\" çubuğuna sürüm notları eklendi; güncelleme düğmesi beklerken dönen bir işaret gösteriyor.",
      "Vukuf Nesih yazı tipi eklendi.",
      "Kur'ân dinlerken âyetler arasındaki bekleme seçilebilir hâle geldi: Kayıttaki, Kısa, Orta ve Uzun.",
      "Oynatıcı açıkken âyete dokunarak o âyeti çalma (Dokunarak âyet seçme) eklendi.",
      "Kur'an Dinle'de çalma listesine Döngü ve Rastgele eklendi; bölümler basılı tutulup sürüklenerek sıralanabiliyor.",
    ],
  },
]

export default function SurumNotlari({ theme }) {
  const [veri, setVeri] = useState(undefined)      // undefined: yükleniyor, null: alınamadı
  useEffect(() => {
    let iptal = false
    surumNotlari().then(v => { if (!iptal) setVeri(v) }).catch(() => { if (!iptal) setVeri(null) })
    return () => { iptal = true }
  }, [])

  const ac = theme.accent
  const mevcut = veri?.surum || null
  const gecmis = (veri?.gecmis || []).filter(k => k && Array.isArray(k.notlar) && k.notlar.length)
    .sort((a, b) => (surumSirasi(b.surum) ?? 0) - (surumSirasi(a.surum) ?? 0))
  // Çalışan sürümden yeni olan (henüz alınmamış) sürümler de görünür; işaretlenir
  const mevcutSira = surumSirasi(mevcut)

  // ── GRUPLAMA (20 Aralık 2026): sürüm sürüm, gün gün, hafta hafta ya da ay ay çekmeceler.
  // En yeni çekmece açık gelir; öbürleri dokununca açılır. Seçim cihazda saklanır.
  const [kip, setKip] = useState(() => { try { const v = localStorage.getItem("vukuf-surum-notlari-kip"); return KIPLER.some(k => k.id === v) ? v : "gun" } catch { return "gun" } })
  const kipSec = (v) => { setKip(v); setAcik({}); try { localStorage.setItem("vukuf-surum-notlari-kip", v) } catch { /* yoksay */ } }
  const [acik, setAcik] = useState({})                  // grup anahtarı → açık mı (yoksa: yalnız ilki açık)

  const gruplar = useMemo(() => {
    // Her kayıt: { surum, tarih (Date | null), baslik, notlar }
    const kayitlar = [
      ...gecmis.map(k => ({ surum: k.surum, tarih: surumTarihi(k.surum), baslik: surumAdi(k.surum), notlar: k.notlar })),
      ...ONCEKI_NOTLAR.map(g => ({ surum: null, tarih: g.tarih ? new Date(`${g.tarih}T12:00:00`) : null, baslik: g.baslik, notlar: g.notlar })),
    ]
    // Yeniden eskiye: tarih, aynı günde yayın sırası; elle yazılan notlar o günün sonunda, tarihsizler en sonda
    kayitlar.sort((x, y) => (y.tarih ? y.tarih.getTime() : -Infinity) - (x.tarih ? x.tarih.getTime() : -Infinity)
      || (surumSirasi(y.surum) ?? -1) - (surumSirasi(x.surum) ?? -1))
    const harita = new Map()
    for (const k of kayitlar) {
      const [anahtar, baslik] = !k.tarih ? ["onceki", "Önceki sürümler"]
        : kip === "surum" ? [k.surum || k.baslik, k.baslik]
        : kip === "gun" ? [gunAnahtari(k.tarih), gunAdi(k.tarih)]
        : kip === "hafta" ? haftaBilgisi(k.tarih)
        : [`${k.tarih.getFullYear()}-${k.tarih.getMonth()}`, `${AYLAR[k.tarih.getMonth()]} ${k.tarih.getFullYear()}`]
      if (!harita.has(anahtar)) harita.set(anahtar, { anahtar, baslik, kayitlar: [] })
      harita.get(anahtar).kayitlar.push(k)
    }
    return [...harita.values()]
  }, [gecmis, kip])

  const etiketi = (surum) => {
    if (!surum) return null
    const s = surumSirasi(surum)
    return surum === mevcut ? "kullanilan" : (mevcutSira != null && s != null && s > mevcutSira ? "yeni" : null)
  }
  const rozet = (e) => e === "kullanilan"
    ? <span style={{ fontSize: "10.5px", color: ac, border: `1px solid ${ac}66`, borderRadius: "999px", padding: "0 7px", whiteSpace: "nowrap" }}>Kullandığınız sürüm</span>
    : e === "yeni" ? <span style={{ fontSize: "10.5px", color: theme.textSecondary, border: `1px solid ${theme.border}`, borderRadius: "999px", padding: "0 7px", whiteSpace: "nowrap" }}>Güncellemeyle gelecek</span>
    : null

  const cekmece = (g, gi) => {
    const ac_ = acik[g.anahtar] ?? gi === 0
    const notSayisi = g.kayitlar.reduce((t, k) => t + k.notlar.length, 0)
    const kullanilanVar = g.kayitlar.some(k => k.surum === mevcut)
    const tekSurum = g.kayitlar.length === 1
    return (
      <div key={g.anahtar} style={{ borderRadius: "12px", border: `1px solid ${kullanilanVar ? `${ac}55` : theme.border}`, background: kullanilanVar ? `${ac}0a` : "transparent", overflow: "hidden" }}>
        <button onClick={() => setAcik(p => ({ ...p, [g.anahtar]: !ac_ }))} aria-expanded={ac_}
          style={{ width: "100%", display: "flex", alignItems: "center", gap: "8px", padding: "10px 12px", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: ac_ ? ac : theme.text }}>{g.baslik}</span>
            <span style={{ display: "block", fontSize: "11px", color: theme.textSecondary, marginTop: "1px" }}>
              {notSayisi} not{g.kayitlar.length > 1 ? ` · ${g.kayitlar.length} yayın` : ""}
            </span>
          </span>
          {kullanilanVar && rozet("kullanilan")}
          <ChevronRight size={15} color={theme.textSecondary} style={{ flexShrink: 0, transform: ac_ ? "rotate(90deg)" : "none", transition: "transform .2s" }} />
        </button>
        {ac_ && (
          <div style={{ padding: "0 12px 10px", display: "flex", flexDirection: "column", gap: "8px" }}>
            {g.kayitlar.map((k, i) => (
              <div key={`${k.surum || k.baslik}-${i}`}>
                {/* Çekmecenin başlığı zaten bu sürümü söylüyorsa alt başlık yok */}
                {!(tekSurum && kip === "surum") && (
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap", fontSize: "11px", color: ac, marginBottom: "2px" }}>
                    <span>{k.baslik}</span>{rozet(etiketi(k.surum) === "yeni" ? "yeni" : null)}
                  </div>
                )}
                <ul style={{ margin: 0, padding: "0 0 0 18px", fontSize: "12.5px", color: theme.text, lineHeight: 1.55 }}>
                  {k.notlar.map((n, j) => <li key={j} style={{ marginTop: j ? "3px" : 0 }}>{n}</li>)}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ fontSize: "12px", color: theme.textSecondary, lineHeight: 1.5, margin: "0 2px" }}>
        {veri === undefined ? "Sürüm bilgisi okunuyor…"
          : mevcut ? <>Kullandığınız sürüm: <span style={{ color: theme.text }}>{surumAdi(mevcut)}</span></>
          : "Sürüm bilgisi uygulama yüklendiğinde görünür."}
      </div>
      <div style={{ display: "flex", gap: "4px", padding: "3px", borderRadius: "12px", border: `1px solid ${theme.border}` }}>
        {KIPLER.map(k => (
          <button key={k.id} onClick={() => kipSec(k.id)} aria-pressed={kip === k.id}
            style={{ flex: 1, padding: "7px 4px", borderRadius: "9px", border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: "12.5px",
              background: kip === k.id ? `${ac}22` : "transparent", color: kip === k.id ? ac : theme.textSecondary, ...secimCerceve(theme, kip === k.id),
}}><SecimSusu sec={kip === k.id} theme={theme} dal={false} />{k.ad}</button>
        ))}
      </div>
      {gruplar.map(cekmece)}
    </div>
  )
}

const KIPLER = [{ id: "surum", ad: "Sürüm" }, { id: "gun", ad: "Gün" }, { id: "hafta", ad: "Hafta" }, { id: "ay", ad: "Ay" }]
const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
const GUNLER = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"]
// "19-12-2026-3" → 19 Aralık 2026 (öğlen; saat dilimi kaymasın)
function surumTarihi(s) {
  const m = /^(\d{2})-(\d{2})-(\d{4})-\d+$/.exec(String(s || ""))
  return m ? new Date(+m[3], +m[2] - 1, +m[1], 12) : null
}
const gunAnahtari = (t) => `${t.getFullYear()}-${t.getMonth()}-${t.getDate()}`
const gunAdi = (t) => `${t.getDate()} ${AYLAR[t.getMonth()]} ${t.getFullYear()}, ${GUNLER[t.getDay()]}`
// Hafta pazartesi başlar: anahtar haftanın pazartesisi, ad "15–21 Aralık 2026"
function haftaBilgisi(t) {
  const pzt = new Date(t); pzt.setDate(t.getDate() - ((t.getDay() + 6) % 7))
  const paz = new Date(pzt); paz.setDate(pzt.getDate() + 6)
  const ad = pzt.getMonth() === paz.getMonth()
    ? `${pzt.getDate()}–${paz.getDate()} ${AYLAR[paz.getMonth()]} ${paz.getFullYear()}`
    : `${pzt.getDate()} ${AYLAR[pzt.getMonth()]} – ${paz.getDate()} ${AYLAR[paz.getMonth()]} ${paz.getFullYear()}`
  return [`h-${gunAnahtari(pzt)}`, ad]
}
