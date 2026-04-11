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

export function generateQRString(type, data) {
  switch (type) {
    case 'url':
      return data.url || 'https://example.com'

    case 'wifi':
      return `WIFI:T:${data.encryption || 'WPA'};S:${data.ssid || ''};P:${data.password || ''};;`

    case 'vcard': {
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${data.lastName || ''};${data.firstName || ''};;;`,
        `FN:${[data.firstName, data.lastName].filter(Boolean).join(' ') || 'Unknown'}`,
      ]
      if (data.phone) lines.push(`TEL:${data.phone}`)
      if (data.email) lines.push(`EMAIL:${data.email}`)
      if (data.company) lines.push(`ORG:${data.company}`)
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
      const fmt = (dt) => dt ? dt.replace(/[-:]/g, '').replace('T', 'T') + '00' : ''
      const lines = [
        'BEGIN:VEVENT',
        `SUMMARY:${data.title || 'Event'}`,
        `DTSTART:${fmt(data.start)}`,
        `DTEND:${fmt(data.end)}`,
      ]
      if (data.description) lines.push(`DESCRIPTION:${data.description}`)
      lines.push('END:VEVENT')
      return lines.join('\n')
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
