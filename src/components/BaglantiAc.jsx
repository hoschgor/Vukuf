/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* BAĞLANTI (13 Aralık 2026) — iPhone ana ekran uygulaması paylaşılan bağlantıyı kendisi
   açamıyor (Safari'ye gidiyor). Kopyalanan mesaj buradan uygulamanın içinde açılır:
   panodan okunur ya da kutuya yapıştırılır; mesajdaki ilk adres çözülür (data/paylasim.js).
   Aynı yoldaysak önce "/"e, sonra hedefe gidilir: ekran yeniden açılıp hedefi okusun. */
import { useState } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { ClipboardPaste, ArrowRight } from "lucide-react"
import AltSayfa from "./AltSayfa"
import { DalSarma } from "./HoverSus"
import { baglantiCoz, paylasimiHazirla } from "../data/paylasim"

export default function BaglantiAc({ kapat, theme }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [metin, setMetin] = useState("")
  const [not, setNot] = useState("")

  const ac = (t) => {
    const h = baglantiCoz(t)
    if (!h) { setNot("Bu metinde Vukuf bağlantısı bulunamadı."); return }
    const yol = paylasimiHazirla(h)
    kapat()
    if (h.tip === "tema") return        // tema bulunulan ekranda açılır, sayfa değişmez
    if (location.pathname === yol) {
      navigate("/", { replace: true })
      setTimeout(() => navigate(yol), 30)
    } else navigate(yol)
  }
  const panodanAc = async () => {
    setNot("")
    try {
      const t = await navigator.clipboard.readText()
      if (!t) { setNot("Panoda metin yok; aşağıdaki kutuya yapıştırılabilir."); return }
      ac(t)
    } catch {
      setNot("Panoya erişilemedi; bağlantı aşağıdaki kutuya yapıştırılabilir.")
    }
  }

  return (
    <AltSayfa kapat={kapat} theme={theme} baslik="BAĞLANTI">
      <p style={{ margin: "2px 4px 14px", fontSize: "12.5px", lineHeight: 1.55, color: theme.textSecondary }}>
        Size gönderilen Vukuf mesajını kopyaladıktan sonra paylaşılan yer burada, uygulamanın içinde açılabilir.
      </p>
      <button
        onClick={panodanAc}
        style={{
          width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
          padding: "12px", borderRadius: "12px", border: `1px solid ${theme.accent}55`,
          background: `${theme.accent}14`, color: theme.accent, fontSize: "14px", fontFamily: "inherit", cursor: "pointer",
        }}
      >
        <ClipboardPaste size={16} /> Kopyaladığım bağlantıyı aç
        <DalSarma renk={theme.accent} />
      </button>
      <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
        <input
          value={metin}
          onChange={(e) => { setMetin(e.target.value); setNot("") }}
          onKeyDown={(e) => { if (e.key === "Enter" && metin.trim()) ac(metin) }}
          placeholder="ya da buraya yapıştırın"
          style={{
            flex: 1, minWidth: 0, padding: "10px 12px", borderRadius: "10px", fontSize: "16px",
            border: `1px solid ${theme.border}`, background: theme.background || theme.bg, color: theme.text, fontFamily: "inherit",
          }}
        />
        <button
          onClick={() => metin.trim() && ac(metin)}
          aria-label="Aç"
          disabled={!metin.trim()}
          style={{
            width: "44px", flexShrink: 0, borderRadius: "10px", border: `1px solid ${theme.border}`,
            background: "transparent", color: metin.trim() ? theme.accent : theme.textSecondary,
            display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
          }}
        >
          <ArrowRight size={18} />
        </button>
      </div>
      {not && <div style={{ marginTop: "10px", fontSize: "12px", color: theme.textSecondary, lineHeight: 1.5 }}>{not}</div>}
    </AltSayfa>
  )
}
