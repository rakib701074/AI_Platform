import type { Flags } from './analyze'
import type { ArchId } from './templates'

export type TaskStatus = 'todo' | 'doing' | 'done'
export interface Issue { id: string; title: string; severity: 'low' | 'medium' | 'high'; status: 'open' | 'fixed'; at: number }

export type Updater = (patch: Partial<Project> | ((p: Project) => Partial<Project>)) => void

export interface Project {
  id: string
  name: string
  idea: string
  templateId: string
  createdAt: number
  answers: Record<string, string>
  customFeatures: string[]
  flags: Flags
  archId: ArchId | null          // user override; null = use recommendation
  stackId: string | null
  weeklyRate: number
  currency: string
  infra: { label: string; monthly: number }[] | null
  stageChecks: Record<string, boolean[]>
  taskStatus: Record<string, TaskStatus>
  sliceChecks: Record<string, boolean[]>
  issues: Issue[]
  files: Record<string, string>   // locally edited generated files
  notes: string
}
