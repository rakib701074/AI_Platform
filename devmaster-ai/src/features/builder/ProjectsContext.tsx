import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { analyzeIdea } from './analyze'
import { templateById } from './templates'
import type { Project } from './types'

interface Ctx {
  projects: Project[]
  create: (idea: string, templateId?: string) => string
  update: (id: string, patch: Partial<Project> | ((p: Project) => Partial<Project>)) => void
  remove: (id: string) => void
}
const C = createContext<Ctx | null>(null)

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useLocalStorage<Project[]>('projects', [])
  const create = useCallback((idea: string, templateId?: string) => {
    const a = analyzeIdea(idea)
    const tid = templateId ?? a.templateId
    const id = crypto.randomUUID()
    const p: Project = {
      id, name: templateById(tid).name + (idea.trim() ? '' : ''), idea: idea.trim(), templateId: tid, createdAt: Date.now(), answers: {},
      customFeatures: a.features, flags: a.flags, archId: null, stackId: null, weeklyRate: 500, currency: 'USD',
      infra: null, stageChecks: {}, taskStatus: {}, sliceChecks: {}, issues: [], files: {}, notes: '',
    }
    setProjects((l) => [p, ...l])
    return id
  }, [setProjects])
  const update = useCallback((id: string, patch: Partial<Project> | ((p: Project) => Partial<Project>)) =>
    setProjects((l) => l.map((p) => (p.id === id ? { ...p, ...(typeof patch === 'function' ? patch(p) : patch) } : p))), [setProjects])
  const remove = useCallback((id: string) => setProjects((l) => l.filter((p) => p.id !== id)), [setProjects])
  const value = useMemo(() => ({ projects, create, update, remove }), [projects, create, update, remove])
  return <C.Provider value={value}>{children}</C.Provider>
}

export function useProjects() {
  const c = useContext(C)
  if (!c) throw new Error('useProjects must be used inside ProjectsProvider')
  return c
}
