import { bookScanDimensions } from '../data/bookDimensions'
import { bookShelves, bookShelvesById } from '../data/initialBooks'
import type { BookShelfId, LibraryBook } from '../types/library'

/**
 * Un solo gran librero continuo de madera de 10 niveles × 2 compartimentos = 20 secciones (S01–S20).
 * Coordenadas con el piso en y = 0 y el nivel superior (S01/S02) arriba.
 */
export const grandBookcaseConfig = {
  rows: 10,
  cols: 2,
  bayWidth: 5.1,      // Ancho interior de cada sección (izquierda y derecha)
  sideWall: 0.24,     // Grosor de los costados exteriores
  centerDivider: 0.18,// Poste central que separa columna izquierda y derecha
  boardThickness: 0.13,
  rowHeight: 1.62,    // Altura libre entre entrepaños
  baseHeight: 0.34,   // Zócalo inferior
  depth: 1.65,        // Profundidad del librero
  bookDepth: 1.06,
  bookZ: 0.12,
  maxBooksPerShelf: 32,
} as const

export const totalBookcaseWidth =
  grandBookcaseConfig.sideWall * 2 +
  grandBookcaseConfig.bayWidth * 2 +
  grandBookcaseConfig.centerDivider

export const totalBookcaseHeight =
  grandBookcaseConfig.baseHeight +
  grandBookcaseConfig.rows * grandBookcaseConfig.rowHeight +
  grandBookcaseConfig.boardThickness

/** Altura Y de la superficie donde se apoyan los libros para una fila (0 = arriba, 9 = abajo) */
export function rowSurfaceY(rowIndex: number): number {
  const fromBottom = grandBookcaseConfig.rows - 1 - rowIndex
  return grandBookcaseConfig.baseHeight + fromBottom * grandBookcaseConfig.rowHeight
}

/** Centro X del compartimento izquierdo (0) o derecho (1) */
export function colCenterX(colIndex: 0 | 1): number {
  const offset = grandBookcaseConfig.centerDivider / 2 + grandBookcaseConfig.bayWidth / 2
  return colIndex === 0 ? -offset : offset
}

/** Rango vertical cómodo de la cámara (desde S01/S02 arriba hasta S19/S20 abajo) */
export const cameraYMin = rowSurfaceY(9) + 0.95
export const cameraYMax = rowSurfaceY(0) + 0.72

export function shelfFocusY(shelfId: BookShelfId): number {
  const shelf = bookShelvesById.get(shelfId)
  const row = shelf?.rowIndex ?? 0
  return Math.max(cameraYMin, Math.min(cameraYMax, rowSurfaceY(row) + 0.72))
}

export function shelfCenter(shelfId: BookShelfId): [number, number, number] {
  const shelf = bookShelvesById.get(shelfId)
  const row = shelf?.rowIndex ?? 0
  const col = shelf?.colIndex ?? 0
  return [colCenterX(col), rowSurfaceY(row) + 0.65, grandBookcaseConfig.bookZ]
}

export interface BookPlacement {
  book: LibraryBook
  shelfId: BookShelfId
  rowIndex: number
  colIndex: 0 | 1
  x: number
  y: number
  z: number
  thickness: number
  height: number
  depth: number
}

export interface ShelfDecorSlot {
  shelfId: BookShelfId
  rowIndex: number
  colIndex: 0 | 1
  x: number
  y: number
  z: number
  freeWidth: number
  kind: 'potted-plant' | 'trailing-plant' | 'candle' | 'lamp' | 'ceramics'
}

function hash(value: string) {
  let hashValue = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hashValue ^= value.charCodeAt(index)
    hashValue = Math.imul(hashValue, 16777619)
  }
  return Math.abs(hashValue)
}

// Escala física unificada: 1 unidad 3D = 23 cm reales (escaneo 300 DPI -> 2.54 / 300 cm por px)
const CM_PER_UNIT = 23
const PX_TO_UNITS = 2.54 / (300 * CM_PER_UNIT)

function computeBookThickness(book: LibraryBook): number {
  // Grosor físico realista en cm convertido a unidades 3D (aprox. 0.007 cm por hoja + tapas)
  if (
    book.materialType === 'Revista' ||
    book.materialType === 'Fascículo' ||
    book.materialType === 'Folleto / Apuntes'
  ) {
    return 0.065
  }
  if (book.pageCount && book.pageCount > 0) {
    // Ej: 12 págs -> ~0.7 cm (0.06u), 240 págs -> ~1.9 cm (0.12u), 850 págs -> ~5.2 cm (0.28u)
    const cm = Math.min(6.2, Math.max(0.75, 0.45 + book.pageCount * 0.0055))
    return Math.max(0.065, Math.min(0.32, (cm / CM_PER_UNIT) * 1.35))
  }
  return 0.14 + (hash(`${book.id}-t`) % 6) * 0.01
}

function computeRealDimensions(book: LibraryBook): { height: number; depth: number } {
  const scan = bookScanDimensions[book.codigoCatalogo]
  if (scan) {
    const [wPx, hPx] = scan
    const rawDepth = wPx * PX_TO_UNITS
    const rawHeight = hPx * PX_TO_UNITS
    // Garantizamos que libros muy anchos (horizontales como El arte de Gravity Falls) quepan dentro de la profundidad del estante
    const maxDepth = grandBookcaseConfig.depth - 0.24
    const maxHeight = grandBookcaseConfig.rowHeight - grandBookcaseConfig.boardThickness - 0.12
    const fit = Math.min(1, maxDepth / rawDepth, maxHeight / rawHeight)
    return {
      depth: Math.max(0.32, rawDepth * fit),
      height: Math.max(0.42, rawHeight * fit),
    }
  }
  const jitter = (hash(`${book.id}-h`) % 9) * 0.012
  return { height: 0.92 + jitter, depth: 0.64 }
}

export function layoutShelf(books: LibraryBook[], shelfId: BookShelfId): {
  placements: BookPlacement[]
  decor: ShelfDecorSlot | null
} {
  const shelf = bookShelvesById.get(shelfId)
  if (!shelf) return { placements: [], decor: null }

  const shelfBooks = books
    .filter((book) => book.shelfId === shelfId)
    .slice(0, grandBookcaseConfig.maxBooksPerShelf)

  const surfaceY = rowSurfaceY(shelf.rowIndex)
  const bayCenter = colCenterX(shelf.colIndex)
  const bayLeft = bayCenter - grandBookcaseConfig.bayWidth / 2 + 0.14
  const bayRight = bayCenter + grandBookcaseConfig.bayWidth / 2 - 0.14
  const usableWidth = bayRight - bayLeft

  if (!shelfBooks.length) {
    return {
      placements: [],
      decor: {
        shelfId,
        rowIndex: shelf.rowIndex,
        colIndex: shelf.colIndex,
        x: bayCenter,
        y: surfaceY,
        z: 0.1,
        freeWidth: usableWidth,
        kind: 'potted-plant',
      },
    }
  }

  const gap = shelfBooks.length > 16 ? 0.02 : 0.028
  const baseThickness = shelfBooks.map(computeBookThickness)
  const dims = shelfBooks.map(computeRealDimensions)
  const heights = dims.map((d) => d.height)
  const depths = dims.map((d) => d.depth)

  const sumBase = baseThickness.reduce((s, v) => s + v, 0)
  const totalGap = gap * Math.max(0, shelfBooks.length - 1)
  const scale = sumBase + totalGap > usableWidth
    ? Math.max(0.45, (usableWidth - totalGap) / sumBase)
    : 1

  const thicknesses = baseThickness.map((v) => Math.max(0.055, v * scale))
  const booksTotalWidth = thicknesses.reduce((s, v) => s + v, 0) + totalGap
  const freeWidth = usableWidth - booksTotalWidth

  // Si sobra buen espacio en la sección, alineamos los libros a un costado para colocar una plantita o lámpara acogedora en el hueco libre
  const hasDecor = freeWidth >= 0.95
  const decorOnRight = shelf.colIndex === 0 // decoraciones hacia el centro o costados en balance natural
  let cursor = hasDecor
    ? decorOnRight
      ? bayLeft
      : bayRight - booksTotalWidth
    : bayCenter - booksTotalWidth / 2

  // Todos los lomos quedan alineados limpiamente hacia el frente del entrepaño (z = 0.56)
  const frontSpineZ = grandBookcaseConfig.depth / 2 - 0.24

  const placements: BookPlacement[] = shelfBooks.map((book, index) => {
    const thickness = thicknesses[index]
    const height = heights[index]
    const depth = depths[index]
    const x = cursor + thickness / 2
    const y = surfaceY + height / 2
    const z = frontSpineZ - depth / 2
    cursor += thickness + gap
    return {
      book,
      shelfId,
      rowIndex: shelf.rowIndex,
      colIndex: shelf.colIndex,
      x,
      y,
      z,
      thickness,
      height,
      depth,
    }
  })

  let decor: ShelfDecorSlot | null = null
  if (hasDecor) {
    const kinds: ShelfDecorSlot['kind'][] = [
      'potted-plant',
      'lamp',
      'trailing-plant',
      'candle',
      'ceramics',
    ]
    const kind = kinds[(shelf.rowIndex * 2 + shelf.colIndex) % kinds.length]
    const decorX = decorOnRight
      ? bayLeft + booksTotalWidth + freeWidth * 0.52
      : bayLeft + freeWidth * 0.48
    decor = {
      shelfId,
      rowIndex: shelf.rowIndex,
      colIndex: shelf.colIndex,
      x: decorX,
      y: surfaceY,
      z: 0.14,
      freeWidth,
      kind,
    }
  }

  return { placements, decor }
}

export function allBookLayouts(books: LibraryBook[]): {
  placements: BookPlacement[]
  decors: ShelfDecorSlot[]
} {
  const placements: BookPlacement[] = []
  const decors: ShelfDecorSlot[] = []
  for (const shelf of bookShelves) {
    const res = layoutShelf(books, shelf.id)
    placements.push(...res.placements)
    if (res.decor) decors.push(res.decor)
  }
  return { placements, decors }
}

export function findBookPlacement(bookId: string, books: LibraryBook[]): BookPlacement | undefined {
  const book = books.find((b) => b.id === bookId)
  if (!book) return undefined
  return layoutShelf(books, book.shelfId).placements.find((p) => p.book.id === bookId)
}
