export const bookShelfIds = [
  'S01', 'S02', 'S03', 'S04',
  'S05', 'S06', 'S07', 'S08',
  'S09', 'S10', 'S11', 'S12',
  'S13', 'S14', 'S15', 'S16',
  'S17', 'S18', 'S19', 'S20',
] as const

export type BookShelfId = (typeof bookShelfIds)[number]

export type AtmosphereId = 'sunset' | 'morning' | 'night'
export type AtmosphereMode = 'auto' | AtmosphereId

export function getClockAtmosphere(date: Date = new Date()): AtmosphereId {
  const hour = date.getHours()
  if (hour >= 6 && hour < 17) return 'morning'
  if (hour >= 17 && hour < 20) return 'sunset'
  return 'night'
}

export const bookAccents = [
  { value: '#b85c45', label: 'Terracota' },
  { value: '#a8793f', label: 'Mostaza' },
  { value: '#6d7a52', label: 'Oliva' },
  { value: '#3f7f86', label: 'Petróleo' },
  { value: '#4f6f9f', label: 'Azul' },
  { value: '#7b5a8c', label: 'Ciruela' },
  { value: '#a65b6e', label: 'Granate' },
  { value: '#5c5248', label: 'Cacao' },
] as const

export interface BookShelf {
  id: BookShelfId
  rowIndex: number // 0 (arriba, S01-S02) .. 9 (abajo, S19-S20)
  colIndex: 0 | 1 // 0 = izquierda, 1 = derecha
  name: string
  etiqueta: string
  subtitle: string
  consejoAcomodo: string
}

export interface LibraryBook {
  id: string
  codigoCatalogo: string
  shelfId: BookShelfId
  subcategory: string
  title: string
  subtitle?: string
  author: string
  publisher: string
  collection?: string
  collectionNumber?: string
  edition?: string
  year?: number
  isbn13?: string
  isbn10?: string
  pageCount?: number
  language: string
  materialType: string
  scanGroup: string
  description: string
  notes?: string
  possibleDuplicateOf?: string
  accent: string
  cover?: string
  backCover?: string
  coverType?: string
  backCoverType?: string
  spine?: string
  pages?: string
  epubUrl?: string
  createdAt: number
}

export type BookDraft = Omit<LibraryBook, 'id' | 'createdAt'>

export type LibrarySelection =
  | { type: 'book'; bookId: string }
  | { type: 'shelf'; shelfId: BookShelfId }
