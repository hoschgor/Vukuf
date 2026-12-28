/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — ANA MENÜ SAYFALARI: SIRA VE GÖRÜNÜRLÜK (Ayarlar → Ana menü)
   src/components/MenuSiraAyari.jsx

   28 Aralık 2026 — sayfalar basılı tutulup sürüklenerek sıralanır (yan menü, alt/sol çubuk
   bu sırayı izler). Bölüm açılınca satırların ortasında altı noktalı tutamak birkaç saniye
   görünüp silinir (Kur'an Dinle kartındaki gibi). Gizlenebilen sayfaların yanında anahtar var.
   ═══════════════════════════════════════════════════════════════════════════ */
import { useEffect, useMemo, useRef, useState } from "react"
import { GripHorizontal } from "lucide-react"
import { DndContext, closestCenter, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors } from "@dnd-kit/core"
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import IosSwitch from "./IosSwitch"
import MiniDalCerceve from "./MiniDalCerceve"

export const MENU_SIRA_ANAHTAR = "vukuf-menu-sira"
export function menuSirasiOku() {
  try { const s = JSON.parse(localStorage.getItem(MENU_SIRA_ANAHTAR) || "null"); return Array.isArray(s) ? s : [] } catch { return [] }
}
/** Öğeleri kayıtlı sıraya dizer; sırada olmayan (yeni) sayfa varsayılan yerine göre sona yakın kalır */
export function menuSirala(ogeler, sira) {
  if (!sira.length) return ogeler
  const yer = new Map(sira.map((p, i) => [p, i]))
  return ogeler.map((o, i) => [o, yer.has(o.path) ? yer.get(o.path) : 1000 + i]).sort((a, b) => a[1] - b[1]).map(x => x[0])
}

const CSS_METIN = `
@keyframes vk-ms-tutamak { 0% { opacity: 0 } 10%, 72% { opacity: 1; clip-path: inset(0 0 0 0) } 100% { opacity: 1; clip-path: inset(0 0 0 100%) } }
.vk-ms-tutamak { animation: vk-ms-tutamak 4s linear forwards }
@media (prefers-reduced-motion: reduce) { .vk-ms-tutamak { animation: none; opacity: .8 } }`

function Satir({ oge, theme, ipucu, gizlenebilir, acik, onToggle, ust }) {
  const { setNodeRef, listeners, attributes, transform, transition, isDragging } = useSortable({ id: oge.path })
  const Ikon = oge.icon
  return (
    <div ref={setNodeRef} {...attributes} {...listeners} role="button" aria-pressed={gizlenebilir ? acik : undefined}
      aria-roledescription="sıralanabilir sayfa"
      onClick={gizlenebilir ? onToggle : undefined}
      style={{
        position: "relative", display: "flex", alignItems: "center", gap: "12px", padding: "12px 4px",
        borderTop: ust ? `1px solid ${theme.border}99` : "none",
        cursor: gizlenebilir ? "pointer" : "grab", touchAction: "pan-y", userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none",
        transform: transform ? CSS.Translate.toString({ ...transform, x: 0 }) : undefined, transition,
        // Sürüklenen satırı minik dal sarar (kesik çizgi yerine)
        ...(isDragging ? { zIndex: 5, borderRadius: "12px", background: theme.surface, boxShadow: `0 8px 22px ${theme.accent}33` } : {}),
      }}>
      {/* Altı noktalı tutamak satırın ortasında: açılışta birkaç saniye görünüp silinir, sürüklerken kalır */}
      {isDragging && <MiniDalCerceve theme={theme} olcek={0.5} yaricap={12} tasma={3} tohum={oge.path.length + 3} />}
      {(ipucu || isDragging) && (
        <span aria-hidden="true" className={isDragging ? undefined : "vk-ms-tutamak"} style={{
          position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", height: "8px",
          display: "flex", alignItems: "center", color: theme.accent, pointerEvents: "none",
        }}><GripHorizontal size={16} /></span>
      )}
      <Ikon size={17} color={theme.textSecondary} style={{ flexShrink: 0 }} />
      <span style={{ flex: 1, minWidth: 0, fontSize: "15px", color: theme.text, fontWeight: 500 }}>{oge.label}</span>
      {gizlenebilir && <IosSwitch acik={acik} theme={theme} />}
    </div>
  )
}

export default function MenuSiraAyari({ theme, ogeler, gizli, gizlenebilir, onGizliDegis, onSira }) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { delay: 250, tolerance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 300, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const kimlikler = useMemo(() => ogeler.map(o => o.path), [ogeler])
  const [ipucu, setIpucu] = useState(true)
  useEffect(() => { const t = setTimeout(() => setIpucu(false), 4200); return () => clearTimeout(t) }, [])
  // Fareyle sürükleyip bırakınca gelen tıklama anahtarı değiştirmesin
  const surukleme = useRef(0)
  const birak = ({ active, over }) => {
    surukleme.current = performance.now()
    if (!over || active.id === over.id) return
    onSira(arrayMove(kimlikler, kimlikler.indexOf(active.id), kimlikler.indexOf(over.id)))
  }
  return (
    <>
      <style>{CSS_METIN}</style>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={() => { surukleme.current = performance.now() }} onDragEnd={birak} onDragCancel={() => { surukleme.current = performance.now() }}>
        <SortableContext items={kimlikler} strategy={verticalListSortingStrategy}>
          {ogeler.map((o, i) => (
            <Satir key={o.path} oge={o} theme={theme} ipucu={ipucu} ust={i > 0} gizlenebilir={gizlenebilir.includes(o.path)}
              acik={!gizli.has(o.path)} onToggle={() => { if (performance.now() - surukleme.current > 350) onGizliDegis(o.path) }} />
          ))}
        </SortableContext>
      </DndContext>
    </>
  )
}
