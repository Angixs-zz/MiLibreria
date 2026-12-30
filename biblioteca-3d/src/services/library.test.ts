import { describe, expect, it } from 'vitest'
import { bookShelves, initialBooks } from '../data/initialBooks'
import {
  allBookLayouts,
  colCenterX,
  grandBookcaseConfig,
  layoutShelf,
} from '../models/bookcaseConfig'
import { searchBooks } from './library'

describe('Biblioteca 3D — Un solo librero grande (20 secciones)', () => {
  it('loads all 177 books across 20 sections (10 rows x 2 columns)', () => {
    expect(initialBooks).toHaveLength(177)
    expect(bookShelves).toHaveLength(20)
  })

  it('places all 177 books inside their shelf bays without overflowing or hiding any book', () => {
    const { placements, decors } = allBookLayouts(initialBooks)
    expect(placements).toHaveLength(177)
    expect(decors.length).toBeGreaterThan(5)

    for (const shelf of bookShelves) {
      const { placements: shelfPlacements } = layoutShelf(initialBooks, shelf.id)
      const center = colCenterX(shelf.colIndex)
      const halfBay = grandBookcaseConfig.bayWidth / 2
      for (const p of shelfPlacements) {
        expect(p.x - p.thickness / 2).toBeGreaterThanOrEqual(center - halfBay)
        expect(p.x + p.thickness / 2).toBeLessThanOrEqual(center + halfBay)
      }
    }
  })

  it('searches accent-insensitively across title, author, collection, ISBN and section', () => {
    expect(searchBooks(initialBooks, 'orwell').length).toBeGreaterThanOrEqual(2)
    expect(searchBooks(initialBooks, '9786070764004')[0]?.title).toBe('Fahrenheit 451')
    expect(searchBooks(initialBooks, 'LIB-072')[0]?.title).toBe('Un mundo feliz')
    expect(searchBooks(initialBooks, 'winnie').length).toBe(12)
  })
})
