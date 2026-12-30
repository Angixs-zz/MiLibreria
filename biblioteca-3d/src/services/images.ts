const MAX_IMAGE_EDGE = 900

async function loadImage(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if ('createImageBitmap' in window) {
    try {
      return await createImageBitmap(file)
    } catch {
      // Fallback a etiqueta img
    }
  }
  const url = URL.createObjectURL(file)
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => reject(new Error('No se pudo leer la imagen.'))
      image.src = url
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function imageFileToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('El archivo debe ser una imagen.')
  const source = await loadImage(file)
  const sourceWidth = source instanceof HTMLImageElement ? source.naturalWidth : source.width
  const sourceHeight = source instanceof HTMLImageElement ? source.naturalHeight : source.height
  if (!sourceWidth || !sourceHeight) throw new Error('La imagen no tiene dimensiones válidas.')
  const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(sourceWidth, sourceHeight))
  const width = Math.max(1, Math.round(sourceWidth * scale))
  const height = Math.max(1, Math.round(sourceHeight * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('El navegador no pudo procesar la imagen.')
  context.fillStyle = '#f4efe4'
  context.fillRect(0, 0, width, height)
  context.drawImage(source, 0, 0, width, height)
  if (source instanceof ImageBitmap) source.close()
  return canvas.toDataURL('image/jpeg', 0.82)
}
