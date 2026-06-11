import { Input } from '../ui'
import type { FormProps, UrlData } from '../../types'

export default function URLForm({ data, onChange }: FormProps<UrlData>) {
  return (
    <Input
      label="Website URL"
      type="url"
      placeholder="https://example.com"
      value={data.url || ''}
      onChange={(e) => onChange({ ...data, url: e.target.value })}
    />
  )
}
