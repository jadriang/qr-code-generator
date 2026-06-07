import { describe, it, expect } from 'vitest'
import { generateQRString, validateContent } from './qrContentGenerators'

describe('generateQRString — url', () => {
  it('returns the url as-is', () => {
    expect(generateQRString('url', { url: 'https://foo.com' })).toBe('https://foo.com')
  })
  it('falls back to example.com when empty', () => {
    expect(generateQRString('url', { url: '' })).toBe('https://example.com')
  })
})

describe('generateQRString — wifi', () => {
  it('builds a basic WIFI string', () => {
    expect(generateQRString('wifi', { ssid: 'Net', password: 'pass', encryption: 'WPA' }))
      .toBe('WIFI:T:WPA;S:Net;P:pass;;')
  })

  it('escapes special characters in SSID and password', () => {
    // backslash, semicolon, comma, colon, double-quote must be backslash-escaped
    const out = generateQRString('wifi', {
      ssid: 'My;Net,2',
      password: 'pa\\ss"wo:rd',
      encryption: 'WPA',
    })
    expect(out).toBe('WIFI:T:WPA;S:My\\;Net\\,2;P:pa\\\\ss\\"wo\\:rd;;')
  })

  it('omits the password field for open networks (nopass)', () => {
    expect(generateQRString('wifi', { ssid: 'Open', password: '', encryption: 'nopass' }))
      .toBe('WIFI:T:nopass;S:Open;;')
  })
})

describe('generateQRString — vcard', () => {
  it('uses CRLF line endings', () => {
    const out = generateQRString('vcard', { firstName: 'John', lastName: 'Doe' })
    expect(out).toContain('\r\n')
    expect(out).not.toMatch(/[^\r]\n/) // every \n preceded by \r
    expect(out.startsWith('BEGIN:VCARD\r\n')).toBe(true)
    expect(out.endsWith('END:VCARD')).toBe(true)
  })

  it('escapes commas, semicolons and backslashes in text fields', () => {
    const out = generateQRString('vcard', {
      firstName: 'A,B',
      lastName: 'C;D',
      company: 'Acme, Inc.',
    })
    expect(out).toContain('FN:A\\,B C\\;D')
    expect(out).toContain('ORG:Acme\\, Inc.')
  })
})

describe('generateQRString — sms', () => {
  it('uses the SMSTO format', () => {
    expect(generateQRString('sms', { phone: '+1555', message: 'hi there' }))
      .toBe('SMSTO:+1555:hi there')
  })
  it('omits the trailing colon when no message', () => {
    expect(generateQRString('sms', { phone: '+1555', message: '' }))
      .toBe('SMSTO:+1555')
  })
})

describe('generateQRString — calendar', () => {
  it('wraps the VEVENT in a VCALENDAR with VERSION and UID', () => {
    const out = generateQRString('calendar', {
      title: 'Meeting',
      start: '2026-04-15T10:00',
      end: '2026-04-15T11:00',
    })
    expect(out.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(out).toContain('VERSION:2.0')
    expect(out).toContain('BEGIN:VEVENT')
    expect(out).toContain('SUMMARY:Meeting')
    expect(out).toContain('DTSTART:20260415T100000')
    expect(out).toContain('DTEND:20260415T110000')
    expect(out).toMatch(/UID:.+/)
    expect(out).toMatch(/DTSTAMP:\d{8}T\d{6}Z/)
    expect(out.endsWith('END:VCALENDAR')).toBe(true)
  })
})

describe('generateQRString — crypto', () => {
  it('builds a BIP-21 bitcoin URI', () => {
    expect(generateQRString('crypto', { currency: 'bitcoin', address: '1ABC', amount: '0.001' }))
      .toBe('bitcoin:1ABC?amount=0.001')
  })
  it('builds an EIP-681 ethereum URI with value in wei', () => {
    expect(generateQRString('crypto', { currency: 'ethereum', address: '0xABC', amount: '0.05' }))
      .toBe('ethereum:0xABC@1?value=50000000000000000')
  })
  it('omits the amount when not provided', () => {
    expect(generateQRString('crypto', { currency: 'ethereum', address: '0xABC', amount: '' }))
      .toBe('ethereum:0xABC@1')
  })
})

describe('validateContent', () => {
  it('warns when wifi ssid is empty', () => {
    expect(validateContent('wifi', { ssid: '', password: 'x', encryption: 'WPA' }))
      .toContain('Network name (SSID) is empty')
  })
  it('warns when crypto address is empty', () => {
    expect(validateContent('crypto', { currency: 'bitcoin', address: '' }))
      .toContain('Wallet address is empty')
  })
  it('warns when url is not a valid http(s) URL', () => {
    expect(validateContent('url', { url: 'not a url' }).length).toBeGreaterThan(0)
  })
  it('returns no warnings for a valid url', () => {
    expect(validateContent('url', { url: 'https://example.com' })).toEqual([])
  })
})
