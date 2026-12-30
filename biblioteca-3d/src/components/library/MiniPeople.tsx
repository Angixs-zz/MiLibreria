import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import {
  grandBookcaseConfig,
  rowSurfaceY,
  totalBookcaseHeight,
  totalBookcaseWidth,
  type ShelfDecorSlot,
} from '../../models/bookcaseConfig'

const noRaycast = () => {}

interface PersonStyle {
  skin: string
  hair: string
  shirt: string
  pants: string
  shoes?: string
  accent?: string
  hasBun?: boolean
  hasBeanie?: boolean
  hasGlasses?: boolean
}

/**
 * Pequeño vapor animado que sube suavemente de tazas de té o café.
 */
function RisingSteam({ position }: { position: [number, number, number] }) {
  const puffs = useRef<Array<THREE.Mesh | null>>([])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    for (let i = 0; i < 3; i += 1) {
      const m = puffs.current[i]
      if (!m) continue
      const cycle = ((t * 0.45 + i * 0.33) % 1)
      m.position.y = cycle * 0.24
      m.position.x = Math.sin(t * 2.2 + i * 2) * 0.025
      const s = 0.6 + cycle * 0.9
      m.scale.setScalar(s)
      const mat = m.material as THREE.MeshBasicMaterial
      mat.opacity = Math.sin(cycle * Math.PI) * 0.45
    }
  })

  return (
    <group position={position}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            puffs.current[i] = el
          }}
          raycast={noRaycast}
        >
          <sphereGeometry args={[0.022, 6, 6]} />
          <meshBasicMaterial color="#fff6e8" transparent opacity={0.35} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

/**
 * Cabeza estilizada compartida por todas las mini-personas.
 */
function MiniHead({ style }: { style: PersonStyle }) {
  return (
    <group>
      {/* Rostro */}
      <mesh raycast={noRaycast}>
        <sphereGeometry args={[0.068, 12, 12]} />
        <meshStandardMaterial color={style.skin} roughness={0.78} />
      </mesh>
      {/* Cabello / gorrito */}
      {style.hasBeanie ? (
        <group position={[0, 0.028, 0]}>
          <mesh raycast={noRaycast}>
            <sphereGeometry args={[0.072, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color={style.accent ?? '#c46f50'} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.068, 0]} raycast={noRaycast}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial color="#f2e4cf" roughness={0.9} />
          </mesh>
        </group>
      ) : (
        <group>
          <mesh position={[0, 0.015, -0.01]} raycast={noRaycast}>
            <sphereGeometry args={[0.072, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial color={style.hair} roughness={0.85} />
          </mesh>
          {style.hasBun && (
            <mesh position={[0, 0.075, -0.045]} raycast={noRaycast}>
              <sphereGeometry args={[0.032, 8, 8]} />
              <meshStandardMaterial color={style.hair} roughness={0.85} />
            </mesh>
          )}
        </group>
      )}
      {/* Lentes opcionales */}
      {style.hasGlasses && (
        <group position={[0, 0.005, 0.064]}>
          <mesh position={[-0.022, 0, 0]} raycast={noRaycast}>
            <torusGeometry args={[0.015, 0.003, 6, 12]} />
            <meshStandardMaterial color="#c89e5a" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0.022, 0, 0]} raycast={noRaycast}>
            <torusGeometry args={[0.015, 0.003, 6, 12]} />
            <meshStandardMaterial color="#c89e5a" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      )}
    </group>
  )
}

/**
 * 1. Mini lector sentado en el borde del entrepaño, columpiando piernas y leyendo un librito abierto.
 */
function SittingReader({
  position,
  style,
  bookColor,
  phase = 0,
}: {
  position: [number, number, number]
  style: PersonStyle
  bookColor: string
  phase?: number
}) {
  const headRef = useRef<THREE.Group>(null)
  const leftLegRef = useRef<THREE.Group>(null)
  const rightLegRef = useRef<THREE.Group>(null)
  const rightPageRef = useRef<THREE.Mesh>(null)
  const torsoRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime + phase
    if (leftLegRef.current) leftLegRef.current.rotation.x = 0.25 + Math.sin(t * 2.1) * 0.28
    if (rightLegRef.current) rightLegRef.current.rotation.x = 0.25 + Math.sin(t * 2.1 + Math.PI) * 0.28
    if (headRef.current) {
      headRef.current.rotation.x = 0.34 + Math.sin(t * 0.9) * 0.08
      headRef.current.rotation.y = Math.sin(t * 0.55) * 0.14
    }
    if (torsoRef.current) {
      torsoRef.current.rotation.x = 0.08 + Math.sin(t * 1.1) * 0.03
    }
    // Pasar página suavemente cada ~5 segundos
    if (rightPageRef.current) {
      const turn = Math.max(0, Math.sin(t * 0.7))
      rightPageRef.current.rotation.y = -0.25 - Math.pow(turn, 6) * 2.1
    }
  })

  return (
    <group position={position}>
      {/* Torso */}
      <group ref={torsoRef} position={[0, 0.14, 0]}>
        <mesh raycast={noRaycast}>
          <capsuleGeometry args={[0.068, 0.11, 6, 10]} />
          <meshStandardMaterial color={style.shirt} roughness={0.82} />
        </mesh>
        {/* Cabeza */}
        <group ref={headRef} position={[0, 0.165, 0.01]}>
          <MiniHead style={style} />
        </group>
        {/* Brazos sosteniendo el libro */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 0.085, 0.02, 0.075]}
            rotation={[1.1, 0, side * -0.25]}
            raycast={noRaycast}
          >
            <capsuleGeometry args={[0.024, 0.11, 5, 8]} />
            <meshStandardMaterial color={style.shirt} roughness={0.82} />
          </mesh>
        ))}
        {/* Librito abierto */}
        <group position={[0, 0.01, 0.155]} rotation={[0.45, 0, 0]}>
          <mesh position={[-0.045, 0, 0]} rotation={[0, 0.25, 0]} raycast={noRaycast}>
            <boxGeometry args={[0.09, 0.11, 0.012]} />
            <meshStandardMaterial color={bookColor} roughness={0.65} />
          </mesh>
          <mesh position={[0.045, 0, 0]} rotation={[0, -0.25, 0]} raycast={noRaycast}>
            <boxGeometry args={[0.09, 0.11, 0.012]} />
            <meshStandardMaterial color={bookColor} roughness={0.65} />
          </mesh>
          <mesh position={[-0.042, 0, 0.008]} rotation={[0, 0.25, 0]} raycast={noRaycast}>
            <boxGeometry args={[0.082, 0.1, 0.006]} />
            <meshStandardMaterial color="#f6efe0" roughness={0.9} />
          </mesh>
          <mesh ref={rightPageRef} position={[0.042, 0, 0.008]} rotation={[0, -0.25, 0]} raycast={noRaycast}>
            <boxGeometry args={[0.082, 0.1, 0.006]} />
            <meshStandardMaterial color="#fbf6eb" roughness={0.9} />
          </mesh>
        </group>
      </group>

      {/* Piernas colgando por el borde frontal */}
      <group ref={leftLegRef} position={[-0.04, 0.04, 0.06]}>
        <mesh position={[0, -0.09, 0.02]} raycast={noRaycast}>
          <capsuleGeometry args={[0.028, 0.14, 5, 8]} />
          <meshStandardMaterial color={style.pants} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.19, 0.045]} raycast={noRaycast}>
          <boxGeometry args={[0.048, 0.036, 0.085]} />
          <meshStandardMaterial color={style.shoes ?? '#3f2e24'} roughness={0.8} />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.04, 0.04, 0.06]}>
        <mesh position={[0, -0.09, 0.02]} raycast={noRaycast}>
          <capsuleGeometry args={[0.028, 0.14, 5, 8]} />
          <meshStandardMaterial color={style.pants} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.19, 0.045]} raycast={noRaycast}>
          <boxGeometry args={[0.048, 0.036, 0.085]} />
          <meshStandardMaterial color={style.shoes ?? '#3f2e24'} roughness={0.8} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * 2. Mini persona caminando por un entrepaño cargando una pilita de libros.
 */
function BookWalker({
  origin,
  patrolRadius,
  style,
  speed = 0.45,
  phase = 0,
}: {
  origin: [number, number, number]
  patrolRadius: number
  style: PersonStyle
  speed?: number
  phase?: number
}) {
  const rootRef = useRef<THREE.Group>(null)
  const leftLegRef = useRef<THREE.Group>(null)
  const rightLegRef = useRef<THREE.Group>(null)
  const bodyRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime * speed + phase
    const xOffset = Math.sin(t) * patrolRadius
    const vx = Math.cos(t) * patrolRadius
    const stridePhase = state.clock.elapsedTime * speed * 9.5 + phase

    if (rootRef.current) {
      rootRef.current.position.x = origin[0] + xOffset
      // Girar suavemente hacia la dirección en que camina
      const targetYaw = vx >= 0 ? Math.PI / 2 : -Math.PI / 2
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetYaw, 0.12)
    }
    const moveFactor = Math.min(1, Math.abs(vx) * 2.5)
    if (leftLegRef.current) leftLegRef.current.rotation.x = Math.sin(stridePhase) * 0.55 * moveFactor
    if (rightLegRef.current) rightLegRef.current.rotation.x = -Math.sin(stridePhase) * 0.55 * moveFactor
    if (bodyRef.current) {
      bodyRef.current.position.y = 0.25 + Math.abs(Math.sin(stridePhase)) * 0.022 * moveFactor
      bodyRef.current.rotation.z = Math.sin(stridePhase) * 0.04 * moveFactor
    }
  })

  return (
    <group ref={rootRef} position={origin}>
      <group ref={bodyRef} position={[0, 0.25, 0]}>
        {/* Torso */}
        <mesh raycast={noRaycast}>
          <capsuleGeometry args={[0.064, 0.115, 6, 10]} />
          <meshStandardMaterial color={style.shirt} roughness={0.82} />
        </mesh>
        {/* Cabeza */}
        <group position={[0, 0.165, 0]}>
          <MiniHead style={style} />
        </group>
        {/* Brazos sosteniendo pila de libros */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 0.075, 0.015, 0.07]}
            rotation={[1.22, 0, side * -0.18]}
            raycast={noRaycast}
          >
            <capsuleGeometry args={[0.022, 0.11, 5, 8]} />
            <meshStandardMaterial color={style.shirt} roughness={0.82} />
          </mesh>
        ))}
        {/* Pilita de 3 mini libros */}
        <group position={[0, 0.04, 0.125]}>
          <mesh position={[0, 0, 0]} raycast={noRaycast}>
            <boxGeometry args={[0.13, 0.032, 0.095]} />
            <meshStandardMaterial color="#b45943" roughness={0.6} />
          </mesh>
          <mesh position={[0.008, 0.034, -0.004]} rotation={[0, 0.12, 0]} raycast={noRaycast}>
            <boxGeometry args={[0.125, 0.03, 0.09]} />
            <meshStandardMaterial color="#4e797a" roughness={0.6} />
          </mesh>
          <mesh position={[-0.006, 0.066, 0.004]} rotation={[0, -0.1, 0]} raycast={noRaycast}>
            <boxGeometry args={[0.118, 0.028, 0.085]} />
            <meshStandardMaterial color="#c9954d" roughness={0.6} />
          </mesh>
        </group>
      </group>

      {/* Piernas */}
      <group ref={leftLegRef} position={[-0.035, 0.15, 0]}>
        <mesh position={[0, -0.07, 0]} raycast={noRaycast}>
          <capsuleGeometry args={[0.025, 0.11, 5, 8]} />
          <meshStandardMaterial color={style.pants} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.135, 0.015]} raycast={noRaycast}>
          <boxGeometry args={[0.044, 0.03, 0.072]} />
          <meshStandardMaterial color={style.shoes ?? '#3d2c22'} roughness={0.8} />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.035, 0.15, 0]}>
        <mesh position={[0, -0.07, 0]} raycast={noRaycast}>
          <capsuleGeometry args={[0.025, 0.11, 5, 8]} />
          <meshStandardMaterial color={style.pants} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.135, 0.015]} raycast={noRaycast}>
          <boxGeometry args={[0.044, 0.03, 0.072]} />
          <meshStandardMaterial color={style.shoes ?? '#3d2c22'} roughness={0.8} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * 3. Mini escritor / trabajador en un escritorio acogedor con laptop iluminada y café humeante.
 */
function DeskWorker({
  position,
  style,
  isNight,
}: {
  position: [number, number, number]
  style: PersonStyle
  isNight: boolean
}) {
  const leftArmRef = useRef<THREE.Mesh>(null)
  const rightArmRef = useRef<THREE.Mesh>(null)
  const headRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    // Tecleo alternado suave
    if (leftArmRef.current) leftArmRef.current.rotation.x = 1.15 + Math.sin(t * 7.5) * 0.1
    if (rightArmRef.current) rightArmRef.current.rotation.x = 1.15 + Math.cos(t * 8.2) * 0.1
    if (headRef.current) {
      headRef.current.rotation.x = 0.22 + Math.sin(t * 0.8) * 0.07
      headRef.current.rotation.y = Math.sin(t * 0.5) * 0.18
    }
  })

  return (
    <group position={position} rotation={[0, -0.22, 0]}>
      {/* Mini escritorio de madera */}
      <mesh position={[0, 0.28, 0.14]} raycast={noRaycast}>
        <boxGeometry args={[0.56, 0.032, 0.3]} />
        <meshStandardMaterial color="#876042" roughness={0.68} />
      </mesh>
      {[
        [-0.24, 0.14, 0.02],
        [0.24, 0.14, 0.02],
        [-0.24, 0.14, 0.26],
        [0.24, 0.14, 0.26],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]} raycast={noRaycast}>
          <boxGeometry args={[0.03, 0.28, 0.03]} />
          <meshStandardMaterial color="#6e4d35" roughness={0.75} />
        </mesh>
      ))}

      {/* Laptop abierta con pantalla tibia */}
      <group position={[-0.03, 0.3, 0.16]}>
        <mesh raycast={noRaycast}>
          <boxGeometry args={[0.2, 0.014, 0.14]} />
          <meshStandardMaterial color="#d2cbc0" metalness={0.35} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.068, 0.062]} rotation={[0.25, 0, 0]} raycast={noRaycast}>
          <boxGeometry args={[0.2, 0.13, 0.012]} />
          <meshStandardMaterial color="#cfc8bd" metalness={0.35} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.068, 0.054]} rotation={[0.25, 0, 0]} raycast={noRaycast}>
          <planeGeometry args={[0.18, 0.11]} />
          <meshBasicMaterial color={isNight ? '#ffebd0' : '#f7f0e2'} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Taza de café humeante */}
      <group position={[0.18, 0.33, 0.14]}>
        <mesh raycast={noRaycast}>
          <cylinderGeometry args={[0.032, 0.026, 0.065, 10]} />
          <meshStandardMaterial color="#d4845a" roughness={0.6} />
        </mesh>
        <RisingSteam position={[0, 0.04, 0]} />
      </group>

      {/* Banquito y personita sentada trabajando */}
      <mesh position={[0, 0.16, -0.14]} raycast={noRaycast}>
        <cylinderGeometry args={[0.095, 0.09, 0.028, 12]} />
        <meshStandardMaterial color="#6b4a33" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.08, -0.14]} raycast={noRaycast}>
        <cylinderGeometry args={[0.022, 0.03, 0.16, 8]} />
        <meshStandardMaterial color="#583c29" roughness={0.75} />
      </mesh>

      <group position={[0, 0.31, -0.12]}>
        <mesh raycast={noRaycast}>
          <capsuleGeometry args={[0.066, 0.11, 6, 10]} />
          <meshStandardMaterial color={style.shirt} roughness={0.82} />
        </mesh>
        <group ref={headRef} position={[0, 0.165, 0.02]}>
          <MiniHead style={style} />
        </group>
        <mesh
          ref={leftArmRef}
          position={[-0.08, 0.02, 0.07]}
          rotation={[1.15, 0, 0.2]}
          raycast={noRaycast}
        >
          <capsuleGeometry args={[0.022, 0.12, 5, 8]} />
          <meshStandardMaterial color={style.shirt} roughness={0.82} />
        </mesh>
        <mesh
          ref={rightArmRef}
          position={[0.08, 0.02, 0.07]}
          rotation={[1.15, 0, -0.2]}
          raycast={noRaycast}
        >
          <capsuleGeometry args={[0.022, 0.12, 5, 8]} />
          <meshStandardMaterial color={style.shirt} roughness={0.82} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * 4. Mini jardinera regando una plantita con gotitas de agua animadas.
 */
function PlantGardener({
  position,
  style,
  facing = 1,
}: {
  position: [number, number, number]
  style: PersonStyle
  facing?: 1 | -1
}) {
  const upperRef = useRef<THREE.Group>(null)
  const canRef = useRef<THREE.Group>(null)
  const dropsRef = useRef<Array<THREE.Mesh | null>>([])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const pour = (Math.sin(t * 1.15) + 1) * 0.5 // 0..1
    if (upperRef.current) {
      upperRef.current.rotation.z = -facing * (0.08 + pour * 0.14)
    }
    if (canRef.current) {
      canRef.current.rotation.z = -facing * (0.2 + pour * 0.45)
    }
    for (let i = 0; i < 4; i += 1) {
      const d = dropsRef.current[i]
      if (!d) continue
      const cycle = (t * 1.9 + i * 0.25) % 1
      d.visible = pour > 0.35
      d.position.set(facing * (0.28 + cycle * 0.12), 0.28 - cycle * 0.22, (i - 1.5) * 0.02)
      d.scale.setScalar(1 - cycle * 0.5)
    }
  })

  return (
    <group position={position}>
      {/* Piernas */}
      {[-0.032, 0.032].map((lx, i) => (
        <mesh key={i} position={[lx, 0.09, 0]} raycast={noRaycast}>
          <capsuleGeometry args={[0.024, 0.12, 5, 8]} />
          <meshStandardMaterial color={style.pants} roughness={0.85} />
        </mesh>
      ))}
      {/* Torso inclinado suavemente */}
      <group ref={upperRef} position={[0, 0.24, 0]}>
        <mesh raycast={noRaycast}>
          <capsuleGeometry args={[0.064, 0.11, 6, 10]} />
          <meshStandardMaterial color={style.shirt} roughness={0.82} />
        </mesh>
        <group position={[0, 0.165, 0]}>
          <MiniHead style={style} />
        </group>
        {/* Regadera de cobre */}
        <group ref={canRef} position={[facing * 0.12, 0.01, 0.04]}>
          <mesh raycast={noRaycast}>
            <cylinderGeometry args={[0.042, 0.048, 0.075, 10]} />
            <meshStandardMaterial color="#c4814d" metalness={0.55} roughness={0.35} />
          </mesh>
          <mesh position={[facing * 0.055, 0.02, 0]} rotation={[0, 0, facing * -0.8]} raycast={noRaycast}>
            <cylinderGeometry args={[0.008, 0.014, 0.09, 6]} />
            <meshStandardMaterial color="#c4814d" metalness={0.55} roughness={0.35} />
          </mesh>
        </group>
      </group>
      {/* Gotitas de agua */}
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            dropsRef.current[i] = el
          }}
          raycast={noRaycast}
        >
          <sphereGeometry args={[0.014, 6, 6]} />
          <meshBasicMaterial color="#bce9f5" transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  )
}

/**
 * 5. Mini pareja tomando té y charlando en un rincón acogedor del librero.
 */
function TeaChatCorner({ position }: { position: [number, number, number] }) {
  const leftHead = useRef<THREE.Group>(null)
  const rightHead = useRef<THREE.Group>(null)
  const rightArm = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (leftHead.current) {
      leftHead.current.rotation.x = Math.sin(t * 2.2) * 0.09
      leftHead.current.rotation.y = Math.sin(t * 0.9) * 0.14
    }
    if (rightHead.current) {
      rightHead.current.rotation.x = Math.sin(t * 1.7 + 1.2) * 0.08
    }
    if (rightArm.current) {
      // Levanta su tacita para tomar té cada pocos segundos
      const sip = Math.max(0, Math.sin(t * 0.75))
      rightArm.current.rotation.x = 0.9 + Math.pow(sip, 4) * 0.65
    }
  })

  const personA: PersonStyle = {
    skin: '#e8c1a0',
    hair: '#3a2820',
    shirt: '#a85f4b',
    pants: '#444f59',
    hasBun: true,
  }
  const personB: PersonStyle = {
    skin: '#d9ab84',
    hair: '#29211d',
    shirt: '#5a7865',
    pants: '#4a3d34',
    hasGlasses: true,
  }

  return (
    <group position={position}>
      {/* Mesita redonda */}
      <mesh position={[0, 0.22, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.16, 0.16, 0.024, 16]} />
        <meshStandardMaterial color="#8d6546" roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.11, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.024, 0.04, 0.22, 10]} />
        <meshStandardMaterial color="#6e4d35" roughness={0.75} />
      </mesh>
      {/* Tetera de cerámica y vapor */}
      <mesh position={[0, 0.265, 0]} raycast={noRaycast}>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshStandardMaterial color="#e3d5c1" roughness={0.65} />
      </mesh>
      <RisingSteam position={[0, 0.31, 0]} />

      {/* Persona A (izquierda) */}
      <group position={[-0.25, 0.26, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh raycast={noRaycast}>
          <capsuleGeometry args={[0.06, 0.11, 6, 10]} />
          <meshStandardMaterial color={personA.shirt} roughness={0.82} />
        </mesh>
        <group ref={leftHead} position={[0, 0.155, 0]}>
          <MiniHead style={personA} />
        </group>
        <mesh position={[0, -0.15, 0]} raycast={noRaycast}>
          <cylinderGeometry args={[0.075, 0.07, 0.14, 10]} />
          <meshStandardMaterial color="#6a4b35" roughness={0.78} />
        </mesh>
      </group>

      {/* Persona B (derecha) */}
      <group position={[0.25, 0.26, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh raycast={noRaycast}>
          <capsuleGeometry args={[0.06, 0.11, 6, 10]} />
          <meshStandardMaterial color={personB.shirt} roughness={0.82} />
        </mesh>
        <group ref={rightHead} position={[0, 0.155, 0]}>
          <MiniHead style={personB} />
        </group>
        <mesh
          ref={rightArm}
          position={[0.065, 0.02, 0.05]}
          rotation={[0.9, 0, -0.2]}
          raycast={noRaycast}
        >
          <capsuleGeometry args={[0.02, 0.1, 5, 8]} />
          <meshStandardMaterial color={personB.shirt} roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.15, 0]} raycast={noRaycast}>
          <cylinderGeometry args={[0.075, 0.07, 0.14, 10]} />
          <meshStandardMaterial color="#6a4b35" roughness={0.78} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * 6. Escalera clásica de madera del librero + mini bibliotecario trepando y revisando libros.
 */
function LibraryLadderWithClimber() {
  const climberRef = useRef<THREE.Group>(null)
  const leftArmRef = useRef<THREE.Mesh>(null)
  const rightArmRef = useRef<THREE.Mesh>(null)
  const leftLegRef = useRef<THREE.Mesh>(null)
  const rightLegRef = useRef<THREE.Mesh>(null)
  const headRef = useRef<THREE.Group>(null)

  const ladderHeight = totalBookcaseHeight - 0.6
  const rungCount = 36
  const ladderZ = grandBookcaseConfig.depth / 2 + 0.16

  const style: PersonStyle = {
    skin: '#ebc5a3',
    hair: '#4a3123',
    shirt: '#c79348',
    pants: '#3f4b54',
    hasGlasses: true,
    hasBun: true,
  }

  useFrame((state) => {
    const t = state.clock.elapsedTime
    // Sube y baja suavemente por la parte media-alta del librero, haciendo pausas para observar libros
    const raw = Math.sin(t * 0.16)
    const climbing = Math.abs(Math.cos(t * 0.16))
    const y = 7.4 + raw * 4.8

    if (climberRef.current) {
      climberRef.current.position.y = y
    }
    const limbPhase = y * 4.4
    if (leftArmRef.current) leftArmRef.current.position.y = 0.09 + Math.sin(limbPhase) * 0.055 * climbing
    if (rightArmRef.current) rightArmRef.current.position.y = 0.09 - Math.sin(limbPhase) * 0.055 * climbing
    if (leftLegRef.current) leftLegRef.current.position.y = -0.14 - Math.sin(limbPhase) * 0.05 * climbing
    if (rightLegRef.current) rightLegRef.current.position.y = -0.14 + Math.sin(limbPhase) * 0.05 * climbing
    if (headRef.current) {
      // Cuando casi se detiene, voltea a izquierda y derecha revisando las secciones
      headRef.current.rotation.y = Math.sin(t * 0.75) * (0.55 - climbing * 0.35)
    }
  })

  return (
    <group position={[0, 0.25, ladderZ]}>
      {/* Riel superior de latón a lo ancho del librero */}
      <mesh
        position={[0, ladderHeight - 0.1, -0.06]}
        rotation={[0, 0, Math.PI / 2]}
        raycast={noRaycast}
      >
        <cylinderGeometry args={[0.024, 0.024, totalBookcaseWidth - 0.5, 10]} />
        <meshStandardMaterial color="#b89154" metalness={0.68} roughness={0.32} />
      </mesh>

      {/* Largueros de madera de la escalera centrada sobre el divisor central */}
      {[-0.22, 0.22].map((lx) => (
        <mesh key={lx} position={[lx, ladderHeight / 2, 0]} raycast={noRaycast}>
          <boxGeometry args={[0.045, ladderHeight, 0.06]} />
          <meshStandardMaterial color="#7d563a" roughness={0.65} />
        </mesh>
      ))}

      {/* Peldaños */}
      {Array.from({ length: rungCount }).map((_, idx) => (
        <mesh key={idx} position={[0, 0.35 + idx * ((ladderHeight - 0.7) / rungCount), 0]} raycast={noRaycast}>
          <boxGeometry args={[0.42, 0.028, 0.045]} />
          <meshStandardMaterial color="#966c49" roughness={0.62} />
        </mesh>
      ))}

      {/* Mini bibliotecario subiendo y bajando */}
      <group ref={climberRef} position={[0, 8, 0.09]} rotation={[0, Math.PI, 0]}>
        <mesh raycast={noRaycast}>
          <capsuleGeometry args={[0.064, 0.115, 6, 10]} />
          <meshStandardMaterial color={style.shirt} roughness={0.82} />
        </mesh>
        <group ref={headRef} position={[0, 0.165, 0]}>
          <MiniHead style={style} />
        </group>
        <mesh ref={leftArmRef} position={[-0.08, 0.09, 0.07]} rotation={[0.5, 0, 0.15]} raycast={noRaycast}>
          <capsuleGeometry args={[0.022, 0.12, 5, 8]} />
          <meshStandardMaterial color={style.shirt} roughness={0.82} />
        </mesh>
        <mesh ref={rightArmRef} position={[0.08, 0.09, 0.07]} rotation={[0.5, 0, -0.15]} raycast={noRaycast}>
          <capsuleGeometry args={[0.022, 0.12, 5, 8]} />
          <meshStandardMaterial color={style.shirt} roughness={0.82} />
        </mesh>
        <mesh ref={leftLegRef} position={[-0.04, -0.14, 0.03]} raycast={noRaycast}>
          <capsuleGeometry args={[0.025, 0.11, 5, 8]} />
          <meshStandardMaterial color={style.pants} roughness={0.85} />
        </mesh>
        <mesh ref={rightLegRef} position={[0.04, -0.14, 0.03]} raycast={noRaycast}>
          <capsuleGeometry args={[0.025, 0.11, 5, 8]} />
          <meshStandardMaterial color={style.pants} roughness={0.85} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * 7. Pajarito cálido descansando y aleteando suavemente en la cornisa superior junto a las plantas.
 */
function PerchedBird({ position }: { position: [number, number, number] }) {
  const birdRef = useRef<THREE.Group>(null)
  const leftWing = useRef<THREE.Mesh>(null)
  const rightWing = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const hop = Math.max(0, Math.sin(t * 1.4))
    const flutter = Math.pow(hop, 10)
    if (birdRef.current) {
      birdRef.current.position.y = position[1] + flutter * 0.08
      birdRef.current.rotation.y = 0.4 + Math.sin(t * 0.6) * 0.45
    }
    if (leftWing.current) leftWing.current.rotation.z = 0.25 + flutter * 0.9
    if (rightWing.current) rightWing.current.rotation.z = -0.25 - flutter * 0.9
  })

  return (
    <group ref={birdRef} position={position}>
      {/* Cuerpo */}
      <mesh position={[0, 0.055, 0]} scale={[1, 0.85, 1.35]} raycast={noRaycast}>
        <sphereGeometry args={[0.052, 10, 10]} />
        <meshStandardMaterial color="#d88f56" roughness={0.75} />
      </mesh>
      {/* Cabeza y pico */}
      <mesh position={[0, 0.095, 0.045]} raycast={noRaycast}>
        <sphereGeometry args={[0.036, 8, 8]} />
        <meshStandardMaterial color="#c97b45" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.092, 0.085]} rotation={[Math.PI / 2, 0, 0]} raycast={noRaycast}>
        <coneGeometry args={[0.012, 0.034, 6]} />
        <meshStandardMaterial color="#e6b763" roughness={0.6} />
      </mesh>
      {/* Alas */}
      <mesh ref={leftWing} position={[-0.045, 0.06, 0]} scale={[0.3, 0.55, 1.1]} raycast={noRaycast}>
        <sphereGeometry args={[0.048, 8, 8]} />
        <meshStandardMaterial color="#b36538" roughness={0.75} />
      </mesh>
      <mesh ref={rightWing} position={[0.045, 0.06, 0]} scale={[0.3, 0.55, 1.1]} raycast={noRaycast}>
        <sphereGeometry args={[0.048, 8, 8]} />
        <meshStandardMaterial color="#b36538" roughness={0.75} />
      </mesh>
    </group>
  )
}

export function pickMiniPeopleSlots(decors: ShelfDecorSlot[]) {
  const spacious = decors.filter((d) => d.freeWidth >= 1.45)
  const plantSlot =
    spacious.find((d) => d.kind === 'potted-plant' || d.kind === 'trailing-plant') ?? spacious[0]
  const remaining = spacious.filter((d) => d !== plantSlot)
  const deskSlot = remaining.find((d) => d.freeWidth >= 1.85) ?? remaining[0]
  const rem2 = remaining.filter((d) => d !== deskSlot)
  const teaSlot = rem2.find((d) => d.freeWidth >= 1.75) ?? rem2[0]
  const rem3 = rem2.filter((d) => d !== teaSlot)
  const walkerSlots = rem3.slice(0, 2)
  const replacedDecorShelves = new Set(
    [deskSlot?.shelfId, teaSlot?.shelfId].filter((id): id is ShelfDecorSlot['shelfId'] => Boolean(id)),
  )
  return { plantSlot, deskSlot, teaSlot, walkerSlots, replacedDecorShelves }
}

/**
 * Escena viva de mini personas trabajando, leyendo, caminando y cuidando plantas
 * distribuidas de forma armoniosa a lo largo de los 10 niveles del librero.
 */
export function MiniPeople({
  decors,
  topY,
  isNight,
}: {
  decors: ShelfDecorSlot[]
  topY: number
  isNight: boolean
}) {
  const assignments = useMemo(() => pickMiniPeopleSlots(decors), [decors])

  const frontLipZ = grandBookcaseConfig.depth / 2 - 0.07

  return (
    <group>
      {/* Escalera móvil clásica + bibliotecario trepando por el centro */}
      <LibraryLadderWithClimber />

      {/* 3 mini lectores sentados en el borde de distintos niveles */}
      <SittingReader
        position={[-1.95, rowSurfaceY(0), frontLipZ]}
        bookColor="#c7664c"
        phase={0.4}
        style={{
          skin: '#ecc5a5',
          hair: '#3b2920',
          shirt: '#b8624a',
          pants: '#455463',
          hasBeanie: true,
          accent: '#d69754',
        }}
      />
      <SittingReader
        position={[2.05, rowSurfaceY(4), frontLipZ]}
        bookColor="#4f7c7e"
        phase={2.1}
        style={{
          skin: '#d9aa84',
          hair: '#261d19',
          shirt: '#6b8059',
          pants: '#4c3e35',
          hasBun: true,
        }}
      />
      <SittingReader
        position={[-2.15, rowSurfaceY(8), frontLipZ]}
        bookColor="#c9964e"
        phase={4.3}
        style={{
          skin: '#f0ccb0',
          hair: '#5c3c28',
          shirt: '#54749c',
          pants: '#3e4756',
          hasGlasses: true,
        }}
      />

      {/* Mini jardinera regando una maceta con gotitas animadas */}
      {assignments.plantSlot && (
        <PlantGardener
          position={[
            assignments.plantSlot.x + (assignments.plantSlot.colIndex === 0 ? -0.42 : 0.42),
            assignments.plantSlot.y,
            assignments.plantSlot.z + 0.06,
          ]}
          facing={assignments.plantSlot.colIndex === 0 ? 1 : -1}
          style={{
            skin: '#e8bf9c',
            hair: '#3e291d',
            shirt: '#d19858',
            pants: '#586e54',
            hasBun: true,
          }}
        />
      )}

      {/* Mini escritor trabajando en su escritorio con laptop y café humeante */}
      {assignments.deskSlot && (
        <DeskWorker
          position={[assignments.deskSlot.x, assignments.deskSlot.y, assignments.deskSlot.z + 0.08]}
          isNight={isNight}
          style={{
            skin: '#e5bc9a',
            hair: '#2a221f',
            shirt: '#4f7178',
            pants: '#3c3835',
            hasGlasses: true,
          }}
        />
      )}

      {/* Mini amigos tomando té y charlando */}
      {assignments.teaSlot && (
        <TeaChatCorner
          position={[assignments.teaSlot.x, assignments.teaSlot.y, assignments.teaSlot.z + 0.1]}
        />
      )}

      {/* Mini personas caminando y cargando pilitas de libros por el pasillo frontal del entrepaño */}
      {assignments.walkerSlots.map((slot, idx) => (
        <BookWalker
          key={`walker-${slot.shelfId}`}
          origin={[slot.x, slot.y, slot.z + 0.42]}
          patrolRadius={Math.min(0.62, Math.max(0.24, slot.freeWidth * 0.24))}
          speed={idx === 0 ? 0.42 : 0.36}
          phase={idx * 2.4}
          style={
            idx === 0
              ? {
                  skin: '#e3b895',
                  hair: '#32251f',
                  shirt: '#8f5d78',
                  pants: '#3f4954',
                  hasBeanie: true,
                  accent: '#78946e',
                }
              : {
                  skin: '#f0cdb2',
                  hair: '#4d3221',
                  shirt: '#c47b50',
                  pants: '#45515e',
                }
          }
        />
      ))}

      {/* Mini caminante en la cornisa superior junto a las plantas + pajarito */}
      <BookWalker
        origin={[0.4, topY, 0.26]}
        patrolRadius={1.35}
        speed={0.28}
        phase={1.1}
        style={{
          skin: '#e8c19f',
          hair: '#33231b',
          shirt: '#698463',
          pants: '#4d3d33',
          hasBeanie: true,
          accent: '#cc8852',
        }}
      />
      <PerchedBird position={[-totalBookcaseWidth / 4 + 0.45, topY, 0.38]} />
    </group>
  )
}
