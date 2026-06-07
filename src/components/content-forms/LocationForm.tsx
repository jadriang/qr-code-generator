import { Input } from '../ui'
import type { FormProps, LocationData } from '../../types'

export default function LocationForm({ data, onChange }: FormProps<LocationData>) {
  const update = (field: keyof LocationData, value: string) =>
    onChange({ ...data, [field]: value })

  return (
    <div className="space-y-3">
      <Input
        label="Latitude"
        type="number"
        step="any"
        placeholder="40.7128"
        value={data.latitude || ''}
        onChange={(e) => update('latitude', e.target.value)}
      />
      <Input
        label="Longitude"
        type="number"
        step="any"
        placeholder="-74.0060"
        value={data.longitude || ''}
        onChange={(e) => update('longitude', e.target.value)}
      />
    </div>
  )
}
