import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Clock,
  List,
  Minus,
  Moon,
  Plus,
  Rotate3D,
  Search,
  Sun,
  Sunrise,
  X,
} from 'lucide-react'
import { bookShelves, bookShelvesById } from '../../data/initialBooks'
import {
  cameraYMax,
  cameraYMin,
  findBookPlacement,
  grandBookcaseConfig,
  rowSurfaceY,
  shelfFocusY,
} from '../../models/bookcaseConfig'
import { searchBooks } from '../../services/library'
import { useLibraryStore } from '../../store/libraryStore'
import {
  getClockAtmosphere,
  type AtmosphereId,
  type AtmosphereMode,
  type BookDraft,
  type BookShelfId,
  type LibraryBook,
  type LibrarySelection,
} from '../../types/library'
import { StartMenu } from '../menu/StartMenu'
import { BookForm } from './BookForm'
import type { InspectRotationState } from './BookMesh'
import { LibraryDetail } from './LibraryDetail'
import { LibraryScene } from './LibraryScene'

type FormState = { mode: 'add' | 'edit'; shelfId: BookShelfId; book?: LibraryBook }
type InspectView = 'cover' | 'back' | 'spine' | 'pages'

const inspectTargets: Record<InspectView, InspectRotationState> = {
  cover: { x: -0.05, y: -Math.PI / 2 },
  back: { x: -0.05, y: Math.PI / 2 },
  spine: { x: -0.05, y: 0 },
  pages: { x: -0.05, y: Math.PI },
}

const inspectLabels: Record<InspectView, string> = {
  cover: 'Portada',
  back: 'Contraportada',
  spine: 'Lomo',
  pages: 'Canto',
}

const atmosphereOptions: Array<{ id: AtmosphereMode; label: string; icon: typeof Sunrise }> = [
  { id: 'auto', label: 'Reloj', icon: Clock },
  { id: 'morning', label: 'Mañana', icon: Sun },
  { id: 'sunset', label: 'Atardecer', icon: Sunrise },
  { id: 'night', label: 'Noche', icon: Moon },
]

export function LibraryWorkspace() {
  const books = useLibraryStore((state) => state.books)
  const selection = useLibraryStore((state) => state.selection)
  const selectStore = useLibraryStore((state) => state.select)
  const addBook = useLibraryStore((state) => state.addBook)
  const updateBook = useLibraryStore((state) => state.updateBook)
  const resetCatalog = useLibraryStore((state) => state.resetCatalog)

  const [scrollY, setScrollY] = useState<number>(cameraYMax)
  const [atmosphereMode, setAtmosphereMode] = useState<AtmosphereMode>('auto')
  const [now, setNow] = useState<Date>(() => new Date())
  const [query, setQuery] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [sectionsOpen, setSectionsOpen] = useState(false)
  const [welcomeOpen, setWelcomeOpen] = useState(true)
  const [form, setForm] = useState<FormState | null>(null)
  const [activeInspectView, setActiveInspectView] = useState<InspectView | null>('cover')
  const [inspectZoom, setInspectZoom] = useState<number>(1)

  const inspectRotationRef = useRef<InspectRotationState>({ ...inspectTargets.cover })
  const searchBoxRef = useRef<HTMLDivElement>(null)

  const results = useMemo(() => searchBooks(books, query), [books, query])
  const selectedBook = selection?.type === 'book' ? books.find((b) => b.id === selection.bookId) : undefined
  const inspecting = Boolean(selectedBook)

  // Sincronización automática en tiempo real con el reloj local
  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(interval)
  }, [])

  const atmosphere: AtmosphereId = atmosphereMode === 'auto' ? getClockAtmosphere(now) : atmosphereMode
  const clockLabel = now.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', hour12: false })

  // Fila (0..9) más cercana a la altura actual de cámara
  const activeRowIndex = useMemo(() => {
    let bestRow = 0
    let bestDist = Infinity
    for (let r = 0; r < grandBookcaseConfig.rows; r += 1) {
      const dist = Math.abs(rowSurfaceY(r) + 0.72 - scrollY)
      if (dist < bestDist) {
        bestDist = dist
        bestRow = r
      }
    }
    return bestRow
  }, [scrollY])

  const rowPairs = useMemo(
    () =>
      Array.from({ length: grandBookcaseConfig.rows }).map((_, rowIdx) => ({
        rowIndex: rowIdx,
        left: bookShelves[rowIdx * 2],
        right: bookShelves[rowIdx * 2 + 1],
      })),
    [],
  )

  const clampY = useCallback((y: number) => Math.max(cameraYMin, Math.min(cameraYMax, y)), [])

  const clampZoom = useCallback((z: number) => Math.max(0.5, Math.min(2.1, Number(z.toFixed(2)))), [])

  const handleInspectZoomDelta = useCallback(
    (delta: number) => {
      setInspectZoom((prev) => clampZoom(prev + delta))
    },
    [clampZoom],
  )

  const handleScrollDelta = useCallback(
    (deltaY: number) => {
      setScrollY((prev) => clampY(prev - deltaY * 0.0055))
    },
    [clampY],
  )

  const stepRow = useCallback(
    (deltaRow: number) => {
      const nextRow = Math.max(0, Math.min(grandBookcaseConfig.rows - 1, activeRowIndex + deltaRow))
      setScrollY(clampY(rowSurfaceY(nextRow) + 0.72))
      if (selection?.type === 'shelf') selectStore(null)
    },
    [activeRowIndex, clampY, selection, selectStore],
  )

  const select = useCallback(
    (next: LibrarySelection | null) => {
      selectStore(next)
      setSearchFocused(false)
      setSectionsOpen(false)
      setWelcomeOpen(false)

      if (next?.type === 'book') {
        const placement = findBookPlacement(next.bookId, books)
        if (placement) {
          setScrollY(clampY(rowSurfaceY(placement.rowIndex) + 0.72))
        }
        inspectRotationRef.current = { ...inspectTargets.cover }
        setActiveInspectView('cover')
        setInspectZoom(1)
      } else if (next?.type === 'shelf') {
        setScrollY(shelfFocusY(next.shelfId))
      }
    },
    [books, clampY, selectStore],
  )

  // Atajos de teclado estilo videojuego (Esc, flechas arriba/abajo, W/S)
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      const typing =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')

      if (event.key === 'Escape') {
        if (form) {
          setForm(null)
        } else if (selection) {
          selectStore(null)
        } else if (sectionsOpen) {
          setSectionsOpen(false)
        } else if (searchFocused) {
          setSearchFocused(false)
        } else {
          setWelcomeOpen((prev) => !prev)
        }
        return
      }

      if (typing || welcomeOpen || form || inspecting) return
      if (event.key === 'ArrowDown' || event.key.toLowerCase() === 's') {
        event.preventDefault()
        stepRow(1)
      } else if (event.key === 'ArrowUp' || event.key.toLowerCase() === 'w') {
        event.preventDefault()
        stepRow(-1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [form, inspecting, searchFocused, sectionsOpen, selectStore, selection, stepRow, welcomeOpen])

  // Cerrar dropdown de búsqueda al hacer clic fuera
  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
        setSearchFocused(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [])

  function goToInspectView(view: InspectView) {
    inspectRotationRef.current = { ...inspectTargets[view] }
    setActiveInspectView(view)
  }

  function openAdd(shelfId: BookShelfId) {
    setForm({ mode: 'add', shelfId })
    setSectionsOpen(false)
    setWelcomeOpen(false)
  }

  function save(draft: BookDraft) {
    if (form?.mode === 'edit' && form.book) {
      updateBook(form.book.id, draft)
    } else {
      const id = addBook(draft)
      select({ type: 'book', bookId: id })
    }
    setForm(null)
  }

  const currentPair = rowPairs[activeRowIndex]
  const activeShelfIdForAdd: BookShelfId =
    selection?.type === 'shelf'
      ? selection.shelfId
      : selectedBook?.shelfId ?? currentPair?.left.id ?? 'S01'

  return (
    <div className={`story-shell story-shell--${atmosphere}`}>
      {/* Escena 3D a pantalla completa */}
      <LibraryScene
        books={books}
        selection={selection}
        atmosphere={atmosphere}
        scrollY={scrollY}
        activeRowIndex={activeRowIndex}
        inspectRotationRef={inspectRotationRef}
        inspectZoom={inspectZoom}
        onScrollDelta={handleScrollDelta}
        onInspectZoomDelta={handleInspectZoomDelta}
        onSelectBook={(book) => select({ type: 'book', bookId: book.id })}
        onSelectShelf={(shelfId) => select({ type: 'shelf', shelfId })}
        onManualRotate={() => setActiveInspectView(null)}
        interactive={!welcomeOpen && !form}
      />

      {/* Velo sutil cálido cuando inspeccionas un libro para darle total protagonismo */}
      <div className={`inspect-vignette ${inspecting ? 'inspect-vignette--active' : ''}`} />

      {/* Barra superior minimalista flotante */}
      {!welcomeOpen && (
        <header className="floating-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="glass-pill glass-pill--brand"
              onClick={() => setWelcomeOpen(true)}
              title="Menú principal (Esc)"
            >
              <span className="brand-dot" />
              <span>Mi Biblioteca</span>
            </button>

            <button
              type="button"
              className={`glass-pill ${sectionsOpen ? 'glass-pill--active' : ''}`}
              onClick={() => setSectionsOpen((prev) => !prev)}
            >
              <List size={15} />
              <span>Secciones</span>
            </button>
          </div>

          <div className="topbar-search" ref={searchBoxRef}>
            <div className={`search-pill ${searchFocused ? 'search-pill--focused' : ''}`}>
              <Search size={15} />
              <input
                type="search"
                value={query}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setSearchFocused(true)
                }}
                placeholder="Buscar libro, autor, saga o ISBN..."
                aria-label="Buscar en tu biblioteca"
              />
              {query && (
                <button
                  type="button"
                  className="search-pill__clear"
                  onClick={() => setQuery('')}
                  aria-label="Limpiar búsqueda"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {searchFocused && query.trim() && (
              <div className="search-dropdown">
                <div className="search-dropdown__meta">
                  {results.length === 0
                    ? 'Sin coincidencias'
                    : `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}`}
                </div>
                <div className="search-dropdown__list">
                  {results.slice(0, 20).map((book) => {
                    const shelf = bookShelvesById.get(book.shelfId)
                    return (
                      <button
                        key={book.id}
                        type="button"
                        className="search-dropdown__item"
                        onClick={() => select({ type: 'book', bookId: book.id })}
                      >
                        {book.cover ? (
                          <img src={book.cover} alt="" loading="lazy" />
                        ) : (
                          <span className="search-dropdown__swatch" style={{ background: book.accent }} />
                        )}
                        <div>
                          <strong>{book.title}</strong>
                          <small>
                            {book.author} · {book.shelfId} {shelf?.name}
                          </small>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="topbar-right">
            <div className="atmosphere-pills" role="group" aria-label="Ambiente natural">
              {atmosphereOptions.map((opt) => {
                const Icon = opt.icon
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`atmosphere-pill ${atmosphereMode === opt.id ? 'atmosphere-pill--active' : ''}`}
                    onClick={() => setAtmosphereMode(opt.id)}
                    title={
                      opt.id === 'auto'
                        ? `Automático según tu reloj (${clockLabel})`
                        : opt.label
                    }
                  >
                    <Icon size={14} />
                    <span>{opt.id === 'auto' ? clockLabel : opt.label}</span>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              className="glass-pill glass-pill--accent"
              onClick={() => openAdd(activeShelfIdForAdd)}
              title="Añadir un nuevo ejemplar"
            >
              <Plus size={15} />
              <span>Añadir</span>
            </button>
          </div>
        </header>
      )}

      {/* Panel desplegable de las 20 secciones (cuando el usuario abre "Secciones") */}
      {!welcomeOpen && sectionsOpen && (
        <aside className="sections-popover" aria-label="Índice de secciones">
          <div className="sections-popover__head">
            <div>
              <span className="story-eyebrow">ÍNDICE DEL LIBRERO</span>
              <h3>20 secciones · {books.length} ejemplares</h3>
            </div>
            <button type="button" className="icon-circle" onClick={() => setSectionsOpen(false)} aria-label="Cerrar">
              <X size={16} />
            </button>
          </div>
          <div className="sections-popover__list">
            {bookShelves.map((shelf) => {
              const count = books.filter((b) => b.shelfId === shelf.id).length
              const active =
                (selection?.type === 'shelf' && selection.shelfId === shelf.id) ||
                selectedBook?.shelfId === shelf.id
              return (
                <button
                  key={shelf.id}
                  type="button"
                  className={`sections-popover__row ${active ? 'sections-popover__row--active' : ''}`}
                  onClick={() => select({ type: 'shelf', shelfId: shelf.id })}
                >
                  <span className="sections-popover__code">{shelf.id}</span>
                  <span className="sections-popover__text">
                    <strong>{shelf.name}</strong>
                    <small>{shelf.subtitle}</small>
                  </span>
                  <span className="sections-popover__count">{count}</span>
                </button>
              )
            })}
          </div>
        </aside>
      )}

      {/* Elevador vertical izquierdo para subir y bajar suavemente por los 10 niveles del librero */}
      {!welcomeOpen && !inspecting && (
        <nav className="vertical-rail" aria-label="Subir y bajar por los niveles del librero">
          <button
            type="button"
            className="rail-arrow"
            onClick={() => stepRow(-1)}
            disabled={activeRowIndex === 0}
            aria-label="Subir un nivel"
            title="Subir (↑ / W)"
          >
            <ChevronUp size={16} />
          </button>

          <div className="rail-steps">
            {rowPairs.map(({ rowIndex, left, right }) => {
              const active = rowIndex === activeRowIndex
              return (
                <button
                  key={rowIndex}
                  type="button"
                  className={`rail-step ${active ? 'rail-step--active' : ''}`}
                  onClick={() => {
                    setScrollY(clampY(rowSurfaceY(rowIndex) + 0.72))
                    if (selection?.type === 'shelf') selectStore(null)
                  }}
                  title={`${left.id} ${left.name}  |  ${right.id} ${right.name}`}
                >
                  <span className="rail-step__dot" />
                  <span className="rail-step__label">
                    {left.id} · {right.id}
                  </span>
                </button>
              )
            })}
          </div>

          <button
            type="button"
            className="rail-arrow"
            onClick={() => stepRow(1)}
            disabled={activeRowIndex === grandBookcaseConfig.rows - 1}
            aria-label="Bajar un nivel"
            title="Bajar (↓ / S)"
          >
            <ChevronDown size={16} />
          </button>
        </nav>
      )}

      {/* Indicador inferior discreto mientras navegas por el librero */}
      {!welcomeOpen && !inspecting && currentPair && (
        <div className="bottom-caption">
          <div className="bottom-caption__shelves">
            <button
              type="button"
              onClick={() => select({ type: 'shelf', shelfId: currentPair.left.id })}
            >
              <b>{currentPair.left.id}</b> {currentPair.left.name}
            </button>
            <span className="bottom-caption__sep">·</span>
            <button
              type="button"
              onClick={() => select({ type: 'shelf', shelfId: currentPair.right.id })}
            >
              <b>{currentPair.right.id}</b> {currentPair.right.name}
            </button>
          </div>
          <p className="bottom-caption__hint">
            Usa la rueda del ratón o ↑ ↓ para recorrer el librero · Haz clic en cualquier libro para girarlo en 3D
          </p>
        </div>
      )}

      {/* Controles limpios de inspección 360° cuando un libro está flotando al frente */}
      {!welcomeOpen && inspecting && (
        <div className="inspect-controls">
          <button type="button" className="inspect-back" onClick={() => select(null)}>
            <ArrowLeft size={16} />
            <span>Volver al librero</span>
          </button>

          <div className="inspect-views" role="group" aria-label="Vistas del libro">
            {(Object.keys(inspectLabels) as InspectView[]).map((view) => (
              <button
                key={view}
                type="button"
                className={`inspect-view-btn ${activeInspectView === view ? 'inspect-view-btn--active' : ''}`}
                onClick={() => goToInspectView(view)}
              >
                {inspectLabels[view]}
              </button>
            ))}
          </div>

          <div className="inspect-zoom" role="group" aria-label="Tamaño del libro">
            <button
              type="button"
              className="inspect-zoom-btn"
              onClick={() => handleInspectZoomDelta(-0.18)}
              title="Hacer más pequeño"
              aria-label="Hacer más pequeño"
            >
              <Minus size={14} />
            </button>
            <button
              type="button"
              className="inspect-zoom-val"
              onClick={() => setInspectZoom(1)}
              title="Tamaño normal (100%)"
            >
              {Math.round(inspectZoom * 100)}%
            </button>
            <button
              type="button"
              className="inspect-zoom-btn"
              onClick={() => handleInspectZoomDelta(0.18)}
              title="Acercar / hacer más grande"
              aria-label="Hacer más grande"
            >
              <Plus size={14} />
            </button>
          </div>

          <span className="inspect-hint">
            <Rotate3D size={14} /> Arrastra para girar · Rueda para acercar o alejar
          </span>
        </div>
      )}

      {/* Panel lateral editorial (se desliza suavemente al elegir libro o sección) */}
      <div
        className={`story-drawer ${selection && !welcomeOpen ? 'story-drawer--open' : ''}`}
        aria-hidden={!selection || welcomeOpen}
        inert={!selection || welcomeOpen}
      >
        <LibraryDetail
          selection={selection}
          onSelect={select}
          onReset={() => select(null)}
          onEdit={(book) => setForm({ mode: 'edit', shelfId: book.shelfId, book })}
          onAdd={openAdd}
        />
      </div>

      {/* Pantalla de bienvenida cálida tipo videojuego narrativo */}
      <StartMenu
        open={welcomeOpen}
        onClose={() => setWelcomeOpen(false)}
        books={books}
        atmosphereMode={atmosphereMode}
        clockLabel={clockLabel}
        onAtmosphereModeChange={setAtmosphereMode}
        onSelect={select}
        onResetCatalog={resetCatalog}
      />

      {form && <BookForm initial={form.book} shelfId={form.shelfId} onSave={save} onCancel={() => setForm(null)} />}
    </div>
  )
}
