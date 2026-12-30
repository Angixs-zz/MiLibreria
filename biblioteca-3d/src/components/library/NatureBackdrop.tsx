import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { AtmosphereId } from '../../types/library'

interface AtmospherePalette {
  skyTop: string
  skyMid: string
  skyHorizon: string
  sunColor: string
  mountainFar: string
  mountainMid: string
  treeNear: string
  fogColor: string
  particleColor: string
  ambientColor: string
  ambientIntensity: number
  sunLightColor: string
  sunLightIntensity: number
}

export const atmospherePalettes: Record<AtmosphereId, AtmospherePalette> = {
  sunset: {
    skyTop: '#2c3d55',
    skyMid: '#946c68',
    skyHorizon: '#f2be8c',
    sunColor: '#ffe7b8',
    mountainFar: '#594b5a',
    mountainMid: '#3a4242',
    treeNear: '#212f29',
    fogColor: '#483b3a',
    particleColor: '#ffe4ad',
    ambientColor: '#ffecd6',
    ambientIntensity: 0.95,
    sunLightColor: '#ffd4a3',
    sunLightIntensity: 2.25,
  },
  morning: {
    skyTop: '#5b8fb8',
    skyMid: '#9ec4d8',
    skyHorizon: '#f3ebd8',
    sunColor: '#fff9e6',
    mountainFar: '#7ea0a8',
    mountainMid: '#5a7e6e',
    treeNear: '#335441',
    fogColor: '#9ab4b8',
    particleColor: '#fff8db',
    ambientColor: '#f5f8f2',
    ambientIntensity: 1.2,
    sunLightColor: '#fff2d6',
    sunLightIntensity: 2.45,
  },
  night: {
    skyTop: '#0d1726',
    skyMid: '#182b3d',
    skyHorizon: '#2a414d',
    sunColor: '#f5ebd1',
    mountainFar: '#162533',
    mountainMid: '#111f26',
    treeNear: '#0b1617',
    fogColor: '#132028',
    particleColor: '#ffdf8c',
    ambientColor: '#a8bdd4',
    ambientIntensity: 0.58,
    sunLightColor: '#d9c4a5',
    sunLightIntensity: 1.15,
  },
}

function createLandscapeTexture(atmosphere: AtmosphereId): THREE.CanvasTexture {
  const palette = atmospherePalettes[atmosphere]
  const width = 1600
  const height = 1024
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  // Cielo suave
  const sky = ctx.createLinearGradient(0, 0, 0, height * 0.78)
  sky.addColorStop(0, palette.skyTop)
  sky.addColorStop(0.55, palette.skyMid)
  sky.addColorStop(1, palette.skyHorizon)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)

  // Estrellas si es noche
  if (atmosphere === 'night') {
    for (let i = 0; i < 190; i += 1) {
      const sx = ((i * 397) % width)
      const sy = ((i * 211) % Math.floor(height * 0.52))
      const r = (i % 3 === 0 ? 1.8 : 1.0)
      ctx.fillStyle = `rgba(255, 248, 224, ${(0.25 + (i % 7) * 0.1).toFixed(2)})`
      ctx.beginPath()
      ctx.arc(sx, sy, r, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Halo solar o lunar suave
  const sunX = atmosphere === 'morning' ? width * 0.76 : width * 0.24
  const sunY = atmosphere === 'night' ? height * 0.22 : height * 0.44
  const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, atmosphere === 'night' ? 180 : 380)
  glow.addColorStop(0, palette.sunColor)
  glow.addColorStop(0.28, `${palette.sunColor}88`)
  glow.addColorStop(1, `${palette.sunColor}00`)
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)

  // Nubes suaves (atardecer y mañana)
  if (atmosphere !== 'night') {
    ctx.fillStyle = atmosphere === 'sunset' ? 'rgba(255, 222, 186, 0.22)' : 'rgba(255, 255, 255, 0.36)'
    const clouds = [
      [260, 210, 170, 34],
      [620, 160, 210, 38],
      [1140, 225, 220, 42],
      [1380, 150, 160, 30],
    ]
    for (const [cx, cy, rx, ry] of clouds) {
      ctx.beginPath()
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(cx + rx * 0.35, cy + 8, rx * 0.65, ry * 0.8, 0, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Montañas lejanas
  ctx.fillStyle = palette.mountainFar
  ctx.beginPath()
  ctx.moveTo(0, height)
  ctx.lineTo(0, height * 0.62)
  for (let x = 0; x <= width; x += 40) {
    const y = height * 0.56 + Math.sin(x * 0.0042) * 58 + Math.cos(x * 0.009) * 26
    ctx.lineTo(x, y)
  }
  ctx.lineTo(width, height)
  ctx.closePath()
  ctx.fill()

  // Colinas medias
  ctx.fillStyle = palette.mountainMid
  ctx.beginPath()
  ctx.moveTo(0, height)
  ctx.lineTo(0, height * 0.7)
  for (let x = 0; x <= width; x += 32) {
    const y = height * 0.67 + Math.sin(x * 0.0055 + 1.4) * 44 + Math.cos(x * 0.013) * 18
    ctx.lineTo(x, y)
  }
  ctx.lineTo(width, height)
  ctx.closePath()
  ctx.fill()

  // Silueta de bosque de pinos cercano
  ctx.fillStyle = palette.treeNear
  ctx.fillRect(0, height * 0.78, width, height * 0.22)
  for (let x = -20; x < width + 40; x += 26) {
    const treeH = 78 + ((x * 73) % 95)
    const baseY = height * 0.82 + Math.sin(x * 0.01) * 14
    const halfW = 18 + ((x * 31) % 16)
    ctx.beginPath()
    ctx.moveTo(x, baseY - treeH)
    ctx.lineTo(x - halfW, baseY)
    ctx.lineTo(x + halfW, baseY)
    ctx.closePath()
    ctx.fill()
  }

  // Bruma suave en la parte inferior para transición limpia
  const mist = ctx.createLinearGradient(0, height * 0.62, 0, height)
  mist.addColorStop(0, 'rgba(0,0,0,0)')
  mist.addColorStop(1, `${palette.fogColor}aa`)
  ctx.fillStyle = mist
  ctx.fillRect(0, height * 0.62, width, height * 0.38)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function FloatingMotes({ color, count = 75 }: { color: string; count?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const seeds = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        x: ((i * 73) % 240) / 10 - 12,
        y: ((i * 137) % 180) / 10 + 0.6,
        z: -4.5 + ((i * 41) % 85) / 10,
        speed: 0.25 + (i % 7) * 0.08,
        phase: i * 1.13,
        size: 0.018 + (i % 4) * 0.008,
      })),
    [count],
  )

  useFrame((state) => {
    const inst = meshRef.current
    if (!inst) return
    const t = state.clock.elapsedTime
    for (let i = 0; i < seeds.length; i += 1) {
      const s = seeds[i]
      dummy.position.set(
        s.x + Math.sin(t * s.speed + s.phase) * 0.35,
        s.y + Math.cos(t * s.speed * 0.8 + s.phase) * 0.28,
        s.z,
      )
      const pulse = s.size * (0.75 + Math.sin(t * 2 + s.phase) * 0.35)
      dummy.scale.setScalar(pulse)
      dummy.updateMatrix()
      inst.setMatrixAt(i, dummy.matrix)
    }
    inst.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color={color} transparent opacity={0.62} toneMapped={false} />
    </instancedMesh>
  )
}

export function NatureBackdrop({ atmosphere }: { atmosphere: AtmosphereId }) {
  const palette = atmospherePalettes[atmosphere]
  const texture = useMemo(() => createLandscapeTexture(atmosphere), [atmosphere])

  useEffect(() => () => texture.dispose(), [texture])

  return (
    <group>
      {/* Fondo panorámico natural detrás del librero */}
      <mesh position={[0, 8.8, -12.5]}>
        <planeGeometry args={[52, 33]} />
        <meshBasicMaterial map={texture} depthWrite={false} fog={false} />
      </mesh>

      {/* Siluetas suaves de follaje a los costados para profundidad natural */}
      {[-9.8, 9.8].map((x, idx) => (
        <group key={x} position={[x, 10.5, -4.2]}>
          {[0, 1, 2, 3].map((i) => (
            <mesh
              key={i}
              position={[
                (idx === 0 ? -1 : 1) * (i * 0.65),
                i * 2.2 - 3.6,
                -i * 0.35,
              ]}
              scale={[1.8, 1.15, 0.7]}
            >
              <dodecahedronGeometry args={[1.65, 1]} />
              <meshStandardMaterial
                color={palette.treeNear}
                roughness={0.95}
                transparent
                opacity={0.78}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Motas de luz dorada / luciérnagas flotando suavemente */}
      <FloatingMotes color={palette.particleColor} count={atmosphere === 'night' ? 95 : 65} />
    </group>
  )
}
