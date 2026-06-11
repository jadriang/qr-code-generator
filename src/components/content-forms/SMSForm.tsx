import { Input, TextArea } from '../ui'
import type { FormProps, SmsData } from '../../types'

export default function SMSForm({ data, onChange }: FormProps<SmsData>) {
  const update = (field: keyof SmsData, value: string) =>
    onChange({ ...data, [field]: value })

  return (
    <div className="space-y-3">
      <Input
        label="Phone Number"
        type="tel"
        placeholder="+1234567890"
        value={data.phone || ''}
        onChange={(e) => update('phone', e.target.value)}
      />
      <TextArea
        label="Message"
        placeholder="Your message..."
        value={data.message || ''}
        onChange={(e) => update('message', e.target.value)}
      />
    </div>
  )
}
