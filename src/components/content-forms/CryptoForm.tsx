import { Input, Select } from '../ui'
import type { FormProps, CryptoData } from '../../types'

export default function CryptoForm({ data, onChange }: FormProps<CryptoData>) {
  const update = (field: keyof CryptoData, value: string) =>
    onChange({ ...data, [field]: value })

  return (
    <div className="space-y-3">
      <Select
        label="Currency"
        value={data.currency || 'bitcoin'}
        onChange={(e) => update('currency', e.target.value)}
        options={[
          { value: 'bitcoin', label: 'Bitcoin' },
          { value: 'ethereum', label: 'Ethereum' },
        ]}
      />
      <Input
        label="Wallet Address"
        placeholder="Address"
        value={data.address || ''}
        onChange={(e) => update('address', e.target.value)}
      />
      <Input
        label="Amount (optional)"
        type="number"
        step="any"
        placeholder="0.001"
        value={data.amount || ''}
        onChange={(e) => update('amount', e.target.value)}
      />
    </div>
  )
}
