import { useEffect, useRef } from 'react'
import QRCodeStyling from 'qr-code-styling'
import { buildQROptions } from '../utils/qrExport'
import type { StyleState, LogoState } from '../types'

const PREVIEW_SIZE = 300

interface QRPreviewProps {
  qrData: string
  style: StyleState
  logo: LogoState
  warnings?: string[]
}

export default function QRPreview({ qrData, style, logo, warnings = [] }: QRPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const qrInstance = useRef<QRCodeStyling | null>(null)

  // Initialize QR instance once and mount it.
  useEffect(() => {
    qrInstance.current = new QRCodeStyling(
      buildQROptions(style, qrData, logo, { size: PREVIEW_SIZE })
    )
    const container = containerRef.current
    if (container) {
      container.innerHTML = ''
      qrInstance.current.append(container)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Update QR when data/style/logo changes.
  useEffect(() => {
    if (!qrInstance.current) return
    qrInstance.current.update(buildQROptions(style, qrData, logo, { size: PREVIEW_SIZE }))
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
      {warnings.map((w) => (
        <div
          key={w}
          className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-sm bg-amber-50 dark:bg-amber-900/20 px-3 py-1.5 rounded-lg"
        >
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {w}
        </div>
      ))}
    </div>
  )
}
