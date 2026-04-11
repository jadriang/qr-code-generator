import { jsPDF } from 'jspdf'
import QRCodeStyling from 'qr-code-styling'
import { buildQROptions } from '../utils/qrExport'

function getFilename(contentType) {
  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
  return `qr-${contentType}-${ts}`
}

export default function DownloadButtons({ qrRef, contentType, style, qrData, logo }) {
  const downloadWithFullSize = async (extension) => {
    // Create a separate QR instance at full export size (don't touch the preview)
    const options = buildQROptions(style, qrData, logo)
    const exportQR = new QRCodeStyling(options)

    // Give the offscreen instance time to render
    await new Promise((r) => setTimeout(r, 200))

    const filename = getFilename(contentType)

    if (extension === 'pdf') {
      const blob = await exportQR.getRawData('png')
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const img = new Image()
      img.onload = () => {
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
        const pageW = pdf.internal.pageSize.getWidth()
        const pageH = pdf.internal.pageSize.getHeight()
        const imgSize = Math.min(pageW - 40, 150)
        const x = (pageW - imgSize) / 2
        const y = (pageH - imgSize) / 2 - 20
        pdf.addImage(url, 'PNG', x, y, imgSize, imgSize)
        pdf.setFontSize(14)
        pdf.setTextColor(100)
        pdf.text(`QR Code — ${contentType.toUpperCase()}`, pageW / 2, y + imgSize + 15, { align: 'center' })
        pdf.save(`${filename}.pdf`)
        URL.revokeObjectURL(url)
      }
      img.src = url
    } else {
      exportQR.download({ name: filename, extension })
    }
  }

  return (
    <div className="flex flex-wrap gap-2 justify-center">
      <button
        onClick={() => downloadWithFullSize('png')}
        className="px-4 py-2 text-sm font-medium rounded-xl bg-indigo-500 text-white hover:bg-indigo-600 shadow-md shadow-indigo-500/20 transition-all hover:shadow-lg hover:shadow-indigo-500/30 active:scale-95"
      >
        Download PNG
      </button>
      <button
        onClick={() => downloadWithFullSize('svg')}
        className="px-4 py-2 text-sm font-medium rounded-xl bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 hover:bg-gray-900 dark:hover:bg-gray-100 shadow-md transition-all hover:shadow-lg active:scale-95"
      >
        Download SVG
      </button>
      <button
        onClick={() => downloadWithFullSize('pdf')}
        className="px-4 py-2 text-sm font-medium rounded-xl border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-indigo-400 dark:hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all active:scale-95"
      >
        Download PDF
      </button>
    </div>
  )
}
