import { useEffect, useRef } from 'react'
import { Html } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { BookPlacement } from '../../models/bookcaseConfig'
import type { LibraryBook } from '../../types/library'
import { BookBody } from './BookBody'
import { useBookTextures } from './bookTextures'

export interface InspectRotationState {
  x: number
  y: number
}

export function BookMesh({
  placement,
  hovered,
  selected,
  preloadFaces,
  inspectRotationRef,
  inspectZoom,
  onHover,
  onSelect,
}: {
  placement: BookPlacement
  hovered: boolean
  selected: boolean
  preloadFaces: boolean
  inspectRotationRef: React.MutableRefObject<InspectRotationState>
  inspectZoom: number
  onHover: (key: string | null) => void
  onSelect: (book: LibraryBook) => void
}) {
  const active = hovered || selected
  const textures = useBookTextures(placement.book, active || preloadFaces)
  const group = useRef<THREE.Group>(null)
  const { camera } = useThree()
  const targetVec = useRef(new THREE.Vector3())
  const forwardVec = useRef(new THREE.Vector3())
  const rightVec = useRef(new THREE.Vector3())
  const upVec = useRef(new THREE.Vector3())

  useEffect(() => {
    if (selected) {
      // Al seleccionar el libro, lo presentamos mostrando su portada real de frente
      inspectRotationRef.current = { x: -0.05, y: -Math.PI / 2 }
    }
  }, [selected, inspectRotationRef])

  useFrame((_, delta) => {
    const node = group.current
    if (!node) return
    const factor = 1 - Math.exp(-delta * 7.2)

    if (selected) {
      // El libro vuela suavemente frente a la cámara (ligeramente a la izquierda para dejar espacio a la ficha)
      camera.getWorldDirection(forwardVec.current)
      rightVec.current.crossVectors(forwardVec.current, camera.up).normalize()
      upVec.current.copy(camera.up).normalize()

      const distance = 3.55
      targetVec.current
        .copy(camera.position)
        .addScaledVector(forwardVec.current, distance)
        .addScaledVector(rightVec.current, -0.56)
        .addScaledVector(upVec.current, -0.02)

      // Ajuste inteligente de tamaño para que cualquier libro (chico o grande) quepa entero con margen,
      // conservando sus proporciones reales y respondiendo al zoom del usuario (0.5x – 2.2x).
      const maxDim = Math.max(placement.height, placement.depth * 1.05)
      const baseFitScale = Math.min(1.85, Math.max(0.88, 1.32 / maxDim))
      const targetScale = baseFitScale * inspectZoom

      node.position.lerp(targetVec.current, factor)
      node.rotation.x = THREE.MathUtils.lerp(node.rotation.x, inspectRotationRef.current.x, factor * 1.45)
      node.rotation.y = THREE.MathUtils.lerp(node.rotation.y, inspectRotationRef.current.y, factor * 1.45)
      node.rotation.z = THREE.MathUtils.lerp(node.rotation.z, 0, factor)
      node.scale.x = THREE.MathUtils.lerp(node.scale.x, targetScale, factor)
      node.scale.y = THREE.MathUtils.lerp(node.scale.y, targetScale, factor)
      node.scale.z = THREE.MathUtils.lerp(node.scale.z, targetScale, factor)
    } else {
      const targetZ = placement.z + (hovered ? 0.24 : 0)
      const targetY = placement.y + (hovered ? 0.03 : 0)
      if (
        Math.abs(node.position.x - placement.x) > 0.0008 ||
        Math.abs(node.position.y - targetY) > 0.0008 ||
        Math.abs(node.position.z - targetZ) > 0.0008 ||
        Math.abs(node.rotation.y) > 0.0008 ||
        Math.abs(node.rotation.x) > 0.0008 ||
        Math.abs(node.scale.x - 1) > 0.0008
      ) {
        node.position.x = THREE.MathUtils.lerp(node.position.x, placement.x, factor)
        node.position.y = THREE.MathUtils.lerp(node.position.y, targetY, factor)
        node.position.z = THREE.MathUtils.lerp(node.position.z, targetZ, factor)
        node.rotation.x = THREE.MathUtils.lerp(node.rotation.x, 0, factor)
        node.rotation.y = THREE.MathUtils.lerp(node.rotation.y, 0, factor)
        node.rotation.z = THREE.MathUtils.lerp(node.rotation.z, 0, factor)
        node.scale.x = THREE.MathUtils.lerp(node.scale.x, 1, factor)
        node.scale.y = THREE.MathUtils.lerp(node.scale.y, 1, factor)
        node.scale.z = THREE.MathUtils.lerp(node.scale.z, 1, factor)
      }
    }
  })

  return (
    <group
      ref={group}
      position={[placement.x, placement.y, placement.z]}
      onPointerOver={(event) => {
        if (selected) return
        event.stopPropagation()
        onHover(placement.book.id)
      }}
      onPointerOut={(event) => {
        if (selected) return
        event.stopPropagation()
        onHover(null)
      }}
      onClick={(event) => {
        if (selected) return
        event.stopPropagation()
        onSelect(placement.book)
      }}
    >
      <BookBody
        textures={textures}
        thickness={placement.thickness}
        height={placement.height}
        depth={placement.depth}
        highlighted={hovered && !selected}
        selected={selected}
        castShadow={selected}
      />

      {hovered && !selected && (
        <Html
          position={[0, placement.height / 2 + 0.19, placement.depth / 2 + 0.12]}
          center
          distanceFactor={8.5}
          style={{ pointerEvents: 'none' }}
        >
          <div className="book-tooltip">
            <strong>{placement.book.title}</strong>
            <span>
              {placement.book.author}
              {placement.book.year ? ` · ${placement.book.year}` : ''}
            </span>
          </div>
        </Html>
      )}
    </group>
  )
}
