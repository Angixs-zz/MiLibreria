import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type WheelEvent as ReactWheelEvent } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import type { AtmosphereId, BookShelfId, LibraryBook, LibrarySelection } from '../../types/library'
import { Bookcase } from './Bookcase'
import type { InspectRotationState } from './BookMesh'
import { LibraryCameraController } from './LibraryCameraController'
import { atmospherePalettes, NatureBackdrop } from './NatureBackdrop'

interface Props {
  books: LibraryBook[]
  selection: LibrarySelection | null
  atmosphere: AtmosphereId
  scrollY: number
  activeRowIndex: number
  inspectRotationRef: React.MutableRefObject<InspectRotationState>
  inspectZoom: number
  onScrollDelta: (deltaY: number) => void
  onInspectZoomDelta: (delta: number) => void
  onSelectBook: (book: LibraryBook) => void
  onSelectShelf: (shelfId: BookShelfId) => void
  onManualRotate: () => void
  interactive: boolean
}

export function LibraryScene({
  books,
  selection,
  atmosphere,
  scrollY,
  activeRowIndex,
  inspectRotationRef,
  inspectZoom,
  onScrollDelta,
  onInspectZoomDelta,
  onSelectBook,
  onSelectShelf,
  onManualRotate,
  interactive,
}: Props) {
  const [hovered, setHovered] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const pointerRef = useRef({ x: 0, y: 0 })
  const dragRef = useRef<{ id: number; x: number; y: number } | null>(null)

  const inspecting = selection?.type === 'book'
  const palette = atmospherePalettes[atmosphere]

  useEffect(() => {
    if (dragging) {
      document.body.style.cursor = 'grabbing'
    } else if (inspecting) {
      document.body.style.cursor = 'grab'
    } else {
      document.body.style.cursor = hovered ? 'pointer' : ''
    }
    return () => {
      document.body.style.cursor = ''
    }
  }, [hovered, inspecting, dragging])

  function handleWheel(event: ReactWheelEvent<HTMLDivElement>) {
    if (!interactive) return
    if (inspecting) {
      // Rueda del ratón en modo inspección = acercar / alejar el libro
      onInspectZoomDelta(-event.deltaY * 0.0012)
      return
    }
    onScrollDelta(event.deltaY)
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!interactive) return
    dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    if (inspecting) {
      event.currentTarget.setPointerCapture(event.pointerId)
      setDragging(true)
    }
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    pointerRef.current = {
      x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
      y: -(((event.clientY - rect.top) / rect.height) * 2 - 1),
    }

    const drag = dragRef.current
    if (!drag || drag.id !== event.pointerId) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    drag.x = event.clientX
    drag.y = event.clientY

    if (inspecting) {
      // En modo inspección, arrastrar gira el libro libremente en 360°
      inspectRotationRef.current = {
        x: THREE.MathUtils.clamp(inspectRotationRef.current.x + dy * 0.0085, -1.35, 1.35),
        y: inspectRotationRef.current.y + dx * 0.0095,
      }
      onManualRotate()
    } else if (Math.abs(dy) > 1.5 && event.buttons === 1) {
      // En vista del librero, arrastrar verticalmente sube o baja suavemente por las secciones
      onScrollDelta(-dy * 2.1)
    }
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    if (dragRef.current?.id === event.pointerId) {
      dragRef.current = null
    }
    setDragging(false)
  }

  return (
    <div
      className="stage-container"
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0, scrollY, 11.4], fov: 36, near: 0.1, far: 90 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={[palette.fogColor]} />
        <fog attach="fog" args={[palette.fogColor, 20, 48]} />

        {/* Iluminación natural cálida */}
        <ambientLight color={palette.ambientColor} intensity={palette.ambientIntensity} />
        <hemisphereLight args={[palette.skyHorizon, '#3b281c', atmosphere === 'night' ? 0.65 : 1.05]} />
        <directionalLight
          position={[7, 15, 13]}
          intensity={palette.sunLightIntensity}
          color={palette.sunLightColor}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-11}
          shadow-camera-right={11}
          shadow-camera-top={20}
          shadow-camera-bottom={-4}
        />
        <directionalLight
          position={[-8, 10, 9]}
          intensity={atmosphere === 'night' ? 0.45 : 0.85}
          color={atmosphere === 'morning' ? '#d9eef7' : '#f0cba8'}
        />

        {/* Luz cálida de lectura que acompaña la altura de la cámara */}
        <pointLight
          position={[0, scrollY + 0.6, 5.2]}
          intensity={inspecting ? 18 : atmosphere === 'night' ? 14 : 9}
          distance={18}
          color="#ffe6c4"
        />

        {/* Paisaje natural de fondo */}
        <NatureBackdrop atmosphere={atmosphere} />

        {/* Un solo gran librero continuo de madera con plantas y los 177 libros */}
        <Bookcase
          books={books}
          selection={selection}
          atmosphere={atmosphere}
          activeRowIndex={activeRowIndex}
          hovered={hovered}
          inspectRotationRef={inspectRotationRef}
          inspectZoom={inspectZoom}
          onHover={setHovered}
          onSelectBook={onSelectBook}
          onSelectShelf={onSelectShelf}
        />

        <LibraryCameraController
          scrollY={scrollY}
          selection={selection}
          books={books}
          pointerRef={pointerRef}
        />
      </Canvas>
    </div>
  )
}
