import { Select } from './ui'
import type { StyleState } from '../types'

const DOT_STYLES = [
  { value: 'square', label: 'Square' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'dots', label: 'Dots' },
  { value: 'classy', label: 'Classy' },
  { value: 'classy-rounded', label: 'Classy Rounded' },
  { value: 'extra-rounded', label: 'Extra Rounded' },
]

const CORNER_SQUARE_STYLES = [
  { value: 'square', label: 'Square' },
  { value: 'extra-rounded', label: 'Extra Rounded' },
  { value: 'dot', label: 'Dot' },
]

const CORNER_DOT_STYLES = [
  { value: 'square', label: 'Square' },
  { value: 'dot', label: 'Dot' },
]

interface StyleOptionsProps {
  style: StyleState
  onChange: (style: StyleState) => void
}

export default function StyleOptions({ style, onChange }: StyleOptionsProps) {
  const update = (field: keyof StyleState, value: string | number | boolean) =>
    onChange({ ...style, [field]: value } as StyleState)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Select
          label="Dot Style"
          value={style.dotsType}
          onChange={(e) => update('dotsType', e.target.value)}
          options={DOT_STYLES}
        />
        <Select
          label="Corner Square"
          value={style.cornersSquareType}
          onChange={(e) => update('cornersSquareType', e.target.value)}
          options={CORNER_SQUARE_STYLES}
        />
        <Select
          label="Corner Dot"
          value={style.cornersDotType}
          onChange={(e) => update('cornersDotType', e.target.value)}
          options={CORNER_DOT_STYLES}
        />
      </div>

      {/* Color type */}
      <div>
        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Foreground Color</span>
        <div className="mt-1 flex items-center gap-3">
          <label className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
            <input
              type="radio"
              name="colorType"
              value="solid"
              checked={style.colorType === 'solid'}
              onChange={() => update('colorType', 'solid')}
              className="accent-indigo-500"
            />
            Solid
          </label>
          <label className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
            <input
              type="radio"
              name="colorType"
              value="gradient"
              checked={style.colorType === 'gradient'}
              onChange={() => update('colorType', 'gradient')}
              className="accent-indigo-500"
            />
            Gradient
          </label>
        </div>
      </div>

      {style.colorType === 'solid' ? (
        <div className="flex items-center gap-3">
          <label className="text-sm text-gray-600 dark:text-gray-400">Color</label>
          <input
            type="color"
            aria-label="Foreground color"
            value={style.fgColor}
            onChange={(e) => update('fgColor', e.target.value)}
            className="w-10 h-8 rounded border border-gray-300 dark:border-gray-600 cursor-pointer"
          />
          <span className="text-xs text-gray-500 font-mono">{style.fgColor}</span>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-600 dark:text-gray-400 w-16">Start</label>
            <input
              type="color"
              aria-label="Gradient start color"
              value={style.gradientColor1}
              onChange={(e) => update('gradientColor1', e.target.value)}
              className="w-10 h-8 rounded border border-gray-300 dark:border-gray-600 cursor-pointer"
            />
            <span className="text-xs text-gray-500 font-mono">{style.gradientColor1}</span>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-600 dark:text-gray-400 w-16">End</label>
            <input
              type="color"
              aria-label="Gradient end color"
              value={style.gradientColor2}
              onChange={(e) => update('gradientColor2', e.target.value)}
              className="w-10 h-8 rounded border border-gray-300 dark:border-gray-600 cursor-pointer"
            />
            <span className="text-xs text-gray-500 font-mono">{style.gradientColor2}</span>
          </div>
          <div>
            <label className="text-sm text-gray-600 dark:text-gray-400">
              Angle: {style.gradientAngle}°
            </label>
            <input
              type="range"
              min="0"
              max="360"
              value={style.gradientAngle}
              onChange={(e) => update('gradientAngle', Number(e.target.value))}
              className="w-full mt-1"
            />
          </div>
        </div>
      )}

      {/* Background */}
      <div>
        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Background</span>
        <div className="mt-1 flex items-center gap-3">
          <label className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
            <input
              type="checkbox"
              checked={style.bgTransparent}
              onChange={(e) => update('bgTransparent', e.target.checked)}
              className="accent-indigo-500"
            />
            Transparent
          </label>
          {!style.bgTransparent && (
            <>
              <input
                type="color"
                aria-label="Background color"
                value={style.bgColor}
                onChange={(e) => update('bgColor', e.target.value)}
                className="w-10 h-8 rounded border border-gray-300 dark:border-gray-600 cursor-pointer"
              />
              <span className="text-xs text-gray-500 font-mono">{style.bgColor}</span>
            </>
          )}
        </div>
      </div>

      {/* Size */}
      <div>
        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
          Size: {style.size}px
        </label>
        <input
          type="range"
          min="200"
          max="1000"
          step="50"
          value={style.size}
          onChange={(e) => update('size', Number(e.target.value))}
          className="w-full mt-1"
        />
      </div>

      {/* Margin */}
      <div>
        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
          Margin: {style.margin}px
        </label>
        <input
          type="range"
          min="0"
          max="50"
          value={style.margin}
          onChange={(e) => update('margin', Number(e.target.value))}
          className="w-full mt-1"
        />
      </div>
    </div>
  )
}
