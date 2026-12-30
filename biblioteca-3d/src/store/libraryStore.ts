import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { initialBooks } from '../data/initialBooks'
import type { BookDraft, LibraryBook, LibrarySelection } from '../types/library'

interface LibraryState {
  books: LibraryBook[]
  selection: LibrarySelection | null
  select: (selection: LibrarySelection | null) => void
  addBook: (draft: BookDraft) => string
  updateBook: (id: string, patch: Partial<BookDraft>) => void
  deleteBook: (id: string) => void
  resetCatalog: () => void
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set) => ({
      books: initialBooks,
      selection: null,
      select: (selection) => set({ selection }),
      addBook: (draft) => {
        const id = `LIB-USR-${Date.now().toString(36).toUpperCase()}`
        const codigoCatalogo = draft.codigoCatalogo?.trim() || id
        set((state) => ({
          books: [...state.books, { ...draft, codigoCatalogo, id, createdAt: Date.now() }],
        }))
        return id
      },
      updateBook: (id, patch) => set((state) => ({
        books: state.books.map((book) => (book.id === id ? { ...book, ...patch, id } : book)),
      })),
      deleteBook: (id) => set((state) => ({
        books: state.books.filter((book) => book.id !== id),
        selection: state.selection?.type === 'book' && state.selection.bookId === id ? null : state.selection,
      })),
      resetCatalog: () => set({ books: initialBooks, selection: null }),
    }),
    {
      name: 'biblioteca3d-catalog-v1',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ books: state.books }),
    },
  ),
)
