import { useMemo } from 'react'
import { Html } from '@react-three/drei'
import { bookShelves } from '../../data/initialBooks'
import {
  allBookLayouts,
  colCenterX,
  grandBookcaseConfig,
  rowSurfaceY,
  totalBookcaseHeight,
  totalBookcaseWidth,
} from '../../models/bookcaseConfig'
import type { AtmosphereId, BookShelfId, LibraryBook, LibrarySelection } from '../../types/library'
import { BookMesh, type InspectRotationState } from './BookMesh'
import { MiniPeople, pickMiniPeopleSlots } from './MiniPeople'
import { ShelfDecorItem, TopBookcasePlants } from './ShelfDecor'
import { getThemedReplacedDecorShelves, ThemedAnimations } from './ThemedAnimations'

const {
  rows,
  bayWidth,
  sideWall,
  centerDivider,
  boardThickness,
  baseHeight,
  depth,
} = grandBookcaseConfig

interface Props {
  books: LibraryBook[]
  selection: LibrarySelection | null
  atmosphere: AtmosphereId
  activeRowIndex: number
  hovered: string | null
  inspectRotationRef: React.MutableRefObject<InspectRotationState>
  inspectZoom: number
  onHover: (key: string | null) => void
  onSelectBook: (book: LibraryBook) => void
  onSelectShelf: (shelfId: BookShelfId) => void
}

export function Bookcase({
  books,
  selection,
  atmosphere,
  activeRowIndex,
  hovered,
  inspectRotationRef,
  inspectZoom,
  onHover,
  onSelectBook,
  onSelectShelf,
}: Props) {
  const { placements, decors } = useMemo(() => allBookLayouts(books), [books])
  const miniPeopleSlots = useMemo(() => pickMiniPeopleSlots(decors), [decors])
  const hiddenDecorShelves = useMemo(() => {
    const themed = getThemedReplacedDecorShelves(decors, miniPeopleSlots.plantSlot?.shelfId)
    for (const id of miniPeopleSlots.replacedDecorShelves) themed.add(id)
    return themed
  }, [decors, miniPeopleSlots])
  const busyNookShelves = useMemo(() => {
    const busy = new Set<BookShelfId>(miniPeopleSlots.replacedDecorShelves)
    if (miniPeopleSlots.plantSlot) busy.add(miniPeopleSlots.plantSlot.shelfId)
    return busy
  }, [miniPeopleSlots])
  const selectedBook = selection?.type === 'book' ? books.find((b) => b.id === selection.bookId) : undefined
  const activeShelfId = selection?.type === 'shelf' ? selection.shelfId : selectedBook?.shelfId
  const isNight = atmosphere === 'night'
  const inspecting = Boolean(selectedBook)

  const topBoardY = totalBookcaseHeight - boardThickness / 2
  const innerBodyHeight = totalBookcaseHeight - baseHeight - boardThickness
  const innerBodyCenterY = baseHeight + innerBodyHeight / 2

  return (
    <group>
      {/* Fondo continuo del librero en madera cálida oscura */}
      <mesh position={[0, innerBodyCenterY, -depth / 2 + 0.04]} receiveShadow>
        <boxGeometry args={[totalBookcaseWidth - 0.08, innerBodyHeight + 0.06, 0.08]} />
        <meshStandardMaterial color="#422c1f" roughness={0.88} />
      </mesh>

      {/* Zócalo base continuo */}
      <mesh position={[0, baseHeight / 2, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[totalBookcaseWidth + 0.16, baseHeight, depth + 0.1]} />
        <meshStandardMaterial color="#4b3222" roughness={0.76} />
      </mesh>

      {/* Cornisa superior continua con moldura clásica */}
      <mesh position={[0, topBoardY, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[totalBookcaseWidth + 0.28, boardThickness + 0.06, depth + 0.18]} />
        <meshStandardMaterial color="#583a27" roughness={0.62} />
      </mesh>
      <mesh position={[0, topBoardY + boardThickness / 2 + 0.06, depth / 2 + 0.05]} castShadow>
        <boxGeometry args={[totalBookcaseWidth + 0.36, 0.07, 0.12]} />
        <meshStandardMaterial color="#6e4b34" roughness={0.58} />
      </mesh>

      {/* Costados exteriores continuos de madera de roble cálido */}
      {[-1, 1].map((dir) => (
        <group key={dir}>
          <mesh
            position={[dir * (totalBookcaseWidth / 2 - sideWall / 2), innerBodyCenterY, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[sideWall, innerBodyHeight, depth]} />
            <meshStandardMaterial color="#684732" roughness={0.68} />
          </mesh>
          {/* Moldura frontal vertical sutil */}
          <mesh position={[dir * (totalBookcaseWidth / 2 - 0.05), innerBodyCenterY, depth / 2 - 0.03]}>
            <boxGeometry args={[0.09, innerBodyHeight, 0.07]} />
            <meshStandardMaterial color="#7b563d" roughness={0.62} />
          </mesh>
        </group>
      ))}

      {/* Poste divisor central (separa las 2 columnas de secciones dentro del mismo mueble) */}
      <mesh position={[0, innerBodyCenterY, 0]} castShadow receiveShadow>
        <boxGeometry args={[centerDivider, innerBodyHeight, depth - 0.06]} />
        <meshStandardMaterial color="#62432f" roughness={0.7} />
      </mesh>

      {/* 10 entrepaños horizontales continuos */}
      {Array.from({ length: rows }).map((_, rowIdx) => {
        const surfaceY = rowSurfaceY(rowIdx)
        return (
          <group key={rowIdx}>
            <mesh position={[0, surfaceY - boardThickness / 2, 0.01]} castShadow receiveShadow>
              <boxGeometry args={[totalBookcaseWidth - sideWall * 2 + 0.04, boardThickness, depth - 0.06]} />
              <meshStandardMaterial color="#75523b" roughness={0.66} />
            </mesh>
            {/* Filo frontal cálido de madera cepillada */}
            <mesh position={[0, surfaceY - boardThickness / 2, depth / 2 - 0.025]}>
              <boxGeometry args={[totalBookcaseWidth - sideWall * 2, 0.055, 0.03]} />
              <meshStandardMaterial color="#916849" roughness={0.54} metalness={0.08} />
            </mesh>
            {/* Tira de luz cálida empotrada sutil bajo las repisas en modo noche */}
            {isNight && (
              <mesh position={[0, surfaceY - boardThickness - 0.01, depth / 2 - 0.14]}>
                <boxGeometry args={[totalBookcaseWidth - sideWall * 2 - 0.4, 0.016, 0.02]} />
                <meshBasicMaterial color="#ffd79e" transparent opacity={0.55} toneMapped={false} />
              </mesh>
            )}
          </group>
        )
      })}

      {/* Plantas y hiedras en la corona superior */}
      <TopBookcasePlants topY={topBoardY + boardThickness / 2 + 0.02} width={totalBookcaseWidth} />

      {/* Placas minimalistas y hitboxes de las 20 secciones (solo mostramos nítidas las cercanas a la cámara) */}
      {bookShelves.map((shelf) => {
        const surfaceY = rowSurfaceY(shelf.rowIndex)
        const cx = colCenterX(shelf.colIndex)
        const isActive = activeShelfId === shelf.id
        const isHovered = hovered === shelf.id
        const nearCamera = Math.abs(shelf.rowIndex - activeRowIndex) <= 2

        return (
          <group key={shelf.id}>
            {/* Hitbox del entrepaño */}
            <mesh
              position={[cx, surfaceY - 0.04, depth / 2 - 0.02]}
              onPointerOver={(e) => {
                if (inspecting) return
                e.stopPropagation()
                onHover(shelf.id)
              }}
              onPointerOut={(e) => {
                if (inspecting) return
                e.stopPropagation()
                onHover(null)
              }}
              onClick={(e) => {
                if (inspecting) return
                e.stopPropagation()
                onSelectShelf(shelf.id)
              }}
            >
              <boxGeometry args={[bayWidth - 0.1, 0.14, 0.1]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>

            {/* Acento luminoso cálido cuando una sección está activa o bajo el cursor */}
            {(isActive || isHovered) && !inspecting && (
              <mesh position={[cx, surfaceY - 0.012, depth / 2 - 0.01]}>
                <boxGeometry args={[bayWidth - 0.12, 0.032, 0.025]} />
                <meshBasicMaterial color="#ffe0ad" transparent opacity={0.85} toneMapped={false} />
              </mesh>
            )}

            {/* Placa limpia de sección integrada en el borde de madera */}
            {!inspecting && nearCamera && (
              <Html
                position={[cx - bayWidth / 2 + 0.95, surfaceY - 0.068, depth / 2 + 0.05]}
                center
                distanceFactor={10.2}
                style={{ pointerEvents: 'none' }}
              >
                <div className={`shelf-plaque ${isActive || isHovered ? 'shelf-plaque--active' : ''}`}>
                  <span className="shelf-plaque__id">{shelf.id}</span>
                  <span className="shelf-plaque__name">{shelf.name}</span>
                </div>
              </Html>
            )}
          </group>
        )
      })}

      {/* Decoración acogedora en los huecos libres que no tienen escena dedicada */}
      {decors
        .filter((slot) => !hiddenDecorShelves.has(slot.shelfId))
        .map((slot) => (
          <ShelfDecorItem key={`decor-${slot.shelfId}`} slot={slot} isNight={isNight} />
        ))}

      {/* Mini personas trabajando, leyendo, regando plantas y recorriendo el librero */}
      <MiniPeople decors={decors} topY={topBoardY + boardThickness / 2 + 0.02} isNight={isNight} />

      {/* Animaciones procedurales temáticas para cada una de las 20 secciones (S01–S20) */}
      <ThemedAnimations decors={decors} isNight={isNight} busyNookShelves={busyNookShelves} />

      {/* Todos los 177 libros reales con sus portadas, contraportadas y lomos */}
      {placements.map((placement) => {
        const nearActiveRow = Math.abs(placement.rowIndex - activeRowIndex) <= 1
        return (
          <BookMesh
            key={placement.book.id}
            placement={placement}
            hovered={hovered === placement.book.id}
            selected={selectedBook?.id === placement.book.id}
            preloadFaces={nearActiveRow || activeShelfId === placement.book.shelfId}
            inspectRotationRef={inspectRotationRef}
            inspectZoom={inspectZoom}
            onHover={onHover}
            onSelect={onSelectBook}
          />
        )
      })}
    </group>
  )
}
