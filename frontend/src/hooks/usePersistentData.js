import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { apiRequest } from '../services/api'

function readLegacyValue(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved === null ? fallback : JSON.parse(saved)
  } catch {
    return fallback
  }
}

export function usePersistentData(key, initialValue) {
  const { token } = useAuth()
  const [fallback] = useState(() => typeof initialValue === 'function' ? initialValue() : initialValue)
  const [value, setValue] = useState(() => readLegacyValue(key, fallback))
  const [loadedForToken, setLoadedForToken] = useState(null)
  const pendingValueRef = useRef(null)

  useEffect(() => {
    let active = true
    if (!token) {
      return () => { active = false }
    }

    pendingValueRef.current = null
    apiRequest(`/data/${encodeURIComponent(key)}`, { token })
      .then(({ value: remoteValue }) => {
        if (!active) return
        const pending = pendingValueRef.current?.token === token ? pendingValueRef.current : null
        const nextValue = pending ? pending.value : remoteValue ?? readLegacyValue(key, fallback)
        setValue(nextValue)
        setLoadedForToken(token)
        if ((pending || remoteValue === null) && nextValue !== null) {
          apiRequest(`/data/${encodeURIComponent(key)}`, { token, method: 'PUT', body: { value: nextValue } })
            .catch((error) => console.error(`Unable to migrate ${key} to MongoDB:`, error))
        }
        pendingValueRef.current = null
      })
      .catch((error) => {
        if (!active) return
        console.error(`Unable to load ${key} from MongoDB:`, error)
        setLoadedForToken(token)
      })

    return () => { active = false }
  }, [fallback, key, token])

  const updateValue = useCallback((update) => {
    setValue((current) => {
      const nextValue = typeof update === 'function' ? update(current) : update
      if (token && loadedForToken === token) {
        apiRequest(`/data/${encodeURIComponent(key)}`, {
          token,
          method: 'PUT',
          body: { value: nextValue },
        }).catch((error) => console.error(`Unable to save ${key} to MongoDB:`, error))
      } else if (token) {
        pendingValueRef.current = { token, value: nextValue }
      }
      return nextValue
    })
  }, [key, loadedForToken, token])

  return [value, updateValue, { ready: loadedForToken === token && Boolean(token) }]
}
