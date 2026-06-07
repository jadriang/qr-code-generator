import { TEMPLATES } from '../utils/templates'
import type { StyleState } from '../types'

interface TemplateSelectorProps {
  onApply: (style: Partial<StyleState>) => void
}

export default function TemplateSelector({ onApply }: TemplateSelectorProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {TEMPLATES.map((t) => (
        <button
          key={t.id}
          onClick={() => onApply(t.style)}
          className="group flex flex-col items-center gap-1 p-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-md transition-all text-center"
        >
          <div
            className="w-8 h-8 rounded-lg border border-gray-200 dark:border-gray-600"
            style={{
              background:
                t.style.colorType === 'gradient'
                  ? `linear-gradient(${t.style.gradientAngle}deg, ${t.style.gradientColor1}, ${t.style.gradientColor2})`
                  : t.style.fgColor,
            }}
          />
          <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 group-hover:text-indigo-500 transition-colors">
            {t.name}
          </span>
          <span className="text-[10px] text-gray-400">{t.description}</span>
        </button>
      ))}
    </div>
  )
}
