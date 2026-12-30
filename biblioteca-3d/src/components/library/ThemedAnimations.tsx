import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { bookShelves } from '../../data/initialBooks'
import {
  colCenterX,
  grandBookcaseConfig,
  rowSurfaceY,
  type ShelfDecorSlot,
} from '../../models/bookcaseConfig'
import type { BookShelfId } from '../../types/library'

const noRaycast = () => {}

/** S01 — Distopías y ciencia ficción (1984, La guerra de los mundos, Fahrenheit 451):
 *  Mini platillo / ojo vigilante flotando suavemente con escáner cálido-rojizo. */
function SciFiSaucer({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null)
  const beamRef = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (ref.current) {
      ref.current.position.x = position[0] + Math.sin(t * 0.7) * 0.65
      ref.current.position.y = position[1] + Math.sin(t * 1.9) * 0.06
      ref.current.rotation.y = t * 0.9
      ref.current.rotation.z = Math.cos(t * 0.7) * 0.14
    }
    if (beamRef.current) {
      const mat = beamRef.current.material as THREE.MeshBasicMaterial
      mat.opacity = 0.16 + Math.sin(t * 3.5) * 0.08
    }
  })
  return (
    <group ref={ref} position={position}>
      <mesh raycast={noRaycast}>
        <cylinderGeometry args={[0.13, 0.2, 0.045, 16]} />
        <meshStandardMaterial color="#8d99a0" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.04, 0]} raycast={noRaycast}>
        <sphereGeometry args={[0.095, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color="#cce6eb" roughness={0.2} metalness={0.2} transparent opacity={0.85} />
      </mesh>
      {/* Ojo vigilante rojo estilo 1984 */}
      <mesh position={[0, 0.015, 0.16]} raycast={noRaycast}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshBasicMaterial color="#ff5a4f" toneMapped={false} />
      </mesh>
      <mesh ref={beamRef} position={[0, -0.22, 0]} raycast={noRaycast}>
        <coneGeometry args={[0.16, 0.38, 12, 1, true]} />
        <meshBasicMaterial color="#ff9d78" transparent opacity={0.2} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  )
}

/** S02 — Literatura universal (Oscar Wilde, Hesse, La catedral del mar):
 *  Pluma de ave escribiendo sola sobre pergamino junto a un tintero. */
function ClassicQuill({ position }: { position: [number, number, number] }) {
  const quillRef = useRef<THREE.Group>(null)
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (quillRef.current) {
      quillRef.current.position.x = Math.sin(t * 2.4) * 0.09
      quillRef.current.position.z = Math.cos(t * 3.8) * 0.035
      quillRef.current.rotation.z = -0.35 + Math.sin(t * 5.2) * 0.09
    }
  })
  return (
    <group position={position}>
      <mesh position={[0, 0.012, 0.02]} raycast={noRaycast}>
        <boxGeometry args={[0.38, 0.016, 0.28]} />
        <meshStandardMaterial color="#efe2c4" roughness={0.92} />
      </mesh>
      <mesh position={[0.24, 0.05, -0.05]} raycast={noRaycast}>
        <cylinderGeometry args={[0.035, 0.045, 0.09, 10]} />
        <meshStandardMaterial color="#272d38" roughness={0.35} metalness={0.2} />
      </mesh>
      <group ref={quillRef} position={[0, 0.02, 0.02]}>
        <mesh position={[0.06, 0.16, 0]} rotation={[0, 0, -0.32]} raycast={noRaycast}>
          <cylinderGeometry args={[0.005, 0.009, 0.34, 6]} />
          <meshStandardMaterial color="#f5ead7" roughness={0.7} />
        </mesh>
        <mesh position={[0.1, 0.24, 0]} rotation={[0, 0, -0.32]} scale={[0.45, 1, 0.15]} raycast={noRaycast}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshStandardMaterial color="#fbf5ea" roughness={0.8} />
        </mesh>
      </group>
    </group>
  )
}

/** S03 — Literatura mexicana y latinoamericana:
 *  Maceta de barro con flor de cempasúchil y nopalito meciendo suavemente. */
function MexicanFolkNook({ position }: { position: [number, number, number] }) {
  const flowerRef = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (flowerRef.current) {
      flowerRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.4) * 0.07
    }
  })
  return (
    <group position={position}>
      {/* Maceta de barro pintado */}
      <mesh position={[0, 0.11, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.14, 0.1, 0.22, 14]} />
        <meshStandardMaterial color="#b85d3b" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.12, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.132, 0.128, 0.035, 14]} />
        <meshStandardMaterial color="#e6a83a" roughness={0.7} />
      </mesh>
      {/* Flores de cempasúchil */}
      <group ref={flowerRef} position={[0, 0.22, 0]}>
        {[
          [-0.06, 0.14, 0.03, '#f0932b'],
          [0.06, 0.18, -0.02, '#f7b731'],
          [0, 0.22, 0.04, '#eb7f24'],
        ].map(([x, y, z, col], i) => (
          <group key={i}>
            <mesh position={[Number(x) * 0.5, Number(y) * 0.5, Number(z) * 0.5]} raycast={noRaycast}>
              <cylinderGeometry args={[0.008, 0.008, Number(y), 6]} />
              <meshStandardMaterial color="#487544" roughness={0.8} />
            </mesh>
            <mesh position={[Number(x), Number(y), Number(z)]} raycast={noRaycast}>
              <dodecahedronGeometry args={[0.055, 1]} />
              <meshStandardMaterial color={String(col)} roughness={0.75} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

/** S04 — Fantasía y sagas juveniles (Harry Potter, Narnia, Magnus Chase, Juegos del Hambre):
 *  Snitch dorada alada volando en ochos + mini farol cálido estilo Narnia. */
function FantasySnitchAndLamp({ position, isNight }: { position: [number, number, number]; isNight: boolean }) {
  const snitchRef = useRef<THREE.Group>(null)
  const lwRef = useRef<THREE.Mesh>(null)
  const rwRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (snitchRef.current) {
      snitchRef.current.position.x = position[0] + Math.sin(t * 1.6) * 0.72
      snitchRef.current.position.y = position[1] + Math.sin(t * 3.2) * 0.12
      snitchRef.current.position.z = position[2] + Math.cos(t * 1.6) * 0.14
    }
    const flap = Math.sin(t * 26) * 0.75
    if (lwRef.current) lwRef.current.rotation.z = 0.2 + flap
    if (rwRef.current) rwRef.current.rotation.z = -0.2 - flap
  })

  return (
    <group>
      {/* Snitch dorada (Harry Potter) */}
      <group ref={snitchRef} position={position}>
        <mesh raycast={noRaycast}>
          <sphereGeometry args={[0.042, 12, 12]} />
          <meshStandardMaterial color="#f2c45a" metalness={0.85} roughness={0.2} emissive="#d89b2b" emissiveIntensity={0.45} />
        </mesh>
        <mesh ref={lwRef} position={[-0.085, 0.01, 0]} scale={[1.4, 0.35, 0.15]} raycast={noRaycast}>
          <sphereGeometry args={[0.055, 8, 8]} />
          <meshStandardMaterial color="#fff3d4" metalness={0.4} roughness={0.3} />
        </mesh>
        <mesh ref={rwRef} position={[0.085, 0.01, 0]} scale={[1.4, 0.35, 0.15]} raycast={noRaycast}>
          <sphereGeometry args={[0.055, 8, 8]} />
          <meshStandardMaterial color="#fff3d4" metalness={0.4} roughness={0.3} />
        </mesh>
      </group>
      {/* Farolita de Narnia en la esquina derecha del entrepaño */}
      <group position={[position[0] + 2.12, position[1] - 1.24, position[2] - 0.04]}>
        <mesh position={[0, 0.36, 0]} raycast={noRaycast}>
          <cylinderGeometry args={[0.018, 0.026, 0.72, 8]} />
          <meshStandardMaterial color="#2a2b2e" metalness={0.6} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.76, 0]} raycast={noRaycast}>
          <boxGeometry args={[0.09, 0.13, 0.09]} />
          <meshStandardMaterial
            color="#fff0c8"
            emissive="#ffca72"
            emissiveIntensity={isNight ? 2.2 : 1.1}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  )
}

/** S05 — Novela juvenil realista (Las ventajas de ser invisible):
 *  Mini tocadiscos girando un vinilo con notas cálidas flotando. */
function VinylTurntable({ position }: { position: [number, number, number] }) {
  const discRef = useRef<THREE.Mesh>(null)
  const notesRef = useRef<Array<THREE.Mesh | null>>([])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (discRef.current) discRef.current.rotation.y = -t * 2.2
    for (let i = 0; i < 3; i += 1) {
      const m = notesRef.current[i]
      if (!m) continue
      const c = (t * 0.45 + i * 0.33) % 1
      m.position.set(Math.sin(t * 2 + i * 2) * 0.12, 0.12 + c * 0.42, 0.05)
      const mat = m.material as THREE.MeshBasicMaterial
      mat.opacity = Math.sin(c * Math.PI) * 0.85
    }
  })

  return (
    <group position={position}>
      <mesh position={[0, 0.04, 0]} raycast={noRaycast}>
        <boxGeometry args={[0.42, 0.08, 0.34]} />
        <meshStandardMaterial color="#7d563c" roughness={0.65} />
      </mesh>
      <mesh ref={discRef} position={[-0.03, 0.088, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.14, 0.14, 0.012, 20]} />
        <meshStandardMaterial color="#1f2024" roughness={0.3} metalness={0.35} />
      </mesh>
      <mesh position={[-0.03, 0.096, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.045, 0.045, 0.008, 12]} />
        <meshStandardMaterial color="#d47254" roughness={0.6} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            notesRef.current[i] = el
          }}
          raycast={noRaycast}
        >
          <octahedronGeometry args={[0.028, 0]} />
          <meshBasicMaterial color="#f7d294" transparent opacity={0.75} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

/** S06 — Cómic, novela gráfica y animación (El libro de Bill, El arte de Gravity Falls):
 *  ¡Mini Bill Clave dorado con sombrerito levitando y girando con aura misteriosa! */
function BillCipherFloat({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null)
  const pupilRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (ref.current) {
      ref.current.position.y = position[1] + 0.34 + Math.sin(t * 2.1) * 0.075
      ref.current.rotation.y = Math.sin(t * 0.9) * 0.45
    }
    if (pupilRef.current) {
      pupilRef.current.position.x = Math.sin(t * 1.4) * 0.016
    }
  })

  return (
    <group ref={ref} position={[position[0], position[1] + 0.34, position[2]]}>
      {/* Pirámide dorada */}
      <mesh raycast={noRaycast}>
        <coneGeometry args={[0.17, 0.28, 3]} />
        <meshStandardMaterial color="#f2c94c" emissive="#d99a1e" emissiveIntensity={0.45} roughness={0.35} />
      </mesh>
      {/* Ojo único */}
      <mesh position={[0, 0.01, 0.088]} scale={[1.2, 0.72, 0.4]} raycast={noRaycast}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshBasicMaterial color="#fffdf5" />
      </mesh>
      <mesh ref={pupilRef} position={[0, 0.01, 0.106]} scale={[0.35, 1, 0.5]} raycast={noRaycast}>
        <sphereGeometry args={[0.028, 8, 8]} />
        <meshBasicMaterial color="#121212" />
      </mesh>
      {/* Sombrerito de copa */}
      <mesh position={[0, 0.17, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.07, 0.07, 0.012, 12]} />
        <meshStandardMaterial color="#18181c" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.23, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.038, 0.042, 0.12, 12]} />
        <meshStandardMaterial color="#18181c" roughness={0.5} />
      </mesh>
    </group>
  )
}

/** S07 — Arte y fotografía (Cézanne, Pedro Meyer, Tokio):
 *  Mini caballete de madera con pintura + mini cámara con flash ocasional. */
function ArtEaselAndCamera({ position }: { position: [number, number, number] }) {
  const flashRef = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (!flashRef.current) return
    const cycle = (state.clock.elapsedTime * 0.35) % 1
    const burst = cycle > 0.94 ? Math.sin(((cycle - 0.94) / 0.06) * Math.PI) : 0
    const mat = flashRef.current.material as THREE.MeshBasicMaterial
    mat.opacity = burst * 0.95
    flashRef.current.scale.setScalar(0.6 + burst * 1.4)
  })
  return (
    <group position={position}>
      {/* Caballete */}
      <group position={[-0.1, 0, 0]} rotation={[0, 0.25, 0]}>
        <mesh position={[-0.08, 0.24, 0]} rotation={[0, 0, -0.14]} raycast={noRaycast}>
          <boxGeometry args={[0.02, 0.5, 0.02]} />
          <meshStandardMaterial color="#876042" roughness={0.75} />
        </mesh>
        <mesh position={[0.08, 0.24, 0]} rotation={[0, 0, 0.14]} raycast={noRaycast}>
          <boxGeometry args={[0.02, 0.5, 0.02]} />
          <meshStandardMaterial color="#876042" roughness={0.75} />
        </mesh>
        {/* Lienzo estilo Cézanne */}
        <mesh position={[0, 0.31, 0.025]} rotation={[-0.12, 0, 0]} raycast={noRaycast}>
          <boxGeometry args={[0.26, 0.2, 0.018]} />
          <meshStandardMaterial color="#ebe2d0" roughness={0.85} />
        </mesh>
        <mesh position={[-0.04, 0.3, 0.036]} rotation={[-0.12, 0, 0]} raycast={noRaycast}>
          <boxGeometry args={[0.1, 0.09, 0.004]} />
          <meshStandardMaterial color="#58805a" roughness={0.8} />
        </mesh>
        <mesh position={[0.05, 0.34, 0.036]} rotation={[-0.12, 0, 0]} raycast={noRaycast}>
          <boxGeometry args={[0.09, 0.07, 0.004]} />
          <meshStandardMaterial color="#d4894a" roughness={0.8} />
        </mesh>
      </group>
      {/* Mini cámara fotográfica retro */}
      <group position={[0.22, 0.06, 0.08]} rotation={[0, -0.35, 0]}>
        <mesh raycast={noRaycast}>
          <boxGeometry args={[0.15, 0.1, 0.08]} />
          <meshStandardMaterial color="#2c2e33" roughness={0.5} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.055]} rotation={[Math.PI / 2, 0, 0]} raycast={noRaycast}>
          <cylinderGeometry args={[0.034, 0.038, 0.05, 12]} />
          <meshStandardMaterial color="#181a1f" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh ref={flashRef} position={[0.045, 0.035, 0.05]} raycast={noRaycast}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshBasicMaterial color="#fff9e2" transparent opacity={0} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

/** S08 — Historia (México prehispánico, Antiguo Egipto):
 *  Mini pirámide escalonada + reloj de arena dorado girando lentamente. */
function HistoryPyramidAndHourglass({ position }: { position: [number, number, number] }) {
  const glassRef = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (glassRef.current) {
      // Da media vuelta pausadamente cada pocos segundos
      const t = state.clock.elapsedTime * 0.4
      glassRef.current.rotation.z = Math.floor(t) * Math.PI + Math.min(1, (t % 1) * 3) * Math.PI
    }
  })
  return (
    <group position={position}>
      {/* Pirámide escalonada */}
      <group position={[-0.14, 0, 0]}>
        <mesh position={[0, 0.04, 0]} raycast={noRaycast}>
          <boxGeometry args={[0.34, 0.08, 0.34]} />
          <meshStandardMaterial color="#c4a67d" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.11, 0]} raycast={noRaycast}>
          <boxGeometry args={[0.24, 0.07, 0.24]} />
          <meshStandardMaterial color="#ccb089" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.175, 0]} raycast={noRaycast}>
          <boxGeometry args={[0.14, 0.06, 0.14]} />
          <meshStandardMaterial color="#d4ba94" roughness={0.88} />
        </mesh>
      </group>
      {/* Reloj de arena de latón */}
      <group ref={glassRef} position={[0.22, 0.17, 0.06]}>
        <mesh position={[0, 0.13, 0]} raycast={noRaycast}>
          <cylinderGeometry args={[0.075, 0.075, 0.018, 12]} />
          <meshStandardMaterial color="#b3894c" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.13, 0]} raycast={noRaycast}>
          <cylinderGeometry args={[0.075, 0.075, 0.018, 12]} />
          <meshStandardMaterial color="#b3894c" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.055, 0]} rotation={[Math.PI, 0, 0]} raycast={noRaycast}>
          <coneGeometry args={[0.055, 0.11, 10]} />
          <meshStandardMaterial color="#f0d7a8" transparent opacity={0.78} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.055, 0]} raycast={noRaycast}>
          <coneGeometry args={[0.055, 0.11, 10]} />
          <meshStandardMaterial color="#e6c48a" transparent opacity={0.85} roughness={0.2} />
        </mesh>
      </group>
    </group>
  )
}

/** S09 — Filosofía (El mundo de Sofía, Nietzsche, Foucault):
 *  Búho de Minerva sobre pedestal mirando alrededor pensativo. */
function PhilosophyOwl({ position }: { position: [number, number, number] }) {
  const headRef = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.85) * 0.65
    }
  })
  return (
    <group position={position}>
      <mesh position={[0, 0.06, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.13, 0.15, 0.12, 14]} />
        <meshStandardMaterial color="#dfd6c5" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.24, 0]} scale={[0.95, 1.15, 0.9]} raycast={noRaycast}>
        <sphereGeometry args={[0.11, 12, 12]} />
        <meshStandardMaterial color="#7d6552" roughness={0.82} />
      </mesh>
      <group ref={headRef} position={[0, 0.37, 0]}>
        <mesh raycast={noRaycast}>
          <sphereGeometry args={[0.082, 12, 12]} />
          <meshStandardMaterial color="#8c725d" roughness={0.8} />
        </mesh>
        {[-0.03, 0.03].map((ex, i) => (
          <mesh key={i} position={[ex, 0.012, 0.072]} raycast={noRaycast}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshBasicMaterial color="#ffd97d" />
          </mesh>
        ))}
        <mesh position={[0, -0.01, 0.082]} rotation={[Math.PI / 2, 0, 0]} raycast={noRaycast}>
          <coneGeometry args={[0.014, 0.032, 6]} />
          <meshStandardMaterial color="#d9a24a" roughness={0.6} />
        </mesh>
      </group>
    </group>
  )
}

/** S10 — Psicología y pedagogía (Freud, Piaget):
 *  Péndulo de equilibrio / mente oscilando hipnóticamente. */
function PsychologyPendulum({ position }: { position: [number, number, number] }) {
  const bobRef = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (bobRef.current) {
      bobRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 2.2) * 0.45
    }
  })
  return (
    <group position={position}>
      <mesh position={[0, 0.025, 0]} raycast={noRaycast}>
        <boxGeometry args={[0.38, 0.05, 0.18]} />
        <meshStandardMaterial color="#593f2e" roughness={0.7} />
      </mesh>
      {[-0.15, 0.15].map((x) => (
        <mesh key={x} position={[x, 0.24, 0]} raycast={noRaycast}>
          <cylinderGeometry args={[0.012, 0.012, 0.42, 8]} />
          <meshStandardMaterial color="#b89358" metalness={0.65} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 0.44, 0]} rotation={[0, 0, Math.PI / 2]} raycast={noRaycast}>
        <cylinderGeometry args={[0.012, 0.012, 0.32, 8]} />
        <meshStandardMaterial color="#b89358" metalness={0.65} roughness={0.3} />
      </mesh>
      <group ref={bobRef} position={[0, 0.44, 0]}>
        <mesh position={[0, -0.15, 0]} raycast={noRaycast}>
          <cylinderGeometry args={[0.004, 0.004, 0.3, 6]} />
          <meshStandardMaterial color="#d9c6a3" roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.3, 0]} raycast={noRaycast}>
          <sphereGeometry args={[0.048, 12, 12]} />
          <meshStandardMaterial color="#d4a65a" metalness={0.75} roughness={0.22} />
        </mesh>
      </group>
    </group>
  )
}

/** S11 — Ciencias sociales (Arqueología, Sociología, Futuro):
 *  Globo terráqueo vintage girando suavemente sobre su eje de latón. */
function SpinningGlobe({ position }: { position: [number, number, number] }) {
  const globeRef = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    if (globeRef.current) globeRef.current.rotation.y += delta * 0.45
  })
  return (
    <group position={position}>
      <mesh position={[0, 0.03, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.11, 0.14, 0.06, 14]} />
        <meshStandardMaterial color="#6e4d35" roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.11, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.016, 0.02, 0.14, 8]} />
        <meshStandardMaterial color="#b58d52" metalness={0.6} roughness={0.35} />
      </mesh>
      <group position={[0, 0.31, 0]} rotation={[0, 0, 0.32]}>
        <mesh raycast={noRaycast}>
          <torusGeometry args={[0.19, 0.012, 8, 22, Math.PI]} />
          <meshStandardMaterial color="#b58d52" metalness={0.65} roughness={0.35} />
        </mesh>
        <group ref={globeRef}>
          <mesh raycast={noRaycast}>
            <sphereGeometry args={[0.155, 16, 14]} />
            <meshStandardMaterial color="#4e7d8a" roughness={0.65} />
          </mesh>
          {/* Continentes estilizados */}
          <mesh position={[0.11, 0.05, 0.07]} scale={[0.5, 0.7, 0.6]} raycast={noRaycast}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial color="#7ea36b" roughness={0.75} />
          </mesh>
          <mesh position={[-0.1, -0.02, -0.08]} scale={[0.6, 0.8, 0.5]} raycast={noRaycast}>
            <sphereGeometry args={[0.095, 8, 8]} />
            <meshStandardMaterial color="#87ab72" roughness={0.75} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

/** S12 — Desarrollo personal y finanzas (Pequeño cerdo capitalista):
 *  ¡Alcancía de cerdito rosa con monedita dorada saltando y entrando a la ranura! */
function PiggyBankCoin({ position }: { position: [number, number, number] }) {
  const coinRef = useRef<THREE.Mesh>(null)
  const pigRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const cycle = (t * 0.55) % 1
    if (coinRef.current) {
      coinRef.current.position.y = 0.24 + Math.sin(cycle * Math.PI) * 0.34
      coinRef.current.rotation.y = t * 4.5
      coinRef.current.visible = cycle < 0.88
    }
    if (pigRef.current) {
      const bounce = cycle > 0.84 ? Math.sin(((cycle - 0.84) / 0.16) * Math.PI) * 0.06 : 0
      pigRef.current.scale.set(1 + bounce, 1 - bounce * 0.7, 1 + bounce)
    }
  })

  return (
    <group position={position}>
      <group ref={pigRef} position={[0, 0.14, 0]}>
        <mesh scale={[1.25, 0.95, 0.95]} raycast={noRaycast}>
          <sphereGeometry args={[0.13, 14, 12]} />
          <meshStandardMaterial color="#e8a4a8" roughness={0.55} />
        </mesh>
        {/* Trompa */}
        <mesh position={[0.155, -0.01, 0]} rotation={[0, 0, Math.PI / 2]} raycast={noRaycast}>
          <cylinderGeometry args={[0.042, 0.048, 0.04, 10]} />
          <meshStandardMaterial color="#de8e94" roughness={0.55} />
        </mesh>
        {/* Orejitas */}
        {[-0.045, 0.045].map((z, i) => (
          <mesh key={i} position={[0.07, 0.11, z]} rotation={[0.2 * (i === 0 ? -1 : 1), 0, -0.2]} raycast={noRaycast}>
            <coneGeometry args={[0.032, 0.06, 6]} />
            <meshStandardMaterial color="#de8e94" roughness={0.6} />
          </mesh>
        ))}
        {/* Patitas */}
        {[
          [-0.07, -0.11, -0.05],
          [0.07, -0.11, -0.05],
          [-0.07, -0.11, 0.05],
          [0.07, -0.11, 0.05],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} raycast={noRaycast}>
            <cylinderGeometry args={[0.022, 0.02, 0.06, 8]} />
            <meshStandardMaterial color="#d9898f" roughness={0.6} />
          </mesh>
        ))}
      </group>
      {/* Moneda dorada cayendo */}
      <mesh ref={coinRef} position={[0, 0.4, 0]} rotation={[Math.PI / 2, 0, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.042, 0.042, 0.012, 14]} />
        <meshStandardMaterial color="#f5cb5c" metalness={0.85} roughness={0.2} emissive="#c98e1e" emissiveIntensity={0.35} />
      </mesh>
    </group>
  )
}

/** S13 — Religión y vida cristiana:
 *  Farol cálido sereno con suave aura dorada respirando despacio. */
function SereneLantern({ position, isNight }: { position: [number, number, number]; isNight: boolean }) {
  const glowRef = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (!glowRef.current) return
    const mat = glowRef.current.material as THREE.MeshStandardMaterial
    mat.emissiveIntensity = (isNight ? 2.1 : 1.1) + Math.sin(state.clock.elapsedTime * 2.1) * 0.25
  })
  return (
    <group position={position}>
      <mesh position={[0, 0.03, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.12, 0.14, 0.06, 12]} />
        <meshStandardMaterial color="#9c7a48" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh ref={glowRef} position={[0, 0.19, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.085, 0.085, 0.26, 12]} />
        <meshStandardMaterial color="#fff3d6" emissive="#ffd084" emissiveIntensity={1.5} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.35, 0]} raycast={noRaycast}>
        <coneGeometry args={[0.12, 0.09, 12]} />
        <meshStandardMaterial color="#87663b" metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
  )
}

/** S14 — Sexualidad:
 *  Delicados anillos cálidos entrelazados girando en calma con brillo rosado-ámbar. */
function IntertwinedRings({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.6
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 1.6) * 0.04
    }
  })
  return (
    <group ref={ref} position={position}>
      <mesh position={[-0.06, 0, 0]} rotation={[0.4, 0.3, 0]} raycast={noRaycast}>
        <torusGeometry args={[0.11, 0.018, 10, 22]} />
        <meshStandardMaterial color="#e09a8b" metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh position={[0.06, 0, 0]} rotation={[-0.4, -0.3, Math.PI / 3]} raycast={noRaycast}>
        <torusGeometry args={[0.11, 0.018, 10, 22]} />
        <meshStandardMaterial color="#dfb97a" metalness={0.55} roughness={0.3} />
      </mesh>
    </group>
  )
}

/** S15 — Salud, familia y crianza (La nutrición de la familia, Viva mejor):
 *  Canastita cálida con manzanas/naranjas y hierbas frescas. */
function HealthyFruitBasket({ position }: { position: [number, number, number] }) {
  const leafRef = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (leafRef.current) leafRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.9) * 0.12
  })
  return (
    <group position={position}>
      <mesh position={[0, 0.07, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.19, 0.13, 0.14, 14]} />
        <meshStandardMaterial color="#b08454" roughness={0.88} />
      </mesh>
      <group ref={leafRef}>
        <mesh position={[-0.06, 0.16, 0.04]} raycast={noRaycast}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial color="#c94f43" roughness={0.45} />
        </mesh>
        <mesh position={[0.06, 0.155, 0.03]} raycast={noRaycast}>
          <sphereGeometry args={[0.052, 10, 10]} />
          <meshStandardMaterial color="#e89438" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.175, -0.05]} raycast={noRaycast}>
          <sphereGeometry args={[0.054, 10, 10]} />
          <meshStandardMaterial color="#7da64e" roughness={0.5} />
        </mesh>
      </group>
    </group>
  )
}

/** S16 — Estudio, referencia e idiomas (Cuerpos geométricos, Fórmulas técnicas):
 *  Poliedros geométricos de latón levitando y girando lentamente. */
function GeometricSolids({ position }: { position: [number, number, number] }) {
  const aRef = useRef<THREE.Mesh>(null)
  const bRef = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (aRef.current) {
      aRef.current.rotation.x = t * 0.6
      aRef.current.rotation.y = t * 0.9
      aRef.current.position.y = 0.24 + Math.sin(t * 1.8) * 0.04
    }
    if (bRef.current) {
      bRef.current.rotation.x = -t * 0.7
      bRef.current.rotation.z = t * 0.8
      bRef.current.position.y = 0.36 + Math.cos(t * 1.8) * 0.04
    }
  })
  return (
    <group position={position}>
      <mesh ref={aRef} position={[-0.12, 0.24, 0]} raycast={noRaycast}>
        <icosahedronGeometry args={[0.1, 0]} />
        <meshStandardMaterial color="#d4a65a" metalness={0.65} roughness={0.28} />
      </mesh>
      <mesh ref={bRef} position={[0.14, 0.36, 0.05]} raycast={noRaycast}>
        <octahedronGeometry args={[0.085, 0]} />
        <meshStandardMaterial color="#679ea3" metalness={0.5} roughness={0.32} />
      </mesh>
    </group>
  )
}

/** S17 — Ciencia, hogar y pasatiempos (Ajedrez para niños):
 *  Mini tablero de ajedrez con una pieza saltando en turno automático. */
function MiniChessBoard({ position }: { position: [number, number, number] }) {
  const pieceRef = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (!pieceRef.current) return
    const cycle = (state.clock.elapsedTime * 0.5) % 2
    const step = cycle < 1 ? cycle : 2 - cycle
    const hop = Math.sin((cycle % 1) * Math.PI)
    pieceRef.current.position.set(-0.08 + step * 0.16, 0.08 + hop * 0.12, -0.05 + step * 0.1)
  })
  return (
    <group position={position}>
      <mesh position={[0, 0.02, 0]} raycast={noRaycast}>
        <boxGeometry args={[0.42, 0.04, 0.42]} />
        <meshStandardMaterial color="#593c28" roughness={0.7} />
      </mesh>
      {/* Casillas contrastantes 4×4 */}
      {[-0.12, -0.04, 0.04, 0.12].map((cx, ix) =>
        [-0.12, -0.04, 0.04, 0.12].map((cz, iz) => (
          <mesh key={`${ix}-${iz}`} position={[cx, 0.043, cz]} raycast={noRaycast}>
            <boxGeometry args={[0.078, 0.006, 0.078]} />
            <meshStandardMaterial color={(ix + iz) % 2 === 0 ? '#efe3cb' : '#4a3222'} roughness={0.65} />
          </mesh>
        )),
      )}
      {/* Pieza estática oscura */}
      <mesh position={[0.1, 0.095, -0.08]} raycast={noRaycast}>
        <cylinderGeometry args={[0.022, 0.032, 0.11, 10]} />
        <meshStandardMaterial color="#2b2420" roughness={0.4} />
      </mesh>
      {/* Pieza clara que brinca de casilla */}
      <mesh ref={pieceRef} position={[-0.08, 0.095, -0.05]} raycast={noRaycast}>
        <cylinderGeometry args={[0.024, 0.034, 0.12, 10]} />
        <meshStandardMaterial color="#f5ead4" roughness={0.45} />
      </mesh>
    </group>
  )
}

/** S18 — Infantil: cuentos y aprendizaje (El Principito):
 *  ¡La rosa roja del Principito bajo su cúpula de cristal con una estrellita dorada orbitando! */
function LittlePrinceRose({ position }: { position: [number, number, number] }) {
  const starRef = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (starRef.current) {
      starRef.current.position.set(Math.cos(t * 1.4) * 0.22, 0.24 + Math.sin(t * 2.2) * 0.05, Math.sin(t * 1.4) * 0.18)
      starRef.current.rotation.y = t * 2.4
    }
  })
  return (
    <group position={position}>
      {/* Base de madera */}
      <mesh position={[0, 0.02, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.12, 0.13, 0.04, 14]} />
        <meshStandardMaterial color="#5c3f2a" roughness={0.7} />
      </mesh>
      {/* Tallo y rosa roja */}
      <mesh position={[0, 0.11, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.008, 0.01, 0.16, 6]} />
        <meshStandardMaterial color="#497d46" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.2, 0]} raycast={noRaycast}>
        <dodecahedronGeometry args={[0.046, 1]} />
        <meshStandardMaterial color="#d9444c" emissive="#8c1f27" emissiveIntensity={0.25} roughness={0.5} />
      </mesh>
      {/* Campana de cristal */}
      <mesh position={[0, 0.17, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.095, 0.105, 0.26, 16]} />
        <meshStandardMaterial color="#eef7fa" transparent opacity={0.22} roughness={0.1} metalness={0.1} />
      </mesh>
      {/* Estrellita dorada orbitando */}
      <mesh ref={starRef} position={[0.22, 0.24, 0]} raycast={noRaycast}>
        <octahedronGeometry args={[0.036, 0]} />
        <meshBasicMaterial color="#ffe48c" toneMapped={false} />
      </mesh>
    </group>
  )
}

/** S19 — Infantil: colecciones Disney (Winnie the Pooh, Un cuento cada día):
 *  Globito rojo flotando + abejita dorada zumbando en ochos. */
function PoohBalloonAndBee({ position }: { position: [number, number, number] }) {
  const balloonRef = useRef<THREE.Group>(null)
  const beeRef = useRef<THREE.Group>(null)
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (balloonRef.current) {
      balloonRef.current.position.y = position[1] + Math.sin(t * 1.5) * 0.07
      balloonRef.current.rotation.z = Math.sin(t * 1.1) * 0.08
    }
    if (beeRef.current) {
      beeRef.current.position.set(
        position[0] + 0.55 + Math.sin(t * 2.4) * 0.38,
        position[1] - 0.05 + Math.sin(t * 4.8) * 0.08,
        position[2] + Math.cos(t * 2.4) * 0.12,
      )
      beeRef.current.rotation.y = Math.cos(t * 2.4) >= 0 ? 0 : Math.PI
    }
  })
  return (
    <group>
      <group ref={balloonRef} position={position}>
        <mesh scale={[0.9, 1.12, 0.9]} raycast={noRaycast}>
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshStandardMaterial color="#d94c48" roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.22, 0]} raycast={noRaycast}>
          <cylinderGeometry args={[0.004, 0.004, 0.24, 5]} />
          <meshStandardMaterial color="#e8decb" roughness={0.9} />
        </mesh>
      </group>
      <group ref={beeRef} position={[position[0] + 0.5, position[1], position[2]]}>
        <mesh scale={[1.3, 0.85, 0.85]} raycast={noRaycast}>
          <sphereGeometry args={[0.036, 10, 10]} />
          <meshStandardMaterial color="#f5c63b" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.032, 0]} scale={[0.7, 0.2, 1.3]} raycast={noRaycast}>
          <sphereGeometry args={[0.03, 6, 6]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.75} />
        </mesh>
      </group>
    </group>
  )
}

/** S20 — Revistas y por revisar (National Geographic, Geografía Universal, Muy Interesante):
 *  Mini telescopio explorador de latón buscando el horizonte. */
function ExplorerTelescope({ position }: { position: [number, number, number] }) {
  const tubeRef = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (tubeRef.current) {
      tubeRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.55) * 0.45
    }
  })
  return (
    <group position={position}>
      {/* Trípode */}
      {[0, 2.1, 4.2].map((ang, i) => (
        <mesh
          key={i}
          position={[Math.cos(ang) * 0.06, 0.14, Math.sin(ang) * 0.06]}
          rotation={[Math.sin(ang) * 0.25, 0, -Math.cos(ang) * 0.25]}
          raycast={noRaycast}
        >
          <cylinderGeometry args={[0.01, 0.012, 0.3, 6]} />
          <meshStandardMaterial color="#6e4d35" roughness={0.75} />
        </mesh>
      ))}
      <group ref={tubeRef} position={[0, 0.29, 0]}>
        <mesh rotation={[0.25, 0, Math.PI / 2 - 0.3]} raycast={noRaycast}>
          <cylinderGeometry args={[0.032, 0.048, 0.34, 12]} />
          <meshStandardMaterial color="#c49a52" metalness={0.7} roughness={0.28} />
        </mesh>
      </group>
    </group>
  )
}

/** Secciones cuya animación principal flota en la parte alta del entrepaño */
const floatingThemedShelves = new Set<BookShelfId>(['S01', 'S04', 'S14', 'S19'])

/**
 * Devuelve las secciones donde la animación temática de piso toma el lugar del adorno genérico
 * (conservando siempre el hueco de la maceta regada por la mini-jardinera).
 */
export function getThemedReplacedDecorShelves(
  decors: ShelfDecorSlot[],
  keepShelfId?: BookShelfId,
): Set<BookShelfId> {
  const replaced = new Set<BookShelfId>()
  for (const slot of decors) {
    if (!floatingThemedShelves.has(slot.shelfId) && slot.shelfId !== keepShelfId) {
      replaced.add(slot.shelfId)
    }
  }
  return replaced
}

/**
 * Renderiza una animación procedural personalizada para CADA UNA de las 20 secciones (S01–S20),
 * coordinada con las mini-personas y adornos para evitar cualquier superposición.
 */
export function ThemedAnimations({
  decors,
  isNight,
  busyNookShelves,
}: {
  decors: ShelfDecorSlot[]
  isNight: boolean
  busyNookShelves?: Set<BookShelfId>
}) {
  const decorByShelf = useMemo(
    () => new Map<BookShelfId, ShelfDecorSlot>(decors.map((d) => [d.shelfId, d])),
    [decors],
  )

  const frontLipZ = grandBookcaseConfig.depth / 2 - 0.12

  return (
    <group>
      {bookShelves.map((shelf) => {
        const slot = decorByShelf.get(shelf.id)
        const surfaceY = rowSurfaceY(shelf.rowIndex)
        const bayCenter = colCenterX(shelf.colIndex)
        const clampBayX = (x: number) => Math.max(bayCenter - 2.15, Math.min(bayCenter + 2.15, x))

        // Si en este hueco ya está el escritorio, la mesita de té o la maceta regada, desplazamos la pieza
        // hacia el costado libre exterior del hueco; de lo contrario, ocupa limpiamente el centro del hueco.
        const isBusyNook = busyNookShelves?.has(shelf.id) ?? false
        const nookPos: [number, number, number] = slot
          ? [
              clampBayX(slot.x + (isBusyNook ? (slot.colIndex === 0 ? 0.62 : -0.62) : 0)),
              slot.y,
              slot.z + (isBusyNook ? 0.16 : 0.08),
            ]
          : [bayCenter + 2.02, surfaceY, frontLipZ]
        const upperFloatPos: [number, number, number] = [bayCenter, surfaceY + 1.24, frontLipZ - 0.05]

        switch (shelf.id) {
          case 'S01':
            return <SciFiSaucer key={shelf.id} position={upperFloatPos} />
          case 'S02':
            return <ClassicQuill key={shelf.id} position={nookPos} />
          case 'S03':
            return <MexicanFolkNook key={shelf.id} position={nookPos} />
          case 'S04':
            return <FantasySnitchAndLamp key={shelf.id} position={upperFloatPos} isNight={isNight} />
          case 'S05':
            return <VinylTurntable key={shelf.id} position={nookPos} />
          case 'S06':
            return <BillCipherFloat key={shelf.id} position={nookPos} />
          case 'S07':
            return <ArtEaselAndCamera key={shelf.id} position={nookPos} />
          case 'S08':
            return <HistoryPyramidAndHourglass key={shelf.id} position={nookPos} />
          case 'S09':
            return <PhilosophyOwl key={shelf.id} position={nookPos} />
          case 'S10':
            return <PsychologyPendulum key={shelf.id} position={nookPos} />
          case 'S11':
            return <SpinningGlobe key={shelf.id} position={nookPos} />
          case 'S12':
            return <PiggyBankCoin key={shelf.id} position={nookPos} />
          case 'S13':
            return <SereneLantern key={shelf.id} position={nookPos} isNight={isNight} />
          case 'S14':
            return <IntertwinedRings key={shelf.id} position={upperFloatPos} />
          case 'S15':
            return <HealthyFruitBasket key={shelf.id} position={nookPos} />
          case 'S16':
            return <GeometricSolids key={shelf.id} position={nookPos} />
          case 'S17':
            return <MiniChessBoard key={shelf.id} position={nookPos} />
          case 'S18':
            return (
              <LittlePrinceRose
                key={shelf.id}
                position={slot ? nookPos : [bayCenter + 2.04, surfaceY, frontLipZ]}
              />
            )
          case 'S19':
            return <PoohBalloonAndBee key={shelf.id} position={[bayCenter - 0.8, surfaceY + 1.28, frontLipZ]} />
          case 'S20':
            return <ExplorerTelescope key={shelf.id} position={nookPos} />
          default:
            return null
        }
      })}
    </group>
  )
}
