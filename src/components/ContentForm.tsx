import type { ComponentType } from 'react'
import URLForm from './content-forms/URLForm'
import WiFiForm from './content-forms/WiFiForm'
import VCardForm from './content-forms/VCardForm'
import EmailForm from './content-forms/EmailForm'
import SMSForm from './content-forms/SMSForm'
import LocationForm from './content-forms/LocationForm'
import CalendarForm from './content-forms/CalendarForm'
import CryptoForm from './content-forms/CryptoForm'
import type { ContentType, AnyContentData, FormProps } from '../types'

type AnyFormComponent = ComponentType<FormProps<AnyContentData>>

const FORMS: Record<ContentType, AnyFormComponent> = {
  url: URLForm as AnyFormComponent,
  wifi: WiFiForm as AnyFormComponent,
  vcard: VCardForm as AnyFormComponent,
  email: EmailForm as AnyFormComponent,
  sms: SMSForm as AnyFormComponent,
  location: LocationForm as AnyFormComponent,
  calendar: CalendarForm as AnyFormComponent,
  crypto: CryptoForm as AnyFormComponent,
}

interface ContentFormProps {
  type: ContentType
  data: AnyContentData
  onChange: (data: AnyContentData) => void
}

export default function ContentForm({ type, data, onChange }: ContentFormProps) {
  const Form = FORMS[type]
  if (!Form) return null
  return <Form data={data} onChange={onChange} />
}
