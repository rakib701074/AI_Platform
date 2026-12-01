import { useCallback, useState } from 'react'
import { LS_PREFIX, readLS } from './useLocalStorage'

/**
 * A map of boolean flags in localStorage that several components may write at the same time.
 * Every write re-reads the latest stored map and merges into it, so two components never overwrite each other.
 */
/** Pure merge-on-write used by the hook (exported so it can be unit tested). */
export function mergeFlag(key: string, flag: string, value: boolean): Record<string, boolean> {
  const latest = { ...readLS<Record<string, boolean>>(key, {}), [flag]: value }
  try { localStorage.setItem(LS_PREFIX + key, JSON.stringify(latest)) } catch { /* storage unavailable: keep in memory */ }
  return latest
}

export function useSharedFlags(key: string) {
  const [flags, setFlags] = useState<Record<string, boolean>>(() => readLS<Record<string, boolean>>(key, {}))
  const setFlag = useCallback((flag: string, value: boolean) => {
    setFlags(mergeFlag(key, flag, value))
  }, [key])
  return [flags, setFlag] as const
}
