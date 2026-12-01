import type { Scene } from '../learning/courseTypes'
import type { WorkflowStatus } from './providers'

export type Bi = { en: string; hi: string }   // English / Hinglish (technical terms stay English)

// How trustworthy a source is for the step it backs.
//  hostinger-official : read in full from a Hostinger documentation page
//  vendor-official    : read in full from the official docs of the tool (Laravel, Certbot)
//  generic-linux      : standard Linux/Ubuntu/MySQL practice, NOT taken from Hostinger docs and not fetched this session
export type SourceKind = 'hostinger-official' | 'vendor-official' | 'generic-linux'

export interface SourceRef { kind: SourceKind; title: string; url: string | null; checkedOn: string | null; published?: string; covers: string }

// Command safety class. Nothing here is ever run by DEVMASTER AI: every command is copy-only and runs in the learner's own VPS.
//  read-only      : inspects state, changes nothing
//  changes-server : installs/configures software or writes files on the server
//  destructive    : can erase data or lock you out; always carries a warning
export type Risk = 'read-only' | 'changes-server' | 'destructive'

export interface StepCommand { cmd: string; purpose: Bi; risk: Risk; sample: string; warning?: string }
export interface StepConfig { title: string; lang: string; code: string; note?: Bi }
export interface DashboardPath {
  trail: string[]            // exact menu labels, in click order
  highlight?: string         // sidebar item to highlight in the illustration
  verified: boolean          // labels read from Hostinger docs
  caveat?: string
}

export interface WorkflowStep {
  n: number
  id: string
  title: string
  why: Bi
  what: Bi                   // what to select / enter
  dashboard?: DashboardPath
  commands: StepCommand[]
  configs: StepConfig[]
  expected: string
  errors: { problem: string; fix: string }[]
  warnings: string[]
  checklist: string[]
  sources: SourceRef[]
  unverified?: string[]      // things in this step that could not be verified
  sceneNode?: number         // node highlighted in the 3D view
}

export interface WorkflowMeta {
  id: string
  title: string
  provider: string
  lastChecked: string
  status: WorkflowStatus
  statusReason: string[]
  product: string
  screenshots: 'none-captured'
  mode: 'LIVE GUIDED'
}

export interface WorkflowDef { meta: WorkflowMeta; steps: WorkflowStep[]; scene: Scene }
