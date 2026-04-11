import URLForm from './content-forms/URLForm'
import WiFiForm from './content-forms/WiFiForm'
import VCardForm from './content-forms/VCardForm'
import EmailForm from './content-forms/EmailForm'
import SMSForm from './content-forms/SMSForm'
import LocationForm from './content-forms/LocationForm'
import CalendarForm from './content-forms/CalendarForm'
import CryptoForm from './content-forms/CryptoForm'

const FORMS = {
  url: URLForm,
  wifi: WiFiForm,
  vcard: VCardForm,
  email: EmailForm,
  sms: SMSForm,
  location: LocationForm,
  calendar: CalendarForm,
  crypto: CryptoForm,
}

export default function ContentForm({ type, data, onChange }) {
  const Form = FORMS[type]
  if (!Form) return null
  return <Form data={data} onChange={onChange} />
}
