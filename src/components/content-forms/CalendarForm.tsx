import { Input, TextArea } from '../ui'
import type { FormProps, CalendarData } from '../../types'

export default function CalendarForm({ data, onChange }: FormProps<CalendarData>) {
  const update = (field: keyof CalendarData, value: string) =>
    onChange({ ...data, [field]: value })

  return (
    <div className="space-y-3">
      <Input
        label="Event Title"
        placeholder="Meeting"
        value={data.title || ''}
        onChange={(e) => update('title', e.target.value)}
      />
      <Input
        label="Start"
        type="datetime-local"
        value={data.start || ''}
        onChange={(e) => update('start', e.target.value)}
      />
      <Input
        label="End"
        type="datetime-local"
        value={data.end || ''}
        onChange={(e) => update('end', e.target.value)}
      />
      <TextArea
        label="Description"
        placeholder="Event details..."
        value={data.description || ''}
        onChange={(e) => update('description', e.target.value)}
      />
    </div>
  )
}
