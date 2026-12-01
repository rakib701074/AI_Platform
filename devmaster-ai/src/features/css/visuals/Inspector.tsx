import { useState } from 'react'
import type { CssLesson } from '../types'
import { ComputedTable, LiveFrame, Panel, RealBadge } from './common'
import { attachInspect, useL } from './hooks'

const DEFAULT_PROPS = ['display', 'color', 'background-color', 'font-size', 'margin-top', 'padding-top']

// Click any element of the rendered demo: the table shows the browser's computed values (and a real WCAG contrast ratio).
export default function InspectorVisual({ lesson, height = 220 }: { lesson: CssLesson; height?: number }) {
  const { L, lang } = useL()
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null)
  const [el, setEl] = useState<Element | null>(null)
  return (
    <Panel title={L('Computed-style inspector', 'Computed-style inspector')} badge={<RealBadge lang={lang} />}>
      <p className="text-sm text-muted">{lesson.visual.caption[lang]}</p>
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="min-w-0 overflow-x-auto"><LiveFrame html={lesson.visual.demoHtml} css={lesson.visual.demoCss} height={height} label="Inspector preview" onFrame={(f) => { setFrame(f); setEl(null); attachInspect(f, setEl) }} /></div>
        <ComputedTable frame={frame} el={el} props={lesson.visual.inspect ?? DEFAULT_PROPS} />
      </div>
    </Panel>
  )
}
