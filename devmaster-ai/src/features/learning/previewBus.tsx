import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

export interface PreviewEntry {
  id: string
  title: string
  kind: 'js' | 'sql' | 'http' | 'practice'
  ok: boolean
  lines: string[]
  at: number
}

export const MAX_ENTRIES = 8

/** Newest first, one entry per source (re-running a step replaces its previous output). Pure, unit tested. */
export function addEntry(list: PreviewEntry[], e: PreviewEntry, max = MAX_ENTRIES): PreviewEntry[] {
  return [e, ...list.filter((x) => x.id !== e.id)].slice(0, max)
}

interface Bus { entries: PreviewEntry[]; publish: (e: Omit<PreviewEntry, 'at'>) => void; clear: () => void }
const Ctx = createContext<Bus | null>(null)

// Carries REAL execution results from the Live Demo tab to the persistent preview panel. Nothing here is simulated.
export function PreviewProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<PreviewEntry[]>([])
  const publish = useCallback((e: Omit<PreviewEntry, 'at'>) => setEntries((l) => addEntry(l, { ...e, at: Date.now() })), [])
  const clear = useCallback(() => setEntries([]), [])
  const value = useMemo(() => ({ entries, publish, clear }), [entries, publish, clear])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const usePreviewBus = () => useContext(Ctx)
