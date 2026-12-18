/**
 * BrainScene.tsx
 * Integrated Interactive Brain Atlas (Allen Human Reference Atlas GLB)
 */

import { Suspense, useRef, useState, useCallback, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'
import gsap from 'gsap'
import BrainModelLoader, { type CutawayMode } from '../../components/Brain/BrainModelLoader'
import BrainUI from '../../components/Brain/BrainUI'
import type { BrainRegion } from '../../data/brainRegions'

const DEFAULT_CAMERA_POS: [number, number, number] = [2.6, 0.7, 3.3]
const MIN_DISTANCE = 1.95
const MAX_DISTANCE = 6.8

function LightingRig() {
  return (
    <>
      <directionalLight
        position={[3.8, 4.4, 3.0]}
        intensity={2.1}
        color="#FFF5E6"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={0.1}
        shadow-camera-far={20}
        shadow-camera-left={-3.5}
        shadow-camera-right={3.5}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-3.5}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-3.4, 1.4, 1.6]} intensity={0.88} color="#E6C9B8" />
      <directionalLight position={[0.2, 1.2, -4.2]} intensity={1.08} color="#F5EBE0" />
      <ambientLight intensity={0.54} color="#FBF8F2" />
      <hemisphereLight args={['#F5EFE6', '#795C4A', 0.38]} />
      <pointLight position={[0, -2.8, 0.4]} intensity={0.32} color="#D6C2AD" distance={7} decay={2} />
    </>
  )
}

function CameraAndMotionController({
  controlsRef,
  selectedRegion,
  resetSignal,
  zoomCommand,
  autoRotate,
  isUserInteractingRef,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>
  selectedRegion: BrainRegion | null
  resetSignal: number
  zoomCommand: { id: number; factor: number }
  autoRotate: boolean
  isUserInteractingRef: React.MutableRefObject<boolean>
}) {
  const { camera } = useThree()
  const currentSpeedRef = useRef(0)
  const cooldownUntilRef = useRef(0)

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return

    const handleStart = () => {
      isUserInteractingRef.current = true
      gsap.killTweensOf(camera.position)
      gsap.killTweensOf(controls.target)
    }

    const handleEnd = () => {
      isUserInteractingRef.current = false
      cooldownUntilRef.current = performance.now() + 1800
    }

    controls.addEventListener('start', handleStart)
    controls.addEventListener('end', handleEnd)
    return () => {
      controls.removeEventListener('start', handleStart)
      controls.removeEventListener('end', handleEnd)
      gsap.killTweensOf(camera.position)
      gsap.killTweensOf(controls.target)
    }
  }, [controlsRef, camera, isUserInteractingRef])

  useFrame((_state, delta) => {
    const controls = controlsRef.current
    if (!controls) return

    const inCooldown = performance.now() < cooldownUntilRef.current
    const shouldRotate =
      autoRotate && !selectedRegion && !isUserInteractingRef.current && !inCooldown
    const targetSpeed = shouldRotate ? 0.36 : 0

    const lerpFactor = 1 - Math.exp(-3.2 * Math.min(delta, 0.05))
    currentSpeedRef.current = THREE.MathUtils.lerp(
      currentSpeedRef.current,
      targetSpeed,
      lerpFactor
    )

    if (currentSpeedRef.current > 0.002) {
      controls.autoRotate = true
      controls.autoRotateSpeed = currentSpeedRef.current
    } else {
      controls.autoRotate = false
      controls.autoRotateSpeed = 0
    }

    controls.update()
  })

  useEffect(() => {
    const controls = controlsRef.current
    if (!selectedRegion) return

    const [cx, cy, cz] = selectedRegion.cameraOffset
    gsap.killTweensOf(camera.position)
    gsap.to(camera.position, {
      x: cx,
      y: cy,
      z: cz,
      duration: 1.15,
      ease: 'power3.inOut',
    })

    if (controls) {
      gsap.killTweensOf(controls.target)
      gsap.to(controls.target, {
        x: 0,
        y: 0,
        z: 0,
        duration: 1.15,
        ease: 'power3.inOut',
        onUpdate: () => controls.update(),
      })
    }
  }, [selectedRegion, camera, controlsRef])

  useEffect(() => {
    if (resetSignal === 0) return
    const controls = controlsRef.current

    gsap.killTweensOf(camera.position)
    gsap.to(camera.position, {
      x: DEFAULT_CAMERA_POS[0],
      y: DEFAULT_CAMERA_POS[1],
      z: DEFAULT_CAMERA_POS[2],
      duration: 1.1,
      ease: 'power3.inOut',
    })

    if (controls) {
      gsap.killTweensOf(controls.target)
      gsap.to(controls.target, {
        x: 0,
        y: 0,
        z: 0,
        duration: 1.1,
        ease: 'power3.inOut',
        onUpdate: () => controls.update(),
      })
    }
  }, [resetSignal, camera, controlsRef])

  useEffect(() => {
    if (zoomCommand.id === 0) return
    const controls = controlsRef.current
    const target = controls ? controls.target : new THREE.Vector3(0, 0, 0)
    const offset = camera.position.clone().sub(target)
    const currentDist = offset.length()
    const nextDist = THREE.MathUtils.clamp(
      currentDist * zoomCommand.factor,
      MIN_DISTANCE,
      MAX_DISTANCE
    )
    const nextPos = target.clone().add(offset.normalize().multiplyScalar(nextDist))

    gsap.killTweensOf(camera.position)
    gsap.to(camera.position, {
      x: nextPos.x,
      y: nextPos.y,
      z: nextPos.z,
      duration: 0.55,
      ease: 'power2.out',
      onUpdate: () => controls?.update(),
    })
  }, [zoomCommand, camera, controlsRef])

  return null
}

export default function BrainScene() {
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const isUserInteractingRef = useRef(false)

  const [selectedRegion, setSelectedRegion] = useState<BrainRegion | null>(null)
  const [selectedMeshName, setSelectedMeshName] = useState<string | null>(null)
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null)
  const [hoveredMeshName, setHoveredMeshName] = useState<string | null>(null)
  const [cutawayMode, setCutawayMode] = useState<CutawayMode>('full')
  const [hiddenRegions, setHiddenRegions] = useState<Set<string>>(new Set())
  const [autoRotate, setAutoRotate] = useState(true)
  const [resetSignal, setResetSignal] = useState(0)
  const [zoomCommand, setZoomCommand] = useState({ id: 0, factor: 1 })
  const [modelStatus, setModelStatus] = useState<{
    state: 'loading' | 'ready' | 'error'
    meshCount?: number
    errorMessage?: string
  }>({ state: 'loading' })

  const handleRegionClick = useCallback((region: BrainRegion | null, meshName?: string) => {
    setSelectedRegion(region)
    setSelectedMeshName(meshName ?? null)
  }, [])

  const handleRegionHover = useCallback(
    (regionId: string | null, meshName?: string | null) => {
      setHoveredRegion(regionId)
      setHoveredMeshName(meshName ?? null)
      document.body.style.cursor = regionId ? 'pointer' : 'auto'
    },
    []
  )

  const handleToggleVisibility = useCallback((regionId: string) => {
    setHiddenRegions((prev) => {
      const next = new Set(prev)
      if (next.has(regionId)) next.delete(regionId)
      else next.add(regionId)
      return next
    })
  }, [])

  const handleShowAll = useCallback(() => {
    setHiddenRegions(new Set())
  }, [])

  const handleResetCamera = useCallback(() => {
    setSelectedRegion(null)
    setSelectedMeshName(null)
    setResetSignal((n) => n + 1)
  }, [])

  const handleZoomIn = useCallback(() => {
    setZoomCommand((prev) => ({ id: prev.id + 1, factor: 0.82 }))
  }, [])

  const handleZoomOut = useCallback(() => {
    setZoomCommand((prev) => ({ id: prev.id + 1, factor: 1.22 }))
  }, [])

  return (
    <BrainUI
      selectedRegion={selectedRegion}
      selectedMeshName={selectedMeshName}
      hoveredRegion={hoveredRegion}
      hoveredMeshName={hoveredMeshName}
      cutawayMode={cutawayMode}
      hiddenRegions={hiddenRegions}
      autoRotate={autoRotate}
      modelStatus={modelStatus}
      onSelectRegion={(r) => {
        setSelectedRegion(r)
        setSelectedMeshName(null)
      }}
      onToggleRegionVisibility={handleToggleVisibility}
      onShowAllRegions={handleShowAll}
      onCutawayChange={setCutawayMode}
      onToggleAutoRotate={() => setAutoRotate((v) => !v)}
      onResetCamera={handleResetCamera}
      onZoomIn={handleZoomIn}
      onZoomOut={handleZoomOut}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: DEFAULT_CAMERA_POS, fov: 38, near: 0.1, far: 100 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.02,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onPointerMissed={() => {
          setSelectedRegion(null)
          setSelectedMeshName(null)
        }}
      >
        <LightingRig />
        <Environment preset="dawn" background={false} />

        <ContactShadows
          position={[0, -1.55, 0]}
          opacity={0.2}
          scale={6.5}
          blur={2.5}
          far={3.5}
          color="#38251E"
        />

        <Suspense fallback={null}>
          <BrainModelLoader
            onRegionClick={handleRegionClick}
            onRegionHover={handleRegionHover}
            selectedRegion={selectedRegion}
            hoveredRegion={hoveredRegion}
            cutawayMode={cutawayMode}
            hiddenRegions={hiddenRegions}
            onModelStatus={setModelStatus}
          />
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          enablePan={true}
          enableZoom={true}
          minDistance={MIN_DISTANCE}
          maxDistance={MAX_DISTANCE}
          minPolarAngle={Math.PI * 0.1}
          maxPolarAngle={Math.PI * 0.9}
          rotateSpeed={0.55}
          zoomSpeed={0.72}
          panSpeed={0.6}
          dampingFactor={0.055}
          enableDamping
          onChange={() => {
            if (controlsRef.current) {
              controlsRef.current.target.clampLength(0, 0.85)
            }
          }}
        />

        <CameraAndMotionController
          controlsRef={controlsRef}
          selectedRegion={selectedRegion}
          resetSignal={resetSignal}
          zoomCommand={zoomCommand}
          autoRotate={autoRotate}
          isUserInteractingRef={isUserInteractingRef}
        />
      </Canvas>
    </BrainUI>
  )
}
