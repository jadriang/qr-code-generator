import QRCodeStyling from 'qr-code-styling'

export function buildQROptions(style, qrData, logo, { size } = {}) {
  const fullSize = size ?? style.size
  const colorOptions =
    style.colorType === 'gradient'
      ? {
          gradient: {
            type: 'linear',
            rotation: (style.gradientAngle * Math.PI) / 180,
            colorStops: [
              { offset: 0, color: style.gradientColor1 },
              { offset: 1, color: style.gradientColor2 },
            ],
          },
        }
      : { color: style.fgColor }

  const imageOptions =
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
    dotsOptions: { type: style.dotsType, ...colorOptions },
    cornersSquareOptions: { type: style.cornersSquareType, ...colorOptions },
    cornersDotOptions: { type: style.cornersDotType, ...colorOptions },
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
export async function createQRRawData(style, qrData, logo, extension = 'png') {
  const qr = new QRCodeStyling(buildQROptions(style, qrData, logo))
  return qr.getRawData(extension)
}

// Backwards-compatible helper used by bulk export (PNG blobs).
export function createQRBlob(style, qrData, logo) {
  return createQRRawData(style, qrData, logo, 'png')
}

// Normalize getRawData output (Blob in browsers) to a Blob.
export function toBlob(rawData, type) {
  if (rawData instanceof Blob) return rawData
  return new Blob([rawData], { type })
}

export function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}
