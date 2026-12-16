import { useEffect, useState } from 'react'
import { utcDateKey } from './daily'

/** Keeps a mounted daily mode aligned with the UTC calendar day. */
export function useUtcDateKey(): string {
  const [day, setDay] = useState(() => utcDateKey())
  useEffect(() => {
    const refresh = () => {
      const nextDay = utcDateKey()
      setDay(current => current === nextDay ? current : nextDay)
    }
    const timer = window.setInterval(refresh, 15_000)
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])
  return day
}
