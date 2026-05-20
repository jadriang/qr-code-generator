import { useState, useRef } from 'react'
import JSZip from 'jszip'
import { generateQRString } from '../utils/qrContentGenerators'
import { generateSampleCSV, parseCSV, getCSVFields, sanitizeFilename } from '../utils/csvHelpers'
import { createQRBlob } from '../utils/qrExport'

export default function BulkImport({ contentType, style, logo }) {
  const [rows, setRows] = useState([])
  const [headers, setHeaders] = useState([])
  const [error, setError] = useState('')
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  const fileRef = useRef(null)
  const cancelRef = useRef(false)

  const expectedFields = getCSVFields(contentType)

  const downloadSample = () => {
    const csv = generateSampleCSV(contentType)
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `qr-${contentType}-sample.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')

    const reader = new FileReader()
    reader.onload = (evt) => {
      const { headers: h, rows: r } = parseCSV(evt.target.result)
      if (r.length === 0) {
        setError('CSV has no data rows.')
        return
      }
      if (!h.includes('identifier')) {
        setError('CSV must include an "identifier" column for filenames.')
        return
      }
      const contentFields = expectedFields.filter((f) => f !== 'identifier')
      const matched = contentFields.filter((f) => h.includes(f))
      if (matched.length === 0) {
        setError(`CSV headers don't match "${contentType}" fields. Expected: ${expectedFields.join(', ')}`)
        return
      }
      setHeaders(h)
      setRows(r)
    }
    reader.readAsText(file)
  }

  const clearImport = () => {
    setRows([])
    setHeaders([])
    setError('')
    setProgress({ done: 0, total: 0 })
    if (fileRef.current) fileRef.current.value = ''
  }

  const cancelGeneration = () => {
    cancelRef.current = true
  }

  const generateZip = async () => {
    setGenerating(true)
    cancelRef.current = false
    setProgress({ done: 0, total: rows.length })

    try {
      const zip = new JSZip()

      for (let i = 0; i < rows.length; i++) {
        if (cancelRef.current) {
          setError('Generation cancelled.')
          break
        }

        const row = rows[i]
        const contentData = {}
        for (const field of expectedFields) {
          if (field === 'identifier') continue
          contentData[field] = row[field] ?? ''
        }

        const qrData = generateQRString(contentType, contentData)
        const blob = await createQRBlob(style, qrData, logo)
        if (blob) {
          const filename = sanitizeFilename(row.identifier || `qr-${i + 1}`)
          zip.file(`${filename}.png`, blob)
        }
        setProgress({ done: i + 1, total: rows.length })

        // Yield to the browser between iterations so the UI stays responsive.
        await new Promise((r) => requestAnimationFrame(r))
      }

      if (!cancelRef.current) {
        const zipBlob = await zip.generateAsync({ type: 'blob' })
        const url = URL.createObjectURL(zipBlob)
        const a = document.createElement('a')
        a.href = url
        a.download = `qr-${contentType}-bulk.zip`
        a.click()
        URL.revokeObjectURL(url)
      }
    } catch (err) {
      setError(`Generation failed: ${err.message}`)
    } finally {
      setGenerating(false)
      cancelRef.current = false
    }
  }

  return (
    <div className="space-y-4">
      {/* Instructions + sample download */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={downloadSample}
          className="px-3 py-1.5 text-sm font-medium rounded-lg bg-indigo-500 text-white hover:bg-indigo-600 transition-colors"
        >
          Download Sample CSV
        </button>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          for <strong>{contentType}</strong> — {rows.length === 0 ? 'then upload your file below' : `${rows.length} rows loaded`}
        </span>
      </div>

      {/* File upload */}
      <div>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          onChange={handleFile}
          className="block w-full text-sm text-gray-600 dark:text-gray-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gray-200 dark:file:bg-gray-700 file:text-gray-700 dark:file:text-gray-300 hover:file:bg-gray-300 dark:hover:file:bg-gray-600 file:cursor-pointer file:transition-colors"
        />
      </div>

      {error && (
        <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">
          {error}
        </div>
      )}

      {/* Preview table */}
      {rows.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-gray-100 dark:bg-gray-800">
                  {headers.map((h) => (
                    <th key={h} className="px-3 py-2 text-left font-semibold text-gray-600 dark:text-gray-400 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 5).map((row, i) => (
                  <tr key={i} className="border-t border-gray-200 dark:border-gray-700">
                    {headers.map((h) => (
                      <td key={h} className="px-3 py-1.5 text-gray-700 dark:text-gray-300 whitespace-nowrap max-w-[200px] truncate">
                        {row[h] || ''}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length > 5 && (
              <div className="px-3 py-1.5 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700">
                ...and {rows.length - 5} more rows
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={generateZip}
              disabled={generating}
              className="px-4 py-2 text-sm font-medium rounded-xl bg-indigo-500 text-white hover:bg-indigo-600 shadow-md shadow-indigo-500/20 transition-all hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generating
                ? `Generating ${progress.done}/${progress.total}…`
                : `Generate ${rows.length} QR Codes as ZIP`}
            </button>
            {generating ? (
              <button
                onClick={cancelGeneration}
                className="px-3 py-2 text-sm text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors"
              >
                Cancel
              </button>
            ) : (
              <button
                onClick={clearImport}
                className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
