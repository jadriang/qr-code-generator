import QRCodeStyling from 'qr-code-styling'

export function buildQROptions(style, qrData, logo) {
  const fullSize = style.size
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

export async function createQRBlob(style, qrData, logo) {
  const options = buildQROptions(style, qrData, logo)
  const qr = new QRCodeStyling(options)
  await new Promise((r) => setTimeout(r, 150))
  return qr.getRawData('png')
}
