import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ChevronRight, Clock, Moon, Play, RotateCcw, Search, Sun, Sunrise } from 'lucide-react'
import { bookShelvesById } from '../../data/initialBooks'
import { searchBooks } from '../../services/library'
import type { AtmosphereMode, LibraryBook, LibrarySelection } from '../../types/library'
import './startMenu.css'

type MenuView = 'home' | 'search' | 'about'

const atmospheres: Array<{ id: AtmosphereMode; label: string; desc: string; icon: typeof Sunrise }> = [
  { id: 'auto', label: 'Según reloj', desc: 'Cambia con tu hora real', icon: Clock },
  { id: 'morning', label: 'Mañana', desc: 'Claridad natural de día', icon: Sun },
  { id: 'sunset', label: 'Atardecer', desc: 'Luz dorada en el bosque', icon: Sunrise },
  { id: 'night', label: 'Noche', desc: 'Lámparas y luciérnagas', icon: Moon },
]

export function StartMenu({
  open,
  onClose,
  books,
  atmosphereMode,
  clockLabel,
  onAtmosphereModeChange,
  onSelect,
  onResetCatalog,
}: {
  open: boolean
  onClose: () => void
  books: LibraryBook[]
  atmosphereMode: AtmosphereMode
  clockLabel: string
  onAtmosphereModeChange: (next: AtmosphereMode) => void
  onSelect: (selection: LibrarySelection) => void
  onResetCatalog: () => void
}) {
  const [view, setView] = useState<MenuView>('home')
  const [query, setQuery] = useState('')
  const searchInputRef = useRef<HTMLInputElement>(null)
  const results = searchBooks(books, query)

  useEffect(() => {
    if (open) setView('home')
  }, [open])

  useEffect(() => {
    if (open && view === 'search') {
      window.setTimeout(() => searchInputRef.current?.focus(), 60)
    }
  }, [open, view])

  function handleReset() {
    if (window.confirm('¿Restaurar los 177 libros originales desde el catálogo SQL?')) {
      onResetCatalog()
      onClose()
    }
  }

  return (
    <div
      className={`welcome-overlay ${open ? 'welcome-overlay--open' : ''}`}
      aria-hidden={!open}
      inert={!open}
    >
      <div className="welcome-overlay__backdrop" />

      <aside className="welcome-panel" role="dialog" aria-modal={open ? 'true' : undefined} aria-label="Menú principal">
        <div className="welcome-panel__head">
          <span className="welcome-eyebrow">COLECCIÓN PERSONAL</span>
          <h1>Mi Biblioteca</h1>
          <p className="welcome-sub">
            {books.length} libros y revistas en un solo librero de madera · 20 secciones
          </p>
          <div className="welcome-rule" />
        </div>

        {view === 'home' && (
          <div className="welcome-content">
            <nav className="welcome-nav">
              <button type="button" className="welcome-item welcome-item--primary" onClick={onClose}>
                <Play size={18} fill="currentColor" />
                <span>Explorar mi librero</span>
                <ChevronRight size={18} className="welcome-item__arrow" />
              </button>

              <button type="button" className="welcome-item" onClick={() => setView('search')}>
                <Search size={18} />
                <span>Buscar un libro</span>
                <ChevronRight size={18} className="welcome-item__arrow" />
              </button>

              <button type="button" className="welcome-item" onClick={() => setView('about')}>
                <span className="welcome-dot" />
                <span>Acerca de esta biblioteca</span>
                <ChevronRight size={18} className="welcome-item__arrow" />
              </button>
            </nav>

            <div className="welcome-atmo">
              <span className="welcome-eyebrow">AMBIENTE DEL FONDO · HORA LOCAL {clockLabel}</span>
              <div className="welcome-atmo__grid">
                {atmospheres.map((item) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`welcome-atmo__card ${atmosphereMode === item.id ? 'welcome-atmo__card--active' : ''}`}
                      onClick={() => onAtmosphereModeChange(item.id)}
                    >
                      <Icon size={17} />
                      <strong>{item.label}</strong>
                      <small>{item.desc}</small>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {view === 'search' && (
          <div className="welcome-subview">
            <button type="button" className="welcome-back" onClick={() => setView('home')}>
              <ArrowLeft size={15} /> Volver
            </button>
            <h2>Buscar ejemplar</h2>
            <div className="welcome-search">
              <Search size={16} />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Título, autor, editorial, saga o ISBN..."
              />
            </div>
            <div className="welcome-results">
              {query.trim() && results.length === 0 && <p className="welcome-empty">No encontramos coincidencias.</p>}
              {query.trim() &&
                results.slice(0, 18).map((book) => (
                  <button
                    key={book.id}
                    type="button"
                    className="welcome-result"
                    onClick={() => onSelect({ type: 'book', bookId: book.id })}
                  >
                    {book.cover && <img src={book.cover} alt="" loading="lazy" />}
                    <div>
                      <strong>{book.title}</strong>
                      <small>
                        {book.author} · {book.shelfId} — {bookShelvesById.get(book.shelfId)?.name}
                      </small>
                    </div>
                    <ChevronRight size={15} />
                  </button>
                ))}
            </div>
          </div>
        )}

        {view === 'about' && (
          <div className="welcome-subview">
            <button type="button" className="welcome-back" onClick={() => setView('home')}>
              <ArrowLeft size={15} /> Volver
            </button>
            <h2>Tu biblioteca en 3D</h2>
            <p className="welcome-copy">
              Sube y baja suavemente por las 20 secciones de tu librero usando la rueda del ratón, las teclas de
              flecha o el índice lateral.
            </p>
            <p className="welcome-copy">
              Al tocar cualquier libro, saldrá del estante hacia ti para que puedas girarlo 360° y ver su portada,
              contraportada y ficha completa.
            </p>
            <button type="button" className="welcome-reset" onClick={handleReset}>
              <RotateCcw size={14} /> Restaurar catálogo original (177 libros)
            </button>
          </div>
        )}

        <footer className="welcome-footer">
          <span>Esc para abrir o cerrar menú</span>
          <span>177 ejemplares · 354 fotos</span>
        </footer>
      </aside>
    </div>
  )
}
