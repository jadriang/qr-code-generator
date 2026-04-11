import { useEffect, useRef } from 'react'
import QRCodeStyling from 'qr-code-styling'

export default function QRPreview({ qrData, style, logo, qrRef }) {
  const containerRef = useRef(null)
  const qrInstance = useRef(null)

  // Initialize QR instance once
  useEffect(() => {
    qrInstance.current = new QRCodeStyling({
      width: 300,
      height: 300,
      data: 'https://example.com',
      dotsOptions: { type: 'square', color: '#000000' },
      backgroundOptions: { color: '#ffffff' },
      qrOptions: { errorCorrectionLevel: 'H' },
    })
    if (containerRef.current) {
      containerRef.current.innerHTML = ''
      qrInstance.current.append(containerRef.current)
    }
    qrRef.current = qrInstance.current
  }, [])

  // Update QR when data/style/logo changes
  useEffect(() => {
    if (!qrInstance.current) return

    const previewSize = 300
    const colorOptions =
      style.colorType === 'gradient'
        ? {
            color: undefined,
            gradient: {
              type: 'linear',
              rotation: (style.gradientAngle * Math.PI) / 180,
              colorStops: [
                { offset: 0, color: style.gradientColor1 },
                { offset: 1, color: style.gradientColor2 },
              ],
            },
          }
        : { color: style.fgColor, gradient: undefined }

    const dotsOptions = { type: style.dotsType, ...colorOptions }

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
        : { image: undefined }

    qrInstance.current.update({
      width: previewSize,
      height: previewSize,
      data: qrData || 'https://example.com',
      margin: style.margin,
      dotsOptions,
      cornersSquareOptions: { type: style.cornersSquareType, ...colorOptions },
      cornersDotOptions: { type: style.cornersDotType, ...colorOptions },
      backgroundOptions: style.bgTransparent
        ? { color: 'transparent' }
        : { color: style.bgColor },
      qrOptions: {
        errorCorrectionLevel: logo.image && !logo.hidden ? 'H' : 'M',
      },
      ...imageOptions,
    })
  }, [qrData, style, logo])

  const logoTooBig = logo.image && !logo.hidden && logo.size > 20

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className="rounded-2xl bg-gray-100 dark:bg-gray-800 shadow-lg p-6 inline-flex items-center justify-center"
        style={{ minWidth: 332, minHeight: 332 }}
      >
        <div ref={containerRef} />
      </div>
      {logoTooBig && (
        <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-sm bg-amber-50 dark:bg-amber-900/20 px-3 py-1.5 rounded-lg">
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Logo is large — scan reliability may decrease
        </div>
      )}
    </div>
  )
}
