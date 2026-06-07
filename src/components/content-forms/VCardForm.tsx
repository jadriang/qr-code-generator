import { Input } from '../ui'
import type { FormProps, VCardData } from '../../types'

export default function VCardForm({ data, onChange }: FormProps<VCardData>) {
  const update = (field: keyof VCardData, value: string) =>
    onChange({ ...data, [field]: value })

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="First Name"
          placeholder="John"
          value={data.firstName || ''}
          onChange={(e) => update('firstName', e.target.value)}
        />
        <Input
          label="Last Name"
          placeholder="Doe"
          value={data.lastName || ''}
          onChange={(e) => update('lastName', e.target.value)}
        />
      </div>
      <Input
        label="Phone"
        type="tel"
        placeholder="+1234567890"
        value={data.phone || ''}
        onChange={(e) => update('phone', e.target.value)}
      />
      <Input
        label="Email"
        type="email"
        placeholder="john@example.com"
        value={data.email || ''}
        onChange={(e) => update('email', e.target.value)}
      />
      <Input
        label="Company"
        placeholder="Acme Inc."
        value={data.company || ''}
        onChange={(e) => update('company', e.target.value)}
      />
      <Input
        label="Website"
        type="url"
        placeholder="https://example.com"
        value={data.website || ''}
        onChange={(e) => update('website', e.target.value)}
      />
    </div>
  )
}
