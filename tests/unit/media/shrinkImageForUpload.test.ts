// @vitest-environment jsdom
import { shrinkImageForUpload } from '@/infra/media/shrinkImageForUpload'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const MB = 1024 * 1024

function fileOfSize(bytes: number, name: string, type: string): File {
  return new File([new Uint8Array(bytes)], name, { type })
}

/** jsdom has no image decoding or canvas; stand in for both. */
function stubBrowserImaging({
  width,
  height,
  decodes = true,
  jpegBytes = 600_000,
}: {
  width: number
  height: number
  decodes?: boolean
  jpegBytes?: number
}) {
  const drawImage = vi.fn()
  vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(width)
  vi.spyOn(HTMLImageElement.prototype, 'naturalHeight', 'get').mockReturnValue(height)
  HTMLImageElement.prototype.decode = decodes
    ? () => Promise.resolve()
    : () => Promise.reject(new Error('EncodingError'))
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    fillRect: vi.fn(),
    drawImage,
    fillStyle: '',
  } as unknown as CanvasRenderingContext2D)
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (cb, type) {
    cb(new Blob([new Uint8Array(jpegBytes)], { type }))
  })
  return { drawImage }
}

describe('shrinkImageForUpload', () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:test')
    URL.revokeObjectURL = vi.fn()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('leaves PDFs untouched, however large', async () => {
    const pdf = fileOfSize(8 * MB, 'worksheet.pdf', 'application/pdf')
    expect(await shrinkImageForUpload(pdf)).toBe(pdf)
  })

  it('leaves small images untouched', async () => {
    const photo = fileOfSize(1 * MB, 'shot.png', 'image/png')
    expect(await shrinkImageForUpload(photo)).toBe(photo)
  })

  it('re-encodes a large photo as a JPEG no wider than 2048px', async () => {
    const { drawImage } = stubBrowserImaging({ width: 4032, height: 3024 })
    const photo = fileOfSize(5 * MB, 'IMG_0412.jpeg', 'image/jpeg')

    const out = await shrinkImageForUpload(photo)

    expect(out).not.toBe(photo)
    expect(out.type).toBe('image/jpeg')
    expect(out.name).toBe('IMG_0412.jpg')
    expect(out.size).toBeLessThan(photo.size)
    const canvas = vi.mocked(HTMLCanvasElement.prototype.toBlob).mock
      .contexts[0] as HTMLCanvasElement
    expect(canvas.width).toBe(2048)
    expect(canvas.height).toBe(1536)
    expect(drawImage).toHaveBeenCalledWith(expect.any(HTMLImageElement), 0, 0, 2048, 1536)
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test')
  })

  it('sends the original when the browser cannot decode it', async () => {
    stubBrowserImaging({ width: 4032, height: 3024, decodes: false })
    const photo = fileOfSize(5 * MB, 'IMG_0412.HEIC', 'image/heic')
    expect(await shrinkImageForUpload(photo)).toBe(photo)
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test')
  })

  it('keeps the original if re-encoding would not make it smaller', async () => {
    stubBrowserImaging({ width: 1200, height: 900, jpegBytes: 6 * MB })
    const photo = fileOfSize(5 * MB, 'scan.png', 'image/png')
    expect(await shrinkImageForUpload(photo)).toBe(photo)
  })
})
