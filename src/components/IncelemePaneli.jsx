/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* İNCELEME PANELİ (19 Aralık 2026) — Kur'ân'da kelime ve harf sayımı (data/kuranSayim.js).
   Kelime: seçilen kelime harekeli / harekesiz / geniş / içinde geçen biçimde, tıklanan yerden
   önce ve sonra kaç kez geçiyor (âyet, sayfa, sûre, cüz, Kur'ân). Harf: seçilen harf aynı
   kapsamlarda bu kelimeden önce / bu kelimede / sonra kaç kez geçiyor; kapsamların kelime ve
   harf sayıları. Âyetin kelimeleri üstte: panel kapanmadan başka kelimeye geçilebilir.
   Hesap yalnız panel açıkken ve seçim değişince yapılıyor; sonuçlar bellekte tutulmuyor. */
import { useEffect, useMemo, useState } from "react"
import { Hash, Type, Info } from "lucide-react"
import AltSayfa from "./AltSayfa"
import IosSwitch from "./IosSwitch"
import {
  dizinYukle, kelimeSay, harfSay, kapsamOzeti, ayetKelimeleri, kelimeHarfleri, bicimle, HARFLER,
} from "../data/kuranSayim"

const BICIMLER = [
  { id: "harekeli", ad: "Harekeli", aciklama: "Yazıldığı gibi, harekeleriyle birlikte" },
  { id: "harekesiz", ad: "Harekesiz", aciklama: "Hareke ve işaretler sayılmadan" },
  { id: "genis", ad: "Geniş", aciklama: "Harekesiz; ayrıca ى/ي, ؤ/و, ئ/ي, ة/ه aynı sayılır" },
  { id: "icinde", ad: "İçinde geçen", aciklama: "Harekesiz; başka kelimelerin içinde geçtiği yerler de sayılır" },
]
const oku = (k, v) => { try { return localStorage.getItem(k) ?? v } catch { return v } }
const yaz = (k, v) => { try { localStorage.setItem(k, v) } catch { /* yoksay */ } }
const sayi = (n) => (n ?? 0).toLocaleString("tr-TR")

// modu / onModu: İnceleme modu (açıkken mushafta kelimeye dokunmak bu paneli açar)
export default function IncelemePaneli({ theme, kelimeId, arapcaFont = "'KFGQPC Uthmanic', serif", kapat, modu = false, onModu }) {
  const ac = theme.accent
  const [d, setD] = useState(null)
  const [hata, setHata] = useState(false)
  const [secili, setSecili] = useState(null)          // kelime dizini (mushaf sırası)
  const [sekme, setSekme] = useState(() => (oku("vukuf-inceleme-sekme", "kelime") === "harf" ? "harf" : "kelime"))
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

  const kSonuc = useMemo(() => (d && secili != null && sekme === "kelime" ? kelimeSay(d, secili, bicim) : null), [d, secili, bicim, sekme])
  const hSonuc = useMemo(() => (d && secili != null && sekme === "harf" && harf ? harfSay(d, secili, harf, birlestir) : null), [d, secili, harf, birlestir, sekme])
  const ozet = useMemo(() => (d && secili != null && sekme === "harf" ? kapsamOzeti(d, secili) : null), [d, secili, sekme])

  const sekmeSec = (s) => { setSekme(s); yaz("vukuf-inceleme-sekme", s) }
  const bicimSec = (b) => { setBicim(b); yaz("vukuf-inceleme-bicim", b) }
  const birlestirYaz = (v) => { setBirlestir(v); yaz("vukuf-inceleme-birlestir", v ? "1" : "0") }

  const cip = (aktif) => ({
    padding: "6px 11px", borderRadius: "999px", fontSize: "12px", fontFamily: "inherit", cursor: "pointer",
    border: `1px solid ${aktif ? `${ac}88` : theme.border}`, background: aktif ? `${ac}1c` : "transparent",
    color: aktif ? ac : theme.textSecondary, whiteSpace: "nowrap",
  })
  const kutu = { border: `1px solid ${theme.border}`, borderRadius: "12px", background: theme.background, padding: "10px 12px" }
  const hucre = { padding: "7px 6px", textAlign: "center", fontVariantNumeric: "tabular-nums" }

  const yer = d && secili != null ? `${d.sureAd[d.sure[secili]]} · ${d.ayet[secili]}. âyet · ${d.sayfa[secili]}. sayfa · ${d.cuz[secili]}. cüz` : ""

  return (
    <AltSayfa kapat={kapat} theme={theme} baslik="İNCELEME" maxYukseklik="88vh">
      {hata && <div style={{ fontSize: "13px", color: theme.textSecondary, padding: "10px 2px" }}>Mushaf verisi alınamadı; bağlantı denetlenip yeniden denenebilir.</div>}
      {!hata && !d && <div style={{ fontSize: "13px", color: theme.textSecondary, padding: "10px 2px" }}>Hazırlanıyor…</div>}
      {d && secili == null && <div style={{ fontSize: "13px", color: theme.textSecondary, padding: "10px 2px" }}>Bu kelime veride bulunamadı.</div>}

      {d && secili != null && (<>
        <div style={{ fontSize: "11.5px", color: theme.textSecondary, margin: "0 2px 8px" }}>{yer}</div>

        {/* Âyetin kelimeleri — dokununca o kelime incelenir */}
        <div dir="rtl" style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "12px" }}>
          {kelimeler.map(k => (
            <button key={k.i} onClick={() => setSecili(k.i)} aria-pressed={k.i === secili}
              style={{
                fontFamily: arapcaFont, fontSize: "22px", lineHeight: 1.6, padding: "0 10px", borderRadius: "10px", cursor: "pointer",
                border: `1px solid ${k.i === secili ? ac : theme.border}`, background: k.i === secili ? `${ac}18` : "transparent",
                color: k.i === secili ? ac : theme.text,
              }}>{k.metin}</button>
          ))}
        </div>

        {/* Sekmeler */}
        <div style={{ display: "flex", gap: "6px", padding: "3px", borderRadius: "12px", border: `1px solid ${theme.border}`, marginBottom: "12px" }}>
          {[["kelime", "Kelime sayımı", Type], ["harf", "Harf sayımı", Hash]].map(([id, ad, Ikon]) => (
            <button key={id} onClick={() => sekmeSec(id)} aria-pressed={sekme === id}
              style={{
                flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", padding: "8px", borderRadius: "9px",
                border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: "13px",
                background: sekme === id ? `${ac}22` : "transparent", color: sekme === id ? ac : theme.textSecondary,
              }}><Ikon size={14} /> {ad}</button>
          ))}
        </div>

        {sekme === "kelime" && kSonuc && (<>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "6px" }}>
            {BICIMLER.map(b => <button key={b.id} onClick={() => bicimSec(b.id)} style={cip(bicim === b.id)}>{b.ad}</button>)}
          </div>
          <div style={{ fontSize: "11.5px", color: theme.textSecondary, margin: "0 2px 10px", lineHeight: 1.5 }}>
            {BICIMLER.find(b => b.id === bicim)?.aciklama}
          </div>

          <div style={{ ...kutu, display: "flex", alignItems: "center", gap: "14px", marginBottom: "10px" }}>
            <span dir="rtl" style={{ fontFamily: bicim === "harekeli" ? arapcaFont : "'Scheherazade New', 'Amiri', serif", fontSize: "26px", color: ac, lineHeight: 1.5 }}>
              {bicim === "harekeli" ? kSonuc.hedef : bicimle(d.metin[secili], bicim === "icinde" ? "harekesiz" : bicim)}
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: "20px", color: theme.text, fontVariantNumeric: "tabular-nums" }}>{sayi(kSonuc.toplam)} <span style={{ fontSize: "12.5px", color: theme.textSecondary }}>kez · {sayi(kSonuc.sureSayisi)} sûrede</span></div>
              {kSonuc.sira && (
                <div style={{ fontSize: "12px", color: theme.textSecondary, marginTop: "2px" }}>
                  Bu geçiş Kur'ân'da {sayi(kSonuc.sira)}., sûrede {sayi(kSonuc.sureSira)}. sırada
                </div>
              )}
            </div>
          </div>

          <Tablo theme={theme} hucre={hucre} basliklar={["", "Önce", "Sonra", "Toplam"]}
            satirlar={kSonuc.kapsamlar.map(k => [k.ad, sayi(k.once), sayi(k.sonra), sayi(k.toplam)])} />

          {kSonuc.sureler.length > 1 && (
            <div style={{ marginTop: "12px" }}>
              <div style={{ fontSize: "12px", color: theme.textSecondary, margin: "0 2px 6px" }}>En çok geçtiği sûreler</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {kSonuc.sureler.slice(0, 8).map(x => (
                  <span key={x.s} style={{ ...cip(x.s === d.sure[secili]), cursor: "default" }}>{x.ad} · {sayi(x.adet)}</span>
                ))}
              </div>
            </div>
          )}
        </>)}

        {sekme === "harf" && (<>
          <div dir="rtl" style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "6px" }}>
            {(tumHarfler ? HARFLER : harfleri).map(h => (
              <button key={h} onClick={() => setHarf(h)} aria-pressed={harf === h}
                style={{ ...cip(harf === h), fontFamily: "'Scheherazade New', 'Amiri', serif", fontSize: "20px", padding: "0 12px", lineHeight: 1.5, minWidth: "40px" }}>{h}</button>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", margin: "0 2px 10px" }}>
            <button onClick={() => setTumHarfler(!tumHarfler)} style={cip(tumHarfler)}>{tumHarfler ? "Kelimenin harfleri" : "Bütün harfler"}</button>
            <button onClick={() => birlestirYaz(!birlestir)} style={cip(birlestir)} title="ؤ → و, ئ → ي, ى → ي">Hemzeli biçimler ana harfe katılsın</button>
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
            }}>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontSize: "13.5px", color: modu ? ac : theme.text }}>İnceleme modu</span>
              <span style={{ display: "block", fontSize: "11.5px", color: theme.textSecondary, marginTop: "2px", lineHeight: 1.45 }}>
                Açıkken mushafta bir kelimeye dokunulduğunda bu panel o kelimeyle açılır.
              </span>
            </span>
            <IosSwitch acik={modu} theme={theme} />
          </button>
        )}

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
