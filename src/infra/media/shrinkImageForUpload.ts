/**
 * @fileType utility
 * @domain media
 * @pattern client-upload
 * @ai-summary Re-encode a large photo as a ≤2048px JPEG before it is POSTed to `/api/media`, so it fits Vercel's 4.5 MB request-body limit.
 */
import { logger } from '@/infra/utils/logger'

/**
 * `/api/media` runs as a Vercel function, and Vercel rejects any request body
 * over 4.5 MB with a 413 before our code runs. iPad and phone photos (12 MP,
 * which Safari converts from HEIC to JPEG on upload) are often 3–6 MB, so
 * they are shrunk first. Smaller images and PDFs go up untouched.
 */
const PASSTHROUGH_MAX_BYTES = 3.5 * 1024 * 1024
/** Still sharp enough to read handwriting and to cut a single exercise from. */
const MAX_EDGE_PX = 2048
const JPEG_QUALITY = 0.85

export async function shrinkImageForUpload(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.size <= PASSTHROUGH_MAX_BYTES) return file
  try {
    const shrunk = await reencodeAsJpeg(file)
    return shrunk.size < file.size ? shrunk : file
  } catch (err) {
    // e.g. HEIC from the Files app outside Safari: send the original and let
    // the upload succeed or fail on its own.
    logger.warn({ err, type: file.type, size: file.size }, 'Could not shrink image before upload')
    return file
  }
}

async function reencodeAsJpeg(file: File): Promise<File> {
  const url = URL.createObjectURL(file)
  try {
    // An <img> (unlike createImageBitmap on older Safari) applies the photo's
    // EXIF orientation, so an iPad shot taken sideways stays upright.
    const image = new Image()
    image.src = url
    await image.decode()

    const scale = Math.min(1, MAX_EDGE_PX / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.naturalWidth * scale)
    canvas.height = Math.round(image.naturalHeight * scale)
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('canvas 2d context unavailable')
    // JPEG has no alpha; transparent PNG areas would otherwise turn black.
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY),
    )
    if (!blob) throw new Error('JPEG encode failed')
    const name = `${file.name.replace(/\.[^.]+$/, '') || 'photo'}.jpg`
    return new File([blob], name, { type: 'image/jpeg' })
  } finally {
    URL.revokeObjectURL(url)
  }
}
