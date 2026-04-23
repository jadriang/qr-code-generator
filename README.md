# QR Code Generator

A fully client-side QR code generator built with React 19 and Vite. Supports 8 content types, rich visual customization, logo embedding, preset templates, and bulk CSV-to-ZIP export — all without sending any data to a server.

## Features

- **8 content types** — URL, WiFi, vCard, Email, SMS, Location, Calendar Event, Crypto payment
- **Visual customization** — dot shapes, corner styles, solid or gradient foreground color, background color / transparent, size, and margin
- **Logo embedding** — upload a PNG/JPEG/SVG logo centered inside the QR code
- **Template presets** — six one-click style presets (Classic, Minimal, Neon, Pastel, Corporate, Sunset)
- **Export formats** — PNG, SVG, and PDF download
- **Bulk generation** — upload a CSV file and download a ZIP of individually named QR PNGs
- **Dark mode** — auto-detected from system preference, manually toggleable
- **100% browser-side** — no backend, no data leaves your device

## Tech Stack

| Layer | Library |
|---|---|
| UI framework | React 19 |
| Build tool | Vite 8 |
| Styling | Tailwind CSS 4 |
| QR rendering | qr-code-styling |
| PDF export | jsPDF 4 |
| ZIP packaging | JSZip |

## Getting Started

```bash
# Install dependencies
npm install

# Start the dev server (http://localhost:5173)
npm run dev

# Production build
npm run build

# Preview the production build
npm run preview

# Lint
npm run lint
```

## Project Structure

```
src/
├── App.jsx                        # Root component — global state
├── components/
│   ├── ui.jsx                     # Shared primitives (Input, Select, TextArea, CollapsibleSection)
│   ├── ContentTypeSelector.jsx    # Tab bar for content types
│   ├── ContentForm.jsx            # Dispatches to the right form
│   ├── content-forms/             # One form per content type (8 total)
│   ├── StyleOptions.jsx           # Dot/corner/color/size controls
│   ├── LogoUpload.jsx             # Logo picker with size & margin sliders
│   ├── TemplateSelector.jsx       # Preset style cards
│   ├── QRPreview.jsx              # Live preview (qr-code-styling DOM node)
│   ├── DownloadButtons.jsx        # PNG / SVG / PDF export
│   ├── BulkImport.jsx             # CSV upload → ZIP of QR PNGs
│   └── ErrorBoundary.jsx          # Catches render errors gracefully
└── utils/
    ├── qrContentGenerators.js     # QR string builders for each content type
    ├── csvHelpers.js              # CSV parse/generate & filename sanitization
    ├── qrExport.js                # Shared QR option builder & blob helper
    └── templates.js               # Preset style definitions
```

## CSV Bulk Import Format

Each content type has its own column set. Download a sample CSV from inside the app.  
Every CSV must include an `identifier` column — its value becomes the filename for that QR's PNG.

Example for `url`:
```csv
identifier,url
my-site,https://example.com
docs,https://docs.example.com
```

## License

MIT
