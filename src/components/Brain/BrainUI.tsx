/**
 * BrainUI.tsx
 *
 * Integrated Brain Atlas interface for NeuroLens.
 * Matches NeuroLens typography (Inter + JetBrains Mono) and Mocha/Espresso/Cream palette.
 * Serves both General Brain Anatomy (primary) and Neurodegeneration & Alzheimer's Research.
 */

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BRAIN_REGIONS,
  type BrainRegion,
  type RegionCategory,
} from '../../data/brainRegions'
import { getStructureColor } from '../../data/structureColors'
import { getProteinById } from '../../data/proteinsData'
import type { CutawayMode } from './BrainModelLoader'
import type { AtlasProteinData } from '../../types/brainAtlas'

interface Props {
  selectedRegion: BrainRegion | null
  selectedMeshName: string | null
  hoveredRegion: string | null
  hoveredMeshName: string | null
  cutawayMode: CutawayMode
  hiddenRegions: Set<string>
  autoRotate: boolean
  modelStatus: {
    state: 'loading' | 'ready' | 'error'
    meshCount?: number
    errorMessage?: string
  }
  onSelectRegion: (region: BrainRegion | null) => void
  onToggleRegionVisibility: (regionId: string) => void
  onShowAllRegions: () => void
  onCutawayChange: (mode: CutawayMode) => void
  onToggleAutoRotate: () => void
  onResetCamera: () => void
  onZoomIn: () => void
  onZoomOut: () => void
  children: React.ReactNode
}

const CATEGORY_LABELS: Record<RegionCategory, string> = {
  limbic: 'Limbic & Memory Systems',
  cortical: 'Cerebral Cortex Lobes',
  subcortical: 'Subcortical & Hindbrain',
}

const CUTAWAY_OPTIONS: Array<{ id: CutawayMode; label: string }> = [
  { id: 'full', label: 'Full Brain' },
  { id: 'left_cutaway', label: 'Left Cutaway' },
  { id: 'right_cutaway', label: 'Right Cutaway' },
  { id: 'deep_structures', label: 'Deep Structures' },
]

const PANEL_EASE = [0.22, 1, 0.36, 1] as const

function formatAllenMeshName(raw: string): string {
  return raw
    .replace(/^Allen_/, '')
    .replace(/^VH_M_/, '')
    .replace(/_L$/, ' (Left)')
    .replace(/_R$/, ' (Right)')
    .replace(/_/g, ' ')
}

export default function BrainUI({
  selectedRegion,
  selectedMeshName,
  hoveredRegion,
  hoveredMeshName,
  cutawayMode,
  hiddenRegions,
  autoRotate,
  modelStatus,
  onSelectRegion,
  onToggleRegionVisibility,
  onShowAllRegions,
  onCutawayChange,
  onToggleAutoRotate,
  onResetCamera,
  onZoomIn,
  onZoomOut,
  children,
}: Props) {
  const [regionsCollapsed, setRegionsCollapsed] = useState(false)
  const [activeProtein, setActiveProtein] = useState<AtlasProteinData | null>(null)
  const regionsScrollRef = useRef<HTMLDivElement>(null)
  const savedScrollTopRef = useRef(0)

  const handleToggleCollapse = () => {
    if (!regionsCollapsed && regionsScrollRef.current) {
      savedScrollTopRef.current = regionsScrollRef.current.scrollTop
    }
    setRegionsCollapsed((prev) => !prev)
  }

  useEffect(() => {
    if (!regionsCollapsed && regionsScrollRef.current) {
      regionsScrollRef.current.scrollTop = savedScrollTopRef.current
    }
  }, [regionsCollapsed])

  const hoveredRegionObj = hoveredRegion
    ? BRAIN_REGIONS.find((r) => r.id === hoveredRegion)
    : null

  const categories: RegionCategory[] = ['limbic', 'cortical', 'subcortical']

  const selectedHexColor = selectedMeshName
    ? getStructureColor(selectedMeshName)
    : selectedRegion
    ? getStructureColor(selectedRegion.primaryMeshName)
    : null

  const hoveredHexColor = hoveredMeshName
    ? getStructureColor(hoveredMeshName)
    : hoveredRegionObj
    ? getStructureColor(hoveredRegionObj.primaryMeshName)
    : null

  return (
    <section className="flex h-[calc(100vh-92px)] min-h-[600px] w-full flex-col overflow-hidden bg-[#FBF8F2] font-sans text-[#38251E]">
      {/* ── Atlas Sub-Header Controls Bar ── */}
      <div className="relative z-20 shrink-0 border-b border-[#D6C2AD] bg-[#F5EFE6] px-4 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold tracking-tight text-[#38251E]">
                Interactive 3D Brain Atlas
              </h2>
              <span className="rounded border border-[#B79A70]/50 bg-[#FBF8F2] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52382C]">
                Allen Reference (HRA v1.2)
              </span>
            </div>
            <p className="text-[11px] text-[#795C4A] hidden sm:block">
              General neuroanatomy &amp; Alzheimer&apos;s vulnerability mapping ·{' '}
              {modelStatus.state === 'ready'
                ? `${modelStatus.meshCount ?? 283} segmented structures`
                : modelStatus.state === 'loading'
                ? 'Loading anatomical GLB…'
                : 'Load error'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center rounded-lg border border-[#D6C2AD] bg-[#FBF8F2] p-0.5">
              {CUTAWAY_OPTIONS.map((opt) => {
                const active = cutawayMode === opt.id
                return (
                  <button
                    key={opt.id}
                    onClick={() => onCutawayChange(opt.id)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 ${
                      active
                        ? 'bg-[#38251E] text-[#FBF8F2]'
                        : 'text-[#795C4A] hover:text-[#38251E] hover:bg-[#F5EFE6]'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center rounded-lg border border-[#D6C2AD] bg-[#FBF8F2] p-0.5">
              <button
                onClick={onZoomOut}
                className="rounded px-2 py-1 text-xs font-semibold text-[#52382C] hover:bg-[#F5EFE6]"
                title="Zoom out"
                aria-label="Zoom out"
              >
                −
              </button>
              <span className="px-1.5 text-[10px] font-mono text-[#795C4A]">Zoom</span>
              <button
                onClick={onZoomIn}
                className="rounded px-2 py-1 text-xs font-semibold text-[#52382C] hover:bg-[#F5EFE6]"
                title="Zoom in"
                aria-label="Zoom in"
              >
                +
              </button>
            </div>

            <button
              onClick={onToggleAutoRotate}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 ${
                autoRotate
                  ? 'border-[#795C4A]/40 bg-[#EFE4D6] text-[#38251E]'
                  : 'border-[#D6C2AD] bg-[#FBF8F2] text-[#795C4A] hover:text-[#38251E]'
              }`}
            >
              {autoRotate ? '⟳ Rotating' : '⏸ Paused'}
            </button>

            <button
              onClick={onResetCamera}
              className="rounded-lg border border-[#D6C2AD] bg-[#FBF8F2] px-2.5 py-1 text-[11px] font-medium text-[#52382C] transition-colors duration-150 hover:bg-[#EFE4D6]"
            >
              ⌖ Reset View
            </button>
          </div>
        </div>
      </div>

      {/* ── Main 3D Atlas Workspace ── */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-[radial-gradient(circle_at_50%_46%,#FBF8F2_0%,#F5EFE6_58%,#E8DCCE_100%)]">
        {/* 3D Canvas Layer */}
        <div className="absolute inset-0 z-0">{children}</div>

        {/* Overlay Panels */}
        <div className="pointer-events-none relative z-10 flex h-full w-full items-stretch justify-between gap-3 p-3 sm:p-4">
          {/* Left: Collapsible Anatomical Regions Panel */}
          <aside
            className={`pointer-events-auto relative flex flex-col rounded-xl border border-[#D6C2AD] bg-[#FBF8F2]/95 shadow-sm overflow-hidden transition-all duration-300 ease-out ${
              regionsCollapsed ? 'w-11' : 'w-60 sm:w-68'
            }`}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-[#D6C2AD] bg-[#F5EFE6] px-2.5 py-2">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  onClick={handleToggleCollapse}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[#D6C2AD] bg-[#FBF8F2] text-xs font-semibold text-[#52382C] hover:bg-[#EFE4D6]"
                  title={regionsCollapsed ? 'Expand Anatomical Regions' : 'Minimize Anatomical Regions'}
                  aria-label={regionsCollapsed ? 'Expand Anatomical Regions' : 'Minimize Anatomical Regions'}
                >
                  {regionsCollapsed ? '›' : '‹'}
                </button>
                {!regionsCollapsed && (
                  <span className="truncate font-mono text-[11px] font-semibold uppercase tracking-wider text-[#52382C]">
                    Anatomical Regions
                  </span>
                )}
              </div>

              {!regionsCollapsed && hiddenRegions.size > 0 && (
                <button
                  onClick={onShowAllRegions}
                  className="shrink-0 text-[11px] font-medium text-[#52382C] underline underline-offset-2"
                >
                  Show all ({hiddenRegions.size})
                </button>
              )}
            </div>

            {regionsCollapsed && (
              <button
                onClick={handleToggleCollapse}
                className="flex flex-1 flex-col items-center justify-center py-4 text-[#52382C] hover:bg-[#F5EFE6]"
                title="Expand Anatomical Regions"
              >
                <span
                  className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
                  style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                >
                  Anatomical Regions
                </span>
              </button>
            )}

            <div
              ref={regionsScrollRef}
              className={`flex-1 min-h-0 overflow-y-auto px-2.5 py-2.5 space-y-3 transition-opacity duration-200 ${
                regionsCollapsed ? 'hidden opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            >
              {categories.map((cat) => {
                const items = BRAIN_REGIONS.filter((r) => r.category === cat)
                return (
                  <div key={cat}>
                    <p className="px-2 pb-1 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#795C4A]">
                      {CATEGORY_LABELS[cat]}
                    </p>
                    <div className="space-y-0.5">
                      {items.map((region) => {
                        const isSelected = selectedRegion?.id === region.id
                        const isHidden = hiddenRegions.has(region.id)
                        const exactHex = getStructureColor(region.primaryMeshName)
                        return (
                          <div
                            key={region.id}
                            className={`group flex items-center justify-between rounded-lg px-2 py-1.5 transition-colors duration-150 ${
                              isSelected
                                ? 'bg-[#EFE4D6] border border-[#B79A70]'
                                : 'hover:bg-[#F5EFE6] border border-transparent'
                            } ${isHidden ? 'opacity-45' : ''}`}
                          >
                            <button
                              onClick={() => onSelectRegion(isSelected ? null : region)}
                              className="flex flex-1 items-center gap-2 text-left min-w-0"
                            >
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#38251E]/25"
                                style={{ backgroundColor: exactHex }}
                                title={`Structure colour ${exactHex}`}
                              />
                              <span className="truncate text-xs font-medium text-[#38251E]">
                                {region.shortName}
                              </span>
                              {region.alzheimerPriority === 'primary' && (
                                <span
                                  className="shrink-0 rounded bg-[#D6C2AD]/60 px-1 py-0.5 font-mono text-[9px] font-semibold text-[#52382C]"
                                  title="Key Alzheimer's research region"
                                >
                                  AD
                                </span>
                              )}
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                onToggleRegionVisibility(region.id)
                              }}
                              className="ml-1 rounded px-1.5 py-0.5 text-[10px] font-mono text-[#795C4A] hover:bg-[#D6C2AD]/50 hover:text-[#38251E]"
                              title={isHidden ? 'Show region' : 'Hide region'}
                            >
                              {isHidden ? 'Show' : 'Hide'}
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </aside>

          {/* Right: Independently Scrollable Anatomical & Neurodegeneration Detail Panel */}
          <AnimatePresence mode="wait">
            {selectedRegion ? (
              <motion.aside
                key={selectedRegion.id}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 14 }}
                transition={{ duration: 0.25, ease: PANEL_EASE }}
                className="pointer-events-auto ml-auto flex max-h-full w-72 sm:w-80 flex-col rounded-xl border border-[#D6C2AD] bg-[#FBF8F2]/95 shadow-sm overflow-hidden"
              >
                <div className="flex shrink-0 items-start justify-between border-b border-[#D6C2AD] bg-[#F5EFE6] px-4 py-3">
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      {selectedHexColor && (
                        <span
                          className="h-3 w-3 shrink-0 rounded-full border border-[#38251E]/25"
                          style={{ backgroundColor: selectedHexColor }}
                        />
                      )}
                      <h3 className="text-sm font-bold text-[#38251E] leading-tight">
                        {selectedRegion.name}
                      </h3>
                    </div>
                    {selectedRegion.latinName && (
                      <p className="mt-0.5 text-[11px] italic text-[#795C4A]">
                        {selectedRegion.latinName}
                      </p>
                    )}
                    {selectedMeshName && (
                      <div className="mt-1.5 flex items-center gap-1.5 rounded border border-[#D6C2AD] bg-[#FBF8F2] px-2 py-0.5">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full border border-[#38251E]/25"
                          style={{ backgroundColor: getStructureColor(selectedMeshName) }}
                        />
                        <span className="truncate font-mono text-[10px] text-[#52382C]">
                          {formatAllenMeshName(selectedMeshName)}
                        </span>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => onSelectRegion(null)}
                    className="shrink-0 rounded border border-[#D6C2AD] bg-[#FBF8F2] px-2 py-0.5 text-xs text-[#52382C] hover:bg-[#EFE4D6]"
                    aria-label="Close region details"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3.5 text-xs leading-relaxed">
                  {/* A. General Brain Anatomy */}
                  <div className="rounded-lg border border-[#D6C2AD]/80 bg-[#F5EFE6]/70 p-3">
                    <h4 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52382C] mb-1">
                      General Anatomy &amp; Physiology
                    </h4>
                    <p className="text-[#38251E]/90">{selectedRegion.function}</p>
                  </div>

                  {/* B. Neurodegeneration & Alzheimer's Research */}
                  <div className="rounded-lg border border-[#B79A70]/45 bg-[#EFE4D6]/60 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#38251E]">
                        Neurodegeneration &amp; AD
                      </h4>
                      <span className="rounded bg-[#38251E] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#FBF8F2]">
                        {selectedRegion.alzheimerPriority}
                      </span>
                    </div>
                    <p className="text-[#38251E]/90">{selectedRegion.alzheimerRelevance}</p>
                    {selectedRegion.structuralChanges && (
                      <p className="border-t border-[#D6C2AD] pt-1.5 text-[11px] text-[#52382C]">
                        <span className="font-semibold">Pathological changes:</span>{' '}
                        {selectedRegion.structuralChanges}
                      </p>
                    )}
                    <p className="text-[10.5px] text-[#795C4A]">
                      <span className="font-semibold text-[#52382C]">Evidence:</span>{' '}
                      {selectedRegion.evidenceStatus}
                    </p>
                  </div>

                  {/* Clickable Molecular Biomarkers */}
                  {selectedRegion.relatedProteins.length > 0 && (
                    <div>
                      <h4 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#795C4A] mb-1.5">
                        Associated Proteins (Click for record)
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedRegion.relatedProteins.map((pid) => {
                          const prot = getProteinById(pid)
                          if (!prot) return null
                          return (
                            <button
                              key={pid}
                              onClick={() => setActiveProtein(prot)}
                              className="rounded border border-[#B79A70]/60 bg-[#F5EFE6] px-2 py-1 font-mono text-[10.5px] font-medium text-[#52382C] transition-colors hover:bg-[#38251E] hover:text-[#FBF8F2]"
                            >
                              {prot.shortLabel} ↗
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Traceable References */}
                  <div className="rounded-lg border border-[#D6C2AD] bg-[#F5EFE6]/60 p-3">
                    <h4 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#795C4A] mb-1.5">
                      Verified References
                    </h4>
                    <ul className="space-y-1">
                      {selectedRegion.references.map((ref) => (
                        <li key={`${ref.database}-${ref.accessionOrId}`} className="text-[10.5px]">
                          <a
                            href={ref.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-[#52382C] underline decoration-[#B79A70] underline-offset-2 hover:text-[#241A16]"
                          >
                            {ref.database} ({ref.accessionOrId}) ↗
                          </a>
                          <span className="ml-1.5 text-[9.5px] text-[#795C4A]">
                            · {ref.accessedDate}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.aside>
            ) : (
              <div className="pointer-events-auto ml-auto hidden lg:flex h-fit w-64 flex-col rounded-xl border border-[#D6C2AD] bg-[#FBF8F2]/95 p-4 text-xs text-[#795C4A] shadow-sm">
                <p className="font-semibold text-[#38251E] mb-1.5">
                  General Anatomy &amp; AD Atlas
                </p>
                <p className="leading-relaxed text-[#52382C]">
                  Click any cortical gyrus or deep subcortical structure on the 3D brain—or pick a region on the left—to view its physiology alongside Alzheimer&apos;s neurodegeneration research.
                </p>
                <p className="mt-2.5 rounded-lg border border-[#D6C2AD] bg-[#F5EFE6] px-2.5 py-2 text-[11px] text-[#52382C]">
                  Use <span className="font-semibold">Left Cutaway</span> or{' '}
                  <span className="font-semibold">Deep Structures</span> above to inspect the hippocampus and amygdala.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Hover / Controls Bar */}
        <div className="pointer-events-none absolute bottom-3 left-0 right-0 z-20 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#D6C2AD] bg-[#FBF8F2]/95 px-4 py-1.5 text-[11px] text-[#795C4A] shadow-sm">
            {hoveredRegionObj ? (
              <>
                {hoveredHexColor && (
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#38251E]/25"
                    style={{ backgroundColor: hoveredHexColor }}
                  />
                )}
                <span className="font-medium text-[#38251E]">
                  {hoveredRegionObj.name}
                  {hoveredMeshName ? (
                    <span className="ml-1.5 text-[#795C4A]">
                      · {formatAllenMeshName(hoveredMeshName)}
                    </span>
                  ) : null}
                  <span className="ml-2 font-semibold text-[#B79A70]">· Click to inspect</span>
                </span>
              </>
            ) : (
              <span>
                Drag: Rotate · Right-drag: Pan · Scroll: Zoom · Click: Select Structure
              </span>
            )}
          </div>
        </div>

        {/* Protein Reference Modal */}
        <AnimatePresence>
          {activeProtein && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#241A16]/35 p-4"
              onClick={() => setActiveProtein(null)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.97, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 6 }}
                transition={{ duration: 0.2, ease: PANEL_EASE }}
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[85vh] w-full max-w-md flex-col rounded-xl border border-[#D6C2AD] bg-[#FBF8F2] shadow-lg overflow-hidden"
              >
                <div className="flex shrink-0 items-start justify-between border-b border-[#D6C2AD] bg-[#F5EFE6] px-5 py-3.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[#38251E] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#FBF8F2]">
                        {activeProtein.gene}
                      </span>
                      <span className="text-[11px] italic text-[#795C4A]">
                        {activeProtein.organism}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-bold text-[#38251E]">
                      {activeProtein.name}
                    </h3>
                  </div>
                  <button
                    onClick={() => setActiveProtein(null)}
                    className="rounded border border-[#D6C2AD] bg-[#FBF8F2] px-2 py-0.5 text-xs text-[#52382C] hover:bg-[#EFE4D6]"
                    aria-label="Close protein reference"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-3 text-xs leading-relaxed">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="rounded border border-[#D6C2AD] bg-[#F5EFE6] px-2 py-0.5 font-mono text-[10.5px] text-[#52382C]">
                      UniProt: {activeProtein.uniprotId}
                    </span>
                    <span className="rounded border border-[#D6C2AD] bg-[#F5EFE6] px-2 py-0.5 font-mono text-[10.5px] text-[#52382C]">
                      NCBI Gene: {activeProtein.ncbiGeneId}
                    </span>
                    <span className="rounded border border-[#D6C2AD] bg-[#F5EFE6] px-2 py-0.5 font-mono text-[10.5px] text-[#52382C]">
                      AlphaFold: {activeProtein.alphafoldId}
                    </span>
                  </div>

                  <div className="rounded-lg border border-[#D6C2AD] bg-[#F5EFE6]/70 p-3">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#795C4A] mb-1">
                      Biological Function
                    </p>
                    <p className="text-[#38251E]/90">{activeProtein.function}</p>
                  </div>

                  <div className="rounded-lg border border-[#B79A70]/50 bg-[#EFE4D6]/60 p-3">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#38251E] mb-1">
                      Alzheimer&apos;s Disease Relevance
                    </p>
                    <p className="text-[#38251E]/90">{activeProtein.alzheimerRole}</p>
                    <p className="mt-2 border-t border-[#D6C2AD] pt-1.5 text-[10.5px] text-[#795C4A]">
                      {activeProtein.evidenceNote}
                    </p>
                  </div>

                  <div className="rounded-lg border border-[#D6C2AD] bg-[#F5EFE6]/70 p-3">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#795C4A] mb-1">
                      Structural Availability
                    </p>
                    <p className="text-[#38251E]/90">{activeProtein.structureNote}</p>
                  </div>

                  <div className="space-y-2 pt-1">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#795C4A]">
                      External Database Records · Accessed {activeProtein.accessedDate}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`https://www.ncbi.nlm.nih.gov/gene/${activeProtein.ncbiGeneId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded border border-[#B79A70] bg-[#EFE4D6] px-2.5 py-1 text-[11px] font-medium text-[#38251E] hover:bg-[#38251E] hover:text-[#FBF8F2] transition-colors"
                      >
                        NCBI Gene ({activeProtein.ncbiGeneId}) ↗
                      </a>
                      <a
                        href={`https://www.uniprot.org/uniprotkb/${activeProtein.uniprotId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded border border-[#B79A70] bg-[#EFE4D6] px-2.5 py-1 text-[11px] font-medium text-[#38251E] hover:bg-[#38251E] hover:text-[#FBF8F2] transition-colors"
                      >
                        UniProt ({activeProtein.uniprotId}) ↗
                      </a>
                      <a
                        href={`https://alphafold.ebi.ac.uk/entry/${activeProtein.uniprotId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded border border-[#B79A70] bg-[#EFE4D6] px-2.5 py-1 text-[11px] font-medium text-[#38251E] hover:bg-[#38251E] hover:text-[#FBF8F2] transition-colors"
                      >
                        AlphaFold DB ↗
                      </a>
                      {activeProtein.pdbIds.map((pdb) => (
                        <a
                          key={pdb}
                          href={`https://www.rcsb.org/structure/${pdb}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded border border-[#D6C2AD] bg-[#FBF8F2] px-2.5 py-1 font-mono text-[11px] font-medium text-[#52382C] hover:bg-[#38251E] hover:text-[#FBF8F2] transition-colors"
                        >
                          PDB {pdb} ↗
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
