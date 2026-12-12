import { useCallback, useEffect, useState } from 'react'

/** Load data, track loading/error, and allow reloading. Stale responses are ignored. */
export function useAsync<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [version, setVersion] = useState(0)
  const reload = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    let current = true
    setLoading(true)
    load()
      .then((result) => {
        if (!current) return
        setData(result)
        setError('')
      })
      .catch((e: Error) => current && setError(e.message))
      .finally(() => current && setLoading(false))
    return () => {
      current = false
    }
  }, [load, version])

  return { data, error, loading, reload }
}
