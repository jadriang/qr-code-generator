import { useMemo, useEffect } from 'react'
import ContentTypeSelector from './components/ContentTypeSelector'
import ContentForm from './components/ContentForm'
import StyleOptions from './components/StyleOptions'
import LogoUpload from './components/LogoUpload'
import TemplateSelector from './components/TemplateSelector'
import QRPreview from './components/QRPreview'
import DownloadButtons from './components/DownloadButtons'
import BulkImport from './components/BulkImport'
import ErrorBoundary from './components/ErrorBoundary'
import { CollapsibleSection } from './components/ui'
import { DEFAULT_CONTENT_DATA, generateQRString, validateContent } from './utils/qrContentGenerators'
import { usePersistedState } from './utils/usePersistedState'
import type { ContentType, ContentDataMap, AnyContentData, StyleState, LogoState } from './types'

interface OpenSections {
  style: boolean
  logo: boolean
  templates: boolean
  bulk: boolean
}

const DEFAULT_STYLE: StyleState = {
  dotsType: 'square',
  cornersSquareType: 'square',
  cornersDotType: 'square',
  colorType: 'solid',
  fgColor: '#000000',
  gradientColor1: '#000000',
  gradientColor2: '#000000',
  gradientAngle: 0,
  bgColor: '#ffffff',
  bgTransparent: false,
  size: 400,
  margin: 10,
}

const DEFAULT_LOGO: LogoState = { image: null, size: 15, margin: 5, hidden: false }

function App() {
  const prefersDark =
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  const [dark, setDark] = usePersistedState<boolean>('qr.dark', prefersDark)
  const [contentType, setContentType] = usePersistedState<ContentType>('qr.contentType', 'url')
  const [contentDataMap, setContentDataMap] = usePersistedState<ContentDataMap>('qr.contentData', DEFAULT_CONTENT_DATA)
  const [style, setStyle] = usePersistedState<StyleState>('qr.style', DEFAULT_STYLE)
  const [logo, setLogo] = usePersistedState<LogoState>('qr.logo', DEFAULT_LOGO)
  const [openSections, setOpenSections] = usePersistedState<OpenSections>('qr.sections', {
    style: true,
    logo: false,
    templates: false,
    bulk: false,
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  const contentData = contentDataMap[contentType] ?? DEFAULT_CONTENT_DATA[contentType]
  const setContentData = (data: AnyContentData) =>
    setContentDataMap((prev) => ({ ...prev, [contentType]: data }) as ContentDataMap)

  const qrData = useMemo(
    () => generateQRString(contentType, contentData),
    [contentType, contentData]
  )

  const warnings = useMemo(
    () => validateContent(contentType, contentData),
    [contentType, contentData]
  )

  const toggleSection = (key: keyof OpenSections) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }))

  const applyTemplate = (templateStyle: Partial<StyleState>) =>
    setStyle((prev) => ({ ...prev, ...templateStyle }))

  return (
    <ErrorBoundary>
    <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-950">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800 bg-gray-50/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
            </div>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">QR Generator</h1>
          </div>
          <button
            onClick={() => setDark((d) => !d)}
            className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            aria-label="Toggle dark mode"
          >
            {dark ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left panel — inputs */}
          <div className="flex-1 space-y-4 min-w-0">
            {/* Content type selector */}
            <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 space-y-4">
              <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Content Type
              </h2>
              <ContentTypeSelector selected={contentType} onSelect={setContentType} />
              <div className="pt-2">
                <ContentForm
                  type={contentType}
                  data={contentData}
                  onChange={setContentData}
                />
              </div>
            </div>

            {/* Templates */}
            <CollapsibleSection
              title="Templates"
              isOpen={openSections.templates}
              onToggle={() => toggleSection('templates')}
            >
              <TemplateSelector onApply={applyTemplate} />
            </CollapsibleSection>

            {/* Styling */}
            <CollapsibleSection
              title="Styling & Customization"
              isOpen={openSections.style}
              onToggle={() => toggleSection('style')}
            >
              <StyleOptions style={style} onChange={setStyle} />
            </CollapsibleSection>

            {/* Logo */}
            <CollapsibleSection
              title="Logo Embedding"
              isOpen={openSections.logo}
              onToggle={() => toggleSection('logo')}
            >
              <LogoUpload logo={logo} onChange={setLogo} />
            </CollapsibleSection>

            {/* Bulk Import */}
            <CollapsibleSection
              title="Bulk Import (CSV)"
              isOpen={openSections.bulk}
              onToggle={() => toggleSection('bulk')}
            >
              <BulkImport contentType={contentType} style={style} logo={logo} />
            </CollapsibleSection>
          </div>

          {/* Right panel — preview + download */}
          <div className="lg:w-[400px] shrink-0">
            <div className="sticky top-20 space-y-6">
              <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 space-y-6">
                <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-center">
                  Live Preview
                </h2>
                <QRPreview
                  qrData={qrData}
                  style={style}
                  logo={logo}
                  warnings={warnings}
                />
                <DownloadButtons
                  contentType={contentType}
                  style={style}
                  qrData={qrData}
                  logo={logo}
                />
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-600 text-center">
                All processing happens in your browser. No data is sent to any server.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
    </ErrorBoundary>
  )
}

export default App
