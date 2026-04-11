import { Input } from '../ui'

export default function URLForm({ data, onChange }) {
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
