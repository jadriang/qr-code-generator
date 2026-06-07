import type {
  ContentType,
  ContentDataMap,
  AnyContentData,
  UrlData,
  WifiData,
  VCardData,
  EmailData,
  SmsData,
  LocationData,
  CalendarData,
  CryptoData,
} from '../types'

export const CONTENT_TYPES: { id: ContentType; label: string; icon: string }[] = [
  { id: 'url', label: 'URL', icon: '🔗' },
  { id: 'wifi', label: 'WiFi', icon: '📶' },
  { id: 'vcard', label: 'vCard', icon: '👤' },
  { id: 'email', label: 'Email', icon: '✉️' },
  { id: 'sms', label: 'SMS', icon: '💬' },
  { id: 'location', label: 'Location', icon: '📍' },
  { id: 'calendar', label: 'Calendar', icon: '📅' },
  { id: 'crypto', label: 'Crypto', icon: '₿' },
]

export const DEFAULT_CONTENT_DATA: ContentDataMap = {
  url: { url: 'https://example.com' },
  wifi: { ssid: '', password: '', encryption: 'WPA' },
  vcard: { firstName: '', lastName: '', phone: '', email: '', company: '', website: '' },
  email: { to: '', subject: '', body: '' },
  sms: { phone: '', message: '' },
  location: { latitude: '', longitude: '' },
  calendar: { title: '', start: '', end: '', description: '' },
  crypto: { currency: 'bitcoin', address: '', amount: '' },
}

// Escape special characters for the WIFI: payload (per the de-facto MeCard/WIFI spec).
// Backslash, semicolon, comma, colon and double-quote must be backslash-escaped.
function escapeWifi(value: string | undefined): string {
  return String(value ?? '').replace(/([\\;,:"])/g, '\\$1')
}

// Escape a text value for vCard / iCalendar (RFC 6350 / RFC 5545):
// backslash, semicolon, comma and newlines.
function escapeICalText(value: string | undefined): string {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

// Convert a decimal ETH amount string to wei (1e18) using integer string math
// to avoid floating-point rounding errors.
function ethToWei(amount: string | undefined): string | null {
  const trimmed = String(amount ?? '').trim()
  if (!trimmed || !/^\d*\.?\d*$/.test(trimmed)) return null
  const [whole = '0', frac = ''] = trimmed.split('.')
  const fracPadded = (frac + '0'.repeat(18)).slice(0, 18)
  const wei = `${whole}${fracPadded}`.replace(/^0+(?=\d)/, '')
  return wei || '0'
}

// Format a datetime-local value (YYYY-MM-DDTHH:mm) as an iCal local timestamp.
function formatICalDate(dt: string | undefined): string {
  if (!dt) return ''
  return dt.replace(/[-:]/g, '').replace('T', 'T') + '00'
}

function formatICalUTC(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

export function generateQRString(type: ContentType, data: AnyContentData): string {
  switch (type) {
    case 'url':
      return (data as UrlData).url || 'https://example.com'

    case 'wifi': {
      const d = data as WifiData
      const t = d.encryption || 'WPA'
      const ssid = escapeWifi(d.ssid)
      if (t === 'nopass') {
        return `WIFI:T:nopass;S:${ssid};;`
      }
      return `WIFI:T:${t};S:${ssid};P:${escapeWifi(d.password)};;`
    }

    case 'vcard': {
      const d = data as VCardData
      const esc = escapeICalText
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${esc(d.lastName)};${esc(d.firstName)};;;`,
        `FN:${[d.firstName, d.lastName].filter(Boolean).map(esc).join(' ') || 'Unknown'}`,
      ]
      if (d.phone) lines.push(`TEL:${esc(d.phone)}`)
      if (d.email) lines.push(`EMAIL:${esc(d.email)}`)
      if (d.company) lines.push(`ORG:${esc(d.company)}`)
      if (d.website) lines.push(`URL:${esc(d.website)}`)
      lines.push('END:VCARD')
      return lines.join('\r\n')
    }

    case 'email': {
      const d = data as EmailData
      const params: string[] = []
      if (d.subject) params.push(`subject=${encodeURIComponent(d.subject)}`)
      if (d.body) params.push(`body=${encodeURIComponent(d.body)}`)
      const query = params.length ? `?${params.join('&')}` : ''
      return `mailto:${d.to || ''}${query}`
    }

    case 'sms': {
      // SMSTO: scans more reliably across iOS/Android than sms:?body=
      const d = data as SmsData
      const phone = d.phone || ''
      return d.message ? `SMSTO:${phone}:${d.message}` : `SMSTO:${phone}`
    }

    case 'location': {
      const d = data as LocationData
      return `geo:${d.latitude || '0'},${d.longitude || '0'}`
    }

    case 'calendar': {
      const d = data as CalendarData
      const event = [
        'BEGIN:VEVENT',
        `UID:${Date.now()}-${Math.random().toString(36).slice(2)}@qr-generator`,
        `DTSTAMP:${formatICalUTC(new Date())}`,
        `SUMMARY:${escapeICalText(d.title || 'Event')}`,
        `DTSTART:${formatICalDate(d.start)}`,
        `DTEND:${formatICalDate(d.end)}`,
      ]
      if (d.description) event.push(`DESCRIPTION:${escapeICalText(d.description)}`)
      event.push('END:VEVENT')
      return [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//QR Generator//EN',
        ...event,
        'END:VCALENDAR',
      ].join('\r\n')
    }

    case 'crypto': {
      const d = data as CryptoData
      const currency = d.currency || 'bitcoin'
      const address = d.address || ''
      if (currency === 'ethereum') {
        // EIP-681: ethereum:<address>@<chainId>?value=<wei>
        const wei = d.amount ? ethToWei(d.amount) : null
        const valuePart = wei ? `?value=${wei}` : ''
        return `ethereum:${address}@1${valuePart}`
      }
      // BIP-21 for bitcoin and similar (amount in whole coins)
      const amount = d.amount ? `?amount=${d.amount}` : ''
      return `${currency}:${address}${amount}`
    }

    default:
      return 'https://example.com'
  }
}

// Return an array of human-readable warnings for content that will produce a
// technically-valid-but-useless QR code (empty required fields, malformed URLs).
export function validateContent(type: ContentType, data: AnyContentData): string[] {
  const warnings: string[] = []
  switch (type) {
    case 'url': {
      const d = data as UrlData
      if (!d.url) {
        warnings.push('URL is empty')
      } else if (!/^https?:\/\/.+/i.test(d.url.trim())) {
        warnings.push('URL should start with http:// or https://')
      }
      break
    }
    case 'wifi':
      if (!(data as WifiData).ssid) warnings.push('Network name (SSID) is empty')
      break
    case 'vcard': {
      const d = data as VCardData
      if (!d.firstName && !d.lastName) warnings.push('vCard has no name')
      break
    }
    case 'email': {
      const d = data as EmailData
      if (!d.to) warnings.push('Recipient address is empty')
      else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.to)) warnings.push('Recipient address looks invalid')
      break
    }
    case 'sms':
      if (!(data as SmsData).phone) warnings.push('Phone number is empty')
      break
    case 'location': {
      const d = data as LocationData
      if (!d.latitude || !d.longitude) warnings.push('Latitude/longitude is empty')
      break
    }
    case 'calendar':
      if (!(data as CalendarData).start) warnings.push('Event start date is empty')
      break
    case 'crypto':
      if (!(data as CryptoData).address) warnings.push('Wallet address is empty')
      break
    default:
      break
  }
  return warnings
}
