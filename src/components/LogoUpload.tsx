import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import type { LogoState } from '../types'

const MAX_LOGO_BYTES = 2 * 1024 * 1024 // 2 MB

interface LogoUploadProps {
  logo: LogoState
  onChange: (logo: LogoState) => void
}

export default function LogoUpload({ logo, onChange }: LogoUploadProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [sizeError, setSizeError] = useState('')

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setSizeError('')
    if (file.size > MAX_LOGO_BYTES) {
      setSizeError(`Image too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum is 2 MB.`)
      if (fileRef.current) fileRef.current.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => onChange({ ...logo, image: reader.result as string })
    reader.readAsDataURL(file)
  }

  const removeLogo = () => {
    onChange({ ...logo, image: null })
    setSizeError('')
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="space-y-3">
      <div>
        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Logo Image</label>
        <div className="mt-1 flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="px-3 py-1.5 text-sm rounded-lg bg-indigo-500 text-white hover:bg-indigo-600 transition-colors"
          >
            Upload
          </button>
          {logo.image && (
            <button
              type="button"
              onClick={removeLogo}
              className="px-3 py-1.5 text-sm rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
            >
              Remove
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/svg+xml"
            onChange={handleFile}
            className="hidden"
          />
        </div>
        {sizeError && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{sizeError}</p>
        )}
        {logo.image && (
          <div className="mt-2 flex items-center gap-2">
            <img src={logo.image} alt="Logo preview" className="w-10 h-10 object-contain rounded border border-gray-200 dark:border-gray-700" />
            <span className="text-xs text-gray-500">Logo uploaded</span>
          </div>
        )}
      </div>

      {logo.image && (
        <>
          <div>
            <label className="text-sm text-gray-600 dark:text-gray-400">
              Logo Size: {logo.size}%
            </label>
            <input
              type="range"
              min="5"
              max="25"
              value={logo.size}
              onChange={(e) => onChange({ ...logo, size: Number(e.target.value) })}
              className="w-full mt-1"
            />
          </div>

          <div>
            <label className="text-sm text-gray-600 dark:text-gray-400">
              Logo Margin: {logo.margin}px
            </label>
            <input
              type="range"
              min="0"
              max="20"
              value={logo.margin}
              onChange={(e) => onChange({ ...logo, margin: Number(e.target.value) })}
              className="w-full mt-1"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <input
              type="checkbox"
              checked={logo.hidden}
              onChange={(e) => onChange({ ...logo, hidden: e.target.checked })}
              className="accent-indigo-500"
            />
            Hide logo
          </label>
        </>
      )}
    </div>
  )
}
