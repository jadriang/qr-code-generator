import { CONTENT_TYPES } from '../utils/qrContentGenerators'

export default function ContentTypeSelector({ selected, onSelect }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {CONTENT_TYPES.map((type) => (
        <button
          key={type.id}
          onClick={() => onSelect(type.id)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 ${
            selected === type.id
              ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/25'
              : 'bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-700'
          }`}
        >
          <span className="mr-1">{type.icon}</span>
          {type.label}
        </button>
      ))}
    </div>
  )
}
