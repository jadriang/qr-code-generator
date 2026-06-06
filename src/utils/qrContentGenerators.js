export const CONTENT_TYPES = [
  { id: 'url', label: 'URL', icon: '🔗' },
  { id: 'wifi', label: 'WiFi', icon: '📶' },
  { id: 'vcard', label: 'vCard', icon: '👤' },
  { id: 'email', label: 'Email', icon: '✉️' },
  { id: 'sms', label: 'SMS', icon: '💬' },
  { id: 'location', label: 'Location', icon: '📍' },
  { id: 'calendar', label: 'Calendar', icon: '📅' },
  { id: 'crypto', label: 'Crypto', icon: '₿' },
]

export const DEFAULT_CONTENT_DATA = {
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
function escapeWifi(value) {
  return String(value ?? '').replace(/([\\;,:"])/g, '\\$1')
}

// Escape a text value for vCard / iCalendar (RFC 6350 / RFC 5545):
// backslash, semicolon, comma and newlines.
function escapeICalText(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

// Convert a decimal ETH amount string to wei (1e18) using integer string math
// to avoid floating-point rounding errors.
function ethToWei(amount) {
  const trimmed = String(amount ?? '').trim()
  if (!trimmed || !/^\d*\.?\d*$/.test(trimmed)) return null
  const [whole = '0', frac = ''] = trimmed.split('.')
  const fracPadded = (frac + '0'.repeat(18)).slice(0, 18)
  const wei = `${whole}${fracPadded}`.replace(/^0+(?=\d)/, '')
  return wei || '0'
}

// Format a datetime-local value (YYYY-MM-DDTHH:mm) as an iCal local timestamp.
function formatICalDate(dt) {
  if (!dt) return ''
  return dt.replace(/[-:]/g, '').replace('T', 'T') + '00'
}

function formatICalUTC(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

export function generateQRString(type, data) {
  switch (type) {
    case 'url':
      return data.url || 'https://example.com'

    case 'wifi': {
      const t = data.encryption || 'WPA'
      const ssid = escapeWifi(data.ssid)
      if (t === 'nopass') {
        return `WIFI:T:nopass;S:${ssid};;`
      }
      return `WIFI:T:${t};S:${ssid};P:${escapeWifi(data.password)};;`
    }

    case 'vcard': {
      const esc = escapeICalText
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${esc(data.lastName)};${esc(data.firstName)};;;`,
        `FN:${[data.firstName, data.lastName].filter(Boolean).map(esc).join(' ') || 'Unknown'}`,
      ]
      if (data.phone) lines.push(`TEL:${esc(data.phone)}`)
      if (data.email) lines.push(`EMAIL:${esc(data.email)}`)
      if (data.company) lines.push(`ORG:${esc(data.company)}`)
      if (data.website) lines.push(`URL:${esc(data.website)}`)
      lines.push('END:VCARD')
      return lines.join('\r\n')
    }

    case 'email': {
      const params = []
      if (data.subject) params.push(`subject=${encodeURIComponent(data.subject)}`)
      if (data.body) params.push(`body=${encodeURIComponent(data.body)}`)
      const query = params.length ? `?${params.join('&')}` : ''
      return `mailto:${data.to || ''}${query}`
    }

    case 'sms': {
      // SMSTO: scans more reliably across iOS/Android than sms:?body=
      const phone = data.phone || ''
      return data.message ? `SMSTO:${phone}:${data.message}` : `SMSTO:${phone}`
    }

    case 'location':
      return `geo:${data.latitude || '0'},${data.longitude || '0'}`

    case 'calendar': {
      const event = [
        'BEGIN:VEVENT',
        `UID:${Date.now()}-${Math.random().toString(36).slice(2)}@qr-generator`,
        `DTSTAMP:${formatICalUTC(new Date())}`,
        `SUMMARY:${escapeICalText(data.title || 'Event')}`,
        `DTSTART:${formatICalDate(data.start)}`,
        `DTEND:${formatICalDate(data.end)}`,
      ]
      if (data.description) event.push(`DESCRIPTION:${escapeICalText(data.description)}`)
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
      const currency = data.currency || 'bitcoin'
      const address = data.address || ''
      if (currency === 'ethereum') {
        // EIP-681: ethereum:<address>@<chainId>?value=<wei>
        const wei = data.amount ? ethToWei(data.amount) : null
        const valuePart = wei ? `?value=${wei}` : ''
        return `ethereum:${address}@1${valuePart}`
      }
      // BIP-21 for bitcoin and similar (amount in whole coins)
      const amount = data.amount ? `?amount=${data.amount}` : ''
      return `${currency}:${address}${amount}`
    }

    default:
      return 'https://example.com'
  }
}

// Return an array of human-readable warnings for content that will produce a
// technically-valid-but-useless QR code (empty required fields, malformed URLs).
export function validateContent(type, data) {
  const warnings = []
  switch (type) {
    case 'url':
      if (!data.url) {
        warnings.push('URL is empty')
      } else if (!/^https?:\/\/.+/i.test(data.url.trim())) {
        warnings.push('URL should start with http:// or https://')
      }
      break
    case 'wifi':
      if (!data.ssid) warnings.push('Network name (SSID) is empty')
      break
    case 'vcard':
      if (!data.firstName && !data.lastName) warnings.push('vCard has no name')
      break
    case 'email':
      if (!data.to) warnings.push('Recipient address is empty')
      else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.to)) warnings.push('Recipient address looks invalid')
      break
    case 'sms':
      if (!data.phone) warnings.push('Phone number is empty')
      break
    case 'location':
      if (!data.latitude || !data.longitude) warnings.push('Latitude/longitude is empty')
      break
    case 'calendar':
      if (!data.start) warnings.push('Event start date is empty')
      break
    case 'crypto':
      if (!data.address) warnings.push('Wallet address is empty')
      break
    default:
      break
  }
  return warnings
}
