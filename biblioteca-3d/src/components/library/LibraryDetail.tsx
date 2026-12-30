import { useState } from 'react'
import { ArrowLeft, ArrowUpRight, BookOpen, Copy, Edit3, Plus, Trash2, X } from 'lucide-react'
import { getBookPhysicalCm } from '../../data/bookDimensions'
import { bookShelvesById } from '../../data/initialBooks'
import { useLibraryStore } from '../../store/libraryStore'
import type { BookShelfId, LibraryBook, LibrarySelection } from '../../types/library'

export function LibraryDetail({
  selection,
  onSelect,
  onReset,
  onEdit,
  onAdd,
}: {
  selection: LibrarySelection | null
  onSelect: (selection: LibrarySelection | null) => void
  onReset: () => void
  onEdit: (book: LibraryBook) => void
  onAdd: (shelfId: BookShelfId) => void
}) {
  const books = useLibraryStore((state) => state.books)
  const deleteBook = useLibraryStore((state) => state.deleteBook)
  const [epubNotice, setEpubNotice] = useState('')

  const book = selection?.type === 'book' ? books.find((entry) => entry.id === selection.bookId) : undefined
  const shelfId = selection?.type === 'shelf' ? selection.shelfId : book?.shelfId
  const shelf = shelfId ? bookShelvesById.get(shelfId) : undefined

  if (!selection || !shelf) return null

  const shelfBooks = books.filter((entry) => entry.shelfId === shelf.id)
  const duplicateBook = book?.possibleDuplicateOf
    ? books.find((b) => b.codigoCatalogo === book.possibleDuplicateOf)
    : undefined
  const physicalCm = book ? getBookPhysicalCm(book.codigoCatalogo) : null

  function remove() {
    if (!book || !window.confirm(`¿Eliminar "${book.title}" de tu biblioteca?`)) return
    deleteBook(book.id)
    onSelect({ type: 'shelf', shelfId: book.shelfId })
  }

  return (
    <aside className="story-detail" key={book?.id ?? shelf.id}>
      <div className="story-detail__top">
        <span className="story-eyebrow">
          {shelf.id} · {book ? book.codigoCatalogo : `${shelfBooks.length} EJEMPLARES`}
        </span>
        <button type="button" className="icon-circle" onClick={onReset} aria-label="Cerrar panel">
          <X size={17} />
        </button>
      </div>

      {book ? (
        <>
          <button
            type="button"
            className="story-back-link"
            onClick={() => onSelect({ type: 'shelf', shelfId: shelf.id })}
          >
            <ArrowLeft size={14} /> Ver todos en {shelf.id} · {shelf.name}
          </button>

          <div className="story-book-header">
            <div className="story-tags">
              <span className="story-tag story-tag--warm">{book.materialType}</span>
              {book.year && <span className="story-tag">{book.year}</span>}
              {book.pageCount && <span className="story-tag">{book.pageCount} págs.</span>}
              {physicalCm && (
                <span className="story-tag">
                  {physicalCm.widthCm.toFixed(1)} × {physicalCm.heightCm.toFixed(1)} cm
                </span>
              )}
            </div>
            <h2>{book.title}</h2>
            {book.subtitle && <p className="story-subtitle">{book.subtitle}</p>}
            <p className="story-author">{book.author}</p>
          </div>

          <div className="story-divider" />

          {book.description && (
            <div className="story-synopsis">
              <span className="story-eyebrow">SINOPSIS</span>
              <p>{book.description}</p>
            </div>
          )}

          <div className="story-facts">
            <div className="story-fact">
              <span>Sección</span>
              <strong>
                {shelf.id} · {shelf.name}
              </strong>
            </div>
            <div className="story-fact">
              <span>Temática</span>
              <strong>{book.subcategory}</strong>
            </div>
            <div className="story-fact">
              <span>Editorial</span>
              <strong>{book.publisher}</strong>
            </div>
            {book.collection && (
              <div className="story-fact">
                <span>Colección</span>
                <strong>
                  {book.collection}
                  {book.collectionNumber ? ` (${book.collectionNumber})` : ''}
                </strong>
              </div>
            )}
            {book.edition && (
              <div className="story-fact">
                <span>Edición / Tomo</span>
                <strong>{book.edition}</strong>
              </div>
            )}
            {book.isbn13 && (
              <div className="story-fact">
                <span>ISBN-13</span>
                <strong>{book.isbn13}</strong>
              </div>
            )}
            <div className="story-fact">
              <span>Idioma</span>
              <strong>{book.language}</strong>
            </div>
          </div>

          {duplicateBook && (
            <button
              type="button"
              className="story-duplicate"
              onClick={() => onSelect({ type: 'book', bookId: duplicateBook.id })}
            >
              <Copy size={14} />
              <span>
                Relacionado con <strong>{duplicateBook.codigoCatalogo}</strong> ({duplicateBook.title})
              </span>
            </button>
          )}

          {book.notes && (
            <div className="story-notes">
              <span className="story-eyebrow">NOTAS DEL EJEMPLAR</span>
              <p>{book.notes}</p>
            </div>
          )}

          <div className="story-actions">
            {book.epubUrl ? (
              <a className="story-btn story-btn--primary" href={book.epubUrl} target="_blank" rel="noopener noreferrer">
                <BookOpen size={15} /> Abrir EPUB <ArrowUpRight size={14} />
              </a>
            ) : (
              <button
                type="button"
                className="story-btn story-btn--soft"
                onClick={() =>
                  setEpubNotice('Aún no tiene enlace EPUB. Puedes agregarlo en "Editar".')
                }
              >
                <BookOpen size={15} /> Abrir EPUB
              </button>
            )}
            {epubNotice && !book.epubUrl && <p className="story-epub-note">{epubNotice}</p>}

            <div className="story-actions__row">
              <button type="button" className="story-btn story-btn--warm" onClick={() => onEdit(book)}>
                <Edit3 size={15} /> Editar ficha
              </button>
              <button type="button" className="story-btn story-btn--danger" onClick={remove} aria-label="Eliminar">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="story-book-header">
            <h2>{shelf.name}</h2>
            <p className="story-author">{shelf.subtitle}</p>
            {shelf.consejoAcomodo && (
              <p className="story-advice">
                <strong>Acomodo físico:</strong> {shelf.consejoAcomodo}
              </p>
            )}
          </div>

          <div className="story-divider" />

          <div className="story-shelf-list">
            {shelfBooks.length === 0 && <p className="story-empty">No hay libros en esta sección todavía.</p>}
            {shelfBooks.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className="story-book-item"
                onClick={() => onSelect({ type: 'book', bookId: entry.id })}
              >
                {entry.cover ? (
                  <img src={entry.cover} alt="" loading="lazy" decoding="async" />
                ) : (
                  <span className="story-book-item__swatch" style={{ background: entry.accent }} />
                )}
                <div className="story-book-item__info">
                  <strong>{entry.title}</strong>
                  <small>
                    {entry.author}
                    {entry.year ? ` · ${entry.year}` : ''}
                  </small>
                </div>
                <ArrowUpRight size={15} />
              </button>
            ))}
          </div>

          <button type="button" className="story-add-btn" onClick={() => onAdd(shelf.id)}>
            <Plus size={15} /> Añadir libro en {shelf.id}
          </button>
        </>
      )}
    </aside>
  )
}
