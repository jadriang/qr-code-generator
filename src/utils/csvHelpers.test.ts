import { describe, it, expect } from 'vitest'
import { parseCSV, sanitizeFilename, generateSampleCSV, getCSVFields } from './csvHelpers'

describe('parseCSV', () => {
  it('parses headers and rows', () => {
    const { headers, rows } = parseCSV('identifier,url\nfoo,https://a.com\nbar,https://b.com')
    expect(headers).toEqual(['identifier', 'url'])
    expect(rows).toEqual([
      { identifier: 'foo', url: 'https://a.com' },
      { identifier: 'bar', url: 'https://b.com' },
    ])
  })

  it('handles quoted fields containing commas', () => {
    const { rows } = parseCSV('identifier,note\nx,"a, b, c"')
    expect(rows[0].note).toBe('a, b, c')
  })

  it('handles escaped double-quotes inside quoted fields', () => {
    const { rows } = parseCSV('identifier,note\nx,"say ""hi"""')
    expect(rows[0].note).toBe('say "hi"')
  })

  it('returns empty result when there are no data rows', () => {
    expect(parseCSV('identifier,url')).toEqual({ headers: [], rows: [] })
  })

  it('ignores blank lines', () => {
    const { rows } = parseCSV('identifier,url\n\nfoo,https://a.com\n\n')
    expect(rows).toHaveLength(1)
  })
})

describe('sanitizeFilename', () => {
  it('strips unsafe characters and collapses whitespace', () => {
    expect(sanitizeFilename('a/b:c d*?')).toBe('abc_d')
  })
  it('falls back to qr for empty input', () => {
    expect(sanitizeFilename('')).toBe('qr')
    expect(sanitizeFilename('///')).toBe('qr')
  })
})

describe('generateSampleCSV', () => {
  it('starts with the field header row including identifier', () => {
    const csv = generateSampleCSV('url')
    expect(csv.split('\n')[0]).toBe(getCSVFields('url').join(','))
  })
})
