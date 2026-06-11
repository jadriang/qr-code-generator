import { useState, useEffect, useRef } from 'react'
import type { Dispatch, SetStateAction } from 'react'

// useState that mirrors its value to localStorage under `key`.
// Falls back to `defaultValue` when nothing is stored or storage is unavailable.
export function usePersistedState<T>(
  key: string,
  defaultValue: T
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored !== null ? JSON.parse(stored) : defaultValue
    } catch {
      return defaultValue
    }
  })

  // Avoid an unnecessary write on the very first render.
  const isFirst = useRef(true)
  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false
      return
    }
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // storage full or unavailable — ignore
    }
  }, [key, value])

  return [value, setValue]
}
