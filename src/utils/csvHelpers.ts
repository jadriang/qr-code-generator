import { DEFAULT_CONTENT_DATA } from './qrContentGenerators'
import type { ContentType } from '../types'

export type CSVRow = Record<string, string>

// CSV fields per content type (identifier is always first)
export function getCSVFields(contentType: ContentType): string[] {
  const dataFields = Object.keys(DEFAULT_CONTENT_DATA[contentType] || {})
  return ['identifier', ...dataFields]
}

// Sample rows for the downloadable template
const SAMPLE_ROWS: Record<ContentType, CSVRow[]> = {
  url: [
    { identifier: 'my-website', url: 'https://example.com' },
    { identifier: 'blog', url: 'https://blog.example.com' },
    { identifier: 'docs', url: 'https://docs.example.com/getting-started' },
  ],
  wifi: [
    { identifier: 'office-wifi', ssid: 'OfficeNet', password: 'secure123', encryption: 'WPA' },
    { identifier: 'guest-wifi', ssid: 'GuestNet', password: 'welcome', encryption: 'WPA' },
  ],
  vcard: [
    { identifier: 'john-doe', firstName: 'John', lastName: 'Doe', phone: '+1234567890', email: 'john@example.com', company: 'Acme Inc', website: 'https://acme.com' },
    { identifier: 'jane-smith', firstName: 'Jane', lastName: 'Smith', phone: '+0987654321', email: 'jane@example.com', company: 'Tech Co', website: '' },
  ],
  email: [
    { identifier: 'support', to: 'support@example.com', subject: 'Help Request', body: 'I need help with...' },
    { identifier: 'feedback', to: 'feedback@example.com', subject: 'Feedback', body: '' },
  ],
  sms: [
    { identifier: 'promo', phone: '+1234567890', message: 'Check out our sale!' },
    { identifier: 'rsvp', phone: '+0987654321', message: 'Reply YES to confirm' },
  ],
  location: [
    { identifier: 'new-york', latitude: '40.7128', longitude: '-74.0060' },
    { identifier: 'london', latitude: '51.5074', longitude: '-0.1278' },
  ],
  calendar: [
    { identifier: 'team-meeting', title: 'Team Meeting', start: '2026-04-15T10:00', end: '2026-04-15T11:00', description: 'Weekly sync' },
    { identifier: 'launch-day', title: 'Product Launch', start: '2026-05-01T09:00', end: '2026-05-01T17:00', description: '' },
  ],
  crypto: [
    { identifier: 'donation-btc', currency: 'bitcoin', address: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa', amount: '0.001' },
    { identifier: 'payment-eth', currency: 'ethereum', address: '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18', amount: '0.05' },
  ],
}

function escapeCSVField(value: string): string {
  const str = String(value ?? '')
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function generateSampleCSV(contentType: ContentType): string {
  const fields = getCSVFields(contentType)
  const rows = SAMPLE_ROWS[contentType] || []
  const header = fields.join(',')
  const dataLines = rows.map((row) =>
    fields.map((f) => escapeCSVField(row[f] ?? '')).join(',')
  )
  return [header, ...dataLines].join('\n')
}

export function parseCSV(text: string): { headers: string[]; rows: CSVRow[] } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim())
  if (lines.length < 2) return { headers: [], rows: [] }

  const parseLine = (line: string): string[] => {
    const result: string[] = []
    let current = ''
    let inQuotes = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          current += '"'
          i++
        } else if (ch === '"') {
          inQuotes = false
        } else {
          current += ch
        }
      } else {
        if (ch === '"') {
          inQuotes = true
        } else if (ch === ',') {
          result.push(current)
          current = ''
        } else {
          current += ch
        }
      }
    }
    result.push(current)
    return result
  }

  const headers = parseLine(lines[0]).map((h) => h.trim())
  const rows = lines.slice(1).map((line) => {
    const values = parseLine(line)
    const obj: CSVRow = {}
    headers.forEach((h, i) => {
      obj[h] = (values[i] ?? '').trim()
    })
    return obj
  })

  return { headers, rows }
}

export function sanitizeFilename(name: string): string {
  return String(name || 'qr')
    .replace(/[^a-zA-Z0-9_\-. ]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 100) || 'qr'
}
