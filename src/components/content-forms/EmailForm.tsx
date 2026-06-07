import { Input, TextArea } from '../ui'
import type { FormProps, EmailData } from '../../types'

export default function EmailForm({ data, onChange }: FormProps<EmailData>) {
  const update = (field: keyof EmailData, value: string) =>
    onChange({ ...data, [field]: value })

  return (
    <div className="space-y-3">
      <Input
        label="Recipient"
        type="email"
        placeholder="hello@example.com"
        value={data.to || ''}
        onChange={(e) => update('to', e.target.value)}
      />
      <Input
        label="Subject"
        placeholder="Subject line"
        value={data.subject || ''}
        onChange={(e) => update('subject', e.target.value)}
      />
      <TextArea
        label="Body"
        placeholder="Email body..."
        value={data.body || ''}
        onChange={(e) => update('body', e.target.value)}
      />
    </div>
  )
}
