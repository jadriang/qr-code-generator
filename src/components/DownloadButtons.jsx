import { useState } from 'react'
import { jsPDF } from 'jspdf'
import QRCodeStyling from 'qr-code-styling'
import { buildQROptions } from '../utils/qrExport'

function getFilename(contentType) {
  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
  return `qr-${contentType}-${ts}`
}

export default function DownloadButtons({ qrRef, contentType, style, qrData, logo }) {
  const [loading, setLoading] = useState(null) // 'png' | 'svg' | 'pdf' | null

  const downloadWithFullSize = async (extension) => {
    if (loading) return
    setLoading(extension)
    try {
      const options = buildQROptions(style, qrData, logo)
      const exportQR = new QRCodeStyling(options)
      await new Promise((r) => setTimeout(r, 200))
      const filename = getFilename(contentType)

      if (extension === 'pdf') {
        const blob = await exportQR.getRawData('png')
        if (!blob) return
        const url = URL.createObjectURL(blob)
        await new Promise((resolve, reject) => {
          const img = new Image()
          img.onload = () => {
            try {
              const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
              const pageW = pdf.internal.pageSize.getWidth()
              const pageH = pdf.internal.pageSize.getHeight()
              const imgSize = Math.min(pageW - 40, 150)
              const x = (pageW - imgSize) / 2
              const y = (pageH - imgSize) / 2 - 20
              pdf.addImage(img, 'PNG', x, y, imgSize, imgSize)
              pdf.setFontSize(14)
              pdf.setTextColor(100)
              pdf.text(`QR Code — ${contentType.toUpperCase()}`, pageW / 2, y + imgSize + 15, { align: 'center' })
              pdf.save(`${filename}.pdf`)
              resolve()
            } catch (err) {
              reject(err)
            } finally {
              URL.revokeObjectURL(url)
            }
          }
          img.onerror = () => {
            URL.revokeObjectURL(url)
            reject(new Error('Failed to render QR image for PDF export'))
          }
          img.src = url
        })
      } else {
        exportQR.download({ name: filename, extension })
      }
    } catch (err) {
      console.error('QR download failed:', err)
    } finally {
      setLoading(null)
    }
  }

  const base = 'px-4 py-2 text-sm font-medium rounded-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100'

  return (
    <div className="flex flex-wrap gap-2 justify-center">
      <button
        onClick={() => downloadWithFullSize('png')}
        disabled={!!loading}
        className={`${base} bg-indigo-500 text-white hover:bg-indigo-600 shadow-md shadow-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/30`}
      >
        {loading === 'png' ? 'Generating…' : 'Download PNG'}
      </button>
      <button
        onClick={() => downloadWithFullSize('svg')}
        disabled={!!loading}
        className={`${base} bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 hover:bg-gray-900 dark:hover:bg-gray-100 shadow-md hover:shadow-lg`}
      >
        {loading === 'svg' ? 'Generating…' : 'Download SVG'}
      </button>
      <button
        onClick={() => downloadWithFullSize('pdf')}
        disabled={!!loading}
        className={`${base} border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-indigo-400 dark:hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400`}
      >
        {loading === 'pdf' ? 'Generating…' : 'Download PDF'}
      </button>
    </div>
  )
}
