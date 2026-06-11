# QR Code Generator

A fast, privacy-friendly QR code generator that runs entirely in your browser. No data is ever sent to a server.

## Features

- **8 content types** — URL, WiFi, vCard, email, SMS, geo location, calendar event, and crypto payment (Bitcoin/Ethereum).
- **Styling** — dot/corner shapes, solid or gradient colors, custom background (incl. transparent), size and margin.
- **Logo embedding** — drop a logo in the center with adjustable size/margin; error correction is bumped to `H` automatically.
- **Style templates** — one-click presets (Classic, Minimal, Neon, Pastel, Corporate, Sunset).
- **Export** — PNG, JPG, SVG, and PDF; plus copy-to-clipboard and native share (where supported).
- **Bulk generation** — upload a CSV and download a ZIP (PNG/JPG/SVG) or a combined multi-page PDF.
- **Persistence** — your content, styling, and theme are saved to `localStorage`.
- **Dark mode** — follows your system preference, toggleable.

## Content payload standards

The generated payloads follow the relevant conventions so codes scan reliably across devices:

- **WiFi** — `WIFI:` strings with `\ ; , : "` properly escaped.
- **vCard** — vCard 3.0 with CRLF line endings and escaped text fields.
- **Calendar** — a full `VCALENDAR` wrapper with `VERSION`, `UID`, and `DTSTAMP`.
- **SMS** — `SMSTO:` format for broad device compatibility.
- **Crypto** — BIP-21 for Bitcoin; EIP-681 (`value` in wei) for Ethereum.

## Getting started

```bash
npm install
npm run dev        # start the dev server
npm run build      # production build to dist/
npm run preview    # preview the production build
npm test           # run the unit test suite (Vitest)
npm run typecheck  # type-check with tsc
npm run lint       # run ESLint
```

## Bulk import (CSV)

1. Open the **Bulk Import** section and pick a content type.
2. Click **Download Sample CSV** to get a correctly-shaped template.
3. The CSV must include an `identifier` column (used as the filename) plus the fields for that content type.
4. Upload the file, choose an output format, and generate a ZIP or combined PDF.

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS · [`qr-code-styling`](https://github.com/kozakdenys/qr-code-styling) · jsPDF · JSZip

## Project structure

```
src/
  components/         UI components (forms, style options, preview, export, bulk)
  components/content-forms/   per-content-type input forms
  types.ts             shared TypeScript types
  utils/
    qrContentGenerators.ts    content -> QR payload + validation (unit tested)
    qrExport.ts               QR rendering / export helpers
    csvHelpers.ts             CSV parse/generate (unit tested)
    templates.ts              style presets
    usePersistedState.ts      localStorage-backed state hook
```
