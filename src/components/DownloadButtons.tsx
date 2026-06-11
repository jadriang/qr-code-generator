import { useState } from 'react'
import { jsPDF } from 'jspdf'
import { createQRRawData, toBlob, blobToDataURL } from '../utils/qrExport'
import type { ContentType, StyleState, LogoState } from '../types'

type ImageExt = 'png' | 'jpeg' | 'svg'

function getFilename(contentType: ContentType): string {
  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
  return `qr-${contentType}-${ts}`
}

const MIME: Record<ImageExt, string> = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  svg: 'image/svg+xml',
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

interface DownloadButtonsProps {
  contentType: ContentType
  style: StyleState
  qrData: string
  logo: LogoState
}

export default function DownloadButtons({ contentType, style, qrData, logo }: DownloadButtonsProps) {
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const canShare =
    typeof navigator !== 'undefined' && typeof navigator.canShare === 'function'

  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key)
    setError('')
    try {
      await fn()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed')
    } finally {
      setBusy('')
    }
  }

  const getBlob = async (extension: ImageExt) => {
    const raw = await createQRRawData(style, qrData, logo, extension)
    if (!raw) throw new Error('Could not render QR code')
    return toBlob(raw, MIME[extension])
  }

  const downloadImage = (extension: ImageExt) =>
    run(extension, async () => {
      const blob = await getBlob(extension)
      saveBlob(blob, `${getFilename(contentType)}.${extension === 'jpeg' ? 'jpg' : extension}`)
    })

  const downloadPDF = () =>
    run('pdf', async () => {
      const blob = await getBlob('png')
      const dataURL = await blobToDataURL(blob)
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const pageW = pdf.internal.pageSize.getWidth()
      const pageH = pdf.internal.pageSize.getHeight()
      const imgSize = Math.min(pageW - 40, 150)
      const x = (pageW - imgSize) / 2
      const y = (pageH - imgSize) / 2 - 20
      pdf.addImage(dataURL, 'PNG', x, y, imgSize, imgSize)
      pdf.setFontSize(14)
      pdf.setTextColor(100)
      pdf.text(`QR Code — ${contentType.toUpperCase()}`, pageW / 2, y + imgSize + 15, {
        align: 'center',
      })
      pdf.save(`${getFilename(contentType)}.pdf`)
    })

  const copyImage = () =>
    run('copy', async () => {
      if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
        throw new Error('Clipboard not supported in this browser')
      }
      const blob = await getBlob('png')
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })

  const shareImage = () =>
    run('share', async () => {
      const blob = await getBlob('png')
      const file = new File([blob], `${getFilename(contentType)}.png`, { type: 'image/png' })
      if (!navigator.canShare?.({ files: [file] })) {
        throw new Error('Sharing not supported in this browser')
      }
      await navigator.share({ files: [file], title: 'QR Code' })
    })

  const label = (key: string, text: string) => (busy === key ? 'Working…' : text)

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2 justify-center">
        <button
          onClick={() => downloadImage('png')}
          disabled={!!busy}
          className="px-4 py-2 text-sm font-medium rounded-xl bg-indigo-500 text-white hover:bg-indigo-600 shadow-md shadow-indigo-500/20 transition-all hover:shadow-lg hover:shadow-indigo-500/30 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {label('png', 'PNG')}
        </button>
        <button
          onClick={() => downloadImage('jpeg')}
          disabled={!!busy}
          className="px-4 py-2 text-sm font-medium rounded-xl bg-gray-700 dark:bg-gray-300 text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-200 shadow-md transition-all hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {label('jpeg', 'JPG')}
        </button>
        <button
          onClick={() => downloadImage('svg')}
          disabled={!!busy}
          className="px-4 py-2 text-sm font-medium rounded-xl bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 hover:bg-gray-900 dark:hover:bg-gray-100 shadow-md transition-all hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {label('svg', 'SVG')}
        </button>
        <button
          onClick={downloadPDF}
          disabled={!!busy}
          className="px-4 py-2 text-sm font-medium rounded-xl border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-indigo-400 dark:hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {label('pdf', 'PDF')}
        </button>
      </div>

      <div className="flex flex-wrap gap-2 justify-center">
        <button
          onClick={copyImage}
          disabled={!!busy}
          className="px-3 py-1.5 text-sm font-medium rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {copied ? 'Copied!' : label('copy', 'Copy image')}
        </button>
        {canShare && (
          <button
            onClick={shareImage}
            disabled={!!busy}
            className="px-3 py-1.5 text-sm font-medium rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {label('share', 'Share')}
          </button>
        )}
      </div>

      {error && (
        <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg text-center">
          {error}
        </div>
      )}
    </div>
  )
}
