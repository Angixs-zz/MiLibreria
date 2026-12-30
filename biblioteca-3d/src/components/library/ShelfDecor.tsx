import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { ShelfDecorSlot } from '../../models/bookcaseConfig'

function PottedPlant({ position, scale = 1, potColor = '#b97455' }: {
  position: [number, number, number]
  scale?: number
  potColor?: string
}) {
  const leaves: Array<{ rotY: number; tilt: number; len: number; y: number; color: string }> = [
    { rotY: 0.2, tilt: 0.55, len: 0.42, y: 0.34, color: '#4d7c4f' },
    { rotY: 1.15, tilt: 0.48, len: 0.48, y: 0.36, color: '#5c8d58' },
    { rotY: 2.1, tilt: 0.62, len: 0.44, y: 0.33, color: '#3f6a44' },
    { rotY: 3.1, tilt: 0.42, len: 0.52, y: 0.38, color: '#588954' },
    { rotY: 4.15, tilt: 0.58, len: 0.43, y: 0.34, color: '#487549' },
    { rotY: 5.2, tilt: 0.5, len: 0.46, y: 0.36, color: '#64965d' },
    { rotY: 0.7, tilt: 0.24, len: 0.44, y: 0.4, color: '#6fa066' },
    { rotY: 2.6, tilt: 0.22, len: 0.46, y: 0.41, color: '#558453' },
    { rotY: 4.7, tilt: 0.28, len: 0.42, y: 0.39, color: '#60915a' },
  ]

  return (
    <group position={position} scale={scale}>
      {/* Maceta de cerámica/terracota */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.19, 0.135, 0.32, 18]} />
        <meshStandardMaterial color={potColor} roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.31, 0]}>
        <torusGeometry args={[0.19, 0.018, 8, 20]} />
        <meshStandardMaterial color={potColor} roughness={0.78} />
      </mesh>
      {/* Tierra */}
      <mesh position={[0, 0.305, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 0.03, 16]} />
        <meshStandardMaterial color="#3c2b21" roughness={0.95} />
      </mesh>
      {/* Hojas orgánicas */}
      {leaves.map((leaf, i) => (
        <group key={i} position={[0, leaf.y, 0]} rotation={[0, leaf.rotY, 0]}>
          <group rotation={[leaf.tilt, 0, 0]}>
            <mesh position={[0, leaf.len * 0.48, 0.06]} scale={[0.42, 1, 0.18]}>
              <sphereGeometry args={[leaf.len * 0.52, 10, 10]} />
              <meshStandardMaterial color={leaf.color} roughness={0.68} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  )
}

export function TrailingVine({
  position,
  length = 1.25,
  potColor = '#d4c3ae',
  showPot = true,
}: {
  position: [number, number, number]
  length?: number
  potColor?: string
  showPot?: boolean
}) {
  const vineRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (!vineRef.current) return
    vineRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.8 + position[0]) * 0.03
  })

  const strands = [
    { x: -0.09, z: 0.18, len: length, count: 7 },
    { x: 0.06, z: 0.21, len: length * 0.82, count: 6 },
    { x: 0.14, z: 0.16, len: length * 0.62, count: 5 },
  ]

  return (
    <group position={position}>
      {showPot && (
        <>
          <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.17, 0.13, 0.28, 16]} />
            <meshStandardMaterial color={potColor} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.27, 0]}>
            <cylinderGeometry args={[0.155, 0.155, 0.025, 14]} />
            <meshStandardMaterial color="#3c2b21" roughness={0.95} />
          </mesh>
          {/* Follaje en la corona de la maceta */}
          {[-0.08, 0, 0.09, -0.04, 0.06].map((ox, i) => (
            <mesh key={i} position={[ox, 0.32 + (i % 2) * 0.04, (i - 2) * 0.04]} scale={[1.1, 0.7, 1]}>
              <dodecahedronGeometry args={[0.095, 1]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#4f7f4f' : '#65965e'} roughness={0.72} />
            </mesh>
          ))}
        </>
      )}

      {/* Zarcillos colgando suavemente por el frente */}
      <group ref={vineRef} position={[0, showPot ? 0.28 : 0.04, showPot ? 0.14 : 0.18]}>
        {strands.map((strand, sIdx) => (
          <group key={sIdx} position={[strand.x, 0, strand.z]}>
            {Array.from({ length: strand.count }).map((_, i) => {
              const t = (i + 1) / strand.count
              const y = -t * strand.len
              const swayX = Math.sin(i * 1.4 + sIdx) * 0.055
              const leafSize = 0.078 - t * 0.02
              return (
                <mesh
                  key={i}
                  position={[swayX, y, Math.cos(i * 1.1) * 0.03]}
                  rotation={[0.35, i * 0.9, (i % 2 === 0 ? 1 : -1) * 0.45]}
                  scale={[1.2, 0.75, 0.28]}
                >
                  <sphereGeometry args={[leafSize, 8, 8]} />
                  <meshStandardMaterial
                    color={i % 2 === 0 ? '#4a7a4b' : '#66985e'}
                    roughness={0.68}
                  />
                </mesh>
              )
            })}
          </group>
        ))}
      </group>
    </group>
  )
}

function WarmShelfLamp({ position, isNight }: { position: [number, number, number]; isNight: boolean }) {
  return (
    <group position={position}>
      {/* Base de madera/latón */}
      <mesh position={[0, 0.04, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.17, 0.08, 18]} />
        <meshStandardMaterial color="#8c6b45" metalness={0.42} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.025, 0.03, 0.34, 12]} />
        <meshStandardMaterial color="#a68152" metalness={0.5} roughness={0.35} />
      </mesh>
      {/* Pantalla de tela lino cálida */}
      <mesh position={[0, 0.48, 0]}>
        <cylinderGeometry args={[0.13, 0.21, 0.26, 20, 1, true]} />
        <meshStandardMaterial
          color="#f7ebd6"
          emissive="#ffca84"
          emissiveIntensity={isNight ? 1.55 : 0.72}
          roughness={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>
      <pointLight
        position={[0, 0.44, 0.16]}
        color="#ffcf91"
        intensity={isNight ? 3.2 : 1.15}
        distance={3.6}
        decay={2}
      />
    </group>
  )
}

function WarmCandles({ position, isNight }: { position: [number, number, number]; isNight: boolean }) {
  const flameRef = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (!flameRef.current) return
    const flicker = 0.9 + Math.sin(state.clock.elapsedTime * 7.5 + position[0]) * 0.14
    flameRef.current.scale.set(flicker, 1.15 * flicker, flicker)
  })

  return (
    <group position={position}>
      {/* Vela alta */}
      <mesh position={[-0.08, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.075, 0.3, 14]} />
        <meshStandardMaterial color="#efe3cd" roughness={0.85} />
      </mesh>
      <mesh ref={flameRef} position={[-0.08, 0.33, 0]}>
        <coneGeometry args={[0.024, 0.075, 8]} />
        <meshStandardMaterial color="#fff3cc" emissive="#ffb75e" emissiveIntensity={2.4} toneMapped={false} />
      </mesh>
      {/* Vela baja en frasco ámbar */}
      <mesh position={[0.1, 0.095, 0.06]} castShadow>
        <cylinderGeometry args={[0.075, 0.07, 0.19, 14]} />
        <meshStandardMaterial color="#a66838" roughness={0.35} metalness={0.1} />
      </mesh>
      <pointLight
        position={[-0.06, 0.38, 0.12]}
        color="#ffc074"
        intensity={isNight ? 2.1 : 0.7}
        distance={2.6}
        decay={2}
      />
    </group>
  )
}

function CeramicVase({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Jarrón orgánico crema */}
      <mesh position={[0, 0.16, 0]} castShadow>
        <sphereGeometry args={[0.15, 16, 14]} />
        <meshStandardMaterial color="#dcd0bf" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.32, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.075, 0.16, 14]} />
        <meshStandardMaterial color="#dcd0bf" roughness={0.75} />
      </mesh>
      {/* Ramitas secas / eucalipto */}
      {[-0.22, 0.06, 0.25].map((tilt, i) => (
        <group key={i} position={[0, 0.38, 0]} rotation={[0.1 * (i - 1), i * 1.3, tilt]}>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.008, 0.01, 0.36, 6]} />
            <meshStandardMaterial color="#6d5642" roughness={0.9} />
          </mesh>
          {[0.14, 0.24, 0.33].map((hy, j) => (
            <mesh key={j} position={[(j % 2 === 0 ? 1 : -1) * 0.04, hy, 0]} scale={[1.1, 0.7, 0.3]}>
              <sphereGeometry args={[0.042, 8, 8]} />
              <meshStandardMaterial color="#75947a" roughness={0.75} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Taza de cerámica al lado */}
      <mesh position={[0.26, 0.09, 0.08]} castShadow>
        <cylinderGeometry args={[0.075, 0.065, 0.18, 14]} />
        <meshStandardMaterial color="#c48664" roughness={0.65} />
      </mesh>
    </group>
  )
}

export function ShelfDecorItem({ slot, isNight }: { slot: ShelfDecorSlot; isNight: boolean }) {
  const pos: [number, number, number] = [slot.x, slot.y, slot.z]
  switch (slot.kind) {
    case 'potted-plant':
      return <PottedPlant position={pos} potColor={slot.colIndex === 0 ? '#b97455' : '#cdbda6'} />
    case 'trailing-plant':
      return <TrailingVine position={[slot.x, slot.y, slot.z + 0.12]} length={0.85} />
    case 'lamp':
      return <WarmShelfLamp position={pos} isNight={isNight} />
    case 'candle':
      return <WarmCandles position={pos} isNight={isNight} />
    case 'ceramics':
      return <CeramicVase position={pos} />
  }
}

export function TopBookcasePlants({ topY, width }: { topY: number; width: number }) {
  return (
    <group>
      <TrailingVine position={[-width / 2 + 0.8, topY, 0.32]} length={1.55} potColor="#b97455" />
      <PottedPlant position={[-width / 4, topY, 0.1]} scale={1.15} potColor="#d4c4ae" />
      <PottedPlant position={[width / 4 - 0.3, topY, 0.12]} scale={1.08} potColor="#a7694b" />
      <TrailingVine position={[width / 2 - 0.8, topY, 0.32]} length={1.65} potColor="#cbbba4" />
    </group>
  )
}
