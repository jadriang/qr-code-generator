import QRCodeStyling from 'qr-code-styling'
import type {
  Options,
  FileExtension,
  DotType,
  CornerSquareType,
  CornerDotType,
} from 'qr-code-styling'
import type { StyleState, LogoState } from '../types'

export function buildQROptions(
  style: StyleState,
  qrData: string,
  logo: LogoState,
  { size }: { size?: number } = {}
): Options {
  const fullSize = size ?? style.size
  const colorOptions =
    style.colorType === 'gradient'
      ? {
          gradient: {
            type: 'linear' as const,
            rotation: (style.gradientAngle * Math.PI) / 180,
            colorStops: [
              { offset: 0, color: style.gradientColor1 },
              { offset: 1, color: style.gradientColor2 },
            ],
          },
        }
      : { color: style.fgColor }

  const imageOptions: Partial<Options> =
    logo.image && !logo.hidden
      ? {
          image: logo.image,
          imageOptions: {
            crossOrigin: 'anonymous',
            margin: logo.margin,
            imageSize: logo.size / 100,
            hideBackgroundDots: true,
          },
        }
      : {}

  return {
    width: fullSize,
    height: fullSize,
    data: qrData || 'https://example.com',
    margin: style.margin,
    dotsOptions: { type: style.dotsType as DotType, ...colorOptions },
    cornersSquareOptions: { type: style.cornersSquareType as CornerSquareType, ...colorOptions },
    cornersDotOptions: { type: style.cornersDotType as CornerDotType, ...colorOptions },
    backgroundOptions: style.bgTransparent
      ? { color: 'transparent' }
      : { color: style.bgColor },
    qrOptions: {
      errorCorrectionLevel: logo.image && !logo.hidden ? 'H' : 'M',
    },
    ...imageOptions,
  }
}

// Render the QR to raw image data. getRawData() resolves once the QR (and any
// logo image) has finished drawing, so no arbitrary timeout is needed.
export async function createQRRawData(
  style: StyleState,
  qrData: string,
  logo: LogoState,
  extension: FileExtension = 'png'
): Promise<Blob | null> {
  const qr = new QRCodeStyling(buildQROptions(style, qrData, logo))
  const raw = await qr.getRawData(extension)
  return raw as Blob | null
}

// Backwards-compatible helper used by bulk export (PNG blobs).
export function createQRBlob(style: StyleState, qrData: string, logo: LogoState) {
  return createQRRawData(style, qrData, logo, 'png')
}

// Normalize getRawData output (Blob in browsers) to a Blob.
export function toBlob(rawData: Blob | BlobPart, type: string): Blob {
  if (rawData instanceof Blob) return rawData
  return new Blob([rawData], { type })
}

export function blobToDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}
