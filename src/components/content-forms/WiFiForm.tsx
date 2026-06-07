import { Input, Select } from '../ui'
import type { FormProps, WifiData } from '../../types'

export default function WiFiForm({ data, onChange }: FormProps<WifiData>) {
  const update = (field: keyof WifiData, value: string) =>
    onChange({ ...data, [field]: value } as WifiData)

  return (
    <div className="space-y-3">
      <Input
        label="Network Name (SSID)"
        placeholder="MyWiFi"
        value={data.ssid || ''}
        onChange={(e) => update('ssid', e.target.value)}
      />
      <Input
        label="Password"
        type="password"
        placeholder="Password"
        value={data.password || ''}
        onChange={(e) => update('password', e.target.value)}
      />
      <Select
        label="Encryption"
        value={data.encryption || 'WPA'}
        onChange={(e) => update('encryption', e.target.value)}
        options={[
          { value: 'WPA', label: 'WPA/WPA2' },
          { value: 'WEP', label: 'WEP' },
          { value: 'nopass', label: 'None' },
        ]}
      />
    </div>
  )
}
