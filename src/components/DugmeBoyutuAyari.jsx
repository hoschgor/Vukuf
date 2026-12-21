/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — AYARLAR → DÜĞME BOYUTU
   src/components/DugmeBoyutuAyari.jsx

   17 Kasım 2026 — yüzen düğmelerin (devamlı oynatma, menü vb.) boyutu ana menüden ayarlanır: rahat dokunulsun, ekranı kaplamasın; web'de varsayılan daha büyük.

   İki sürgü (%80–%160), her birinin altında canlı örnek ve "Otomatik" düğmesi:
   • Yüzen düğmeler — oynatıcı hapları (radyo, Kur'ân dinle, sesli okuma, mini oynatıcı ve
     küçük hâlleri), Geri dön / köprü düğmeleri, canlı yayın şeridi, üst çubuktaki düğmeler.
   • Okuma barı ve menüsü — okuma ekranlarındaki "Boyut ayarları → Arayüz" ile aynı değer.
   • Sayfa numarası (21 Aralık 2026) — okuma ekranlarında sayfa sonundaki numara ve dal; altında
     dalın açılma canlandırması aç/kapa.
   Değerler ve otomatik kural: data/arayuzOlcegi.js
   ═══════════════════════════════════════════════════════════════════════════ */

import SecimSusu, { secimCerceve } from "./SecimSusu"
import { OLCEK_EN_AZ, OLCEK_EN_COK, SAYFA_NO_EN_COK, olcekYaz, useOlcekAyari, genisEkran } from "../data/arayuzOlcegi"
import DalliCizgi, { useDalAnimasyonu } from "./DalliCizgi"
import IosSwitch from "./IosSwitch"
import { DonusSimgesi, DurdurSimgesi, SonrakiSimgesi } from "./CerceveliSimge"
import { List, Search, Settings2, Play } from "lucide-react"

const yuzde = (v) => `%${Math.round(v * 100)}`

function Surgu({ theme, baslik, aciklama, tur, ornek, enCok = OLCEK_EN_COK, otoBaslik }) {
  const { deger, oto } = useOlcekAyari(tur)
  const ac = theme.accent
  const y = ((deger - OLCEK_EN_AZ) / (enCok - OLCEK_EN_AZ)) * 100
  return (
    <div style={{ padding: "10px 4px 12px" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
        <span style={{ flex: 1, fontSize: "15px", color: theme.text, fontWeight: 500 }}>{baslik}</span>
        <span style={{ fontSize: "13px", fontWeight: 700, color: ac, fontVariantNumeric: "tabular-nums" }}>{yuzde(deger)}</span>
      </div>
      <div style={{ fontSize: "12px", color: theme.textSecondary, marginTop: "2px", lineHeight: 1.45 }}>{aciklama}</div>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "10px" }}>
        <input type="range" min={OLCEK_EN_AZ} max={enCok} step="0.05" value={deger}
          aria-label={`${baslik} boyutu`}
          onChange={(e) => olcekYaz(tur, parseFloat(e.target.value))}
          style={{ flex: 1, minWidth: 0, accentColor: ac, background: `linear-gradient(90deg, ${ac} ${y}%, ${theme.border} ${y}%)`, height: "6px", borderRadius: "3px" }} />
        <button onClick={() => olcekYaz(tur, null)} aria-pressed={oto}
          title={otoBaslik || (genisEkran() ? "Geniş ekranda daha büyük, telefonda normal" : "Bu ekranda %100")}
          style={{
            flexShrink: 0, padding: "6px 11px", borderRadius: "999px", cursor: "pointer", fontFamily: "inherit",
            fontSize: "12px", fontWeight: 600,
            border: `1.5px solid ${oto ? ac : theme.border}`, background: oto ? `${ac}18` : "transparent",
            color: oto ? ac : theme.textSecondary, ...secimCerceve(theme, oto),
}}><SecimSusu sec={oto} theme={theme} dal={false} />Otomatik</button>
      </div>
      {/* Canlı örnek */}
      <div aria-hidden="true" style={{
        marginTop: "12px", padding: "12px", borderRadius: "12px", background: theme.background,
        border: `1px dashed ${theme.border}`, display: "flex", justifyContent: "center", overflow: "hidden",
      }}>
        {ornek(deger)}
      </div>
    </div>
  )
}

export default function DugmeBoyutuAyari({ theme }) {
  const ac = theme.accent
  const hapOrnek = (o) => (
    <div style={{ display: "flex", alignItems: "center", gap: `${Math.round(10 * o)}px`, flexWrap: "wrap", justifyContent: "center" }}>
      {/* oynatıcı hapı */}
      <span style={{
        display: "inline-flex", alignItems: "center", gap: `${Math.round(4 * o)}px`, padding: `${Math.round(4 * o)}px`,
        borderRadius: "999px", background: theme.surface, border: `1.5px dashed ${ac}`, boxShadow: "0 4px 14px rgba(0,0,0,0.16)",
      }}>
        <DonusSimgesi bolum="radyo" ac={ac} boy={Math.round(38 * o)} />
        <span style={{ fontSize: `${(12.5 * o).toFixed(1)}px`, fontWeight: 700, color: theme.text, padding: `0 ${Math.round(4 * o)}px` }}>Radyo</span>
        <SonrakiSimgesi ac={ac} boy={Math.round(30 * o)} />
        <DurdurSimgesi ac={ac} boy={Math.round(30 * o)} />
      </span>
      {/* küçük hâl */}
      <span style={{
        width: `${Math.round(46 * o)}px`, height: `${Math.round(46 * o)}px`, borderRadius: "50%", display: "inline-flex",
        alignItems: "center", justifyContent: "center", background: theme.surface, border: `1px solid ${ac}`, color: ac,
        boxShadow: "0 4px 14px rgba(0,0,0,0.16)",
      }}><Play size={Math.round(18 * o)} fill={ac} /></span>
    </div>
  )
  const barOrnek = (o) => (
    <div style={{
      display: "flex", alignItems: "center", gap: `${Math.round(4 * o)}px`, padding: `${Math.round(5 * o)}px ${Math.round(8 * o)}px`,
      borderRadius: `${Math.round(12 * o)}px`, background: theme.surface, border: `1px solid ${theme.border}`,
    }}>
      {[List, Search, Settings2].map((I, i) => (
        <span key={i} style={{
          minWidth: `${Math.round(46 * o)}px`, display: "inline-flex", flexDirection: "column", alignItems: "center", gap: "2px",
          padding: `${Math.round(5 * o)}px ${Math.round(3 * o)}px`, color: i === 0 ? ac : theme.textSecondary,
        }}>
          <I size={Math.round(18 * o)} />
          <span style={{ fontSize: `${Math.max(9, Math.round(9.5 * o))}px` }}>{["Fihrist", "Ara", "Ayarlar"][i]}</span>
        </span>
      ))}
    </div>
  )
  const sayfaNoOrnek = (o) => (
    <div style={{ width: "100%", display: "flex", alignItems: "center", gap: "12px" }}>
      <DalliCizgi yon="sol" renk={ac} zemin={theme.background} olcek={o} />
      <span style={{ fontSize: `${Math.round(11 * o * 10) / 10}px`, color: theme.textSecondary, opacity: 0.75 }}>48</span>
      <DalliCizgi yon="sag" renk={ac} zemin={theme.background} olcek={o} />
    </div>
  )
  return (
    <div>
      <div style={{ fontSize: "12px", color: theme.textSecondary, lineHeight: 1.5, margin: "0 4px 2px" }}>
        Düğmeler rahat dokunulacak kadar büyütülebilir ya da ekranı daha az kaplasın diye küçültülebilir.
        "Otomatik"te geniş ekranda (bilgisayarda) daha büyük, telefonda normal boyut kullanılır. Ayar bu cihazda saklanır.
      </div>
      <Surgu theme={theme} tur="hap" baslik="Yüzen düğmeler"
        aciklama="Radyo, Kur'ân dinleme, sesli okuma ve oynatıcı hapları; küçük hâlleri; Geri dön ve köprü düğmeleri; canlı yayın penceresinin şeridi; en üstteki menü, yardım ve ayarlar düğmeleri."
        ornek={hapOrnek} />
      <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "2px 0" }} />
      <Surgu theme={theme} tur="bar" baslik="Okuma barı ve menüsü"
        aciklama="Kur'ân-ı Kerîm ve eser okuma ekranlarındaki bar, menü ve kaydırma menüsü. Okuma ekranlarındaki Boyut ayarları → Arayüz ile aynıdır."
        ornek={barOrnek} />
      <div style={{ height: "1px", background: theme.border, opacity: 0.6, margin: "2px 0" }} />
      <Surgu theme={theme} tur="sayfaNo" baslik="Sayfa numarası" enCok={SAYFA_NO_EN_COK} otoBaslik="%100"
        aciklama="Kur'ân-ı Kerîm ve eser okuma ekranlarında sayfa sonundaki numara ve yanındaki dal."
        ornek={sayfaNoOrnek} />
      <DalAnimasyonuSatiri theme={theme} />
    </div>
  )
}

// Sayfa sonu dalının açılma canlandırması (dal her zaman çizgi olarak durur)
function DalAnimasyonuSatiri({ theme }) {
  const [acik, yaz] = useDalAnimasyonu()
  return (
    <div onClick={() => yaz(!acik)} role="button" aria-pressed={acik} style={{
      display: "flex", alignItems: "center", gap: "10px", padding: "4px 4px 12px", cursor: "pointer",
    }}>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "block", fontSize: "15px", color: theme.text, fontWeight: 500 }}>Sayfa sonu dal canlandırması</span>
        <span style={{ display: "block", fontSize: "12px", color: theme.textSecondary, marginTop: "2px", lineHeight: 1.45 }}>
          Sayfa numarasının yanındaki dal, ilk görününce rakamdan dışa doğru açılır. Kapalıyken dal hareketsiz durur.
        </span>
      </span>
      <IosSwitch acik={acik} theme={theme} boyut={0.9} />
    </div>
  )
}
