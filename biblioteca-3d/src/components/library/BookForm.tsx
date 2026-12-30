import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { BookOpen, Check, ImagePlus, Link2, Trash2, X } from 'lucide-react'
import { bookShelves } from '../../data/initialBooks'
import { imageFileToDataUrl } from '../../services/images'
import { bookAccents, type BookDraft, type BookShelfId, type LibraryBook } from '../../types/library'

const imageFields = [
  { key: 'cover', label: 'Portada', hint: 'Cara frontal' },
  { key: 'backCover', label: 'Contraportada', hint: 'Cara trasera' },
  { key: 'spine', label: 'Lomo', hint: 'Canto del libro' },
  { key: 'pages', label: 'Canto / páginas', hint: 'Borde de las hojas' },
] as const

type ImageField = (typeof imageFields)[number]['key']
type Images = Record<ImageField, string | undefined>

const emptyImages: Images = { cover: undefined, backCover: undefined, spine: undefined, pages: undefined }

export function BookForm({
  initial,
  shelfId,
  onSave,
  onCancel,
}: {
  initial?: LibraryBook
  shelfId: BookShelfId
  onSave: (draft: BookDraft) => void
  onCancel: () => void
}) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? '')
  const [author, setAuthor] = useState(initial?.author ?? '')
  const [publisher, setPublisher] = useState(initial?.publisher ?? '')
  const [subcategory, setSubcategory] = useState(initial?.subcategory ?? 'General')
  const [collection, setCollection] = useState(initial?.collection ?? '')
  const [year, setYear] = useState(initial?.year ? String(initial.year) : '')
  const [pageCount, setPageCount] = useState(initial?.pageCount ? String(initial.pageCount) : '')
  const [isbn13, setIsbn13] = useState(initial?.isbn13 ?? '')
  const [language, setLanguage] = useState(initial?.language ?? 'Español')
  const [materialType, setMaterialType] = useState(initial?.materialType ?? 'Libro')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [location, setLocation] = useState<BookShelfId>(initial?.shelfId ?? shelfId)
  const [accent, setAccent] = useState(initial?.accent ?? bookAccents[0].value)
  const [epubUrl, setEpubUrl] = useState(initial?.epubUrl ?? '')
  const [images, setImages] = useState<Images>(() =>
    initial
      ? { cover: initial.cover, backCover: initial.backCover, spine: initial.spine, pages: initial.pages }
      : emptyImages,
  )
  const [busy, setBusy] = useState<ImageField | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onCancel()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onCancel])

  async function pickImage(field: ImageField, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (file.size > 10_000_000) {
      setError('La imagen supera los 10 MB. Elige un archivo más pequeño.')
      return
    }
    setError('')
    setBusy(field)
    try {
      const dataUrl = await imageFileToDataUrl(file)
      setImages((current) => ({ ...current, [field]: dataUrl }))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo procesar la imagen.')
    } finally {
      setBusy(null)
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setError('El libro necesita un título.')
      return
    }
    const trimmedUrl = epubUrl.trim()
    if (trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
      setError('El enlace EPUB debe comenzar por http:// o https://.')
      return
    }
    const parsedYear = year.trim() ? Number(year.trim()) : undefined
    const parsedPages = pageCount.trim() ? Number(pageCount.trim()) : undefined
    onSave({
      codigoCatalogo: initial?.codigoCatalogo ?? '',
      shelfId: location,
      subcategory: subcategory.trim() || 'General',
      title: trimmedTitle,
      subtitle: subtitle.trim() || undefined,
      author: author.trim() || 'Sin identificar',
      publisher: publisher.trim() || 'Sin identificar',
      collection: collection.trim() || undefined,
      collectionNumber: initial?.collectionNumber,
      edition: initial?.edition,
      year: parsedYear && !Number.isNaN(parsedYear) ? parsedYear : undefined,
      isbn13: isbn13.trim() || undefined,
      isbn10: initial?.isbn10,
      pageCount: parsedPages && !Number.isNaN(parsedPages) && parsedPages > 0 ? parsedPages : undefined,
      language: language.trim() || 'Español',
      materialType: materialType.trim() || 'Libro',
      scanGroup: initial?.scanGroup ?? 'Manual',
      description: description.trim(),
      notes: notes.trim() || undefined,
      possibleDuplicateOf: initial?.possibleDuplicateOf,
      accent,
      cover: images.cover,
      backCover: images.backCover,
      spine: images.spine,
      pages: images.pages,
      epubUrl: trimmedUrl || undefined,
    })
  }

  return (
    <div className="book-modal" role="presentation" onClick={onCancel}>
      <div
        className="book-modal__panel"
        role="dialog"
        aria-modal="true"
        aria-label={initial ? 'Editar libro' : 'Añadir libro'}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="book-modal__header">
          <div>
            <span className="detail-eyebrow">/ BIBLIOTECA {initial ? `· ${initial.codigoCatalogo}` : ''}</span>
            <h2>{initial ? 'Editar ejemplar' : 'Añadir ejemplar'}</h2>
            <p>Completa la ficha bibliográfica y personaliza las vistas 3D del libro.</p>
          </div>
          <button type="button" className="icon-button" onClick={onCancel} aria-label="Cerrar formulario">
            <X size={19} />
          </button>
        </header>

        <form className="book-form" onSubmit={submit}>
          <div className="book-form__section">
            <div className="section-label">DATOS BIBLIOGRÁFICOS</div>
            <div className="book-form__pair">
              <label>
                Título
                <input
                  autoFocus
                  required
                  maxLength={220}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Título del libro"
                />
              </label>
              <label>
                Subtítulo (opcional)
                <input
                  maxLength={220}
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Subtítulo"
                />
              </label>
            </div>
            <div className="book-form__pair">
              <label>
                Autor(es)
                <input
                  maxLength={200}
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Nombre del autor"
                />
              </label>
              <label>
                Editorial
                <input
                  maxLength={200}
                  value={publisher}
                  onChange={(e) => setPublisher(e.target.value)}
                  placeholder="Editorial"
                />
              </label>
            </div>
            <div className="book-form__pair">
              <label>
                Sección del librero
                <select value={location} onChange={(e) => setLocation(e.target.value as BookShelfId)}>
                  {bookShelves.map((shelf) => (
                    <option key={shelf.id} value={shelf.id}>
                      {shelf.id} · {shelf.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Subcategoría
                <input
                  maxLength={120}
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  placeholder="Ej. Distopía clásica"
                />
              </label>
            </div>
            <div className="book-form__pair">
              <label>
                Colección / Serie
                <input
                  maxLength={160}
                  value={collection}
                  onChange={(e) => setCollection(e.target.value)}
                  placeholder="Opcional"
                />
              </label>
              <label>
                ISBN-13
                <input
                  maxLength={17}
                  value={isbn13}
                  onChange={(e) => setIsbn13(e.target.value)}
                  placeholder="978..."
                />
              </label>
            </div>
            <div className="book-form__triple">
              <label>
                Año
                <input
                  type="number"
                  min={1800}
                  max={2030}
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="2020"
                />
              </label>
              <label>
                Páginas
                <input
                  type="number"
                  min={1}
                  max={5000}
                  value={pageCount}
                  onChange={(e) => setPageCount(e.target.value)}
                  placeholder="240"
                />
              </label>
              <label>
                Tipo de material
                <select value={materialType} onChange={(e) => setMaterialType(e.target.value)}>
                  <option value="Libro">Libro</option>
                  <option value="Novela gráfica / Cómic">Novela gráfica / Cómic</option>
                  <option value="Libro de texto / Actividades">Libro de texto / Actividades</option>
                  <option value="Revista">Revista</option>
                  <option value="Fascículo">Fascículo</option>
                  <option value="Folleto / Apuntes">Folleto / Apuntes</option>
                </select>
              </label>
            </div>
            <div className="book-form__pair">
              <label>
                Idioma
                <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                  <option value="Español">Español</option>
                  <option value="Inglés">Inglés</option>
                  <option value="Bilingüe Español/Inglés">Bilingüe Español/Inglés</option>
                  <option value="Desconocido">Desconocido</option>
                </select>
              </label>
              <label>
                Color del lomo
                <span className="book-form__accent-row" role="group" aria-label="Color base del libro">
                  {bookAccents.map((color) => (
                    <button
                      key={color.value}
                      type="button"
                      className={
                        accent === color.value ? 'book-form__accent book-form__accent--active' : 'book-form__accent'
                      }
                      style={{ background: color.value }}
                      title={color.label}
                      aria-label={color.label}
                      aria-pressed={accent === color.value}
                      onClick={() => setAccent(color.value)}
                    />
                  ))}
                  <input
                    type="color"
                    className="book-form__color-picker"
                    value={/^#[0-9a-f]{6}$/i.test(accent) ? accent : '#5c5248'}
                    onChange={(e) => setAccent(e.target.value)}
                    title="Color personalizado"
                  />
                </span>
              </label>
            </div>
            <label>
              Sinopsis
              <textarea
                rows={3}
                maxLength={1200}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Breve sinopsis del libro..."
              />
            </label>
            <label>
              Notas (opcional)
              <textarea
                rows={2}
                maxLength={800}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notas sobre edición, estado físico, etc."
              />
            </label>
          </div>

          <div className="book-form__section">
            <div className="section-label section-label--count">
              <span>IMÁGENES DEL LIBRO</span>
              <span>04 VISTAS</span>
            </div>
            <div className="book-form__images">
              {imageFields.map((field) => (
                <div className="book-image-field" key={field.key}>
                  <div className="book-image-field__head">
                    <span>
                      {field.label}
                      <small>{field.hint}</small>
                    </span>
                    {images[field.key] && (
                      <button
                        type="button"
                        onClick={() => setImages((current) => ({ ...current, [field.key]: undefined }))}
                        aria-label={`Quitar ${field.label}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                  <label className={`book-image-drop ${busy === field.key ? 'book-image-drop--busy' : ''}`}>
                    {images[field.key] ? (
                      <img src={images[field.key]} alt={`${field.label} de ${title || 'el libro'}`} />
                    ) : (
                      <>
                        <ImagePlus size={20} />
                        <span>{busy === field.key ? 'Procesando…' : 'Subir imagen'}</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => pickImage(field.key, e)}
                      disabled={busy !== null}
                      aria-label={`Subir ${field.label}`}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="book-form__section">
            <div className="section-label">LIBRO DIGITAL</div>
            <label>
              Enlace EPUB (opcional)
              <span className="book-form__input-icon">
                <Link2 size={14} />
                <input
                  type="url"
                  value={epubUrl}
                  onChange={(e) => setEpubUrl(e.target.value)}
                  placeholder="https://ejemplo.com/libro.epub"
                />
              </span>
            </label>
            <p className="book-form__note">
              <BookOpen size={13} /> Cuando añadas un enlace EPUB, podrás abrirlo directo desde la ficha del libro.
            </p>
          </div>

          {error && (
            <p className="book-form__error" role="alert">
              {error}
            </p>
          )}

          <footer className="book-form__actions">
            <button type="button" className="text-button" onClick={onCancel}>
              <X size={15} /> Cancelar
            </button>
            <button type="submit" className="primary-button" disabled={busy !== null}>
              <Check size={15} /> {initial ? 'Guardar cambios' : 'Añadir a la biblioteca'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}
