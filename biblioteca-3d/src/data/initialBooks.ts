import rawCatalog from './catalog.json'
import type { BookShelf, BookShelfId, LibraryBook } from '../types/library'

interface RawSeccion {
  codigo: string
  nombre: string
  etiqueta: string
  consejoAcomodo: string
  subtemas: string
}

interface RawLibro {
  codigo: string
  seccionCodigo: string
  seccionNombre: string
  subcategoria: string
  titulo: string
  subtitulo: string | null
  autores: string
  editoriales: string
  coleccion: string | null
  numeroColeccion: string | null
  edicionTomo: string | null
  anio: number | null
  isbn13: string | null
  isbn10: string | null
  paginas: number | null
  idioma: string
  tipoMaterial: string
  grupoEscaneo: string
  imagenAnverso: string
  tipoImagenAnverso: string
  imagenReverso: string
  tipoImagenReverso: string
  posibleDuplicadoDe: string | null
  sinopsis: string
  notas: string | null
  accent: string
  cover: string
  backCover: string
}

const catalog = rawCatalog as { secciones: RawSeccion[]; libros: RawLibro[] }

export const bookShelves: BookShelf[] = catalog.secciones.map((sec, index) => {
  const id = sec.codigo as BookShelfId
  return {
    id,
    rowIndex: Math.floor(index / 2), // 0 (arriba) .. 9 (abajo)
    colIndex: (index % 2) as 0 | 1,  // 0 izquierda, 1 derecha
    name: sec.nombre,
    etiqueta: sec.etiqueta,
    subtitle: sec.subtemas,
    consejoAcomodo: sec.consejoAcomodo,
  }
})

export const bookShelvesById = new Map<BookShelfId, BookShelf>(
  bookShelves.map((shelf) => [shelf.id, shelf]),
)

const baseUrl = (import.meta.env?.BASE_URL ?? '/').replace(/\/?$/, '/')

export const initialBooks: LibraryBook[] = catalog.libros.map((item, idx) => ({
  id: item.codigo,
  codigoCatalogo: item.codigo,
  shelfId: item.seccionCodigo as BookShelfId,
  subcategory: item.subcategoria,
  title: item.titulo,
  subtitle: item.subtitulo ?? undefined,
  author: item.autores,
  publisher: item.editoriales,
  collection: item.coleccion ?? undefined,
  collectionNumber: item.numeroColeccion ?? undefined,
  edition: item.edicionTomo ?? undefined,
  year: item.anio ?? undefined,
  isbn13: item.isbn13 ?? undefined,
  isbn10: item.isbn10 ?? undefined,
  pageCount: item.paginas ?? undefined,
  language: item.idioma,
  materialType: item.tipoMaterial,
  scanGroup: item.grupoEscaneo,
  description: item.sinopsis,
  notes: item.notas ?? undefined,
  possibleDuplicateOf: item.posibleDuplicadoDe ?? undefined,
  accent: item.accent,
  cover: `${baseUrl}${item.cover}`,
  backCover: `${baseUrl}${item.backCover}`,
  coverType: item.tipoImagenAnverso,
  backCoverType: item.tipoImagenReverso,
  createdAt: Date.UTC(2026, 11, 29) + idx * 1000,
}))
