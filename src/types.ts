export type ContentType =
  | 'url'
  | 'wifi'
  | 'vcard'
  | 'email'
  | 'sms'
  | 'location'
  | 'calendar'
  | 'crypto'

export interface UrlData {
  url: string
}
export interface WifiData {
  ssid: string
  password: string
  encryption: 'WPA' | 'WEP' | 'nopass'
}
export interface VCardData {
  firstName: string
  lastName: string
  phone: string
  email: string
  company: string
  website: string
}
export interface EmailData {
  to: string
  subject: string
  body: string
}
export interface SmsData {
  phone: string
  message: string
}
export interface LocationData {
  latitude: string
  longitude: string
}
export interface CalendarData {
  title: string
  start: string
  end: string
  description: string
}
export interface CryptoData {
  currency: string
  address: string
  amount: string
}

export interface ContentDataMap {
  url: UrlData
  wifi: WifiData
  vcard: VCardData
  email: EmailData
  sms: SmsData
  location: LocationData
  calendar: CalendarData
  crypto: CryptoData
}

export type AnyContentData = ContentDataMap[ContentType]

export type ColorType = 'solid' | 'gradient'

export interface StyleState {
  dotsType: string
  cornersSquareType: string
  cornersDotType: string
  colorType: ColorType
  fgColor: string
  gradientColor1: string
  gradientColor2: string
  gradientAngle: number
  bgColor: string
  bgTransparent: boolean
  size: number
  margin: number
}

export interface LogoState {
  image: string | null
  size: number
  margin: number
  hidden: boolean
}

export interface FormProps<T> {
  data: T
  onChange: (data: T) => void
}
