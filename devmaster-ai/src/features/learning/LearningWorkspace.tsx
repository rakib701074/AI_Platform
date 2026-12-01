import { useCallback, useState, type ReactNode } from 'react'
import SplitPane from '../../components/layout/SplitPane'
import { Tabs } from '../../components/common/ui'
import type { Scene } from './courseTypes'
import LivePreview from './LivePreview'
import { PreviewProvider } from './previewBus'
import type { VisualFocus } from './LessonVisual'

export const WORKSPACE_TABS = ['Theory', 'Live Demo'] as const
export type WorkspaceTab = (typeof WORKSPACE_TABS)[number]

export interface TheoryApi { onStep: (node: number) => void; activeNode: number | null }

/**
 * Split-screen learning layout: left = Theory | Live Demo (exactly two tabs), right = persistent Live preview.
 * Both tab panes stay mounted (only hidden), so editors, outputs and progress survive tab switches,
 * and the preview is outside the tabs so it never resets.
 */
export default function LearningWorkspace({ scene, showData, theory, demo, footer }: {
  scene: Scene; showData?: boolean; theory: (api: TheoryApi) => ReactNode; demo: ReactNode; footer?: ReactNode
}) {
  const [tab, setTab] = useState<WorkspaceTab>('Theory')
  const [focus, setFocus] = useState<VisualFocus>({ node: -1, nonce: 0 })
  const [active, setActive] = useState<number | null>(null)
  const onStep = useCallback((node: number) => setFocus((f) => ({ node, nonce: f.nonce + 1 })), [])
  const onNodeChange = useCallback((n: number) => setActive(n), [])

  return (
    <PreviewProvider>
      <SplitPane
        left={<div className="space-y-3">
          <Tabs tabs={WORKSPACE_TABS} value={tab} onChange={setTab} />
          <div className={tab === 'Theory' ? '' : 'hidden'}>{theory({ onStep, activeNode: active })}</div>
          <div className={tab === 'Live Demo' ? '' : 'hidden'}>{demo}</div>
          {footer}
        </div>}
        right={<div className="lg:sticky lg:top-2 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1"><LivePreview scene={scene} focus={focus} onNodeChange={onNodeChange} showData={showData} /></div>}
      />
    </PreviewProvider>
  )
}
