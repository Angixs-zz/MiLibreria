import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import {
  cameraYMax,
  cameraYMin,
  colCenterX,
  findBookPlacement,
  rowSurfaceY,
} from '../../models/bookcaseConfig'
import { bookShelvesById } from '../../data/initialBooks'
import type { LibraryBook, LibrarySelection } from '../../types/library'

export function LibraryCameraController({
  scrollY,
  selection,
  books,
  pointerRef,
}: {
  scrollY: number
  selection: LibrarySelection | null
  books: LibraryBook[]
  pointerRef: React.MutableRefObject<{ x: number; y: number }>
}) {
  const { camera, size } = useThree()
  const lookAtTarget = useRef(new THREE.Vector3(0, cameraYMax, 0))
  const desiredPos = useRef(new THREE.Vector3(0, cameraYMax, 11.4))
  const desiredLook = useRef(new THREE.Vector3(0, cameraYMax, 0))
  const initialized = useRef(false)

  useEffect(() => {
    if (!initialized.current) {
      camera.position.set(0, scrollY, 11.4)
      camera.lookAt(0, scrollY - 0.1, 0)
      lookAtTarget.current.set(0, scrollY - 0.1, 0)
      initialized.current = true
    }
  }, [camera, scrollY])

  useFrame((_, delta) => {
    const factor = 1 - Math.exp(-delta * 5.2)
    const isNarrow = size.width / size.height < 0.9
    const baseZ = isNarrow ? 15.2 : 11.4

    const px = pointerRef.current.x
    const py = pointerRef.current.y

    if (selection?.type === 'book') {
      // Modo Inspección: cámara quieta y cercana, centrada suavemente frente al estante del libro
      const placement = findBookPlacement(selection.bookId, books)
      const shelfY = placement ? rowSurfaceY(placement.rowIndex) + 0.72 : scrollY
      const clampedY = Math.max(cameraYMin, Math.min(cameraYMax, shelfY))
      const focusX = placement ? placement.x * 0.25 : 0
      desiredPos.current.set(focusX + px * 0.12, clampedY + py * 0.08, isNarrow ? 9.6 : 7.8)
      desiredLook.current.set(focusX, clampedY - 0.06, 0.2)
    } else if (selection?.type === 'shelf') {
      const shelf = bookShelvesById.get(selection.shelfId)
      const focusX = shelf ? colCenterX(shelf.colIndex) * 0.62 : 0
      const focusY = Math.max(cameraYMin, Math.min(cameraYMax, scrollY))
      desiredPos.current.set(focusX + px * 0.25, focusY + 0.08 + py * 0.12, isNarrow ? 11.4 : 8.6)
      desiredLook.current.set(focusX, focusY - 0.06, 0.1)
    } else {
      // Navegación frontal libre (solo subir y bajar por el librero + micro-paralaje cinematográfico)
      const clampedY = Math.max(cameraYMin, Math.min(cameraYMax, scrollY))
      desiredPos.current.set(px * 0.48, clampedY + 0.12 + py * 0.18, baseZ)
      desiredLook.current.set(px * 0.18, clampedY - 0.08, 0)
    }

    camera.position.lerp(desiredPos.current, factor)
    lookAtTarget.current.lerp(desiredLook.current, factor)
    camera.lookAt(lookAtTarget.current)
  })

  return null
}
