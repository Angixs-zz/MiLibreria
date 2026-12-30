import { bookShelvesById } from '../data/initialBooks'
import type { LibraryBook } from '../types/library'

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es')
}

export function searchBooks(books: LibraryBook[], query: string): LibraryBook[] {
  const terms = normalizeText(query).trim().split(/\s+/).filter(Boolean)
  if (!terms.length) return []

  return books.filter((book) => {
    const shelf = bookShelvesById.get(book.shelfId)
    const haystack = normalizeText(
      [
        book.codigoCatalogo,
        book.title,
        book.subtitle ?? '',
        book.author,
        book.publisher,
        book.collection ?? '',
        book.subcategory,
        book.isbn13 ?? '',
        book.isbn10 ?? '',
        book.year ? String(book.year) : '',
        book.description,
        shelf?.id ?? '',
        shelf?.name ?? '',
      ].join(' '),
    )
    return terms.every((term) => haystack.includes(term))
  })
}
