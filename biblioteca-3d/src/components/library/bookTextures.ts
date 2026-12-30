import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import type { LibraryBook } from '../../types/library'

export interface BookTextureSet {
  cover: THREE.Texture | null
  back: THREE.Texture | null
  spine: THREE.Texture
  pages: THREE.Texture
  accent: string
}

const imageTextureCache = new Map<string, THREE.Texture>()
const imageTexturePromises = new Map<string, Promise<THREE.Texture | null>>()
const spineTextureCache = new Map<string, THREE.CanvasTexture>()
const sharedLoader = new THREE.TextureLoader()
let sharedPagesTexture: THREE.Texture | null = null
let sharedPlaceholderTexture: THREE.DataTexture | null = null

export function getPlaceholderTexture(): THREE.DataTexture {
  if (sharedPlaceholderTexture) return sharedPlaceholderTexture
  const data = new Uint8Array([255, 255, 255, 255])
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  sharedPlaceholderTexture = tex
  return tex
}

function shade(hex: string, amount: number) {
  const clean = /^#[0-9a-f]{6}$/i.test(hex) ? hex.slice(1) : '5c5248'
  const channels = [0, 2, 4].map((offset) => parseInt(clean.slice(offset, offset + 2), 16))
  const adjusted = channels.map((ch) => Math.max(0, Math.min(255, Math.round(ch + 255 * amount))))
  return `#${adjusted.map((ch) => ch.toString(16).padStart(2, '0')).join('')}`
}

function canvasOf(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('No se pudo inicializar el canvas 2D para texturas.')
  return { canvas, context }
}

function textureOf(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function wrapLines(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (context.measureText(candidate).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  }
  if (line) lines.push(line)
  return lines
}

function loadCachedTexture(url: string): Promise<THREE.Texture | null> {
  const existing = imageTextureCache.get(url)
  if (existing) return Promise.resolve(existing)
  const pending = imageTexturePromises.get(url)
  if (pending) return pending

  const promise = new Promise<THREE.Texture | null>((resolve) => {
    sharedLoader.load(
      url,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace
        texture.anisotropy = 8
        texture.minFilter = THREE.LinearMipmapLinearFilter
        texture.magFilter = THREE.LinearFilter
        texture.needsUpdate = true
        imageTextureCache.set(url, texture)
        imageTexturePromises.delete(url)
        resolve(texture)
      },
      undefined,
      () => {
        imageTexturePromises.delete(url)
        resolve(null)
      },
    )
  })
  imageTexturePromises.set(url, promise)
  return promise
}

function getPagesTexture() {
  if (sharedPagesTexture) return sharedPagesTexture
  const { canvas, context } = canvasOf(256, 256)
  const gradient = context.createLinearGradient(0, 0, 256, 0)
  gradient.addColorStop(0, '#d8cdb8')
  gradient.addColorStop(0.5, '#f0e8d7')
  gradient.addColorStop(1, '#d5cab3')
  context.fillStyle = gradient
  context.fillRect(0, 0, 256, 256)
  for (let index = 0; index < 180; index += 1) {
    const y = (index * 53) % 256
    const alpha = 0.08 + ((index * 29) % 18) / 100
    context.strokeStyle = `rgba(102,86,62,${alpha.toFixed(2)})`
    context.lineWidth = 1
    context.beginPath()
    context.moveTo(0, y + 0.5)
    context.lineTo(256, y + 0.5)
    context.stroke()
  }
  sharedPagesTexture = textureOf(canvas)
  return sharedPagesTexture
}

function getSpineTexture(book: LibraryBook): THREE.CanvasTexture {
  const key = `${book.id}|${book.accent}|${book.title}|${book.author}|${book.codigoCatalogo}`
  const cached = spineTextureCache.get(key)
  if (cached) return cached

  const { canvas, context } = canvasOf(96, 480)
  const gradient = context.createLinearGradient(0, 0, 96, 480)
  gradient.addColorStop(0, shade(book.accent, 0.09))
  gradient.addColorStop(0.55, book.accent)
  gradient.addColorStop(1, shade(book.accent, -0.35))
  context.fillStyle = gradient
  context.fillRect(0, 0, 96, 480)

  // Subtle decorative spine bands (classic bookbinding detail)
  context.fillStyle = 'rgba(255,244,220,0.22)'
  context.fillRect(8, 22, 80, 3)
  context.fillRect(8, 452, 80, 3)

  context.strokeStyle = 'rgba(255,255,255,0.24)'
  context.lineWidth = 1
  context.beginPath()
  context.moveTo(7, 0)
  context.lineTo(7, 480)
  context.moveTo(89, 0)
  context.lineTo(89, 480)
  context.stroke()

  context.save()
  context.translate(48, 228)
  context.rotate(-Math.PI / 2)
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillStyle = '#fbf5e8'

  const shortTitle = book.title.length > 42 ? `${book.title.slice(0, 39)}…` : book.title
  let fontSize = 26
  let lines: string[] = []
  do {
    context.font = `700 ${fontSize}px Georgia, serif`
    lines = wrapLines(context, shortTitle, 320)
    fontSize -= 2
  } while (lines.length > 2 && fontSize > 16)

  const lineHeight = fontSize * 1.18
  lines.slice(0, 2).forEach((line, idx) => {
    const count = Math.min(2, lines.length)
    context.fillText(line, 0, (idx - (count - 1) / 2) * lineHeight)
  })
  context.restore()

  // Small catalog code at bottom of spine
  context.fillStyle = 'rgba(255,244,220,0.72)'
  context.font = '700 11px "DM Sans", sans-serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(book.codigoCatalogo.replace('LIB-', ''), 48, 434)

  const tex = textureOf(canvas)
  spineTextureCache.set(key, tex)
  return tex
}

function makeFallbackCover(book: LibraryBook, isBack: boolean): THREE.CanvasTexture {
  const { canvas, context } = canvasOf(420, 600)
  const gradient = context.createLinearGradient(0, 0, 420, 600)
  gradient.addColorStop(0, shade(book.accent, isBack ? -0.18 : 0.1))
  gradient.addColorStop(1, shade(book.accent, isBack ? -0.52 : -0.4))
  context.fillStyle = gradient
  context.fillRect(0, 0, 420, 600)

  context.strokeStyle = 'rgba(255,255,255,0.35)'
  context.lineWidth = 2
  context.strokeRect(24, 24, 372, 552)

  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillStyle = '#fbf5e8'

  if (!isBack) {
    context.font = '700 32px Georgia, serif'
    const lines = wrapLines(context, book.title, 320).slice(0, 5)
    const startY = 260 - ((lines.length - 1) * 40) / 2
    lines.forEach((line, i) => context.fillText(line, 210, startY + i * 40))
    context.fillStyle = 'rgba(255,255,255,0.82)'
    context.font = '600 18px "DM Sans", sans-serif'
    context.fillText((book.author || 'Sin autor').slice(0, 34), 210, 465)
  } else {
    context.font = '600 13px "DM Sans", sans-serif'
    context.fillStyle = 'rgba(255,255,255,0.68)'
    context.fillText('CONTRAPORTADA', 210, 64)
    context.font = '400 17px "DM Sans", sans-serif'
    context.fillStyle = 'rgba(255,255,255,0.85)'
    const lines = wrapLines(context, book.description || book.title, 320).slice(0, 12)
    lines.forEach((line, i) => context.fillText(line, 210, 150 + i * 26))
  }
  return textureOf(canvas)
}

export function useBookTextures(book: LibraryBook, loadFaces: boolean): BookTextureSet {
  const spineGenerated = useMemo(
    () => getSpineTexture(book),
    [book.id, book.accent, book.title, book.author, book.codigoCatalogo],
  )

  const [faces, setFaces] = useState<{
    cover: THREE.Texture | null
    back: THREE.Texture | null
    spine: THREE.Texture | null
    pages: THREE.Texture | null
  }>(() => ({
    cover: book.cover ? imageTextureCache.get(book.cover) ?? null : null,
    back: book.backCover ? imageTextureCache.get(book.backCover) ?? null : null,
    spine: book.spine ? imageTextureCache.get(book.spine) ?? null : null,
    pages: book.pages ? imageTextureCache.get(book.pages) ?? null : null,
  }))

  // Procedural fallback only if loadFaces is true AND the book has no image URL
  const fallback = useMemo(() => {
    if (!loadFaces) return { cover: null, back: null }
    return {
      cover: book.cover ? null : makeFallbackCover(book, false),
      back: book.backCover ? null : makeFallbackCover(book, true),
    }
  }, [loadFaces, book.cover, book.backCover, book.accent, book.title, book.author, book.description])

  useEffect(() => () => {
    fallback.cover?.dispose()
    fallback.back?.dispose()
  }, [fallback])

  useEffect(() => {
    if (!loadFaces) return
    let active = true
    const urls = [book.cover, book.backCover, book.spine, book.pages]
    Promise.all(urls.map((url) => (url ? loadCachedTexture(url) : Promise.resolve(null)))).then(
      ([cover, back, spine, pages]) => {
        if (!active) return
        setFaces({ cover, back, spine, pages })
      },
    )
    return () => {
      active = false
    }
  }, [loadFaces, book.cover, book.backCover, book.spine, book.pages])

  return {
    cover: faces.cover ?? fallback.cover,
    back: faces.back ?? fallback.back,
    spine: faces.spine ?? spineGenerated,
    pages: faces.pages ?? getPagesTexture(),
    accent: book.accent,
  }
}
