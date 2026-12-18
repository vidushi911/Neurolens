/**
 * BrainModelLoader.tsx
 *
 * Loads the genuine segmented anatomical human brain GLB from /models/brain.glb
 * (Allen Human Reference Atlas 3D Brain, HuBMAP HRA v1.2 — 283 anatomical meshes).
 *
 * Phase 2.5 Refinements:
 *  - Every single one of the 283 segmented meshes receives its own deterministic
 *    unique muted anatomical HEX colour from structureColors.ts
 *  - Selected structures preserve their original unique colour with a subtle
 *    warm highlight/glow; unselected structures remain visible but slightly dimmed
 *  - Colour mapping is invariant across cutaway modes, rotation, zoom, and toggles
 */

import {
  Suspense,
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react'
import { useGLTF, Html } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import {
  BRAIN_REGIONS,
  mapAllenMeshToRegion,
  type BrainRegion,
} from '../../data/brainRegions'
import { getStructureColor } from '../../data/structureColors'

export type CutawayMode = 'full' | 'left_cutaway' | 'right_cutaway' | 'deep_structures'

interface Props {
  onRegionClick: (region: BrainRegion | null, meshName?: string) => void
  onRegionHover: (regionId: string | null, meshName?: string | null) => void
  selectedRegion: BrainRegion | null
  hoveredRegion: string | null
  cutawayMode: CutawayMode
  hiddenRegions: Set<string>
  onModelStatus: (status: {
    state: 'loading' | 'ready' | 'error'
    meshCount?: number
    errorMessage?: string
  }) => void
}

const CORTICAL_REGION_IDS = new Set([
  'frontal_lobe',
  'parietal_lobe',
  'temporal_lobe',
  'occipital_lobe',
  'cingulate_gyrus',
])

const WHITE = new THREE.Color('#FFFFFF')
const EMISSIVE_NONE = new THREE.Color('#000000')

/* ─── Error boundary around useGLTF ─────────────────────────────────────── */
interface EBProps {
  children: ReactNode
  onError: (err: Error) => void
}
interface EBState {
  error: Error | null
}
class GltfErrorBoundary extends Component<EBProps, EBState> {
  state: EBState = { error: null }
  static getDerivedStateFromError(error: Error): EBState {
    return { error }
  }
  componentDidCatch(error: Error, _info: ErrorInfo) {
    this.props.onError(error)
  }
  render() {
    if (this.state.error) return null
    return this.props.children
  }
}

/* ─── Anatomical Brain Renderer ─────────────────────────────────────────── */
function AnatomicalBrain({
  onRegionClick,
  onRegionHover,
  selectedRegion,
  hoveredRegion,
  cutawayMode,
  hiddenRegions,
  onModelStatus,
}: Props) {
  const { scene } = useGLTF('/models/brain.glb')
  const groupRef = useRef<THREE.Group>(null!)
  const lastHoverRef = useRef<{ regionId: string | null; rawName: string | null }>({
    regionId: null,
    rawName: null,
  })

  const brainRoot = useMemo(() => scene.clone(true), [scene])

  const regionMap = useMemo(() => {
    const map = new Map<string, BrainRegion>()
    for (const r of BRAIN_REGIONS) map.set(r.id, r)
    return map
  }, [])

  const { normalizedScale, centerOffset, meshEntries } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(brainRoot)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)

    const maxDim = Math.max(size.x, size.y, size.z) || 1
    const scale = 2.65 / maxDim

    const entries: Array<{
      mesh: THREE.Mesh
      regionId: string | null
      hemisphere: 'L' | 'R' | 'mid'
      baseColor: THREE.Color
      dimColor: THREE.Color
      selectColor: THREE.Color
      hoverColor: THREE.Color
      emissiveColor: THREE.Color
      mat: THREE.MeshPhysicalMaterial
    }> = []

    brainRoot.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        mesh.castShadow = true
        mesh.receiveShadow = true

        const rawName = mesh.name || ''
        const regionId = mapAllenMeshToRegion(rawName)

        let hemisphere: 'L' | 'R' | 'mid' = 'mid'
        if (rawName.endsWith('_L')) hemisphere = 'L'
        else if (rawName.endsWith('_R')) hemisphere = 'R'

        // Unique, deterministic HEX colour for this exact anatomical structure
        const uniqueHex = getStructureColor(rawName)
        const baseColor = new THREE.Color(uniqueHex)
        const dimColor = baseColor.clone().multiplyScalar(0.76)
        // Preserve original colour on selection/hover with subtle luminance lift
        const selectColor = baseColor.clone().lerp(WHITE, 0.14)
        const hoverColor = baseColor.clone().lerp(WHITE, 0.08)
        const emissiveColor = baseColor.clone()

        const isCerebellum = regionId === 'cerebellum'
        const isCallosum = regionId === 'corpus_callosum'

        const mat = new THREE.MeshPhysicalMaterial({
          color: baseColor.clone(),
          roughness: isCallosum ? 0.46 : isCerebellum ? 0.6 : 0.54,
          metalness: 0.02,
          clearcoat: 0.18,
          clearcoatRoughness: 0.48,
          envMapIntensity: 0.48,
        })

        mesh.material = mat
        mesh.userData.regionId = regionId
        mesh.userData.rawName = rawName
        mesh.userData.hemisphere = hemisphere
        mesh.userData.hexColor = uniqueHex

        entries.push({
          mesh,
          regionId,
          hemisphere,
          baseColor,
          dimColor,
          selectColor,
          hoverColor,
          emissiveColor,
          mat,
        })
      }
    })

    return {
      normalizedScale: scale,
      centerOffset: center.multiplyScalar(-scale),
      meshEntries: entries,
    }
  }, [brainRoot])

  useEffect(() => {
    onModelStatus({ state: 'ready', meshCount: meshEntries.length })
  }, [meshEntries.length, onModelStatus])

  // Smooth material interpolation preserving each structure's unique colour
  useFrame((_state, delta) => {
    const alpha = 1 - Math.exp(-8 * Math.min(delta, 0.05))
    const selectedId = selectedRegion?.id ?? null

    for (let i = 0; i < meshEntries.length; i++) {
      const {
        mesh,
        regionId,
        hemisphere,
        baseColor,
        dimColor,
        selectColor,
        hoverColor,
        emissiveColor,
        mat,
      } = meshEntries[i]

      let visible = true
      if (regionId && hiddenRegions.has(regionId)) {
        visible = false
      } else if (cutawayMode === 'left_cutaway' && hemisphere === 'L') {
        if (!regionId || CORTICAL_REGION_IDS.has(regionId)) visible = false
      } else if (cutawayMode === 'right_cutaway' && hemisphere === 'R') {
        if (!regionId || CORTICAL_REGION_IDS.has(regionId)) visible = false
      } else if (cutawayMode === 'deep_structures') {
        if (!regionId || CORTICAL_REGION_IDS.has(regionId)) visible = false
      }

      mesh.visible = visible
      if (!visible) continue

      const isSelected = Boolean(regionId && selectedId === regionId)
      const isHovered = Boolean(regionId && hoveredRegion === regionId)

      if (isSelected) {
        mat.color.lerp(selectColor, alpha)
        mat.emissive.lerp(emissiveColor, alpha)
        mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0.22, alpha)
      } else if (isHovered) {
        mat.color.lerp(hoverColor, alpha)
        mat.emissive.lerp(emissiveColor, alpha)
        mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0.12, alpha)
      } else {
        const targetColor = selectedId ? dimColor : baseColor
        mat.color.lerp(targetColor, alpha)
        mat.emissive.lerp(EMISSIVE_NONE, alpha)
        mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0, alpha)
      }
    }
  })

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const regionId = e.object?.userData?.regionId as string | null
    const rawName = e.object?.userData?.rawName as string | undefined
    if (regionId) {
      const region = regionMap.get(regionId) ?? null
      onRegionClick(region, rawName)
    }
  }

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const regionId = (e.object?.userData?.regionId as string | null) ?? null
    const rawName = (e.object?.userData?.rawName as string | undefined) ?? null
    if (
      lastHoverRef.current.regionId !== regionId ||
      lastHoverRef.current.rawName !== rawName
    ) {
      lastHoverRef.current = { regionId, rawName }
      onRegionHover(regionId, rawName)
    }
  }

  const handlePointerOut = () => {
    if (lastHoverRef.current.regionId !== null || lastHoverRef.current.rawName !== null) {
      lastHoverRef.current = { regionId: null, rawName: null }
      onRegionHover(null, null)
    }
  }

  return (
    <group
      ref={groupRef}
      position={[centerOffset.x, centerOffset.y, centerOffset.z]}
      scale={normalizedScale}
    >
      <primitive
        object={brainRoot}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
      />
    </group>
  )
}

/* ─── Loading indicator ─────────────────────────────────────────────────── */
function GlbLoadingSpinner() {
  return (
    <Html center>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
          padding: '22px 30px',
          borderRadius: 18,
          background: '#FAF6F0',
          border: '1px solid rgba(177, 138, 104, 0.3)',
          boxShadow: '0 16px 40px -10px rgba(53, 37, 30, 0.14)',
          fontFamily: "'Space Grotesk', sans-serif",
          color: '#35251E',
          whiteSpace: 'nowrap',
        }}
      >
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: '50%',
            border: '2.5px solid rgba(177, 138, 104, 0.22)',
            borderTop: '2.5px solid #5B4033',
            animation: 'spin 1s linear infinite',
          }}
        />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.04em', color: '#5B4033' }}>
            Loading Allen Human Brain Atlas
          </p>
          <p style={{ fontSize: 11, color: '#80634F', marginTop: 3 }}>
            283 segmented anatomical structures (11.9 MB GLB)
          </p>
        </div>
      </div>
    </Html>
  )
}

/* ─── Main exported loader ──────────────────────────────────────────────── */
export default function BrainModelLoader(props: Props) {
  const [probeState, setProbeState] = useState<'probing' | 'valid' | 'error'>('probing')
  const [errorMsg, setErrorMsg] = useState<string>('')

  useEffect(() => {
    let cancelled = false
    props.onModelStatus({ state: 'loading' })

    fetch('/models/brain.glb', {
      headers: { Range: 'bytes=0-11' },
      cache: 'no-store',
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} while fetching /models/brain.glb`)
        }
        const contentType = res.headers.get('content-type') ?? ''
        if (contentType.includes('text/html')) {
          throw new Error('Server returned HTML instead of GLB binary (missing /models/brain.glb)')
        }
        const buf = await res.arrayBuffer()
        if (buf.byteLength < 4) {
          throw new Error('Invalid GLB file (too small)')
        }
        const magic = new DataView(buf).getUint32(0, true)
        if (magic !== 0x46546c67) {
          throw new Error('Invalid GLB magic header (expected glTF binary)')
        }
        if (!cancelled) setProbeState('valid')
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setErrorMsg(err.message)
          setProbeState('error')
          props.onModelStatus({ state: 'error', errorMessage: err.message })
        }
      })

    return () => {
      cancelled = true
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (probeState === 'probing') return <GlbLoadingSpinner />
  if (probeState === 'error') {
    return (
      <Html center>
        <div
          style={{
            maxWidth: 360,
            padding: '20px 24px',
            borderRadius: 16,
            background: '#FAF6F0',
            border: '1px solid rgba(180, 72, 60, 0.35)',
            boxShadow: '0 12px 32px rgba(53, 37, 30, 0.1)',
            color: '#5B4033',
            fontFamily: "'Inter', sans-serif",
            textAlign: 'center',
          }}
        >
          <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 6, color: '#35251E' }}>
            Failed to load anatomical brain model
          </p>
          <p style={{ fontSize: 12, color: '#80634F' }}>{errorMsg}</p>
        </div>
      </Html>
    )
  }

  return (
    <GltfErrorBoundary
      onError={(err) => {
        setErrorMsg(err.message)
        setProbeState('error')
        props.onModelStatus({ state: 'error', errorMessage: err.message })
      }}
    >
      <Suspense fallback={<GlbLoadingSpinner />}>
        <AnatomicalBrain {...props} />
      </Suspense>
    </GltfErrorBoundary>
  )
}
