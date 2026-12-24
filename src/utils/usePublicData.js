import { useState, useEffect } from 'react'

export function usePublicResource(endpoint, key, fallback) {
  const [data, setData] = useState(fallback)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetch(endpoint)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json && json[key] !== undefined) {
          setData(json[key])
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [endpoint, key])

  return [data, loading]
}
