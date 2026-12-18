/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* SÜRÜM NOTLARI (20 Aralık 2026) — Ayarlar'da son sürümlerde yapılan değişiklikler.
   Yayınlanan sürümlerin notları sw.js'deki GECMIS'ten gelir (araclar/surum.py yazar, son 40
   sürüm). GECMIS tutulmaya başlamadan önceki değişiklikler aşağıda ÖNCEKİ_NOTLAR'da elle
   yazıldı; ileride bu liste değişmez, yeni notlar yalnız yayinla ile eklenir. */
import { useEffect, useState } from "react"
import { surumNotlari, surumAdi, surumSirasi } from "../data/cevrimdisi"

const ONCEKI_NOTLAR = [
  {
    baslik: "19 Aralık 2026",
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
    baslik: "Aralık 2026 · önceki sürümler",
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

  const grup = (anahtar, baslik, notlar, etiket) => (
    <div key={anahtar} style={{ padding: "10px 12px", borderRadius: "12px", border: `1px solid ${etiket === "kullanilan" ? `${ac}55` : theme.border}`, background: etiket === "kullanilan" ? `${ac}0c` : "transparent" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "4px" }}>
        <span style={{ fontSize: "12.5px", fontWeight: 600, color: ac }}>{baslik}</span>
        {etiket === "kullanilan" && <span style={{ fontSize: "10.5px", color: ac, border: `1px solid ${ac}66`, borderRadius: "999px", padding: "0 7px" }}>Kullandığınız sürüm</span>}
        {etiket === "yeni" && <span style={{ fontSize: "10.5px", color: theme.textSecondary, border: `1px solid ${theme.border}`, borderRadius: "999px", padding: "0 7px" }}>Güncellemeyle gelecek</span>}
      </div>
      <ul style={{ margin: 0, padding: "0 0 0 18px", fontSize: "12.5px", color: theme.text, lineHeight: 1.55 }}>
        {notlar.map((n, i) => <li key={i} style={{ marginTop: i ? "3px" : 0 }}>{n}</li>)}
      </ul>
    </div>
  )

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ fontSize: "12px", color: theme.textSecondary, lineHeight: 1.5, margin: "0 2px" }}>
        {veri === undefined ? "Sürüm bilgisi okunuyor…"
          : mevcut ? <>Kullandığınız sürüm: <span style={{ color: theme.text }}>{surumAdi(mevcut)}</span></>
          : "Sürüm bilgisi uygulama yüklendiğinde görünür."}
      </div>
      {gecmis.map(k => {
        const s = surumSirasi(k.surum)
        const etiket = k.surum === mevcut ? "kullanilan" : (mevcutSira != null && s != null && s > mevcutSira ? "yeni" : null)
        return grup(k.surum, surumAdi(k.surum), k.notlar, etiket)
      })}
      {ONCEKI_NOTLAR.map(g => grup(g.baslik, g.baslik, g.notlar, null))}
    </div>
  )
}
