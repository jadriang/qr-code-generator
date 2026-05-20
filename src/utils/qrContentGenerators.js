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

// Per the WiFi QR spec, \  ;  ,  "  : inside field values must be backslash-escaped.
function escapeWifi(str) {
  return String(str).replace(/[\\;,":]/g, '\\$&')
}

// vCard 3.0 (RFC 2426) requires \  ,  ; and newlines to be backslash-escaped in values.
function escapeVCard(str) {
  return String(str)
    .replace(/\\/g, '\\\\')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
    .replace(/\n/g, '\\n')
}

// Convert a datetime-local value (YYYY-MM-DDTHH:MM) to iCalendar basic format (YYYYMMDDTHHmmSS).
function fmtICalDate(dt) {
  return dt ? dt.replace(/[-:]/g, '') + '00' : ''
}

export function generateQRString(type, data) {
  switch (type) {
    case 'url':
      return data.url || 'https://example.com'

    case 'wifi': {
      const enc = data.encryption || 'WPA'
      const ssid = escapeWifi(data.ssid || '')
      const pass = escapeWifi(data.password || '')
      return `WIFI:T:${enc};S:${ssid};P:${pass};;`
    }

    case 'vcard': {
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${escapeVCard(data.lastName || '')};${escapeVCard(data.firstName || '')};;;`,
        `FN:${escapeVCard([data.firstName, data.lastName].filter(Boolean).join(' ') || 'Unknown')}`,
      ]
      if (data.phone) lines.push(`TEL:${data.phone}`)
      if (data.email) lines.push(`EMAIL:${data.email}`)
      if (data.company) lines.push(`ORG:${escapeVCard(data.company)}`)
      if (data.website) lines.push(`URL:${data.website}`)
      lines.push('END:VCARD')
      return lines.join('\n')
    }

    case 'email': {
      const params = []
      if (data.subject) params.push(`subject=${encodeURIComponent(data.subject)}`)
      if (data.body) params.push(`body=${encodeURIComponent(data.body)}`)
      const query = params.length ? `?${params.join('&')}` : ''
      return `mailto:${data.to || ''}${query}`
    }

    case 'sms': {
      const body = data.message ? `?body=${encodeURIComponent(data.message)}` : ''
      return `sms:${data.phone || ''}${body}`
    }

    case 'location':
      return `geo:${data.latitude || '0'},${data.longitude || '0'}`

    case 'calendar': {
      const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//QR Generator//EN',
        'BEGIN:VEVENT',
        `SUMMARY:${data.title || 'Event'}`,
        `DTSTART:${fmtICalDate(data.start)}`,
        `DTEND:${fmtICalDate(data.end)}`,
      ]
      if (data.description) lines.push(`DESCRIPTION:${data.description}`)
      lines.push('END:VEVENT')
      lines.push('END:VCALENDAR')
      return lines.join('\r\n')
    }

    case 'crypto': {
      const currency = data.currency || 'bitcoin'
      const address = data.address || ''
      const amount = data.amount ? `?amount=${data.amount}` : ''
      return `${currency}:${address}${amount}`
    }

    default:
      return 'https://example.com'
  }
}
